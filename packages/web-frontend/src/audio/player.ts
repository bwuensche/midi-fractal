import * as Tone from 'tone';
import type { Composition, Note, InstrumentType, TrackExpression } from '../types';
import { midiToNoteName } from '@midi-fractal/shared';
import { createInstruments, createInstrument, isDrumKit, isPluckSynth, isSampler, type Instrument } from './instruments';
import { EffectsManager, type ReverbPreset } from './effects';
import { AutomationEngine } from './automation-engine';
import { ExpressionEngine, type ProcessedNote } from './expression-engine';
import { SampleManager } from './sample-manager';

export type BeatCallback = (beat: number) => void;
export type NoteCallback = (note: Note) => void;

/** Safely parse Tone.Transport position string "bars:beats:sixteenths" to a beat number */
function parsePositionToBeat(pos: string | number, beatsPerBar: number = 4): number {
  const str = String(pos);
  const parts = str.split(':');
  if (parts.length < 3) return 0;
  const bars = parseFloat(parts[0]) || 0;
  const beats = parseFloat(parts[1]) || 0;
  const sixteenths = parseFloat(parts[2]) || 0;
  return bars * beatsPerBar + beats + sixteenths / 4;
}

export class AudioPlayer {
  private instruments: Map<string, Instrument>;
  private effects: EffectsManager;
  private automationEngine: AutomationEngine;
  private expressionEngine: ExpressionEngine;
  private beatCallback: BeatCallback | null = null;
  private noteCallback: NoteCallback | null = null;
  private scheduledEvents: number[] = [];
  private beatEvent: number | null = null;
  private automationEvent: number | null = null;
  private loopStartBeat: number | null = null;
  private loopEndBeat: number | null = null;
  private pendingSeekOffset: string | null = null;
  private lastScheduleError: string | null = null;
  private scheduleErrorCount = 0;
  private static readonly MAX_SCHEDULE_ERRORS = 50;

  constructor() {
    this.effects = new EffectsManager();
    this.automationEngine = new AutomationEngine(this.effects);
    this.expressionEngine = new ExpressionEngine();
    this.instruments = new Map();
  }

  scheduleComposition(composition: Composition) {
    this.clearScheduled();
    this.scheduleErrorCount = 0;
    this.lastScheduleError = null;

    const { tempo } = composition.metadata;
    Tone.getTransport().bpm.value = tempo;

    // Dispose old effects and instruments, rebuild with track-aware routing
    this.disposeInstruments();
    this.effects.dispose();
    this.effects = new EffectsManager();
    this.automationEngine = new AutomationEngine(this.effects);

    // Preload samples for all instruments in this composition
    SampleManager.instance.preloadForComposition(composition.tracks);

    // Create per-track instrument instances so tracks with the same type don't share a synth
    this.instruments = new Map();
    for (const track of composition.tracks) {
      const instrument = createInstrument(track.instrument);
      this.effects.connectInstrument(instrument, track.instrument, track.id);
      this.instruments.set(track.id, instrument);
    }

    // Apply track volume and mute settings
    for (const track of composition.tracks) {
      this.effects.setTrackVolume(track.id, track.volume ?? 0.8);
      this.effects.muteTrack(track.id, track.muted ?? false);
    }

    // Set up sidechain routing from composition data
    for (const track of composition.tracks) {
      if (track.sidechainSource) {
        this.effects.setupSidechain(track.sidechainSource, track.id);
      }
    }

    // Clear stale track data from previous compositions
    this.expressionEngine.clear();

    for (const track of composition.tracks) {
      if (track.muted) continue;
      const instrument = this.instruments.get(track.id);
      if (!instrument) continue;

      // Feed all track notes to the expression engine for phrase detection
      this.expressionEngine.setTrackNotes(track.id, track.notes);

      // Pre-process notes through expression engine, then sort by *processed* time
      // to ensure monotonically increasing schedule times (groove templates can reorder)
      const processed = track.notes.map(note => ({
        note,
        processed: this.expressionEngine.processNote(note, track.instrument, track.expression),
      }));
      processed.sort((a, b) => a.processed.time - b.processed.time);

      this.lastScheduledTime = -1;
      this.scheduleOffset = 0;
      for (const { note, processed: proc } of processed) {
        this.scheduleNoteProcessed(note, proc, instrument, track.instrument, track.volume ?? 0.8);
      }
    }

    // Schedule a repeating beat callback every quarter note
    this.beatEvent = Tone.getTransport().scheduleRepeat((time) => {
      const beat = Tone.getTransport().position;
      const totalBeat = parsePositionToBeat(beat as string);
      // Use Tone.getDraw() for UI-safe callbacks
      Tone.getDraw().schedule(() => {
        this.beatCallback?.(totalBeat + 1);
      }, time);
    }, '4n');

    // Set up automation lanes
    this.automationEngine.setLanes(composition.automation ?? []);

    // Schedule automation evaluation at 16th-note resolution for smooth parameter changes
    this.automationEvent = Tone.getTransport().scheduleRepeat(() => {
      const pos = Tone.getTransport().position;
      const totalBeat = parsePositionToBeat(pos as string);
      // Convert to 1-based beat position to match automation point beats
      this.automationEngine.applyAtBeat(totalBeat + 1);
    }, '16n');

  }

  private lastScheduledTime = -1;
  private scheduleOffset = 0;

  private scheduleNote(note: Note, instrument: Instrument, type: InstrumentType, volume: number, trackExpression?: TrackExpression) {
    const processed = this.expressionEngine.processNote(note, type, trackExpression);
    this.scheduleNoteProcessed(note, processed, instrument, type, volume);
  }

  private scheduleNoteProcessed(note: Note, processed: ProcessedNote, instrument: Instrument, type: InstrumentType, volume: number) {
    const beatTime = processed.time;
    const humanizedVelocity = processed.velocity;
    const durationInBeats = `0:${processed.duration}:0`;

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
      // Trigger sidechain ducking on target tracks
      if (type === 'drums') {
        this.effects.triggerSidechainDuck(note.trackId, time);
      }

      // Notify note callbacks (UI-safe via Tone.getDraw)
      Tone.getDraw().schedule(() => {
        this.noteCallback?.(note);
      }, time);

      try {
        if (type === 'drums' && isSampler(instrument)) {
          // Sampled drum kit — map MIDI pitches to sample note names
          const vel = (humanizedVelocity / 127) * volume;
          instrument.triggerAttackRelease(
            midiToNoteName(note.pitch),
            durationInBeats,
            time,
            vel
          );
        } else if (type === 'drums' && isDrumKit(instrument)) {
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
          // Apply per-note synth parameter overrides (dynamic synthesis)
          if (processed.synthParams?.modulationIndex !== undefined) {
            try {
              instrument.set({ modulationIndex: processed.synthParams.modulationIndex });
            } catch {
              // Not all synth types support modulationIndex — silently ignore
            }
          }
          instrument.triggerAttackRelease(
            midiToNoteName(note.pitch),
            durationInBeats,
            time,
            (humanizedVelocity / 127) * volume
          );
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg !== this.lastScheduleError) {
          console.warn(`[AudioPlayer] Note scheduling error (pitch=${note.pitch}, track=${note.trackId}): ${msg}`);
          this.lastScheduleError = msg;
          this.scheduleErrorCount = 1;
        } else {
          this.scheduleErrorCount++;
          if (this.scheduleErrorCount % 100 === 0) {
            console.warn(`[AudioPlayer] Repeated scheduling error (×${this.scheduleErrorCount}): ${msg}`);
          }
        }
        if (this.scheduleErrorCount >= AudioPlayer.MAX_SCHEDULE_ERRORS) {
          console.warn(`[AudioPlayer] Max scheduling errors (${AudioPlayer.MAX_SCHEDULE_ERRORS}) reached — halting note scheduling`);
          this.clearScheduled();
          return;
        }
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
    for (const [trackId, inst] of this.instruments) {
      try {
        if (isDrumKit(inst)) {
          inst.noise.dispose();
          inst.membrane.dispose();
          inst.metal.dispose();
        } else if ('dispose' in inst) {
          (inst as any).dispose();
        }
      } catch (err) {
        console.warn(`Failed to dispose instrument for track ${trackId}:`, err);
      }
    }
    this.instruments.clear();
  }

  seekToBeat(beat: number) {
    const zeroBased = Math.max(0, beat - 1);
    const bars = Math.floor(zeroBased / 4);
    const remainder = zeroBased - bars * 4;
    const pos = `${bars}:${remainder}:0`;
    Tone.getTransport().position = pos;
    // Store offset so play() can use it (Transport.start() ignores position when stopped)
    this.pendingSeekOffset = pos;
  }

  getCurrentBeat(): number {
    const pos = Tone.getTransport().position;
    return parsePositionToBeat(pos as string) + 1;
  }

  play() {
    // If loop is active and current position is outside loop range, seek to loop start
    if (this.loopStartBeat !== null && this.loopEndBeat !== null) {
      const current = this.getCurrentBeat();
      if (current < this.loopStartBeat || current >= this.loopEndBeat) {
        this.seekToBeat(this.loopStartBeat);
      }
    }
    // Pass offset explicitly — Transport.start() ignores .position when in stopped state
    if (this.pendingSeekOffset !== null) {
      Tone.getTransport().start(undefined, this.pendingSeekOffset);
      this.pendingSeekOffset = null;
    } else {
      Tone.getTransport().start();
    }
  }

  pause() {
    Tone.getTransport().pause();
  }

  stop() {
    Tone.getTransport().stop();
    Tone.getTransport().position = 0;
    this.pendingSeekOffset = null;
  }

  onBeat(cb: BeatCallback) {
    this.beatCallback = cb;
  }

  onNote(cb: NoteCallback) {
    this.noteCallback = cb;
  }

  setLoop(startBeat: number | null, endBeat: number | null): void {
    const transport = Tone.getTransport();
    if (startBeat === null || endBeat === null) {
      transport.loop = false;
      this.loopStartBeat = null;
      this.loopEndBeat = null;
      return;
    }

    this.loopStartBeat = startBeat;
    this.loopEndBeat = endBeat;

    // Convert 1-based beats to transport time
    // Beat 1 = 0:0:0, Beat 5 = 1:0:0, etc.
    const startZero = Math.max(0, startBeat - 1);
    const endZero = Math.max(0, endBeat - 1);
    const startBars = Math.floor(startZero / 4);
    const startRemainder = startZero - startBars * 4;
    const endBars = Math.floor(endZero / 4);
    const endRemainder = endZero - endBars * 4;

    transport.loopStart = `${startBars}:${startRemainder}:0`;
    transport.loopEnd = `${endBars}:${endRemainder}:0`;
    transport.loop = true;
  }

  setSoloTracks(soloIds: Set<string>, allTrackIds: string[], mutedTrackIds: Set<string>) {
    for (const trackId of allTrackIds) {
      const effectiveMute = mutedTrackIds.has(trackId) || (soloIds.size > 0 && !soloIds.has(trackId));
      this.effects.muteTrack(trackId, effectiveMute);
    }
  }

  setSidechainSource(targetTrackId: string, sourceTrackId: string | null): void {
    if (sourceTrackId) {
      this.effects.setupSidechain(sourceTrackId, targetTrackId);
    } else {
      this.effects.clearSidechain(targetTrackId);
    }
  }

  setReverbPreset(preset: ReverbPreset): void {
    this.effects.setReverbPreset(preset);
  }

  getReverbPreset(): ReverbPreset {
    return this.effects.getReverbPreset();
  }

  /** Expose the EffectsManager for UI controls (Sound Designer) */
  getEffectsManager(): EffectsManager {
    return this.effects;
  }

  destroy() {
    this.stop();
    this.clearScheduled();
    this.disposeInstruments();
    this.effects.dispose();
    this.beatCallback = null;
    this.noteCallback = null;
  }
}
