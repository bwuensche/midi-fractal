import * as Tone from 'tone';
import type { InstrumentType } from '../types';

export type DrumKit = {
  noise: Tone.NoiseSynth;
  membrane: Tone.MembraneSynth;
};

export type Instrument = Tone.PolySynth | DrumKit;

export function createInstruments(): Map<InstrumentType, Instrument> {
  const instruments = new Map<InstrumentType, Instrument>();

  // Piano: triangle wave
  instruments.set(
    'piano',
    new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0.3, sustain: 0.3, release: 0.8 },
    }).toDestination()
  );

  // Strings: sawtooth with slow attack/release
  instruments.set(
    'strings',
    new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.4, decay: 0.2, sustain: 0.6, release: 1.2 },
    }).toDestination()
  );

  // Bass: square wave, lower volume
  instruments.set(
    'bass',
    new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'square' },
      envelope: { attack: 0.02, decay: 0.2, sustain: 0.5, release: 0.4 },
    }).toDestination()
  );

  // Synth: fat sawtooth
  instruments.set(
    'synth',
    new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth' as Tone.ToneOscillatorType },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.4, release: 0.6 },
    }).toDestination()
  );

  // Drums: noise + membrane
  instruments.set('drums', {
    noise: new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0 },
    }).toDestination(),
    membrane: new Tone.MembraneSynth({
      pitchDecay: 0.05,
      octaves: 4,
      envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 },
    }).toDestination(),
  });

  return instruments;
}

export function isDrumKit(inst: Instrument): inst is DrumKit {
  return 'noise' in inst && 'membrane' in inst;
}
