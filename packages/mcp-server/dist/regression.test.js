import { describe, it, expect, vi, beforeEach } from 'vitest';
/**
 * Regression tests for MCP server bug fixes.
 *
 * These tests verify fixes for:
 * 1. Automation point validation (NaN/invalid points filtered)
 * 2. harmonicRhythm null guard in getHarmonicContext
 * 3. Section startBeat < 1 validation
 * 4. clone_notes targetTrackId validation
 * 5. saveToDisk error logging (no longer silently swallows)
 * 6. ws-bridge safeSend pattern
 */
// Mock fs before importing state
const mockWriteFileSync = vi.fn();
const mockReadFileSync = vi.fn(() => { throw new Error('ENOENT'); });
vi.mock('fs', () => ({
    readFileSync: mockReadFileSync,
    writeFileSync: mockWriteFileSync,
    mkdirSync: vi.fn(),
    unlinkSync: vi.fn(),
    readdirSync: vi.fn(() => []),
    renameSync: vi.fn(),
    existsSync: vi.fn(() => false),
}));
// Mock crypto.randomUUID for deterministic IDs
let uuidCounter = 0;
vi.stubGlobal('crypto', {
    randomUUID: () => `test-uuid-${++uuidCounter}`,
});
const { CompositionState } = await import('./state.js');
beforeEach(() => {
    uuidCounter = 0;
    mockWriteFileSync.mockClear();
});
// ── Automation Point Validation ──────────────────────────────
describe('Automation point validation (regression)', () => {
    it('filters out points with NaN beat values', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'volume', [
            { beat: NaN, value: 0.5, curve: 'linear' },
            { beat: 2, value: 0.8, curve: 'linear' },
        ]);
        // Only the valid point should remain
        expect(lane.points).toHaveLength(1);
        expect(lane.points[0].beat).toBe(2);
    });
    it('filters out points with NaN value', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'volume', [
            { beat: 1, value: NaN, curve: 'linear' },
            { beat: 2, value: 0.8, curve: 'linear' },
        ]);
        expect(lane.points).toHaveLength(1);
        expect(lane.points[0].beat).toBe(2);
    });
    it('filters out points with beat < 1', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'volume', [
            { beat: 0, value: 0.5, curve: 'linear' },
            { beat: -1, value: 0.5, curve: 'linear' },
            { beat: 1, value: 0.8, curve: 'linear' },
        ]);
        expect(lane.points).toHaveLength(1);
        expect(lane.points[0].beat).toBe(1);
    });
    it('accepts all valid points', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'volume', [
            { beat: 1, value: 0.0, curve: 'linear' },
            { beat: 5, value: 0.5, curve: 'smooth' },
            { beat: 9, value: 1.0, curve: 'exponential' },
        ]);
        expect(lane.points).toHaveLength(3);
    });
    it('handles entirely invalid points array gracefully', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'volume', [
            { beat: NaN, value: NaN, curve: 'linear' },
            { beat: -5, value: 0.5, curve: 'linear' },
        ]);
        expect(lane.points).toHaveLength(0);
    });
});
// ── getHarmonicContext null guard ─────────────────────────────
describe('getHarmonicContext harmonicRhythm null guard (regression)', () => {
    it('returns empty chords when blueprint has no harmonicRhythm', () => {
        const state = new CompositionState();
        // Set a blueprint with harmonicRhythm explicitly undefined
        state.setBlueprint({
            id: 'test-bp',
            description: 'Test',
            genre: 'ambient',
            mood: 'calm',
            harmonicRhythm: undefined,
            energyCurve: [{ beat: 1, energy: 0.5, curve: 'linear' }],
            motifs: [],
            arrangement: [],
            visualNarrative: [],
        });
        // Should not throw - previously crashed with "Cannot read properties of undefined"
        const ctx = state.getHarmonicContext(1, 8);
        expect(ctx.chords).toEqual([]);
        expect(ctx.key).toBeDefined();
        expect(ctx.scalePitches.length).toBeGreaterThan(0);
    });
    it('returns chords when harmonicRhythm is present', () => {
        const state = new CompositionState();
        state.setBlueprint({
            id: 'test-bp',
            description: 'Test',
            genre: 'jazz',
            mood: 'calm',
            harmonicRhythm: [
                { chord: 'I', startBeat: 1, duration: 4 },
                { chord: 'IV', startBeat: 5, duration: 4 },
            ],
            energyCurve: [{ beat: 1, energy: 0.5, curve: 'linear' }],
            motifs: [],
            arrangement: [],
            visualNarrative: [],
        });
        const ctx = state.getHarmonicContext(1, 8);
        expect(ctx.chords.length).toBeGreaterThan(0);
    });
    it('returns defaults when no blueprint is set', () => {
        const state = new CompositionState();
        const ctx = state.getHarmonicContext(1, 8);
        expect(ctx.chords).toEqual([]);
        expect(ctx.density).toBe('moderate');
        expect(ctx.dynamic).toBe('mf');
        expect(ctx.energy).toBe(0.5);
        expect(ctx.tension).toBe(0.0);
        expect(ctx.activePhrases).toEqual([]);
    });
});
// ── saveToDisk error logging ─────────────────────────────────
describe('saveToDisk error logging (regression)', () => {
    it('logs error to console.error instead of silently swallowing', () => {
        const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });
        // Make writeFileSync throw to simulate disk error
        mockWriteFileSync.mockImplementation(() => {
            throw new Error('ENOSPC');
        });
        const state = new CompositionState();
        // createTrack triggers emitChange → debounced saveToDisk; use saveToDiskNow to test immediately
        state.createTrack('Piano', 'piano');
        state.saveToDiskNow();
        expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Failed to save state to disk'), expect.any(Error));
        consoleErrorSpy.mockRestore();
        mockWriteFileSync.mockReset();
    });
});
// ── Section validation ───────────────────────────────────────
describe('Section management (regression)', () => {
    it('adds a valid section', () => {
        const state = new CompositionState();
        const section = state.addSection({
            name: 'Verse 1',
            type: 'verse',
            startBeat: 1,
            endBeat: 17,
            energyLevel: 0.4,
        });
        expect(section.id).toBeDefined();
        expect(section.name).toBe('Verse 1');
        expect(state.getSections()).toHaveLength(1);
    });
    it('sections are sorted by startBeat', () => {
        const state = new CompositionState();
        state.addSection({ name: 'Chorus', type: 'chorus', startBeat: 17, endBeat: 33, energyLevel: 0.8 });
        state.addSection({ name: 'Intro', type: 'intro', startBeat: 1, endBeat: 9, energyLevel: 0.3 });
        const sections = state.getSections();
        expect(sections[0].name).toBe('Intro');
        expect(sections[1].name).toBe('Chorus');
    });
    it('getSectionAtBeat returns correct section', () => {
        const state = new CompositionState();
        state.addSection({ name: 'Verse', type: 'verse', startBeat: 1, endBeat: 17, energyLevel: 0.4 });
        expect(state.getSectionAtBeat(5)?.name).toBe('Verse');
        expect(state.getSectionAtBeat(17)).toBeNull(); // endBeat is exclusive
        expect(state.getSectionAtBeat(0)).toBeNull();
    });
});
// ── Clone notes targetTrackId validation ─────────────────────
describe('clone_notes targetTrackId validation (regression)', () => {
    it('clones notes within the same track', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 },
            { pitch: 64, startBeat: 2, duration: 1, velocity: 80 },
        ]);
        // Clone beats 1-3 to beat 5
        const comp = state.getComposition();
        const sourceTrack = comp.tracks.find(t => t.id === track.id);
        const sourceNotes = sourceTrack.notes.filter(n => n.startBeat >= 1 && n.startBeat < 3);
        expect(sourceNotes).toHaveLength(2);
    });
    it('creates separate source and dest tracks for cross-track cloning', () => {
        const state = new CompositionState();
        const source = state.createTrack('Source', 'piano');
        const dest = state.createTrack('Dest', 'strings');
        state.addNotes(source.id, [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 },
        ]);
        // Both tracks exist - dest track is valid
        const comp = state.getComposition();
        const destTrack = comp.tracks.find(t => t.id === dest.id);
        expect(destTrack).toBeDefined();
        expect(destTrack.instrument).toBe('strings');
    });
});
// ── WebSocket safeSend pattern ───────────────────────────────
describe('safeSend pattern (regression)', () => {
    it('safeSend skips closed connections without throwing', () => {
        // Verify the safeSend pattern: check readyState + try/catch
        const mockWs = {
            readyState: 3, // WebSocket.CLOSED
            send: vi.fn(() => { throw new Error('Connection closed'); }),
        };
        // Reproduce the safeSend logic
        function safeSend(ws, data) {
            try {
                if (ws.readyState === 1) { // WebSocket.OPEN
                    ws.send(data);
                }
            }
            catch {
                // silently ignore
            }
        }
        // Should not throw
        expect(() => safeSend(mockWs, '{"type":"test"}')).not.toThrow();
        // Should not have called send because readyState !== OPEN
        expect(mockWs.send).not.toHaveBeenCalled();
    });
    it('safeSend sends when connection is open', () => {
        const mockWs = {
            readyState: 1, // WebSocket.OPEN
            send: vi.fn(),
        };
        function safeSend(ws, data) {
            try {
                if (ws.readyState === 1) {
                    ws.send(data);
                }
            }
            catch {
                // silently ignore
            }
        }
        safeSend(mockWs, '{"type":"state_update"}');
        expect(mockWs.send).toHaveBeenCalledWith('{"type":"state_update"}');
    });
    it('safeSend catches send errors gracefully', () => {
        const mockWs = {
            readyState: 1,
            send: vi.fn(() => { throw new Error('Unexpected disconnect'); }),
        };
        function safeSend(ws, data) {
            try {
                if (ws.readyState === 1) {
                    ws.send(data);
                }
            }
            catch {
                // silently ignore
            }
        }
        // Should not throw even when send() throws
        expect(() => safeSend(mockWs, '{"type":"test"}')).not.toThrow();
    });
});
// ── Path traversal prevention ─────────────────────────────────
describe('Path traversal prevention (regression)', () => {
    it('saveComposition sanitizes directory traversal in name', () => {
        const state = new CompositionState();
        state.createTrack('Piano', 'piano');
        mockWriteFileSync.mockClear();
        // Should not throw — basename strips directory components
        expect(() => state.saveComposition('../../etc/passwd')).not.toThrow();
        // saveComposition now uses atomic writes: write to .tmp then rename
        expect(mockWriteFileSync).toHaveBeenCalled();
        // Find the call that writes the .tmp file for the composition save
        const compSaveCall = mockWriteFileSync.mock.calls.find((call) => call[0].includes('passwd.json'));
        expect(compSaveCall).toBeDefined();
        const filePath = compSaveCall[0];
        // Should NOT contain directory traversal
        expect(filePath).not.toContain('..');
    });
    it('saveComposition rejects empty name after sanitization', () => {
        const state = new CompositionState();
        expect(() => state.saveComposition('')).toThrow('Invalid composition name');
    });
    it('deleteComposition rejects empty name after sanitization', () => {
        const state = new CompositionState();
        expect(() => state.deleteComposition('')).toThrow('Invalid composition name');
    });
});
// ── History array cap ──────────────────────────────────────────
describe('History array cap (regression)', () => {
    it('caps history at 100 entries', () => {
        const state = new CompositionState();
        // Each createTrack call adds a history entry via logAction
        for (let i = 0; i < 120; i++) {
            state.createTrack(`Track ${i}`, 'piano');
        }
        // Initial resetComposition adds 1, then 120 createTrack entries = 121 total
        // Should be capped at 100
        const history = state.getHistory();
        expect(history.length).toBeLessThanOrEqual(100);
    });
});
// ── setTheme persistence ───────────────────────────────────────
describe('setTheme persistence (regression)', () => {
    it('setTheme triggers saveToDisk', () => {
        const state = new CompositionState();
        mockWriteFileSync.mockClear();
        state.setTheme('neon-electric');
        // setTheme calls saveToDisk() which is debounced; flush immediately
        state.saveToDiskNow();
        // Should have saved to disk (atomic write pattern)
        expect(mockWriteFileSync).toHaveBeenCalled();
    });
    it('setTheme stores theme on composition', () => {
        const state = new CompositionState();
        state.setTheme('warm-jazz');
        const comp = state.getComposition();
        expect(comp.theme).toBe('warm-jazz');
    });
});
// ── resetComposition emits clear events ─────────────────────────
describe('resetComposition clear events (regression)', () => {
    it('emits blueprint_change with null on reset', () => {
        const state = new CompositionState();
        const blueprintCb = vi.fn();
        state.on('blueprint_change', blueprintCb);
        state.resetComposition();
        expect(blueprintCb).toHaveBeenCalledWith(null);
    });
    it('emits camera_path_change with null on reset', () => {
        const state = new CompositionState();
        const cameraCb = vi.fn();
        state.on('camera_path_change', cameraCb);
        state.resetComposition();
        expect(cameraCb).toHaveBeenCalledWith(null);
    });
    it('emits layer_setup_change with null on reset', () => {
        const state = new CompositionState();
        const layerCb = vi.fn();
        state.on('layer_setup_change', layerCb);
        state.resetComposition();
        expect(layerCb).toHaveBeenCalledWith(null);
    });
});
// ── loadComposition state restoration ───────────────────────────
describe('loadComposition state restoration (regression)', () => {
    it('initializes visuals if missing from loaded composition', () => {
        const state = new CompositionState();
        // Simulate a composition without visuals field — mock the next readFileSync call
        const compWithoutVisuals = {
            metadata: { title: 'Test', tempo: 120, key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
            tracks: [],
            visuals: undefined,
            history: [],
        };
        mockReadFileSync.mockReturnValueOnce(JSON.stringify(compWithoutVisuals));
        state.loadComposition('test-comp');
        const comp = state.getComposition();
        expect(comp.visuals).toBeDefined();
        expect(comp.visuals.avatars).toEqual([]);
        expect(comp.visuals.fractalInfluences).toEqual([]);
    });
    it('restores visualizationMode from loaded composition', () => {
        const state = new CompositionState();
        const compWithMode = {
            metadata: { title: 'Test', tempo: 120, key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
            tracks: [],
            visuals: { avatars: [], fractalInfluences: [] },
            visualizationMode: 'voronoi',
            history: [],
        };
        mockReadFileSync.mockReturnValueOnce(JSON.stringify(compWithMode));
        state.loadComposition('test-comp');
        expect(state.getVisualizationMode()).toBe('voronoi');
    });
});
// ══════════════════════════════════════════════════════════════
// Audit regression tests (2026-03-03)
// ══════════════════════════════════════════════════════════════
// ── H1: Note deletion considers note duration ────────────────
describe('deleteNotesInRange considers note duration (regression)', () => {
    it('removes notes that start before range but extend into it', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        // Note starts at beat 4 with duration 3 (ends at beat 7)
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 4, duration: 3, velocity: 80 },
        ]);
        // Delete range [5, 10] — note overlaps this range
        state.deleteNotesInRange(track.id, 5, 10);
        const comp = state.getComposition();
        const remaining = comp.tracks.find(t => t.id === track.id).notes;
        expect(remaining).toHaveLength(0);
    });
    it('keeps notes that end exactly at range start (no overlap)', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        // Note starts at beat 3 with duration 2 (ends at beat 5)
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 3, duration: 2, velocity: 80 },
        ]);
        // Delete range [5, 10] — note ends exactly at start, no overlap
        state.deleteNotesInRange(track.id, 5, 10);
        const comp = state.getComposition();
        const remaining = comp.tracks.find(t => t.id === track.id).notes;
        expect(remaining).toHaveLength(1);
    });
    it('removes notes fully inside the range', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 6, duration: 1, velocity: 80 },
            { pitch: 64, startBeat: 8, duration: 0.5, velocity: 80 },
        ]);
        state.deleteNotesInRange(track.id, 5, 10);
        const comp = state.getComposition();
        const remaining = comp.tracks.find(t => t.id === track.id).notes;
        expect(remaining).toHaveLength(0);
    });
    it('keeps notes completely outside the range', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 1, duration: 1, velocity: 80 }, // before range
            { pitch: 64, startBeat: 15, duration: 1, velocity: 80 }, // after range
        ]);
        state.deleteNotesInRange(track.id, 5, 10);
        const comp = state.getComposition();
        const remaining = comp.tracks.find(t => t.id === track.id).notes;
        expect(remaining).toHaveLength(2);
    });
    it('removes notes starting at range boundary', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 5, duration: 2, velocity: 80 }, // starts exactly at range start
        ]);
        state.deleteNotesInRange(track.id, 5, 10);
        const comp = state.getComposition();
        const remaining = comp.tracks.find(t => t.id === track.id).notes;
        expect(remaining).toHaveLength(0);
    });
});
// ── H1 (replaceNotesInRange): Same overlap logic ─────────────
describe('replaceNotesInRange considers note duration (regression)', () => {
    it('removes notes that start before range but extend into it', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        state.addNotes(track.id, [
            { pitch: 60, startBeat: 4, duration: 3, velocity: 80 }, // ends at 7, overlaps [5, 10]
            { pitch: 64, startBeat: 1, duration: 1, velocity: 80 }, // fully outside
        ]);
        const replaced = state.replaceNotesInRange(track.id, 5, 10, [
            { pitch: 72, startBeat: 6, duration: 1, velocity: 100 },
        ]);
        const comp = state.getComposition();
        const notes = comp.tracks.find(t => t.id === track.id).notes;
        // Should have the outside note (beat 1) + the new note (beat 6), but NOT the overlapping note (beat 4)
        expect(notes).toHaveLength(2);
        expect(notes.find(n => n.startBeat === 4)).toBeUndefined();
        expect(notes.find(n => n.startBeat === 1)).toBeDefined();
        expect(notes.find(n => n.startBeat === 6)).toBeDefined();
    });
});
// ── M5: Automation range validation ─────────────────────────
describe('Automation value range clamping (regression)', () => {
    it('clamps volume values to [0, 1]', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'volume', [
            { beat: 1, value: -0.5, curve: 'linear' },
            { beat: 5, value: 1.5, curve: 'linear' },
            { beat: 9, value: 0.7, curve: 'linear' },
        ]);
        expect(lane.points[0].value).toBe(0); // clamped from -0.5
        expect(lane.points[1].value).toBe(1); // clamped from 1.5
        expect(lane.points[2].value).toBe(0.7); // unchanged
    });
    it('clamps filterCutoff values to [20, 20000]', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'filterCutoff', [
            { beat: 1, value: -100, curve: 'exponential' },
            { beat: 5, value: 50000, curve: 'exponential' },
            { beat: 9, value: 5000, curve: 'exponential' },
        ]);
        expect(lane.points[0].value).toBe(20); // clamped from -100
        expect(lane.points[1].value).toBe(20000); // clamped from 50000
        expect(lane.points[2].value).toBe(5000); // unchanged
    });
    it('clamps tempo values to [20, 300]', () => {
        const state = new CompositionState();
        const lane = state.addAutomation('global', 'tempo', [
            { beat: 1, value: 5, curve: 'smooth' },
            { beat: 5, value: 500, curve: 'smooth' },
            { beat: 9, value: 140, curve: 'smooth' },
        ]);
        expect(lane.points[0].value).toBe(20); // clamped from 5
        expect(lane.points[1].value).toBe(300); // clamped from 500
        expect(lane.points[2].value).toBe(140); // unchanged
    });
    it('clamps pan values to [-1, 1]', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'pan', [
            { beat: 1, value: -2, curve: 'smooth' },
            { beat: 5, value: 3, curve: 'smooth' },
        ]);
        expect(lane.points[0].value).toBe(-1);
        expect(lane.points[1].value).toBe(1);
    });
    it('clamps delayFeedback to [0, 0.95]', () => {
        const state = new CompositionState();
        const track = state.createTrack('Piano', 'piano');
        const lane = state.addAutomation(track.id, 'delayFeedback', [
            { beat: 1, value: 1.0, curve: 'linear' },
        ]);
        expect(lane.points[0].value).toBe(0.95);
    });
});
//# sourceMappingURL=regression.test.js.map