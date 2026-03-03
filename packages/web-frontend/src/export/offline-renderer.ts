/**
 * Deterministic frame-by-frame offline renderer.
 * Drives the FractalMapper and FractalRenderer at precise beat positions
 * to produce a sequence of frames for video export.
 */
import type { FractalRenderer } from '../fractal/renderer';
import type { FractalMapper } from '../fractal/mapper';
import type { Composition } from '../types';
import type { FrameAudioData } from './offline-audio';
import type { AudioAnalysis } from '../audio/analyzer';

/**
 * Wraps the existing renderer and mapper to produce deterministic frames
 * at arbitrary beat positions, decoupled from real-time playback.
 */
export class OfflineRenderer {
  private renderer: FractalRenderer;
  private mapper: FractalMapper;
  private savedWidth = 0;
  private savedHeight = 0;
  private savedStyleWidth = '';
  private savedStyleHeight = '';

  constructor(renderer: FractalRenderer, mapper: FractalMapper) {
    this.renderer = renderer;
    this.mapper = mapper;
  }

  /**
   * Prepare the renderer for offline rendering at a specific resolution.
   * Creates an offscreen canvas and resizes the WebGL viewport.
   */
  prepare(width: number, height: number): void {
    // We render using the existing renderer's canvas by resizing it.
    // The renderer was created with preserveDrawingBuffer: true.
    const canvas = this.renderer.getCanvas();

    // Save original state so we can restore later
    this.savedWidth = canvas.width;
    this.savedHeight = canvas.height;
    this.savedStyleWidth = canvas.style.width;
    this.savedStyleHeight = canvas.style.height;

    // Set canvas buffer to exact export resolution (bypass DPR scaling).
    // We set inline style to match so clientWidth/clientHeight are consistent.
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.width = width;
    canvas.height = height;

    // Call renderer's resize() to recreate all internal FBOs (post-process,
    // bloom, feedback, layers) at the new resolution. The resize() method
    // reads canvas.width/height which we just set.
    // Note: resize() will recalculate canvas.width from clientWidth * DPR,
    // but since we set clientWidth = width and DPR is capped at 1.5,
    // the result could differ. So we re-apply our exact dimensions after.
    this.renderer.resize();

    // Re-apply exact pixel dimensions (resize() may have altered them via DPR)
    canvas.width = width;
    canvas.height = height;
    const gl = this.renderer.getGL();
    gl.viewport(0, 0, width, height);
  }

  /**
   * Render a single frame at the given beat position.
   *
   * @param beat - The beat position (1-based) to render at
   * @param dt - Delta time since last frame (in seconds)
   * @param composition - The composition state
   * @param audioData - Pre-analyzed audio data for this frame (optional)
   * @returns ImageData containing the rendered pixel data
   */
  renderFrame(
    beat: number,
    dt: number,
    composition: Composition,
    audioData?: FrameAudioData,
  ): ImageData {
    const gl = this.renderer.getGL();
    const canvas = this.renderer.getCanvas();

    // Update mapper state for this beat position
    this.mapper.updateBeat(beat);
    this.mapper.updateFromComposition(composition);

    // Apply pre-computed audio analysis if available
    if (audioData) {
      const fakeAnalysis: AudioAnalysis = {
        bass: audioData.bass,
        mid: audioData.mid,
        high: audioData.high,
        rms: audioData.rms,
        peak: audioData.rms,
        isBeat: audioData.isBeat,
        beatStrength: audioData.beatStrength,
        spectralCentroid: audioData.spectralCentroid,
        bands: [
          audioData.bass * 0.8,
          audioData.bass,
          audioData.mid * 0.7,
          audioData.mid,
          audioData.mid * 0.5,
          audioData.high * 0.6,
          audioData.high,
          audioData.high * 0.4,
        ],
        bandOnsets: [
          audioData.isBeat, false, false, false,
          false, false, false, false,
        ],
        spectralFlatness: 0.3,
        spectralRolloff: audioData.spectralCentroid,
        spectralFlux: audioData.beatStrength,
      };
      this.mapper.applyAudioAnalysis(fakeAnalysis);
    }

    // Tick the mapper to compute fractal params
    const fractalParams = this.mapper.tick(dt);

    // Update renderer uniforms and post-process params
    this.renderer.updateUniforms(fractalParams);
    this.renderer.updatePostParams(this.mapper.getPostParams());

    // Render the frame
    this.renderer.render();

    // Read pixels from the canvas
    const width = canvas.width;
    const height = canvas.height;
    const pixels = new Uint8Array(width * height * 4);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

    // WebGL reads pixels bottom-to-top, so we need to flip vertically
    const flipped = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
      const srcRow = (height - 1 - y) * width * 4;
      const dstRow = y * width * 4;
      flipped.set(pixels.subarray(srcRow, srcRow + width * 4), dstRow);
    }

    return new ImageData(flipped, width, height);
  }

  /**
   * Restore the renderer to its original state after export.
   */
  restore(): void {
    const canvas = this.renderer.getCanvas();

    // Restore original inline styles
    canvas.style.width = this.savedStyleWidth;
    canvas.style.height = this.savedStyleHeight;

    // Restore original buffer dimensions
    canvas.width = this.savedWidth;
    canvas.height = this.savedHeight;

    // Let the renderer recalculate all its FBOs at the original dimensions
    this.renderer.resize();
  }

  /**
   * Clean up any resources allocated for offline rendering.
   */
  dispose(): void {
    this.restore();
  }
}
