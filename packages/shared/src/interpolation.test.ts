import { describe, it, expect } from 'vitest';
import { interpolateValue } from './interpolation.js';

describe('interpolateValue', () => {
  describe('linear', () => {
    it('returns a at t=0', () => {
      expect(interpolateValue(10, 20, 0, 'linear')).toBe(10);
    });

    it('returns b at t=1', () => {
      expect(interpolateValue(10, 20, 1, 'linear')).toBe(20);
    });

    it('returns midpoint at t=0.5', () => {
      expect(interpolateValue(0, 100, 0.5, 'linear')).toBe(50);
    });

    it('works with negative values', () => {
      expect(interpolateValue(-10, 10, 0.5, 'linear')).toBe(0);
    });

    it('works when a > b', () => {
      expect(interpolateValue(100, 0, 0.25, 'linear')).toBe(75);
    });
  });

  describe('step', () => {
    it('always returns a regardless of t', () => {
      expect(interpolateValue(10, 20, 0, 'step')).toBe(10);
      expect(interpolateValue(10, 20, 0.5, 'step')).toBe(10);
      expect(interpolateValue(10, 20, 0.99, 'step')).toBe(10);
      expect(interpolateValue(10, 20, 1, 'step')).toBe(10);
    });
  });

  describe('exponential', () => {
    it('returns close to a at t=0', () => {
      expect(interpolateValue(200, 18000, 0, 'exponential')).toBeCloseTo(200, 1);
    });

    it('returns close to b at t=1', () => {
      expect(interpolateValue(200, 18000, 1, 'exponential')).toBeCloseTo(18000, 1);
    });

    it('produces value between a and b at midpoint', () => {
      const mid = interpolateValue(200, 18000, 0.5, 'exponential');
      expect(mid).toBeGreaterThan(200);
      expect(mid).toBeLessThan(18000);
    });

    it('handles a=0 by clamping to 0.001', () => {
      const result = interpolateValue(0, 100, 0.5, 'exponential');
      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThan(100);
    });

    it('handles b=0 by clamping to 0.001', () => {
      const result = interpolateValue(100, 0, 0.5, 'exponential');
      expect(result).toBeGreaterThan(0);
      expect(result).toBeLessThan(100);
    });

    it('geometric midpoint for equal values gives same value', () => {
      expect(interpolateValue(50, 50, 0.5, 'exponential')).toBeCloseTo(50, 5);
    });
  });

  describe('smooth (cubic Hermite)', () => {
    it('returns a at t=0', () => {
      expect(interpolateValue(0, 100, 0, 'smooth')).toBe(0);
    });

    it('returns b at t=1', () => {
      expect(interpolateValue(0, 100, 1, 'smooth')).toBe(100);
    });

    it('returns midpoint at t=0.5 (smoothstep property)', () => {
      // At t=0.5: s = 0.25 * (3 - 1) = 0.5
      expect(interpolateValue(0, 100, 0.5, 'smooth')).toBeCloseTo(50, 5);
    });

    it('eases in (slower near start)', () => {
      const earlySmooth = interpolateValue(0, 100, 0.1, 'smooth');
      const earlyLinear = interpolateValue(0, 100, 0.1, 'linear');
      expect(earlySmooth).toBeLessThan(earlyLinear);
    });

    it('eases out (slower near end)', () => {
      const lateSmooth = interpolateValue(0, 100, 0.9, 'smooth');
      const lateLinear = interpolateValue(0, 100, 0.9, 'linear');
      expect(lateSmooth).toBeGreaterThan(lateLinear);
    });
  });

  describe('default fallback', () => {
    it('falls back to linear for unknown mode', () => {
      const result = interpolateValue(0, 100, 0.5, 'unknown' as any);
      expect(result).toBe(50);
    });
  });
});
