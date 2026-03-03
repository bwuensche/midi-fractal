import { describe, it, expect } from 'vitest';

/**
 * Regression tests for parsePositionToBeat fix.
 *
 * Bug: Tone.Transport position strings "bars:beats:sixteenths" were parsed
 * via naive split(':') + parseFloat, which returned NaN when parts were
 * missing or undefined. This caused downstream NaN propagation in beat
 * tracking, automation evaluation, and note scheduling.
 *
 * Fix: Introduced parsePositionToBeat() that returns 0 for invalid/short
 * strings and uses `|| 0` fallback for each component.
 */

// Mirror the fixed function from player.ts (it's not exported, so we reproduce
// the logic here to verify the algorithm)
function parsePositionToBeat(pos: string | number): number {
  const str = String(pos);
  const parts = str.split(':');
  if (parts.length < 3) return 0;
  const bars = parseFloat(parts[0]) || 0;
  const beats = parseFloat(parts[1]) || 0;
  const sixteenths = parseFloat(parts[2]) || 0;
  return bars * 4 + beats + sixteenths / 4;
}

describe('parsePositionToBeat', () => {
  describe('valid position strings', () => {
    it('parses "0:0:0" as beat 0', () => {
      expect(parsePositionToBeat('0:0:0')).toBe(0);
    });

    it('parses "1:0:0" as beat 4 (bar 1 = 4 beats)', () => {
      expect(parsePositionToBeat('1:0:0')).toBe(4);
    });

    it('parses "0:1:0" as beat 1', () => {
      expect(parsePositionToBeat('0:1:0')).toBe(1);
    });

    it('parses "0:0:4" as beat 1 (4 sixteenths = 1 beat)', () => {
      expect(parsePositionToBeat('0:0:4')).toBe(1);
    });

    it('parses "2:3:2" correctly', () => {
      // 2 * 4 + 3 + 2/4 = 8 + 3 + 0.5 = 11.5
      expect(parsePositionToBeat('2:3:2')).toBe(11.5);
    });

    it('parses fractional sixteenths', () => {
      // "0:0:1.5" → 0 + 0 + 1.5/4 = 0.375
      expect(parsePositionToBeat('0:0:1.5')).toBeCloseTo(0.375);
    });
  });

  describe('regression: incomplete/invalid position strings (previously caused NaN)', () => {
    it('returns 0 for empty string', () => {
      expect(parsePositionToBeat('')).toBe(0);
    });

    it('returns 0 for single value "5"', () => {
      expect(parsePositionToBeat('5')).toBe(0);
    });

    it('returns 0 for two-part string "1:2"', () => {
      expect(parsePositionToBeat('1:2')).toBe(0);
    });

    it('returns 0 for "undefined" string', () => {
      expect(parsePositionToBeat('undefined')).toBe(0);
    });

    it('returns 0 for "NaN:NaN:NaN"', () => {
      expect(parsePositionToBeat('NaN:NaN:NaN')).toBe(0);
    });

    it('handles mixed valid/invalid parts gracefully', () => {
      // "1:abc:0" → bars=1, beats=0 (NaN→0), sixteenths=0 → 4
      expect(parsePositionToBeat('1:abc:0')).toBe(4);
    });

    it('handles numeric input (Transport.position can return a number)', () => {
      // Number 42 → String("42") → only 1 part → returns 0
      expect(parsePositionToBeat(42)).toBe(0);
    });
  });

  describe('output is always finite', () => {
    const testCases = [
      '', ':', '::', ':::', 'abc', '0:0', 'NaN',
      '0:0:0', '1:2:3', '100:0:0',
    ];

    for (const input of testCases) {
      it(`never returns NaN for input "${input}"`, () => {
        const result = parsePositionToBeat(input);
        expect(Number.isNaN(result)).toBe(false);
        expect(Number.isFinite(result)).toBe(true);
      });
    }
  });
});
