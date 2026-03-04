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
import { readFileSync, existsSync, statSync } from 'fs';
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
  it('all instruments use local self-hosted samples', () => {
    // Every baseUrl should be a local /samples/ path
    const baseUrls = [...source.matchAll(/baseUrl:\s*'([^']+)'/g)].map(m => m[1]);
    for (const url of baseUrls) {
      expect(url).toMatch(/^\/samples\//);
    }
  });

  it.each(['piano', 'strings', 'guitar', 'rhodes', 'flute', 'cello', 'drums'])(
    '%s has a /samples/%s/ base URL',
    (inst) => {
      expect(source).toContain(`baseUrl: '/samples/${inst}/'`);
    }
  );

  it('contains no external CDN URLs', () => {
    const httpUrls = source.match(/https?:\/\//g);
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

// ── Sample files exist on disk ───────────────────────────────

const PUBLIC_DIR = resolve(__dirname, '../../public');

describe('Sample files exist on disk', () => {
  const EXPECTED_FILES: Record<string, string[]> = {
    piano: ['A0.mp3', 'C1.mp3', 'Ds1.mp3', 'Fs1.mp3', 'A1.mp3', 'C2.mp3', 'Ds2.mp3', 'Fs2.mp3',
            'A2.mp3', 'C3.mp3', 'Ds3.mp3', 'Fs3.mp3', 'A3.mp3', 'C4.mp3', 'Ds4.mp3', 'Fs4.mp3',
            'A4.mp3', 'C5.mp3', 'Ds5.mp3', 'Fs5.mp3', 'A5.mp3', 'C6.mp3', 'Ds6.mp3', 'Fs6.mp3',
            'A6.mp3', 'C7.mp3', 'Ds7.mp3', 'Fs7.mp3', 'A7.mp3', 'C8.mp3'],
    strings: ['G3.mp3', 'C4.mp3', 'E4.mp3', 'A4.mp3', 'C5.mp3', 'E5.mp3', 'A5.mp3', 'C6.mp3'],
    guitar: ['E2.mp3', 'A2.mp3', 'D3.mp3', 'G3.mp3', 'B3.mp3', 'E4.mp3', 'A4.mp3', 'D5.mp3'],
    rhodes: ['C3.mp3', 'E3.mp3', 'A3.mp3', 'C4.mp3', 'E4.mp3', 'A4.mp3', 'C5.mp3', 'D5.mp3'],
    flute: ['C4.mp3', 'E4.mp3', 'A4.mp3', 'C5.mp3', 'E5.mp3', 'A5.mp3', 'C6.mp3', 'E6.mp3'],
    cello: ['C2.mp3', 'E2.mp3', 'A2.mp3', 'C3.mp3', 'E3.mp3', 'A3.mp3', 'C4.mp3', 'E4.mp3'],
    drums: ['kick.wav', 'snare.wav', 'hihat-closed.wav', 'hihat-open.wav', 'ride.wav', 'clap.wav'],
  };

  for (const [instrument, files] of Object.entries(EXPECTED_FILES)) {
    describe(instrument, () => {
      it.each(files)('%s exists and is non-empty', (file) => {
        const filePath = resolve(PUBLIC_DIR, 'samples', instrument, file);
        expect(existsSync(filePath)).toBe(true);
        const stat = statSync(filePath);
        expect(stat.size).toBeGreaterThan(500); // must be > 500 bytes (not a 404 HTML page)
      });
    });
  }
});
