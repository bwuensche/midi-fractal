import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ExpressionEngine, ProcessedNote } from './expression-engine.js';
import type { Note, InstrumentType, TrackExpression, Articulation, GrooveTemplate } from '../types.js';

// ── Helpers ─────────────────────────────────────────────────

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    pitch: 60,
    startBeat: 1,
    duration: 1,
    velocity: 80,
    trackId: 'track-1',
    ...overrides,
  };
}

function makeExpression(overrides: Partial<TrackExpression> = {}): TrackExpression {
  return {
    grooveTemplate: 'straight',
    phraseShaping: false,
    dynamicSynthesis: false,
    ...overrides,
  };
}

// ── Tests ───────────────────────────────────────────────────

describe('ExpressionEngine', () => {
  let engine: ExpressionEngine;

  beforeEach(() => {
    engine = new ExpressionEngine();
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // deterministic jitter = 0
  });

  // ── Phrase Detection ──────────────────────────────────────

  describe('phrase detection (via phrase shaping effects)', () => {
    it('detects no phrases for empty notes', () => {
      engine.setTrackNotes('t', []);
      const note = makeNote({ trackId: 't' });
      // With no notes registered, phrase shaping returns velocity unchanged
      const result = engine.processNote(note, 'piano', makeExpression({ phraseShaping: true }));
      expect(result.velocity).toBe(80);
    });

    it('single note is one phrase, unchanged by shaping', () => {
      const note = makeNote({ trackId: 't', startBeat: 1 });
      engine.setTrackNotes('t', [note]);
      const result = engine.processNote(note, 'piano', makeExpression({ phraseShaping: true }));
      // Single-note phrase: noteCount <= 1, shaping returns velocity unchanged
      expect(result.velocity).toBe(80);
    });

    it('adjacent notes (no gap) stay in same phrase', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 1, duration: 1 }),
        makeNote({ trackId: 't', startBeat: 2, duration: 1 }),
        makeNote({ trackId: 't', startBeat: 3, duration: 1 }),
      ];
      engine.setTrackNotes('t', notes);
      // All 3 notes should be in one phrase — shape gives an arc
      const r0 = engine.processNote(notes[0], 'piano', makeExpression({ phraseShaping: true }));
      const r1 = engine.processNote(notes[1], 'piano', makeExpression({ phraseShaping: true }));
      const r2 = engine.processNote(notes[2], 'piano', makeExpression({ phraseShaping: true }));
      // Middle note should have different velocity from first/last
      expect(r1.velocity).not.toBe(r0.velocity);
    });

    it('gap > 1 beat creates separate phrases', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 1, duration: 0.5, pitch: 60 }),
        makeNote({ trackId: 't', startBeat: 1.5, duration: 0.5, pitch: 62 }),
        // gap: startBeat 5 - (1.5 + 0.5) = 3 beats > 1 → new phrase
        makeNote({ trackId: 't', startBeat: 5, duration: 0.5, pitch: 64 }),
        makeNote({ trackId: 't', startBeat: 5.5, duration: 0.5, pitch: 65 }),
      ];
      engine.setTrackNotes('t', notes);
      // First pair in phrase 1, second pair in phrase 2
      // Both are 2-note phrases, so phrase shaping applies
      const r0 = engine.processNote(notes[0], 'piano', makeExpression({ phraseShaping: true }));
      const r2 = engine.processNote(notes[2], 'piano', makeExpression({ phraseShaping: true }));
      // First note in each phrase is at posInPhrase=0, shapeMultiplier=0,
      // adjustment = (0 - 0.5)*0.3 = -0.15, so velocity * 0.85
      expect(r0.velocity).toBeCloseTo(80 * 0.85, 0);
      expect(r2.velocity).toBeCloseTo(80 * 0.85, 0);
    });

    it('gap exactly 1 beat does NOT create new phrase', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 1, duration: 1, pitch: 60 }),
        // gap = 3 - (1+1) = 1 → not > 1, same phrase
        makeNote({ trackId: 't', startBeat: 3, duration: 1, pitch: 62 }),
      ];
      engine.setTrackNotes('t', notes);
      const r0 = engine.processNote(notes[0], 'piano', makeExpression({ phraseShaping: true }));
      const r1 = engine.processNote(notes[1], 'piano', makeExpression({ phraseShaping: true }));
      // Both in same 2-note phrase: r0 at pos=0, r1 at pos=1
      // Different velocities due to arc shape
      expect(r0.velocity).not.toBe(r1.velocity);
    });

    it('notes sorted by startBeat regardless of input order', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 5, pitch: 64 }),
        makeNote({ trackId: 't', startBeat: 1, pitch: 60 }),
        makeNote({ trackId: 't', startBeat: 3, pitch: 62 }),
      ];
      engine.setTrackNotes('t', notes);
      // Should not throw, and all notes should be processable
      const r = engine.processNote(notes[1], 'piano', makeExpression({ phraseShaping: true }));
      expect(r.velocity).toBeGreaterThan(0);
    });

    it('note not in setTrackNotes returns velocity unchanged', () => {
      engine.setTrackNotes('t', [makeNote({ trackId: 't', startBeat: 1, pitch: 60 })]);
      const unknownNote = makeNote({ trackId: 't', startBeat: 99, pitch: 99 });
      const r = engine.processNote(unknownNote, 'piano', makeExpression({ phraseShaping: true }));
      // findIndex returns -1, so shaping returns velocity unchanged
      expect(r.velocity).toBe(80);
    });
  });

  // ── Phrase Shaping (Velocity Arc) ─────────────────────────

  describe('phrase shaping velocity arc', () => {
    it('arc peaks near 60% of phrase', () => {
      // 10-note phrase, all adjacent
      const notes = Array.from({ length: 10 }, (_, i) =>
        makeNote({ trackId: 't', startBeat: i + 1, duration: 0.5, pitch: 60 + i })
      );
      engine.setTrackNotes('t', notes);

      const velocities = notes.map(n =>
        engine.processNote(n, 'piano', makeExpression({ phraseShaping: true })).velocity
      );
      // Peak should be near index 5-6 (60% of 10 notes at index ~5.4)
      const maxVel = Math.max(...velocities);
      const peakIdx = velocities.indexOf(maxVel);
      expect(peakIdx).toBeGreaterThanOrEqual(4);
      expect(peakIdx).toBeLessThanOrEqual(7);
    });

    it('shapes within +/-15% of original velocity', () => {
      const notes = Array.from({ length: 5 }, (_, i) =>
        makeNote({ trackId: 't', startBeat: i + 1, duration: 0.5, pitch: 60 + i })
      );
      engine.setTrackNotes('t', notes);

      for (const n of notes) {
        const r = engine.processNote(n, 'piano', makeExpression({ phraseShaping: true }));
        // adjustment is (shapeMultiplier - 0.5) * 0.3, range: -0.15 to +0.15
        // So velocity should be within 80 * 0.85 to 80 * 1.15
        expect(r.velocity).toBeGreaterThanOrEqual(80 * 0.85 - 1);
        expect(r.velocity).toBeLessThanOrEqual(80 * 1.15 + 1);
      }
    });

    it('first note has reduced velocity (rising arc)', () => {
      const notes = Array.from({ length: 5 }, (_, i) =>
        makeNote({ trackId: 't', startBeat: i + 1, duration: 0.5, pitch: 60 + i })
      );
      engine.setTrackNotes('t', notes);
      const r0 = engine.processNote(notes[0], 'piano', makeExpression({ phraseShaping: true }));
      // At pos=0, shapeMultiplier=0, adjustment=-0.15, velocity = 80*0.85 = 68
      expect(r0.velocity).toBeLessThan(80);
    });

    it('velocity is clamped to [1, 127]', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 1, velocity: 1, pitch: 60 }),
        makeNote({ trackId: 't', startBeat: 1.5, velocity: 1, pitch: 62 }),
        makeNote({ trackId: 't', startBeat: 2, velocity: 1, pitch: 64 }),
      ];
      engine.setTrackNotes('t', notes);
      const r = engine.processNote(notes[0], 'piano', makeExpression({ phraseShaping: true }));
      // vel=1 * 0.85 = 0.85, but clamped to min 1
      expect(r.velocity).toBeGreaterThanOrEqual(1);
    });

    it('high velocity is clamped to 127', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 1, velocity: 125, pitch: 60 }),
        makeNote({ trackId: 't', startBeat: 1.5, velocity: 125, pitch: 62 }),
        makeNote({ trackId: 't', startBeat: 2, velocity: 125, pitch: 64 }),
      ];
      engine.setTrackNotes('t', notes);
      // At the peak, 125 * 1.15 = 143.75, but clamped to 127
      for (const n of notes) {
        const r = engine.processNote(n, 'piano', makeExpression({ phraseShaping: true }));
        expect(r.velocity).toBeLessThanOrEqual(127);
      }
    });

    it('shaping disabled returns original velocity', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 1, pitch: 60 }),
        makeNote({ trackId: 't', startBeat: 1.5, pitch: 62 }),
      ];
      engine.setTrackNotes('t', notes);
      const r = engine.processNote(notes[0], 'piano', makeExpression({ phraseShaping: false }));
      expect(r.velocity).toBe(80);
    });

    it('phrase shaping defaults to true when no expression provided', () => {
      const notes = [
        makeNote({ trackId: 't', startBeat: 1, pitch: 60 }),
        makeNote({ trackId: 't', startBeat: 1.5, pitch: 62 }),
        makeNote({ trackId: 't', startBeat: 2, pitch: 64 }),
      ];
      engine.setTrackNotes('t', notes);
      // No expression passed → phraseShaping defaults to true
      const r = engine.processNote(notes[0], 'piano');
      expect(r.velocity).not.toBe(80);
    });

    it('decline after peak is gentler (0.6 factor)', () => {
      const notes = Array.from({ length: 10 }, (_, i) =>
        makeNote({ trackId: 't', startBeat: i + 1, duration: 0.5, pitch: 60 + i })
      );
      engine.setTrackNotes('t', notes);

      const velocities = notes.map(n =>
        engine.processNote(n, 'piano', makeExpression({ phraseShaping: true })).velocity
      );
      // Last note's velocity should be above the first note's (gentler decline)
      // because the decline factor is 0.6 (doesn't go all the way to 0)
      expect(velocities[9]).toBeGreaterThan(velocities[0]);
    });
  });

  // ── Articulation ──────────────────────────────────────────

  describe('articulation', () => {
    const expr = makeExpression({ phraseShaping: false });

    it('normal articulation leaves velocity and duration unchanged', () => {
      const note = makeNote({ articulation: 'normal' });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.velocity).toBe(80);
      expect(r.duration).toBe(1);
    });

    it('staccato: velocity * 1.1, duration * 0.3', () => {
      const note = makeNote({ articulation: 'staccato' });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.velocity).toBe(Math.round(80 * 1.1));
      expect(r.duration).toBeCloseTo(1 * 0.3, 5);
    });

    it('legato: velocity * 0.95, duration * 1.05', () => {
      const note = makeNote({ articulation: 'legato' });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.velocity).toBe(Math.round(80 * 0.95));
      expect(r.duration).toBeCloseTo(1 * 1.05, 5);
    });

    it('accent: velocity * 1.2, duration unchanged', () => {
      const note = makeNote({ articulation: 'accent' });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.velocity).toBe(Math.round(80 * 1.2));
      expect(r.duration).toBe(1);
    });

    it('tenuto: velocity unchanged, duration * 1.1', () => {
      const note = makeNote({ articulation: 'tenuto' });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.velocity).toBe(80);
      expect(r.duration).toBeCloseTo(1 * 1.1, 5);
    });

    it('ghost: velocity * 0.3, duration unchanged', () => {
      const note = makeNote({ articulation: 'ghost' });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.velocity).toBe(Math.round(80 * 0.3));
      expect(r.duration).toBe(1);
    });
  });

  // ── Groove: straight ──────────────────────────────────────

  describe('groove: straight', () => {
    const expr = makeExpression({ grooveTemplate: 'straight', phraseShaping: false });

    it('applies instrument-specific jitter (drums = 0.004)', () => {
      // Math.random = 0.5 → (0.5*2-1)*0.004 = 0
      const note = makeNote({ startBeat: 2 });
      const r = engine.processNote(note, 'drums', expr);
      // time = (2-1) + 0 = 1.0
      expect(r.time).toBeCloseTo(1.0, 5);
    });

    it('applies instrument-specific jitter (strings = 0.012)', () => {
      vi.spyOn(Math, 'random').mockReturnValue(1); // max positive jitter
      const note = makeNote({ startBeat: 2 });
      const r = engine.processNote(note, 'strings', expr);
      // time = 1 + (1*2-1)*0.012 = 1 + 0.012 = 1.012
      expect(r.time).toBeCloseTo(1.012, 4);
    });

    it('unknown instrument defaults to 0.008 jitter', () => {
      vi.spyOn(Math, 'random').mockReturnValue(1); // max positive jitter
      const note = makeNote({ startBeat: 2 });
      // Cast a made-up instrument to test the fallback
      const r = engine.processNote(note, 'unknownInstr' as InstrumentType, expr);
      expect(r.time).toBeCloseTo(1.008, 4);
    });

    it('jitter is deterministic with seeded random', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.25); // (0.25*2-1)*0.008 = -0.004
      const note = makeNote({ startBeat: 3 });
      const r = engine.processNote(note, 'piano', expr);
      // time = (3-1) + (-0.5)*0.008 = 2 - 0.004 = 1.996
      expect(r.time).toBeCloseTo(1.996, 4);
    });
  });

  // ── Groove: jazz-swing ────────────────────────────────────

  describe('groove: jazz-swing', () => {
    const expr = makeExpression({ grooveTemplate: 'jazz-swing', phraseShaping: false });

    it('offbeat 8th notes delayed by +0.055', () => {
      const note = makeNote({ startBeat: 1.5 }); // 0-based: 0.5 (offbeat eighth)
      const r = engine.processNote(note, 'piano', expr);
      // time = 0.5 + 0.055 = 0.555
      expect(r.time).toBeCloseTo(0.555, 3);
    });

    it('on-beat notes get small jitter (±0.006)', () => {
      // Math.random = 0.5 → jitter = 0
      const note = makeNote({ startBeat: 2 }); // 0-based: 1.0 (on-beat)
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(1.0, 3);
    });

    it('beat at 2.5 (offbeat) is swung', () => {
      const note = makeNote({ startBeat: 3.5 }); // 0-based: 2.5
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(2.555, 3);
    });

    it('beat at 3.0 (on-beat) is NOT swung', () => {
      const note = makeNote({ startBeat: 4 }); // 0-based: 3.0
      const r = engine.processNote(note, 'piano', expr);
      // Just jitter around 3.0
      expect(Math.abs(r.time - 3.0)).toBeLessThan(0.01);
    });
  });

  // ── Groove: funk ──────────────────────────────────────────

  describe('groove: funk', () => {
    const expr = makeExpression({ grooveTemplate: 'funk', phraseShaping: false });

    it('beats 2 and 4 anticipate by -0.015 (beat 2)', () => {
      // Beat 2 in 4-beat measure: 0-based time = 1.0, beatPos = 1.0
      const note = makeNote({ startBeat: 2 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(1.0 - 0.015, 4);
    });

    it('beats 2 and 4 anticipate by -0.015 (beat 4)', () => {
      // Beat 4 in measure: 0-based time = 3.0, beatPos = 3.0
      const note = makeNote({ startBeat: 4 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(3.0 - 0.015, 4);
    });

    it('beat 1 gets default jitter (not anticipated)', () => {
      const note = makeNote({ startBeat: 1 }); // 0-based: 0.0
      const r = engine.processNote(note, 'piano', expr);
      // Beat 1 is at beatPos=0, not near 1 or 3, gets jitter
      expect(Math.abs(r.time - 0.0)).toBeLessThan(0.02);
    });

    it('16th notes get syncopation offset', () => {
      // A 16th note at startBeat = 1.25 → 0-based = 0.25
      // beatFraction = 0.25, sixteenthPos = (0.25*4) % 1 = 0
      // sixteenthPos is 0, so falls through to default jitter
      // Try startBeat = 1.375 → 0-based = 0.375, beatFraction=0.375
      // sixteenthPos = (0.375*4)%1 = 0.5, which is in (0.1,0.9) → synco
      const note = makeNote({ startBeat: 1.375 });
      const r = engine.processNote(note, 'piano', expr);
      // Just check it's close to 0.375 with some offset
      expect(Math.abs(r.time - 0.375)).toBeLessThan(0.025);
    });
  });

  // ── Groove: rubato ────────────────────────────────────────

  describe('groove: rubato', () => {
    const expr = makeExpression({ grooveTemplate: 'rubato', phraseShaping: false });

    it('applies sine-wave push/pull within phrase', () => {
      const notes = Array.from({ length: 5 }, (_, i) =>
        makeNote({ trackId: 't', startBeat: i + 1, pitch: 60 + i })
      );
      engine.setTrackNotes('t', notes);

      const times = notes.map(n =>
        engine.processNote(n, 'piano', expr).time
      );
      // Symmetric rubato formula: sin(pos * 2π) * 0.015
      // pos=0: sin(0)*0.015 = 0
      // pos=0.25: sin(π/2)*0.015 = 0.015
      // pos=0.5: sin(π)*0.015 ≈ 0
      // pos=0.75: sin(3π/2)*0.015 = -0.015
      expect(times[0]).toBeCloseTo(0.0, 3);           // pos=0
      expect(times[1]).toBeCloseTo(1.0 + 0.015, 3);   // pos=0.25
      expect(times[3]).toBeCloseTo(3.0 - 0.015, 3);   // pos=0.75
    });

    it('rubato applies symmetric push/pull (both positive and negative shifts)', () => {
      const notes = Array.from({ length: 20 }, (_, i) =>
        makeNote({ trackId: 't', startBeat: i + 1, pitch: 60 + (i % 12) })
      );
      engine.setTrackNotes('t', notes);

      const shifts: number[] = [];
      for (const n of notes) {
        const r = engine.processNote(n, 'piano', expr);
        const expected0based = n.startBeat - 1;
        shifts.push(r.time - expected0based);
      }
      // Symmetric rubato should have both positive and negative shifts
      expect(shifts.some(s => s > 0.001)).toBe(true);
      expect(shifts.some(s => s < -0.001)).toBe(true);
      // All shifts should be within ±0.015
      for (const s of shifts) {
        expect(Math.abs(s)).toBeLessThanOrEqual(0.016);
      }
    });

    it('no phrases → falls back to random jitter', () => {
      // Don't call setTrackNotes → no phrases
      vi.spyOn(Math, 'random').mockReturnValue(0.5); // jitter = 0
      const note = makeNote({ trackId: 'other', startBeat: 2 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(1.0, 3);
    });
  });

  // ── Groove: push/drag ─────────────────────────────────────

  describe('groove: push', () => {
    const expr = makeExpression({ grooveTemplate: 'push', phraseShaping: false });

    it('shifts all notes early by -0.016', () => {
      // Math.random = 0.5 → jitter = 0
      const note = makeNote({ startBeat: 3 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(2.0 - 0.016, 4);
    });

    it('adds ±0.004 jitter on top', () => {
      vi.spyOn(Math, 'random').mockReturnValue(1); // max jitter = +0.004
      const note = makeNote({ startBeat: 3 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(2.0 - 0.016 + 0.004, 4);
    });
  });

  describe('groove: drag', () => {
    const expr = makeExpression({ grooveTemplate: 'drag', phraseShaping: false });

    it('shifts all notes late by +0.016', () => {
      const note = makeNote({ startBeat: 3 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(2.0 + 0.016, 4);
    });

    it('adds ±0.004 jitter on top', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0); // min jitter = -0.004
      const note = makeNote({ startBeat: 3 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.time).toBeCloseTo(2.0 + 0.016 - 0.004, 4);
    });
  });

  // ── Dynamic Synthesis ─────────────────────────────────────

  describe('dynamic synthesis', () => {
    const expr = makeExpression({ dynamicSynthesis: true, phraseShaping: false });

    it('FM instrument with velocity < 40 → modulationIndex = 3', () => {
      const note = makeNote({ velocity: 30 });
      const r = engine.processNote(note, 'piano', expr);
      expect(r.synthParams?.modulationIndex).toBe(3);
    });

    it('FM instrument with velocity 40-80 → modulationIndex 5-8', () => {
      const note = makeNote({ velocity: 60 });
      const r = engine.processNote(note, 'synth', expr);
      const expected = 5 + ((60 - 40) / 40) * 3; // 5 + 1.5 = 6.5
      expect(r.synthParams?.modulationIndex).toBeCloseTo(expected, 2);
    });

    it('FM instrument with velocity 80-100 → modulationIndex 8-10', () => {
      const note = makeNote({ velocity: 90 });
      const r = engine.processNote(note, 'bells', expr);
      const expected = 8 + ((90 - 80) / 20) * 2; // 8 + 1 = 9
      expect(r.synthParams?.modulationIndex).toBeCloseTo(expected, 2);
    });

    it('FM instrument with velocity > 100 → modulationIndex 10-14', () => {
      const note = makeNote({ velocity: 127 });
      const r = engine.processNote(note, 'brass', expr);
      const expected = 10 + ((127 - 100) / 27) * 4; // 10 + 4 = 14
      expect(r.synthParams?.modulationIndex).toBeCloseTo(expected, 2);
    });

    it('non-FM instrument returns no synthParams', () => {
      const note = makeNote({ velocity: 80 });
      const r = engine.processNote(note, 'strings', expr);
      expect(r.synthParams).toBeUndefined();
    });

    it('bass is not an FM instrument', () => {
      const note = makeNote({ velocity: 80 });
      const r = engine.processNote(note, 'bass', expr);
      expect(r.synthParams).toBeUndefined();
    });

    it('drums is not an FM instrument', () => {
      const note = makeNote({ velocity: 80 });
      const r = engine.processNote(note, 'drums', expr);
      expect(r.synthParams).toBeUndefined();
    });

    it('flute IS an FM instrument', () => {
      const note = makeNote({ velocity: 80 });
      const r = engine.processNote(note, 'flute', expr);
      expect(r.synthParams?.modulationIndex).toBeDefined();
    });

    it('dynamic synthesis disabled returns no synthParams', () => {
      const note = makeNote({ velocity: 80 });
      const r = engine.processNote(note, 'piano', makeExpression({ dynamicSynthesis: false }));
      expect(r.synthParams).toBeUndefined();
    });

    it('dynamic synthesis defaults to true when no expression provided', () => {
      const note = makeNote({ velocity: 80 });
      const r = engine.processNote(note, 'piano');
      // Default: dynamicSynthesis = true
      expect(r.synthParams?.modulationIndex).toBeDefined();
    });
  });

  // ── Composition (full pipeline) ───────────────────────────

  describe('composition (full pipeline)', () => {
    it('groove + articulation + shaping compose correctly', () => {
      const notes = Array.from({ length: 4 }, (_, i) =>
        makeNote({
          trackId: 't', startBeat: i + 1, pitch: 60 + i,
          articulation: 'staccato', velocity: 80,
        })
      );
      engine.setTrackNotes('t', notes);

      const expr: TrackExpression = {
        grooveTemplate: 'push',
        phraseShaping: true,
        dynamicSynthesis: true,
      };
      const r = engine.processNote(notes[0], 'piano', expr);

      // Staccato: velocity * 1.1, duration * 0.3
      // Phrase shaping: adjusts velocity further
      // Push: time shifted -0.016
      // Dynamic synthesis: modulationIndex computed
      expect(r.duration).toBeCloseTo(0.3, 2);
      // Push shifts time negative, but clamped to >= 0
      expect(r.time).toBe(0);
      expect(r.synthParams?.modulationIndex).toBeDefined();
    });

    it('processNote with no expression uses defaults', () => {
      const note = makeNote({ startBeat: 2 });
      const r = engine.processNote(note, 'piano');
      // Defaults: phraseShaping=true, grooveTemplate=straight, dynamicSynthesis=true
      expect(r.time).toBeGreaterThanOrEqual(0);
      expect(r.velocity).toBeGreaterThan(0);
      expect(r.velocity).toBeLessThanOrEqual(127);
      expect(r.duration).toBeGreaterThan(0);
    });

    it('time is clamped to >= 0', () => {
      // Push a note at beat 1 early → 0-based = 0, push = -0.016
      const note = makeNote({ startBeat: 1 });
      const r = engine.processNote(note, 'piano', makeExpression({ grooveTemplate: 'push', phraseShaping: false }));
      expect(r.time).toBeGreaterThanOrEqual(0);
    });

    it('duration is clamped to >= 0.01', () => {
      // Ghost note with very short duration
      const note = makeNote({ duration: 0.001, articulation: 'staccato' });
      // staccato: duration * 0.3 = 0.0003, clamped to 0.01
      const r = engine.processNote(note, 'piano', makeExpression({ phraseShaping: false }));
      expect(r.duration).toBeGreaterThanOrEqual(0.01);
    });
  });
});
