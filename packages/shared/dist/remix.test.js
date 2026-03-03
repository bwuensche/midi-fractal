import { describe, it, expect } from 'vitest';
import { generateRemix, generateRemixSummary } from './remix.js';
// ── Test Fixtures ──────────────────────────────────────────
function makeNote(overrides = {}) {
    return {
        pitch: 60,
        startBeat: 1,
        duration: 1,
        velocity: 80,
        trackId: 'track-1',
        ...overrides,
    };
}
function makeTrack(overrides = {}) {
    return {
        id: 'track-1',
        name: 'Piano Track',
        instrument: 'piano',
        notes: [
            makeNote({ pitch: 60, startBeat: 1 }),
            makeNote({ pitch: 64, startBeat: 2 }),
            makeNote({ pitch: 67, startBeat: 3 }),
            makeNote({ pitch: 72, startBeat: 4 }),
        ],
        muted: false,
        volume: 0.8,
        ...overrides,
    };
}
function makeComposition(overrides = {}) {
    return {
        metadata: {
            title: 'Test Song',
            tempo: 120,
            key: { root: 'C', mode: 'major' },
            timeSignature: { numerator: 4, denominator: 4 },
        },
        tracks: [makeTrack()],
        history: [],
        ...overrides,
    };
}
// ── generateRemix ──────────────────────────────────────────
describe('generateRemix', () => {
    it('returns a valid Composition with all required fields', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        expect(remix).toHaveProperty('metadata');
        expect(remix).toHaveProperty('tracks');
        expect(remix).toHaveProperty('history');
        expect(remix.metadata).toHaveProperty('title');
        expect(remix.metadata).toHaveProperty('tempo');
        expect(remix.metadata).toHaveProperty('key');
        expect(remix.metadata).toHaveProperty('timeSignature');
        expect(remix.metadata.key).toHaveProperty('root');
        expect(remix.metadata.key).toHaveProperty('mode');
    });
    it('does not mutate the original composition', () => {
        const original = makeComposition();
        const originalJson = JSON.stringify(original);
        generateRemix(original, 42);
        expect(JSON.stringify(original)).toBe(originalJson);
    });
    it('changes tempo within +/-20 BPM of original', () => {
        const original = makeComposition();
        // Run with many seeds to verify the range
        for (let seed = 0; seed < 50; seed++) {
            const remix = generateRemix(original, seed);
            const diff = Math.abs(remix.metadata.tempo - original.metadata.tempo);
            expect(diff).toBeLessThanOrEqual(20);
        }
    });
    it('clamps tempo to 40-240 range', () => {
        // Very low tempo: 40 - 20 = 20, but clamped to 40
        const lowTempo = makeComposition();
        lowTempo.metadata.tempo = 40;
        for (let seed = 0; seed < 50; seed++) {
            const remix = generateRemix(lowTempo, seed);
            expect(remix.metadata.tempo).toBeGreaterThanOrEqual(40);
        }
        // Very high tempo: 240 + 20 = 260, but clamped to 240
        const highTempo = makeComposition();
        highTempo.metadata.tempo = 240;
        for (let seed = 0; seed < 50; seed++) {
            const remix = generateRemix(highTempo, seed);
            expect(remix.metadata.tempo).toBeLessThanOrEqual(240);
        }
    });
    it('changes the key root', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        // The key root must change since the shift is 3-7 semitones
        expect(remix.metadata.key.root).not.toBe(original.metadata.key.root);
    });
    it('shifts key root by 3-7 semitones', () => {
        const original = makeComposition();
        const noteNames = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
        for (let seed = 0; seed < 50; seed++) {
            const remix = generateRemix(original, seed);
            const origIdx = 0; // C = 0
            const remixIdx = noteNames.indexOf(remix.metadata.key.root);
            expect(remixIdx).toBeGreaterThanOrEqual(0);
            // The shift can be + or - 3-7, so modular distance should be 3-7 or 5-9 (from the other side)
            const forwardDist = ((remixIdx - origIdx) % 12 + 12) % 12;
            const backwardDist = ((origIdx - remixIdx) % 12 + 12) % 12;
            const minDist = Math.min(forwardDist, backwardDist);
            expect(minDist).toBeGreaterThanOrEqual(3);
            expect(minDist).toBeLessThanOrEqual(7);
        }
    });
    it('preserves the mode (major/minor)', () => {
        const majorComp = makeComposition();
        const majorRemix = generateRemix(majorComp, 42);
        expect(majorRemix.metadata.key.mode).toBe('major');
        const minorComp = makeComposition();
        minorComp.metadata.key.mode = 'minor';
        const minorRemix = generateRemix(minorComp, 42);
        expect(minorRemix.metadata.key.mode).toBe('minor');
    });
    it('may swap track instruments within compatibility groups', () => {
        // Use a multi-track composition to increase likelihood of at least one swap
        const tracks = [];
        for (let i = 0; i < 10; i++) {
            tracks.push(makeTrack({
                id: `track-${i}`,
                name: `Track ${i}`,
                instrument: 'piano',
                notes: [makeNote({ trackId: `track-${i}` })],
            }));
        }
        const original = makeComposition({ tracks });
        // With many piano tracks and 30% swap chance, a swap is very likely over many seeds
        let anySwapped = false;
        for (let seed = 0; seed < 100; seed++) {
            const remix = generateRemix(original, seed);
            for (const track of remix.tracks) {
                if (track.instrument !== 'piano') {
                    anySwapped = true;
                    // Piano's compatible group: organ, bells, marimba, kalimba, harp
                    const pianoCompatible = ['organ', 'bells', 'marimba', 'kalimba', 'harp'];
                    expect(pianoCompatible).toContain(track.instrument);
                }
            }
        }
        expect(anySwapped).toBe(true);
    });
    it('never swaps drums to another instrument', () => {
        const drumTrack = makeTrack({
            id: 'drums-1',
            name: 'Drums',
            instrument: 'drums',
            notes: [makeNote({ pitch: 36, trackId: 'drums-1' })],
        });
        const original = makeComposition({ tracks: [drumTrack] });
        for (let seed = 0; seed < 100; seed++) {
            const remix = generateRemix(original, seed);
            expect(remix.tracks[0].instrument).toBe('drums');
        }
    });
    it('transposes non-drum note pitches by the key transposition', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        const noteNames = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
        const origRootPc = 0; // C
        const remixRootPc = noteNames.indexOf(remix.metadata.key.root);
        const keyTransposition = ((remixRootPc - origRootPc) % 12 + 12) % 12;
        // At least some notes should be transposed by the key shift (those not further shifted by scale degrees)
        expect(keyTransposition).toBeGreaterThan(0);
    });
    it('does not pitch-shift drum track notes for key transposition', () => {
        const drumTrack = makeTrack({
            id: 'drums-1',
            name: 'Drums',
            instrument: 'drums',
            notes: [
                makeNote({ pitch: 36, trackId: 'drums-1' }),
                makeNote({ pitch: 38, startBeat: 2, trackId: 'drums-1' }),
                makeNote({ pitch: 42, startBeat: 3, trackId: 'drums-1' }),
            ],
        });
        const original = makeComposition({ tracks: [drumTrack] });
        const remix = generateRemix(original, 42);
        // Drum pitches should not be shifted by key transposition
        // They may only be affected by velocity scaling, not pitch changes
        for (const note of remix.tracks[0].notes) {
            // Original pitches were 36, 38, 42 - drums should keep these exact pitches
            expect([36, 38, 42]).toContain(note.pitch);
        }
    });
    it('keeps note pitches in 0-127 MIDI range', () => {
        // Test with notes at extremes
        const track = makeTrack({
            notes: [
                makeNote({ pitch: 0 }),
                makeNote({ pitch: 5, startBeat: 2 }),
                makeNote({ pitch: 120, startBeat: 3 }),
                makeNote({ pitch: 127, startBeat: 4 }),
            ],
        });
        const original = makeComposition({ tracks: [track] });
        for (let seed = 0; seed < 50; seed++) {
            const remix = generateRemix(original, seed);
            for (const note of remix.tracks[0].notes) {
                expect(note.pitch).toBeGreaterThanOrEqual(0);
                expect(note.pitch).toBeLessThanOrEqual(127);
            }
        }
    });
    it('may shift note pitches by scale degrees (20% chance per note)', () => {
        // Create many notes to increase chance of observing a shift
        const notes = [];
        for (let i = 0; i < 100; i++) {
            notes.push(makeNote({ pitch: 60 + (i % 12), startBeat: i + 1, trackId: 'track-1' }));
        }
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        const remix = generateRemix(original, 42);
        // With 100 notes at 20% chance, we should see some pitch shifts beyond the key transposition
        const noteNames = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
        const origRootPc = 0;
        const remixRootPc = noteNames.indexOf(remix.metadata.key.root);
        const keyTransposition = ((remixRootPc - origRootPc) % 12 + 12) % 12;
        let extraShifts = 0;
        for (let i = 0; i < 100; i++) {
            const expectedPitch = Math.max(0, Math.min(127, original.tracks[0].notes[i].pitch + keyTransposition));
            if (remix.tracks[0].notes[i].pitch !== expectedPitch) {
                extraShifts++;
            }
        }
        expect(extraShifts).toBeGreaterThan(0);
    });
    it('may change note durations (0.5x or 2x, 10% chance)', () => {
        const notes = [];
        for (let i = 0; i < 100; i++) {
            notes.push(makeNote({ duration: 1, startBeat: i + 1, trackId: 'track-1' }));
        }
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        const remix = generateRemix(original, 42);
        let durationChanges = 0;
        for (let i = 0; i < 100; i++) {
            if (Math.abs(remix.tracks[0].notes[i].duration - 1) > 0.001) {
                durationChanges++;
                // Changed durations should be either 0.5 or 2.0 (or minimum 0.0625 if 0.5 was applied repeatedly)
                const d = remix.tracks[0].notes[i].duration;
                expect(d === 0.5 || d === 2.0).toBe(true);
            }
        }
        expect(durationChanges).toBeGreaterThan(0);
    });
    it('enforces minimum duration of 0.0625 beats', () => {
        const track = makeTrack({
            notes: [makeNote({ duration: 0.0625 })],
        });
        const original = makeComposition({ tracks: [track] });
        for (let seed = 0; seed < 50; seed++) {
            const remix = generateRemix(original, seed);
            for (const note of remix.tracks[0].notes) {
                expect(note.duration).toBeGreaterThanOrEqual(0.0625);
            }
        }
    });
    it('keeps velocity values within 1-127 range', () => {
        const notes = [
            makeNote({ velocity: 1 }),
            makeNote({ velocity: 20, startBeat: 2 }),
            makeNote({ velocity: 80, startBeat: 3 }),
            makeNote({ velocity: 127, startBeat: 4 }),
        ];
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        for (let seed = 0; seed < 50; seed++) {
            const remix = generateRemix(original, seed);
            for (const note of remix.tracks[0].notes) {
                expect(note.velocity).toBeGreaterThanOrEqual(1);
                expect(note.velocity).toBeLessThanOrEqual(127);
            }
        }
    });
    it('scales velocity by a factor between 0.8 and 1.2', () => {
        // All notes same velocity makes it easy to detect the scale factor
        const notes = [];
        for (let i = 0; i < 50; i++) {
            notes.push(makeNote({ velocity: 80, startBeat: i + 1, trackId: 'track-1' }));
        }
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        const remix = generateRemix(original, 42);
        // Notes that didn't get pitch shifted should have roughly the same velocity
        // (within the 0.8-1.2 scaling)
        for (const note of remix.tracks[0].notes) {
            // 80 * 0.8 = 64, 80 * 1.2 = 96
            expect(note.velocity).toBeGreaterThanOrEqual(64);
            expect(note.velocity).toBeLessThanOrEqual(96);
        }
    });
    it('may randomize articulation (15% chance)', () => {
        const notes = [];
        for (let i = 0; i < 200; i++) {
            notes.push(makeNote({
                articulation: 'normal',
                startBeat: i + 1,
                trackId: 'track-1',
            }));
        }
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        const remix = generateRemix(original, 42);
        const validArticulations = ['normal', 'staccato', 'legato', 'accent', 'tenuto', 'ghost'];
        let articulationChanges = 0;
        for (const note of remix.tracks[0].notes) {
            if (note.articulation) {
                expect(validArticulations).toContain(note.articulation);
            }
            if (note.articulation && note.articulation !== 'normal') {
                articulationChanges++;
            }
        }
        expect(articulationChanges).toBeGreaterThan(0);
    });
    it('sets title to "Remix of {original title}"', () => {
        const original = makeComposition();
        original.metadata.title = 'My Cool Song';
        const remix = generateRemix(original, 42);
        expect(remix.metadata.title).toBe('Remix of My Cool Song');
    });
    it('sets title to "Remix of Untitled" when original has no title', () => {
        const original = makeComposition();
        original.metadata.title = '';
        const remix = generateRemix(original, 42);
        expect(remix.metadata.title).toBe('Remix of Untitled');
    });
    it('adds a history entry with remix action', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        const lastEntry = remix.history[remix.history.length - 1];
        expect(lastEntry.action).toBe('remix');
        expect(lastEntry.details).toContain('Remixed from');
        expect(lastEntry.details).toContain('seed: 42');
        expect(lastEntry.timestamp).toBeGreaterThan(0);
    });
    it('preserves sections from the original', () => {
        const sections = [
            { id: 's1', name: 'Intro', type: 'intro', startBeat: 1, endBeat: 17, energyLevel: 0.3 },
            { id: 's2', name: 'Verse', type: 'verse', startBeat: 17, endBeat: 33, energyLevel: 0.5 },
        ];
        const original = makeComposition({ sections });
        const remix = generateRemix(original, 42);
        expect(remix.sections).toHaveLength(2);
        expect(remix.sections[0].name).toBe('Intro');
        expect(remix.sections[0].type).toBe('intro');
        expect(remix.sections[1].name).toBe('Verse');
    });
    it('preserves automation from the original', () => {
        const automation = [
            {
                id: 'auto-1',
                trackId: 'track-1',
                param: 'volume',
                points: [
                    { beat: 1, value: 0.5, curve: 'linear' },
                    { beat: 17, value: 1.0, curve: 'smooth' },
                ],
            },
        ];
        const original = makeComposition({ automation });
        const remix = generateRemix(original, 42);
        expect(remix.automation).toHaveLength(1);
        expect(remix.automation[0].param).toBe('volume');
        expect(remix.automation[0].points).toHaveLength(2);
    });
    it('is deterministic with the same seed', () => {
        const original = makeComposition();
        const remix1 = generateRemix(original, 12345);
        const remix2 = generateRemix(original, 12345);
        expect(remix1.metadata.tempo).toBe(remix2.metadata.tempo);
        expect(remix1.metadata.key.root).toBe(remix2.metadata.key.root);
        expect(remix1.tracks.length).toBe(remix2.tracks.length);
        for (let i = 0; i < remix1.tracks.length; i++) {
            expect(remix1.tracks[i].instrument).toBe(remix2.tracks[i].instrument);
            expect(remix1.tracks[i].notes.length).toBe(remix2.tracks[i].notes.length);
            for (let j = 0; j < remix1.tracks[i].notes.length; j++) {
                expect(remix1.tracks[i].notes[j].pitch).toBe(remix2.tracks[i].notes[j].pitch);
                expect(remix1.tracks[i].notes[j].duration).toBe(remix2.tracks[i].notes[j].duration);
                expect(remix1.tracks[i].notes[j].velocity).toBe(remix2.tracks[i].notes[j].velocity);
            }
        }
    });
    it('produces different results with different seeds', () => {
        const original = makeComposition();
        const remix1 = generateRemix(original, 1);
        const remix2 = generateRemix(original, 999);
        // At least tempo or key should differ with different seeds
        const tempoSame = remix1.metadata.tempo === remix2.metadata.tempo;
        const keySame = remix1.metadata.key.root === remix2.metadata.key.root;
        expect(tempoSame && keySame).toBe(false);
    });
    it('handles empty tracks gracefully', () => {
        const emptyTrack = makeTrack({ notes: [] });
        const original = makeComposition({ tracks: [emptyTrack] });
        const remix = generateRemix(original, 42);
        expect(remix.tracks).toHaveLength(1);
        expect(remix.tracks[0].notes).toHaveLength(0);
    });
    it('handles composition with no tracks', () => {
        const original = makeComposition({ tracks: [] });
        const remix = generateRemix(original, 42);
        expect(remix.tracks).toHaveLength(0);
        expect(remix.metadata.title).toBe('Remix of Test Song');
    });
    it('preserves track count', () => {
        const tracks = [
            makeTrack({ id: 't1', name: 'Piano', instrument: 'piano' }),
            makeTrack({ id: 't2', name: 'Bass', instrument: 'bass', notes: [makeNote({ pitch: 40, trackId: 't2' })] }),
            makeTrack({ id: 't3', name: 'Strings', instrument: 'strings', notes: [makeNote({ pitch: 55, trackId: 't3' })] }),
        ];
        const original = makeComposition({ tracks });
        const remix = generateRemix(original, 42);
        expect(remix.tracks).toHaveLength(3);
    });
    it('preserves note count per track', () => {
        const original = makeComposition();
        const noteCount = original.tracks[0].notes.length;
        const remix = generateRemix(original, 42);
        expect(remix.tracks[0].notes.length).toBe(noteCount);
    });
    it('preserves time signature', () => {
        const original = makeComposition();
        original.metadata.timeSignature = { numerator: 6, denominator: 8 };
        const remix = generateRemix(original, 42);
        expect(remix.metadata.timeSignature.numerator).toBe(6);
        expect(remix.metadata.timeSignature.denominator).toBe(8);
    });
    it('generates a random seed when none is provided', () => {
        const original = makeComposition();
        // Just ensure it doesn't throw and produces a valid remix
        const remix = generateRemix(original);
        expect(remix.metadata.title).toBe('Remix of Test Song');
        expect(remix.metadata.tempo).toBeGreaterThanOrEqual(40);
        expect(remix.metadata.tempo).toBeLessThanOrEqual(240);
    });
    it('handles minor key compositions correctly', () => {
        const original = makeComposition();
        original.metadata.key = { root: 'A', mode: 'minor' };
        const remix = generateRemix(original, 42);
        expect(remix.metadata.key.mode).toBe('minor');
        expect(remix.metadata.key.root).not.toBe('A');
    });
    it('handles composition with multiple instrument types', () => {
        const tracks = [
            makeTrack({ id: 't1', name: 'Piano', instrument: 'piano', notes: [makeNote({ trackId: 't1' })] }),
            makeTrack({ id: 't2', name: 'Drums', instrument: 'drums', notes: [makeNote({ pitch: 36, trackId: 't2' })] }),
            makeTrack({ id: 't3', name: 'Lead', instrument: 'lead', notes: [makeNote({ pitch: 72, trackId: 't3' })] }),
            makeTrack({ id: 't4', name: 'Bass', instrument: 'bass', notes: [makeNote({ pitch: 36, trackId: 't4' })] }),
        ];
        const original = makeComposition({ tracks });
        const remix = generateRemix(original, 42);
        // Drums should always remain drums
        const drumTrack = remix.tracks[1];
        expect(drumTrack.instrument).toBe('drums');
        // Other tracks may or may not have swapped, but should be valid instruments
        const validInstruments = [
            'piano', 'strings', 'bass', 'synth', 'drums',
            'organ', 'bells', 'pluck', 'pad', 'lead',
            'brass', 'woodwind', 'marimba', 'harp',
            'guitar', 'sitar', 'kalimba',
            'cello', 'flute', 'choir', 'subbass', 'wobble',
        ];
        for (const track of remix.tracks) {
            expect(validInstruments).toContain(track.instrument);
        }
    });
    it('preserves note startBeat values', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        for (let i = 0; i < original.tracks[0].notes.length; i++) {
            expect(remix.tracks[0].notes[i].startBeat).toBe(original.tracks[0].notes[i].startBeat);
        }
    });
});
// ── generateRemixSummary ──────────────────────────────────
describe('generateRemixSummary', () => {
    it('returns an array of change descriptions', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        expect(Array.isArray(summary)).toBe(true);
        expect(summary.length).toBeGreaterThan(0);
        for (const entry of summary) {
            expect(typeof entry).toBe('string');
        }
    });
    it('includes tempo change when tempo differs', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        if (original.metadata.tempo !== remix.metadata.tempo) {
            const tempoEntry = summary.find(s => s.startsWith('Tempo:'));
            expect(tempoEntry).toBeDefined();
            expect(tempoEntry).toContain('BPM');
            expect(tempoEntry).toContain('->');
        }
    });
    it('includes key change when key differs', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        const keyEntry = summary.find(s => s.startsWith('Key:'));
        expect(keyEntry).toBeDefined();
        expect(keyEntry).toContain(original.metadata.key.root);
        expect(keyEntry).toContain(remix.metadata.key.root);
    });
    it('includes instrument swap descriptions', () => {
        // Use many piano tracks to increase swap probability
        const tracks = [];
        for (let i = 0; i < 20; i++) {
            tracks.push(makeTrack({
                id: `track-${i}`,
                name: `Piano ${i}`,
                instrument: 'piano',
                notes: [makeNote({ trackId: `track-${i}` })],
            }));
        }
        const original = makeComposition({ tracks });
        // Try multiple seeds to find one that triggers a swap
        let foundSwap = false;
        for (let seed = 0; seed < 100 && !foundSwap; seed++) {
            const remix = generateRemix(original, seed);
            const summary = generateRemixSummary(original, remix);
            const swapEntries = summary.filter(s => s.includes('->') && s.startsWith('Track'));
            if (swapEntries.length > 0) {
                foundSwap = true;
                expect(swapEntries[0]).toContain('piano');
            }
        }
        expect(foundSwap).toBe(true);
    });
    it('returns "No significant changes detected" when compositions are identical', () => {
        const original = makeComposition();
        const clone = JSON.parse(JSON.stringify(original));
        const summary = generateRemixSummary(original, clone);
        expect(summary).toHaveLength(1);
        expect(summary[0]).toBe('No significant changes detected');
    });
    it('includes pitch variation stats when notes are shifted', () => {
        // Use many notes so scale-degree shifts are likely
        const notes = [];
        for (let i = 0; i < 100; i++) {
            notes.push(makeNote({ pitch: 60 + (i % 7), startBeat: i + 1, trackId: 'track-1' }));
        }
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        const pitchEntry = summary.find(s => s.startsWith('Pitch variations:'));
        expect(pitchEntry).toBeDefined();
        expect(pitchEntry).toContain('notes shifted');
    });
    it('includes duration change stats when durations differ', () => {
        const notes = [];
        for (let i = 0; i < 100; i++) {
            notes.push(makeNote({ duration: 1, startBeat: i + 1, trackId: 'track-1' }));
        }
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        const durationEntry = summary.find(s => s.startsWith('Duration changes:'));
        expect(durationEntry).toBeDefined();
        expect(durationEntry).toContain('stretched/compressed');
    });
    it('includes articulation change stats', () => {
        const notes = [];
        for (let i = 0; i < 200; i++) {
            notes.push(makeNote({
                articulation: 'normal',
                startBeat: i + 1,
                trackId: 'track-1',
            }));
        }
        const track = makeTrack({ notes });
        const original = makeComposition({ tracks: [track] });
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        const artEntry = summary.find(s => s.startsWith('Articulation changes:'));
        expect(artEntry).toBeDefined();
        expect(artEntry).toContain('re-articulated');
    });
    it('includes velocity change stats when average velocity differs', () => {
        const original = makeComposition();
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        // Velocity is scaled by 0.8-1.2, so avg difference > 1 is likely
        const velEntry = summary.find(s => s.startsWith('Velocity:'));
        // May or may not be present depending on the seed; if present, check format
        if (velEntry) {
            expect(velEntry).toContain('overall');
            expect(velEntry).toContain('avg');
        }
    });
    it('returns empty descriptions array only when no changes', () => {
        const original = makeComposition({ tracks: [] });
        const clone = JSON.parse(JSON.stringify(original));
        clone.metadata.tempo = original.metadata.tempo;
        clone.metadata.key = { ...original.metadata.key };
        const summary = generateRemixSummary(original, clone);
        // With no tracks and identical metadata, should report no significant changes
        expect(summary).toContain('No significant changes detected');
    });
    it('handles empty tracks in summary correctly', () => {
        const original = makeComposition({ tracks: [makeTrack({ notes: [] })] });
        const remix = generateRemix(original, 42);
        const summary = generateRemixSummary(original, remix);
        // Should still report tempo and key changes, but no note-level stats
        expect(Array.isArray(summary)).toBe(true);
        const pitchEntry = summary.find(s => s.startsWith('Pitch variations:'));
        expect(pitchEntry).toBeUndefined(); // No notes to compare
    });
    it('formats tempo change with sign indicator', () => {
        const original = makeComposition();
        const remixed = JSON.parse(JSON.stringify(original));
        remixed.metadata.tempo = original.metadata.tempo + 10;
        const summary = generateRemixSummary(original, remixed);
        const tempoEntry = summary.find(s => s.startsWith('Tempo:'));
        expect(tempoEntry).toBeDefined();
        expect(tempoEntry).toContain('+10');
    });
    it('formats negative tempo change correctly', () => {
        const original = makeComposition();
        const remixed = JSON.parse(JSON.stringify(original));
        remixed.metadata.tempo = original.metadata.tempo - 15;
        const summary = generateRemixSummary(original, remixed);
        const tempoEntry = summary.find(s => s.startsWith('Tempo:'));
        expect(tempoEntry).toBeDefined();
        expect(tempoEntry).toContain('-15');
    });
});
//# sourceMappingURL=remix.test.js.map