// ── MIDI Note Names ─────────────────────────────────────────

export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

// Flat equivalents for display
export const FLAT_NOTE_NAMES: Record<string, string> = {
  'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb',
};

export const SHARP_TO_FLAT: Record<string, string> = {
  'C#': 'Db', 'D#': 'Eb', 'F#': 'Gb', 'G#': 'Ab', 'A#': 'Bb',
};

export const FLAT_TO_SHARP: Record<string, string> = {
  'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#',
};

// ── MIDI Pitch Ranges ───────────────────────────────────────

export const MIDI_MIN = 0;
export const MIDI_MAX = 127;
export const MIDDLE_C = 60;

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
export const DEFAULT_TEMPO = 120;

// ── Circle of Fifths (for color mapping) ────────────────────

export const CIRCLE_OF_FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'] as const;

// ── Default Composition ─────────────────────────────────────

export const DEFAULT_VELOCITY = 80;
export const DEFAULT_OCTAVE = 4;
