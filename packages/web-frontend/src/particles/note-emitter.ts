import type { Note, InstrumentType } from '../types';
import { PARTICLE_STYLES } from './particle-config';

export interface SpawnCommand {
  x: number;           // 0-1 position
  y: number;           // 0-1 position
  vx: number;          // velocity
  vy: number;
  life: number;        // seconds
  size: number;        // pixels
  instrumentIndex: number;
  color: [number, number, number];
}

const INSTRUMENT_LIST: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
];

const MAX_PENDING_SPAWNS = 4096;

export class NoteEmitter {
  private pendingSpawns: SpawnCommand[] = [];
  private trackInstruments: Map<string, InstrumentType> = new Map();

  updateTracks(tracks: { id: string; instrument: InstrumentType }[]) {
    this.trackInstruments.clear();
    for (const t of tracks) {
      this.trackInstruments.set(t.id, t.instrument);
    }
  }

  emitNote(note: Note) {
    const instrument = this.trackInstruments.get(note.trackId);
    if (!instrument) return;

    const style = PARTICLE_STYLES[instrument];
    const instIdx = INSTRUMENT_LIST.indexOf(instrument);

    // Position based on pitch (x) and slight random spread (y)
    const x = (note.pitch / 127) * 0.8 + 0.1;  // 0.1-0.9
    const y = 0.3 + Math.random() * 0.4;        // center region

    const velocityScale = note.velocity / 127;

    for (let i = 0; i < style.spawnCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = style.speed * velocityScale * (0.5 + Math.random() * 0.5);

      this.pendingSpawns.push({
        x: x + (Math.random() - 0.5) * 0.05,
        y: y + (Math.random() - 0.5) * 0.05,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: style.life * (0.7 + Math.random() * 0.6),
        size: style.size[0] + Math.random() * (style.size[1] - style.size[0]),
        instrumentIndex: instIdx,
        color: [
          Math.max(0, Math.min(1, style.color[0] + (Math.random() - 0.5) * style.colorVariance)),
          Math.max(0, Math.min(1, style.color[1] + (Math.random() - 0.5) * style.colorVariance)),
          Math.max(0, Math.min(1, style.color[2] + (Math.random() - 0.5) * style.colorVariance)),
        ],
      });
    }
    // Cap queue to prevent unbounded growth
    if (this.pendingSpawns.length > MAX_PENDING_SPAWNS) {
      this.pendingSpawns = this.pendingSpawns.slice(-MAX_PENDING_SPAWNS);
    }
  }

  /** Emit a note with an explicit instrument type (for external sources like Theremin, BeatStomp) */
  emitExternalNote(note: Note, instrument: InstrumentType): void {
    const style = PARTICLE_STYLES[instrument];
    const instIdx = INSTRUMENT_LIST.indexOf(instrument);

    const x = (note.pitch / 127) * 0.8 + 0.1;
    const y = 0.3 + Math.random() * 0.4;
    const velocityScale = note.velocity / 127;

    for (let i = 0; i < style.spawnCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = style.speed * velocityScale * (0.5 + Math.random() * 0.5);

      this.pendingSpawns.push({
        x: x + (Math.random() - 0.5) * 0.05,
        y: y + (Math.random() - 0.5) * 0.05,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: style.life * (0.7 + Math.random() * 0.6),
        size: style.size[0] + Math.random() * (style.size[1] - style.size[0]),
        instrumentIndex: instIdx,
        color: [
          Math.max(0, Math.min(1, style.color[0] + (Math.random() - 0.5) * style.colorVariance)),
          Math.max(0, Math.min(1, style.color[1] + (Math.random() - 0.5) * style.colorVariance)),
          Math.max(0, Math.min(1, style.color[2] + (Math.random() - 0.5) * style.colorVariance)),
        ],
      });
    }
    // Cap queue to prevent unbounded growth
    if (this.pendingSpawns.length > MAX_PENDING_SPAWNS) {
      this.pendingSpawns = this.pendingSpawns.slice(-MAX_PENDING_SPAWNS);
    }
  }

  drainSpawns(): SpawnCommand[] {
    const spawns = this.pendingSpawns;
    this.pendingSpawns = [];
    return spawns;
  }
}
