/**
 * Offline audio rendering using Tone.js Offline context.
 * Renders the full composition to an AudioBuffer without real-time playback,
 * then pre-analyzes it for beat/energy data used during frame rendering.
 */
import * as Tone from 'tone';
import type { Composition, Note, InstrumentType, TrackExpression } from '../types';
import { createInstruments, isDrumKit, isPluckSynth, type Instrument } from '../audio/instruments';
import { EffectsManager } from '../audio/effects';
import { ExpressionEngine } from '../audio/expression-engine';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToNoteName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const note = NOTE_NAMES[pitch % 12];
  return `${note}${octave}`;
}

/** Pre-computed analysis data per frame for the offline renderer. */
export interface FrameAudioData {
  bass: number;
  mid: number;
  high: number;
  rms: number;
  isBeat: boolean;
  beatStrength: number;
  spectralCentroid: number;
}

/**
 * Compute the last beat in the composition (across all tracks).
 */
export function getCompositionLastBeat(composition: Composition): number {
  let lastBeat = 0;
  for (const track of composition.tracks) {
    for (const note of track.notes) {
      const end = note.startBeat + note.duration;
      if (end > lastBeat) lastBeat = end;
    }
  }
  return lastBeat;
}

/**
 * Compute the total duration of a composition in seconds.
 */
export function getCompositionDuration(composition: Composition): number {
  const lastBeat = getCompositionLastBeat(composition);
  const tempo = composition.metadata.tempo;
  // Add a small tail (2 seconds) for reverb tails and release envelopes
  return (lastBeat / (tempo / 60)) + 2;
}

/**
 * Render the composition audio offline to an AudioBuffer.
 * Uses Tone.Offline to run the synthesis without real-time audio output.
 */
export async function renderOfflineAudio(
  composition: Composition,
  onProgress?: (progress: number) => void,
): Promise<AudioBuffer> {
  const duration = getCompositionDuration(composition);
  const sampleRate = 44100;

  const buffer = await Tone.Offline(({ transport }) => {
    transport.bpm.value = composition.metadata.tempo;

    // Build effects + instruments inside the offline context
    const effects = new EffectsManager();
    const expressionEngine = new ExpressionEngine();

    // Map of instrument type -> trackId for effects routing
    const trackIds = new Map<InstrumentType, string>();
    for (const track of composition.tracks) {
      if (!trackIds.has(track.instrument)) {
        trackIds.set(track.instrument, track.id);
      }
    }

    const instruments = createInstruments(effects, trackIds);

    // Apply track volumes
    for (const track of composition.tracks) {
      effects.setTrackVolume(track.id, track.volume ?? 0.8);
      effects.muteTrack(track.id, track.muted ?? false);
    }

    // Schedule all notes
    for (const track of composition.tracks) {
      if (track.muted) continue;
      const instrument = instruments.get(track.instrument);
      if (!instrument) continue;

      expressionEngine.setTrackNotes(track.id, track.notes);

      const sortedNotes = [...track.notes].sort((a, b) => a.startBeat - b.startBeat);
      let lastScheduledTime = -1;
      let scheduleOffset = 0;

      for (const note of sortedNotes) {
        const processed = expressionEngine.processNote(note, track.instrument, track.expression);
        const beatTime = processed.time;
        const humanizedVelocity = processed.velocity;
        const durationInBeats = `0:${processed.duration}:0`;

        // Stagger drums like the live player does
        if (track.instrument === 'drums') {
          if (beatTime <= lastScheduledTime) {
            scheduleOffset += 0.001;
          } else {
            scheduleOffset = 0;
          }
          lastScheduledTime = beatTime;
        }

        const adjustedTime = beatTime + (track.instrument === 'drums' ? scheduleOffset : 0);
        const timeInBeats = `0:${adjustedTime}:0`;
        const volume = track.volume ?? 0.8;

        transport.schedule((time: number) => {
          try {
            scheduleInstrumentNote(
              instrument, track.instrument, note, humanizedVelocity,
              durationInBeats, volume, time, processed.synthParams,
            );
          } catch {
            // Silently handle scheduling conflicts
          }
        }, timeInBeats);
      }
    }

    // Start transport
    transport.start(0);

    // Report progress (approximately, since offline render runs as fast as possible)
    if (onProgress) {
      const progressInterval = 0.25; // check 4 times per second of audio
      const steps = Math.ceil(duration / progressInterval);
      for (let i = 0; i < steps; i++) {
        transport.schedule(() => {
          onProgress(Math.min(1, i / steps));
        }, i * progressInterval);
      }
    }
  }, duration, 2, sampleRate);

  // Tone.Offline returns a ToneAudioBuffer; extract the underlying AudioBuffer
  const audioBuffer = (buffer as any).get() as AudioBuffer;
  if (!audioBuffer) {
    throw new Error('Offline audio rendering produced no output');
  }
  return audioBuffer;
}

function scheduleInstrumentNote(
  instrument: Instrument,
  type: InstrumentType,
  note: Note,
  velocity: number,
  durationInBeats: string,
  volume: number,
  time: number,
  synthParams?: { modulationIndex?: number },
): void {
  if (type === 'drums' && isDrumKit(instrument)) {
    const vel = (velocity / 127) * volume;
    if (note.pitch <= 40) {
      instrument.membrane.triggerAttackRelease(
        midiToNoteName(note.pitch), durationInBeats, time, vel,
      );
    } else if (note.pitch <= 53) {
      const snareDur = note.pitch <= 45 ? durationInBeats : '0:0.08:0';
      instrument.noise.triggerAttackRelease(snareDur, time, vel);
    } else {
      const freq = Tone.Frequency(note.pitch, 'midi').toFrequency();
      const isOpen = note.pitch === 46 || note.pitch >= 49;
      const hihatDur = isOpen ? durationInBeats : '0:0.05:0';
      instrument.metal.triggerAttackRelease(freq, hihatDur, time, vel);
    }
  } else if (isPluckSynth(instrument)) {
    instrument.triggerAttack(midiToNoteName(note.pitch), time);
  } else if (!isDrumKit(instrument)) {
    if (synthParams?.modulationIndex !== undefined) {
      try {
        (instrument as any).set({ modulationIndex: synthParams.modulationIndex });
      } catch {
        // Not all synth types support modulationIndex
      }
    }
    instrument.triggerAttackRelease(
      midiToNoteName(note.pitch), durationInBeats, time,
      (velocity / 127) * volume,
    );
  }
}

/**
 * Pre-analyze an AudioBuffer to produce per-frame audio data.
 * This simulates what AudioAnalyzer does in real-time, but on the
 * full buffer in advance, producing a simple bass/mid/high/rms
 * approximation at each frame timestamp.
 */
export function preAnalyzeAudio(
  buffer: AudioBuffer,
  fps: number,
  totalFrames: number,
): FrameAudioData[] {
  const sampleRate = buffer.sampleRate;
  const channelData = buffer.getChannelData(0); // Use first channel
  const secondChannel = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : null;

  // Mix to mono if stereo
  const monoData = new Float32Array(channelData.length);
  for (let i = 0; i < channelData.length; i++) {
    monoData[i] = secondChannel
      ? (channelData[i] + secondChannel[i]) * 0.5
      : channelData[i];
  }

  const windowSize = 2048; // FFT window size
  const frames: FrameAudioData[] = [];
  let prevRms = 0;

  for (let f = 0; f < totalFrames; f++) {
    const timeInSeconds = f / fps;
    const sampleCenter = Math.floor(timeInSeconds * sampleRate);
    const start = Math.max(0, sampleCenter - Math.floor(windowSize / 2));
    const end = Math.min(monoData.length, start + windowSize);

    // Compute RMS
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      sumSq += monoData[i] * monoData[i];
    }
    const rms = Math.min(1, Math.sqrt(sumSq / (end - start)) * 3);

    // Simple energy estimation per frequency band via zero-crossing and amplitude
    // For a more accurate result we'd use FFT, but this approximation is
    // sufficient for driving visuals in offline mode.
    let bassEnergy = 0;
    let midEnergy = 0;
    let highEnergy = 0;
    let zeroCrossings = 0;

    for (let i = start + 1; i < end; i++) {
      const diff = monoData[i] - monoData[i - 1];
      const absDiff = Math.abs(diff);

      if ((monoData[i] >= 0) !== (monoData[i - 1] >= 0)) {
        zeroCrossings++;
      }

      // Use amplitude-weighted frequency estimation
      const amp = Math.abs(monoData[i]);
      bassEnergy += amp * Math.max(0, 1 - zeroCrossings / (end - start) * 8);
      highEnergy += amp * Math.max(0, zeroCrossings / (end - start) * 4 - 1);
      midEnergy += amp;
    }

    const len = end - start;
    const bass = Math.min(1, (bassEnergy / len) * 6);
    const mid = Math.min(1, (midEnergy / len) * 4);
    const high = Math.min(1, (highEnergy / len) * 8);

    // Approximate spectral centroid from zero-crossing rate
    const zcRate = zeroCrossings / len;
    const spectralCentroid = Math.min(1, zcRate * 4);

    // Simple beat detection: significant RMS increase
    const rmsChange = rms - prevRms;
    const isBeat = rmsChange > 0.05 && rms > 0.1;
    const beatStrength = isBeat ? Math.min(1, rmsChange * 5) : 0;
    prevRms = rms;

    frames.push({
      bass, mid, high, rms, isBeat, beatStrength, spectralCentroid,
    });
  }

  return frames;
}
