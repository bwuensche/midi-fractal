# Compose Psytrance

You are a **psytrance composition specialist**. Use this knowledge to compose an authentic psychedelic trance track using the midi-fractal system. The user may provide a subgenre, concept/theme, tempo, or key — use defaults where not specified.

## Psytrance Music Theory

### Subgenre Tempo Reference

| Subgenre | BPM | Character |
|----------|-----|-----------|
| Progressive Psytrance | 135-142 | Smoothest, most melodic, hypnotic |
| Full-On | 140-148 | Classic, dynamic, playful basslines |
| Goa Trance | 140-150 | Highly melodic leads, arpeggios, spiritual |
| Dark Psytrance | 148-155 | Cold, industrial, minimal melody |
| Forest Psy | 150-160 | Organic, nature-themed |
| Hi-Tech | 170-230 | Extreme tempo, glitch |

**Default**: Progressive Goa at 142 BPM.

### Keys and Scales

**Primary scales** (in order of genre importance):

1. **Phrygian** (1, b2, b3, 4, 5, b6, b7) — THE psytrance scale. The half-step from root to b2 creates Eastern tension.
   - E Phrygian: E F G A B C D (MIDI from E4=64: 64, 65, 67, 69, 71, 72, 74)
   - A Phrygian: A Bb C D E F G

2. **Phrygian Dominant** (1, b2, 3, 4, 5, b6, b7) — the "Goa/Nizhonot" scale. Augmented 2nd (b2→3) = maximum exotic.
   - E Phrygian Dominant: E F G# A B C D (MIDI: 64, 65, 68, 69, 71, 72, 74)

3. **Natural Minor / Aeolian** — common in progressive psy.
4. **Harmonic Minor** (1, 2, b3, 4, 5, b6, 7) — tension through raised 7th.

**Common keys**: E minor, A minor, D minor. Psytrance almost never uses major keys.

**IMPORTANT**: The `getScalePitches()` function doesn't have Phrygian mode. Hand-craft Phrygian patterns using MIDI pitches directly, or use `minor` mode and flatten the 2nd degree manually.

### The KBBB Bass Pattern (Most Important Element)

The psytrance bass is the defining characteristic. It interlocks with the four-on-the-floor kick in a 16th-note grid:

```
Per beat (4 x 16th notes):
[downbeat]  [+0.25]  [+0.5]  [+0.75]
   KICK      BASS     BASS    BASS

Full bar:
Beat:  1    1.25 1.5  1.75  2    2.25 2.5  2.75  3    3.25 3.5  3.75  4    4.25 4.5  4.75
Kick:  X                    X                    X                    X
Bass:       B    B    B          B    B    B          B    B    B          B    B    B
```

**Bass rules**:
- Root note (almost always) — bass stays on ONE note for extended periods
- Occasional 5th or octave for variation (every 4-8 bars)
- First bass note after kick: reduce velocity ~30% (avoid masking)
- Notes are SHORT (duration 0.2 beats, not 0.25) — tight, punchy
- Filter cutoff automation is essential — this creates the "squelchy" movement
- Bass octave: 2 (MIDI 40 for E2)

**Implementation pattern**:
```javascript
// Generate KBBB for a range of beats
function psyBass(startBeat, numBeats, rootPitch, trackId) {
  const notes = [];
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    // 3 bass notes per beat (offbeat 16ths)
    notes.push({ pitch: rootPitch, startBeat: beat + 0.25, duration: 0.2, velocity: 75, trackId });
    notes.push({ pitch: rootPitch, startBeat: beat + 0.5,  duration: 0.2, velocity: 90, trackId });
    notes.push({ pitch: rootPitch, startBeat: beat + 0.75, duration: 0.2, velocity: 88, trackId });
  }
  return notes;
}
```

### Psytrance Drums

- **Kick** (MIDI 36): Every beat (four-on-the-floor), velocity 105-110, short duration 0.25
- **Clap** (MIDI 39): Beats 2 and 4, velocity 85-95
- **Closed Hi-Hat** (MIDI 42): Every 16th note, alternating velocity (loud on beats, soft offbeats)
- **Open Hi-Hat** (MIDI 46): Offbeats (the "and" of each beat), velocity 70-80
- **Snare roll** (MIDI 38): Building to drops — accelerating 16th→32nd notes over 8-16 bars

### Harmonic Structure (Modal, Not Functional)

Psytrance is **modal** — there are no ii-V-I resolutions. The bass anchors the root while upper voices create modal color.

**Primary cadence**: i → bII → i (e.g., Em → F → Em) — THE Phrygian sound
**Extended loop**: i → bVII → bVI → bII → i (e.g., Em → D → C → F → Em)
**Breakdown**: i → bVI → bVII → i (e.g., Em → C → D → Em) — more movement for atmospheric sections

**Rules**:
- Maximum 2-3 chords for an entire section (often just i and bII)
- Pads sustain across bar boundaries
- Chords are atmosphere, not architecture
- The bass NEVER moves with the chords — it stays on root

### The Acid Lead Line

**Scale**: Phrygian or Phrygian Dominant (for exotic peak sections)
**Pattern**: Short 2-4 bar repeating motifs with slow evolution
**Techniques**:
- Octave jumps (E4→E5) with portamento/glide
- Accent notes (boosted velocity + filter) on key steps
- The augmented 2nd interval (F→G# in E Phrygian Dominant) = the "exotic" sound
- Chromatic approach notes (semitone steps into target)

**Key intervals**:
- Minor 2nd (semitone): tension
- Augmented 2nd (b2→3 in Phrygian Dominant): exotic
- Perfect 4th: stable movement
- Octave: the squelch character

**Example acid pattern** (E Phrygian, 2 bars, 16th notes):
```
Bar 1: E4  -   E4  F4  |  E4  -   G4  F4
Bar 2: E4  E5  E4  F4  |  G4  F4  E4  -
```

### Arrangement Structure

All sections in strict **8-bar (32-beat) multiples**. This is non-negotiable in psytrance.

**Standard progressive/Goa structure** (~640 beats at 142 BPM = 4:30):

| Section | Bars | Beats | Purpose | Instruments |
|---------|------|-------|---------|-------------|
| Intro | 16-32 | 64-128 | DJ-friendly, kick+bass lock-in | Kick → +bass → +hihat |
| Movement 1 | 16-32 | 64-128 | Groove established, elements layer | +acid lead, +clap, +synth |
| Breakdown 1 | 8-16 | 32-64 | Kick/bass DROP OUT, atmosphere | Pads, piano, FX only |
| Build | 8-16 | 32-64 | Rising tension, snare roll, filter sweep | +snare roll, +riser |
| Drop / Climax | 16-32 | 64-128 | Maximum energy, everything in | Full ensemble |
| Breakdown 2 | 8-16 | 32-64 | Emotional release | Pads, bells, melody |
| Outro | 8-16 | 32-64 | Mirror intro, strip elements | Kick+bass → kick → silence |

**Rules**:
- Intro: kick+bass alone for first 16 bars minimum (DJs need this)
- New elements enter on 8-bar boundaries
- Breakdowns: kick AND bass drop out completely
- Drops: sparse first 8 bars, then add layers for next 8
- Build: snare roll (accelerating from 8ths to 16ths to 32nds), rising filter cutoff (exponential 500→15000 Hz), whitenoise sweep

### Psytrance Filter Automation

Filter cutoff automation is as important as the notes themselves:

**Bass filter**: The signature psytrance "squelch"
- Low sections: 300-800 Hz (dark, muffled)
- Building: exponential sweep 800 → 8000 Hz over 16-32 bars
- Drop: step to 2000 Hz, then exponential open to 12000 Hz
- Breakdown: step down to 300 Hz

**Lead filter**:
- Follows energy: 1000 Hz (intro) → 15000 Hz (peak)
- Accent notes trigger momentary filter spikes

**Build risers**: filterCutoff exponential 200 → 18000 Hz over 8-16 bars on a noise/synth track

### Visual Mapping for Psytrance

| Section | Visualization Mode | Theme | Why |
|---------|-------------------|-------|-----|
| Intro | reaction-diffusion | midnight | Organic, primordial, dark |
| Movement | voronoi / flow-field | forest-night | Cellular, growing |
| Breakdown | domain-warp | cosmic / aurora | Flowing, atmospheric |
| Build | domain-warp → kaleidoscope | aurora → neon-electric | Rising energy |
| Drop / Climax | kaleidoscope | neon-electric | Mandala = psychedelic! |
| Outro | reaction-diffusion | midnight | Return to organic |

**Transitions**:
- Build → Drop: `flash-white` (THE moment)
- Movement → Breakdown: `hard-cut` (kick drops = instant silence)
- Breakdown → Build: `crossfade`
- Climax → Breakdown 2: `bloom-burst`
- Breakdown 2 → Outro: `pull-back`

**Dual-layer compositing**: Use in climax sections
- Layer 1: kaleidoscope (primary, full opacity)
- Layer 2: flow-field (overlay, 0.3 opacity) — Starry Night meets mandala

**Camera**: Deep-dive style
- Intro: wide, static
- Movements: gradual zoom in
- Breakdowns: pull back
- Drop: deep dive with beatPulseZoom: 0.3 (kick-synchronized zoom pulses)
- Outro: pull back to wide

### Expression Engine Settings for Psytrance

| Track | Groove | Phrase Shaping | Dynamic Synth | Rationale |
|-------|--------|----------------|---------------|-----------|
| Bass | `push` | false | true | Driving, slightly ahead |
| Drums | `straight` | false | false | Mechanical precision |
| Lead | `straight` | true | true | Tight but expressive |
| Pad | `straight` | true | true | Evolving |
| Synth | `push` | false | true | Driving |
| Pluck | `straight` | false | false | Precise rhythmic |

### Avatar Suggestions for Psytrance

| Track | Preset | Hue | Animation |
|-------|--------|-----|-----------|
| Bass | concentric-rings | 200 | pulse |
| Drums | geometric-flames | 15 | pulse |
| Lead | sri-yantra | 120 | breathe |
| Pad | nebula-cloud | 280 | float |
| Synth | circuit-board | 160 | spin |
| Pluck | tessellation | 90 | none |
| Bells | snowflake | 190 | float |
| Piano | yantra | 45 | breathe |

## Workflow

1. Determine subgenre, tempo, key, concept from user request (or use defaults)
2. Design the arrangement structure in 32-beat blocks
3. Hand-craft the KBBB bass pattern (do NOT use `generate_bass_line` — it doesn't have psytrance style)
4. Generate drums with `generate_drum_pattern(genre='electronic')` as a starting point, then add hand-crafted four-on-the-floor kick, clap on 2+4, and hi-hat patterns
5. Hand-craft the acid lead line using Phrygian scale MIDI pitches
6. Use `generate_texture` for pads, `generate_melody` for breakdown sections
7. Write critical filter automation (bass cutoff, lead cutoff, build riser)
8. Set visual sections with appropriate modes, themes, and transitions
9. Set camera path (deep-dive for psytrance)
10. Save to compositions/ and state file

Now compose the psytrance track. Write a Node.js script at `scripts/compose-<name>.mjs` that generates the full composition state JSON, then run it. Hand-craft the bass pattern and acid lead — these are the soul of psytrance and cannot be generated.
