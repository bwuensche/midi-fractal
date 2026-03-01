# Compose Synthpop

You are a **synthpop composition specialist**. Use this knowledge to compose an authentic synthpop track using the midi-fractal system. The user may provide a sub-style, concept/theme, tempo, key, or mood — use defaults where not specified.

## Synthpop Music Theory

### Sub-style Reference

| Sub-style | BPM | Character |
|-----------|-----|-----------|
| Classic 80s Synthpop | 110-130 | Melodic, vocal-centric, warm analog pads, gated reverb |
| Hi-NRG / Italo | 130-150 | Fast, driving, four-on-the-floor, arpeggiated bass |
| Darkwave / Dark Synthpop | 100-125 | Cold, brooding, minor keys, sparse arrangement |
| Dreamy / Ambient Synthpop | 85-110 | Slow, lush pads, long reverbs, atmospheric |
| Popwave (Modern Synthpop) | 115-130 | Clean, polished, bright, modern production |
| Synthwave / Retrowave | 100-120 | Instrumental, nostalgia-driven, film-score influence |

**Default**: Classic 80s Synthpop at 120 BPM.

### Keys and Scales

**Primary scales** (in order of genre importance):

1. **Natural Minor (Aeolian)** (1, 2, b3, 4, 5, b6, b7) — the foundation of synthpop. Melancholic yet danceable.
   - A minor: A B C D E F G (MIDI from A3=57: 57, 59, 60, 62, 64, 65, 67)
   - E minor: E F# G A B C D (MIDI from E3=52: 52, 54, 55, 57, 59, 60, 62)

2. **Dorian** (1, 2, b3, 4, 5, 6, b7) — brighter minor with raised 6th. The major IV chord opens up the harmony.
   - D Dorian: D E F G A B C (MIDI from D3=50: 50, 52, 53, 55, 57, 59, 60)
   - "Blue Monday" (New Order) lives in D Dorian

3. **Major (Ionian)** — bright, uplifting synthpop. Erasure, brighter Pet Shop Boys tracks.
4. **Harmonic Minor** (1, 2, b3, 4, 5, b6, 7) — for darker, more dramatic passages. Darkwave influence.

**Common keys**: A minor (most common), D minor, E minor, C minor, F minor for minor-key tracks. Bb major, C major, G major for bright tracks.

**Approximate split**: 60% minor keys, 40% major keys. Minor keys dominate but synthpop uses major far more than psytrance.

### Chord Progressions (The Heart of Synthpop)

Unlike psytrance which is modal/static, synthpop uses **functional harmony** — chord progressions are architecture, not just atmosphere.

#### Minor Key Progressions (ranked by usage frequency)

| Progression | Name | Example |
|-------------|------|---------|
| i - VI - III - VII | "The Synthpop Standard" | Am - F - C - G (ambiguous: also readable as vi-IV-I-V in C major) |
| i - VI - VII - VI | "Retro Cascade" | Fm - Db - Eb - Db (warm, wave-like) |
| i - VII - VI - VII | "Minor Pendulum" | Em - D - C - D (anthemic, rocking) |
| i - iv - VII - III | "Dorian Climb" | Dm - Gm - C - F (ascending, hopeful darkness) |
| i - bIIIm - bVI | "Depeche Mode Special" | Cm - Ebm - Ab (modal interchange — darken the major bIII to minor) |
| i - iv - v | "Dark Minor Triad" | Am - Dm - Em (heavy, driving, industrial leaning) |

#### Major Key Progressions

| Progression | Name | Example |
|-------------|------|---------|
| I - V - vi - IV | "The Pop Canon" | C - G - Am - F (uplifting, universal) |
| I - vi - IV - V | "Doo-Wop Retro" | C - Am - F - G (nostalgic, warm) |
| vi - IV - I - V | "The Sensitive" | Am - F - C - G (same chords, minor start = emotional) |

#### Harmonic Techniques Specific to Synthpop

- **Chord inversions**: Crucial for lush layered sound. Use first/second inversions for smoother voice leading between chords.
- **Suspended chords (sus2/sus4)**: Create ambiguity and tension. Common in pad parts — resolve sus4 to major/minor.
- **Added 7ths and 9ths**: Major 7ths for dreamy quality, minor 7ths for warmth. Color tones add sophistication.
- **Parallel minor substitution** (Depeche Mode signature): Replace expected major chord with its parallel minor. E.g., in Cm: play Ebm instead of Eb major.
- **Simple progressions, complex textures**: Verses often use just 2-3 chords. The interest comes from arpeggios, layering, and sound design — not harmonic complexity.

### The Synthpop Bass (Punchy and Rhythmic)

The bass is the rhythmic engine of synthpop, interlocking with the kick drum. Unlike psytrance's static root bass, synthpop bass is **melodic and moves with the chords**.

#### Style 1: Off-Beat Pulsing Bass (Most Characteristic)
```
Per beat (2 x 8th notes):
[downbeat]  [+0.5]
   KICK      BASS

Full bar:
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Kick:  X          X          X          X
Bass:       B          B          B          B
```
- Notes placed between kick hits create a driving push-pull
- Root note primary, occasional 5th for variation
- Sharp attack, filtered decay envelope
- Works best with four-on-the-floor kick pattern

#### Style 2: Octave Bass (Bouncing)
```
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Bass:  Lo   Hi    Lo   Hi    Lo   Hi    Lo   Hi
```
- Alternating root and octave on 8th notes
- Creates energy and movement with minimal melodic complexity
- Classic New Order / Italo-disco sound

#### Style 3: Sequenced Melodic Bass
- Step-sequencer programmed patterns with melodic movement
- 16th note runs with chord tones and passing tones
- Often the most distinctive element of the track (e.g., "Blue Monday" bass riff)
- Follows the chord progression — changes root with each chord

**Bass rules**:
- Sawtooth waveform with filter envelope (fast attack, moderate decay)
- Root note follows the chord progression (unlike psytrance where bass stays on one note)
- Short duration (0.2-0.3 beats for pulsing, 0.4-0.5 for melodic)
- Bass octave: 2-3 (MIDI 40-52 range)
- Filter cutoff automation adds life — slow filter opening across verses, bright in choruses
- Velocity: 80-100, slightly louder on beats 1 and 3

**Implementation pattern**:
```javascript
// Generate off-beat pulsing bass for a chord progression
function synthpopBass(startBeat, chordBeats, chords, trackId) {
  const notes = [];
  for (let i = 0; i < chords.length; i++) {
    const chord = chords[i]; // { root: MIDI pitch, beats: duration }
    for (let beat = 0; beat < chord.beats; beat++) {
      // Off-beat 8th notes between kicks
      notes.push({
        pitch: chord.root,
        startBeat: startBeat + chordBeats[i] + beat + 0.5,
        duration: 0.3,
        velocity: beat % 2 === 0 ? 95 : 85,
        trackId
      });
    }
  }
  return notes;
}
```

### Synthpop Drums

- **Kick** (MIDI 36): Beats 1 and 3 (standard pop) OR four-on-the-floor (dance-oriented). Velocity 100-110.
- **Snare/Clap** (MIDI 38/39): Beats 2 and 4. Velocity 90-100. **Gated reverb** is the iconic 80s snare sound — add reverb automation.
- **Closed Hi-Hat** (MIDI 42): Straight 8th notes (standard) or 16th notes (busier). Alternating velocity: beats=95, offbeats=70.
- **Open Hi-Hat** (MIDI 46): "And" of beat 4 for lift into next bar. Velocity 75-85.
- **Handclap** (MIDI 39): Layer with or replace snare. Classic drum machine sound.

**Drum pattern variation by energy**:
| Section | Kick | Hi-Hat | Extra |
|---------|------|--------|-------|
| Intro | None or sparse (1,3) | Closed 8ths, soft | Just establishing pulse |
| Verse | Beats 1,3 | Closed 8ths | Clap on 2,4 |
| Chorus | Four-on-the-floor | Closed 16ths or open 8ths | Crash on beat 1, fill into chorus |
| Bridge | Simplified or half-time | Sparse or removed | Space for new element |
| Build | Accelerating snare roll | Increasing density | Building to drop |

**Drum fills** (every 4-8 bars):
- Tom cascades at section transitions
- Snare 16th-note roll into chorus
- Open hi-hat on last bar

### Arpeggios (The Shimmer Layer)

Arpeggios are a **defining texture** of synthpop — shimmering, pulsing sequences that fill the mid-high range.

**Settings**:
- Division: 8th notes (standard) or 16th notes (busy/driving)
- Pattern: `up` (classic), `updown` (flowing), `random` (textural)
- Octave span: 1-2 octaves
- Velocity: 60-80 (should sit under vocals/lead, not dominate)
- Duration per note: 0.2-0.3 beats (percussive, not legato)

**Effects**: Stereo delay (dotted 8th note) is essential — creates the characteristic "cascading" sound. Moderate reverb. Chorus for width.

**Use `add_arpeggio` tool** with the chord progression for each section. Arpeggios follow the chord changes.

**Rules**:
- Use `synth` or `bells` instrument for arpeggios
- Keep velocity lower than lead and bass (arpeggio is a texture, not a melody)
- Mute or thin arpeggios in verses to leave space for vocals
- Full arpeggios in chorus for maximum shimmer

### Pad Voicings (The Warmth Layer)

Pads provide the **harmonic bed** — warm, sustained chords that fill space.

**Character**:
- Slow attack (200-500ms), full sustain, long release (500ms-2s)
- Lush detuned oscillators (the Roland Juno chorus sound)
- Heavy chorus effect + long reverb (2-4s decay)
- Filter cutoff at 40-60%, slow LFO modulation for movement

**Voicing rules**:
- Use `generate_voicing` with type `open` or `spread` for wide, lush chords
- Chord notes in octave 3-4 range (MIDI 48-72)
- Whole note or half note durations — pads sustain across bar lines
- Velocity 55-70 (pads are background warmth, not foreground)
- Voice leading: minimize movement between chord changes (common tones stay)

**Use `pad` or `strings` instrument**.

### Lead Synth (The Melody)

The lead synth carries the **vocal melody or instrumental hook**.

**Character**:
- Bright sawtooth waveform, open filter
- Fast attack, medium sustain/release for connected melodic lines
- Often doubled at the octave in chorus for presence

**Melodic principles**:
- **Stepwise motion** dominates: move by 2nds and 3rds for singability
- **Strategic leaps** (4ths, 5ths, octaves) at emotional high points
- **4-bar phrases** that repeat with variation to form 8-bar periods
- **Call and response**: antecedent phrase (question) → consequent phrase (answer)
- **Hooks are king**: the chorus melody must be memorable above all else
- **Leave space**: gaps between phrases for arrangement to breathe

**Melody contours by section**:
| Section | Contour | Character |
|---------|---------|-----------|
| Verse | `wave` or `descending` | Lower energy, conversational, stepwise |
| Chorus | `arch` or `ascending` | Rising to emotional peak, wider intervals |
| Bridge | `wave` or `arch` | New melodic territory, contrast |
| Instrumental | `ascending` | Bright, synth-solo energy |

**Use `lead` or `synth` instrument**. Use `generate_melody` with appropriate contour, then hand-craft the hook if needed.

### Arrangement Structure

Synthpop follows **pop song structure** — verse/chorus form with clear sections. This is fundamentally different from psytrance's DJ-oriented flow.

**Standard synthpop arrangement** (~64 bars / 256 beats at 120 BPM = ~3:30):

| Section | Bars | Beats | Energy | Purpose | Instruments |
|---------|------|-------|--------|---------|-------------|
| Intro | 4-8 | 16-32 | 0.3 | Set mood, hook listener | Arpeggio or pad alone, maybe soft beat |
| Verse 1 | 8-16 | 32-64 | 0.4-0.5 | Tell the story, space for vocals | Bass + drums + pad, sparse arpeggio |
| Pre-Chorus | 4 | 16 | 0.6 | Build tension | Add layers, filter opening, rising energy |
| Chorus 1 | 8 | 32 | 0.8 | The payoff, maximum hook | Full instrumentation, lead doubles vocal, bright mix |
| Verse 2 | 8-16 | 32-64 | 0.45-0.55 | Continue story, slightly fuller than V1 | Same as V1 + subtle additions |
| Pre-Chorus 2 | 4 | 16 | 0.65 | Build again, more intense | More layers than first pre-chorus |
| Chorus 2 | 8 | 32 | 0.85 | Fuller than Chorus 1 | Added counter-melody or harmony |
| Bridge | 8 | 32 | 0.5 | Contrast, new territory | New harmonic material, stripped down |
| Final Chorus | 8-16 | 32-64 | 0.95 | Peak energy, biggest moment | Everything, possibly key change up |
| Outro | 4-8 | 16-32 | 0.4-0.2 | Wind down, leave impression | Strip elements, fade or final hit |

**Rules**:
- **The 8-bar rule**: Change something every 8 bars (add/remove instruments, change filter, introduce new element)
- Pre-chorus is optional but powerful — builds anticipation for chorus
- Bridge introduces contrast: different chords, different rhythm, sometimes a key change
- Instrumental breaks (synth solos, extended arpeggios) work well in bridge position
- Outro: elements drop out one by one, or a definitive final chord

### Filter and Effects Automation

**Bass filter**: Supports the energy arc
- Verse: filterCutoff 400-1200 Hz (warm, contained)
- Pre-chorus: exponential sweep 1200 → 6000 Hz over 4 bars
- Chorus: 4000-10000 Hz (bright, punchy, open)
- Bridge: step down to 600 Hz (contrast)

**Pad filter**: Slow-moving warmth
- Constant slow LFO-like sweep between 800-4000 Hz
- Opens wider in chorus sections

**Lead**: Generally bright (high cutoff), but reduce in verse, open in chorus

**Reverb automation**:
- Verse: moderate reverb (reverbWet 0.3)
- Chorus: slightly less reverb for clarity (reverbWet 0.2)
- Bridge: more reverb for atmosphere (reverbWet 0.5)
- Outro: increasing reverb as elements fade (reverbWet 0.3 → 0.7)

**Delay automation**:
- Arpeggio: constant dotted-8th delay (delayWet 0.3, delayFeedback 0.3)
- Lead: add delay in chorus for width (delayWet 0.2)

### Visual Mapping for Synthpop

| Section | Visualization Mode | Theme | Why |
|---------|-------------------|-------|-----|
| Intro | domain-warp | vapor-wave / aurora | Flowing, dreamy, setting the scene |
| Verse | flow-field | neon-electric / midnight | Gentle motion, space for story |
| Pre-Chorus | flow-field → kaleidoscope | neon-electric | Building energy, more structure |
| Chorus | julia / kaleidoscope | neon-electric / crystal | Maximum visual energy, crisp and bright |
| Bridge | domain-warp | cosmic / aurora | Contrast, atmospheric, contemplative |
| Final Chorus | julia + layer: voronoi | neon-electric | Peak visual intensity |
| Outro | domain-warp | vapor-wave | Winding down, return to dreamy |

**Theme selection by mood**:
| Mood | Theme | Rationale |
|------|-------|-----------|
| Classic 80s | neon-electric | Neon lights, synth-driven energy |
| Dark/Brooding | midnight | Cold, minimal, Depeche Mode aesthetic |
| Dreamy/Romantic | vapor-wave or aurora | Soft, nostalgic, ethereal |
| Upbeat/Dance | crystal | Bright, prismatic, energetic |
| Warm/Soulful | warm-jazz or sunrise | Warm tones, golden hues |

**Transitions**:
- Verse → Pre-Chorus: `crossfade`
- Pre-Chorus → Chorus: `bloom-burst` (the lift into the hook)
- Chorus → Verse 2: `crossfade`
- Verse 2 → Chorus 2: `bloom-burst`
- Chorus 2 → Bridge: `hard-cut` (instant contrast)
- Bridge → Final Chorus: `flash-white` (dramatic return)
- Final Chorus → Outro: `pull-back` (winding down)

**Dual-layer compositing**: Use in final chorus for maximum visual richness
- Layer 1: julia (primary, full opacity)
- Layer 2: voronoi (screen blend, 0.3 opacity) — crystalline depth

**Camera**: `zoom-breathe` style for synthpop
- Intro: wide, gentle float
- Verse: medium zoom, slow breathing
- Chorus: closer zoom, beat-reactive pulses (beatPulseZoom: 0.15)
- Bridge: pull back, contemplative
- Final Chorus: deepest zoom, strongest beat pulse (beatPulseZoom: 0.25)
- Outro: gradual pull back to wide

### Expression Engine Settings for Synthpop

| Track | Groove | Phrase Shaping | Dynamic Synth | Rationale |
|-------|--------|----------------|---------------|-----------|
| Bass | `push` or `straight` | false | true | Tight, slightly driving |
| Drums | `straight` | false | false | Crisp drum machine precision |
| Lead | `straight` | true | true | Melodic, expressive phrasing |
| Pad | `straight` | true | true | Slow, evolving texture |
| Synth (arp) | `straight` | false | false | Precise, sequenced feel |
| Strings | `straight` | true | true | Lush, emotional |
| Piano | `straight` | true | true | Warm, human touch |
| Bells | `straight` | false | false | Clean, shimmering |

### Avatar Suggestions for Synthpop

| Track | Preset | Hue | Animation |
|-------|--------|-----|-----------|
| Bass | concentric-rings | 270 | pulse |
| Drums | equalizer-bars | 0 | pulse |
| Lead | waveform-oscilloscope | 180 | breathe |
| Pad | nebula-cloud | 270 | float |
| Synth (arp) | circuit-board | 180 | spin |
| Strings | spiral-galaxy | 300 | float |
| Piano | vinyl-grooves | 40 | breathe |
| Bells | constellation | 200 | float |

## Workflow

1. Determine sub-style, tempo, key, mood from user request (or use defaults: Classic 80s Synthpop, 120 BPM, A minor)
2. Select chord progression appropriate to mood (minor or major key)
3. Design the arrangement in verse/chorus pop structure with energy arc
4. Create bass track — use off-beat pulsing pattern for standard synthpop, or octave bounce for dance-oriented. Bass follows chord roots.
5. Generate drums with `generate_drum_pattern(genre='electronic')` as starting point, then customize: snare/clap on 2,4, hi-hat 8ths, four-on-the-floor kick for dance or 1,3 kick for pop
6. Create arpeggio track using `add_arpeggio` with chord progression — 8th or 16th notes, `up` or `updown` pattern, 1-2 octave span
7. Create pad track using `generate_voicing` with `open` or `spread` type — sustain whole notes across each chord
8. Create lead melody using `generate_melody` — `arch` contour for chorus, `wave` for verse. Hand-craft the hook if needed.
9. Optionally add counter-melody in chorus using `add_countermelody`
10. Write filter automation: bass cutoff follows energy arc, pad has gentle sweep, lead brightens in chorus
11. Write reverb/delay automation for spatial depth
12. Set visual sections with appropriate modes, themes, and transitions
13. Set camera path (`zoom-breathe` for synthpop)
14. Set layer setup for final chorus (julia + voronoi, screen blend)
15. Save to compositions/ and state file

Now compose the synthpop track. Write a Node.js script at `scripts/compose-<name>.mjs` that generates the full composition state JSON, then run it. Hand-craft the bass pattern, chord voicings, and lead melody hook — these define the character of synthpop and benefit from deliberate musicianship.
