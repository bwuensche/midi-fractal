import type { ChordQuality, ChordSpec, KeySignature, RomanNumeral, Motif, MotifVariation, EnergyPoint, MelodyContour, RhythmDensity, MelodyOptions, GeneratedNote, BassLineOptions, HarmonicEvent, Note, CountermelodyOptions, DrumPatternOptions, GrooveOptions, FillOptions, VoicingOptions, HarmonyAnalysisResult, ArrangementSuggestion, TextureOptions, EmotionalIntent, Articulation } from './types.js';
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
 * Returns 0 if the curve is empty. Returns the first point's energy if beat is before the first point.
 */
export declare function getEnergyAtBeat(curve: EnergyPoint[], beat: number): number;
/**
 * Generate a chord voicing for the given key and options.
 * Returns an array of MIDI pitches representing the voiced chord.
 *
 * Voicing types:
 * - close: root position, all notes within an octave
 * - open: spread across 2 octaves (skip every other note up an octave)
 * - drop-2: take the second-highest note and drop it an octave
 * - drop-3: take the third-highest note and drop it an octave
 * - spread: root in bass, other notes spread across 2-3 octaves
 * - shell: just root, 3rd, and 7th (or root+3rd for triads)
 */
export declare function generateVoicing(key: KeySignature, options: VoicingOptions): number[];
/**
 * Analyze harmony in a set of notes against a key.
 * Groups notes by beat position, detects chord quality, identifies cadences,
 * and computes a tension curve.
 */
export declare function analyzeHarmony(notes: Note[], key: KeySignature): HarmonyAnalysisResult;
/**
 * Suggest a complete arrangement based on genre conventions.
 * Returns instruments, sections, tempo, key, theme, and visualization mode.
 */
export declare function suggestArrangement(genre: string, duration: number, mood: string): ArrangementSuggestion;
/**
 * Generate textural notes based on harmonic rhythm and texture type.
 * Creates atmospheric layers like pads, drones, shimmer, evolving chords, and granular textures.
 */
export declare function generateTexture(key: KeySignature, harmonicRhythm: HarmonicEvent[], options: TextureOptions): GeneratedNote[];
/**
 * Generate a melody from a key signature and options.
 * Uses scale pitches, contour shapes, and rhythm density to create
 * musically coherent melodic lines. Emphasizes chord tones on strong beats.
 */
export declare function generateMelody(key: KeySignature, options: MelodyOptions, chordTones?: {
    startBeat: number;
    pitches: number[];
}[]): GeneratedNote[];
/**
 * Generate a bass line from a key signature and harmonic rhythm.
 * Supports walking, root-fifth, arpeggio, pedal, and octave styles.
 */
export declare function generateBassLine(key: KeySignature, harmonicRhythm: HarmonicEvent[], options: BassLineOptions): GeneratedNote[];
/**
 * Generate a countermelody based on an existing melody.
 * Supports contrary motion, oblique, rhythmic complement, and imitation techniques.
 */
export declare function generateCountermelody(existingNotes: Note[], key: KeySignature, options: CountermelodyOptions): GeneratedNote[];
/**
 * Generate a drum pattern for a given genre and beat range.
 * Uses GM drum mapping, genre-specific presets, energy-based complexity,
 * optional swing, and fill placement at phrase boundaries.
 */
export declare function generateDrumPattern(options: DrumPatternOptions): GeneratedNote[];
/**
 * Apply groove (swing and syncopation) to existing notes.
 * Modifies timing without changing pitches.
 */
export declare function applyGroove(inputNotes: GeneratedNote[], options: GrooveOptions): GeneratedNote[];
/**
 * Generate a drum fill for transitions.
 * Types: crash, snare-roll, tom-cascade, buildup, breakdown.
 */
export declare function generateFill(options: FillOptions): GeneratedNote[];
/**
 * Calculate harmonic tension (0-1) for a chord in a given key.
 * Accepts either a Roman numeral or an explicit ChordSpec.
 */
export declare function calculateTension(chord: ChordSpec | RomanNumeral, key: KeySignature): number;
export interface IntentParams {
    contour: MelodyContour;
    rhythmDensity: RhythmDensity;
    intervalBias: number[];
    velocityCurve: 'swell' | 'fade' | 'flat' | 'accent-start' | 'accent-end';
    articulationBias: Articulation;
    chromaticism: number;
}
/**
 * Map an emotional intent to concrete musical parameters.
 * Agents use this vocabulary to express emotion beyond "notes in scale."
 */
export declare function getIntentParams(intent: EmotionalIntent): IntentParams;
export {};
//# sourceMappingURL=music-theory.d.ts.map