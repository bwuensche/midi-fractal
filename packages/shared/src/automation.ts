import type { AutomationLane, AutomatableParam } from './types.js';
import { interpolateValue } from './interpolation.js';

/**
 * Evaluate a single automation lane at a given beat position.
 * Uses binary search to find the surrounding points, then interpolates.
 * Returns undefined if the lane has no points or beat is before the first point.
 */
export function evaluateAutomation(lane: AutomationLane, beat: number): number | undefined {
  const { points } = lane;
  if (points.length === 0) return undefined;

  // Before the first point — no automation
  if (beat < points[0].beat) return undefined;

  // After or at the last point — hold last value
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

  return interpolateValue(p0.value, p1.value, t, p1.curve);
}

/**
 * Evaluate all automation lanes for a specific track at a given beat.
 * Returns a Map of param → value for all lanes that have a value at this beat.
 */
export function evaluateAllAutomation(
  lanes: AutomationLane[],
  beat: number,
  trackId: string,
): Map<AutomatableParam, number> {
  const result = new Map<AutomatableParam, number>();

  for (const lane of lanes) {
    if (lane.trackId !== trackId) continue;
    const value = evaluateAutomation(lane, beat);
    if (value !== undefined) {
      result.set(lane.param, value);
    }
  }

  return result;
}

/**
 * Evaluate all automation lanes across all tracks at a given beat.
 * Returns a Map of trackId → Map of param → value.
 */
export function evaluateAllTracksAutomation(
  lanes: AutomationLane[],
  beat: number,
): Map<string, Map<AutomatableParam, number>> {
  const result = new Map<string, Map<AutomatableParam, number>>();

  for (const lane of lanes) {
    const value = evaluateAutomation(lane, beat);
    if (value === undefined) continue;

    let trackMap = result.get(lane.trackId);
    if (!trackMap) {
      trackMap = new Map();
      result.set(lane.trackId, trackMap);
    }
    trackMap.set(lane.param, value);
  }

  return result;
}
