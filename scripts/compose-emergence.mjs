#!/usr/bin/env node
/**
 * "Emergence" — Showcase composition for midi-fractal Evolution features
 *
 * Genre: Neoclassical electronic / ambient cinematic
 * Tempo: 92 BPM | Key: D minor | Duration: ~4 minutes (384 beats)
 *
 * Narrative: Consciousness emerging from silence — a single awareness
 * growing into full perception, reaching overwhelming climax, then
 * settling into acceptance.
 *
 * Showcases all 5 evolution features:
 *   F1: Expressive Performance Engine (groove templates, articulation, phrase shaping)
 *   F2: Cinematic Post-Processing (bloom, trails, ACES, anamorphic)
 *   F3: Spectral Audio Analysis (8 bark-scale bands, spectral features)
 *   F4: Phrase-Aware Composition (emotional intents, tension tracking)
 *   F5: Visual Transitions (flash-white, hard-cut, bloom-burst, pull-back)
 */

import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Import shared music theory
import {
  noteToMidi, getScalePitches, getChordPitches, resolveRomanNumeral,
  generateMelody, generateBassLine, generateDrumPattern, generateFill,
  generateVoicing, generateTexture, applyGroove, applyMotifVariation,
} from '../packages/shared/dist/music-theory.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Constants ──────────────────────────────────────────────────

const KEY = { root: 'D', mode: 'minor' };
const TEMPO = 92;
const TOTAL_BEATS = 384;

// D minor scale reference
// D=62, E=64, F=65, G=67, A=69, Bb=70, C=72, D=74 (octave 4)
// D=50, E=52, F=53, G=55, A=57, Bb=58, C=60, D=62 (octave 3)
// D=38, E=40, F=41, G=43, A=45, Bb=46, C=48, D=50 (octave 2)

// ── Track IDs ──────────────────────────────────────────────────

const TRACKS = {
  pad:     'trk-emergence-pad',
  piano:   'trk-emergence-piano',
  bells:   'trk-emergence-bells',
  strings: 'trk-emergence-strings',
  harp:    'trk-emergence-harp',
  synth:   'trk-emergence-synth',
  bass:    'trk-emergence-bass',
  drums:   'trk-emergence-drums',
  lead:    'trk-emergence-lead',
  brass:   'trk-emergence-brass',
  woodwind:'trk-emergence-woodwind',
};

// ── Helpers ────────────────────────────────────────────────────

function n(pitch, startBeat, duration, velocity, trackId, articulation) {
  const note = { pitch, startBeat, duration, velocity, trackId };
  if (articulation && articulation !== 'normal') note.articulation = articulation;
  return note;
}

/** Create a chord (multiple simultaneous notes) */
function chord(pitches, startBeat, duration, velocity, trackId, articulation) {
  return pitches.map(p => n(p, startBeat, duration, velocity, trackId, articulation));
}

/** Spread an array of GeneratedNote to Note[] for a track */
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
    if (gn.articulation && gn.articulation !== 'normal') note.articulation = gn.articulation;
    return note;
  });
}

/** Get chord pitches from a Roman numeral in D minor */
function chordFromNumeral(numeral, octave = 4) {
  const resolved = resolveRomanNumeral(numeral, KEY);
  return getChordPitches(resolved.root, resolved.quality, octave);
}

/** Build harmonic events array for a section */
function harmonicEvents(events) {
  return events.map(([chord, startBeat, duration]) => ({
    chord: typeof chord === 'string' ? chord : chord,
    startBeat,
    duration,
  }));
}

// ── Section Definitions ────────────────────────────────────────
// Based on the plan's 11 sections

const SECTIONS = [
  { id: 'sec-1-silence',      name: 'Silence',       type: 'intro',     startBeat: 1,   endBeat: 9,   energyLevel: 0.0,  visualMode: 'domain-warp', visualTheme: 'midnight' },
  { id: 'sec-2-first-breath', name: 'First Breath',  type: 'intro',     startBeat: 9,   endBeat: 41,  energyLevel: 0.15, visualMode: 'domain-warp', visualTheme: 'midnight',    transitionIn: 'crossfade' },
  { id: 'sec-3-awakening',    name: 'Awakening',     type: 'verse',     startBeat: 41,  endBeat: 73,  energyLevel: 0.3,  visualMode: 'julia',       visualTheme: 'aurora',      transitionIn: 'crossfade' },
  { id: 'sec-4-memory',       name: 'Memory',        type: 'verse',     startBeat: 73,  endBeat: 105, energyLevel: 0.45, visualMode: 'julia',       visualTheme: 'aurora',      transitionIn: 'crossfade' },
  { id: 'sec-5-reaching',     name: 'Reaching',      type: 'buildup',   startBeat: 105, endBeat: 137, energyLevel: 0.65, visualMode: 'flow-field',  visualTheme: 'cosmic',      transitionIn: 'zoom-punch' },
  { id: 'sec-6-overwhelm',    name: 'Overwhelm',     type: 'drop',      startBeat: 137, endBeat: 169, energyLevel: 0.95, visualMode: 'kaleidoscope',visualTheme: 'neon-electric',transitionIn: 'flash-white' },
  { id: 'sec-7-fragments',    name: 'Fragments',     type: 'breakdown', startBeat: 169, endBeat: 201, energyLevel: 0.3,  visualMode: 'julia',       visualTheme: 'midnight',    transitionIn: 'hard-cut' },
  { id: 'sec-8-gathering',    name: 'Gathering',     type: 'verse',     startBeat: 201, endBeat: 265, energyLevel: 0.5,  visualMode: 'voronoi',     visualTheme: 'aurora',      transitionIn: 'crossfade' },
  { id: 'sec-9-emergence',    name: 'Emergence',     type: 'chorus',    startBeat: 265, endBeat: 329, energyLevel: 0.85, visualMode: 'domain-warp', visualTheme: 'cosmic',      transitionIn: 'bloom-burst' },
  { id: 'sec-10-acceptance',  name: 'Acceptance',    type: 'outro',     startBeat: 329, endBeat: 369, energyLevel: 0.3,  visualMode: 'julia',       visualTheme: 'midnight',    transitionIn: 'pull-back' },
  { id: 'sec-11-silence',     name: 'Final Silence', type: 'outro',     startBeat: 369, endBeat: 385, energyLevel: 0.05, visualMode: 'domain-warp', visualTheme: 'midnight',    transitionIn: 'crossfade' },
];

// ── Harmonic Rhythm (blueprint) ────────────────────────────────

const HARMONIC_RHYTHM = [
  // Section 1: Silence (1-8) - no chords
  // Section 2: First Breath (9-40)
  { chord: 'i',   startBeat: 9,   duration: 16 },  // Dm
  { chord: 'i',   startBeat: 25,  duration: 8 },   // Dm
  { chord: 'VI',  startBeat: 33,  duration: 8 },   // Bb
  // Section 3: Awakening (41-72)
  { chord: 'i',   startBeat: 41,  duration: 8 },   // Dm
  { chord: 'VI',  startBeat: 49,  duration: 8 },   // Bb
  { chord: 'III', startBeat: 57,  duration: 8 },   // F
  { chord: 'VII', startBeat: 65,  duration: 8 },   // C
  // Section 4: Memory (73-104)
  { chord: 'i',   startBeat: 73,  duration: 8 },   // Dm
  { chord: 'iv',  startBeat: 81,  duration: 8 },   // Gm
  { chord: 'VI',  startBeat: 89,  duration: 8 },   // Bb
  { chord: 'V',   startBeat: 97,  duration: 8 },   // A (major V for harmonic minor)
  // Section 5: Reaching (105-136)
  { chord: 'i',   startBeat: 105, duration: 8 },   // Dm
  { chord: 'VII', startBeat: 113, duration: 8 },   // C
  { chord: 'VI',  startBeat: 121, duration: 8 },   // Bb
  { chord: 'V',   startBeat: 129, duration: 8 },   // A
  // Section 6: Overwhelm (137-168)
  { chord: 'i',   startBeat: 137, duration: 8 },   // Dm
  { chord: 'VI',  startBeat: 145, duration: 4 },   // Bb
  { chord: 'III', startBeat: 149, duration: 4 },   // F
  { chord: 'iv',  startBeat: 153, duration: 4 },   // Gm
  { chord: 'V',   startBeat: 157, duration: 4 },   // A
  { chord: 'VI',  startBeat: 161, duration: 4 },   // Bb
  { chord: 'V',   startBeat: 165, duration: 4 },   // A
  // Section 7: Fragments (169-200)
  { chord: 'i',   startBeat: 169, duration: 16 },  // Dm (sustained)
  { chord: 'VI',  startBeat: 185, duration: 8 },   // Bb
  { chord: 'i',   startBeat: 193, duration: 8 },   // Dm
  // Section 8: Gathering (201-264)
  { chord: 'i',   startBeat: 201, duration: 8 },   // Dm
  { chord: 'III', startBeat: 209, duration: 8 },   // F
  { chord: 'VI',  startBeat: 217, duration: 8 },   // Bb
  { chord: 'VII', startBeat: 225, duration: 8 },   // C
  { chord: 'i',   startBeat: 233, duration: 8 },   // Dm
  { chord: 'iv',  startBeat: 241, duration: 8 },   // Gm
  { chord: 'V',   startBeat: 249, duration: 8 },   // A
  { chord: 'i',   startBeat: 257, duration: 8 },   // Dm
  // Section 9: Emergence (265-328)
  { chord: 'i',   startBeat: 265, duration: 8 },   // Dm
  { chord: 'VI',  startBeat: 273, duration: 8 },   // Bb
  { chord: 'III', startBeat: 281, duration: 8 },   // F
  { chord: 'VII', startBeat: 289, duration: 8 },   // C
  { chord: 'i',   startBeat: 297, duration: 8 },   // Dm
  { chord: 'iv',  startBeat: 305, duration: 4 },   // Gm
  { chord: 'V',   startBeat: 309, duration: 4 },   // A
  { chord: 'VI',  startBeat: 313, duration: 4 },   // Bb
  { chord: 'V',   startBeat: 317, duration: 4 },   // A
  { chord: 'i',   startBeat: 321, duration: 8 },   // Dm (resolution)
  // Section 10: Acceptance (329-368)
  { chord: 'i',   startBeat: 329, duration: 8 },   // Dm
  { chord: 'VI',  startBeat: 337, duration: 8 },   // Bb
  { chord: 'III', startBeat: 345, duration: 8 },   // F
  { chord: 'i',   startBeat: 353, duration: 16 },  // Dm (long resolution)
  // Section 11: Final Silence (369-384)
  { chord: 'i',   startBeat: 369, duration: 16 },  // Dm (fading)
];

// ── Energy Curve ───────────────────────────────────────────────

const ENERGY_CURVE = [
  { beat: 1,   energy: 0.0,  curve: 'linear' },
  { beat: 9,   energy: 0.1,  curve: 'smooth' },
  { beat: 25,  energy: 0.2,  curve: 'smooth' },
  { beat: 41,  energy: 0.25, curve: 'smooth' },
  { beat: 57,  energy: 0.35, curve: 'smooth' },
  { beat: 73,  energy: 0.35, curve: 'smooth' },
  { beat: 89,  energy: 0.45, curve: 'smooth' },
  { beat: 105, energy: 0.5,  curve: 'smooth' },
  { beat: 121, energy: 0.65, curve: 'exponential' },
  { beat: 137, energy: 0.85, curve: 'exponential' },
  { beat: 153, energy: 0.95, curve: 'smooth' },
  { beat: 165, energy: 1.0,  curve: 'smooth' },
  { beat: 169, energy: 0.3,  curve: 'step' },  // Hard cut!
  { beat: 185, energy: 0.25, curve: 'smooth' },
  { beat: 201, energy: 0.3,  curve: 'smooth' },
  { beat: 233, energy: 0.5,  curve: 'smooth' },
  { beat: 265, energy: 0.7,  curve: 'smooth' },
  { beat: 297, energy: 0.85, curve: 'smooth' },
  { beat: 313, energy: 0.95, curve: 'smooth' },
  { beat: 329, energy: 0.5,  curve: 'smooth' },
  { beat: 345, energy: 0.3,  curve: 'smooth' },
  { beat: 369, energy: 0.1,  curve: 'smooth' },
  { beat: 384, energy: 0.0,  curve: 'smooth' },
];

// ── Motifs ─────────────────────────────────────────────────────

const MOTIFS = [
  {
    id: 'motif-emergence',
    name: 'Emergence',
    // D ascending to A, leap to Bb, stepwise back to D
    intervals: [0, 2, 3, 5, 7, 8, 5, 3, 2, 0],
    rhythm: [0.5, 0.5, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 1],
    character: 'yearning ascent to minor 6th, gentle descent home',
  },
  {
    id: 'motif-pulse',
    name: 'Heartbeat',
    intervals: [0, 0, 0, 0],
    rhythm: [1, 1, 1, 1],
    character: 'steady pulse, transformed across instruments',
  },
  {
    id: 'motif-cascade',
    name: 'Cascade',
    intervals: [12, 10, 7, 5, 3, 2, 0],
    rhythm: [0.25, 0.25, 0.25, 0.25, 0.5, 0.5, 1],
    character: 'falling light from octave above',
  },
];

// ── Phrases (F4: Emotional Intent) ─────────────────────────────

const PHRASES = [
  // Section 2: First Breath
  { id: 'phrase-first-breath', startBeat: 9, endBeat: 40, intent: 'contemplative', tensionArc: [0.0, 0.1], breathAfter: 1 },
  // Section 3: Awakening
  { id: 'phrase-awakening-1', startBeat: 41, endBeat: 56, intent: 'mysterious', tensionArc: [0.1, 0.3], breathAfter: 0.5 },
  { id: 'phrase-awakening-2', startBeat: 57, endBeat: 72, intent: 'yearning', tensionArc: [0.3, 0.4], targetResolution: 62, breathAfter: 1 },
  // Section 4: Memory
  { id: 'phrase-memory-1', startBeat: 73, endBeat: 88, intent: 'melancholy', tensionArc: [0.2, 0.4], breathAfter: 0.5 },
  { id: 'phrase-memory-2', startBeat: 89, endBeat: 104, intent: 'yearning', tensionArc: [0.4, 0.5], targetResolution: 69, breathAfter: 1 },
  // Section 5: Reaching
  { id: 'phrase-reaching-1', startBeat: 105, endBeat: 120, intent: 'building', tensionArc: [0.4, 0.6] },
  { id: 'phrase-reaching-2', startBeat: 121, endBeat: 136, intent: 'urgent', tensionArc: [0.6, 0.85] },
  // Section 6: Overwhelm
  { id: 'phrase-overwhelm', startBeat: 137, endBeat: 168, intent: 'triumphant', tensionArc: [0.85, 1.0] },
  // Section 7: Fragments
  { id: 'phrase-fragments', startBeat: 169, endBeat: 200, intent: 'contemplative', tensionArc: [0.3, 0.1], breathAfter: 2 },
  // Section 8: Gathering
  { id: 'phrase-gather-1', startBeat: 201, endBeat: 232, intent: 'resolving', tensionArc: [0.2, 0.4], breathAfter: 0.5 },
  { id: 'phrase-gather-2', startBeat: 233, endBeat: 264, intent: 'building', tensionArc: [0.4, 0.7] },
  // Section 9: Emergence (the second climax)
  { id: 'phrase-emerge-1', startBeat: 265, endBeat: 296, intent: 'majestic', tensionArc: [0.6, 0.85] },
  { id: 'phrase-emerge-2', startBeat: 297, endBeat: 328, intent: 'ecstatic', tensionArc: [0.85, 0.95] },
  // Section 10: Acceptance
  { id: 'phrase-acceptance', startBeat: 329, endBeat: 368, intent: 'serene', tensionArc: [0.3, 0.05], targetResolution: 62, breathAfter: 4 },
];

// ── Arrangement Directives ─────────────────────────────────────

const ARRANGEMENT = [
  { startBeat: 1,   endBeat: 9,   instruments: [],                                                density: 'sparse', dynamic: 'pp' },
  { startBeat: 9,   endBeat: 41,  instruments: ['pad'],                                           density: 'sparse', dynamic: 'pp' },
  { startBeat: 41,  endBeat: 73,  instruments: ['pad', 'piano', 'bells'],                         density: 'moderate', dynamic: 'mp' },
  { startBeat: 73,  endBeat: 105, instruments: ['strings', 'piano', 'harp', 'bells'],             density: 'moderate', dynamic: 'mf' },
  { startBeat: 105, endBeat: 137, instruments: ['strings', 'piano', 'synth', 'bass', 'harp'],     density: 'dense', dynamic: 'f' },
  { startBeat: 137, endBeat: 169, instruments: ['strings', 'piano', 'synth', 'bass', 'drums', 'lead', 'brass'], density: 'tutti', dynamic: 'ff' },
  { startBeat: 169, endBeat: 201, instruments: ['piano', 'pad'],                                  density: 'sparse', dynamic: 'p' },
  { startBeat: 201, endBeat: 265, instruments: ['strings', 'piano', 'woodwind', 'bass', 'bells'], density: 'moderate', dynamic: 'mf' },
  { startBeat: 265, endBeat: 329, instruments: ['strings', 'piano', 'synth', 'bass', 'drums', 'lead', 'brass', 'bells', 'harp'], density: 'tutti', dynamic: 'ff' },
  { startBeat: 329, endBeat: 369, instruments: ['piano', 'pad', 'bells'],                         density: 'sparse', dynamic: 'p' },
  { startBeat: 369, endBeat: 385, instruments: ['pad'],                                           density: 'sparse', dynamic: 'pp' },
];

// ── Visual Narrative ───────────────────────────────────────────

const VISUAL_NARRATIVE = [
  { startBeat: 1,   endBeat: 41,  mode: 'domain-warp', theme: 'midnight' },
  { startBeat: 41,  endBeat: 105, mode: 'julia',       theme: 'aurora' },
  { startBeat: 105, endBeat: 137, mode: 'flow-field',  theme: 'cosmic' },
  { startBeat: 137, endBeat: 169, mode: 'kaleidoscope',theme: 'neon-electric' },
  { startBeat: 169, endBeat: 201, mode: 'julia',       theme: 'midnight' },
  { startBeat: 201, endBeat: 265, mode: 'voronoi',     theme: 'aurora' },
  { startBeat: 265, endBeat: 329, mode: 'domain-warp', theme: 'cosmic' },
  { startBeat: 329, endBeat: 385, mode: 'julia',       theme: 'midnight' },
];

// ══════════════════════════════════════════════════════════════
// NOTE COMPOSITION
// ══════════════════════════════════════════════════════════════

console.log('Composing "Emergence" — 384 beats in D minor at 92 BPM...\n');

const allNotes = {
  pad: [],
  piano: [],
  bells: [],
  strings: [],
  harp: [],
  synth: [],
  bass: [],
  drums: [],
  lead: [],
  brass: [],
  woodwind: [],
};

// ── Section 2: First Breath (beats 9-40) — pad only ───────────
console.log('  Section 2: First Breath (pad drone)...');
{
  // Sustained D minor pad — slow evolution
  // Dm chord: D3=50, F3=53, A3=57
  const padChord1 = chord([50, 53, 57], 9, 16, 45, TRACKS.pad, 'tenuto');
  const padChord2 = chord([50, 53, 57], 25, 16, 50, TRACKS.pad, 'tenuto');
  allNotes.pad.push(...padChord1, ...padChord2);
}

// ── Section 3: Awakening (beats 41-72) — pad, piano, bells ────
console.log('  Section 3: Awakening (pad + piano + bells)...');
{
  // Pad continues with chord changes
  // i (Dm): beats 41-48
  allNotes.pad.push(...chord([50, 53, 57], 41, 8, 55, TRACKS.pad, 'legato'));
  // VI (Bb): beats 49-56 → Bb3=58, D4=62, F4=65
  allNotes.pad.push(...chord([58, 62, 65], 49, 8, 55, TRACKS.pad, 'legato'));
  // III (F): beats 57-64 → F3=53, A3=57, C4=60
  allNotes.pad.push(...chord([53, 57, 60], 57, 8, 60, TRACKS.pad, 'legato'));
  // VII (C): beats 65-72 → C3=48, E3=52, G3=55
  allNotes.pad.push(...chord([48, 52, 55], 65, 8, 55, TRACKS.pad, 'legato'));

  // Piano — gentle emergence motif (mysterious)
  // Use motif-emergence starting on D4=62
  const motifNotes = applyMotifVariation(MOTIFS[0], 'exact', 62);
  let beat = 41;
  for (const mn of motifNotes) {
    allNotes.piano.push(n(mn.pitch, beat, mn.duration, 60, TRACKS.piano, 'legato'));
    beat += mn.duration;
  }
  // Second phrase: inverted motif starting on A4=69
  const invertedNotes = applyMotifVariation(MOTIFS[0], 'inverted', 69);
  beat = 57;
  for (const mn of invertedNotes) {
    if (beat >= 73) break;
    allNotes.piano.push(n(mn.pitch, beat, mn.duration, 65, TRACKS.piano, 'legato'));
    beat += mn.duration;
  }

  // Bells — sparse, high pings
  const bellPitches = [74, 77, 74, 72, 77, 74]; // D5, F5, D5, C5, F5, D5
  const bellBeats = [43, 49, 55, 59, 65, 69];
  for (let i = 0; i < bellPitches.length; i++) {
    allNotes.bells.push(n(bellPitches[i], bellBeats[i], 2, 50 + i * 3, TRACKS.bells, 'staccato'));
  }
}

// ── Section 4: Memory (beats 73-104) — strings, piano, harp, bells ──
console.log('  Section 4: Memory (strings + piano + harp + bells)...');
{
  // Strings — sustained chords with voice leading
  // i (Dm, oct 4): D4=62, F4=65, A4=69
  allNotes.strings.push(...chord([62, 65, 69], 73, 8, 65, TRACKS.strings, 'legato'));
  // iv (Gm): G4=67, Bb4=70, D5=74
  allNotes.strings.push(...chord([67, 70, 74], 81, 8, 70, TRACKS.strings, 'legato'));
  // VI (Bb): Bb3=58, D4=62, F4=65
  allNotes.strings.push(...chord([65, 70, 74], 89, 8, 72, TRACKS.strings, 'legato'));
  // V (A): A3=57, C#4=61, E4=64
  allNotes.strings.push(...chord([64, 69, 73], 97, 8, 70, TRACKS.strings, 'tenuto'));

  // Piano — melancholy descending phrases
  const melancholy = generateMelody(KEY, {
    contour: 'descending',
    startBeat: 73,
    beats: 32,
    rhythmDensity: 'moderate',
    octave: 4,
    phraseLength: 8,
    restProbability: 0.15,
  });
  allNotes.piano.push(...toNotes(melancholy, TRACKS.piano, 0.85, 'legato'));

  // Harp — gentle arpeggios on each chord
  const harpChords = [
    { pitches: [50, 53, 57, 62, 65, 69], start: 73 },  // Dm
    { pitches: [55, 58, 62, 67, 70, 74], start: 81 },  // Gm
    { pitches: [46, 50, 53, 58, 62, 65], start: 89 },  // Bb
    { pitches: [45, 49, 52, 57, 61, 64], start: 97 },  // A
  ];
  for (const hc of harpChords) {
    let hBeat = hc.start;
    for (let i = 0; i < hc.pitches.length; i++) {
      allNotes.harp.push(n(hc.pitches[i], hBeat, 1.5, 55 + i * 3, TRACKS.harp, 'staccato'));
      hBeat += 0.5;
    }
    // Descending arpeggio
    hBeat = hc.start + 4;
    for (let i = hc.pitches.length - 1; i >= 0; i--) {
      allNotes.harp.push(n(hc.pitches[i], hBeat, 1.5, 50 + i * 2, TRACKS.harp, 'staccato'));
      hBeat += 0.5;
    }
  }

  // Bells — occasional accents
  const bellMem = [
    [74, 75, 55], [77, 83, 60], [74, 91, 55], [72, 99, 50],
  ];
  for (const [pitch, beat, vel] of bellMem) {
    allNotes.bells.push(n(pitch, beat, 3, vel, TRACKS.bells));
  }
}

// ── Section 5: Reaching (beats 105-136) — strings, piano, synth, bass, harp ──
console.log('  Section 5: Reaching (building intensity)...');
{
  // Strings — fuller chords, building
  const strChords = [
    { numeral: 'i',   start: 105, oct: 4 },
    { numeral: 'VII', start: 113, oct: 4 },
    { numeral: 'VI',  start: 121, oct: 4 },
    { numeral: 'V',   start: 129, oct: 4 },
  ];
  for (const sc of strChords) {
    const pitches = chordFromNumeral(sc.numeral, sc.oct);
    allNotes.strings.push(...chord(pitches, sc.start, 8, 80, TRACKS.strings, 'accent'));
  }

  // Piano — ascending melody with building urgency
  const reaching = generateMelody(KEY, {
    contour: 'ascending',
    startBeat: 105,
    beats: 32,
    rhythmDensity: 'moderate',
    octave: 5,
    phraseLength: 8,
    restProbability: 0.1,
  });
  allNotes.piano.push(...toNotes(reaching, TRACKS.piano, 0.95));

  // Synth — rising texture
  const synthTexture = generateTexture(KEY, HARMONIC_RHYTHM.filter(h => h.startBeat >= 105 && h.startBeat < 137), {
    type: 'shimmer',
    startBeat: 105,
    beats: 32,
    octave: 5,
    density: 0.5,
  });
  allNotes.synth.push(...toNotes(synthTexture, TRACKS.synth, 0.9));

  // Bass — root-fifth pattern building
  const bassReaching = generateBassLine(KEY, HARMONIC_RHYTHM.filter(h => h.startBeat >= 105 && h.startBeat < 137), {
    style: 'root-fifth',
    startBeat: 105,
    beats: 32,
    octave: 2,
  });
  allNotes.bass.push(...toNotes(bassReaching, TRACKS.bass, 1.0));

  // Harp — faster arpeggios
  for (const sc of strChords) {
    const pitches = chordFromNumeral(sc.numeral, 4);
    let hBeat = sc.start;
    // Up-down arpeggio in 16th notes
    const arpPitches = [...pitches, ...pitches.map(p => p + 12), ...[...pitches].reverse().map(p => p + 12), ...[...pitches].reverse()];
    for (let i = 0; i < Math.min(arpPitches.length, 16); i++) {
      allNotes.harp.push(n(arpPitches[i], hBeat, 0.5, 60 + (i % 4) * 5, TRACKS.harp));
      hBeat += 0.5;
    }
  }
}

// ── Section 6: Overwhelm (beats 137-168) — full ensemble, maximum energy ──
console.log('  Section 6: Overwhelm (tutti — maximum energy!)...');
{
  // Lead — soaring climactic melody (the motif at its peak)
  const leadMelody = generateMelody(KEY, {
    contour: 'arch',
    startBeat: 137,
    beats: 32,
    rhythmDensity: 'dense',
    octave: 5,
    phraseLength: 8,
    restProbability: 0.05,
  });
  allNotes.lead.push(...toNotes(leadMelody, TRACKS.lead, 1.1, 'accent'));

  // Also add the emergence motif at the climax
  const climaxMotif = applyMotifVariation(MOTIFS[0], 'exact', 74); // D5
  let mBeat = 153;
  for (const mn of climaxMotif) {
    if (mBeat >= 169) break;
    allNotes.lead.push(n(mn.pitch, mBeat, mn.duration * 0.75, 110, TRACKS.lead, 'accent'));
    mBeat += mn.duration * 0.75;
  }

  // Brass — powerful chord stabs
  const brassChords = [
    { numeral: 'i',   start: 137, dur: 4 },
    { numeral: 'VI',  start: 145, dur: 4 },
    { numeral: 'III', start: 149, dur: 4 },
    { numeral: 'iv',  start: 153, dur: 4 },
    { numeral: 'V',   start: 157, dur: 4 },
    { numeral: 'VI',  start: 161, dur: 4 },
    { numeral: 'V',   start: 165, dur: 4 },
  ];
  for (const bc of brassChords) {
    const pitches = generateVoicing(KEY, { chord: bc.numeral, voicingType: 'drop-2', octave: 4 });
    allNotes.brass.push(...chord(pitches, bc.start, bc.dur, 100, TRACKS.brass, 'accent'));
  }

  // Piano — intense arpeggios
  const pianoOverwhelm = generateMelody(KEY, {
    contour: 'wave',
    startBeat: 137,
    beats: 32,
    rhythmDensity: 'dense',
    octave: 5,
    phraseLength: 4,
    restProbability: 0.0,
  });
  allNotes.piano.push(...toNotes(pianoOverwhelm, TRACKS.piano, 1.0));

  // Strings — sustained power chords
  for (const bc of brassChords) {
    const pitches = chordFromNumeral(bc.numeral, 4);
    allNotes.strings.push(...chord(pitches, bc.start, bc.dur, 95, TRACKS.strings, 'accent'));
  }

  // Synth — aggressive texture
  const synthOver = generateTexture(KEY, HARMONIC_RHYTHM.filter(h => h.startBeat >= 137 && h.startBeat < 169), {
    type: 'shimmer',
    startBeat: 137,
    beats: 32,
    octave: 5,
    density: 0.8,
  });
  allNotes.synth.push(...toNotes(synthOver, TRACKS.synth, 1.1));

  // Bass — driving arpeggio bass
  const bassOver = generateBassLine(KEY, HARMONIC_RHYTHM.filter(h => h.startBeat >= 137 && h.startBeat < 169), {
    style: 'arpeggio',
    startBeat: 137,
    beats: 32,
    octave: 2,
  });
  allNotes.bass.push(...toNotes(bassOver, TRACKS.bass, 1.1));

  // Drums — full energy rock/electronic
  const drumsOver = generateDrumPattern({
    genre: 'electronic',
    startBeat: 137,
    beats: 28,
    energy: 0.9,
    swing: 0,
    fillFrequency: 0.3,
  });
  allNotes.drums.push(...toNotes(drumsOver, TRACKS.drums, 1.1));

  // Drum fill leading into the hard cut
  const fillBefore = generateFill({
    type: 'buildup',
    startBeat: 165,
    beats: 4,
    intensity: 1.0,
  });
  allNotes.drums.push(...toNotes(fillBefore, TRACKS.drums, 1.1));
}

// ── Section 7: Fragments (beats 169-200) — piano solo + distant pad ──
// THE DEVASTATING CONTRAST: Hard cut from maximum to near-silence
console.log('  Section 7: Fragments (piano solo — devastating silence)...');
{
  // Piano — rubato solo, contemplative
  // Start with silence (2 beats of nothing after the hard cut)
  const fragmentMelody = generateMelody(KEY, {
    contour: 'valley',
    startBeat: 171,  // 2 beats of silence after hard cut
    beats: 28,
    rhythmDensity: 'sparse',
    octave: 4,
    phraseLength: 8,
    restProbability: 0.3,
  });
  // Add ghost notes and varied articulations for expressiveness
  const fragmentNotes = toNotes(fragmentMelody, TRACKS.piano, 0.7);
  fragmentNotes.forEach((note, i) => {
    if (i % 5 === 0) note.articulation = 'ghost';
    else if (i % 3 === 0) note.articulation = 'tenuto';
    else note.articulation = 'legato';
  });
  allNotes.piano.push(...fragmentNotes);

  // The motif returns, but fragmented and ghostly
  const ghostMotif = applyMotifVariation(MOTIFS[0], 'retrograde', 62);
  let gBeat = 185;
  for (const mn of ghostMotif) {
    if (gBeat >= 201) break;
    allNotes.piano.push(n(mn.pitch, gBeat, mn.duration * 1.5, 45, TRACKS.piano, 'ghost'));
    gBeat += mn.duration * 1.5;
  }

  // Pad — distant, barely audible
  allNotes.pad.push(...chord([50, 53, 57], 175, 16, 30, TRACKS.pad, 'ghost'));
  allNotes.pad.push(...chord([46, 50, 53], 191, 10, 25, TRACKS.pad, 'ghost'));
}

// ── Section 8: Gathering (beats 201-264) — strings, piano, woodwind, bass, bells ──
console.log('  Section 8: Gathering (rebuilding with purpose)...');
{
  // Strings — warm, resolving chords
  const gatherChords = [
    ['i',   201], ['III', 209], ['VI',  217], ['VII', 225],
    ['i',   233], ['iv',  241], ['V',   249], ['i',   257],
  ];
  let prevPitches = null;
  for (const [num, start] of gatherChords) {
    const voicing = generateVoicing(KEY, {
      chord: num,
      voicingType: 'open',
      octave: 4,
      previousPitches: prevPitches || undefined,
    });
    allNotes.strings.push(...chord(voicing, start, 8, 72, TRACKS.strings, 'legato'));
    prevPitches = voicing;
  }

  // Piano — wave-shaped melody, growing confidence
  const gatherMelody = generateMelody(KEY, {
    contour: 'wave',
    startBeat: 201,
    beats: 64,
    rhythmDensity: 'moderate',
    octave: 4,
    phraseLength: 8,
    restProbability: 0.15,
  });
  allNotes.piano.push(...toNotes(gatherMelody, TRACKS.piano, 0.9, 'legato'));

  // Woodwind — countermelody, oblique motion
  const woodwindMelody = generateMelody(KEY, {
    contour: 'arch',
    startBeat: 209,
    beats: 48,
    rhythmDensity: 'sparse',
    octave: 5,
    phraseLength: 8,
    restProbability: 0.25,
  });
  allNotes.woodwind.push(...toNotes(woodwindMelody, TRACKS.woodwind, 0.8, 'legato'));

  // Bass — walking bass line
  const gatherBass = generateBassLine(KEY, HARMONIC_RHYTHM.filter(h => h.startBeat >= 201 && h.startBeat < 265), {
    style: 'walking',
    startBeat: 201,
    beats: 64,
    octave: 2,
  });
  allNotes.bass.push(...toNotes(gatherBass, TRACKS.bass, 0.9));

  // Bells — punctuation at phrase boundaries
  const bellGather = [
    [74, 201, 65], [77, 217, 60], [79, 233, 65], [74, 249, 70], [77, 257, 65],
  ];
  for (const [pitch, beat, vel] of bellGather) {
    allNotes.bells.push(n(pitch, beat, 4, vel, TRACKS.bells));
  }
}

// ── Section 9: Emergence (beats 265-328) — full ensemble, second climax ──
console.log('  Section 9: Emergence (the fullest expression)...');
{
  // Lead — majestic melody using the main motif
  const emergeMelody = generateMelody(KEY, {
    contour: 'arch',
    startBeat: 265,
    beats: 64,
    rhythmDensity: 'moderate',
    octave: 5,
    phraseLength: 8,
    restProbability: 0.05,
  });
  allNotes.lead.push(...toNotes(emergeMelody, TRACKS.lead, 1.05, 'accent'));

  // Place the motif explicitly at the emotional peak (beat 297)
  const peakMotif = applyMotifVariation(MOTIFS[0], 'exact', 74); // D5
  let pBeat = 297;
  for (const mn of peakMotif) {
    if (pBeat >= 310) break;
    allNotes.lead.push(n(mn.pitch, pBeat, mn.duration, 105, TRACKS.lead, 'accent'));
    pBeat += mn.duration;
  }

  // Brass — triumphant chords
  const emergeChords = [
    ['i',   265, 8], ['VI',  273, 8], ['III', 281, 8], ['VII', 289, 8],
    ['i',   297, 8], ['iv',  305, 4], ['V',   309, 4], ['VI',  313, 4],
    ['V',   317, 4], ['i',   321, 8],
  ];
  let prevPitchesBrass = null;
  for (const [num, start, dur] of emergeChords) {
    const voicing = generateVoicing(KEY, {
      chord: num,
      voicingType: 'spread',
      octave: 4,
      previousPitches: prevPitchesBrass || undefined,
    });
    allNotes.brass.push(...chord(voicing, start, dur, 95, TRACKS.brass, 'tenuto'));
    prevPitchesBrass = voicing;
  }

  // Strings — rich sustained chords
  let prevPitchesStr = null;
  for (const [num, start, dur] of emergeChords) {
    const voicing = generateVoicing(KEY, {
      chord: num,
      voicingType: 'open',
      octave: 4,
      previousPitches: prevPitchesStr || undefined,
    });
    allNotes.strings.push(...chord(voicing, start, dur, 90, TRACKS.strings, 'legato'));
    prevPitchesStr = voicing;
  }

  // Piano — flowing arpeggios
  const pianoEmerge = generateMelody(KEY, {
    contour: 'wave',
    startBeat: 265,
    beats: 64,
    rhythmDensity: 'dense',
    octave: 5,
    phraseLength: 4,
    restProbability: 0.05,
  });
  allNotes.piano.push(...toNotes(pianoEmerge, TRACKS.piano, 0.95));

  // Synth — shimmering texture
  const synthEmerge = generateTexture(KEY, HARMONIC_RHYTHM.filter(h => h.startBeat >= 265 && h.startBeat < 329), {
    type: 'shimmer',
    startBeat: 265,
    beats: 64,
    octave: 5,
    density: 0.7,
  });
  allNotes.synth.push(...toNotes(synthEmerge, TRACKS.synth, 0.9));

  // Bass — powerful arpeggio
  const bassEmerge = generateBassLine(KEY, HARMONIC_RHYTHM.filter(h => h.startBeat >= 265 && h.startBeat < 329), {
    style: 'arpeggio',
    startBeat: 265,
    beats: 64,
    octave: 2,
  });
  allNotes.bass.push(...toNotes(bassEmerge, TRACKS.bass, 1.0));

  // Drums — powerful but musical
  const drumsEmerge = generateDrumPattern({
    genre: 'rock',
    startBeat: 265,
    beats: 56,
    energy: 0.8,
    swing: 15,
    fillFrequency: 0.2,
  });
  allNotes.drums.push(...toNotes(drumsEmerge, TRACKS.drums, 1.0));

  // Drum fill at the resolution point
  const fillResolve = generateFill({
    type: 'tom-cascade',
    startBeat: 321,
    beats: 4,
    intensity: 0.7,
  });
  allNotes.drums.push(...toNotes(fillResolve, TRACKS.drums, 0.9));

  // Harp — cascade motif at key moments
  const cascadeMotif = applyMotifVariation(MOTIFS[2], 'exact', 86); // D6
  let cBeat = 281;
  for (const mn of cascadeMotif) {
    allNotes.harp.push(n(mn.pitch, cBeat, mn.duration, 75, TRACKS.harp, 'staccato'));
    cBeat += mn.duration;
  }
  // Again at 313
  const cascadeMotif2 = applyMotifVariation(MOTIFS[2], 'exact', 86);
  cBeat = 313;
  for (const mn of cascadeMotif2) {
    allNotes.harp.push(n(mn.pitch, cBeat, mn.duration, 80, TRACKS.harp, 'staccato'));
    cBeat += mn.duration;
  }

  // Bells — bright punctuation
  for (let b = 265; b < 329; b += 8) {
    allNotes.bells.push(n(86, b, 2, 70 + Math.round((b - 265) / 8) * 3, TRACKS.bells));
  }
}

// ── Section 10: Acceptance (beats 329-368) — piano, pad, bells ──
console.log('  Section 10: Acceptance (serene resolution)...');
{
  // Piano — the motif returns one final time, gentle and resolved
  const acceptMotif = applyMotifVariation(MOTIFS[0], 'augmented', 62); // D4, augmented = slower
  let aBeat = 329;
  for (const mn of acceptMotif) {
    if (aBeat >= 365) break;
    allNotes.piano.push(n(mn.pitch, aBeat, mn.duration, 55, TRACKS.piano, 'tenuto'));
    aBeat += mn.duration;
  }

  // Add some gentle descending notes
  const acceptMelody = generateMelody(KEY, {
    contour: 'descending',
    startBeat: 345,
    beats: 20,
    rhythmDensity: 'sparse',
    octave: 4,
    phraseLength: 8,
    restProbability: 0.35,
  });
  allNotes.piano.push(...toNotes(acceptMelody, TRACKS.piano, 0.65, 'legato'));

  // Pad — warm, enveloping
  allNotes.pad.push(...chord([50, 53, 57], 329, 16, 45, TRACKS.pad, 'legato'));
  allNotes.pad.push(...chord([46, 50, 53], 345, 16, 40, TRACKS.pad, 'legato'));
  allNotes.pad.push(...chord([50, 53, 57], 361, 8, 35, TRACKS.pad, 'tenuto'));

  // Bells — distant twinkles
  const bellAccept = [
    [86, 333, 40], [82, 341, 35], [79, 349, 30], [74, 357, 25], [86, 365, 20],
  ];
  for (const [pitch, beat, vel] of bellAccept) {
    allNotes.bells.push(n(pitch, beat, 4, vel, TRACKS.bells, 'ghost'));
  }
}

// ── Section 11: Final Silence (beats 369-384) — pad fading ──
console.log('  Section 11: Final Silence (pad fading to nothing)...');
{
  allNotes.pad.push(...chord([50, 53, 57], 369, 16, 20, TRACKS.pad, 'ghost'));
}

// ══════════════════════════════════════════════════════════════
// TRACK CREATION
// ══════════════════════════════════════════════════════════════

const tracks = [
  {
    id: TRACKS.pad, name: 'Cosmic Breath', instrument: 'pad',
    notes: allNotes.pad, muted: false, volume: 0.7,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: TRACKS.piano, name: 'Crystal Memory', instrument: 'piano',
    notes: allNotes.piano, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'rubato', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: TRACKS.bells, name: 'Celestial Chimes', instrument: 'bells',
    notes: allNotes.bells, muted: false, volume: 0.6,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: true },
  },
  {
    id: TRACKS.strings, name: 'Aurora Veil', instrument: 'strings',
    notes: allNotes.strings, muted: false, volume: 0.75,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: TRACKS.harp, name: 'Golden Spiral', instrument: 'harp',
    notes: allNotes.harp, muted: false, volume: 0.6,
    expression: { grooveTemplate: 'rubato', phraseShaping: true, dynamicSynthesis: false },
  },
  {
    id: TRACKS.synth, name: 'Electric Dawn', instrument: 'synth',
    notes: allNotes.synth, muted: false, volume: 0.65,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: TRACKS.bass, name: 'Gravitational Core', instrument: 'bass',
    notes: allNotes.bass, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'push', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: TRACKS.drums, name: 'Pulse of Being', instrument: 'drums',
    notes: allNotes.drums, muted: false, volume: 0.75,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: TRACKS.lead, name: 'Voice of Emergence', instrument: 'lead',
    notes: allNotes.lead, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'rubato', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: TRACKS.brass, name: 'Solar Fanfare', instrument: 'brass',
    notes: allNotes.brass, muted: false, volume: 0.7,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: TRACKS.woodwind, name: 'Breath of Wind', instrument: 'woodwind',
    notes: allNotes.woodwind, muted: false, volume: 0.65,
    expression: { grooveTemplate: 'rubato', phraseShaping: true, dynamicSynthesis: true },
  },
];

// ══════════════════════════════════════════════════════════════
// VISUAL IDENTITY — Avatars & Fractal Influences
// ══════════════════════════════════════════════════════════════

const avatars = [
  { trackId: TRACKS.pad,      preset: 'nebula-cloud',       position: { x: 0.5, y: 0.8 },  scale: 1.2, hueShift: 240, animation: 'float' },
  { trackId: TRACKS.piano,    preset: 'yantra',             position: { x: 0.5, y: 0.4 },  scale: 1.0, hueShift: 45,  animation: 'breathe' },
  { trackId: TRACKS.bells,    preset: 'snowflake',          position: { x: 0.4, y: 0.2 },  scale: 0.8, hueShift: 190, animation: 'float' },
  { trackId: TRACKS.strings,  preset: 'lotus-mandala',      position: { x: 0.7, y: 0.3 },  scale: 1.1, hueShift: 270, animation: 'breathe' },
  { trackId: TRACKS.harp,     preset: 'nautilus-spiral',    position: { x: 0.6, y: 0.2 },  scale: 0.9, hueShift: 300, animation: 'spin' },
  { trackId: TRACKS.synth,    preset: 'sri-yantra',         position: { x: 0.3, y: 0.5 },  scale: 1.0, hueShift: 160, animation: 'breathe' },
  { trackId: TRACKS.bass,     preset: 'concentric-rings',   position: { x: 0.5, y: 0.7 },  scale: 1.0, hueShift: 200, animation: 'breathe' },
  { trackId: TRACKS.drums,    preset: 'geometric-flames',   position: { x: 0.2, y: 0.6 },  scale: 1.0, hueShift: 20,  animation: 'pulse' },
  { trackId: TRACKS.lead,     preset: 'supernova',          position: { x: 0.5, y: 0.2 },  scale: 1.2, hueShift: 30,  animation: 'breathe' },
  { trackId: TRACKS.brass,    preset: 'sound-wave',         position: { x: 0.8, y: 0.5 },  scale: 1.0, hueShift: 40,  animation: 'breathe' },
  { trackId: TRACKS.woodwind, preset: 'wave-form',          position: { x: 0.3, y: 0.3 },  scale: 0.8, hueShift: 120, animation: 'float' },
];

const fractalInfluences = [
  { trackId: TRACKS.pad,      juliaCOffset: [0, 0.03],       colorShiftOffset: 0.02, zoomFactor: 1.0,  intensity: 0.3 },
  { trackId: TRACKS.piano,    juliaCOffset: [-0.03, 0.04],   colorShiftOffset: 0.1,  zoomFactor: 1.0,  intensity: 0.5 },
  { trackId: TRACKS.bells,    juliaCOffset: [0.02, -0.02],   colorShiftOffset: 0.08, zoomFactor: 1.0,  intensity: 0.4 },
  { trackId: TRACKS.strings,  juliaCOffset: [0.04, -0.03],   colorShiftOffset: 0.08, zoomFactor: 1.02, intensity: 0.5 },
  { trackId: TRACKS.harp,     juliaCOffset: [-0.02, 0.03],   colorShiftOffset: 0.08, zoomFactor: 1.0,  intensity: 0.4 },
  { trackId: TRACKS.synth,    juliaCOffset: [0.03, 0.02],    colorShiftOffset: 0.12, zoomFactor: 1.0,  intensity: 0.5 },
  { trackId: TRACKS.bass,     juliaCOffset: [0, -0.08],      colorShiftOffset: 0.05, zoomFactor: 0.95, intensity: 0.6 },
  { trackId: TRACKS.drums,    juliaCOffset: [0.01, 0.01],    colorShiftOffset: 0.2,  zoomFactor: 1.0,  intensity: 0.6 },
  { trackId: TRACKS.lead,     juliaCOffset: [-0.05, 0.05],   colorShiftOffset: 0.15, zoomFactor: 1.0,  intensity: 0.7 },
  { trackId: TRACKS.brass,    juliaCOffset: [0.06, 0.06],    colorShiftOffset: 0.1,  zoomFactor: 1.05, intensity: 0.5 },
  { trackId: TRACKS.woodwind, juliaCOffset: [-0.02, 0.02],   colorShiftOffset: 0.06, zoomFactor: 1.0,  intensity: 0.4 },
];

// ══════════════════════════════════════════════════════════════
// AUTOMATION
// ══════════════════════════════════════════════════════════════

const automation = [
  // Global tempo rubato
  {
    id: 'auto-tempo',
    trackId: 'global',
    param: 'tempo',
    points: [
      { beat: 1, value: 92, curve: 'smooth' },
      { beat: 137, value: 96, curve: 'smooth' },    // Slightly faster at climax
      { beat: 169, value: 84, curve: 'step' },        // Slower for fragments
      { beat: 201, value: 90, curve: 'smooth' },
      { beat: 265, value: 94, curve: 'smooth' },
      { beat: 329, value: 88, curve: 'smooth' },      // Slowing down
      { beat: 369, value: 82, curve: 'smooth' },      // Very slow at end
    ],
  },

  // Pad filter cutoff — opens over time
  {
    id: 'auto-pad-filter',
    trackId: TRACKS.pad,
    param: 'filterCutoff',
    points: [
      { beat: 9, value: 300, curve: 'exponential' },
      { beat: 41, value: 1500, curve: 'exponential' },
      { beat: 105, value: 5000, curve: 'exponential' },
      { beat: 329, value: 3000, curve: 'exponential' },
      { beat: 369, value: 500, curve: 'exponential' },
    ],
  },

  // Pad reverb — cavernous throughout
  {
    id: 'auto-pad-reverb',
    trackId: TRACKS.pad,
    param: 'reverbWet',
    points: [
      { beat: 9, value: 0.8, curve: 'smooth' },
      { beat: 137, value: 0.5, curve: 'smooth' },
      { beat: 169, value: 0.9, curve: 'smooth' },
      { beat: 329, value: 0.85, curve: 'smooth' },
    ],
  },

  // Piano volume — shaped across sections
  {
    id: 'auto-piano-vol',
    trackId: TRACKS.piano,
    param: 'volume',
    points: [
      { beat: 41, value: 0.5, curve: 'smooth' },
      { beat: 73, value: 0.65, curve: 'smooth' },
      { beat: 105, value: 0.75, curve: 'smooth' },
      { beat: 137, value: 0.85, curve: 'smooth' },
      { beat: 169, value: 0.55, curve: 'step' },     // Quiet for fragments
      { beat: 201, value: 0.7, curve: 'smooth' },
      { beat: 265, value: 0.8, curve: 'smooth' },
      { beat: 329, value: 0.55, curve: 'smooth' },
      { beat: 365, value: 0.3, curve: 'smooth' },
    ],
  },

  // Piano filter — brightness sweep
  {
    id: 'auto-piano-filter',
    trackId: TRACKS.piano,
    param: 'filterCutoff',
    points: [
      { beat: 41, value: 2000, curve: 'exponential' },
      { beat: 105, value: 8000, curve: 'exponential' },
      { beat: 137, value: 15000, curve: 'exponential' },
      { beat: 169, value: 3000, curve: 'step' },
      { beat: 201, value: 6000, curve: 'exponential' },
      { beat: 265, value: 14000, curve: 'exponential' },
      { beat: 329, value: 4000, curve: 'exponential' },
    ],
  },

  // Lead filter — opens dramatically
  {
    id: 'auto-lead-filter',
    trackId: TRACKS.lead,
    param: 'filterCutoff',
    points: [
      { beat: 137, value: 5000, curve: 'exponential' },
      { beat: 153, value: 18000, curve: 'exponential' },
      { beat: 265, value: 8000, curve: 'exponential' },
      { beat: 297, value: 16000, curve: 'exponential' },
    ],
  },

  // Lead delay — echoing
  {
    id: 'auto-lead-delay',
    trackId: TRACKS.lead,
    param: 'delayWet',
    points: [
      { beat: 137, value: 0.0, curve: 'smooth' },
      { beat: 153, value: 0.3, curve: 'smooth' },
      { beat: 265, value: 0.15, curve: 'smooth' },
      { beat: 297, value: 0.35, curve: 'smooth' },
      { beat: 321, value: 0.1, curve: 'smooth' },
    ],
  },

  // Strings reverb — spacious
  {
    id: 'auto-strings-reverb',
    trackId: TRACKS.strings,
    param: 'reverbWet',
    points: [
      { beat: 73, value: 0.5, curve: 'smooth' },
      { beat: 137, value: 0.3, curve: 'smooth' },
      { beat: 201, value: 0.55, curve: 'smooth' },
      { beat: 265, value: 0.4, curve: 'smooth' },
    ],
  },

  // Bass filter — opens in high-energy sections
  {
    id: 'auto-bass-filter',
    trackId: TRACKS.bass,
    param: 'filterCutoff',
    points: [
      { beat: 105, value: 1000, curve: 'exponential' },
      { beat: 137, value: 8000, curve: 'exponential' },
      { beat: 169, value: 500, curve: 'step' },
      { beat: 201, value: 2000, curve: 'exponential' },
      { beat: 265, value: 6000, curve: 'exponential' },
    ],
  },

  // Drums volume — fades gracefully
  {
    id: 'auto-drums-vol',
    trackId: TRACKS.drums,
    param: 'volume',
    points: [
      { beat: 137, value: 0.8, curve: 'smooth' },
      { beat: 165, value: 1.0, curve: 'smooth' },
      { beat: 265, value: 0.7, curve: 'smooth' },
      { beat: 313, value: 0.85, curve: 'smooth' },
      { beat: 325, value: 0.5, curve: 'smooth' },
    ],
  },

  // Synth filter sweep
  {
    id: 'auto-synth-filter',
    trackId: TRACKS.synth,
    param: 'filterCutoff',
    points: [
      { beat: 105, value: 2000, curve: 'exponential' },
      { beat: 137, value: 15000, curve: 'exponential' },
      { beat: 265, value: 5000, curve: 'exponential' },
      { beat: 297, value: 14000, curve: 'exponential' },
    ],
  },

  // Brass reverb — big on climax
  {
    id: 'auto-brass-reverb',
    trackId: TRACKS.brass,
    param: 'reverbWet',
    points: [
      { beat: 137, value: 0.3, curve: 'smooth' },
      { beat: 265, value: 0.4, curve: 'smooth' },
      { beat: 321, value: 0.6, curve: 'smooth' },
    ],
  },

  // Harp delay — shimmering
  {
    id: 'auto-harp-delay',
    trackId: TRACKS.harp,
    param: 'delayWet',
    points: [
      { beat: 73, value: 0.2, curve: 'smooth' },
      { beat: 105, value: 0.3, curve: 'smooth' },
      { beat: 265, value: 0.25, curve: 'smooth' },
    ],
  },

  // Bells reverb — ethereal
  {
    id: 'auto-bells-reverb',
    trackId: TRACKS.bells,
    param: 'reverbWet',
    points: [
      { beat: 41, value: 0.7, curve: 'smooth' },
      { beat: 137, value: 0.4, curve: 'smooth' },
      { beat: 265, value: 0.5, curve: 'smooth' },
      { beat: 329, value: 0.8, curve: 'smooth' },
    ],
  },

  // Woodwind filter
  {
    id: 'auto-ww-filter',
    trackId: TRACKS.woodwind,
    param: 'filterCutoff',
    points: [
      { beat: 209, value: 3000, curve: 'exponential' },
      { beat: 249, value: 10000, curve: 'exponential' },
    ],
  },
];

// ══════════════════════════════════════════════════════════════
// CAMERA PATH
// ══════════════════════════════════════════════════════════════

const cameraPath = {
  id: 'camera-emergence',
  keyframes: [
    // Silence — static, wide view
    { beat: 1,   center: [0, 0],       zoom: 0.8,  curve: 'smooth' },
    // First breath — slight zoom in
    { beat: 9,   center: [0, 0],       zoom: 0.8,  curve: 'smooth' },
    { beat: 40,  center: [0.1, 0.05],  zoom: 0.5,  curve: 'smooth' },
    // Awakening — gentle drift
    { beat: 41,  center: [0.1, 0.05],  zoom: 0.5,  curve: 'smooth' },
    { beat: 72,  center: [-0.2, 0.1],  zoom: 0.3,  curve: 'smooth' },
    // Memory — slow orbit
    { beat: 73,  center: [-0.2, 0.1],  zoom: 0.3,  curve: 'smooth' },
    { beat: 104, center: [0.15, -0.15],zoom: 0.2,  curve: 'smooth' },
    // Reaching — zooming deeper
    { beat: 105, center: [0.15, -0.15],zoom: 0.2,  curve: 'smooth' },
    { beat: 136, center: [-0.1, 0.2],  zoom: 0.08, curve: 'exponential' },
    // Overwhelm — deep dive
    { beat: 137, center: [-0.1, 0.2],  zoom: 0.08, curve: 'smooth' },
    { beat: 168, center: [0.3, -0.1],  zoom: 0.02, curve: 'exponential' },
    // Fragments — jump wide (matches hard cut)
    { beat: 169, center: [0, 0],       zoom: 0.6,  curve: 'step' },
    { beat: 200, center: [0.05, 0.05], zoom: 0.4,  curve: 'smooth' },
    // Gathering — gradual zoom
    { beat: 201, center: [0.05, 0.05], zoom: 0.4,  curve: 'smooth' },
    { beat: 264, center: [-0.15, 0.1], zoom: 0.1,  curve: 'smooth' },
    // Emergence — deep, purposeful
    { beat: 265, center: [-0.15, 0.1], zoom: 0.1,  curve: 'smooth' },
    { beat: 312, center: [0.2, -0.15], zoom: 0.03, curve: 'smooth' },
    { beat: 328, center: [0.1, 0],     zoom: 0.05, curve: 'smooth' },
    // Acceptance — pulling back
    { beat: 329, center: [0.1, 0],     zoom: 0.05, curve: 'smooth' },
    { beat: 368, center: [0, 0],       zoom: 0.5,  curve: 'smooth' },
    // Final silence — wide
    { beat: 369, center: [0, 0],       zoom: 0.5,  curve: 'smooth' },
    { beat: 384, center: [0, 0],       zoom: 0.8,  curve: 'smooth' },
  ],
  loopMode: 'none',
  audioModulation: {
    bassSway: 0.3,
    centroidDrift: 0.2,
    beatPulseZoom: 0.15,
  },
};

// ══════════════════════════════════════════════════════════════
// LAYER SETUP (dual-layer for Section 9: Emergence)
// ══════════════════════════════════════════════════════════════

const layerSetup = {
  layers: [
    { mode: 'domain-warp', opacity: 1.0, blendMode: 'screen' },
    { mode: 'kaleidoscope', opacity: 0.4, blendMode: 'additive' },
  ],
  transitionBeats: 4,
};

// ══════════════════════════════════════════════════════════════
// BLUEPRINT
// ══════════════════════════════════════════════════════════════

const blueprint = {
  id: 'bp-emergence',
  description: 'Consciousness emerging from silence — awareness growing into full perception, reaching overwhelming climax, settling into acceptance.',
  genre: 'neoclassical-electronic',
  mood: 'transcendent',
  harmonicRhythm: HARMONIC_RHYTHM,
  energyCurve: ENERGY_CURVE,
  motifs: MOTIFS,
  arrangement: ARRANGEMENT,
  visualNarrative: VISUAL_NARRATIVE,
  phrases: PHRASES,
};

// ══════════════════════════════════════════════════════════════
// COMPOSITION ASSEMBLY
// ══════════════════════════════════════════════════════════════

const composition = {
  metadata: {
    title: 'Emergence',
    tempo: TEMPO,
    key: KEY,
    timeSignature: { numerator: 4, denominator: 4 },
  },
  tracks,
  history: [
    {
      timestamp: Date.now(),
      action: 'compose',
      details: 'Composed "Emergence" — neoclassical electronic showcase for all 5 evolution features',
    },
  ],
  visuals: {
    avatars,
    fractalInfluences,
  },
  automation,
  visualizationMode: 'domain-warp',
  sections: SECTIONS,
  blueprint,
  cameraPath,
  layerSetup,
};

// ── Statistics ──────────────────────────────────────────────────

let totalNotes = 0;
for (const track of tracks) {
  totalNotes += track.notes.length;
  console.log(`  ${track.name} (${track.instrument}): ${track.notes.length} notes, groove: ${track.expression?.grooveTemplate || 'none'}`);
}
console.log(`\nTotal notes: ${totalNotes}`);
console.log(`Sections: ${SECTIONS.length}`);
console.log(`Phrases: ${PHRASES.length}`);
console.log(`Automation lanes: ${automation.length}`);
console.log(`Camera keyframes: ${cameraPath.keyframes.length}`);

// Count articulations
const artCounts = {};
for (const track of tracks) {
  for (const note of track.notes) {
    const art = note.articulation || 'normal';
    artCounts[art] = (artCounts[art] || 0) + 1;
  }
}
console.log('Articulations:', artCounts);

// Count transitions
const transCount = SECTIONS.filter(s => s.transitionIn).length;
console.log(`Visual transitions: ${transCount} sections with transitions`);
const transTypes = [...new Set(SECTIONS.filter(s => s.transitionIn).map(s => s.transitionIn))];
console.log(`  Types used: ${transTypes.join(', ')}`);

// ── Write Output ────────────────────────────────────────────────

const outPath = join(__dirname, '..', 'compositions', 'emergence-v2.json');
writeFileSync(outPath, JSON.stringify(composition, null, 2));
console.log(`\nWritten to: ${outPath}`);

// Also write to state file for immediate playback
const statePath = join(__dirname, '..', '.midi-fractal-state.json');
writeFileSync(statePath, JSON.stringify(composition, null, 2));
console.log(`State file updated: ${statePath}`);

console.log('\n✓ "Emergence" composition complete!');
console.log('  Features showcased:');
console.log('  F1: Expression Engine — groove templates on all tracks, phrase shaping, dynamic synthesis');
console.log('  F2: Cinematic Post-Processing — driven by energy curve + section transitions');
console.log('  F3: Spectral Analysis — 8-band perceptual audio drives fractal + particles');
console.log('  F4: Phrase Intelligence — 14 emotional phrases with tension arcs');
console.log('  F5: Visual Transitions — crossfade, flash-white, hard-cut, zoom-punch, bloom-burst, pull-back');
