import type { InstrumentType } from '../types';

/**
 * Sample definition for an instrument.
 * `baseUrl` is the CDN/local path prefix.
 * `notes` maps note names to relative file paths.
 * `volume` is an optional dB offset applied to the sampler.
 */
export interface SampleDefinition {
  baseUrl: string;
  notes: Record<string, string>;
  volume?: number;
}

/**
 * Instruments that should use real samples when available.
 * Intentionally electronic instruments (synth, lead, pad, supersaw, wobble, subbass, bass, organ, bells, noise, rain, wind, ocean)
 * are NOT included — they sound better as synthesis.
 */
export const SAMPLE_DEFINITIONS: Partial<Record<InstrumentType, SampleDefinition>> = {
  // ── Tier 1: Biggest quality gap ──────────────────────────────

  piano: {
    baseUrl: 'https://tonejs.github.io/audio/salamander/',
    notes: {
      'A0': 'A0.mp3',
      'C1': 'C1.mp3',
      'D#1': 'Ds1.mp3',
      'F#1': 'Fs1.mp3',
      'A1': 'A1.mp3',
      'C2': 'C2.mp3',
      'D#2': 'Ds2.mp3',
      'F#2': 'Fs2.mp3',
      'A2': 'A2.mp3',
      'C3': 'C3.mp3',
      'D#3': 'Ds3.mp3',
      'F#3': 'Fs3.mp3',
      'A3': 'A3.mp3',
      'C4': 'C4.mp3',
      'D#4': 'Ds4.mp3',
      'F#4': 'Fs4.mp3',
      'A4': 'A4.mp3',
      'C5': 'C5.mp3',
      'D#5': 'Ds5.mp3',
      'F#5': 'Fs5.mp3',
      'A5': 'A5.mp3',
      'C6': 'C6.mp3',
      'D#6': 'Ds6.mp3',
      'F#6': 'Fs6.mp3',
      'A6': 'A6.mp3',
      'C7': 'C7.mp3',
      'D#7': 'Ds7.mp3',
      'F#7': 'Fs7.mp3',
      'A7': 'A7.mp3',
      'C8': 'C8.mp3',
    },
    volume: -3,
  },

  strings: {
    baseUrl: 'https://tonejs.github.io/audio/casio/',
    notes: {
      'C3': '1.mp3',
      'D#3': '2.mp3',
      'F#3': '3.mp3',
      'A3': '4.mp3',
      'C4': '5.mp3',
      'D#4': '6.mp3',
      'F#4': '7.mp3',
      'A4': '8.mp3',
    },
    volume: -6,
  },

  guitar: {
    baseUrl: 'https://tonejs.github.io/audio/guitar-acoustic/',
    notes: {
      'E2': 'E2.mp3',
      'A2': 'A2.mp3',
      'D3': 'D3.mp3',
      'G3': 'G3.mp3',
      'B3': 'B3.mp3',
      'E4': 'E4.mp3',
      'A4': 'A4.mp3',
      'D5': 'D5.mp3',
    },
    volume: -3,
  },

  // ── Tier 2: High impact ──────────────────────────────────────

  rhodes: {
    baseUrl: 'https://tonejs.github.io/audio/casio/',
    notes: {
      'C3': '1.mp3',
      'D#3': '2.mp3',
      'F#3': '3.mp3',
      'A3': '4.mp3',
      'C4': '5.mp3',
      'D#4': '6.mp3',
      'F#4': '7.mp3',
      'A4': '8.mp3',
    },
    volume: -6,
  },

  flute: {
    baseUrl: 'https://tonejs.github.io/audio/berklee/',
    notes: {
      'C4': 'flute-C4.mp3',
      'D4': 'flute-D4.mp3',
      'E4': 'flute-E4.mp3',
      'F4': 'flute-F4.mp3',
      'G4': 'flute-G4.mp3',
      'A4': 'flute-A4.mp3',
      'B4': 'flute-B4.mp3',
      'C5': 'flute-C5.mp3',
    },
    volume: -6,
  },

  cello: {
    baseUrl: 'https://tonejs.github.io/audio/berklee/',
    notes: {
      'C2': 'cello-C2.mp3',
      'E2': 'cello-E2.mp3',
      'G#2': 'cello-Gs2.mp3',
      'C3': 'cello-C3.mp3',
      'E3': 'cello-E3.mp3',
      'G#3': 'cello-Gs3.mp3',
      'C4': 'cello-C4.mp3',
      'E4': 'cello-E4.mp3',
    },
    volume: -6,
  },

  drums: {
    baseUrl: '/samples/drums/',
    notes: {
      'C1': 'kick.wav',
      'D1': 'snare.wav',
      'F#1': 'hihat-closed.wav',
      'A#1': 'hihat-open.wav',
      'C#2': 'ride.wav',
      'D#1': 'clap.wav',
    },
    volume: 0,
  },
};

/** Instruments that have sample definitions available */
export const SAMPLED_INSTRUMENTS = Object.keys(SAMPLE_DEFINITIONS) as InstrumentType[];
