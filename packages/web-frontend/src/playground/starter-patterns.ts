import {
  suggestArrangement, generateDrumPattern, generateBassLine,
  generateMelody, generateTexture, resolveRomanNumeral, getChordPitches,
} from '@midi-fractal/shared';
import type {
  InstrumentType, KeySignature, HarmonicEvent, DrumGenre,
} from '@midi-fractal/shared';

/** Instruments categorized by role for generation routing */
const BASS_INSTRUMENTS: InstrumentType[] = ['bass', 'subbass'];
const TEXTURE_INSTRUMENTS: InstrumentType[] = ['pad', 'strings', 'organ', 'choir'];
const DRUM_INSTRUMENTS: InstrumentType[] = ['drums', 'tabla', 'timpani'];

/** Genre-specific instrument selections for the playground (3-4 instruments, loopable) */
const PLAYGROUND_INSTRUMENTS: Record<string, InstrumentType[]> = {
  jazz:       ['piano', 'bass', 'drums', 'woodwind'],
  electronic: ['synth', 'drums', 'bass', 'pad'],
  ambient:    ['pad', 'strings', 'bells', 'flute'],
  rock:       ['guitar', 'bass', 'drums', 'lead'],
  classical:  ['piano', 'strings', 'cello', 'flute'],
  'hip-hop':  ['drums', 'bass', 'synth', 'lead'],
  world:      ['sitar', 'tabla', 'kalimba', 'pad'],
};

/** Drum genre mapping for each playground genre */
const DRUM_GENRE_MAP: Record<string, DrumGenre> = {
  jazz: 'jazz',
  electronic: 'electronic',
  ambient: 'bossa-nova',
  rock: 'rock',
  classical: 'bossa-nova',
  'hip-hop': 'hip-hop',
  world: 'latin',
};

export interface StarterTrack {
  name: string;
  instrument: InstrumentType;
  notes: { pitch: number; startBeat: number; duration: number; velocity: number }[];
}

export interface StarterResult {
  tracks: StarterTrack[];
  tempo: number;
  key: KeySignature;
  theme: string;
  mode: string;
}

function buildDefaultHarmonicRhythm(key: KeySignature, startBeat: number, beats: number): HarmonicEvent[] {
  const numerals = key.mode === 'major'
    ? ['I', 'IV', 'V', 'I'] as const
    : ['i', 'iv', 'v', 'i'] as const;
  const chordDuration = Math.max(1, Math.floor(beats / 4));
  const events: HarmonicEvent[] = [];
  for (let i = 0; i < 4; i++) {
    const sb = startBeat + i * chordDuration;
    if (sb >= startBeat + beats) break;
    const resolved = resolveRomanNumeral(numerals[i], key);
    events.push({
      chord: { root: resolved.root, quality: resolved.quality },
      startBeat: sb,
      duration: chordDuration,
    });
  }
  return events;
}

function generateNotesForInstrument(
  instrument: InstrumentType,
  key: KeySignature,
  harmonicRhythm: HarmonicEvent[],
  startBeat: number,
  beats: number,
  genre: string,
): { pitch: number; startBeat: number; duration: number; velocity: number }[] {
  if (DRUM_INSTRUMENTS.includes(instrument)) {
    const drumGenre = DRUM_GENRE_MAP[genre] ?? 'rock';
    return generateDrumPattern({
      genre: drumGenre,
      startBeat,
      beats,
      energy: 0.6,
      swing: genre === 'jazz' ? 40 : 0,
      fillFrequency: 0,
    });
  }

  if (BASS_INSTRUMENTS.includes(instrument)) {
    return generateBassLine(key, harmonicRhythm, {
      style: 'root-fifth',
      startBeat,
      beats,
      octave: 2,
    });
  }

  if (TEXTURE_INSTRUMENTS.includes(instrument)) {
    return generateTexture(key, harmonicRhythm, {
      type: 'pad-sustain',
      startBeat,
      beats,
      octave: 4,
      density: 0.5,
    });
  }

  // Melodic instruments
  const chordTones = harmonicRhythm.map(h => {
    const resolved = typeof h.chord === 'string'
      ? resolveRomanNumeral(h.chord, key)
      : h.chord;
    return {
      startBeat: h.startBeat,
      pitches: getChordPitches(resolved.root, resolved.quality, 4),
    };
  });

  return generateMelody(key, {
    contour: 'arch',
    startBeat,
    beats,
    rhythmDensity: 'moderate',
    octave: 4,
  }, chordTones);
}

/**
 * Generate a 2-bar loop (8 beats) of starter patterns for a genre.
 * Returns tracks with pre-generated notes ready to send to the server.
 */
export function generateStarterPatterns(genre: string): StarterResult {
  const genreLower = genre.toLowerCase();
  const beats = 8; // 2 bars of 4/4
  const startBeat = 1;

  // Get arrangement metadata (tempo, key, theme, mode)
  const arrangement = suggestArrangement(genreLower, beats, 'neutral');

  // Use playground-specific instrument list (3-4 instruments)
  const instruments = PLAYGROUND_INSTRUMENTS[genreLower] ?? ['piano', 'bass', 'drums'];

  const harmonicRhythm = buildDefaultHarmonicRhythm(arrangement.key, startBeat, beats);

  const tracks: StarterTrack[] = instruments.map(instrument => {
    const name = instrument.charAt(0).toUpperCase() + instrument.slice(1);
    const notes = generateNotesForInstrument(
      instrument, arrangement.key, harmonicRhythm, startBeat, beats, genreLower,
    );
    return { name, instrument, notes };
  });

  return {
    tracks,
    tempo: arrangement.tempo,
    key: arrangement.key,
    theme: arrangement.theme,
    mode: arrangement.visualizationMode,
  };
}
