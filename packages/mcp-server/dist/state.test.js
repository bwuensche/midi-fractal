import { describe, it, expect, vi, beforeEach } from 'vitest';
// Mock fs before importing state
vi.mock('fs', () => ({
    readFileSync: vi.fn(() => { throw new Error('ENOENT'); }),
    writeFileSync: vi.fn(),
    mkdirSync: vi.fn(),
    unlinkSync: vi.fn(),
    readdirSync: vi.fn(() => []),
}));
// Mock crypto.randomUUID for deterministic IDs
let uuidCounter = 0;
vi.stubGlobal('crypto', {
    randomUUID: () => `test-uuid-${++uuidCounter}`,
});
const { CompositionState } = await import('./state.js');
beforeEach(() => {
    uuidCounter = 0;
});
// ── Track CRUD ──────────────────────────────────────────────
describe('Track CRUD', () => {
    it('creates a track with correct properties', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        expect(track.name).toBe('Piano');
        expect(track.instrument).toBe('piano');
        expect(track.notes).toEqual([]);
        expect(track.muted).toBe(false);
        expect(track.volume).toBe(0.8);
        expect(track.id).toBeDefined();
    });
    it('adds track to composition', () => {
        const state = new CompositionState();
        state.createTrack('Piano', 'piano');
        const comp = state.getComposition();
        expect(comp.tracks).toHaveLength(1);
    });
    it('deletes a track', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.deleteTrack(track.id);
        expect(state.getComposition().tracks).toHaveLength(0);
    });
    it('throws on deleting non-existent track', () => {
        const state = new CompositionState();
        expect(() => state.deleteTrack('nonexistent')).toThrow('Track not found');
    });
    it('renames a track', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.renameTrack(track.id, 'Grand Piano');
        expect(state.getComposition().tracks[0].name).toBe('Grand Piano');
    });
    it('changes instrument', () => {
        const state = new CompositionState();
        const track = state.createTrack('Lead', 'synth');
        state.changeInstrument(track.id, 'piano');
        expect(state.getComposition().tracks[0].instrument).toBe('piano');
    });
    it('clears all notes from a track', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 },
        ]);
        state.clearTrack(track.id);
        expect(state.getComposition().tracks[0].notes).toHaveLength(0);
    });
});
// ── Metadata ──────────────────────────────────────────────
describe('Metadata', () => {
    it('sets title', () => {
        const state = new CompositionState();
        state.setTitle('My Song');
        expect(state.getComposition().metadata.title).toBe('My Song');
    });
    it('sets tempo', () => {
        const state = new CompositionState();
        state.setTempo(140);
        expect(state.getComposition().metadata.tempo).toBe(140);
    });
    it('sets key', () => {
        const state = new CompositionState();
        state.setKey('G', 'minor');
        expect(state.getComposition().metadata.key).toEqual({ root: 'G', mode: 'minor' });
    });
    it('sets time signature', () => {
        const state = new CompositionState();
        state.setTimeSignature(3, 4);
        expect(state.getComposition().metadata.timeSignature).toEqual({ numerator: 3, denominator: 4 });
    });
});
// ── Notes ──────────────────────────────────────────────
describe('Notes', () => {
    it('adds notes to a track', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const notes = state.addNotes(track.id, [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 },
            { pitch: 64, startBeat: 2, duration: 1, velocity: 80 },
        ]);
        expect(notes).toHaveLength(2);
        expect(notes[0].trackId).toBe(track.id);
        expect(state.getComposition().tracks[0].notes).toHaveLength(2);
    });
    it('throws on adding notes to non-existent track', () => {
        const state = new CompositionState();
        expect(() => state.addNotes('nonexistent', [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 },
        ])).toThrow('Track not found');
    });
    it('deletes notes in range', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 },
            { pitch: 64, startBeat: 3, duration: 1, velocity: 80 },
            { pitch: 67, startBeat: 5, duration: 1, velocity: 80 },
        ]);
        state.deleteNotesInRange(track.id, 2, 4);
        const remaining = state.getComposition().tracks[0].notes;
        expect(remaining).toHaveLength(2);
        expect(remaining.map(n => n.pitch)).toEqual([60, 67]);
    });
    it('replaces notes in range', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 },
            { pitch: 64, startBeat: 3, duration: 1, velocity: 80 },
            { pitch: 67, startBeat: 5, duration: 1, velocity: 80 },
        ]);
        const replaced = state.replaceNotesInRange(track.id, 2, 6, [
            { pitch: 72, startBeat: 3, duration: 2, velocity: 100 },
        ]);
        expect(replaced).toHaveLength(1);
        expect(replaced[0].trackId).toBe(track.id);
        const allNotes = state.getComposition().tracks[0].notes;
        expect(allNotes).toHaveLength(2); // original note at beat 1 + new note at beat 3
    });
});
// ── Sections ──────────────────────────────────────────────
describe('Sections', () => {
    it('adds a section', () => {
        const state = new CompositionState();
        const section = state.addSection({
            name: 'Intro',
            type: 'intro',
            startBeat: 1,
            endBeat: 17,
            energyLevel: 0.3,
        });
        expect(section.id).toBeDefined();
        expect(section.name).toBe('Intro');
        expect(state.getSections()).toHaveLength(1);
    });
    it('sorts sections by startBeat', () => {
        const state = new CompositionState();
        state.addSection({ name: 'Chorus', type: 'chorus', startBeat: 17, endBeat: 33, energyLevel: 0.8 });
        state.addSection({ name: 'Intro', type: 'intro', startBeat: 1, endBeat: 17, energyLevel: 0.3 });
        const sections = state.getSections();
        expect(sections[0].type).toBe('intro');
        expect(sections[1].type).toBe('chorus');
    });
    it('removes a section', () => {
        const state = new CompositionState();
        const section = state.addSection({
            name: 'Intro',
            type: 'intro',
            startBeat: 1,
            endBeat: 17,
            energyLevel: 0.3,
        });
        state.removeSection(section.id);
        expect(state.getSections()).toHaveLength(0);
    });
    it('throws on removing non-existent section when sections exist', () => {
        const state = new CompositionState();
        state.addSection({ name: 'Intro', type: 'intro', startBeat: 1, endBeat: 17, energyLevel: 0.3 });
        expect(() => state.removeSection('nonexistent')).toThrow('Section not found');
    });
    it('gets section at a specific beat', () => {
        const state = new CompositionState();
        state.addSection({ name: 'Intro', type: 'intro', startBeat: 1, endBeat: 17, energyLevel: 0.3 });
        state.addSection({ name: 'Verse', type: 'verse', startBeat: 17, endBeat: 33, energyLevel: 0.5 });
        const introSection = state.getSectionAtBeat(5);
        expect(introSection?.type).toBe('intro');
        const verseSection = state.getSectionAtBeat(20);
        expect(verseSection?.type).toBe('verse');
        const noSection = state.getSectionAtBeat(50);
        expect(noSection).toBeNull();
    });
});
// ── Automation ──────────────────────────────────────────────
describe('Automation', () => {
    it('adds automation lane', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'volume', [
            { beat: 1, value: 0.3, curve: 'linear' },
            { beat: 10, value: 0.9, curve: 'smooth' },
        ]);
        expect(lane.param).toBe('volume');
        expect(lane.points).toHaveLength(2);
    });
    it('merges points into existing lane', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addAutomation(track.id, 'volume', [
            { beat: 1, value: 0.3, curve: 'linear' },
        ]);
        state.addAutomation(track.id, 'volume', [
            { beat: 5, value: 0.6, curve: 'linear' },
        ]);
        const lanes = state.getAutomation(track.id);
        expect(lanes).toHaveLength(1);
        expect(lanes[0].points).toHaveLength(2);
    });
    it('replaces points at the same beat', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addAutomation(track.id, 'volume', [
            { beat: 1, value: 0.3, curve: 'linear' },
        ]);
        state.addAutomation(track.id, 'volume', [
            { beat: 1, value: 0.9, curve: 'smooth' },
        ]);
        const lanes = state.getAutomation(track.id);
        expect(lanes[0].points).toHaveLength(1);
        expect(lanes[0].points[0].value).toBe(0.9);
    });
    it('clears automation', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addAutomation(track.id, 'volume', [
            { beat: 1, value: 0.3, curve: 'linear' },
        ]);
        state.clearAutomation(track.id, 'volume');
        expect(state.getAutomation(track.id)).toHaveLength(0);
    });
    it('allows tempo automation without a track', () => {
        const state = new CompositionState();
        const lane = state.addAutomation('global', 'tempo', [
            { beat: 1, value: 120, curve: 'linear' },
            { beat: 33, value: 140, curve: 'smooth' },
        ]);
        expect(lane.param).toBe('tempo');
    });
    it('returns all lanes when no trackId filter', () => {
        const state = new CompositionState();
        const t1 = state.createTrack('Piano', 'piano');
        const t2 = state.createTrack('Bass', 'bass');
        state.addAutomation(t1.id, 'volume', [{ beat: 1, value: 0.5, curve: 'linear' }]);
        state.addAutomation(t2.id, 'volume', [{ beat: 1, value: 0.8, curve: 'linear' }]);
        expect(state.getAutomation()).toHaveLength(2);
    });
});
// ── Blueprint ──────────────────────────────────────────────
describe('Blueprint', () => {
    const makeBlueprint = () => ({
        id: 'bp1',
        description: 'Test blueprint',
        genre: 'jazz',
        mood: 'relaxed',
        harmonicRhythm: [
            { chord: 'I', startBeat: 1, duration: 4 },
            { chord: 'V', startBeat: 5, duration: 4 },
        ],
        energyCurve: [
            { beat: 1, energy: 0.2, curve: 'linear' },
            { beat: 32, energy: 0.8, curve: 'linear' },
        ],
        motifs: [{
                id: 'm1',
                name: 'Main',
                intervals: [0, 2, 4],
                rhythm: [0.5, 0.5, 1],
                character: 'main-theme',
            }],
        arrangement: [
            { startBeat: 1, endBeat: 17, instruments: ['piano'], density: 'sparse', dynamic: 'p' },
            { startBeat: 17, endBeat: 33, instruments: ['piano', 'bass'], density: 'moderate', dynamic: 'mf' },
        ],
        visualNarrative: [],
    });
    it('sets and retrieves blueprint', () => {
        const state = new CompositionState();
        const bp = makeBlueprint();
        state.setBlueprint(bp);
        expect(state.getBlueprint()).toBeDefined();
        expect(state.getBlueprint()?.description).toBe('Test blueprint');
    });
    it('auto-generates sections from blueprint', () => {
        const state = new CompositionState();
        state.setBlueprint(makeBlueprint());
        const sections = state.getSections();
        expect(sections.length).toBeGreaterThan(0);
    });
    it('sections have valid properties', () => {
        const state = new CompositionState();
        state.setBlueprint(makeBlueprint());
        const sections = state.getSections();
        for (const s of sections) {
            expect(s.id).toBeDefined();
            expect(s.name).toBeDefined();
            expect(s.type).toBeDefined();
            expect(s.startBeat).toBeDefined();
            expect(s.endBeat).toBeDefined();
            expect(s.energyLevel).toBeGreaterThanOrEqual(0);
            expect(s.energyLevel).toBeLessThanOrEqual(1);
        }
    });
    it('auto-assigns transitions to generated sections', () => {
        const state = new CompositionState();
        state.setBlueprint(makeBlueprint());
        const sections = state.getSections();
        for (const s of sections) {
            expect(s.transitionIn).toBeDefined();
        }
    });
    it('getHarmonicContext returns correct info', () => {
        const state = new CompositionState();
        state.setBlueprint(makeBlueprint());
        const ctx = state.getHarmonicContext(1, 8);
        expect(ctx.key).toEqual({ root: 'C', mode: 'major' });
        expect(ctx.scalePitches.length).toBeGreaterThan(0);
        expect(ctx.chords.length).toBeGreaterThan(0);
        expect(ctx.motifs.length).toBeGreaterThan(0);
        expect(ctx.energy).toBeGreaterThanOrEqual(0);
        expect(ctx.energy).toBeLessThanOrEqual(1);
    });
    it('getHarmonicContext returns defaults without blueprint', () => {
        const state = new CompositionState();
        const ctx = state.getHarmonicContext(1, 8);
        expect(ctx.chords).toEqual([]);
        expect(ctx.motifs).toEqual([]);
        expect(ctx.density).toBe('moderate');
        expect(ctx.dynamic).toBe('mf');
        expect(ctx.energy).toBe(0.5);
        expect(ctx.tension).toBe(0.0);
        expect(ctx.activePhrases).toEqual([]);
    });
});
// ── Event Emission ──────────────────────────────────────────
describe('Event emission', () => {
    it('emits change on track creation', () => {
        const state = new CompositionState();
        const listener = vi.fn();
        state.on('change', listener);
        state.createTrack('Piano', 'piano');
        expect(listener).toHaveBeenCalledTimes(1);
    });
    it('emits change on note addition', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const listener = vi.fn();
        state.on('change', listener);
        state.addNotes(track.id, [{ pitch: 60, startBeat: 1, duration: 1, velocity: 80 }]);
        expect(listener).toHaveBeenCalledTimes(1);
    });
    it('emits change on metadata update', () => {
        const state = new CompositionState();
        const listener = vi.fn();
        state.on('change', listener);
        state.setTitle('New Title');
        state.setTempo(140);
        state.setKey('G', 'minor');
        expect(listener).toHaveBeenCalledTimes(3);
    });
    it('emits theme_change on theme set', () => {
        const state = new CompositionState();
        const listener = vi.fn();
        state.on('theme_change', listener);
        state.setTheme('warm-jazz');
        expect(listener).toHaveBeenCalledWith('warm-jazz');
    });
    it('emits visualization_mode_change', () => {
        const state = new CompositionState();
        const listener = vi.fn();
        state.on('visualization_mode_change', listener);
        state.setVisualizationMode('voronoi');
        expect(listener).toHaveBeenCalledWith('voronoi');
    });
    it('emits blueprint_change on blueprint set', () => {
        const state = new CompositionState();
        const listener = vi.fn();
        state.on('blueprint_change', listener);
        state.setBlueprint({
            id: 'bp1',
            description: 'test',
            genre: 'jazz',
            mood: 'relaxed',
            harmonicRhythm: [],
            energyCurve: [],
            motifs: [],
            arrangement: [],
            visualNarrative: [],
        });
        expect(listener).toHaveBeenCalledTimes(1);
    });
});
// ── Visualization & Theme ──────────────────────────────────
describe('Visualization & Theme', () => {
    it('defaults to julia mode', () => {
        const state = new CompositionState();
        expect(state.getVisualizationMode()).toBe('julia');
    });
    it('sets and gets visualization mode', () => {
        const state = new CompositionState();
        state.setVisualizationMode('mandelbrot');
        expect(state.getVisualizationMode()).toBe('mandelbrot');
    });
    it('defaults to auto theme', () => {
        const state = new CompositionState();
        expect(state.getTheme()).toBe('auto');
    });
    it('sets and gets theme', () => {
        const state = new CompositionState();
        state.setTheme('neon-electric');
        expect(state.getTheme()).toBe('neon-electric');
    });
});
// ── Reset ──────────────────────────────────────────────
describe('Reset', () => {
    it('resets composition to defaults', () => {
        const state = new CompositionState();
        state.createTrack('Piano', 'piano');
        state.setTitle('Song');
        state.setTempo(140);
        state.resetComposition();
        const comp = state.getComposition();
        expect(comp.tracks).toHaveLength(0);
        expect(comp.metadata.title).toBe('Untitled');
        expect(comp.metadata.tempo).toBe(120);
        expect(state.getVisualizationMode()).toBe('julia');
        expect(state.getTheme()).toBe('auto');
    });
});
//# sourceMappingURL=state.test.js.map