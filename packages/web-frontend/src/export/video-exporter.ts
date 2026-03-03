/**
 * VideoExporter: Main orchestrator for offline video export.
 *
 * Coordinates four phases:
 * 1. Offline audio rendering (Tone.js Offline)
 * 2. Audio pre-analysis (per-frame energy/beat data)
 * 3. Frame-by-frame visual rendering
 * 4. Encoding + muxing into MP4/WebM
 *
 * Uses requestAnimationFrame-based batching to keep the UI responsive.
 */
import type { FractalRenderer } from '../fractal/renderer';
import type { FractalMapper } from '../fractal/mapper';
import type { Composition } from '../types';
import { OfflineRenderer } from './offline-renderer';
import {
  renderOfflineAudio,
  preAnalyzeAudio,
  getCompositionDuration,
  getCompositionLastBeat,
  type FrameAudioData,
} from './offline-audio';
import {
  hasWebCodecs,
  WebCodecsEncoder,
  MediaRecorderEncoder,
} from './encoder';

export interface VideoExportOptions {
  width: number;       // e.g. 1920
  height: number;      // e.g. 1080
  fps: number;         // 30 or 60
  format: 'mp4' | 'webm';
  quality: number;     // 0-1
}

type ProgressCallback = (phase: string, progress: number) => void;

export class VideoExporter {
  private renderer: FractalRenderer;
  private mapper: FractalMapper;
  private cancelled = false;

  constructor(renderer: FractalRenderer, mapper: FractalMapper) {
    this.renderer = renderer;
    this.mapper = mapper;
  }

  /**
   * Start the export process.
   *
   * @param composition - The composition to export
   * @param options - Export configuration (resolution, fps, format, quality)
   * @param onProgress - Progress callback (phase name, progress 0-1)
   * @returns A Blob containing the video data
   * @throws If cancelled or an error occurs
   */
  async export(
    composition: Composition,
    options: VideoExportOptions,
    onProgress: ProgressCallback,
  ): Promise<Blob> {
    this.cancelled = false;

    const { width, height, fps, format, quality } = options;
    const duration = getCompositionDuration(composition);
    const totalFrames = Math.ceil(duration * fps);
    const lastBeat = getCompositionLastBeat(composition);
    const tempo = composition.metadata.tempo;
    const beatsPerSecond = tempo / 60;

    // ── Phase 1: Offline Audio Rendering ────────────────────────
    onProgress('Rendering audio...', 0);
    let audioBuffer: AudioBuffer | null = null;

    try {
      audioBuffer = await renderOfflineAudio(composition, (p) => {
        onProgress('Rendering audio...', p);
      });
    } catch (err) {
      console.warn('Offline audio rendering failed, proceeding without audio:', err);
    }

    if (this.cancelled) throw new ExportCancelledError();
    onProgress('Rendering audio...', 1);

    // ── Phase 2: Audio Pre-Analysis ─────────────────────────────
    onProgress('Analyzing audio...', 0);
    let frameAudioData: FrameAudioData[] = [];

    if (audioBuffer) {
      frameAudioData = preAnalyzeAudio(audioBuffer, fps, totalFrames);
    }

    if (this.cancelled) throw new ExportCancelledError();
    onProgress('Analyzing audio...', 1);

    // ── Phase 3 + 4: Frame Rendering + Encoding ─────────────────
    // Decide encoding strategy
    const useWebCodecs = hasWebCodecs() && format === 'mp4';

    if (useWebCodecs) {
      return this.exportWithWebCodecs(
        composition, options, audioBuffer, frameAudioData,
        totalFrames, beatsPerSecond, onProgress,
      );
    } else {
      return this.exportWithMediaRecorder(
        composition, options, audioBuffer, frameAudioData,
        totalFrames, beatsPerSecond, onProgress,
      );
    }
  }

  /**
   * Cancel an in-progress export.
   */
  cancel(): void {
    this.cancelled = true;
  }

  // ── WebCodecs Export Path ──────────────────────────────────────

  private async exportWithWebCodecs(
    composition: Composition,
    options: VideoExportOptions,
    audioBuffer: AudioBuffer | null,
    frameAudioData: FrameAudioData[],
    totalFrames: number,
    beatsPerSecond: number,
    onProgress: ProgressCallback,
  ): Promise<Blob> {
    const { width, height, fps, quality } = options;
    const offlineRenderer = new OfflineRenderer(this.renderer, this.mapper);
    const encoder = new WebCodecsEncoder({ width, height, fps, quality, format: 'mp4' });

    try {
      // Prepare renderer at export resolution
      offlineRenderer.prepare(width, height);

      // Initialize encoder
      await encoder.init(audioBuffer !== null);

      if (this.cancelled) throw new ExportCancelledError();

      // Encode audio first (non-blocking, queued in encoder)
      if (audioBuffer) {
        onProgress('Encoding audio...', 0);
        encoder.encodeAudioBuffer(audioBuffer);
        onProgress('Encoding audio...', 1);
      }

      if (this.cancelled) throw new ExportCancelledError();

      // Reset mapper state for clean render
      this.mapper.resetPlaybackState();
      this.mapper.updateFromComposition(composition);

      if (composition.sections) {
        this.mapper.updateSections(composition.sections);
      }
      if (composition.blueprint?.energyCurve) {
        this.mapper.updateEnergyCurve(composition.blueprint.energyCurve);
      }
      if (composition.cameraPath) {
        this.mapper.setCameraPath(composition.cameraPath);
      }

      // Render and encode frames in batches
      const BATCH_SIZE = 30; // Process 30 frames, then yield to UI
      const dt = 1 / fps;

      for (let i = 0; i < totalFrames; i++) {
        if (this.cancelled) throw new ExportCancelledError();

        const beat = 1 + (i / fps) * beatsPerSecond;
        const audioData = frameAudioData[i] || undefined;

        const imageData = offlineRenderer.renderFrame(beat, dt, composition, audioData);
        encoder.encodeVideoFrame(imageData);

        // Report progress
        onProgress('Rendering frames...', (i + 1) / totalFrames);

        // Yield to UI thread every BATCH_SIZE frames
        if ((i + 1) % BATCH_SIZE === 0) {
          await yieldToUI();
        }
      }

      // Finalize
      onProgress('Finalizing video...', 0.5);
      const blob = await encoder.finalize();
      onProgress('Finalizing video...', 1);

      return blob;
    } finally {
      offlineRenderer.dispose();
      encoder.dispose();
    }
  }

  // ── MediaRecorder Fallback Path ────────────────────────────────

  private async exportWithMediaRecorder(
    composition: Composition,
    options: VideoExportOptions,
    audioBuffer: AudioBuffer | null,
    frameAudioData: FrameAudioData[],
    totalFrames: number,
    beatsPerSecond: number,
    onProgress: ProgressCallback,
  ): Promise<Blob> {
    const { width, height, fps, quality } = options;
    const offlineRenderer = new OfflineRenderer(this.renderer, this.mapper);
    const canvas = this.renderer.getCanvas();
    const recorderEncoder = new MediaRecorderEncoder(canvas, {
      width, height, fps, quality, format: 'webm',
    });

    try {
      offlineRenderer.prepare(width, height);

      // Reset mapper
      this.mapper.resetPlaybackState();
      this.mapper.updateFromComposition(composition);

      if (composition.sections) {
        this.mapper.updateSections(composition.sections);
      }
      if (composition.blueprint?.energyCurve) {
        this.mapper.updateEnergyCurve(composition.blueprint.energyCurve);
      }
      if (composition.cameraPath) {
        this.mapper.setCameraPath(composition.cameraPath);
      }

      if (this.cancelled) throw new ExportCancelledError();

      // Start recording
      recorderEncoder.start();

      const BATCH_SIZE = 30;
      const dt = 1 / fps;

      for (let i = 0; i < totalFrames; i++) {
        if (this.cancelled) throw new ExportCancelledError();

        const beat = 1 + (i / fps) * beatsPerSecond;
        const audioData = frameAudioData[i] || undefined;

        // Render to the canvas (MediaRecorder captures from the canvas stream)
        offlineRenderer.renderFrame(beat, dt, composition, audioData);

        onProgress('Rendering frames...', (i + 1) / totalFrames);

        // Yield to UI thread
        if ((i + 1) % BATCH_SIZE === 0) {
          await yieldToUI();
        }
      }

      // Finalize recording
      onProgress('Finalizing video...', 0.5);
      const blob = await recorderEncoder.finalize();
      onProgress('Finalizing video...', 1);

      return blob;
    } finally {
      offlineRenderer.dispose();
      recorderEncoder.dispose();
    }
  }
}

/**
 * Custom error thrown when the user cancels the export.
 */
export class ExportCancelledError extends Error {
  constructor() {
    super('Export cancelled');
    this.name = 'ExportCancelledError';
  }
}

/**
 * Yield control back to the browser's UI thread.
 * Uses a combination of setTimeout(0) to allow the event loop to process
 * pending paint operations, input events, and progress bar updates.
 */
function yieldToUI(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}
