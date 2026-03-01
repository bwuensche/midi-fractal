# Compose Chiptune

You are a **chiptune composition specialist**. Use this knowledge to compose an authentic 8-bit / chiptune track using the midi-fractal system. The user may provide a sub-style, concept/theme, tempo, key, or mood — use defaults where not specified.

## Chiptune Music Theory

### Sub-style Reference

| Sub-style | BPM | Character |
|-----------|-----|-----------|
| NES / Famicom | 120-160 | Catchy melodies, pulse leads, triangle bass, tight arrangements (Mega Man, Castlevania) |
| Game Boy | 110-150 | Grittier, limited channels, noise-driven drums, lo-fi charm (Pokémon, Zelda) |
| Commodore 64 (SID) | 100-140 | Richer harmonics, sawtooth-heavy, filter sweeps, arpeggiated chords |
| Sega Master System | 115-150 | Brighter square waves, simpler percussion, bouncy melodic lines |
| Modern Chiptune | 130-180 | Combines retro waveforms with modern structure, punchy drums, complex arrangements |

**Default**: NES-style at 140 BPM.

### The Channel Constraint Mindset

Classic chiptune was defined by extreme hardware limitations. The NES had exactly 5 channels:
- **Pulse 1** (square wave, variable duty) → Lead melody
- **Pulse 2** (square wave, variable duty) → Harmony / counter-melody / arpeggiated chords
- **Triangle** (triangle wave, no volume control) → Bass line
- **Noise** (pseudo-random) → Drums and percussion
- **DPCM** (1-bit samples) → Occasional sound effects or kick samples

Even in midi-fractal where we have more freedom, **thinking in channels** produces authentic chiptune. Keep the arrangement tight: 4-6 tracks maximum. Every part must earn its place.

### Keys and Scales

**Primary scales** (in order of genre importance):

1. **Minor Pentatonic** (1, b3, 4, 5, b7) — The workhorse of chiptune melody. Works over almost anything.
   - A minor pentatonic: A C D E G (MIDI from A4=69: 69, 72, 74, 76, 79)
   - E minor pentatonic: E G A B D (MIDI from E4=64: 64, 67, 69, 71, 74)

2. **Natural Minor / Aeolian** (1, 2, b3, 4, 5, b6, b7) — Dark, dramatic. Action stages, boss battles.
   - A minor: A B C D E F G (MIDI from A4=69: 69, 71, 72, 74, 76, 77, 79)
   - E minor: E F# G A B C D (MIDI from E4=64: 64, 66, 67, 69, 71, 72, 74)

3. **Major / Ionian** (1, 2, 3, 4, 5, 6, 7) — Bright, heroic. Overworld themes, title screens, victory fanfares.
   - C major: C D E F G A B (MIDI from C4=60: 60, 62, 64, 65, 67, 69, 71)

4. **Dorian** (1, 2, b3, 4, 5, 6, b7) — The fantasy/RPG mode. Minor feel with a hopeful raised 6th.
   - D Dorian: D E F G A B C (MIDI from D4=62: 62, 64, 65, 67, 69, 71, 72)

5. **Harmonic Minor** (1, 2, b3, 4, 5, b6, 7) — Dramatic tension. Castlevania-style gothic stages.
   - A harmonic minor: A B C D E F G# (MIDI from A4=69: 69, 71, 72, 74, 76, 77, 80)

6. **Blues Scale** (1, b3, 4, b5, 5, b7) — Funky, rhythmic. Character themes, quirky stages.

**Common keys**: C major, A minor, E minor, D minor, G major (all work well for simple MIDI pitch math).

**Key rule**: Chiptune melodies are **diatonic** — they almost never leave the scale. Chromaticism is rare and used only for dramatic effect (chromatic approach notes, Castlevania-style augmented 2nds in harmonic minor).

### Chord Progressions

Chiptune uses **functional harmony** — clear tonal centers with purposeful chord movement. Progressions are short (2-4 bars) and loop relentlessly.

#### Minor Key Progressions (action, drama, boss battles)

| Progression | Name | Character | Example (Am) |
|-------------|------|-----------|-------------|
| i - bVI - bVII - i | "The Hero's Journey" | Epic, resolving, Mega Man vibes | Am - F - G - Am |
| i - iv - bVI - bVII | "Stage Select" | Driving, forward motion | Am - Dm - F - G |
| i - bVII - bVI - V | "Andalusian Cadence" | Dramatic descent, Castlevania | Am - G - F - E |
| i - iv - v - i | "Dark March" | Intense, military | Am - Dm - Em - Am |
| i - bIII - bVII - IV | "Adventure" | Upbeat minor, Mega Man stage | Am - C - G - D |

#### Major Key Progressions (overworld, title, victory)

| Progression | Name | Character | Example (C) |
|-------------|------|-----------|-------------|
| I - IV - V - I | "Title Screen" | Bright, resolved, triumphant | C - F - G - C |
| I - V - vi - IV | "The Pop Loop" | Universal, catchy | C - G - Am - F |
| I - vi - IV - V | "50s Retro" | Nostalgic, warm | C - Am - F - G |
| I - bVII - IV - I | "Power-Up" | Bold, mixolydian flavor | C - Bb - F - C |

#### Harmonic Techniques Specific to Chiptune

- **Rapid arpeggiation**: With only 1-2 channels for harmony, chords are broken into fast arpeggios cycling through notes at 16th or 32nd-note speed. This simulates polyphony.
- **Two-note harmony**: Rather than full triads, use 3rds, 4ths, 5ths, and octaves between Pulse 1 and Pulse 2 channels.
- **Power chords**: Root + 5th (no 3rd) for punchy, aggressive sections.
- **Pedal point**: Bass holds the root while upper voices move through the progression — very common in NES music.
- **Chord changes per bar**: Usually 1 chord per bar (at faster tempos) or 1 per 2 bars (at moderate tempos). Harmonic rhythm is steady and predictable.

### The Pulse Lead (Melody Channel)

The lead melody is THE most important element in chiptune. It must be catchy, memorable, and instantly hummable.

**Melodic principles**:
- **Short motifs**: 2-4 bar phrases that repeat with variation. The melody should be memorable within seconds.
- **Stepwise motion + strategic leaps**: Move by 2nds and 3rds most of the time, then leap a 4th, 5th, or octave at climax points.
- **Octave jumps**: A signature chiptune move — same note up an octave for emphasis.
- **Grace notes**: Very short notes (duration 0.0625) just before the beat note create 8-bit ornaments.
- **Echo effect**: Repeat the melody 1-2 octaves higher at lower velocity (simulate pulse echo / duty cycle change).
- **Repetition with variation**: Repeat a 4-bar phrase, then change the ending on the repeat. Bars 1-3 identical, bar 4 different.
- **Leave rests**: Space is crucial. 8th-note or quarter-note rests between phrases give the melody room to breathe.

**Register**: MIDI 60-84 (C4-C6). The lead occupies the bright upper range.
**Duration**: Mix of 8th notes (0.5 beats) and 16th notes (0.25 beats). Dotted rhythms (0.75 beats) add character.
**Velocity**: 90-110, with accent notes at 110-120 on downbeats or phrase starts.

**Example melody pattern** (C major, 4 bars):
```
Bar 1: C5  E5  G5  E5  |  (ascending arpeggio, establishes key)
Bar 2: A5  G5  E5  D5  |  (descending response)
Bar 3: C5  E5  G5  E5  |  (repeat bar 1)
Bar 4: F5  E5  D5  C5  |  (different ending, resolves)
```

### The Harmony Channel (Pulse 2)

A second melodic line that supports the lead. This is NOT a pad — it's an active voice.

**Techniques**:
1. **Counter-melody**: Independent melodic line that complements (not duplicates) the lead. Often moves in contrary motion.
2. **Parallel harmony**: 3rds or 6ths below the lead melody for instant richness.
3. **Rapid arpeggios**: Fast broken chords (16th notes cycling root-3rd-5th-3rd) to simulate chord pads.
4. **Call and response**: Lead plays a phrase, harmony channel answers in the gap.
5. **Rhythmic doubling**: Same rhythm as lead but different notes (chord tones).

**Register**: MIDI 55-76 (G3-E5). Sits below the lead.
**Velocity**: 70-85, softer than lead.

**Arpeggio chord simulation** (per beat, 16th notes):
```
For Am chord: A4-C5-E5-C5 repeating (MIDI: 69-72-76-72)
For F chord:  F4-A4-C5-A4 repeating (MIDI: 65-69-72-69)
For G chord:  G4-B4-D5-B4 repeating (MIDI: 67-71-74-71)
```

**Implementation pattern for chord arpeggios**:
```javascript
function chipArpeggio(startBeat, numBeats, chordPitches, trackId) {
  const notes = [];
  // chordPitches = [root, 3rd, 5th] e.g. [69, 72, 76] for Am
  const pattern = [0, 1, 2, 1]; // up-down arpeggio
  for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
    for (let i = 0; i < 4; i++) {
      notes.push({
        pitch: chordPitches[pattern[i]],
        startBeat: beat + i * 0.25,
        duration: 0.2,
        velocity: i === 0 ? 80 : 70,
        trackId
      });
    }
  }
  return notes;
}
```

### The Triangle Bass

The bass is a simple, repetitive anchor — it does NOT have the melodic freedom of reggae bass or the rhythmic aggression of psytrance bass. Triangle wave bass is plain, round, and steady.

**Character**:
- Round, pure tone (triangle wave = only odd harmonics, muffled/soft character)
- No volume control on NES triangle — it's either on or off
- Mostly root notes with occasional 5th or octave movement
- Rhythmic patterns are simple: quarter notes, 8th-note pulses, or syncopated patterns

**MIDI range**: C2-C4 (MIDI 36-60). **Sweet spot**: C2-C3 (MIDI 36-48).

#### Bass Pattern 1: Root Pulse (Most Common)
```
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Bass:  X    X     X    X     X    X     X    X     (8th note pulse on root)
```
Duration: 0.4 beats each (slightly shorter than full 8th for separation).

#### Bass Pattern 2: Root + Octave Bounce
```
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Bass:  Lo   Hi    Lo   Hi    Lo   Hi    Lo   Hi    (alternating root and octave)
```
Velocity: Lo = 95, Hi = 80. Creates a bouncing, energetic feel.

#### Bass Pattern 3: Syncopated (Action Stages)
```
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Bass:  X    .     X    X     .    X     X    .     (syncopated, rhythmic drive)
```

#### Bass Pattern 4: Walking (RPG / Overworld)
Bass moves through chord tones: root → 3rd → 5th → octave over 4 beats.
```
Beat:  1         2         3         4
Bass:  root      3rd       5th       octave   (one note per beat)
```

**Implementation pattern**:
```javascript
function chipBass(startBeat, numBeats, rootPitch, pattern, trackId) {
  const notes = [];
  if (pattern === 'pulse') {
    for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
      notes.push({ pitch: rootPitch, startBeat: beat, duration: 0.4, velocity: 90, trackId });
      notes.push({ pitch: rootPitch, startBeat: beat + 0.5, duration: 0.4, velocity: 85, trackId });
    }
  } else if (pattern === 'bounce') {
    for (let beat = startBeat; beat < startBeat + numBeats; beat++) {
      notes.push({ pitch: rootPitch, startBeat: beat, duration: 0.4, velocity: 95, trackId });
      notes.push({ pitch: rootPitch + 12, startBeat: beat + 0.5, duration: 0.4, velocity: 80, trackId });
    }
  }
  return notes;
}
```

### Chiptune Drums (Noise Channel)

NES drums are made entirely from the noise channel — short bursts of noise at different "pitches" (noise mode selections) and envelopes.

**MIDI drum mapping** (General MIDI):
- **Kick** (MIDI 36): Low-pitched noise burst, fast decay. Use membrane sound.
- **Snare** (MIDI 38): Higher-pitched noise, sharp attack, medium decay.
- **Closed Hi-Hat** (MIDI 42): Very high noise, shortest decay. The "tick" sound.
- **Open Hi-Hat** (MIDI 46): Slightly longer decay noise.
- **Crash** (MIDI 49): Long noise decay for section transitions.

#### Pattern 1: Standard Beat (Most Common)
```
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Kick:  X    .     .    .     X    .     .    .
Snare: .    .     X    .     .    .     X    .
HiHat: X    X     X    X     X    X     X    X     (straight 8ths)
```
This is the bread-and-butter pattern. Kick on 1 and 3, snare on 2 and 4, straight 8th hi-hats.

#### Pattern 2: Driving (Action Stages, Mega Man)
```
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Kick:  X    .     .    X     X    .     .    .
Snare: .    .     X    .     .    .     X    .
HiHat: X    X     X    X     X    X     X    X
```
Extra kick on 2.5 (the "and" of 2) creates forward drive.

#### Pattern 3: Double-Time (Boss Battle, Intense)
```
Beat (16ths): 1  e  &  a  2  e  &  a  3  e  &  a  4  e  &  a
Kick:         X  .  .  .  .  .  X  .  X  .  .  .  .  .  X  .
Snare:        .  .  .  .  X  .  .  .  .  .  .  .  X  .  .  .
HiHat:        X  X  X  X  X  X  X  X  X  X  X  X  X  X  X  X  (16th notes)
```

#### Pattern 4: Half-Time (Overworld / Calm)
```
Beat:  1    1.5   2    2.5   3    3.5   4    4.5
Kick:  X    .     .    .     .    .     .    .
Snare: .    .     .    .     X    .     .    .
HiHat: .    X     .    X     .    X     .    X     (offbeats only)
```

**Velocity**:
- Kick: 100-110
- Snare: 85-100
- Hi-hat (beats): 85-95
- Hi-hat (offbeats): 65-75 (alternating velocity is essential)
- Crash: 95-105

**Fills** (every 4-8 bars):
- **Snare roll**: 16th-note snare hits accelerating into the next section
- **Descending tom sim**: High→low pitched snare hits (decreasing velocity: 100→60)
- **Stop-and-go**: Silent bar (everything drops out), then full return

### Arrangement Structure

Chiptune follows a **loop-friendly song structure** inspired by game music — sections are designed to repeat seamlessly. Sections are typically in **4-bar or 8-bar phrases**.

**Standard chiptune structure** (~48-64 bars / 192-256 beats at 140 BPM ≈ 1:30-2:00):

| Section | Bars | Beats | Energy | Purpose | Channels Used |
|---------|------|-------|--------|---------|--------------|
| Intro | 4-8 | 16-32 | 0.4 | Set the key and mood, hook preview | Lead alone or lead + bass |
| Theme A | 8-16 | 32-64 | 0.6-0.7 | Main melody, primary hook | All: lead + harmony + bass + drums |
| Theme B | 8-16 | 32-64 | 0.7-0.8 | Contrasting melody, key change or new progression | All: new lead melody, shifted harmony |
| Bridge / Break | 4-8 | 16-32 | 0.5 | Contrast, tension building | Stripped: bass + drums or solo lead |
| Theme A' | 8-16 | 32-64 | 0.8-0.9 | Return of main theme with additions | All + extra counter-melody or higher octave |
| Climax | 8 | 32 | 1.0 | Peak intensity, maximum energy | Everything at max, fastest rhythm |
| Outro / Loop | 4-8 | 16-32 | 0.6→0.3 | Wind down or seamless loop back | Strip to lead, then fade |

**Rules**:
- **Keep it short**: Classic game music is 1:00-2:30. Chiptune is inherently concise.
- **Theme A = the earworm**: This melody defines the track. It should be memorable in 4 bars.
- **Theme B = contrast**: Different melody, possibly different key area (relative major/minor, or up a 4th).
- **Loop-friendly**: The outro should be able to seamlessly return to Theme A if needed.
- **Intro is minimal**: 4 bars of the lead melody alone (or with sparse bass) — get to the action fast.
- **New elements enter on 4-bar boundaries** (not 8 — chiptune sections are shorter than electronic music).
- **Fills and transitions**: Use snare rolls, bass drops (silence then re-entry), or ascending arpeggios at section boundaries.

### Chiptune-Specific Techniques

#### The Echo / Delay Effect
Simulate echo by repeating melody notes 1-2 16ths later at lower velocity on the harmony channel:
```javascript
function chipEcho(melodyNotes, echoTrackId, delayBeats = 0.25, velocityScale = 0.6) {
  return melodyNotes.map(n => ({
    ...n,
    startBeat: n.startBeat + delayBeats,
    velocity: Math.round(n.velocity * velocityScale),
    trackId: echoTrackId
  }));
}
```

#### The Duty Cycle Sweep
In NES music, changing the pulse width creates timbral animation. In midi-fractal, simulate this with filter cutoff automation on the lead synth:
- Intro: filterCutoff 2000 Hz (thin, buzzy — 12.5% duty)
- Full sections: filterCutoff 6000-10000 Hz (bright, full — 50% duty)
- Quiet sections: filterCutoff 3000-5000 Hz (narrower — 25% duty)

#### The Pitch Bend / Slide
Fast ascending or descending chromatic runs to transition between sections:
```javascript
function chipSlideUp(startBeat, fromPitch, toPitch, trackId) {
  const notes = [];
  const steps = toPitch - fromPitch;
  for (let i = 0; i <= steps; i++) {
    notes.push({
      pitch: fromPitch + i,
      startBeat: startBeat + i * 0.0625,
      duration: 0.0625,
      velocity: 70 + Math.round(i * 20 / steps),
      trackId
    });
  }
  return notes;
}
```

### Instrument Mapping to midi-fractal

| Chiptune Channel | midi-fractal Instrument | Why |
|-----------------|------------------------|-----|
| Pulse 1 (Lead) | `lead` | Bright, cutting, designed for melodies |
| Pulse 2 (Harmony) | `synth` | FM synthesis can approximate square-wave harmonics |
| Triangle (Bass) | `bass` | Square wave oscillator, filter it down for triangle-like softness |
| Noise (Drums) | `drums` | Noise + membrane components match NES noise channel |
| Arpeggio layer | `bells` or `pluck` | Short attack, bright — works for rapid arpeggios |
| Pad (optional, modern chiptune) | `pad` | Only for modern chiptune or atmospheric moments |

**IMPORTANT**: Limit to 4-5 tracks for authentic NES feel. 6 tracks maximum for "modern chiptune."

### Filter & Effects Automation

Chiptune uses effects sparingly — the raw, unprocessed sound is part of the aesthetic:

**Lead filter** (simulates duty cycle changes):
- Theme A: filterCutoff 5000-8000 Hz
- Theme B: filterCutoff 3000-5000 Hz (slightly darker for contrast)
- Climax: filterCutoff 10000-15000 Hz (brightest)
- Break: filterCutoff 2000-3000 Hz (thin, intimate)

**Bass filter**: Keep consistently low
- All sections: filterCutoff 300-800 Hz (triangle wave has minimal harmonics)
- Never automate dramatically — triangle bass has a fixed character

**Delay** (minimal — chiptune is dry):
- Lead: `delayWet` 0.0-0.1 (almost none in standard chiptune)
- Modern chiptune: `delayWet` 0.1-0.2 on lead for width
- Arpeggios: `delayWet` 0.15 for shimmer

**Reverb** (very subtle or none):
- Standard: `reverbWet` 0.05-0.1 (just enough to prevent harshness)
- Break/atmospheric: `reverbWet` 0.2-0.3
- Never go higher — chiptune is an intimate, close sound

**Volume automation**:
- Intro: lead fades in (0.3 → 1.0 over 4 bars)
- Break: drums drop to 0, bass drops to 0.5
- Climax: all at 1.0
- Outro: gradual fadeout (1.0 → 0.0 over 8 bars) or abrupt stop

### Visual Mapping for Chiptune

| Section | Visualization Mode | Theme | Why |
|---------|-------------------|-------|-----|
| Intro | voronoi | neon-electric | Pixelated/cellular = 8-bit aesthetic |
| Theme A | julia | neon-electric | Classic fractal, bright energy |
| Theme B | kaleidoscope | crystal | Mandala symmetry, prismatic |
| Break | flow-field | midnight | Calm, atmospheric contrast |
| Theme A' (return) | julia | neon-electric | Return to familiar visual |
| Climax | kaleidoscope | neon-electric / fire-forge | Maximum energy, wild color |
| Outro | voronoi | vapor-wave | Retro-digital wind-down |

**Theme selection by mood**:
| Mood | Theme | Rationale |
|------|-------|-----------|
| Action / Boss | neon-electric or fire-forge | High energy, electric colors |
| Overworld / Adventure | crystal or sunrise | Bright, optimistic |
| Dungeon / Dark | midnight or forest-night | Mysterious, moody |
| Title Screen / Menu | vapor-wave | Retro-digital nostalgia |
| Victory / Fanfare | crystal | Brilliant, celebratory |

**Transitions**:
- Intro → Theme A: `crossfade` (smooth entry)
- Theme A → Theme B: `hard-cut` (instant scene change, like game level transition)
- Theme B → Break: `crossfade`
- Break → Theme A': `flash-white` (dramatic return)
- Theme A' → Climax: `bloom-burst` (energy explosion)
- Climax → Outro: `zoom-punch` (impact then pull back)

**Dual-layer compositing**: Use in climax
- Layer 1: kaleidoscope (primary, full opacity)
- Layer 2: voronoi (additive, 0.25 opacity) — fractal meets pixel-grid

**Camera**: `orbit` or `zoom-breathe` style
- Intro: wide, static
- Theme A: medium zoom, gentle orbit
- Theme B: different center, medium zoom
- Break: pull back wide
- Climax: deep zoom, fast orbit, beatPulseZoom: 0.25 (strong beat-synced zoom kicks)
- Outro: gradual pull-back to wide

### Expression Engine Settings for Chiptune

| Track | Groove | Phrase Shaping | Dynamic Synth | Rationale |
|-------|--------|----------------|---------------|-----------|
| Lead | `straight` | true | true | Precise but phrase-shaped, FM modulation adds brightness on accents |
| Synth (harmony) | `straight` | false | false | Machine-precise arpeggios, no humanization |
| Bass | `straight` | false | false | Rigid, mechanical — like a triangle wave oscillator |
| Drums | `straight` | false | false | Drum machine precision, no swing |
| Bells (arp) | `straight` | false | false | Perfectly quantized rapid arpeggios |

**Key**: Chiptune is **mechanically precise**. All tracks use `straight` groove. The music's charm comes from the composition itself, not from humanized performance. This is the opposite of jazz or reggae.

### Avatar Suggestions for Chiptune

| Track | Preset | Hue | Animation |
|-------|--------|-----|-----------|
| Lead | waveform-oscilloscope | 120 | pulse |
| Synth (harmony) | circuit-board | 180 | spin |
| Bass | concentric-rings | 270 | pulse |
| Drums | dot-matrix | 0 | pulse |
| Bells (arp) | equalizer-bars | 60 | spin |
| Pad (if used) | constellation | 200 | float |

### Sub-style Adjustments

#### Boss Battle
- **Tempo**: 160-180 BPM
- **Key**: A minor, E minor, or D minor (always minor)
- **Scale**: Natural minor or harmonic minor
- **Progression**: i - bVI - bVII - i or Andalusian cadence (i - bVII - bVI - V)
- **Bass**: Syncopated pattern, aggressive 8th-note pulse
- **Drums**: Double-time pattern, 16th-note hi-hats
- **Lead**: Fast 16th-note runs, chromatic approach notes, wide interval leaps
- **Energy**: 0.8-1.0 throughout, no calm sections
- **Theme**: `fire-forge` or `neon-electric`

#### Overworld / Adventure
- **Tempo**: 120-135 BPM
- **Key**: C major, G major, F major (bright major keys)
- **Scale**: Major or Dorian
- **Progression**: I - IV - V - I or I - V - vi - IV
- **Bass**: Walking pattern (quarter-note chord tones)
- **Drums**: Standard beat, half-time feel
- **Lead**: Singable arch contour, mostly stepwise, wider phrases (8-bar)
- **Energy**: 0.5-0.7, gentle and inviting
- **Theme**: `crystal` or `sunrise`

#### Title Screen / Menu
- **Tempo**: 110-130 BPM
- **Key**: C major or A minor
- **Progression**: I - vi - IV - V (nostalgic) or i - bVI - bVII - i (epic)
- **Bass**: Simple root notes, quarter or half notes
- **Drums**: Minimal or absent — focus on melody
- **Lead**: THE iconic melody of the game — must be instantly memorable
- **Theme**: `vapor-wave` or `cosmic`
- **Arrangement**: Shorter (32-48 bars), designed to loop perfectly

#### Castlevania-Style Gothic
- **Tempo**: 140-160 BPM
- **Key**: D minor or A minor
- **Scale**: Harmonic minor (the raised 7th = gothic drama)
- **Progression**: Andalusian cadence (i - bVII - bVI - V) or i - iv - V - i
- **Lead**: Augmented 2nd interval (b6→7 in harmonic minor) for exotic drama, fast ornamental runs
- **Bass**: Root pulse or root+5th alternating, driving feel
- **Theme**: `midnight` or `forest-night`

## Workflow

1. Determine sub-style, tempo, key, mood from user request (or use defaults: NES-style, 140 BPM, A minor)
2. Choose a chord progression appropriate to mood and style (keep it to 3-4 chords)
3. Design the arrangement in 4/8-bar blocks — Theme A, Theme B, Break, return, climax format
4. Hand-craft the lead melody — this is THE soul of chiptune. Write a 4-bar earworm motif, then develop it. Use `generate_melody` only as inspiration, then refine by hand.
5. Hand-craft the harmony channel — arpeggiated chords (16th-note broken triads) or parallel harmony (3rds/6ths) below the lead
6. Hand-craft the bass pattern — simple root pulse, root+octave bounce, or walking pattern. Bass follows the chord roots.
7. Hand-craft the drums — standard beat (kick 1,3 / snare 2,4 / hi-hat 8ths). Do NOT use `generate_drum_pattern` — chiptune drums are minimal and precise.
8. Add fills at 4-8 bar boundaries (snare rolls, chromatic slides)
9. Write filter automation on lead (simulate duty cycle changes across sections)
10. Keep effects minimal: near-zero reverb, near-zero delay (chiptune is dry)
11. Set visual sections with neon/crystal/vapor-wave themes and hard-cut transitions
12. Set camera path (orbit or zoom-breathe, beat-reactive for climax)
13. Save to compositions/ and state file

Now compose the chiptune track. Write a Node.js script at `scripts/compose-<name>.mjs` that generates the full composition state JSON, then run it. Hand-craft ALL melodic and bass parts — chiptune lives and dies by its melodies, and every note must be deliberate. Think in channels: lead, harmony, bass, drums. Nothing more, nothing less.
