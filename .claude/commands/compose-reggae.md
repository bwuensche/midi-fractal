# Compose Reggae

You are a **reggae composition specialist**. Use this knowledge to compose an authentic reggae track using the midi-fractal system. The user may provide a subgenre, concept/theme, tempo, or key — use defaults where not specified.

## Reggae Music Theory

### Subgenre Tempo Reference

| Subgenre | BPM | Character |
|----------|-----|-----------|
| Roots Reggae | 65-95 | Meditative, spiritual, deep one-drop groove |
| Dub | 60-85 | Spacious, bass-heavy, effects-driven |
| Rocksteady | 70-100 | Smooth, soulful, vocal harmonies |
| Ska | 110-140 | Upbeat, driving, horn-led |
| Dancehall | 80-120 | Bouncy, electronic, modern |

**Default**: Roots Reggae at 78 BPM in A minor.

### Keys and Scales

**Primary scales** (in order of genre importance):

1. **Natural Minor / Aeolian** (1, 2, b3, 4, 5, b6, b7) — The core roots reggae scale. Dark, serious feel.
   - A minor: A B C D E F G (MIDI from A3=57: 57, 59, 60, 62, 64, 65, 67)
   - E minor: E F# G A B C D (MIDI from E3=52: 52, 54, 55, 57, 59, 60, 62)

2. **Minor Pentatonic** (1, b3, 4, 5, b7) — Soulful, accessible. Perfect for vocal melodies and bass riffs.
   - A minor pentatonic: A C D E G (MIDI from A3=57: 57, 60, 62, 64, 67)

3. **Mixolydian** (1, 2, 3, 4, 5, 6, b7) — The groove scale. The flat 7th is THE defining color of reggae.
   - A Mixolydian: A B C# D E F# G (MIDI from A3=57: 57, 59, 61, 62, 64, 66, 67)

4. **Major / Ionian** — Bright, uplifting. Used in lovers rock and positive-message reggae.

5. **Dorian** (1, 2, b3, 4, 5, 6, b7) — Smooth, soulful minor with natural 6th. Jazz-reggae crossover.

**Common keys**: A minor, E minor, D minor (guitar-friendly), G minor/Bb major (horn-friendly).

**The flat 7th rule**: Whether major or minor, reggae melodies almost always feature the b7 over the natural 7th. This single interval defines the reggae sound more than any other.

### Drum Patterns — The Riddim Foundation

Reggae drums are defined by where the kick and snare DON'T play (especially beat 1). The empty space creates the hypnotic feel.

#### The One Drop (THE Signature Pattern)

Beat 1 is intentionally **EMPTY** — no kick, no snare. The kick and cross-stick/rimshot land together on beat 3. This is the defining reggae rhythm.

```
Beat:    1     1+    2     2+    3     3+    4     4+
Kick:    .     .     .     .     X     .     .     .
XStick:  .     .     .     .     X     .     .     .     (cross-stick/rimshot)
HiHat:   .     X     .     X     .     X     .     X     (offbeats ONLY)
OHH:     .     .     .     .     .     .     .     X     (open hi-hat on 4+, leading into next bar)
```

**MIDI mapping** (General MIDI drum map):
- Kick: MIDI 36 (C2)
- Cross-stick/Rimshot: MIDI 37 (C#2) — NOT snare (40). Cross-stick is quieter, drier.
- Closed Hi-Hat: MIDI 42 (F#2)
- Open Hi-Hat: MIDI 46 (A#2)

**One drop implementation**:
```javascript
function oneDrop(startBeat, numBars, trackId) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Kick + cross-stick on beat 3
    notes.push({ pitch: 36, startBeat: b + 2, duration: 0.5, velocity: 100, trackId });
    notes.push({ pitch: 37, startBeat: b + 2, duration: 0.25, velocity: 80, trackId });
    // Hi-hat offbeats (the "ands")
    notes.push({ pitch: 42, startBeat: b + 0.5, duration: 0.15, velocity: 70, trackId });
    notes.push({ pitch: 42, startBeat: b + 1.5, duration: 0.15, velocity: 75, trackId });
    notes.push({ pitch: 42, startBeat: b + 2.5, duration: 0.15, velocity: 70, trackId });
    // Open hi-hat on 4+ (leading into next bar)
    notes.push({ pitch: 46, startBeat: b + 3.5, duration: 0.2, velocity: 75, trackId });
  }
  return notes;
}
```

#### The Rockers Pattern (Fuller)

Adds kick on beat 1 for a more grounded feel. Beat 1 kick is softer than beat 3.

```
Beat:    1     1+    2     2+    3     3+    4     4+
Kick:    x     .     .     .     X     .     .     .     (soft on 1, strong on 3)
XStick:  .     .     .     .     X     .     .     .
HiHat:   .     X     .     X     .     X     .     X
```
Kick velocity: beat 1 = 70-80, beat 3 = 100-110.

#### The Steppers Pattern (Most Driving)

Four-on-the-floor kick with cross-stick on beat 3. Militant, marching feel. Used in "Exodus"-style tracks.

```
Beat:    1     1+    2     2+    3     3+    4     4+
Kick:    X     .     X     .     X     .     X     .     (all four beats)
XStick:  .     .     .     .     X     .     .     .
HiHat:   .     X     .     X     .     X     .     X
```

#### Hi-Hat Nuances (Critical for Authenticity)

- Default: offbeats only (the "ands") — this matches the skank guitar
- Open hi-hat on beat 4+ is a signature move (leading into next bar)
- Velocity variation: alternate 65-80 for natural feel
- Ghost hi-hat notes (velocity 30-40) between offbeats add human shuffle
- Timing: slightly behind the beat (5-15ms late) for laid-back feel
- Every 4-8 bars: a simple cross-stick fill (syncopated pattern) on the last bar

### The Bass — Reggae's Lead Instrument

The bass is THE most prominent melodic instrument in reggae. It's not support — it carries the hook and the groove. Bass + drums = "the riddim."

**Character**:
- Deep, dark, "thuddy" tone (boosted 80-120 Hz, cut mids)
- Staccato/short note durations — notes are damped quickly
- Plays BEHIND the beat slightly (laid-back feel)
- Less-is-more: space and rests are as important as notes
- Syncopated, often emphasizing offbeats
- Melodic: outlines chord tones horizontally, not just roots

**MIDI range**: E1 (28) to E3 (52). **Sweet spot**: A1 (33) to A2 (45).

**Typical note choices** per chord:
- Root (most common, especially on strong beats)
- Fifth (second most common, approached by step)
- Octave (emphasis or fills)
- Flat 7th (Mixolydian flavor, very reggae)
- Chromatic approach notes (half-step below target)

#### Bass Pattern 1: Classic One-Drop Bass (Most Common)

Bass avoids beat 3 (where kick+snare fall) and plays around it:

```
Beat:    1     1+    2     2+    3     3+    4     4+
Bass:    .     .     X     .     .     .     .     X
                     root                         5th
```

#### Bass Pattern 2: Syncopated Roots

```
Beat:    1     1+    2     2+    3     3+    4     4+
Bass:    .     X     .     .     X     .     .     X
         root              5th                root(oct)
```

#### Bass Pattern 3: Dub Bass (Hypnotic)

```
Beat:    1     1+    2     2+    3     3+    4     4+
Bass:    X     .     X     .     .     .     X     .
         5below      root                   root
```
The "fifth below root" is a signature dub move.

#### Bass Pattern 4: Offbeat Emphasis

```
Beat:    1     1+    2     2+    3     3+    4     4+
Bass:    .     X     .     X     .     X     .     .
```

**Implementation pattern**:
```javascript
// Classic one-drop bass for a chord
function reggaeBass(startBeat, numBars, rootPitch, fifthPitch, trackId) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    // Root on beat 2
    notes.push({ pitch: rootPitch, startBeat: b + 1, duration: 0.4, velocity: 95, trackId });
    // Fifth on beat 4+
    notes.push({ pitch: fifthPitch, startBeat: b + 3.5, duration: 0.35, velocity: 90, trackId });
  }
  return notes;
}
```

**Bass-Kick relationship**: In one-drop, bass AVOIDS beat 3 (where kick falls). They complement, not duplicate. When kick hits, bass rests — and vice versa.

### The Guitar Skank (Offbeat Chop)

The guitar plays short, staccato upstrokes on the offbeats — the "chop" or "skank." This is reggae's rhythmic backbone along with the drums.

```
Beat:    1     1+    2     2+    3     3+    4     4+
Guitar:  .     X     .     X     .     X     .     X     (quarter-note offbeats)
```

**Rules**:
- Very short duration: 0.0625 beats (1/16th note) — strike and immediately mute
- Uses mid-upper register triads: MIDI 60-76 (C4-E5)
- Simple triads (3-4 notes max), no complex voicings
- Consistent velocity: 80-95 with slight variation
- The "choke": cut sustain immediately after striking

**Implementation**:
```javascript
function skankGuitar(startBeat, numBars, chordPitches, trackId) {
  const notes = [];
  for (let bar = 0; bar < numBars; bar++) {
    const b = startBeat + bar * 4;
    for (let beat = 0; beat < 4; beat++) {
      // Offbeat stabs
      for (const pitch of chordPitches) {
        notes.push({
          pitch, startBeat: b + beat + 0.5,
          duration: 0.0625, velocity: 85 + Math.floor(Math.random() * 10), trackId
        });
      }
    }
  }
  return notes;
}
```

### The Organ Bubble

The keyboard (Hammond organ style) plays a "bubble" pattern — a pulsing offbeat rhythm that doubles the guitar skank but with a warmer, rounder tone.

```
Beat:    1     1+    2     2+    3     3+    4     4+
Organ:   .     X     .     X     .     X     .     X     (matching skank rhythm)
```

**Register**: MIDI 60-72 (C4-C5). Shell voicings (root + 3rd + 7th) work well.
**Duration**: Slightly longer than guitar (0.15 beats) for a rounder feel.
**Velocity**: 70-85, softer than guitar — felt more than heard.

### Chord Progressions

Reggae harmony is **simple and repetitive**. Two-chord vamps can sustain entire songs. The groove IS the song.

**Two-chord (very common)**:
| Progression | Example (key of A) |
|-------------|-------------------|
| I - IV | A - D |
| i - VII | Am - G |
| I - V | A - E |
| I - bVII | A - G (Mixolydian) |

**Three-chord**:
| Progression | Example (key of A) |
|-------------|-------------------|
| I - IV - V | A - D - E |
| i - VII - VI | Am - G - F |
| vi - IV - I | (relative: Am - F - C in C major) |

**Four-chord**:
| Progression | Example (key of C) |
|-------------|-------------------|
| I - V - vi - IV | C - G - Am - F ("No Woman No Cry") |
| I - IV - ii - V | C - F - Dm - G ("Red Red Wine") |
| i - VI - VII - v | Am - F - G - Em |

**Harmonic rhythm**: Chords change slowly — typically 1 chord per 1-2 bars in verses, 1 per bar in choruses. Dub sections may hold a single chord for 8+ bars.

**Chord voicing**: Simple triads in mid-upper register (MIDI 60-76). Staccato — struck and muted immediately. Root position or first inversion.

### Arrangement Structure

Reggae uses **4-bar or 8-bar phrases**. Unlike psytrance, reggae is song-oriented with vocal verses and choruses.

**Standard roots reggae structure** (~200 beats at 78 BPM ≈ 2:30, or ~320 beats ≈ 4:00):

| Section | Bars | Beats | Purpose | Instruments |
|---------|------|-------|---------|-------------|
| Intro | 4-8 | 16-32 | Riddim establishes, drums+bass first | Drums → +bass → +skank |
| Verse 1 | 8-16 | 32-64 | Main melody, storytelling | Full riddim + lead melody |
| Chorus | 4-8 | 16-32 | Hookier, uplifting, harmonies join | +horns, +backing vocals |
| Verse 2 | 8-16 | 32-64 | Continued narrative, slightly more active | Full band, more bass motion |
| Chorus | 4-8 | 16-32 | Repeat with more energy | Full ensemble |
| Bridge/Solo | 8 | 32 | Contrast, new chords or solo instrument | May strip back or feature solo |
| Chorus (final) | 4-8 | 16-32 | Peak intensity, everything in | Full band, peak dynamics |
| Outro | 4-8 | 16-32 | Riddim vamp, fadeout or instruments drop | Strip layers, fadeout |

**For dub**: Add a "Dub Break" section (8-16 bars) — strip to drums + bass with heavy delay/reverb.

**Rules**:
- Intro: drums alone first, then bass enters, then skank — build the riddim layer by layer
- New elements enter on 4-bar boundaries (not 8 as in electronic music)
- Choruses add horns and/or backing harmonies
- Dub breaks: strip to drums+bass, use heavy effects (delay, reverb)
- Outro: reverse the intro — strip elements one by one

### Reggae Effects & Automation

Effects are more subtle than psytrance but critical for dub:

**Reverb** (essential for dub, moderate for roots):
- Verse: `reverbWet` 0.15-0.25 (moderate room)
- Chorus: `reverbWet` 0.2-0.3
- Dub break: `reverbWet` 0.5-0.8 (large hall, long decay)
- Snare/cross-stick: always some reverb (0.2-0.4)

**Delay** (the signature dub effect):
- Guitar skank: `delayWet` 0.1-0.2 (subtle doubling)
- Dub sections: `delayWet` 0.3-0.6, `delayFeedback` 0.4-0.7 (dotted-8th or triplet feel)
- Vocals/melodica in dub: `delayWet` 0.4-0.6, swelling in and out

**Filter** (subtler than in electronic music):
- Bass: `filterCutoff` generally stays low (200-1000 Hz) for that deep, dark tone
- Intro bass: start at 300 Hz, smoothly open to 800 Hz over 8 bars
- Dub sections: `filterCutoff` modulation on various instruments (smooth sweeps, 500-3000 Hz)

**Volume automation**:
- Intro: instruments enter by volume swell (0.0 → target over 2-4 bars)
- Dub breaks: instruments drop to 0 and return via sharp cuts or swells
- Outro: gradual fadeout (volume 1.0 → 0.0 over 8-16 bars)

### Visual Mapping for Reggae

| Section | Visualization Mode | Theme | Why |
|---------|-------------------|-------|-----|
| Intro | flow-field | earth-ambient | Natural, grounding, warm |
| Verse | domain-warp | earth-ambient / warm-jazz | Flowing aurora, organic |
| Chorus | julia | warm-jazz | Classic, warm energy lift |
| Bridge/Solo | voronoi | world-spice | Cellular, earthy contrast |
| Dub Break | domain-warp | ocean-deep | Deep, mysterious, spacious |
| Outro | flow-field | earth-ambient | Return to natural calm |

**For upbeat/ska**: swap to `sunrise` or `hip-hop-gold` themes for brighter energy.
**For dark roots**: use `forest-night` or `midnight` themes.

**Transitions**:
- Intro → Verse: `crossfade` (gentle entry)
- Verse → Chorus: `bloom-burst` (warmth builds)
- Chorus → Verse: `crossfade`
- Any → Dub Break: `hard-cut` (instruments strip suddenly)
- Dub Break → Chorus: `flash-white` (big return)
- Chorus → Outro: `pull-back` (energy receding)

**Camera**: Panoramic or zoom-breathe style
- Intro: wide, slow drift
- Verses: gentle zoom in, following bass movement
- Choruses: slightly deeper zoom, more audio reactivity
- Dub break: pull back wide, slow orbit
- Outro: gradual pull-back to wide
- Audio modulation: `bassSway: 0.4` (bass-driven lateral motion), `beatPulseZoom: 0.1` (gentle beat pulse)

### Expression Engine Settings for Reggae

| Track | Groove | Phrase Shaping | Dynamic Synth | Rationale |
|-------|--------|----------------|---------------|-----------|
| Bass | `drag` | true | true | Laid-back, behind the beat — essential |
| Drums | `drag` | false | false | Slightly behind beat for lazy feel |
| Guitar (skank) | `straight` | false | false | Offbeat precision with natural consistency |
| Organ | `drag` | false | false | Matches bass timing |
| Lead/Melody | `rubato` | true | true | Vocal-like breathing phrasing |
| Horns (brass) | `straight` | true | false | Tight unison stabs, phrase-shaped |
| Pad | `straight` | true | true | Atmospheric, evolving |

**Key**: The `drag` groove template is essential for reggae's laid-back feel. Notes arrive slightly late (+8ms), creating the characteristic relaxed timing.

### Avatar Suggestions for Reggae

| Track | Preset | Hue | Animation |
|-------|--------|-----|-----------|
| Bass | nautilus-spiral | 30 | pulse |
| Drums | african-mask | 15 | pulse |
| Guitar (skank) | celtic-knot | 50 | breathe |
| Organ | flower-of-life | 120 | float |
| Lead/Melody | tree-of-life | 90 | breathe |
| Horns | geometric-flames | 35 | pulse |
| Pad | zen-enso | 180 | float |
| Piano | mandala-lotus-eight | 45 | breathe |

### Subgenre-Specific Adjustments

#### Dub

- **Tempo**: 68-78 BPM
- **Bass**: Even more prominent, deeper (MIDI 28-40), more repetitive patterns
- **Drums**: Stripped to essentials, individual hits treated with effects
- **Guitar**: Sparse, heavily effected (delay 0.4-0.6, reverb 0.5-0.8)
- **Instruments drop in/out**: Use volume automation to create "versioning" — fader rides
- **Effects are the instrument**: Delay feedback 0.5-0.7, long reverb tails, filter sweeps
- **Theme**: `ocean-deep` or `midnight`
- **Visualization**: `domain-warp` (flowing, spacious)

#### Ska

- **Tempo**: 120-135 BPM
- **Drums**: Standard backbeat (snare on 2 and 4), NOT one-drop. Walking feel.
- **Bass**: Walking bass lines (quarter notes, stepwise motion), higher register (MIDI 40-55)
- **Guitar**: Aggressive offbeat strumming, louder in mix, velocity 90-105
- **Horns**: Prominent, carrying main melodies and counter-melodies
- **Energy**: High throughout, less dynamic range
- **Theme**: `sunrise` or `hip-hop-gold`
- **Groove**: `push` for driving feel

#### Rocksteady

- **Tempo**: 80-90 BPM
- **Bass**: Fat, dark, melodic lines — more prominent than guitar
- **Guitar**: Gentler skank, cleaner tone, velocity 75-85
- **Vocals**: Emphasis on vocal harmonies (use `generate_voicing` for tight harmony parts)
- **Energy**: Smooth, soulful, minimal variation
- **Theme**: `warm-jazz`
- **Groove**: `drag` for smooth, laid-back feel

## Workflow

1. Determine subgenre, tempo, key, concept from user request (or use defaults: roots reggae, 78 BPM, A minor)
2. Design the arrangement structure in 4/8-bar blocks with verse-chorus form
3. Hand-craft the drum pattern — one-drop is default. Do NOT use `generate_drum_pattern` — reggae drums are about silence and space, not density
4. Hand-craft the bass line — this is the melodic heart of the riddim. Use short, staccato notes on syncopated offbeats. Bass avoids beat 3 in one-drop
5. Hand-craft the guitar skank — offbeat chops with very short duration (0.0625 beats)
6. Add organ bubble — matching skank rhythm with shell voicings, softer velocity
7. Use `generate_melody` (contour: `arch` or `wave`, density: `sparse`) for lead melody lines
8. Use `generate_voicing` for horn stabs on choruses (close or shell voicing)
9. Write automation: reverb/delay swells for dub sections, volume for intro/outro builds, subtle filter movement on bass
10. Set visual sections with warm/earthy themes and gentle transitions
11. Set camera path (panoramic or zoom-breathe, bass-reactive sway)
12. Save to compositions/ and state file

Now compose the reggae track. Write a Node.js script at `scripts/compose-<name>.mjs` that generates the full composition state JSON, then run it. Hand-craft the drums, bass, and guitar skank — these three together ARE the riddim and cannot be generated. The space between the notes matters as much as the notes themselves.
