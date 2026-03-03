/**
 * Tests for Smart Composition features:
 * - Chord Helper: diatonic chord resolution + voicing generation for all 7 scale degrees
 * - Generation Toolbar: per-instrument-category generation pipelines
 * - Quick Start: full arrangement → note generation for all 7 genres
 *
 * These test the exact function call patterns used by the web-frontend UI components,
 * verifying that the shared pure functions produce valid output for every parameter
 * combination the UI can produce.
 */
import { describe, it, expect } from 'vitest';
import { resolveRomanNumeral, generateVoicing, getChordPitches, suggestArrangement, generateDrumPattern, generateBassLine, generateMelody, generateTexture, } from './music-theory.js';
// ── Helpers (mirror the logic in the UI components) ──────────────
const ROMAN_NUMERALS_MAJOR = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'];
const ROMAN_NUMERALS_MINOR = ['i', 'ii', 'III', 'iv', 'v', 'VI', 'VII'];
function buildDefaultHarmonicRhythm(key, startBeat, beats) {
    const numerals = key.mode === 'major'
        ? ['I', 'IV', 'V', 'I']
        : ['i', 'iv', 'v', 'i'];
    const chordDuration = Math.max(1, Math.floor(beats / 4));
    const events = [];
    for (let i = 0; i < 4; i++) {
        const sb = startBeat + i * chordDuration;
        if (sb >= startBeat + beats)
            break;
        const resolved = resolveRomanNumeral(numerals[i], key);
        events.push({
            chord: { root: resolved.root, quality: resolved.quality },
            startBeat: sb,
            duration: chordDuration,
        });
    }
    return events;
}
const BASS_INSTRUMENTS = ['bass', 'subbass'];
const TEXTURE_INSTRUMENTS = ['pad', 'strings', 'organ', 'choir'];
function categorize(instrument) {
    if (instrument === 'drums')
        return 'drums';
    if (BASS_INSTRUMENTS.includes(instrument))
        return 'bass';
    if (TEXTURE_INSTRUMENTS.includes(instrument))
        return 'texture';
    return 'melodic';
}
// ── Chord Helper Tests ──────────────────────────────────────────
describe('Chord Helper — diatonic chord resolution', () => {
    const keys = [
        { root: 'C', mode: 'major' },
        { root: 'A', mode: 'minor' },
        { root: 'F#', mode: 'major' },
        { root: 'Bb', mode: 'minor' },
        { root: 'D', mode: 'major' },
        { root: 'G', mode: 'minor' },
        { root: 'Eb', mode: 'major' },
    ];
    it('resolves all 7 diatonic chords in major keys', () => {
        for (const key of keys.filter(k => k.mode === 'major')) {
            for (const numeral of ROMAN_NUMERALS_MAJOR) {
                const resolved = resolveRomanNumeral(numeral, key);
                expect(resolved).toHaveProperty('root');
                expect(resolved).toHaveProperty('quality');
                expect(['major', 'minor', 'diminished']).toContain(resolved.quality);
            }
        }
    });
    it('resolves all 7 diatonic chords in minor keys', () => {
        for (const key of keys.filter(k => k.mode === 'minor')) {
            for (const numeral of ROMAN_NUMERALS_MINOR) {
                const resolved = resolveRomanNumeral(numeral, key);
                expect(resolved).toHaveProperty('root');
                expect(resolved).toHaveProperty('quality');
                expect(['major', 'minor', 'diminished']).toContain(resolved.quality);
            }
        }
    });
    it('diatonic quality pattern is correct for C major', () => {
        const key = { root: 'C', mode: 'major' };
        const expected = [
            { root: 'C', quality: 'major' }, // I
            { root: 'D', quality: 'minor' }, // ii
            { root: 'E', quality: 'minor' }, // iii
            { root: 'F', quality: 'major' }, // IV
            { root: 'G', quality: 'major' }, // V
            { root: 'A', quality: 'minor' }, // vi
            { root: 'B', quality: 'diminished' }, // vii
        ];
        for (let i = 0; i < 7; i++) {
            const resolved = resolveRomanNumeral(ROMAN_NUMERALS_MAJOR[i], key);
            expect(resolved.root).toBe(expected[i].root);
            expect(resolved.quality).toBe(expected[i].quality);
        }
    });
    it('diatonic quality pattern is correct for A minor', () => {
        const key = { root: 'A', mode: 'minor' };
        const expected = [
            { root: 'A', quality: 'minor' }, // i
            { root: 'B', quality: 'diminished' }, // ii°
            { root: 'C', quality: 'major' }, // III
            { root: 'D', quality: 'minor' }, // iv
            { root: 'E', quality: 'minor' }, // v
            { root: 'F', quality: 'major' }, // VI
            { root: 'G', quality: 'major' }, // VII
        ];
        for (let i = 0; i < 7; i++) {
            const resolved = resolveRomanNumeral(ROMAN_NUMERALS_MINOR[i], key);
            expect(resolved.root).toBe(expected[i].root);
            expect(resolved.quality).toBe(expected[i].quality);
        }
    });
});
describe('Chord Helper — voicing insertion', () => {
    const key = { root: 'C', mode: 'major' };
    it('generates close voicing for all 7 diatonic chords', () => {
        for (const numeral of ROMAN_NUMERALS_MAJOR) {
            const pitches = generateVoicing(key, { voicingType: 'close', chord: numeral, octave: 4 });
            expect(pitches.length).toBeGreaterThanOrEqual(2);
            expect(pitches.every(p => p >= 0 && p <= 127)).toBe(true);
            // Close voicing should span at most ~12 semitones
            const range = Math.max(...pitches) - Math.min(...pitches);
            expect(range).toBeLessThanOrEqual(12);
        }
    });
    it('respects octave parameter', () => {
        const oct3 = generateVoicing(key, { voicingType: 'close', chord: 'I', octave: 3 });
        const oct5 = generateVoicing(key, { voicingType: 'close', chord: 'I', octave: 5 });
        expect(Math.min(...oct5)).toBeGreaterThan(Math.min(...oct3));
    });
    it('generates voicings in all three chord helper octaves (3, 4, 5)', () => {
        for (const octave of [3, 4, 5]) {
            const pitches = generateVoicing(key, { voicingType: 'close', chord: 'IV', octave });
            expect(pitches.length).toBeGreaterThanOrEqual(2);
            expect(pitches.every(p => p >= 0 && p <= 127)).toBe(true);
        }
    });
    it('generates voicings for minor key chords', () => {
        const minorKey = { root: 'D', mode: 'minor' };
        for (const numeral of ROMAN_NUMERALS_MINOR) {
            const pitches = generateVoicing(minorKey, { voicingType: 'close', chord: numeral, octave: 4 });
            expect(pitches.length).toBeGreaterThanOrEqual(2);
        }
    });
});
// ── Generation Toolbar Tests ────────────────────────────────────
describe('Generation Toolbar — instrument categorization', () => {
    it('categorizes drums correctly', () => {
        expect(categorize('drums')).toBe('drums');
    });
    it('categorizes bass instruments correctly', () => {
        expect(categorize('bass')).toBe('bass');
        expect(categorize('subbass')).toBe('bass');
    });
    it('categorizes texture instruments correctly', () => {
        expect(categorize('pad')).toBe('texture');
        expect(categorize('strings')).toBe('texture');
        expect(categorize('organ')).toBe('texture');
        expect(categorize('choir')).toBe('texture');
    });
    it('categorizes melodic instruments correctly', () => {
        const melodics = [
            'piano', 'synth', 'bells', 'pluck', 'lead', 'brass',
            'woodwind', 'marimba', 'harp', 'guitar', 'sitar',
            'kalimba', 'cello', 'flute', 'wobble',
        ];
        for (const inst of melodics) {
            expect(categorize(inst)).toBe('melodic');
        }
    });
});
describe('Generation Toolbar — default harmonic rhythm', () => {
    it('builds 4-chord I-IV-V-I progression for major key', () => {
        const key = { root: 'C', mode: 'major' };
        const hr = buildDefaultHarmonicRhythm(key, 1, 32);
        expect(hr).toHaveLength(4);
        expect(hr[0].startBeat).toBe(1);
        expect(hr[1].startBeat).toBe(9);
        expect(hr[2].startBeat).toBe(17);
        expect(hr[3].startBeat).toBe(25);
        expect(hr.every(h => h.duration === 8)).toBe(true);
    });
    it('builds 4-chord i-iv-v-i progression for minor key', () => {
        const key = { root: 'A', mode: 'minor' };
        const hr = buildDefaultHarmonicRhythm(key, 1, 16);
        expect(hr).toHaveLength(4);
        // Verify resolved chord roots
        const resolved0 = resolveRomanNumeral('i', key);
        expect(hr[0].chord.root).toBe(resolved0.root);
    });
    it('handles short durations (4 beats)', () => {
        const key = { root: 'C', mode: 'major' };
        const hr = buildDefaultHarmonicRhythm(key, 1, 4);
        expect(hr).toHaveLength(4);
        expect(hr.every(h => h.duration === 1)).toBe(true);
    });
});
describe('Generation Toolbar — drum generation', () => {
    const allGenres = ['rock', 'jazz', 'funk', 'latin', 'electronic', 'hip-hop', 'reggae', 'bossa-nova', 'halftime'];
    it('generates drum patterns for all 9 genres with default energy', () => {
        for (const genre of allGenres) {
            const notes = generateDrumPattern({ genre, startBeat: 1, beats: 16, energy: 0.5, swing: 0 });
            expect(notes.length).toBeGreaterThan(0);
            for (const n of notes) {
                expect(n.startBeat).toBeGreaterThanOrEqual(1);
                expect(n.startBeat).toBeLessThan(17);
                expect(n.velocity).toBeGreaterThanOrEqual(1);
                expect(n.velocity).toBeLessThanOrEqual(127);
            }
        }
    });
    it('applies swing without error', () => {
        const notes = generateDrumPattern({ genre: 'jazz', startBeat: 1, beats: 8, energy: 0.5, swing: 60 });
        expect(notes.length).toBeGreaterThan(0);
    });
    it('adds fills at higher energy', () => {
        const notes = generateDrumPattern({
            genre: 'rock', startBeat: 1, beats: 32, energy: 0.8, swing: 0, fillFrequency: 0.5,
        });
        expect(notes.length).toBeGreaterThan(0);
    });
});
describe('Generation Toolbar — bass generation', () => {
    const key = { root: 'C', mode: 'major' };
    const allStyles = ['walking', 'root-fifth', 'arpeggio', 'pedal', 'octave'];
    it('generates bass lines for all 5 styles with default harmonic rhythm', () => {
        const hr = buildDefaultHarmonicRhythm(key, 1, 16);
        for (const style of allStyles) {
            const notes = generateBassLine(key, hr, { style, startBeat: 1, beats: 16, octave: 2 });
            expect(notes.length).toBeGreaterThan(0);
            for (const n of notes) {
                expect(n.pitch).toBeGreaterThanOrEqual(0);
                expect(n.pitch).toBeLessThanOrEqual(127);
            }
        }
    });
    it('bass notes are in low register (octave 2)', () => {
        const hr = buildDefaultHarmonicRhythm(key, 1, 8);
        const notes = generateBassLine(key, hr, { style: 'root-fifth', startBeat: 1, beats: 8, octave: 2 });
        // Octave 2 starts at C2=36, most notes should be near that range
        const avgPitch = notes.reduce((sum, n) => sum + n.pitch, 0) / notes.length;
        expect(avgPitch).toBeLessThan(60); // Well below middle C
    });
});
describe('Generation Toolbar — melody generation', () => {
    const key = { root: 'C', mode: 'major' };
    const allContours = ['arch', 'ascending', 'descending', 'wave', 'plateau', 'valley', 'random'];
    const allDensities = ['sparse', 'moderate', 'dense', 'very-dense'];
    it('generates melodies for all 7 contours', () => {
        for (const contour of allContours) {
            const notes = generateMelody(key, { contour, startBeat: 1, beats: 16, rhythmDensity: 'moderate', octave: 4 });
            expect(notes.length).toBeGreaterThan(0);
        }
    });
    it('generates melodies for all 4 densities', () => {
        for (const density of allDensities) {
            const notes = generateMelody(key, { contour: 'arch', startBeat: 1, beats: 16, rhythmDensity: density, octave: 4 });
            expect(notes.length).toBeGreaterThan(0);
        }
    });
    it('denser rhythms produce more notes', () => {
        const sparse = generateMelody(key, { contour: 'arch', startBeat: 1, beats: 32, rhythmDensity: 'sparse', octave: 4 });
        const dense = generateMelody(key, { contour: 'arch', startBeat: 1, beats: 32, rhythmDensity: 'very-dense', octave: 4 });
        expect(dense.length).toBeGreaterThan(sparse.length);
    });
    it('generates melodies with chord tone emphasis', () => {
        const hr = buildDefaultHarmonicRhythm(key, 1, 16);
        const chordTones = hr.map(h => {
            const resolved = typeof h.chord === 'string'
                ? resolveRomanNumeral(h.chord, key)
                : h.chord;
            return { startBeat: h.startBeat, pitches: getChordPitches(resolved.root, resolved.quality, 4) };
        });
        const notes = generateMelody(key, { contour: 'arch', startBeat: 1, beats: 16, octave: 4 }, chordTones);
        expect(notes.length).toBeGreaterThan(0);
        // All notes should be valid MIDI
        for (const n of notes) {
            expect(n.pitch).toBeGreaterThanOrEqual(0);
            expect(n.pitch).toBeLessThanOrEqual(127);
        }
    });
});
describe('Generation Toolbar — texture generation', () => {
    const key = { root: 'D', mode: 'major' };
    const allTypes = ['pad-sustain', 'drone', 'shimmer', 'evolving-chord', 'granular'];
    it('generates textures for all 5 types with default harmonic rhythm', () => {
        const hr = buildDefaultHarmonicRhythm(key, 1, 16);
        for (const type of allTypes) {
            const notes = generateTexture(key, hr, { type, startBeat: 1, beats: 16, octave: 4, density: 0.5 });
            expect(notes.length).toBeGreaterThan(0);
            for (const n of notes) {
                expect(n.pitch).toBeGreaterThanOrEqual(0);
                expect(n.pitch).toBeLessThanOrEqual(127);
            }
        }
    });
});
// ── Quick Start Tests ───────────────────────────────────────────
describe('Quick Start — arrangement generation for all genres', () => {
    const genres = ['jazz', 'electronic', 'ambient', 'rock', 'classical', 'hip-hop', 'world'];
    const moods = ['calm', 'neutral', 'energetic'];
    const durations = [32, 64, 128, 192];
    it('generates valid arrangement for every genre × mood combination', () => {
        for (const genre of genres) {
            for (const mood of moods) {
                const arr = suggestArrangement(genre, 64, mood);
                expect(arr.instruments.length).toBeGreaterThan(0);
                expect(arr.sections.length).toBeGreaterThan(0);
                expect(arr.tempo).toBeGreaterThanOrEqual(20);
                expect(arr.tempo).toBeLessThanOrEqual(300);
                expect(arr.key).toHaveProperty('root');
                expect(arr.key).toHaveProperty('mode');
                expect(arr.theme).toBeTruthy();
                expect(arr.visualizationMode).toBeTruthy();
            }
        }
    });
    it('sections cover the full beat range', () => {
        for (const genre of genres) {
            const duration = 128;
            const arr = suggestArrangement(genre, duration, 'neutral');
            // First section should start at beat 1
            expect(arr.sections[0].startBeat).toBe(1);
            // Last section should end near beat duration+1
            const lastSection = arr.sections[arr.sections.length - 1];
            expect(lastSection.endBeat).toBe(duration + 1);
        }
    });
    it('sections have valid energy levels', () => {
        for (const genre of genres) {
            const arr = suggestArrangement(genre, 64, 'neutral');
            for (const section of arr.sections) {
                expect(section.energy).toBeGreaterThanOrEqual(0);
                expect(section.energy).toBeLessThanOrEqual(1);
            }
        }
    });
    it('adjusts duration correctly for all duration options', () => {
        for (const duration of durations) {
            const arr = suggestArrangement('jazz', duration, 'neutral');
            const lastSection = arr.sections[arr.sections.length - 1];
            expect(lastSection.endBeat).toBe(duration + 1);
        }
    });
});
describe('Quick Start — full note generation pipeline per instrument type', () => {
    const key = { root: 'C', mode: 'major' };
    const beats = 32;
    const hr = buildDefaultHarmonicRhythm(key, 1, beats);
    it('generates drum notes for drums instrument', () => {
        const notes = generateDrumPattern({ genre: 'rock', startBeat: 1, beats, energy: 0.5, swing: 0, fillFrequency: 0.3 });
        expect(notes.length).toBeGreaterThan(0);
        for (const n of notes) {
            expect(n.startBeat).toBeGreaterThanOrEqual(1);
            expect(n.startBeat).toBeLessThanOrEqual(beats + 1);
        }
    });
    it('generates bass notes for bass instruments', () => {
        const notes = generateBassLine(key, hr, { style: 'root-fifth', startBeat: 1, beats, octave: 2 });
        expect(notes.length).toBeGreaterThan(0);
    });
    it('generates texture notes for pad instruments', () => {
        const notes = generateTexture(key, hr, { type: 'pad-sustain', startBeat: 1, beats, octave: 4, density: 0.5 });
        expect(notes.length).toBeGreaterThan(0);
    });
    it('generates melody notes for melodic instruments', () => {
        const chordTones = hr.map(h => {
            const ch = h.chord;
            return { startBeat: h.startBeat, pitches: getChordPitches(ch.root, ch.quality, 4) };
        });
        const notes = generateMelody(key, { contour: 'arch', startBeat: 1, beats, rhythmDensity: 'moderate', octave: 4 }, chordTones);
        expect(notes.length).toBeGreaterThan(0);
    });
});
describe('Quick Start — genre-specific drum genre mapping', () => {
    const genreMap = {
        jazz: 'jazz',
        electronic: 'electronic',
        ambient: 'bossa-nova',
        rock: 'rock',
        classical: 'bossa-nova',
        'hip-hop': 'hip-hop',
        world: 'latin',
    };
    it('maps each quick-start genre to a valid drum genre', () => {
        for (const [_, drumGenre] of Object.entries(genreMap)) {
            const notes = generateDrumPattern({ genre: drumGenre, startBeat: 1, beats: 8 });
            expect(notes.length).toBeGreaterThan(0);
        }
    });
});
describe('Quick Start — end-to-end arrangement + note generation', () => {
    it('generates complete composition for each genre', () => {
        const genres = ['jazz', 'electronic', 'ambient', 'rock', 'classical', 'hip-hop', 'world'];
        for (const genre of genres) {
            const arr = suggestArrangement(genre, 64, 'neutral');
            const hr = buildDefaultHarmonicRhythm(arr.key, 1, 64);
            let totalNotes = 0;
            for (const instrument of arr.instruments) {
                let notes;
                if (instrument === 'drums') {
                    notes = generateDrumPattern({ genre: 'rock', startBeat: 1, beats: 64, energy: 0.5 });
                }
                else if (BASS_INSTRUMENTS.includes(instrument)) {
                    notes = generateBassLine(arr.key, hr, { style: 'root-fifth', startBeat: 1, beats: 64, octave: 2 });
                }
                else if (TEXTURE_INSTRUMENTS.includes(instrument)) {
                    notes = generateTexture(arr.key, hr, { type: 'pad-sustain', startBeat: 1, beats: 64, octave: 4, density: 0.5 });
                }
                else {
                    notes = generateMelody(arr.key, { contour: 'arch', startBeat: 1, beats: 64, rhythmDensity: 'moderate', octave: 4 });
                }
                expect(notes.length).toBeGreaterThan(0);
                totalNotes += notes.length;
                // All notes should have valid pitches and velocities
                for (const n of notes) {
                    expect(n.pitch).toBeGreaterThanOrEqual(0);
                    expect(n.pitch).toBeLessThanOrEqual(127);
                    expect(n.velocity).toBeGreaterThanOrEqual(1);
                    expect(n.velocity).toBeLessThanOrEqual(127);
                    expect(n.duration).toBeGreaterThan(0);
                }
            }
            // Each genre should produce a reasonable number of notes total
            expect(totalNotes).toBeGreaterThan(50);
        }
    });
});
//# sourceMappingURL=smart-composition.test.js.map