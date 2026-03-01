#!/usr/bin/env node
/**
 * "Fyah Pon Dem" — Dark Dancehall Banger
 *
 * Concept: A menacing, bass-heavy dancehall track that rises from darkness
 * into blazing fire. Steppers-style militant kick drives a deep dub bass
 * melody while digital synth stabs replace traditional guitar skank.
 * Builds from sparse intro to a devastating drop chorus.
 *
 * Tempo: 98 BPM | Key: D minor | Duration: ~3:40 (360 beats)
 *
 * Music theory:
 *   - Steppers drum pattern (four-on-the-floor + cross-stick on 3)
 *   - Dub bass as melodic lead (deep, staccato, syncopated)
 *   - Synth stabs on offbeats (modern dancehall digital skank)
 *   - D minor pentatonic / natural minor with flat 7th emphasis
 *   - Chord vamp: Dm - C (i - bVII) primary, Dm - Bb - C (i - bVI - bVII) chorus
 *   - Brass stabs on chorus for power
 *   - Kalimba on bridge for world texture
 */

import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import {
  noteToMidi, generateMelody, generateVoicing, generateTexture,
  applyMotifVariation,
} from '../packages/shared/dist/music-theory.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Constants ──────────────────────────────────────────────────

const KEY = { root: 'D', mode: 'minor' };
const TEMPO = 98;
const TOTAL_BEATS = 360;

// D minor scale reference
// D=38, E=40, F=41, G=43, A=45, Bb=46, C=48 (octave 2 — bass)
// D=50, E=52, F=53, G=55, A=57, Bb=58, C=60 (octave 3 — low)
// D=62, E=64, F=65, G=67, A=69, Bb=70, C=72 (octave 4 — mid)
// D=74, E=76, F=77, G=79, A=81, Bb=82, C=84 (octave 5 — high)

// D minor pentatonic: D F G A C
// MIDI oct2: 38 41 43 45 48
// MIDI oct3: 50 53 55 57 60
// MIDI oct4: 62 65 67 69 72

// GM drum mapping
const KICK = 36, SNARE = 38, CLAP = 39, XSTICK = 37;
const CLOSED_HH = 42, OPEN_HH = 46, RIDE = 51;
const LOW_TOM = 45, MID_TOM = 47, HIGH_TOM = 50, CRASH = 49;

// Chords (mid register for stabs)
const Dm = [62, 65, 69];     // D F A
const C_maj = [60, 64, 67];  // C E G
const Bb = [58, 62, 65];     // Bb D F
const Am = [57, 60, 64];     // A C E
const Gm = [55, 58, 62];     // G Bb D

// Bass notes
const D2 = 38, F2 = 41, G2 = 43, A2 = 45, Bb2 = 46, C3 = 48, D3 = 50;
const E2 = 40, C2 = 36;

// ── Track IDs ──────────────────────────────────────────────────

const T = {
  drums:   'trk-fyah-drums',
  bass:    'trk-fyah-bass',
  synth:   'trk-fyah-synth',     // digital skank stabs
  organ:   'trk-fyah-organ',     // organ bubble
  lead:    'trk-fyah-lead',      // synth lead melody
  brass:   'trk-fyah-brass',     // chorus power stabs
  pad:     'trk-fyah-pad',       // atmosphere
  kalimba: 'trk-fyah-kalimba',   // bridge texture
  guitar:  'trk-fyah-guitar',    // skank on chorus only
};

// ── Helpers ────────────────────────────────────────────────────

function n(pitch, startBeat, duration, velocity, trackId, articulation) {
  const note = { pitch, startBeat, duration, velocity, trackId };
  if (articulation && articulation !== 'normal') note.articulation = articulation;
  return note;
}

function chord(pitches, startBeat, duration, velocity, trackId, articulation) {
  return pitches.map(p => n(p, startBeat, duration, velocity, trackId, articulation));
}

function toNotes(generated, trackId, velocityScale = 1, articulation) {
  return generated.map(gn => {
    const note = {
      pitch: gn.pitch,
      startBeat: gn.startBeat,
      duration: gn.duration,
      velocity: Math.round(Math.min(127, Math.max(1, (gn.velocity ?? 80) * velocityScale))),
      trackId,
    };
    if (articulation && articulation !== 'normal') note.articulation = articulation;
    return note;
  });
}

// ── Song Structure ─────────────────────────────────────────────
//
// Section            | Beats     | Bars  | Energy | Character
// ─────────────────────────────────────────────────────────────────
// Intro              | 1-32      | 8     | 0.1    | Drums only, steppers kick builds
// Verse 1            | 33-96     | 16    | 0.4    | Bass enters, synth stabs, menacing
// Pre-Chorus 1       | 97-112    | 4     | 0.6    | Buildup — snare roll, filter rise
// Chorus 1           | 113-160   | 12    | 0.85   | Full drop — brass, guitar, everything
// Verse 2            | 161-224   | 16    | 0.45   | Variation, new bass melody
// Pre-Chorus 2       | 225-240   | 4     | 0.65   | Buildup again
// Chorus 2           | 241-288   | 12    | 0.9    | Peak intensity
// Bridge/Breakdown   | 289-320   | 8     | 0.3    | Strip to dub — bass + drums + kalimba
// Final Chorus       | 321-352   | 8     | 0.95   | Maximum fyah
// Outro              | 353-360   | 2     | 0.2    | Quick fadeout

const SECTIONS = [
  { id: 'sec-intro',     name: 'Intro — Rise From Darkness', type: 'intro',     startBeat: 1,   endBeat: 33,  energyLevel: 0.1,  visualMode: 'flow-field',     visualTheme: 'midnight',    transitionIn: 'crossfade' },
  { id: 'sec-verse1',    name: 'Verse 1 — The Warning',     type: 'verse',     startBeat: 33,  endBeat: 97,  energyLevel: 0.4,  visualMode: 'domain-warp',    visualTheme: 'midnight',    transitionIn: 'crossfade' },
  { id: 'sec-pre1',      name: 'Pre-Chorus 1 — Building',   type: 'buildup',   startBeat: 97,  endBeat: 113, energyLevel: 0.6,  visualMode: 'domain-warp',    visualTheme: 'fire-forge',  transitionIn: 'bloom-burst' },
  { id: 'sec-chorus1',   name: 'Chorus 1 — Fyah',           type: 'chorus',    startBeat: 113, endBeat: 161, energyLevel: 0.85, visualMode: 'julia',          visualTheme: 'fire-forge',  transitionIn: 'flash-white' },
  { id: 'sec-verse2',    name: 'Verse 2 — Di Riddim Talk',  type: 'verse',     startBeat: 161, endBeat: 225, energyLevel: 0.45, visualMode: 'voronoi',        visualTheme: 'midnight',    transitionIn: 'hard-cut' },
  { id: 'sec-pre2',      name: 'Pre-Chorus 2 — Pressure',   type: 'buildup',   startBeat: 225, endBeat: 241, energyLevel: 0.65, visualMode: 'kaleidoscope',   visualTheme: 'fire-forge',  transitionIn: 'bloom-burst' },
  { id: 'sec-chorus2',   name: 'Chorus 2 — Blaze',          type: 'chorus',    startBeat: 241, endBeat: 289, energyLevel: 0.9,  visualMode: 'julia',          visualTheme: 'neon-electric', transitionIn: 'flash-white' },
  { id: 'sec-bridge',    name: 'Bridge — Dub Meditation',   type: 'breakdown', startBeat: 289, endBeat: 321, energyLevel: 0.3,  visualMode: 'domain-warp',    visualTheme: 'ocean-deep',  transitionIn: 'hard-cut' },
  { id: 'sec-final',     name: 'Final Chorus — Inferno',    type: 'drop',      startBeat: 321, endBeat: 353, energyLevel: 0.95, visualMode: 'julia',          visualTheme: 'fire-forge',  transitionIn: 'flash-white' },
  { id: 'sec-outro',     name: 'Outro — Ashes',             type: 'outro',     startBeat: 353, endBeat: 361, energyLevel: 0.2,  visualMode: 'flow-field',     visualTheme: 'midnight',    transitionIn: 'pull-back' },
];

// ── Harmonic Rhythm ────────────────────────────────────────────
// Primary vamp: Dm - C (i - bVII) — 2 bars each
// Chorus: Dm - Bb - C - Dm (i - bVI - bVII - i) — 1 bar each

const HARMONIC_RHYTHM = [
  // Intro: Dm pedal
  { chord: 'i', startBeat: 1, duration: 32 },
  // Verse 1: Dm - C vamp (4-bar blocks)
  { chord: 'i',    startBeat: 33,  duration: 8 },
  { chord: 'bVII', startBeat: 41,  duration: 8 },
  { chord: 'i',    startBeat: 49,  duration: 8 },
  { chord: 'bVII', startBeat: 57,  duration: 8 },
  { chord: 'i',    startBeat: 65,  duration: 8 },
  { chord: 'bVII', startBeat: 73,  duration: 8 },
  { chord: 'i',    startBeat: 81,  duration: 8 },
  { chord: 'bVII', startBeat: 89,  duration: 8 },
  // Pre-chorus 1: Dm - Bb - C
  { chord: 'i',    startBeat: 97,  duration: 4 },
  { chord: 'bVI',  startBeat: 101, duration: 4 },
  { chord: 'bVII', startBeat: 105, duration: 8 },
  // Chorus 1: i - bVI - bVII - i cycle
  { chord: 'i',    startBeat: 113, duration: 4 },
  { chord: 'bVI',  startBeat: 117, duration: 4 },
  { chord: 'bVII', startBeat: 121, duration: 4 },
  { chord: 'i',    startBeat: 125, duration: 4 },
  { chord: 'i',    startBeat: 129, duration: 4 },
  { chord: 'bVI',  startBeat: 133, duration: 4 },
  { chord: 'bVII', startBeat: 137, duration: 4 },
  { chord: 'i',    startBeat: 141, duration: 4 },
  { chord: 'i',    startBeat: 145, duration: 4 },
  { chord: 'bVI',  startBeat: 149, duration: 4 },
  { chord: 'bVII', startBeat: 153, duration: 4 },
  { chord: 'i',    startBeat: 157, duration: 4 },
  // Verse 2: same vamp
  { chord: 'i',    startBeat: 161, duration: 8 },
  { chord: 'bVII', startBeat: 169, duration: 8 },
  { chord: 'i',    startBeat: 177, duration: 8 },
  { chord: 'bVII', startBeat: 185, duration: 8 },
  { chord: 'i',    startBeat: 193, duration: 8 },
  { chord: 'bVII', startBeat: 201, duration: 8 },
  { chord: 'i',    startBeat: 209, duration: 8 },
  { chord: 'bVII', startBeat: 217, duration: 8 },
  // Pre-chorus 2
  { chord: 'i',    startBeat: 225, duration: 4 },
  { chord: 'bVI',  startBeat: 229, duration: 4 },
  { chord: 'bVII', startBeat: 233, duration: 8 },
  // Chorus 2
  { chord: 'i',    startBeat: 241, duration: 4 },
  { chord: 'bVI',  startBeat: 245, duration: 4 },
  { chord: 'bVII', startBeat: 249, duration: 4 },
  { chord: 'i',    startBeat: 253, duration: 4 },
  { chord: 'i',    startBeat: 257, duration: 4 },
  { chord: 'bVI',  startBeat: 261, duration: 4 },
  { chord: 'bVII', startBeat: 265, duration: 4 },
  { chord: 'i',    startBeat: 269, duration: 4 },
  { chord: 'i',    startBeat: 273, duration: 4 },
  { chord: 'bVI',  startBeat: 277, duration: 4 },
  { chord: 'bVII', startBeat: 281, duration: 4 },
  { chord: 'i',    startBeat: 285, duration: 4 },
  // Bridge: Dm pedal
  { chord: 'i',    startBeat: 289, duration: 32 },
  // Final chorus
  { chord: 'i',    startBeat: 321, duration: 4 },
  { chord: 'bVI',  startBeat: 325, duration: 4 },
  { chord: 'bVII', startBeat: 329, duration: 4 },
  { chord: 'i',    startBeat: 333, duration: 4 },
  { chord: 'i',    startBeat: 337, duration: 4 },
  { chord: 'bVI',  startBeat: 341, duration: 4 },
  { chord: 'bVII', startBeat: 345, duration: 4 },
  { chord: 'i',    startBeat: 349, duration: 4 },
  // Outro: Dm
  { chord: 'i',    startBeat: 353, duration: 8 },
];

const ENERGY_CURVE = [
  { beat: 1,   energy: 0.05, curve: 'linear' },
  { beat: 16,  energy: 0.15, curve: 'smooth' },
  { beat: 33,  energy: 0.35, curve: 'smooth' },
  { beat: 65,  energy: 0.45, curve: 'smooth' },
  { beat: 97,  energy: 0.55, curve: 'smooth' },
  { beat: 105, energy: 0.75, curve: 'exponential' },
  { beat: 113, energy: 0.85, curve: 'step' },
  { beat: 145, energy: 0.8,  curve: 'smooth' },
  { beat: 161, energy: 0.4,  curve: 'step' },
  { beat: 193, energy: 0.5,  curve: 'smooth' },
  { beat: 225, energy: 0.6,  curve: 'smooth' },
  { beat: 233, energy: 0.8,  curve: 'exponential' },
  { beat: 241, energy: 0.9,  curve: 'step' },
  { beat: 273, energy: 0.85, curve: 'smooth' },
  { beat: 289, energy: 0.25, curve: 'step' },
  { beat: 305, energy: 0.35, curve: 'smooth' },
  { beat: 321, energy: 0.95, curve: 'step' },
  { beat: 345, energy: 0.9,  curve: 'smooth' },
  { beat: 353, energy: 0.3,  curve: 'step' },
  { beat: 360, energy: 0.05, curve: 'smooth' },
];

const MOTIFS = [
  {
    id: 'motif-fyah-bass',
    name: 'Fyah Bass Riff',
    intervals: [0, -2, 3, 5, 0, -4],   // D C F G D Bb (dark minor pentatonic movement)
    rhythm: [0.5, 0.5, 0.75, 0.25, 1.0, 1.0],
    character: 'Deep syncopated dub bass hook',
  },
  {
    id: 'motif-fyah-lead',
    name: 'Fyah Lead Hook',
    intervals: [0, 3, 5, 7, 5, 3, 0],  // D F G A G F D (rising then falling)
    rhythm: [0.5, 0.25, 0.25, 1.0, 0.25, 0.25, 0.5],
    character: 'Aggressive synth hook',
  },
  {
    id: 'motif-fyah-stab',
    name: 'Dancehall Stab',
    intervals: [0, 0, 0],               // Rhythmic stab pattern
    rhythm: [0.5, 0.25, 0.25],
    character: 'Syncopated digital stab rhythm',
  },
];

const PHRASES = [
  { id: 'ph-intro',     startBeat: 1,   endBeat: 33,  intent: 'ominous',    tensionArc: 0.3, breathAfter: 0 },
  { id: 'ph-verse1a',   startBeat: 33,  endBeat: 65,  intent: 'urgency',    tensionArc: 0.5, breathAfter: 0 },
  { id: 'ph-verse1b',   startBeat: 65,  endBeat: 97,  intent: 'urgency',    tensionArc: 0.6, breathAfter: 0 },
  { id: 'ph-build1',    startBeat: 97,  endBeat: 113, intent: 'urgency',    tensionArc: 0.8, targetResolution: 113, breathAfter: 0 },
  { id: 'ph-chorus1a',  startBeat: 113, endBeat: 145, intent: 'ecstatic',   tensionArc: 0.9, breathAfter: 0 },
  { id: 'ph-chorus1b',  startBeat: 145, endBeat: 161, intent: 'triumph',    tensionArc: 0.8, breathAfter: 1 },
  { id: 'ph-verse2a',   startBeat: 161, endBeat: 193, intent: 'urgency',    tensionArc: 0.5, breathAfter: 0 },
  { id: 'ph-verse2b',   startBeat: 193, endBeat: 225, intent: 'ominous',    tensionArc: 0.6, breathAfter: 0 },
  { id: 'ph-build2',    startBeat: 225, endBeat: 241, intent: 'urgency',    tensionArc: 0.85, targetResolution: 241, breathAfter: 0 },
  { id: 'ph-chorus2',   startBeat: 241, endBeat: 289, intent: 'ecstatic',   tensionArc: 0.95, breathAfter: 0 },
  { id: 'ph-bridge',    startBeat: 289, endBeat: 321, intent: 'intimate',   tensionArc: 0.3, breathAfter: 0 },
  { id: 'ph-final',     startBeat: 321, endBeat: 353, intent: 'triumph',    tensionArc: 1.0, breathAfter: 0 },
  { id: 'ph-outro',     startBeat: 353, endBeat: 361, intent: 'melancholy', tensionArc: 0.2, breathAfter: 2 },
];

const ARRANGEMENT = [
  { startBeat: 1,   endBeat: 33,  instruments: ['drums'],                                          density: 'sparse',   dynamic: 'p' },
  { startBeat: 33,  endBeat: 97,  instruments: ['drums', 'bass', 'synth', 'organ'],                density: 'moderate', dynamic: 'mf' },
  { startBeat: 97,  endBeat: 113, instruments: ['drums', 'bass', 'synth', 'organ', 'pad'],         density: 'moderate', dynamic: 'f' },
  { startBeat: 113, endBeat: 161, instruments: ['drums', 'bass', 'synth', 'organ', 'lead', 'brass', 'guitar', 'pad'], density: 'dense', dynamic: 'ff' },
  { startBeat: 161, endBeat: 225, instruments: ['drums', 'bass', 'synth', 'organ', 'lead'],        density: 'moderate', dynamic: 'mf' },
  { startBeat: 225, endBeat: 241, instruments: ['drums', 'bass', 'synth', 'organ', 'pad'],         density: 'moderate', dynamic: 'f' },
  { startBeat: 241, endBeat: 289, instruments: ['drums', 'bass', 'synth', 'organ', 'lead', 'brass', 'guitar', 'pad'], density: 'tutti', dynamic: 'ff' },
  { startBeat: 289, endBeat: 321, instruments: ['drums', 'bass', 'kalimba'],                       density: 'sparse',   dynamic: 'mp' },
  { startBeat: 321, endBeat: 353, instruments: ['drums', 'bass', 'synth', 'organ', 'lead', 'brass', 'guitar', 'pad'], density: 'tutti', dynamic: 'ff' },
  { startBeat: 353, endBeat: 361, instruments: ['drums', 'bass'],                                  density: 'sparse',   dynamic: 'p' },
];

const VISUAL_NARRATIVE = [
  { startBeat: 1,   endBeat: 33,  mode: 'flow-field',    theme: 'midnight' },
  { startBeat: 33,  endBeat: 97,  mode: 'domain-warp',   theme: 'midnight' },
  { startBeat: 97,  endBeat: 113, mode: 'domain-warp',   theme: 'fire-forge' },
  { startBeat: 113, endBeat: 161, mode: 'julia',          theme: 'fire-forge' },
  { startBeat: 161, endBeat: 225, mode: 'voronoi',        theme: 'midnight' },
  { startBeat: 225, endBeat: 241, mode: 'kaleidoscope',   theme: 'fire-forge' },
  { startBeat: 241, endBeat: 289, mode: 'julia',          theme: 'neon-electric' },
  { startBeat: 289, endBeat: 321, mode: 'domain-warp',    theme: 'ocean-deep' },
  { startBeat: 321, endBeat: 353, mode: 'julia',          theme: 'fire-forge' },
  { startBeat: 353, endBeat: 361, mode: 'flow-field',     theme: 'midnight' },
];

// ════════════════════════════════════════════════════════════════
// ██  COMPOSITION  ██
// ════════════════════════════════════════════════════════════════

console.log('🔥 Composing "Fyah Pon Dem" — 360 beats in D minor at 98 BPM...\n');

const allNotes = {
  drums: [], bass: [], synth: [], organ: [], lead: [], brass: [], pad: [], kalimba: [], guitar: [],
};

// ── DRUMS ──────────────────────────────────────────────────────
// Steppers pattern: four-on-the-floor kick + cross-stick on 3
// Dancehall twist: add claps on 2 & 4, snappier hi-hats

console.log('  Drums — Steppers riddim...');

/**
 * Steppers kick: all 4 beats
 * Cross-stick: beat 3
 * Closed HH: offbeats (1+, 2+, 3+)
 * Open HH: beat 4+ (leading into next bar)
 * Clap: beats 2 and 4 (dancehall snappiness)
 */
function steppersPattern(startBeat, numBars, energy = 0.8) {
  const notes = [];
  const kickVel = Math.round(95 * energy + 10);
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;

    // Four-on-the-floor kick
    notes.push(n(KICK, b,       0.25, kickVel,     T.drums));
    notes.push(n(KICK, b + 1,   0.25, kickVel - 5, T.drums));
    notes.push(n(KICK, b + 2,   0.25, kickVel + 5, T.drums));  // strongest on 3
    notes.push(n(KICK, b + 3,   0.25, kickVel - 3, T.drums));

    // Cross-stick on beat 3
    notes.push(n(XSTICK, b + 2, 0.2, 85, T.drums));

    // Claps on 2 and 4 (dancehall flavor)
    notes.push(n(CLAP, b + 1,   0.15, Math.round(80 * energy + 15), T.drums));
    notes.push(n(CLAP, b + 3,   0.15, Math.round(85 * energy + 15), T.drums));

    // Hi-hat offbeats
    notes.push(n(CLOSED_HH, b + 0.5, 0.1, 70 + Math.floor(Math.random() * 10), T.drums));
    notes.push(n(CLOSED_HH, b + 1.5, 0.1, 65 + Math.floor(Math.random() * 10), T.drums));
    notes.push(n(CLOSED_HH, b + 2.5, 0.1, 70 + Math.floor(Math.random() * 10), T.drums));

    // Open hi-hat on 4+ (signature)
    notes.push(n(OPEN_HH, b + 3.5, 0.2, 75, T.drums));

    // Ghost 16th hi-hats for shuffle (low velocity)
    if (energy > 0.5) {
      notes.push(n(CLOSED_HH, b + 0.25, 0.08, 35, T.drums, 'ghost'));
      notes.push(n(CLOSED_HH, b + 1.75, 0.08, 30, T.drums, 'ghost'));
      notes.push(n(CLOSED_HH, b + 2.75, 0.08, 33, T.drums, 'ghost'));
    }
  }
  return notes;
}

// Intro drums — sparse steppers, builds gradually
// First 4 bars: kick only (militant)
for (let bar = 0; bar < 4; bar++) {
  const b = 1 + bar * 4;
  allNotes.drums.push(n(KICK, b,     0.25, 70, T.drums));
  allNotes.drums.push(n(KICK, b + 1, 0.25, 65, T.drums));
  allNotes.drums.push(n(KICK, b + 2, 0.25, 75, T.drums));
  allNotes.drums.push(n(KICK, b + 3, 0.25, 68, T.drums));
}
// Next 4 bars: add hi-hats and cross-stick
for (let bar = 0; bar < 4; bar++) {
  const b = 17 + bar * 4;
  allNotes.drums.push(n(KICK, b,     0.25, 80, T.drums));
  allNotes.drums.push(n(KICK, b + 1, 0.25, 75, T.drums));
  allNotes.drums.push(n(KICK, b + 2, 0.25, 85, T.drums));
  allNotes.drums.push(n(KICK, b + 3, 0.25, 78, T.drums));
  allNotes.drums.push(n(XSTICK, b + 2, 0.2, 70, T.drums));
  allNotes.drums.push(n(CLOSED_HH, b + 0.5, 0.1, 55, T.drums));
  allNotes.drums.push(n(CLOSED_HH, b + 1.5, 0.1, 50, T.drums));
  allNotes.drums.push(n(CLOSED_HH, b + 2.5, 0.1, 55, T.drums));
  allNotes.drums.push(n(OPEN_HH, b + 3.5, 0.2, 60, T.drums));
}

// Verse 1 drums: full steppers (16 bars)
allNotes.drums.push(...steppersPattern(33, 16, 0.75));

// Pre-Chorus 1: add snare roll build (last 2 bars)
allNotes.drums.push(...steppersPattern(97, 2, 0.85));
// Snare roll buildup (bars 3-4 of pre-chorus)
for (let i = 0; i < 16; i++) {
  const beat = 105 + i * 0.5;
  const vel = 50 + Math.round(i * 4.5);
  allNotes.drums.push(n(SNARE, beat, 0.15, vel, T.drums, i > 12 ? 'accent' : 'normal'));
}
// Continue kick through snare roll
allNotes.drums.push(...steppersPattern(105, 2, 0.9));

// Chorus 1: full power steppers (12 bars)
allNotes.drums.push(...steppersPattern(113, 12, 1.0));
// Crash on chorus entry
allNotes.drums.push(n(CRASH, 113, 1.0, 110, T.drums, 'accent'));
// Fill every 4 bars in chorus
allNotes.drums.push(n(CRASH, 129, 1.0, 100, T.drums));
allNotes.drums.push(n(CRASH, 145, 1.0, 100, T.drums));

// Verse 2: back down (16 bars)
allNotes.drums.push(...steppersPattern(161, 16, 0.75));

// Pre-Chorus 2: same buildup
allNotes.drums.push(...steppersPattern(225, 2, 0.85));
for (let i = 0; i < 16; i++) {
  const beat = 233 + i * 0.5;
  const vel = 55 + Math.round(i * 4.5);
  allNotes.drums.push(n(SNARE, beat, 0.15, vel, T.drums, i > 12 ? 'accent' : 'normal'));
}
allNotes.drums.push(...steppersPattern(233, 2, 0.9));

// Chorus 2: maximum power (12 bars)
allNotes.drums.push(...steppersPattern(241, 12, 1.0));
allNotes.drums.push(n(CRASH, 241, 1.0, 115, T.drums, 'accent'));
allNotes.drums.push(n(CRASH, 257, 1.0, 105, T.drums));
allNotes.drums.push(n(CRASH, 273, 1.0, 105, T.drums));

// Bridge: stripped steppers — kick + cross-stick only, no claps
for (let bar = 0; bar < 8; bar++) {
  const b = 289 + bar * 4;
  allNotes.drums.push(n(KICK, b,     0.25, 75, T.drums));
  allNotes.drums.push(n(KICK, b + 1, 0.25, 70, T.drums));
  allNotes.drums.push(n(KICK, b + 2, 0.25, 80, T.drums));
  allNotes.drums.push(n(KICK, b + 3, 0.25, 72, T.drums));
  allNotes.drums.push(n(XSTICK, b + 2, 0.2, 60, T.drums));
  // Sparse open HH
  if (bar % 2 === 1) {
    allNotes.drums.push(n(OPEN_HH, b + 3.5, 0.3, 55, T.drums));
  }
}

// Final Chorus: FULL POWER (8 bars)
allNotes.drums.push(...steppersPattern(321, 8, 1.0));
allNotes.drums.push(n(CRASH, 321, 1.0, 120, T.drums, 'accent'));
allNotes.drums.push(n(CRASH, 337, 1.0, 110, T.drums));

// Outro: sparse fade
for (let bar = 0; bar < 2; bar++) {
  const b = 353 + bar * 4;
  allNotes.drums.push(n(KICK, b, 0.25, 60, T.drums));
  allNotes.drums.push(n(KICK, b + 2, 0.25, 55, T.drums));
}

console.log(`    ${allNotes.drums.length} drum notes`);

// ── BASS ───────────────────────────────────────────────────────
// Deep dub bass as the melodic hook — short, staccato, syncopated
// Avoids beat 3 (where kick is strongest in steppers — complement, don't duplicate)
// Bass IS the lead instrument of this riddim

console.log('  Bass — Dub bass riddim...');

/**
 * Primary bass pattern for Dm (i) chord — the signature hook
 * Syncopated, staccato, avoids beat 3, emphasizes offbeats
 *
 * Beat:    1     1+    2     2+    3     3+    4     4+
 * Bass:    .     D2    .     C3    .     .     A2    .
 *          rest  root        b7         rest   5th   rest
 */
function bassDm(startBeat, numBars, vel = 95) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Root on 1+ (offbeat)
    notes.push(n(D2, b + 0.5, 0.35, vel, T.bass, 'staccato'));
    // Flat 7th on 2+ (offbeat) — THE reggae interval
    notes.push(n(C3, b + 1.5, 0.3, vel - 5, T.bass, 'staccato'));
    // 5th on beat 4
    notes.push(n(A2, b + 3, 0.35, vel - 8, T.bass, 'staccato'));
  }
  return notes;
}

/**
 * Bass pattern for C (bVII) chord
 *
 * Beat:    1     1+    2     2+    3     3+    4     4+
 * Bass:    .     C3    .     .     .     Bb2   .     G2
 *          rest  root              rest  b7    rest  5th
 */
function bassBVII(startBeat, numBars, vel = 95) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Root on 1+
    notes.push(n(C3, b + 0.5, 0.35, vel, T.bass, 'staccato'));
    // Flat 7th on 3+
    notes.push(n(Bb2, b + 2.5, 0.3, vel - 5, T.bass, 'staccato'));
    // 5th on 4+
    notes.push(n(G2, b + 3.5, 0.3, vel - 8, T.bass, 'staccato'));
  }
  return notes;
}

/**
 * Chorus bass — more active, i - bVI - bVII - i (1 bar each)
 * More melodic movement, hits harder
 */
function bassChorus(startBeat, numCycles, vel = 100) {
  const notes = [];
  for (let c = 0; c < numCycles; c++) {
    const base = startBeat + c * 16;
    // Bar 1: Dm (i)
    notes.push(n(D2, base + 0.5,  0.4, vel, T.bass, 'accent'));
    notes.push(n(F2, base + 1.5,  0.25, vel - 5, T.bass, 'staccato'));
    notes.push(n(A2, base + 3,    0.35, vel - 3, T.bass, 'staccato'));
    notes.push(n(D3, base + 3.75, 0.2, vel - 10, T.bass, 'staccato')); // octave flick

    // Bar 2: Bb (bVI)
    notes.push(n(Bb2, base + 4.5, 0.4, vel, T.bass, 'accent'));
    notes.push(n(F2,  base + 5.5, 0.25, vel - 5, T.bass, 'staccato'));
    notes.push(n(D2,  base + 7,   0.35, vel - 8, T.bass, 'staccato'));

    // Bar 3: C (bVII)
    notes.push(n(C3,  base + 8.5,  0.4, vel, T.bass, 'accent'));
    notes.push(n(G2,  base + 9.5,  0.25, vel - 5, T.bass, 'staccato'));
    notes.push(n(Bb2, base + 11,   0.3, vel - 3, T.bass, 'staccato'));
    notes.push(n(C3,  base + 11.75,0.2, vel - 10, T.bass, 'staccato')); // leading tone back

    // Bar 4: Dm (i) — resolution
    notes.push(n(D2,  base + 12.5, 0.5, vel + 5, T.bass, 'accent'));  // strong resolution
    notes.push(n(A2,  base + 14,   0.25, vel - 5, T.bass, 'staccato'));
    notes.push(n(D3,  base + 15,   0.35, vel, T.bass, 'staccato'));
  }
  return notes;
}

/**
 * Bridge bass — dub style, sparse and deep with longer notes
 */
function bassBridge(startBeat, numBars, vel = 85) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    if (bar % 2 === 0) {
      // Even bars: low root, held longer
      notes.push(n(D2, b + 0.5, 1.5, vel, T.bass, 'tenuto'));
    } else {
      // Odd bars: 5th below approach
      notes.push(n(A2, b + 1, 0.5, vel - 10, T.bass, 'staccato'));
      notes.push(n(D2, b + 3, 0.8, vel, T.bass, 'tenuto'));
    }
  }
  return notes;
}

// Verse 1: Dm-C vamp bass (16 bars, 2 bars each chord)
for (let block = 0; block < 4; block++) {
  const blockStart = 33 + block * 16;
  allNotes.bass.push(...bassDm(blockStart, 2, 90));
  allNotes.bass.push(...bassBVII(blockStart + 8, 2, 88));
}

// Pre-Chorus 1: intensifying
allNotes.bass.push(...bassDm(97, 1, 95));
// Bb
allNotes.bass.push(n(Bb2, 101.5, 0.4, 95, T.bass, 'accent'));
allNotes.bass.push(n(F2, 102.5, 0.3, 90, T.bass, 'staccato'));
allNotes.bass.push(n(D2, 104, 0.3, 90, T.bass, 'staccato'));
// C build — rising line
allNotes.bass.push(n(C3, 105.5, 0.35, 100, T.bass, 'accent'));
allNotes.bass.push(n(D3, 107, 0.35, 100, T.bass, 'accent'));
allNotes.bass.push(n(E2, 108.5, 0.35, 100, T.bass, 'accent'));
allNotes.bass.push(n(F2, 110, 0.35, 105, T.bass, 'accent'));
allNotes.bass.push(n(G2, 111, 0.35, 110, T.bass, 'accent'));
allNotes.bass.push(n(A2, 112, 0.5, 115, T.bass, 'accent'));  // launch into chorus

// Chorus 1: full power (3 cycles of 4 bars)
allNotes.bass.push(...bassChorus(113, 3, 100));

// Verse 2: slight variation — some bars use pattern 2
for (let block = 0; block < 4; block++) {
  const blockStart = 161 + block * 16;
  if (block % 2 === 0) {
    // Standard Dm pattern
    allNotes.bass.push(...bassDm(blockStart, 2, 88));
  } else {
    // Variation: offbeat emphasis Dm
    for (let bar = 0; bar < 2; bar++) {
      const b = blockStart + bar * 4;
      allNotes.bass.push(n(D2, b + 0.5, 0.3, 90, T.bass, 'staccato'));
      allNotes.bass.push(n(F2, b + 1.25, 0.2, 82, T.bass, 'ghost'));
      allNotes.bass.push(n(A2, b + 2.5, 0.3, 88, T.bass, 'staccato'));
      allNotes.bass.push(n(C3, b + 3.5, 0.25, 85, T.bass, 'staccato'));
    }
  }
  allNotes.bass.push(...bassBVII(blockStart + 8, 2, 86));
}

// Pre-Chorus 2: same build
allNotes.bass.push(...bassDm(225, 1, 95));
allNotes.bass.push(n(Bb2, 229.5, 0.4, 95, T.bass, 'accent'));
allNotes.bass.push(n(F2, 230.5, 0.3, 90, T.bass, 'staccato'));
allNotes.bass.push(n(D2, 232, 0.3, 90, T.bass, 'staccato'));
allNotes.bass.push(n(C3, 233.5, 0.35, 100, T.bass, 'accent'));
allNotes.bass.push(n(D3, 235, 0.35, 100, T.bass, 'accent'));
allNotes.bass.push(n(E2, 236.5, 0.35, 100, T.bass, 'accent'));
allNotes.bass.push(n(F2, 238, 0.35, 105, T.bass, 'accent'));
allNotes.bass.push(n(G2, 239, 0.35, 110, T.bass, 'accent'));
allNotes.bass.push(n(A2, 240, 0.5, 115, T.bass, 'accent'));

// Chorus 2: maximum intensity (3 cycles)
allNotes.bass.push(...bassChorus(241, 3, 105));

// Bridge: dub bass
allNotes.bass.push(...bassBridge(289, 8, 80));

// Final Chorus: full power (2 cycles)
allNotes.bass.push(...bassChorus(321, 2, 110));

// Outro: deep root
allNotes.bass.push(n(D2, 353, 2.0, 70, T.bass, 'tenuto'));
allNotes.bass.push(n(D2, 357, 2.0, 50, T.bass, 'tenuto'));

console.log(`    ${allNotes.bass.length} bass notes`);

// ── SYNTH STABS (Digital Skank) ────────────────────────────────
// Offbeat chord stabs — short, punchy, digital
// Replaces guitar skank in verses for modern dancehall feel

console.log('  Synth — Digital skank stabs...');

function synthSkank(startBeat, numBars, chordPitches, vel = 85) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    for (let beat = 0; beat < 4; beat++) {
      // Offbeat stabs
      for (const pitch of chordPitches) {
        notes.push(n(pitch, b + beat + 0.5, 0.08, vel + Math.floor(Math.random() * 8) - 4, T.synth, 'staccato'));
      }
    }
  }
  return notes;
}

// Verse 1: Dm-C synth skank
for (let block = 0; block < 4; block++) {
  const blockStart = 33 + block * 16;
  allNotes.synth.push(...synthSkank(blockStart, 2, Dm, 80));
  allNotes.synth.push(...synthSkank(blockStart + 8, 2, C_maj, 78));
}

// Pre-chorus: synth stabs intensify
allNotes.synth.push(...synthSkank(97, 1, Dm, 85));
allNotes.synth.push(...synthSkank(101, 1, Bb, 85));
allNotes.synth.push(...synthSkank(105, 2, C_maj, 90));

// Chorus 1: synth plays alongside guitar — half velocity to not clash
for (let c = 0; c < 3; c++) {
  const base = 113 + c * 16;
  allNotes.synth.push(...synthSkank(base, 1, Dm, 70));
  allNotes.synth.push(...synthSkank(base + 4, 1, Bb, 70));
  allNotes.synth.push(...synthSkank(base + 8, 1, C_maj, 70));
  allNotes.synth.push(...synthSkank(base + 12, 1, Dm, 70));
}

// Verse 2: same pattern
for (let block = 0; block < 4; block++) {
  const blockStart = 161 + block * 16;
  allNotes.synth.push(...synthSkank(blockStart, 2, Dm, 80));
  allNotes.synth.push(...synthSkank(blockStart + 8, 2, C_maj, 78));
}

// Pre-chorus 2
allNotes.synth.push(...synthSkank(225, 1, Dm, 85));
allNotes.synth.push(...synthSkank(229, 1, Bb, 85));
allNotes.synth.push(...synthSkank(233, 2, C_maj, 90));

// Chorus 2
for (let c = 0; c < 3; c++) {
  const base = 241 + c * 16;
  allNotes.synth.push(...synthSkank(base, 1, Dm, 72));
  allNotes.synth.push(...synthSkank(base + 4, 1, Bb, 72));
  allNotes.synth.push(...synthSkank(base + 8, 1, C_maj, 72));
  allNotes.synth.push(...synthSkank(base + 12, 1, Dm, 72));
}

// Bridge: no synth (stripped)

// Final Chorus
for (let c = 0; c < 2; c++) {
  const base = 321 + c * 16;
  allNotes.synth.push(...synthSkank(base, 1, Dm, 75));
  allNotes.synth.push(...synthSkank(base + 4, 1, Bb, 75));
  allNotes.synth.push(...synthSkank(base + 8, 1, C_maj, 75));
  allNotes.synth.push(...synthSkank(base + 12, 1, Dm, 75));
}

console.log(`    ${allNotes.synth.length} synth notes`);

// ── ORGAN BUBBLE ───────────────────────────────────────────────
// Warm organ doubling the skank rhythm, softer velocity

console.log('  Organ — Bubble pattern...');

function organBubble(startBeat, numBars, chordPitches, vel = 72) {
  const notes = [];
  // Shell voicings — root + 3rd + 7th in middle register
  const voicing = chordPitches.slice(0, 3);
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    for (let beat = 0; beat < 4; beat++) {
      for (const pitch of voicing) {
        notes.push(n(pitch, b + beat + 0.5, 0.15, vel + Math.floor(Math.random() * 6) - 3, T.organ));
      }
    }
  }
  return notes;
}

// Verse 1
for (let block = 0; block < 4; block++) {
  const blockStart = 33 + block * 16;
  allNotes.organ.push(...organBubble(blockStart, 2, Dm, 68));
  allNotes.organ.push(...organBubble(blockStart + 8, 2, C_maj, 65));
}

// Pre-chorus
allNotes.organ.push(...organBubble(97, 1, Dm, 72));
allNotes.organ.push(...organBubble(101, 1, Bb, 72));
allNotes.organ.push(...organBubble(105, 2, C_maj, 75));

// Chorus 1
for (let c = 0; c < 3; c++) {
  const base = 113 + c * 16;
  allNotes.organ.push(...organBubble(base, 1, Dm, 75));
  allNotes.organ.push(...organBubble(base + 4, 1, Bb, 73));
  allNotes.organ.push(...organBubble(base + 8, 1, C_maj, 73));
  allNotes.organ.push(...organBubble(base + 12, 1, Dm, 75));
}

// Verse 2
for (let block = 0; block < 4; block++) {
  const blockStart = 161 + block * 16;
  allNotes.organ.push(...organBubble(blockStart, 2, Dm, 68));
  allNotes.organ.push(...organBubble(blockStart + 8, 2, C_maj, 65));
}

// Pre-chorus 2
allNotes.organ.push(...organBubble(225, 1, Dm, 72));
allNotes.organ.push(...organBubble(229, 1, Bb, 72));
allNotes.organ.push(...organBubble(233, 2, C_maj, 75));

// Chorus 2
for (let c = 0; c < 3; c++) {
  const base = 241 + c * 16;
  allNotes.organ.push(...organBubble(base, 1, Dm, 78));
  allNotes.organ.push(...organBubble(base + 4, 1, Bb, 76));
  allNotes.organ.push(...organBubble(base + 8, 1, C_maj, 76));
  allNotes.organ.push(...organBubble(base + 12, 1, Dm, 78));
}

// Bridge: no organ (stripped dub)

// Final Chorus
for (let c = 0; c < 2; c++) {
  const base = 321 + c * 16;
  allNotes.organ.push(...organBubble(base, 1, Dm, 80));
  allNotes.organ.push(...organBubble(base + 4, 1, Bb, 78));
  allNotes.organ.push(...organBubble(base + 8, 1, C_maj, 78));
  allNotes.organ.push(...organBubble(base + 12, 1, Dm, 80));
}

console.log(`    ${allNotes.organ.length} organ notes`);

// ── GUITAR SKANK (Chorus Only) ─────────────────────────────────
// Traditional skank enters only on choruses for extra power

console.log('  Guitar — Chorus skank...');

function guitarSkank(startBeat, numBars, chordPitches, vel = 90) {
  const notes = [];
  // Upper register triads
  const upperChord = chordPitches.map(p => p + 12); // octave up
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    for (let beat = 0; beat < 4; beat++) {
      for (const pitch of upperChord) {
        notes.push(n(pitch, b + beat + 0.5, 0.0625, vel + Math.floor(Math.random() * 8) - 4, T.guitar, 'staccato'));
      }
    }
  }
  return notes;
}

// Chorus 1
for (let c = 0; c < 3; c++) {
  const base = 113 + c * 16;
  allNotes.guitar.push(...guitarSkank(base, 1, Dm, 88));
  allNotes.guitar.push(...guitarSkank(base + 4, 1, Bb, 85));
  allNotes.guitar.push(...guitarSkank(base + 8, 1, C_maj, 85));
  allNotes.guitar.push(...guitarSkank(base + 12, 1, Dm, 88));
}

// Chorus 2
for (let c = 0; c < 3; c++) {
  const base = 241 + c * 16;
  allNotes.guitar.push(...guitarSkank(base, 1, Dm, 90));
  allNotes.guitar.push(...guitarSkank(base + 4, 1, Bb, 88));
  allNotes.guitar.push(...guitarSkank(base + 8, 1, C_maj, 88));
  allNotes.guitar.push(...guitarSkank(base + 12, 1, Dm, 90));
}

// Final Chorus
for (let c = 0; c < 2; c++) {
  const base = 321 + c * 16;
  allNotes.guitar.push(...guitarSkank(base, 1, Dm, 92));
  allNotes.guitar.push(...guitarSkank(base + 4, 1, Bb, 90));
  allNotes.guitar.push(...guitarSkank(base + 8, 1, C_maj, 90));
  allNotes.guitar.push(...guitarSkank(base + 12, 1, Dm, 92));
}

console.log(`    ${allNotes.guitar.length} guitar notes`);

// ── LEAD MELODY ────────────────────────────────────────────────
// Dark synth lead — uses D minor pentatonic, aggressive

console.log('  Lead — Dark synth melody...');

// Hand-craft the main hook (chorus lead)
function leadHook(startBeat, vel = 95) {
  return [
    // Bar 1: rising tension (D minor pentatonic)
    n(62, startBeat,       0.5,  vel,     T.lead),           // D4
    n(65, startBeat + 0.5, 0.25, vel - 5, T.lead),           // F4
    n(67, startBeat + 1,   0.25, vel,     T.lead),           // G4
    n(69, startBeat + 1.5, 1.0,  vel + 5, T.lead, 'accent'), // A4 — peak
    n(67, startBeat + 3,   0.5,  vel - 5, T.lead),           // G4
    n(65, startBeat + 3.5, 0.5,  vel - 8, T.lead),           // F4
    // Bar 2: resolution with flat 7th
    n(62, startBeat + 4,   0.75, vel,     T.lead),           // D4
    n(60, startBeat + 5,   0.5,  vel - 3, T.lead),           // C4 (b7th!)
    n(62, startBeat + 6,   1.5,  vel + 3, T.lead, 'tenuto'), // D4 — resolve
    // Bar 3: variation — higher
    n(69, startBeat + 8,   0.5,  vel,     T.lead, 'accent'), // A4
    n(72, startBeat + 8.5, 0.25, vel + 5, T.lead),           // C5
    n(74, startBeat + 9,   1.0,  vel + 8, T.lead, 'accent'), // D5 — octave peak!
    n(72, startBeat + 10.5,0.5,  vel,     T.lead),           // C5
    n(69, startBeat + 11,  0.5,  vel - 3, T.lead),           // A4
    n(67, startBeat + 11.5,0.5,  vel - 5, T.lead),           // G4
    // Bar 4: descending resolution
    n(65, startBeat + 12,  0.5,  vel - 3, T.lead),           // F4
    n(62, startBeat + 13,  0.5,  vel,     T.lead),           // D4
    n(60, startBeat + 14,  0.5,  vel - 5, T.lead),           // C4
    n(62, startBeat + 15,  1.0,  vel + 5, T.lead, 'tenuto'), // D4 — home
  ];
}

// Generate verse lead melody — sparser, more atmospheric
const verseLead1 = generateMelody(KEY, {
  contour: 'wave',
  startBeat: 65,
  beats: 32,
  rhythmDensity: 'sparse',
  octave: 4,
  phraseLength: 8,
  restProbability: 0.3,
});
allNotes.lead.push(...toNotes(verseLead1, T.lead, 0.8));

// Chorus 1: the hook
allNotes.lead.push(...leadHook(113, 95));
allNotes.lead.push(...leadHook(129, 93));
allNotes.lead.push(...leadHook(145, 90));

// Verse 2: different melody contour
const verseLead2 = generateMelody(KEY, {
  contour: 'descending',
  startBeat: 193,
  beats: 32,
  rhythmDensity: 'sparse',
  octave: 4,
  phraseLength: 8,
  restProbability: 0.25,
});
allNotes.lead.push(...toNotes(verseLead2, T.lead, 0.75));

// Chorus 2: hook with higher energy
allNotes.lead.push(...leadHook(241, 100));
allNotes.lead.push(...leadHook(257, 98));
allNotes.lead.push(...leadHook(273, 95));

// Final Chorus: hook at maximum power
allNotes.lead.push(...leadHook(321, 110));
allNotes.lead.push(...leadHook(337, 105));

console.log(`    ${allNotes.lead.length} lead notes`);

// ── BRASS STABS ────────────────────────────────────────────────
// Power stabs on choruses — short, sharp, rhythmic

console.log('  Brass — Power stabs...');

function brassStabs(startBeat, numBars, chordPitches, vel = 95) {
  const notes = [];
  // Brass hits on specific accents — not every offbeat
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Hit on beat 1 (accented)
    for (const p of chordPitches) {
      notes.push(n(p, b, 0.2, vel, T.brass, 'accent'));
    }
    // Hit on beat 2+
    for (const p of chordPitches) {
      notes.push(n(p, b + 1.5, 0.15, vel - 10, T.brass, 'staccato'));
    }
    // Rest on 3 (let kick speak)
    // Hit on 4
    if (bar % 2 === 0) {
      for (const p of chordPitches) {
        notes.push(n(p, b + 3, 0.15, vel - 5, T.brass, 'staccato'));
      }
    }
  }
  return notes;
}

// Higher register for brightness
const DmHigh = [74, 77, 81];  // D5 F5 A5
const BbHigh = [70, 74, 77];  // Bb4 D5 F5
const CHigh = [72, 76, 79];   // C5 E5 G5

// Chorus 1
for (let c = 0; c < 3; c++) {
  const base = 113 + c * 16;
  allNotes.brass.push(...brassStabs(base, 1, DmHigh, 95));
  allNotes.brass.push(...brassStabs(base + 4, 1, BbHigh, 90));
  allNotes.brass.push(...brassStabs(base + 8, 1, CHigh, 90));
  allNotes.brass.push(...brassStabs(base + 12, 1, DmHigh, 95));
}

// Chorus 2: louder
for (let c = 0; c < 3; c++) {
  const base = 241 + c * 16;
  allNotes.brass.push(...brassStabs(base, 1, DmHigh, 100));
  allNotes.brass.push(...brassStabs(base + 4, 1, BbHigh, 95));
  allNotes.brass.push(...brassStabs(base + 8, 1, CHigh, 95));
  allNotes.brass.push(...brassStabs(base + 12, 1, DmHigh, 100));
}

// Final Chorus: maximum
for (let c = 0; c < 2; c++) {
  const base = 321 + c * 16;
  allNotes.brass.push(...brassStabs(base, 1, DmHigh, 110));
  allNotes.brass.push(...brassStabs(base + 4, 1, BbHigh, 105));
  allNotes.brass.push(...brassStabs(base + 8, 1, CHigh, 105));
  allNotes.brass.push(...brassStabs(base + 12, 1, DmHigh, 110));
}

console.log(`    ${allNotes.brass.length} brass notes`);

// ── PAD ────────────────────────────────────────────────────────
// Dark atmospheric pad — long sustains, builds tension

console.log('  Pad — Dark atmosphere...');

// Pre-chorus pad swells
allNotes.pad.push(...chord([50, 53, 57], 97, 8, 50, T.pad, 'tenuto'));  // Dm low
allNotes.pad.push(...chord([48, 52, 55], 105, 8, 60, T.pad, 'tenuto')); // C low

// Chorus 1 pad: sustained chords
for (let c = 0; c < 3; c++) {
  const base = 113 + c * 16;
  allNotes.pad.push(...chord([50, 53, 57], base, 4, 55, T.pad, 'tenuto'));      // Dm
  allNotes.pad.push(...chord([46, 50, 53], base + 4, 4, 52, T.pad, 'tenuto'));  // Bb
  allNotes.pad.push(...chord([48, 52, 55], base + 8, 4, 52, T.pad, 'tenuto')); // C
  allNotes.pad.push(...chord([50, 53, 57], base + 12, 4, 55, T.pad, 'tenuto'));// Dm
}

// Pre-chorus 2
allNotes.pad.push(...chord([50, 53, 57], 225, 4, 55, T.pad, 'tenuto'));
allNotes.pad.push(...chord([46, 50, 53], 229, 4, 55, T.pad, 'tenuto'));
allNotes.pad.push(...chord([48, 52, 55], 233, 8, 65, T.pad, 'tenuto'));

// Chorus 2 pad
for (let c = 0; c < 3; c++) {
  const base = 241 + c * 16;
  allNotes.pad.push(...chord([50, 53, 57], base, 4, 58, T.pad, 'tenuto'));
  allNotes.pad.push(...chord([46, 50, 53], base + 4, 4, 55, T.pad, 'tenuto'));
  allNotes.pad.push(...chord([48, 52, 55], base + 8, 4, 55, T.pad, 'tenuto'));
  allNotes.pad.push(...chord([50, 53, 57], base + 12, 4, 58, T.pad, 'tenuto'));
}

// Final Chorus pad
for (let c = 0; c < 2; c++) {
  const base = 321 + c * 16;
  allNotes.pad.push(...chord([50, 53, 57], base, 4, 62, T.pad, 'tenuto'));
  allNotes.pad.push(...chord([46, 50, 53], base + 4, 4, 58, T.pad, 'tenuto'));
  allNotes.pad.push(...chord([48, 52, 55], base + 8, 4, 58, T.pad, 'tenuto'));
  allNotes.pad.push(...chord([50, 53, 57], base + 12, 4, 62, T.pad, 'tenuto'));
}

console.log(`    ${allNotes.pad.length} pad notes`);

// ── KALIMBA (Bridge Only) ──────────────────────────────────────
// Delicate, world-music texture over the dub breakdown

console.log('  Kalimba — Bridge melody...');

// Hand-crafted kalimba melody — pentatonic, gentle
// D minor pentatonic in upper register: D5=74, F5=77, G5=79, A5=81, C6=84
const kalimbaMelody = [
  n(74, 289,     0.5, 65, T.kalimba),    // D5
  n(77, 290,     0.5, 60, T.kalimba),    // F5
  n(79, 291,     1.0, 70, T.kalimba),    // G5
  n(81, 293,     0.5, 65, T.kalimba),    // A5
  n(79, 294,     0.5, 60, T.kalimba),    // G5
  n(77, 295,     1.0, 55, T.kalimba),    // F5

  n(74, 297,     0.5, 65, T.kalimba),    // D5
  n(72, 298,     0.5, 60, T.kalimba),    // C5
  n(74, 299,     1.5, 70, T.kalimba),    // D5 (hold)
  n(77, 301,     0.5, 55, T.kalimba),    // F5
  n(74, 302,     1.0, 60, T.kalimba),    // D5

  // Second phrase — higher, more yearning
  n(79, 305,     0.5, 68, T.kalimba),    // G5
  n(81, 306,     0.5, 72, T.kalimba),    // A5
  n(84, 307,     1.0, 75, T.kalimba),    // C6 — peak
  n(81, 309,     0.5, 68, T.kalimba),    // A5
  n(79, 310,     0.5, 62, T.kalimba),    // G5
  n(77, 311,     1.0, 58, T.kalimba),    // F5

  n(74, 313,     0.5, 60, T.kalimba),    // D5
  n(72, 314,     0.5, 55, T.kalimba),    // C5
  n(69, 315,     1.0, 50, T.kalimba),    // A4
  n(67, 317,     0.5, 48, T.kalimba),    // G4
  n(62, 318,     2.0, 45, T.kalimba),    // D4 — resolve down
];

allNotes.kalimba.push(...kalimbaMelody);

console.log(`    ${allNotes.kalimba.length} kalimba notes`);

// ════════════════════════════════════════════════════════════════
// ██  TRACKS  ██
// ════════════════════════════════════════════════════════════════

const tracks = [
  {
    id: T.drums, name: 'Steppers Riddim', instrument: 'drums',
    notes: allNotes.drums, muted: false, volume: 0.85,
    expression: { grooveTemplate: 'drag', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.bass, name: 'Dub Thunder', instrument: 'bass',
    notes: allNotes.bass, muted: false, volume: 0.95,
    expression: { grooveTemplate: 'drag', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.synth, name: 'Digital Skank', instrument: 'synth',
    notes: allNotes.synth, muted: false, volume: 0.7,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.organ, name: 'Organ Bubble', instrument: 'organ',
    notes: allNotes.organ, muted: false, volume: 0.55,
    expression: { grooveTemplate: 'drag', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.lead, name: 'Fyah Lead', instrument: 'lead',
    notes: allNotes.lead, muted: false, volume: 0.75,
    expression: { grooveTemplate: 'rubato', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.brass, name: 'Horn Fyah', instrument: 'brass',
    notes: allNotes.brass, muted: false, volume: 0.7,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: false },
  },
  {
    id: T.pad, name: 'Dark Cloud', instrument: 'pad',
    notes: allNotes.pad, muted: false, volume: 0.45,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.kalimba, name: 'Spirit Voice', instrument: 'kalimba',
    notes: allNotes.kalimba, muted: false, volume: 0.65,
    expression: { grooveTemplate: 'rubato', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.guitar, name: 'Chorus Skank', instrument: 'guitar',
    notes: allNotes.guitar, muted: false, volume: 0.6,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
];

// ════════════════════════════════════════════════════════════════
// ██  VISUAL IDENTITY  ██
// ════════════════════════════════════════════════════════════════

const avatars = [
  { trackId: T.drums,   preset: 'african-mask',       position: { x: 0.5, y: 0.9 },  scale: 1.3, hueShift: 15,  animation: 'pulse' },
  { trackId: T.bass,    preset: 'nautilus-spiral',     position: { x: 0.15, y: 0.5 }, scale: 1.4, hueShift: 30,  animation: 'pulse' },
  { trackId: T.synth,   preset: 'circuit-board',       position: { x: 0.85, y: 0.3 }, scale: 1.0, hueShift: 180, animation: 'pulse' },
  { trackId: T.organ,   preset: 'flower-of-life',      position: { x: 0.75, y: 0.7 }, scale: 0.9, hueShift: 120, animation: 'float' },
  { trackId: T.lead,    preset: 'geometric-flames',    position: { x: 0.5, y: 0.15 }, scale: 1.2, hueShift: 0,   animation: 'spin' },
  { trackId: T.brass,   preset: 'supernova',           position: { x: 0.3, y: 0.3 },  scale: 1.1, hueShift: 35,  animation: 'pulse' },
  { trackId: T.pad,     preset: 'nebula-cloud',        position: { x: 0.2, y: 0.75 }, scale: 1.0, hueShift: 240, animation: 'float' },
  { trackId: T.kalimba, preset: 'tree-of-life',        position: { x: 0.7, y: 0.15 }, scale: 0.8, hueShift: 90,  animation: 'breathe' },
  { trackId: T.guitar,  preset: 'celtic-knot',         position: { x: 0.35, y: 0.65 },scale: 0.9, hueShift: 50,  animation: 'breathe' },
];

const fractalInfluences = [
  { trackId: T.drums,   juliaCOffset: [0, 0],       colorShiftOffset: 0,    zoomFactor: 1.0, intensity: 0.4 },
  { trackId: T.bass,    juliaCOffset: [0.05, 0.02], colorShiftOffset: 0.03, zoomFactor: 1.1, intensity: 0.6 },
  { trackId: T.synth,   juliaCOffset: [0.02, 0.01], colorShiftOffset: 0.01, zoomFactor: 1.0, intensity: 0.3 },
  { trackId: T.organ,   juliaCOffset: [0.01, 0.01], colorShiftOffset: 0.02, zoomFactor: 1.0, intensity: 0.2 },
  { trackId: T.lead,    juliaCOffset: [0.04, 0.03], colorShiftOffset: 0.04, zoomFactor: 1.05,intensity: 0.5 },
  { trackId: T.brass,   juliaCOffset: [0.03, 0.02], colorShiftOffset: 0.02, zoomFactor: 1.02,intensity: 0.35 },
  { trackId: T.pad,     juliaCOffset: [0, 0.02],    colorShiftOffset: 0.01, zoomFactor: 1.0, intensity: 0.15 },
  { trackId: T.kalimba, juliaCOffset: [0.02, 0.02], colorShiftOffset: 0.03, zoomFactor: 1.0, intensity: 0.2 },
  { trackId: T.guitar,  juliaCOffset: [0.01, 0.01], colorShiftOffset: 0.01, zoomFactor: 1.0, intensity: 0.2 },
];

// ════════════════════════════════════════════════════════════════
// ██  AUTOMATION  ██
// ════════════════════════════════════════════════════════════════

const automation = [
  // Bass filter — dark in verse, opens in chorus
  {
    id: 'auto-bass-filter', trackId: T.bass, param: 'filterCutoff',
    points: [
      { beat: 33,  value: 300,  curve: 'exponential' },
      { beat: 65,  value: 500,  curve: 'exponential' },
      { beat: 97,  value: 800,  curve: 'exponential' },
      { beat: 113, value: 1500, curve: 'step' },
      { beat: 161, value: 400,  curve: 'step' },
      { beat: 225, value: 900,  curve: 'exponential' },
      { beat: 241, value: 1800, curve: 'step' },
      { beat: 289, value: 250,  curve: 'step' },         // dub — very dark
      { beat: 321, value: 2000, curve: 'step' },         // max fyah
      { beat: 353, value: 300,  curve: 'smooth' },
    ],
  },
  // Bass reverb — dry normally, wet in dub bridge
  {
    id: 'auto-bass-reverb', trackId: T.bass, param: 'reverbWet',
    points: [
      { beat: 1,   value: 0.15, curve: 'linear' },
      { beat: 289, value: 0.6,  curve: 'step' },         // dub reverb
      { beat: 321, value: 0.15, curve: 'step' },
    ],
  },
  // Bass delay — dub section gets heavy delay
  {
    id: 'auto-bass-delay', trackId: T.bass, param: 'delayWet',
    points: [
      { beat: 1,   value: 0.0,  curve: 'linear' },
      { beat: 289, value: 0.4,  curve: 'step' },         // dub delay
      { beat: 321, value: 0.0,  curve: 'step' },
    ],
  },
  // Synth filter — opens on choruses
  {
    id: 'auto-synth-filter', trackId: T.synth, param: 'filterCutoff',
    points: [
      { beat: 33,  value: 1000, curve: 'exponential' },
      { beat: 97,  value: 2000, curve: 'exponential' },
      { beat: 113, value: 5000, curve: 'step' },
      { beat: 161, value: 1200, curve: 'step' },
      { beat: 241, value: 6000, curve: 'step' },
      { beat: 321, value: 8000, curve: 'step' },
      { beat: 353, value: 800,  curve: 'smooth' },
    ],
  },
  // Pad volume — swells
  {
    id: 'auto-pad-vol', trackId: T.pad, param: 'volume',
    points: [
      { beat: 97,  value: 0.0,  curve: 'smooth' },
      { beat: 105, value: 0.45, curve: 'smooth' },
      { beat: 161, value: 0.0,  curve: 'smooth' },
      { beat: 225, value: 0.0,  curve: 'smooth' },
      { beat: 237, value: 0.45, curve: 'smooth' },
      { beat: 289, value: 0.0,  curve: 'step' },
      { beat: 321, value: 0.5,  curve: 'step' },
      { beat: 353, value: 0.0,  curve: 'smooth' },
    ],
  },
  // Drum reverb — dry normally, more space in bridge
  {
    id: 'auto-drum-reverb', trackId: T.drums, param: 'reverbWet',
    points: [
      { beat: 1,   value: 0.1,  curve: 'linear' },
      { beat: 289, value: 0.4,  curve: 'step' },
      { beat: 321, value: 0.1,  curve: 'step' },
    ],
  },
  // Kalimba delay for ethereal effect
  {
    id: 'auto-kalimba-delay', trackId: T.kalimba, param: 'delayWet',
    points: [
      { beat: 289, value: 0.35, curve: 'smooth' },
      { beat: 321, value: 0.0,  curve: 'smooth' },
    ],
  },
  // Kalimba reverb
  {
    id: 'auto-kalimba-reverb', trackId: T.kalimba, param: 'reverbWet',
    points: [
      { beat: 289, value: 0.5,  curve: 'smooth' },
      { beat: 321, value: 0.1,  curve: 'smooth' },
    ],
  },
  // Global volume for intro/outro
  {
    id: 'auto-intro-vol', trackId: T.drums, param: 'volume',
    points: [
      { beat: 1,  value: 0.5, curve: 'smooth' },
      { beat: 17, value: 0.7, curve: 'smooth' },
      { beat: 33, value: 0.85, curve: 'smooth' },
      { beat: 353, value: 0.6, curve: 'smooth' },
      { beat: 360, value: 0.2, curve: 'smooth' },
    ],
  },
  // Lead reverb — more in verses (atmospheric), less in chorus (punchy)
  {
    id: 'auto-lead-reverb', trackId: T.lead, param: 'reverbWet',
    points: [
      { beat: 65,  value: 0.35, curve: 'smooth' },
      { beat: 113, value: 0.15, curve: 'step' },
      { beat: 161, value: 0.3,  curve: 'smooth' },
      { beat: 241, value: 0.12, curve: 'step' },
      { beat: 321, value: 0.1,  curve: 'step' },
    ],
  },
];

// ════════════════════════════════════════════════════════════════
// ██  CAMERA PATH  ██
// ════════════════════════════════════════════════════════════════

const cameraPath = {
  id: 'camera-fyah',
  keyframes: [
    // Intro: wide, ominous
    { beat: 1,   center: [0, 0],        zoom: 0.6,  curve: 'smooth' },
    { beat: 16,  center: [0.05, 0.02],  zoom: 0.65, curve: 'smooth' },
    // Verse 1: slow drift inward
    { beat: 33,  center: [0.1, 0.05],   zoom: 0.7,  curve: 'smooth' },
    { beat: 65,  center: [-0.05, 0.08], zoom: 0.75, curve: 'smooth' },
    // Pre-chorus: zoom in
    { beat: 97,  center: [0, 0.1],      zoom: 0.85, curve: 'smooth' },
    { beat: 112, center: [0, 0],        zoom: 1.0,  curve: 'exponential' },
    // Chorus 1: deep, active
    { beat: 113, center: [0.15, -0.05], zoom: 1.2,  curve: 'step' },
    { beat: 145, center: [-0.1, 0.1],   zoom: 1.1,  curve: 'smooth' },
    // Verse 2: pull back
    { beat: 161, center: [0, 0],        zoom: 0.7,  curve: 'smooth' },
    { beat: 193, center: [0.08, -0.03], zoom: 0.75, curve: 'smooth' },
    // Pre-chorus 2
    { beat: 225, center: [0, 0.05],     zoom: 0.9,  curve: 'smooth' },
    { beat: 240, center: [0, 0],        zoom: 1.1,  curve: 'exponential' },
    // Chorus 2: even deeper
    { beat: 241, center: [0.2, -0.1],   zoom: 1.4,  curve: 'step' },
    { beat: 273, center: [-0.15, 0.12], zoom: 1.3,  curve: 'smooth' },
    // Bridge: wide, spacious
    { beat: 289, center: [0, 0],        zoom: 0.5,  curve: 'step' },
    { beat: 305, center: [0.03, 0.02],  zoom: 0.55, curve: 'smooth' },
    // Final Chorus: MAX ZOOM
    { beat: 321, center: [0.25, -0.15], zoom: 1.6,  curve: 'step' },
    { beat: 345, center: [-0.2, 0.1],   zoom: 1.5,  curve: 'smooth' },
    // Outro: slow pull back
    { beat: 353, center: [0, 0],        zoom: 0.5,  curve: 'smooth' },
    { beat: 360, center: [0, 0],        zoom: 0.3,  curve: 'smooth' },
  ],
  loopMode: 'none',
  audioModulation: {
    bassSway: 0.5,          // Heavy bass-driven lateral motion (dancehall bass is king)
    centroidDrift: 0.15,
    beatPulseZoom: 0.12,    // Punchy beat-driven zoom
  },
};

// ════════════════════════════════════════════════════════════════
// ██  LAYER SETUP  ██
// ════════════════════════════════════════════════════════════════

const layerSetup = {
  layers: [
    { mode: 'julia',       opacity: 1.0, blendMode: 'screen' },
    { mode: 'domain-warp', opacity: 0.3, blendMode: 'additive' },
  ],
  transitionBeats: 4,
};

// ════════════════════════════════════════════════════════════════
// ██  BLUEPRINT  ██
// ════════════════════════════════════════════════════════════════

const blueprint = {
  id: 'bp-fyah-pon-dem',
  description: 'A menacing dark dancehall banger — steppers riddim meets dub bass, rising from midnight darkness to blazing fire',
  genre: 'dancehall',
  mood: 'aggressive-dark',
  harmonicRhythm: HARMONIC_RHYTHM,
  energyCurve: ENERGY_CURVE,
  motifs: MOTIFS,
  arrangement: ARRANGEMENT,
  visualNarrative: VISUAL_NARRATIVE,
  phrases: PHRASES,
};

// ════════════════════════════════════════════════════════════════
// ██  FINAL ASSEMBLY  ██
// ════════════════════════════════════════════════════════════════

const composition = {
  metadata: {
    title: 'Fyah Pon Dem',
    tempo: TEMPO,
    key: KEY,
    timeSignature: { numerator: 4, denominator: 4 },
  },
  tracks,
  history: [
    {
      timestamp: Date.now(),
      action: 'compose',
      details: 'Composed "Fyah Pon Dem" — dark dancehall banger. Steppers riddim with dub bass, digital synth skank, brass power stabs, kalimba bridge. D minor at 98 BPM.',
    },
  ],
  visuals: { avatars, fractalInfluences },
  automation,
  visualizationMode: 'flow-field',
  sections: SECTIONS,
  blueprint,
  cameraPath,
  layerSetup,
};

// ── Stats ──────────────────────────────────────────────────────

console.log('\n── Track Summary ──');
let totalNotes = 0;
for (const track of tracks) {
  totalNotes += track.notes.length;
  console.log(`  ${track.name.padEnd(16)} (${track.instrument.padEnd(8)}): ${String(track.notes.length).padStart(5)} notes`);
}
console.log(`  ${'─'.repeat(45)}`);
console.log(`  ${'TOTAL'.padEnd(27)}: ${String(totalNotes).padStart(5)} notes`);
console.log(`\n  Sections:    ${SECTIONS.length}`);
console.log(`  Automation:  ${automation.length} lanes`);
console.log(`  Motifs:      ${MOTIFS.length}`);
console.log(`  Phrases:     ${PHRASES.length}`);
console.log(`  Duration:    ${TOTAL_BEATS} beats @ ${TEMPO} BPM = ${(TOTAL_BEATS / TEMPO * 60).toFixed(0)}s (~${Math.floor(TOTAL_BEATS / TEMPO)}:${String(Math.round((TOTAL_BEATS / TEMPO * 60) % 60)).padStart(2, '0')})`);

// ── Write Files ────────────────────────────────────────────────

const compPath = join(__dirname, '..', 'compositions', 'fyah-pon-dem.json');
writeFileSync(compPath, JSON.stringify(composition, null, 2));
console.log(`\n✅ Written to: ${compPath}`);

const statePath = join(__dirname, '..', '.midi-fractal-state.json');
writeFileSync(statePath, JSON.stringify(composition, null, 2));
console.log(`✅ State file updated: ${statePath}`);

console.log('\n🔥 FYAH PON DEM — Ready to blaze! Open the frontend and hit play.\n');
