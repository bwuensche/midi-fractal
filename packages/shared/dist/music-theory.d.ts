import type { ChordQuality, ChordSpec, KeySignature, RomanNumeral, Motif, MotifVariation, EnergyPoint } from './types.js';
/** Normalize a note name to its sharp equivalent. e.g. "Bb" → "A#" */
export declare function normalizeNoteName(name: string): string;
/** Get the pitch class index (0-11) for a note name. */
export declare function pitchClass(name: string): number;
/** Convert note name + octave to MIDI pitch. C4 = 60. */
export declare function noteToMidi(name: string, octave: number): number;
/** Convert MIDI pitch to note name + octave. */
export declare function midiToNote(pitch: number): {
    name: string;
    octave: number;
};
export declare function isValidMidiPitch(pitch: number): boolean;
export declare function isValidVelocity(velocity: number): boolean;
export declare function isValidTempo(tempo: number): boolean;
export declare function isValidDuration(duration: number): boolean;
/** Get MIDI pitches for a scale starting at a given root + octave. */
export declare function getScalePitches(root: string, mode: string, octave: number): number[];
/** Get MIDI pitches for a chord given root name, quality, and octave. */
export declare function getChordPitches(root: string, quality: ChordQuality, octave: number): number[];
interface ResolvedChord {
    root: string;
    quality: ChordQuality;
}
/**
 * Resolve a Roman numeral chord in a given key.
 * Uppercase = major, lowercase = minor (overrides diatonic default).
 */
export declare function resolveRomanNumeral(numeral: RomanNumeral, key: KeySignature): ResolvedChord;
/** Resolve a ChordSpec or Roman numeral string to a concrete chord. */
export declare function resolveChord(chord: ChordSpec | RomanNumeral, key: KeySignature): ChordSpec;
/**
 * Apply a variation to a motif starting at a given root pitch.
 * Returns an array of { pitch, duration } for each note in the motif.
 */
export declare function applyMotifVariation(motif: Motif, variation: MotifVariation, rootPitch: number): {
    pitch: number;
    duration: number;
}[];
/**
 * Evaluate the energy level at a given beat using binary search + interpolation.
 * Returns 0 if the curve is empty or beat is before the first point.
 */
export declare function getEnergyAtBeat(curve: EnergyPoint[], beat: number): number;
export {};
//# sourceMappingURL=music-theory.d.ts.map