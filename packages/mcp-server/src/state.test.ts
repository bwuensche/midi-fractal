import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock fs before importing state
vi.mock('fs', () => ({
  readFileSync: vi.fn(() => { throw new Error('ENOENT'); }),
  writeFileSync: vi.fn(),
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

import { writeFileSync, readFileSync, renameSync, existsSync, readdirSync, unlinkSync } from 'fs';
const mockWriteFileSync = vi.mocked(writeFileSync);
const mockReadFileSync = vi.mocked(readFileSync);
const mockRenameSync = vi.mocked(renameSync);
const mockExistsSync = vi.mocked(existsSync);
const mockReaddirSync = vi.mocked(readdirSync);
const mockUnlinkSync = vi.mocked(unlinkSync);

const { CompositionState } = await import('./state.js');

beforeEach(() => {
  uuidCounter = 0;
  vi.clearAllMocks();
  // Re-establish defaults after clearAllMocks
  mockReadFileSync.mockImplementation(() => { throw new Error('ENOENT'); });
  mockExistsSync.mockReturnValue(false);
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
      { chord: 'I' as const, startBeat: 1, duration: 4 },
      { chord: 'V' as const, startBeat: 5, duration: 4 },
    ],
    energyCurve: [
      { beat: 1, energy: 0.2, curve: 'linear' as const },
      { beat: 32, energy: 0.8, curve: 'linear' as const },
    ],
    motifs: [{
      id: 'm1',
      name: 'Main',
      intervals: [0, 2, 4],
      rhythm: [0.5, 0.5, 1],
      character: 'main-theme',
    }],
    arrangement: [
      { startBeat: 1, endBeat: 17, instruments: ['piano' as const], density: 'sparse' as const, dynamic: 'p' as const },
      { startBeat: 17, endBeat: 33, instruments: ['piano' as const, 'bass' as const], density: 'moderate' as const, dynamic: 'mf' as const },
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

// ── Atomic File Writes (Crash & Data-Loss Prevention) ─────────

describe('Atomic file writes', () => {
  it('saveToDiskNow writes to .tmp then renames atomically', () => {
    const state = new CompositionState();
    state.saveToDiskNow();
    // Should write to .tmp first
    expect(mockWriteFileSync).toHaveBeenCalledWith(
      expect.stringContaining('.midi-fractal-state.json.tmp'),
      expect.any(String),
    );
    // Then rename .tmp to the real file
    expect(mockRenameSync).toHaveBeenCalledWith(
      expect.stringContaining('.midi-fractal-state.json.tmp'),
      expect.stringContaining('.midi-fractal-state.json'),
    );
    // The rename target should NOT end with .tmp
    const renameArgs = mockRenameSync.mock.calls[0];
    expect(renameArgs[0]).toMatch(/\.json\.tmp$/);
    expect(renameArgs[1]).toMatch(/\.json$/);
    expect(renameArgs[1]).not.toMatch(/\.tmp$/);
  });

  it('saveComposition uses atomic write pattern', () => {
    const state = new CompositionState();
    state.saveComposition('test-song');
    // Should write to .tmp first, then rename
    const writeCall = mockWriteFileSync.mock.calls.find(
      c => String(c[0]).includes('test-song')
    );
    expect(writeCall).toBeDefined();
    expect(String(writeCall![0])).toMatch(/\.tmp$/);
    const renameCall = mockRenameSync.mock.calls.find(
      c => String(c[0]).includes('test-song')
    );
    expect(renameCall).toBeDefined();
    expect(String(renameCall![0])).toMatch(/\.tmp$/);
    expect(String(renameCall![1])).not.toMatch(/\.tmp$/);
  });
});

describe('Debounced saves', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('multiple rapid emitChange calls result in single write', () => {
    vi.useFakeTimers();
    const state = new CompositionState();
    vi.clearAllMocks(); // clear writes from constructor
    mockReadFileSync.mockImplementation(() => { throw new Error('ENOENT'); });

    // Rapid mutations
    state.setTitle('A');
    state.setTitle('B');
    state.setTitle('C');
    state.setTempo(140);

    // No write yet (debounce pending)
    expect(mockWriteFileSync).not.toHaveBeenCalled();

    // Advance past debounce timer (200ms)
    vi.advanceTimersByTime(250);

    // Should have written exactly once
    expect(mockWriteFileSync).toHaveBeenCalledTimes(1);
    expect(mockRenameSync).toHaveBeenCalledTimes(1);
  });
});

describe('loadFromDisk recovery', () => {
  it('recovers from .tmp when main file is corrupt', () => {
    let callCount = 0;
    mockReadFileSync.mockImplementation((path: any) => {
      const pathStr = String(path);
      if (pathStr.endsWith('.json.tmp')) {
        // Return valid composition from .tmp
        return JSON.stringify({
          metadata: { title: 'Recovered', tempo: 120, key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
          tracks: [],
          history: [],
          visuals: { avatars: [], fractalInfluences: [] },
        });
      }
      // Main file is corrupt
      return 'not valid json {{{';
    });
    mockExistsSync.mockReturnValue(true);

    const state = new CompositionState();
    expect(state.getComposition().metadata.title).toBe('Recovered');
  });

  it('rejects structurally invalid JSON (no metadata or tracks)', () => {
    mockReadFileSync.mockReturnValue(JSON.stringify({ foo: 'bar' }));

    const state = new CompositionState();
    // Should fall back to default because structure is invalid
    expect(state.getComposition().metadata.title).toBe('Untitled');
  });

  it('rejects JSON without tracks array', () => {
    mockReadFileSync.mockReturnValue(JSON.stringify({
      metadata: { title: 'Bad', tempo: 120 },
      tracks: 'not-an-array',
    }));

    const state = new CompositionState();
    expect(state.getComposition().metadata.title).toBe('Untitled');
  });

  it('accepts valid JSON with metadata and tracks', () => {
    mockReadFileSync.mockReturnValue(JSON.stringify({
      metadata: { title: 'Valid', tempo: 130, key: { root: 'D', mode: 'minor' }, timeSignature: { numerator: 3, denominator: 4 } },
      tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [], muted: false, volume: 0.8 }],
      history: [],
      visuals: { avatars: [], fractalInfluences: [] },
    }));

    const state = new CompositionState();
    expect(state.getComposition().metadata.title).toBe('Valid');
    expect(state.getComposition().tracks).toHaveLength(1);
  });
});

// ── Theme Type Safety ─────────────────────────────────────────

describe('Theme type safety', () => {
  it('setTheme stores theme on composition.theme (not as any)', () => {
    const state = new CompositionState();
    state.setTheme('neon-electric');
    expect(state.getTheme()).toBe('neon-electric');
    expect(state.getComposition().theme).toBe('neon-electric');
  });

  it('getTheme defaults to auto', () => {
    const state = new CompositionState();
    expect(state.getTheme()).toBe('auto');
  });

  it('loadComposition reads theme from composition.theme', () => {
    const compData = {
      metadata: { title: 'Themed', tempo: 120, key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
      tracks: [],
      history: [],
      theme: 'warm-jazz',
    };
    const state = new CompositionState();
    mockReadFileSync.mockReturnValue(JSON.stringify(compData));
    state.loadComposition('themed');
    expect(state.getTheme()).toBe('warm-jazz');
  });

  it('loadComposition defaults theme to auto when missing', () => {
    const compData = {
      metadata: { title: 'NoTheme', tempo: 120, key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
      tracks: [],
      history: [],
    };
    const state = new CompositionState();
    mockReadFileSync.mockReturnValue(JSON.stringify(compData));
    state.loadComposition('notheme');
    expect(state.getTheme()).toBe('auto');
  });
});

// ── listCompositions Cache ─────────────────────────────────────

describe('listCompositions cache', () => {
  function makeCompJSON(title: string) {
    return JSON.stringify({
      metadata: { title, tempo: 120, key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
      tracks: [{ id: 't1', name: 'P', instrument: 'piano', notes: [], muted: false, volume: 0.8 }],
      history: [],
    });
  }

  it('returns cached result on second call without re-reading files', () => {
    const state = new CompositionState();
    mockReaddirSync.mockReturnValue(['song.json'] as any);
    mockReadFileSync.mockReturnValue(makeCompJSON('Song'));

    const first = state.listCompositions();
    expect(first).toHaveLength(1);
    expect(first[0].title).toBe('Song');

    // Clear call counts, second call should use cache
    mockReaddirSync.mockClear();
    mockReadFileSync.mockImplementation(() => { throw new Error('ENOENT'); });

    const second = state.listCompositions();
    expect(second).toHaveLength(1);
    expect(second[0].title).toBe('Song');
    // readdirSync should NOT have been called again
    expect(mockReaddirSync).not.toHaveBeenCalled();
  });

  it('invalidates cache after saveComposition', () => {
    const state = new CompositionState();
    mockReaddirSync.mockReturnValue(['a.json'] as any);
    mockReadFileSync.mockReturnValue(makeCompJSON('A'));

    state.listCompositions(); // populate cache

    state.saveComposition('b');

    // After save, cache should be invalidated — next call reads files again
    mockReaddirSync.mockReturnValue(['a.json', 'b.json'] as any);
    mockReadFileSync.mockReturnValue(makeCompJSON('B'));

    const result = state.listCompositions();
    expect(result).toHaveLength(2);
    expect(mockReaddirSync).toHaveBeenCalled();
  });

  it('invalidates cache after deleteComposition', () => {
    const state = new CompositionState();
    mockReaddirSync.mockReturnValue(['a.json', 'b.json'] as any);
    mockReadFileSync.mockReturnValue(makeCompJSON('A'));

    state.listCompositions(); // populate cache

    state.deleteComposition('a');

    // After delete, cache should be invalidated
    mockReaddirSync.mockReturnValue(['b.json'] as any);
    mockReadFileSync.mockReturnValue(makeCompJSON('B'));

    const result = state.listCompositions();
    expect(result).toHaveLength(1);
    expect(mockReaddirSync).toHaveBeenCalled();
  });

  it('invalidates cache after loadComposition', () => {
    const state = new CompositionState();
    mockReaddirSync.mockReturnValue(['a.json'] as any);
    mockReadFileSync.mockReturnValue(makeCompJSON('A'));

    state.listCompositions(); // populate cache

    // loadComposition reads a file, then invalidates cache
    const loadData = makeCompJSON('Loaded');
    mockReadFileSync.mockReturnValue(loadData);
    state.loadComposition('a');

    // Clear counts to verify next listCompositions re-reads
    mockReaddirSync.mockClear();
    mockReaddirSync.mockReturnValue(['a.json'] as any);
    mockReadFileSync.mockReturnValue(makeCompJSON('A'));

    state.listCompositions();
    expect(mockReaddirSync).toHaveBeenCalled();
  });

  it('returns empty array when compositions dir does not exist', () => {
    const state = new CompositionState();
    mockReaddirSync.mockImplementation(() => { throw new Error('ENOENT'); });
    expect(state.listCompositions()).toEqual([]);
  });
});
