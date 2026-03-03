import { NOTE_NAMES, FLAT_TO_SHARP, MIDI_MIN, MIDI_MAX, TEMPO_MIN, TEMPO_MAX, GM_DRUMS } from './constants.js';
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
// ── Motif Variations ──────────────────────────────────────
/**
 * Apply a variation to a motif starting at a given root pitch.
 * Returns an array of { pitch, duration } for each note in the motif.
 */
export function applyMotifVariation(motif, variation, rootPitch) {
    let intervals = [...motif.intervals];
    let rhythm = [...motif.rhythm];
    switch (variation) {
        case 'exact':
            break;
        case 'retrograde':
            intervals = intervals.slice().reverse();
            rhythm = rhythm.slice().reverse();
            break;
        case 'inverted':
            intervals = intervals.map(i => -i);
            break;
        case 'augmented':
            rhythm = rhythm.map(d => d * 2);
            break;
        case 'diminished':
            rhythm = rhythm.map(d => d / 2);
            break;
    }
    const len = Math.min(intervals.length, rhythm.length);
    const result = [];
    for (let i = 0; i < len; i++) {
        result.push({
            pitch: Math.max(0, Math.min(127, rootPitch + intervals[i])),
            duration: rhythm[i],
        });
    }
    return result;
}
// ── Energy Curve Evaluation ──────────────────────────────
/**
 * Evaluate the energy level at a given beat using binary search + interpolation.
 * Returns 0 if the curve is empty. Returns the first point's energy if beat is before the first point.
 */
export function getEnergyAtBeat(curve, beat) {
    if (curve.length === 0)
        return 0;
    // Before the first point
    if (beat <= curve[0].beat)
        return curve[0].energy;
    // After or at the last point
    if (beat >= curve[curve.length - 1].beat)
        return curve[curve.length - 1].energy;
    // Binary search for the interval containing 'beat'
    let lo = 0;
    let hi = curve.length - 1;
    while (lo < hi - 1) {
        const mid = (lo + hi) >> 1;
        if (curve[mid].beat <= beat) {
            lo = mid;
        }
        else {
            hi = mid;
        }
    }
    const p0 = curve[lo];
    const p1 = curve[hi];
    const span = p1.beat - p0.beat;
    if (span <= 0)
        return p0.energy;
    const t = (beat - p0.beat) / span;
    // Interpolate based on the target point's curve mode
    switch (p1.curve) {
        case 'step':
            return p0.energy;
        case 'linear':
            return p0.energy + (p1.energy - p0.energy) * t;
        case 'exponential': {
            const safeA = Math.max(0.001, p0.energy);
            const safeB = Math.max(0.001, p1.energy);
            return safeA * Math.pow(safeB / safeA, t);
        }
        case 'smooth': {
            const s = t * t * (3 - 2 * t);
            return p0.energy + (p1.energy - p0.energy) * s;
        }
        default:
            return p0.energy + (p1.energy - p0.energy) * t;
    }
}
// ── Voicing Generation ──────────────────────────────────────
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
export function generateVoicing(key, options) {
    const resolved = resolveChord(options.chord, key);
    const octave = options.octave ?? 4;
    const basePitches = getChordPitches(resolved.root, resolved.quality, octave);
    let pitches;
    switch (options.voicingType) {
        case 'close':
            // Root position, all notes within an octave
            pitches = [...basePitches];
            break;
        case 'open':
            // Spread across 2 octaves: skip every other note up an octave
            pitches = basePitches.map((p, i) => i % 2 === 1 ? p + 12 : p);
            break;
        case 'drop-2': {
            // Take the second-highest note and drop it an octave
            pitches = [...basePitches];
            if (pitches.length >= 2) {
                const dropIdx = pitches.length - 2;
                pitches[dropIdx] = pitches[dropIdx] - 12;
            }
            pitches.sort((a, b) => a - b);
            break;
        }
        case 'drop-3': {
            // Take the third-highest note and drop it an octave
            pitches = [...basePitches];
            if (pitches.length >= 3) {
                const dropIdx = pitches.length - 3;
                pitches[dropIdx] = pitches[dropIdx] - 12;
            }
            pitches.sort((a, b) => a - b);
            break;
        }
        case 'spread': {
            // Root in bass (one octave down), other notes spread across 2-3 octaves
            pitches = [basePitches[0] - 12];
            for (let i = 1; i < basePitches.length; i++) {
                // Spread the remaining notes across octaves
                const octaveOffset = Math.floor((i - 1) / 2) * 12;
                pitches.push(basePitches[i] + octaveOffset);
            }
            pitches.sort((a, b) => a - b);
            break;
        }
        case 'shell': {
            // Root, 3rd, and 7th only; for triads just root and 3rd
            pitches = [basePitches[0]]; // root
            if (basePitches.length >= 2) {
                pitches.push(basePitches[1]); // 3rd (or sus note)
            }
            if (basePitches.length >= 4) {
                pitches.push(basePitches[3]); // 7th
            }
            break;
        }
        default:
            pitches = [...basePitches];
    }
    // Apply voice leading if previousPitches provided
    if (options.previousPitches && options.previousPitches.length > 0) {
        pitches = applyVoiceLeading(pitches, options.previousPitches);
    }
    // Clamp to valid MIDI range
    return pitches.map(p => Math.max(MIDI_MIN, Math.min(MIDI_MAX, p)));
}
/**
 * Apply minimal voice leading: move each voice to the nearest chord tone.
 * For each target pitch, find the octave placement closest to the nearest previous pitch.
 */
function applyVoiceLeading(targetPitches, previousPitches) {
    if (previousPitches.length === 0)
        return targetPitches;
    const result = [];
    const usedPrev = new Set();
    // For each target pitch, find the closest previous pitch and adjust octave
    for (const target of targetPitches) {
        const targetPC = target % 12;
        let bestPitch = target;
        let bestDist = Infinity;
        // Try placing this pitch class near each previous pitch
        for (const prev of previousPitches) {
            if (usedPrev.has(prev))
                continue;
            // Find the closest octave placement of targetPC to prev
            const prevOctave = Math.floor(prev / 12);
            for (let oct = prevOctave - 1; oct <= prevOctave + 1; oct++) {
                const candidate = oct * 12 + targetPC;
                const dist = Math.abs(candidate - prev);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestPitch = candidate;
                }
            }
        }
        // Find which previous pitch was closest and mark it used
        let closestPrev = previousPitches[0];
        let closestDist = Infinity;
        for (const prev of previousPitches) {
            if (usedPrev.has(prev))
                continue;
            const dist = Math.abs(bestPitch - prev);
            if (dist < closestDist) {
                closestDist = dist;
                closestPrev = prev;
            }
        }
        usedPrev.add(closestPrev);
        result.push(bestPitch);
    }
    return result.sort((a, b) => a - b);
}
// ── Harmony Analysis ──────────────────────────────────────
/**
 * Analyze harmony in a set of notes against a key.
 * Groups notes by beat position, detects chord quality, identifies cadences,
 * and computes a tension curve.
 */
export function analyzeHarmony(notes, key) {
    if (notes.length === 0) {
        return { detectedChords: [], cadences: [], tensionCurve: [] };
    }
    // Group notes by quantized beat position
    const beatGroups = new Map();
    for (const note of notes) {
        const quantizedBeat = Math.round(note.startBeat);
        if (!beatGroups.has(quantizedBeat)) {
            beatGroups.set(quantizedBeat, []);
        }
        beatGroups.get(quantizedBeat).push(note.pitch);
    }
    // Get scale pitch classes for tension calculation
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    const scaleIntervals = SCALE_INTERVALS[scaleMode];
    const rootPC = pitchClass(key.root);
    const scalePCs = new Set(scaleIntervals.map(i => (rootPC + i) % 12));
    // Detect chords at each beat
    const detectedChords = [];
    const sortedBeats = [...beatGroups.keys()].sort((a, b) => a - b);
    for (const beat of sortedBeats) {
        const pitches = beatGroups.get(beat);
        if (pitches.length < 2)
            continue; // Need at least 2 notes for a chord
        const pitchClasses = [...new Set(pitches.map(p => p % 12))].sort((a, b) => a - b);
        const detected = detectChordQuality(pitchClasses);
        if (detected) {
            detectedChords.push({ beat, chord: detected.root, quality: detected.quality });
        }
    }
    // Identify cadences from chord sequences
    const cadences = [];
    for (let i = 1; i < detectedChords.length; i++) {
        const prev = detectedChords[i - 1];
        const curr = detectedChords[i];
        const prevDegree = getScaleDegree(prev.chord, key);
        const currDegree = getScaleDegree(curr.chord, key);
        if (prevDegree === 4 && currDegree === 0) {
            // V -> I = authentic cadence
            cadences.push({ type: 'authentic', beat: curr.beat });
        }
        else if (prevDegree === 3 && currDegree === 0) {
            // IV -> I = plagal cadence
            cadences.push({ type: 'plagal', beat: curr.beat });
        }
        else if (prevDegree === 4 && currDegree === 5) {
            // V -> vi = deceptive cadence
            cadences.push({ type: 'deceptive', beat: curr.beat });
        }
        else if (currDegree === 4) {
            // any -> V = half cadence
            cadences.push({ type: 'half', beat: curr.beat });
        }
    }
    // Compute tension curve: fraction of out-of-scale notes at each beat
    const tensionCurve = [];
    for (const beat of sortedBeats) {
        const pitches = beatGroups.get(beat);
        if (pitches.length === 0)
            continue;
        const outOfScale = pitches.filter(p => !scalePCs.has(p % 12)).length;
        const tension = outOfScale / pitches.length;
        tensionCurve.push({ beat, tension: Math.round(tension * 100) / 100 });
    }
    return { detectedChords, cadences, tensionCurve };
}
/** Get the scale degree (0-6) of a note name relative to a key. Returns -1 if not in scale. */
function getScaleDegree(noteName, key) {
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    const intervals = SCALE_INTERVALS[scaleMode];
    const rootPC = pitchClass(key.root);
    let notePC;
    try {
        notePC = pitchClass(noteName);
    }
    catch {
        return -1;
    }
    const offset = (notePC - rootPC + 12) % 12;
    return intervals.indexOf(offset);
}
/** Detect chord quality from a set of pitch classes. */
function detectChordQuality(pitchClasses) {
    if (pitchClasses.length < 2)
        return null;
    // Try each pitch class as potential root
    for (const rootPC of pitchClasses) {
        const intervals = pitchClasses.map(pc => (pc - rootPC + 12) % 12).sort((a, b) => a - b);
        const intervalStr = intervals.join(',');
        // Check against known chord interval patterns
        const quality = matchChordIntervals(intervalStr);
        if (quality) {
            return { root: NOTE_NAMES[rootPC], quality };
        }
    }
    // Fallback: use lowest pitch class as root, label as unknown
    const rootPC = pitchClasses[0];
    return { root: NOTE_NAMES[rootPC], quality: 'unknown' };
}
/** Match an interval string to a known chord quality. */
function matchChordIntervals(intervalStr) {
    const patterns = {
        '0,4,7': 'major',
        '0,3,7': 'minor',
        '0,3,6': 'diminished',
        '0,4,8': 'augmented',
        '0,4,7,11': 'major7',
        '0,3,7,10': 'minor7',
        '0,4,7,10': 'dominant7',
        '0,2,7': 'sus2',
        '0,5,7': 'sus4',
    };
    return patterns[intervalStr] ?? null;
}
// ── Arrangement Suggestion ──────────────────────────────────
/**
 * Suggest a complete arrangement based on genre conventions.
 * Returns instruments, sections, tempo, key, theme, and visualization mode.
 */
export function suggestArrangement(genre, duration, mood) {
    const presets = {
        jazz: {
            instruments: ['piano', 'bass', 'drums', 'brass'],
            tempo: 120,
            key: { root: 'Bb', mode: 'major' },
            theme: 'warm-jazz',
            visualizationMode: 'domain-warp',
            sections: [
                { type: 'intro', startFraction: 0, endFraction: 0.1, energy: 0.3 },
                { type: 'verse', startFraction: 0.1, endFraction: 0.3, energy: 0.5 },
                { type: 'chorus', startFraction: 0.3, endFraction: 0.5, energy: 0.7 },
                { type: 'solo', startFraction: 0.5, endFraction: 0.7, energy: 0.8 },
                { type: 'chorus', startFraction: 0.7, endFraction: 0.9, energy: 0.7 },
                { type: 'outro', startFraction: 0.9, endFraction: 1.0, energy: 0.3 },
            ],
        },
        electronic: {
            instruments: ['synth', 'pad', 'drums', 'bass', 'lead', 'subbass'],
            tempo: 128,
            key: { root: 'A', mode: 'minor' },
            theme: 'neon-electric',
            visualizationMode: 'reaction-diffusion',
            sections: [
                { type: 'intro', startFraction: 0, endFraction: 0.1, energy: 0.2 },
                { type: 'buildup', startFraction: 0.1, endFraction: 0.25, energy: 0.6 },
                { type: 'drop', startFraction: 0.25, endFraction: 0.45, energy: 0.95 },
                { type: 'breakdown', startFraction: 0.45, endFraction: 0.55, energy: 0.3 },
                { type: 'buildup', startFraction: 0.55, endFraction: 0.7, energy: 0.7 },
                { type: 'drop', startFraction: 0.7, endFraction: 0.9, energy: 1.0 },
                { type: 'outro', startFraction: 0.9, endFraction: 1.0, energy: 0.2 },
            ],
        },
        ambient: {
            instruments: ['pad', 'bells', 'strings', 'harp', 'flute'],
            tempo: 72,
            key: { root: 'D', mode: 'major' },
            theme: 'earth-ambient',
            visualizationMode: 'flow-field',
            sections: [
                { type: 'intro', startFraction: 0, endFraction: 0.15, energy: 0.15 },
                { type: 'verse', startFraction: 0.15, endFraction: 0.4, energy: 0.35 },
                { type: 'chorus', startFraction: 0.4, endFraction: 0.6, energy: 0.5 },
                { type: 'bridge', startFraction: 0.6, endFraction: 0.8, energy: 0.4 },
                { type: 'outro', startFraction: 0.8, endFraction: 1.0, energy: 0.15 },
            ],
        },
        rock: {
            instruments: ['guitar', 'bass', 'drums', 'organ'],
            tempo: 140,
            key: { root: 'E', mode: 'minor' },
            theme: 'fire-forge',
            visualizationMode: 'kaleidoscope',
            sections: [
                { type: 'intro', startFraction: 0, endFraction: 0.1, energy: 0.5 },
                { type: 'verse', startFraction: 0.1, endFraction: 0.3, energy: 0.6 },
                { type: 'chorus', startFraction: 0.3, endFraction: 0.45, energy: 0.85 },
                { type: 'verse', startFraction: 0.45, endFraction: 0.6, energy: 0.6 },
                { type: 'chorus', startFraction: 0.6, endFraction: 0.75, energy: 0.9 },
                { type: 'solo', startFraction: 0.75, endFraction: 0.85, energy: 0.95 },
                { type: 'chorus', startFraction: 0.85, endFraction: 0.95, energy: 0.9 },
                { type: 'outro', startFraction: 0.95, endFraction: 1.0, energy: 0.4 },
            ],
        },
        classical: {
            instruments: ['piano', 'strings', 'woodwind', 'harp', 'cello', 'flute'],
            tempo: 100,
            key: { root: 'C', mode: 'major' },
            theme: 'cosmic',
            visualizationMode: 'julia',
            sections: [
                { type: 'intro', startFraction: 0, endFraction: 0.1, energy: 0.3 },
                { type: 'verse', startFraction: 0.1, endFraction: 0.3, energy: 0.5 },
                { type: 'bridge', startFraction: 0.3, endFraction: 0.45, energy: 0.65 },
                { type: 'chorus', startFraction: 0.45, endFraction: 0.65, energy: 0.8 },
                { type: 'verse', startFraction: 0.65, endFraction: 0.8, energy: 0.5 },
                { type: 'chorus', startFraction: 0.8, endFraction: 0.93, energy: 0.85 },
                { type: 'outro', startFraction: 0.93, endFraction: 1.0, energy: 0.25 },
            ],
        },
        'hip-hop': {
            instruments: ['synth', 'bass', 'drums', 'pad'],
            tempo: 90,
            key: { root: 'G', mode: 'minor' },
            theme: 'hip-hop-gold',
            visualizationMode: 'voronoi',
            sections: [
                { type: 'intro', startFraction: 0, endFraction: 0.1, energy: 0.3 },
                { type: 'verse', startFraction: 0.1, endFraction: 0.35, energy: 0.6 },
                { type: 'chorus', startFraction: 0.35, endFraction: 0.5, energy: 0.8 },
                { type: 'verse', startFraction: 0.5, endFraction: 0.7, energy: 0.6 },
                { type: 'chorus', startFraction: 0.7, endFraction: 0.85, energy: 0.85 },
                { type: 'bridge', startFraction: 0.85, endFraction: 0.93, energy: 0.5 },
                { type: 'outro', startFraction: 0.93, endFraction: 1.0, energy: 0.25 },
            ],
        },
        world: {
            instruments: ['sitar', 'kalimba', 'drums', 'pad'],
            tempo: 105,
            key: { root: 'D', mode: 'minor' },
            theme: 'world-spice',
            visualizationMode: 'domain-warp',
            sections: [
                { type: 'intro', startFraction: 0, endFraction: 0.12, energy: 0.2 },
                { type: 'verse', startFraction: 0.12, endFraction: 0.35, energy: 0.5 },
                { type: 'chorus', startFraction: 0.35, endFraction: 0.55, energy: 0.7 },
                { type: 'bridge', startFraction: 0.55, endFraction: 0.7, energy: 0.55 },
                { type: 'chorus', startFraction: 0.7, endFraction: 0.88, energy: 0.75 },
                { type: 'outro', startFraction: 0.88, endFraction: 1.0, energy: 0.2 },
            ],
        },
    };
    const preset = presets[genre.toLowerCase()] ?? {
        instruments: ['piano', 'strings', 'bass', 'drums'],
        tempo: 120,
        key: { root: 'C', mode: 'major' },
        theme: 'cosmic',
        visualizationMode: 'julia',
        sections: [
            { type: 'intro', startFraction: 0, endFraction: 0.1, energy: 0.3 },
            { type: 'verse', startFraction: 0.1, endFraction: 0.35, energy: 0.5 },
            { type: 'chorus', startFraction: 0.35, endFraction: 0.55, energy: 0.8 },
            { type: 'verse', startFraction: 0.55, endFraction: 0.7, energy: 0.5 },
            { type: 'chorus', startFraction: 0.7, endFraction: 0.9, energy: 0.85 },
            { type: 'outro', startFraction: 0.9, endFraction: 1.0, energy: 0.25 },
        ],
    };
    // Adjust tempo slightly based on mood
    let tempo = preset.tempo;
    const moodLower = mood.toLowerCase();
    if (moodLower.includes('energetic') || moodLower.includes('fast') || moodLower.includes('upbeat')) {
        tempo = Math.min(300, Math.round(tempo * 1.15));
    }
    else if (moodLower.includes('slow') || moodLower.includes('calm') || moodLower.includes('relaxed')) {
        tempo = Math.max(40, Math.round(tempo * 0.85));
    }
    // Convert section fractions to beat ranges
    const sections = preset.sections.map(s => ({
        type: s.type,
        startBeat: Math.round(s.startFraction * duration) + 1,
        endBeat: Math.round(s.endFraction * duration) + 1,
        energy: s.energy,
    }));
    const description = `${genre} composition in ${mood} mood, ${duration} beats at ~${tempo} BPM`;
    return {
        instruments: preset.instruments,
        sections,
        tempo,
        key: preset.key,
        theme: preset.theme,
        visualizationMode: preset.visualizationMode,
        description,
    };
}
// ── Texture Generation ──────────────────────────────────────
/**
 * Generate textural notes based on harmonic rhythm and texture type.
 * Creates atmospheric layers like pads, drones, shimmer, evolving chords, and granular textures.
 */
export function generateTexture(key, harmonicRhythm, options) {
    const octave = options.octave ?? 4;
    const density = options.density ?? 0.5;
    const notes = [];
    switch (options.type) {
        case 'pad-sustain':
            generatePadSustain(notes, key, harmonicRhythm, options.startBeat, options.beats, octave, density);
            break;
        case 'drone':
            generateDrone(notes, key, options.startBeat, options.beats, octave, density);
            break;
        case 'shimmer':
            generateShimmer(notes, key, harmonicRhythm, options.startBeat, options.beats, octave, density);
            break;
        case 'evolving-chord':
            generateEvolvingChord(notes, key, harmonicRhythm, options.startBeat, options.beats, octave, density);
            break;
        case 'granular':
            generateGranular(notes, key, options.startBeat, options.beats, octave, density);
            break;
    }
    return notes;
}
/** Pad sustain: long held chords, whole notes, soft velocity. */
function generatePadSustain(notes, key, harmonicRhythm, startBeat, beats, octave, density) {
    const endBeat = startBeat + beats;
    const baseVelocity = Math.round(40 + density * 30); // 40-70
    // Walk through the harmonic rhythm, holding each chord for its duration
    for (const event of harmonicRhythm) {
        const chordStart = Math.max(startBeat, event.startBeat);
        const chordEnd = Math.min(endBeat, event.startBeat + event.duration);
        if (chordStart >= chordEnd)
            continue;
        const resolved = resolveChord(event.chord, key);
        const pitches = getChordPitches(resolved.root, resolved.quality, octave);
        const dur = chordEnd - chordStart;
        for (const pitch of pitches) {
            notes.push({
                pitch: Math.max(MIDI_MIN, Math.min(MIDI_MAX, pitch)),
                startBeat: chordStart,
                duration: dur,
                velocity: baseVelocity,
            });
        }
    }
    // If no harmonic events overlap our range, use key root as a simple pad
    if (notes.length === 0) {
        const rootPitch = noteToMidi(key.root, octave);
        const fifthPitch = rootPitch + 7;
        notes.push({ pitch: rootPitch, startBeat, duration: beats, velocity: 45 }, { pitch: fifthPitch, startBeat, duration: beats, velocity: 40 });
    }
}
/** Drone: single root note sustained, very low velocity, with velocity variation. */
function generateDrone(notes, key, startBeat, beats, octave, density) {
    const rootPitch = noteToMidi(key.root, octave - 1); // Drone in lower octave
    const baseVelocity = Math.round(25 + density * 20); // 25-45, very quiet
    // Main sustained drone
    notes.push({
        pitch: Math.max(MIDI_MIN, Math.min(MIDI_MAX, rootPitch)),
        startBeat,
        duration: beats,
        velocity: baseVelocity,
    });
    // Add a subtle fifth above for richness if density > 0.3
    if (density > 0.3) {
        notes.push({
            pitch: Math.max(MIDI_MIN, Math.min(MIDI_MAX, rootPitch + 7)),
            startBeat,
            duration: beats,
            velocity: Math.round(baseVelocity * 0.7),
        });
    }
    // Add slow velocity-varied repetitions for a pulsing feel
    if (density > 0.5) {
        const pulseInterval = 4; // Every 4 beats
        for (let beat = startBeat + pulseInterval; beat < startBeat + beats; beat += pulseInterval) {
            // Gentle velocity swell
            const phase = (beat - startBeat) / beats;
            const swell = Math.sin(phase * Math.PI * 2) * 10;
            notes.push({
                pitch: Math.max(MIDI_MIN, Math.min(MIDI_MAX, rootPitch + 12)),
                startBeat: beat,
                duration: pulseInterval,
                velocity: Math.max(1, Math.min(127, Math.round(baseVelocity * 0.6 + swell))),
            });
        }
    }
}
/** Shimmer: high-register arpeggiated notes with varying velocity, sparse timing. */
function generateShimmer(notes, key, harmonicRhythm, startBeat, beats, octave, density) {
    const shimmerOctave = octave + 1; // Higher register
    const endBeat = startBeat + beats;
    // Get scale pitches for the key in a higher register
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    const scalePitches = getScalePitches(key.root, scaleMode, shimmerOctave);
    const extendedPitches = [
        ...scalePitches,
        ...scalePitches.map(p => p + 12), // One more octave up
    ];
    // Note interval based on density (higher density = more frequent notes)
    const minInterval = 0.25;
    const maxInterval = 2.0;
    const avgInterval = maxInterval - (maxInterval - minInterval) * density;
    // Seeded pseudo-random for consistent output
    let seed = Math.round(startBeat * 100 + octave * 7 + density * 31);
    const pseudoRandom = () => {
        seed = (seed * 16807 + 0) % 2147483647;
        return seed / 2147483647;
    };
    let beat = startBeat;
    while (beat < endBeat) {
        // Pick a random scale pitch
        const pitchIdx = Math.floor(pseudoRandom() * extendedPitches.length);
        const pitch = extendedPitches[pitchIdx];
        // Short duration with slight variation
        const dur = 0.25 + pseudoRandom() * 0.5;
        // Vary velocity for a shimmering effect
        const velocity = Math.round(35 + pseudoRandom() * 40 * density);
        notes.push({
            pitch: Math.max(MIDI_MIN, Math.min(MIDI_MAX, pitch)),
            startBeat: beat,
            duration: Math.min(dur, endBeat - beat),
            velocity: Math.max(1, Math.min(127, velocity)),
        });
        // Random spacing between notes
        beat += avgInterval * (0.5 + pseudoRandom());
    }
}
/** Evolving chord: chord voicings that slowly change every 2-4 beats with voice leading. */
function generateEvolvingChord(notes, key, harmonicRhythm, startBeat, beats, octave, density) {
    const endBeat = startBeat + beats;
    const baseVelocity = Math.round(50 + density * 25);
    const changeInterval = 4 - density * 2; // 2-4 beats between changes
    let previousPitches = [];
    for (let beat = startBeat; beat < endBeat; beat += changeInterval) {
        const dur = Math.min(changeInterval, endBeat - beat);
        // Find the chord active at this beat
        const activeChord = harmonicRhythm.find(h => beat >= h.startBeat && beat < h.startBeat + h.duration);
        let chordPitches;
        if (activeChord) {
            // Use voice leading for smooth transitions
            const voicingType = previousPitches.length > 0 ? 'close' : 'open';
            chordPitches = generateVoicing(key, {
                voicingType,
                chord: activeChord.chord,
                octave,
                previousPitches: previousPitches.length > 0 ? previousPitches : undefined,
            });
        }
        else {
            // Default to tonic chord
            chordPitches = getChordPitches(key.root, key.mode === 'major' ? 'major' : 'minor', octave);
        }
        // Add slight velocity variation per note for organic feel
        for (let i = 0; i < chordPitches.length; i++) {
            const velVariation = ((i * 3 + Math.round(beat)) % 7) - 3; // -3 to +3
            notes.push({
                pitch: Math.max(MIDI_MIN, Math.min(MIDI_MAX, chordPitches[i])),
                startBeat: beat,
                duration: dur,
                velocity: Math.max(1, Math.min(127, baseVelocity + velVariation)),
            });
        }
        previousPitches = chordPitches;
    }
}
/** Granular: many very short notes at random scale pitches, like granular synthesis. */
function generateGranular(notes, key, startBeat, beats, octave, density) {
    const endBeat = startBeat + beats;
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    // Build a wide pitch pool across multiple octaves
    const pitchPool = [];
    for (let oct = octave - 1; oct <= octave + 2; oct++) {
        pitchPool.push(...getScalePitches(key.root, scaleMode, oct));
    }
    // Note density: density 0 = ~4 notes/beat, density 1 = ~16 notes/beat
    const notesPerBeat = 4 + density * 12;
    const totalNotes = Math.round(notesPerBeat * beats);
    // Grain durations: 1/16th to 1/32nd notes
    const minDuration = 0.0625; // 1/16th
    const maxDuration = 0.25; // 1/4th
    // Seeded pseudo-random
    let seed = Math.round(startBeat * 73 + octave * 11 + density * 53);
    const pseudoRandom = () => {
        seed = (seed * 16807 + 0) % 2147483647;
        return seed / 2147483647;
    };
    for (let i = 0; i < totalNotes; i++) {
        const beat = startBeat + pseudoRandom() * beats;
        if (beat >= endBeat)
            continue;
        const pitchIdx = Math.floor(pseudoRandom() * pitchPool.length);
        const pitch = pitchPool[pitchIdx];
        const dur = minDuration + pseudoRandom() * (maxDuration - minDuration);
        const velocity = Math.round(20 + pseudoRandom() * 50 * density);
        notes.push({
            pitch: Math.max(MIDI_MIN, Math.min(MIDI_MAX, pitch)),
            startBeat: Math.round(beat * 16) / 16, // Quantize to 1/16th
            duration: Math.min(dur, endBeat - beat),
            velocity: Math.max(1, Math.min(127, velocity)),
        });
    }
    // Sort by beat for consistency
    notes.sort((a, b) => a.startBeat - b.startBeat);
}
// ── Melodic Generation (Phase 2) ─────────────────────────────
/** Simple seeded pseudo-random for deterministic results within a call */
function seededRandom(seed) {
    let s = Math.abs(Math.floor(seed)) || 1;
    return () => {
        s = (s * 16807 + 0) % 2147483647;
        return (s - 1) / 2147483646;
    };
}
/** Get all scale pitches across multiple octaves */
function getScalePitchesMultiOctave(root, mode, startOctave, octaves) {
    const pitches = [];
    for (let o = 0; o < octaves; o++) {
        const oct = getScalePitches(root, mode, startOctave + o);
        pitches.push(...oct);
    }
    return pitches;
}
/** Get rhythm durations based on density */
function getRhythmPool(density) {
    switch (density) {
        case 'sparse': return [2, 1, 1.5, 4];
        case 'moderate': return [0.5, 1, 0.5, 1, 0.25];
        case 'dense': return [0.25, 0.5, 0.25, 0.5, 0.125];
        case 'very-dense': return [0.125, 0.25, 0.125, 0.25, 0.0625];
    }
}
/** Compute contour value at position t (0-1) for a given contour shape */
function contourValue(contour, t, rand) {
    switch (contour) {
        case 'arch':
            return Math.sin(t * Math.PI);
        case 'ascending':
            return t;
        case 'descending':
            return 1 - t;
        case 'wave':
            return 0.5 + 0.5 * Math.sin(t * Math.PI * 2);
        case 'plateau':
            if (t < 0.25)
                return t * 4;
            if (t > 0.75)
                return (1 - t) * 4;
            return 1;
        case 'valley':
            if (t < 0.25)
                return 1 - t * 4;
            if (t > 0.75)
                return (t - 0.75) * 4;
            return 0;
        case 'random':
            return rand();
    }
}
/** Check if a beat is a strong beat in 4/4 time (beat 1 or 3 of a measure) */
function isStrongBeat(beat) {
    const posInMeasure = ((beat - 1) % 4);
    return posInMeasure < 0.01 || (Math.abs(posInMeasure - 2) < 0.01);
}
/**
 * Generate a melody from a key signature and options.
 * Uses scale pitches, contour shapes, and rhythm density to create
 * musically coherent melodic lines. Emphasizes chord tones on strong beats.
 */
export function generateMelody(key, options, chordTones) {
    const { contour, startBeat, beats, rhythmDensity = 'moderate', octave = 4, scaleMode = key.mode === 'major' ? 'major' : 'minor', phraseLength = 4, restProbability = 0.1, } = options;
    const scalePitches = getScalePitchesMultiOctave(key.root, scaleMode, octave, 2);
    const rhythmPool = getRhythmPool(rhythmDensity);
    const rand = seededRandom(Math.floor(startBeat * 1000 + beats * 7));
    const generatedNotes = [];
    let currentBeat = startBeat;
    const endBeat = startBeat + beats;
    let prevPitchIdx = Math.floor(scalePitches.length / 2);
    while (currentBeat < endBeat) {
        // Pick rhythm duration
        const duration = rhythmPool[Math.floor(rand() * rhythmPool.length)];
        const actualDuration = Math.min(duration, endBeat - currentBeat);
        if (actualDuration <= 0)
            break;
        // Check rest probability (but not on strong beats at phrase starts)
        const posInPhrase = (currentBeat - startBeat) % phraseLength;
        if (rand() < restProbability && posInPhrase > 0.5) {
            currentBeat += actualDuration;
            continue;
        }
        // Compute target position in contour
        const t = (currentBeat - startBeat) / Math.max(beats - 1, 1);
        const cv = contourValue(contour, t, rand);
        // Map contour value to scale pitch index
        let targetIdx = Math.floor(cv * (scalePitches.length - 1));
        // On strong beats, try to use chord tones if available
        if (isStrongBeat(currentBeat) && chordTones && chordTones.length > 0) {
            const activeChord = chordTones.find(ct => currentBeat >= ct.startBeat);
            if (activeChord && activeChord.pitches.length > 0) {
                // Find the closest chord tone to our target pitch
                const targetPitch = scalePitches[targetIdx];
                let closestChordTone = activeChord.pitches[0];
                let minDist = 127;
                for (const cp of activeChord.pitches) {
                    for (let oct = -1; oct <= 1; oct++) {
                        const transposed = cp + oct * 12;
                        if (transposed >= 0 && transposed <= 127) {
                            const dist = Math.abs(transposed - targetPitch);
                            if (dist < minDist) {
                                minDist = dist;
                                closestChordTone = transposed;
                            }
                        }
                    }
                }
                const chordPitchIdx = scalePitches.findIndex(p => p === closestChordTone);
                if (chordPitchIdx >= 0) {
                    targetIdx = chordPitchIdx;
                }
            }
        }
        // Smooth step-wise motion: limit jump distance from previous note
        const maxJump = 3;
        if (Math.abs(targetIdx - prevPitchIdx) > maxJump) {
            targetIdx = prevPitchIdx + Math.sign(targetIdx - prevPitchIdx) * maxJump;
        }
        targetIdx = Math.max(0, Math.min(scalePitches.length - 1, targetIdx));
        const pitch = scalePitches[targetIdx];
        // Velocity: stronger on beat 1, lighter on weak beats
        const baseVelocity = isStrongBeat(currentBeat) ? 90 : 70;
        const velocity = Math.max(40, Math.min(127, baseVelocity + Math.floor(rand() * 16 - 8)));
        generatedNotes.push({
            pitch,
            startBeat: currentBeat,
            duration: actualDuration,
            velocity,
        });
        prevPitchIdx = targetIdx;
        currentBeat += actualDuration;
    }
    return generatedNotes;
}
// ── Bass Line Generation ─────────────────────────────────────
/**
 * Generate a bass line from a key signature and harmonic rhythm.
 * Supports walking, root-fifth, arpeggio, pedal, and octave styles.
 */
export function generateBassLine(key, harmonicRhythm, options) {
    const { style, startBeat, beats, octave = 2, } = options;
    const endBeat = startBeat + beats;
    const bassNotes = [];
    const rand = seededRandom(Math.floor(startBeat * 997 + beats * 13));
    /** Get the active chord at a given beat */
    function getChordAtBeat(beat) {
        let active;
        for (const h of harmonicRhythm) {
            if (h.startBeat <= beat && h.startBeat + h.duration > beat) {
                active = h;
                break;
            }
        }
        if (!active) {
            return { root: key.root, quality: key.mode === 'major' ? 'major' : 'minor' };
        }
        return resolveChord(active.chord, key);
    }
    switch (style) {
        case 'walking': {
            const scaleMode = key.mode === 'major' ? 'major' : 'minor';
            const scalePool = getScalePitchesMultiOctave(key.root, scaleMode, octave, 2);
            let currentBeat = startBeat;
            let prevPitch = noteToMidi(key.root, octave);
            while (currentBeat < endBeat) {
                const chord = getChordAtBeat(currentBeat);
                const rootPitch = noteToMidi(chord.root, octave);
                const chordPitches = getChordPitches(chord.root, chord.quality, octave);
                const isChordStart = harmonicRhythm.some(h => Math.abs(h.startBeat - currentBeat) < 0.01);
                let pitch;
                if (isChordStart) {
                    pitch = rootPitch;
                }
                else {
                    const beatsTillNext = endBeat - currentBeat;
                    if (beatsTillNext <= 1) {
                        const nextChord = getChordAtBeat(currentBeat + 1);
                        const nextRoot = noteToMidi(nextChord.root, octave);
                        pitch = nextRoot > prevPitch ? nextRoot - 1 : nextRoot + 1;
                    }
                    else {
                        const candidates = [...new Set([...chordPitches, ...scalePool])].filter(p => Math.abs(p - prevPitch) <= 5 && p !== prevPitch);
                        if (candidates.length > 0) {
                            pitch = candidates[Math.floor(rand() * candidates.length)];
                        }
                        else {
                            pitch = rootPitch;
                        }
                    }
                }
                pitch = Math.max(MIDI_MIN, Math.min(MIDI_MAX, pitch));
                bassNotes.push({
                    pitch,
                    startBeat: currentBeat,
                    duration: 1,
                    velocity: isChordStart ? 90 : 75 + Math.floor(rand() * 10),
                });
                prevPitch = pitch;
                currentBeat += 1;
            }
            break;
        }
        case 'root-fifth': {
            let currentBeat = startBeat;
            while (currentBeat < endBeat) {
                const chord = getChordAtBeat(currentBeat);
                const rootPitch = noteToMidi(chord.root, octave);
                const chordPitches = getChordPitches(chord.root, chord.quality, octave);
                const fifthPitch = chordPitches.length >= 3 ? chordPitches[2] : rootPitch + 7;
                const posInMeasure = ((currentBeat - 1) % 4);
                if (posInMeasure < 0.01) {
                    bassNotes.push({ pitch: rootPitch, startBeat: currentBeat, duration: 2, velocity: 90 });
                }
                else if (Math.abs(posInMeasure - 2) < 0.01) {
                    bassNotes.push({ pitch: fifthPitch, startBeat: currentBeat, duration: 2, velocity: 80 });
                }
                currentBeat += 1;
            }
            break;
        }
        case 'arpeggio': {
            let currentBeat = startBeat;
            while (currentBeat < endBeat) {
                const chord = getChordAtBeat(currentBeat);
                const chordPitches = getChordPitches(chord.root, chord.quality, octave);
                const posInChord = Math.floor(((currentBeat - startBeat) * 2) % chordPitches.length);
                const pitch = chordPitches[posInChord];
                bassNotes.push({
                    pitch,
                    startBeat: currentBeat,
                    duration: 0.5,
                    velocity: 75 + Math.floor(rand() * 15),
                });
                currentBeat += 0.5;
            }
            break;
        }
        case 'pedal': {
            let currentBeat = startBeat;
            while (currentBeat < endBeat) {
                const chord = getChordAtBeat(currentBeat);
                const rootPitch = noteToMidi(chord.root, octave);
                const duration = Math.min(4, endBeat - currentBeat);
                bassNotes.push({
                    pitch: rootPitch,
                    startBeat: currentBeat,
                    duration,
                    velocity: 80,
                });
                currentBeat += duration;
            }
            break;
        }
        case 'octave': {
            let currentBeat = startBeat;
            let isLow = true;
            while (currentBeat < endBeat) {
                const chord = getChordAtBeat(currentBeat);
                const rootPitch = noteToMidi(chord.root, isLow ? octave : octave + 1);
                bassNotes.push({
                    pitch: rootPitch,
                    startBeat: currentBeat,
                    duration: 1,
                    velocity: isLow ? 90 : 75,
                });
                isLow = !isLow;
                currentBeat += 1;
            }
            break;
        }
    }
    return bassNotes;
}
// ── Countermelody Generation ───────────────────────────────
/**
 * Generate a countermelody based on an existing melody.
 * Supports contrary motion, oblique, rhythmic complement, and imitation techniques.
 */
export function generateCountermelody(existingNotes, key, options) {
    const { technique, startBeat, beats, interval = technique === 'imitation' ? 7 : 5, octave = 4, } = options;
    const endBeat = startBeat + beats;
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    const scalePitches = getScalePitchesMultiOctave(key.root, scaleMode, octave - 1, 3);
    // Filter existing notes to the beat range
    const sourceNotes = existingNotes
        .filter(n => n.startBeat >= startBeat && n.startBeat < endBeat)
        .sort((a, b) => a.startBeat - b.startBeat);
    if (sourceNotes.length === 0) {
        return [];
    }
    const counterNotes = [];
    /** Find the nearest scale pitch to a target MIDI value */
    function nearestScalePitch(target) {
        let closest = scalePitches[0];
        let minDist = 999;
        for (const p of scalePitches) {
            const dist = Math.abs(p - target);
            if (dist < minDist) {
                minDist = dist;
                closest = p;
            }
        }
        return closest;
    }
    switch (technique) {
        case 'contrary-motion': {
            const avgPitch = sourceNotes.reduce((s, n) => s + n.pitch, 0) / sourceNotes.length;
            for (let i = 0; i < sourceNotes.length; i++) {
                const src = sourceNotes[i];
                const mirrored = Math.round(avgPitch * 2 - src.pitch) + interval;
                const pitch = nearestScalePitch(Math.max(MIDI_MIN, Math.min(MIDI_MAX, mirrored)));
                counterNotes.push({
                    pitch,
                    startBeat: src.startBeat,
                    duration: src.duration,
                    velocity: Math.max(40, Math.min(127, src.velocity - 10)),
                });
            }
            break;
        }
        case 'oblique': {
            let heldPitch = nearestScalePitch(noteToMidi(key.root, octave) + interval);
            for (let i = 0; i < sourceNotes.length; i++) {
                const src = sourceNotes[i];
                const nextSrc = sourceNotes[i + 1];
                const srcMovement = nextSrc ? Math.abs(nextSrc.pitch - src.pitch) : 0;
                if (srcMovement <= 3 && nextSrc) {
                    const direction = src.pitch > heldPitch ? 1 : -1;
                    const scaleIdx = scalePitches.indexOf(heldPitch);
                    if (scaleIdx >= 0 && scaleIdx + direction >= 0 && scaleIdx + direction < scalePitches.length) {
                        heldPitch = scalePitches[scaleIdx + direction];
                    }
                }
                counterNotes.push({
                    pitch: heldPitch,
                    startBeat: src.startBeat,
                    duration: src.duration,
                    velocity: Math.max(40, Math.min(110, src.velocity - 15)),
                });
            }
            break;
        }
        case 'rhythmic-complement': {
            const occupied = sourceNotes.map(n => ({
                start: n.startBeat,
                end: n.startBeat + n.duration,
            }));
            let scanBeat = startBeat;
            const centerPitch = nearestScalePitch(noteToMidi(key.root, octave) + interval);
            const rand = seededRandom(Math.floor(startBeat * 331));
            while (scanBeat < endBeat) {
                const isOccupied = occupied.some(o => scanBeat >= o.start && scanBeat < o.end);
                if (!isOccupied) {
                    let gapEnd = endBeat;
                    for (const o of occupied) {
                        if (o.start > scanBeat && o.start < gapEnd) {
                            gapEnd = o.start;
                        }
                    }
                    const duration = Math.min(gapEnd - scanBeat, 1);
                    const offset = Math.floor(rand() * 5) - 2;
                    const scaleIdx = scalePitches.indexOf(centerPitch);
                    const pitchIdx = Math.max(0, Math.min(scalePitches.length - 1, (scaleIdx >= 0 ? scaleIdx : Math.floor(scalePitches.length / 2)) + offset));
                    counterNotes.push({
                        pitch: scalePitches[pitchIdx],
                        startBeat: scanBeat,
                        duration,
                        velocity: 70 + Math.floor(rand() * 15),
                    });
                    scanBeat += duration;
                }
                else {
                    const region = occupied.find(o => scanBeat >= o.start && scanBeat < o.end);
                    scanBeat = region ? region.end : scanBeat + 0.25;
                }
            }
            break;
        }
        case 'imitation': {
            const delay = 2;
            for (const src of sourceNotes) {
                const newBeat = src.startBeat + delay;
                if (newBeat >= endBeat)
                    break;
                const pitch = nearestScalePitch(Math.max(MIDI_MIN, Math.min(MIDI_MAX, src.pitch + interval)));
                const duration = Math.min(src.duration, endBeat - newBeat);
                counterNotes.push({
                    pitch,
                    startBeat: newBeat,
                    duration,
                    velocity: Math.max(40, Math.min(120, src.velocity - 5)),
                });
            }
            break;
        }
    }
    return counterNotes;
}
/** Get base pattern for a drum genre (one measure of 4 beats) */
function getGenrePattern(genre, energy, rand) {
    const hits = [];
    const K = GM_DRUMS.KICK;
    const S = GM_DRUMS.SNARE;
    const CH = GM_DRUMS.CLOSED_HIHAT;
    const OH = GM_DRUMS.OPEN_HIHAT;
    const R = GM_DRUMS.RIDE;
    const CL = GM_DRUMS.CLAP;
    const SS = GM_DRUMS.SIDE_STICK;
    switch (genre) {
        case 'rock': {
            hits.push({ drum: K, beatOffset: 0, velocity: 100 });
            hits.push({ drum: K, beatOffset: 2, velocity: 95 });
            hits.push({ drum: S, beatOffset: 1, velocity: 100 });
            hits.push({ drum: S, beatOffset: 3, velocity: 100 });
            for (let i = 0; i < 8; i++) {
                hits.push({ drum: CH, beatOffset: i * 0.5, velocity: 70 + (i % 2 === 0 ? 10 : 0) });
            }
            if (energy > 0.6) {
                hits.push({ drum: K, beatOffset: 2.5, velocity: 80 });
            }
            break;
        }
        case 'jazz': {
            hits.push({ drum: R, beatOffset: 0, velocity: 80 });
            hits.push({ drum: R, beatOffset: 1, velocity: 70 });
            hits.push({ drum: R, beatOffset: 2, velocity: 80 });
            hits.push({ drum: R, beatOffset: 3, velocity: 70 });
            hits.push({ drum: R, beatOffset: 0.67, velocity: 55 });
            hits.push({ drum: R, beatOffset: 2.67, velocity: 55 });
            hits.push({ drum: K, beatOffset: 0, velocity: 65 });
            if (rand() > 0.3)
                hits.push({ drum: SS, beatOffset: 2, velocity: 55 });
            if (energy > 0.5) {
                hits.push({ drum: K, beatOffset: 2.5, velocity: 55 });
                hits.push({ drum: SS, beatOffset: 3.5, velocity: 50 });
            }
            break;
        }
        case 'funk': {
            hits.push({ drum: K, beatOffset: 0, velocity: 100 });
            hits.push({ drum: K, beatOffset: 1.5, velocity: 90 });
            hits.push({ drum: K, beatOffset: 2.75, velocity: 85 });
            hits.push({ drum: S, beatOffset: 1, velocity: 100 });
            hits.push({ drum: S, beatOffset: 3, velocity: 100 });
            hits.push({ drum: S, beatOffset: 0.75, velocity: 35 });
            hits.push({ drum: S, beatOffset: 1.75, velocity: 35 });
            hits.push({ drum: S, beatOffset: 2.5, velocity: 40 });
            for (let i = 0; i < 16; i++) {
                const vel = (i % 4 === 0) ? 80 : (i % 2 === 0) ? 65 : 50;
                hits.push({ drum: CH, beatOffset: i * 0.25, velocity: vel });
            }
            if (energy > 0.5) {
                hits.push({ drum: OH, beatOffset: 1.75, velocity: 70 });
            }
            break;
        }
        case 'latin': {
            hits.push({ drum: SS, beatOffset: 0, velocity: 90 });
            hits.push({ drum: SS, beatOffset: 1.5, velocity: 85 });
            hits.push({ drum: SS, beatOffset: 2.25, velocity: 80 });
            hits.push({ drum: GM_DRUMS.COWBELL, beatOffset: 0.5, velocity: 70 });
            hits.push({ drum: GM_DRUMS.COWBELL, beatOffset: 1, velocity: 70 });
            hits.push({ drum: GM_DRUMS.COWBELL, beatOffset: 2.5, velocity: 70 });
            hits.push({ drum: GM_DRUMS.COWBELL, beatOffset: 3, velocity: 70 });
            hits.push({ drum: K, beatOffset: 0, velocity: 85 });
            hits.push({ drum: K, beatOffset: 2, velocity: 80 });
            for (let i = 0; i < 8; i++) {
                hits.push({ drum: CH, beatOffset: i * 0.5, velocity: 55 + Math.floor(rand() * 15) });
            }
            break;
        }
        case 'electronic': {
            for (let i = 0; i < 4; i++) {
                hits.push({ drum: K, beatOffset: i, velocity: 110 });
            }
            hits.push({ drum: CL, beatOffset: 1, velocity: 95 });
            hits.push({ drum: CL, beatOffset: 3, velocity: 95 });
            for (let i = 0; i < 4; i++) {
                hits.push({ drum: CH, beatOffset: i + 0.5, velocity: 80 });
            }
            hits.push({ drum: OH, beatOffset: 1.5, velocity: 75 });
            hits.push({ drum: OH, beatOffset: 3.5, velocity: 75 });
            if (energy > 0.7) {
                for (let i = 0; i < 16; i++) {
                    if (i % 2 !== 0) {
                        hits.push({ drum: CH, beatOffset: i * 0.25, velocity: 40 });
                    }
                }
            }
            break;
        }
        case 'hip-hop': {
            hits.push({ drum: K, beatOffset: 0, velocity: 110 });
            hits.push({ drum: K, beatOffset: 1.75, velocity: 95 });
            hits.push({ drum: S, beatOffset: 2, velocity: 105 });
            for (let i = 0; i < 8; i++) {
                const vel = (i === 0 || i === 4) ? 85 : 55 + Math.floor(rand() * 20);
                hits.push({ drum: CH, beatOffset: i * 0.5, velocity: vel });
            }
            if (energy > 0.4) {
                hits.push({ drum: OH, beatOffset: 2.5, velocity: 70 });
            }
            if (energy > 0.6) {
                hits.push({ drum: K, beatOffset: 3.25, velocity: 80 });
            }
            break;
        }
        case 'reggae': {
            hits.push({ drum: K, beatOffset: 2, velocity: 95 });
            hits.push({ drum: SS, beatOffset: 1, velocity: 80 });
            hits.push({ drum: SS, beatOffset: 3, velocity: 80 });
            hits.push({ drum: CH, beatOffset: 0.5, velocity: 75 });
            hits.push({ drum: CH, beatOffset: 1.5, velocity: 75 });
            hits.push({ drum: CH, beatOffset: 2.5, velocity: 75 });
            hits.push({ drum: CH, beatOffset: 3.5, velocity: 75 });
            if (energy > 0.5) {
                hits.push({ drum: K, beatOffset: 0, velocity: 70 });
            }
            break;
        }
        case 'bossa-nova': {
            hits.push({ drum: K, beatOffset: 0, velocity: 75 });
            hits.push({ drum: K, beatOffset: 1.5, velocity: 70 });
            hits.push({ drum: K, beatOffset: 2, velocity: 75 });
            hits.push({ drum: SS, beatOffset: 1, velocity: 65 });
            hits.push({ drum: SS, beatOffset: 3, velocity: 65 });
            for (let i = 0; i < 8; i++) {
                hits.push({ drum: CH, beatOffset: i * 0.5, velocity: 45 + Math.floor(rand() * 10) });
            }
            break;
        }
        case 'halftime': {
            hits.push({ drum: K, beatOffset: 0, velocity: 100 });
            hits.push({ drum: S, beatOffset: 2, velocity: 100 });
            for (let i = 0; i < 4; i++) {
                hits.push({ drum: CH, beatOffset: i, velocity: 70 });
            }
            if (energy > 0.5) {
                hits.push({ drum: K, beatOffset: 3, velocity: 75 });
                hits.push({ drum: OH, beatOffset: 2.5, velocity: 65 });
            }
            break;
        }
    }
    return hits;
}
/**
 * Generate a drum pattern for a given genre and beat range.
 * Uses GM drum mapping, genre-specific presets, energy-based complexity,
 * optional swing, and fill placement at phrase boundaries.
 */
export function generateDrumPattern(options) {
    const { genre, startBeat, beats, energy = 0.5, swing = 0, fillFrequency = 0, } = options;
    const endBeat = startBeat + beats;
    const drumNotes = [];
    const rand = seededRandom(Math.floor(startBeat * 499 + beats * 17));
    const measureLength = 4;
    let currentBeat = startBeat;
    let measureCount = 0;
    while (currentBeat < endBeat) {
        const beatsRemaining = endBeat - currentBeat;
        const measureBeats = Math.min(measureLength, beatsRemaining);
        // Check for fill at phrase boundary (every 4 or 8 measures)
        const isFillMeasure = fillFrequency > 0 &&
            (measureCount > 0) &&
            ((measureCount % 4 === 3) || (measureCount % 8 === 7)) &&
            rand() < fillFrequency;
        if (isFillMeasure && measureBeats >= 2) {
            const fillStart = currentBeat + measureBeats - 2;
            // Normal pattern for first part of measure
            const pattern = getGenrePattern(genre, energy, rand);
            for (const hit of pattern) {
                const hitBeat = currentBeat + hit.beatOffset;
                if (hitBeat >= currentBeat && hitBeat < fillStart && hitBeat < endBeat) {
                    let actualBeat = hitBeat;
                    if (swing > 0) {
                        const fractional = hit.beatOffset % 1;
                        if (Math.abs(fractional - 0.5) < 0.01) {
                            actualBeat += (swing / 100) * 0.16;
                        }
                    }
                    drumNotes.push({
                        pitch: hit.drum,
                        startBeat: actualBeat,
                        duration: 0.125,
                        velocity: Math.max(1, Math.min(127, hit.velocity)),
                    });
                }
            }
            // Fill for the last 2 beats
            const fillNotes = generateFill({
                type: 'snare-roll',
                startBeat: fillStart,
                beats: 2,
                intensity: energy,
            });
            drumNotes.push(...fillNotes);
        }
        else {
            const pattern = getGenrePattern(genre, energy, rand);
            for (const hit of pattern) {
                const hitBeat = currentBeat + hit.beatOffset;
                if (hitBeat >= currentBeat && hitBeat < currentBeat + measureBeats && hitBeat < endBeat) {
                    let actualBeat = hitBeat;
                    if (swing > 0) {
                        const fractional = hit.beatOffset % 1;
                        if (Math.abs(fractional - 0.5) < 0.01) {
                            actualBeat += (swing / 100) * 0.16;
                        }
                    }
                    drumNotes.push({
                        pitch: hit.drum,
                        startBeat: actualBeat,
                        duration: 0.125,
                        velocity: Math.max(1, Math.min(127, hit.velocity)),
                    });
                }
            }
        }
        currentBeat += measureLength;
        measureCount++;
    }
    return drumNotes;
}
// ── Groove Application ───────────────────────────────────────
/**
 * Apply groove (swing and syncopation) to existing notes.
 * Modifies timing without changing pitches.
 */
export function applyGroove(inputNotes, options) {
    const { swing, syncopation = 0 } = options;
    const rand = seededRandom(42);
    return inputNotes.map(note => {
        let newBeat = note.startBeat;
        if (swing > 0) {
            const fractional = (note.startBeat - 1) % 1;
            if (Math.abs(fractional - 0.5) < 0.05) {
                const swingAmount = (swing / 100) * 0.25;
                newBeat += swingAmount;
            }
            else if (Math.abs(fractional - 0.25) < 0.05 || Math.abs(fractional - 0.75) < 0.05) {
                const swingAmount = (swing / 100) * 0.125;
                newBeat += swingAmount;
            }
        }
        if (syncopation > 0) {
            const shift = (rand() - 0.5) * syncopation * 0.1;
            newBeat += shift;
        }
        newBeat = Math.max(0.01, newBeat);
        return {
            ...note,
            startBeat: newBeat,
        };
    });
}
// ── Fill Generation ──────────────────────────────────────────
/**
 * Generate a drum fill for transitions.
 * Types: crash, snare-roll, tom-cascade, buildup, breakdown.
 */
export function generateFill(options) {
    const { type, startBeat, beats, intensity = 0.7, } = options;
    const endBeat = startBeat + beats;
    const fillNotes = [];
    const rand = seededRandom(Math.floor(startBeat * 773));
    switch (type) {
        case 'crash': {
            fillNotes.push({
                pitch: GM_DRUMS.CRASH_1,
                startBeat,
                duration: beats,
                velocity: Math.round(90 + intensity * 37),
            });
            fillNotes.push({
                pitch: GM_DRUMS.KICK,
                startBeat,
                duration: 0.25,
                velocity: Math.round(95 + intensity * 32),
            });
            break;
        }
        case 'snare-roll': {
            const baseStep = intensity > 0.7 ? 0.0625 : intensity > 0.4 ? 0.125 : 0.25;
            let beat = startBeat;
            while (beat < endBeat) {
                const progress = (beat - startBeat) / beats;
                const step = baseStep * (1 - progress * 0.5);
                const velocity = Math.round(60 + progress * intensity * 60);
                fillNotes.push({
                    pitch: GM_DRUMS.SNARE,
                    startBeat: beat,
                    duration: Math.min(step, endBeat - beat),
                    velocity: Math.min(127, velocity),
                });
                beat += Math.max(step, 0.0625);
            }
            break;
        }
        case 'tom-cascade': {
            const toms = [GM_DRUMS.HIGH_TOM, GM_DRUMS.MID_TOM, GM_DRUMS.LOW_TOM, GM_DRUMS.FLOOR_TOM];
            const stepBase = beats / (toms.length * (1 + intensity));
            let beat = startBeat;
            let tomIdx = 0;
            while (beat < endBeat) {
                const tom = toms[tomIdx % toms.length];
                const velocity = Math.round(80 + intensity * 40 + rand() * 10);
                fillNotes.push({
                    pitch: tom,
                    startBeat: beat,
                    duration: Math.min(stepBase, endBeat - beat),
                    velocity: Math.min(127, velocity),
                });
                beat += stepBase;
                tomIdx++;
            }
            break;
        }
        case 'buildup': {
            let beat = startBeat;
            let step = 0.5;
            while (beat < endBeat) {
                const progress = (beat - startBeat) / beats;
                if (progress > 0.75)
                    step = 0.0625;
                else if (progress > 0.5)
                    step = 0.125;
                else if (progress > 0.25)
                    step = 0.25;
                const velocity = Math.round(50 + progress * intensity * 70);
                const drum = (Math.floor((beat - startBeat) / step) % 2 === 0)
                    ? GM_DRUMS.SNARE
                    : GM_DRUMS.KICK;
                fillNotes.push({
                    pitch: drum,
                    startBeat: beat,
                    duration: Math.min(step, endBeat - beat),
                    velocity: Math.min(127, velocity),
                });
                beat += step;
            }
            break;
        }
        case 'breakdown': {
            let beat = startBeat;
            fillNotes.push({
                pitch: GM_DRUMS.CRASH_1,
                startBeat: beat,
                duration: 0.25,
                velocity: Math.round(100 * intensity),
            });
            fillNotes.push({
                pitch: GM_DRUMS.KICK,
                startBeat: beat,
                duration: 0.25,
                velocity: Math.round(100 * intensity),
            });
            beat += 1;
            let step = 1;
            while (beat < endBeat) {
                const progress = (beat - startBeat) / beats;
                const velocity = Math.round((1 - progress) * intensity * 80);
                if (velocity < 20)
                    break;
                if (rand() < (1 - progress)) {
                    fillNotes.push({
                        pitch: rand() > 0.5 ? GM_DRUMS.SNARE : GM_DRUMS.KICK,
                        startBeat: beat,
                        duration: 0.25,
                        velocity,
                    });
                }
                step *= 1.3;
                beat += step;
            }
            break;
        }
    }
    return fillNotes;
}
// ── Tension Calculation ──────────────────────────────────
/**
 * Calculate harmonic tension (0-1) for a chord in a given key.
 * Accepts either a Roman numeral or an explicit ChordSpec.
 */
export function calculateTension(chord, key) {
    // Resolve to a concrete ChordSpec
    const resolved = resolveChord(chord, key);
    // Determine the scale degree by comparing the chord root to the key root
    const keyRootPc = pitchClass(key.root);
    const chordRootPc = pitchClass(resolved.root);
    const degree = ((chordRootPc - keyRootPc) % 12 + 12) % 12;
    // Map scale degree (in semitones) to tension
    // Using the diatonic scale degrees for the key
    const scaleMode = key.mode === 'major' ? 'major' : 'minor';
    const scaleIntervals = SCALE_INTERVALS[scaleMode];
    // Find which diatonic degree this semitone interval corresponds to
    const degreeIndex = scaleIntervals.indexOf(degree);
    // Base tension by scale degree position (0-indexed, I=0, II=1, etc.)
    const degreeTension = {
        0: 0.0, // I/i — home, resolved
        1: 0.35, // ii/II — pre-dominant
        2: 0.25, // iii/III — mediant, mild
        3: 0.3, // IV/iv — subdominant, moderate
        4: 0.7, // V — dominant, high tension
        5: 0.15, // vi/VI — relative, stable
        6: 0.9, // vii/VII — leading tone, very tense
    };
    let tension;
    if (degreeIndex >= 0) {
        tension = degreeTension[degreeIndex] ?? 0.5;
    }
    else {
        // Non-diatonic root — chromatic chord, moderately high tension
        tension = 0.6;
    }
    // Quality modifiers
    switch (resolved.quality) {
        case 'dominant7':
            tension = Math.min(1.0, tension + 0.15);
            break;
        case 'diminished':
            tension = Math.max(tension, 0.95);
            break;
        case 'augmented':
            tension = Math.max(tension, 0.8);
            break;
        case 'major7':
            tension = Math.min(1.0, tension + 0.05);
            break;
        case 'minor7':
            tension = Math.min(1.0, tension + 0.05);
            break;
        case 'sus2':
        case 'sus4':
            tension = Math.min(1.0, tension + 0.1);
            break;
        default:
            break;
    }
    return Math.min(1.0, Math.max(0.0, tension));
}
/**
 * Map an emotional intent to concrete musical parameters.
 * Agents use this vocabulary to express emotion beyond "notes in scale."
 */
export function getIntentParams(intent) {
    const map = {
        yearning: {
            contour: 'ascending',
            rhythmDensity: 'moderate',
            intervalBias: [5, 7, 8], // 4ths, 5ths, minor 6ths (yearning leaps)
            velocityCurve: 'swell',
            articulationBias: 'legato',
            chromaticism: 0.15,
        },
        triumphant: {
            contour: 'arch',
            rhythmDensity: 'moderate',
            intervalBias: [4, 7, 12], // major 3rds, 5ths, octaves
            velocityCurve: 'accent-end',
            articulationBias: 'accent',
            chromaticism: 0.0,
        },
        melancholy: {
            contour: 'descending',
            rhythmDensity: 'sparse',
            intervalBias: [1, 2, 3], // semitones, whole tones, minor 3rds
            velocityCurve: 'fade',
            articulationBias: 'legato',
            chromaticism: 0.2,
        },
        playful: {
            contour: 'wave',
            rhythmDensity: 'dense',
            intervalBias: [2, 3, 4, 5], // varied small intervals
            velocityCurve: 'flat',
            articulationBias: 'staccato',
            chromaticism: 0.05,
        },
        mysterious: {
            contour: 'random',
            rhythmDensity: 'sparse',
            intervalBias: [1, 6, 10, 11], // semitones, tritones, 7ths
            velocityCurve: 'flat',
            articulationBias: 'tenuto',
            chromaticism: 0.3,
        },
        resolving: {
            contour: 'descending',
            rhythmDensity: 'moderate',
            intervalBias: [2, 5, 7], // steps and 4ths/5ths
            velocityCurve: 'fade',
            articulationBias: 'legato',
            chromaticism: 0.0,
        },
        building: {
            contour: 'ascending',
            rhythmDensity: 'dense',
            intervalBias: [2, 4, 5], // steps and 3rds/4ths
            velocityCurve: 'swell',
            articulationBias: 'normal',
            chromaticism: 0.1,
        },
        serene: {
            contour: 'plateau',
            rhythmDensity: 'sparse',
            intervalBias: [3, 4, 7], // 3rds, 4ths, 5ths (consonant)
            velocityCurve: 'flat',
            articulationBias: 'legato',
            chromaticism: 0.0,
        },
        urgent: {
            contour: 'ascending',
            rhythmDensity: 'very-dense',
            intervalBias: [1, 2, 3], // tight, chromatic
            velocityCurve: 'accent-start',
            articulationBias: 'accent',
            chromaticism: 0.25,
        },
        contemplative: {
            contour: 'valley',
            rhythmDensity: 'sparse',
            intervalBias: [5, 7, 9], // 4ths, 5ths, 6ths (open intervals)
            velocityCurve: 'fade',
            articulationBias: 'tenuto',
            chromaticism: 0.05,
        },
    };
    return map[intent];
}
//# sourceMappingURL=music-theory.js.map