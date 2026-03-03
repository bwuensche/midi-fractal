import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NoteEmitter } from './note-emitter';
import { PARTICLE_STYLES } from './particle-config';
import type { Note, InstrumentType } from '../types';

// Re-declare INSTRUMENT_LIST to verify against the module's internal list
const EXPECTED_INSTRUMENT_LIST: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
];

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    pitch: 64,
    startBeat: 1,
    duration: 1,
    velocity: 100,
    trackId: 'track-1',
    ...overrides,
  };
}

describe('NoteEmitter', () => {
  let emitter: NoteEmitter;

  beforeEach(() => {
    emitter = new NoteEmitter();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ── 1. Track mapping ──────────────────────────────────────────

  describe('Track mapping', () => {
    it('updateTracks populates instrument map', () => {
      emitter.updateTracks([{ id: 'track-1', instrument: 'piano' }]);
      emitter.emitNote(makeNote({ trackId: 'track-1' }));
      const spawns = emitter.drainSpawns();
      expect(spawns.length).toBe(PARTICLE_STYLES.piano.spawnCount);
    });

    it('calling updateTracks again overwrites previous mapping', () => {
      emitter.updateTracks([{ id: 'track-1', instrument: 'piano' }]);
      emitter.updateTracks([{ id: 'track-1', instrument: 'drums' }]);
      emitter.emitNote(makeNote({ trackId: 'track-1' }));
      const spawns = emitter.drainSpawns();
      expect(spawns.length).toBe(PARTICLE_STYLES.drums.spawnCount);
    });

    it('empty array clears all mappings', () => {
      emitter.updateTracks([{ id: 'track-1', instrument: 'piano' }]);
      emitter.updateTracks([]);
      emitter.emitNote(makeNote({ trackId: 'track-1' }));
      const spawns = emitter.drainSpawns();
      expect(spawns.length).toBe(0);
    });

    it('trackId correctly resolves to instrument type', () => {
      emitter.updateTracks([
        { id: 'a', instrument: 'pad' },
        { id: 'b', instrument: 'drums' },
      ]);
      emitter.emitNote(makeNote({ trackId: 'a' }));
      const padSpawns = emitter.drainSpawns();
      expect(padSpawns.length).toBe(PARTICLE_STYLES.pad.spawnCount);

      emitter.emitNote(makeNote({ trackId: 'b' }));
      const drumSpawns = emitter.drainSpawns();
      expect(drumSpawns.length).toBe(PARTICLE_STYLES.drums.spawnCount);
    });
  });

  // ── 2. Position mapping ───────────────────────────────────────

  describe('Position mapping', () => {
    beforeEach(() => {
      emitter.updateTracks([{ id: 'track-1', instrument: 'piano' }]);
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
    });

    it('pitch 0 maps x to 0.1', () => {
      emitter.emitNote(makeNote({ pitch: 0 }));
      const spawns = emitter.drainSpawns();
      // x = (0/127)*0.8 + 0.1 + (0.5-0.5)*0.05 = 0.1
      expect(spawns[0].x).toBeCloseTo(0.1, 5);
    });

    it('pitch 64 maps x to approximately 0.503', () => {
      emitter.emitNote(makeNote({ pitch: 64 }));
      const spawns = emitter.drainSpawns();
      // base x = (64/127)*0.8 + 0.1 = 0.50315..., jitter = (0.5-0.5)*0.05 = 0
      const expected = (64 / 127) * 0.8 + 0.1;
      expect(spawns[0].x).toBeCloseTo(expected, 3);
    });

    it('pitch 127 maps x to 0.9', () => {
      emitter.emitNote(makeNote({ pitch: 127 }));
      const spawns = emitter.drainSpawns();
      // x = (127/127)*0.8 + 0.1 + 0 = 0.9
      expect(spawns[0].x).toBeCloseTo(0.9, 5);
    });

    it('y is in the [0.3, 0.7] range', () => {
      vi.restoreAllMocks(); // use real random for range test
      emitter.emitNote(makeNote());
      const spawns = emitter.drainSpawns();
      for (const s of spawns) {
        // y = 0.3 + random*0.4 + jitter up to 0.025
        // min possible: 0.3 + 0 - 0.025 = 0.275
        // max possible: 0.3 + 0.4 + 0.025 = 0.725
        expect(s.y).toBeGreaterThanOrEqual(0.275);
        expect(s.y).toBeLessThanOrEqual(0.725);
      }
    });
  });

  // ── 3. Spawn count ────────────────────────────────────────────

  describe('Spawn count', () => {
    beforeEach(() => {
      emitter.updateTracks([
        { id: 'piano-t', instrument: 'piano' },
        { id: 'drums-t', instrument: 'drums' },
        { id: 'pad-t', instrument: 'pad' },
      ]);
    });

    it('piano creates 15 spawns', () => {
      emitter.emitNote(makeNote({ trackId: 'piano-t' }));
      expect(emitter.drainSpawns().length).toBe(15);
    });

    it('drums creates 40 spawns', () => {
      emitter.emitNote(makeNote({ trackId: 'drums-t' }));
      expect(emitter.drainSpawns().length).toBe(40);
    });

    it('pad creates 6 spawns', () => {
      emitter.emitNote(makeNote({ trackId: 'pad-t' }));
      expect(emitter.drainSpawns().length).toBe(6);
    });
  });

  // ── 4. Spawn attributes ───────────────────────────────────────

  describe('Spawn attributes', () => {
    beforeEach(() => {
      emitter.updateTracks([
        { id: 'piano-t', instrument: 'piano' },
        { id: 'drums-t', instrument: 'drums' },
        { id: 'pad-t', instrument: 'pad' },
      ]);
    });

    it('life is in range [0.7, 1.3] x style.life', () => {
      emitter.emitNote(makeNote({ trackId: 'piano-t' }));
      const spawns = emitter.drainSpawns();
      const style = PARTICLE_STYLES.piano;
      for (const s of spawns) {
        expect(s.life).toBeGreaterThanOrEqual(style.life * 0.7);
        expect(s.life).toBeLessThanOrEqual(style.life * 1.3);
      }
    });

    it('size is within style.size[0]..style.size[1] range', () => {
      emitter.emitNote(makeNote({ trackId: 'pad-t' }));
      const spawns = emitter.drainSpawns();
      const style = PARTICLE_STYLES.pad;
      for (const s of spawns) {
        expect(s.size).toBeGreaterThanOrEqual(style.size[0]);
        expect(s.size).toBeLessThanOrEqual(style.size[1]);
      }
    });

    it('color channels are clamped to [0, 1]', () => {
      // emit many notes to exercise color variance
      for (let i = 0; i < 10; i++) {
        emitter.emitNote(makeNote({ trackId: 'drums-t' }));
      }
      const spawns = emitter.drainSpawns();
      for (const s of spawns) {
        for (const c of s.color) {
          expect(c).toBeGreaterThanOrEqual(0);
          expect(c).toBeLessThanOrEqual(1);
        }
      }
    });

    it('instrumentIndex correct for piano (0), drums (4), pad (8)', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);

      emitter.emitNote(makeNote({ trackId: 'piano-t' }));
      expect(emitter.drainSpawns()[0].instrumentIndex).toBe(0);

      emitter.emitNote(makeNote({ trackId: 'drums-t' }));
      expect(emitter.drainSpawns()[0].instrumentIndex).toBe(4);

      emitter.emitNote(makeNote({ trackId: 'pad-t' }));
      expect(emitter.drainSpawns()[0].instrumentIndex).toBe(8);
    });

    it('velocity scales speed (127 = full, 0 = minimal)', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      const style = PARTICLE_STYLES.piano;

      emitter.emitNote(makeNote({ trackId: 'piano-t', velocity: 127 }));
      const loudSpawns = emitter.drainSpawns();

      emitter.emitNote(makeNote({ trackId: 'piano-t', velocity: 1 }));
      const softSpawns = emitter.drainSpawns();

      // With random=0.5: speed = style.speed * velocityScale * (0.5 + 0.5*0.5) = style.speed * velocityScale * 0.75
      // loudSpawns speed magnitude should be much larger than softSpawns
      const loudSpeed = Math.sqrt(loudSpawns[0].vx ** 2 + loudSpawns[0].vy ** 2);
      const softSpeed = Math.sqrt(softSpawns[0].vx ** 2 + softSpawns[0].vy ** 2);
      expect(loudSpeed).toBeGreaterThan(softSpeed * 10);
    });

    it('vx/vy are within expected speed range', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      const style = PARTICLE_STYLES.piano;
      const velocity = 100;
      const velocityScale = velocity / 127;
      // speed = style.speed * velocityScale * (0.5 + 0.5 * 0.5) = 0.15 * (100/127) * 0.75
      const expectedSpeed = style.speed * velocityScale * 0.75;

      emitter.emitNote(makeNote({ trackId: 'piano-t', velocity }));
      const spawns = emitter.drainSpawns();
      const magnitude = Math.sqrt(spawns[0].vx ** 2 + spawns[0].vy ** 2);
      expect(magnitude).toBeCloseTo(expectedSpeed, 5);
    });
  });

  // ── 5. Queue management ───────────────────────────────────────

  describe('Queue management', () => {
    beforeEach(() => {
      emitter.updateTracks([{ id: 'track-1', instrument: 'piano' }]);
    });

    it('emitNote queues spawns (pendingSpawns grows)', () => {
      emitter.emitNote(makeNote());
      const spawns = emitter.drainSpawns();
      expect(spawns.length).toBe(PARTICLE_STYLES.piano.spawnCount);
    });

    it('drainSpawns returns all and clears queue', () => {
      emitter.emitNote(makeNote());
      const first = emitter.drainSpawns();
      expect(first.length).toBeGreaterThan(0);

      const second = emitter.drainSpawns();
      expect(second.length).toBe(0);
    });

    it('double emit accumulates both sets', () => {
      emitter.emitNote(makeNote());
      emitter.emitNote(makeNote());
      const spawns = emitter.drainSpawns();
      expect(spawns.length).toBe(PARTICLE_STYLES.piano.spawnCount * 2);
    });

    it('missing trackId produces no spawns', () => {
      emitter.emitNote(makeNote({ trackId: 'nonexistent' }));
      const spawns = emitter.drainSpawns();
      expect(spawns.length).toBe(0);
    });
  });

  // ── 6. External notes ─────────────────────────────────────────

  describe('External notes', () => {
    it('emitExternalNote works without track mapping', () => {
      // No updateTracks called
      emitter.emitExternalNote(makeNote(), 'synth');
      const spawns = emitter.drainSpawns();
      expect(spawns.length).toBe(PARTICLE_STYLES.synth.spawnCount);
    });

    it('uses provided instrument parameter', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      emitter.emitExternalNote(makeNote(), 'bells');
      const spawns = emitter.drainSpawns();
      // bells is at index 6 in INSTRUMENT_LIST
      expect(spawns[0].instrumentIndex).toBe(6);
      expect(spawns.length).toBe(PARTICLE_STYLES.bells.spawnCount);
    });
  });

  // ── 7. INSTRUMENT_LIST ────────────────────────────────────────

  describe('INSTRUMENT_LIST', () => {
    it('contains all 38 instrument types', () => {
      // Verify by checking that every instrument type produces a valid instrumentIndex
      for (const inst of EXPECTED_INSTRUMENT_LIST) {
        emitter.emitExternalNote(makeNote(), inst);
        const spawns = emitter.drainSpawns();
        expect(spawns.length).toBeGreaterThan(0);
        // instrumentIndex should not be -1 (would mean not found in list)
        expect(spawns[0].instrumentIndex).toBeGreaterThanOrEqual(0);
      }
    });

    it('indexOf returns correct index for each instrument', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      for (let i = 0; i < EXPECTED_INSTRUMENT_LIST.length; i++) {
        const inst = EXPECTED_INSTRUMENT_LIST[i];
        emitter.emitExternalNote(makeNote(), inst);
        const spawns = emitter.drainSpawns();
        expect(spawns[0].instrumentIndex).toBe(i);
      }
    });
  });
});
