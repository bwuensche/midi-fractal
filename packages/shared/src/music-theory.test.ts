import { describe, it, expect } from 'vitest';
import {
  normalizeNoteName,
  pitchClass,
  noteToMidi,
  midiToNote,
  isValidMidiPitch,
  isValidVelocity,
  isValidTempo,
  isValidDuration,
  getScalePitches,
  getChordPitches,
  resolveRomanNumeral,
  resolveChord,
  applyMotifVariation,
  getEnergyAtBeat,
  getPhraseAtBeat,
  getTensionAtBeat,
  generateVoicing,
  analyzeHarmony,
  generateMelody,
  generateBassLine,
  generateCountermelody,
  generateDrumPattern,
  applyGroove,
  generateFill,
  calculateTension,
  getIntentParams,
  suggestArrangement,
  generateTexture,
} from './music-theory.js';
import type {
  KeySignature,
  Motif,
  EnergyPoint,
  Note,
  EmotionalIntent,
  HarmonicEvent,
  PhraseSpec,
} from './types.js';

// ── Note Conversion ──────────────────────────────────────────

describe('normalizeNoteName', () => {
  it('returns sharp names unchanged', () => {
    expect(normalizeNoteName('C')).toBe('C');
    expect(normalizeNoteName('F#')).toBe('F#');
  });

  it('converts flats to sharps', () => {
    expect(normalizeNoteName('Bb')).toBe('A#');
    expect(normalizeNoteName('Db')).toBe('C#');
    expect(normalizeNoteName('Eb')).toBe('D#');
    expect(normalizeNoteName('Gb')).toBe('F#');
    expect(normalizeNoteName('Ab')).toBe('G#');
  });

  it('handles lowercase first letter', () => {
    expect(normalizeNoteName('c')).toBe('C');
    expect(normalizeNoteName('bb')).toBe('A#');
  });

  it('throws on invalid note', () => {
    expect(() => normalizeNoteName('H')).toThrow('Invalid note name');
    expect(() => normalizeNoteName('X#')).toThrow('Invalid note name');
  });
});

describe('pitchClass', () => {
  it('returns correct indices for all notes', () => {
    expect(pitchClass('C')).toBe(0);
    expect(pitchClass('D')).toBe(2);
    expect(pitchClass('E')).toBe(4);
    expect(pitchClass('F')).toBe(5);
    expect(pitchClass('G')).toBe(7);
    expect(pitchClass('A')).toBe(9);
    expect(pitchClass('B')).toBe(11);
  });

  it('resolves flats to correct index', () => {
    expect(pitchClass('Bb')).toBe(10);
    expect(pitchClass('Eb')).toBe(3);
  });
});

describe('noteToMidi', () => {
  it('converts C4 to 60 (middle C)', () => {
    expect(noteToMidi('C', 4)).toBe(60);
  });

  it('converts A4 to 69', () => {
    expect(noteToMidi('A', 4)).toBe(69);
  });

  it('handles octave -1 (lowest MIDI)', () => {
    expect(noteToMidi('C', -1)).toBe(0);
  });
});

describe('midiToNote', () => {
  it('converts 60 back to C4', () => {
    expect(midiToNote(60)).toEqual({ name: 'C', octave: 4 });
  });

  it('converts 69 back to A4', () => {
    expect(midiToNote(69)).toEqual({ name: 'A', octave: 4 });
  });

  it('roundtrips with noteToMidi', () => {
    for (const name of ['C', 'D', 'E', 'F', 'G', 'A', 'B']) {
      for (const octave of [0, 3, 4, 7]) {
        const midi = noteToMidi(name, octave);
        const result = midiToNote(midi);
        expect(result.name).toBe(name);
        expect(result.octave).toBe(octave);
      }
    }
  });
});

// ── Validation ──────────────────────────────────────────────

describe('isValidMidiPitch', () => {
  it('accepts valid pitches', () => {
    expect(isValidMidiPitch(0)).toBe(true);
    expect(isValidMidiPitch(60)).toBe(true);
    expect(isValidMidiPitch(127)).toBe(true);
  });

  it('rejects out-of-range pitches', () => {
    expect(isValidMidiPitch(-1)).toBe(false);
    expect(isValidMidiPitch(128)).toBe(false);
  });

  it('rejects non-integers', () => {
    expect(isValidMidiPitch(60.5)).toBe(false);
  });
});

describe('isValidVelocity', () => {
  it('accepts boundary values', () => {
    expect(isValidVelocity(0)).toBe(true);
    expect(isValidVelocity(127)).toBe(true);
  });

  it('rejects out-of-range', () => {
    expect(isValidVelocity(-1)).toBe(false);
    expect(isValidVelocity(128)).toBe(false);
  });
});

describe('isValidTempo', () => {
  it('accepts valid tempos', () => {
    expect(isValidTempo(20)).toBe(true);
    expect(isValidTempo(120)).toBe(true);
    expect(isValidTempo(300)).toBe(true);
  });

  it('rejects out-of-range tempos', () => {
    expect(isValidTempo(19)).toBe(false);
    expect(isValidTempo(301)).toBe(false);
  });
});

describe('isValidDuration', () => {
  it('accepts valid durations', () => {
    expect(isValidDuration(0.25)).toBe(true);
    expect(isValidDuration(1)).toBe(true);
    expect(isValidDuration(64)).toBe(true);
  });

  it('rejects zero or negative', () => {
    expect(isValidDuration(0)).toBe(false);
    expect(isValidDuration(-1)).toBe(false);
  });

  it('rejects too long', () => {
    expect(isValidDuration(65)).toBe(false);
  });
});

// ── Scale & Chord ──────────────────────────────────────────

describe('getScalePitches', () => {
  it('returns C major scale at octave 4', () => {
    const pitches = getScalePitches('C', 'major', 4);
    expect(pitches).toEqual([60, 62, 64, 65, 67, 69, 71]);
  });

  it('returns A minor scale at octave 4', () => {
    const pitches = getScalePitches('A', 'minor', 4);
    // A4=69, B4=71, C5=72, D5=74, E5=76, F5=77, G5=79
    expect(pitches).toEqual([69, 71, 72, 74, 76, 77, 79]);
  });

  it('returns pentatonic scales with 5 notes', () => {
    expect(getScalePitches('C', 'pentatonicMajor', 4)).toHaveLength(5);
    expect(getScalePitches('C', 'pentatonicMinor', 4)).toHaveLength(5);
  });

  it('returns blues scale with 6 notes', () => {
    expect(getScalePitches('C', 'blues', 4)).toHaveLength(6);
  });

  it('falls back to major for unknown mode', () => {
    expect(getScalePitches('C', 'nonexistent', 4)).toEqual(getScalePitches('C', 'major', 4));
  });
});

describe('getChordPitches', () => {
  it('returns C major triad', () => {
    expect(getChordPitches('C', 'major', 4)).toEqual([60, 64, 67]);
  });

  it('returns A minor triad', () => {
    expect(getChordPitches('A', 'minor', 4)).toEqual([69, 72, 76]);
  });

  it('returns dominant7 with 4 notes', () => {
    expect(getChordPitches('G', 'dominant7', 4)).toHaveLength(4);
  });

  it('returns diminished triad', () => {
    // B diminished: B(71), D(74), F(77)
    expect(getChordPitches('B', 'diminished', 4)).toEqual([71, 74, 77]);
  });
});

describe('resolveRomanNumeral', () => {
  const cMajor: KeySignature = { root: 'C', mode: 'major' };

  it('resolves I in C major to C major', () => {
    const result = resolveRomanNumeral('I', cMajor);
    expect(result.root).toBe('C');
    expect(result.quality).toBe('major');
  });

  it('resolves V in C major to G major', () => {
    const result = resolveRomanNumeral('V', cMajor);
    expect(result.root).toBe('G');
    expect(result.quality).toBe('major');
  });

  it('resolves ii in C major to D minor', () => {
    const result = resolveRomanNumeral('ii', cMajor);
    expect(result.root).toBe('D');
    expect(result.quality).toBe('minor');
  });

  it('resolves vii in C major to B diminished', () => {
    const result = resolveRomanNumeral('vii', cMajor);
    expect(result.root).toBe('B');
    expect(result.quality).toBe('diminished');
  });

  it('throws on invalid numeral', () => {
    expect(() => resolveRomanNumeral('VIII' as any, cMajor)).toThrow('Invalid Roman numeral');
  });
});

describe('resolveChord', () => {
  const key: KeySignature = { root: 'C', mode: 'major' };

  it('resolves a string Roman numeral', () => {
    const result = resolveChord('IV', key);
    expect(result.root).toBe('F');
    expect(result.quality).toBe('major');
  });

  it('passes through a ChordSpec object', () => {
    const spec = { root: 'D', quality: 'minor' as const };
    expect(resolveChord(spec, key)).toBe(spec);
  });
});

// ── Motif & Energy ──────────────────────────────────────────

describe('applyMotifVariation', () => {
  const motif: Motif = {
    id: 'test',
    name: 'Test Motif',
    intervals: [0, 2, 4, 7],
    rhythm: [0.5, 0.5, 0.25, 0.75],
    character: 'main-theme',
  };

  it('exact variation preserves intervals and rhythm', () => {
    const result = applyMotifVariation(motif, 'exact', 60);
    expect(result).toEqual([
      { pitch: 60, duration: 0.5 },
      { pitch: 62, duration: 0.5 },
      { pitch: 64, duration: 0.25 },
      { pitch: 67, duration: 0.75 },
    ]);
  });

  it('retrograde reverses both intervals and rhythm', () => {
    const result = applyMotifVariation(motif, 'retrograde', 60);
    expect(result[0].pitch).toBe(60 + 7);
    expect(result[3].pitch).toBe(60 + 0);
    expect(result[0].duration).toBe(0.75);
    expect(result[3].duration).toBe(0.5);
  });

  it('inverted negates intervals', () => {
    const result = applyMotifVariation(motif, 'inverted', 60);
    expect(result[0].pitch).toBe(60); // 60 + -0 = 60
    expect(result[1].pitch).toBe(58); // 60 + -2 = 58
    expect(result[2].pitch).toBe(56); // 60 + -4 = 56
    expect(result[3].pitch).toBe(53); // 60 + -7 = 53
  });

  it('augmented doubles rhythm durations', () => {
    const result = applyMotifVariation(motif, 'augmented', 60);
    expect(result.map(n => n.duration)).toEqual([1, 1, 0.5, 1.5]);
    expect(result.map(n => n.pitch)).toEqual([60, 62, 64, 67]);
  });

  it('diminished halves rhythm durations', () => {
    const result = applyMotifVariation(motif, 'diminished', 60);
    expect(result.map(n => n.duration)).toEqual([0.25, 0.25, 0.125, 0.375]);
  });

  it('clamps pitch to 0-127 range', () => {
    const result = applyMotifVariation(motif, 'inverted', 3);
    expect(result.every(n => n.pitch >= 0 && n.pitch <= 127)).toBe(true);
  });
});

describe('getEnergyAtBeat', () => {
  const curve: EnergyPoint[] = [
    { beat: 1, energy: 0.2, curve: 'linear' },
    { beat: 17, energy: 0.8, curve: 'linear' },
    { beat: 33, energy: 0.4, curve: 'linear' },
  ];

  it('returns first point energy before first beat', () => {
    expect(getEnergyAtBeat(curve, 0)).toBe(0.2);
  });

  it('interpolates at exactly the first keyframe beat (Bug #8 regression)', () => {
    // beat === curve[0].beat should NOT short-circuit to first energy.
    // With two points at beat 1 (energy 0.2) and beat 17 (energy 0.8),
    // beat 1 is at lo=0 with t=0, so it should still be 0.2 — but via interpolation path.
    // The key test is a 3-point curve where the first beat IS a segment boundary.
    const threePointCurve: EnergyPoint[] = [
      { beat: 1, energy: 0.0, curve: 'linear' },
      { beat: 5, energy: 1.0, curve: 'linear' },
      { beat: 10, energy: 0.5, curve: 'linear' },
    ];
    // At beat 1, it should enter the interpolation path (not short-circuit)
    // Since t=0 between points 0 and 1, result is still 0.0
    expect(getEnergyAtBeat(threePointCurve, 1)).toBe(0.0);
    // At beat 5, it should be 1.0 (the second point)
    expect(getEnergyAtBeat(threePointCurve, 5)).toBeCloseTo(1.0, 5);
    // The original bug: beat <= curve[0].beat would return curve[0].energy
    // even when beat === curve[0].beat and should interpolate
  });

  it('returns last point energy at/after last beat', () => {
    expect(getEnergyAtBeat(curve, 33)).toBe(0.4);
    expect(getEnergyAtBeat(curve, 100)).toBe(0.4);
  });

  it('interpolates linearly between points', () => {
    const midBeat = 9; // midpoint of 1-17
    const result = getEnergyAtBeat(curve, midBeat);
    expect(result).toBeCloseTo(0.5, 1);
  });

  it('returns 0 for empty curve', () => {
    expect(getEnergyAtBeat([], 5)).toBe(0);
  });

  it('handles step interpolation', () => {
    const stepCurve: EnergyPoint[] = [
      { beat: 1, energy: 0.2, curve: 'step' },
      { beat: 10, energy: 0.8, curve: 'step' },
    ];
    expect(getEnergyAtBeat(stepCurve, 5)).toBe(0.2);
  });

  it('handles smooth interpolation', () => {
    const smoothCurve: EnergyPoint[] = [
      { beat: 1, energy: 0.0, curve: 'smooth' },
      { beat: 11, energy: 1.0, curve: 'smooth' },
    ];
    const mid = getEnergyAtBeat(smoothCurve, 6);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
  });
});

// ── Voicing & Harmony ──────────────────────────────────────

describe('generateVoicing', () => {
  const key: KeySignature = { root: 'C', mode: 'major' };

  it('generates close voicing within an octave', () => {
    const pitches = generateVoicing(key, { voicingType: 'close', chord: 'I' });
    expect(pitches).toHaveLength(3);
    const range = Math.max(...pitches) - Math.min(...pitches);
    expect(range).toBeLessThanOrEqual(12);
  });

  it('generates open voicing spread wider', () => {
    const pitches = generateVoicing(key, { voicingType: 'open', chord: 'I' });
    expect(pitches).toHaveLength(3);
    const range = Math.max(...pitches) - Math.min(...pitches);
    expect(range).toBeGreaterThan(7);
  });

  it('generates shell voicing with fewer notes', () => {
    const pitches = generateVoicing(key, { voicingType: 'shell', chord: 'I' });
    expect(pitches.length).toBeLessThanOrEqual(3);
  });

  it('generates drop-2 voicing', () => {
    const pitches = generateVoicing(key, {
      voicingType: 'drop-2',
      chord: { root: 'C', quality: 'major7' },
    });
    expect(pitches).toHaveLength(4);
    // Should be sorted ascending
    expect(pitches).toEqual([...pitches].sort((a, b) => a - b));
  });

  it('all pitches in valid MIDI range', () => {
    for (const vt of ['close', 'open', 'drop-2', 'drop-3', 'spread', 'shell'] as const) {
      const pitches = generateVoicing(key, { voicingType: vt, chord: 'I' });
      expect(pitches.every(p => p >= 0 && p <= 127)).toBe(true);
    }
  });
});

describe('analyzeHarmony', () => {
  const key: KeySignature = { root: 'C', mode: 'major' };

  it('returns empty results for no notes', () => {
    const result = analyzeHarmony([], key);
    expect(result.detectedChords).toEqual([]);
    expect(result.cadences).toEqual([]);
    expect(result.tensionCurve).toEqual([]);
  });

  it('detects a C major chord', () => {
    const notes: Note[] = [
      { pitch: 60, startBeat: 1, duration: 1, velocity: 80, trackId: 't1' },
      { pitch: 64, startBeat: 1, duration: 1, velocity: 80, trackId: 't1' },
      { pitch: 67, startBeat: 1, duration: 1, velocity: 80, trackId: 't1' },
    ];
    const result = analyzeHarmony(notes, key);
    expect(result.detectedChords.length).toBeGreaterThanOrEqual(1);
    expect(result.detectedChords[0].quality).toBe('major');
  });

  it('computes a tension curve', () => {
    const notes: Note[] = [
      { pitch: 60, startBeat: 1, duration: 1, velocity: 80, trackId: 't1' },
      { pitch: 64, startBeat: 1, duration: 1, velocity: 80, trackId: 't1' },
      { pitch: 67, startBeat: 1, duration: 1, velocity: 80, trackId: 't1' },
    ];
    const result = analyzeHarmony(notes, key);
    expect(result.tensionCurve.length).toBeGreaterThanOrEqual(1);
    // All in-scale notes → tension should be 0
    expect(result.tensionCurve[0].tension).toBe(0);
  });
});

// ── Melodic Generation ──────────────────────────────────────

describe('generateMelody', () => {
  const key: KeySignature = { root: 'C', mode: 'major' };

  it('generates notes within the specified beat range', () => {
    const notes = generateMelody(key, {
      contour: 'arch',
      startBeat: 1,
      beats: 8,
      rhythmDensity: 'moderate',
    });
    expect(notes.length).toBeGreaterThan(0);
    for (const note of notes) {
      expect(note.startBeat).toBeGreaterThanOrEqual(1);
      expect(note.startBeat).toBeLessThan(9);
    }
  });

  it('generates notes with valid MIDI pitches', () => {
    const notes = generateMelody(key, {
      contour: 'ascending',
      startBeat: 1,
      beats: 16,
    });
    for (const note of notes) {
      expect(note.pitch).toBeGreaterThanOrEqual(0);
      expect(note.pitch).toBeLessThanOrEqual(127);
    }
  });

  it('generates notes with valid velocities', () => {
    const notes = generateMelody(key, {
      contour: 'wave',
      startBeat: 1,
      beats: 8,
    });
    for (const note of notes) {
      expect(note.velocity).toBeGreaterThanOrEqual(1);
      expect(note.velocity).toBeLessThanOrEqual(127);
    }
  });

  it('respects different contour shapes', () => {
    const contours = ['arch', 'ascending', 'descending', 'wave', 'plateau', 'valley', 'random'] as const;
    for (const contour of contours) {
      const notes = generateMelody(key, { contour, startBeat: 1, beats: 8 });
      expect(notes.length).toBeGreaterThan(0);
    }
  });
});

describe('generateBassLine', () => {
  const key: KeySignature = { root: 'C', mode: 'major' };
  const harmonicRhythm: HarmonicEvent[] = [
    { chord: 'I', startBeat: 1, duration: 4 },
    { chord: 'V', startBeat: 5, duration: 4 },
  ];

  it('generates notes for each bass style', () => {
    const styles = ['walking', 'root-fifth', 'arpeggio', 'pedal', 'octave'] as const;
    for (const style of styles) {
      const notes = generateBassLine(key, harmonicRhythm, {
        style,
        startBeat: 1,
        beats: 8,
      });
      expect(notes.length).toBeGreaterThan(0);
    }
  });

  it('generates notes within the beat range', () => {
    const notes = generateBassLine(key, harmonicRhythm, {
      style: 'walking',
      startBeat: 1,
      beats: 8,
    });
    for (const note of notes) {
      expect(note.startBeat).toBeGreaterThanOrEqual(1);
      expect(note.startBeat).toBeLessThan(9);
    }
  });
});

describe('generateCountermelody', () => {
  const key: KeySignature = { root: 'C', mode: 'major' };
  const sourceNotes: Note[] = [
    { pitch: 60, startBeat: 1, duration: 1, velocity: 80, trackId: 't1' },
    { pitch: 64, startBeat: 2, duration: 1, velocity: 80, trackId: 't1' },
    { pitch: 67, startBeat: 3, duration: 1, velocity: 80, trackId: 't1' },
    { pitch: 72, startBeat: 4, duration: 1, velocity: 80, trackId: 't1' },
  ];

  it('generates countermelody for each technique', () => {
    const techniques = ['contrary-motion', 'oblique', 'rhythmic-complement', 'imitation'] as const;
    for (const technique of techniques) {
      const notes = generateCountermelody(sourceNotes, key, {
        technique,
        sourceTrackId: 't1',
        startBeat: 1,
        beats: 8, // enough room for gaps (rhythmic-complement) and delays (imitation)
      });
      expect(notes.length).toBeGreaterThan(0);
    }
  });
});

// ── Rhythmic Generation ──────────────────────────────────────

describe('generateDrumPattern', () => {
  it('generates notes for each genre preset', () => {
    const genres = ['rock', 'jazz', 'funk', 'latin', 'electronic', 'hip-hop', 'reggae', 'bossa-nova', 'halftime'] as const;
    for (const genre of genres) {
      const notes = generateDrumPattern({
        genre,
        startBeat: 1,
        beats: 8,
      });
      expect(notes.length).toBeGreaterThan(0);
    }
  });

  it('respects beat range', () => {
    const notes = generateDrumPattern({
      genre: 'rock',
      startBeat: 5,
      beats: 4,
    });
    for (const note of notes) {
      expect(note.startBeat).toBeGreaterThanOrEqual(5);
      expect(note.startBeat).toBeLessThan(9);
    }
  });

  it('generates more notes at higher energy', () => {
    const lowEnergy = generateDrumPattern({ genre: 'rock', startBeat: 1, beats: 16, energy: 0.1 });
    const highEnergy = generateDrumPattern({ genre: 'rock', startBeat: 1, beats: 16, energy: 0.9 });
    expect(highEnergy.length).toBeGreaterThanOrEqual(lowEnergy.length);
  });
});

describe('applyGroove', () => {
  const notes: Note[] = [
    { pitch: 60, startBeat: 1, duration: 0.5, velocity: 80, trackId: 't1' },
    { pitch: 62, startBeat: 1.5, duration: 0.5, velocity: 80, trackId: 't1' },
    { pitch: 64, startBeat: 2, duration: 0.5, velocity: 80, trackId: 't1' },
    { pitch: 65, startBeat: 2.5, duration: 0.5, velocity: 80, trackId: 't1' },
  ];

  it('applies swing without error', () => {
    const result = applyGroove(notes, { swing: 50 });
    expect(result).toHaveLength(notes.length);
  });

  it('moves offbeats when swing is applied', () => {
    const result = applyGroove(notes, { swing: 100 });
    // Offbeat notes (at 1.5, 2.5) should be shifted later
    const offbeatNote = result.find(n => Math.abs(n.startBeat - 1.5) < 0.5 && n.pitch === 62);
    expect(offbeatNote).toBeDefined();
    if (offbeatNote) {
      expect(offbeatNote.startBeat).toBeGreaterThanOrEqual(1.5);
    }
  });

  it('no swing = no change to downbeats', () => {
    const result = applyGroove(notes, { swing: 0 });
    const downbeat = result.find(n => n.pitch === 60);
    expect(downbeat?.startBeat).toBe(1);
  });
});

describe('generateFill', () => {
  it('generates notes for each fill type', () => {
    const types = ['crash', 'snare-roll', 'tom-cascade', 'buildup', 'breakdown'] as const;
    for (const type of types) {
      const notes = generateFill({ type, startBeat: 1, beats: 2 });
      expect(notes.length).toBeGreaterThan(0);
    }
  });

  it('respects beat range', () => {
    const notes = generateFill({ type: 'snare-roll', startBeat: 9, beats: 2 });
    for (const note of notes) {
      expect(note.startBeat).toBeGreaterThanOrEqual(9);
      expect(note.startBeat).toBeLessThan(11);
    }
  });
});

// ── Tension & Intent ──────────────────────────────────────

describe('calculateTension', () => {
  const cMajor: KeySignature = { root: 'C', mode: 'major' };

  it('returns 0 for tonic (I)', () => {
    expect(calculateTension('I', cMajor)).toBe(0);
  });

  it('returns high tension for dominant (V)', () => {
    expect(calculateTension('V', cMajor)).toBeGreaterThanOrEqual(0.7);
  });

  it('returns very high tension for vii (leading tone)', () => {
    const tension = calculateTension('vii', cMajor);
    expect(tension).toBeGreaterThanOrEqual(0.9);
  });

  it('returns value between 0 and 1', () => {
    const numerals = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'] as const;
    for (const n of numerals) {
      const t = calculateTension(n, cMajor);
      expect(t).toBeGreaterThanOrEqual(0);
      expect(t).toBeLessThanOrEqual(1);
    }
  });

  it('increases tension for dominant7 quality', () => {
    const major = calculateTension({ root: 'G', quality: 'major' }, cMajor);
    const dom7 = calculateTension({ root: 'G', quality: 'dominant7' }, cMajor);
    expect(dom7).toBeGreaterThan(major);
  });

  it('high tension for diminished chords', () => {
    expect(calculateTension({ root: 'B', quality: 'diminished' }, cMajor)).toBeGreaterThanOrEqual(0.9);
  });
});

describe('getIntentParams', () => {
  const allIntents: EmotionalIntent[] = [
    'yearning', 'triumphant', 'melancholy', 'playful',
    'mysterious', 'resolving', 'building', 'serene',
    'urgent', 'contemplative',
  ];

  it('returns params for all 10 intents', () => {
    for (const intent of allIntents) {
      const params = getIntentParams(intent);
      expect(params).toHaveProperty('contour');
      expect(params).toHaveProperty('rhythmDensity');
      expect(params).toHaveProperty('intervalBias');
      expect(params).toHaveProperty('velocityCurve');
      expect(params).toHaveProperty('articulationBias');
      expect(params).toHaveProperty('chromaticism');
    }
  });

  it('yearning uses ascending contour and legato', () => {
    const params = getIntentParams('yearning');
    expect(params.contour).toBe('ascending');
    expect(params.articulationBias).toBe('legato');
  });

  it('playful uses wave contour and staccato', () => {
    const params = getIntentParams('playful');
    expect(params.contour).toBe('wave');
    expect(params.articulationBias).toBe('staccato');
  });

  it('chromaticism is between 0 and 1', () => {
    for (const intent of allIntents) {
      const params = getIntentParams(intent);
      expect(params.chromaticism).toBeGreaterThanOrEqual(0);
      expect(params.chromaticism).toBeLessThanOrEqual(1);
    }
  });
});

// ── Arrangement & Texture ──────────────────────────────────

describe('suggestArrangement', () => {
  it('returns valid structure for known genres', () => {
    const genres = ['jazz', 'electronic', 'ambient', 'rock', 'classical', 'hip-hop', 'world'];
    for (const genre of genres) {
      const result = suggestArrangement(genre, 128, 'energetic');
      expect(result.instruments.length).toBeGreaterThan(0);
      expect(result.sections.length).toBeGreaterThan(0);
      expect(result.tempo).toBeGreaterThan(0);
      expect(result.key).toHaveProperty('root');
      expect(result.key).toHaveProperty('mode');
    }
  });

  it('adjusts tempo for energetic mood', () => {
    const calm = suggestArrangement('jazz', 128, 'calm');
    const energetic = suggestArrangement('jazz', 128, 'energetic');
    expect(energetic.tempo).toBeGreaterThan(calm.tempo);
  });

  it('falls back to defaults for unknown genre', () => {
    const result = suggestArrangement('polka', 64, 'happy');
    expect(result.instruments.length).toBeGreaterThan(0);
    expect(result.sections.length).toBeGreaterThan(0);
  });
});

describe('generateTexture', () => {
  const key: KeySignature = { root: 'C', mode: 'major' };
  const harmonic: HarmonicEvent[] = [
    { chord: 'I', startBeat: 1, duration: 8 },
  ];

  it('generates notes for each texture type', () => {
    const types = ['pad-sustain', 'drone', 'shimmer', 'evolving-chord', 'granular'] as const;
    for (const type of types) {
      const notes = generateTexture(key, harmonic, {
        type,
        startBeat: 1,
        beats: 8,
      });
      expect(notes.length).toBeGreaterThan(0);
    }
  });

  it('all notes have valid MIDI pitches', () => {
    const notes = generateTexture(key, harmonic, {
      type: 'shimmer',
      startBeat: 1,
      beats: 16,
      density: 0.8,
    });
    for (const note of notes) {
      expect(note.pitch).toBeGreaterThanOrEqual(0);
      expect(note.pitch).toBeLessThanOrEqual(127);
    }
  });
});

// ── Phrase Evaluation (Bug #9) ──────────────────────────────

describe('getPhraseAtBeat', () => {
  const phrases: PhraseSpec[] = [
    { id: 'p1', startBeat: 1, endBeat: 5, intent: 'yearning', tensionArc: [0.2, 0.8] },
    { id: 'p2', startBeat: 9, endBeat: 17, intent: 'triumphant', tensionArc: [0.5, 1.0] },
    { id: 'p3', startBeat: 17, endBeat: 21, intent: 'resolving', tensionArc: [0.8, 0.1] },
  ];

  it('returns the phrase containing the beat', () => {
    expect(getPhraseAtBeat(phrases, 3)?.id).toBe('p1');
    expect(getPhraseAtBeat(phrases, 12)?.id).toBe('p2');
  });

  it('includes startBeat (closed start)', () => {
    expect(getPhraseAtBeat(phrases, 1)?.id).toBe('p1');
    expect(getPhraseAtBeat(phrases, 9)?.id).toBe('p2');
  });

  it('excludes endBeat (open end)', () => {
    expect(getPhraseAtBeat(phrases, 5)?.id).not.toBe('p1');
    // endBeat 5 is not in p1, and not in p2 (starts at 9), so null
    expect(getPhraseAtBeat(phrases, 5)).toBeNull();
  });

  it('returns null for beat outside all phrases', () => {
    expect(getPhraseAtBeat(phrases, 0)).toBeNull();
    expect(getPhraseAtBeat(phrases, 6)).toBeNull();
    expect(getPhraseAtBeat(phrases, 100)).toBeNull();
  });

  it('returns null for empty phrases array', () => {
    expect(getPhraseAtBeat([], 5)).toBeNull();
  });

  it('returns the first matching phrase for overlapping phrases', () => {
    const overlapping: PhraseSpec[] = [
      { id: 'a', startBeat: 1, endBeat: 10, intent: 'yearning', tensionArc: [0, 1] },
      { id: 'b', startBeat: 5, endBeat: 15, intent: 'playful', tensionArc: [0.5, 0.5] },
    ];
    // Beat 7 is in both; should return first match
    expect(getPhraseAtBeat(overlapping, 7)?.id).toBe('a');
  });

  it('handles adjacent phrases correctly', () => {
    // p2 ends at 17, p3 starts at 17
    expect(getPhraseAtBeat(phrases, 16.99)?.id).toBe('p2');
    expect(getPhraseAtBeat(phrases, 17)?.id).toBe('p3');
  });
});

describe('getTensionAtBeat', () => {
  const phrases: PhraseSpec[] = [
    { id: 'p1', startBeat: 1, endBeat: 5, intent: 'building', tensionArc: [0.0, 1.0] },
    { id: 'p2', startBeat: 10, endBeat: 14, intent: 'resolving', tensionArc: [0.8, 0.2] },
  ];

  it('returns 0 when no phrase is active', () => {
    expect(getTensionAtBeat(phrases, 0)).toBe(0);
    expect(getTensionAtBeat(phrases, 7)).toBe(0);
    expect(getTensionAtBeat(phrases, 20)).toBe(0);
  });

  it('returns start tension at phrase start', () => {
    expect(getTensionAtBeat(phrases, 1)).toBeCloseTo(0.0, 5);
    expect(getTensionAtBeat(phrases, 10)).toBeCloseTo(0.8, 5);
  });

  it('linearly interpolates tension within a phrase', () => {
    // p1: beat 1 to 5, tension 0.0 to 1.0
    // At beat 3 (midpoint): t = (3-1)/(5-1) = 0.5 → 0.5
    expect(getTensionAtBeat(phrases, 3)).toBeCloseTo(0.5, 5);
  });

  it('interpolates decreasing tension', () => {
    // p2: beat 10 to 14, tension 0.8 to 0.2
    // At beat 12 (midpoint): t = (12-10)/(14-10) = 0.5 → 0.8 + (0.2-0.8)*0.5 = 0.5
    expect(getTensionAtBeat(phrases, 12)).toBeCloseTo(0.5, 5);
  });

  it('approaches end tension near phrase end', () => {
    // p1: just before endBeat 5: t ≈ 1.0 → tension ≈ 1.0
    expect(getTensionAtBeat(phrases, 4.99)).toBeCloseTo(1.0, 1);
  });

  it('returns 0 for empty phrases array', () => {
    expect(getTensionAtBeat([], 5)).toBe(0);
  });

  it('handles single-beat phrase (zero span)', () => {
    const singleBeat: PhraseSpec[] = [
      { id: 's1', startBeat: 5, endBeat: 5, intent: 'serene', tensionArc: [0.3, 0.9] },
    ];
    // A zero-span phrase never matches (beat >= start && beat < end is impossible when start == end)
    expect(getTensionAtBeat(singleBeat, 5)).toBe(0);
  });

  it('handles very short phrase', () => {
    const shortPhrase: PhraseSpec[] = [
      { id: 'short', startBeat: 5, endBeat: 5.01, intent: 'urgent', tensionArc: [0.0, 1.0] },
    ];
    expect(getTensionAtBeat(shortPhrase, 5)).toBeCloseTo(0.0, 1);
    expect(getTensionAtBeat(shortPhrase, 5.005)).toBeCloseTo(0.5, 1);
  });
});
