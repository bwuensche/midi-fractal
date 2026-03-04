import type { Note, InstrumentType, TrackExpression, Articulation, GrooveTemplate } from '../types';

/**
 * Result of processing a note through the expression engine.
 * All timing values are in beats (not seconds).
 */
export interface ProcessedNote {
  time: number;        // adjusted beat time (0-based, i.e. startBeat - 1)
  velocity: number;    // adjusted velocity (0-127)
  duration: number;    // adjusted duration in beats
  synthParams?: { modulationIndex?: number };
}

/** A detected phrase boundary within a track's notes. */
interface Phrase {
  startIdx: number;
  endIdx: number;   // exclusive
  noteCount: number;
}

/**
 * ExpressionEngine transforms mechanically-perfect MIDI notes into
 * human-feeling performances. It detects phrases, applies groove
 * templates, articulation effects, and dynamic synthesis.
 */
export class ExpressionEngine {
  private trackNotes = new Map<string, Note[]>();
  private trackPhrases = new Map<string, Phrase[]>();

  /**
   * Clear all cached track data. Call this between composition reloads
   * to prevent stale track IDs from accumulating.
   */
  clear(): void {
    this.trackNotes.clear();
    this.trackPhrases.clear();
  }

  /**
   * Set all notes for a track. Must be called before processNote()
   * so the engine can detect phrases for velocity shaping.
   */
  setTrackNotes(trackId: string, notes: Note[]): void {
    const sorted = [...notes].sort((a, b) => a.startBeat - b.startBeat);
    this.trackNotes.set(trackId, sorted);
    this.trackPhrases.set(trackId, this.detectPhrases(sorted));
  }

  /**
   * Process a single note, returning adjusted timing, velocity,
   * duration, and optional synth parameter overrides.
   */
  processNote(
    note: Note,
    instrument: InstrumentType,
    trackExpression?: TrackExpression,
  ): ProcessedNote {
    const rawBeatTime = note.startBeat - 1; // convert to 0-based
    let velocity = note.velocity;
    let duration = note.duration;
    let time = rawBeatTime;

    // 1. Phrase shaping (enabled by default or via expression)
    const phraseShaping = trackExpression?.phraseShaping ?? true;
    if (phraseShaping) {
      velocity = this.applyPhraseShaping(note, velocity);
    }

    // 2. Articulation effects
    const articulation = note.articulation ?? 'normal';
    const artResult = this.applyArticulation(articulation, velocity, duration);
    velocity = artResult.velocity;
    duration = artResult.duration;

    // 3. Groove template
    const groove = trackExpression?.grooveTemplate ?? 'straight';
    time = this.applyGrooveTemplate(groove, time, note, instrument);

    // 4. Clamp values
    velocity = Math.max(1, Math.min(127, Math.round(velocity)));
    duration = Math.max(0.01, duration);
    time = Math.max(0, time);

    // 5. Dynamic synthesis
    let synthParams: { modulationIndex?: number } | undefined;
    const dynamicSynthesis = trackExpression?.dynamicSynthesis ?? true;
    if (dynamicSynthesis) {
      synthParams = this.computeSynthParams(velocity, instrument);
    }

    return { time, velocity, duration, synthParams };
  }

  // ── Phrase Detection ────────────────────────────────────────

  /**
   * Detect phrase boundaries: a gap > 1 beat between consecutive
   * notes signals a new phrase.
   */
  private detectPhrases(sortedNotes: Note[]): Phrase[] {
    if (sortedNotes.length === 0) return [];

    const phrases: Phrase[] = [];
    let phraseStart = 0;

    for (let i = 1; i < sortedNotes.length; i++) {
      const prevEnd = sortedNotes[i - 1].startBeat + sortedNotes[i - 1].duration;
      const gap = sortedNotes[i].startBeat - prevEnd;
      if (gap > 1) {
        phrases.push({
          startIdx: phraseStart,
          endIdx: i,
          noteCount: i - phraseStart,
        });
        phraseStart = i;
      }
    }
    // Final phrase
    phrases.push({
      startIdx: phraseStart,
      endIdx: sortedNotes.length,
      noteCount: sortedNotes.length - phraseStart,
    });

    return phrases;
  }

  // ── Phrase Shaping ──────────────────────────────────────────

  /**
   * Shape velocity as a natural arc within each phrase.
   * Notes swell to ~60% of the phrase, then gently decline.
   * Scales by +/-15% of original velocity.
   */
  private applyPhraseShaping(note: Note, velocity: number): number {
    const phrases = this.trackPhrases.get(note.trackId);
    const notes = this.trackNotes.get(note.trackId);
    if (!phrases || !notes || phrases.length === 0) return velocity;

    // Find which phrase this note belongs to
    const noteIdx = notes.findIndex(
      n => n.startBeat === note.startBeat && n.pitch === note.pitch
    );
    if (noteIdx === -1) return velocity;

    const phrase = phrases.find(
      p => noteIdx >= p.startIdx && noteIdx < p.endIdx
    );
    if (!phrase || phrase.noteCount <= 1) return velocity;

    // Position within phrase (0 to 1)
    const posInPhrase = (noteIdx - phrase.startIdx) / (phrase.noteCount - 1);

    // Velocity arc: rise to peak at 60%, then gently decline
    // Using a skewed parabola: peak at t=0.6
    const peak = 0.6;
    let shapeMultiplier: number;
    if (posInPhrase <= peak) {
      // Rising: quadratic ease-in from 0 to 1
      const t = posInPhrase / peak;
      shapeMultiplier = t * t;
    } else {
      // Falling: gentler quadratic ease-out from 1 to 0
      const t = (posInPhrase - peak) / (1 - peak);
      shapeMultiplier = 1 - t * t * 0.6; // doesn't go all the way to 0
    }

    // Scale to +/-15% range: shapeMultiplier 0->-0.15, 0.5->0, 1->+0.15
    const adjustment = (shapeMultiplier - 0.5) * 0.3; // -0.15 to +0.15

    return velocity * (1 + adjustment);
  }

  // ── Articulation ────────────────────────────────────────────

  private applyArticulation(
    articulation: Articulation,
    velocity: number,
    duration: number,
  ): { velocity: number; duration: number } {
    switch (articulation) {
      case 'staccato':
        return { velocity: velocity * 1.1, duration: duration * 0.3 };
      case 'legato':
        return { velocity: velocity * 0.95, duration: duration * 1.05 };
      case 'accent':
        return { velocity: velocity * 1.2, duration };
      case 'tenuto':
        return { velocity, duration: duration * 1.1 };
      case 'ghost':
        return { velocity: velocity * 0.3, duration };
      case 'normal':
      default:
        return { velocity, duration };
    }
  }

  // ── Groove Templates ────────────────────────────────────────

  /**
   * Apply groove template timing adjustments.
   * Time is in beats (0-based).
   */
  private applyGrooveTemplate(
    groove: GrooveTemplate,
    time: number,
    note: Note,
    instrument: InstrumentType,
  ): number {
    switch (groove) {
      case 'straight':
        return this.applyStraight(time, instrument);

      case 'jazz-swing':
        return this.applyJazzSwing(time);

      case 'funk':
        return this.applyFunk(time);

      case 'rubato':
        return this.applyRubato(time, note);

      case 'push':
        return this.applyPush(time, instrument);

      case 'drag':
        return this.applyDrag(time, instrument);

      default:
        return this.applyStraight(time, instrument);
    }
  }

  /**
   * Straight: minimal timing variation, instrument-dependent jitter
   * (similar to old humanizeNote but with tighter, more musical jitter).
   */
  private applyStraight(time: number, instrument: InstrumentType): number {
    const jitterMap: Partial<Record<InstrumentType, number>> = {
      drums: 0.004, bass: 0.006, piano: 0.008, lead: 0.008,
      strings: 0.012, pad: 0.015, harp: 0.010, bells: 0.008,
      synth: 0.008, organ: 0.006, pluck: 0.008, brass: 0.010,
      woodwind: 0.010, marimba: 0.006, guitar: 0.008, sitar: 0.008,
      kalimba: 0.006,
      cello: 0.012, flute: 0.008, choir: 0.015, subbass: 0.004, wobble: 0.004,
      timpani: 0.004, tabla: 0.004, vibraphone: 0.008, clavinet: 0.006,
      harpsichord: 0.008, steelpan: 0.006, noise: 0.015, accordion: 0.010,
      glockenspiel: 0.006, rain: 0.015, wind: 0.015, ocean: 0.015,
      musicbox: 0.006, rhodes: 0.008, supersaw: 0.008, didgeridoo: 0.010,
    };
    const maxJitter = jitterMap[instrument] ?? 0.008;
    const jitter = (Math.random() * 2 - 1) * maxJitter;
    return time + jitter;
  }

  /**
   * Jazz swing: offbeat 8th notes are delayed by ~55% of the
   * 8th-note duration, giving a long-short feel.
   */
  private applyJazzSwing(time: number): number {
    // Determine if this note falls on an offbeat 8th
    // An offbeat 8th is at position 0.5, 1.5, 2.5, etc.
    const beatFraction = time % 1;
    const isOffbeatEighth = Math.abs(beatFraction - 0.5) < 0.12;

    if (isOffbeatEighth) {
      // Push the offbeat later: 0.5 becomes ~0.55 of a beat
      // This creates the characteristic long-short feel
      const swingAmount = 0.055; // ~55ms feel at 120bpm
      return time + swingAmount;
    }

    // Small humanization for on-beat notes
    const jitter = (Math.random() * 2 - 1) * 0.006;
    return time + jitter;
  }

  /**
   * Funk: 16th notes get slight syncopation, beats 2 and 4 slightly early.
   */
  private applyFunk(time: number): number {
    const beatPos = time % 4; // position within a 4-beat measure
    const beatFraction = time % 1;

    // Beats 2 and 4 slightly early (anticipation)
    if (Math.abs(beatPos - 1) < 0.05 || Math.abs(beatPos - 3) < 0.05) {
      return time - 0.015; // slightly early
    }

    // Syncopation on offbeat 16ths (positions 0.25 and 0.75 within a beat)
    const isOffbeat16th = Math.abs(beatFraction - 0.25) < 0.05 || Math.abs(beatFraction - 0.75) < 0.05;
    if (isOffbeat16th) {
      // Off-grid 16ths get slight syncopation
      const syncoAmount = (Math.random() * 0.02 - 0.005);
      return time + syncoAmount;
    }

    const jitter = (Math.random() * 2 - 1) * 0.005;
    return time + jitter;
  }

  /**
   * Rubato: timing push/pull following a gentle sine wave
   * within each phrase. Creates an expressive, breathing feel.
   */
  private applyRubato(time: number, note: Note): number {
    const phrases = this.trackPhrases.get(note.trackId);
    const notes = this.trackNotes.get(note.trackId);
    if (!phrases || !notes) {
      return time + (Math.random() * 2 - 1) * 0.01;
    }

    const noteIdx = notes.findIndex(
      n => n.startBeat === note.startBeat && n.pitch === note.pitch
    );
    if (noteIdx === -1) return time;

    const phrase = phrases.find(p => noteIdx >= p.startIdx && noteIdx < p.endIdx);
    if (!phrase || phrase.noteCount <= 1) return time;

    const posInPhrase = (noteIdx - phrase.startIdx) / (phrase.noteCount - 1);
    // Sine wave push/pull: slightly rush at the beginning of phrases,
    // slightly drag in the middle, rush again at the end
    // Rubato: symmetric sine wave push/pull for bidirectional timing offset
    const rubatoAmount = Math.sin(posInPhrase * Math.PI * 2) * 0.015;
    return time + rubatoAmount;
  }

  /**
   * Push: all notes slightly early (-8ms average at 120bpm).
   * Creates a driving, forward-leaning feel.
   */
  private applyPush(time: number, instrument: InstrumentType): number {
    const pushAmount = -0.016; // ~8ms early at 120bpm
    const jitter = (Math.random() * 2 - 1) * 0.004;
    return time + pushAmount + jitter;
  }

  /**
   * Drag: all notes slightly late (+8ms average at 120bpm).
   * Creates a laid-back, behind-the-beat feel.
   */
  private applyDrag(time: number, instrument: InstrumentType): number {
    const dragAmount = 0.016; // ~8ms late at 120bpm
    const jitter = (Math.random() * 2 - 1) * 0.004;
    return time + dragAmount + jitter;
  }

  // ── Dynamic Synthesis ───────────────────────────────────────

  /**
   * Compute per-note synth parameter overrides based on velocity.
   * Currently: modulationIndex for FM synths.
   */
  private computeSynthParams(
    velocity: number,
    instrument: InstrumentType,
  ): { modulationIndex?: number } | undefined {
    // Only compute for FM-synth instruments
    const fmInstruments: InstrumentType[] = [
      'piano', 'synth', 'bells', 'brass', 'woodwind',
      'marimba', 'sitar', 'kalimba', 'flute',
      'vibraphone', 'clavinet', 'steelpan',
      'glockenspiel', 'musicbox', 'rhodes',
    ];
    if (!fmInstruments.includes(instrument)) return undefined;

    let modulationIndex: number;
    if (velocity < 40) {
      // Soft notes: pure, less harmonic complexity
      modulationIndex = 3;
    } else if (velocity <= 80) {
      // Medium: interpolate between 5 and 8
      const t = (velocity - 40) / 40;
      modulationIndex = 5 + t * 3;
    } else if (velocity <= 100) {
      // Loud: interpolate between 8 and 10
      const t = (velocity - 80) / 20;
      modulationIndex = 8 + t * 2;
    } else {
      // Very loud: bright, harmonically complex
      const t = (velocity - 100) / 27; // 100-127
      modulationIndex = 10 + t * 4;
    }

    return { modulationIndex };
  }
}
