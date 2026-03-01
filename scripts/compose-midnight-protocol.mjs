#!/usr/bin/env node
/**
 * "Midnight Protocol" — Darkwave Dorian Synthpop
 *
 * Concept: A dark, groove-driven synthpop track where hope climbs through
 * the night. The Dorian mode's raised 6th (B natural) creates an unexpected
 * major VII chord (C major) that provides warmth within the darkness —
 * the ascending "Dorian Climb" progression (Dm→Gm→C→F) physically rises,
 * creating emotional momentum.
 *
 * Tree of Thought winner: chosen over "Neon Memories" (too standard Am,
 * one-dimensional melancholy) and "Digital Sunrise" (generic major key pop).
 * The Dorian Climb's harmonic complexity + melodic bass riff + dark-but-hopeful
 * mood creates the most musically interesting and emotionally nuanced result.
 *
 * Tempo: 108 BPM | Key: D minor / D Dorian | Duration: ~2:40 (288 beats, 72 bars)
 *
 * Music theory:
 *   - D Dorian scale (D E F G A B C) — minor with raised 6th
 *   - The B natural enables C major (VII) instead of Cm — the key to the "climb"
 *   - Verse: i - iv (Dm - Gm) — dark, brooding, sparse two-chord vamp
 *   - Chorus: i - iv - VII - III (Dm - Gm - C - F) — the Dorian Climb, ascending hope
 *   - Bridge: bVI - VII - i (Bb - C - Dm) — dramatic cadential resolution
 *   - Pre-Chorus: i - VII - iv - VII (Dm - C - Gm - C) — tension building with VII
 *   - Sequenced melodic bass riff — octave jumps + descending line (Blue Monday DNA)
 *   - Off-beat pulsing bass in chorus (interlocking with four-on-the-floor kick)
 *   - Arpeggios: 8th note, up pattern, 2-octave span on synth
 *   - Pads: open voicing strings, sustained whole notes
 *   - Lead: arch contour chorus hook, wave contour verses
 *   - Counter-melody in final sections
 *
 * Arrangement:
 *   Intro (8 bars)        → Arpeggio + pad, dreamy
 *   Verse 1 (8 bars)      → Bass riff + drums + pad
 *   Pre-Chorus 1 (4 bars) → Energy rises, filter opens
 *   Chorus 1 (8 bars)     → Full Dorian Climb, lead melody, full drums
 *   Verse 2 (8 bars)      → Bass riff + drums + arpeggio fuller
 *   Pre-Chorus 2 (4 bars) → More intense build
 *   Chorus 2 (8 bars)     → Fuller, counter-melody added
 *   Bridge (8 bars)       → Stripped, new chords (Bb-C-Dm), atmospheric
 *   Final Chorus (8 bars) → Peak energy, everything
 *   Outro (8 bars)        → Elements fade, return to arpeggio
 */

import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// ── Constants ──────────────────────────────────────────────────

const KEY = { root: 'D', mode: 'minor' };
const TEMPO = 108;
const TOTAL_BEATS = 288; // 72 bars at 4 beats/bar

// D Dorian scale MIDI pitches: D E F G A B C
const P = {
  // Octave 2 (bass)
  D2: 38, E2: 40, F2: 41, G2: 43, A2: 45, B2: 47, C3l: 48,
  // Octave 3 (low)
  C3: 48, D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, B3: 59,
  // Octave 4 (harmony / arpeggio)
  C4: 60, D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, B4: 71,
  // Octave 5 (lead)
  C5: 72, D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, B5: 83,
  // Octave 6 (high lead)
  C6: 84, D6: 86,
  // Chromatic extras
  Bb2: 46, Bb3: 58, Bb4: 70, Bb5: 82,
};

// GM drum mapping
const KICK = 36, SNARE = 38, CLAP = 39, CLOSED_HH = 42, OPEN_HH = 46, CRASH = 49, TOM_LO = 45, TOM_HI = 50;

// ── Track IDs ──────────────────────────────────────────────────

const T = {
  bass:    'trk-mp-bass',
  drums:   'trk-mp-drums',
  arp:     'trk-mp-arp',
  pad:     'trk-mp-pad',
  lead:    'trk-mp-lead',
  counter: 'trk-mp-counter',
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
  bass: [],
  drums: [],
  arp: [],
  pad: [],
  lead: [],
  counter: [],
};

// ═══════════════════════════════════════════════════════════════
// CHORD DEFINITIONS (MIDI pitches for voicings)
// ═══════════════════════════════════════════════════════════════

// Pad voicings — open voicing in octave 3-4 range
const PADS = {
  Dm:  [P.D3, P.A3, P.D4, P.F4],       // root, 5th, oct, min3rd
  Gm:  [P.G3, P.D4, P.G4, P.Bb4],      // root, 5th, oct, min3rd
  C:   [P.C3, P.G3, P.C4, P.E4],       // root, 5th, oct, maj3rd
  F:   [P.F3, P.C4, P.F4, P.A4],       // root, 5th, oct, maj3rd
  Bb:  [P.Bb3, P.F4, P.Bb4, P.D5],     // root, 5th, oct, maj3rd
};

// Arpeggio chord tones — octave 4-5 range for shimmer
const ARPS = {
  Dm:  [P.D4, P.F4, P.A4],
  Gm:  [P.G4, P.Bb4, P.D5],
  C:   [P.C4, P.E4, P.G4],
  F:   [P.F4, P.A4, P.C5],
  Bb:  [P.Bb4, P.D5, P.F5],
};

// Bass roots
const BASS = {
  D: P.D2,   // 38
  G: P.G2,   // 43
  C: P.C3l,  // 48  (C3 = one octave up from C2 for balance)
  F: P.F2,   // 41
  Bb: P.Bb2, // 46
};

// ═══════════════════════════════════════════════════════════════
// SECTION BEAT MAP
// ═══════════════════════════════════════════════════════════════

const SEC = {
  intro:     { start: 1,   end: 33,  bars: 8  },  // beats 1-32
  verse1:    { start: 33,  end: 65,  bars: 8  },  // beats 33-64
  preChorus1:{ start: 65,  end: 81,  bars: 4  },  // beats 65-80
  chorus1:   { start: 81,  end: 113, bars: 8  },  // beats 81-112
  verse2:    { start: 113, end: 145, bars: 8  },  // beats 113-144
  preChorus2:{ start: 145, end: 161, bars: 4  },  // beats 145-160
  chorus2:   { start: 161, end: 193, bars: 8  },  // beats 161-192
  bridge:    { start: 193, end: 225, bars: 8  },  // beats 193-224
  finalCh:   { start: 225, end: 257, bars: 8  },  // beats 225-256
  outro:     { start: 257, end: 289, bars: 8  },  // beats 257-288
};

// ═══════════════════════════════════════════════════════════════
// DRUMS
// ═══════════════════════════════════════════════════════════════

/** Verse/standard beat: kick on 1,3 / clap on 2,4 / hi-hat straight 8ths */
function verseBeat(startBeat, numBars) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Kick on 1, 3
    notes.push(n(KICK, b, 0.25, 105, T.drums));
    notes.push(n(KICK, b + 2, 0.25, 100, T.drums));
    // Clap on 2, 4
    notes.push(n(CLAP, b + 1, 0.25, 90, T.drums));
    notes.push(n(CLAP, b + 3, 0.25, 90, T.drums));
    // Hi-hat straight 8ths with velocity alternation
    for (let i = 0; i < 8; i++) {
      notes.push(n(CLOSED_HH, b + i * 0.5, 0.15, i % 2 === 0 ? 85 : 65, T.drums));
    }
  }
  return notes;
}

/** Chorus beat: four-on-the-floor kick / clap on 2,4 / 16th hi-hats */
function chorusBeat(startBeat, numBars) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Four-on-the-floor kick
    for (let i = 0; i < 4; i++) {
      notes.push(n(KICK, b + i, 0.25, 105 - (i % 2) * 5, T.drums));
    }
    // Clap on 2, 4
    notes.push(n(CLAP, b + 1, 0.25, 95, T.drums));
    notes.push(n(CLAP, b + 3, 0.25, 95, T.drums));
    // 16th note hi-hats
    for (let i = 0; i < 16; i++) {
      notes.push(n(CLOSED_HH, b + i * 0.25, 0.1,
        i % 4 === 0 ? 90 : i % 2 === 0 ? 75 : 60, T.drums));
    }
    // Open hi-hat on "and" of 4 for lift
    notes.push(n(OPEN_HH, b + 3.5, 0.2, 80, T.drums));
  }
  return notes;
}

/** Intro beat: sparse, just kick + soft closed hi-hat */
function introBeat(startBeat, numBars) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Kick on 1 only (sparse)
    if (bar >= 4) { // drums enter halfway through intro
      notes.push(n(KICK, b, 0.25, 85, T.drums));
      notes.push(n(KICK, b + 2, 0.25, 80, T.drums));
    }
    // Soft hi-hat offbeats only (from bar 4)
    if (bar >= 4) {
      for (let i = 0; i < 4; i++) {
        notes.push(n(CLOSED_HH, b + i + 0.5, 0.15, 55, T.drums));
      }
    }
  }
  return notes;
}

/** Bridge beat: half-time feel, spacious */
function bridgeBeat(startBeat, numBars) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Kick on 1 only
    notes.push(n(KICK, b, 0.25, 95, T.drums));
    // Snare on 3 (half-time)
    notes.push(n(SNARE, b + 2, 0.25, 85, T.drums));
    // Sparse hi-hat
    notes.push(n(CLOSED_HH, b + 0.5, 0.15, 60, T.drums));
    notes.push(n(CLOSED_HH, b + 1.5, 0.15, 55, T.drums));
    notes.push(n(CLOSED_HH, b + 2.5, 0.15, 60, T.drums));
    notes.push(n(CLOSED_HH, b + 3.5, 0.15, 55, T.drums));
  }
  return notes;
}

/** Pre-chorus build: snare roll accelerating over last 2 bars */
function preChorusBuild(startBeat, numBars) {
  const notes = [];
  // First 2 bars: standard verse beat
  notes.push(...verseBeat(startBeat, Math.max(0, numBars - 2)));
  // Last 2 bars: build with accelerating snare
  const buildStart = startBeat + (numBars - 2) * 4;
  for (let bar = 0; bar < 2; bar++) {
    const b = buildStart + bar * 4;
    // Kick continues
    notes.push(n(KICK, b, 0.25, 105, T.drums));
    notes.push(n(KICK, b + 2, 0.25, 100, T.drums));
    // Accelerating snare fill
    if (bar === 0) {
      // 8th note snare
      for (let i = 0; i < 8; i++) {
        notes.push(n(SNARE, b + i * 0.5, 0.2, 70 + i * 3, T.drums));
      }
    } else {
      // 16th note snare roll
      for (let i = 0; i < 16; i++) {
        notes.push(n(SNARE, b + i * 0.25, 0.15, 75 + i * 2, T.drums));
      }
    }
    // Hi-hat continues
    for (let i = 0; i < 8; i++) {
      notes.push(n(CLOSED_HH, b + i * 0.5, 0.15, 80, T.drums));
    }
  }
  return notes;
}

/** Outro beat: fading, stripping down */
function outroBeat(startBeat, numBars) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    if (bar < 4) {
      // First 4 bars: verse-like but softening
      notes.push(n(KICK, b, 0.25, 90 - bar * 5, T.drums));
      notes.push(n(KICK, b + 2, 0.25, 85 - bar * 5, T.drums));
      notes.push(n(CLAP, b + 1, 0.25, 80 - bar * 5, T.drums));
      notes.push(n(CLAP, b + 3, 0.25, 80 - bar * 5, T.drums));
      for (let i = 0; i < 8; i++) {
        notes.push(n(CLOSED_HH, b + i * 0.5, 0.15, 60 - bar * 3, T.drums));
      }
    } else if (bar < 6) {
      // Bars 5-6: kick only
      notes.push(n(KICK, b, 0.25, 70, T.drums));
    }
    // Bars 7-8: silence (drums gone)
  }
  return notes;
}

/** Snare fill for transitions (1 bar) */
function snareFill(startBeat) {
  const notes = [];
  for (let i = 0; i < 8; i++) {
    notes.push(n(SNARE, startBeat + i * 0.25, 0.2, 70 + i * 4, T.drums));
  }
  // Crash on the downbeat after
  notes.push(n(CRASH, startBeat + 2, 0.5, 110, T.drums));
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// BASS — The "Midnight Protocol" Sequenced Melodic Riff
// ═══════════════════════════════════════════════════════════════

/**
 * The signature bass riff — 2-bar pattern with octave jumps and descending line.
 * This IS the song. Blue Monday DNA meets Depeche Mode groove.
 *
 * Pattern (D root version, 8th notes):
 *   Bar 1: D2 . D3 D2 | F2 E2 D2 A2
 *   Bar 2: D2 . D3 D2 | G2 F2 E2 D2
 *
 * The octave jump (D2→D3) on beat 2 is the hook.
 * The descending line (F-E-D or G-F-E-D) is the movement.
 * Beat 1.5 rest creates syncopation with the kick.
 */
function bassRiff(startBeat, rootPitch, trackId) {
  const root = rootPitch;
  const oct = root + 12; // octave up
  const notes = [];

  // Bar 1: root . oct root | min3rd 2nd root 5th
  notes.push(n(root,     startBeat,       0.35, 95, trackId));
  // beat 1.5: rest (syncopation)
  notes.push(n(oct,      startBeat + 1,   0.3,  90, trackId));  // octave jump!
  notes.push(n(root,     startBeat + 1.5, 0.3,  85, trackId));
  notes.push(n(root + 3, startBeat + 2,   0.3,  88, trackId));  // minor 3rd (F for D)
  notes.push(n(root + 2, startBeat + 2.5, 0.3,  82, trackId));  // 2nd (E for D)
  notes.push(n(root,     startBeat + 3,   0.3,  90, trackId));  // root
  notes.push(n(root + 7, startBeat + 3.5, 0.3,  85, trackId));  // 5th (A for D)

  // Bar 2: root . oct root | 4th min3rd 2nd root
  notes.push(n(root,     startBeat + 4,   0.35, 95, trackId));
  // beat 5.5: rest
  notes.push(n(oct,      startBeat + 5,   0.3,  90, trackId));  // octave jump!
  notes.push(n(root,     startBeat + 5.5, 0.3,  85, trackId));
  notes.push(n(root + 5, startBeat + 6,   0.3,  88, trackId));  // 4th (G for D)
  notes.push(n(root + 3, startBeat + 6.5, 0.3,  82, trackId));  // minor 3rd (F for D)
  notes.push(n(root + 2, startBeat + 7,   0.3,  80, trackId));  // 2nd (E for D)
  notes.push(n(root,     startBeat + 7.5, 0.3,  85, trackId));  // root

  return notes;
}

/** Off-beat pulsing bass — for chorus sections where the riff gives way to groove */
function pulsingBass(startBeat, numBeats, rootPitch, trackId) {
  const notes = [];
  for (let beat = 0; beat < numBeats; beat++) {
    // Off-beat 8th notes (between kicks)
    notes.push(n(rootPitch, startBeat + beat + 0.5, 0.3,
      beat % 2 === 0 ? 92 : 82, trackId));
  }
  return notes;
}

/** Simple sustained bass for bridge — long held notes */
function sustainedBass(startBeat, numBeats, rootPitch, trackId) {
  return [n(rootPitch, startBeat, numBeats - 0.25, 85, trackId)];
}

// ═══════════════════════════════════════════════════════════════
// ARPEGGIOS — Shimmer Layer
// ═══════════════════════════════════════════════════════════════

/** Arpeggio: 8th note up pattern, 2-octave span */
function arpeggio(startBeat, numBeats, chordPitches, trackId, velocity = 70) {
  const notes = [];
  // Build 2-octave arp pattern from triad
  const pattern = [
    chordPitches[0], chordPitches[1], chordPitches[2],
    chordPitches[0] + 12, chordPitches[1] + 12, chordPitches[2] + 12,
  ];
  let idx = 0;
  for (let beat = 0; beat < numBeats; beat += 0.5) {
    const pitch = pattern[idx % pattern.length];
    notes.push(n(pitch, startBeat + beat, 0.25, velocity - (idx % 3) * 5, trackId));
    idx++;
  }
  return notes;
}

/** Sparse arpeggio — quarter notes only, for verse texture */
function sparseArp(startBeat, numBeats, chordPitches, trackId, velocity = 60) {
  const notes = [];
  let idx = 0;
  for (let beat = 0; beat < numBeats; beat += 1) {
    const pitch = chordPitches[idx % chordPitches.length];
    notes.push(n(pitch, startBeat + beat, 0.5, velocity, trackId));
    idx++;
  }
  return notes;
}

// ═══════════════════════════════════════════════════════════════
// PAD VOICINGS — Warmth Layer
// ═══════════════════════════════════════════════════════════════

/** Pad chord: whole note sustain */
function padChord(startBeat, numBeats, chordPitches, trackId, velocity = 60) {
  return chordPitches.map(pitch =>
    n(pitch, startBeat, numBeats - 0.1, velocity, trackId)
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION COMPOSITION
// ═══════════════════════════════════════════════════════════════

// ── INTRO (beats 1-32): Arpeggio + pad emerge from darkness ──
{
  const s = SEC.intro;

  // Pad: Dm sustained for 8 bars, very soft
  allNotes.pad.push(...padChord(s.start, 16, PADS.Dm, T.pad, 45));
  allNotes.pad.push(...padChord(s.start + 16, 16, PADS.Gm, T.pad, 50));

  // Arp: starts at bar 3 (beat 9), sparse at first then 8th notes
  allNotes.arp.push(...sparseArp(s.start + 8, 8, ARPS.Dm, T.arp, 50));
  allNotes.arp.push(...arpeggio(s.start + 16, 16, ARPS.Gm, T.arp, 55));

  // Drums: sparse entry in second half
  allNotes.drums.push(...introBeat(s.start, 8));
}

// ── VERSE 1 (beats 33-64): Bass riff enters — the groove locks in ──
{
  const s = SEC.verse1;

  // Bass riff: 2-bar pattern on D root, repeated 4 times
  for (let i = 0; i < 4; i++) {
    allNotes.bass.push(...bassRiff(s.start + i * 8, BASS.D, T.bass));
  }

  // Pad: Dm (4 bars) → Gm (4 bars), repeating
  allNotes.pad.push(...padChord(s.start, 8, PADS.Dm, T.pad, 55));
  allNotes.pad.push(...padChord(s.start + 8, 8, PADS.Gm, T.pad, 55));
  allNotes.pad.push(...padChord(s.start + 16, 8, PADS.Dm, T.pad, 55));
  allNotes.pad.push(...padChord(s.start + 24, 8, PADS.Gm, T.pad, 58));

  // Arp: very sparse, just quarter notes on Dm/Gm
  allNotes.arp.push(...sparseArp(s.start, 8, ARPS.Dm, T.arp, 50));
  allNotes.arp.push(...sparseArp(s.start + 8, 8, ARPS.Gm, T.arp, 50));
  allNotes.arp.push(...sparseArp(s.start + 16, 8, ARPS.Dm, T.arp, 55));
  allNotes.arp.push(...sparseArp(s.start + 24, 8, ARPS.Gm, T.arp, 55));

  // Drums: verse beat
  allNotes.drums.push(...verseBeat(s.start, 8));

  // Lead: verse melody — wave contour, stepwise, conversational
  // 4-bar phrase repeated with variation
  const t = T.lead;

  // Phrase 1 (bars 1-4 of verse): D4 → F4 → E4 → D4, rising to A4
  allNotes.lead.push(
    n(P.D4, s.start,       0.75, 80, t),
    n(P.E4, s.start + 1,   0.5,  75, t),
    n(P.F4, s.start + 1.5, 1.0,  85, t),
    // rest at beat 3
    n(P.E4, s.start + 3,   0.5,  75, t),
    n(P.D4, s.start + 3.5, 0.5,  80, t),

    n(P.F4, s.start + 4,   0.75, 82, t),
    n(P.G4, s.start + 5,   0.5,  78, t),
    n(P.A4, s.start + 5.5, 1.0,  88, t),  // peak
    n(P.G4, s.start + 7,   0.5,  75, t),
    n(P.F4, s.start + 7.5, 0.5,  72, t),
  );

  // Phrase 2 (bars 5-8): variation, descending resolution
  allNotes.lead.push(
    n(P.D4, s.start + 8,    0.75, 78, t),
    n(P.E4, s.start + 9,    0.5,  72, t),
    n(P.F4, s.start + 9.5,  1.0,  82, t),
    n(P.G4, s.start + 11,   0.5,  75, t),
    n(P.E4, s.start + 11.5, 0.75, 78, t),

    n(P.D4, s.start + 12,   0.5,  80, t),
    n(P.F4, s.start + 13,   0.75, 82, t),
    n(P.E4, s.start + 14,   0.5,  75, t),
    n(P.D4, s.start + 14.5, 1.5,  85, t, 'tenuto'),  // sustained resolution
  );

  // Repeat verse melody for second half with slight variation
  allNotes.lead.push(
    n(P.D4, s.start + 16,   0.75, 82, t),
    n(P.F4, s.start + 17,   0.5,  78, t),
    n(P.G4, s.start + 17.5, 1.0,  88, t),
    n(P.A4, s.start + 19,   0.5,  80, t),
    n(P.G4, s.start + 19.5, 0.5,  82, t),

    n(P.A4, s.start + 20,   0.75, 85, t),
    n(P.G4, s.start + 21,   0.5,  78, t),
    n(P.F4, s.start + 21.5, 0.5,  75, t),
    n(P.E4, s.start + 22,   0.75, 80, t),
    n(P.D4, s.start + 23,   1.0,  85, t, 'tenuto'),
  );

  allNotes.lead.push(
    n(P.D4, s.start + 24,   0.75, 78, t),
    n(P.E4, s.start + 25,   0.5,  72, t),
    n(P.F4, s.start + 25.5, 0.75, 80, t),
    n(P.E4, s.start + 26.5, 0.5,  75, t),
    n(P.D4, s.start + 27,   0.5,  78, t),
    n(P.C4, s.start + 28,   0.75, 82, t),
    n(P.D4, s.start + 29,   2.0,  85, t, 'tenuto'),  // long resolve to root
  );
}

// ── PRE-CHORUS 1 (beats 65-80): Rising energy ──
{
  const s = SEC.preChorus1;

  // Chords: Dm - C - Gm - C (i - VII - iv - VII)
  // Bass: off-beat pulsing, rising
  allNotes.bass.push(
    ...pulsingBass(s.start, 4, BASS.D, T.bass),
    ...pulsingBass(s.start + 4, 4, BASS.C, T.bass),
    ...pulsingBass(s.start + 8, 4, BASS.G, T.bass),
    ...pulsingBass(s.start + 12, 4, BASS.C, T.bass),
  );

  // Pad: Dm - C - Gm - C
  allNotes.pad.push(
    ...padChord(s.start, 4, PADS.Dm, T.pad, 62),
    ...padChord(s.start + 4, 4, PADS.C, T.pad, 65),
    ...padChord(s.start + 8, 4, PADS.Gm, T.pad, 62),
    ...padChord(s.start + 12, 4, PADS.C, T.pad, 68),
  );

  // Arp: 8th notes, building
  allNotes.arp.push(
    ...arpeggio(s.start, 4, ARPS.Dm, T.arp, 62),
    ...arpeggio(s.start + 4, 4, ARPS.C, T.arp, 65),
    ...arpeggio(s.start + 8, 4, ARPS.Gm, T.arp, 68),
    ...arpeggio(s.start + 12, 4, ARPS.C, T.arp, 72),
  );

  // Drums: building with snare roll
  allNotes.drums.push(...preChorusBuild(s.start, 4));

  // Lead: rising line building tension
  const t = T.lead;
  allNotes.lead.push(
    n(P.D4, s.start,     0.5, 82, t),
    n(P.E4, s.start + 0.5, 0.5, 78, t),
    n(P.F4, s.start + 1, 1.0, 85, t),
    n(P.G4, s.start + 2.5, 0.5, 82, t),
    n(P.A4, s.start + 3, 1.0, 88, t),

    n(P.G4, s.start + 4, 0.5, 85, t),
    n(P.A4, s.start + 5, 0.5, 88, t),
    n(P.B4, s.start + 5.5, 1.5, 92, t, 'accent'),  // the B natural! Dorian brightness

    // Rising more
    n(P.A4, s.start + 8,   0.5, 85, t),
    n(P.B4, s.start + 8.5, 0.5, 88, t),
    n(P.C5, s.start + 9,   1.0, 92, t, 'accent'),
    n(P.D5, s.start + 10.5, 0.5, 88, t),
    n(P.C5, s.start + 11,  1.0, 90, t),

    // Final push
    n(P.D5, s.start + 12,  0.5, 92, t),
    n(P.E5, s.start + 12.5, 0.5, 90, t),
    n(P.F5, s.start + 13,  0.5, 95, t, 'accent'),
    n(P.E5, s.start + 13.5, 0.5, 90, t),
    n(P.D5, s.start + 14,  2.0, 95, t, 'accent'),  // held, anticipating chorus
  );
}

// ── CHORUS 1 (beats 81-112): The Dorian Climb — hope ascending ──
{
  const s = SEC.chorus1;

  // The Dorian Climb: Dm → Gm → C → F (i - iv - VII - III)
  // Each chord = 2 bars (8 beats), repeat twice for 8 bars

  const chorusChords = [
    { root: BASS.D, pad: PADS.Dm, arp: ARPS.Dm, beats: 8 },
    { root: BASS.G, pad: PADS.Gm, arp: ARPS.Gm, beats: 8 },
    { root: BASS.C, pad: PADS.C,  arp: ARPS.C,  beats: 8 },
    { root: BASS.F, pad: PADS.F,  arp: ARPS.F,  beats: 8 },
  ];

  let beat = s.start;
  for (const ch of chorusChords) {
    allNotes.bass.push(...pulsingBass(beat, ch.beats, ch.root, T.bass));
    allNotes.pad.push(...padChord(beat, ch.beats, ch.pad, T.pad, 65));
    allNotes.arp.push(...arpeggio(beat, ch.beats, ch.arp, T.arp, 72));
    beat += ch.beats;
  }

  // Drums: chorus beat (four-on-the-floor)
  allNotes.drums.push(n(CRASH, s.start, 0.5, 110, T.drums));  // crash on downbeat
  allNotes.drums.push(...chorusBeat(s.start, 8));

  // Lead: THE CHORUS HOOK — arch contour, memorable, singable
  // The melody follows the ascending Dorian Climb
  const t = T.lead;

  // Over Dm (beats 81-88): establish the hook — D5 based
  allNotes.lead.push(
    n(P.D5, s.start,       0.5,  95, t, 'accent'),
    n(P.F5, s.start + 0.5, 0.5,  90, t),
    n(P.E5, s.start + 1,   0.75, 88, t),
    n(P.D5, s.start + 2,   0.5,  92, t),
    n(P.C5, s.start + 2.5, 0.5,  85, t),
    n(P.D5, s.start + 3,   1.0,  90, t),
    // rest
    n(P.D5, s.start + 4.5, 0.5,  88, t),
    n(P.E5, s.start + 5,   0.5,  90, t),
    n(P.F5, s.start + 5.5, 1.0,  95, t, 'accent'),
    n(P.E5, s.start + 7,   0.5,  85, t),
    n(P.D5, s.start + 7.5, 0.5,  88, t),
  );

  // Over Gm (beats 89-96): answer phrase, climbing — G-based
  allNotes.lead.push(
    n(P.G5, s.start + 8,   0.5,  95, t, 'accent'),
    n(P.A5, s.start + 8.5, 0.5,  90, t),
    n(P.G5, s.start + 9,   0.75, 88, t),
    n(P.F5, s.start + 10,  0.5,  85, t),
    n(P.G5, s.start + 10.5,0.5,  92, t),
    n(P.A5, s.start + 11,  1.0,  95, t, 'accent'),  // climbing!
    // rest
    n(P.G5, s.start + 12.5,0.5,  88, t),
    n(P.A5, s.start + 13,  0.5,  92, t),
    n(P.B5, s.start + 13.5,1.5,  98, t, 'accent'),  // B natural! THE Dorian note
  );

  // Over C (beats 97-104): peak — the warmth of the major VII
  allNotes.lead.push(
    n(P.C6, s.start + 16,  0.75, 100, t, 'accent'),  // THE PEAK — C6!
    n(P.B5, s.start + 17,  0.5,  92, t),
    n(P.A5, s.start + 17.5,0.5,  88, t),
    n(P.G5, s.start + 18,  1.0,  90, t),
    // rest
    n(P.A5, s.start + 19.5,0.5,  88, t),
    n(P.B5, s.start + 20,  0.5,  92, t),
    n(P.C6, s.start + 20.5,0.75, 98, t, 'accent'),
    n(P.B5, s.start + 21.5,0.5,  88, t),
    n(P.A5, s.start + 22,  0.5,  85, t),
    n(P.G5, s.start + 22.5,1.5,  90, t),
  );

  // Over F (beats 105-112): resolution — warm descent
  allNotes.lead.push(
    n(P.F5, s.start + 24,  0.75, 95, t, 'accent'),
    n(P.G5, s.start + 25,  0.5,  88, t),
    n(P.A5, s.start + 25.5,1.0,  92, t),
    n(P.G5, s.start + 27,  0.5,  85, t),
    n(P.F5, s.start + 27.5,0.75, 88, t),

    n(P.E5, s.start + 28.5,0.5,  82, t),
    n(P.D5, s.start + 29,  0.5,  85, t),
    n(P.E5, s.start + 29.5,0.5,  82, t),
    n(P.D5, s.start + 30,  2.0,  90, t, 'tenuto'),  // resolve to D
  );
}

// ── VERSE 2 (beats 113-144): Fuller return of the bass riff ──
{
  const s = SEC.verse2;

  // Bass riff returns (same as V1)
  for (let i = 0; i < 4; i++) {
    allNotes.bass.push(...bassRiff(s.start + i * 8, BASS.D, T.bass));
  }

  // Pad: Dm/Gm alternating, slightly louder
  allNotes.pad.push(
    ...padChord(s.start, 8, PADS.Dm, T.pad, 58),
    ...padChord(s.start + 8, 8, PADS.Gm, T.pad, 60),
    ...padChord(s.start + 16, 8, PADS.Dm, T.pad, 58),
    ...padChord(s.start + 24, 8, PADS.Gm, T.pad, 62),
  );

  // Arp: fuller 8th notes now (not sparse)
  allNotes.arp.push(
    ...arpeggio(s.start, 8, ARPS.Dm, T.arp, 55),
    ...arpeggio(s.start + 8, 8, ARPS.Gm, T.arp, 58),
    ...arpeggio(s.start + 16, 8, ARPS.Dm, T.arp, 60),
    ...arpeggio(s.start + 24, 8, ARPS.Gm, T.arp, 62),
  );

  // Drums: verse beat
  allNotes.drums.push(...verseBeat(s.start, 8));

  // Lead: variation of V1 melody, slightly more active
  const t = T.lead;
  allNotes.lead.push(
    n(P.D4, s.start,       0.5,  82, t),
    n(P.F4, s.start + 0.5, 0.5,  78, t),
    n(P.G4, s.start + 1,   0.75, 85, t),
    n(P.A4, s.start + 2,   0.5,  88, t),
    n(P.G4, s.start + 2.5, 0.5,  82, t),
    n(P.F4, s.start + 3,   1.0,  85, t),

    n(P.E4, s.start + 4,   0.5,  80, t),
    n(P.F4, s.start + 4.5, 0.5,  82, t),
    n(P.G4, s.start + 5,   0.75, 85, t),
    n(P.A4, s.start + 6,   0.75, 90, t, 'accent'),
    n(P.G4, s.start + 7,   0.5,  82, t),
    n(P.F4, s.start + 7.5, 0.5,  78, t),
  );

  // Second phrase
  allNotes.lead.push(
    n(P.D4, s.start + 8,    0.75, 80, t),
    n(P.E4, s.start + 9,    0.5,  78, t),
    n(P.G4, s.start + 9.5,  0.75, 85, t),
    n(P.A4, s.start + 10.5, 0.5,  82, t),
    n(P.B4, s.start + 11,   1.0,  88, t, 'accent'),  // B natural hint

    n(P.A4, s.start + 12,   0.5,  85, t),
    n(P.G4, s.start + 12.5, 0.5,  80, t),
    n(P.F4, s.start + 13,   0.75, 82, t),
    n(P.E4, s.start + 14,   0.5,  78, t),
    n(P.D4, s.start + 14.5, 1.5,  85, t, 'tenuto'),
  );

  // Third phrase — more urgency
  allNotes.lead.push(
    n(P.F4, s.start + 16,   0.5,  85, t),
    n(P.G4, s.start + 16.5, 0.5,  82, t),
    n(P.A4, s.start + 17,   0.75, 90, t),
    n(P.B4, s.start + 18,   0.5,  88, t),
    n(P.A4, s.start + 18.5, 0.5,  85, t),
    n(P.G4, s.start + 19,   1.0,  88, t),

    n(P.A4, s.start + 20,   0.5,  85, t),
    n(P.G4, s.start + 20.5, 0.5,  82, t),
    n(P.F4, s.start + 21,   0.75, 85, t),
    n(P.E4, s.start + 22,   0.75, 80, t),
    n(P.D4, s.start + 23,   1.0,  82, t),
  );

  // Fourth phrase — anticipate pre-chorus
  allNotes.lead.push(
    n(P.D4, s.start + 24,   0.5,  80, t),
    n(P.E4, s.start + 24.5, 0.5,  78, t),
    n(P.F4, s.start + 25,   0.75, 82, t),
    n(P.A4, s.start + 26,   0.75, 88, t, 'accent'),
    n(P.G4, s.start + 27,   0.5,  82, t),
    n(P.E4, s.start + 27.5, 0.5,  78, t),
    n(P.D4, s.start + 28,   0.75, 85, t),
    n(P.C4, s.start + 29,   0.5,  80, t),
    n(P.D4, s.start + 29.5, 2.0,  88, t, 'tenuto'),
  );
}

// ── PRE-CHORUS 2 (beats 145-160): More intense build ──
{
  const s = SEC.preChorus2;

  // Same chord progression: Dm - C - Gm - C but louder
  allNotes.bass.push(
    ...pulsingBass(s.start, 4, BASS.D, T.bass),
    ...pulsingBass(s.start + 4, 4, BASS.C, T.bass),
    ...pulsingBass(s.start + 8, 4, BASS.G, T.bass),
    ...pulsingBass(s.start + 12, 4, BASS.C, T.bass),
  );

  allNotes.pad.push(
    ...padChord(s.start, 4, PADS.Dm, T.pad, 65),
    ...padChord(s.start + 4, 4, PADS.C, T.pad, 68),
    ...padChord(s.start + 8, 4, PADS.Gm, T.pad, 65),
    ...padChord(s.start + 12, 4, PADS.C, T.pad, 72),
  );

  allNotes.arp.push(
    ...arpeggio(s.start, 4, ARPS.Dm, T.arp, 68),
    ...arpeggio(s.start + 4, 4, ARPS.C, T.arp, 72),
    ...arpeggio(s.start + 8, 4, ARPS.Gm, T.arp, 75),
    ...arpeggio(s.start + 12, 4, ARPS.C, T.arp, 78),
  );

  allNotes.drums.push(...preChorusBuild(s.start, 4));

  // Lead: more intense rising line
  const t = T.lead;
  allNotes.lead.push(
    n(P.D5, s.start,      0.5,  88, t),
    n(P.E5, s.start + 0.5, 0.5, 85, t),
    n(P.F5, s.start + 1,  1.0,  92, t, 'accent'),
    n(P.E5, s.start + 2.5, 0.5, 85, t),
    n(P.D5, s.start + 3,  0.5,  88, t),

    n(P.E5, s.start + 4,  0.5,  90, t),
    n(P.G5, s.start + 4.5, 0.5, 88, t),
    n(P.A5, s.start + 5,  1.5,  95, t, 'accent'),

    n(P.B5, s.start + 8,  0.5,  92, t),
    n(P.A5, s.start + 8.5, 0.5, 88, t),
    n(P.B5, s.start + 9,  0.5,  92, t),
    n(P.C6, s.start + 9.5, 1.5, 98, t, 'accent'),
    n(P.B5, s.start + 11.5, 0.5, 90, t),

    n(P.C6, s.start + 12,  0.5,  95, t),
    n(P.D6, s.start + 12.5, 0.5, 92, t),
    n(P.C6, s.start + 13,  0.5,  95, t),
    n(P.D6, s.start + 13.5, 0.5, 98, t, 'accent'),
    n(P.C6, s.start + 14,  2.0, 100, t, 'accent'),  // sustained peak
  );
}

// ── CHORUS 2 (beats 161-192): Fuller with counter-melody ──
{
  const s = SEC.chorus2;

  const chorusChords = [
    { root: BASS.D, pad: PADS.Dm, arp: ARPS.Dm, beats: 8 },
    { root: BASS.G, pad: PADS.Gm, arp: ARPS.Gm, beats: 8 },
    { root: BASS.C, pad: PADS.C,  arp: ARPS.C,  beats: 8 },
    { root: BASS.F, pad: PADS.F,  arp: ARPS.F,  beats: 8 },
  ];

  let beat = s.start;
  for (const ch of chorusChords) {
    allNotes.bass.push(...pulsingBass(beat, ch.beats, ch.root, T.bass));
    allNotes.pad.push(...padChord(beat, ch.beats, ch.pad, T.pad, 68));
    allNotes.arp.push(...arpeggio(beat, ch.beats, ch.arp, T.arp, 75));
    beat += ch.beats;
  }

  allNotes.drums.push(n(CRASH, s.start, 0.5, 115, T.drums));
  allNotes.drums.push(...chorusBeat(s.start, 8));

  // Lead: same chorus hook but slightly more confident
  const t = T.lead;

  // Over Dm
  allNotes.lead.push(
    n(P.D5, s.start,       0.5,  98, t, 'accent'),
    n(P.F5, s.start + 0.5, 0.5,  92, t),
    n(P.E5, s.start + 1,   0.75, 90, t),
    n(P.D5, s.start + 2,   0.5,  95, t),
    n(P.C5, s.start + 2.5, 0.5,  88, t),
    n(P.D5, s.start + 3,   1.0,  92, t),
    n(P.D5, s.start + 4.5, 0.5,  90, t),
    n(P.E5, s.start + 5,   0.5,  92, t),
    n(P.F5, s.start + 5.5, 1.0,  98, t, 'accent'),
    n(P.E5, s.start + 7,   0.5,  88, t),
    n(P.D5, s.start + 7.5, 0.5,  90, t),
  );

  // Over Gm
  allNotes.lead.push(
    n(P.G5, s.start + 8,    0.5,  98, t, 'accent'),
    n(P.A5, s.start + 8.5,  0.5,  92, t),
    n(P.G5, s.start + 9,    0.75, 90, t),
    n(P.F5, s.start + 10,   0.5,  88, t),
    n(P.G5, s.start + 10.5, 0.5,  95, t),
    n(P.A5, s.start + 11,   1.0,  98, t, 'accent'),
    n(P.G5, s.start + 12.5, 0.5,  90, t),
    n(P.A5, s.start + 13,   0.5,  95, t),
    n(P.B5, s.start + 13.5, 1.5,  100, t, 'accent'),
  );

  // Over C — peak
  allNotes.lead.push(
    n(P.C6, s.start + 16,   0.75, 105, t, 'accent'),
    n(P.B5, s.start + 17,   0.5,  95, t),
    n(P.A5, s.start + 17.5, 0.5,  90, t),
    n(P.G5, s.start + 18,   1.0,  92, t),
    n(P.A5, s.start + 19.5, 0.5,  90, t),
    n(P.B5, s.start + 20,   0.5,  95, t),
    n(P.C6, s.start + 20.5, 0.75, 100, t, 'accent'),
    n(P.B5, s.start + 21.5, 0.5,  90, t),
    n(P.A5, s.start + 22,   0.5,  88, t),
    n(P.G5, s.start + 22.5, 1.5,  92, t),
  );

  // Over F — resolve
  allNotes.lead.push(
    n(P.F5, s.start + 24,   0.75, 98, t, 'accent'),
    n(P.G5, s.start + 25,   0.5,  90, t),
    n(P.A5, s.start + 25.5, 1.0,  95, t),
    n(P.G5, s.start + 27,   0.5,  88, t),
    n(P.F5, s.start + 27.5, 0.75, 90, t),
    n(P.E5, s.start + 28.5, 0.5,  85, t),
    n(P.D5, s.start + 29,   0.5,  88, t),
    n(P.E5, s.start + 29.5, 0.5,  85, t),
    n(P.D5, s.start + 30,   2.0,  92, t, 'tenuto'),
  );

  // ── COUNTER-MELODY (bells, contrary motion) ──
  const c = T.counter;
  // A3-based counter moving against the lead's D5-based melody
  allNotes.counter.push(
    // Over Dm: low, anchoring
    n(P.A4, s.start + 1,   1.0,  65, c),
    n(P.G4, s.start + 2.5, 0.5,  60, c),
    n(P.F4, s.start + 3.5, 1.0,  62, c),
    n(P.A4, s.start + 5,   0.75, 65, c),
    n(P.G4, s.start + 6,   1.0,  60, c),

    // Over Gm: moving up as lead stays high
    n(P.D4, s.start + 8,   0.75, 62, c),
    n(P.E4, s.start + 9,   0.5,  60, c),
    n(P.F4, s.start + 9.5, 1.0,  65, c),
    n(P.D4, s.start + 11,  1.0,  62, c),
    n(P.E4, s.start + 12,  1.0,  60, c),
    n(P.F4, s.start + 13.5, 1.5, 65, c),

    // Over C: contrary to lead's descent
    n(P.E4, s.start + 16,   0.75, 65, c),
    n(P.F4, s.start + 17,   0.5,  62, c),
    n(P.G4, s.start + 17.5, 1.0,  68, c),
    n(P.E4, s.start + 19,   1.0,  62, c),
    n(P.F4, s.start + 20.5, 0.75, 65, c),
    n(P.E4, s.start + 21.5, 1.5,  60, c),

    // Over F: descending as lead resolves
    n(P.C4, s.start + 24,   0.75, 62, c),
    n(P.D4, s.start + 25,   0.5,  60, c),
    n(P.E4, s.start + 25.5, 1.0,  65, c),
    n(P.D4, s.start + 27,   0.75, 62, c),
    n(P.C4, s.start + 28,   0.5,  60, c),
    n(P.A3, s.start + 29,   2.0,  65, c, 'tenuto'),
  );
}

// ── BRIDGE (beats 193-224): New harmonic territory — Bb → C → Dm ──
{
  const s = SEC.bridge;

  // Chords: Bb - C - Dm (bVI - VII - i) — dramatic cadential motion
  // 2 repetitions of the 3-chord cycle across 8 bars (each chord ~2.67 bars ≈ 3+3+2 bars)
  // Simplified: Bb(4 bars) → C(2 bars) → Dm(2 bars), repeat

  // Bass: sustained notes for contrast (no riff, no pulsing)
  allNotes.bass.push(
    ...sustainedBass(s.start, 8, BASS.Bb, T.bass),
    ...sustainedBass(s.start + 8, 4, BASS.C, T.bass),
    ...sustainedBass(s.start + 12, 4, BASS.D, T.bass),
    ...sustainedBass(s.start + 16, 8, BASS.Bb, T.bass),
    ...sustainedBass(s.start + 24, 4, BASS.C, T.bass),
    ...sustainedBass(s.start + 28, 4, BASS.D, T.bass),
  );

  // Pad: full, atmospheric
  allNotes.pad.push(
    ...padChord(s.start, 8, PADS.Bb, T.pad, 68),
    ...padChord(s.start + 8, 4, PADS.C, T.pad, 65),
    ...padChord(s.start + 12, 4, PADS.Dm, T.pad, 62),
    ...padChord(s.start + 16, 8, PADS.Bb, T.pad, 70),
    ...padChord(s.start + 24, 4, PADS.C, T.pad, 68),
    ...padChord(s.start + 28, 4, PADS.Dm, T.pad, 65),
  );

  // Arp: sparse, atmospheric
  allNotes.arp.push(
    ...sparseArp(s.start, 8, ARPS.Bb, T.arp, 55),
    ...sparseArp(s.start + 8, 4, ARPS.C, T.arp, 55),
    ...sparseArp(s.start + 12, 4, ARPS.Dm, T.arp, 50),
    ...sparseArp(s.start + 16, 8, ARPS.Bb, T.arp, 58),
    ...arpeggio(s.start + 24, 4, ARPS.C, T.arp, 60),    // builds back
    ...arpeggio(s.start + 28, 4, ARPS.Dm, T.arp, 65),
  );

  // Drums: half-time bridge
  allNotes.drums.push(...bridgeBeat(s.start, 6));
  // Last 2 bars: build back into final chorus
  allNotes.drums.push(...snareFill(s.start + 28));
  allNotes.drums.push(...snareFill(s.start + 30));

  // Lead: new melodic material over Bb, contemplative
  const t = T.lead;
  allNotes.lead.push(
    // Over Bb — new, wide intervals, emotional
    n(P.D5, s.start,       1.0,  85, t),
    n(P.F5, s.start + 1.5, 1.0,  82, t),
    n(P.D5, s.start + 3,   0.75, 80, t),
    n(P.Bb4, s.start + 4,  1.5,  88, t, 'tenuto'),  // Bb! Bridge color
    n(P.C5, s.start + 6,   1.0,  82, t),
    n(P.D5, s.start + 7.5, 0.5,  78, t),

    // Over C → Dm: resolution
    n(P.E5, s.start + 8,   1.0,  85, t),
    n(P.C5, s.start + 9.5, 0.75, 80, t),
    n(P.D5, s.start + 10.5,1.5,  88, t, 'tenuto'),
    n(P.A4, s.start + 12,  1.0,  82, t),
    n(P.D5, s.start + 13.5,1.0,  78, t),
    n(P.F4, s.start + 15,  1.0,  80, t),

    // Second pass — more urgency building to final chorus
    n(P.D5, s.start + 16,  0.75, 88, t),
    n(P.F5, s.start + 17,  0.5,  85, t),
    n(P.G5, s.start + 17.5,1.0,  90, t),
    n(P.F5, s.start + 19,  0.5,  82, t),
    n(P.D5, s.start + 19.5,0.5,  85, t),
    n(P.Bb4, s.start + 20, 1.0,  88, t),
    n(P.C5, s.start + 21.5,0.75, 85, t),
    n(P.D5, s.start + 22.5,1.5,  90, t, 'accent'),

    // Over C → Dm: building tension for final chorus
    n(P.E5, s.start + 24,  0.5,  90, t),
    n(P.F5, s.start + 24.5,0.5,  88, t),
    n(P.G5, s.start + 25,  0.75, 92, t),
    n(P.A5, s.start + 26,  0.5,  90, t),
    n(P.B5, s.start + 26.5,1.0,  95, t, 'accent'),

    n(P.C6, s.start + 28,  0.5,  92, t),
    n(P.B5, s.start + 28.5,0.5,  90, t),
    n(P.A5, s.start + 29,  0.5,  88, t),
    n(P.B5, s.start + 29.5,0.5,  92, t),
    n(P.C6, s.start + 30,  2.0,  98, t, 'accent'),  // held, leading into final chorus
  );
}

// ── FINAL CHORUS (beats 225-256): Peak energy — everything ──
{
  const s = SEC.finalCh;

  const chorusChords = [
    { root: BASS.D, pad: PADS.Dm, arp: ARPS.Dm, beats: 8 },
    { root: BASS.G, pad: PADS.Gm, arp: ARPS.Gm, beats: 8 },
    { root: BASS.C, pad: PADS.C,  arp: ARPS.C,  beats: 8 },
    { root: BASS.F, pad: PADS.F,  arp: ARPS.F,  beats: 8 },
  ];

  let beat = s.start;
  for (const ch of chorusChords) {
    allNotes.bass.push(...pulsingBass(beat, ch.beats, ch.root, T.bass));
    allNotes.pad.push(...padChord(beat, ch.beats, ch.pad, T.pad, 72));
    allNotes.arp.push(...arpeggio(beat, ch.beats, ch.arp, T.arp, 78));
    beat += ch.beats;
  }

  // Full energy drums + crash
  allNotes.drums.push(n(CRASH, s.start, 0.5, 120, T.drums));
  allNotes.drums.push(...chorusBeat(s.start, 8));

  // Lead: strongest statement of the hook, slightly ornamented
  const t = T.lead;

  // Over Dm — confident statement
  allNotes.lead.push(
    n(P.D5, s.start,       0.5,  100, t, 'accent'),
    n(P.F5, s.start + 0.5, 0.5,  95, t),
    n(P.E5, s.start + 1,   0.75, 92, t),
    n(P.D5, s.start + 2,   0.5,  95, t),
    n(P.C5, s.start + 2.5, 0.5,  90, t),
    n(P.D5, s.start + 3,   1.0,  95, t),
    n(P.E5, s.start + 4,   0.5,  92, t),
    n(P.D5, s.start + 4.5, 0.5,  90, t),
    n(P.E5, s.start + 5,   0.5,  95, t),
    n(P.F5, s.start + 5.5, 1.0,  100, t, 'accent'),
    n(P.E5, s.start + 7,   0.5,  88, t),
    n(P.D5, s.start + 7.5, 0.5,  92, t),
  );

  // Over Gm — soaring
  allNotes.lead.push(
    n(P.G5, s.start + 8,    0.5,  100, t, 'accent'),
    n(P.A5, s.start + 8.5,  0.5,  95, t),
    n(P.B5, s.start + 9,    0.5,  98, t),  // extra B natural!
    n(P.A5, s.start + 9.5,  0.5,  92, t),
    n(P.G5, s.start + 10,   0.5,  90, t),
    n(P.A5, s.start + 10.5, 0.5,  95, t),
    n(P.B5, s.start + 11,   1.0,  100, t, 'accent'),
    n(P.A5, s.start + 12.5, 0.5,  92, t),
    n(P.B5, s.start + 13,   0.5,  95, t),
    n(P.C6, s.start + 13.5, 1.5,  105, t, 'accent'),  // soaring to C6
  );

  // Over C — THE climax, highest point
  allNotes.lead.push(
    n(P.D6, s.start + 16,   0.75, 110, t, 'accent'),  // D6!! Highest note
    n(P.C6, s.start + 17,   0.5,  100, t),
    n(P.B5, s.start + 17.5, 0.5,  95, t),
    n(P.A5, s.start + 18,   0.5,  92, t),
    n(P.G5, s.start + 18.5, 0.5,  90, t),
    n(P.A5, s.start + 19,   1.0,  95, t),
    n(P.B5, s.start + 20,   0.5,  98, t),
    n(P.C6, s.start + 20.5, 0.75, 105, t, 'accent'),
    n(P.B5, s.start + 21.5, 0.5,  92, t),
    n(P.A5, s.start + 22,   0.5,  90, t),
    n(P.G5, s.start + 22.5, 1.5,  95, t),
  );

  // Over F — triumphant resolution
  allNotes.lead.push(
    n(P.F5, s.start + 24,   0.75, 100, t, 'accent'),
    n(P.G5, s.start + 25,   0.5,  92, t),
    n(P.A5, s.start + 25.5, 0.75, 98, t, 'accent'),
    n(P.G5, s.start + 26.5, 0.5,  90, t),
    n(P.F5, s.start + 27,   0.75, 92, t),
    n(P.E5, s.start + 28,   0.5,  88, t),
    n(P.D5, s.start + 28.5, 0.5,  90, t),
    n(P.E5, s.start + 29,   0.5,  88, t),
    n(P.D5, s.start + 29.5, 2.5,  95, t, 'tenuto'),  // long final resolve
  );

  // Counter-melody: fuller, doubled intensity
  const c = T.counter;
  allNotes.counter.push(
    n(P.A4, s.start + 1,   0.75, 70, c),
    n(P.G4, s.start + 2,   0.5,  65, c),
    n(P.F4, s.start + 3,   0.75, 68, c),
    n(P.A4, s.start + 4,   0.5,  65, c),
    n(P.G4, s.start + 5,   0.75, 70, c),
    n(P.A4, s.start + 6,   1.0,  65, c),

    n(P.D5, s.start + 8,   0.75, 68, c),
    n(P.C5, s.start + 9,   0.5,  65, c),
    n(P.D5, s.start + 10,  0.75, 70, c),
    n(P.E5, s.start + 11,  1.0,  72, c, 'accent'),
    n(P.D5, s.start + 12.5,0.5,  65, c),
    n(P.E5, s.start + 13,  0.75, 68, c),

    n(P.G4, s.start + 16,  0.75, 70, c),
    n(P.A4, s.start + 17,  0.5,  65, c),
    n(P.B4, s.start + 17.5,0.75, 72, c),
    n(P.G4, s.start + 19,  0.75, 68, c),
    n(P.A4, s.start + 20,  0.75, 70, c),
    n(P.G4, s.start + 21.5,1.5,  65, c),

    n(P.C5, s.start + 24,  0.75, 68, c),
    n(P.A4, s.start + 25,  0.5,  65, c),
    n(P.G4, s.start + 25.5,0.75, 70, c),
    n(P.F4, s.start + 27,  0.75, 65, c),
    n(P.E4, s.start + 28,  0.5,  62, c),
    n(P.D4, s.start + 28.5,2.5,  68, c, 'tenuto'),
  );
}

// ── OUTRO (beats 257-288): Fade to darkness — return to arpeggio ──
{
  const s = SEC.outro;

  // Bass: riff returns, but fading (2 reps then sustained)
  allNotes.bass.push(...bassRiff(s.start, BASS.D, T.bass));
  allNotes.bass.push(...bassRiff(s.start + 8, BASS.D, T.bass));
  allNotes.bass.push(
    ...sustainedBass(s.start + 16, 8, BASS.D, T.bass),
    ...sustainedBass(s.start + 24, 8, BASS.D, T.bass),
  );

  // Pad: sustained Dm, fading
  allNotes.pad.push(
    ...padChord(s.start, 16, PADS.Dm, T.pad, 55),
    ...padChord(s.start + 16, 16, PADS.Dm, T.pad, 42),
  );

  // Arp: continues then thins
  allNotes.arp.push(
    ...arpeggio(s.start, 8, ARPS.Dm, T.arp, 62),
    ...arpeggio(s.start + 8, 8, ARPS.Dm, T.arp, 55),
    ...sparseArp(s.start + 16, 8, ARPS.Dm, T.arp, 45),
    // last 8 beats: arp fades to nothing
    ...sparseArp(s.start + 24, 4, ARPS.Dm, T.arp, 35),
  );

  // Drums: fading
  allNotes.drums.push(...outroBeat(s.start, 8));

  // Lead: echo of the hook, fading away
  const t = T.lead;
  allNotes.lead.push(
    n(P.D5, s.start,       0.5,  85, t),
    n(P.F5, s.start + 0.5, 0.5,  80, t),
    n(P.E5, s.start + 1,   0.75, 78, t),
    n(P.D5, s.start + 2,   1.0,  82, t),
    // rest
    n(P.D5, s.start + 4.5, 0.5,  75, t),
    n(P.E5, s.start + 5,   0.5,  72, t),
    n(P.F5, s.start + 5.5, 1.5,  78, t),

    // Second phrase — ghost of the hook
    n(P.D5, s.start + 8,   0.5,  70, t),
    n(P.E5, s.start + 9,   0.75, 65, t),
    n(P.D5, s.start + 10,  2.0,  72, t, 'tenuto'),

    // Final note: sustained D4 — back in the darkness
    n(P.D4, s.start + 16,  4.0,  60, t, 'tenuto'),
    n(P.A3, s.start + 22,  6.0,  45, t, 'tenuto'),  // low A, fading into nothing
  );
}

// ═══════════════════════════════════════════════════════════════
// TRACK ASSEMBLY
// ═══════════════════════════════════════════════════════════════

const tracks = [
  {
    id: T.bass, name: 'Midnight Bass', instrument: 'bass',
    notes: allNotes.bass, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'push', phraseShaping: false, dynamicSynthesis: true },
  },
  {
    id: T.drums, name: 'Machine Beat', instrument: 'drums',
    notes: allNotes.drums, muted: false, volume: 0.8,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.arp, name: 'Shimmer Arp', instrument: 'synth',
    notes: allNotes.arp, muted: false, volume: 0.55,
    expression: { grooveTemplate: 'straight', phraseShaping: false, dynamicSynthesis: false },
  },
  {
    id: T.pad, name: 'Dorian Warmth', instrument: 'strings',
    notes: allNotes.pad, muted: false, volume: 0.5,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.lead, name: 'Protocol Lead', instrument: 'lead',
    notes: allNotes.lead, muted: false, volume: 0.75,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: true },
  },
  {
    id: T.counter, name: 'Echo Counter', instrument: 'bells',
    notes: allNotes.counter, muted: false, volume: 0.45,
    expression: { grooveTemplate: 'straight', phraseShaping: true, dynamicSynthesis: false },
  },
];

// ═══════════════════════════════════════════════════════════════
// SECTIONS
// ═══════════════════════════════════════════════════════════════

const sections = [
  {
    id: 'sec-intro', name: 'Signal Fade In', type: 'intro',
    startBeat: 1, endBeat: 33, energyLevel: 0.3,
    visualMode: 'domain-warp', visualTheme: 'midnight',
  },
  {
    id: 'sec-verse1', name: 'Verse 1 — Dark Groove', type: 'verse',
    startBeat: 33, endBeat: 65, energyLevel: 0.45,
    visualMode: 'flow-field', visualTheme: 'midnight',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-prechorus1', name: 'Rising Signal', type: 'buildup',
    startBeat: 65, endBeat: 81, energyLevel: 0.6,
    visualMode: 'flow-field', visualTheme: 'neon-electric',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-chorus1', name: 'Chorus 1 — Dorian Climb', type: 'chorus',
    startBeat: 81, endBeat: 113, energyLevel: 0.8,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'bloom-burst',
  },
  {
    id: 'sec-verse2', name: 'Verse 2 — Deeper', type: 'verse',
    startBeat: 113, endBeat: 145, energyLevel: 0.5,
    visualMode: 'flow-field', visualTheme: 'midnight',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-prechorus2', name: 'Intensifying', type: 'buildup',
    startBeat: 145, endBeat: 161, energyLevel: 0.65,
    visualMode: 'kaleidoscope', visualTheme: 'neon-electric',
    transitionIn: 'crossfade',
  },
  {
    id: 'sec-chorus2', name: 'Chorus 2 — With Counter', type: 'chorus',
    startBeat: 161, endBeat: 193, energyLevel: 0.85,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'bloom-burst',
  },
  {
    id: 'sec-bridge', name: 'Bridge — New Territory', type: 'bridge',
    startBeat: 193, endBeat: 225, energyLevel: 0.5,
    visualMode: 'domain-warp', visualTheme: 'aurora',
    transitionIn: 'hard-cut',
  },
  {
    id: 'sec-finalchorus', name: 'Final Climb — Peak', type: 'chorus',
    startBeat: 225, endBeat: 257, energyLevel: 0.95,
    visualMode: 'julia', visualTheme: 'neon-electric',
    transitionIn: 'flash-white',
  },
  {
    id: 'sec-outro', name: 'Signal Fade Out', type: 'outro',
    startBeat: 257, endBeat: 289, energyLevel: 0.3,
    visualMode: 'domain-warp', visualTheme: 'midnight',
    transitionIn: 'pull-back',
  },
];

// ═══════════════════════════════════════════════════════════════
// BLUEPRINT
// ═══════════════════════════════════════════════════════════════

const harmonicRhythm = [
  // Intro: Dm (4 bars) → Gm (4 bars)
  { chord: 'i', startBeat: 1, duration: 16 },
  { chord: 'iv', startBeat: 17, duration: 16 },
  // Verse 1: Dm-Gm alternating (4 bars each, repeated)
  { chord: 'i', startBeat: 33, duration: 8 },
  { chord: 'iv', startBeat: 41, duration: 8 },
  { chord: 'i', startBeat: 49, duration: 8 },
  { chord: 'iv', startBeat: 57, duration: 8 },
  // Pre-Chorus 1: Dm - C - Gm - C
  { chord: 'i', startBeat: 65, duration: 4 },
  { chord: 'VII', startBeat: 69, duration: 4 },
  { chord: 'iv', startBeat: 73, duration: 4 },
  { chord: 'VII', startBeat: 77, duration: 4 },
  // Chorus 1: Dm - Gm - C - F (Dorian Climb, 2 bars each)
  { chord: 'i', startBeat: 81, duration: 8 },
  { chord: 'iv', startBeat: 89, duration: 8 },
  { chord: 'VII', startBeat: 97, duration: 8 },
  { chord: 'III', startBeat: 105, duration: 8 },
  // Verse 2: Dm-Gm alternating
  { chord: 'i', startBeat: 113, duration: 8 },
  { chord: 'iv', startBeat: 121, duration: 8 },
  { chord: 'i', startBeat: 129, duration: 8 },
  { chord: 'iv', startBeat: 137, duration: 8 },
  // Pre-Chorus 2: same
  { chord: 'i', startBeat: 145, duration: 4 },
  { chord: 'VII', startBeat: 149, duration: 4 },
  { chord: 'iv', startBeat: 153, duration: 4 },
  { chord: 'VII', startBeat: 157, duration: 4 },
  // Chorus 2: Dorian Climb
  { chord: 'i', startBeat: 161, duration: 8 },
  { chord: 'iv', startBeat: 169, duration: 8 },
  { chord: 'VII', startBeat: 177, duration: 8 },
  { chord: 'III', startBeat: 185, duration: 8 },
  // Bridge: Bb - C - Dm (bVI - VII - i)
  { chord: { root: 'Bb', quality: 'major' }, startBeat: 193, duration: 8 },
  { chord: 'VII', startBeat: 201, duration: 4 },
  { chord: 'i', startBeat: 205, duration: 4 },
  { chord: { root: 'Bb', quality: 'major' }, startBeat: 209, duration: 8 },
  { chord: 'VII', startBeat: 217, duration: 4 },
  { chord: 'i', startBeat: 221, duration: 4 },
  // Final Chorus: Dorian Climb
  { chord: 'i', startBeat: 225, duration: 8 },
  { chord: 'iv', startBeat: 233, duration: 8 },
  { chord: 'VII', startBeat: 241, duration: 8 },
  { chord: 'III', startBeat: 249, duration: 8 },
  // Outro: Dm sustained
  { chord: 'i', startBeat: 257, duration: 32 },
];

const energyCurve = [
  { beat: 1,   energy: 0.2,  curve: 'smooth' },   // Intro: dark, emerging
  { beat: 17,  energy: 0.3,  curve: 'smooth' },
  { beat: 33,  energy: 0.45, curve: 'smooth' },   // Verse 1: groove locked
  { beat: 57,  energy: 0.5,  curve: 'smooth' },
  { beat: 65,  energy: 0.55, curve: 'smooth' },   // Pre-Chorus: rising
  { beat: 77,  energy: 0.7,  curve: 'smooth' },
  { beat: 81,  energy: 0.8,  curve: 'step' },     // Chorus 1: lift!
  { beat: 105, energy: 0.75, curve: 'smooth' },
  { beat: 113, energy: 0.45, curve: 'step' },     // Verse 2: pull back
  { beat: 137, energy: 0.55, curve: 'smooth' },
  { beat: 145, energy: 0.6,  curve: 'smooth' },   // Pre-Chorus 2: more intense
  { beat: 157, energy: 0.75, curve: 'smooth' },
  { beat: 161, energy: 0.85, curve: 'step' },     // Chorus 2: fuller
  { beat: 185, energy: 0.8,  curve: 'smooth' },
  { beat: 193, energy: 0.5,  curve: 'step' },     // Bridge: contrast
  { beat: 217, energy: 0.65, curve: 'smooth' },   // Bridge builds back
  { beat: 225, energy: 0.95, curve: 'step' },     // Final Chorus: PEAK
  { beat: 249, energy: 0.9,  curve: 'smooth' },
  { beat: 257, energy: 0.4,  curve: 'step' },     // Outro: fade
  { beat: 273, energy: 0.2,  curve: 'smooth' },
  { beat: 288, energy: 0.05, curve: 'smooth' },   // Into silence
];

const motifs = [
  {
    id: 'motif-dorian-climb',
    name: 'Dorian Climb Hook',
    intervals: [0, 3, 2, 0, -2, 0, 2, 3],  // D F E D C D E F (from D)
    rhythm: [0.5, 0.5, 0.75, 0.5, 0.5, 1.0, 0.5, 1.0],
    character: 'The chorus hook — ascending stepwise with the Dorian Climb',
  },
  {
    id: 'motif-bass-riff',
    name: 'Midnight Bass Riff',
    intervals: [0, 12, 0, 3, 2, 0, 7, 0, 12, 0, 5, 3, 2, 0],
    rhythm: [0.35, 0.5, 0.3, 0.3, 0.3, 0.3, 0.3, 0.35, 0.5, 0.3, 0.3, 0.3, 0.3, 0.3],
    character: 'The sequenced melodic bass riff — octave jumps + descending line',
  },
  {
    id: 'motif-verse-step',
    name: 'Verse Stepwise',
    intervals: [0, 2, 3, 2, 0, 3, 5, 7],
    rhythm: [0.75, 0.5, 1.0, 0.5, 0.5, 0.75, 0.5, 1.0],
    character: 'Verse melody — wave contour, stepwise movement',
  },
];

const arrangement = [
  { startBeat: 1,   endBeat: 33,  instruments: ['synth', 'strings'],                              density: 'sparse',   dynamic: 'pp' },
  { startBeat: 33,  endBeat: 65,  instruments: ['bass', 'drums', 'strings', 'synth', 'lead'],     density: 'moderate', dynamic: 'mp' },
  { startBeat: 65,  endBeat: 81,  instruments: ['bass', 'drums', 'strings', 'synth', 'lead'],     density: 'moderate', dynamic: 'mf' },
  { startBeat: 81,  endBeat: 113, instruments: ['bass', 'drums', 'strings', 'synth', 'lead'],     density: 'dense',    dynamic: 'f' },
  { startBeat: 113, endBeat: 145, instruments: ['bass', 'drums', 'strings', 'synth', 'lead'],     density: 'moderate', dynamic: 'mp' },
  { startBeat: 145, endBeat: 161, instruments: ['bass', 'drums', 'strings', 'synth', 'lead'],     density: 'moderate', dynamic: 'mf' },
  { startBeat: 161, endBeat: 193, instruments: ['bass', 'drums', 'strings', 'synth', 'lead', 'bells'], density: 'dense', dynamic: 'f' },
  { startBeat: 193, endBeat: 225, instruments: ['bass', 'drums', 'strings', 'synth', 'lead'],     density: 'sparse',   dynamic: 'mp' },
  { startBeat: 225, endBeat: 257, instruments: ['bass', 'drums', 'strings', 'synth', 'lead', 'bells'], density: 'tutti', dynamic: 'ff' },
  { startBeat: 257, endBeat: 289, instruments: ['bass', 'strings', 'synth', 'lead'],              density: 'sparse',   dynamic: 'p' },
];

const visualNarrative = [
  { startBeat: 1,   endBeat: 33,  mode: 'domain-warp',  theme: 'midnight' },
  { startBeat: 33,  endBeat: 65,  mode: 'flow-field',   theme: 'midnight' },
  { startBeat: 65,  endBeat: 81,  mode: 'flow-field',   theme: 'neon-electric' },
  { startBeat: 81,  endBeat: 113, mode: 'julia',        theme: 'neon-electric' },
  { startBeat: 113, endBeat: 145, mode: 'flow-field',   theme: 'midnight' },
  { startBeat: 145, endBeat: 161, mode: 'kaleidoscope', theme: 'neon-electric' },
  { startBeat: 161, endBeat: 193, mode: 'julia',        theme: 'neon-electric' },
  { startBeat: 193, endBeat: 225, mode: 'domain-warp',  theme: 'aurora' },
  { startBeat: 225, endBeat: 257, mode: 'julia',        theme: 'neon-electric' },
  { startBeat: 257, endBeat: 289, mode: 'domain-warp',  theme: 'midnight' },
];

const blueprint = {
  id: 'bp-midnight-protocol',
  description: 'A dark, groove-driven synthpop track in D Dorian at 108 BPM. The Dorian mode\'s raised 6th creates unexpected warmth — hope climbing through the night via the ascending "Dorian Climb" progression (Dm→Gm→C→F). Features a signature sequenced melodic bass riff with octave jumps (Blue Monday lineage), shimmering 2-octave arpeggios, lush string pads, and a soaring lead melody with arch contour chorus hook peaking at D6.',
  genre: 'synthpop',
  mood: 'dark-hopeful',
  harmonicRhythm,
  energyCurve,
  motifs,
  arrangement,
  visualNarrative,
};

// ═══════════════════════════════════════════════════════════════
// AUTOMATION — Filter sweeps, reverb, delay
// ═══════════════════════════════════════════════════════════════

const automation = [
  // Bass filter — the "squelch" lifecycle
  {
    id: 'auto-bass-filter',
    trackId: T.bass,
    param: 'filterCutoff',
    points: [
      { beat: 1,   value: 400,   curve: 'smooth' },    // Intro: dark
      { beat: 33,  value: 800,   curve: 'smooth' },    // Verse 1: warm, contained
      { beat: 65,  value: 1500,  curve: 'exponential' },// Pre-Chorus: opening
      { beat: 81,  value: 6000,  curve: 'step' },      // Chorus: bright, punchy
      { beat: 113, value: 800,   curve: 'step' },      // Verse 2: back to warm
      { beat: 145, value: 2000,  curve: 'exponential' },// Pre-Chorus 2
      { beat: 161, value: 8000,  curve: 'step' },      // Chorus 2: brighter
      { beat: 193, value: 600,   curve: 'step' },      // Bridge: very dark
      { beat: 217, value: 3000,  curve: 'exponential' },// Bridge builds back
      { beat: 225, value: 10000, curve: 'step' },      // Final Chorus: widest
      { beat: 257, value: 800,   curve: 'smooth' },    // Outro: closing
      { beat: 280, value: 300,   curve: 'smooth' },    // Fading
    ],
  },

  // Lead filter — bright in chorus, subdued in verse
  {
    id: 'auto-lead-filter',
    trackId: T.lead,
    param: 'filterCutoff',
    points: [
      { beat: 33,  value: 3000,  curve: 'smooth' },    // Verse: warm
      { beat: 65,  value: 5000,  curve: 'exponential' },// Pre-Chorus: opening
      { beat: 81,  value: 12000, curve: 'step' },      // Chorus: bright
      { beat: 113, value: 3000,  curve: 'step' },      // Verse 2: warm again
      { beat: 145, value: 6000,  curve: 'exponential' },// Pre-Chorus 2
      { beat: 161, value: 14000, curve: 'step' },      // Chorus 2: brighter
      { beat: 193, value: 4000,  curve: 'step' },      // Bridge: mellowed
      { beat: 225, value: 16000, curve: 'step' },      // Final Chorus: WIDEST
      { beat: 257, value: 3000,  curve: 'smooth' },    // Outro: fading
      { beat: 280, value: 1500,  curve: 'smooth' },
    ],
  },

  // Pad filter — slow breathing sweep
  {
    id: 'auto-pad-filter',
    trackId: T.pad,
    param: 'filterCutoff',
    points: [
      { beat: 1,   value: 800,   curve: 'smooth' },
      { beat: 33,  value: 1200,  curve: 'smooth' },
      { beat: 81,  value: 3000,  curve: 'smooth' },
      { beat: 113, value: 1200,  curve: 'smooth' },
      { beat: 161, value: 3500,  curve: 'smooth' },
      { beat: 193, value: 2000,  curve: 'smooth' },
      { beat: 225, value: 4000,  curve: 'smooth' },
      { beat: 257, value: 1000,  curve: 'smooth' },
      { beat: 288, value: 600,   curve: 'smooth' },
    ],
  },

  // Arp delay — dotted 8th, constant in chorus
  {
    id: 'auto-arp-delay',
    trackId: T.arp,
    param: 'delayWet',
    points: [
      { beat: 1,   value: 0.15, curve: 'smooth' },    // Intro: subtle
      { beat: 33,  value: 0.2,  curve: 'smooth' },    // Verse: moderate
      { beat: 81,  value: 0.35, curve: 'smooth' },    // Chorus: cascading
      { beat: 113, value: 0.2,  curve: 'smooth' },    // Verse 2
      { beat: 161, value: 0.35, curve: 'smooth' },    // Chorus 2
      { beat: 193, value: 0.15, curve: 'smooth' },    // Bridge: dry
      { beat: 225, value: 0.4,  curve: 'smooth' },    // Final Chorus: maximum cascade
      { beat: 257, value: 0.25, curve: 'smooth' },    // Outro
      { beat: 280, value: 0.1,  curve: 'smooth' },
    ],
  },

  // Arp delay feedback
  {
    id: 'auto-arp-delay-fb',
    trackId: T.arp,
    param: 'delayFeedback',
    points: [
      { beat: 1,   value: 0.25, curve: 'smooth' },
      { beat: 81,  value: 0.35, curve: 'smooth' },
      { beat: 225, value: 0.4,  curve: 'smooth' },
      { beat: 257, value: 0.3,  curve: 'smooth' },
    ],
  },

  // Lead reverb — spatial depth by section
  {
    id: 'auto-lead-reverb',
    trackId: T.lead,
    param: 'reverbWet',
    points: [
      { beat: 33,  value: 0.3,  curve: 'smooth' },    // Verse: moderate space
      { beat: 81,  value: 0.2,  curve: 'step' },      // Chorus: tighter for clarity
      { beat: 113, value: 0.3,  curve: 'smooth' },    // Verse 2
      { beat: 161, value: 0.2,  curve: 'step' },      // Chorus 2
      { beat: 193, value: 0.5,  curve: 'smooth' },    // Bridge: spacious, atmospheric
      { beat: 225, value: 0.18, curve: 'step' },      // Final Chorus: crisp
      { beat: 257, value: 0.4,  curve: 'smooth' },    // Outro: expanding space
      { beat: 280, value: 0.7,  curve: 'smooth' },    // Fading into reverb
    ],
  },

  // Lead delay — added width in chorus
  {
    id: 'auto-lead-delay',
    trackId: T.lead,
    param: 'delayWet',
    points: [
      { beat: 33,  value: 0.05, curve: 'smooth' },    // Verse: dry
      { beat: 81,  value: 0.2,  curve: 'smooth' },    // Chorus: width
      { beat: 113, value: 0.05, curve: 'smooth' },    // Verse 2
      { beat: 161, value: 0.22, curve: 'smooth' },    // Chorus 2
      { beat: 193, value: 0.15, curve: 'smooth' },    // Bridge
      { beat: 225, value: 0.25, curve: 'smooth' },    // Final Chorus
      { beat: 257, value: 0.1,  curve: 'smooth' },    // Outro
    ],
  },

  // Pad reverb — always lush
  {
    id: 'auto-pad-reverb',
    trackId: T.pad,
    param: 'reverbWet',
    points: [
      { beat: 1,   value: 0.4,  curve: 'smooth' },
      { beat: 81,  value: 0.35, curve: 'smooth' },
      { beat: 193, value: 0.55, curve: 'smooth' },    // Bridge: most reverb
      { beat: 225, value: 0.35, curve: 'smooth' },
      { beat: 257, value: 0.5,  curve: 'smooth' },
      { beat: 288, value: 0.65, curve: 'smooth' },
    ],
  },

  // Volume automation for energy arc
  {
    id: 'auto-lead-vol',
    trackId: T.lead,
    param: 'volume',
    points: [
      { beat: 33,  value: 0.65, curve: 'smooth' },
      { beat: 65,  value: 0.7,  curve: 'smooth' },
      { beat: 81,  value: 0.8,  curve: 'step' },
      { beat: 113, value: 0.65, curve: 'step' },
      { beat: 145, value: 0.72, curve: 'smooth' },
      { beat: 161, value: 0.82, curve: 'step' },
      { beat: 193, value: 0.68, curve: 'step' },
      { beat: 225, value: 0.9,  curve: 'step' },
      { beat: 257, value: 0.6,  curve: 'smooth' },
      { beat: 280, value: 0.3,  curve: 'smooth' },
    ],
  },

  {
    id: 'auto-bass-vol',
    trackId: T.bass,
    param: 'volume',
    points: [
      { beat: 33,  value: 0.75, curve: 'smooth' },
      { beat: 81,  value: 0.85, curve: 'step' },
      { beat: 113, value: 0.75, curve: 'step' },
      { beat: 161, value: 0.85, curve: 'step' },
      { beat: 193, value: 0.6,  curve: 'step' },      // Bridge: subdued
      { beat: 225, value: 0.9,  curve: 'step' },
      { beat: 257, value: 0.65, curve: 'smooth' },
      { beat: 273, value: 0.4,  curve: 'smooth' },
      { beat: 288, value: 0.2,  curve: 'smooth' },
    ],
  },

  {
    id: 'auto-drums-vol',
    trackId: T.drums,
    param: 'volume',
    points: [
      { beat: 17,  value: 0.55, curve: 'smooth' },    // Intro: soft entry
      { beat: 33,  value: 0.75, curve: 'step' },
      { beat: 81,  value: 0.85, curve: 'step' },
      { beat: 113, value: 0.75, curve: 'step' },
      { beat: 161, value: 0.85, curve: 'step' },
      { beat: 193, value: 0.6,  curve: 'step' },
      { beat: 225, value: 0.9,  curve: 'step' },
      { beat: 257, value: 0.6,  curve: 'smooth' },
      { beat: 273, value: 0.3,  curve: 'smooth' },
    ],
  },
];

// ═══════════════════════════════════════════════════════════════
// VISUALS — Avatars & Fractal Influences
// ═══════════════════════════════════════════════════════════════

const avatars = [
  { trackId: T.bass,    preset: 'concentric-rings',      position: { x: 0.5, y: 0.72 }, scale: 1.2, hueShift: 270, animation: 'pulse' },
  { trackId: T.drums,   preset: 'equalizer-bars',        position: { x: 0.72, y: 0.5 }, scale: 0.9, hueShift: 0,   animation: 'pulse' },
  { trackId: T.arp,     preset: 'circuit-board',         position: { x: 0.28, y: 0.35 },scale: 1.0, hueShift: 180, animation: 'spin' },
  { trackId: T.pad,     preset: 'nebula-cloud',          position: { x: 0.5, y: 0.28 }, scale: 1.1, hueShift: 270, animation: 'float' },
  { trackId: T.lead,    preset: 'waveform-oscilloscope', position: { x: 0.5, y: 0.5 },  scale: 1.3, hueShift: 180, animation: 'breathe' },
  { trackId: T.counter, preset: 'constellation',         position: { x: 0.72, y: 0.3 }, scale: 0.8, hueShift: 200, animation: 'float' },
];

const fractalInfluences = [
  { trackId: T.bass,    juliaCOffset: [0, -0.08],    colorShiftOffset: 0.04, zoomFactor: 0.98, intensity: 0.7 },
  { trackId: T.drums,   juliaCOffset: [0.01, 0.01],  colorShiftOffset: 0.18, zoomFactor: 1.0,  intensity: 0.5 },
  { trackId: T.arp,     juliaCOffset: [0.03, 0.02],  colorShiftOffset: 0.08, zoomFactor: 1.0,  intensity: 0.4 },
  { trackId: T.pad,     juliaCOffset: [-0.02, 0.03], colorShiftOffset: 0.05, zoomFactor: 1.01, intensity: 0.3 },
  { trackId: T.lead,    juliaCOffset: [-0.06, 0.05], colorShiftOffset: 0.15, zoomFactor: 1.02, intensity: 0.8 },
  { trackId: T.counter, juliaCOffset: [0.02, 0.04],  colorShiftOffset: 0.1,  zoomFactor: 1.0,  intensity: 0.3 },
];

// ═══════════════════════════════════════════════════════════════
// CAMERA PATH — zoom-breathe style
// ═══════════════════════════════════════════════════════════════

const cameraPath = {
  id: 'camera-midnight-protocol',
  keyframes: [
    { beat: 1,   center: [0, 0],          zoom: 0.5,  curve: 'smooth' },    // Intro: wide, still
    { beat: 17,  center: [0.02, 0.01],    zoom: 0.4,  curve: 'smooth' },    // Gentle drift
    { beat: 33,  center: [0.05, -0.03],   zoom: 0.3,  curve: 'smooth' },    // Verse 1: medium
    { beat: 65,  center: [-0.02, 0.04],   zoom: 0.25, curve: 'smooth' },    // Pre-Chorus: closing in
    { beat: 81,  center: [-0.08, 0.06],   zoom: 0.15, curve: 'smooth' },    // Chorus 1: closer, reactive
    { beat: 105, center: [0.04, -0.02],   zoom: 0.18, curve: 'smooth' },
    { beat: 113, center: [0.06, 0.03],    zoom: 0.3,  curve: 'smooth' },    // Verse 2: pull back
    { beat: 145, center: [-0.03, 0.05],   zoom: 0.22, curve: 'smooth' },    // Pre-Chorus 2
    { beat: 161, center: [-0.1, 0.08],    zoom: 0.12, curve: 'smooth' },    // Chorus 2: deeper
    { beat: 193, center: [0, 0],          zoom: 0.4,  curve: 'step' },     // Bridge: pull back
    { beat: 209, center: [0.04, 0.04],    zoom: 0.3,  curve: 'smooth' },    // Bridge builds
    { beat: 225, center: [-0.12, 0.1],    zoom: 0.06, curve: 'exponential' },// Final Chorus: deep dive!
    { beat: 249, center: [0.06, -0.05],   zoom: 0.08, curve: 'smooth' },
    { beat: 257, center: [0, 0],          zoom: 0.35, curve: 'smooth' },    // Outro: retreat
    { beat: 288, center: [0, 0],          zoom: 0.6,  curve: 'smooth' },    // Wide finish
  ],
  loopMode: 'none',
  audioModulation: {
    bassSway: 0.2,         // Bass sway — moderate
    centroidDrift: 0.12,   // Spectral drift
    beatPulseZoom: 0.15,   // Beat-reactive zoom breathing
  },
};

// Dual-layer for final chorus
const layerSetup = {
  layers: [
    { mode: 'julia', opacity: 1.0, blendMode: 'screen' },
    { mode: 'voronoi', opacity: 0.3, blendMode: 'screen' },
  ],
  transitionBeats: 4,
};

// ═══════════════════════════════════════════════════════════════
// COMPOSE
// ═══════════════════════════════════════════════════════════════

const composition = {
  metadata: {
    title: 'Midnight Protocol',
    tempo: TEMPO,
    key: KEY,
    timeSignature: { numerator: 4, denominator: 4 },
  },
  tracks,
  history: [{ timestamp: Date.now(), action: 'compose', details: 'Composed "Midnight Protocol" — Darkwave Dorian Synthpop in D minor/Dorian at 108 BPM' }],
  visuals: { avatars, fractalInfluences },
  automation,
  visualizationMode: 'domain-warp',
  sections,
  blueprint,
  cameraPath,
  layerSetup,
};

// ── Statistics ──────────────────────────────────────────────────

console.log('\n═══ MIDNIGHT PROTOCOL — Darkwave Dorian Synthpop ═══\n');

let totalNotes = 0;
for (const track of tracks) {
  totalNotes += track.notes.length;
  console.log(`  ${track.name.padEnd(20)} (${track.instrument.padEnd(7)}) ${String(track.notes.length).padStart(5)} notes`);
}

console.log(`\nTotal: ${totalNotes} notes`);
const durationSec = TOTAL_BEATS / TEMPO * 60;
const mins = Math.floor(durationSec / 60);
const secs = Math.round(durationSec % 60);
console.log(`Duration: ${TOTAL_BEATS} beats at ${TEMPO} BPM = ${mins}:${String(secs).padStart(2, '0')}`);
console.log(`Sections: ${sections.length}`);
console.log(`Automation: ${automation.length} lanes`);
console.log(`Camera: ${cameraPath.keyframes.length} keyframes`);

// ── Write ───────────────────────────────────────────────────────

const outPath = join(__dirname, '..', 'compositions', 'midnight-protocol.json');
writeFileSync(outPath, JSON.stringify(composition, null, 2));
console.log(`\nWritten to: ${outPath}`);

const statePath = join(__dirname, '..', '.midi-fractal-state.json');
writeFileSync(statePath, JSON.stringify(composition, null, 2));
console.log(`State file updated: ${statePath}`);

console.log('\n=== Synthpop Music Theory Applied ===');
console.log('  Key: D minor / D Dorian (D E F G A B C)');
console.log('  Scale: Dorian mode — raised 6th (B natural) enables major VII chord');
console.log('  Verse: i - iv (Dm - Gm) — dark two-chord vamp');
console.log('  Chorus: i - iv - VII - III (Dm - Gm - C - F) — the Dorian Climb');
console.log('  Bridge: bVI - VII - i (Bb - C - Dm) — dramatic cadential motion');
console.log('  Bass: Sequenced melodic riff with octave jumps (Blue Monday DNA)');
console.log('  Arp: 8th note, 2-octave up pattern on synth (dotted-8th delay)');
console.log('  Pad: Open voicing strings with Juno-style lush chorus');
console.log('  Lead: Arch contour chorus hook peaking at D6');
console.log('  Counter: Bells in contrary motion (Chorus 2 + Final)');
console.log('  Drums: Kick 1,3 verse / four-on-the-floor chorus / half-time bridge');
console.log('  Visuals: midnight→neon-electric arc, domain-warp→julia transitions');
console.log('  Camera: zoom-breathe with beat-reactive pulses');
