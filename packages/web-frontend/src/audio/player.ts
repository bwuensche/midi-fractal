import * as Tone from 'tone';
import type { Composition, Note, InstrumentType } from '../types';
import { createInstruments, isDrumKit, isPluckSynth, type Instrument } from './instruments';
import { EffectsManager } from './effects';
import { AutomationEngine } from './automation-engine';

export type BeatCallback = (beat: number) => void;
export type NoteCallback = (note: Note) => void;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToNoteName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const note = NOTE_NAMES[pitch % 12];
  return `${note}${octave}`;
}

export class AudioPlayer {
  private instruments: Map<InstrumentType, Instrument>;
  private effects: EffectsManager;
  private automationEngine: AutomationEngine;
  private beatCallbacks: BeatCallback[] = [];
  private noteCallbacks: NoteCallback[] = [];
  private scheduledEvents: number[] = [];
  private beatEvent: number | null = null;
  private automationEvent: number | null = null;

  constructor() {
    this.effects = new EffectsManager();
    this.automationEngine = new AutomationEngine(this.effects);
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
    this.automationEngine = new AutomationEngine(this.effects);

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
      this.effects.setTrackVolume(track.id, track.volume ?? 0.8);
      this.effects.muteTrack(track.id, track.muted ?? false);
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
        this.scheduleNote(note, instrument, track.instrument, track.volume ?? 0.8);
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
        this.beatCallbacks.forEach((cb) => cb(totalBeat + 1));
      }, time);
    }, '4n');

    // Set up automation lanes
    this.automationEngine.setLanes(composition.automation ?? []);

    // Schedule automation evaluation at 16th-note resolution for smooth parameter changes
    this.automationEvent = Tone.getTransport().scheduleRepeat(() => {
      const pos = Tone.getTransport().position;
      const parts = (pos as string).split(':');
      const totalBeat = parseFloat(parts[0]) * 4 + parseFloat(parts[1]) + parseFloat(parts[2]) / 4;
      // Convert to 1-based beat position to match automation point beats
      this.automationEngine.applyAtBeat(totalBeat + 1);
    }, '16n');

  }

  private lastScheduledTime = -1;
  private scheduleOffset = 0;

  private humanizeNote(beatTime: number, velocity: number, type: InstrumentType): { time: number; velocity: number } {
    // Timing jitter: tighter for drums, looser for pads
    const jitterMap: Partial<Record<InstrumentType, number>> = {
      drums: 0.005, bass: 0.008, piano: 0.01, lead: 0.01,
      strings: 0.015, pad: 0.02, harp: 0.012, bells: 0.01,
    };
    const maxJitter = jitterMap[type] ?? 0.012;
    const timeOffset = (Math.random() * 2 - 1) * maxJitter;

    // Velocity variation: subtle for drums, more for melodic
    const velRange = type === 'drums' ? 5 : 8;
    const velOffset = Math.round((Math.random() * 2 - 1) * velRange);

    return {
      time: Math.max(0, beatTime + timeOffset),
      velocity: Math.max(1, Math.min(127, velocity + velOffset)),
    };
  }

  private scheduleNote(note: Note, instrument: Instrument, type: InstrumentType, volume: number) {
    const rawBeatTime = note.startBeat - 1;
    const humanized = this.humanizeNote(rawBeatTime, note.velocity, type);
    const beatTime = humanized.time;
    const humanizedVelocity = humanized.velocity;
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
      // Notify note callbacks (UI-safe via Tone.getDraw)
      Tone.getDraw().schedule(() => {
        this.noteCallbacks.forEach((cb) => cb(note));
      }, time);

      try {
        if (type === 'drums' && isDrumKit(instrument)) {
          const vel = (humanizedVelocity / 127) * volume;
          if (note.pitch <= 40) {
            // Kicks and low toms
            instrument.membrane.triggerAttackRelease(
              midiToNoteName(note.pitch),
              durationInBeats,
              time,
              vel
            );
          } else if (note.pitch <= 53) {
            // Snare, clap, rim, mid toms — shorter duration for snappiness
            const snareDur = note.pitch <= 45 ? durationInBeats : '0:0.08:0';
            instrument.noise.triggerAttackRelease(
              snareDur,
              time,
              vel
            );
          } else {
            // Hihats and cymbals — open vs closed differentiation
            const freq = Tone.Frequency(note.pitch, 'midi').toFrequency();
            const isOpen = note.pitch === 46 || note.pitch >= 49;
            const hihatDur = isOpen ? durationInBeats : '0:0.05:0';
            instrument.metal.triggerAttackRelease(
              freq,
              hihatDur,
              time,
              vel
            );
          }
        } else if (isPluckSynth(instrument)) {
          instrument.triggerAttack(midiToNoteName(note.pitch), time);
        } else if (!isDrumKit(instrument)) {
          instrument.triggerAttackRelease(
            midiToNoteName(note.pitch),
            durationInBeats,
            time,
            (humanizedVelocity / 127) * volume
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
    if (this.automationEvent !== null) {
      Tone.getTransport().clear(this.automationEvent);
      this.automationEvent = null;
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

  onNote(cb: NoteCallback) {
    this.noteCallbacks.push(cb);
  }

  destroy() {
    this.stop();
    this.clearScheduled();
    this.disposeInstruments();
    this.effects.dispose();
    this.beatCallbacks = [];
    this.noteCallbacks = [];
  }
}
