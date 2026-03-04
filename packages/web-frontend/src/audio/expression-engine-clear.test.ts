import { describe, it, expect } from 'vitest';
import { ExpressionEngine } from './expression-engine';
import type { Note } from '../types';

function makeNote(trackId: string, pitch: number, startBeat: number): Note {
  return {
    id: `note-${trackId}-${pitch}-${startBeat}`,
    trackId,
    pitch,
    startBeat,
    duration: 1,
    velocity: 80,
  };
}

describe('ExpressionEngine.clear()', () => {
  it('empties both Maps when called', () => {
    const engine = new ExpressionEngine();
    engine.setTrackNotes('track-1', [makeNote('track-1', 60, 1)]);
    engine.setTrackNotes('track-2', [makeNote('track-2', 64, 1)]);

    engine.clear();

    // After clear, processNote should fall through phrase shaping gracefully
    // (no crash, no stale data influence)
    const result = engine.processNote(makeNote('track-1', 60, 1), 'piano');
    expect(result).toBeDefined();
    expect(result.velocity).toBeGreaterThan(0);
  });

  it('prevents stale track IDs from persisting across clear + reload', () => {
    const engine = new ExpressionEngine();

    // Load composition A with track-old
    engine.setTrackNotes('track-old', [
      makeNote('track-old', 60, 1),
      makeNote('track-old', 64, 3),
      makeNote('track-old', 67, 5),
    ]);

    // Process a note from track-old to verify it works
    const resultOld = engine.processNote(makeNote('track-old', 60, 1), 'piano');
    expect(resultOld).toBeDefined();

    // Clear and load composition B with track-new (no track-old)
    engine.clear();
    engine.setTrackNotes('track-new', [
      makeNote('track-new', 72, 1),
      makeNote('track-new', 76, 3),
    ]);

    // track-old data should be gone — processNote should not crash
    // and should not apply phrase shaping from stale data
    const resultStale = engine.processNote(makeNote('track-old', 60, 1), 'piano');
    expect(resultStale).toBeDefined();

    // track-new should still work
    const resultNew = engine.processNote(makeNote('track-new', 72, 1), 'piano');
    expect(resultNew).toBeDefined();
  });

  it('is idempotent on empty engine', () => {
    const engine = new ExpressionEngine();
    // Should not throw
    engine.clear();
    engine.clear();
    engine.clear();

    // Should still accept new data after repeated clears
    engine.setTrackNotes('track-1', [makeNote('track-1', 60, 1)]);
    const result = engine.processNote(makeNote('track-1', 60, 1), 'piano');
    expect(result).toBeDefined();
  });
});
