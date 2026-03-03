/**
 * Tests for Instrument Metadata data integrity.
 *
 * Validates that all 38 instrument types have complete metadata entries with
 * valid categories, colors, particle shapes, and preview data.
 */
import { describe, it, expect } from 'vitest';
import { INSTRUMENT_METADATA } from './instrument-metadata.js';
import type { InstrumentMeta } from './instrument-metadata.js';
import type { InstrumentType } from '../types.js';

const ALL_INSTRUMENTS: InstrumentType[] = [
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

const VALID_CATEGORIES = new Set([
  'keys', 'strings', 'bass', 'synth', 'percussion', 'wind', 'vocal', 'world', 'nature',
]);

const VALID_PARTICLE_SHAPES = new Set([
  'diamond', 'circle', 'burst', 'trail', 'cloud', 'star',
]);

const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{3,8}$/;
const RGBA_COLOR_REGEX = /^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*(,\s*[\d.]+\s*)?\)$/;

// ── Collection-Level Integrity ───────────────────────────────────

describe('Instrument Metadata collection', () => {
  it('has entries for all 38 instrument types', () => {
    for (const instrument of ALL_INSTRUMENTS) {
      expect(INSTRUMENT_METADATA).toHaveProperty(instrument);
    }
  });

  it('has exactly 38 entries', () => {
    expect(Object.keys(INSTRUMENT_METADATA).length).toBe(38);
  });

  it('has no duplicate entries (keys are unique by definition of Record)', () => {
    const keys = Object.keys(INSTRUMENT_METADATA);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('covers multiple categories for variety', () => {
    const categories = new Set(Object.values(INSTRUMENT_METADATA).map(m => m.category));
    expect(categories.size).toBeGreaterThanOrEqual(5);
  });

  it('uses multiple particle shapes for visual variety', () => {
    const shapes = new Set(Object.values(INSTRUMENT_METADATA).map(m => m.particleShape));
    expect(shapes.size).toBeGreaterThanOrEqual(4);
  });

  it('all names are unique', () => {
    const names = Object.values(INSTRUMENT_METADATA).map(m => m.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

// ── Per-Instrument Integrity ─────────────────────────────────────

describe.each(ALL_INSTRUMENTS)('Instrument "%s"', (instrument: InstrumentType) => {
  const meta: InstrumentMeta = INSTRUMENT_METADATA[instrument];

  it('has a non-empty name', () => {
    expect(typeof meta.name).toBe('string');
    expect(meta.name.length).toBeGreaterThan(0);
  });

  it('has a valid category', () => {
    expect(VALID_CATEGORIES.has(meta.category)).toBe(true);
  });

  it('has a non-empty description', () => {
    expect(typeof meta.description).toBe('string');
    expect(meta.description.length).toBeGreaterThan(0);
  });

  it('has a valid hex or rgba color', () => {
    const isHex = HEX_COLOR_REGEX.test(meta.color);
    const isRgba = RGBA_COLOR_REGEX.test(meta.color);
    expect(isHex || isRgba).toBe(true);
  });

  it('has a valid particle shape', () => {
    expect(VALID_PARTICLE_SHAPES.has(meta.particleShape)).toBe(true);
  });

  it('has at least 3 preview notes', () => {
    expect(meta.previewNotes.length).toBeGreaterThanOrEqual(3);
  });

  it('has previewDurations matching previewNotes length', () => {
    expect(meta.previewDurations.length).toBe(meta.previewNotes.length);
  });

  it('has preview notes that are valid MIDI pitches (0-127)', () => {
    for (const note of meta.previewNotes) {
      expect(note).toBeGreaterThanOrEqual(0);
      expect(note).toBeLessThanOrEqual(127);
    }
  });

  it('has preview durations that are positive numbers', () => {
    for (const dur of meta.previewDurations) {
      expect(dur).toBeGreaterThan(0);
    }
  });
});

// ── Field Type Contracts ─────────────────────────────────────────

describe('InstrumentMeta field contracts', () => {
  const allMeta = Object.values(INSTRUMENT_METADATA);

  it('all names are strings', () => {
    for (const meta of allMeta) {
      expect(typeof meta.name).toBe('string');
    }
  });

  it('all descriptions are strings', () => {
    for (const meta of allMeta) {
      expect(typeof meta.description).toBe('string');
    }
  });

  it('all colors are strings', () => {
    for (const meta of allMeta) {
      expect(typeof meta.color).toBe('string');
    }
  });

  it('all previewNotes are arrays of numbers', () => {
    for (const meta of allMeta) {
      expect(Array.isArray(meta.previewNotes)).toBe(true);
      for (const n of meta.previewNotes) {
        expect(typeof n).toBe('number');
      }
    }
  });

  it('all previewDurations are arrays of numbers', () => {
    for (const meta of allMeta) {
      expect(Array.isArray(meta.previewDurations)).toBe(true);
      for (const d of meta.previewDurations) {
        expect(typeof d).toBe('number');
      }
    }
  });
});
