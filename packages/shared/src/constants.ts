// ── MIDI Note Names ─────────────────────────────────────────

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export const FLAT_TO_SHARP: Record<string, string> = {
  'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#',
};

// ── MIDI Pitch Ranges ───────────────────────────────────────

export const MIDI_MIN = 0;
export const MIDI_MAX = 127;
// ── GM Drum Map (Channel 10) ────────────────────────────────

export const GM_DRUMS = {
  KICK: 36,
  KICK_2: 35,
  SNARE: 38,
  SNARE_ELECTRIC: 40,
  SIDE_STICK: 37,
  CLAP: 39,
  CLOSED_HIHAT: 42,
  OPEN_HIHAT: 46,
  PEDAL_HIHAT: 44,
  CRASH_1: 49,
  CRASH_2: 57,
  RIDE: 51,
  RIDE_BELL: 53,
  LOW_TOM: 45,
  MID_TOM: 47,
  HIGH_TOM: 50,
  FLOOR_TOM: 41,
  TAMBOURINE: 54,
  COWBELL: 56,
} as const;

// ── Tempo Limits ────────────────────────────────────────────

export const TEMPO_MIN = 20;
export const TEMPO_MAX = 300;

// ── Default Composition ─────────────────────────────────────

export const DEFAULT_VELOCITY = 80;
export const DEFAULT_OCTAVE = 4;

// ── Instrument Types (canonical ordered list) ────────────────

import type { InstrumentType, VisualizationType } from './types.js';

export const INSTRUMENT_TYPES: readonly InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
] as const;

// ── Visualization Modes (canonical ordered list) ─────────────

export const VISUALIZATION_TYPES: readonly VisualizationType[] = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
] as const;
