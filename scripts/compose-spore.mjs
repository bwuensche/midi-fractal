#!/usr/bin/env node
/**
 * "Spore" — Progressive Goa Trance
 *
 * Concept: A spore landing in primordial soup, germinating through mycelial
 * networks, fruiting into cosmic mandala structures, and releasing new spores.
 *
 * Tempo: 142 BPM | Key: E minor / E Phrygian | Duration: ~4:30 (640 beats)
 *
 * Music theory:
 *   - KBBB bass pattern (kick-bass-bass-bass interlocking 16th notes)
 *   - E Phrygian scale (E F G A B C D) — b2 creates Eastern tension
 *   - E Phrygian Dominant (E F G# A B C D) for exotic peak sections
 *   - Modal harmony: i → bII → i cadence, no functional progressions
 *   - Strict 8-bar (32-beat) section units
 *   - Hand-crafted acid lead with octave jumps and Phrygian intervals
 */

import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import {
  noteToMidi, generateMelody, generateDrumPattern, generateFill,
  generateTexture, generateVoicing, applyGroove,
} from '../packages/shared/dist/music-theory.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Constants ──────────────────────────────────────────────────

const KEY = { root: 'E', mode: 'minor' };
const TEMPO = 142;
const TOTAL_BEATS = 640;

// E Phrygian scale pitches (hand-defined since getScalePitches doesn't have Phrygian)
// E=0, F=1, G=3, A=5, B=7, C=8, D=10
const PHRYGIAN = {
  E2: 40, F2: 41, G2: 43, A2: 45, B2: 47, C3: 48, D3: 50,
  E3: 52, F3: 53, G3: 55, A3: 57, B3: 59, C4: 60, D4: 62,
  E4: 64, F4: 65, G4: 67, A4: 69, B4: 71, C5: 72, D5: 74, E5: 76,
  F5: 77, G5: 79, A5: 81, B5: 83, C6: 84, D6: 86, E6: 88,
};

// E Phrygian Dominant (raised 3rd: G→G#)
const PHRYG_DOM = {
  ...PHRYGIAN,
  Gs2: 44, Gs3: 56, Gs4: 68, Gs5: 80,
};

// GM drum mapping
const KICK = 36, SNARE = 38, CLAP = 39, CLOSED_HH = 42, OPEN_HH = 46,
      RIDE = 51, LOW_TOM = 45, MID_TOM = 47, HIGH_TOM = 50, CRASH = 49;

// ── Track IDs ──────────────────────────────────────────────────

const T = {
  bass:    'trk-spore-bass',
  drums:   'trk-spore-drums',
  lead:    'trk-spore-lead',
  pad:     'trk-spore-pad',
  synth:   'trk-spore-synth',
  pluck:   'trk-spore-pluck',
  bells:   'trk-spore-bells',
  piano:   'trk-spore-piano',
};

// ── Helpers ────────────────────────────────────────────────────

function n(pitch, startBeat, duration, velocity, trackId, articulation) {
  const note = { pitch, startBeat, duration, velocity, trackId };
  if (articulation && articulation !== 'normal') note.articulation = articulation;
  return note;
}

function toNotes(generated, trackId, velocityScale = 1) {
  return generated.map(gn => ({
    pitch: gn.pitch,
    startBeat: gn.startBeat,
    duration: gn.duration,
    velocity: Math.round(Math.min(127, Math.max(1, (gn.velocity ?? 80) * velocityScale))),
    trackId,
    ...(gn.articulation && gn.articulation !== 'normal' ? { articulation: gn.articulation } : {}),
  }));
}

// ═══════════════════════════════════════════════════════════════
// PSYTRANCE PATTERN GENERATORS
// ═══════════════════════════════════════════════════════════════

/**
 * Generate the KBBB psytrance bass pattern.
 * Three bass notes per beat on the offbeat 16ths, interlocking with kick.
 */
function psyBass(startBeat, numBeats, rootPitch, trackId, {
  velFirst = 75,    // reduced velocity on first offbeat (avoid kick masking)
  velMid = 90,
  velLast = 88,
  noteDur = 0.2,    // short, punchy
  variation = 'none',  // 'none', 'fifth', 'octave-up', 'octave-bounce'
} = {}) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    let p = rootPitch;
    const barPos = (beat - startBeat) % 16; // position within 4-bar phrase

    // Apply variations at phrase boundaries
    if (variation === 'fifth' && barPos >= 12) {
      p = rootPitch + 7; // perfect 5th above
    } else if (variation === 'octave-up' && barPos >= 14) {
      p = rootPitch + 12;
    } else if (variation === 'octave-bounce') {
      // Alternate root and octave every 4 bars
      if (barPos >= 8 && barPos < 12) p = rootPitch + 12;
    }

    notes.push(n(p, beat + 0.25, noteDur, velFirst, trackId));
    notes.push(n(p, beat + 0.5,  noteDur, velMid,   trackId));
    notes.push(n(p, beat + 0.75, noteDur, velLast,   trackId));
  }
  return notes;
}

/**
 * Generate four-on-the-floor kick pattern.
 */
function psyKick(startBeat, numBeats, trackId, vel = 108) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    notes.push(n(KICK, beat, 0.25, vel, trackId));
  }
  return notes;
}

/**
 * Generate clap on beats 2 and 4.
 */
function psyClap(startBeat, numBeats, trackId, vel = 90) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    const posInBar = ((beat - 1) % 4);
    if (posInBar === 1 || posInBar === 3) {
      notes.push(n(CLAP, beat, 0.25, vel, trackId));
    }
  }
  return notes;
}

/**
 * Generate hi-hat pattern. Closed HH on all 16ths, with velocity accent on beats.
 * Open HH on the "and" of each beat.
 */
function psyHiHat(startBeat, numBeats, trackId, { open = true, sixteenths = true } = {}) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    if (sixteenths) {
      // 16th note closed hi-hats with velocity accents
      notes.push(n(CLOSED_HH, beat,        0.15, 85, trackId));
      notes.push(n(CLOSED_HH, beat + 0.25, 0.15, 55, trackId));
      notes.push(n(CLOSED_HH, beat + 0.5,  0.15, 65, trackId));
      notes.push(n(CLOSED_HH, beat + 0.75, 0.15, 50, trackId));
    }
    // Open hi-hat on offbeats
    if (open) {
      notes.push(n(OPEN_HH, beat + 0.5, 0.3, 72, trackId));
    }
  }
  return notes;
}

/**
 * Generate snare roll building from 8ths to 16ths to 32nds.
 */
function psySnareRoll(startBeat, numBeats, trackId) {
  const notes = [];
  const totalSixteenths = numBeats * 4;
  let currentBeat = startBeat;

  // First third: 8th notes
  const phase1End = startBeat + numBeats * 0.33;
  while (currentBeat < phase1End) {
    const t = (currentBeat - startBeat) / numBeats;
    notes.push(n(SNARE, currentBeat, 0.2, 60 + Math.round(t * 40), trackId));
    currentBeat += 0.5;
  }

  // Middle third: 16th notes
  const phase2End = startBeat + numBeats * 0.66;
  while (currentBeat < phase2End) {
    const t = (currentBeat - startBeat) / numBeats;
    notes.push(n(SNARE, currentBeat, 0.12, 70 + Math.round(t * 35), trackId));
    currentBeat += 0.25;
  }

  // Final third: 32nd notes (or close approximation)
  while (currentBeat < startBeat + numBeats) {
    const t = (currentBeat - startBeat) / numBeats;
    notes.push(n(SNARE, currentBeat, 0.08, 80 + Math.round(t * 30), trackId));
    currentBeat += 0.125;
  }

  return notes;
}

/**
 * Generate an acid lead line in E Phrygian.
 * Short repeating motifs with octave jumps, chromatic approach, accent patterns.
 */
function acidLine(startBeat, numBars, trackId, {
  mode = 'phrygian', // 'phrygian' or 'phrygian-dominant'
  octave = 4,
  intensity = 0.5,   // 0-1, controls density and velocity
  pattern = 'a',     // different acid patterns
} = {}) {
  const notes = [];
  const baseE = 64 + (octave - 4) * 12;

  // Phrygian intervals from root: 0, 1, 3, 5, 7, 8, 10
  // Phrygian Dominant: 0, 1, 4, 5, 7, 8, 10
  const intervals = mode === 'phrygian-dominant'
    ? [0, 1, 4, 5, 7, 8, 10]
    : [0, 1, 3, 5, 7, 8, 10];

  const baseVel = 70 + Math.round(intensity * 35);

  // Define acid patterns (2-bar = 8 beats each, in 16th notes)
  const patterns = {
    // Pattern A: Classic — root pedal with chromatic neighbor
    a: [
      // Bar 1: E-E-F-E | E-.-G-F
      [0, null, 0, 1,   0, null, 3, 1],
      // Bar 2: E-E5-E-F | G-F-E-.
      [0, 12, 0, 1,   3, 1, 0, null],
    ],
    // Pattern B: Octave bounce with 5th
    b: [
      // Bar 1: E-B-E5-B | E-.-E-F
      [0, 7, 12, 7,   0, null, 0, 1],
      // Bar 2: E-G-F-E | B-E5-E-.
      [0, 3, 1, 0,   7, 12, 0, null],
    ],
    // Pattern C: Phrygian descent
    c: [
      // Bar 1: E5-D-C-B | A-G-F-E
      [12, 10, 8, 7,   5, 3, 1, 0],
      // Bar 2: E-F-E-. | E-G-E5-.
      [0, 1, 0, null,   0, 3, 12, null],
    ],
    // Pattern D: Exotic (Phrygian Dominant — uses augmented 2nd)
    d: [
      // Bar 1: E-F-G#-A | B-G#-F-E (the F→G# augmented 2nd!)
      [0, 1, 4, 5,   7, 4, 1, 0],
      // Bar 2: E-E5-F-G# | A-G#-F-.
      [0, 12, 1, 4,   5, 4, 1, null],
    ],
  };

  const acidPattern = patterns[pattern] || patterns.a;

  for (let bar = 0; bar < numBars; bar++) {
    const barStart = startBeat + bar * 4;
    const patternBar = acidPattern[bar % acidPattern.length];

    for (let step = 0; step < patternBar.length; step++) {
      const interval = patternBar[step];
      if (interval === null) continue; // rest

      const pitch = baseE + interval;
      const beatPos = barStart + step * 0.5;

      // Accent pattern: first note of each beat group louder
      const isAccent = step % 4 === 0;
      const vel = isAccent ? baseVel + 15 : baseVel + Math.round(Math.random() * 10 - 5);

      // Staccato for most notes, legato for slides
      const isSlide = step > 0 && patternBar[step - 1] !== null &&
                      Math.abs(interval - patternBar[step - 1]) <= 2;
      const art = isAccent ? 'accent' : (isSlide ? 'legato' : 'staccato');

      notes.push(n(pitch, beatPos, isSlide ? 0.45 : 0.35, vel, trackId, art));
    }
  }

  return notes;
}

// ═══════════════════════════════════════════════════════════════
// SECTION DEFINITIONS
// ═══════════════════════════════════════════════════════════════

console.log('Composing "Spore" — Progressive Goa Trance');
console.log(`  ${TOTAL_BEATS} beats at ${TEMPO} BPM in E Phrygian\n`);

const allNotes = {
  bass: [], drums: [], lead: [], pad: [],
  synth: [], pluck: [], bells: [], piano: [],
};

// ── Section 1: Void (1-64) — Kick only → +bass ───────────────
// The spore drifts in darkness. Just the heartbeat.
console.log('  Sec 1: Void (1-64) — kick → +bass');
{
  // Kick alone for first 32 beats (8 bars)
  allNotes.drums.push(...psyKick(1, 32, T.drums, 100));

  // Bass enters at beat 33, muted/dark
  allNotes.drums.push(...psyKick(33, 32, T.drums, 105));
  allNotes.bass.push(...psyBass(33, 32, PHRYGIAN.E2, T.bass, {
    velFirst: 60, velMid: 72, velLast: 70, variation: 'none',
  }));
}

// ── Section 2: Germination (65-128) — +hi-hat, +pluck ────────
// The spore cracks. First signs of growth.
console.log('  Sec 2: Germination (65-128) — +hihat, +pluck');
{
  allNotes.drums.push(...psyKick(65, 64, T.drums, 108));
  allNotes.drums.push(...psyClap(65, 64, T.drums, 80));
  allNotes.drums.push(...psyHiHat(65, 64, T.drums, { open: false, sixteenths: true }));

  allNotes.bass.push(...psyBass(65, 64, PHRYGIAN.E2, T.bass, {
    velFirst: 70, velMid: 85, velLast: 82, variation: 'fifth',
  }));

  // Pluck — rhythmic Phrygian arpeggios on 8th notes
  const pluckPitches = [
    PHRYGIAN.E4, PHRYGIAN.F4, PHRYGIAN.E4, PHRYGIAN.D4,
    PHRYGIAN.E4, PHRYGIAN.G4, PHRYGIAN.F4, PHRYGIAN.E4,
  ];
  for (let bar = 0; bar < 16; bar++) {
    const barStart = 65 + bar * 4;
    for (let i = 0; i < 8; i++) {
      const pitch = pluckPitches[i % pluckPitches.length];
      allNotes.pluck.push(n(pitch, barStart + i * 0.5, 0.4, 60 + (i % 2) * 10, T.pluck, 'staccato'));
    }
  }
}

// ── Section 3: Mycelium (129-192) — +acid lead, +synth ───────
// Underground networks forming. The acid line is the mycelium spreading.
console.log('  Sec 3: Mycelium (129-192) — +acid lead, +synth');
{
  allNotes.drums.push(...psyKick(129, 64, T.drums, 110));
  allNotes.drums.push(...psyClap(129, 64, T.drums, 88));
  allNotes.drums.push(...psyHiHat(129, 64, T.drums, { open: true, sixteenths: true }));

  allNotes.bass.push(...psyBass(129, 64, PHRYGIAN.E2, T.bass, {
    velFirst: 75, velMid: 92, velLast: 88, variation: 'octave-bounce',
  }));

  // Acid lead — Pattern A (classic Phrygian)
  allNotes.lead.push(...acidLine(129, 16, T.lead, {
    mode: 'phrygian', octave: 4, intensity: 0.5, pattern: 'a',
  }));

  // Synth pad — evolving E minor texture
  const synthHarmony = [
    { chord: 'i', startBeat: 129, duration: 32 },
    { chord: 'i', startBeat: 161, duration: 32 },
  ];
  const synthTexture = generateTexture(KEY, synthHarmony, {
    type: 'evolving-chord', startBeat: 129, beats: 64, octave: 4, density: 0.3,
  });
  allNotes.synth.push(...toNotes(synthTexture, T.synth, 0.7));
}

// ── Section 4: First Fruiting (193-256) — full groove, lead prominent ──
// The first mushroom pushes through. Building energy.
console.log('  Sec 4: First Fruiting (193-256) — full groove');
{
  allNotes.drums.push(...psyKick(193, 64, T.drums, 110));
  allNotes.drums.push(...psyClap(193, 64, T.drums, 92));
  allNotes.drums.push(...psyHiHat(193, 64, T.drums, { open: true, sixteenths: true }));

  // Add ride for more energy
  for (let beat = 193; beat < 257; beat += 2) {
    allNotes.drums.push(n(RIDE, beat, 0.5, 65, T.drums));
  }

  allNotes.bass.push(...psyBass(193, 64, PHRYGIAN.E2, T.bass, {
    velFirst: 78, velMid: 95, velLast: 90, variation: 'octave-bounce',
  }));

  // Acid lead — Pattern B (octave bounce with 5th) — more aggressive
  allNotes.lead.push(...acidLine(193, 16, T.lead, {
    mode: 'phrygian', octave: 4, intensity: 0.7, pattern: 'b',
  }));

  // Synth — Phrygian chord colors: i and bII
  // Em sustained, then F major appears
  const fruitHarmony = [
    { chord: 'i',  startBeat: 193, duration: 16 },
    { chord: { root: 'F', quality: 'major' }, startBeat: 209, duration: 16 },
    { chord: 'i',  startBeat: 225, duration: 16 },
    { chord: { root: 'F', quality: 'major' }, startBeat: 241, duration: 16 },
  ];
  const fruitTexture = generateTexture(KEY, fruitHarmony, {
    type: 'shimmer', startBeat: 193, beats: 64, octave: 4, density: 0.5,
  });
  allNotes.synth.push(...toNotes(fruitTexture, T.synth, 0.85));

  // Pluck continues — more intense pattern
  const pluckPitches2 = [
    PHRYGIAN.E4, PHRYGIAN.B4, PHRYGIAN.E5, PHRYGIAN.B4,
    PHRYGIAN.E4, PHRYGIAN.G4, PHRYGIAN.E5, PHRYGIAN.G4,
  ];
  for (let bar = 0; bar < 16; bar++) {
    const barStart = 193 + bar * 4;
    for (let i = 0; i < 8; i++) {
      allNotes.pluck.push(n(pluckPitches2[i], barStart + i * 0.5, 0.35, 65 + (i % 3) * 8, T.pluck, 'staccato'));
    }
  }
}

// ── Section 5: Spore Release — Breakdown (257-320) ────────────
// The cap opens. Kick and bass DROP OUT. Pure atmosphere.
// This is the first psytrance breakdown — everything stops.
console.log('  Sec 5: Spore Release (257-320) — BREAKDOWN (no kick/bass!)');
{
  // NO kick, NO bass — just atmosphere

  // Pad — lush E Phrygian chords, wide and spacious
  // Em → C → D → Em (i → bVI → bVII → i)
  const breakChords = [
    [[PHRYGIAN.E3, PHRYGIAN.G3, PHRYGIAN.B3], 257, 16],  // Em
    [[PHRYGIAN.C4, PHRYGIAN.E4, PHRYGIAN.G4], 273, 16],  // C
    [[PHRYGIAN.D4, 66, PHRYGIAN.A4],          289, 16],   // D (D, F#, A)
    [[PHRYGIAN.E3, PHRYGIAN.G3, PHRYGIAN.B3], 305, 16],  // Em
  ];
  for (const [pitches, start, dur] of breakChords) {
    for (const p of pitches) {
      allNotes.pad.push(n(p, start, dur, 60, T.pad, 'legato'));
    }
  }

  // Piano — exposed Phrygian melody, rubato feel
  // The spore releasing into the wind — descending, contemplative
  const pianoMelody = [
    [PHRYGIAN.E5, 261, 2, 70],
    [PHRYGIAN.D5, 263, 1.5, 65],
    [PHRYGIAN.C5, 265, 1, 60],
    [PHRYGIAN.B4, 267, 2, 65],
    [PHRYGIAN.A4, 270, 1.5, 60],
    [PHRYGIAN.G4, 272, 1, 55],
    [PHRYGIAN.F4, 274, 3, 65],  // The Phrygian b2 — lingering
    [PHRYGIAN.E4, 278, 4, 60],

    // Second phrase — wider intervals
    [PHRYGIAN.E5, 285, 1, 65],
    [PHRYGIAN.C5, 287, 1.5, 60],
    [PHRYGIAN.A4, 289, 2, 55],
    [PHRYGIAN.G4, 292, 1, 50],
    [PHRYGIAN.F4, 294, 1.5, 55],  // b2 again
    [PHRYGIAN.E4, 296, 4, 50],

    // Final phrase — resolving
    [PHRYGIAN.B4, 303, 1.5, 55],
    [PHRYGIAN.A4, 305, 1, 50],
    [PHRYGIAN.G4, 307, 1.5, 50],
    [PHRYGIAN.F4, 309, 2, 55],  // Phrygian tension
    [PHRYGIAN.E4, 312, 6, 45, 'tenuto'],  // Long resolution
  ];
  for (const [pitch, beat, dur, vel, art] of pianoMelody) {
    allNotes.piano.push(n(pitch, beat, dur, vel, T.piano, art || 'legato'));
  }

  // Bells — distant sparkle
  const bellBreak = [
    [PHRYGIAN.E6, 261, 4, 35], [PHRYGIAN.B5, 269, 3, 30],
    [PHRYGIAN.G5, 277, 4, 25], [PHRYGIAN.E5, 285, 3, 30],
    [PHRYGIAN.B5, 297, 4, 25], [PHRYGIAN.E5, 309, 6, 20],
  ];
  for (const [pitch, beat, dur, vel] of bellBreak) {
    allNotes.bells.push(n(pitch, beat, dur, vel, T.bells, 'ghost'));
  }
}

// ── Section 6: Mycelial Network — Build (321-384) ─────────────
// The underground network activates. Snare roll building tension.
// Everything prepares for the DROP.
console.log('  Sec 6: Mycelial Network (321-384) — BUILD');
{
  // Kick returns
  allNotes.drums.push(...psyKick(321, 64, T.drums, 105));

  // Bass returns, dark and filtered (filter automation will open it)
  allNotes.bass.push(...psyBass(321, 64, PHRYGIAN.E2, T.bass, {
    velFirst: 65, velMid: 78, velLast: 75, variation: 'none',
  }));

  // Snare roll building over last 32 beats
  allNotes.drums.push(...psySnareRoll(353, 32, T.drums));

  // Hi-hat returns gradually — 8th notes first, then 16ths
  allNotes.drums.push(...psyHiHat(337, 16, T.drums, { open: false, sixteenths: false }));
  // Add just beat-level hi-hats for first 16 beats
  for (let beat = 337; beat < 353; beat++) {
    allNotes.drums.push(n(CLOSED_HH, beat, 0.15, 70, T.drums));
  }
  allNotes.drums.push(...psyHiHat(353, 32, T.drums, { open: false, sixteenths: true }));

  // Pad — building tension, Em drone
  allNotes.pad.push(
    ...([PHRYGIAN.E3, PHRYGIAN.B3, PHRYGIAN.E4].map(p =>
      n(p, 321, 64, 55, T.pad, 'tenuto')
    ))
  );

  // Synth — rising Phrygian arpeggio pattern, accelerating
  const riserPitches = [
    PHRYGIAN.E4, PHRYGIAN.F4, PHRYGIAN.G4, PHRYGIAN.A4,
    PHRYGIAN.B4, PHRYGIAN.C5, PHRYGIAN.D5, PHRYGIAN.E5,
  ];
  // Slow arpeggios (half notes) → fast arpeggios (16ths)
  let rBeat = 321;
  // Phase 1: quarter notes (bars 1-8)
  for (let rep = 0; rep < 4; rep++) {
    for (let i = 0; i < 8 && rBeat < 353; i++) {
      allNotes.synth.push(n(riserPitches[i], rBeat, 0.8, 55 + rep * 5, T.synth, 'staccato'));
      rBeat += 1;
    }
  }
  // Phase 2: 8th notes (bars 9-12)
  for (let rep = 0; rep < 4; rep++) {
    for (let i = 0; i < 8 && rBeat < 369; i++) {
      allNotes.synth.push(n(riserPitches[i], rBeat, 0.4, 70 + rep * 5, T.synth, 'staccato'));
      rBeat += 0.5;
    }
  }
  // Phase 3: 16th notes (bars 13-16) — maximum tension
  for (let rep = 0; rep < 4; rep++) {
    for (let i = 0; i < 8 && rBeat < 385; i++) {
      allNotes.synth.push(n(riserPitches[i], rBeat, 0.2, 85 + rep * 3, T.synth, 'accent'));
      rBeat += 0.25;
    }
  }

  // Crash at the very end (anticipating the drop)
  allNotes.drums.push(n(CRASH, 384.5, 2, 110, T.drums, 'accent'));
}

// ── Section 7: Fruiting Body — THE DROP (385-512) ─────────────
// EVERYTHING. Maximum density. The mushroom at full glory.
// This is 128 beats (32 bars) of peak psytrance energy.
console.log('  Sec 7: Fruiting Body (385-512) — THE DROP!');
{
  // Crash on the 1
  allNotes.drums.push(n(CRASH, 385, 2, 115, T.drums, 'accent'));

  // Full drum pattern
  allNotes.drums.push(...psyKick(385, 128, T.drums, 112));
  allNotes.drums.push(...psyClap(385, 128, T.drums, 95));
  allNotes.drums.push(...psyHiHat(385, 128, T.drums, { open: true, sixteenths: true }));

  // Ride accent every 2 beats for extra energy
  for (let beat = 385; beat < 513; beat += 2) {
    allNotes.drums.push(n(RIDE, beat, 0.5, 60, T.drums));
  }

  // Bass — MAXIMUM ENERGY, octave bounce variation
  allNotes.bass.push(...psyBass(385, 128, PHRYGIAN.E2, T.bass, {
    velFirst: 80, velMid: 100, velLast: 95, variation: 'octave-bounce',
  }));

  // Acid lead — Pattern D (Phrygian Dominant — the exotic peak!)
  // First 64 beats: Pattern C (Phrygian descent)
  allNotes.lead.push(...acidLine(385, 16, T.lead, {
    mode: 'phrygian', octave: 4, intensity: 0.8, pattern: 'c',
  }));
  // Next 64 beats: Pattern D (Phrygian Dominant — augmented 2nds!)
  allNotes.lead.push(...acidLine(449, 16, T.lead, {
    mode: 'phrygian-dominant', octave: 4, intensity: 1.0, pattern: 'd',
  }));

  // Synth — i → bII Phrygian cadence cycling, thick texture
  const dropHarmony = [
    { chord: 'i',  startBeat: 385, duration: 16 },
    { chord: { root: 'F', quality: 'major' }, startBeat: 401, duration: 16 },
    { chord: 'i',  startBeat: 417, duration: 16 },
    { chord: { root: 'F', quality: 'major' }, startBeat: 433, duration: 16 },
    { chord: 'i',  startBeat: 449, duration: 16 },
    { chord: { root: 'D', quality: 'major' }, startBeat: 465, duration: 16 }, // bVII for variety
    { chord: { root: 'C', quality: 'major' }, startBeat: 481, duration: 16 }, // bVI
    { chord: { root: 'F', quality: 'major' }, startBeat: 497, duration: 16 }, // bII cadence
  ];
  const dropTexture = generateTexture(KEY, dropHarmony, {
    type: 'shimmer', startBeat: 385, beats: 128, octave: 4, density: 0.7,
  });
  allNotes.synth.push(...toNotes(dropTexture, T.synth, 1.0));

  // Pluck — aggressive Phrygian ostinato
  const pluckDrop = [
    PHRYGIAN.E5, PHRYGIAN.E5, PHRYGIAN.F5, PHRYGIAN.E5,
    PHRYGIAN.E5, PHRYGIAN.D5, PHRYGIAN.E5, PHRYGIAN.F5,
  ];
  for (let bar = 0; bar < 32; bar++) {
    const barStart = 385 + bar * 4;
    for (let i = 0; i < 8; i++) {
      allNotes.pluck.push(n(pluckDrop[i], barStart + i * 0.5, 0.3, 75 + (i % 3) * 8, T.pluck, 'accent'));
    }
  }

  // Pad — sustained power beneath everything
  for (let b = 385; b < 513; b += 32) {
    allNotes.pad.push(
      n(PHRYGIAN.E3, b, 32, 50, T.pad, 'legato'),
      n(PHRYGIAN.B3, b, 32, 45, T.pad, 'legato'),
    );
  }

  // Bells — high sparkle accents at phrase boundaries
  for (let b = 385; b < 513; b += 16) {
    allNotes.bells.push(n(PHRYGIAN.E6, b, 2, 55, T.bells));
    allNotes.bells.push(n(PHRYGIAN.B5, b + 8, 2, 50, T.bells));
  }
}

// ── Section 8: Canopy — Breakdown 2 (513-576) ─────────────────
// The view from above the canopy. Emotional release.
console.log('  Sec 8: Canopy (513-576) — breakdown 2');
{
  // NO kick, NO bass again

  // Pad — wider, more emotional chords
  // i → bVI → bVII → V (hint of harmonic minor for the V)
  const canopyChords = [
    [[PHRYGIAN.E3, PHRYGIAN.G3, PHRYGIAN.B3, PHRYGIAN.E4], 513, 16],  // Em
    [[PHRYGIAN.C4, PHRYGIAN.E4, PHRYGIAN.G4, PHRYGIAN.C5], 529, 16],  // C
    [[PHRYGIAN.D4, 66, PHRYGIAN.A4, PHRYGIAN.D5],           545, 16],  // D
    [[PHRYGIAN.E3, PHRYGIAN.G3, PHRYGIAN.B3, PHRYGIAN.E4], 561, 16],  // Em
  ];
  for (const [pitches, start, dur] of canopyChords) {
    for (const p of pitches) {
      allNotes.pad.push(n(p, start, dur, 55, T.pad, 'legato'));
    }
  }

  // Bells — descending Phrygian cascade (the "spore" motif)
  const bellCascade = [
    PHRYGIAN.E6, PHRYGIAN.D6, PHRYGIAN.C6, PHRYGIAN.B5,
    PHRYGIAN.A5, PHRYGIAN.G5, PHRYGIAN.F5, PHRYGIAN.E5,
  ];
  for (let rep = 0; rep < 4; rep++) {
    const repStart = 513 + rep * 16;
    for (let i = 0; i < bellCascade.length; i++) {
      allNotes.bells.push(n(bellCascade[i], repStart + i * 1.5, 2, 40 + i * 3, T.bells, 'ghost'));
    }
  }

  // Piano — reflective Phrygian melody
  const pianoCanopy = [
    [PHRYGIAN.E5, 517, 1.5, 55], [PHRYGIAN.F5, 519, 1, 50],
    [PHRYGIAN.E5, 521, 2, 55],   [PHRYGIAN.D5, 524, 1, 50],
    [PHRYGIAN.C5, 526, 1.5, 50], [PHRYGIAN.B4, 528, 2, 45],
    [PHRYGIAN.A4, 531, 1, 45],   [PHRYGIAN.G4, 533, 1.5, 40],
    [PHRYGIAN.F4, 535, 2, 50],   // Phrygian b2 — tension
    [PHRYGIAN.E4, 538, 4, 45],   // Resolution

    [PHRYGIAN.B4, 545, 1, 50],   [PHRYGIAN.C5, 547, 1.5, 50],
    [PHRYGIAN.D5, 549, 1, 50],   [PHRYGIAN.E5, 551, 3, 55],
    [PHRYGIAN.D5, 555, 1, 50],   [PHRYGIAN.C5, 557, 1.5, 45],
    [PHRYGIAN.B4, 559, 1, 45],   [PHRYGIAN.A4, 561, 2, 40],
    [PHRYGIAN.G4, 564, 1.5, 40], [PHRYGIAN.F4, 566, 2, 45],
    [PHRYGIAN.E4, 569, 6, 40, 'tenuto'],
  ];
  for (const [pitch, beat, dur, vel, art] of pianoCanopy) {
    allNotes.piano.push(n(pitch, beat, dur, vel, T.piano, art || 'legato'));
  }
}

// ── Section 9: Dispersal — Outro (577-640) ────────────────────
// Spores drift away. Mirror of the intro. Elements strip away.
console.log('  Sec 9: Dispersal (577-640) — outro');
{
  // Kick returns, gradually fading
  allNotes.drums.push(...psyKick(577, 32, T.drums, 100));
  allNotes.drums.push(...psyKick(609, 16, T.drums, 90));
  // Last 16 beats: kick alone, fading
  allNotes.drums.push(...psyKick(625, 16, T.drums, 75));

  // Bass — first 32 beats only, then drops out
  allNotes.bass.push(...psyBass(577, 32, PHRYGIAN.E2, T.bass, {
    velFirst: 65, velMid: 78, velLast: 75, variation: 'none',
  }));

  // Hi-hat — first 32 beats only
  allNotes.drums.push(...psyHiHat(577, 32, T.drums, { open: false, sixteenths: true }));

  // Pluck — fading pattern, first 32 beats
  const pluckOutro = [PHRYGIAN.E4, PHRYGIAN.F4, PHRYGIAN.E4, PHRYGIAN.D4];
  for (let bar = 0; bar < 8; bar++) {
    const barStart = 577 + bar * 4;
    for (let i = 0; i < 4; i++) {
      allNotes.pluck.push(n(pluckOutro[i], barStart + i, 0.7, 50 - bar * 3, T.pluck));
    }
  }

  // Pad — long sustain, fading out
  allNotes.pad.push(
    n(PHRYGIAN.E3, 577, 64, 40, T.pad, 'ghost'),
    n(PHRYGIAN.B3, 577, 48, 35, T.pad, 'ghost'),
  );

  // Bells — final distant sparkles
  allNotes.bells.push(
    n(PHRYGIAN.E6, 585, 4, 25, T.bells, 'ghost'),
    n(PHRYGIAN.B5, 601, 4, 20, T.bells, 'ghost'),
    n(PHRYGIAN.E5, 617, 8, 15, T.bells, 'ghost'),
  );
}

// ═══════════════════════════════════════════════════════════════
// TRACK ASSEMBLY
// ═══════════════════════════════════════════════════════════════

const tracks = [
  {
    id: T.bass, name: 'Mycelial Bass', instrument: 'bass',
    notes: allNotes.bass, muted: false, volume: 0.85,
    expression: { grooveTemplate: 'push', phraseShaping: false, dynamicSynthesis: true },
  },
  {
    id: T.drums, name: 'Four on the Floor', instrument: 'drums',
    notes: allNotes.drums, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.lead, name: 'Acid Mycelium', instrument: 'lead',
    notes: allNotes.lead, muted: false, volume: 0.75,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.pad, name: 'Spore Cloud', instrument: 'pad',
    notes: allNotes.pad, muted: false, volume: 0.65,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.synth, name: 'Neural Network', instrument: 'synth',
    notes: allNotes.synth, muted: false, volume: 0.7,
    expression: { grooveTemplate: 'push', phraseShaping: false, dynamicSynthesis: true },
  },
  {
    id: T.pluck, name: 'Phrygian Pulse', instrument: 'pluck',
    notes: allNotes.pluck, muted: false, volume: 0.6,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.bells, name: 'Cosmic Dust', instrument: 'bells',
    notes: allNotes.bells, muted: false, volume: 0.5,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: true },
  },
  {
    id: T.piano, name: 'Consciousness', instrument: 'piano',
    notes: allNotes.piano, muted: false, volume: 0.7,
    expression: { grooveTemplate: 'rubato', phraseShaping: true, dynamicSynthesis: true },
  },
];

// ═══════════════════════════════════════════════════════════════
// SECTIONS
// ═══════════════════════════════════════════════════════════════

const sections = [
  { id: 'sec-void',           name: 'Void',              type: 'intro',     startBeat: 1,   endBeat: 65,  energyLevel: 0.05, visualMode: 'reaction-diffusion', visualTheme: 'midnight' },
  { id: 'sec-germination',    name: 'Germination',       type: 'verse',     startBeat: 65,  endBeat: 129, energyLevel: 0.2,  visualMode: 'reaction-diffusion', visualTheme: 'forest-night', transitionIn: 'crossfade' },
  { id: 'sec-mycelium',       name: 'Mycelium',          type: 'verse',     startBeat: 129, endBeat: 193, energyLevel: 0.4,  visualMode: 'voronoi',            visualTheme: 'forest-night', transitionIn: 'crossfade' },
  { id: 'sec-first-fruiting', name: 'First Fruiting',    type: 'buildup',   startBeat: 193, endBeat: 257, energyLevel: 0.6,  visualMode: 'flow-field',         visualTheme: 'aurora',       transitionIn: 'zoom-punch' },
  { id: 'sec-spore-release',  name: 'Spore Release',     type: 'breakdown', startBeat: 257, endBeat: 321, energyLevel: 0.15, visualMode: 'domain-warp',        visualTheme: 'cosmic',       transitionIn: 'hard-cut' },
  { id: 'sec-network',        name: 'Mycelial Network',  type: 'buildup',   startBeat: 321, endBeat: 385, energyLevel: 0.4,  visualMode: 'domain-warp',        visualTheme: 'aurora',       transitionIn: 'crossfade' },
  { id: 'sec-fruiting-body',  name: 'Fruiting Body',     type: 'drop',      startBeat: 385, endBeat: 513, energyLevel: 0.95, visualMode: 'kaleidoscope',       visualTheme: 'neon-electric', transitionIn: 'flash-white' },
  { id: 'sec-canopy',         name: 'Canopy',            type: 'breakdown', startBeat: 513, endBeat: 577, energyLevel: 0.25, visualMode: 'julia',              visualTheme: 'cosmic',       transitionIn: 'bloom-burst' },
  { id: 'sec-dispersal',      name: 'Dispersal',         type: 'outro',     startBeat: 577, endBeat: 641, energyLevel: 0.1,  visualMode: 'reaction-diffusion', visualTheme: 'midnight',     transitionIn: 'pull-back' },
];

// ═══════════════════════════════════════════════════════════════
// BLUEPRINT
// ═══════════════════════════════════════════════════════════════

const harmonicRhythm = [
  { chord: 'i', startBeat: 1, duration: 128 },     // Intro: pure Em drone
  { chord: 'i', startBeat: 129, duration: 64 },    // Mycelium
  { chord: 'i', startBeat: 193, duration: 16 },    // First fruiting i
  { chord: { root: 'F', quality: 'major' }, startBeat: 209, duration: 16 }, // bII
  { chord: 'i', startBeat: 225, duration: 16 },
  { chord: { root: 'F', quality: 'major' }, startBeat: 241, duration: 16 },
  // Breakdown
  { chord: 'i',   startBeat: 257, duration: 16 },
  { chord: { root: 'C', quality: 'major' }, startBeat: 273, duration: 16 }, // bVI
  { chord: { root: 'D', quality: 'major' }, startBeat: 289, duration: 16 }, // bVII
  { chord: 'i',   startBeat: 305, duration: 16 },
  // Build
  { chord: 'i', startBeat: 321, duration: 64 },
  // Drop
  { chord: 'i', startBeat: 385, duration: 16 },
  { chord: { root: 'F', quality: 'major' }, startBeat: 401, duration: 16 },
  { chord: 'i', startBeat: 417, duration: 16 },
  { chord: { root: 'F', quality: 'major' }, startBeat: 433, duration: 16 },
  { chord: 'i', startBeat: 449, duration: 16 },
  { chord: { root: 'D', quality: 'major' }, startBeat: 465, duration: 16 },
  { chord: { root: 'C', quality: 'major' }, startBeat: 481, duration: 16 },
  { chord: { root: 'F', quality: 'major' }, startBeat: 497, duration: 16 },
  // Breakdown 2
  { chord: 'i', startBeat: 513, duration: 16 },
  { chord: { root: 'C', quality: 'major' }, startBeat: 529, duration: 16 },
  { chord: { root: 'D', quality: 'major' }, startBeat: 545, duration: 16 },
  { chord: 'i', startBeat: 561, duration: 16 },
  // Outro
  { chord: 'i', startBeat: 577, duration: 64 },
];

const energyCurve = [
  { beat: 1,   energy: 0.0,  curve: 'linear' },
  { beat: 33,  energy: 0.05, curve: 'smooth' },
  { beat: 65,  energy: 0.15, curve: 'smooth' },
  { beat: 97,  energy: 0.25, curve: 'smooth' },
  { beat: 129, energy: 0.35, curve: 'smooth' },
  { beat: 161, energy: 0.45, curve: 'smooth' },
  { beat: 193, energy: 0.55, curve: 'smooth' },
  { beat: 225, energy: 0.65, curve: 'exponential' },
  { beat: 257, energy: 0.15, curve: 'step' },       // Breakdown! Energy drops
  { beat: 289, energy: 0.1,  curve: 'smooth' },
  { beat: 321, energy: 0.2,  curve: 'smooth' },
  { beat: 353, energy: 0.45, curve: 'exponential' },
  { beat: 384, energy: 0.8,  curve: 'exponential' }, // Just before the drop
  { beat: 385, energy: 0.85, curve: 'step' },        // THE DROP
  { beat: 417, energy: 0.9,  curve: 'smooth' },
  { beat: 449, energy: 0.95, curve: 'smooth' },      // Phrygian Dominant peak
  { beat: 481, energy: 1.0,  curve: 'smooth' },      // Maximum
  { beat: 513, energy: 0.25, curve: 'step' },         // Breakdown 2
  { beat: 545, energy: 0.2,  curve: 'smooth' },
  { beat: 577, energy: 0.15, curve: 'smooth' },
  { beat: 609, energy: 0.08, curve: 'smooth' },
  { beat: 640, energy: 0.0,  curve: 'smooth' },
];

const motifs = [
  {
    id: 'motif-phrygian-cadence',
    name: 'Phrygian Cadence',
    intervals: [0, 1, 0, -2, 0, 3, 1, 0],   // E F E D E G F E
    rhythm: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    character: 'the Phrygian b2 cadence — tension and resolution',
  },
  {
    id: 'motif-spore-cascade',
    name: 'Spore Cascade',
    intervals: [12, 10, 8, 7, 5, 3, 1, 0],  // Descending Phrygian from octave
    rhythm: [0.25, 0.25, 0.25, 0.25, 0.5, 0.5, 0.5, 1],
    character: 'falling spores — from octave to root',
  },
  {
    id: 'motif-octave-squelch',
    name: 'Octave Squelch',
    intervals: [0, 12, 0, 1, 0, 7, 12, 0],  // E E5 E F E B E5 E
    rhythm: [0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
    character: 'the acid squelch — octave jumps with Phrygian color',
  },
];

const arrangement = [
  { startBeat: 1,   endBeat: 65,  instruments: ['drums'],                                   density: 'sparse',   dynamic: 'pp' },
  { startBeat: 65,  endBeat: 129, instruments: ['drums', 'bass', 'pluck'],                  density: 'sparse',   dynamic: 'p' },
  { startBeat: 129, endBeat: 193, instruments: ['drums', 'bass', 'lead', 'synth', 'pluck'], density: 'moderate', dynamic: 'mf' },
  { startBeat: 193, endBeat: 257, instruments: ['drums', 'bass', 'lead', 'synth', 'pluck'], density: 'dense',    dynamic: 'f' },
  { startBeat: 257, endBeat: 321, instruments: ['pad', 'piano', 'bells'],                   density: 'sparse',   dynamic: 'p' },
  { startBeat: 321, endBeat: 385, instruments: ['drums', 'bass', 'pad', 'synth'],           density: 'moderate', dynamic: 'mf' },
  { startBeat: 385, endBeat: 513, instruments: ['drums', 'bass', 'lead', 'synth', 'pluck', 'pad', 'bells'], density: 'tutti', dynamic: 'ff' },
  { startBeat: 513, endBeat: 577, instruments: ['pad', 'bells', 'piano'],                   density: 'sparse',   dynamic: 'p' },
  { startBeat: 577, endBeat: 641, instruments: ['drums', 'bass', 'pad', 'pluck', 'bells'],  density: 'sparse',   dynamic: 'pp' },
];

const visualNarrative = [
  { startBeat: 1,   endBeat: 129, mode: 'reaction-diffusion', theme: 'midnight' },
  { startBeat: 129, endBeat: 193, mode: 'voronoi',            theme: 'forest-night' },
  { startBeat: 193, endBeat: 257, mode: 'flow-field',         theme: 'aurora' },
  { startBeat: 257, endBeat: 385, mode: 'domain-warp',        theme: 'cosmic' },
  { startBeat: 385, endBeat: 513, mode: 'kaleidoscope',       theme: 'neon-electric' },
  { startBeat: 513, endBeat: 577, mode: 'julia',              theme: 'cosmic' },
  { startBeat: 577, endBeat: 641, mode: 'reaction-diffusion', theme: 'midnight' },
];

const phrases = [
  { id: 'phrase-void',         startBeat: 1,   endBeat: 64,  intent: 'mysterious',     tensionArc: [0.0, 0.1] },
  { id: 'phrase-germination',  startBeat: 65,  endBeat: 128, intent: 'building',       tensionArc: [0.1, 0.25] },
  { id: 'phrase-mycelium',     startBeat: 129, endBeat: 192, intent: 'building',       tensionArc: [0.25, 0.45] },
  { id: 'phrase-fruiting',     startBeat: 193, endBeat: 256, intent: 'urgent',         tensionArc: [0.45, 0.7] },
  { id: 'phrase-release',      startBeat: 257, endBeat: 320, intent: 'contemplative',  tensionArc: [0.3, 0.1], breathAfter: 0 },
  { id: 'phrase-network',      startBeat: 321, endBeat: 384, intent: 'building',       tensionArc: [0.2, 0.8] },
  { id: 'phrase-drop-1',       startBeat: 385, endBeat: 448, intent: 'ecstatic',       tensionArc: [0.8, 0.9] },
  { id: 'phrase-drop-2',       startBeat: 449, endBeat: 512, intent: 'triumphant',     tensionArc: [0.9, 1.0] },
  { id: 'phrase-canopy',       startBeat: 513, endBeat: 576, intent: 'serene',         tensionArc: [0.3, 0.1], breathAfter: 2 },
  { id: 'phrase-dispersal',    startBeat: 577, endBeat: 640, intent: 'contemplative',  tensionArc: [0.15, 0.0] },
];

const blueprint = {
  id: 'bp-spore',
  description: 'A spore germinating through mycelial networks, fruiting into cosmic mandala structures, and releasing new spores into the void.',
  genre: 'progressive-goa-trance',
  mood: 'psychedelic-transcendent',
  harmonicRhythm,
  energyCurve,
  motifs,
  arrangement,
  visualNarrative,
  phrases,
};

// ═══════════════════════════════════════════════════════════════
// AUTOMATION — the soul of psytrance
// ═══════════════════════════════════════════════════════════════

const automation = [
  // Bass filter — THE psytrance squelch
  {
    id: 'auto-bass-filter',
    trackId: T.bass,
    param: 'filterCutoff',
    points: [
      { beat: 33,  value: 400,   curve: 'exponential' },   // Dark, muffled intro
      { beat: 97,  value: 1200,  curve: 'exponential' },   // Opening
      { beat: 129, value: 2500,  curve: 'exponential' },   // Mycelium
      { beat: 193, value: 5000,  curve: 'exponential' },   // First fruiting
      { beat: 257, value: 400,   curve: 'step' },          // Breakdown drop
      { beat: 321, value: 500,   curve: 'exponential' },   // Build starts dark
      { beat: 384, value: 12000, curve: 'exponential' },   // RISER to drop!
      { beat: 385, value: 3000,  curve: 'step' },          // Drop resets
      { beat: 449, value: 8000,  curve: 'exponential' },   // Peak opens
      { beat: 481, value: 14000, curve: 'exponential' },   // Maximum
      { beat: 513, value: 400,   curve: 'step' },          // Breakdown 2
      { beat: 577, value: 2000,  curve: 'exponential' },   // Outro
      { beat: 625, value: 500,   curve: 'exponential' },   // Fading
    ],
  },

  // Lead filter — acid squelch
  {
    id: 'auto-lead-filter',
    trackId: T.lead,
    param: 'filterCutoff',
    points: [
      { beat: 129, value: 2000,  curve: 'exponential' },
      { beat: 193, value: 6000,  curve: 'exponential' },
      { beat: 385, value: 4000,  curve: 'exponential' },
      { beat: 449, value: 12000, curve: 'exponential' },   // Phrygian Dominant = filter WIDE OPEN
      { beat: 481, value: 16000, curve: 'exponential' },
    ],
  },

  // Lead distortion — dirty at peak
  {
    id: 'auto-lead-distortion',
    trackId: T.lead,
    param: 'distortion',
    points: [
      { beat: 129, value: 0.1,  curve: 'linear' },
      { beat: 193, value: 0.2,  curve: 'linear' },
      { beat: 385, value: 0.3,  curve: 'linear' },
      { beat: 449, value: 0.5,  curve: 'linear' },     // Dirty!
    ],
  },

  // Lead delay — dub echoes
  {
    id: 'auto-lead-delay',
    trackId: T.lead,
    param: 'delayWet',
    points: [
      { beat: 129, value: 0.15, curve: 'smooth' },
      { beat: 193, value: 0.25, curve: 'smooth' },
      { beat: 385, value: 0.2,  curve: 'smooth' },
      { beat: 449, value: 0.35, curve: 'smooth' },
    ],
  },

  // Synth filter — riser in build section
  {
    id: 'auto-synth-filter',
    trackId: T.synth,
    param: 'filterCutoff',
    points: [
      { beat: 129, value: 2000,  curve: 'exponential' },
      { beat: 193, value: 5000,  curve: 'exponential' },
      { beat: 321, value: 500,   curve: 'exponential' },   // Build starts DARK
      { beat: 384, value: 18000, curve: 'exponential' },   // RISER! Maximum sweep
      { beat: 385, value: 6000,  curve: 'step' },          // Drop
      { beat: 449, value: 12000, curve: 'exponential' },
    ],
  },

  // Pad reverb — spacious
  {
    id: 'auto-pad-reverb',
    trackId: T.pad,
    param: 'reverbWet',
    points: [
      { beat: 257, value: 0.8, curve: 'smooth' },   // Breakdown = cavernous
      { beat: 385, value: 0.4, curve: 'smooth' },   // Drop = tighter
      { beat: 513, value: 0.85, curve: 'smooth' },  // Breakdown 2
      { beat: 577, value: 0.9, curve: 'smooth' },   // Outro = infinite
    ],
  },

  // Pluck filter
  {
    id: 'auto-pluck-filter',
    trackId: T.pluck,
    param: 'filterCutoff',
    points: [
      { beat: 65,  value: 3000,  curve: 'exponential' },
      { beat: 193, value: 8000,  curve: 'exponential' },
      { beat: 385, value: 6000,  curve: 'exponential' },
      { beat: 449, value: 14000, curve: 'exponential' },
    ],
  },

  // Piano reverb — breakdown atmosphere
  {
    id: 'auto-piano-reverb',
    trackId: T.piano,
    param: 'reverbWet',
    points: [
      { beat: 257, value: 0.7, curve: 'smooth' },
      { beat: 513, value: 0.75, curve: 'smooth' },
    ],
  },

  // Bells reverb
  {
    id: 'auto-bells-reverb',
    trackId: T.bells,
    param: 'reverbWet',
    points: [
      { beat: 257, value: 0.8, curve: 'smooth' },
      { beat: 385, value: 0.4, curve: 'smooth' },
      { beat: 513, value: 0.85, curve: 'smooth' },
      { beat: 577, value: 0.9, curve: 'smooth' },
    ],
  },

  // Drums volume shape
  {
    id: 'auto-drums-vol',
    trackId: T.drums,
    param: 'volume',
    points: [
      { beat: 1,   value: 0.6,  curve: 'smooth' },
      { beat: 65,  value: 0.7,  curve: 'smooth' },
      { beat: 193, value: 0.8,  curve: 'smooth' },
      { beat: 257, value: 0.0,  curve: 'step' },    // Breakdown — silence
      { beat: 321, value: 0.5,  curve: 'smooth' },  // Build — returns
      { beat: 385, value: 0.85, curve: 'step' },    // DROP!
      { beat: 513, value: 0.0,  curve: 'step' },    // Breakdown 2
      { beat: 577, value: 0.65, curve: 'smooth' },  // Outro
      { beat: 625, value: 0.4,  curve: 'smooth' },
      { beat: 640, value: 0.0,  curve: 'smooth' },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════
// VISUALS — Avatars & Fractal Influences
// ═══════════════════════════════════════════════════════════════

const avatars = [
  { trackId: T.bass,  preset: 'concentric-rings',  position: { x: 0.5, y: 0.7 },  scale: 1.2, hueShift: 200, animation: 'pulse' },
  { trackId: T.drums, preset: 'geometric-flames',  position: { x: 0.2, y: 0.6 },  scale: 1.0, hueShift: 15,  animation: 'pulse' },
  { trackId: T.lead,  preset: 'sri-yantra',        position: { x: 0.5, y: 0.3 },  scale: 1.3, hueShift: 120, animation: 'breathe' },
  { trackId: T.pad,   preset: 'nebula-cloud',      position: { x: 0.5, y: 0.8 },  scale: 1.4, hueShift: 280, animation: 'float' },
  { trackId: T.synth, preset: 'circuit-board',     position: { x: 0.7, y: 0.4 },  scale: 1.0, hueShift: 160, animation: 'spin' },
  { trackId: T.pluck, preset: 'tessellation',      position: { x: 0.3, y: 0.4 },  scale: 0.8, hueShift: 90,  animation: 'none' },
  { trackId: T.bells, preset: 'snowflake',         position: { x: 0.6, y: 0.2 },  scale: 0.7, hueShift: 190, animation: 'float' },
  { trackId: T.piano, preset: 'yantra',            position: { x: 0.4, y: 0.2 },  scale: 0.9, hueShift: 45,  animation: 'breathe' },
];

const fractalInfluences = [
  { trackId: T.bass,  juliaCOffset: [0, -0.1],    colorShiftOffset: 0.05, zoomFactor: 0.95, intensity: 0.7 },
  { trackId: T.drums, juliaCOffset: [0.01, 0.01], colorShiftOffset: 0.25, zoomFactor: 1.0,  intensity: 0.6 },
  { trackId: T.lead,  juliaCOffset: [-0.06, 0.06],colorShiftOffset: 0.18, zoomFactor: 1.0,  intensity: 0.8 },
  { trackId: T.pad,   juliaCOffset: [0, 0.03],    colorShiftOffset: 0.02, zoomFactor: 1.0,  intensity: 0.3 },
  { trackId: T.synth, juliaCOffset: [0.04, 0.03], colorShiftOffset: 0.12, zoomFactor: 1.02, intensity: 0.5 },
  { trackId: T.pluck, juliaCOffset: [0.02, -0.02],colorShiftOffset: 0.08, zoomFactor: 1.0,  intensity: 0.4 },
  { trackId: T.bells, juliaCOffset: [0.02, 0.02], colorShiftOffset: 0.06, zoomFactor: 1.0,  intensity: 0.3 },
  { trackId: T.piano, juliaCOffset: [-0.03, 0.04],colorShiftOffset: 0.1,  zoomFactor: 1.0,  intensity: 0.5 },
];

// ═══════════════════════════════════════════════════════════════
// CAMERA PATH
// ═══════════════════════════════════════════════════════════════

const cameraPath = {
  id: 'camera-spore',
  keyframes: [
    { beat: 1,   center: [0, 0],        zoom: 0.6,   curve: 'smooth' },
    { beat: 65,  center: [0.05, 0.02],  zoom: 0.4,   curve: 'smooth' },
    { beat: 129, center: [0.1, -0.05],  zoom: 0.25,  curve: 'smooth' },
    { beat: 193, center: [-0.1, 0.1],   zoom: 0.12,  curve: 'smooth' },
    { beat: 257, center: [0, 0],        zoom: 0.5,   curve: 'step' },    // Breakdown pulls back
    { beat: 321, center: [0.05, 0.05],  zoom: 0.3,   curve: 'smooth' },
    { beat: 385, center: [-0.15, 0.08], zoom: 0.05,  curve: 'exponential' }, // DROP: deep dive!
    { beat: 449, center: [0.1, -0.1],   zoom: 0.02,  curve: 'smooth' },     // Deepest zoom
    { beat: 513, center: [0, 0],        zoom: 0.4,   curve: 'step' },        // Breakdown 2
    { beat: 577, center: [0, 0],        zoom: 0.5,   curve: 'smooth' },
    { beat: 640, center: [0, 0],        zoom: 0.8,   curve: 'smooth' },      // Wide at end
  ],
  loopMode: 'none',
  audioModulation: {
    bassSway: 0.4,       // Strong bass sway for psytrance
    centroidDrift: 0.15,
    beatPulseZoom: 0.3,  // Strong beat-synchronized zoom pulse
  },
};

// Dual-layer for the drop section
const layerSetup = {
  layers: [
    { mode: 'kaleidoscope', opacity: 1.0, blendMode: 'screen' },
    { mode: 'flow-field', opacity: 0.35, blendMode: 'additive' },
  ],
  transitionBeats: 4,
};

// ═══════════════════════════════════════════════════════════════
// COMPOSE
// ═══════════════════════════════════════════════════════════════

const composition = {
  metadata: {
    title: 'Spore',
    tempo: TEMPO,
    key: KEY,
    timeSignature: { numerator: 4, denominator: 4 },
  },
  tracks,
  history: [{ timestamp: Date.now(), action: 'compose', details: 'Composed "Spore" — Progressive Goa Trance in E Phrygian' }],
  visuals: { avatars, fractalInfluences },
  automation,
  visualizationMode: 'reaction-diffusion',
  sections,
  blueprint,
  cameraPath,
  layerSetup,
};

// ── Statistics ──────────────────────────────────────────────────

let totalNotes = 0;
for (const track of tracks) {
  totalNotes += track.notes.length;
  console.log(`  ${track.name.padEnd(20)} (${track.instrument.padEnd(6)}) ${String(track.notes.length).padStart(5)} notes  groove=${track.expression?.grooveTemplate || 'none'}`);
}

const artCounts = {};
for (const track of tracks) {
  for (const note of track.notes) {
    const art = note.articulation || 'normal';
    artCounts[art] = (artCounts[art] || 0) + 1;
  }
}

console.log(`\nTotal: ${totalNotes} notes`);
console.log(`Sections: ${sections.length} (strict 32-beat multiples)`);
console.log(`Phrases: ${phrases.length}`);
console.log(`Automation: ${automation.length} lanes`);
console.log(`Camera: ${cameraPath.keyframes.length} keyframes`);
console.log('Articulations:', artCounts);

const transTypes = [...new Set(sections.filter(s => s.transitionIn).map(s => s.transitionIn))];
console.log(`Transitions: ${transTypes.join(', ')}`);

// ── Write ───────────────────────────────────────────────────────

const outPath = join(__dirname, '..', 'compositions', 'spore.json');
writeFileSync(outPath, JSON.stringify(composition, null, 2));
console.log(`\nWritten to: ${outPath}`);

const statePath = join(__dirname, '..', '.midi-fractal-state.json');
writeFileSync(statePath, JSON.stringify(composition, null, 2));
console.log(`State file updated: ${statePath}`);

console.log('\n=== Psytrance Music Theory Applied ===');
console.log('  Scale: E Phrygian (E F G A B C D) — b2 creates Eastern tension');
console.log('  Peak: E Phrygian Dominant (E F G# A B C D) — augmented 2nd for exotic sections');
console.log('  Bass: KBBB pattern — 3 offbeat 16ths per beat interlocking with kick');
console.log('  Harmony: Modal i→bII→i cadence, bVI/bVII color chords in breakdowns');
console.log('  Structure: Strict 32-beat (8-bar) units');
console.log('  Acid Lead: 4 hand-crafted patterns (classic, bounce, descent, exotic)');
console.log('  Filter: Bass cutoff 400→14000 Hz sweep, exponential curves');
console.log('  Drop: flash-white transition, beat 385, kaleidoscope mode');
