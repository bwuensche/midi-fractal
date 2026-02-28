#!/usr/bin/env node
/**
 * KATHEDRALE DER WIEDERKEHR
 * (Cathedral of Return)
 *
 * A sonic ritual journey — Beethoven meets Sven Väth.
 * A symphony performed inside a Berghain cathedral.
 *
 * 5 Movements across 208 beats at 126 BPM (~1:39)
 * Key: D minor
 *
 * Core Motif (Wiederkehr): D4-F4-A4-E4-D4
 * A questioning ascent through minor triad, reaching for the 2nd (longing),
 * then falling home. Compact. Memorable. Infinitely transformable.
 */

const fs = require('fs');

// === MIDI HELPERS ===
const NOTE = {
  D2: 38, E2: 40, F2: 41, G2: 43, A2: 45, Bb2: 46, C3: 48,
  D3: 50, E3: 52, F3: 53, G3: 55, A3: 57, Bb3: 58, C4: 60,
  D4: 62, E4: 64, F4: 65, G4: 67, A4: 69, Bb4: 70, C5: 72,
  D5: 74, E5: 76, F5: 77, G5: 79, A5: 81, Bb5: 82, C6: 84,
  D6: 86
};

// Drum MIDI pitches (DrumKit routing)
const KICK = 36;    // membrane
const SNARE = 38;   // noise
const HIHAT = 42;   // metal
const OPEN_HAT = 46; // metal (higher)
const TOM_LOW = 45; // membrane
const TOM_HI = 48;  // membrane
const RIDE = 51;    // metal
const CRASH = 49;   // metal

// Core motif: D4-F4-A4-E4-D4
const MOTIF = [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.E4, NOTE.D4];
const MOTIF_HIGH = MOTIF.map(n => n + 12); // Octave up
const MOTIF_LOW = MOTIF.map(n => n - 12);  // Octave down

function note(trackId, pitch, startBeat, duration, velocity) {
  return { pitch, startBeat, duration, velocity, trackId };
}

// === STRUCTURE ===
// Movement I:   Awakening        beats 1-32    (8 measures)
// Movement II:  Descent Into Rhythm  beats 33-80   (12 measures)
// Movement III: Development Ritual   beats 81-144  (16 measures)
// Movement IV:  Apotheosis        beats 145-176 (8 measures)
// Movement V:   Dissolution       beats 177-208 (8 measures)

const tracks = [];

// ============================================================
// TRACK 1: CATHEDRAL DRONE (pad)
// ============================================================
const padId = 'pad-drone';
const padNotes = [];

// Movement I: Pure D minor drone, very soft, 8-beat sustains
function addPadChord(start, dur, pitches, vel) {
  pitches.forEach(p => padNotes.push(note(padId, p, start, dur, vel)));
}

// Mvt I — Bare, hollow drone emerging from silence
addPadChord(1, 8, [NOTE.D3, NOTE.A3], 30);
addPadChord(9, 8, [NOTE.D3, NOTE.A3, NOTE.D4], 35);
addPadChord(17, 8, [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.F4], 40);
addPadChord(25, 8, [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.F4], 45);

// Mvt II — Harmonic movement begins
addPadChord(33, 8, [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.F4], 48);
addPadChord(41, 8, [NOTE.C3, NOTE.G3, NOTE.C4, NOTE.E4], 48); // C major (relative)
addPadChord(49, 8, [NOTE.Bb2, NOTE.F3, NOTE.Bb3, NOTE.D4], 50); // Bb major
addPadChord(57, 8, [NOTE.A2, NOTE.E3, NOTE.A3, NOTE.C4+1], 52); // A (dominant, C# = 61)
addPadChord(65, 8, [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.F4], 50);
addPadChord(73, 8, [NOTE.D3, NOTE.A3, NOTE.D4, NOTE.F4], 50);

// Mvt III — Richer, darker harmonic field
addPadChord(81, 8, [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.D4], 55);
addPadChord(89, 8, [NOTE.G3-12, NOTE.Bb2, NOTE.D3, NOTE.G3], 55); // G minor
addPadChord(97, 8, [NOTE.Bb2, NOTE.D3, NOTE.F3, NOTE.Bb3], 58); // Bb major
addPadChord(105, 8, [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.D4], 55);
addPadChord(113, 8, [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.C4], 58); // Dm7
addPadChord(121, 8, [NOTE.G3-12, NOTE.Bb2, NOTE.D3, NOTE.G3], 58); // Gm
addPadChord(129, 8, [NOTE.Bb2, NOTE.D3, NOTE.F3, NOTE.A3], 60); // Bb/A
addPadChord(137, 8, [NOTE.A2, NOTE.C3+1, NOTE.E3, NOTE.A3], 62); // A major (tension!)

// Mvt IV — Full power chords
addPadChord(145, 8, [NOTE.D3, NOTE.F3, NOTE.A3, NOTE.D4, NOTE.F4], 68);
addPadChord(153, 8, [NOTE.G3-12, NOTE.Bb2, NOTE.D3, NOTE.G3, NOTE.Bb3], 70);
addPadChord(161, 8, [NOTE.Bb2, NOTE.D3, NOTE.F3, NOTE.Bb3, NOTE.D4], 72);
addPadChord(169, 8, [NOTE.A2, NOTE.C3+1, NOTE.E3, NOTE.A3, NOTE.C4+1], 70); // A dominant

// Mvt V — Dissolving back to single drone
addPadChord(177, 8, [NOTE.D3, NOTE.A3, NOTE.D4], 55);
addPadChord(185, 8, [NOTE.D3, NOTE.A3], 45);
addPadChord(193, 8, [NOTE.D3, NOTE.A3], 35);
addPadChord(201, 8, [NOTE.D3], 25);

tracks.push({
  id: padId, name: 'Cathedral Drone', instrument: 'pad',
  notes: padNotes, muted: false, volume: 0.55
});

// ============================================================
// TRACK 2: CATHEDRAL BELLS (bells)
// ============================================================
const bellsId = 'bells-cathedral';
const bellsNotes = [];

// Mvt I — Sparse tolls, like a cathedral awakening
bellsNotes.push(note(bellsId, NOTE.D5, 1, 4, 50));
bellsNotes.push(note(bellsId, NOTE.A4, 9, 4, 45));
bellsNotes.push(note(bellsId, NOTE.D5, 17, 4, 55));
bellsNotes.push(note(bellsId, NOTE.F5, 25, 4, 48));

// Mvt II — Occasional punctuation
bellsNotes.push(note(bellsId, NOTE.D5, 49, 2, 55));
bellsNotes.push(note(bellsId, NOTE.A5, 65, 2, 50));

// Mvt III — Silence (let the ritual breathe)

// Mvt IV — Triumphant bells return
bellsNotes.push(note(bellsId, NOTE.D6, 145, 2, 75));
bellsNotes.push(note(bellsId, NOTE.A5, 153, 2, 70));
bellsNotes.push(note(bellsId, NOTE.D6, 161, 2, 80));
bellsNotes.push(note(bellsId, NOTE.D6, 169, 1, 85));
bellsNotes.push(note(bellsId, NOTE.F5, 171, 1, 75));
bellsNotes.push(note(bellsId, NOTE.D6, 173, 4, 90)); // Climactic toll

// Mvt V — Final benediction
bellsNotes.push(note(bellsId, NOTE.D5, 193, 4, 55));
bellsNotes.push(note(bellsId, NOTE.A4, 201, 8, 40)); // Long fade

tracks.push({
  id: bellsId, name: 'Cathedral Bells', instrument: 'bells',
  notes: bellsNotes, muted: false, volume: 0.65
});

// ============================================================
// TRACK 3: PIPE ORGAN (organ)
// ============================================================
const organId = 'organ-pipe';
const organNotes = [];

// Mvt I — Soft sustained organ from beat 17 (second half of awakening)
organNotes.push(note(organId, NOTE.D3, 17, 8, 35));
organNotes.push(note(organId, NOTE.A3, 17, 8, 30));
organNotes.push(note(organId, NOTE.D3, 25, 8, 40));
organNotes.push(note(organId, NOTE.A3, 25, 8, 35));
organNotes.push(note(organId, NOTE.F3, 25, 8, 32));

// Mvt II-III — Organ rests (techno takes over)

// Mvt IV — Cathedral organ returns in full glory
organNotes.push(note(organId, NOTE.D3, 145, 4, 70));
organNotes.push(note(organId, NOTE.D4, 145, 4, 65));
organNotes.push(note(organId, NOTE.A3, 145, 4, 60));
organNotes.push(note(organId, NOTE.D3, 149, 4, 72));
organNotes.push(note(organId, NOTE.F3, 149, 4, 68));
organNotes.push(note(organId, NOTE.A3, 149, 4, 65));
organNotes.push(note(organId, NOTE.G3-12, 153, 4, 70)); // G2
organNotes.push(note(organId, NOTE.Bb2, 153, 4, 65));
organNotes.push(note(organId, NOTE.D3, 153, 4, 68));
organNotes.push(note(organId, NOTE.G3, 157, 4, 70));
organNotes.push(note(organId, NOTE.Bb3, 157, 4, 68));
organNotes.push(note(organId, NOTE.D4, 157, 4, 65));
organNotes.push(note(organId, NOTE.Bb2, 161, 8, 72));
organNotes.push(note(organId, NOTE.D3, 161, 8, 70));
organNotes.push(note(organId, NOTE.F3, 161, 8, 68));
organNotes.push(note(organId, NOTE.A2, 169, 8, 75)); // Dominant pedal
organNotes.push(note(organId, NOTE.E3, 169, 8, 70));
organNotes.push(note(organId, NOTE.A3, 169, 8, 68));

// Mvt V — Final benediction chord
organNotes.push(note(organId, NOTE.D3, 193, 16, 45));
organNotes.push(note(organId, NOTE.A3, 193, 16, 40));
organNotes.push(note(organId, NOTE.D4, 193, 16, 35));

tracks.push({
  id: organId, name: 'Pipe Organ', instrument: 'organ',
  notes: organNotes, muted: false, volume: 0.5
});

// ============================================================
// TRACK 4: MOTIF STRINGS (strings)
// ============================================================
const stringsId = 'strings-motif';
const stringsNotes = [];

// Mvt I — Motif fragments emerge, slow and questioning
// First fragment: just D4-F4 (first 2 notes of motif)
stringsNotes.push(note(stringsId, NOTE.D4, 17, 2, 45));
stringsNotes.push(note(stringsId, NOTE.F4, 19, 2, 50));
// Second fragment: D4-F4-A4 (first 3 notes)
stringsNotes.push(note(stringsId, NOTE.D4, 25, 1.5, 50));
stringsNotes.push(note(stringsId, NOTE.F4, 27, 1.5, 55));
stringsNotes.push(note(stringsId, NOTE.A4, 29, 3, 58));

// Mvt II — Full motif stated, quarter-note rhythm
// First full statement
[62, 65, 69, 64, 62].forEach((p, i) => {
  stringsNotes.push(note(stringsId, p, 33 + i * 2, 2, 60 + i * 3));
});
// Motif repeated with variation (rhythmic compression)
[62, 65, 69, 64, 62].forEach((p, i) => {
  stringsNotes.push(note(stringsId, p, 49 + i, 1, 65));
});
// Motif inverted (descending): D4-Bb3-F3-C4-D4
[62, 58, 53, 60, 62].forEach((p, i) => {
  stringsNotes.push(note(stringsId, p, 57 + i * 1.5, 1.5, 62));
});
// Motif augmented (slow, sustained)
stringsNotes.push(note(stringsId, NOTE.D4, 65, 4, 55));
stringsNotes.push(note(stringsId, NOTE.F4, 69, 4, 58));
stringsNotes.push(note(stringsId, NOTE.A4, 73, 4, 60));
stringsNotes.push(note(stringsId, NOTE.E4, 77, 2, 55));
stringsNotes.push(note(stringsId, NOTE.D4, 79, 2, 50));

// Mvt III — Counter-melody (long sustained bowing against the techno pulse)
stringsNotes.push(note(stringsId, NOTE.A4, 81, 8, 62));
stringsNotes.push(note(stringsId, NOTE.G4, 89, 4, 60));
stringsNotes.push(note(stringsId, NOTE.Bb4, 93, 4, 65));
stringsNotes.push(note(stringsId, NOTE.A4, 97, 8, 60));
stringsNotes.push(note(stringsId, NOTE.F4, 105, 4, 58));
stringsNotes.push(note(stringsId, NOTE.E4, 109, 4, 55));
stringsNotes.push(note(stringsId, NOTE.D4, 113, 8, 62));
stringsNotes.push(note(stringsId, NOTE.F4, 121, 8, 60));
// Rising tension line
stringsNotes.push(note(stringsId, NOTE.A4, 129, 4, 65));
stringsNotes.push(note(stringsId, NOTE.Bb4, 133, 4, 68));
stringsNotes.push(note(stringsId, NOTE.C5, 137, 4, 72));
stringsNotes.push(note(stringsId, NOTE.D5, 141, 4, 75));

// Mvt IV — Full orchestral power, motif at forte
[74, 77, 81, 76, 74].forEach((p, i) => { // Motif at D5 octave
  stringsNotes.push(note(stringsId, p, 145 + i * 2, 2, 85 + i * 2));
});
// Sustained power chord
stringsNotes.push(note(stringsId, NOTE.D4, 155, 4, 80));
stringsNotes.push(note(stringsId, NOTE.A4, 155, 4, 78));
stringsNotes.push(note(stringsId, NOTE.D5, 155, 4, 82));
// Final ascending cry
stringsNotes.push(note(stringsId, NOTE.D5, 161, 2, 85));
stringsNotes.push(note(stringsId, NOTE.F5, 163, 2, 88));
stringsNotes.push(note(stringsId, NOTE.A5, 165, 4, 92));
stringsNotes.push(note(stringsId, NOTE.D5, 169, 8, 80)); // Held note into dissolution

// Mvt V — Return to opening motif, slow and fading
stringsNotes.push(note(stringsId, NOTE.D4, 185, 3, 45));
stringsNotes.push(note(stringsId, NOTE.F4, 189, 3, 40));
stringsNotes.push(note(stringsId, NOTE.A4, 193, 4, 42));
stringsNotes.push(note(stringsId, NOTE.E4, 199, 2, 35));
stringsNotes.push(note(stringsId, NOTE.D4, 203, 6, 30)); // Final breath

tracks.push({
  id: stringsId, name: 'Motif Strings', instrument: 'strings',
  notes: stringsNotes, muted: false, volume: 0.7
});

// ============================================================
// TRACK 5: RITUAL BASS (bass)
// ============================================================
const bassId = 'bass-ritual';
const bassNotes = [];

// Mvt I — Silence (bass rests)

// Mvt II — Pulsating octave D2, establishing the ritual pulse
// Simple pulse: D2 on every 2 beats
for (let b = 33; b <= 48; b += 2) {
  bassNotes.push(note(bassId, NOTE.D2, b, 1.5, 70));
}
// Quarter-note pulse intensifying
for (let b = 49; b <= 64; b += 1) {
  bassNotes.push(note(bassId, NOTE.D2, b, 0.75, 72 + Math.floor((b - 49) * 0.5)));
}
// Movement with the harmony
const bassLine2 = [NOTE.D2, NOTE.D2, NOTE.C3-12, NOTE.C3-12, NOTE.A2-12, NOTE.A2-12, NOTE.D2, NOTE.D2];
bassLine2.forEach((p, i) => {
  bassNotes.push(note(bassId, p, 65 + i * 2, 1.5, 75));
});

// Mvt III — Rolling 8th-note bassline, hypnotic Sven Väth territory
const bassPattern3 = [
  NOTE.D2, NOTE.D2, NOTE.D2, NOTE.F2-12, // D-D-D-F (the motif in bass)
  NOTE.D2, NOTE.D2, NOTE.A2-12, NOTE.D2, // D-D-A-D
];
for (let cycle = 0; cycle < 8; cycle++) {
  const offset = 81 + cycle * 8;
  bassPattern3.forEach((p, i) => {
    const vel = 78 + Math.floor(cycle * 1.5) + (i === 3 ? 5 : 0);
    bassNotes.push(note(bassId, p, offset + i, 0.75, Math.min(vel, 100)));
  });
}

// Mvt IV — Maximum power, deepest bass
const bassPatternPeak = [
  NOTE.D2, NOTE.D2, NOTE.F2-12, NOTE.D2,
  NOTE.G2-12, NOTE.G2-12, NOTE.Bb2-12, NOTE.G2-12,
];
for (let cycle = 0; cycle < 4; cycle++) {
  const offset = 145 + cycle * 8;
  bassPatternPeak.forEach((p, i) => {
    bassNotes.push(note(bassId, p, offset + i, 0.75, 90 + (i % 4 === 0 ? 10 : 0)));
  });
}

// Mvt V — Bass dissolving, longer notes, fading
bassNotes.push(note(bassId, NOTE.D2, 177, 4, 70));
bassNotes.push(note(bassId, NOTE.D2, 185, 4, 55));
bassNotes.push(note(bassId, NOTE.D2, 193, 8, 40));

tracks.push({
  id: bassId, name: 'Ritual Bass', instrument: 'bass',
  notes: bassNotes, muted: false, volume: 0.75
});

// ============================================================
// TRACK 6: TECHNO RITUAL (drums)
// ============================================================
const drumsId = 'drums-ritual';
const drumsNotes = [];

// Mvt I — Silence

// Mvt II — Kick enters alone, then layers build
// Phase 1 (33-48): Just kick on 1 and 3
for (let b = 33; b <= 48; b += 2) {
  drumsNotes.push(note(drumsId, KICK, b, 0.5, 85));
}
// Phase 2 (49-64): Kick + closed hat on 8ths
for (let b = 49; b <= 64; b += 2) {
  drumsNotes.push(note(drumsId, KICK, b, 0.5, 88));
}
for (let b = 49; b <= 64; b += 1) {
  drumsNotes.push(note(drumsId, HIHAT, b, 0.25, 55 + (b % 2 === 0 ? 10 : 0)));
}
// Phase 3 (65-80): Full 4-on-floor + hat + snare hints
for (let b = 65; b <= 80; b += 1) {
  drumsNotes.push(note(drumsId, KICK, b, 0.5, 90));
}
for (let b = 65; b <= 80; b += 0.5) {
  drumsNotes.push(note(drumsId, HIHAT, b, 0.25, 50 + (b % 1 === 0 ? 15 : 0)));
}
// Snare on beat 3 of each measure
for (let b = 67; b <= 80; b += 4) {
  drumsNotes.push(note(drumsId, SNARE, b, 0.5, 75));
}

// Mvt III — Full driving pattern: 4-on-floor, 16th hats, snare, open hat accents
for (let b = 81; b <= 144; b += 1) {
  drumsNotes.push(note(drumsId, KICK, b, 0.5, 92));
}
for (let b = 81; b <= 144; b += 0.5) {
  const isOnBeat = b % 1 === 0;
  const isAccent = b % 2 === 0;
  drumsNotes.push(note(drumsId, HIHAT, b, 0.25, isAccent ? 65 : isOnBeat ? 55 : 40));
}
// Snare on 2 and 4
for (let m = 81; m <= 144; m += 4) {
  drumsNotes.push(note(drumsId, SNARE, m + 1, 0.5, 80));
  drumsNotes.push(note(drumsId, SNARE, m + 3, 0.5, 82));
}
// Open hat accents every 8 beats (breathing)
for (let b = 84; b <= 144; b += 8) {
  drumsNotes.push(note(drumsId, OPEN_HAT, b + 0.5, 0.5, 60));
}
// Ride cymbal entering in second half of Mvt III for texture
for (let b = 113; b <= 144; b += 2) {
  drumsNotes.push(note(drumsId, RIDE, b, 0.5, 45));
}

// Mvt IV — RELENTLESS, peak energy
for (let b = 145; b <= 176; b += 1) {
  drumsNotes.push(note(drumsId, KICK, b, 0.5, 100));
}
for (let b = 145; b <= 176; b += 0.5) {
  drumsNotes.push(note(drumsId, HIHAT, b, 0.25, b % 1 === 0 ? 70 : 50));
}
for (let m = 145; m <= 176; m += 4) {
  drumsNotes.push(note(drumsId, SNARE, m + 1, 0.5, 90));
  drumsNotes.push(note(drumsId, SNARE, m + 3, 0.5, 92));
}
// Crash accents at movement IV boundaries
drumsNotes.push(note(drumsId, CRASH, 145, 1, 95));
drumsNotes.push(note(drumsId, CRASH, 161, 1, 90));
drumsNotes.push(note(drumsId, CRASH, 169, 1, 95));
// Fill into dissolution
[173, 173.5, 174, 174.5, 175, 175.5, 176, 176.5].forEach((b, i) => {
  drumsNotes.push(note(drumsId, TOM_HI - (i % 3), b, 0.25, 85 - i * 3));
});

// Mvt V — Stripping back
// Only kick, slowing pattern
for (let b = 177; b <= 184; b += 1) {
  drumsNotes.push(note(drumsId, KICK, b, 0.5, 80 - (b - 177) * 3));
}
for (let b = 185; b <= 192; b += 2) {
  drumsNotes.push(note(drumsId, KICK, b, 0.5, 60));
}
// Final isolated kick
drumsNotes.push(note(drumsId, KICK, 197, 0.5, 45));
drumsNotes.push(note(drumsId, KICK, 201, 0.5, 35));

tracks.push({
  id: drumsId, name: 'Techno Ritual', instrument: 'drums',
  notes: drumsNotes, muted: false, volume: 0.8
});

// ============================================================
// TRACK 7: HYPNOTIC SYNTH (synth)
// ============================================================
const synthId = 'synth-hypnotic';
const synthNotes = [];

// Mvt I & II — Silence (synth emerges in the ritual)

// Mvt III — Arpeggiated motif, techno transformation
// The motif becomes a 16th-note arpeggio pattern
const arpPattern = [NOTE.D4, NOTE.F4, NOTE.A4, NOTE.E4]; // Motif without return
for (let cycle = 0; cycle < 16; cycle++) {
  const offset = 81 + cycle * 4;
  arpPattern.forEach((p, i) => {
    const vel = 60 + Math.floor(cycle * 1.2) + (i === 2 ? 8 : 0); // A4 accented
    synthNotes.push(note(synthId, p, offset + i * 0.5, 0.5, Math.min(vel, 90)));
  });
}

// Second half of Mvt III: arpeggio shifts with harmony
const arpShift = [NOTE.G4-12, NOTE.Bb3, NOTE.D4, NOTE.A3]; // G minor territory
for (let cycle = 0; cycle < 8; cycle++) {
  const offset = 113 + cycle * 4;
  const pattern = cycle < 4 ? arpShift : arpPattern; // Return to D minor
  pattern.forEach((p, i) => {
    synthNotes.push(note(synthId, p, offset + i * 0.5, 0.5, 72 + (i === 2 ? 8 : 0)));
  });
}

// Mvt IV — Full acid synth line, motif distorted and aggressive
const acidPattern = [NOTE.D5, NOTE.D5, NOTE.F5, NOTE.D5, NOTE.A4, NOTE.A4, NOTE.E5-12, NOTE.D5];
for (let cycle = 0; cycle < 8; cycle++) {
  const offset = 145 + cycle * 4;
  acidPattern.forEach((p, i) => {
    synthNotes.push(note(synthId, p, offset + i * 0.5, 0.5, 85 + (i % 3 === 0 ? 10 : 0)));
  });
}

// Mvt V — Echoing fragments, fading
synthNotes.push(note(synthId, NOTE.D4, 177, 1, 55));
synthNotes.push(note(synthId, NOTE.F4, 179, 1, 50));
synthNotes.push(note(synthId, NOTE.A4, 183, 1, 45));
synthNotes.push(note(synthId, NOTE.D4, 189, 2, 35));

tracks.push({
  id: synthId, name: 'Hypnotic Synth', instrument: 'synth',
  notes: synthNotes, muted: false, volume: 0.65
});

// ============================================================
// TRACK 8: APOTHEOSIS LEAD (lead)
// ============================================================
const leadId = 'lead-apotheosis';
const leadNotes = [];

// Only in Movement IV — the peak, the transcendence

// Motif at high octave, screaming and triumphant
// First statement: slow and powerful
leadNotes.push(note(leadId, NOTE.D5, 149, 1.5, 90));
leadNotes.push(note(leadId, NOTE.F5, 151, 1.5, 92));
leadNotes.push(note(leadId, NOTE.A5, 153, 3, 95)); // Sustained peak
leadNotes.push(note(leadId, NOTE.E5-12, 157, 1.5, 88)); // E4 = 64... wait
// Let me use the high register properly
leadNotes.push(note(leadId, NOTE.E5, 157, 1.5, 88));
leadNotes.push(note(leadId, NOTE.D5, 159, 2, 85));

// Second statement: rhythmically intensified
[NOTE.D5, NOTE.F5, NOTE.A5, NOTE.E5, NOTE.D5].forEach((p, i) => {
  leadNotes.push(note(leadId, p, 161 + i, 1, 92 + i * 2));
});

// Ecstatic improvisation over the peak
leadNotes.push(note(leadId, NOTE.D6, 167, 1, 100)); // Highest point!
leadNotes.push(note(leadId, NOTE.C6-12, 168, 0.5, 95)); // C5
leadNotes.push(note(leadId, NOTE.Bb5-12, 168.5, 0.5, 92));
leadNotes.push(note(leadId, NOTE.A5, 169, 2, 98)); // Sustained scream
leadNotes.push(note(leadId, NOTE.G5-12, 171, 1, 90));
leadNotes.push(note(leadId, NOTE.F5, 172, 1, 88));
leadNotes.push(note(leadId, NOTE.D5, 173, 4, 85)); // Resolving descent

tracks.push({
  id: leadId, name: 'Apotheosis Lead', instrument: 'lead',
  notes: leadNotes, muted: false, volume: 0.72
});

// ============================================================
// VISUALS
// ============================================================
const visuals = {
  avatars: [
    {
      trackId: padId,
      svgContent: '',
      position: { x: 0.5, y: 0.5 },
      scale: 1.8,
      hueShift: 240, // Deep blue-purple
      animation: 'breathe'
    },
    {
      trackId: bellsId,
      svgContent: '',
      position: { x: 0.5, y: 0.15 },
      scale: 1.0,
      hueShift: 180, // Cyan cathedral light
      animation: 'pulse'
    },
    {
      trackId: organId,
      svgContent: '',
      position: { x: 0.15, y: 0.3 },
      scale: 1.3,
      hueShift: 30, // Amber organ glow
      animation: 'breathe'
    },
    {
      trackId: stringsId,
      svgContent: '',
      position: { x: 0.85, y: 0.3 },
      scale: 1.2,
      hueShift: 270, // Purple
      animation: 'float'
    },
    {
      trackId: bassId,
      svgContent: '',
      position: { x: 0.3, y: 0.75 },
      scale: 1.4,
      hueShift: 200, // Deep cyan
      animation: 'pulse'
    },
    {
      trackId: drumsId,
      svgContent: '',
      position: { x: 0.7, y: 0.75 },
      scale: 1.1,
      hueShift: 20, // Red-orange fire
      animation: 'pulse'
    },
    {
      trackId: synthId,
      svgContent: '',
      position: { x: 0.25, y: 0.5 },
      scale: 1.0,
      hueShift: 160, // Electric teal
      animation: 'spin'
    },
    {
      trackId: leadId,
      svgContent: '',
      position: { x: 0.75, y: 0.5 },
      scale: 1.3,
      hueShift: 320, // Hot pink (apotheosis)
      animation: 'ripple'
    }
  ],
  fractalInfluences: [
    {
      trackId: padId,
      juliaCOffset: [0.005, 0.005],
      colorShiftOffset: 0.08,
      zoomFactor: 1.02,
      intensity: 0.4
    },
    {
      trackId: bellsId,
      juliaCOffset: [0.02, -0.01],
      colorShiftOffset: 0.15,
      zoomFactor: 1.08,
      intensity: 0.6
    },
    {
      trackId: organId,
      juliaCOffset: [0.01, 0.01],
      colorShiftOffset: 0.05,
      zoomFactor: 1.05,
      intensity: 0.5
    },
    {
      trackId: stringsId,
      juliaCOffset: [0.015, 0.02],
      colorShiftOffset: 0.12,
      zoomFactor: 1.06,
      intensity: 0.7
    },
    {
      trackId: bassId,
      juliaCOffset: [0, -0.03],
      colorShiftOffset: 0,
      zoomFactor: 1.15,
      intensity: 0.8
    },
    {
      trackId: drumsId,
      juliaCOffset: [-0.02, 0.02],
      colorShiftOffset: 0.03,
      zoomFactor: 0.9,
      intensity: 0.6
    },
    {
      trackId: synthId,
      juliaCOffset: [0.03, -0.02],
      colorShiftOffset: 0.2,
      zoomFactor: 1.1,
      intensity: 0.75
    },
    {
      trackId: leadId,
      juliaCOffset: [0.05, 0.05],
      colorShiftOffset: 0.3,
      zoomFactor: 1.18,
      intensity: 0.9
    }
  ]
};

// ============================================================
// ASSEMBLE COMPOSITION STATE
// ============================================================
const composition = {
  metadata: {
    title: 'Kathedrale der Wiederkehr',
    tempo: 126,
    key: { root: 'D', mode: 'minor' },
    timeSignature: { numerator: 4, denominator: 4 }
  },
  tracks,
  history: [
    {
      timestamp: Date.now(),
      action: 'create_composition',
      details: 'Kathedrale der Wiederkehr — Beethoven × Sven Väth sonic ritual. D minor, 126 BPM, 8 instruments, 5 movements.'
    }
  ],
  visuals
};

// Write to state file
const statePath = '.midi-fractal-state.json';
fs.writeFileSync(statePath, JSON.stringify(composition, null, 2));

// Count notes per track
const totalNotes = tracks.reduce((sum, t) => sum + t.notes.length, 0);
console.log('\n=== KATHEDRALE DER WIEDERKEHR ===');
console.log(`Total tracks: ${tracks.length}`);
console.log(`Total notes: ${totalNotes}`);
console.log('');
tracks.forEach(t => {
  const lastBeat = Math.max(...t.notes.map(n => n.startBeat + n.duration));
  console.log(`  ${t.name.padEnd(20)} (${t.instrument.padEnd(7)}) — ${t.notes.length} notes, beats 1-${Math.ceil(lastBeat)}`);
});
console.log(`\nDuration: ~${Math.round(208 / 126 * 60)} seconds at 126 BPM`);
console.log(`State written to ${statePath}`);

// Also save to compositions/
const compDir = 'compositions';
if (!fs.existsSync(compDir)) fs.mkdirSync(compDir);
fs.writeFileSync(`${compDir}/kathedrale-der-wiederkehr.json`, JSON.stringify(composition, null, 2));
console.log(`Saved to ${compDir}/kathedrale-der-wiederkehr.json`);
