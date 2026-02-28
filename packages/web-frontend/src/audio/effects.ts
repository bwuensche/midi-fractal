import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import type { Instrument, DrumKit } from './instruments';
import { isDrumKit, isPluckSynth } from './instruments';

// Default stereo pan positions per instrument type
const DEFAULT_PAN: Partial<Record<InstrumentType, number>> = {
  piano: 0, bass: 0, drums: 0, pad: 0, organ: 0,
  strings: -0.2, pluck: -0.25, brass: -0.3, marimba: -0.15,
  synth: 0.15, bells: 0.3, woodwind: 0.25, harp: 0.35, lead: 0.1,
  guitar: -0.1, sitar: 0.2, kalimba: -0.2,
};

export class EffectsManager {
  private masterChannel: Tone.Channel;
  private masterCompressor: Tone.Compressor;
  private masterReverb: Tone.Reverb;
  private masterLimiter: Tone.Limiter;
  private trackChannels: Map<string, Tone.Channel> = new Map();
  private perTrackEffects: Map<string, Tone.ToneAudioNode[]> = new Map();

  constructor() {
    // Master signal chain: masterChannel -> compressor -> reverb -> limiter -> destination
    this.masterLimiter = new Tone.Limiter(-1);
    this.masterReverb = new Tone.Reverb({ decay: 3, wet: 0.3 });
    this.masterCompressor = new Tone.Compressor({ threshold: -18, ratio: 3 });
    this.masterChannel = new Tone.Channel({ volume: -3 });

    this.masterChannel.connect(this.masterCompressor);
    this.masterCompressor.connect(this.masterReverb);
    this.masterReverb.connect(this.masterLimiter);
    this.masterLimiter.toDestination();
  }

  connectInstrument(instrument: Instrument, type: InstrumentType, trackId: string): Tone.Channel {
    const channel = new Tone.Channel({ volume: 0 });
    channel.pan.value = DEFAULT_PAN[type] ?? 0;
    this.trackChannels.set(trackId, channel);
    const effects: Tone.ToneAudioNode[] = [];

    switch (type) {
      case 'piano': {
        const chorus = new Tone.Chorus({ frequency: 1.5, delayTime: 3.5, depth: 0.7, wet: 0.15 }).start();
        effects.push(chorus);
        if (isDrumKit(instrument)) break;
        instrument.connect(chorus);
        chorus.connect(channel);
        break;
      }
      case 'strings': {
        if (isDrumKit(instrument)) break;
        const stringsChorus = new Tone.Chorus({ frequency: 0.8, delayTime: 3.5, depth: 0.5, wet: 0.1 }).start();
        const stringsReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        effects.push(stringsChorus, stringsReverb);
        instrument.connect(stringsChorus);
        stringsChorus.connect(stringsReverb);
        stringsReverb.connect(channel);
        break;
      }
      case 'bass': {
        const bassComp = new Tone.Compressor({ threshold: -12, ratio: 4, attack: 0.003, release: 0.1 });
        const bassLPF = new Tone.Filter({ frequency: 300, type: 'lowpass', rolloff: -12 });
        effects.push(bassComp, bassLPF);
        if (isDrumKit(instrument)) break;
        instrument.connect(bassComp);
        bassComp.connect(bassLPF);
        bassLPF.connect(channel);
        break;
      }
      case 'synth': {
        const delay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.3, wet: 0.2 });
        effects.push(delay);
        if (isDrumKit(instrument)) break;
        instrument.connect(delay);
        delay.connect(channel);
        break;
      }
      case 'drums': {
        const drumHPF = new Tone.Filter({ frequency: 60, type: 'highpass' });
        const drumComp = new Tone.Compressor({ threshold: -15, ratio: 3, attack: 0.001, release: 0.05 });
        effects.push(drumHPF, drumComp);
        if (isDrumKit(instrument)) {
          instrument.noise.connect(drumHPF);
          instrument.membrane.connect(drumHPF);
          instrument.metal.connect(drumHPF);
          drumHPF.connect(drumComp);
          drumComp.connect(channel);
        }
        break;
      }
      case 'organ': {
        const organChorus = new Tone.Chorus({ frequency: 4, delayTime: 2.5, depth: 0.8, wet: 0.5 }).start();
        const tremolo = new Tone.Tremolo({ frequency: 5, depth: 0.6 }).start();
        effects.push(organChorus, tremolo);
        if (isDrumKit(instrument)) break;
        instrument.connect(organChorus);
        organChorus.connect(tremolo);
        tremolo.connect(channel);
        break;
      }
      case 'bells': {
        const bellsReverb = new Tone.Reverb({ decay: 5, wet: 0.6 });
        effects.push(bellsReverb);
        if (isDrumKit(instrument)) break;
        instrument.connect(bellsReverb);
        bellsReverb.connect(channel);
        break;
      }
      case 'pluck': {
        const pluckChorus = new Tone.Chorus({ frequency: 1.5, delayTime: 3.5, depth: 0.4, wet: 0.15 }).start();
        const pluckComp = new Tone.Compressor({ threshold: -15, ratio: 3 });
        effects.push(pluckChorus, pluckComp);
        if (isDrumKit(instrument)) break;
        instrument.connect(pluckChorus);
        pluckChorus.connect(pluckComp);
        pluckComp.connect(channel);
        break;
      }
      case 'pad': {
        const phaser = new Tone.Phaser({ frequency: 0.5, octaves: 3, baseFrequency: 350 });
        const padReverb = new Tone.Reverb({ decay: 6, wet: 0.7 });
        effects.push(phaser, padReverb);
        if (isDrumKit(instrument)) break;
        instrument.connect(phaser);
        phaser.connect(padReverb);
        padReverb.connect(channel);
        break;
      }
      case 'lead': {
        const distortion = new Tone.Distortion({ distortion: 0.2, wet: 0.3 });
        const leadVibrato = new Tone.Vibrato({ frequency: 5, depth: 0.1 });
        const leadDelay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.25, wet: 0.2 });
        effects.push(distortion, leadVibrato, leadDelay);
        if (isDrumKit(instrument)) break;
        instrument.connect(distortion);
        distortion.connect(leadVibrato);
        leadVibrato.connect(leadDelay);
        leadDelay.connect(channel);
        break;
      }
      case 'brass': {
        const brassComp = new Tone.Compressor({ threshold: -15, ratio: 3 });
        const brassReverb = new Tone.Reverb({ decay: 1.5, wet: 0.3 });
        effects.push(brassComp, brassReverb);
        if (isDrumKit(instrument)) break;
        instrument.connect(brassComp);
        brassComp.connect(brassReverb);
        brassReverb.connect(channel);
        break;
      }
      case 'woodwind': {
        const wwFilter = new Tone.Filter({ frequency: 1800, type: 'bandpass', Q: 1.5 });
        const wwReverb = new Tone.Reverb({ decay: 2.5, wet: 0.4 });
        const wwChorus = new Tone.Chorus({ frequency: 1, delayTime: 3, depth: 0.3, wet: 0.15 }).start();
        effects.push(wwFilter, wwReverb, wwChorus);
        if (isDrumKit(instrument)) break;
        instrument.connect(wwFilter);
        wwFilter.connect(wwReverb);
        wwReverb.connect(wwChorus);
        wwChorus.connect(channel);
        break;
      }
      case 'marimba': {
        const marimbaReverb = new Tone.Reverb({ decay: 2, wet: 0.4 });
        effects.push(marimbaReverb);
        if (isDrumKit(instrument)) break;
        instrument.connect(marimbaReverb);
        marimbaReverb.connect(channel);
        break;
      }
      case 'harp': {
        const harpReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        const harpChorus = new Tone.Chorus({ frequency: 1, delayTime: 3, depth: 0.3, wet: 0.2 }).start();
        effects.push(harpReverb, harpChorus);
        if (isDrumKit(instrument)) break;
        instrument.connect(harpReverb);
        harpReverb.connect(harpChorus);
        harpChorus.connect(channel);
        break;
      }
      case 'guitar': {
        const guitarChorus = new Tone.Chorus({ frequency: 1.2, delayTime: 3, depth: 0.4, wet: 0.12 }).start();
        const guitarReverb = new Tone.Reverb({ decay: 1.5, wet: 0.25 });
        effects.push(guitarChorus, guitarReverb);
        if (isDrumKit(instrument)) break;
        instrument.connect(guitarChorus);
        guitarChorus.connect(guitarReverb);
        guitarReverb.connect(channel);
        break;
      }
      case 'sitar': {
        const sitarVibrato = new Tone.Vibrato({ frequency: 5.5, depth: 0.15 });
        const sitarReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        effects.push(sitarVibrato, sitarReverb);
        if (isDrumKit(instrument)) break;
        instrument.connect(sitarVibrato);
        sitarVibrato.connect(sitarReverb);
        sitarReverb.connect(channel);
        break;
      }
      case 'kalimba': {
        const kalimbaReverb = new Tone.Reverb({ decay: 3, wet: 0.45 });
        effects.push(kalimbaReverb);
        if (isDrumKit(instrument)) break;
        instrument.connect(kalimbaReverb);
        kalimbaReverb.connect(channel);
        break;
      }
      default: {
        // Fallback: connect instrument directly to channel
        if (isDrumKit(instrument)) {
          instrument.noise.connect(channel);
          instrument.membrane.connect(channel);
          instrument.metal.connect(channel);
        } else {
          instrument.connect(channel);
        }
        break;
      }
    }

    // If no effects path was set up (fallback), connect instrument directly
    if (effects.length === 0) {
      if (isDrumKit(instrument)) {
        instrument.noise.connect(channel);
        instrument.membrane.connect(channel);
        instrument.metal.connect(channel);
      } else {
        instrument.connect(channel);
      }
    }

    this.perTrackEffects.set(trackId, effects);
    channel.connect(this.masterChannel);
    return channel;
  }

  setTrackVolume(trackId: string, volume: number) {
    const channel = this.trackChannels.get(trackId);
    if (channel) {
      // Convert 0-1 linear to dB (-Infinity to 0)
      channel.volume.value = volume <= 0 ? -Infinity : 20 * Math.log10(volume);
    }
  }

  muteTrack(trackId: string, muted: boolean) {
    const channel = this.trackChannels.get(trackId);
    if (channel) {
      channel.mute = muted;
    }
  }

  getTrackChannel(trackId: string): Tone.Channel | undefined {
    return this.trackChannels.get(trackId);
  }

  dispose() {
    for (const [, effects] of this.perTrackEffects) {
      effects.forEach(e => e.dispose());
    }
    for (const [, channel] of this.trackChannels) {
      channel.dispose();
    }
    this.perTrackEffects.clear();
    this.trackChannels.clear();
    this.masterChannel.dispose();
    this.masterCompressor.dispose();
    this.masterReverb.dispose();
    this.masterLimiter.dispose();
  }
}
