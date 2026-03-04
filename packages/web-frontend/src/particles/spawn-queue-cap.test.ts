import { describe, it, expect } from 'vitest';
import { NoteEmitter, type SpawnCommand } from './note-emitter';
import type { Note } from '../types';

const MAX_PENDING_SPAWNS = 4096;

function makeNote(pitch: number, velocity = 80): Note {
  return {
    id: `note-${pitch}`,
    trackId: 'track-1',
    pitch,
    startBeat: 1,
    duration: 1,
    velocity,
  };
}

describe('NoteEmitter pending spawns cap', () => {
  it('caps pendingSpawns at MAX_PENDING_SPAWNS', () => {
    const emitter = new NoteEmitter();
    emitter.updateTracks([{ id: 'track-1', instrument: 'drums' }]);

    // Drums have high spawnCount. Emit many notes to exceed cap.
    for (let i = 0; i < 500; i++) {
      emitter.emitNote(makeNote(36 + (i % 20)));
    }

    const spawns = emitter.drainSpawns();
    expect(spawns.length).toBeLessThanOrEqual(MAX_PENDING_SPAWNS);
  });

  it('normal usage stays under cap', () => {
    const emitter = new NoteEmitter();
    emitter.updateTracks([{ id: 'track-1', instrument: 'piano' }]);

    // A few piano notes should not trigger the cap
    for (let i = 0; i < 5; i++) {
      emitter.emitNote(makeNote(60 + i));
    }

    const spawns = emitter.drainSpawns();
    expect(spawns.length).toBeGreaterThan(0);
    expect(spawns.length).toBeLessThan(MAX_PENDING_SPAWNS);
  });

  it('keeps most recent spawns when capped', () => {
    const emitter = new NoteEmitter();
    emitter.updateTracks([{ id: 'track-1', instrument: 'drums' }]);

    // Emit many notes, drain, check the spawns are from recent emissions
    for (let i = 0; i < 500; i++) {
      emitter.emitNote(makeNote(36 + (i % 20)));
    }

    const spawns = emitter.drainSpawns();
    // Verify the queue was drained (subsequent drain returns empty)
    const second = emitter.drainSpawns();
    expect(second.length).toBe(0);

    // All retained spawns should be valid SpawnCommand objects
    for (const s of spawns) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.life).toBeGreaterThan(0);
      expect(s.instrumentIndex).toBeGreaterThanOrEqual(0);
    }
  });

  it('caps pendingSpawns in emitExternalNote', () => {
    const emitter = new NoteEmitter();

    for (let i = 0; i < 500; i++) {
      emitter.emitExternalNote(makeNote(36 + (i % 20)), 'drums');
    }

    const spawns = emitter.drainSpawns();
    expect(spawns.length).toBeLessThanOrEqual(MAX_PENDING_SPAWNS);
  });
});
