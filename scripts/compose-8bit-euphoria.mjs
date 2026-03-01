#!/usr/bin/env node
/**
 * "8-Bit Euphoria" — Modern Club Chiptune
 *
 * Concept: A euphoric, hands-in-the-air chiptune anthem designed for club play.
 * Combines NES-era melodies with modern house structure (build → drop → breakdown → mega drop).
 * The 128 BPM tempo sits at the sweet spot for dancing while retaining chiptune character.
 *
 * Tempo: 128 BPM | Key: A minor | Duration: ~3:00 (384 beats, 96 bars)
 *
 * Music theory:
 *   - A minor pentatonic (A C D E G) for melodies — the chiptune workhorse
 *   - A natural minor (A B C D E F G) for harmonic context
 *   - Modern chiptune: 5 channels (lead, synth/arp, bass, drums, bells)
 *   - Club-optimized structure with builds and drops
 *   - 4-on-floor kick pattern for danceability
 *   - Filter sweeps simulate pulse width modulation
 *   - Dry aesthetic with subtle reverb only in breakdowns
 *
 * Chord progressions:
 *   Main:      Am - F  - C  - G   (i - bVI - bIII - bVII — "Adventure")
 *   Breakdown: Dm - Am - Em - Am  (iv - i - v - i — dark tension)
 *   Drop:      Am - F  - C  - G   (same as main, full power)
 *   Outro:     Am - F  - Am - F   (oscillating, fading)
 *
 * Structure (96 bars / 384 beats):
 *   Intro       bars  1- 8  (beats   1- 32)  0.3 energy — filtered arp, sparse kick
 *   Theme A     bars  9-16  (beats  33- 64)  0.6 energy — melody enters, full beat
 *   Theme A'    bars 17-24  (beats  65- 96)  0.7 energy — melody + harmony
 *   Build 1     bars 25-32  (beats  97-128)  0.5→0.9    — rising snare, filter sweep
 *   Drop 1      bars 33-40  (beats 129-160)  0.9 energy — FULL POWER bass + melody
 *   Drop 1b     bars 41-48  (beats 161-192)  0.9 energy — variation + bells
 *   Breakdown   bars 49-56  (beats 193-224)  0.3 energy — strip to arp + pad
 *   Build 2     bars 57-64  (beats 225-256)  0.4→1.0    — BIGGER buildup
 *   Mega Drop   bars 65-72  (beats 257-288)  1.0 energy — everything, countermelody
 *   Mega Drop 2 bars 73-80  (beats 289-320)  1.0 energy — peak, octave lead
 *   Outro A     bars 81-88  (beats 321-352)  0.6 energy — melody reprise
 *   Outro B     bars 89-96  (beats 353-384)  0.3 energy — fading
 */

import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Constants ──────────────────────────────────────────────────

const KEY = { root: 'A', mode: 'minor' };
const TEMPO = 128;
const TOTAL_BEATS = 384; // 96 bars at 4 beats/bar

// MIDI pitch reference (A minor + chromatic helpers)
const P = {
  // Octave 2 (sub-bass)
  A2: 45, B2: 47, C2: 36, D2: 38, E2: 40, F2: 41, G2: 43,
  // Octave 3 (bass)
  A3: 57, B3: 59, C3: 48, D3: 50, E3: 52, F3: 53, G3: 55,
  // Octave 4 (harmony / low lead)
  A4: 69, B4: 71, C4: 60, D4: 62, E4: 64, F4: 65, G4: 67,
  // Octave 5 (lead)
  A5: 81, B5: 83, C5: 72, D5: 74, E5: 76, F5: 77, G5: 79,
  // Octave 6 (high lead)
  A6: 93, C6: 84, D6: 86, E6: 88,
};

// GM drum mapping
const KICK = 36, SNARE = 38, CLOSED_HH = 42, OPEN_HH = 46, CRASH = 49, CLAP = 39;

// ── Track IDs ──────────────────────────────────────────────────

const T = {
  lead:    'trk-8be-lead',
  synth:   'trk-8be-synth',
  bass:    'trk-8be-bass',
  drums:   'trk-8be-drums',
  bells:   'trk-8be-bells',
};

// ── Helpers ────────────────────────────────────────────────────

function n(pitch, startBeat, duration, velocity, trackId, articulation) {
  const note = { pitch, startBeat, duration, velocity, trackId };
  if (articulation && articulation !== 'normal') note.articulation = articulation;
  return note;
}

// ═══════════════════════════════════════════════════════════════
// NOTE COLLECTORS
// ═══════════════════════════════════════════════════════════════

const allNotes = {
  lead: [],
  synth: [],
  bass: [],
  drums: [],
  bells: [],
};

// ═══════════════════════════════════════════════════════════════
// DRUMS — 4-on-floor club beat with chiptune noise character
// ═══════════════════════════════════════════════════════════════

/**
 * Club-chiptune beat: 4-on-floor kick, clap on 2,4, hats on 8ths/16ths.
 * The 4-on-floor kick is essential for club play.
 */
function clubBeat(startBeat, numBars, trackId, { sixteenthHats = false, openHatOffbeat = false } = {}) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // 4-on-floor kick (the club essential)
    for (let i = 0; i < 4; i++) {
      notes.push(n(KICK, b + i, 0.25, 105, trackId));
    }
    // Clap on 2 and 4 (snappier than snare for club)
    notes.push(n(CLAP, b + 1, 0.25, 95, trackId));
    notes.push(n(CLAP, b + 3, 0.25, 95, trackId));

    if (sixteenthHats) {
      // 16th note hats for high energy sections
      for (let i = 0; i < 16; i++) {
        notes.push(n(CLOSED_HH, b + i * 0.25, 0.12, i % 4 === 0 ? 85 : i % 2 === 0 ? 75 : 60, trackId));
      }
    } else {
      // Straight 8th hi-hats with velocity alternation
      for (let i = 0; i < 8; i++) {
        notes.push(n(CLOSED_HH, b + i * 0.5, 0.15, i % 2 === 0 ? 85 : 68, trackId));
      }
    }

    if (openHatOffbeat) {
      // Open hat on offbeats for extra groove
      notes.push(n(OPEN_HH, b + 0.5, 0.2, 70, trackId));
      notes.push(n(OPEN_HH, b + 2.5, 0.2, 70, trackId));
    }
  }
  return notes;
}

/** Sparse intro beat — kick on 1 only, offbeat hats */
function sparseKick(startBeat, numBars, trackId) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    notes.push(n(KICK, b, 0.25, 95, trackId));
    notes.push(n(KICK, b + 2, 0.25, 85, trackId));
    // Offbeat hats only
    for (let i = 0; i < 4; i++) {
      notes.push(n(CLOSED_HH, b + i + 0.5, 0.15, 65, trackId));
    }
  }
  return notes;
}

/** Build-up: accelerating snare/clap roll */
function buildRoll(startBeat, numBars, trackId) {
  const notes = [];
  const totalBeats = numBars * 4;
  // Progressive snare roll: starts as quarter, speeds to 16ths
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    const progress = bar / numBars; // 0 → 1

    // Keep the kick going
    for (let i = 0; i < 4; i++) {
      notes.push(n(KICK, b + i, 0.25, 105, trackId));
    }

    if (progress < 0.25) {
      // Quarter-note claps
      for (let i = 0; i < 4; i++) {
        notes.push(n(CLAP, b + i, 0.2, 75 + Math.round(progress * 30), trackId));
      }
    } else if (progress < 0.5) {
      // 8th-note claps
      for (let i = 0; i < 8; i++) {
        notes.push(n(CLAP, b + i * 0.5, 0.18, 75 + Math.round(progress * 30), trackId));
      }
    } else if (progress < 0.75) {
      // 8th note snares (denser)
      for (let i = 0; i < 8; i++) {
        notes.push(n(SNARE, b + i * 0.5, 0.18, 80 + Math.round(progress * 25), trackId));
      }
    } else {
      // 16th-note snare roll + crash at end
      for (let i = 0; i < 16; i++) {
        notes.push(n(SNARE, b + i * 0.25, 0.12, 85 + Math.round(i * 1.5), trackId));
      }
    }
  }
  // Crash on the very last beat
  notes.push(n(CRASH, startBeat + totalBeats - 0.25, 0.5, 100, trackId));
  return notes;
}

/** Breakdown beat — no kick, just soft hats and occasional snare */
function breakdownBeat(startBeat, numBars, trackId) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Soft offbeat hats
    for (let i = 0; i < 4; i++) {
      notes.push(n(CLOSED_HH, b + i + 0.5, 0.15, 55, trackId));
    }
    // Ghost snare on 3
    if (bar % 2 === 1) {
      notes.push(n(SNARE, b + 2, 0.2, 50, trackId, 'ghost'));
    }
  }
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// BASS — heavy club sub-bass with chiptune character
// ═══════════════════════════════════════════════════════════════

/** Club bass pulse: 8th notes on the root for driving energy */
function clubBass(startBeat, numBeats, rootPitch, trackId) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    notes.push(n(rootPitch, beat, 0.35, 100, trackId));
    notes.push(n(rootPitch, beat + 0.5, 0.35, 85, trackId));
  }
  return notes;
}

/** Sidechain-style pumping bass (long note on beat, silent offbeat) */
function pumpBass(startBeat, numBeats, rootPitch, trackId) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    notes.push(n(rootPitch, beat + 0.25, 0.6, 100, trackId));
  }
  return notes;
}

/** Offbeat bass stab (for builds and breakdowns) */
function offbeatBass(startBeat, numBeats, rootPitch, trackId) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    notes.push(n(rootPitch, beat + 0.5, 0.3, 80, trackId));
  }
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// HARMONY (Synth) — Rapid arpeggiated chords, chiptune style
// ═══════════════════════════════════════════════════════════════

/** 16th-note arpeggio cycling through chord tones */
function chipArp(startBeat, numBeats, chordPitches, trackId, vel = 75) {
  const notes = [];
  const pattern = [0, 1, 2, 1]; // up-down
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    for (let i = 0; i < 4; i++) {
      notes.push(n(
        chordPitches[pattern[i]],
        beat + i * 0.25,
        0.2,
        i === 0 ? vel : vel - 12,
        trackId
      ));
    }
  }
  return notes;
}

/** Slower 8th-note arp for calmer sections */
function slowArp(startBeat, numBeats, chordPitches, trackId, vel = 70) {
  const notes = [];
  const pattern = [0, 1, 2, 1, 0, 2]; // wider pattern
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    for (let i = 0; i < 2; i++) {
      const idx = Math.floor((beat - startBeat) * 2 + i) % pattern.length;
      notes.push(n(
        chordPitches[pattern[idx]],
        beat + i * 0.5,
        0.4,
        i === 0 ? vel : vel - 8,
        trackId
      ));
    }
  }
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// CHORD DEFINITIONS — Am - F - C - G
// ═══════════════════════════════════════════════════════════════

// Main progression: Am - F - C - G (each chord = 4 beats = 1 bar)
const CHORDS_MAIN = {
  Am: { root: P.A2, bass: P.A2, arp: [P.A4, P.C5, P.E5] },
  F:  { root: P.F2, bass: P.F2, arp: [P.F4, P.A4, P.C5] },
  C:  { root: P.C3, bass: P.C3, arp: [P.C4, P.E4, P.G4] },
  G:  { root: P.G2, bass: P.G2, arp: [P.G4, P.B4, P.D5] },
};

// Breakdown: Dm - Am - Em - Am
const CHORDS_BREAK = {
  Dm: { root: P.D3, bass: P.D3, arp: [P.D4, P.F4, P.A4] },
  Am: { root: P.A2, bass: P.A2, arp: [P.A4, P.C5, P.E5] },
  Em: { root: P.E3, bass: P.E3, arp: [P.E4, P.G4, P.B4] },
};

// Chord sequence helper
function mainChordSeq() { return ['Am', 'F', 'C', 'G']; }
function breakChordSeq() { return ['Dm', 'Am', 'Em', 'Am']; }

// ═══════════════════════════════════════════════════════════════
// LEAD MELODY — The soul of the track
// ═══════════════════════════════════════════════════════════════

/**
 * Main hook: 4-bar melody in A minor pentatonic.
 * Catchy, singable, instantly memorable.
 * Designed for the "hands in the air" euphoric moment.
 *
 * Bar 1 (Am):  E5—G5—A5——G5    (ascending, establishing)
 * Bar 2 (F):   A5—G5—E5——D5    (descending answer)
 * Bar 3 (C):   E5—G5—A5——C6    (reaching up! — the euphoric leap)
 * Bar 4 (G):   A5—G5—E5——A5    (resolution, octave drop for finality)
 */
function mainHook(startBeat, trackId, octaveUp = false) {
  const o = octaveUp ? 12 : 0;
  return [
    // Bar 1: Am — rising energy
    n(P.E5+o, startBeat,       0.5,  100, trackId),
    n(P.G5+o, startBeat + 0.5, 0.5,   90, trackId),
    n(P.A5+o, startBeat + 1,   1.0,  105, trackId, 'accent'),
    n(P.G5+o, startBeat + 2,   0.5,   85, trackId),
    n(P.E5+o, startBeat + 2.5, 0.25,  80, trackId),  // grace note pickup
    n(P.G5+o, startBeat + 3,   0.75,  90, trackId),

    // Bar 2: F — descending answer
    n(P.A5+o, startBeat + 4,   0.5,  100, trackId),
    n(P.G5+o, startBeat + 4.5, 0.5,   90, trackId),
    n(P.E5+o, startBeat + 5,   1.0,   95, trackId),
    n(P.D5+o, startBeat + 6,   0.75,  85, trackId),
    // rest on beat 6.75-8 — breathing space

    // Bar 3: C — the euphoric reach
    n(P.E5+o, startBeat + 8,   0.25,  90, trackId),
    n(P.G5+o, startBeat + 8.5, 0.25,  95, trackId),
    n(P.A5+o, startBeat + 9,   0.5,  100, trackId),
    n(P.C6+o, startBeat + 10,  1.5,  115, trackId, 'accent'), // THE BIG NOTE — C6!

    // Bar 4: G — resolution
    n(P.A5+o, startBeat + 12,  0.5,   95, trackId),
    n(P.G5+o, startBeat + 12.5,0.5,   90, trackId),
    n(P.E5+o, startBeat + 13,  0.5,   85, trackId),
    n(P.D5+o, startBeat + 13.5,0.25,  80, trackId),
    n(P.A5+o, startBeat + 14,  1.5,  100, trackId), // held note — resolution
  ];
}

/**
 * Variation A: Syncopated rhythm, same contour but rhythmically displaced.
 * Bars 1-3 same melodic shape, bar 4 different ending.
 */
function hookVariation(startBeat, trackId, octaveUp = false) {
  const o = octaveUp ? 12 : 0;
  return [
    // Bar 1: Am — syncopated version
    n(P.E5+o, startBeat + 0.5, 0.5,   95, trackId),
    n(P.G5+o, startBeat + 1,   0.75,  100, trackId),
    n(P.A5+o, startBeat + 2,   0.5,  105, trackId, 'accent'),
    n(P.G5+o, startBeat + 2.75,0.5,   85, trackId),

    // Bar 2: F — descending with dotted rhythm
    n(P.A5+o, startBeat + 4,   0.75, 100, trackId),
    n(P.G5+o, startBeat + 4.75,0.25,  90, trackId),
    n(P.E5+o, startBeat + 5.5, 0.75,  90, trackId),
    n(P.C5+o, startBeat + 6.5, 1.0,   85, trackId),

    // Bar 3: C — push to climax
    n(P.D5+o, startBeat + 8,   0.5,   90, trackId),
    n(P.E5+o, startBeat + 8.5, 0.5,   95, trackId),
    n(P.G5+o, startBeat + 9,   0.5,  100, trackId),
    n(P.A5+o, startBeat + 9.5, 0.5,  105, trackId),
    n(P.C6+o, startBeat + 10,  1.5,  115, trackId, 'accent'), // still hit the peak

    // Bar 4: G — different ending: descending run
    n(P.C6+o, startBeat + 12,  0.25, 100, trackId),
    n(P.A5+o, startBeat + 12.25,0.25, 95, trackId),
    n(P.G5+o, startBeat + 12.5,0.25,  90, trackId),
    n(P.E5+o, startBeat + 12.75,0.25, 85, trackId),
    n(P.D5+o, startBeat + 13,  0.25,  80, trackId),
    n(P.C5+o, startBeat + 13.25,0.25, 78, trackId),
    n(P.A4+o, startBeat + 13.5,2.0,   90, trackId), // long resolution down low
  ];
}

/**
 * Countermelody: independent line for mega drop sections.
 * Contrary motion to the main melody — moves down when lead goes up.
 * Sits in a lower register (octave 4-5).
 */
function countermelody(startBeat, trackId) {
  return [
    // Bar 1: starts high, descends
    n(P.C5, startBeat,       0.5,  85, trackId),
    n(P.A4, startBeat + 0.5, 0.75, 80, trackId),
    n(P.G4, startBeat + 1.5, 0.5,  78, trackId),
    n(P.E4, startBeat + 2.5, 1.0,  82, trackId),

    // Bar 2: climbs back
    n(P.D4, startBeat + 4,   0.5,  80, trackId),
    n(P.E4, startBeat + 4.5, 0.5,  82, trackId),
    n(P.G4, startBeat + 5,   0.5,  85, trackId),
    n(P.A4, startBeat + 5.5, 1.0,  88, trackId),
    n(P.C5, startBeat + 7,   0.75, 82, trackId),

    // Bar 3: holds tension
    n(P.E5, startBeat + 8,   1.0,  90, trackId),
    n(P.D5, startBeat + 9,   1.0,  85, trackId),
    n(P.C5, startBeat + 10,  0.5,  80, trackId),
    n(P.A4, startBeat + 10.5,1.0,  85, trackId),

    // Bar 4: resolving descent
    n(P.G4, startBeat + 12,  0.5,  82, trackId),
    n(P.E4, startBeat + 12.5,0.5,  80, trackId),
    n(P.D4, startBeat + 13,  0.5,  78, trackId),
    n(P.A4, startBeat + 14,  1.5,  85, trackId), // resolve to root
  ];
}

/**
 * Intro riff — sparse, filtered, atmospheric.
 * Just hints at the melody to come.
 */
function introRiff(startBeat, trackId) {
  return [
    // 8 bars of sparse melodic fragments
    // Bars 1-2: just the opening interval
    n(P.E5, startBeat + 1,   0.5, 70, trackId),
    n(P.A5, startBeat + 2,   1.5, 75, trackId),

    // Bars 3-4: slightly more
    n(P.E5, startBeat + 5,   0.5, 70, trackId),
    n(P.G5, startBeat + 5.5, 0.5, 72, trackId),
    n(P.A5, startBeat + 6,   1.5, 78, trackId),

    // Bars 5-6: the hook preview
    n(P.E5, startBeat + 8,   0.5, 75, trackId),
    n(P.G5, startBeat + 8.5, 0.5, 78, trackId),
    n(P.A5, startBeat + 9,   0.5, 80, trackId),
    n(P.C6, startBeat + 10,  2.0, 85, trackId), // preview of THE note

    // Bars 7-8: descending echo
    n(P.A5, startBeat + 12,  0.5, 72, trackId),
    n(P.G5, startBeat + 12.5,0.5, 70, trackId),
    n(P.E5, startBeat + 13,  0.5, 68, trackId),
    n(P.D5, startBeat + 14,  1.5, 65, trackId),

    // Bars 9-16 (second half): repeat with slight variation
    n(P.E5, startBeat + 17,  0.5, 72, trackId),
    n(P.A5, startBeat + 18,  1.0, 78, trackId),
    n(P.G5, startBeat + 19,  0.5, 72, trackId),

    n(P.E5, startBeat + 21,  0.25, 75, trackId),
    n(P.G5, startBeat + 21.5,0.25, 78, trackId),
    n(P.A5, startBeat + 22,  0.5,  82, trackId),
    n(P.C6, startBeat + 23,  0.5,  85, trackId),
    n(P.A5, startBeat + 24,  2.0,  80, trackId),

    n(P.G5, startBeat + 26,  0.5, 72, trackId),
    n(P.E5, startBeat + 27,  0.5, 70, trackId),
    n(P.D5, startBeat + 28,  0.5, 68, trackId),
    n(P.E5, startBeat + 29,  2.5, 65, trackId), // long held note into Theme A
  ];
}

/**
 * Chromatic slide up — section transition effect
 */
function slideUp(startBeat, fromPitch, toPitch, trackId) {
  const notes = [];
  const steps = toPitch - fromPitch;
  for (let i = 0; i <= steps; i++) {
    notes.push(n(fromPitch + i, startBeat + i * 0.0625, 0.0625, 65 + Math.round(i * 25 / steps), trackId));
  }
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// COMPOSE ALL SECTIONS
// ═══════════════════════════════════════════════════════════════

// ── INTRO (beats 1-32, bars 1-8) ──────────────────────────────
// Filtered arp + sparse kick + lead fragments

// Intro arp: slow arp over the main progression
const introChords = mainChordSeq();
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 1 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...slowArp(beat, 4, chord.arp, T.synth, 55));
  }
}

// Intro drums: sparse kick
allNotes.drums.push(...sparseKick(1, 8, T.drums));

// Intro lead: sparse fragments
allNotes.lead.push(...introRiff(1, T.lead));

// ── THEME A (beats 33-64, bars 9-16) ──────────────────────────
// Main melody enters, full 8th-note arps, proper beat

// Melody: main hook x2
allNotes.lead.push(...mainHook(33, T.lead));
allNotes.lead.push(...hookVariation(49, T.lead));

// Arps: full 16th-note arpeggios
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 33 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp, T.synth, 72));
  }
}

// Bass: 8th-note pulse on chord roots
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 33 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...clubBass(beat, 4, chord.root, T.bass));
  }
}

// Drums: standard club beat
allNotes.drums.push(...clubBeat(33, 8, T.drums));
// Crash on entry
allNotes.drums.push(n(CRASH, 33, 0.5, 100, T.drums));

// ── THEME A' (beats 65-96, bars 17-24) ────────────────────────
// Same melody + harmony channel (parallel 3rds below lead on bells)

allNotes.lead.push(...mainHook(65, T.lead));
allNotes.lead.push(...hookVariation(81, T.lead));

// Full arps
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 65 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp, T.synth, 75));
  }
}

// Bells: echo of the lead melody (delayed 1/4 beat, lower velocity)
const themeAMelody = mainHook(65, T.bells);
allNotes.bells.push(...themeAMelody.map(note => ({
  ...note,
  startBeat: note.startBeat + 0.25,
  velocity: Math.round(note.velocity * 0.55),
  trackId: T.bells,
})));
const themeAMelody2 = hookVariation(81, T.bells);
allNotes.bells.push(...themeAMelody2.map(note => ({
  ...note,
  startBeat: note.startBeat + 0.25,
  velocity: Math.round(note.velocity * 0.55),
  trackId: T.bells,
})));

// Bass continues
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 65 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...clubBass(beat, 4, chord.root, T.bass));
  }
}

// Drums: club beat with open hat offbeats for extra groove
allNotes.drums.push(...clubBeat(65, 8, T.drums, { openHatOffbeat: true }));

// ── BUILD 1 (beats 97-128, bars 25-32) ────────────────────────
// Rising energy: snare roll, filter sweep up, bass offbeats

// Drums: build roll
allNotes.drums.push(...buildRoll(97, 8, T.drums));

// Synth: arps getting brighter (handled by filter automation)
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 97 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp, T.synth, 65 + Math.round(rep * 10)));
  }
}

// Bass: offbeat stabs for tension
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 97 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...offbeatBass(beat, 4, chord.root, T.bass));
  }
}

// Lead: ascending slide into the drop
allNotes.lead.push(...slideUp(125, P.A4, P.A5, T.lead));

// ── DROP 1 (beats 129-160, bars 33-40) ────────────────────────
// FULL POWER! Heavy bass, melody blazing, 16th hi-hats

allNotes.lead.push(...mainHook(129, T.lead));
allNotes.lead.push(...hookVariation(145, T.lead));

// 16th-note arps for maximum energy
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 129 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp, T.synth, 82));
  }
}

// Pumping bass for that club feel
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 129 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...pumpBass(beat, 4, chord.root, T.bass));
  }
}

// Drums: full club beat with 16th hats
allNotes.drums.push(...clubBeat(129, 8, T.drums, { sixteenthHats: true, openHatOffbeat: true }));
allNotes.drums.push(n(CRASH, 129, 0.5, 110, T.drums));

// ── DROP 1b (beats 161-192, bars 41-48) ───────────────────────
// Continuation with bells countermelody

allNotes.lead.push(...mainHook(161, T.lead));
allNotes.lead.push(...hookVariation(177, T.lead));

for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 161 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp, T.synth, 80));
  }
}

for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 161 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...pumpBass(beat, 4, chord.root, T.bass));
  }
}

// Bells: countermelody enters
allNotes.bells.push(...countermelody(161, T.bells));
allNotes.bells.push(...countermelody(177, T.bells));

allNotes.drums.push(...clubBeat(161, 8, T.drums, { sixteenthHats: true }));

// ── BREAKDOWN (beats 193-224, bars 49-56) ─────────────────────
// Strip everything back. Just arps + sparse percussion. Emotional pause.

const breakSeq = breakChordSeq();
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 193 + rep * 16 + c * 4;
    const chord = c === 0 ? CHORDS_BREAK.Dm :
                  c === 1 ? CHORDS_BREAK.Am :
                  c === 2 ? CHORDS_BREAK.Em :
                            CHORDS_BREAK.Am;
    allNotes.synth.push(...slowArp(beat, 4, chord.arp, T.synth, 60));
  }
}

// Lead: sustained emotional notes (sparse)
allNotes.lead.push(
  n(P.E5, 193, 3.5, 70, T.lead),
  n(P.C5, 197, 3.5, 65, T.lead),
  n(P.D5, 201, 3.5, 68, T.lead),
  n(P.A4, 205, 3.5, 60, T.lead),
  // Second half: builds slightly
  n(P.E5, 209, 2.0, 72, T.lead),
  n(P.G5, 211, 2.0, 75, T.lead),
  n(P.A5, 213, 2.0, 78, T.lead),
  n(P.C6, 215, 4.0, 82, T.lead), // building tension
  // Hinting at the return
  n(P.A5, 219, 1.0, 75, T.lead),
  n(P.G5, 220, 1.0, 72, T.lead),
  n(P.E5, 221, 1.5, 70, T.lead),
);

// Drums: minimal breakdown
allNotes.drums.push(...breakdownBeat(193, 8, T.drums));

// ── BUILD 2 (beats 225-256, bars 57-64) ───────────────────────
// THE BIG BUILD. Rising everything. Snare roll. Filter sweep. Maximum tension.

allNotes.drums.push(...buildRoll(225, 8, T.drums));

// Arps rising in intensity
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 225 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    // Higher octave arps in second half
    const arpPitches = rep === 0 ? chord.arp : chord.arp.map(p => p + 12);
    allNotes.synth.push(...chipArp(beat, 4, arpPitches, T.synth, 70 + rep * 15));
  }
}

// Bass: building pump
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 225 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...offbeatBass(beat, 4, chord.root, T.bass));
  }
}

// Lead: ascending fragments building to the drop
allNotes.lead.push(
  // First half: call and response
  n(P.E5, 225,   0.5, 80, T.lead),
  n(P.G5, 226,   0.5, 85, T.lead),
  n(P.A5, 228,   0.5, 88, T.lead),
  n(P.C6, 230,   0.5, 90, T.lead),
  // Building...
  n(P.E5, 233,   0.5, 85, T.lead),
  n(P.G5, 233.5, 0.5, 88, T.lead),
  n(P.A5, 234,   0.5, 92, T.lead),
  n(P.C6, 234.5, 0.5, 95, T.lead),
  // Faster...
  n(P.E5, 237,   0.25, 90, T.lead),
  n(P.G5, 237.25,0.25, 92, T.lead),
  n(P.A5, 237.5, 0.25, 95, T.lead),
  n(P.C6, 237.75,0.25, 98, T.lead),
  n(P.E5, 238,   0.25, 92, T.lead),
  n(P.G5, 238.25,0.25, 95, T.lead),
  n(P.A5, 238.5, 0.25, 98, T.lead),
  n(P.C6, 238.75,0.25, 100, T.lead),
);

// Chromatic slide right into the mega drop
allNotes.lead.push(...slideUp(253, P.E5, P.A5, T.lead));

// Bells: shimmering rising notes
allNotes.bells.push(
  n(P.A5, 241, 2.0, 60, T.bells),
  n(P.C6, 243, 2.0, 65, T.bells),
  n(P.E5+12, 245, 2.0, 70, T.bells),
  n(P.G5+12, 247, 2.0, 75, T.bells),
  n(P.A5+12, 249, 4.0, 80, T.bells), // sustained into drop
);

// ── MEGA DROP (beats 257-288, bars 65-72) ─────────────────────
// MAXIMUM EVERYTHING. Melody octave up. Countermelody. 16th hats. Heavy bass.

allNotes.lead.push(...mainHook(257, T.lead, true)); // OCTAVE UP!
allNotes.lead.push(...hookVariation(273, T.lead, true));

// Bells: countermelody during mega drop
allNotes.bells.push(...countermelody(257, T.bells));
allNotes.bells.push(...countermelody(273, T.bells));

// 16th-note arps at maximum brightness
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 257 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp, T.synth, 88));
  }
}

// Heavy pumping bass
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 257 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...pumpBass(beat, 4, chord.root, T.bass));
  }
}

// Full drums with everything
allNotes.drums.push(...clubBeat(257, 8, T.drums, { sixteenthHats: true, openHatOffbeat: true }));
allNotes.drums.push(n(CRASH, 257, 0.5, 115, T.drums));

// ── MEGA DROP 2 (beats 289-320, bars 73-80) ───────────────────
// Peak energy sustained, octave lead continues

allNotes.lead.push(...mainHook(289, T.lead, true));
allNotes.lead.push(...hookVariation(305, T.lead, true));

for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 289 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp.map(p => p + 12), T.synth, 85));
  }
}

for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 289 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...pumpBass(beat, 4, chord.root, T.bass));
  }
}

allNotes.bells.push(...countermelody(289, T.bells));
allNotes.bells.push(...countermelody(305, T.bells));

allNotes.drums.push(...clubBeat(289, 8, T.drums, { sixteenthHats: true, openHatOffbeat: true }));

// ── OUTRO A (beats 321-352, bars 81-88) ───────────────────────
// Melody reprise at normal octave, energy coming down

allNotes.lead.push(...mainHook(321, T.lead));
allNotes.lead.push(...hookVariation(337, T.lead));

for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 321 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.synth.push(...chipArp(beat, 4, chord.arp, T.synth, 68));
  }
}

for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 4; c++) {
    const beat = 321 + rep * 16 + c * 4;
    const chord = CHORDS_MAIN[introChords[c]];
    allNotes.bass.push(...clubBass(beat, 4, chord.root, T.bass));
  }
}

allNotes.drums.push(...clubBeat(321, 8, T.drums));

// ── OUTRO B (beats 353-384, bars 89-96) ───────────────────────
// Fading out: arps slow down, lead fragments, sparse kicks

// Just slow arps
for (let rep = 0; rep < 2; rep++) {
  for (let c = 0; c < 2; c++) {
    const beat = 353 + rep * 16 + c * 8;
    const chord = c === 0 ? CHORDS_MAIN.Am : CHORDS_MAIN.F;
    allNotes.synth.push(...slowArp(beat, 8, chord.arp, T.synth, 50 - rep * 10));
  }
}

// Lead: final fragments, echoing the hook
allNotes.lead.push(
  n(P.E5, 353, 1.0, 65, T.lead),
  n(P.A5, 355, 2.0, 60, T.lead),
  n(P.C6, 359, 3.0, 55, T.lead), // the big note one last time
  n(P.A5, 363, 2.0, 50, T.lead),
  n(P.G5, 367, 2.0, 45, T.lead),
  n(P.E5, 371, 2.0, 40, T.lead),
  n(P.A4, 375, 4.0, 35, T.lead), // final sustained note
);

// Sparse drums
allNotes.drums.push(...sparseKick(353, 4, T.drums));
// Last 4 bars: no drums (silence)

// ═══════════════════════════════════════════════════════════════
// TRACKS
// ═══════════════════════════════════════════════════════════════

const tracks = [
  {
    id: T.lead,
    name: 'Pulse 1 — Lead',
    instrument: 'lead',
    volume: 0.85,
    notes: allNotes.lead,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.synth,
    name: 'Pulse 2 — Arp',
    instrument: 'synth',
    volume: 0.6,
    notes: allNotes.synth,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.bass,
    name: 'Triangle — Bass',
    instrument: 'bass',
    volume: 0.75,
    notes: allNotes.bass,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.drums,
    name: 'Noise — Drums',
    instrument: 'drums',
    volume: 0.8,
    notes: allNotes.drums,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.bells,
    name: 'Echo — Bells',
    instrument: 'bells',
    volume: 0.45,
    notes: allNotes.bells,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
];

// ═══════════════════════════════════════════════════════════════
// SECTIONS
// ═══════════════════════════════════════════════════════════════

const sections = [
  {
    id: 'sec-intro', name: 'Loading...', type: 'intro',
    startBeat: 1, endBeat: 33, energyLevel: 0.3,
    visualMode: 'voronoi', visualTheme: 'neon-electric',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-theme-a', name: 'Player 1 Ready', type: 'verse',
    startBeat: 33, endBeat: 65, energyLevel: 0.6,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-theme-a2', name: 'Level 1', type: 'verse',
    startBeat: 65, endBeat: 97, energyLevel: 0.7,
    visualMode: 'kaleidoscope', visualTheme: 'crystal',
    transitionIn: 'hard-cut',
  },
  {
    id: 'sec-build-1', name: 'Power Up...', type: 'buildup',
    startBeat: 97, endBeat: 129, energyLevel: 0.7,
    visualMode: 'flow-field', visualTheme: 'neon-electric',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-drop-1', name: 'DROP!', type: 'drop',
    startBeat: 129, endBeat: 161, energyLevel: 0.9,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'flash-white',
  },
  {
    id: 'sec-drop-1b', name: 'Combo x2', type: 'chorus',
    startBeat: 161, endBeat: 193, energyLevel: 0.9,
    visualMode: 'kaleidoscope', visualTheme: 'neon-electric',
    transitionIn: 'bloom-burst',
  },
  {
    id: 'sec-breakdown', name: 'Save Point', type: 'breakdown',
    startBeat: 193, endBeat: 225, energyLevel: 0.3,
    visualMode: 'flow-field', visualTheme: 'midnight',
    transitionIn: 'hard-cut',
  },
  {
    id: 'sec-build-2', name: 'Final Boss Loading...', type: 'buildup',
    startBeat: 225, endBeat: 257, energyLevel: 0.65,
    visualMode: 'domain-warp', visualTheme: 'aurora',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-mega-drop', name: 'MEGA DROP!!!', type: 'drop',
    startBeat: 257, endBeat: 289, energyLevel: 1.0,
    visualMode: 'kaleidoscope', visualTheme: 'neon-electric',
    transitionIn: 'flash-white',
  },
  {
    id: 'sec-mega-drop-2', name: 'GOD MODE', type: 'drop',
    startBeat: 289, endBeat: 321, energyLevel: 1.0,
    visualMode: 'julia', visualTheme: 'fire-forge',
    transitionIn: 'zoom-punch',
  },
  {
    id: 'sec-outro-a', name: 'High Score', type: 'chorus',
    startBeat: 321, endBeat: 353, energyLevel: 0.6,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-outro-b', name: 'Game Over', type: 'outro',
    startBeat: 353, endBeat: 385, energyLevel: 0.3,
    visualMode: 'voronoi', visualTheme: 'vapor-wave',
    transitionIn: 'pull-back',
  },
];

// ═══════════════════════════════════════════════════════════════
// BLUEPRINT
// ═══════════════════════════════════════════════════════════════

const harmonicRhythm = [];

// Main progression: Am - F - C - G, 4 beats each
function addMainProgression(startBeat, reps) {
  const chords = ['i', 'bVI', 'bIII', 'bVII'];
  for (let rep = 0; rep < reps; rep++) {
    for (let c = 0; c < 4; c++) {
      harmonicRhythm.push({ chord: chords[c], startBeat: startBeat + rep * 16 + c * 4, duration: 4 });
    }
  }
}

// Breakdown: Dm - Am - Em - Am
function addBreakProgression(startBeat, reps) {
  const chords = ['iv', 'i', 'v', 'i'];
  for (let rep = 0; rep < reps; rep++) {
    for (let c = 0; c < 4; c++) {
      harmonicRhythm.push({ chord: chords[c], startBeat: startBeat + rep * 16 + c * 4, duration: 4 });
    }
  }
}

addMainProgression(1, 2);     // Intro
addMainProgression(33, 2);    // Theme A
addMainProgression(65, 2);    // Theme A'
addMainProgression(97, 2);    // Build 1
addMainProgression(129, 2);   // Drop 1
addMainProgression(161, 2);   // Drop 1b
addBreakProgression(193, 2);  // Breakdown
addMainProgression(225, 2);   // Build 2
addMainProgression(257, 2);   // Mega Drop
addMainProgression(289, 2);   // Mega Drop 2
addMainProgression(321, 2);   // Outro A
addMainProgression(353, 2);   // Outro B

const energyCurve = [
  { beat: 1,   energy: 0.3,  curve: 'smooth' },
  { beat: 33,  energy: 0.6,  curve: 'smooth' },
  { beat: 65,  energy: 0.7,  curve: 'smooth' },
  { beat: 97,  energy: 0.5,  curve: 'smooth' },   // Build starts low
  { beat: 113, energy: 0.75, curve: 'smooth' },    // Build rising
  { beat: 125, energy: 0.9,  curve: 'exponential' }, // About to drop
  { beat: 129, energy: 0.9,  curve: 'step' },      // DROP!
  { beat: 161, energy: 0.9,  curve: 'smooth' },
  { beat: 193, energy: 0.3,  curve: 'step' },      // Breakdown
  { beat: 215, energy: 0.35, curve: 'smooth' },
  { beat: 225, energy: 0.4,  curve: 'smooth' },    // Build 2 starts
  { beat: 241, energy: 0.7,  curve: 'smooth' },
  { beat: 253, energy: 0.95, curve: 'exponential' },
  { beat: 257, energy: 1.0,  curve: 'step' },      // MEGA DROP!!!
  { beat: 289, energy: 1.0,  curve: 'smooth' },    // Sustained peak
  { beat: 321, energy: 0.6,  curve: 'smooth' },    // Outro
  { beat: 353, energy: 0.3,  curve: 'smooth' },
  { beat: 375, energy: 0.15, curve: 'smooth' },
  { beat: 384, energy: 0.05, curve: 'smooth' },
];

const motifs = [
  {
    id: 'motif-euphoria-hook',
    name: 'Euphoria Hook',
    intervals: [0, 3, 5, 7, 12, 7, 5, 3],  // pentatonic rising arc
    rhythm: [0.5, 0.5, 1.0, 0.5, 1.5, 0.5, 0.5, 1.0],
    character: 'The main hook — rising pentatonic euphoria with climactic octave leap',
  },
  {
    id: 'motif-answer',
    name: 'Descending Answer',
    intervals: [12, 10, 7, 5, 3, 0],
    rhythm: [0.5, 0.5, 1.0, 0.75, 0.5, 2.0],
    character: 'Descending response — resolution and release',
  },
  {
    id: 'motif-counter',
    name: 'Counter Line',
    intervals: [7, 5, 3, 0, -2, 0, 3, 5],
    rhythm: [0.5, 0.75, 0.5, 1.0, 0.5, 0.5, 0.5, 1.0],
    character: 'Contrary motion countermelody — moves down when lead goes up',
  },
];

const arrangement = [
  { startBeat: 1,   endBeat: 33,  instruments: ['lead', 'synth', 'drums'],             density: 'sparse',   dynamic: 'mp' },
  { startBeat: 33,  endBeat: 97,  instruments: ['lead', 'synth', 'bass', 'drums'],      density: 'moderate', dynamic: 'mf' },
  { startBeat: 97,  endBeat: 129, instruments: ['lead', 'synth', 'bass', 'drums'],      density: 'moderate', dynamic: 'f' },
  { startBeat: 129, endBeat: 193, instruments: ['lead', 'synth', 'bass', 'drums', 'bells'], density: 'dense', dynamic: 'ff' },
  { startBeat: 193, endBeat: 225, instruments: ['lead', 'synth'],                       density: 'sparse',   dynamic: 'p' },
  { startBeat: 225, endBeat: 257, instruments: ['lead', 'synth', 'bass', 'drums', 'bells'], density: 'moderate', dynamic: 'f' },
  { startBeat: 257, endBeat: 321, instruments: ['lead', 'synth', 'bass', 'drums', 'bells'], density: 'tutti',  dynamic: 'ff' },
  { startBeat: 321, endBeat: 353, instruments: ['lead', 'synth', 'bass', 'drums'],      density: 'moderate', dynamic: 'mf' },
  { startBeat: 353, endBeat: 385, instruments: ['lead', 'synth'],                       density: 'sparse',   dynamic: 'p' },
];

const visualNarrative = [
  { startBeat: 1,   endBeat: 33,  mode: 'voronoi',       theme: 'neon-electric' },
  { startBeat: 33,  endBeat: 65,  mode: 'julia',         theme: 'neon-electric' },
  { startBeat: 65,  endBeat: 97,  mode: 'kaleidoscope',  theme: 'crystal' },
  { startBeat: 97,  endBeat: 129, mode: 'flow-field',    theme: 'neon-electric' },
  { startBeat: 129, endBeat: 193, mode: 'julia',         theme: 'neon-electric' },
  { startBeat: 193, endBeat: 225, mode: 'flow-field',    theme: 'midnight' },
  { startBeat: 225, endBeat: 257, mode: 'domain-warp',   theme: 'aurora' },
  { startBeat: 257, endBeat: 289, mode: 'kaleidoscope',  theme: 'neon-electric' },
  { startBeat: 289, endBeat: 321, mode: 'julia',         theme: 'fire-forge' },
  { startBeat: 321, endBeat: 353, mode: 'julia',         theme: 'neon-electric' },
  { startBeat: 353, endBeat: 385, mode: 'voronoi',       theme: 'vapor-wave' },
];

const blueprint = {
  id: 'bp-8bit-euphoria',
  description: 'A euphoric modern club chiptune anthem. 128 BPM house tempo meets NES-era melodies. Build → Drop → Breakdown → Mega Drop structure for maximum dancefloor impact.',
  genre: 'chiptune',
  mood: 'euphoric',
  harmonicRhythm,
  energyCurve,
  motifs,
  arrangement,
  visualNarrative,
};

// ═══════════════════════════════════════════════════════════════
// AUTOMATION
// ═══════════════════════════════════════════════════════════════

const automation = [
  // Lead filter — duty cycle simulation + build sweep
  {
    id: 'auto-lead-filter',
    trackId: T.lead,
    param: 'filterCutoff',
    points: [
      { beat: 1,   value: 2000,  curve: 'smooth' },    // Intro: thin
      { beat: 33,  value: 7000,  curve: 'smooth' },     // Theme A: bright
      { beat: 65,  value: 8000,  curve: 'smooth' },     // Theme A': brighter
      { beat: 97,  value: 3000,  curve: 'smooth' },     // Build: start low...
      { beat: 125, value: 14000, curve: 'exponential' }, // ...sweep UP
      { beat: 129, value: 10000, curve: 'step' },       // Drop: locked bright
      { beat: 193, value: 2500,  curve: 'step' },       // Breakdown: thin
      { beat: 215, value: 3000,  curve: 'smooth' },
      { beat: 225, value: 2000,  curve: 'smooth' },     // Build 2: start low
      { beat: 253, value: 16000, curve: 'exponential' }, // ...sweep HIGHER
      { beat: 257, value: 12000, curve: 'step' },       // Mega drop: blazing
      { beat: 289, value: 14000, curve: 'smooth' },     // Peak brightness
      { beat: 321, value: 8000,  curve: 'smooth' },     // Outro: coming down
      { beat: 353, value: 4000,  curve: 'smooth' },     // Fading
      { beat: 380, value: 2000,  curve: 'smooth' },     // Final thin
    ],
  },

  // Synth filter — arps brighten with energy
  {
    id: 'auto-synth-filter',
    trackId: T.synth,
    param: 'filterCutoff',
    points: [
      { beat: 1,   value: 1500,  curve: 'smooth' },    // Intro: very filtered
      { beat: 33,  value: 5000,  curve: 'smooth' },
      { beat: 97,  value: 2000,  curve: 'smooth' },     // Build: low start
      { beat: 125, value: 12000, curve: 'exponential' }, // Sweep up!
      { beat: 129, value: 8000,  curve: 'step' },
      { beat: 193, value: 3000,  curve: 'step' },       // Breakdown
      { beat: 225, value: 1500,  curve: 'smooth' },     // Build 2: very low
      { beat: 253, value: 15000, curve: 'exponential' }, // HUGE sweep
      { beat: 257, value: 10000, curve: 'step' },
      { beat: 321, value: 6000,  curve: 'smooth' },
      { beat: 353, value: 3000,  curve: 'smooth' },
      { beat: 380, value: 1000,  curve: 'smooth' },
    ],
  },

  // Bass filter — triangle-like but opens for drops
  {
    id: 'auto-bass-filter',
    trackId: T.bass,
    param: 'filterCutoff',
    points: [
      { beat: 33,  value: 500,  curve: 'smooth' },
      { beat: 129, value: 900,  curve: 'step' },       // Drop: slightly open
      { beat: 193, value: 400,  curve: 'step' },       // Breakdown: muffled
      { beat: 257, value: 1000, curve: 'step' },       // Mega drop: fullest
      { beat: 321, value: 600,  curve: 'smooth' },
    ],
  },

  // Lead volume
  {
    id: 'auto-lead-vol',
    trackId: T.lead,
    param: 'volume',
    points: [
      { beat: 1,   value: 0.5,  curve: 'smooth' },
      { beat: 33,  value: 0.8,  curve: 'smooth' },
      { beat: 97,  value: 0.6,  curve: 'smooth' },     // Pull back for build
      { beat: 129, value: 0.9,  curve: 'step' },       // Drop: loud
      { beat: 193, value: 0.5,  curve: 'step' },       // Breakdown: quiet
      { beat: 257, value: 0.95, curve: 'step' },       // Mega drop: MAX
      { beat: 321, value: 0.75, curve: 'smooth' },
      { beat: 353, value: 0.5,  curve: 'smooth' },
      { beat: 380, value: 0.2,  curve: 'smooth' },     // Final fade
    ],
  },

  // Drums volume
  {
    id: 'auto-drums-vol',
    trackId: T.drums,
    param: 'volume',
    points: [
      { beat: 1,   value: 0.6,  curve: 'smooth' },     // Intro sparse
      { beat: 33,  value: 0.8,  curve: 'smooth' },
      { beat: 129, value: 0.9,  curve: 'step' },       // Drop
      { beat: 193, value: 0.35, curve: 'step' },       // Breakdown: minimal
      { beat: 257, value: 0.95, curve: 'step' },       // Mega drop
      { beat: 321, value: 0.75, curve: 'smooth' },
      { beat: 353, value: 0.5,  curve: 'smooth' },
      { beat: 373, value: 0.0,  curve: 'smooth' },     // Drums stop in final bars
    ],
  },

  // Synth volume
  {
    id: 'auto-synth-vol',
    trackId: T.synth,
    param: 'volume',
    points: [
      { beat: 1,   value: 0.35, curve: 'smooth' },     // Intro: subtle
      { beat: 33,  value: 0.55, curve: 'smooth' },
      { beat: 65,  value: 0.6,  curve: 'smooth' },
      { beat: 129, value: 0.65, curve: 'step' },
      { beat: 193, value: 0.45, curve: 'step' },       // Breakdown
      { beat: 257, value: 0.7,  curve: 'step' },       // Mega drop
      { beat: 353, value: 0.35, curve: 'smooth' },
      { beat: 380, value: 0.15, curve: 'smooth' },
    ],
  },

  // Minimal reverb — chiptune is dry
  {
    id: 'auto-lead-reverb',
    trackId: T.lead,
    param: 'reverbWet',
    points: [
      { beat: 1,   value: 0.05, curve: 'smooth' },
      { beat: 193, value: 0.25, curve: 'smooth' },     // Breakdown: spacious
      { beat: 225, value: 0.1,  curve: 'smooth' },
      { beat: 257, value: 0.05, curve: 'step' },       // Drop: dry
      { beat: 353, value: 0.2,  curve: 'smooth' },     // Outro: gentle tail
    ],
  },

  // Synth delay — slight echo for shimmer
  {
    id: 'auto-synth-delay',
    trackId: T.synth,
    param: 'delayWet',
    points: [
      { beat: 1,   value: 0.15, curve: 'smooth' },     // Intro: echoing arps
      { beat: 33,  value: 0.08, curve: 'smooth' },     // Tighter in full sections
      { beat: 193, value: 0.2,  curve: 'smooth' },     // Breakdown: spacious
      { beat: 257, value: 0.05, curve: 'step' },       // Drop: tight
      { beat: 353, value: 0.18, curve: 'smooth' },     // Outro: fading echoes
    ],
  },
];

// ═══════════════════════════════════════════════════════════════
// VISUALS — Avatars & Fractal Influences
// ═══════════════════════════════════════════════════════════════

const avatars = [
  { trackId: T.lead,  preset: 'waveform-oscilloscope', position: { x: 0.5, y: 0.3 },  scale: 1.3, hueShift: 160, animation: 'pulse' },
  { trackId: T.synth, preset: 'circuit-board',          position: { x: 0.25, y: 0.5 }, scale: 1.0, hueShift: 200, animation: 'spin' },
  { trackId: T.bass,  preset: 'concentric-rings',       position: { x: 0.5, y: 0.72 }, scale: 1.1, hueShift: 280, animation: 'pulse' },
  { trackId: T.drums, preset: 'dot-matrix',             position: { x: 0.75, y: 0.5 }, scale: 0.9, hueShift: 10,  animation: 'pulse' },
  { trackId: T.bells, preset: 'equalizer-bars',         position: { x: 0.5, y: 0.15 }, scale: 0.8, hueShift: 80,  animation: 'spin' },
];

const fractalInfluences = [
  { trackId: T.lead,  juliaCOffset: [-0.06, 0.06], colorShiftOffset: 0.18, zoomFactor: 1.03, intensity: 0.85 },
  { trackId: T.synth, juliaCOffset: [0.04, 0.03],  colorShiftOffset: 0.1,  zoomFactor: 1.0,  intensity: 0.45 },
  { trackId: T.bass,  juliaCOffset: [0, -0.09],    colorShiftOffset: 0.04, zoomFactor: 0.97, intensity: 0.65 },
  { trackId: T.drums, juliaCOffset: [0.02, 0.01],  colorShiftOffset: 0.22, zoomFactor: 1.0,  intensity: 0.55 },
  { trackId: T.bells, juliaCOffset: [0.03, 0.04],  colorShiftOffset: 0.12, zoomFactor: 1.01, intensity: 0.35 },
];

// ═══════════════════════════════════════════════════════════════
// CAMERA PATH — club energy camera
// ═══════════════════════════════════════════════════════════════

const cameraPath = {
  id: 'camera-8bit-euphoria',
  keyframes: [
    { beat: 1,   center: [0, 0],         zoom: 0.5,  curve: 'smooth' },     // Intro: wide
    { beat: 33,  center: [0.04, 0.02],   zoom: 0.3,  curve: 'smooth' },     // Theme: medium
    { beat: 65,  center: [-0.03, 0.05],  zoom: 0.22, curve: 'smooth' },     // Theme A': closer
    { beat: 97,  center: [0, 0],         zoom: 0.35, curve: 'smooth' },     // Build: pull back
    { beat: 125, center: [0.06, 0.04],   zoom: 0.12, curve: 'exponential' },// Build peak: diving in
    { beat: 129, center: [-0.08, 0.06],  zoom: 0.08, curve: 'step' },      // DROP: deep zoom!
    { beat: 161, center: [0.06, -0.05],  zoom: 0.1,  curve: 'smooth' },    // Orbit
    { beat: 193, center: [0, 0],         zoom: 0.45, curve: 'step' },      // Breakdown: pull way back
    { beat: 225, center: [0.02, 0.01],   zoom: 0.35, curve: 'smooth' },    // Build 2: gradual
    { beat: 253, center: [-0.05, 0.04],  zoom: 0.1,  curve: 'exponential' },
    { beat: 257, center: [-0.12, 0.1],   zoom: 0.04, curve: 'step' },     // MEGA DROP: deepest!
    { beat: 273, center: [0.1, -0.08],   zoom: 0.05, curve: 'smooth' },
    { beat: 289, center: [-0.08, 0.12],  zoom: 0.03, curve: 'smooth' },   // Peak: ultra deep
    { beat: 305, center: [0.06, -0.04],  zoom: 0.04, curve: 'smooth' },
    { beat: 321, center: [0.03, 0.02],   zoom: 0.2,  curve: 'smooth' },   // Outro: pulling out
    { beat: 353, center: [0, 0],         zoom: 0.4,  curve: 'smooth' },
    { beat: 384, center: [0, 0],         zoom: 0.6,  curve: 'smooth' },   // Wide finish
  ],
  loopMode: 'none',
  audioModulation: {
    bassSway: 0.3,           // Strong bass sway for club feel
    centroidDrift: 0.12,
    beatPulseZoom: 0.25,     // Strong beat-synced zoom pulse
  },
};

// Dual-layer for mega drop sections
const layerSetup = {
  layers: [
    { mode: 'kaleidoscope', opacity: 1.0, blendMode: 'screen' },
    { mode: 'voronoi', opacity: 0.3, blendMode: 'additive' },
  ],
  transitionBeats: 4,
};

// ═══════════════════════════════════════════════════════════════
// COMPOSE
// ═══════════════════════════════════════════════════════════════

const composition = {
  metadata: {
    title: '8-Bit Euphoria',
    tempo: TEMPO,
    key: KEY,
    timeSignature: { numerator: 4, denominator: 4 },
  },
  tracks,
  history: [{ timestamp: Date.now(), action: 'compose', details: 'Composed "8-Bit Euphoria" — Modern Club Chiptune in A minor at 128 BPM' }],
  visuals: { avatars, fractalInfluences },
  automation,
  visualizationMode: 'voronoi',
  sections,
  blueprint,
  cameraPath,
  layerSetup,
};

// ── Statistics ──────────────────────────────────────────────────

console.log('\n╔══════════════════════════════════════════════════════╗');
console.log('║          8-BIT EUPHORIA — Modern Club Chiptune       ║');
console.log('╚══════════════════════════════════════════════════════╝\n');

let totalNotes = 0;
for (const track of tracks) {
  totalNotes += track.notes.length;
  console.log(`  ${track.name.padEnd(24)} (${track.instrument.padEnd(6)}) ${String(track.notes.length).padStart(5)} notes`);
}

const durationSec = Math.round(TOTAL_BEATS / TEMPO * 60);
const mins = Math.floor(durationSec / 60);
const secs = durationSec % 60;

console.log(`\nTotal: ${totalNotes} notes`);
console.log(`Duration: ${TOTAL_BEATS} beats at ${TEMPO} BPM = ${durationSec}s (~${mins}:${String(secs).padStart(2, '0')})`);
console.log(`Sections: ${sections.length}`);
console.log(`Automation: ${automation.length} lanes`);
console.log(`Camera: ${cameraPath.keyframes.length} keyframes`);

// ── Write ───────────────────────────────────────────────────────

const outPath = join(__dirname, '..', 'compositions', '8bit-euphoria.json');
writeFileSync(outPath, JSON.stringify(composition, null, 2));
console.log(`\nWritten to: ${outPath}`);

const statePath = join(__dirname, '..', '.midi-fractal-state.json');
writeFileSync(statePath, JSON.stringify(composition, null, 2));
console.log(`State file updated: ${statePath}`);

console.log('\n=== Club Chiptune Music Theory Applied ===');
console.log('  Key: A minor (chiptune workhorse)');
console.log('  Scale: A minor pentatonic (A C D E G) for melodies');
console.log('  Main: Am-F-C-G (i-bVI-bIII-bVII — "Adventure" progression)');
console.log('  Break: Dm-Am-Em-Am (iv-i-v-i — dark tension)');
console.log('  BPM: 128 (club standard, house tempo)');
console.log('  Kick: 4-on-floor (essential for danceability)');
console.log('  Structure: Intro → Theme → Build → Drop → Breakdown → Mega Drop → Outro');
console.log('  Channels: 5 (lead, synth/arp, bass, drums, bells) — modern chiptune');
console.log('  Filters: Build sweeps + duty cycle simulation');
console.log('  Effects: Near-zero reverb/delay (dry chiptune aesthetic)');
console.log('  Visuals: neon-electric ↔ crystal ↔ midnight ↔ fire-forge progression');
