import { NOTE_NAMES, FLAT_TO_SHARP, MIDI_MIN, MIDI_MAX, TEMPO_MIN, TEMPO_MAX } from './constants.js';
import type { ChordQuality, ChordSpec, KeySignature, RomanNumeral } from './types.js';

// ── Note Name / Pitch Conversion ────────────────────────────

/** Normalize a note name to its sharp equivalent. e.g. "Bb" → "A#" */
export function normalizeNoteName(name: string): string {
  const upper = name.charAt(0).toUpperCase() + name.slice(1);
  if (FLAT_TO_SHARP[upper]) return FLAT_TO_SHARP[upper];
  if (NOTE_NAMES.includes(upper as typeof NOTE_NAMES[number])) return upper;
  throw new Error(`Invalid note name: ${name}`);
}

/** Get the pitch class index (0-11) for a note name. */
export function pitchClass(name: string): number {
  const normalized = normalizeNoteName(name);
  const idx = NOTE_NAMES.indexOf(normalized as typeof NOTE_NAMES[number]);
  if (idx === -1) throw new Error(`Invalid note name: ${name}`);
  return idx;
}

/** Convert note name + octave to MIDI pitch. C4 = 60. */
export function noteToMidi(name: string, octave: number): number {
  return pitchClass(name) + (octave + 1) * 12;
}

/** Convert MIDI pitch to note name + octave. */
export function midiToNote(pitch: number): { name: string; octave: number } {
  const pc = pitch % 12;
  const octave = Math.floor(pitch / 12) - 1;
  return { name: NOTE_NAMES[pc], octave };
}

// ── Validation ──────────────────────────────────────────────

export function isValidMidiPitch(pitch: number): boolean {
  return Number.isInteger(pitch) && pitch >= MIDI_MIN && pitch <= MIDI_MAX;
}

export function isValidVelocity(velocity: number): boolean {
  return Number.isInteger(velocity) && velocity >= 0 && velocity <= 127;
}

export function isValidTempo(tempo: number): boolean {
  return tempo >= TEMPO_MIN && tempo <= TEMPO_MAX;
}

export function isValidDuration(duration: number): boolean {
  return duration > 0 && duration <= 64;
}

// ── Scale Definitions ───────────────────────────────────────

const SCALE_INTERVALS: Record<string, number[]> = {
  major:            [0, 2, 4, 5, 7, 9, 11],
  minor:            [0, 2, 3, 5, 7, 8, 10],  // natural minor
  harmonicMinor:    [0, 2, 3, 5, 7, 8, 11],
  melodicMinor:     [0, 2, 3, 5, 7, 9, 11],
  dorian:           [0, 2, 3, 5, 7, 9, 10],
  mixolydian:       [0, 2, 4, 5, 7, 9, 10],
  pentatonicMajor:  [0, 2, 4, 7, 9],
  pentatonicMinor:  [0, 3, 5, 7, 10],
  blues:            [0, 3, 5, 6, 7, 10],
};

/** Get MIDI pitches for a scale starting at a given root + octave. */
export function getScalePitches(root: string, mode: string, octave: number): number[] {
  const intervals = SCALE_INTERVALS[mode] ?? SCALE_INTERVALS['major'];
  const base = noteToMidi(root, octave);
  return intervals.map(i => base + i);
}

// ── Chord Definitions ───────────────────────────────────────

const CHORD_INTERVALS: Record<ChordQuality, number[]> = {
  major:      [0, 4, 7],
  minor:      [0, 3, 7],
  diminished: [0, 3, 6],
  augmented:  [0, 4, 8],
  major7:     [0, 4, 7, 11],
  minor7:     [0, 3, 7, 10],
  dominant7:  [0, 4, 7, 10],
  sus2:       [0, 2, 7],
  sus4:       [0, 5, 7],
};

/** Get MIDI pitches for a chord given root name, quality, and octave. */
export function getChordPitches(root: string, quality: ChordQuality, octave: number): number[] {
  const base = noteToMidi(root, octave);
  const intervals = CHORD_INTERVALS[quality];
  return intervals.map(i => base + i);
}

// ── Roman Numeral Resolution ────────────────────────────────

interface ResolvedChord {
  root: string;
  quality: ChordQuality;
}

/** Scale degrees for major key (1-indexed, 0-based internally). */
const MAJOR_DIATONIC_QUALITIES: ChordQuality[] = [
  'major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished',
];

const MINOR_DIATONIC_QUALITIES: ChordQuality[] = [
  'minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major',
];

const ROMAN_TO_DEGREE: Record<string, number> = {
  'I': 0, 'II': 1, 'III': 2, 'IV': 3, 'V': 4, 'VI': 5, 'VII': 6,
  'i': 0, 'ii': 1, 'iii': 2, 'iv': 3, 'v': 4, 'vi': 5, 'vii': 6,
};

/**
 * Resolve a Roman numeral chord in a given key.
 * Uppercase = major, lowercase = minor (overrides diatonic default).
 */
export function resolveRomanNumeral(numeral: RomanNumeral, key: KeySignature): ResolvedChord {
  const degree = ROMAN_TO_DEGREE[numeral];
  if (degree === undefined) throw new Error(`Invalid Roman numeral: ${numeral}`);

  const scaleMode = key.mode === 'major' ? 'major' : 'minor';
  const intervals = SCALE_INTERVALS[scaleMode];
  const rootPitchClass = (pitchClass(key.root) + intervals[degree]) % 12;
  const rootName = NOTE_NAMES[rootPitchClass];

  // Uppercase Roman → major, lowercase → minor (explicit override of diatonic)
  const isUpper = numeral === numeral.toUpperCase();
  let quality: ChordQuality;
  if (isUpper) {
    quality = 'major';
  } else {
    // Use diatonic quality for lowercase but default to minor
    const diatonic = key.mode === 'major'
      ? MAJOR_DIATONIC_QUALITIES[degree]
      : MINOR_DIATONIC_QUALITIES[degree];
    quality = diatonic === 'diminished' ? 'diminished' : 'minor';
  }

  return { root: rootName, quality };
}

/** Resolve a ChordSpec or Roman numeral string to a concrete chord. */
export function resolveChord(
  chord: ChordSpec | RomanNumeral,
  key: KeySignature
): ChordSpec {
  if (typeof chord === 'string') {
    const resolved = resolveRomanNumeral(chord as RomanNumeral, key);
    return resolved;
  }
  return chord;
}
