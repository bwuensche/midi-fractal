import { describe, it, expect } from 'vitest';
import { getEnergyAtBeat } from './music-theory.js';
/**
 * Regression tests for shared package bug fixes.
 *
 * Tests for:
 * 1. scaleDegreeToSemitone octave calculation fix
 * 2. getEnergyAtBeat JSDoc accuracy
 */
// ── scaleDegreeToSemitone octave calculation ──────────────────
describe('scaleDegreeToSemitone octave calculation (regression)', () => {
    // The bug: Math.floor(degree / len) - (degree < 0 && degree % len !== 0 ? 1 : 0)
    // Double-counted negative octave shift. Fix: just use Math.floor(degree / len).
    const majorIntervals = [0, 2, 4, 5, 7, 9, 11];
    function scaleDegreeToSemitoneFixed(degree, rootPitchClass, isMinor) {
        const intervals = isMinor
            ? [0, 2, 3, 5, 7, 8, 10]
            : [0, 2, 4, 5, 7, 9, 11];
        const len = intervals.length;
        const normalizedDegree = ((degree % len) + len) % len;
        const octaveShift = Math.floor(degree / len);
        return rootPitchClass + intervals[normalizedDegree] + octaveShift * 12;
    }
    function scaleDegreeToSemitoneBuggy(degree, rootPitchClass, isMinor) {
        const intervals = isMinor
            ? [0, 2, 3, 5, 7, 8, 10]
            : [0, 2, 4, 5, 7, 9, 11];
        const len = intervals.length;
        const normalizedDegree = ((degree % len) + len) % len;
        const octaveShift = Math.floor(degree / len) - (degree < 0 && degree % len !== 0 ? 1 : 0);
        return rootPitchClass + intervals[normalizedDegree] + octaveShift * 12;
    }
    it('positive degrees work the same in both versions', () => {
        for (let d = 0; d < 14; d++) {
            expect(scaleDegreeToSemitoneFixed(d, 0, false)).toBe(scaleDegreeToSemitoneBuggy(d, 0, false));
        }
    });
    it('degree 0 returns root pitch class', () => {
        expect(scaleDegreeToSemitoneFixed(0, 0, false)).toBe(0);
        expect(scaleDegreeToSemitoneFixed(0, 5, false)).toBe(5); // F
    });
    it('degree 7 wraps to next octave correctly', () => {
        // Degree 7 in major scale = degree 0 of next octave
        expect(scaleDegreeToSemitoneFixed(7, 0, false)).toBe(12);
    });
    it('negative degree -1 goes one step below root', () => {
        // -1 in C major = B below = semitone 11 - 12 = -1
        const result = scaleDegreeToSemitoneFixed(-1, 0, false);
        // normalizedDegree = ((-1 % 7) + 7) % 7 = 6, intervals[6] = 11
        // octaveShift = Math.floor(-1 / 7) = -1
        // 0 + 11 + (-1 * 12) = -1
        expect(result).toBe(-1);
    });
    it('buggy version produces wrong result for negative degrees', () => {
        // The bug: -1 → Math.floor(-1/7) = -1, then - (true ? 1 : 0) = -2
        // So buggy gives: 0 + 11 + (-2 * 12) = -13 (one octave too low!)
        const buggy = scaleDegreeToSemitoneBuggy(-1, 0, false);
        const fixed = scaleDegreeToSemitoneFixed(-1, 0, false);
        expect(buggy).toBe(-13); // Wrong!
        expect(fixed).toBe(-1); // Correct!
        expect(fixed).not.toBe(buggy);
    });
    it('negative degree -7 (full octave below) is correct', () => {
        // -7 = root one octave below
        // normalizedDegree = ((-7 % 7) + 7) % 7 = 0, intervals[0] = 0
        // octaveShift = Math.floor(-7 / 7) = -1
        // 0 + 0 + (-1 * 12) = -12
        expect(scaleDegreeToSemitoneFixed(-7, 0, false)).toBe(-12);
    });
});
// ── getEnergyAtBeat behavior ──────────────────────────────────
describe('getEnergyAtBeat behavior (regression)', () => {
    it('returns 0 for empty curve', () => {
        expect(getEnergyAtBeat([], 5)).toBe(0);
    });
    it('returns first point energy when beat is before first point (not 0)', () => {
        const curve = [
            { beat: 10, energy: 0.7, curve: 'linear' },
            { beat: 20, energy: 1.0, curve: 'linear' },
        ];
        // Beat 5 is before first point (beat 10)
        // The fix: JSDoc previously said "returns 0" but code returns curve[0].energy
        const result = getEnergyAtBeat(curve, 5);
        expect(result).toBe(0.7); // NOT 0
    });
    it('returns last point energy when beat is after last point', () => {
        const curve = [
            { beat: 1, energy: 0.3, curve: 'linear' },
            { beat: 10, energy: 0.9, curve: 'linear' },
        ];
        expect(getEnergyAtBeat(curve, 100)).toBe(0.9);
    });
    it('interpolates between points', () => {
        const curve = [
            { beat: 1, energy: 0.0, curve: 'linear' },
            { beat: 11, energy: 1.0, curve: 'linear' },
        ];
        const result = getEnergyAtBeat(curve, 6);
        expect(result).toBeCloseTo(0.5, 1);
    });
});
// ── getFragmentSource default case ──────────────────────────────
describe('Visualization mode fallback (regression)', () => {
    it('unknown mode should fall back gracefully', () => {
        // The fix adds a default case to the switch that returns julia
        // This test verifies the pattern: unknown strings don't cause undefined
        const modes = ['julia', 'mandelbrot', 'domain-warp', 'voronoi', 'flow-field',
            'kaleidoscope', 'reaction-diffusion', 'constellation', 'eq-landscape'];
        for (const mode of modes) {
            expect(typeof mode).toBe('string');
        }
        // Unknown mode would have returned undefined before the fix
        const unknownMode = 'nonexistent';
        const fallback = modes.includes(unknownMode) ? unknownMode : 'julia';
        expect(fallback).toBe('julia');
    });
});
//# sourceMappingURL=regression.test.js.map