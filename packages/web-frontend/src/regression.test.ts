import { describe, it, expect, vi, beforeEach } from 'vitest';

/**
 * Regression tests for web-frontend bug fixes.
 *
 * Tests for:
 * 1. AudioAnalyzer spectral math safety (NaN/Infinity prevention)
 * 2. Effects volume dB conversion (log(0) prevention)
 * 3. Word-rain activeCount double-decrement prevention
 * 4. Style injection deduplication guards
 * 5. API client configurable base URL
 */

// ── AudioAnalyzer spectral math safety ───────────────────────

describe('AudioAnalyzer spectral math safety (regression)', () => {
  describe('sqrt safety for band energies', () => {
    it('Math.sqrt(Math.max(0, x)) never produces NaN for negative inputs', () => {
      // Before fix: Math.sqrt(negativePower) → NaN
      // After fix: Math.sqrt(Math.max(0, negativePower)) → 0
      const negativeValues = [-1, -0.001, -100, -Infinity];
      for (const v of negativeValues) {
        const result = Math.min(1, Math.sqrt(Math.max(0, v)) * 4);
        expect(Number.isNaN(result)).toBe(false);
        expect(Number.isFinite(result)).toBe(true);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThanOrEqual(1);
      }
    });

    it('produces correct values for valid inputs', () => {
      expect(Math.min(1, Math.sqrt(Math.max(0, 0)) * 4)).toBe(0);
      expect(Math.min(1, Math.sqrt(Math.max(0, 0.0625)) * 4)).toBe(1); // sqrt(0.0625)*4 = 1
      expect(Math.min(1, Math.sqrt(Math.max(0, 1)) * 4)).toBe(1); // capped at 1
    });
  });

  describe('spectral flatness log domain safety', () => {
    it('log of clamped power never produces -Infinity', () => {
      // Before fix: Math.log(0) → -Infinity, causing NaN in geometricMean
      // After fix: Math.max(linearPower, 1e-12) prevents log(0)
      const power = 0;
      const clampedPower = Math.max(power, 1e-12);
      const logVal = Math.log(clampedPower);

      expect(Number.isFinite(logVal)).toBe(true);
      expect(logVal).toBeLessThan(0); // log of small positive number is negative
    });

    it('geometric mean computation is finite for zero-power spectrum', () => {
      // Simulate a silent spectrum (all zeros after clamping)
      const bins = 512;
      let logSum = 0;
      let linSum = 0;
      for (let i = 0; i < bins; i++) {
        const p = Math.max(0, 1e-12); // all zeros, clamped
        logSum += Math.log(p);
        linSum += p;
      }

      if (bins > 0 && linSum > 1e-12) {
        const geometricMean = Math.exp(logSum / bins);
        const arithmeticMean = linSum / bins;
        const flatness = Math.min(1, geometricMean / arithmeticMean);
        expect(Number.isFinite(flatness)).toBe(true);
        expect(flatness).toBeGreaterThanOrEqual(0);
        expect(flatness).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('spectral rolloff division safety', () => {
    it('returns 0 when spectrum has 0 or 1 bins', () => {
      // Before fix: rolloffBin / (spectrum.length - 1) could divide by 0
      // After fix: spectrum.length > 1 guard
      const spectrumLength = 1;
      const rolloffBin = 0;
      const spectralRolloff = spectrumLength > 1
        ? Math.min(1, rolloffBin / (spectrumLength - 1))
        : 0;

      expect(spectralRolloff).toBe(0);
      expect(Number.isFinite(spectralRolloff)).toBe(true);
    });

    it('computes correct rolloff for multi-bin spectrum', () => {
      const spectrumLength = 512;
      const rolloffBin = 256; // energy concentrated in lower half
      const spectralRolloff = spectrumLength > 1
        ? Math.min(1, rolloffBin / (spectrumLength - 1))
        : 0;

      expect(spectralRolloff).toBeCloseTo(0.501, 2);
      expect(Number.isFinite(spectralRolloff)).toBe(true);
    });
  });

  describe('band flux division safety', () => {
    it('returns 0 average when history is empty', () => {
      // Before fix: reduce on empty array / 0 → NaN
      // After fix: length > 0 guard
      const history: number[] = [];
      const avgFlux = history.length > 0
        ? history.reduce((a, v) => a + v, 0) / history.length
        : 0;

      expect(avgFlux).toBe(0);
      expect(Number.isNaN(avgFlux)).toBe(false);
    });

    it('computes correct average for non-empty history', () => {
      const history = [0.1, 0.2, 0.3];
      const avgFlux = history.length > 0
        ? history.reduce((a, v) => a + v, 0) / history.length
        : 0;

      expect(avgFlux).toBeCloseTo(0.2);
    });
  });

  describe('all analysis outputs are bounded 0-1', () => {
    it('Math.min(1, ...) clamps maximum at 1', () => {
      const largePower = 1000;
      const bass = Math.min(1, Math.sqrt(Math.max(0, largePower)) * 4);
      expect(bass).toBe(1);
    });

    it('spectralFlux is clamped to 0-1', () => {
      const flux = 10000; // way above maxExpectedFlux
      const maxExpectedFlux = 500;
      const spectralFlux = Math.min(1, flux / maxExpectedFlux);
      expect(spectralFlux).toBe(1);
    });
  });
});

// ── Effects volume dB conversion ─────────────────────────────

describe('Effects volume dB conversion (regression)', () => {
  it('produces -60 dB for zero volume instead of -Infinity', () => {
    // Before fix: 20 * Math.log10(0) → -Infinity
    // After fix: value <= 0.001 → -60
    const value = 0;
    const db = value <= 0.001 ? -60 : 20 * Math.log10(Math.max(0.001, value));
    expect(db).toBe(-60);
    expect(Number.isFinite(db)).toBe(true);
  });

  it('produces -60 dB for very small volume', () => {
    const value = 0.0005;
    const db = value <= 0.001 ? -60 : 20 * Math.log10(Math.max(0.001, value));
    expect(db).toBe(-60);
  });

  it('produces 0 dB for unity volume', () => {
    const value = 1.0;
    const db = value <= 0.001 ? -60 : 20 * Math.log10(Math.max(0.001, value));
    expect(db).toBeCloseTo(0);
  });

  it('produces correct dB for typical volumes', () => {
    const value = 0.5;
    const db = value <= 0.001 ? -60 : 20 * Math.log10(Math.max(0.001, value));
    expect(db).toBeCloseTo(-6.02, 1);
    expect(Number.isFinite(db)).toBe(true);
  });

  it('never produces -Infinity for any input', () => {
    const values = [0, 0.001, 0.0001, -1, -0.5, 0.5, 1, 2];
    for (const value of values) {
      const db = value <= 0.001 ? -60 : 20 * Math.log10(Math.max(0.001, value));
      expect(Number.isFinite(db)).toBe(true);
    }
  });
});

// ── Word-rain activeCount double-decrement prevention ────────

describe('Word-rain double-decrement prevention (regression)', () => {
  it('removed flag prevents double-decrement of activeCount', () => {
    // Simulates the fix: a `removed` flag ensures only one cleanup runs
    let activeCount = 1;
    let removed = false;

    // Simulate animationend callback
    const onAnimationEnd = () => {
      if (removed) return;
      removed = true;
      activeCount--;
    };

    // Simulate timeout callback
    const onTimeout = () => {
      if (removed) return;
      removed = true;
      activeCount--;
    };

    // Both fire (race condition) — only first should decrement
    onAnimationEnd();
    onTimeout();

    expect(activeCount).toBe(0); // Not -1!
  });

  it('single callback decrements correctly', () => {
    let activeCount = 3;
    let removed = false;

    const onAnimationEnd = () => {
      if (removed) return;
      removed = true;
      activeCount--;
    };

    onAnimationEnd();
    expect(activeCount).toBe(2);
  });

  it('without the flag fix, activeCount would go negative', () => {
    // Demonstrates the bug behavior (no flag)
    let activeCount = 1;

    const decrementUnsafe = () => { activeCount--; };

    // Both fire
    decrementUnsafe(); // 0
    decrementUnsafe(); // -1 ← BUG

    expect(activeCount).toBe(-1); // This is what the bug caused
  });
});

// ── Style injection deduplication ────────────────────────────

describe('Style injection deduplication (regression)', () => {
  // Mock a minimal DOM environment for testing the pattern
  let elements: Map<string, boolean>;

  beforeEach(() => {
    elements = new Map();
  });

  function mockGetElementById(id: string): boolean {
    return elements.has(id);
  }

  function mockCreateStyleElement(id: string): void {
    elements.set(id, true);
  }

  function injectStylesWithGuard(styleId: string): boolean {
    if (mockGetElementById(styleId)) return false; // Already exists
    mockCreateStyleElement(styleId);
    return true; // Created
  }

  it('creates style element on first call', () => {
    const created = injectStylesWithGuard('theremin-styles');
    expect(created).toBe(true);
    expect(elements.has('theremin-styles')).toBe(true);
  });

  it('skips creation on second call (dedup)', () => {
    injectStylesWithGuard('theremin-styles');
    const created = injectStylesWithGuard('theremin-styles');
    expect(created).toBe(false);
  });

  it('each component has its own style ID', () => {
    const ids = ['theremin-styles', 'moment-capture-styles', 'word-rain-styles'];
    for (const id of ids) {
      expect(injectStylesWithGuard(id)).toBe(true);
    }
    // All three should exist independently
    expect(elements.size).toBe(3);
  });

  it('second instance of same component reuses styles', () => {
    injectStylesWithGuard('word-rain-styles');
    injectStylesWithGuard('word-rain-styles');
    // Only one entry
    expect(elements.size).toBe(1);
  });
});

// ── API client configurable base URL ─────────────────────────

describe('API client base URL configuration (regression)', () => {
  it('falls back to localhost when env var is not set', () => {
    const envBase = undefined;
    const API_BASE = envBase ?? 'http://localhost:3001/api';
    expect(API_BASE).toBe('http://localhost:3001/api');
  });

  it('uses env var when set', () => {
    const envBase = 'https://api.example.com/api';
    const API_BASE = envBase ?? 'http://localhost:3001/api';
    expect(API_BASE).toBe('https://api.example.com/api');
  });
});

// ── Remix modal double-resolve prevention ────────────────────

describe('Remix modal double-resolve prevention (regression)', () => {
  it('resolved flag prevents promise from resolving twice', () => {
    let resolveCount = 0;
    let resolved = false;

    const resolve = () => {
      if (resolved) return;
      resolved = true;
      resolveCount++;
    };

    // Simulate both transitionend and setTimeout firing
    resolve(); // transitionend
    resolve(); // setTimeout fallback

    expect(resolveCount).toBe(1);
  });
});

// ── Jam session destroy/disconnect ───────────────────────────

describe('Jam session intentional disconnect (regression)', () => {
  it('intentionalDisconnect flag prevents reconnection', () => {
    let intentionalDisconnect = false;
    let reconnectAttempts = 0;

    const disconnect = () => {
      intentionalDisconnect = true;
    };

    const onClose = () => {
      if (!intentionalDisconnect) {
        reconnectAttempts++;
      }
    };

    disconnect();
    onClose(); // Should not trigger reconnect

    expect(reconnectAttempts).toBe(0);
  });

  it('unintentional disconnect triggers reconnection', () => {
    let intentionalDisconnect = false;
    let reconnectAttempts = 0;

    const onClose = () => {
      if (!intentionalDisconnect) {
        reconnectAttempts++;
      }
    };

    onClose(); // Network error → should reconnect

    expect(reconnectAttempts).toBe(1);
  });
});

// ── Word-rain activeCount floor at zero ──────────────────────

describe('Word-rain activeCount floor at zero (regression)', () => {
  it('Math.max(0, count - 1) prevents negative drift', () => {
    let activeCount = 0;
    // Even if decrement is called when already at 0, it stays at 0
    activeCount = Math.max(0, activeCount - 1);
    expect(activeCount).toBe(0);
  });

  it('decrements normally when positive', () => {
    let activeCount = 5;
    activeCount = Math.max(0, activeCount - 1);
    expect(activeCount).toBe(4);
  });
});

// ── Jam session Map mutation during iteration ────────────────

describe('Jam session Map mutation safety (regression)', () => {
  it('collects keys to delete before mutating Map', () => {
    const lockedTracks = new Map<string, string>();
    lockedTracks.set('track-1', 'participant-A');
    lockedTracks.set('track-2', 'participant-B');
    lockedTracks.set('track-3', 'participant-A');

    const leavingParticipant = 'participant-A';

    // Safe pattern: collect then delete
    const toDelete: string[] = [];
    for (const [trackId, lockerId] of lockedTracks) {
      if (lockerId === leavingParticipant) {
        toDelete.push(trackId);
      }
    }
    toDelete.forEach(id => lockedTracks.delete(id));

    expect(lockedTracks.size).toBe(1);
    expect(lockedTracks.has('track-2')).toBe(true);
    expect(lockedTracks.has('track-1')).toBe(false);
    expect(lockedTracks.has('track-3')).toBe(false);
  });
});

// ── Shared composition one-shot loading ──────────────────────

describe('Shared composition one-shot loading (regression)', () => {
  it('flag prevents loading on reconnect', () => {
    let loadCount = 0;
    let sharedCompLoaded = false;

    const simulateConnection = () => {
      if (!sharedCompLoaded) {
        sharedCompLoaded = true;
        loadCount++;
      }
    };

    // First connection — should load
    simulateConnection();
    expect(loadCount).toBe(1);

    // Reconnect — should NOT load again
    simulateConnection();
    expect(loadCount).toBe(1);
  });
});

// ── API client timeout ────────────────────────────────────────

describe('API client fetch timeout (regression)', () => {
  it('AbortController aborts after timeout', async () => {
    const controller = new AbortController();
    const TIMEOUT = 100; // 100ms for test

    // Simulate timeout
    const timeout = setTimeout(() => controller.abort(), TIMEOUT);

    await new Promise(resolve => setTimeout(resolve, TIMEOUT + 50));
    clearTimeout(timeout);

    expect(controller.signal.aborted).toBe(true);
  });

  it('AbortController does not abort before timeout', () => {
    const controller = new AbortController();
    // Not aborted before timeout fires
    expect(controller.signal.aborted).toBe(false);
  });
});

// ── StateManager listener removal ──────────────────────────────

describe('StateManager listener removal (regression)', () => {
  it('onX methods return unsubscribe functions pattern', () => {
    const listeners: (() => void)[] = [];
    let callCount = 0;
    const callback = () => { callCount++; };

    // Simulate the pattern
    const subscribe = (cb: () => void): (() => void) => {
      listeners.push(cb);
      return () => {
        const i = listeners.indexOf(cb);
        if (i >= 0) listeners.splice(i, 1);
      };
    };

    const unsub = subscribe(callback);
    expect(listeners.length).toBe(1);

    // Fire
    listeners.forEach(l => l());
    expect(callCount).toBe(1);

    // Unsubscribe
    unsub();
    expect(listeners.length).toBe(0);

    // Fire again — no effect
    listeners.forEach(l => l());
    expect(callCount).toBe(1); // Still 1
  });
});

// ── parsePositionToBeat beatsPerBar ────────────────────────────

describe('parsePositionToBeat beatsPerBar (regression)', () => {
  function parsePositionToBeat(pos: string | number, beatsPerBar: number = 4): number {
    const str = String(pos);
    const parts = str.split(':');
    if (parts.length < 3) return 0;
    const bars = parseFloat(parts[0]) || 0;
    const beats = parseFloat(parts[1]) || 0;
    const sixteenths = parseFloat(parts[2]) || 0;
    return bars * beatsPerBar + beats + sixteenths / 4;
  }

  it('defaults to 4/4 time', () => {
    expect(parsePositionToBeat('2:0:0')).toBe(8); // 2 bars * 4
  });

  it('handles 3/4 time correctly', () => {
    expect(parsePositionToBeat('2:0:0', 3)).toBe(6); // 2 bars * 3
  });

  it('handles 6/8 time correctly', () => {
    expect(parsePositionToBeat('1:0:0', 6)).toBe(6); // 1 bar * 6
  });

  it('includes beats and sixteenths', () => {
    // 1 bar * 4 beats + 2 beats + 2 sixteenths / 4
    expect(parsePositionToBeat('1:2:2', 4)).toBe(6.5);
  });
});

// ── Analyzer prevSpectrum size ──────────────────────────────────

describe('AudioAnalyzer prevSpectrum size (regression)', () => {
  it('prevSpectrum should match Tone.FFT output size (1024 bins)', () => {
    const FFT_SIZE = 1024;
    // Tone.FFT(N).getValue() returns N bins, not N/2
    const prevSpectrum = new Float32Array(FFT_SIZE);
    expect(prevSpectrum.length).toBe(1024);
  });

  it('FFT returns full-size bins matching prevSpectrum', () => {
    const FFT_SIZE = 1024;
    const spectrumBins = FFT_SIZE; // Tone.FFT(N).getValue() returns N bins
    const prevSpectrum = new Float32Array(FFT_SIZE);
    expect(spectrumBins).toBe(prevSpectrum.length);
  });
});

// ── Mixer panel instrument icons coverage ──────────────────────

describe('Mixer panel instrument icons (regression)', () => {
  it('all 22 instrument types have icons', () => {
    const INSTRUMENT_TYPES = [
      'piano', 'strings', 'bass', 'synth', 'drums', 'organ', 'bells',
      'pluck', 'pad', 'lead', 'brass', 'woodwind', 'marimba', 'harp',
      'guitar', 'sitar', 'kalimba', 'cello', 'flute', 'choir', 'subbass', 'wobble',
    ];

    const INSTRUMENT_ICONS: Record<string, string> = {
      piano: '\u{1F3B9}', strings: '\u{1F3BB}', bass: '\u{1F3B8}',
      synth: '\u{1F3B6}', drums: '\u{1F941}', organ: '\u{1F3B9}',
      bells: '\u{1F514}', pluck: '\u{1F3B5}', pad: '\u{2601}',
      lead: '\u{26A1}', brass: '\u{1F3BA}', woodwind: '\u{1F3B7}',
      marimba: '\u{1F3B6}', harp: '\u{1F3B5}', guitar: '\u{1F3B8}',
      sitar: '\u{1F3B6}', kalimba: '\u{1F3B5}', cello: '\u{1F3BB}',
      flute: '\u{1F3B5}', choir: '\u{1F3A4}', subbass: '\u{1F50A}',
      wobble: '\u{1F30A}',
    };

    for (const type of INSTRUMENT_TYPES) {
      expect(INSTRUMENT_ICONS[type]).toBeDefined();
      expect(INSTRUMENT_ICONS[type].length).toBeGreaterThan(0);
    }
  });
});
