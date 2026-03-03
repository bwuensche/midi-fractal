/**
 * Video encoder module.
 * Uses WebCodecs VideoEncoder (H.264) + AudioEncoder (AAC) when available,
 * with a MediaRecorder fallback for older browsers.
 * Muxes encoded streams into MP4 via mp4-muxer.
 */
import { Muxer, ArrayBufferTarget } from 'mp4-muxer';

export interface EncoderOptions {
  width: number;
  height: number;
  fps: number;
  quality: number; // 0-1
  format: 'mp4' | 'webm';
}

/** Check if the browser supports the WebCodecs API */
export function hasWebCodecs(): boolean {
  return typeof VideoEncoder !== 'undefined' && typeof AudioEncoder !== 'undefined';
}

/**
 * WebCodecs-based encoder that produces an MP4 file.
 * Uses H.264 (AVC) video and AAC audio encoding with mp4-muxer.
 */
export class WebCodecsEncoder {
  private muxer: Muxer<ArrayBufferTarget> | null = null;
  private videoEncoder: VideoEncoder | null = null;
  private audioEncoder: AudioEncoder | null = null;
  private options: EncoderOptions;
  private frameIndex = 0;
  private audioReady = false;
  private videoReady = false;

  constructor(options: EncoderOptions) {
    this.options = options;
  }

  /**
   * Initialize the encoder, muxer, and codecs.
   * @param hasAudio Whether to include an audio track
   */
  async init(hasAudio: boolean): Promise<void> {
    const { width, height, fps, quality } = this.options;

    // Compute video bitrate from quality (0-1 mapped to 2-20 Mbps)
    const bitrate = Math.round(2_000_000 + quality * 18_000_000);

    // Set up mp4-muxer
    const muxerOptions: any = {
      target: new ArrayBufferTarget(),
      video: {
        codec: 'avc',
        width,
        height,
        frameRate: fps,
      },
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    };

    if (hasAudio) {
      muxerOptions.audio = {
        codec: 'aac',
        numberOfChannels: 2,
        sampleRate: 44100,
      };
    }

    this.muxer = new Muxer(muxerOptions);

    // Initialize VideoEncoder
    this.videoEncoder = new VideoEncoder({
      output: (chunk, meta) => {
        this.muxer!.addVideoChunk(chunk, meta);
      },
      error: (e) => {
        console.error('VideoEncoder error:', e);
      },
    });

    // Try H.264 with different profiles based on resolution
    const profile = height >= 1080 ? 'avc1.640028' : 'avc1.42001e';

    await this.videoEncoder.configure({
      codec: profile,
      width,
      height,
      bitrate,
      framerate: fps,
      latencyMode: 'quality',
      avc: { format: 'avc' }, // Generate AVCC format for MP4
    });
    this.videoReady = true;

    // Initialize AudioEncoder if needed
    if (hasAudio) {
      this.audioEncoder = new AudioEncoder({
        output: (chunk, meta) => {
          this.muxer!.addAudioChunk(chunk, meta);
        },
        error: (e) => {
          console.error('AudioEncoder error:', e);
        },
      });

      await this.audioEncoder.configure({
        codec: 'mp4a.40.2', // AAC-LC
        numberOfChannels: 2,
        sampleRate: 44100,
        bitrate: 128_000,
      });
      this.audioReady = true;
    }

    this.frameIndex = 0;
  }

  /**
   * Encode a single video frame from ImageData.
   */
  encodeVideoFrame(imageData: ImageData): void {
    if (!this.videoEncoder || !this.videoReady) {
      throw new Error('Video encoder not initialized');
    }

    const { width, height, fps } = this.options;
    const timestamp = Math.round((this.frameIndex / fps) * 1_000_000); // microseconds
    const duration = Math.round((1 / fps) * 1_000_000);

    // Use the VideoFrameBufferInit overload with raw RGBA data
    const frame = new VideoFrame(imageData.data.buffer as ArrayBuffer, {
      format: 'RGBA',
      codedWidth: width,
      codedHeight: height,
      timestamp,
      duration,
    });

    // Request keyframe every 2 seconds
    const keyFrame = this.frameIndex % (fps * 2) === 0;
    try {
      this.videoEncoder.encode(frame, { keyFrame });
    } finally {
      frame.close();
    }

    this.frameIndex++;
  }

  /**
   * Encode all audio data from an AudioBuffer.
   * Splits the buffer into chunks and encodes them.
   */
  encodeAudioBuffer(buffer: AudioBuffer): void {
    if (!this.audioEncoder || !this.audioReady) return;

    const sampleRate = buffer.sampleRate;
    const numberOfChannels = Math.min(buffer.numberOfChannels, 2);

    // Process audio in chunks of 1024 samples
    const chunkSize = 1024;
    const totalSamples = buffer.length;

    for (let offset = 0; offset < totalSamples; offset += chunkSize) {
      const remaining = Math.min(chunkSize, totalSamples - offset);
      const timestamp = Math.round((offset / sampleRate) * 1_000_000);

      // Build planar Float32 data: [ch0_samples..., ch1_samples...]
      const planar = new Float32Array(remaining * numberOfChannels);
      for (let ch = 0; ch < numberOfChannels; ch++) {
        const channelData = buffer.getChannelData(ch);
        for (let i = 0; i < remaining; i++) {
          planar[ch * remaining + i] = channelData[offset + i];
        }
      }

      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate,
        numberOfFrames: remaining,
        numberOfChannels,
        timestamp,
        data: planar.buffer as ArrayBuffer,
      });

      this.audioEncoder.encode(audioData);
      audioData.close();
    }
  }

  /**
   * Finalize encoding and return the MP4 data as a Blob.
   */
  async finalize(): Promise<Blob> {
    // Flush remaining frames
    if (this.videoEncoder && this.videoEncoder.state === 'configured') {
      await this.videoEncoder.flush();
    }
    if (this.audioEncoder && this.audioEncoder.state === 'configured') {
      await this.audioEncoder.flush();
    }

    // Finalize the muxer
    this.muxer!.finalize();

    // Get the result
    const buffer = (this.muxer!.target as ArrayBufferTarget).buffer;

    // Clean up
    this.dispose();

    return new Blob([buffer], { type: 'video/mp4' });
  }

  /**
   * Dispose of encoder resources.
   */
  dispose(): void {
    if (this.videoEncoder && this.videoEncoder.state !== 'closed') {
      try { this.videoEncoder.close(); } catch { /* ignore */ }
    }
    if (this.audioEncoder && this.audioEncoder.state !== 'closed') {
      try { this.audioEncoder.close(); } catch { /* ignore */ }
    }
    this.videoEncoder = null;
    this.audioEncoder = null;
    this.muxer = null;
  }
}

/**
 * Fallback encoder using MediaRecorder for browsers without WebCodecs.
 * Records a canvas stream and produces a WebM file.
 */
export class MediaRecorderEncoder {
  private canvas: HTMLCanvasElement;
  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private chunks: Blob[] = [];
  private options: EncoderOptions;
  private resolveFinalize: ((blob: Blob) => void) | null = null;

  constructor(canvas: HTMLCanvasElement, options: EncoderOptions) {
    this.canvas = canvas;
    this.options = options;
  }

  /**
   * Start recording the canvas.
   * The caller must render frames to the canvas at the desired rate.
   */
  start(): void {
    const stream = this.canvas.captureStream(this.options.fps);
    this.stream = stream;

    // Try VP9 first, fall back to VP8
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm;codecs=vp8';

    const bitrate = Math.round(2_000_000 + this.options.quality * 18_000_000);

    this.recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: bitrate,
    });

    this.chunks = [];

    this.recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        this.chunks.push(e.data);
      }
    };

    this.recorder.onstop = () => {
      const blob = new Blob(this.chunks, { type: 'video/webm' });
      if (this.resolveFinalize) {
        this.resolveFinalize(blob);
        this.resolveFinalize = null;
      }
    };

    // Request data every second for progress feedback
    this.recorder.start(1000);
  }

  /**
   * Stop recording and return the WebM data as a Blob.
   */
  finalize(): Promise<Blob> {
    return new Promise((resolve) => {
      this.resolveFinalize = resolve;
      if (this.recorder && this.recorder.state !== 'inactive') {
        this.recorder.stop();
      } else {
        resolve(new Blob(this.chunks, { type: 'video/webm' }));
      }
    });
  }

  dispose(): void {
    if (this.recorder && this.recorder.state !== 'inactive') {
      try { this.recorder.stop(); } catch { /* ignore */ }
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
      this.stream = null;
    }
    this.recorder = null;
    this.chunks = [];
  }
}
