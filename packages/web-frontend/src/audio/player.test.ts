import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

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

// ══════════════════════════════════════════════════════════════
// Tier 2 regression: Audio scheduling error visibility (Fix 1)
// ══════════════════════════════════════════════════════════════

const playerSrc = readFileSync(
  resolve(__dirname, 'player.ts'), 'utf-8'
);

describe('Audio scheduling error visibility (structural)', () => {
  it('outer catch block logs via console.warn (not empty)', () => {
    // The outer catch around note scheduling must contain console.warn
    // to surface scheduling errors that were previously silent
    const outerCatchMatch = playerSrc.match(
      /\} catch \(err\) \{([\s\S]*?)console\.warn\(`\[AudioPlayer\] Note scheduling error/
    );
    expect(outerCatchMatch).toBeTruthy();
  });

  it('inner modulationIndex catch does NOT log (intentionally silent)', () => {
    // The inner catch for modulationIndex should remain silent
    const innerCatchMatch = playerSrc.match(
      /modulationIndex[\s\S]*?catch \{[\s\S]*?\/\/ Not all synth types support modulationIndex/
    );
    expect(innerCatchMatch).toBeTruthy();
    // The inner catch block should not contain console.warn/error
    const innerBlock = playerSrc.match(
      /catch \{\s*\n\s*\/\/ Not all synth types support modulationIndex — silently ignore\s*\n\s*\}/
    );
    expect(innerBlock).toBeTruthy();
  });

  it('has error deduplication fields (lastScheduleError, scheduleErrorCount)', () => {
    expect(playerSrc).toContain('private lastScheduleError: string | null = null');
    expect(playerSrc).toContain('private scheduleErrorCount = 0');
  });

  it('deduplicates errors by comparing with lastScheduleError', () => {
    expect(playerSrc).toContain('msg !== this.lastScheduleError');
  });

  it('logs summary at every 100 occurrences of repeated error', () => {
    expect(playerSrc).toContain('this.scheduleErrorCount % 100 === 0');
  });

  it('includes note pitch and trackId in error log', () => {
    expect(playerSrc).toContain('pitch=${note.pitch}');
    expect(playerSrc).toContain('track=${note.trackId}');
  });
});

// ══════════════════════════════════════════════════════════════
// Single-callback slot regression: AudioPlayer.onBeat/onNote
// ══════════════════════════════════════════════════════════════

describe('AudioPlayer single-callback slots (structural)', () => {
  it('onBeat uses single-slot assignment (not array push)', () => {
    expect(playerSrc).toContain('private beatCallback: BeatCallback | null = null');
    expect(playerSrc).not.toContain('private beatCallbacks: BeatCallback[]');
    // onBeat body should assign, not push
    const onBeatBody = playerSrc.match(/onBeat\(cb: BeatCallback\) \{([\s\S]*?)\}/);
    expect(onBeatBody).toBeTruthy();
    expect(onBeatBody![1]).toContain('this.beatCallback = cb');
    expect(onBeatBody![1]).not.toContain('.push(');
  });

  it('onNote uses single-slot assignment (not array push)', () => {
    expect(playerSrc).toContain('private noteCallback: NoteCallback | null = null');
    expect(playerSrc).not.toContain('private noteCallbacks: NoteCallback[]');
    const onNoteBody = playerSrc.match(/onNote\(cb: NoteCallback\) \{([\s\S]*?)\}/);
    expect(onNoteBody).toBeTruthy();
    expect(onNoteBody![1]).toContain('this.noteCallback = cb');
    expect(onNoteBody![1]).not.toContain('.push(');
  });

  it('beat dispatch uses optional chaining (not forEach)', () => {
    expect(playerSrc).toContain('this.beatCallback?.(');
    expect(playerSrc).not.toContain('this.beatCallbacks.forEach');
  });

  it('note dispatch uses optional chaining (not forEach)', () => {
    expect(playerSrc).toContain('this.noteCallback?.(note)');
    expect(playerSrc).not.toContain('this.noteCallbacks.forEach');
  });

  it('destroy nulls callbacks (not empties arrays)', () => {
    const destroyBody = playerSrc.match(/destroy\(\) \{([\s\S]*?)\}/);
    expect(destroyBody).toBeTruthy();
    expect(destroyBody![1]).toContain('this.beatCallback = null');
    expect(destroyBody![1]).toContain('this.noteCallback = null');
  });
});

// ══════════════════════════════════════════════════════════════
// Sample integration in player (HD instruments)
// ══════════════════════════════════════════════════════════════

describe('Sample integration in player (structural)', () => {
  it('imports SampleManager', () => {
    expect(playerSrc).toContain("import { SampleManager } from './sample-manager'");
  });

  it('imports isSampler guard', () => {
    expect(playerSrc).toContain('isSampler');
  });

  it('calls preloadForComposition in scheduleComposition', () => {
    expect(playerSrc).toContain('SampleManager.instance.preloadForComposition');
  });

  it('handles sampled drum kit before DrumKit in note scheduling', () => {
    // Sampled drums routing must come before DrumKit routing
    const samplerDrumPos = playerSrc.indexOf("type === 'drums' && isSampler(instrument)");
    const drumKitPos = playerSrc.indexOf("type === 'drums' && isDrumKit(instrument)");
    expect(samplerDrumPos).toBeGreaterThan(-1);
    expect(drumKitPos).toBeGreaterThan(-1);
    expect(samplerDrumPos).toBeLessThan(drumKitPos);
  });

  it('sampled drums use triggerAttackRelease with midiToNoteName', () => {
    // The sampled drum branch should convert MIDI pitch to note name
    const samplerSection = playerSrc.match(
      /isSampler\(instrument\)[\s\S]*?triggerAttackRelease[\s\S]*?midiToNoteName/
    );
    expect(samplerSection).toBeTruthy();
  });
});
