import * as Tone from 'tone';
import type { Composition, Note, InstrumentType } from '../types';
import { createInstruments, isDrumKit, type Instrument } from './instruments';

export type BeatCallback = (beat: number) => void;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToNoteName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const note = NOTE_NAMES[pitch % 12];
  return `${note}${octave}`;
}

export class AudioPlayer {
  private instruments: Map<InstrumentType, Instrument>;
  private beatCallbacks: BeatCallback[] = [];
  private scheduledEvents: number[] = [];
  private beatEvent: number | null = null;

  constructor() {
    this.instruments = createInstruments();
  }

  scheduleComposition(composition: Composition) {
    this.clearScheduled();

    const { tempo } = composition.metadata;
    Tone.getTransport().bpm.value = tempo;

    for (const track of composition.tracks) {
      if (track.muted) continue;
      const instrument = this.instruments.get(track.instrument);
      if (!instrument) continue;

      for (const note of track.notes) {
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

  private scheduleNote(note: Note, instrument: Instrument, type: InstrumentType, volume: number) {
    const timeInBeats = `0:${note.startBeat - 1}:0`;
    const durationInBeats = `0:${note.duration}:0`;

    const eventId = Tone.getTransport().schedule((time) => {
      if (type === 'drums' && isDrumKit(instrument)) {
        // Low pitches -> membrane (kick), high pitches -> noise (hi-hat/snare)
        if (note.pitch < 50) {
          instrument.membrane.triggerAttackRelease(
            midiToNoteName(note.pitch),
            durationInBeats,
            time,
            (note.velocity / 127) * volume
          );
        } else {
          instrument.noise.triggerAttackRelease(
            durationInBeats,
            time,
            (note.velocity / 127) * volume
          );
        }
      } else if (!isDrumKit(instrument)) {
        instrument.triggerAttackRelease(
          midiToNoteName(note.pitch),
          durationInBeats,
          time,
          (note.velocity / 127) * volume
        );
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
    this.instruments.forEach((inst) => {
      if (isDrumKit(inst)) {
        inst.noise.dispose();
        inst.membrane.dispose();
      } else {
        inst.dispose();
      }
    });
    this.beatCallbacks = [];
  }
}
