/**
 * Tests for share utilities: compression, decompression, and URL generation.
 *
 * Validates round-trip fidelity, size reduction, edge cases for minimal and
 * complex compositions, and fallback behavior for oversized URLs.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { compressComposition, decompressComposition, generateShareUrl } from './share.js';
import type { Composition } from '../types.js';

// ── Test Fixtures ────────────────────────────────────────────────

function makeMinimalComposition(): Composition {
  return {
    metadata: {
      title: 'Test',
      tempo: 120,
      key: { root: 'C', mode: 'major' },
      timeSignature: { numerator: 4, denominator: 4 },
    },
    tracks: [],
    history: [],
  };
}

function makeCompositionWithNotes(): Composition {
  return {
    metadata: {
      title: 'Song With Notes',
      tempo: 140,
      key: { root: 'D', mode: 'minor' },
      timeSignature: { numerator: 4, denominator: 4 },
    },
    tracks: [
      {
        id: 'track-1',
        name: 'Piano',
        instrument: 'piano',
        notes: [
          { pitch: 60, startBeat: 1, duration: 1, velocity: 80, trackId: 'track-1' },
          { pitch: 64, startBeat: 2, duration: 0.5, velocity: 90, trackId: 'track-1' },
          { pitch: 67, startBeat: 3, duration: 1.5, velocity: 70, trackId: 'track-1' },
        ],
        muted: false,
        volume: 0.8,
      },
    ],
    history: [{ timestamp: 1000, action: 'add_notes', details: 'Added 3 notes' }],
  };
}

function makeFullComposition(): Composition {
  return {
    metadata: {
      title: 'Full Composition',
      tempo: 128,
      key: { root: 'A', mode: 'minor' },
      timeSignature: { numerator: 4, denominator: 4 },
    },
    tracks: [
      {
        id: 'track-1',
        name: 'Lead',
        instrument: 'lead',
        notes: [
          { pitch: 72, startBeat: 1, duration: 0.5, velocity: 100, trackId: 'track-1', articulation: 'accent' },
          { pitch: 74, startBeat: 2, duration: 0.25, velocity: 80, trackId: 'track-1', articulation: 'staccato' },
          { pitch: 76, startBeat: 3, duration: 1, velocity: 90, trackId: 'track-1' },
        ],
        muted: false,
        volume: 0.9,
      },
      {
        id: 'track-2',
        name: 'Bass',
        instrument: 'bass',
        notes: [
          { pitch: 36, startBeat: 1, duration: 2, velocity: 110, trackId: 'track-2' },
          { pitch: 41, startBeat: 3, duration: 2, velocity: 100, trackId: 'track-2' },
        ],
        muted: false,
        volume: 0.7,
      },
    ],
    history: [],
    sections: [
      {
        id: 'sec-1',
        name: 'Intro',
        type: 'intro',
        startBeat: 1,
        endBeat: 17,
        energyLevel: 0.3,
        visualMode: 'domain-warp',
        transitionIn: 'crossfade',
      },
    ],
    automation: [
      {
        id: 'auto-1',
        trackId: 'track-1',
        param: 'volume',
        points: [
          { beat: 1, value: 0.5, curve: 'linear' },
          { beat: 16, value: 1.0, curve: 'smooth' },
        ],
      },
    ],
    visualizationMode: 'julia',
  };
}

function makeLargeComposition(): Composition {
  const notes = [];
  for (let i = 0; i < 2000; i++) {
    notes.push({
      pitch: 40 + (i % 48),
      startBeat: 1 + i * 0.25,
      duration: 0.25,
      velocity: 60 + (i % 40),
      trackId: 'track-large',
    });
  }
  return {
    metadata: {
      title: 'Very Large Composition',
      tempo: 120,
      key: { root: 'C', mode: 'major' },
      timeSignature: { numerator: 4, denominator: 4 },
    },
    tracks: [
      {
        id: 'track-large',
        name: 'Many Notes',
        instrument: 'synth',
        notes,
        muted: false,
        volume: 0.8,
      },
    ],
    history: [],
  };
}

// Mock window.location for generateShareUrl tests
beforeAll(() => {
  if (typeof globalThis.window === 'undefined') {
    (globalThis as unknown as Record<string, unknown>).window = {} as Window;
  }
  Object.defineProperty(globalThis.window, 'location', {
    value: {
      origin: 'https://example.com',
      pathname: '/app',
      hash: '#/',
    },
    writable: true,
    configurable: true,
  });
});

// ── compressComposition() ────────────────────────────────────────

describe('compressComposition()', () => {
  it('returns a non-empty string', () => {
    const result = compressComposition(makeMinimalComposition());
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('returns a URL-safe base64 string (no +, /, or = characters)', () => {
    const result = compressComposition(makeCompositionWithNotes());
    expect(result).not.toMatch(/[+/=]/);
  });

  it('compressed output is shorter than raw JSON for non-trivial compositions', () => {
    const comp = makeCompositionWithNotes();
    const json = JSON.stringify(comp);
    const compressed = compressComposition(comp);
    expect(compressed.length).toBeLessThan(json.length);
  });

  it('handles minimal composition (just metadata, no tracks)', () => {
    const result = compressComposition(makeMinimalComposition());
    expect(result.length).toBeGreaterThan(0);
  });

  it('handles composition with sections and automation', () => {
    const result = compressComposition(makeFullComposition());
    expect(result.length).toBeGreaterThan(0);
  });

  it('strips history from compressed output', () => {
    const comp = makeCompositionWithNotes();
    const compressed = compressComposition(comp);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.history).toEqual([]);
  });

  it('preserves non-normal articulations in compressed output', () => {
    const comp = makeFullComposition();
    const compressed = compressComposition(comp);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    const firstNote = restored!.tracks[0].notes[0];
    expect(firstNote.articulation).toBe('accent');
  });

  it('omits normal articulation to save space', () => {
    const comp = makeMinimalComposition();
    comp.tracks = [{
      id: 't1',
      name: 'Test',
      instrument: 'piano',
      notes: [{ pitch: 60, startBeat: 1, duration: 1, velocity: 80, trackId: 't1', articulation: 'normal' }],
      muted: false,
      volume: 0.8,
    }];
    const compressed = compressComposition(comp);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    // 'normal' articulation should be stripped (undefined)
    expect(restored!.tracks[0].notes[0].articulation).toBeUndefined();
  });
});

// ── decompressComposition() ──────────────────────────────────────

describe('decompressComposition()', () => {
  it('round-trips a minimal composition', () => {
    const original = makeMinimalComposition();
    const compressed = compressComposition(original);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.metadata).toEqual(original.metadata);
    expect(restored!.tracks).toEqual([]);
  });

  it('round-trips composition with notes', () => {
    const original = makeCompositionWithNotes();
    const compressed = compressComposition(original);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.metadata).toEqual(original.metadata);
    expect(restored!.tracks.length).toBe(1);
    expect(restored!.tracks[0].notes.length).toBe(3);
    expect(restored!.tracks[0].notes[0].pitch).toBe(60);
    expect(restored!.tracks[0].notes[2].velocity).toBe(70);
  });

  it('round-trips sections', () => {
    const original = makeFullComposition();
    const compressed = compressComposition(original);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.sections).toBeDefined();
    expect(restored!.sections!.length).toBe(1);
    expect(restored!.sections![0].type).toBe('intro');
    expect(restored!.sections![0].visualMode).toBe('domain-warp');
  });

  it('round-trips automation', () => {
    const original = makeFullComposition();
    const compressed = compressComposition(original);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.automation).toBeDefined();
    expect(restored!.automation!.length).toBe(1);
    expect(restored!.automation![0].points.length).toBe(2);
  });

  it('round-trips visualizationMode', () => {
    const original = makeFullComposition();
    const compressed = compressComposition(original);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.visualizationMode).toBe('julia');
  });

  it('returns null on invalid base64 input', () => {
    expect(decompressComposition('!!not-valid-base64@@')).toBeNull();
  });

  it('returns null on valid base64 but non-compressed data', () => {
    expect(decompressComposition('aGVsbG8gd29ybGQ')).toBeNull();
  });

  it('preserves track instrument and volume', () => {
    const original = makeCompositionWithNotes();
    const compressed = compressComposition(original);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.tracks[0].instrument).toBe('piano');
    expect(restored!.tracks[0].volume).toBe(0.8);
  });
});

// ── generateShareUrl() ───────────────────────────────────────────

describe('generateShareUrl()', () => {
  it('returns { url } for small compositions', () => {
    const result = generateShareUrl(makeMinimalComposition());
    expect(result.url).toBeTruthy();
    expect(result.url.length).toBeGreaterThan(0);
    expect(result.fallbackJson).toBeNull();
  });

  it('url starts with the origin and pathname', () => {
    const result = generateShareUrl(makeMinimalComposition());
    expect(result.url).toMatch(/^https:\/\/example\.com\/app\?c=/);
  });

  it('url contains the compressed composition as query param', () => {
    const result = generateShareUrl(makeCompositionWithNotes());
    expect(result.url).toContain('?c=');
  });

  it('url ends with the viewer hash', () => {
    const result = generateShareUrl(makeMinimalComposition());
    expect(result.url).toMatch(/#\/viewer$/);
  });

  it('returns { fallbackJson } for very large compositions', () => {
    const result = generateShareUrl(makeLargeComposition());
    // Large composition should exceed URL length limit
    expect(result.fallbackJson).not.toBeNull();
    expect(result.url).toBe('');
  });

  it('fallbackJson is valid JSON when returned', () => {
    const result = generateShareUrl(makeLargeComposition());
    if (result.fallbackJson) {
      expect(() => JSON.parse(result.fallbackJson!)).not.toThrow();
    }
  });

  it('fallbackJson contains composition metadata', () => {
    const result = generateShareUrl(makeLargeComposition());
    if (result.fallbackJson) {
      const parsed = JSON.parse(result.fallbackJson!);
      expect(parsed.metadata.title).toBe('Very Large Composition');
    }
  });

  it('composition from url query can be decompressed', () => {
    const original = makeCompositionWithNotes();
    const result = generateShareUrl(original);
    if (result.url) {
      const encoded = result.url.split('?c=')[1].split('#')[0];
      const restored = decompressComposition(encoded);
      expect(restored).not.toBeNull();
      expect(restored!.metadata.title).toBe('Song With Notes');
    }
  });
});
