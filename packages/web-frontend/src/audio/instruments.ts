import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import type { EffectsManager } from './effects';

export type DrumKit = {
  noise: Tone.NoiseSynth;
  membrane: Tone.MembraneSynth;
  metal: Tone.MetalSynth;
};

export type Instrument = Tone.PolySynth | DrumKit | Tone.PluckSynth;

export function createInstruments(effects?: EffectsManager, trackIds?: Map<InstrumentType, string>): Map<InstrumentType, Instrument> {
  const instruments = new Map<InstrumentType, Instrument>();

  // Piano: FM synthesis with warm timbre
  const piano = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2.5,
    modulationIndex: 8,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.5, sustain: 0.2, release: 1.0 },
    modulation: { type: 'triangle' },
    modulationEnvelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.5 },
  });
  instruments.set('piano', piano);

  // Strings: DuoSynth for rich ensemble with two detuned voices
  const strings = new Tone.PolySynth(Tone.DuoSynth, {
    maxPolyphony: 16,
    vibratoAmount: 0.15,
    vibratoRate: 5,
    voice0: {
      oscillator: { type: 'fatsawtooth', spread: 20 },
      envelope: { attack: 0.5, decay: 0.2, sustain: 0.6, release: 1.2 },
    },
    voice1: {
      oscillator: { type: 'fatsawtooth', spread: 20 },
      envelope: { attack: 0.6, decay: 0.2, sustain: 0.6, release: 1.4 },
    },
  });
  instruments.set('strings', strings);

  // Bass: MonoSynth with filter envelope for punchy low-end
  const bass = new Tone.MonoSynth({
    oscillator: { type: 'square' },
    envelope: { attack: 0.02, decay: 0.2, sustain: 0.5, release: 0.4 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.3, baseFrequency: 200, octaves: 2.5 },
  });
  instruments.set('bass', bass as unknown as Instrument);

  // Synth: FM lead with faster modulation
  const synth = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2,
    modulationIndex: 5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.05, decay: 0.2, sustain: 0.4, release: 0.6 },
    modulation: { type: 'square' },
    modulationEnvelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 0.4 },
  });
  instruments.set('synth', synth);

  // Drums: noise + membrane + metal (3-component kit)
  const drums: DrumKit = {
    noise: new Tone.NoiseSynth({
      noise: { type: 'pink' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0 },
    }),
    membrane: new Tone.MembraneSynth({
      pitchDecay: 0.08,
      octaves: 6,
      envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 },
    }),
    metal: new Tone.MetalSynth({
      frequency: 200,
      envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.08 },
      harmonicity: 5.1,
      modulationIndex: 32,
      resonance: 5000,
      octaves: 1.5,
    }),
  };
  instruments.set('drums', drums);

  // Organ: AM synthesis with sustained envelope, immediate attack
  const organ = new Tone.PolySynth(Tone.AMSynth, {
    harmonicity: 3,
    oscillator: { type: 'square' },
    envelope: { attack: 0.01, decay: 0.1, sustain: 0.9, release: 0.3 },
    modulation: { type: 'square' },
    modulationEnvelope: { attack: 0.5, decay: 0.1, sustain: 0.9, release: 0.3 },
  });
  instruments.set('organ', organ);

  // Bells: FM synthesis with high harmonicity for bell partials, long decay
  const bells = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 10,
    modulationIndex: 14,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 2, sustain: 0, release: 2 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 1.5, sustain: 0, release: 1.5 },
  });
  instruments.set('bells', bells);

  // Pluck: Karplus-Strong synthesis
  const pluck = new Tone.PluckSynth({
    attackNoise: 1,
    dampening: 4000,
    resonance: 0.9,
  });
  instruments.set('pluck', pluck);

  // Pad: DuoSynth with very slow attack, high sustain, long release
  const pad = new Tone.PolySynth(Tone.DuoSynth, {
    maxPolyphony: 16,
    vibratoAmount: 0.2,
    vibratoRate: 3,
    voice0: {
      oscillator: { type: 'sine' },
      envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 3 },
    },
    voice1: {
      oscillator: { type: 'triangle' },
      envelope: { attack: 1.5, decay: 0.5, sustain: 0.8, release: 3.5 },
    },
  });
  instruments.set('pad', pad);

  // Lead: MonoSynth with portamento, sharp attack, resonant filter
  const lead = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.005, decay: 0.2, sustain: 0.6, release: 0.3 },
    filterEnvelope: { attack: 0.01, decay: 0.15, sustain: 0.5, release: 0.2, baseFrequency: 800, octaves: 3 },
    filter: { Q: 6, type: 'lowpass', rolloff: -24 },
  });
  lead.set({ portamento: 0.05 });
  instruments.set('lead', lead as unknown as Instrument);

  // Brass: FM synthesis with characteristic attack blat
  const brass = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1,
    modulationIndex: 4,
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.1, decay: 0.2, sustain: 0.7, release: 0.4 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.08, decay: 0.2, sustain: 0.6, release: 0.3 },
  });
  instruments.set('brass', brass);

  // Woodwind: FM synthesis with reed-like odd harmonics
  const woodwind = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2,
    modulationIndex: 3.5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.08, decay: 0.3, sustain: 0.6, release: 0.8 },
    modulation: { type: 'triangle' },
    modulationEnvelope: { attack: 0.06, decay: 0.2, sustain: 0.4, release: 0.5 },
  });
  instruments.set('woodwind', woodwind);

  // Marimba: FM synthesis with low harmonicity, fast decay — wooden mallet
  const marimba = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1.5,
    modulationIndex: 4,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.5 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.3 },
  });
  instruments.set('marimba', marimba);

  // Harp: PluckSynth with longer resonance
  const harp = new Tone.PluckSynth({
    attackNoise: 0.8,
    dampening: 5000,
    resonance: 0.97,
  });
  instruments.set('harp', harp);

  // Guitar: PluckSynth with higher attack noise for strumming character
  const guitar = new Tone.PluckSynth({
    attackNoise: 1.5,
    dampening: 3500,
    resonance: 0.92,
  });
  instruments.set('guitar', guitar);

  // Sitar: FM synthesis with high harmonicity for buzzing metallic quality
  const sitar = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 7,
    modulationIndex: 15,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.8, sustain: 0.2, release: 1.5 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.01, decay: 0.5, sustain: 0.1, release: 1.0 },
  });
  instruments.set('sitar', sitar);

  // Kalimba: FM synthesis with zero sustain for percussive thumb piano
  const kalimba = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 4,
    modulationIndex: 2,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.6, sustain: 0, release: 0.6 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.4 },
  });
  instruments.set('kalimba', kalimba);

  // Cello: MonoSynth with sawtooth for rich bowed timbre, slow attack, long release
  const cello = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.15, decay: 0.3, sustain: 0.8, release: 1.5 },
    filterEnvelope: { attack: 0.1, decay: 0.2, sustain: 0.7, release: 1.0, baseFrequency: 300, octaves: 2 },
    filter: { Q: 1, type: 'lowpass', rolloff: -12 },
  });
  instruments.set('cello', cello as unknown as Instrument);

  // Flute: FM synthesis with low modulation for breathy, airy tone
  const flute = new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1,
    modulationIndex: 1.5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.08, decay: 0.2, sustain: 0.6, release: 0.8 },
    modulation: { type: 'triangle' },
    modulationEnvelope: { attack: 0.05, decay: 0.15, sustain: 0.3, release: 0.5 },
  });
  instruments.set('flute', flute);

  // Choir: DuoSynth with two slow-attack voices for choral pad texture
  const choir = new Tone.PolySynth(Tone.DuoSynth, {
    maxPolyphony: 16,
    vibratoAmount: 0.25,
    vibratoRate: 4,
    voice0: {
      oscillator: { type: 'sine' },
      envelope: { attack: 1.0, decay: 0.5, sustain: 0.8, release: 4 },
    },
    voice1: {
      oscillator: { type: 'triangle' },
      envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 4.5 },
    },
  });
  instruments.set('choir', choir);

  // Subbass: MonoSynth with pure sine for clean deep sub-bass
  const subbass = new Tone.MonoSynth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.15, sustain: 0.7, release: 0.3 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.2, baseFrequency: 100, octaves: 1 },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
  });
  instruments.set('subbass', subbass as unknown as Instrument);

  // Wobble: MonoSynth with aggressive sawtooth and wide filter envelope for modulated bass
  const wobble = new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.3 },
    filterEnvelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.3, baseFrequency: 100, octaves: 4 },
    filter: { Q: 8, type: 'lowpass', rolloff: -24 },
  });
  instruments.set('wobble', wobble as unknown as Instrument);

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
        instrument.metal.toDestination();
      } else {
        instrument.toDestination();
      }
    }
  }

  return instruments;
}

/** Create a single instrument instance by type */
export function createInstrument(type: InstrumentType): Instrument {
  switch (type) {
    case 'piano':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2.5, modulationIndex: 8,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.5, sustain: 0.2, release: 1.0 },
        modulation: { type: 'triangle' },
        modulationEnvelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.5 },
      });
    case 'strings':
      return new Tone.PolySynth(Tone.DuoSynth, {
        maxPolyphony: 16, vibratoAmount: 0.15, vibratoRate: 5,
        voice0: { oscillator: { type: 'fatsawtooth', spread: 20 }, envelope: { attack: 0.5, decay: 0.2, sustain: 0.6, release: 1.2 } },
        voice1: { oscillator: { type: 'fatsawtooth', spread: 20 }, envelope: { attack: 0.6, decay: 0.2, sustain: 0.6, release: 1.4 } },
      });
    case 'bass':
      return new Tone.MonoSynth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.02, decay: 0.2, sustain: 0.5, release: 0.4 },
        filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.3, baseFrequency: 200, octaves: 2.5 },
      }) as unknown as Instrument;
    case 'synth':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2, modulationIndex: 5,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.05, decay: 0.2, sustain: 0.4, release: 0.6 },
        modulation: { type: 'square' },
        modulationEnvelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 0.4 },
      });
    case 'drums':
      return {
        noise: new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.005, decay: 0.1, sustain: 0 } }),
        membrane: new Tone.MembraneSynth({ pitchDecay: 0.08, octaves: 6, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 } }),
        metal: new Tone.MetalSynth({ frequency: 200, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.08 }, harmonicity: 5.1, modulationIndex: 32, resonance: 5000, octaves: 1.5 }),
      };
    case 'organ':
      return new Tone.PolySynth(Tone.AMSynth, {
        harmonicity: 3, oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.1, sustain: 0.9, release: 0.3 },
        modulation: { type: 'square' },
        modulationEnvelope: { attack: 0.5, decay: 0.1, sustain: 0.9, release: 0.3 },
      });
    case 'bells':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 10, modulationIndex: 14,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 2, sustain: 0, release: 2 },
        modulation: { type: 'sine' },
        modulationEnvelope: { attack: 0.001, decay: 1.5, sustain: 0, release: 1.5 },
      });
    case 'pluck':
      return new Tone.PluckSynth({ attackNoise: 1, dampening: 4000, resonance: 0.9 });
    case 'pad':
      return new Tone.PolySynth(Tone.DuoSynth, {
        maxPolyphony: 16, vibratoAmount: 0.2, vibratoRate: 3,
        voice0: { oscillator: { type: 'sine' }, envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 3 } },
        voice1: { oscillator: { type: 'triangle' }, envelope: { attack: 1.5, decay: 0.5, sustain: 0.8, release: 3.5 } },
      });
    case 'lead':
      const lead = new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.005, decay: 0.2, sustain: 0.6, release: 0.3 },
        filterEnvelope: { attack: 0.01, decay: 0.15, sustain: 0.5, release: 0.2, baseFrequency: 800, octaves: 3 },
        filter: { Q: 6, type: 'lowpass', rolloff: -24 },
      });
      lead.set({ portamento: 0.05 });
      return lead as unknown as Instrument;
    case 'brass':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1, modulationIndex: 4,
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.1, decay: 0.2, sustain: 0.7, release: 0.4 },
        modulation: { type: 'sine' },
        modulationEnvelope: { attack: 0.08, decay: 0.2, sustain: 0.6, release: 0.3 },
      });
    case 'woodwind':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2, modulationIndex: 3.5,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.08, decay: 0.3, sustain: 0.6, release: 0.8 },
        modulation: { type: 'triangle' },
        modulationEnvelope: { attack: 0.06, decay: 0.2, sustain: 0.4, release: 0.5 },
      });
    case 'marimba':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1.5, modulationIndex: 4,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.5 },
        modulation: { type: 'sine' },
        modulationEnvelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.3 },
      });
    case 'harp':
      return new Tone.PluckSynth({ attackNoise: 0.8, dampening: 5000, resonance: 0.97 });
    case 'guitar':
      return new Tone.PluckSynth({ attackNoise: 1.5, dampening: 3500, resonance: 0.92 });
    case 'sitar':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 7, modulationIndex: 15,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.8, sustain: 0.2, release: 1.5 },
        modulation: { type: 'sine' },
        modulationEnvelope: { attack: 0.01, decay: 0.5, sustain: 0.1, release: 1.0 },
      });
    case 'kalimba':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 4, modulationIndex: 2,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.001, decay: 0.6, sustain: 0, release: 0.6 },
        modulation: { type: 'sine' },
        modulationEnvelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.4 },
      });
    case 'cello':
      return new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.15, decay: 0.3, sustain: 0.8, release: 1.5 },
        filterEnvelope: { attack: 0.1, decay: 0.2, sustain: 0.7, release: 1.0, baseFrequency: 300, octaves: 2 },
        filter: { Q: 1, type: 'lowpass', rolloff: -12 },
      }) as unknown as Instrument;
    case 'flute':
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 1, modulationIndex: 1.5,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.08, decay: 0.2, sustain: 0.6, release: 0.8 },
        modulation: { type: 'triangle' },
        modulationEnvelope: { attack: 0.05, decay: 0.15, sustain: 0.3, release: 0.5 },
      });
    case 'choir':
      return new Tone.PolySynth(Tone.DuoSynth, {
        maxPolyphony: 16, vibratoAmount: 0.25, vibratoRate: 4,
        voice0: { oscillator: { type: 'sine' }, envelope: { attack: 1.0, decay: 0.5, sustain: 0.8, release: 4 } },
        voice1: { oscillator: { type: 'triangle' }, envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 4.5 } },
      });
    case 'subbass':
      return new Tone.MonoSynth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.15, sustain: 0.7, release: 0.3 },
        filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.2, baseFrequency: 100, octaves: 1 },
        filter: { Q: 1, type: 'lowpass', rolloff: -24 },
      }) as unknown as Instrument;
    case 'wobble':
      return new Tone.MonoSynth({
        oscillator: { type: 'sawtooth' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.3 },
        filterEnvelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.3, baseFrequency: 100, octaves: 4 },
        filter: { Q: 8, type: 'lowpass', rolloff: -24 },
      }) as unknown as Instrument;
    default:
      console.warn(`Unknown instrument type: ${type}, falling back to piano`);
      return new Tone.PolySynth(Tone.FMSynth, {
        harmonicity: 2.5, modulationIndex: 8,
        oscillator: { type: 'sine' },
        envelope: { attack: 0.01, decay: 0.5, sustain: 0.2, release: 1.0 },
        modulation: { type: 'triangle' },
        modulationEnvelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.5 },
      });
  }
}

export function isDrumKit(inst: Instrument): inst is DrumKit {
  return typeof inst === 'object' && 'noise' in inst && 'membrane' in inst && 'metal' in inst;
}

export function isPluckSynth(inst: Instrument): inst is Tone.PluckSynth {
  return inst instanceof Tone.PluckSynth;
}
