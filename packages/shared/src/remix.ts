import type { Composition, InstrumentType, Articulation } from './types.js';
import { NOTE_NAMES } from './constants.js';

// ── Seeded PRNG ─────────────────────────────────────────────────
// Mulberry32: simple, fast, deterministic 32-bit PRNG

function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Instrument Compatibility Groups ─────────────────────────────
// Instruments within each group are considered "compatible" for swapping.

const INSTRUMENT_GROUPS: InstrumentType[][] = [
  // Melodic keyboards / pitched percussion
  ['piano', 'organ', 'bells', 'marimba', 'kalimba', 'harp', 'vibraphone', 'clavinet', 'harpsichord', 'glockenspiel', 'musicbox', 'rhodes'],
  // Sustained melodic
  ['strings', 'pad', 'choir', 'cello', 'accordion', 'didgeridoo'],
  // Plucked / struck
  ['pluck', 'guitar', 'sitar', 'harp', 'harpsichord'],
  // Lead / monophonic melodic
  ['lead', 'synth', 'flute', 'woodwind'],
  // Bass
  ['bass', 'subbass'],
  // Brass / wind ensemble
  ['brass', 'woodwind', 'flute'],
  // Electronic / textural
  ['synth', 'wobble', 'pad', 'lead', 'noise', 'supersaw'],
  // Pitched percussion
  ['timpani', 'tabla', 'drums', 'glockenspiel'],
  // World instruments
  ['sitar', 'tabla', 'kalimba', 'steelpan', 'accordion', 'didgeridoo'],
  // Nature textures (only swap with other nature instruments)
  ['rain', 'wind', 'ocean'],
  // Drums are never swapped -- they stay as drums
];

const ALL_INSTRUMENTS: InstrumentType[] = [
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

const ALL_ARTICULATIONS: Articulation[] = [
  'normal', 'staccato', 'legato', 'accent', 'tenuto', 'ghost',
];

// ── Helpers ─────────────────────────────────────────────────────

function getCompatibleInstruments(instrument: InstrumentType): InstrumentType[] {
  // Drums never swap
  if (instrument === 'drums') return ['drums'];

  const compatible = new Set<InstrumentType>();
  for (const group of INSTRUMENT_GROUPS) {
    if (group.includes(instrument)) {
      for (const inst of group) {
        if (inst !== instrument) compatible.add(inst);
      }
    }
  }

  // If somehow no compatible instruments found, allow any non-drum
  if (compatible.size === 0) {
    return ALL_INSTRUMENTS.filter(i => i !== 'drums' && i !== instrument);
  }

  return Array.from(compatible);
}

function pickRandom<T>(arr: T[], rand: () => number): T {
  return arr[Math.floor(rand() * arr.length)];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/** Build a mapping from pitch class (0-11) to its scale degree index. */
function buildScaleDegreeMap(rootPitchClass: number, mode: 'major' | 'minor'): Map<number, number> {
  const intervals = mode === 'minor'
    ? [0, 2, 3, 5, 7, 8, 10]
    : [0, 2, 4, 5, 7, 9, 11];
  const map = new Map<number, number>();
  for (let i = 0; i < intervals.length; i++) {
    map.set((rootPitchClass + intervals[i]) % 12, i);
  }
  return map;
}

/** Get the pitch for a given scale degree in a specific octave. */
function scaleDegreeToSemitone(degree: number, rootPitchClass: number, mode: 'major' | 'minor'): number {
  const intervals = mode === 'minor'
    ? [0, 2, 3, 5, 7, 8, 10]
    : [0, 2, 4, 5, 7, 9, 11];
  const len = intervals.length;
  // Handle wrapping for degrees outside 0..len-1
  const normalizedDegree = ((degree % len) + len) % len;
  const octaveShift = Math.floor(degree / len);
  return rootPitchClass + intervals[normalizedDegree] + octaveShift * 12;
}

/** Find the root pitch class (0-11) for a named root. */
function rootNameToPitchClass(root: string): number {
  // Handle flats
  const flatToSharp: Record<string, string> = {
    'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#',
  };
  const normalized = flatToSharp[root] ?? root;
  const idx = NOTE_NAMES.indexOf(normalized as typeof NOTE_NAMES[number]);
  return idx >= 0 ? idx : 0;
}

/** Convert a pitch class (0-11) to a note name suitable for a key root. */
function pitchClassToRootName(pc: number): string {
  // Prefer common key names: use flats for some, sharps for others
  const PREFERRED_ROOT_NAMES = [
    'C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B',
  ];
  return PREFERRED_ROOT_NAMES[((pc % 12) + 12) % 12];
}

// ── Core Remix Function ─────────────────────────────────────────

/**
 * Generate a randomized variation of a Composition.
 * The original composition is never mutated.
 *
 * @param composition - The source composition to remix.
 * @param seed - Optional seed for reproducible results.
 * @returns A new Composition with randomized variations applied.
 */
export function generateRemix(composition: Composition, seed?: number): Composition {
  const actualSeed = seed ?? Math.floor(Math.random() * 2147483647);
  const rand = mulberry32(actualSeed);

  // Deep clone to avoid mutating the original
  const remix = deepClone(composition);

  // ── 1. Tempo: shift by +/-20 BPM, clamped to 40-240 ──────────
  const tempoShift = Math.round((rand() * 40) - 20); // -20 to +20
  const originalTempo = remix.metadata.tempo;
  remix.metadata.tempo = clamp(originalTempo + tempoShift, 40, 240);

  // ── 2. Key root: shift by +/-3-7 semitones ────────────────────
  const originalRootPc = rootNameToPitchClass(remix.metadata.key.root);
  const shiftDirection = rand() < 0.5 ? 1 : -1;
  const shiftAmount = 3 + Math.floor(rand() * 5); // 3, 4, 5, 6, or 7
  const newRootPc = ((originalRootPc + shiftDirection * shiftAmount) % 12 + 12) % 12;
  const originalRoot = remix.metadata.key.root;
  remix.metadata.key.root = pitchClassToRootName(newRootPc);

  // Compute the actual semitone transposition applied to the key
  const keyTransposition = ((newRootPc - originalRootPc) % 12 + 12) % 12;

  // ── 3. Per-track: 30% chance to swap instrument ───────────────
  const instrumentSwaps: { trackName: string; from: InstrumentType; to: InstrumentType }[] = [];

  for (const track of remix.tracks) {
    if (rand() < 0.30) {
      const compatible = getCompatibleInstruments(track.instrument);
      if (compatible.length > 0 && track.instrument !== 'drums') {
        const oldInstrument = track.instrument;
        const newInstrument = pickRandom(compatible, rand);
        track.instrument = newInstrument;
        instrumentSwaps.push({ trackName: track.name, from: oldInstrument, to: newInstrument });
      }
    }
  }

  // ── 4. Per-note transformations ───────────────────────────────
  // Build scale degree maps for the original key
  const mode = remix.metadata.key.mode;
  const origScaleMap = buildScaleDegreeMap(originalRootPc, mode);

  // Velocity scale factor: 0.8-1.2
  const velocityScale = 0.8 + rand() * 0.4;

  let pitchShiftCount = 0;
  let durationChangeCount = 0;
  let articulationChangeCount = 0;

  for (const track of remix.tracks) {
    // Skip drums from pitch shifting (drum notes are mapped, not pitched)
    const isDrums = track.instrument === 'drums';

    for (const note of track.notes) {
      // Apply key transposition to all non-drum notes
      if (!isDrums) {
        note.pitch = clamp(note.pitch + keyTransposition, 0, 127);
      }

      // 20% chance: shift pitch by +/-1-2 scale degrees
      if (!isDrums && rand() < 0.20) {
        const pc = note.pitch % 12;
        const octave = Math.floor(note.pitch / 12);
        const degree = origScaleMap.get(((pc - keyTransposition) % 12 + 12) % 12);

        if (degree !== undefined) {
          const degreeShiftDir = rand() < 0.5 ? 1 : -1;
          const degreeShiftAmt = rand() < 0.5 ? 1 : 2;
          const newDegree = degree + degreeShiftDir * degreeShiftAmt;
          const newSemitone = scaleDegreeToSemitone(newDegree, newRootPc, mode);
          const newPitch = octave * 12 + ((newSemitone % 12) + 12) % 12;
          note.pitch = clamp(newPitch, 0, 127);
          pitchShiftCount++;
        }
      }

      // 10% chance: multiply duration by 0.5 or 2.0
      if (rand() < 0.10) {
        const multiplier = rand() < 0.5 ? 0.5 : 2.0;
        note.duration = Math.max(0.0625, note.duration * multiplier); // min 1/16th beat
        durationChangeCount++;
      }

      // Velocity: scale by random factor, clamp 1-127
      note.velocity = clamp(Math.round(note.velocity * velocityScale), 1, 127);

      // 15% chance: randomize articulation
      if (rand() < 0.15) {
        note.articulation = pickRandom(ALL_ARTICULATIONS, rand);
        articulationChangeCount++;
      }
    }
  }

  // ── 5. Update metadata title ──────────────────────────────────
  const originalTitle = composition.metadata.title || 'Untitled';
  remix.metadata.title = `Remix of ${originalTitle}`;

  // ── 6. Add history entry ──────────────────────────────────────
  remix.history.push({
    timestamp: Date.now(),
    action: 'remix',
    details: `Remixed from "${originalTitle}" (seed: ${actualSeed})`,
  });

  return remix;
}

// ── Summary Generation ──────────────────────────────────────────

/**
 * Generate a human-readable summary of differences between an original
 * composition and its remix.
 *
 * @param original - The source composition.
 * @param remixed - The remixed composition.
 * @returns An array of strings describing the changes.
 */
export function generateRemixSummary(original: Composition, remixed: Composition): string[] {
  const changes: string[] = [];

  // Tempo change
  if (original.metadata.tempo !== remixed.metadata.tempo) {
    const diff = remixed.metadata.tempo - original.metadata.tempo;
    const sign = diff > 0 ? '+' : '';
    changes.push(`Tempo: ${original.metadata.tempo} -> ${remixed.metadata.tempo} BPM (${sign}${diff})`);
  }

  // Key change
  if (original.metadata.key.root !== remixed.metadata.key.root) {
    changes.push(
      `Key: ${original.metadata.key.root} ${original.metadata.key.mode} -> ${remixed.metadata.key.root} ${remixed.metadata.key.mode}`
    );
  }

  // Velocity scaling
  // Compare average velocities across all notes to detect the scale
  const originalVelocities = original.tracks.flatMap(t => t.notes.map(n => n.velocity));
  const remixedVelocities = remixed.tracks.flatMap(t => t.notes.map(n => n.velocity));
  if (originalVelocities.length > 0 && remixedVelocities.length > 0) {
    const origAvg = originalVelocities.reduce((a, b) => a + b, 0) / originalVelocities.length;
    const remixAvg = remixedVelocities.reduce((a, b) => a + b, 0) / remixedVelocities.length;
    if (Math.abs(origAvg - remixAvg) > 1) {
      const pct = Math.round(((remixAvg / origAvg) - 1) * 100);
      const sign = pct >= 0 ? '+' : '';
      changes.push(`Velocity: ${sign}${pct}% overall (avg ${Math.round(origAvg)} -> ${Math.round(remixAvg)})`);
    }
  }

  // Instrument swaps
  for (let i = 0; i < original.tracks.length && i < remixed.tracks.length; i++) {
    const origTrack = original.tracks[i];
    const remixTrack = remixed.tracks[i];
    if (origTrack.instrument !== remixTrack.instrument) {
      changes.push(
        `Track "${remixTrack.name}": ${origTrack.instrument} -> ${remixTrack.instrument}`
      );
    }
  }

  // Note-level stats
  let pitchChanges = 0;
  let durationChanges = 0;
  let articulationChanges = 0;
  let totalNotes = 0;

  for (let i = 0; i < original.tracks.length && i < remixed.tracks.length; i++) {
    const origNotes = original.tracks[i].notes;
    const remixNotes = remixed.tracks[i].notes;
    const count = Math.min(origNotes.length, remixNotes.length);
    totalNotes += count;

    for (let j = 0; j < count; j++) {
      // Note: key transposition affects ALL notes, so we check for pitch
      // differences beyond the key transposition to find the scale-degree shifts
      const origPc = rootNameToPitchClass(original.metadata.key.root);
      const remixPc = rootNameToPitchClass(remixed.metadata.key.root);
      const keyShift = ((remixPc - origPc) % 12 + 12) % 12;
      const expectedPitch = clamp(origNotes[j].pitch + keyShift, 0, 127);

      if (remixNotes[j].pitch !== expectedPitch) {
        pitchChanges++;
      }

      if (Math.abs(origNotes[j].duration - remixNotes[j].duration) > 0.001) {
        durationChanges++;
      }

      if (origNotes[j].articulation !== remixNotes[j].articulation) {
        articulationChanges++;
      }
    }
  }

  if (pitchChanges > 0) {
    const pct = totalNotes > 0 ? Math.round((pitchChanges / totalNotes) * 100) : 0;
    changes.push(`Pitch variations: ${pitchChanges} notes shifted (~${pct}%)`);
  }

  if (durationChanges > 0) {
    const pct = totalNotes > 0 ? Math.round((durationChanges / totalNotes) * 100) : 0;
    changes.push(`Duration changes: ${durationChanges} notes stretched/compressed (~${pct}%)`);
  }

  if (articulationChanges > 0) {
    const pct = totalNotes > 0 ? Math.round((articulationChanges / totalNotes) * 100) : 0;
    changes.push(`Articulation changes: ${articulationChanges} notes re-articulated (~${pct}%)`);
  }

  if (changes.length === 0) {
    changes.push('No significant changes detected');
  }

  return changes;
}
