import type { InterpolationMode } from './types.js';

/**
 * Interpolate between two values using the specified mode.
 * @param a - Start value
 * @param b - End value
 * @param t - Interpolation parameter (0-1)
 * @param mode - Interpolation mode: 'linear', 'exponential', 'smooth', or 'step'
 * @returns Interpolated value
 */
export function interpolateValue(a: number, b: number, t: number, mode: InterpolationMode): number {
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
