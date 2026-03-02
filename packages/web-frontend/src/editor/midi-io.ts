import { Midi } from '@tonejs/midi';
import type { Composition, ClientMessage, InstrumentType } from '../types';
import type { StateManager } from '../state';

const PITCH_MIN = 24;
const PITCH_MAX = 96;

// GM Program Number → InstrumentType mapping
function gmProgramToInstrument(program: number): InstrumentType {
  if (program <= 7) return 'piano';
  if (program <= 15) return 'bells';     // Chromatic percussion
  if (program <= 23) return 'organ';
  if (program <= 31) return 'guitar';
  if (program <= 39) return 'bass';
  if (program <= 47) return 'strings';
  if (program <= 55) return 'strings';   // Ensemble
  if (program <= 59) return 'brass';
  if (program <= 63) return 'brass';
  if (program <= 67) return 'woodwind';  // Sax
  if (program <= 71) return 'woodwind';  // Oboe/Bassoon
  if (program <= 79) return 'flute';     // Pipe
  if (program <= 87) return 'lead';      // Synth lead
  if (program <= 95) return 'pad';       // Synth pad
  if (program <= 103) return 'synth';    // Synth effects
  if (program <= 111) return 'sitar';    // Ethnic
  if (program <= 119) return 'bells';    // Percussive
  return 'synth';                        // Sound effects
}

// InstrumentType → GM Program Number mapping
function instrumentToGmProgram(inst: InstrumentType): number {
  const map: Record<InstrumentType, number> = {
    piano: 0, strings: 48, bass: 33, synth: 81, drums: 0,
    organ: 19, bells: 14, pluck: 45, pad: 89, lead: 80,
    brass: 56, woodwind: 71, marimba: 12, harp: 46,
    guitar: 25, sitar: 104, kalimba: 108,
    cello: 42, flute: 73, choir: 52, subbass: 38, wobble: 86,
  };
  return map[inst] ?? 0;
}

export function exportMidi(composition: Composition): void {
  const midi = new Midi();
  const bpm = composition.metadata?.tempo || 120;
  midi.header.setTempo(bpm);

  if (composition.metadata?.timeSignature) {
    midi.header.timeSignatures.push({
      ticks: 0,
      timeSignature: [
        composition.metadata.timeSignature.numerator,
        composition.metadata.timeSignature.denominator,
      ],
      measures: 0,
    });
  }

  const secondsPerBeat = 60 / bpm;

  for (const track of composition.tracks) {
    if (track.instrument === 'drums') {
      // Drum track on channel 10
      const midiTrack = midi.addTrack();
      midiTrack.name = track.name;
      midiTrack.channel = 9; // MIDI channel 10 (0-indexed)
      for (const note of track.notes) {
        const time = (note.startBeat - 1) * secondsPerBeat;
        const duration = note.duration * secondsPerBeat;
        const pitch = Math.max(0, Math.min(127, note.pitch));
        midiTrack.addNote({ midi: pitch, time, duration, velocity: note.velocity / 127 });
      }
    } else {
      const midiTrack = midi.addTrack();
      midiTrack.name = track.name;
      midiTrack.instrument.number = instrumentToGmProgram(track.instrument);
      for (const note of track.notes) {
        const time = (note.startBeat - 1) * secondsPerBeat;
        const duration = note.duration * secondsPerBeat;
        const pitch = Math.max(0, Math.min(127, note.pitch));
        midiTrack.addNote({ midi: pitch, time, duration, velocity: note.velocity / 127 });
      }
    }
  }

  // Trigger download
  const arr = midi.toArray();
  const blob = new Blob([arr as unknown as BlobPart], { type: 'audio/midi' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${composition.metadata?.title || 'composition'}.mid`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importMidi(
  file: File,
  send: (msg: ClientMessage) => void,
  stateManager: StateManager,
): Promise<void> {
  const arrayBuffer = await file.arrayBuffer();
  const midi = new Midi(arrayBuffer);
  const bpm = midi.header.tempos[0]?.bpm || 120;
  const secondsPerBeat = 60 / bpm;

  // Set tempo
  send({ type: 'set_tempo', bpm: Math.round(bpm) });

  // Set time signature if present
  if (midi.header.timeSignatures.length > 0) {
    const ts = midi.header.timeSignatures[0];
    send({
      type: 'set_time_signature',
      numerator: ts.timeSignature[0],
      denominator: ts.timeSignature[1],
    });
  }

  // Process each MIDI track
  for (const midiTrack of midi.tracks) {
    if (midiTrack.notes.length === 0) continue;

    const isDrumChannel = midiTrack.channel === 9;
    const instrument: InstrumentType = isDrumChannel
      ? 'drums'
      : gmProgramToInstrument(midiTrack.instrument.number);
    const name = midiTrack.name || `${instrument} ${midiTrack.channel + 1}`;

    // Create track and wait for state update to get the track ID
    send({ type: 'create_track', name, instrument });

    const trackId = await new Promise<string>((resolve) => {
      const listener = (comp: Composition) => {
        // Find newly created track by name match
        const newTrack = comp.tracks.find(t => t.name === name && t.notes.length === 0);
        if (newTrack) {
          stateManager.removeStateListener(listener);
          resolve(newTrack.id);
        }
      };
      stateManager.onStateUpdate(listener);
      // Timeout fallback
      setTimeout(() => {
        stateManager.removeStateListener(listener);
        const comp = stateManager.getComposition();
        const fallback = comp?.tracks.find(t => t.name === name);
        resolve(fallback?.id || '');
      }, 3000);
    });

    if (!trackId) continue;

    // Convert notes: seconds → beats, clamp pitches
    const notes = midiTrack.notes
      .map(n => ({
        pitch: Math.max(PITCH_MIN, Math.min(PITCH_MAX, n.midi)),
        startBeat: Math.round((n.time / secondsPerBeat + 1) * 10000) / 10000,
        duration: Math.max(0.0625, Math.round((n.duration / secondsPerBeat) * 10000) / 10000),
        velocity: Math.max(1, Math.min(127, Math.round(n.velocity * 127))),
      }));

    // Batch notes (avoid huge single messages)
    const BATCH_SIZE = 200;
    for (let i = 0; i < notes.length; i += BATCH_SIZE) {
      send({ type: 'add_notes', trackId, notes: notes.slice(i, i + BATCH_SIZE) });
    }
  }
}
