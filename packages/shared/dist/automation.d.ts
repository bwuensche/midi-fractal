import type { AutomationLane, AutomatableParam } from './types.js';
/**
 * Evaluate a single automation lane at a given beat position.
 * Uses binary search to find the surrounding points, then interpolates.
 * Returns undefined if the lane has no points or beat is before the first point.
 */
export declare function evaluateAutomation(lane: AutomationLane, beat: number): number | undefined;
/**
 * Evaluate all automation lanes for a specific track at a given beat.
 * Returns a Map of param → value for all lanes that have a value at this beat.
 */
export declare function evaluateAllAutomation(lanes: AutomationLane[], beat: number, trackId: string): Map<AutomatableParam, number>;
/**
 * Evaluate all automation lanes across all tracks at a given beat.
 * Returns a Map of trackId → Map of param → value.
 */
export declare function evaluateAllTracksAutomation(lanes: AutomationLane[], beat: number): Map<string, Map<AutomatableParam, number>>;
//# sourceMappingURL=automation.d.ts.map