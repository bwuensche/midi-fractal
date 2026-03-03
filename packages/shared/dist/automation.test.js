import { describe, it, expect } from 'vitest';
import { evaluateAutomation, evaluateAllAutomation, evaluateAllTracksAutomation } from './automation.js';
describe('evaluateAutomation', () => {
    it('returns undefined for empty lane', () => {
        const lane = { id: 'l1', trackId: 't1', param: 'volume', points: [] };
        expect(evaluateAutomation(lane, 5)).toBeUndefined();
    });
    it('returns undefined before the first point', () => {
        const lane = {
            id: 'l1', trackId: 't1', param: 'volume',
            points: [{ beat: 5, value: 0.8, curve: 'linear' }],
        };
        expect(evaluateAutomation(lane, 3)).toBeUndefined();
    });
    it('holds last value after last point', () => {
        const lane = {
            id: 'l1', trackId: 't1', param: 'volume',
            points: [
                { beat: 1, value: 0.2, curve: 'linear' },
                { beat: 10, value: 0.9, curve: 'linear' },
            ],
        };
        expect(evaluateAutomation(lane, 20)).toBe(0.9);
    });
    it('returns exact value at a point', () => {
        const lane = {
            id: 'l1', trackId: 't1', param: 'volume',
            points: [
                { beat: 1, value: 0.0, curve: 'linear' },
                { beat: 5, value: 1.0, curve: 'linear' },
            ],
        };
        expect(evaluateAutomation(lane, 1)).toBe(0.0);
    });
    describe('linear interpolation', () => {
        it('interpolates midpoint', () => {
            const lane = {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [
                    { beat: 0, value: 0.0, curve: 'linear' },
                    { beat: 10, value: 1.0, curve: 'linear' },
                ],
            };
            expect(evaluateAutomation(lane, 5)).toBeCloseTo(0.5, 5);
        });
        it('interpolates at quarter point', () => {
            const lane = {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [
                    { beat: 0, value: 0.0, curve: 'linear' },
                    { beat: 10, value: 1.0, curve: 'linear' },
                ],
            };
            expect(evaluateAutomation(lane, 2.5)).toBeCloseTo(0.25, 5);
        });
    });
    describe('step interpolation', () => {
        it('holds value until next point', () => {
            const lane = {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [
                    { beat: 0, value: 0.2, curve: 'step' },
                    { beat: 10, value: 0.8, curve: 'step' },
                ],
            };
            expect(evaluateAutomation(lane, 5)).toBe(0.2);
            expect(evaluateAutomation(lane, 9.99)).toBe(0.2);
        });
    });
    describe('exponential interpolation', () => {
        it('produces value between endpoints', () => {
            const lane = {
                id: 'l1', trackId: 't1', param: 'filterCutoff',
                points: [
                    { beat: 0, value: 200, curve: 'exponential' },
                    { beat: 10, value: 18000, curve: 'exponential' },
                ],
            };
            const mid = evaluateAutomation(lane, 5);
            expect(mid).toBeGreaterThan(200);
            expect(mid).toBeLessThan(18000);
        });
    });
    describe('smooth interpolation', () => {
        it('produces value between endpoints', () => {
            const lane = {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [
                    { beat: 0, value: 0.0, curve: 'smooth' },
                    { beat: 10, value: 1.0, curve: 'smooth' },
                ],
            };
            const mid = evaluateAutomation(lane, 5);
            expect(mid).toBeGreaterThan(0);
            expect(mid).toBeLessThan(1);
            // Smooth midpoint at t=0.5: 0.5^2 * (3 - 2*0.5) = 0.5
            expect(mid).toBeCloseTo(0.5, 1);
        });
        it('eases in and out', () => {
            const lane = {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [
                    { beat: 0, value: 0.0, curve: 'smooth' },
                    { beat: 10, value: 1.0, curve: 'smooth' },
                ],
            };
            // Near start, smooth should be less than linear
            const earlySmooth = evaluateAutomation(lane, 1);
            const earlyLinear = 0.1;
            expect(earlySmooth).toBeLessThan(earlyLinear);
        });
    });
    it('handles single point lane', () => {
        const lane = {
            id: 'l1', trackId: 't1', param: 'volume',
            points: [{ beat: 5, value: 0.7, curve: 'linear' }],
        };
        expect(evaluateAutomation(lane, 3)).toBeUndefined();
        expect(evaluateAutomation(lane, 5)).toBe(0.7);
        expect(evaluateAutomation(lane, 10)).toBe(0.7);
    });
    it('handles multiple segments', () => {
        const lane = {
            id: 'l1', trackId: 't1', param: 'volume',
            points: [
                { beat: 0, value: 0.0, curve: 'linear' },
                { beat: 10, value: 1.0, curve: 'linear' },
                { beat: 20, value: 0.5, curve: 'linear' },
            ],
        };
        expect(evaluateAutomation(lane, 5)).toBeCloseTo(0.5, 5);
        expect(evaluateAutomation(lane, 15)).toBeCloseTo(0.75, 5);
    });
});
describe('evaluateAllAutomation', () => {
    it('returns values only for the specified track', () => {
        const lanes = [
            {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [{ beat: 1, value: 0.5, curve: 'linear' }],
            },
            {
                id: 'l2', trackId: 't2', param: 'volume',
                points: [{ beat: 1, value: 0.8, curve: 'linear' }],
            },
        ];
        const result = evaluateAllAutomation(lanes, 1, 't1');
        expect(result.get('volume')).toBe(0.5);
        expect(result.size).toBe(1);
    });
    it('returns multiple params for same track', () => {
        const lanes = [
            {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [{ beat: 1, value: 0.5, curve: 'linear' }],
            },
            {
                id: 'l2', trackId: 't1', param: 'pan',
                points: [{ beat: 1, value: -0.5, curve: 'linear' }],
            },
        ];
        const result = evaluateAllAutomation(lanes, 1, 't1');
        expect(result.get('volume')).toBe(0.5);
        expect(result.get('pan')).toBe(-0.5);
    });
    it('omits lanes with no value at beat', () => {
        const lanes = [
            {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [{ beat: 10, value: 0.5, curve: 'linear' }],
            },
        ];
        const result = evaluateAllAutomation(lanes, 5, 't1');
        expect(result.size).toBe(0);
    });
});
describe('evaluateAllTracksAutomation', () => {
    it('returns a nested map of trackId → param → value', () => {
        const lanes = [
            {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [{ beat: 1, value: 0.5, curve: 'linear' }],
            },
            {
                id: 'l2', trackId: 't2', param: 'pan',
                points: [{ beat: 1, value: 0.3, curve: 'linear' }],
            },
        ];
        const result = evaluateAllTracksAutomation(lanes, 1);
        expect(result.get('t1')?.get('volume')).toBe(0.5);
        expect(result.get('t2')?.get('pan')).toBe(0.3);
    });
    it('groups multiple params for same track', () => {
        const lanes = [
            {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [{ beat: 1, value: 0.5, curve: 'linear' }],
            },
            {
                id: 'l2', trackId: 't1', param: 'filterCutoff',
                points: [{ beat: 1, value: 5000, curve: 'linear' }],
            },
        ];
        const result = evaluateAllTracksAutomation(lanes, 1);
        const t1Map = result.get('t1');
        expect(t1Map?.size).toBe(2);
        expect(t1Map?.get('volume')).toBe(0.5);
        expect(t1Map?.get('filterCutoff')).toBe(5000);
    });
    it('omits tracks with no active automation', () => {
        const lanes = [
            {
                id: 'l1', trackId: 't1', param: 'volume',
                points: [{ beat: 10, value: 0.5, curve: 'linear' }],
            },
        ];
        const result = evaluateAllTracksAutomation(lanes, 5);
        expect(result.size).toBe(0);
    });
});
//# sourceMappingURL=automation.test.js.map