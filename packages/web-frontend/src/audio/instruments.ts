import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import type { EffectsManager } from './effects';

export type DrumKit = {
  noise: Tone.NoiseSynth;
  membrane: Tone.MembraneSynth;
};

export type Instrument = Tone.PolySynth | DrumKit;

export function createInstruments(effects?: EffectsManager, trackIds?: Map<InstrumentType, string>): Map<InstrumentType, Instrument> {
  const instruments = new Map<InstrumentType, Instrument>();

  // Piano: triangle wave
  const piano = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.01, decay: 0.3, sustain: 0.3, release: 0.8 },
  });
  instruments.set('piano', piano);

  // Strings: sawtooth with slow attack/release
  const strings = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.4, decay: 0.2, sustain: 0.6, release: 1.2 },
  });
  instruments.set('strings', strings);

  // Bass: square wave, lower volume
  const bass = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'square' },
    envelope: { attack: 0.02, decay: 0.2, sustain: 0.5, release: 0.4 },
  });
  instruments.set('bass', bass);

  // Synth: fat sawtooth
  const synth = new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth' as Tone.ToneOscillatorType },
    envelope: { attack: 0.05, decay: 0.2, sustain: 0.4, release: 0.6 },
  });
  instruments.set('synth', synth);

  // Drums: noise + membrane
  const drums: DrumKit = {
    noise: new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0 },
    }),
    membrane: new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 },
    }),
  };
  instruments.set('drums', drums);

  // Route through effects chain or direct to destination
  if (effects && trackIds) {
    for (const [type, instrument] of instruments) {
      const trackId = trackIds.get(type);
      if (trackId) {
        effects.connectInstrument(instrument, type, trackId);
      }
    }
  } else {
    // Fallback: direct to destination
    for (const [, instrument] of instruments) {
      if (isDrumKit(instrument)) {
        instrument.noise.toDestination();
        instrument.membrane.toDestination();
      } else {
        instrument.toDestination();
      }
    }
  }

  return instruments;
}

export function isDrumKit(inst: Instrument): inst is DrumKit {
  return 'noise' in inst && 'membrane' in inst;
}
