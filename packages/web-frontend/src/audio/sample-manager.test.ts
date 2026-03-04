/**
 * Tests for sample manager:
 * - Singleton pattern
 * - Status lifecycle (idle → loading → loaded/failed)
 * - Enabled/disabled control via URL param and localStorage
 * - hasSampleDefinition correctness
 * - Event listener subscribe/unsubscribe
 * - preloadForComposition deduplication
 * - createFreshSampler null-safety
 * - dispose cleanup
 *
 * Uses source analysis since SampleManager depends on Tone.js (browser-only).
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const source = readFileSync(resolve(__dirname, 'sample-manager.ts'), 'utf-8');

// ── Singleton pattern ────────────────────────────────────────

describe('SampleManager singleton (source analysis)', () => {
  it('has a private static _instance field', () => {
    expect(source).toContain('private static _instance: SampleManager | null = null');
  });

  it('has a private constructor', () => {
    expect(source).toContain('private constructor()');
  });

  it('exposes a static instance getter', () => {
    expect(source).toContain('static get instance(): SampleManager');
  });

  it('creates instance lazily on first access', () => {
    expect(source).toContain('if (!SampleManager._instance)');
    expect(source).toContain('SampleManager._instance = new SampleManager()');
  });
});

// ── SampleStatus type ────────────────────────────────────────

describe('SampleStatus type', () => {
  it('exports SampleStatus with 4 states', () => {
    expect(source).toContain("export type SampleStatus = 'idle' | 'loading' | 'loaded' | 'failed'");
  });
});

// ── Enabled/disabled control ─────────────────────────────────

describe('Sample loading control', () => {
  it('checks ?samples=0 URL param to disable', () => {
    expect(source).toContain("params.get('samples') === '0'");
  });

  it('checks localStorage midi-fractal-use-samples preference', () => {
    expect(source).toContain("localStorage.getItem('midi-fractal-use-samples')");
  });

  it('exposes enabled getter', () => {
    expect(source).toContain('get enabled(): boolean');
    expect(source).toContain('return this._enabled');
  });

  it('getIfLoaded returns null when disabled', () => {
    const fn = source.match(/getIfLoaded[\s\S]*?return null/)?.[0] ?? '';
    expect(fn).toContain('!this._enabled');
  });

  it('getOrLoad returns null when disabled', () => {
    const fn = source.match(/async getOrLoad[\s\S]*?return null/)?.[0] ?? '';
    expect(fn).toContain('!this._enabled');
  });

  it('loadInBackground returns early when disabled', () => {
    const fn = source.match(/loadInBackground[\s\S]*?return;/)?.[0] ?? '';
    expect(fn).toContain('!this._enabled');
  });
});

// ── Cache and status tracking ────────────────────────────────

describe('Cache and status management', () => {
  it('maintains a cache Map<InstrumentType, Tone.Sampler>', () => {
    expect(source).toContain('private cache: Map<InstrumentType, Tone.Sampler>');
  });

  it('maintains a statusMap for instrument loading states', () => {
    expect(source).toContain('private statusMap: Map<InstrumentType, SampleStatus>');
  });

  it('maintains loadPromises to deduplicate concurrent loads', () => {
    expect(source).toContain('private loadPromises: Map<InstrumentType, Promise<Tone.Sampler | null>>');
  });

  it('getStatus defaults to idle for unknown instruments', () => {
    expect(source).toContain("this.statusMap.get(type) ?? 'idle'");
  });

  it('isLoaded checks for loaded status', () => {
    expect(source).toContain("this.statusMap.get(type) === 'loaded'");
  });

  it('hasSampleDefinition checks SAMPLE_DEFINITIONS', () => {
    expect(source).toContain('type in SAMPLE_DEFINITIONS');
  });
});

// ── Loading lifecycle ────────────────────────────────────────

describe('Loading lifecycle', () => {
  it('loadInBackground skips if already loaded or loading', () => {
    const fn = source.match(/loadInBackground\(type: InstrumentType\)[\s\S]*?\n\s{2}\}/)?.[0] ?? '';
    expect(fn).toContain("'loaded'");
    expect(fn).toContain("'loading'");
  });

  it('getOrLoad deduplicates via loadPromises', () => {
    const fn = source.match(/async getOrLoad[\s\S]*?return promise/)?.[0] ?? '';
    expect(fn).toContain('this.loadPromises.get(type)');
    expect(fn).toContain('this.loadPromises.set(type, promise)');
  });

  it('loadSampler sets status to loading then loaded on success', () => {
    const fn = source.match(/private async loadSampler[\s\S]*?\n\s*\}/)?.[0] ?? '';
    expect(fn).toContain("this.setStatus(type, 'loading')");
    expect(fn).toContain("this.setStatus(type, 'loaded')");
  });

  it('loadSampler sets status to failed on error', () => {
    // Search the full loadSampler method body
    const fn = source.match(/private async loadSampler[\s\S]*?sampler\.dispose\(\)/)?.[0] ?? '';
    expect(fn).toContain("this.setStatus(type, 'failed')");
  });

  it('disposes sampler on load failure', () => {
    expect(source).toContain('sampler.dispose()');
  });

  it('cleans up loadPromises after load completes', () => {
    expect(source).toContain('this.loadPromises.delete(type)');
  });
});

// ── createFreshSampler ───────────────────────────────────────

describe('createFreshSampler', () => {
  it('returns null when disabled', () => {
    const fn = source.match(/createFreshSampler[\s\S]*?return null/)?.[0] ?? '';
    expect(fn).toContain('!this._enabled');
  });

  it('returns null when no definition exists', () => {
    const fn = source.match(/createFreshSampler[\s\S]*?if \(!def\) return null/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('returns null when not cached', () => {
    const fn = source.match(/createFreshSampler[\s\S]*?if \(!cached\) return null/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('creates a new Tone.Sampler from copied buffers', () => {
    const fn = source.match(/createFreshSampler[\s\S]*?new Tone\.Sampler\(bufferMap\)/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('copies decoded buffers from cached sampler (not re-fetching URLs)', () => {
    const fn = source.match(/createFreshSampler[\s\S]*?internalBuffers\.get/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('clones ToneAudioBuffer objects so dispose does not corrupt cache', () => {
    const fn = source.match(/createFreshSampler[\s\S]*?new Tone\.ToneAudioBuffer\(original\.get/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });
});

// ── Event listeners ──────────────────────────────────────────

describe('Status change listeners', () => {
  it('maintains a Set of listeners', () => {
    expect(source).toContain('private listeners: Set<StatusListener>');
  });

  it('onStatusChange returns an unsubscribe function', () => {
    const fn = source.match(/onStatusChange[\s\S]*?return \(\) => this\.listeners\.delete\(listener\)/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('setStatus notifies all listeners', () => {
    const fn = source.match(/private setStatus[\s\S]*?for \(const listener of this\.listeners\)/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('catches listener errors to prevent cascading failures', () => {
    expect(source).toContain('[SampleManager] Listener error');
  });
});

// ── preloadForComposition ────────────────────────────────────

describe('preloadForComposition', () => {
  it('deduplicates instrument types via Set', () => {
    const fn = source.match(/preloadForComposition[\s\S]*?new Set/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('calls loadInBackground for each type', () => {
    const fn = source.match(/preloadForComposition[\s\S]*?this\.loadInBackground\(type\)/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('returns early when disabled', () => {
    const fn = source.match(/preloadForComposition[\s\S]*?if \(!this\._enabled\) return/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });
});

// ── Dispose cleanup ──────────────────────────────────────────

describe('dispose', () => {
  it('disposes all cached samplers', () => {
    const fn = source.match(/dispose\(\)[\s\S]*?sampler\.dispose/)?.[0] ?? '';
    expect(fn).toBeTruthy();
  });

  it('clears all internal maps', () => {
    // Match the dispose method at class level (2-space indent)
    const fn = source.match(/dispose\(\): void \{[\s\S]*?this\.listeners\.clear\(\)/)?.[0] ?? '';
    expect(fn).toContain('this.cache.clear()');
    expect(fn).toContain('this.statusMap.clear()');
    expect(fn).toContain('this.loadPromises.clear()');
    expect(fn).toContain('this.listeners.clear()');
  });
});
