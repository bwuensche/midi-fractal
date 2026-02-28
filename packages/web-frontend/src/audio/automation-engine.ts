import type { AutomationLane, AutomatableParam } from '../types';
import type { EffectsManager } from './effects';

/**
 * Evaluates automation lanes and applies parameter values to the effects chain.
 * Called at sub-beat resolution (16th notes) for smooth parameter transitions.
 */
export class AutomationEngine {
  private lanes: AutomationLane[] = [];
  private effects: EffectsManager;

  constructor(effects: EffectsManager) {
    this.effects = effects;
  }

  setLanes(lanes: AutomationLane[]): void {
    this.lanes = lanes;
  }

  /**
   * Evaluate all automation lanes at the given beat and apply values.
   */
  applyAtBeat(beat: number): void {
    for (const lane of this.lanes) {
      const value = this.evaluateLane(lane, beat);
      if (value !== undefined) {
        this.effects.setTrackParam(lane.trackId, lane.param, value);
      }
    }
  }

  private evaluateLane(lane: AutomationLane, beat: number): number | undefined {
    const { points } = lane;
    if (points.length === 0) return undefined;

    // Before the first point
    if (beat < points[0].beat) return undefined;

    // After or at the last point
    if (beat >= points[points.length - 1].beat) {
      return points[points.length - 1].value;
    }

    // Binary search for the interval containing 'beat'
    let lo = 0;
    let hi = points.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].beat <= beat) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const p0 = points[lo];
    const p1 = points[hi];
    const span = p1.beat - p0.beat;
    if (span <= 0) return p0.value;

    const t = (beat - p0.beat) / span;

    return this.interpolate(p0.value, p1.value, t, p1.curve);
  }

  private interpolate(a: number, b: number, t: number, mode: AutomationLane['points'][0]['curve']): number {
    switch (mode) {
      case 'step':
        return a;
      case 'linear':
        return a + (b - a) * t;
      case 'exponential': {
        const safeA = Math.max(0.001, a);
        const safeB = Math.max(0.001, b);
        return safeA * Math.pow(safeB / safeA, t);
      }
      case 'smooth': {
        const s = t * t * (3 - 2 * t);
        return a + (b - a) * s;
      }
      default:
        return a + (b - a) * t;
    }
  }
}
