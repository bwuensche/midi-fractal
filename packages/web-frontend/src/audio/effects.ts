import * as Tone from 'tone';
import type { InstrumentType, AutomatableParam } from '../types';
import type { Instrument, DrumKit } from './instruments';
import { isDrumKit, isPluckSynth, isSampler } from './instruments';

// Default stereo pan positions per instrument type
const DEFAULT_PAN: Partial<Record<InstrumentType, number>> = {
  piano: 0, bass: 0, drums: 0, pad: 0, organ: 0,
  strings: -0.2, pluck: -0.25, brass: -0.3, marimba: -0.15,
  synth: 0.15, bells: 0.3, woodwind: 0.25, harp: 0.35, lead: 0.1,
  guitar: -0.1, sitar: 0.2, kalimba: -0.2,
  cello: -0.25, flute: 0.3, choir: 0, subbass: 0, wobble: 0.05,
  timpani: 0, tabla: 0.1, vibraphone: 0.15, clavinet: -0.2,
  harpsichord: -0.15, steelpan: 0.25, noise: 0, accordion: -0.1,
  glockenspiel: 0.1, rain: 0, wind: 0, ocean: 0,
  musicbox: -0.1, rhodes: -0.15, supersaw: 0, didgeridoo: 0,
};

export type ReverbPreset = 'algorithmic' | 'hall' | 'cathedral' | 'plate' | 'room';

/** Current state of a track's effect parameters (null = effect not in chain) */
export interface TrackEffectState {
  volume: number;
  pan: number;
  filterCutoff: number;
  filterResonance: number;
  reverbWet: number | null;
  delayWet: number | null;
  delayFeedback: number | null;
  distortion: number | null;
  chorusWet: number | null;
}

/** Named effect node references for a track, enabling automation addressing */
export interface TrackEffectNodes {
  automationFilter: Tone.Filter; // Transparent filter for automation sweeps
  reverb?: Tone.Reverb;
  delay?: Tone.FeedbackDelay;
  chorus?: Tone.Chorus;
  distortion?: Tone.Distortion;
}

export class EffectsManager {
  private masterChannel: Tone.Channel;
  private masterCompressor: Tone.Compressor;
  private masterReverb: Tone.Reverb;
  private masterLimiter: Tone.Limiter;
  private masterConvolver: Tone.Convolver | null = null;
  private currentReverbPreset: ReverbPreset = 'algorithmic';
  private trackChannels: Map<string, Tone.Channel> = new Map();
  private perTrackEffects: Map<string, Tone.ToneAudioNode[]> = new Map();
  private trackEffectNodes: Map<string, TrackEffectNodes> = new Map();
  private sidechainGains: Map<string, Tone.Gain> = new Map();
  private sidechainTargets: Map<string, Set<string>> = new Map();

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

    // Automation filter: transparent by default (20kHz lowpass), enables filter sweeps on any track
    const automationFilter = new Tone.Filter({ frequency: 20000, type: 'lowpass', rolloff: -12 });
    effects.push(automationFilter);

    // Track named effect nodes for automation addressing
    const namedNodes: TrackEffectNodes = { automationFilter };

    // Helper: the final output of the per-instrument chain connects to automationFilter → channel
    // Each case should connect its last effect to automationFilter (not directly to channel)
    switch (type) {
      case 'piano': {
        const chorus = new Tone.Chorus({ frequency: 1.5, delayTime: 3.5, depth: 0.7, wet: 0.15 }).start();
        effects.push(chorus);
        namedNodes.chorus = chorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(chorus);
        chorus.connect(automationFilter);
        break;
      }
      case 'strings': {
        if (isDrumKit(instrument)) break;
        const stringsChorus = new Tone.Chorus({ frequency: 0.8, delayTime: 3.5, depth: 0.5, wet: 0.1 }).start();
        const stringsReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        effects.push(stringsChorus, stringsReverb);
        namedNodes.chorus = stringsChorus;
        namedNodes.reverb = stringsReverb;
        instrument.connect(stringsChorus);
        stringsChorus.connect(stringsReverb);
        stringsReverb.connect(automationFilter);
        break;
      }
      case 'bass': {
        const bassComp = new Tone.Compressor({ threshold: -12, ratio: 4, attack: 0.003, release: 0.1 });
        const bassLPF = new Tone.Filter({ frequency: 300, type: 'lowpass', rolloff: -12 });
        effects.push(bassComp, bassLPF);
        if (isDrumKit(instrument)) break;
        instrument.connect(bassComp);
        bassComp.connect(bassLPF);
        bassLPF.connect(automationFilter);
        break;
      }
      case 'synth': {
        const delay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.3, wet: 0.2 });
        effects.push(delay);
        namedNodes.delay = delay;
        if (isDrumKit(instrument)) break;
        instrument.connect(delay);
        delay.connect(automationFilter);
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
          drumComp.connect(automationFilter);
        } else if (isSampler(instrument)) {
          // Sampled drum kit — single Sampler output
          instrument.connect(drumHPF);
          drumHPF.connect(drumComp);
          drumComp.connect(automationFilter);
        }
        break;
      }
      case 'organ': {
        const organChorus = new Tone.Chorus({ frequency: 4, delayTime: 2.5, depth: 0.8, wet: 0.5 }).start();
        const tremolo = new Tone.Tremolo({ frequency: 5, depth: 0.6 }).start();
        effects.push(organChorus, tremolo);
        namedNodes.chorus = organChorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(organChorus);
        organChorus.connect(tremolo);
        tremolo.connect(automationFilter);
        break;
      }
      case 'bells': {
        const bellsReverb = new Tone.Reverb({ decay: 5, wet: 0.6 });
        effects.push(bellsReverb);
        namedNodes.reverb = bellsReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(bellsReverb);
        bellsReverb.connect(automationFilter);
        break;
      }
      case 'pluck': {
        const pluckChorus = new Tone.Chorus({ frequency: 1.5, delayTime: 3.5, depth: 0.4, wet: 0.15 }).start();
        const pluckComp = new Tone.Compressor({ threshold: -15, ratio: 3 });
        effects.push(pluckChorus, pluckComp);
        namedNodes.chorus = pluckChorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(pluckChorus);
        pluckChorus.connect(pluckComp);
        pluckComp.connect(automationFilter);
        break;
      }
      case 'pad': {
        const phaser = new Tone.Phaser({ frequency: 0.5, octaves: 3, baseFrequency: 350 });
        const padReverb = new Tone.Reverb({ decay: 6, wet: 0.7 });
        effects.push(phaser, padReverb);
        namedNodes.reverb = padReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(phaser);
        phaser.connect(padReverb);
        padReverb.connect(automationFilter);
        break;
      }
      case 'lead': {
        const distortion = new Tone.Distortion({ distortion: 0.2, wet: 0.3 });
        const leadVibrato = new Tone.Vibrato({ frequency: 5, depth: 0.1 });
        const leadDelay = new Tone.FeedbackDelay({ delayTime: '8n', feedback: 0.25, wet: 0.2 });
        effects.push(distortion, leadVibrato, leadDelay);
        namedNodes.distortion = distortion;
        namedNodes.delay = leadDelay;
        if (isDrumKit(instrument)) break;
        instrument.connect(distortion);
        distortion.connect(leadVibrato);
        leadVibrato.connect(leadDelay);
        leadDelay.connect(automationFilter);
        break;
      }
      case 'brass': {
        const brassComp = new Tone.Compressor({ threshold: -15, ratio: 3 });
        const brassReverb = new Tone.Reverb({ decay: 1.5, wet: 0.3 });
        effects.push(brassComp, brassReverb);
        namedNodes.reverb = brassReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(brassComp);
        brassComp.connect(brassReverb);
        brassReverb.connect(automationFilter);
        break;
      }
      case 'woodwind': {
        const wwFilter = new Tone.Filter({ frequency: 1800, type: 'bandpass', Q: 1.5 });
        const wwReverb = new Tone.Reverb({ decay: 2.5, wet: 0.4 });
        const wwChorus = new Tone.Chorus({ frequency: 1, delayTime: 3, depth: 0.3, wet: 0.15 }).start();
        effects.push(wwFilter, wwReverb, wwChorus);
        namedNodes.reverb = wwReverb;
        namedNodes.chorus = wwChorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(wwFilter);
        wwFilter.connect(wwReverb);
        wwReverb.connect(wwChorus);
        wwChorus.connect(automationFilter);
        break;
      }
      case 'marimba': {
        const marimbaReverb = new Tone.Reverb({ decay: 2, wet: 0.4 });
        effects.push(marimbaReverb);
        namedNodes.reverb = marimbaReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(marimbaReverb);
        marimbaReverb.connect(automationFilter);
        break;
      }
      case 'harp': {
        const harpReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        const harpChorus = new Tone.Chorus({ frequency: 1, delayTime: 3, depth: 0.3, wet: 0.2 }).start();
        effects.push(harpReverb, harpChorus);
        namedNodes.reverb = harpReverb;
        namedNodes.chorus = harpChorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(harpReverb);
        harpReverb.connect(harpChorus);
        harpChorus.connect(automationFilter);
        break;
      }
      case 'guitar': {
        const guitarChorus = new Tone.Chorus({ frequency: 1.2, delayTime: 3, depth: 0.4, wet: 0.12 }).start();
        const guitarReverb = new Tone.Reverb({ decay: 1.5, wet: 0.25 });
        effects.push(guitarChorus, guitarReverb);
        namedNodes.chorus = guitarChorus;
        namedNodes.reverb = guitarReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(guitarChorus);
        guitarChorus.connect(guitarReverb);
        guitarReverb.connect(automationFilter);
        break;
      }
      case 'sitar': {
        const sitarVibrato = new Tone.Vibrato({ frequency: 5.5, depth: 0.15 });
        const sitarReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        effects.push(sitarVibrato, sitarReverb);
        namedNodes.reverb = sitarReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(sitarVibrato);
        sitarVibrato.connect(sitarReverb);
        sitarReverb.connect(automationFilter);
        break;
      }
      case 'kalimba': {
        const kalimbaReverb = new Tone.Reverb({ decay: 3, wet: 0.45 });
        effects.push(kalimbaReverb);
        namedNodes.reverb = kalimbaReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(kalimbaReverb);
        kalimbaReverb.connect(automationFilter);
        break;
      }
      case 'cello': {
        const celloVibrato = new Tone.Vibrato({ frequency: 4, depth: 0.1 });
        const celloChorus = new Tone.Chorus({ frequency: 0.6, delayTime: 3.5, depth: 0.4, wet: 0.15 }).start();
        const celloReverb = new Tone.Reverb({ decay: 3, wet: 0.4 });
        effects.push(celloVibrato, celloChorus, celloReverb);
        namedNodes.chorus = celloChorus;
        namedNodes.reverb = celloReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(celloVibrato);
        celloVibrato.connect(celloChorus);
        celloChorus.connect(celloReverb);
        celloReverb.connect(automationFilter);
        break;
      }
      case 'flute': {
        const fluteBPF = new Tone.Filter({ frequency: 2500, type: 'bandpass', Q: 1.2 });
        const fluteReverb = new Tone.Reverb({ decay: 3, wet: 0.45 });
        const fluteChorus = new Tone.Chorus({ frequency: 1.2, delayTime: 3, depth: 0.2, wet: 0.1 }).start();
        effects.push(fluteBPF, fluteReverb, fluteChorus);
        namedNodes.reverb = fluteReverb;
        namedNodes.chorus = fluteChorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(fluteBPF);
        fluteBPF.connect(fluteReverb);
        fluteReverb.connect(fluteChorus);
        fluteChorus.connect(automationFilter);
        break;
      }
      case 'choir': {
        const choirPhaser = new Tone.Phaser({ frequency: 0.3, octaves: 2, baseFrequency: 400 });
        const choirReverb = new Tone.Reverb({ decay: 5, wet: 0.65 });
        effects.push(choirPhaser, choirReverb);
        namedNodes.reverb = choirReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(choirPhaser);
        choirPhaser.connect(choirReverb);
        choirReverb.connect(automationFilter);
        break;
      }
      case 'subbass': {
        const subComp = new Tone.Compressor({ threshold: -10, ratio: 5, attack: 0.003, release: 0.1 });
        const subLPF = new Tone.Filter({ frequency: 200, type: 'lowpass', rolloff: -24 });
        effects.push(subComp, subLPF);
        if (isDrumKit(instrument)) break;
        instrument.connect(subComp);
        subComp.connect(subLPF);
        subLPF.connect(automationFilter);
        break;
      }
      case 'wobble': {
        const wobbleAutoFilter = new Tone.AutoFilter({ frequency: 4, baseFrequency: 100, octaves: 4, depth: 0.8 }).start();
        const wobbleDist = new Tone.Distortion({ distortion: 0.3, wet: 0.4 });
        const wobbleComp = new Tone.Compressor({ threshold: -12, ratio: 4, attack: 0.003, release: 0.1 });
        effects.push(wobbleAutoFilter, wobbleDist, wobbleComp);
        namedNodes.distortion = wobbleDist;
        if (isDrumKit(instrument)) break;
        instrument.connect(wobbleAutoFilter);
        wobbleAutoFilter.connect(wobbleDist);
        wobbleDist.connect(wobbleComp);
        wobbleComp.connect(automationFilter);
        break;
      }
      case 'timpani': {
        const timpComp = new Tone.Compressor({ threshold: -12, ratio: 4 });
        const timpReverb = new Tone.Reverb({ decay: 3.5, wet: 0.5 });
        effects.push(timpComp, timpReverb);
        namedNodes.reverb = timpReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(timpComp);
        timpComp.connect(timpReverb);
        timpReverb.connect(automationFilter);
        break;
      }
      case 'tabla': {
        const tablaBPF = new Tone.Filter({ frequency: 1200, type: 'bandpass', Q: 2 });
        const tablaReverb = new Tone.Reverb({ decay: 1.5, wet: 0.3 });
        effects.push(tablaBPF, tablaReverb);
        namedNodes.reverb = tablaReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(tablaBPF);
        tablaBPF.connect(tablaReverb);
        tablaReverb.connect(automationFilter);
        break;
      }
      case 'vibraphone': {
        const vibTremolo = new Tone.Tremolo({ frequency: 4.5, depth: 0.4 }).start();
        const vibReverb = new Tone.Reverb({ decay: 3.5, wet: 0.45 });
        effects.push(vibTremolo, vibReverb);
        namedNodes.reverb = vibReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(vibTremolo);
        vibTremolo.connect(vibReverb);
        vibReverb.connect(automationFilter);
        break;
      }
      case 'clavinet': {
        const clavAutoFilter = new Tone.AutoFilter({ frequency: 3, baseFrequency: 200, octaves: 3, depth: 0.6 }).start();
        const clavComp = new Tone.Compressor({ threshold: -15, ratio: 3 });
        effects.push(clavAutoFilter, clavComp);
        if (isDrumKit(instrument)) break;
        instrument.connect(clavAutoFilter);
        clavAutoFilter.connect(clavComp);
        clavComp.connect(automationFilter);
        break;
      }
      case 'harpsichord': {
        const harpsiChorus = new Tone.Chorus({ frequency: 2, delayTime: 2, depth: 0.3, wet: 0.1 }).start();
        const harpsiReverb = new Tone.Reverb({ decay: 1.5, wet: 0.25 });
        effects.push(harpsiChorus, harpsiReverb);
        namedNodes.chorus = harpsiChorus;
        namedNodes.reverb = harpsiReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(harpsiChorus);
        harpsiChorus.connect(harpsiReverb);
        harpsiReverb.connect(automationFilter);
        break;
      }
      case 'steelpan': {
        const steelReverb = new Tone.Reverb({ decay: 2.5, wet: 0.4 });
        const steelChorus = new Tone.Chorus({ frequency: 1, delayTime: 3, depth: 0.3, wet: 0.15 }).start();
        effects.push(steelReverb, steelChorus);
        namedNodes.reverb = steelReverb;
        namedNodes.chorus = steelChorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(steelReverb);
        steelReverb.connect(steelChorus);
        steelChorus.connect(automationFilter);
        break;
      }
      case 'noise': {
        const noiseDist = new Tone.Distortion({ distortion: 0.15, wet: 0.25 });
        const noiseDelay = new Tone.FeedbackDelay({ delayTime: '4n', feedback: 0.35, wet: 0.3 });
        const noiseReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        effects.push(noiseDist, noiseDelay, noiseReverb);
        namedNodes.distortion = noiseDist;
        namedNodes.delay = noiseDelay;
        namedNodes.reverb = noiseReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(noiseDist);
        noiseDist.connect(noiseDelay);
        noiseDelay.connect(noiseReverb);
        noiseReverb.connect(automationFilter);
        break;
      }
      case 'accordion': {
        const accVibrato = new Tone.Vibrato({ frequency: 5, depth: 0.08 });
        const accChorus = new Tone.Chorus({ frequency: 1.5, delayTime: 3, depth: 0.5, wet: 0.2 }).start();
        const accReverb = new Tone.Reverb({ decay: 1.5, wet: 0.25 });
        effects.push(accVibrato, accChorus, accReverb);
        namedNodes.chorus = accChorus;
        namedNodes.reverb = accReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(accVibrato);
        accVibrato.connect(accChorus);
        accChorus.connect(accReverb);
        accReverb.connect(automationFilter);
        break;
      }
      case 'glockenspiel': {
        const glockReverb = new Tone.Reverb({ decay: 2.5, wet: 0.4 });
        const glockChorus = new Tone.Chorus({ frequency: 2, delayTime: 2, depth: 0.15, wet: 0.1 }).start();
        effects.push(glockReverb, glockChorus);
        namedNodes.reverb = glockReverb;
        namedNodes.chorus = glockChorus;
        if (isDrumKit(instrument)) break;
        instrument.connect(glockReverb);
        glockReverb.connect(glockChorus);
        glockChorus.connect(automationFilter);
        break;
      }
      case 'rain': {
        const rainBPF = new Tone.Filter({ frequency: 3000, type: 'bandpass', Q: 0.8 });
        const rainAutoFilter = new Tone.AutoFilter({ frequency: 0.3, baseFrequency: 800, octaves: 3, depth: 0.4 }).start();
        const rainReverb = new Tone.Reverb({ decay: 4, wet: 0.6 });
        effects.push(rainBPF, rainAutoFilter, rainReverb);
        namedNodes.reverb = rainReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(rainBPF);
        rainBPF.connect(rainAutoFilter);
        rainAutoFilter.connect(rainReverb);
        rainReverb.connect(automationFilter);
        break;
      }
      case 'wind': {
        const windBPF = new Tone.Filter({ frequency: 1200, type: 'bandpass', Q: 0.5 });
        const windAutoFilter = new Tone.AutoFilter({ frequency: 0.15, baseFrequency: 400, octaves: 4, depth: 0.6 }).start();
        const windReverb = new Tone.Reverb({ decay: 5, wet: 0.5 });
        effects.push(windBPF, windAutoFilter, windReverb);
        namedNodes.reverb = windReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(windBPF);
        windBPF.connect(windAutoFilter);
        windAutoFilter.connect(windReverb);
        windReverb.connect(automationFilter);
        break;
      }
      case 'ocean': {
        const oceanLPF = new Tone.Filter({ frequency: 800, type: 'lowpass', rolloff: -24 });
        const oceanAutoFilter = new Tone.AutoFilter({ frequency: 0.08, baseFrequency: 200, octaves: 3, depth: 0.7 }).start();
        const oceanReverb = new Tone.Reverb({ decay: 6, wet: 0.7 });
        effects.push(oceanLPF, oceanAutoFilter, oceanReverb);
        namedNodes.reverb = oceanReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(oceanLPF);
        oceanLPF.connect(oceanAutoFilter);
        oceanAutoFilter.connect(oceanReverb);
        oceanReverb.connect(automationFilter);
        break;
      }
      case 'musicbox': {
        const mbChorus = new Tone.Chorus({ frequency: 0.5, delayTime: 3, depth: 0.3, wet: 0.15 }).start();
        const mbHPF = new Tone.Filter({ frequency: 500, type: 'highpass' });
        const mbReverb = new Tone.Reverb({ decay: 2, wet: 0.35 });
        effects.push(mbChorus, mbHPF, mbReverb);
        namedNodes.chorus = mbChorus;
        namedNodes.reverb = mbReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(mbChorus);
        mbChorus.connect(mbHPF);
        mbHPF.connect(mbReverb);
        mbReverb.connect(automationFilter);
        break;
      }
      case 'rhodes': {
        const rhodesTremolo = new Tone.Tremolo({ frequency: 3.5, depth: 0.3 }).start();
        const rhodesChorus = new Tone.Chorus({ frequency: 1.2, delayTime: 3, depth: 0.5, wet: 0.2 }).start();
        const rhodesReverb = new Tone.Reverb({ decay: 2, wet: 0.3 });
        effects.push(rhodesTremolo, rhodesChorus, rhodesReverb);
        namedNodes.chorus = rhodesChorus;
        namedNodes.reverb = rhodesReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(rhodesTremolo);
        rhodesTremolo.connect(rhodesChorus);
        rhodesChorus.connect(rhodesReverb);
        rhodesReverb.connect(automationFilter);
        break;
      }
      case 'supersaw': {
        const ssChorus = new Tone.Chorus({ frequency: 1, delayTime: 3, depth: 0.6, wet: 0.3 }).start();
        const ssDist = new Tone.Distortion({ distortion: 0.1, wet: 0.2 });
        const ssReverb = new Tone.Reverb({ decay: 2, wet: 0.3 });
        const ssComp = new Tone.Compressor({ threshold: -12, ratio: 3 });
        effects.push(ssChorus, ssDist, ssReverb, ssComp);
        namedNodes.chorus = ssChorus;
        namedNodes.distortion = ssDist;
        namedNodes.reverb = ssReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(ssChorus);
        ssChorus.connect(ssDist);
        ssDist.connect(ssReverb);
        ssReverb.connect(ssComp);
        ssComp.connect(automationFilter);
        break;
      }
      case 'didgeridoo': {
        const didgLPF = new Tone.Filter({ frequency: 600, type: 'lowpass', rolloff: -12 });
        const didgAutoFilter = new Tone.AutoFilter({ frequency: 2, baseFrequency: 80, octaves: 2, depth: 0.3 }).start();
        const didgReverb = new Tone.Reverb({ decay: 4, wet: 0.5 });
        const didgComp = new Tone.Compressor({ threshold: -12, ratio: 3 });
        effects.push(didgLPF, didgAutoFilter, didgReverb, didgComp);
        namedNodes.reverb = didgReverb;
        if (isDrumKit(instrument)) break;
        instrument.connect(didgLPF);
        didgLPF.connect(didgAutoFilter);
        didgAutoFilter.connect(didgReverb);
        didgReverb.connect(didgComp);
        didgComp.connect(automationFilter);
        break;
      }
      default: {
        // Fallback: connect instrument directly to automation filter
        if (isDrumKit(instrument)) {
          instrument.noise.connect(automationFilter);
          instrument.membrane.connect(automationFilter);
          instrument.metal.connect(automationFilter);
        } else {
          instrument.connect(automationFilter);
        }
        break;
      }
    }

    // Automation filter → sidechain gain → channel → master
    const sidechainGain = new Tone.Gain(1);
    automationFilter.connect(sidechainGain);
    sidechainGain.connect(channel);
    this.sidechainGains.set(trackId, sidechainGain);
    effects.push(sidechainGain);
    this.perTrackEffects.set(trackId, effects);
    this.trackEffectNodes.set(trackId, namedNodes);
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

  /**
   * Read current effect parameter values for a track.
   * Returns null for effects not present in the track's chain.
   */
  getTrackEffectState(trackId: string): TrackEffectState | null {
    const channel = this.trackChannels.get(trackId);
    const nodes = this.trackEffectNodes.get(trackId);
    if (!channel || !nodes) return null;

    const dbToLinear = (db: number) => db <= -60 ? 0 : Math.pow(10, db / 20);

    return {
      volume: dbToLinear(channel.volume.value),
      pan: channel.pan.value,
      filterCutoff: nodes.automationFilter.frequency.value as number,
      filterResonance: nodes.automationFilter.Q.value as number,
      reverbWet: nodes.reverb ? (nodes.reverb.wet.value as number) : null,
      delayWet: nodes.delay ? (nodes.delay.wet.value as number) : null,
      delayFeedback: nodes.delay ? (nodes.delay.feedback.value as number) : null,
      distortion: nodes.distortion ? nodes.distortion.distortion : null,
      chorusWet: nodes.chorus ? (nodes.chorus.wet.value as number) : null,
    };
  }

  /** Get the named effect nodes for a track (for direct inspection) */
  getTrackEffectNodes(trackId: string): TrackEffectNodes | undefined {
    return this.trackEffectNodes.get(trackId);
  }

  /**
   * Set an automatable parameter on a track's effect chain.
   * Uses rampTo() for smooth transitions.
   */
  setTrackParam(trackId: string, param: AutomatableParam, value: number): void {
    const channel = this.trackChannels.get(trackId);
    const nodes = this.trackEffectNodes.get(trackId);

    switch (param) {
      case 'volume':
        if (channel) {
          channel.volume.rampTo(value <= 0.001 ? -60 : 20 * Math.log10(Math.max(0.001, value)), 0.05);
        }
        break;
      case 'pan':
        if (channel) {
          channel.pan.rampTo(Math.max(-1, Math.min(1, value)), 0.05);
        }
        break;
      case 'filterCutoff':
        if (nodes?.automationFilter) {
          nodes.automationFilter.frequency.rampTo(Math.max(20, Math.min(20000, value)), 0.05);
        }
        break;
      case 'filterResonance':
        if (nodes?.automationFilter) {
          nodes.automationFilter.Q.rampTo(Math.max(0, Math.min(20, value)), 0.05);
        }
        break;
      case 'reverbWet':
        if (nodes?.reverb) {
          nodes.reverb.wet.rampTo(Math.max(0, Math.min(1, value)), 0.05);
        }
        break;
      case 'delayWet':
        if (nodes?.delay) {
          nodes.delay.wet.rampTo(Math.max(0, Math.min(1, value)), 0.05);
        }
        break;
      case 'delayFeedback':
        if (nodes?.delay) {
          nodes.delay.feedback.rampTo(Math.max(0, Math.min(0.95, value)), 0.05);
        }
        break;
      case 'distortion':
        if (nodes?.distortion) {
          nodes.distortion.distortion = Math.max(0, Math.min(1, value));
        }
        break;
      case 'chorusWet':
        if (nodes?.chorus) {
          nodes.chorus.wet.rampTo(Math.max(0, Math.min(1, value)), 0.05);
        }
        break;
      case 'tempo':
        // Tempo is handled globally, not per-track.
        // Use direct assignment instead of rampTo — the automation engine already
        // interpolates smoothly at 16th-note resolution, and overlapping rampTo
        // calls on the Transport BPM can corrupt Tone.js's internal TickSource.
        Tone.getTransport().bpm.value = Math.max(20, Math.min(300, value));
        break;
    }
  }

  // ── Sidechain Compression (Ducking) ──────────────────────

  setupSidechain(sourceTrackId: string, targetTrackId: string): void {
    if (!this.sidechainTargets.has(sourceTrackId)) {
      this.sidechainTargets.set(sourceTrackId, new Set());
    }
    this.sidechainTargets.get(sourceTrackId)!.add(targetTrackId);
  }

  clearSidechain(targetTrackId: string): void {
    for (const [, targets] of this.sidechainTargets) {
      targets.delete(targetTrackId);
    }
  }

  /** Trigger sidechain duck on all targets of the given source track */
  triggerSidechainDuck(sourceTrackId: string, time?: number): void {
    const targets = this.sidechainTargets.get(sourceTrackId);
    if (!targets || targets.size === 0) return;
    const now = time ?? Tone.now();
    for (const targetId of targets) {
      const gain = this.sidechainGains.get(targetId);
      if (!gain) continue;
      // Duck: -12dB (≈0.25 linear) in 100ms attack, release back in 200ms
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.01);  // fast attack
      gain.gain.linearRampToValueAtTime(1.0, now + 0.21);   // 200ms release
    }
  }

  // ── Convolution Reverb ──────────────────────────────────

  setReverbPreset(preset: ReverbPreset): void {
    if (preset === this.currentReverbPreset) return;

    if (preset === 'algorithmic') {
      // Switch back to algorithmic reverb
      if (this.masterConvolver) {
        this.masterCompressor.disconnect(this.masterConvolver);
        this.masterConvolver.disconnect(this.masterLimiter);
        this.masterConvolver.dispose();
        this.masterConvolver = null;
      }
      this.masterCompressor.connect(this.masterReverb);
      this.masterReverb.connect(this.masterLimiter);
      this.currentReverbPreset = 'algorithmic';
      return;
    }

    // Generate synthetic impulse response for the preset
    const ir = this.generateIR(preset);

    // Disconnect current reverb from chain
    if (this.currentReverbPreset === 'algorithmic') {
      this.masterCompressor.disconnect(this.masterReverb);
      this.masterReverb.disconnect(this.masterLimiter);
    } else if (this.masterConvolver) {
      this.masterCompressor.disconnect(this.masterConvolver);
      this.masterConvolver.disconnect(this.masterLimiter);
      this.masterConvolver.dispose();
    }

    // Create convolver with generated IR
    this.masterConvolver = new Tone.Convolver(ir);
    this.masterConvolver.wet.value = 0.3;
    this.masterCompressor.connect(this.masterConvolver);
    this.masterConvolver.connect(this.masterLimiter);
    this.currentReverbPreset = preset;
  }

  getReverbPreset(): ReverbPreset { return this.currentReverbPreset; }

  private generateIR(preset: ReverbPreset): AudioBuffer {
    const ctx = Tone.getContext().rawContext;
    const sampleRate = ctx.sampleRate;

    // Preset parameters: duration (seconds), decay rate, lowpass cutoff (Hz)
    let duration: number, decay: number, cutoff: number;
    switch (preset) {
      case 'hall':       duration = 3.0; decay = 2.0; cutoff = 8000;  break;
      case 'cathedral':  duration = 5.0; decay = 1.2; cutoff = 4000;  break;
      case 'plate':      duration = 1.5; decay = 4.0; cutoff = 16000; break;
      case 'room':       duration = 0.8; decay = 5.0; cutoff = 10000; break;
      default:           duration = 2.0; decay = 2.5; cutoff = 8000;  break;
    }

    const length = Math.ceil(sampleRate * duration);
    const buffer = ctx.createBuffer(2, length, sampleRate);
    // One-pole lowpass coefficient
    const rc = 1.0 / (2 * Math.PI * cutoff);
    const dt = 1.0 / sampleRate;
    const alpha = dt / (rc + dt);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let prev = 0;
      for (let i = 0; i < length; i++) {
        const t = i / sampleRate;
        const noise = Math.random() * 2 - 1;
        const filtered = alpha * noise + (1 - alpha) * prev;
        prev = filtered;
        data[i] = filtered * Math.exp(-decay * t);
      }
    }
    return buffer;
  }

  dispose() {
    // Disconnect before dispose to prevent orphaned Web Audio graph connections
    for (const [, effects] of this.perTrackEffects) {
      effects.forEach(e => {
        try { e.disconnect(); } catch { /* already disconnected */ }
        e.dispose();
      });
    }
    for (const [, gain] of this.sidechainGains) {
      try { gain.disconnect(); } catch { /* already disconnected */ }
      gain.dispose();
    }
    for (const [, channel] of this.trackChannels) {
      try { channel.disconnect(); } catch { /* already disconnected */ }
      channel.dispose();
    }
    this.perTrackEffects.clear();
    this.trackChannels.clear();
    this.trackEffectNodes.clear();
    this.sidechainGains.clear();
    this.sidechainTargets.clear();
    if (this.masterConvolver) {
      try { this.masterConvolver.disconnect(); } catch { /* already disconnected */ }
      this.masterConvolver.dispose();
      this.masterConvolver = null;
    }
    try { this.masterChannel.disconnect(); } catch { /* already disconnected */ }
    this.masterChannel.dispose();
    try { this.masterCompressor.disconnect(); } catch { /* already disconnected */ }
    this.masterCompressor.dispose();
    try { this.masterReverb.disconnect(); } catch { /* already disconnected */ }
    this.masterReverb.dispose();
    try { this.masterLimiter.disconnect(); } catch { /* already disconnected */ }
    this.masterLimiter.dispose();
  }
}
