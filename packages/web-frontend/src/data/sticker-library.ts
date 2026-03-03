/**
 * Sound Sticker Library (C2)
 * Pre-made musical phrases that can be dragged onto any beat position.
 * Notes use relative pitches (semitone offsets from root) and beat-relative timing.
 * Auto-transposed to the composition's current key when dropped.
 */

export interface StickerNote {
  pitchOffset: number;  // semitone offset from key root
  beatOffset: number;   // beats from drop position
  duration: number;     // beats
  velocity: number;     // 0-127
}

export interface SoundSticker {
  id: string;
  name: string;
  category: 'melody' | 'rhythm' | 'bass' | 'texture' | 'fill';
  icon: string;
  color: string;
  instrument: string;   // suggested instrument type
  notes: StickerNote[];
}

export const STICKER_LIBRARY: SoundSticker[] = [
  // ── Melody Stickers ──────────────────────────────────
  {
    id: 'jazz-lick',
    name: 'Jazz Lick',
    category: 'melody',
    icon: '\u266B',
    color: '#f59e0b',
    instrument: 'piano',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 0.5, velocity: 90 },
      { pitchOffset: 3, beatOffset: 0.5, duration: 0.25, velocity: 80 },
      { pitchOffset: 5, beatOffset: 0.75, duration: 0.25, velocity: 85 },
      { pitchOffset: 7, beatOffset: 1, duration: 0.5, velocity: 95 },
      { pitchOffset: 5, beatOffset: 1.5, duration: 0.5, velocity: 75 },
      { pitchOffset: 3, beatOffset: 2, duration: 0.25, velocity: 80 },
      { pitchOffset: 0, beatOffset: 2.25, duration: 0.75, velocity: 90 },
    ],
  },
  {
    id: 'rising-phrase',
    name: 'Rising Phrase',
    category: 'melody',
    icon: '\u2197',
    color: '#22d3ee',
    instrument: 'synth',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 0.5, velocity: 75 },
      { pitchOffset: 2, beatOffset: 0.5, duration: 0.5, velocity: 80 },
      { pitchOffset: 4, beatOffset: 1, duration: 0.5, velocity: 85 },
      { pitchOffset: 5, beatOffset: 1.5, duration: 0.5, velocity: 90 },
      { pitchOffset: 7, beatOffset: 2, duration: 1, velocity: 100 },
    ],
  },
  {
    id: 'falling-melody',
    name: 'Falling Melody',
    category: 'melody',
    icon: '\u2198',
    color: '#a855f7',
    instrument: 'bells',
    notes: [
      { pitchOffset: 12, beatOffset: 0, duration: 0.5, velocity: 95 },
      { pitchOffset: 10, beatOffset: 0.5, duration: 0.5, velocity: 90 },
      { pitchOffset: 7, beatOffset: 1, duration: 0.75, velocity: 85 },
      { pitchOffset: 5, beatOffset: 1.75, duration: 0.5, velocity: 80 },
      { pitchOffset: 0, beatOffset: 2.25, duration: 1.75, velocity: 75 },
    ],
  },
  {
    id: 'call-response',
    name: 'Call & Response',
    category: 'melody',
    icon: '\u21C4',
    color: '#ef4444',
    instrument: 'lead',
    notes: [
      { pitchOffset: 7, beatOffset: 0, duration: 0.5, velocity: 95 },
      { pitchOffset: 5, beatOffset: 0.5, duration: 0.5, velocity: 90 },
      { pitchOffset: 0, beatOffset: 1, duration: 0.5, velocity: 85 },
      { pitchOffset: 0, beatOffset: 2, duration: 0.5, velocity: 80 },
      { pitchOffset: 2, beatOffset: 2.5, duration: 0.5, velocity: 85 },
      { pitchOffset: 4, beatOffset: 3, duration: 1, velocity: 90 },
    ],
  },

  // ── Rhythm Stickers ──────────────────────────────────
  {
    id: 'four-on-floor',
    name: 'Four on Floor',
    category: 'rhythm',
    icon: '\u2B24',
    color: '#ef4444',
    instrument: 'drums',
    notes: [
      { pitchOffset: -24, beatOffset: 0, duration: 0.25, velocity: 110 },
      { pitchOffset: -24, beatOffset: 1, duration: 0.25, velocity: 105 },
      { pitchOffset: -24, beatOffset: 2, duration: 0.25, velocity: 110 },
      { pitchOffset: -24, beatOffset: 3, duration: 0.25, velocity: 105 },
      // Hi-hats
      { pitchOffset: 12, beatOffset: 0.5, duration: 0.25, velocity: 60 },
      { pitchOffset: 12, beatOffset: 1.5, duration: 0.25, velocity: 60 },
      { pitchOffset: 12, beatOffset: 2.5, duration: 0.25, velocity: 60 },
      { pitchOffset: 12, beatOffset: 3.5, duration: 0.25, velocity: 60 },
      // Snare on 2 and 4
      { pitchOffset: 0, beatOffset: 1, duration: 0.25, velocity: 95 },
      { pitchOffset: 0, beatOffset: 3, duration: 0.25, velocity: 95 },
    ],
  },
  {
    id: 'snare-fill',
    name: 'Snare Fill',
    category: 'rhythm',
    icon: '\u21BB',
    color: '#fb923c',
    instrument: 'drums',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 0.25, velocity: 80 },
      { pitchOffset: 0, beatOffset: 0.25, duration: 0.25, velocity: 85 },
      { pitchOffset: 0, beatOffset: 0.5, duration: 0.25, velocity: 90 },
      { pitchOffset: 0, beatOffset: 0.75, duration: 0.25, velocity: 100 },
      { pitchOffset: 0, beatOffset: 1, duration: 0.25, velocity: 105 },
      { pitchOffset: 0, beatOffset: 1.25, duration: 0.25, velocity: 110 },
      { pitchOffset: -24, beatOffset: 1.5, duration: 0.5, velocity: 120 },
    ],
  },
  {
    id: 'syncopated-beat',
    name: 'Syncopated Beat',
    category: 'rhythm',
    icon: '\u27E1',
    color: '#f97316',
    instrument: 'drums',
    notes: [
      { pitchOffset: -24, beatOffset: 0, duration: 0.25, velocity: 110 },
      { pitchOffset: 12, beatOffset: 0.25, duration: 0.25, velocity: 65 },
      { pitchOffset: 0, beatOffset: 0.75, duration: 0.25, velocity: 90 },
      { pitchOffset: -24, beatOffset: 1.25, duration: 0.25, velocity: 100 },
      { pitchOffset: 12, beatOffset: 1.5, duration: 0.25, velocity: 65 },
      { pitchOffset: 0, beatOffset: 2, duration: 0.25, velocity: 95 },
      { pitchOffset: -24, beatOffset: 2.5, duration: 0.25, velocity: 105 },
      { pitchOffset: 12, beatOffset: 3, duration: 0.25, velocity: 60 },
      { pitchOffset: 0, beatOffset: 3.5, duration: 0.25, velocity: 85 },
    ],
  },

  // ── Bass Stickers ────────────────────────────────────
  {
    id: 'bass-groove',
    name: 'Bass Groove',
    category: 'bass',
    icon: '\u2261',
    color: '#3b82f6',
    instrument: 'bass',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 0.75, velocity: 100 },
      { pitchOffset: 0, beatOffset: 1, duration: 0.25, velocity: 80 },
      { pitchOffset: -2, beatOffset: 1.5, duration: 0.5, velocity: 85 },
      { pitchOffset: 0, beatOffset: 2, duration: 0.75, velocity: 100 },
      { pitchOffset: 5, beatOffset: 3, duration: 0.5, velocity: 90 },
      { pitchOffset: 3, beatOffset: 3.5, duration: 0.5, velocity: 85 },
    ],
  },
  {
    id: 'walking-bass',
    name: 'Walking Bass',
    category: 'bass',
    icon: '\u{1F3B5}',
    color: '#2563eb',
    instrument: 'bass',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 1, velocity: 95 },
      { pitchOffset: 2, beatOffset: 1, duration: 1, velocity: 85 },
      { pitchOffset: 4, beatOffset: 2, duration: 1, velocity: 90 },
      { pitchOffset: 5, beatOffset: 3, duration: 1, velocity: 85 },
    ],
  },
  {
    id: 'octave-bounce',
    name: 'Octave Bounce',
    category: 'bass',
    icon: '\u21D5',
    color: '#4338ca',
    instrument: 'subbass',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 0.5, velocity: 110 },
      { pitchOffset: 12, beatOffset: 0.5, duration: 0.5, velocity: 80 },
      { pitchOffset: 0, beatOffset: 1, duration: 0.5, velocity: 105 },
      { pitchOffset: 12, beatOffset: 1.5, duration: 0.5, velocity: 80 },
      { pitchOffset: 0, beatOffset: 2, duration: 0.5, velocity: 110 },
      { pitchOffset: 12, beatOffset: 2.5, duration: 0.5, velocity: 80 },
      { pitchOffset: 5, beatOffset: 3, duration: 0.5, velocity: 100 },
      { pitchOffset: 17, beatOffset: 3.5, duration: 0.5, velocity: 75 },
    ],
  },

  // ── Texture/Fill Stickers ────────────────────────────
  {
    id: 'harp-glissando',
    name: 'Harp Glissando',
    category: 'fill',
    icon: '\u2728',
    color: '#e879f9',
    instrument: 'harp',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 1.5, velocity: 60 },
      { pitchOffset: 2, beatOffset: 0.1, duration: 1.4, velocity: 65 },
      { pitchOffset: 4, beatOffset: 0.2, duration: 1.3, velocity: 70 },
      { pitchOffset: 5, beatOffset: 0.3, duration: 1.2, velocity: 75 },
      { pitchOffset: 7, beatOffset: 0.4, duration: 1.1, velocity: 80 },
      { pitchOffset: 9, beatOffset: 0.5, duration: 1.0, velocity: 85 },
      { pitchOffset: 11, beatOffset: 0.6, duration: 0.9, velocity: 90 },
      { pitchOffset: 12, beatOffset: 0.7, duration: 1.3, velocity: 95 },
    ],
  },
  {
    id: 'pad-swell',
    name: 'Pad Swell',
    category: 'texture',
    icon: '\u2601',
    color: '#a855f7',
    instrument: 'pad',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 4, velocity: 40 },
      { pitchOffset: 4, beatOffset: 0, duration: 4, velocity: 35 },
      { pitchOffset: 7, beatOffset: 0, duration: 4, velocity: 35 },
      { pitchOffset: 12, beatOffset: 0, duration: 4, velocity: 30 },
    ],
  },
  {
    id: 'choir-aah',
    name: 'Choir Aah',
    category: 'texture',
    icon: '\u2606',
    color: '#f9a8d4',
    instrument: 'choir',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 3, velocity: 55 },
      { pitchOffset: 4, beatOffset: 0.5, duration: 2.5, velocity: 50 },
      { pitchOffset: 7, beatOffset: 1, duration: 2, velocity: 50 },
      { pitchOffset: 12, beatOffset: 1.5, duration: 1.5, velocity: 45 },
    ],
  },
  {
    id: 'bell-chime',
    name: 'Bell Chime',
    category: 'fill',
    icon: '\u{1F514}',
    color: '#a3e635',
    instrument: 'bells',
    notes: [
      { pitchOffset: 12, beatOffset: 0, duration: 2, velocity: 80 },
      { pitchOffset: 19, beatOffset: 0.5, duration: 1.5, velocity: 70 },
      { pitchOffset: 24, beatOffset: 1, duration: 1, velocity: 60 },
    ],
  },
  {
    id: 'string-tremolo',
    name: 'String Tremolo',
    category: 'texture',
    icon: '\u2248',
    color: '#8b5cf6',
    instrument: 'strings',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 0.25, velocity: 60 },
      { pitchOffset: 0, beatOffset: 0.25, duration: 0.25, velocity: 50 },
      { pitchOffset: 0, beatOffset: 0.5, duration: 0.25, velocity: 60 },
      { pitchOffset: 0, beatOffset: 0.75, duration: 0.25, velocity: 50 },
      { pitchOffset: 0, beatOffset: 1, duration: 0.25, velocity: 65 },
      { pitchOffset: 0, beatOffset: 1.25, duration: 0.25, velocity: 55 },
      { pitchOffset: 0, beatOffset: 1.5, duration: 0.25, velocity: 70 },
      { pitchOffset: 0, beatOffset: 1.75, duration: 0.25, velocity: 60 },
    ],
  },
  {
    id: 'kalimba-pattern',
    name: 'Kalimba Pattern',
    category: 'melody',
    icon: '\u2740',
    color: '#2dd4bf',
    instrument: 'kalimba',
    notes: [
      { pitchOffset: 12, beatOffset: 0, duration: 0.5, velocity: 85 },
      { pitchOffset: 7, beatOffset: 0.5, duration: 0.5, velocity: 75 },
      { pitchOffset: 5, beatOffset: 1, duration: 0.5, velocity: 80 },
      { pitchOffset: 12, beatOffset: 1.5, duration: 0.5, velocity: 85 },
      { pitchOffset: 9, beatOffset: 2, duration: 0.5, velocity: 75 },
      { pitchOffset: 7, beatOffset: 2.5, duration: 0.5, velocity: 80 },
      { pitchOffset: 5, beatOffset: 3, duration: 0.5, velocity: 85 },
      { pitchOffset: 0, beatOffset: 3.5, duration: 0.5, velocity: 90 },
    ],
  },
  {
    id: 'arpeggio-up',
    name: 'Arpeggio Up',
    category: 'melody',
    icon: '\u2B06',
    color: '#06b6d4',
    instrument: 'pluck',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 0.25, velocity: 80 },
      { pitchOffset: 4, beatOffset: 0.25, duration: 0.25, velocity: 80 },
      { pitchOffset: 7, beatOffset: 0.5, duration: 0.25, velocity: 85 },
      { pitchOffset: 12, beatOffset: 0.75, duration: 0.25, velocity: 85 },
      { pitchOffset: 16, beatOffset: 1, duration: 0.25, velocity: 90 },
      { pitchOffset: 19, beatOffset: 1.25, duration: 0.25, velocity: 90 },
      { pitchOffset: 24, beatOffset: 1.5, duration: 0.5, velocity: 95 },
    ],
  },
  {
    id: 'power-chord',
    name: 'Power Chord',
    category: 'fill',
    icon: '\u26A1',
    color: '#ef4444',
    instrument: 'guitar',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 2, velocity: 110 },
      { pitchOffset: 7, beatOffset: 0, duration: 2, velocity: 105 },
      { pitchOffset: 12, beatOffset: 0, duration: 2, velocity: 100 },
    ],
  },
  {
    id: 'flute-trill',
    name: 'Flute Trill',
    category: 'fill',
    icon: '\u223F',
    color: '#67e8f9',
    instrument: 'flute',
    notes: [
      { pitchOffset: 12, beatOffset: 0, duration: 0.125, velocity: 75 },
      { pitchOffset: 14, beatOffset: 0.125, duration: 0.125, velocity: 70 },
      { pitchOffset: 12, beatOffset: 0.25, duration: 0.125, velocity: 75 },
      { pitchOffset: 14, beatOffset: 0.375, duration: 0.125, velocity: 70 },
      { pitchOffset: 12, beatOffset: 0.5, duration: 0.125, velocity: 80 },
      { pitchOffset: 14, beatOffset: 0.625, duration: 0.125, velocity: 75 },
      { pitchOffset: 12, beatOffset: 0.75, duration: 0.25, velocity: 85 },
    ],
  },
  {
    id: 'wobble-drop',
    name: 'Wobble Drop',
    category: 'bass',
    icon: '\u2307',
    color: '#4ade80',
    instrument: 'wobble',
    notes: [
      { pitchOffset: 0, beatOffset: 0, duration: 1, velocity: 120 },
      { pitchOffset: 0, beatOffset: 1, duration: 0.5, velocity: 110 },
      { pitchOffset: -5, beatOffset: 1.5, duration: 0.5, velocity: 115 },
      { pitchOffset: 0, beatOffset: 2, duration: 1, velocity: 120 },
      { pitchOffset: 3, beatOffset: 3, duration: 0.5, velocity: 105 },
      { pitchOffset: 0, beatOffset: 3.5, duration: 0.5, velocity: 110 },
    ],
  },
];

/** Get stickers by category */
export function getStickersByCategory(category: SoundSticker['category']): SoundSticker[] {
  return STICKER_LIBRARY.filter(s => s.category === category);
}

/** Get all unique categories */
export function getStickerCategories(): SoundSticker['category'][] {
  return ['melody', 'rhythm', 'bass', 'texture', 'fill'];
}
