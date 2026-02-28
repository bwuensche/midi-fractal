import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import type { Instrument, DrumKit } from './instruments';
import { isDrumKit, isPluckSynth } from './instruments';

export class EffectsManager {
  private masterChannel: Tone.Channel;
  private masterCompressor: Tone.Compressor;
  private masterReverb: Tone.Reverb;
  private trackChannels: Map<string, Tone.Channel> = new Map();
  private perTrackEffects: Map<string, Tone.ToneAudioNode[]> = new Map();

  constructor() {
    // Master signal chain: masterChannel -> compressor -> reverb -> destination
    this.masterReverb = new Tone.Reverb({ decay: 3, wet: 0.3 });
    this.masterCompressor = new Tone.Compressor({ threshold: -18, ratio: 3 });
    this.masterChannel = new Tone.Channel({ volume: 0 });

    this.masterChannel.connect(this.masterCompressor);
    this.masterCompressor.connect(this.masterReverb);
    this.masterReverb.toDestination();
  }

  connectInstrument(instrument: Instrument, type: InstrumentType, trackId: string): Tone.Channel {
    const channel = new Tone.Channel({ volume: 0 });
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
        const stringsReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        effects.push(stringsReverb);
        instrument.connect(stringsReverb);
        stringsReverb.connect(channel);
        break;
      }
      case 'bass': {
        const bassComp = new Tone.Compressor({ threshold: -12, ratio: 4, attack: 0.003, release: 0.1 });
        effects.push(bassComp);
        if (isDrumKit(instrument)) break;
        instrument.connect(bassComp);
        bassComp.connect(channel);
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
        const drumComp = new Tone.Compressor({ threshold: -15, ratio: 3, attack: 0.001, release: 0.05 });
        effects.push(drumComp);
        if (isDrumKit(instrument)) {
          instrument.noise.connect(drumComp);
          instrument.membrane.connect(drumComp);
          instrument.metal.connect(drumComp);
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
        const padReverb = new Tone.Reverb({ decay: 6, wet: 0.7 });
        const phaser = new Tone.Phaser({ frequency: 0.5, octaves: 3, baseFrequency: 350 });
        effects.push(padReverb, phaser);
        if (isDrumKit(instrument)) break;
        instrument.connect(padReverb);
        padReverb.connect(phaser);
        phaser.connect(channel);
        break;
      }
      case 'lead': {
        const distortion = new Tone.Distortion({ distortion: 0.2, wet: 0.5 });
        const leadDelay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.25, wet: 0.2 });
        effects.push(distortion, leadDelay);
        if (isDrumKit(instrument)) break;
        instrument.connect(distortion);
        distortion.connect(leadDelay);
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
        const wwReverb = new Tone.Reverb({ decay: 3, wet: 0.4 });
        const wwChorus = new Tone.Chorus({ frequency: 1, delayTime: 3, depth: 0.3, wet: 0.15 }).start();
        effects.push(wwReverb, wwChorus);
        if (isDrumKit(instrument)) break;
        instrument.connect(wwReverb);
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
  }
}
