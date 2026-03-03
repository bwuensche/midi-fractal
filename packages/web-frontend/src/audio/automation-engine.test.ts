import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AutomationEngine } from './automation-engine.js';
import type { AutomationLane } from '../types.js';

// ── Helpers ─────────────────────────────────────────────────

function makeLane(overrides: Partial<AutomationLane> = {}): AutomationLane {
  return {
    id: 'lane-1',
    trackId: 'track-1',
    param: 'volume',
    points: [],
    ...overrides,
  };
}

// ── Tests ───────────────────────────────────────────────────

describe('AutomationEngine', () => {
  let engine: AutomationEngine;
  let mockEffects: { setTrackParam: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    mockEffects = { setTrackParam: vi.fn() };
    engine = new AutomationEngine(mockEffects as any);
  });

  // ── Effects dispatch (per curve type) ─────────────────────

  describe('effects dispatch', () => {
    it('linear interpolation dispatches correct value', () => {
      engine.setLanes([makeLane({
        points: [
          { beat: 0, value: 0.0, curve: 'linear' },
          { beat: 10, value: 1.0, curve: 'linear' },
        ],
      })]);
      engine.applyAtBeat(5);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', expect.closeTo(0.5, 5));
    });

    it('step interpolation dispatches previous value', () => {
      engine.setLanes([makeLane({
        points: [
          { beat: 0, value: 0.2, curve: 'step' },
          { beat: 10, value: 0.8, curve: 'step' },
        ],
      })]);
      engine.applyAtBeat(5);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', 0.2);
    });

    it('exponential interpolation dispatches value between endpoints', () => {
      engine.setLanes([makeLane({
        param: 'filterCutoff',
        points: [
          { beat: 0, value: 200, curve: 'exponential' },
          { beat: 10, value: 18000, curve: 'exponential' },
        ],
      })]);
      engine.applyAtBeat(5);
      const call = mockEffects.setTrackParam.mock.calls[0];
      expect(call[0]).toBe('track-1');
      expect(call[1]).toBe('filterCutoff');
      expect(call[2]).toBeGreaterThan(200);
      expect(call[2]).toBeLessThan(18000);
    });

    it('smooth interpolation dispatches smoothed value', () => {
      engine.setLanes([makeLane({
        points: [
          { beat: 0, value: 0.0, curve: 'smooth' },
          { beat: 10, value: 1.0, curve: 'smooth' },
        ],
      })]);
      engine.applyAtBeat(5);
      // smooth at t=0.5: 0.5^2*(3-2*0.5)=0.5
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', expect.closeTo(0.5, 2));
    });

    it('smooth eases in near start (less than linear)', () => {
      engine.setLanes([makeLane({
        points: [
          { beat: 0, value: 0.0, curve: 'smooth' },
          { beat: 10, value: 1.0, curve: 'smooth' },
        ],
      })]);
      engine.applyAtBeat(1); // t=0.1
      const smoothVal = mockEffects.setTrackParam.mock.calls[0][2];
      const linearVal = 0.1;
      expect(smoothVal).toBeLessThan(linearVal);
    });

    it('exponential with zero-like values uses safe minimum (0.001)', () => {
      engine.setLanes([makeLane({
        points: [
          { beat: 0, value: 0, curve: 'exponential' },
          { beat: 10, value: 1000, curve: 'exponential' },
        ],
      })]);
      engine.applyAtBeat(5);
      const val = mockEffects.setTrackParam.mock.calls[0][2];
      expect(val).toBeGreaterThan(0);
      expect(Number.isFinite(val)).toBe(true);
    });
  });

  // ── Multi-lane ────────────────────────────────────────────

  describe('multi-lane', () => {
    it('multiple lanes for same track dispatch all params', () => {
      engine.setLanes([
        makeLane({ id: 'l1', param: 'volume', points: [{ beat: 1, value: 0.5, curve: 'linear' }] }),
        makeLane({ id: 'l2', param: 'pan', points: [{ beat: 1, value: -0.3, curve: 'linear' }] }),
      ]);
      engine.applyAtBeat(1);
      expect(mockEffects.setTrackParam).toHaveBeenCalledTimes(2);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', 0.5);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'pan', -0.3);
    });

    it('different tracks dispatch independently', () => {
      engine.setLanes([
        makeLane({ id: 'l1', trackId: 't1', param: 'volume', points: [{ beat: 1, value: 0.5, curve: 'linear' }] }),
        makeLane({ id: 'l2', trackId: 't2', param: 'volume', points: [{ beat: 1, value: 0.8, curve: 'linear' }] }),
      ]);
      engine.applyAtBeat(1);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('t1', 'volume', 0.5);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('t2', 'volume', 0.8);
    });

    it('only dispatches lanes that have a value at the beat', () => {
      engine.setLanes([
        makeLane({ id: 'l1', param: 'volume', points: [{ beat: 10, value: 0.5, curve: 'linear' }] }),
        makeLane({ id: 'l2', param: 'pan', points: [{ beat: 1, value: 0.3, curve: 'linear' }] }),
      ]);
      engine.applyAtBeat(5);
      // volume has first point at beat 10, so beat 5 → undefined → no dispatch
      // pan has point at beat 1, so beat 5 → holds at 0.3
      expect(mockEffects.setTrackParam).toHaveBeenCalledTimes(1);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'pan', 0.3);
    });

    it('three-point segment navigated via binary search', () => {
      engine.setLanes([makeLane({
        points: [
          { beat: 0, value: 0.0, curve: 'linear' },
          { beat: 10, value: 1.0, curve: 'linear' },
          { beat: 20, value: 0.5, curve: 'linear' },
        ],
      })]);
      engine.applyAtBeat(15); // in second segment
      // linear from 1.0→0.5 at t=0.5: 0.75
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', expect.closeTo(0.75, 5));
    });
  });

  // ── Edge cases ────────────────────────────────────────────

  describe('edge cases', () => {
    it('empty lane → no dispatch', () => {
      engine.setLanes([makeLane({ points: [] })]);
      engine.applyAtBeat(5);
      expect(mockEffects.setTrackParam).not.toHaveBeenCalled();
    });

    it('beat before first point → no dispatch', () => {
      engine.setLanes([makeLane({
        points: [{ beat: 10, value: 0.5, curve: 'linear' }],
      })]);
      engine.applyAtBeat(5);
      expect(mockEffects.setTrackParam).not.toHaveBeenCalled();
    });

    it('beat after last point → holds last value', () => {
      engine.setLanes([makeLane({
        points: [
          { beat: 0, value: 0.2, curve: 'linear' },
          { beat: 10, value: 0.9, curve: 'linear' },
        ],
      })]);
      engine.applyAtBeat(100);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', 0.9);
    });

    it('single-point lane → holds value at and after that beat', () => {
      engine.setLanes([makeLane({
        points: [{ beat: 5, value: 0.7, curve: 'linear' }],
      })]);
      engine.applyAtBeat(5);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', 0.7);
      mockEffects.setTrackParam.mockClear();
      engine.applyAtBeat(50);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', 0.7);
    });
  });

  // ── Lane management ───────────────────────────────────────

  describe('lane management', () => {
    it('setLanes replaces previous lanes', () => {
      engine.setLanes([makeLane({
        id: 'l1', param: 'volume',
        points: [{ beat: 1, value: 0.5, curve: 'linear' }],
      })]);
      engine.applyAtBeat(1);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'volume', 0.5);

      mockEffects.setTrackParam.mockClear();
      engine.setLanes([makeLane({
        id: 'l2', param: 'pan',
        points: [{ beat: 1, value: 0.3, curve: 'linear' }],
      })]);
      engine.applyAtBeat(1);
      // Old volume lane is gone
      expect(mockEffects.setTrackParam).toHaveBeenCalledTimes(1);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('track-1', 'pan', 0.3);
    });

    it('setLanes([]) clears all lanes', () => {
      engine.setLanes([makeLane({
        points: [{ beat: 1, value: 0.5, curve: 'linear' }],
      })]);
      engine.setLanes([]);
      engine.applyAtBeat(1);
      expect(mockEffects.setTrackParam).not.toHaveBeenCalled();
    });

    it('applyAtBeat with no lanes is a no-op', () => {
      engine.applyAtBeat(5);
      expect(mockEffects.setTrackParam).not.toHaveBeenCalled();
    });
  });

  // ── Global automation ─────────────────────────────────────

  describe('global automation', () => {
    it('trackId "global" dispatches to effects', () => {
      engine.setLanes([makeLane({
        trackId: 'global', param: 'tempo',
        points: [{ beat: 1, value: 120, curve: 'linear' }],
      })]);
      engine.applyAtBeat(1);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('global', 'tempo', 120);
    });

    it('tempo automation interpolates between points', () => {
      engine.setLanes([makeLane({
        trackId: 'global', param: 'tempo',
        points: [
          { beat: 0, value: 100, curve: 'linear' },
          { beat: 10, value: 140, curve: 'linear' },
        ],
      })]);
      engine.applyAtBeat(5);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('global', 'tempo', expect.closeTo(120, 5));
    });

    it('multiple global params dispatch independently', () => {
      engine.setLanes([
        makeLane({ id: 'l1', trackId: 'global', param: 'tempo', points: [{ beat: 1, value: 120, curve: 'linear' }] }),
        makeLane({ id: 'l2', trackId: 'global', param: 'volume', points: [{ beat: 1, value: 0.8, curve: 'linear' }] }),
      ]);
      engine.applyAtBeat(1);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('global', 'tempo', 120);
      expect(mockEffects.setTrackParam).toHaveBeenCalledWith('global', 'volume', 0.8);
    });
  });
});
