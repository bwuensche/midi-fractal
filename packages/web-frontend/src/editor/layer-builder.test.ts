/**
 * Regression tests for LayerBuilder.generate() function call signatures.
 *
 * Bug: generateMelody, generateBassLine, and generateTexture were called
 * with a single object argument, but they expect (key, options, ...) as
 * separate arguments. This caused:
 *   TypeError: Cannot destructure property 'contour' of 'options' as it is undefined.
 *
 * Fix: Split calls into proper multi-argument form:
 *   generateMelody(key, { contour, startBeat, beats, ... }, chordTones)
 *   generateBassLine(key, harmonicRhythm, { style, startBeat, beats, ... })
 *   generateTexture(key, harmonicRhythm, { type, startBeat, beats, ... })
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import {
  generateMelody, generateBassLine, generateTexture, generateDrumPattern,
  resolveRomanNumeral, getChordPitches,
} from '@midi-fractal/shared';
import type { KeySignature, HarmonicEvent } from '@midi-fractal/shared';

const layerBuilderSrc = readFileSync(
  resolve(__dirname, 'layer-builder.ts'), 'utf-8'
);

// ══════════════════════════════════════════════════════════════
// Structural: verify layer-builder.ts call signatures
// ══════════════════════════════════════════════════════════════

describe('LayerBuilder generate() call signatures (structural)', () => {
  it('imports resolveChord for chord tone derivation', () => {
    expect(layerBuilderSrc).toContain('resolveChord');
  });

  it('generateMelody is called with (key, options, chordTones) — not single object', () => {
    // Must call generateMelody(key, { ... }, chordTones)
    // NOT generateMelody({ key, ... })
    expect(layerBuilderSrc).toContain('generateMelody(key, {');
    expect(layerBuilderSrc).not.toMatch(/generateMelody\(\{\s*\n?\s*key,/);
  });

  it('generateMelody options use rhythmDensity (not density)', () => {
    const melodyCall = layerBuilderSrc.match(
      /generateMelody\(key,\s*\{([\s\S]*?)\},\s*chordTones\)/
    );
    expect(melodyCall).toBeTruthy();
    expect(melodyCall![1]).toContain('rhythmDensity');
    expect(melodyCall![1]).not.toMatch(/\bdensity:/);
  });

  it('generateMelody passes chordTones as third argument', () => {
    expect(layerBuilderSrc).toMatch(/generateMelody\(key,\s*\{[\s\S]*?\},\s*chordTones\)/);
  });

  it('chordTones are derived from harmonicRhythm via resolveChord + getChordPitches', () => {
    const melodyCase = layerBuilderSrc.match(
      /case 'melody':\s*\{([\s\S]*?)break;\s*\}/
    );
    expect(melodyCase).toBeTruthy();
    const body = melodyCase![1];
    expect(body).toContain('resolveChord(h.chord, key)');
    expect(body).toContain('getChordPitches(resolved.root, resolved.quality');
  });

  it('generateBassLine is called with (key, harmonicRhythm, options) — not single object', () => {
    expect(layerBuilderSrc).toContain('generateBassLine(key, harmonicRhythm, {');
    expect(layerBuilderSrc).not.toMatch(/generateBassLine\(\{\s*\n?\s*key,/);
  });

  it('generateTexture is called with (key, harmonicRhythm, options) — not single object', () => {
    expect(layerBuilderSrc).toContain('generateTexture(key, harmonicRhythm, {');
    expect(layerBuilderSrc).not.toMatch(/generateTexture\(\{\s*\n?\s*key,/);
  });

  it('generateDrumPattern is still called with single options object', () => {
    expect(layerBuilderSrc).toMatch(/generateDrumPattern\(\{/);
  });
});

// ══════════════════════════════════════════════════════════════
// Behavioral: verify generation functions work with correct args
// ══════════════════════════════════════════════════════════════

const TEST_KEY: KeySignature = { root: 'C', mode: 'major' };

function buildHarmonicRhythm(key: KeySignature, startBeat: number, beats: number): HarmonicEvent[] {
  const numerals = key.mode === 'major'
    ? ['I', 'IV', 'V', 'I'] as const
    : ['i', 'iv', 'v', 'i'] as const;
  const chordDuration = Math.max(1, Math.floor(beats / 4));
  const events: HarmonicEvent[] = [];
  for (let i = 0; i < 4; i++) {
    const sb = startBeat + i * chordDuration;
    if (sb >= startBeat + beats) break;
    const resolved = resolveRomanNumeral(numerals[i], key);
    events.push({
      chord: { root: resolved.root, quality: resolved.quality },
      startBeat: sb,
      duration: chordDuration,
    });
  }
  return events;
}

describe('generateMelody behavioral regression', () => {
  const harmonicRhythm = buildHarmonicRhythm(TEST_KEY, 1, 16);
  const chordTones = harmonicRhythm.map(h => ({
    startBeat: h.startBeat,
    pitches: getChordPitches(
      (h.chord as { root: string; quality: string }).root,
      (h.chord as { root: string; quality: string }).quality as any,
      4,
    ),
  }));

  it('does not throw with correct (key, options, chordTones) signature', () => {
    expect(() => {
      generateMelody(TEST_KEY, {
        contour: 'arch',
        startBeat: 1,
        beats: 16,
        rhythmDensity: 'moderate',
        phraseLength: 4,
        octave: 4,
      }, chordTones);
    }).not.toThrow();
  });

  it('returns an array of notes with required fields', () => {
    const notes = generateMelody(TEST_KEY, {
      contour: 'ascending',
      startBeat: 1,
      beats: 16,
      rhythmDensity: 'moderate',
      octave: 4,
    });
    expect(Array.isArray(notes)).toBe(true);
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) {
      expect(note).toHaveProperty('pitch');
      expect(note).toHaveProperty('startBeat');
      expect(note).toHaveProperty('duration');
      expect(note).toHaveProperty('velocity');
      expect(typeof note.pitch).toBe('number');
      expect(note.duration).toBeGreaterThan(0);
    }
  });

  it('throws when called with wrong single-object signature (old bug pattern)', () => {
    // This verifies the old buggy call pattern actually fails
    expect(() => {
      (generateMelody as any)({
        key: TEST_KEY,
        startBeat: 1,
        beats: 16,
        contour: 'arch',
        density: 'moderate',
        phraseLength: 4,
        octave: 4,
      });
    }).toThrow();
  });
});

describe('generateBassLine behavioral regression', () => {
  const harmonicRhythm = buildHarmonicRhythm(TEST_KEY, 1, 16);

  it('does not throw with correct (key, harmonicRhythm, options) signature', () => {
    expect(() => {
      generateBassLine(TEST_KEY, harmonicRhythm, {
        style: 'root-fifth',
        startBeat: 1,
        beats: 16,
        octave: 2,
      });
    }).not.toThrow();
  });

  it('returns an array of notes with required fields', () => {
    const notes = generateBassLine(TEST_KEY, harmonicRhythm, {
      style: 'walking',
      startBeat: 1,
      beats: 16,
      octave: 2,
    });
    expect(Array.isArray(notes)).toBe(true);
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) {
      expect(note).toHaveProperty('pitch');
      expect(note).toHaveProperty('startBeat');
      expect(note).toHaveProperty('duration');
      expect(note).toHaveProperty('velocity');
    }
  });

  it.each(['root-fifth', 'walking', 'arpeggio', 'pedal', 'octave'] as const)(
    'style "%s" produces notes without throwing',
    (style) => {
      const notes = generateBassLine(TEST_KEY, harmonicRhythm, {
        style,
        startBeat: 1,
        beats: 16,
        octave: 2,
      });
      expect(Array.isArray(notes)).toBe(true);
    },
  );
});

describe('generateTexture behavioral regression', () => {
  const harmonicRhythm = buildHarmonicRhythm(TEST_KEY, 1, 16);

  it('does not throw with correct (key, harmonicRhythm, options) signature', () => {
    expect(() => {
      generateTexture(TEST_KEY, harmonicRhythm, {
        type: 'pad-sustain',
        startBeat: 1,
        beats: 16,
        octave: 3,
      });
    }).not.toThrow();
  });

  it('returns an array of notes with required fields', () => {
    const notes = generateTexture(TEST_KEY, harmonicRhythm, {
      type: 'shimmer',
      startBeat: 1,
      beats: 16,
      octave: 4,
    });
    expect(Array.isArray(notes)).toBe(true);
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) {
      expect(note).toHaveProperty('pitch');
      expect(note).toHaveProperty('startBeat');
      expect(note).toHaveProperty('duration');
      expect(note).toHaveProperty('velocity');
    }
  });

  it.each(['pad-sustain', 'drone', 'shimmer', 'evolving-chord', 'granular'] as const)(
    'type "%s" produces notes without throwing',
    (type) => {
      const notes = generateTexture(TEST_KEY, harmonicRhythm, {
        type,
        startBeat: 1,
        beats: 16,
        octave: 3,
      });
      expect(Array.isArray(notes)).toBe(true);
    },
  );
});

describe('generateDrumPattern behavioral regression', () => {
  it('does not throw with single options object (correct signature)', () => {
    expect(() => {
      generateDrumPattern({
        genre: 'rock',
        startBeat: 1,
        beats: 16,
        energy: 0.6,
        swing: 0,
      });
    }).not.toThrow();
  });

  it('returns notes with required fields', () => {
    const notes = generateDrumPattern({
      genre: 'electronic',
      startBeat: 1,
      beats: 16,
      energy: 0.5,
      swing: 0,
    });
    expect(Array.isArray(notes)).toBe(true);
    expect(notes.length).toBeGreaterThan(0);
  });
});
