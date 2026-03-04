import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import type { EffectsManager } from './effects';
import { SampleManager } from './sample-manager';

export type DrumKit = {
  noise: Tone.NoiseSynth;
  membrane: Tone.MembraneSynth;
  metal: Tone.MetalSynth;
};

export type Instrument = Tone.PolySynth | DrumKit | Tone.PluckSynth | Tone.MonoSynth | Tone.Sampler;

/** Factory functions for each instrument type. Each call creates a fresh Tone.js instance. */
const INSTRUMENT_FACTORIES: Record<InstrumentType, () => Instrument> = {
  // Piano: FM synthesis with warm timbre
  piano: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2.5, modulationIndex: 8,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.5, sustain: 0.2, release: 1.0 },
    modulation: { type: 'triangle' },
    modulationEnvelope: { attack: 0.01, decay: 0.3, sustain: 0, release: 0.5 },
  }),

  // Strings: DuoSynth for rich ensemble with two detuned voices
  strings: () => new Tone.PolySynth(Tone.DuoSynth, {
    maxPolyphony: 16, vibratoAmount: 0.15, vibratoRate: 5,
    voice0: { oscillator: { type: 'fatsawtooth', spread: 20 }, envelope: { attack: 0.5, decay: 0.2, sustain: 0.6, release: 1.2 } },
    voice1: { oscillator: { type: 'fatsawtooth', spread: 20 }, envelope: { attack: 0.6, decay: 0.2, sustain: 0.6, release: 1.4 } },
  }),

  // Bass: MonoSynth with filter envelope for punchy low-end
  bass: () => new Tone.MonoSynth({
    oscillator: { type: 'square' },
    envelope: { attack: 0.02, decay: 0.2, sustain: 0.5, release: 0.4 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.3, baseFrequency: 200, octaves: 2.5 },
  }),

  // Synth: FM lead with faster modulation
  synth: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2, modulationIndex: 5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.05, decay: 0.2, sustain: 0.4, release: 0.6 },
    modulation: { type: 'square' },
    modulationEnvelope: { attack: 0.02, decay: 0.1, sustain: 0.3, release: 0.4 },
  }),

  // Drums: noise + membrane + metal (3-component kit)
  drums: () => ({
    noise: new Tone.NoiseSynth({ noise: { type: 'pink' }, envelope: { attack: 0.005, decay: 0.1, sustain: 0 } }),
    membrane: new Tone.MembraneSynth({ pitchDecay: 0.08, octaves: 6, envelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 } }),
    metal: new Tone.MetalSynth({ frequency: 200, envelope: { attack: 0.001, decay: 0.08, sustain: 0, release: 0.08 }, harmonicity: 5.1, modulationIndex: 32, resonance: 5000, octaves: 1.5 }),
  }),

  // Organ: AM synthesis with sustained envelope, immediate attack
  organ: () => new Tone.PolySynth(Tone.AMSynth, {
    harmonicity: 3, oscillator: { type: 'square' },
    envelope: { attack: 0.01, decay: 0.1, sustain: 0.9, release: 0.3 },
    modulation: { type: 'square' },
    modulationEnvelope: { attack: 0.5, decay: 0.1, sustain: 0.9, release: 0.3 },
  }),

  // Bells: FM synthesis with high harmonicity for bell partials, long decay
  bells: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 10, modulationIndex: 14,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 2, sustain: 0, release: 2 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 1.5, sustain: 0, release: 1.5 },
  }),

  // Pluck: Karplus-Strong synthesis
  pluck: () => new Tone.PluckSynth({ attackNoise: 1, dampening: 4000, resonance: 0.9 }),

  // Pad: DuoSynth with very slow attack, high sustain, long release
  pad: () => new Tone.PolySynth(Tone.DuoSynth, {
    maxPolyphony: 16, vibratoAmount: 0.2, vibratoRate: 3,
    voice0: { oscillator: { type: 'sine' }, envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 3 } },
    voice1: { oscillator: { type: 'triangle' }, envelope: { attack: 1.5, decay: 0.5, sustain: 0.8, release: 3.5 } },
  }),

  // Lead: MonoSynth with portamento, sharp attack, resonant filter
  lead: () => {
    const lead = new Tone.MonoSynth({
      oscillator: { type: 'sawtooth' },
      envelope: { attack: 0.005, decay: 0.2, sustain: 0.6, release: 0.3 },
      filterEnvelope: { attack: 0.01, decay: 0.15, sustain: 0.5, release: 0.2, baseFrequency: 800, octaves: 3 },
      filter: { Q: 6, type: 'lowpass', rolloff: -24 },
    });
    lead.set({ portamento: 0.05 });
    return lead;
  },

  // Brass: FM synthesis with characteristic attack blat
  brass: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1, modulationIndex: 4,
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.1, decay: 0.2, sustain: 0.7, release: 0.4 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.08, decay: 0.2, sustain: 0.6, release: 0.3 },
  }),

  // Woodwind: FM synthesis with reed-like odd harmonics
  woodwind: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 2, modulationIndex: 3.5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.08, decay: 0.3, sustain: 0.6, release: 0.8 },
    modulation: { type: 'triangle' },
    modulationEnvelope: { attack: 0.06, decay: 0.2, sustain: 0.4, release: 0.5 },
  }),

  // Marimba: FM synthesis with low harmonicity, fast decay — wooden mallet
  marimba: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1.5, modulationIndex: 4,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.5, sustain: 0, release: 0.5 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.3 },
  }),

  // Harp: PluckSynth with longer resonance
  harp: () => new Tone.PluckSynth({ attackNoise: 0.8, dampening: 5000, resonance: 0.97 }),

  // Guitar: PluckSynth with higher attack noise for strumming character
  guitar: () => new Tone.PluckSynth({ attackNoise: 1.5, dampening: 3500, resonance: 0.92 }),

  // Sitar: FM synthesis with high harmonicity for buzzing metallic quality
  sitar: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 7, modulationIndex: 15,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.8, sustain: 0.2, release: 1.5 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.01, decay: 0.5, sustain: 0.1, release: 1.0 },
  }),

  // Kalimba: FM synthesis with zero sustain for percussive thumb piano
  kalimba: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 4, modulationIndex: 2,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.6, sustain: 0, release: 0.6 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.4 },
  }),

  // Cello: MonoSynth with sawtooth for rich bowed timbre, slow attack, long release
  cello: () => new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.15, decay: 0.3, sustain: 0.8, release: 1.5 },
    filterEnvelope: { attack: 0.1, decay: 0.2, sustain: 0.7, release: 1.0, baseFrequency: 300, octaves: 2 },
    filter: { Q: 1, type: 'lowpass', rolloff: -12 },
  }),

  // Flute: FM synthesis with low modulation for breathy, airy tone
  flute: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1, modulationIndex: 1.5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.08, decay: 0.2, sustain: 0.6, release: 0.8 },
    modulation: { type: 'triangle' },
    modulationEnvelope: { attack: 0.05, decay: 0.15, sustain: 0.3, release: 0.5 },
  }),

  // Choir: DuoSynth with two slow-attack voices for choral pad texture
  choir: () => new Tone.PolySynth(Tone.DuoSynth, {
    maxPolyphony: 16, vibratoAmount: 0.25, vibratoRate: 4,
    voice0: { oscillator: { type: 'sine' }, envelope: { attack: 1.0, decay: 0.5, sustain: 0.8, release: 4 } },
    voice1: { oscillator: { type: 'triangle' }, envelope: { attack: 1.2, decay: 0.5, sustain: 0.8, release: 4.5 } },
  }),

  // Subbass: MonoSynth with pure sine for clean deep sub-bass
  subbass: () => new Tone.MonoSynth({
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.15, sustain: 0.7, release: 0.3 },
    filterEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.8, release: 0.2, baseFrequency: 100, octaves: 1 },
    filter: { Q: 1, type: 'lowpass', rolloff: -24 },
  }),

  // Wobble: MonoSynth with aggressive sawtooth and wide filter envelope for modulated bass
  wobble: () => new Tone.MonoSynth({
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.5, release: 0.3 },
    filterEnvelope: { attack: 0.01, decay: 0.3, sustain: 0.2, release: 0.3, baseFrequency: 100, octaves: 4 },
    filter: { Q: 8, type: 'lowpass', rolloff: -24 },
  }),

  // Timpani: MembraneSynth for deep resonant pitched drums
  timpani: () => new Tone.PolySynth(Tone.MembraneSynth, {
    pitchDecay: 0.15, octaves: 4,
    envelope: { attack: 0.001, decay: 1.0, sustain: 0, release: 0.8 },
  }),

  // Tabla: MembraneSynth with quick tight pitch bend
  tabla: () => new Tone.PolySynth(Tone.MembraneSynth, {
    pitchDecay: 0.03, octaves: 3,
    envelope: { attack: 0.001, decay: 0.25, sustain: 0, release: 0.15 },
  }),

  // Vibraphone: FM synthesis with warm metallic shimmer
  vibraphone: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 6, modulationIndex: 8,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 1.5, sustain: 0.3, release: 2.0 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 1.0, sustain: 0.2, release: 1.5 },
  }),

  // Clavinet: FM synthesis with nasal twangy character
  clavinet: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 3, modulationIndex: 6,
    oscillator: { type: 'square' },
    envelope: { attack: 0.005, decay: 0.3, sustain: 0.15, release: 0.2 },
    modulation: { type: 'square' },
    modulationEnvelope: { attack: 0.005, decay: 0.2, sustain: 0.1, release: 0.15 },
  }),

  // Harpsichord: PluckSynth with bright metallic pluck
  harpsichord: () => new Tone.PluckSynth({ attackNoise: 2.0, dampening: 6000, resonance: 0.85 }),

  // Steelpan: FM synthesis with bright ringy metallic tone
  steelpan: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 5.5, modulationIndex: 6,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.8, sustain: 0.1, release: 1.0 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 0.6, sustain: 0.05, release: 0.8 },
  }),

  // Noise: Dense textural wash with filter sweeps
  noise: () => new Tone.MonoSynth({
    oscillator: { type: 'fatsawtooth', spread: 40 },
    envelope: { attack: 0.5, decay: 0.5, sustain: 0.6, release: 2.0 },
    filterEnvelope: { attack: 0.3, decay: 0.4, sustain: 0.5, release: 1.5, baseFrequency: 150, octaves: 5 },
    filter: { Q: 4, type: 'lowpass', rolloff: -24 },
  }),

  // Accordion: AM synthesis with warm reedy bellows swell
  accordion: () => new Tone.PolySynth(Tone.AMSynth, {
    harmonicity: 2,
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.08, decay: 0.3, sustain: 0.7, release: 0.5 },
    modulation: { type: 'triangle' },
    modulationEnvelope: { attack: 0.1, decay: 0.3, sustain: 0.7, release: 0.5 },
  }),

  // Glockenspiel: FM synthesis with bright bell-like chime
  glockenspiel: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 6, modulationIndex: 10,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 1.0, sustain: 0, release: 1.0 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 0.8, sustain: 0, release: 0.8 },
  }),

  // Rain: Filtered rainfall patter with cyclic ebb/flow
  rain: () => new Tone.MonoSynth({
    oscillator: { type: 'fatsawtooth', spread: 60 },
    envelope: { attack: 0.8, decay: 0.5, sustain: 0.7, release: 2.0 },
    filterEnvelope: { attack: 0.5, decay: 0.3, sustain: 0.6, release: 1.5, baseFrequency: 800, octaves: 2 },
    filter: { Q: 0.5, type: 'lowpass', rolloff: -12 },
  }),

  // Wind: Sweeping gusts with slow LFO filter sweep
  wind: () => new Tone.MonoSynth({
    oscillator: { type: 'fatsawtooth', spread: 80 },
    envelope: { attack: 2.0, decay: 1.0, sustain: 0.5, release: 3.0 },
    filterEnvelope: { attack: 1.5, decay: 0.8, sustain: 0.4, release: 2.0, baseFrequency: 400, octaves: 3 },
    filter: { Q: 0.3, type: 'lowpass', rolloff: -12 },
  }),

  // Ocean: Deep rolling wave surges, very slow cyclic envelope
  ocean: () => new Tone.MonoSynth({
    oscillator: { type: 'fatsawtooth', spread: 70 },
    envelope: { attack: 3.0, decay: 2.0, sustain: 0.6, release: 4.0 },
    filterEnvelope: { attack: 2.0, decay: 1.5, sustain: 0.5, release: 3.0, baseFrequency: 200, octaves: 2 },
    filter: { Q: 0.3, type: 'lowpass', rolloff: -12 },
  }),

  // Music Box: Tiny brittle mechanical tinkle, fast decay
  musicbox: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 8, modulationIndex: 10,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.001, decay: 0.4, sustain: 0, release: 0.3 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.2 },
  }),

  // Rhodes: Warm bell-like electric piano with FM 1:1 ratio
  rhodes: () => new Tone.PolySynth(Tone.FMSynth, {
    harmonicity: 1, modulationIndex: 5,
    oscillator: { type: 'sine' },
    envelope: { attack: 0.008, decay: 0.8, sustain: 0.3, release: 1.2 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.008, decay: 0.6, sustain: 0.2, release: 0.8 },
  }),

  // Supersaw: Massive detuned wall of sound
  supersaw: () => new Tone.PolySynth(Tone.Synth, {
    oscillator: { type: 'fatsawtooth', spread: 40, count: 5 },
    envelope: { attack: 0.05, decay: 0.3, sustain: 0.7, release: 0.8 },
  }),

  // Didgeridoo: Buzzing overtone-rich drone with rhythmic modulation
  didgeridoo: () => new Tone.PolySynth(Tone.AMSynth, {
    harmonicity: 1.5,
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.3, decay: 0.5, sustain: 0.8, release: 1.5 },
    modulation: { type: 'sine' },
    modulationEnvelope: { attack: 0.2, decay: 0.4, sustain: 0.7, release: 1.0 },
  }),
};

/** All instrument type keys, derived from the factory map */
export const ALL_INSTRUMENT_TYPES = Object.keys(INSTRUMENT_FACTORIES) as InstrumentType[];

/** Create a single instrument instance by type.
 *  If HD samples are loaded for this instrument, returns a fresh Tone.Sampler.
 *  Otherwise returns the synth fallback and triggers background sample loading.
 */
export function createInstrument(type: InstrumentType): Instrument {
  const manager = SampleManager.instance;

  // Use sampled version if available (non-drum instruments only —
  // sampled drums use a single Sampler instead of the DrumKit triple)
  if (manager.enabled && manager.isLoaded(type)) {
    const sampler = manager.createFreshSampler(type);
    if (sampler) return sampler;
  }

  // Start background load for instruments that have sample definitions
  if (manager.enabled && manager.hasSampleDefinition(type)) {
    manager.loadInBackground(type);
  }

  const factory = INSTRUMENT_FACTORIES[type];
  if (!factory) {
    console.warn(`Unknown instrument type: ${type}, falling back to piano`);
    return INSTRUMENT_FACTORIES.piano();
  }
  return factory();
}

/** Create all instruments at once, optionally routing through effects */
export function createInstruments(effects?: EffectsManager, trackIds?: Map<InstrumentType, string>): Map<InstrumentType, Instrument> {
  const instruments = new Map<InstrumentType, Instrument>();

  for (const type of ALL_INSTRUMENT_TYPES) {
    instruments.set(type, createInstrument(type));
  }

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

export function isDrumKit(inst: Instrument): inst is DrumKit {
  return typeof inst === 'object' && 'noise' in inst && 'membrane' in inst && 'metal' in inst;
}

export function isPluckSynth(inst: Instrument): inst is Tone.PluckSynth {
  return inst instanceof Tone.PluckSynth;
}

export function isSampler(inst: Instrument): inst is Tone.Sampler {
  return inst instanceof Tone.Sampler;
}

