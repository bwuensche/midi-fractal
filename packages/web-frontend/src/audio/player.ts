import * as Tone from 'tone';
import type { Composition, Note, InstrumentType } from '../types';
import { createInstruments, isDrumKit, isPluckSynth, type Instrument } from './instruments';
import { EffectsManager } from './effects';

export type BeatCallback = (beat: number) => void;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToNoteName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const note = NOTE_NAMES[pitch % 12];
  return `${note}${octave}`;
}

export class AudioPlayer {
  private instruments: Map<InstrumentType, Instrument>;
  private effects: EffectsManager;
  private beatCallbacks: BeatCallback[] = [];
  private scheduledEvents: number[] = [];
  private beatEvent: number | null = null;

  constructor() {
    this.effects = new EffectsManager();
    this.instruments = createInstruments();
  }

  scheduleComposition(composition: Composition) {
    this.clearScheduled();

    const { tempo } = composition.metadata;
    Tone.getTransport().bpm.value = tempo;

    // Dispose old effects and instruments, rebuild with track-aware routing
    this.disposeInstruments();
    this.effects.dispose();
    this.effects = new EffectsManager();

    // Build a map of instrument type -> trackId for effects routing
    const trackIds = new Map<InstrumentType, string>();
    for (const track of composition.tracks) {
      // Use the first track of each instrument type for effects routing
      if (!trackIds.has(track.instrument)) {
        trackIds.set(track.instrument, track.id);
      }
    }

    this.instruments = createInstruments(this.effects, trackIds);

    // Apply track volume and mute settings
    for (const track of composition.tracks) {
      this.effects.setTrackVolume(track.id, track.volume);
      this.effects.muteTrack(track.id, track.muted);
    }

    for (const track of composition.tracks) {
      if (track.muted) continue;
      const instrument = this.instruments.get(track.instrument);
      if (!instrument) continue;

      // Sort notes by startBeat to ensure monotonically increasing schedule times
      const sortedNotes = [...track.notes].sort((a, b) => a.startBeat - b.startBeat);
      this.lastScheduledTime = -1;
      this.scheduleOffset = 0;
      for (const note of sortedNotes) {
        this.scheduleNote(note, instrument, track.instrument, track.volume);
      }
    }

    // Schedule a repeating beat callback every quarter note
    this.beatEvent = Tone.getTransport().scheduleRepeat((time) => {
      const beat = Tone.getTransport().position;
      // Parse position string "bars:beats:sixteenths" to a beat number
      const parts = (beat as string).split(':');
      const totalBeat = parseFloat(parts[0]) * 4 + parseFloat(parts[1]) + parseFloat(parts[2]) / 4;
      // Use Tone.getDraw() for UI-safe callbacks
      Tone.getDraw().schedule(() => {
        this.beatCallbacks.forEach((cb) => cb(totalBeat));
      }, time);
    }, '4n');
  }

  private lastScheduledTime = -1;
  private scheduleOffset = 0;

  private scheduleNote(note: Note, instrument: Instrument, type: InstrumentType, volume: number) {
    const beatTime = note.startBeat - 1;
    const durationInBeats = `0:${note.duration}:0`;

    // For monophonic drum synths, stagger simultaneous hits by a tiny amount
    // to avoid "start time must be strictly greater than previous start time"
    if (type === 'drums') {
      if (beatTime <= this.lastScheduledTime) {
        this.scheduleOffset += 0.001;
      } else {
        this.scheduleOffset = 0;
      }
      this.lastScheduledTime = beatTime;
    }

    const adjustedTime = beatTime + (type === 'drums' ? this.scheduleOffset : 0);
    const timeInBeats = `0:${adjustedTime}:0`;

    const eventId = Tone.getTransport().schedule((time) => {
      try {
        if (type === 'drums' && isDrumKit(instrument)) {
          if (note.pitch < 40) {
            instrument.membrane.triggerAttackRelease(
              midiToNoteName(note.pitch),
              durationInBeats,
              time,
              (note.velocity / 127) * volume
            );
          } else if (note.pitch <= 70) {
            instrument.noise.triggerAttackRelease(
              durationInBeats,
              time,
              (note.velocity / 127) * volume
            );
          } else {
            // MetalSynth uses frequency in Hz
            const freq = Tone.Frequency(note.pitch, 'midi').toFrequency();
            instrument.metal.triggerAttackRelease(
              freq as unknown as string,
              durationInBeats,
              time,
              (note.velocity / 127) * volume
            );
          }
        } else if (isPluckSynth(instrument)) {
          instrument.triggerAttack(midiToNoteName(note.pitch), time);
        } else if (!isDrumKit(instrument)) {
          instrument.triggerAttackRelease(
            midiToNoteName(note.pitch),
            durationInBeats,
            time,
            (note.velocity / 127) * volume
          );
        }
      } catch {
        // Silently handle scheduling conflicts from simultaneous notes
      }
    }, timeInBeats);

    this.scheduledEvents.push(eventId);
  }

  private clearScheduled() {
    for (const id of this.scheduledEvents) {
      Tone.getTransport().clear(id);
    }
    this.scheduledEvents = [];
    if (this.beatEvent !== null) {
      Tone.getTransport().clear(this.beatEvent);
      this.beatEvent = null;
    }
  }

  private disposeInstruments() {
    this.instruments.forEach((inst) => {
      if (isDrumKit(inst)) {
        inst.noise.dispose();
        inst.membrane.dispose();
        inst.metal.dispose();
      } else {
        inst.dispose();
      }
    });
  }

  play() {
    Tone.getTransport().start();
  }

  pause() {
    Tone.getTransport().pause();
  }

  stop() {
    Tone.getTransport().stop();
    Tone.getTransport().position = 0;
  }

  onBeat(cb: BeatCallback) {
    this.beatCallbacks.push(cb);
  }

  destroy() {
    this.stop();
    this.clearScheduled();
    this.disposeInstruments();
    this.effects.dispose();
    this.beatCallbacks = [];
  }
}
