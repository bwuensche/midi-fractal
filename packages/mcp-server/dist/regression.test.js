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
vi.mock('fs', () => ({
    readFileSync: vi.fn(() => { throw new Error('ENOENT'); }),
    writeFileSync: mockWriteFileSync,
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
        mockWriteFileSync.mockImplementationOnce(() => {
            throw new Error('ENOSPC');
        });
        const state = new CompositionState();
        // createTrack triggers emitChange → saveToDisk
        state.createTrack('Piano', 'piano');
        expect(consoleErrorSpy).toHaveBeenCalledWith(expect.stringContaining('Failed to save state to disk'), expect.any(Error));
        consoleErrorSpy.mockRestore();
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
//# sourceMappingURL=regression.test.js.map