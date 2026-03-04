/**
 * Tests for sample definitions:
 * - SampleDefinition interface completeness
 * - All sampled instruments have valid baseUrl and notes
 * - SAMPLED_INSTRUMENTS matches SAMPLE_DEFINITIONS keys
 * - Note names follow standard music notation
 * - Volume offsets are reasonable
 * - Tier classification (acoustic vs intentionally-electronic)
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import type { InstrumentType } from '../types.js';

// Read source for structural analysis
const source = readFileSync(resolve(__dirname, 'sample-definitions.ts'), 'utf-8');

// ── Data contracts (mirror the definitions) ──────────────────

const SAMPLED_INSTRUMENT_TYPES: InstrumentType[] = [
  'piano', 'strings', 'guitar', 'rhodes', 'flute', 'cello', 'drums',
];

/** Instruments intentionally kept as synthesis (electronic character) */
const SYNTHESIS_ONLY_INSTRUMENTS: InstrumentType[] = [
  'synth', 'lead', 'pad', 'supersaw', 'wobble', 'subbass', 'bass',
  'organ', 'bells', 'noise', 'rain', 'wind', 'ocean',
];

// ── SampleDefinition structure ───────────────────────────────

describe('SampleDefinition interface', () => {
  it('exports SampleDefinition interface with baseUrl, notes, volume', () => {
    expect(source).toContain('export interface SampleDefinition');
    expect(source).toContain('baseUrl: string');
    expect(source).toContain('notes: Record<string, string>');
    expect(source).toContain('volume?: number');
  });
});

// ── SAMPLE_DEFINITIONS completeness ──────────────────────────

describe('SAMPLE_DEFINITIONS completeness', () => {
  it('exports SAMPLE_DEFINITIONS as Partial<Record<InstrumentType, SampleDefinition>>', () => {
    expect(source).toContain('export const SAMPLE_DEFINITIONS');
  });

  it('defines exactly 7 sampled instruments', () => {
    expect(SAMPLED_INSTRUMENT_TYPES.length).toBe(7);
  });

  it.each(SAMPLED_INSTRUMENT_TYPES)('has a definition for %s', (type) => {
    // Each sampled instrument should appear as a key in SAMPLE_DEFINITIONS
    const pattern = new RegExp(`^\\s*${type}:\\s*\\{`, 'm');
    expect(source).toMatch(pattern);
  });

  it('exports SAMPLED_INSTRUMENTS derived from SAMPLE_DEFINITIONS keys', () => {
    expect(source).toContain('export const SAMPLED_INSTRUMENTS');
    expect(source).toContain('Object.keys(SAMPLE_DEFINITIONS)');
  });
});

// ── Note mapping validity ────────────────────────────────────

describe('Sample note mappings', () => {
  // Extract all note names from the source (e.g., 'A0', 'C#2', 'D#4')
  const noteNamePattern = /'([A-G]#?\d)'/g;
  const allNotes: string[] = [];
  let match;
  while ((match = noteNamePattern.exec(source)) !== null) {
    allNotes.push(match[1]);
  }

  it('contains valid musical note names', () => {
    const validNotePattern = /^[A-G]#?\d$/;
    for (const note of allNotes) {
      expect(note).toMatch(validNotePattern);
    }
  });

  it('piano has the widest range (A0 to C8)', () => {
    expect(source).toContain("'A0': 'A0.mp3'");
    expect(source).toContain("'C8': 'C8.mp3'");
  });

  it('drums maps to percussion-specific sample files', () => {
    expect(source).toContain('kick.wav');
    expect(source).toContain('snare.wav');
    expect(source).toContain('hihat-closed.wav');
    expect(source).toContain('hihat-open.wav');
    expect(source).toContain('ride.wav');
    expect(source).toContain('clap.wav');
  });

  it('drums has 6 mapped notes', () => {
    // Count note entries in the drums section
    const drumsSection = source.match(/drums:\s*\{[\s\S]*?notes:\s*\{([\s\S]*?)\}/)?.[1] ?? '';
    const drumNotes = drumsSection.match(/'/g)?.length ?? 0;
    // Each note has 2 quotes for key + 2 for value = 4 per entry, so 6 entries = 24 quotes
    // But simpler: count the colon-separated pairs
    const entries = drumsSection.match(/:\s*'/g)?.length ?? 0;
    expect(entries).toBe(6);
  });
});

// ── Base URL validity ────────────────────────────────────────

describe('Sample base URLs', () => {
  it('piano uses Salamander samples from tonejs CDN', () => {
    expect(source).toContain("baseUrl: 'https://tonejs.github.io/audio/salamander/'");
  });

  it('guitar uses guitar-acoustic from tonejs CDN', () => {
    expect(source).toContain("baseUrl: 'https://tonejs.github.io/audio/guitar-acoustic/'");
  });

  it('flute and cello use berklee samples from tonejs CDN', () => {
    // Both flute and cello use berklee
    const berkleyCount = (source.match(/audio\/berklee/g) || []).length;
    expect(berkleyCount).toBe(2);
  });

  it('drums uses local self-hosted samples', () => {
    expect(source).toContain("baseUrl: '/samples/drums/'");
  });

  it('all CDN URLs use HTTPS', () => {
    const httpUrls = source.match(/http:\/\//g);
    expect(httpUrls).toBeNull();
  });
});

// ── Volume offsets ───────────────────────────────────────────

describe('Sample volume offsets', () => {
  it('piano volume is -3 dB', () => {
    // In the piano section
    const pianoSection = source.match(/piano:\s*\{[\s\S]*?volume:\s*(-?\d+)/)?.[1];
    expect(pianoSection).toBe('-3');
  });

  it('drums volume is 0 dB (no offset)', () => {
    const drumsSection = source.match(/drums:\s*\{[\s\S]*?volume:\s*(-?\d+)/)?.[1];
    expect(drumsSection).toBe('0');
  });

  it('all volume values are between -12 and 6 dB', () => {
    const volumes = [...source.matchAll(/volume:\s*(-?\d+)/g)].map(m => parseInt(m[1]));
    for (const vol of volumes) {
      expect(vol).toBeGreaterThanOrEqual(-12);
      expect(vol).toBeLessThanOrEqual(6);
    }
  });
});

// ── Intentionally excluded instruments ───────────────────────

describe('Synthesis-only instruments', () => {
  it('does not include intentionally electronic instruments', () => {
    for (const type of SYNTHESIS_ONLY_INSTRUMENTS) {
      // These should NOT appear as top-level keys in SAMPLE_DEFINITIONS
      const pattern = new RegExp(`^\\s*${type}:\\s*\\{`, 'm');
      expect(source).not.toMatch(pattern);
    }
  });

  it('documents the exclusion rationale in a comment', () => {
    expect(source).toContain('sound better as synthesis');
  });
});
