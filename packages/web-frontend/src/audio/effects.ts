import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import type { Instrument, DrumKit } from './instruments';
import { isDrumKit } from './instruments';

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
        // Heavy reverb send — increase wet on the channel's connection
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
          drumComp.connect(channel);
        }
        break;
      }
    }

    // If no effects path was set up (fallback), connect instrument directly
    if (effects.length === 0) {
      if (isDrumKit(instrument)) {
        instrument.noise.connect(channel);
        instrument.membrane.connect(channel);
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
