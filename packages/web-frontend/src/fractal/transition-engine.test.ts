import { describe, it, expect, beforeEach } from 'vitest';
import { TransitionEngine, TransitionState } from './transition-engine';

describe('TransitionEngine', () => {
  let engine: TransitionEngine;

  beforeEach(() => {
    engine = new TransitionEngine();
  });

  // ── Default durations ────────────────────────────────────────

  describe('default durations', () => {
    it('crossfade has default duration of 2.0s', () => {
      engine.trigger('crossfade');
      // Still active just before 2.0s
      const before = engine.tick(1.99);
      expect(before.lerpOverride).not.toBeNull();
      // Completed at 2.0s — tick returns defaults
      const after = engine.tick(0.02);
      expect(after.lerpOverride).toBeNull();
    });

    it('hard-cut has default duration of 0.05s', () => {
      engine.trigger('hard-cut');
      const before = engine.tick(0.04);
      expect(before.lerpOverride).toBe(1.0);
      const after = engine.tick(0.02);
      expect(after.lerpOverride).toBeNull();
    });

    it('zoom-punch has default duration of 0.5s', () => {
      engine.trigger('zoom-punch');
      // Check early in animation when zoom is clearly > 1
      const early = engine.tick(0.05);
      expect(early.zoomMultiplier).toBeGreaterThan(1.1);
      // Advance past duration: transition completes
      const after = engine.tick(0.46);
      expect(after.zoomMultiplier).toBeCloseTo(1.0);
    });

    it('pull-back has default duration of 1.5s', () => {
      engine.trigger('pull-back');
      // Check early in animation when zoom is clearly < 1
      const early = engine.tick(0.1);
      expect(early.zoomMultiplier).toBeLessThan(0.5);
      // Advance past duration: transition completes
      const after = engine.tick(1.41);
      expect(after.zoomMultiplier).toBeCloseTo(1.0);
    });

    it('flash-white has default duration of 0.8s', () => {
      engine.trigger('flash-white');
      const before = engine.tick(0.79);
      expect(before.flashIntensity).toBeGreaterThan(0);
      const after = engine.tick(0.02);
      expect(after.flashIntensity).toBeCloseTo(0);
    });

    it('flash-black has default duration of 0.8s', () => {
      engine.trigger('flash-black');
      const before = engine.tick(0.79);
      expect(before.flashIntensity).toBeGreaterThan(0);
      const after = engine.tick(0.02);
      expect(after.flashIntensity).toBeCloseTo(0);
    });

    it('bloom-burst has default duration of 1.0s', () => {
      engine.trigger('bloom-burst');
      const before = engine.tick(0.99);
      expect(before.flashIntensity).toBeGreaterThan(0);
      const after = engine.tick(0.02);
      expect(after.flashIntensity).toBeCloseTo(0);
    });

    it('ripple has default duration of 1.5s', () => {
      engine.trigger('ripple');
      const before = engine.tick(1.49);
      expect(before.rippleAmount).toBeGreaterThan(0);
      const after = engine.tick(0.02);
      expect(after.rippleAmount).toBeCloseTo(0);
    });
  });

  // ── Animation curves ─────────────────────────────────────────

  describe('animation curves', () => {
    it('crossfade: lerp override starts at 0.08 and decays linearly to 0', () => {
      engine.trigger('crossfade');

      // progress ~0: lerp should be near 0.08
      const atStart = engine.tick(0.001);
      expect(atStart.lerpOverride).toBeCloseTo(0.08, 2);

      // progress = 0.5: lerp should be 0.08 * 0.5 = 0.04
      // Already elapsed 0.001, need 0.999 more to reach 1.0s total (progress=0.5 of 2.0)
      const atMid = engine.tick(0.999);
      expect(atMid.lerpOverride).toBeCloseTo(0.04, 2);

      // progress approaching 1.0: lerp approaches 0
      const atEnd = engine.tick(0.99);
      // elapsed = 1.999, progress = 1.999/2.0 = 0.9995, lerp = 0.08 * (1-0.9995) = ~0.00004
      expect(atEnd.lerpOverride).toBeCloseTo(0.0, 2);
    });

    it('hard-cut: lerp override stays at 1.0 for entire duration', () => {
      engine.trigger('hard-cut');

      // progress ~0
      const atStart = engine.tick(0.001);
      expect(atStart.lerpOverride).toBe(1.0);

      // progress ~0.5
      const atMid = engine.tick(0.024);
      // elapsed = 0.025, progress = 0.5
      expect(atMid.lerpOverride).toBe(1.0);
    });

    it('zoom-punch: starts at 1.5x zoom with exponential decay toward 1.0', () => {
      engine.trigger('zoom-punch');

      // progress ~0: zoom = 1.0 + 0.5 * exp(0) = 1.5
      const atStart = engine.tick(0.001);
      expect(atStart.zoomMultiplier).toBeCloseTo(1.5, 1);

      // progress = 0.5: zoom = 1.0 + 0.5 * exp(-0.5*6) = 1.0 + 0.5 * exp(-3)
      const atMid = engine.tick(0.249);
      // elapsed = 0.25, progress = 0.5
      const expectedMid = 1.0 + 0.5 * Math.exp(-0.5 * 6.0);
      expect(atMid.zoomMultiplier).toBeCloseTo(expectedMid, 2);

      // progress approaching 1.0: zoom very close to 1.0
      const atEnd = engine.tick(0.249);
      // elapsed = 0.499, progress = 0.998
      const expectedEnd = 1.0 + 0.5 * Math.exp(-0.998 * 6.0);
      expect(atEnd.zoomMultiplier).toBeCloseTo(expectedEnd, 2);
      expect(atEnd.zoomMultiplier).toBeCloseTo(1.0, 1);
    });

    it('pull-back: starts at 0.3x zoom with smoothstep return to 1.0', () => {
      engine.trigger('pull-back');

      // progress ~0: smoothstep(0) = 0, zoom = 0.3 + 0.7 * 0 = 0.3
      const atStart = engine.tick(0.001);
      expect(atStart.zoomMultiplier).toBeCloseTo(0.3, 1);

      // progress = 0.5: smoothstep(0.5) = 0.5^2*(3-2*0.5) = 0.25*2 = 0.5
      // zoom = 0.3 + 0.7 * 0.5 = 0.65
      const atMid = engine.tick(0.749);
      // elapsed = 0.75, progress = 0.5
      expect(atMid.zoomMultiplier).toBeCloseTo(0.65, 1);

      // progress approaching 1.0: smoothstep approaches 1.0, zoom approaches 1.0
      const atEnd = engine.tick(0.749);
      // elapsed = 1.499, progress ~1.0
      expect(atEnd.zoomMultiplier).toBeCloseTo(1.0, 1);
    });

    it('flash-white: white flash with exp(-progress*4) decay', () => {
      engine.trigger('flash-white');

      // progress ~0: intensity = 1.0 * exp(0) = 1.0
      const atStart = engine.tick(0.001);
      expect(atStart.flashIntensity).toBeCloseTo(1.0, 1);
      expect(atStart.flashColor).toEqual([1, 1, 1]);

      // progress = 0.5: intensity = 1.0 * exp(-0.5*4) = exp(-2)
      const atMid = engine.tick(0.399);
      // elapsed = 0.4, progress = 0.5
      expect(atMid.flashIntensity).toBeCloseTo(Math.exp(-2.0), 2);
      expect(atMid.flashColor).toEqual([1, 1, 1]);

      // progress approaching 1.0: intensity very small
      const atEnd = engine.tick(0.399);
      // elapsed = 0.799, progress ~1.0
      const prog = 0.799 / 0.8;
      expect(atEnd.flashIntensity).toBeCloseTo(Math.exp(-prog * 4.0), 2);
    });

    it('flash-black: flash intensity 1.0 with exp(-progress*4) decay and flashColor (0,0,0)', () => {
      engine.trigger('flash-black');

      const atStart = engine.tick(0.001);
      expect(atStart.flashIntensity).toBeCloseTo(1.0, 1);
      expect(atStart.flashColor).toEqual([0, 0, 0]);

      // progress = 0.5
      const atMid = engine.tick(0.399);
      expect(atMid.flashIntensity).toBeCloseTo(Math.exp(-2.0), 2);
      expect(atMid.flashColor).toEqual([0, 0, 0]);
    });

    it('bloom-burst: white flash with slower decay exp(-progress*3.5) and initial intensity 0.5', () => {
      engine.trigger('bloom-burst');

      // progress ~0: intensity = 0.5 * exp(0) = 0.5
      const atStart = engine.tick(0.001);
      expect(atStart.flashIntensity).toBeCloseTo(0.5, 1);
      expect(atStart.flashColor).toEqual([1, 1, 1]);

      // progress = 0.5: intensity = 0.5 * exp(-0.5*3.5) = 0.5 * exp(-1.75)
      const atMid = engine.tick(0.499);
      // elapsed = 0.5, progress = 0.5
      expect(atMid.flashIntensity).toBeCloseTo(0.5 * Math.exp(-1.75), 2);

      // progress approaching 1.0
      const atEnd = engine.tick(0.499);
      // elapsed = 0.999, progress ~1.0
      const prog = 0.999 / 1.0;
      expect(atEnd.flashIntensity).toBeCloseTo(0.5 * Math.exp(-prog * 3.5), 2);
    });

    it('ripple: ripple amount starts at 1.0 and decays with exp(-progress*3)', () => {
      engine.trigger('ripple');

      // progress ~0: amount = 1.0 * exp(0) = 1.0
      const atStart = engine.tick(0.001);
      expect(atStart.rippleAmount).toBeCloseTo(1.0, 1);
      expect(atStart.rippleCenter).toEqual([0.5, 0.5]);

      // progress = 0.5: amount = exp(-0.5*3) = exp(-1.5)
      const atMid = engine.tick(0.749);
      // elapsed = 0.75, progress = 0.5
      expect(atMid.rippleAmount).toBeCloseTo(Math.exp(-1.5), 2);

      // progress approaching 1.0
      const atEnd = engine.tick(0.749);
      // elapsed = 1.499, progress ~1.0
      const prog = 1.499 / 1.5;
      expect(atEnd.rippleAmount).toBeCloseTo(Math.exp(-prog * 3.0), 2);
    });

    it('crossfade: lerp override is exactly 0.08 at progress 0', () => {
      engine.trigger('crossfade');
      // Use a tiny dt to approximate progress = 0
      const state = engine.tick(0.0001);
      expect(state.lerpOverride).toBeCloseTo(0.08, 3);
    });

    it('zoom-punch: zoomMultiplier is multiplicative (1 + (initial-1)*decay)', () => {
      engine.trigger('zoom-punch');
      // At exact start, zoom should be near 1.5
      const state = engine.tick(0.0001);
      const progress = 0.0001 / 0.5;
      const expected = 1.0 + (1.5 - 1.0) * Math.exp(-progress * 6.0);
      expect(state.zoomMultiplier).toBeCloseTo(expected, 4);
    });

    it('pull-back: smoothstep at progress 0 gives zoom 0.3', () => {
      engine.trigger('pull-back');
      const state = engine.tick(0.0001);
      // progress ~0, smoothstep ~0, zoom = 0.3 + 0.7*0 = 0.3
      expect(state.zoomMultiplier).toBeCloseTo(0.3, 2);
    });

    it('pull-back: smoothstep at progress 1.0 gives zoom 1.0', () => {
      engine.trigger('pull-back');
      // Advance to just under the duration
      const state = engine.tick(1.4999);
      // progress ~1.0, smoothstep ~1.0, zoom ~1.0
      expect(state.zoomMultiplier).toBeCloseTo(1.0, 1);
    });
  });

  // ── Completion & cleanup ─────────────────────────────────────

  describe('completion and cleanup', () => {
    it('transition is removed after progress >= 1.0', () => {
      engine.trigger('flash-white');
      // Advance past full duration
      engine.tick(0.81);
      // Now there should be no active transitions; tick returns defaults
      const state = engine.tick(0.01);
      expect(state.flashIntensity).toBe(0);
      expect(state.flashColor).toEqual([0, 0, 0]);
      expect(state.zoomMultiplier).toBe(1.0);
      expect(state.lerpOverride).toBeNull();
      expect(state.rippleAmount).toBe(0);
    });

    it('state returns to defaults after transition completes', () => {
      engine.trigger('zoom-punch');
      // Complete the transition
      engine.tick(0.51);
      const state = engine.tick(0.01);
      expect(state).toEqual({
        flashColor: [0, 0, 0],
        flashIntensity: 0,
        rippleCenter: [0.5, 0.5],
        rippleAmount: 0,
        zoomMultiplier: 1.0,
        lerpOverride: null,
      });
    });

    it('tick returns DEFAULT_STATE when no transitions are active', () => {
      const state = engine.tick(0.016);
      expect(state).toEqual({
        flashColor: [0, 0, 0],
        flashIntensity: 0,
        rippleCenter: [0.5, 0.5],
        rippleAmount: 0,
        zoomMultiplier: 1.0,
        lerpOverride: null,
      });
    });

    it('completed transition does not contribute to the tick it completes in', () => {
      engine.trigger('hard-cut');
      // Advance beyond duration (0.05s) in a single tick
      const state = engine.tick(0.06);
      // The transition completes at progress >= 1.0 and is skipped (continue)
      // so lerpOverride should be null
      expect(state.lerpOverride).toBeNull();
    });
  });

  // ── Custom duration ──────────────────────────────────────────

  describe('custom duration', () => {
    it('duration override changes animation length', () => {
      engine.trigger('crossfade', 0.5);

      // At 0.49s it should still be active
      const before = engine.tick(0.49);
      expect(before.lerpOverride).not.toBeNull();
      expect(before.lerpOverride).toBeGreaterThan(0);

      // At 0.51s total it should be done
      const after = engine.tick(0.02);
      expect(after.lerpOverride).toBeNull();
    });

    it('default is used when no override provided', () => {
      engine.trigger('flash-white');
      // flash-white default is 0.8s, should still be active at 0.7s
      const state = engine.tick(0.7);
      expect(state.flashIntensity).toBeGreaterThan(0);
    });
  });

  // ── Concurrent transitions ───────────────────────────────────

  describe('concurrent transitions', () => {
    it('multiple transitions animate simultaneously', () => {
      engine.trigger('flash-white');
      engine.trigger('zoom-punch');

      const state = engine.tick(0.1);
      // Flash is active
      expect(state.flashIntensity).toBeGreaterThan(0);
      expect(state.flashColor).toEqual([1, 1, 1]);
      // Zoom is active
      expect(state.zoomMultiplier).toBeGreaterThan(1.0);
    });

    it('both transitions complete independently', () => {
      engine.trigger('zoom-punch');  // duration 0.5s
      engine.trigger('flash-white'); // duration 0.8s

      // After 0.51s: zoom-punch done, flash-white still active
      const midState = engine.tick(0.51);
      // zoom-punch completed this tick, so its contribution is skipped
      expect(midState.zoomMultiplier).toBeCloseTo(1.0);
      // flash-white still going
      expect(midState.flashIntensity).toBeGreaterThan(0);

      // After 0.81s total: both done
      engine.tick(0.3);
      const endState = engine.tick(0.01);
      expect(endState.flashIntensity).toBe(0);
      expect(endState.zoomMultiplier).toBe(1.0);
    });

    it('flash from one transition does not interfere with zoom from another', () => {
      engine.trigger('flash-white');
      engine.trigger('pull-back');

      const state = engine.tick(0.1);
      // Flash intensity from flash-white
      const progress1 = 0.1 / 0.8;
      const expectedFlash = 1.0 * Math.exp(-progress1 * 4.0);
      expect(state.flashIntensity).toBeCloseTo(expectedFlash, 2);

      // Zoom from pull-back (independent)
      const progress2 = 0.1 / 1.5;
      const s = progress2 * progress2 * (3 - 2 * progress2);
      const expectedZoom = 0.3 + 0.7 * s;
      expect(state.zoomMultiplier).toBeCloseTo(expectedZoom, 2);
    });

    it('all transitions removed when both complete', () => {
      engine.trigger('hard-cut');   // 0.05s
      engine.trigger('zoom-punch'); // 0.5s

      // Complete both
      engine.tick(0.51);
      const state = engine.tick(0.01);
      expect(state).toEqual({
        flashColor: [0, 0, 0],
        flashIntensity: 0,
        rippleCenter: [0.5, 0.5],
        rippleAmount: 0,
        zoomMultiplier: 1.0,
        lerpOverride: null,
      });
    });
  });
});
