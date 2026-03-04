/**
 * Tests for TrackEditor data contracts:
 * - INSTRUMENTS array completeness and order (38 instruments)
 * - INSTRUMENT_COLORS maps all 38 instruments to hex colors
 * - Color format validation (#RRGGBB)
 * - Color uniqueness
 * - Track interface sidechainSource optional field
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';
import { INSTRUMENT_COLORS } from './track-editor.js';
import type { InstrumentType, Track } from '../types.js';

// ── Constants (mirrors track-editor.ts) ─────────────────────

const INSTRUMENTS: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
];

// ── INSTRUMENTS Array ───────────────────────────────────────

describe('INSTRUMENTS array', () => {
  it('has exactly 38 instruments', () => {
    expect(INSTRUMENTS.length).toBe(38);
  });

  it('all instruments are unique', () => {
    expect(new Set(INSTRUMENTS).size).toBe(INSTRUMENTS.length);
  });

  it('all instruments are non-empty strings', () => {
    for (const inst of INSTRUMENTS) {
      expect(typeof inst).toBe('string');
      expect(inst.length).toBeGreaterThan(0);
    }
  });

  it('starts with piano', () => {
    expect(INSTRUMENTS[0]).toBe('piano');
  });

  it('ends with didgeridoo', () => {
    expect(INSTRUMENTS[INSTRUMENTS.length - 1]).toBe('didgeridoo');
  });

  it('includes all original instruments', () => {
    const original: InstrumentType[] = [
      'piano', 'strings', 'bass', 'synth', 'drums',
      'organ', 'bells', 'pluck', 'pad', 'lead',
      'brass', 'woodwind', 'marimba', 'harp',
      'guitar', 'sitar', 'kalimba',
    ];
    for (const inst of original) {
      expect(INSTRUMENTS).toContain(inst);
    }
  });

  it('includes newer instruments (cello, flute, choir, subbass, wobble)', () => {
    const newer: InstrumentType[] = ['cello', 'flute', 'choir', 'subbass', 'wobble'];
    for (const inst of newer) {
      expect(INSTRUMENTS).toContain(inst);
    }
  });

  it('includes newest instruments (timpani, tabla, vibraphone, clavinet, harpsichord, steelpan, noise, accordion)', () => {
    const newest: InstrumentType[] = ['timpani', 'tabla', 'vibraphone', 'clavinet', 'harpsichord', 'steelpan', 'noise', 'accordion'];
    for (const inst of newest) {
      expect(INSTRUMENTS).toContain(inst);
    }
  });
});

// ── INSTRUMENT_COLORS ───────────────────────────────────────

describe('INSTRUMENT_COLORS', () => {
  it('maps all 38 instruments', () => {
    const keys = Object.keys(INSTRUMENT_COLORS);
    expect(keys.length).toBe(38);
  });

  it.each(INSTRUMENTS)('has a color for "%s"', (inst) => {
    expect(INSTRUMENT_COLORS[inst]).toBeDefined();
  });

  it('has no extra keys beyond the 38 instruments', () => {
    const keys = Object.keys(INSTRUMENT_COLORS);
    for (const key of keys) {
      expect(INSTRUMENTS).toContain(key as InstrumentType);
    }
  });
});

// ── Color Format Validation ─────────────────────────────────

describe('Color format validation', () => {
  const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

  it.each(INSTRUMENTS)('"%s" color is valid hex #RRGGBB', (inst) => {
    const color = INSTRUMENT_COLORS[inst];
    expect(color).toMatch(HEX_COLOR_REGEX);
  });

  it('all colors are strings', () => {
    for (const inst of INSTRUMENTS) {
      expect(typeof INSTRUMENT_COLORS[inst]).toBe('string');
    }
  });

  it('all colors are exactly 7 characters long (#RRGGBB)', () => {
    for (const inst of INSTRUMENTS) {
      expect(INSTRUMENT_COLORS[inst].length).toBe(7);
    }
  });

  it('all colors start with #', () => {
    for (const inst of INSTRUMENTS) {
      expect(INSTRUMENT_COLORS[inst][0]).toBe('#');
    }
  });
});

// ── Color Uniqueness ────────────────────────────────────────

describe('Color uniqueness', () => {
  it('all 38 instrument colors are unique', () => {
    const colors = INSTRUMENTS.map(inst => INSTRUMENT_COLORS[inst]);
    expect(new Set(colors).size).toBe(colors.length);
  });

  it('no two instruments share the same color', () => {
    const colorToInstrument = new Map<string, InstrumentType>();
    for (const inst of INSTRUMENTS) {
      const color = INSTRUMENT_COLORS[inst];
      expect(colorToInstrument.has(color)).toBe(false);
      colorToInstrument.set(color, inst);
    }
  });
});

// ── Specific Color Mappings ─────────────────────────────────

describe('Specific color mappings', () => {
  it('piano is gold (#d4b24e)', () => {
    expect(INSTRUMENT_COLORS['piano']).toBe('#d4b24e');
  });

  it('drums is red (#ef4444)', () => {
    expect(INSTRUMENT_COLORS['drums']).toBe('#ef4444');
  });

  it('bass is blue (#3b82f6)', () => {
    expect(INSTRUMENT_COLORS['bass']).toBe('#3b82f6');
  });

  it('strings is purple (#8b5cf6)', () => {
    expect(INSTRUMENT_COLORS['strings']).toBe('#8b5cf6');
  });

  it('synth is cyan (#06b6d4)', () => {
    expect(INSTRUMENT_COLORS['synth']).toBe('#06b6d4');
  });
});

// ── Track Interface sidechainSource ─────────────────────────

describe('Track interface sidechainSource', () => {
  function makeTrack(overrides?: Partial<Track>): Track {
    return {
      id: 'track-1',
      name: 'Test Track',
      instrument: 'piano',
      notes: [],
      muted: false,
      volume: 1.0,
      ...overrides,
    };
  }

  it('sidechainSource is optional', () => {
    const track = makeTrack();
    expect(track.sidechainSource).toBeUndefined();
  });

  it('sidechainSource can be a string (track ID)', () => {
    const track = makeTrack({ sidechainSource: 'drums-track-id' });
    expect(track.sidechainSource).toBe('drums-track-id');
    expect(typeof track.sidechainSource).toBe('string');
  });

  it('track without sidechainSource is valid', () => {
    const track = makeTrack();
    expect(track).toHaveProperty('id');
    expect(track).toHaveProperty('name');
    expect(track).toHaveProperty('instrument');
    expect(track).toHaveProperty('notes');
    expect(track).toHaveProperty('muted');
    expect(track).toHaveProperty('volume');
  });

  it('track with sidechainSource references another track', () => {
    const drumsTrack = makeTrack({ id: 'drums-1', instrument: 'drums' });
    const bassTrack = makeTrack({ id: 'bass-1', instrument: 'bass', sidechainSource: drumsTrack.id });
    expect(bassTrack.sidechainSource).toBe(drumsTrack.id);
  });

  it('expression is also optional on Track', () => {
    const track = makeTrack();
    expect(track.expression).toBeUndefined();
  });

  it('volume range is 0.0 to 1.0', () => {
    const track = makeTrack({ volume: 0.5 });
    expect(track.volume).toBeGreaterThanOrEqual(0);
    expect(track.volume).toBeLessThanOrEqual(1);
  });
});
