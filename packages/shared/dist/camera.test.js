import { describe, it, expect } from 'vitest';
import { evaluateCameraPath, generateCameraPath } from './camera.js';
// ── evaluateCameraPath ──────────────────────────────────────
describe('evaluateCameraPath', () => {
    it('returns null for empty keyframes', () => {
        const path = { id: 'p1', keyframes: [] };
        expect(evaluateCameraPath(path, 5)).toBeNull();
    });
    it('returns first keyframe value at/before first beat', () => {
        const path = {
            id: 'p1',
            keyframes: [
                { beat: 5, center: [0.1, 0.2], zoom: 0.5, curve: 'linear' },
                { beat: 10, center: [0.5, 0.6], zoom: 1.0, curve: 'linear' },
            ],
        };
        const result = evaluateCameraPath(path, 3);
        expect(result.center).toEqual([0.1, 0.2]);
        expect(result.zoom).toBe(0.5);
    });
    it('returns last keyframe value at/after last beat', () => {
        const path = {
            id: 'p1',
            keyframes: [
                { beat: 1, center: [0, 0], zoom: 0.5, curve: 'linear' },
                { beat: 10, center: [1, 1], zoom: 2.0, curve: 'linear' },
            ],
        };
        const result = evaluateCameraPath(path, 20);
        expect(result.center).toEqual([1, 1]);
        expect(result.zoom).toBe(2.0);
    });
    it('interpolates linearly between keyframes', () => {
        const path = {
            id: 'p1',
            keyframes: [
                { beat: 0, center: [0, 0], zoom: 1.0, curve: 'linear' },
                { beat: 10, center: [1, 1], zoom: 2.0, curve: 'linear' },
            ],
        };
        const result = evaluateCameraPath(path, 5);
        expect(result.center[0]).toBeCloseTo(0.5, 5);
        expect(result.center[1]).toBeCloseTo(0.5, 5);
        expect(result.zoom).toBeCloseTo(1.5, 5);
    });
    it('handles single keyframe', () => {
        const path = {
            id: 'p1',
            keyframes: [
                { beat: 5, center: [0.3, 0.7], zoom: 1.5, curve: 'linear' },
            ],
        };
        // Before
        expect(evaluateCameraPath(path, 1).zoom).toBe(1.5);
        // At
        expect(evaluateCameraPath(path, 5).zoom).toBe(1.5);
        // After
        expect(evaluateCameraPath(path, 20).zoom).toBe(1.5);
    });
    it('handles smooth interpolation', () => {
        const path = {
            id: 'p1',
            keyframes: [
                { beat: 0, center: [0, 0], zoom: 0.0, curve: 'smooth' },
                { beat: 10, center: [1, 1], zoom: 1.0, curve: 'smooth' },
            ],
        };
        const result = evaluateCameraPath(path, 5);
        // Smooth midpoint at t=0.5 should be ~0.5
        expect(result.zoom).toBeCloseTo(0.5, 1);
    });
    describe('loop mode', () => {
        it('loops back to start after last keyframe', () => {
            const path = {
                id: 'p1',
                keyframes: [
                    { beat: 0, center: [0, 0], zoom: 1.0, curve: 'linear' },
                    { beat: 10, center: [1, 0], zoom: 2.0, curve: 'linear' },
                ],
                loopMode: 'loop',
            };
            // At beat 15, effective beat = 0 + (15 % 10) = 5
            const result = evaluateCameraPath(path, 15);
            expect(result.center[0]).toBeCloseTo(0.5, 1);
        });
        it('ping-pongs after last keyframe', () => {
            const path = {
                id: 'p1',
                keyframes: [
                    { beat: 0, center: [0, 0], zoom: 1.0, curve: 'linear' },
                    { beat: 10, center: [1, 0], zoom: 2.0, curve: 'linear' },
                ],
                loopMode: 'pingpong',
            };
            // At beat 15: cycle 1 (reverse), phase = 5, effective = 10-5 = 5
            const result = evaluateCameraPath(path, 15);
            expect(result.center[0]).toBeCloseTo(0.5, 1);
        });
    });
    it('handles three keyframes with binary search', () => {
        const path = {
            id: 'p1',
            keyframes: [
                { beat: 0, center: [0, 0], zoom: 0.0, curve: 'linear' },
                { beat: 10, center: [1, 0], zoom: 1.0, curve: 'linear' },
                { beat: 20, center: [2, 0], zoom: 2.0, curve: 'linear' },
            ],
        };
        const r1 = evaluateCameraPath(path, 5);
        expect(r1.center[0]).toBeCloseTo(0.5, 5);
        expect(r1.zoom).toBeCloseTo(0.5, 5);
        const r2 = evaluateCameraPath(path, 15);
        expect(r2.center[0]).toBeCloseTo(1.5, 5);
        expect(r2.zoom).toBeCloseTo(1.5, 5);
    });
});
// ── generateCameraPath ──────────────────────────────────────
describe('generateCameraPath', () => {
    const sections = [
        { id: 's1', name: 'Intro', type: 'intro', startBeat: 1, endBeat: 17, energyLevel: 0.2 },
        { id: 's2', name: 'Verse', type: 'verse', startBeat: 17, endBeat: 49, energyLevel: 0.5 },
        { id: 's3', name: 'Chorus', type: 'chorus', startBeat: 49, endBeat: 81, energyLevel: 0.8 },
    ];
    const energyCurve = [
        { beat: 1, energy: 0.2, curve: 'linear' },
        { beat: 40, energy: 0.8, curve: 'linear' },
        { beat: 80, energy: 0.3, curve: 'linear' },
    ];
    it('generates keyframes for deep-dive style', () => {
        const path = generateCameraPath('deep-dive', sections, energyCurve, 80);
        expect(path.keyframes.length).toBeGreaterThanOrEqual(2);
        expect(path.id).toBeDefined();
    });
    it('generates keyframes for panoramic style', () => {
        const path = generateCameraPath('panoramic', sections, energyCurve, 80);
        expect(path.keyframes.length).toBeGreaterThanOrEqual(4);
    });
    it('generates keyframes for orbit style', () => {
        const path = generateCameraPath('orbit', sections, energyCurve, 80);
        expect(path.keyframes.length).toBeGreaterThanOrEqual(8);
        expect(path.loopMode).toBe('loop');
    });
    it('generates keyframes for zoom-breathe style', () => {
        const path = generateCameraPath('zoom-breathe', sections, energyCurve, 80);
        expect(path.keyframes.length).toBe(sections.length);
    });
    it('generates single keyframe for static style', () => {
        const path = generateCameraPath('static', sections, energyCurve, 80);
        expect(path.keyframes).toHaveLength(1);
        expect(path.audioModulation?.bassSway).toBe(0);
    });
    it('includes audio modulation for non-static styles', () => {
        const path = generateCameraPath('deep-dive', sections, energyCurve, 80);
        expect(path.audioModulation).toBeDefined();
        expect(path.audioModulation.bassSway).toBeGreaterThan(0);
    });
    it('handles empty sections for zoom-breathe', () => {
        const path = generateCameraPath('zoom-breathe', [], energyCurve, 80);
        expect(path.keyframes.length).toBeGreaterThanOrEqual(1);
    });
});
//# sourceMappingURL=camera.test.js.map