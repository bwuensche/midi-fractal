import { NOTE_NAMES, FLAT_TO_SHARP, MIDI_MIN, MIDI_MAX, TEMPO_MIN, TEMPO_MAX } from './constants.js';
// ── Note Name / Pitch Conversion ────────────────────────────
/** Normalize a note name to its sharp equivalent. e.g. "Bb" → "A#" */
export function normalizeNoteName(name) {
    const upper = name.charAt(0).toUpperCase() + name.slice(1);
    if (FLAT_TO_SHARP[upper])
        return FLAT_TO_SHARP[upper];
    if (NOTE_NAMES.includes(upper))
        return upper;
    throw new Error(`Invalid note name: ${name}`);
}
/** Get the pitch class index (0-11) for a note name. */
export function pitchClass(name) {
    const normalized = normalizeNoteName(name);
    const idx = NOTE_NAMES.indexOf(normalized);
    if (idx === -1)
        throw new Error(`Invalid note name: ${name}`);
    return idx;
}
/** Convert note name + octave to MIDI pitch. C4 = 60. */
export function noteToMidi(name, octave) {
    return pitchClass(name) + (octave + 1) * 12;
}
/** Convert MIDI pitch to note name + octave. */
export function midiToNote(pitch) {
    const pc = pitch % 12;
    const octave = Math.floor(pitch / 12) - 1;
    return { name: NOTE_NAMES[pc], octave };
}
// ── Validation ──────────────────────────────────────────────
export function isValidMidiPitch(pitch) {
    return Number.isInteger(pitch) && pitch >= MIDI_MIN && pitch <= MIDI_MAX;
}
export function isValidVelocity(velocity) {
    return Number.isInteger(velocity) && velocity >= 0 && velocity <= 127;
}
export function isValidTempo(tempo) {
    return tempo >= TEMPO_MIN && tempo <= TEMPO_MAX;
}
export function isValidDuration(duration) {
    return duration > 0 && duration <= 64;
}
// ── Scale Definitions ───────────────────────────────────────
const SCALE_INTERVALS = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10], // natural minor
    harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
    melodicMinor: [0, 2, 3, 5, 7, 9, 11],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    mixolydian: [0, 2, 4, 5, 7, 9, 10],
    pentatonicMajor: [0, 2, 4, 7, 9],
    pentatonicMinor: [0, 3, 5, 7, 10],
    blues: [0, 3, 5, 6, 7, 10],
};
/** Get MIDI pitches for a scale starting at a given root + octave. */
export function getScalePitches(root, mode, octave) {
    const intervals = SCALE_INTERVALS[mode] ?? SCALE_INTERVALS['major'];
    const base = noteToMidi(root, octave);
    return intervals.map(i => base + i);
}
// ── Chord Definitions ───────────────────────────────────────
const CHORD_INTERVALS = {
    major: [0, 4, 7],
    minor: [0, 3, 7],
    diminished: [0, 3, 6],
    augmented: [0, 4, 8],
    major7: [0, 4, 7, 11],
    minor7: [0, 3, 7, 10],
    dominant7: [0, 4, 7, 10],
    sus2: [0, 2, 7],
    sus4: [0, 5, 7],
};
/** Get MIDI pitches for a chord given root name, quality, and octave. */
export function getChordPitches(root, quality, octave) {
    const base = noteToMidi(root, octave);
    const intervals = CHORD_INTERVALS[quality];
    return intervals.map(i => base + i);
}
/** Scale degrees for major key (1-indexed, 0-based internally). */
const MAJOR_DIATONIC_QUALITIES = [
    'major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished',
];
const MINOR_DIATONIC_QUALITIES = [
    'minor', 'diminished', 'major', 'minor', 'minor', 'major', 'major',
];
const ROMAN_TO_DEGREE = {
    'I': 0, 'II': 1, 'III': 2, 'IV': 3, 'V': 4, 'VI': 5, 'VII': 6,
    'i': 0, 'ii': 1, 'iii': 2, 'iv': 3, 'v': 4, 'vi': 5, 'vii': 6,
};
/**
 * Resolve a Roman numeral chord in a given key.
 * Uppercase = major, lowercase = minor (overrides diatonic default).
 */
export function resolveRomanNumeral(numeral, key) {
    const degree = ROMAN_TO_DEGREE[numeral];
    if (degree === undefined)
        throw new Error(`Invalid Roman numeral: ${numeral}`);
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    const intervals = SCALE_INTERVALS[scaleMode];
    const rootPitchClass = (pitchClass(key.root) + intervals[degree]) % 12;
    const rootName = NOTE_NAMES[rootPitchClass];
    // Uppercase Roman → major, lowercase → minor (explicit override of diatonic)
    const isUpper = numeral === numeral.toUpperCase();
    let quality;
    if (isUpper) {
        quality = 'major';
    }
    else {
        // Use diatonic quality for lowercase but default to minor
        const diatonic = key.mode === 'major'
            ? MAJOR_DIATONIC_QUALITIES[degree]
            : MINOR_DIATONIC_QUALITIES[degree];
        quality = diatonic === 'diminished' ? 'diminished' : 'minor';
    }
    return { root: rootName, quality };
}
/** Resolve a ChordSpec or Roman numeral string to a concrete chord. */
export function resolveChord(chord, key) {
    if (typeof chord === 'string') {
        const resolved = resolveRomanNumeral(chord, key);
        return resolved;
    }
    return chord;
}
//# sourceMappingURL=music-theory.js.map