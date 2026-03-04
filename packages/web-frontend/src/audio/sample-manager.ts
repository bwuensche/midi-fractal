import * as Tone from 'tone';
import type { InstrumentType, Track } from '../types';
import { SAMPLE_DEFINITIONS, type SampleDefinition } from './sample-definitions';

export type SampleStatus = 'idle' | 'loading' | 'loaded' | 'failed';

type StatusListener = (type: InstrumentType, status: SampleStatus) => void;

/**
 * Singleton that lazily loads and caches Tone.Sampler instances for instruments
 * that have real sample definitions. Falls back gracefully — if loading fails,
 * the instrument continues to use its synth factory.
 */
export class SampleManager {
  private static _instance: SampleManager | null = null;

  private cache: Map<InstrumentType, Tone.Sampler> = new Map();
  private statusMap: Map<InstrumentType, SampleStatus> = new Map();
  private loadPromises: Map<InstrumentType, Promise<Tone.Sampler | null>> = new Map();
  private listeners: Set<StatusListener> = new Set();
  private _enabled = true;

  private constructor() {
    // Check URL param and localStorage preference
    const params = new URLSearchParams(window.location.search);
    if (params.get('samples') === '0') {
      this._enabled = false;
    } else {
      const pref = localStorage.getItem('midi-fractal-use-samples');
      if (pref === 'false') {
        this._enabled = false;
      }
    }
  }

  static get instance(): SampleManager {
    if (!SampleManager._instance) {
      SampleManager._instance = new SampleManager();
    }
    return SampleManager._instance;
  }

  /** Whether sample loading is enabled */
  get enabled(): boolean {
    return this._enabled;
  }

  /** Get the loading status for an instrument */
  getStatus(type: InstrumentType): SampleStatus {
    return this.statusMap.get(type) ?? 'idle';
  }

  /** Check if a specific instrument has samples loaded and ready */
  isLoaded(type: InstrumentType): boolean {
    return this.statusMap.get(type) === 'loaded';
  }

  /** Check if a specific instrument has a sample definition (could be loaded) */
  hasSampleDefinition(type: InstrumentType): boolean {
    return type in SAMPLE_DEFINITIONS;
  }

  /**
   * Get a loaded sampler if available, or null.
   * Does not trigger loading — call loadInBackground() separately.
   */
  getIfLoaded(type: InstrumentType): Tone.Sampler | null {
    if (!this._enabled) return null;
    return this.cache.get(type) ?? null;
  }

  /**
   * Create a fresh Sampler instance that copies the decoded AudioBuffers
   * from the cached sampler. The returned Sampler is immediately playable
   * (no async loading) but has its own voice allocation, so multiple tracks
   * using the same instrument type don't interfere.
   */
  createFreshSampler(type: InstrumentType): Tone.Sampler | null {
    if (!this._enabled) return null;
    const def = SAMPLE_DEFINITIONS[type];
    if (!def) return null;
    const cached = this.cache.get(type);
    if (!cached) return null;

    // Access the internal ToneAudioBuffers to copy decoded buffers.
    // We use (cached as any)._buffers because _buffers is private in TS
    // but we need the already-decoded AudioBuffers for instant playability.
    const internalBuffers = (cached as any)._buffers as { has(n: string): boolean; get(n: string): Tone.ToneAudioBuffer } | undefined;
    if (!internalBuffers) {
      // Fallback: re-create from URLs (will need async load)
      return new Tone.Sampler({ urls: def.notes, baseUrl: def.baseUrl, volume: def.volume ?? 0 });
    }

    // Build a SamplesMap with cloned ToneAudioBuffer objects.
    // We must clone (not share references) so that disposing the fresh sampler
    // doesn't destroy the cached sampler's buffers.
    const bufferMap: Record<string, Tone.ToneAudioBuffer> = {};
    for (const noteName of Object.keys(def.notes)) {
      if (internalBuffers.has(noteName)) {
        const original = internalBuffers.get(noteName);
        bufferMap[noteName] = new Tone.ToneAudioBuffer(original.get()!);
      }
    }

    const sampler = new Tone.Sampler(bufferMap);
    sampler.volume.value = def.volume ?? 0;
    return sampler;
  }

  /**
   * Start loading samples for an instrument in the background.
   * Returns immediately. Use onStatusChange to track progress.
   */
  loadInBackground(type: InstrumentType): void {
    if (!this._enabled) return;
    if (this.statusMap.get(type) === 'loaded' || this.statusMap.get(type) === 'loading') return;
    // Fire and forget
    this.getOrLoad(type);
  }

  /**
   * Load samples for an instrument and return the Sampler when ready.
   * Returns null if the instrument has no sample definition or loading fails.
   */
  async getOrLoad(type: InstrumentType): Promise<Tone.Sampler | null> {
    if (!this._enabled) return null;
    const def = SAMPLE_DEFINITIONS[type];
    if (!def) return null;

    // Already loaded
    const cached = this.cache.get(type);
    if (cached) return cached;

    // Already loading — wait for the existing promise
    const existing = this.loadPromises.get(type);
    if (existing) return existing;

    // Start loading
    const promise = this.loadSampler(type, def);
    this.loadPromises.set(type, promise);
    return promise;
  }

  private async loadSampler(type: InstrumentType, def: SampleDefinition): Promise<Tone.Sampler | null> {
    this.setStatus(type, 'loading');

    return new Promise<Tone.Sampler | null>((resolve) => {
      const sampler = new Tone.Sampler({
        urls: def.notes,
        baseUrl: def.baseUrl,
        volume: def.volume ?? 0,
        onload: () => {
          this.cache.set(type, sampler);
          this.setStatus(type, 'loaded');
          this.loadPromises.delete(type);
          resolve(sampler);
        },
        onerror: (err) => {
          console.warn(`[SampleManager] Failed to load samples for ${type}:`, err);
          this.setStatus(type, 'failed');
          this.loadPromises.delete(type);
          sampler.dispose();
          resolve(null);
        },
      });
    });
  }

  /**
   * Preload all instruments used in a composition's tracks.
   * Call this when a composition is received to start loading in the background.
   */
  preloadForComposition(tracks: Pick<Track, 'instrument'>[]): void {
    if (!this._enabled) return;
    const types = new Set(tracks.map(t => t.instrument));
    for (const type of types) {
      this.loadInBackground(type);
    }
  }

  /** Subscribe to status changes */
  onStatusChange(listener: StatusListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private setStatus(type: InstrumentType, status: SampleStatus): void {
    this.statusMap.set(type, status);
    for (const listener of this.listeners) {
      try {
        listener(type, status);
      } catch (err) {
        console.warn('[SampleManager] Listener error:', err);
      }
    }
  }

  /** Dispose all cached samplers */
  dispose(): void {
    for (const [, sampler] of this.cache) {
      try { sampler.dispose(); } catch { /* ignore */ }
    }
    this.cache.clear();
    this.statusMap.clear();
    this.loadPromises.clear();
    this.listeners.clear();
  }
}
