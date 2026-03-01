#!/usr/bin/env node
/**
 * "Mushroom Kingdom" — Super Mario-themed NES Chiptune
 *
 * Concept: A bright, bouncy overworld adventure through the Mushroom Kingdom.
 * Playful, heroic, catchy — the spirit of platformer joy.
 *
 * Tempo: 132 BPM | Key: C major | Duration: ~1:56 (256 beats, 64 bars)
 *
 * Music theory:
 *   - C major scale (C D E F G A B) — bright, heroic overworld
 *   - 4-5 NES-authentic channels: lead, harmony/arp, triangle bass, noise drums, bells
 *   - Bouncy syncopated melodies with octave jumps and staccato articulation
 *   - Root+octave bounce bass (triangle wave character)
 *   - Chord arpeggios simulating polyphony on a single channel
 *   - Tight 4-bar phrases, loop-friendly structure
 *   - Minimal effects (dry, raw chiptune aesthetic)
 *
 * Chord progressions:
 *   Theme A: C - F - G - C (I - IV - V - I)
 *   Theme B: C - G - Am - F (I - V - vi - IV)
 *   Break:   Am - F - G - C (vi - IV - V - I)
 *   Climax:  C - Bb - F - G (I - bVII - IV - V) — Power-Up feel
 */

import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Constants ──────────────────────────────────────────────────

const KEY = { root: 'C', mode: 'major' };
const TEMPO = 132;
const TOTAL_BEATS = 256; // 64 bars at 4 beats/bar

// C major scale MIDI pitches
const P = {
  // Octave 2 (bass)
  C2: 36, D2: 38, E2: 40, F2: 41, G2: 43, A2: 45, B2: 47,
  // Octave 3 (bass/low)
  C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59,
  // Octave 4 (harmony)
  C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
  // Octave 5 (lead)
  C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, B5: 83,
  // Octave 6 (high lead)
  C6: 84, D6: 86, E6: 88,
  // Chromatic (for power-up Bb)
  Bb2: 46, Bb3: 58, Bb4: 70,
};

// GM drum mapping
const KICK = 36, SNARE = 38, CLOSED_HH = 42, OPEN_HH = 46, CRASH = 49;

// ── Track IDs ──────────────────────────────────────────────────

const T = {
  lead:    'trk-mk-lead',
  harmony: 'trk-mk-harmony',
  bass:    'trk-mk-bass',
  drums:   'trk-mk-drums',
  bells:   'trk-mk-bells',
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
  harmony: [],
  bass: [],
  drums: [],
  bells: [],
};

// ═══════════════════════════════════════════════════════════════
// DRUMS — hand-crafted NES noise channel
// ═══════════════════════════════════════════════════════════════

/**
 * Standard chiptune beat: kick on 1,3 / snare on 2,4 / hi-hat straight 8ths.
 * Extra kick on 2.5 for driving feel (Mario-style bounce).
 */
function drivingBeat(startBeat, numBars, trackId) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Kick on 1, 2.5, 3
    notes.push(n(KICK, b, 0.25, 105, trackId));
    notes.push(n(KICK, b + 1.5, 0.25, 90, trackId));
    notes.push(n(KICK, b + 2, 0.25, 100, trackId));
    // Snare on 2, 4
    notes.push(n(SNARE, b + 1, 0.25, 95, trackId));
    notes.push(n(SNARE, b + 3, 0.25, 95, trackId));
    // Hi-hat straight 8ths with velocity alternation
    for (let i = 0; i < 8; i++) {
      notes.push(n(CLOSED_HH, b + i * 0.5, 0.15, i % 2 === 0 ? 90 : 70, trackId));
    }
  }
  return notes;
}

/** Half-time feel for intro/break */
function halfTimeBeat(startBeat, numBars, trackId) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Kick on 1 only
    notes.push(n(KICK, b, 0.25, 100, trackId));
    // Snare on 3
    notes.push(n(SNARE, b + 2, 0.25, 85, trackId));
    // Hi-hat offbeats only
    notes.push(n(CLOSED_HH, b + 0.5, 0.15, 75, trackId));
    notes.push(n(CLOSED_HH, b + 1.5, 0.15, 70, trackId));
    notes.push(n(CLOSED_HH, b + 2.5, 0.15, 75, trackId));
    notes.push(n(CLOSED_HH, b + 3.5, 0.15, 70, trackId));
  }
  return notes;
}

/** Snare fill into next section (16th notes, accelerating velocity) */
function snareFill(startBeat, trackId) {
  const notes = [];
  for (let i = 0; i < 8; i++) {
    notes.push(n(SNARE, startBeat + i * 0.25, 0.2, 70 + Math.round(i * 5), trackId));
  }
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// BASS — triangle channel, root+octave bounce
// ═══════════════════════════════════════════════════════════════

/** Root+octave bounce pattern (bouncy Mario-style triangle bass) */
function bounceBass(startBeat, numBeats, rootPitch, trackId) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    notes.push(n(rootPitch, beat, 0.35, 95, trackId));
    notes.push(n(rootPitch + 12, beat + 0.5, 0.35, 75, trackId));
  }
  return notes;
}

/** Walking bass through chord tones (overworld calm feel) */
function walkingBass(startBeat, chordTones, trackId) {
  // chordTones = [root, 3rd, 5th, octave] — one per beat
  const notes = [];
  for (let i = 0; i < chordTones.length; i++) {
    notes.push(n(chordTones[i], startBeat + i, 0.75, 90 - i * 3, trackId));
  }
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// HARMONY — Pulse 2 channel, arpeggiated chords
// ═══════════════════════════════════════════════════════════════

/** Rapid arpeggio chord simulation (16th notes cycling through triad) */
function chipArp(startBeat, numBeats, chordPitches, trackId) {
  const notes = [];
  const pattern = [0, 1, 2, 1]; // up-down arpeggio
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    for (let i = 0; i < 4; i++) {
      notes.push(n(
        chordPitches[pattern[i]],
        beat + i * 0.25,
        0.2,
        i === 0 ? 80 : 68,
        trackId
      ));
    }
  }
  return notes;
}

/** Parallel harmony — 3rds below the lead melody */
function parallelThirds(melodyNotes, trackId) {
  return melodyNotes.map(mn => n(
    mn.pitch - 3, // minor 3rd below (or -4 for major 3rd — we use -3 for diatonic approximation)
    mn.startBeat,
    mn.duration,
    Math.round(mn.velocity * 0.75),
    trackId
  ));
}

// ═══════════════════════════════════════════════════════════════
// CHORD DEFINITIONS
// ═══════════════════════════════════════════════════════════════

// Arpeggio chord pitches (root, 3rd, 5th in octave 4)
const CHORDS = {
  C:  [P.C4, P.E4, P.G4],
  F:  [P.F4, P.A4, P.C5],
  G:  [P.G4, P.B4, P.D5],
  Am: [P.A4, P.C5, P.E5],
  Bb: [P.Bb4, P.D5, P.F5],
};

// Bass roots (octave 2)
const BASS = {
  C: P.C2, F: P.F2, G: P.G2, Am: P.A2, Bb: P.Bb2,
};

// ═══════════════════════════════════════════════════════════════
// SECTION LAYOUT
// ═══════════════════════════════════════════════════════════════
//
// Intro:      beats 1-16    (4 bars)  — Lead preview + sparse bass
// Theme A:    beats 17-80   (16 bars) — Main melody, all channels
// Theme B:    beats 81-144  (16 bars) — Contrasting melody, new progression
// Break:      beats 145-176 (8 bars)  — Stripped back, walking bass
// Theme A':   beats 177-208 (8 bars)  — Main melody returns with counter-melody
// Climax:     beats 209-240 (8 bars)  — Peak energy, Power-Up progression
// Outro:      beats 241-256 (4 bars)  — Wind down / loop point

// ═══════════════════════════════════════════════════════════════
// LEAD MELODY — hand-crafted Mario-style earworms
// ═══════════════════════════════════════════════════════════════

// ── INTRO (beats 1-16): Lead melody preview, solo ──
{
  const t = T.lead;
  // 4-bar teaser — the main hook stripped down, no drums
  allNotes.lead.push(
    // Bar 1: Ascending bounce
    n(P.E5, 1, 0.25, 100, t), n(P.G5, 1.5, 0.25, 95, t),
    n(P.C6, 2, 0.5, 110, t),
    n(P.G5, 3, 0.25, 90, t), n(P.E5, 3.5, 0.5, 95, t),
    // Bar 2: Response
    n(P.F5, 5, 0.25, 95, t), n(P.A5, 5.5, 0.25, 90, t),
    n(P.C6, 6, 0.5, 105, t),
    n(P.A5, 7, 0.25, 90, t), n(P.F5, 7.5, 0.5, 85, t),
    // Bar 3: Climb
    n(P.G5, 9, 0.25, 100, t), n(P.B5, 9.5, 0.25, 95, t),
    n(P.D6, 10, 0.5, 110, t),
    n(P.B5, 11, 0.25, 90, t), n(P.G5, 11.5, 0.5, 95, t),
    // Bar 4: Resolve + chromatic slide into Theme A
    n(P.C6, 13, 0.75, 110, t),
    n(P.E5, 14, 0.25, 85, t), n(P.G5, 14.5, 0.25, 90, t), n(P.C6, 15, 0.5, 100, t),
  );

  // Intro bass: sparse walking bass under the lead
  allNotes.bass.push(
    ...walkingBass(1, [P.C3, P.E3, P.G3, P.C3 + 12], T.bass),
    ...walkingBass(5, [P.F2, P.A2, P.C3, P.F3], T.bass),
    ...walkingBass(9, [P.G2, P.B2, P.D3, P.G3], T.bass),
    ...walkingBass(13, [P.C3, P.G2, P.E2, P.C2], T.bass),
  );
}

// ── THEME A (beats 17-80): Main melody — THE earworm ──
// Chord progression: | C | F | G | C | (repeats 4x = 16 bars)
{
  const t = T.lead;

  // 4-bar melody motif (the hook)
  function themeAMotif(startBeat, variation = 0) {
    const notes = [];
    const b = startBeat;

    // Bar 1 (C chord): Bouncy ascending — "da-da DA da-da"
    notes.push(n(P.E5, b, 0.25, 105, t));
    notes.push(n(P.G5, b + 0.5, 0.25, 95, t));
    notes.push(n(P.C6, b + 1, 0.5, 115, t, 'accent'));
    notes.push(n(P.G5, b + 2, 0.25, 90, t));
    notes.push(n(P.E5, b + 2.5, 0.25, 85, t));
    notes.push(n(P.G5, b + 3, 0.5, 100, t));

    // Bar 2 (F chord): Answering phrase with leap
    notes.push(n(P.F5, b + 4, 0.25, 100, t));
    notes.push(n(P.A5, b + 4.5, 0.25, 95, t));
    notes.push(n(P.C6, b + 5, 0.25, 110, t, 'accent'));
    notes.push(n(P.A5, b + 5.5, 0.25, 90, t));
    notes.push(n(P.F5, b + 6, 0.5, 95, t));
    notes.push(n(P.E5, b + 7, 0.25, 85, t));
    notes.push(n(P.D5, b + 7.5, 0.25, 80, t));

    // Bar 3 (G chord): Rising energy
    notes.push(n(P.G5, b + 8, 0.25, 105, t));
    notes.push(n(P.A5, b + 8.5, 0.25, 95, t));
    notes.push(n(P.B5, b + 9, 0.5, 110, t, 'accent'));
    notes.push(n(P.D6, b + 10, 0.25, 105, t));
    notes.push(n(P.B5, b + 10.5, 0.25, 95, t));
    notes.push(n(P.G5, b + 11, 0.5, 100, t));

    // Bar 4 (C chord): Resolution (varies on repeat)
    if (variation === 0) {
      // First time: clean resolution
      notes.push(n(P.C6, b + 12, 0.75, 115, t, 'accent'));
      notes.push(n(P.G5, b + 13, 0.25, 90, t));
      notes.push(n(P.E5, b + 13.5, 0.25, 85, t));
      notes.push(n(P.C5, b + 14, 0.5, 100, t));
    } else if (variation === 1) {
      // Second time: octave jump flourish
      notes.push(n(P.C6, b + 12, 0.25, 115, t, 'accent'));
      notes.push(n(P.E6, b + 12.5, 0.25, 100, t));
      notes.push(n(P.C6, b + 13, 0.5, 110, t));
      notes.push(n(P.G5, b + 14, 0.25, 90, t));
      notes.push(n(P.E5, b + 14.5, 0.5, 95, t));
    } else if (variation === 2) {
      // Third time: ascending run into high C
      notes.push(n(P.E5, b + 12, 0.25, 90, t));
      notes.push(n(P.G5, b + 12.5, 0.25, 95, t));
      notes.push(n(P.A5, b + 13, 0.25, 100, t));
      notes.push(n(P.B5, b + 13.5, 0.25, 105, t));
      notes.push(n(P.C6, b + 14, 0.75, 115, t, 'accent'));
    } else {
      // Fourth time: descending to pickup
      notes.push(n(P.C6, b + 12, 0.5, 110, t, 'accent'));
      notes.push(n(P.B5, b + 13, 0.25, 95, t));
      notes.push(n(P.A5, b + 13.5, 0.25, 90, t));
      notes.push(n(P.G5, b + 14, 0.25, 85, t));
      notes.push(n(P.F5, b + 14.5, 0.25, 80, t));
      notes.push(n(P.E5, b + 15, 0.5, 95, t));
    }

    return notes;
  }

  // 4 repetitions with different endings
  allNotes.lead.push(
    ...themeAMotif(17, 0),
    ...themeAMotif(33, 1),
    ...themeAMotif(49, 2),
    ...themeAMotif(65, 3),
  );

  // Theme A drums: driving beat
  allNotes.drums.push(...drivingBeat(17, 16, T.drums));
  // Crash on beat 17 (entry)
  allNotes.drums.push(n(CRASH, 17, 0.5, 100, T.drums));
  // Snare fill at end of each 8-bar phrase
  allNotes.drums.push(...snareFill(47, T.drums));  // bar 8
  allNotes.drums.push(...snareFill(79, T.drums));  // bar 16

  // Theme A bass: root+octave bounce following chords
  const themeAChordPattern = [
    { root: BASS.C, beats: 4 },
    { root: BASS.F, beats: 4 },
    { root: BASS.G, beats: 4 },
    { root: BASS.C, beats: 4 },
  ];
  for (let rep = 0; rep < 4; rep++) {
    let beat = 17 + rep * 16;
    for (const chord of themeAChordPattern) {
      allNotes.bass.push(...bounceBass(beat, chord.beats, chord.root, T.bass));
      beat += chord.beats;
    }
  }

  // Theme A harmony: arpeggiated chords
  for (let rep = 0; rep < 4; rep++) {
    let beat = 17 + rep * 16;
    allNotes.harmony.push(
      ...chipArp(beat, 4, CHORDS.C, T.harmony),
      ...chipArp(beat + 4, 4, CHORDS.F, T.harmony),
      ...chipArp(beat + 8, 4, CHORDS.G, T.harmony),
      ...chipArp(beat + 12, 4, CHORDS.C, T.harmony),
    );
  }
}

// ── THEME B (beats 81-144): Contrasting melody ──
// Chord progression: | C | G | Am | F | (repeats 4x = 16 bars)
{
  const t = T.lead;

  function themeBMotif(startBeat, variation = 0) {
    const notes = [];
    const b = startBeat;

    // Bar 1 (C chord): Descending, more lyrical feel
    notes.push(n(P.C6, b, 0.5, 110, t, 'accent'));
    notes.push(n(P.B5, b + 1, 0.25, 95, t));
    notes.push(n(P.A5, b + 1.5, 0.25, 90, t));
    notes.push(n(P.G5, b + 2, 0.5, 100, t));
    notes.push(n(P.E5, b + 3, 0.25, 90, t));
    notes.push(n(P.D5, b + 3.5, 0.25, 85, t));

    // Bar 2 (G chord): Stepping up
    notes.push(n(P.D5, b + 4, 0.25, 95, t));
    notes.push(n(P.G5, b + 4.5, 0.5, 105, t));
    notes.push(n(P.B5, b + 5.5, 0.25, 100, t));
    notes.push(n(P.A5, b + 6, 0.5, 95, t));
    notes.push(n(P.G5, b + 7, 0.25, 85, t));
    notes.push(n(P.F5, b + 7.5, 0.25, 80, t));

    // Bar 3 (Am chord): Emotional minor dip
    notes.push(n(P.E5, b + 8, 0.5, 100, t));
    notes.push(n(P.A5, b + 9, 0.25, 105, t, 'accent'));
    notes.push(n(P.G5, b + 9.5, 0.25, 95, t));
    notes.push(n(P.E5, b + 10, 0.25, 90, t));
    notes.push(n(P.C5, b + 10.5, 0.5, 85, t));
    notes.push(n(P.D5, b + 11.5, 0.25, 80, t));

    // Bar 4 (F chord): Resolution
    if (variation === 0) {
      notes.push(n(P.F5, b + 12, 0.5, 100, t));
      notes.push(n(P.E5, b + 13, 0.25, 95, t));
      notes.push(n(P.D5, b + 13.5, 0.25, 90, t));
      notes.push(n(P.C5, b + 14, 0.75, 105, t, 'accent'));
    } else if (variation === 1) {
      notes.push(n(P.F5, b + 12, 0.25, 95, t));
      notes.push(n(P.A5, b + 12.5, 0.25, 100, t));
      notes.push(n(P.C6, b + 13, 0.5, 110, t, 'accent'));
      notes.push(n(P.A5, b + 14, 0.25, 90, t));
      notes.push(n(P.F5, b + 14.5, 0.5, 85, t));
    } else if (variation === 2) {
      // Grace note into high resolution
      notes.push(n(P.E5, b + 12, 0.0625, 70, t));
      notes.push(n(P.F5, b + 12.0625, 0.5, 100, t));
      notes.push(n(P.G5, b + 13, 0.25, 95, t));
      notes.push(n(P.A5, b + 13.5, 0.25, 100, t));
      notes.push(n(P.G5, b + 14, 0.75, 105, t));
    } else {
      // Descending to transition
      notes.push(n(P.F5, b + 12, 0.25, 95, t));
      notes.push(n(P.E5, b + 12.5, 0.25, 90, t));
      notes.push(n(P.D5, b + 13, 0.25, 85, t));
      notes.push(n(P.C5, b + 13.5, 0.25, 80, t));
      notes.push(n(P.B4, b + 14, 0.25, 80, t));
      notes.push(n(P.A4, b + 14.5, 0.25, 75, t));
      notes.push(n(P.G4, b + 15, 0.5, 85, t));
    }

    return notes;
  }

  allNotes.lead.push(
    ...themeBMotif(81, 0),
    ...themeBMotif(97, 1),
    ...themeBMotif(113, 2),
    ...themeBMotif(129, 3),
  );

  // Theme B drums: standard driving beat
  allNotes.drums.push(...drivingBeat(81, 16, T.drums));
  allNotes.drums.push(n(CRASH, 81, 0.5, 100, T.drums));
  allNotes.drums.push(...snareFill(111, T.drums));
  allNotes.drums.push(...snareFill(143, T.drums));

  // Theme B bass: bounce on chord roots
  const themeBChordPattern = [
    { root: BASS.C, beats: 4 },
    { root: BASS.G, beats: 4 },
    { root: BASS.Am, beats: 4 },
    { root: BASS.F, beats: 4 },
  ];
  for (let rep = 0; rep < 4; rep++) {
    let beat = 81 + rep * 16;
    for (const chord of themeBChordPattern) {
      allNotes.bass.push(...bounceBass(beat, chord.beats, chord.root, T.bass));
      beat += chord.beats;
    }
  }

  // Theme B harmony: arpeggiated chords
  for (let rep = 0; rep < 4; rep++) {
    let beat = 81 + rep * 16;
    allNotes.harmony.push(
      ...chipArp(beat, 4, CHORDS.C, T.harmony),
      ...chipArp(beat + 4, 4, CHORDS.G, T.harmony),
      ...chipArp(beat + 8, 4, CHORDS.Am, T.harmony),
      ...chipArp(beat + 12, 4, CHORDS.F, T.harmony),
    );
  }
}

// ── BREAK (beats 145-176): Stripped back, atmospheric ──
// Chord progression: | Am | F | G | C | (repeats 2x = 8 bars)
{
  const t = T.lead;

  // Sparse, contemplative melody — fewer notes, longer durations
  function breakMelody(startBeat) {
    const b = startBeat;
    return [
      // Bar 1 (Am): Gentle, sparse
      n(P.A5, b, 0.75, 85, t),
      n(P.E5, b + 1.5, 0.5, 75, t),
      n(P.C5, b + 2.5, 0.75, 80, t),
      // Bar 2 (F): Stepping
      n(P.F5, b + 4, 0.5, 80, t),
      n(P.A5, b + 5, 0.75, 90, t),
      n(P.G5, b + 6.5, 0.5, 80, t),
      // Bar 3 (G): Building
      n(P.G5, b + 8, 0.5, 85, t),
      n(P.B5, b + 9, 0.5, 95, t),
      n(P.D6, b + 10, 0.75, 100, t, 'accent'),
      n(P.B5, b + 11.5, 0.5, 85, t),
      // Bar 4 (C): Resolve into return
      n(P.C6, b + 12, 1.0, 105, t, 'accent'),
      n(P.G5, b + 13.5, 0.5, 85, t),
      n(P.E5, b + 14.5, 0.5, 80, t),
    ];
  }

  allNotes.lead.push(
    ...breakMelody(145),
    ...breakMelody(161),
  );

  // Break drums: half-time
  allNotes.drums.push(...halfTimeBeat(145, 8, T.drums));
  // Snare roll fill into Theme A' return
  allNotes.drums.push(...snareFill(175, T.drums));

  // Break bass: walking bass (calmer)
  const breakChords = [
    { tones: [P.A2, P.C3, P.E3, P.A3] },   // Am
    { tones: [P.F2, P.A2, P.C3, P.F3] },   // F
    { tones: [P.G2, P.B2, P.D3, P.G3] },   // G
    { tones: [P.C3, P.E3, P.G3, P.C3 + 12] }, // C
  ];
  for (let rep = 0; rep < 2; rep++) {
    let beat = 145 + rep * 16;
    for (const chord of breakChords) {
      allNotes.bass.push(...walkingBass(beat, chord.tones, T.bass));
      beat += 4;
    }
  }

  // Break harmony: sparse — no arpeggios, just sustained hints
  // (leave the harmony channel mostly silent for contrast)
  allNotes.harmony.push(
    n(P.A4, 145, 2, 55, T.harmony),
    n(P.F4, 149, 2, 55, T.harmony),
    n(P.G4, 153, 2, 55, T.harmony),
    n(P.C5, 157, 2, 60, T.harmony),
    n(P.A4, 161, 2, 55, T.harmony),
    n(P.F4, 165, 2, 55, T.harmony),
    n(P.G4, 169, 2, 60, T.harmony),
    n(P.C5, 173, 2, 65, T.harmony),
  );
}

// ── THEME A' (beats 177-208): Main melody returns with counter-melody ──
// Same progression as Theme A: | C | F | G | C | (2 repetitions = 8 bars)
{
  const t = T.lead;

  // Melody returns at higher velocity + add counter-melody on bells
  allNotes.lead.push(
    ...themeAMotif(177, 0).map(note => ({
      ...note, velocity: Math.min(127, note.velocity + 10)
    })),
    ...themeAMotif(193, 2).map(note => ({
      ...note, velocity: Math.min(127, note.velocity + 10)
    })),
  );

  // Counter-melody on bells — fills the gaps in the lead
  const bellsCM = [
    // Bar 1-4: Answering the main melody with high sparkles
    n(P.C6, 178, 0.25, 75, T.bells), n(P.E6, 178.5, 0.25, 70, T.bells),
    n(P.G5, 180, 0.25, 70, T.bells), n(P.C6, 180.5, 0.25, 65, T.bells),
    n(P.A5, 182, 0.25, 75, T.bells), n(P.F5, 182.5, 0.5, 70, T.bells),
    n(P.D6, 184, 0.25, 75, T.bells), n(P.B5, 184.5, 0.25, 70, T.bells),
    n(P.G5, 186, 0.5, 65, T.bells),
    n(P.E6, 188, 0.5, 75, T.bells), n(P.C6, 189, 0.5, 70, T.bells),
    // Bar 5-8: Higher energy response
    n(P.G5, 194, 0.25, 80, T.bells), n(P.C6, 194.5, 0.25, 75, T.bells),
    n(P.E6, 195, 0.5, 80, T.bells),
    n(P.A5, 198, 0.25, 75, T.bells), n(P.C6, 198.5, 0.25, 70, T.bells),
    n(P.D6, 200, 0.25, 80, T.bells), n(P.E6, 200.5, 0.25, 75, T.bells),
    n(P.D6, 202, 0.5, 70, T.bells), n(P.B5, 203, 0.5, 65, T.bells),
    n(P.C6, 204, 0.25, 80, T.bells), n(P.E6, 204.5, 0.25, 75, T.bells),
    n(P.C6, 205, 0.75, 85, T.bells),
  ];
  allNotes.bells.push(...bellsCM);

  // Theme A' drums: driving + crash on return
  allNotes.drums.push(n(CRASH, 177, 0.5, 110, T.drums));
  allNotes.drums.push(...drivingBeat(177, 8, T.drums));
  allNotes.drums.push(...snareFill(207, T.drums));

  // Theme A' bass: bounce
  for (let rep = 0; rep < 2; rep++) {
    let beat = 177 + rep * 16;
    allNotes.bass.push(
      ...bounceBass(beat, 4, BASS.C, T.bass),
      ...bounceBass(beat + 4, 4, BASS.F, T.bass),
      ...bounceBass(beat + 8, 4, BASS.G, T.bass),
      ...bounceBass(beat + 12, 4, BASS.C, T.bass),
    );
  }

  // Theme A' harmony: arpeggios return
  for (let rep = 0; rep < 2; rep++) {
    let beat = 177 + rep * 16;
    allNotes.harmony.push(
      ...chipArp(beat, 4, CHORDS.C, T.harmony),
      ...chipArp(beat + 4, 4, CHORDS.F, T.harmony),
      ...chipArp(beat + 8, 4, CHORDS.G, T.harmony),
      ...chipArp(beat + 12, 4, CHORDS.C, T.harmony),
    );
  }

  // Helper — make themeAMotif accessible
  function themeAMotif(startBeat, variation) {
    const t = T.lead;
    const notes = [];
    const b = startBeat;

    notes.push(n(P.E5, b, 0.25, 105, t));
    notes.push(n(P.G5, b + 0.5, 0.25, 95, t));
    notes.push(n(P.C6, b + 1, 0.5, 115, t, 'accent'));
    notes.push(n(P.G5, b + 2, 0.25, 90, t));
    notes.push(n(P.E5, b + 2.5, 0.25, 85, t));
    notes.push(n(P.G5, b + 3, 0.5, 100, t));

    notes.push(n(P.F5, b + 4, 0.25, 100, t));
    notes.push(n(P.A5, b + 4.5, 0.25, 95, t));
    notes.push(n(P.C6, b + 5, 0.25, 110, t, 'accent'));
    notes.push(n(P.A5, b + 5.5, 0.25, 90, t));
    notes.push(n(P.F5, b + 6, 0.5, 95, t));
    notes.push(n(P.E5, b + 7, 0.25, 85, t));
    notes.push(n(P.D5, b + 7.5, 0.25, 80, t));

    notes.push(n(P.G5, b + 8, 0.25, 105, t));
    notes.push(n(P.A5, b + 8.5, 0.25, 95, t));
    notes.push(n(P.B5, b + 9, 0.5, 110, t, 'accent'));
    notes.push(n(P.D6, b + 10, 0.25, 105, t));
    notes.push(n(P.B5, b + 10.5, 0.25, 95, t));
    notes.push(n(P.G5, b + 11, 0.5, 100, t));

    if (variation === 0) {
      notes.push(n(P.C6, b + 12, 0.75, 115, t, 'accent'));
      notes.push(n(P.G5, b + 13, 0.25, 90, t));
      notes.push(n(P.E5, b + 13.5, 0.25, 85, t));
      notes.push(n(P.C5, b + 14, 0.5, 100, t));
    } else {
      notes.push(n(P.E5, b + 12, 0.25, 90, t));
      notes.push(n(P.G5, b + 12.5, 0.25, 95, t));
      notes.push(n(P.A5, b + 13, 0.25, 100, t));
      notes.push(n(P.B5, b + 13.5, 0.25, 105, t));
      notes.push(n(P.C6, b + 14, 0.75, 115, t, 'accent'));
    }

    return notes;
  }
}

// ── CLIMAX (beats 209-240): Peak energy — Power-Up! ──
// Chord progression: | C | Bb | F | G | (repeats 2x = 8 bars)
{
  const t = T.lead;

  // Climax melody — highest energy, widest intervals, fastest rhythms
  function climaxMotif(startBeat, variation = 0) {
    const b = startBeat;
    const notes = [];

    // Bar 1 (C): Heroic fanfare — octave jumps
    notes.push(n(P.C5, b, 0.25, 115, t, 'accent'));
    notes.push(n(P.C6, b + 0.5, 0.25, 110, t));  // octave jump!
    notes.push(n(P.G5, b + 1, 0.25, 105, t));
    notes.push(n(P.E6, b + 1.5, 0.25, 115, t, 'accent'));  // high peak
    notes.push(n(P.C6, b + 2, 0.25, 105, t));
    notes.push(n(P.G5, b + 2.5, 0.25, 95, t));
    notes.push(n(P.E5, b + 3, 0.25, 100, t));
    notes.push(n(P.G5, b + 3.5, 0.25, 105, t));

    // Bar 2 (Bb): Power-up feel — bold, unexpected
    notes.push(n(P.Bb4 + 12, b + 4, 0.5, 110, t, 'accent'));  // Bb5
    notes.push(n(P.A5, b + 5, 0.25, 100, t));
    notes.push(n(P.G5, b + 5.5, 0.25, 95, t));
    notes.push(n(P.F5, b + 6, 0.25, 100, t));
    notes.push(n(P.D5, b + 6.5, 0.25, 90, t));
    notes.push(n(P.F5, b + 7, 0.25, 95, t));
    notes.push(n(P.G5, b + 7.5, 0.25, 100, t));

    // Bar 3 (F): Ascending triumphant run
    notes.push(n(P.F5, b + 8, 0.25, 105, t));
    notes.push(n(P.A5, b + 8.5, 0.25, 100, t));
    notes.push(n(P.C6, b + 9, 0.5, 115, t, 'accent'));
    notes.push(n(P.A5, b + 10, 0.25, 100, t));
    notes.push(n(P.C6, b + 10.5, 0.25, 105, t));
    notes.push(n(P.E6, b + 11, 0.5, 120, t, 'accent'));  // highest note!

    // Bar 4 (G): Resolution or sustain
    if (variation === 0) {
      notes.push(n(P.D6, b + 12, 0.25, 110, t));
      notes.push(n(P.B5, b + 12.5, 0.25, 105, t));
      notes.push(n(P.G5, b + 13, 0.5, 100, t));
      notes.push(n(P.B5, b + 14, 0.25, 105, t));
      notes.push(n(P.D6, b + 14.5, 0.25, 110, t));
      notes.push(n(P.G5, b + 15, 0.5, 100, t));
    } else {
      // Final triumphant C!
      notes.push(n(P.D6, b + 12, 0.25, 105, t));
      notes.push(n(P.E6, b + 12.5, 0.25, 110, t));
      notes.push(n(P.E6, b + 13, 0.5, 120, t, 'accent'));
      notes.push(n(P.C6, b + 14, 1.0, 115, t, 'accent'));  // sustained high C
    }

    return notes;
  }

  allNotes.lead.push(
    ...climaxMotif(209, 0),
    ...climaxMotif(225, 1),
  );

  // Climax bells: doubling lead an octave up at lower velocity (echo effect)
  const climaxLeadNotes = [...climaxMotif(209, 0), ...climaxMotif(225, 1)];
  for (const note of climaxLeadNotes) {
    if (note.pitch <= P.E6 && Math.random() > 0.3) {  // don't echo every note
      allNotes.bells.push(n(
        Math.min(note.pitch + 12, P.E6 + 12),
        note.startBeat + 0.125,  // slight delay for echo
        note.duration * 0.75,
        Math.round(note.velocity * 0.55),
        T.bells
      ));
    }
  }

  // Climax drums: driving beat with 16th hi-hats for maximum energy
  for (let bar = 0; bar < 8; bar++) {
    const b = 209 + bar * 4;
    // Kick pattern: 1, 2.5, 3
    allNotes.drums.push(n(KICK, b, 0.25, 110, T.drums));
    allNotes.drums.push(n(KICK, b + 1.5, 0.25, 95, T.drums));
    allNotes.drums.push(n(KICK, b + 2, 0.25, 105, T.drums));
    allNotes.drums.push(n(KICK, b + 3.5, 0.25, 90, T.drums));  // extra kick for intensity
    // Snare on 2, 4
    allNotes.drums.push(n(SNARE, b + 1, 0.25, 100, T.drums));
    allNotes.drums.push(n(SNARE, b + 3, 0.25, 100, T.drums));
    // 16th note hi-hats (maximum energy!)
    for (let i = 0; i < 16; i++) {
      allNotes.drums.push(n(CLOSED_HH, b + i * 0.25, 0.1,
        i % 4 === 0 ? 95 : i % 2 === 0 ? 80 : 65, T.drums));
    }
  }
  allNotes.drums.push(n(CRASH, 209, 0.5, 115, T.drums));
  allNotes.drums.push(n(CRASH, 225, 0.5, 110, T.drums));

  // Climax bass: bounce with extra octave jumps
  for (let rep = 0; rep < 2; rep++) {
    let beat = 209 + rep * 16;
    allNotes.bass.push(
      ...bounceBass(beat, 4, BASS.C, T.bass),
      ...bounceBass(beat + 4, P.Bb2, 4, T.bass),  // Bb bass!
      ...bounceBass(beat + 8, 4, BASS.F, T.bass),
      ...bounceBass(beat + 12, 4, BASS.G, T.bass),
    );
  }

  // Climax harmony: arpeggios with Power-Up chords
  for (let rep = 0; rep < 2; rep++) {
    let beat = 209 + rep * 16;
    allNotes.harmony.push(
      ...chipArp(beat, 4, CHORDS.C, T.harmony),
      ...chipArp(beat + 4, 4, CHORDS.Bb, T.harmony),
      ...chipArp(beat + 8, 4, CHORDS.F, T.harmony),
      ...chipArp(beat + 12, 4, CHORDS.G, T.harmony),
    );
  }
}

// ── OUTRO (beats 241-256): Wind down ──
{
  const t = T.lead;

  // Slow, final statement of the hook — just the first 2 bars, decaying
  allNotes.lead.push(
    n(P.E5, 241, 0.25, 95, t), n(P.G5, 241.5, 0.25, 90, t),
    n(P.C6, 242, 0.75, 105, t, 'accent'),
    n(P.G5, 243, 0.25, 85, t), n(P.E5, 243.5, 0.5, 80, t),

    n(P.F5, 245, 0.25, 80, t), n(P.A5, 245.5, 0.25, 75, t),
    n(P.C6, 246, 0.75, 95, t),
    n(P.A5, 247, 0.25, 70, t), n(P.F5, 247.5, 0.5, 65, t),

    // Final note: sustained high C
    n(P.C6, 249, 2.0, 100, t, 'accent'),
    // Resolution to root
    n(P.C5, 252, 2.0, 85, t),
  );

  // Outro drums: half-time, fading
  allNotes.drums.push(...halfTimeBeat(241, 4, T.drums));

  // Outro bass: walking bass, winding down
  allNotes.bass.push(
    ...walkingBass(241, [P.C3, P.E3, P.G3, P.C3 + 12], T.bass),
    ...walkingBass(245, [P.F2, P.A2, P.C3, P.F3], T.bass),
    n(P.C3, 249, 1.0, 85, T.bass),
    n(P.G2, 250, 1.0, 80, T.bass),
    n(P.C2, 251, 4.0, 90, T.bass),  // final low C sustained
  );

  // Outro harmony: sparse, fading
  allNotes.harmony.push(
    n(P.E4, 241, 2, 55, T.harmony),
    n(P.G4, 241, 2, 50, T.harmony),
    n(P.C4, 245, 2, 50, T.harmony),
    n(P.E4, 245, 2, 45, T.harmony),
    n(P.C4, 249, 4, 45, T.harmony),
    n(P.E4, 249, 4, 40, T.harmony),
    n(P.G4, 249, 4, 40, T.harmony),
  );

  // Outro bells: final sparkle
  allNotes.bells.push(
    n(P.C6, 249, 0.5, 60, T.bells),
    n(P.E6, 250, 0.5, 50, T.bells),
    n(P.G5, 251, 0.5, 40, T.bells),
    n(P.C6, 253, 2.0, 45, T.bells),
  );
}

// ═══════════════════════════════════════════════════════════════
// FIX: bounceBass was called with wrong argument order for Bb
// ═══════════════════════════════════════════════════════════════

// Patch the climax bass — fix the bounceBass(beat + 4, P.Bb2, 4, T.bass) calls
// that have swapped arguments. We need to regenerate climax bass properly.
{
  // Remove incorrectly generated bass notes for climax range
  allNotes.bass = allNotes.bass.filter(note =>
    note.startBeat < 209 || note.startBeat >= 241
  );

  // Regenerate climax bass correctly
  for (let rep = 0; rep < 2; rep++) {
    let beat = 209 + rep * 16;
    allNotes.bass.push(
      ...bounceBass(beat, 4, BASS.C, T.bass),
      ...bounceBass(beat + 4, 4, P.Bb2, T.bass),
      ...bounceBass(beat + 8, 4, BASS.F, T.bass),
      ...bounceBass(beat + 12, 4, BASS.G, T.bass),
    );
  }
}

// ═══════════════════════════════════════════════════════════════
// TRACK ASSEMBLY
// ═══════════════════════════════════════════════════════════════

const tracks = [
  {
    id: T.lead, name: 'Pulse 1 — Hero Lead', instrument: 'lead',
    notes: allNotes.lead, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.harmony, name: 'Pulse 2 — Chip Arps', instrument: 'synth',
    notes: allNotes.harmony, muted: false, volume: 0.6,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.bass, name: 'Triangle — Bounce Bass', instrument: 'bass',
    notes: allNotes.bass, muted: false, volume: 0.75,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.drums, name: 'Noise — 8-Bit Drums', instrument: 'drums',
    notes: allNotes.drums, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.bells, name: 'DPCM — Star Bells', instrument: 'bells',
    notes: allNotes.bells, muted: false, volume: 0.5,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
];

// ═══════════════════════════════════════════════════════════════
// SECTIONS
// ═══════════════════════════════════════════════════════════════

const sections = [
  {
    id: 'sec-intro', name: 'World 1-1 Intro', type: 'intro',
    startBeat: 1, endBeat: 17, energyLevel: 0.4,
    visualMode: 'voronoi', visualTheme: 'crystal',
  },
  {
    id: 'sec-theme-a', name: 'Overworld Theme', type: 'verse',
    startBeat: 17, endBeat: 81, energyLevel: 0.65,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-theme-b', name: 'Underground Tunnel', type: 'verse',
    startBeat: 81, endBeat: 145, energyLevel: 0.75,
    visualMode: 'kaleidoscope', visualTheme: 'crystal',
    transitionIn: 'hard-cut',
  },
  {
    id: 'sec-break', name: 'Cloud Bonus', type: 'breakdown',
    startBeat: 145, endBeat: 177, energyLevel: 0.45,
    visualMode: 'flow-field', visualTheme: 'aurora',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-theme-a-return', name: 'Castle Approach', type: 'chorus',
    startBeat: 177, endBeat: 209, energyLevel: 0.85,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'flash-white',
  },
  {
    id: 'sec-climax', name: 'Star Power!', type: 'drop',
    startBeat: 209, endBeat: 241, energyLevel: 1.0,
    visualMode: 'kaleidoscope', visualTheme: 'neon-electric',
    transitionIn: 'bloom-burst',
  },
  {
    id: 'sec-outro', name: 'Flag Pole', type: 'outro',
    startBeat: 241, endBeat: 257, energyLevel: 0.35,
    visualMode: 'voronoi', visualTheme: 'vapor-wave',
    transitionIn: 'pull-back',
  },
];

// ═══════════════════════════════════════════════════════════════
// BLUEPRINT
// ═══════════════════════════════════════════════════════════════

const harmonicRhythm = [
  // Intro: C major
  { chord: 'I', startBeat: 1, duration: 4 },
  { chord: 'IV', startBeat: 5, duration: 4 },
  { chord: 'V', startBeat: 9, duration: 4 },
  { chord: 'I', startBeat: 13, duration: 4 },
  // Theme A (repeats 4x): I - IV - V - I
  ...Array.from({ length: 4 }, (_, i) => [
    { chord: 'I', startBeat: 17 + i * 16, duration: 4 },
    { chord: 'IV', startBeat: 21 + i * 16, duration: 4 },
    { chord: 'V', startBeat: 25 + i * 16, duration: 4 },
    { chord: 'I', startBeat: 29 + i * 16, duration: 4 },
  ]).flat(),
  // Theme B (repeats 4x): I - V - vi - IV
  ...Array.from({ length: 4 }, (_, i) => [
    { chord: 'I', startBeat: 81 + i * 16, duration: 4 },
    { chord: 'V', startBeat: 85 + i * 16, duration: 4 },
    { chord: 'vi', startBeat: 89 + i * 16, duration: 4 },
    { chord: 'IV', startBeat: 93 + i * 16, duration: 4 },
  ]).flat(),
  // Break (repeats 2x): vi - IV - V - I
  ...Array.from({ length: 2 }, (_, i) => [
    { chord: 'vi', startBeat: 145 + i * 16, duration: 4 },
    { chord: 'IV', startBeat: 149 + i * 16, duration: 4 },
    { chord: 'V', startBeat: 153 + i * 16, duration: 4 },
    { chord: 'I', startBeat: 157 + i * 16, duration: 4 },
  ]).flat(),
  // Theme A' (repeats 2x): I - IV - V - I
  ...Array.from({ length: 2 }, (_, i) => [
    { chord: 'I', startBeat: 177 + i * 16, duration: 4 },
    { chord: 'IV', startBeat: 181 + i * 16, duration: 4 },
    { chord: 'V', startBeat: 185 + i * 16, duration: 4 },
    { chord: 'I', startBeat: 189 + i * 16, duration: 4 },
  ]).flat(),
  // Climax (repeats 2x): I - bVII - IV - V
  ...Array.from({ length: 2 }, (_, i) => [
    { chord: 'I', startBeat: 209 + i * 16, duration: 4 },
    { chord: { root: 'Bb', quality: 'major' }, startBeat: 213 + i * 16, duration: 4 },
    { chord: 'IV', startBeat: 217 + i * 16, duration: 4 },
    { chord: 'V', startBeat: 221 + i * 16, duration: 4 },
  ]).flat(),
  // Outro
  { chord: 'I', startBeat: 241, duration: 8 },
  { chord: 'IV', startBeat: 249, duration: 4 },
  { chord: 'I', startBeat: 253, duration: 4 },
];

const energyCurve = [
  { beat: 1,   energy: 0.3,  curve: 'smooth' },
  { beat: 17,  energy: 0.6,  curve: 'smooth' },
  { beat: 49,  energy: 0.7,  curve: 'smooth' },
  { beat: 81,  energy: 0.7,  curve: 'smooth' },
  { beat: 113, energy: 0.75, curve: 'smooth' },
  { beat: 145, energy: 0.4,  curve: 'step' },     // Break drops
  { beat: 161, energy: 0.5,  curve: 'smooth' },
  { beat: 177, energy: 0.85, curve: 'step' },     // Return!
  { beat: 193, energy: 0.9,  curve: 'smooth' },
  { beat: 209, energy: 1.0,  curve: 'step' },     // STAR POWER!
  { beat: 225, energy: 1.0,  curve: 'smooth' },
  { beat: 241, energy: 0.4,  curve: 'step' },     // Outro
  { beat: 249, energy: 0.25, curve: 'smooth' },
  { beat: 256, energy: 0.1,  curve: 'smooth' },
];

const motifs = [
  {
    id: 'motif-hero-bounce',
    name: 'Hero Bounce',
    intervals: [0, 4, 7, 12, 7, 4, 0, 4],  // C E G C' G E C E (arpeggio bounce)
    rhythm: [0.25, 0.25, 0.5, 0.25, 0.25, 0.25, 0.5, 0.5],
    character: 'Bouncy major arpeggio — the Mario jump feel',
  },
  {
    id: 'motif-overworld',
    name: 'Overworld Hook',
    intervals: [4, 7, 12, 7, 4, 0, 2, 4],  // E G C' G E C D E
    rhythm: [0.25, 0.25, 0.5, 0.25, 0.25, 0.5, 0.25, 0.5],
    character: 'The main melodic hook — ascending optimism',
  },
  {
    id: 'motif-power-up',
    name: 'Power-Up Fanfare',
    intervals: [0, 12, 7, 16, 12, 7, 0, 7],  // C C' G E' C' G C G (octave jumps)
    rhythm: [0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.5],
    character: 'Triumphant octave-jumping fanfare',
  },
];

const arrangement = [
  { startBeat: 1,   endBeat: 17,  instruments: ['lead', 'bass'],                          density: 'sparse',   dynamic: 'mp' },
  { startBeat: 17,  endBeat: 81,  instruments: ['lead', 'synth', 'bass', 'drums'],        density: 'moderate', dynamic: 'mf' },
  { startBeat: 81,  endBeat: 145, instruments: ['lead', 'synth', 'bass', 'drums'],        density: 'moderate', dynamic: 'f' },
  { startBeat: 145, endBeat: 177, instruments: ['lead', 'bass', 'drums'],                 density: 'sparse',   dynamic: 'mp' },
  { startBeat: 177, endBeat: 209, instruments: ['lead', 'synth', 'bass', 'drums', 'bells'], density: 'dense', dynamic: 'f' },
  { startBeat: 209, endBeat: 241, instruments: ['lead', 'synth', 'bass', 'drums', 'bells'], density: 'tutti', dynamic: 'ff' },
  { startBeat: 241, endBeat: 257, instruments: ['lead', 'synth', 'bass', 'drums', 'bells'], density: 'sparse', dynamic: 'p' },
];

const visualNarrative = [
  { startBeat: 1,   endBeat: 17,  mode: 'voronoi',       theme: 'crystal' },
  { startBeat: 17,  endBeat: 81,  mode: 'julia',         theme: 'neon-electric' },
  { startBeat: 81,  endBeat: 145, mode: 'kaleidoscope',  theme: 'crystal' },
  { startBeat: 145, endBeat: 177, mode: 'flow-field',    theme: 'aurora' },
  { startBeat: 177, endBeat: 209, mode: 'julia',         theme: 'neon-electric' },
  { startBeat: 209, endBeat: 241, mode: 'kaleidoscope',  theme: 'neon-electric' },
  { startBeat: 241, endBeat: 257, mode: 'voronoi',       theme: 'vapor-wave' },
];

const blueprint = {
  id: 'bp-mushroom-kingdom',
  description: 'A bright, bouncy NES chiptune adventure through the Mushroom Kingdom. Playful melodies, heroic energy arcs, and 8-bit charm.',
  genre: 'chiptune',
  mood: 'playful-heroic',
  harmonicRhythm,
  energyCurve,
  motifs,
  arrangement,
  visualNarrative,
};

// ═══════════════════════════════════════════════════════════════
// AUTOMATION — minimal for chiptune (dry aesthetic)
// ═══════════════════════════════════════════════════════════════

const automation = [
  // Lead filter — simulates duty cycle changes across sections
  {
    id: 'auto-lead-filter',
    trackId: T.lead,
    param: 'filterCutoff',
    points: [
      { beat: 1,   value: 3000,  curve: 'smooth' },    // Intro: thin, buzzy (12.5% duty)
      { beat: 17,  value: 7000,  curve: 'smooth' },    // Theme A: bright (50% duty)
      { beat: 81,  value: 5000,  curve: 'smooth' },    // Theme B: slightly darker
      { beat: 145, value: 2500,  curve: 'smooth' },    // Break: thin
      { beat: 177, value: 8000,  curve: 'step' },      // Return: bright
      { beat: 209, value: 12000, curve: 'exponential' }, // Climax: MAXIMUM brightness
      { beat: 241, value: 4000,  curve: 'smooth' },    // Outro: fading
    ],
  },

  // Bass filter — keep triangle-like (consistently low)
  {
    id: 'auto-bass-filter',
    trackId: T.bass,
    param: 'filterCutoff',
    points: [
      { beat: 1,   value: 400,  curve: 'smooth' },
      { beat: 17,  value: 600,  curve: 'smooth' },
      { beat: 209, value: 800,  curve: 'smooth' },     // Slightly brighter at climax
      { beat: 241, value: 400,  curve: 'smooth' },
    ],
  },

  // Harmony filter — arpeggios brighten in climax
  {
    id: 'auto-harmony-filter',
    trackId: T.harmony,
    param: 'filterCutoff',
    points: [
      { beat: 17,  value: 4000,  curve: 'smooth' },
      { beat: 81,  value: 5000,  curve: 'smooth' },
      { beat: 145, value: 2000,  curve: 'smooth' },   // Break: muffled
      { beat: 177, value: 5000,  curve: 'step' },
      { beat: 209, value: 10000, curve: 'exponential' },  // Climax: sparkle
      { beat: 241, value: 3000,  curve: 'smooth' },
    ],
  },

  // Lead volume shape
  {
    id: 'auto-lead-vol',
    trackId: T.lead,
    param: 'volume',
    points: [
      { beat: 1,   value: 0.6,  curve: 'smooth' },    // Intro: slightly quiet
      { beat: 17,  value: 0.8,  curve: 'smooth' },    // Theme A: full
      { beat: 145, value: 0.65, curve: 'smooth' },    // Break: pull back
      { beat: 177, value: 0.85, curve: 'step' },      // Return
      { beat: 209, value: 0.95, curve: 'step' },      // Climax
      { beat: 241, value: 0.7,  curve: 'smooth' },    // Outro
      { beat: 253, value: 0.3,  curve: 'smooth' },    // Final fade
    ],
  },

  // Drums volume
  {
    id: 'auto-drums-vol',
    trackId: T.drums,
    param: 'volume',
    points: [
      { beat: 17,  value: 0.75, curve: 'smooth' },
      { beat: 81,  value: 0.8,  curve: 'smooth' },
      { beat: 145, value: 0.55, curve: 'step' },      // Break: quiet
      { beat: 177, value: 0.8,  curve: 'step' },
      { beat: 209, value: 0.9,  curve: 'step' },      // Climax: loud
      { beat: 241, value: 0.55, curve: 'smooth' },
      { beat: 253, value: 0.3,  curve: 'smooth' },
    ],
  },

  // Minimal reverb — just enough to prevent digital harshness
  {
    id: 'auto-lead-reverb',
    trackId: T.lead,
    param: 'reverbWet',
    points: [
      { beat: 1,   value: 0.08, curve: 'smooth' },
      { beat: 145, value: 0.2,  curve: 'smooth' },    // Break: slightly more space
      { beat: 177, value: 0.08, curve: 'step' },
      { beat: 241, value: 0.15, curve: 'smooth' },    // Outro: gentle tail
    ],
  },
];

// ═══════════════════════════════════════════════════════════════
// VISUALS — Avatars & Fractal Influences
// ═══════════════════════════════════════════════════════════════

const avatars = [
  { trackId: T.lead,    preset: 'waveform-oscilloscope', position: { x: 0.5, y: 0.3 },  scale: 1.3, hueShift: 120, animation: 'pulse' },
  { trackId: T.harmony, preset: 'circuit-board',         position: { x: 0.3, y: 0.5 },  scale: 1.0, hueShift: 180, animation: 'spin' },
  { trackId: T.bass,    preset: 'concentric-rings',      position: { x: 0.5, y: 0.7 },  scale: 1.1, hueShift: 270, animation: 'pulse' },
  { trackId: T.drums,   preset: 'dot-matrix',            position: { x: 0.7, y: 0.5 },  scale: 0.9, hueShift: 0,   animation: 'pulse' },
  { trackId: T.bells,   preset: 'equalizer-bars',        position: { x: 0.5, y: 0.15 }, scale: 0.8, hueShift: 60,  animation: 'spin' },
];

const fractalInfluences = [
  { trackId: T.lead,    juliaCOffset: [-0.05, 0.05], colorShiftOffset: 0.15, zoomFactor: 1.02, intensity: 0.8 },
  { trackId: T.harmony, juliaCOffset: [0.03, 0.02],  colorShiftOffset: 0.08, zoomFactor: 1.0,  intensity: 0.4 },
  { trackId: T.bass,    juliaCOffset: [0, -0.08],    colorShiftOffset: 0.03, zoomFactor: 0.98, intensity: 0.6 },
  { trackId: T.drums,   juliaCOffset: [0.01, 0.01],  colorShiftOffset: 0.2,  zoomFactor: 1.0,  intensity: 0.5 },
  { trackId: T.bells,   juliaCOffset: [0.02, 0.03],  colorShiftOffset: 0.1,  zoomFactor: 1.01, intensity: 0.3 },
];

// ═══════════════════════════════════════════════════════════════
// CAMERA PATH
// ═══════════════════════════════════════════════════════════════

const cameraPath = {
  id: 'camera-mushroom-kingdom',
  keyframes: [
    { beat: 1,   center: [0, 0],         zoom: 0.5,  curve: 'smooth' },   // Intro: wide
    { beat: 17,  center: [0.05, 0.02],   zoom: 0.3,  curve: 'smooth' },   // Theme A: medium zoom
    { beat: 49,  center: [-0.03, 0.05],  zoom: 0.25, curve: 'smooth' },   // Orbit around
    { beat: 81,  center: [0.08, -0.04],  zoom: 0.2,  curve: 'smooth' },   // Theme B: new center
    { beat: 113, center: [-0.06, 0.06],  zoom: 0.18, curve: 'smooth' },
    { beat: 145, center: [0, 0],         zoom: 0.45, curve: 'step' },     // Break: pull back
    { beat: 177, center: [0.04, 0.03],   zoom: 0.15, curve: 'smooth' },   // Return: zoom in
    { beat: 209, center: [-0.1, 0.08],   zoom: 0.06, curve: 'exponential' }, // Climax: deep dive!
    { beat: 225, center: [0.08, -0.06],  zoom: 0.04, curve: 'smooth' },   // Deepest
    { beat: 241, center: [0, 0],         zoom: 0.35, curve: 'smooth' },   // Outro: pull back
    { beat: 256, center: [0, 0],         zoom: 0.6,  curve: 'smooth' },   // Wide finish
  ],
  loopMode: 'none',
  audioModulation: {
    bassSway: 0.25,
    centroidDrift: 0.1,
    beatPulseZoom: 0.2,   // Bouncy beat-synced zoom
  },
};

// Dual-layer for the climax "Star Power" section
const layerSetup = {
  layers: [
    { mode: 'kaleidoscope', opacity: 1.0, blendMode: 'screen' },
    { mode: 'voronoi', opacity: 0.25, blendMode: 'additive' },
  ],
  transitionBeats: 4,
};

// ═══════════════════════════════════════════════════════════════
// COMPOSE
// ═══════════════════════════════════════════════════════════════

const composition = {
  metadata: {
    title: 'Mushroom Kingdom',
    tempo: TEMPO,
    key: KEY,
    timeSignature: { numerator: 4, denominator: 4 },
  },
  tracks,
  history: [{ timestamp: Date.now(), action: 'compose', details: 'Composed "Mushroom Kingdom" — Super Mario-themed NES Chiptune in C major' }],
  visuals: { avatars, fractalInfluences },
  automation,
  visualizationMode: 'voronoi',
  sections,
  blueprint,
  cameraPath,
  layerSetup,
};

// ── Statistics ──────────────────────────────────────────────────

let totalNotes = 0;
for (const track of tracks) {
  totalNotes += track.notes.length;
  console.log(`  ${track.name.padEnd(28)} (${track.instrument.padEnd(6)}) ${String(track.notes.length).padStart(5)} notes`);
}

console.log(`\nTotal: ${totalNotes} notes`);
console.log(`Duration: ${TOTAL_BEATS} beats at ${TEMPO} BPM = ${(TOTAL_BEATS / TEMPO * 60).toFixed(0)}s (~${Math.round(TOTAL_BEATS / TEMPO * 60 / 60)}:${String(Math.round((TOTAL_BEATS / TEMPO * 60) % 60)).padStart(2, '0')})`);
console.log(`Sections: ${sections.length}`);
console.log(`Automation: ${automation.length} lanes`);
console.log(`Camera: ${cameraPath.keyframes.length} keyframes`);

// ── Write ───────────────────────────────────────────────────────

const outPath = join(__dirname, '..', 'compositions', 'mushroom-kingdom.json');
writeFileSync(outPath, JSON.stringify(composition, null, 2));
console.log(`\nWritten to: ${outPath}`);

const statePath = join(__dirname, '..', '.midi-fractal-state.json');
writeFileSync(statePath, JSON.stringify(composition, null, 2));
console.log(`State file updated: ${statePath}`);

console.log('\n=== Chiptune Music Theory Applied ===');
console.log('  Key: C major (bright, heroic overworld)');
console.log('  Scale: C D E F G A B (major / Ionian)');
console.log('  Theme A: I-IV-V-I (Title Screen progression)');
console.log('  Theme B: I-V-vi-IV (Pop Loop — emotional contrast)');
console.log('  Climax: I-bVII-IV-V (Power-Up — bold mixolydian)');
console.log('  Bass: Root+octave bounce (NES triangle wave character)');
console.log('  Harmony: 16th-note broken triads (NES polyphony simulation)');
console.log('  Drums: Driving beat (kick 1,2.5,3 / snare 2,4 / hi-hat 8ths)');
console.log('  Channels: 5 (lead, harmony, bass, drums, bells) — authentic NES');
console.log('  Effects: Near-zero reverb/delay (dry chiptune aesthetic)');
console.log('  Filter: Lead cutoff sweeps simulate pulse width / duty cycle changes');
