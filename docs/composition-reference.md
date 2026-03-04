# Composition Reference

Reference for AI agents composing music via MCP tools. For visual system details, see [visual-systems.md](visual-systems.md).

## Instruments (38 types)

| Category | Instruments |
|----------|------------|
| **Keys** | `piano`, `organ`, `rhodes`, `clavinet`, `harpsichord`, `musicbox`, `accordion` |
| **Strings** | `strings`, `cello`, `harp`, `guitar`, `sitar`, `kalimba` |
| **Bass** | `bass`, `subbass` |
| **Synth** | `synth`, `pad`, `lead`, `wobble`, `supersaw` |
| **Percussion** | `drums`, `timpani`, `tabla`, `vibraphone`, `glockenspiel`, `steelpan`, `marimba` |
| **Wind** | `flute`, `brass`, `woodwind`, `didgeridoo` |
| **Vocal** | `choir` |
| **Plucked** | `pluck`, `bells` |
| **Nature** | `rain`, `wind`, `ocean`, `noise` |

**Synth shapes**: `Tone.PolySynth` (most), `DrumKit` (drums — noise/membrane/metal with pitch routing), `Tone.PluckSynth` (pluck/harp/guitar/harpsichord), `MonoSynth` (bass/lead/cello/subbass/wobble/noise/rain/wind/ocean), `Tone.Sampler` (HD sample-based instruments). Use `isDrumKit()`, `isPluckSynth()`, and `isSampler()` guards. PluckSynth uses `triggerAttack` only (no release).

### HD Sample-Based Instruments

Seven instruments have real audio samples that load in the background from CDN. When samples are loaded, they replace the synthesized version for dramatically better sound quality. If samples fail to load or are disabled, the synth fallback plays seamlessly.

| Instrument | Sample Source | Quality Impact |
|-----------|--------------|----------------|
| `piano` | Salamander Grand Piano | FM synthesis → real grand piano |
| `strings` | Casio samples | DuoSynth → real string ensemble |
| `guitar` | Acoustic guitar | PluckSynth → real acoustic body |
| `rhodes` | Casio samples | FM approximation → real tine strike |
| `flute` | Berklee samples | Missing breath transients restored |
| `cello` | Berklee samples | Sawtooth → real bow resonance |
| `drums` | Self-hosted WAV one-shots | NoiseSynth/MembraneSynth → real kick/snare/hat |

**Intentionally kept as synthesis** (electronic character): `synth`, `lead`, `pad`, `supersaw`, `wobble`, `subbass`, `bass`, `organ`, `bells`, `noise`, `rain`, `wind`, `ocean`.

**Disabling samples**: Add `?samples=0` to the URL or set `midi-fractal-use-samples` to `false` in localStorage.

Each instrument has a distinct effect chain and particle style. Instrument selection drives auto-theme detection.

## MCP Tools Quick Reference (~48 tools)

### Metadata
- `set_tempo` — BPM (20-300)
- `set_key` — Root note + mode
- `set_time_signature` — Beats per measure + beat unit

### Track
- `create_track` — New track with instrument type
- `clear_track` — Remove all notes from track
- `delete_track` — Delete track entirely

### Note
- `add_notes` — Add individual MIDI notes
- `add_chord_progression` — Roman numerals or explicit chord specs
- `get_scale_pitches` — MIDI pitches for a scale (major, minor, harmonicMinor, melodicMinor, dorian, mixolydian, pentatonicMajor, pentatonicMinor, blues)
- `clone_notes` — Copy notes from beat range A→B with optional transposition and target track
- `add_arpeggio` — Arpeggiated notes from chord spec (up/down/updown/random, 1-4 octave span)

### Blueprint (6 tools)
- `set_blueprint` — Create entire song plan (harmonic rhythm, energy curve, motifs, arrangement, visual narrative). Auto-generates sections.
- `get_blueprint` — Returns full blueprint for cross-agent coordination
- `get_harmonic_context` — Query chords, key, scale, motifs, density, energy for a beat range
- `add_notes_from_motif` — Generate notes from blueprint motif with variation
- `generate_section_automation` — Auto-generate automation from energy curve
- `validate_composition` — Check composition against blueprint

### Generation (10 tools)
- **Melodic**: `generate_melody` (7 contours), `generate_bass_line` (5 styles), `add_countermelody` (4 techniques)
- **Rhythmic**: `generate_drum_pattern` (9 genres), `apply_groove` (swing/syncopation), `generate_fill` (5 types)
- **Harmonic**: `generate_voicing` (6 voice-leading types), `analyze_harmony` (read-only)
- **Meta**: `suggest_arrangement` (genre → full plan), `generate_texture` (5 ambient types)

### Section
- `add_section` — Section with optional visual overrides + transition type
- `remove_section` — Remove by ID
- `list_sections` — All sections sorted by startBeat
- `get_section_at_beat` — Active section at a beat

### Automation
- `add_automation` — Add/merge automation points
- `clear_automation` — Clear automation for track+param
- `get_automation` — Retrieve automation lanes

### Visual
- `set_visual_theme` — Set theme ID or "auto"
- `list_visual_themes` — List all 16 themes
- `set_visualization_mode` — Set visualization mode
- `list_visualization_modes` — List all 9 modes
- `set_track_avatar` — SVG avatar with position, scale, hue, animation
- `set_fractal_influence` — Per-track fractal influence (juliaC offset, color shift, zoom)
- `remove_track_avatar` — Remove avatar
- `list_avatar_presets` — List all 37 presets

### Camera & Layer (6 tools)
- `set_camera_path` — Camera keyframes with audio modulation
- `clear_camera_path` — Remove camera path
- `auto_camera_path` — Auto-generate (deep-dive, panoramic, orbit, zoom-breathe, static)
- `set_layer_setup` — Dual-layer compositing (2 modes + blend mode + opacity)
- `clear_layer_setup` — Return to single-layer
- `list_blend_modes` — List blend modes

### Expression & Phrase
- `set_track_expression` — Groove template, phrase shaping, dynamic synthesis per track
- `add_phrase` — Emotional phrase (10 intents, tension arc, resolution, breath)

### Transition
- `trigger_transition` — Manual visual transition (8 types)

### Playback
- `get_composition` — Full composition state
- `play_composition` — Play/stop/pause

## Blueprint System

### Blueprint Types

| Type | Purpose | Key Fields |
|------|---------|------------|
| `CompositionBlueprint` | Top-level container | `id`, `description`, `genre`, `mood` |
| `HarmonicEvent` | Chord at a beat position | `chord`, `startBeat`, `duration` |
| `Motif` | Reusable melodic/rhythmic idea | `id`, `name`, `intervals`, `rhythm`, `character` |
| `MotifVariation` | Transform applied to a motif | `exact`, `augmented`, `diminished`, `retrograde`, `inverted` |
| `ArrangementDirective` | Instrumentation + density for a range | `startBeat`, `endBeat`, `instruments`, `density`, `dynamic` |
| `EnergyPoint` | Energy level at a beat | `beat`, `energy` (0-1), `curve` |
| `VisualDirective` | Visual overrides for a range | `startBeat`, `endBeat`, `mode?`, `theme?` |

### Motif Variations

| Variation | Effect |
|-----------|--------|
| `exact` | Play intervals and rhythm as-is from root pitch |
| `retrograde` | Reverse order of intervals and rhythm |
| `inverted` | Negate each semitone offset (mirror) |
| `augmented` | Double all rhythm durations (slower) |
| `diminished` | Halve all rhythm durations (faster) |

### Energy → Automation Mapping

| Param | Energy 0 | Energy 1 |
|-------|----------|----------|
| `filterCutoff` | 200 Hz | 18000 Hz |
| `volume` | 0.3 | 1.0 |
| `reverbWet` | 0.1 | 0.8 |
| `delayWet` | 0.0 | 0.5 |

`intensity` (0-1) scales how dramatic the range is.

### Blueprint → Section Auto-Generation

`set_blueprint` infers section types from energy gradient: ascending = buildup, descending = breakdown, high = chorus/drop, low = intro/outro, mid = verse. Energy from curve midpoint, visual mode/theme from matching `VisualDirective`.

## Song Sections

### Section Types
`intro`, `verse`, `chorus`, `bridge`, `outro`, `drop`, `breakdown`, `buildup`, `solo`

### Section Fields
- `name` — display name (e.g. "Verse 1", "Big Drop")
- `type` — section type
- `startBeat` / `endBeat` — beat range (1-based, endBeat exclusive)
- `energyLevel` — 0.0-1.0, drives post-processing + fractal modulation
- `visualMode` — optional mode override at boundary
- `visualTheme` — optional theme override at boundary
- `transitionIn` — optional visual transition type

### Energy → Visual Mapping

| Effect | Low Energy | High Energy |
|--------|-----------|-------------|
| Bloom | 0.15 | 0.6 |
| Vignette | 0.5 (tight) | 0.3 (open) |
| Chromatic aberration | 0.0 | 0.006 |
| Zoom amplitude | Low | High |
| Color cycles | Few | Many |
| Iterations | Low | High |

## Automation

### AutomatableParam Reference

| Param | Range | Curve | Notes |
|-------|-------|-------|-------|
| `volume` | 0.0-1.0 | linear | Track volume |
| `pan` | -1.0 to 1.0 | smooth | Stereo position |
| `filterCutoff` | 20-20000 Hz | exponential | Every track has automation filter |
| `filterResonance` | 0-20 | linear | Filter Q |
| `reverbWet` | 0.0-1.0 | smooth | Requires reverb in chain |
| `delayWet` | 0.0-1.0 | smooth | Requires delay in chain |
| `delayFeedback` | 0.0-0.95 | linear | Echo feedback |
| `distortion` | 0.0-1.0 | linear | Requires distortion |
| `chorusWet` | 0.0-1.0 | linear | Requires chorus |
| `tempo` | 20-300 BPM | smooth | Global (trackId "global") |

### Interpolation Curves
- `linear` — Straight line
- `exponential` — Musical frequency/volume curves
- `smooth` — Cubic Hermite ease in/out
- `step` — Instant jump

## Camera Journeys

### Types
- `CameraKeyframe { beat, center: [x,y], zoom, curve }` — position at a beat
- `CameraPath { id, keyframes[], loopMode, audioModulation }` — full path
- `CameraAudioModulation { bassSway, centroidDrift, beatPulseZoom }` — audio-reactive overlays

### How It Works
- Binary-search + interpolation evaluation (same as automation)
- When active, overrides mapper's composition-driven center/zoom
- Audio modulation: bass → lateral sway, centroid → perpendicular drift, beat → zoom pulse
- Auto-generation: high energy = deep zoom, low = wide view

## Avatar Presets (37 presets, 8 categories)

Use `list_avatar_presets` to see all. Key categories:
- **sacred-geometry**: yantra, lotus-mandala, sri-yantra, metatrons-cube, flower-of-life, seed-of-life, vesica-piscis, torus-knot
- **nature**: tree-of-life, nautilus-spiral, snowflake, wave-form, mountain-echo
- **abstract**: concentric-rings, spiral-galaxy, tessellation, moire-pattern, voronoi-cells
- **cosmic**: supernova, nebula-cloud, orbital-paths, constellation
- **musical**: sound-wave, vinyl-grooves, geometric-flames, frequency-spectrum
- **electronic**: circuit-board, waveform-oscilloscope, dj-turntable, equalizer-bars
- **world**: celtic-knot, zen-enso, african-mask, mandala-lotus-eight
- **minimalist**: single-circle, three-lines, dot-matrix

Animations: `breathe`, `orbit`, `float`, `spin`, `pulse`, `ripple`, `none`

## Multi-Agent Composition Workflow

1. Composer calls `suggest_arrangement` for genre-based skeleton, then `set_blueprint` (auto-generates sections)
2. Teammates call `get_harmonic_context` before writing any notes
3. Melody writer uses `generate_melody` + `add_countermelody` for melodic lines
4. Harmony specialist uses `generate_voicing` + `generate_bass_line` + `generate_texture`
5. Rhythm designer uses `generate_drum_pattern` + `apply_groove` + `generate_fill`
6. All agents can use `add_notes_from_motif` for thematic coherence
7. Composer uses `generate_section_automation` for dynamics
8. Composer uses `auto_camera_path` + `set_layer_setup` for visual cinematography
9. Composer uses `validate_composition` to check structural integrity

## Phrase-Aware Composition

### Emotional Intents (10)
`yearning`, `triumphant`, `melancholy`, `playful`, `mysterious`, `resolving`, `building`, `serene`, `urgent`, `contemplative`

### PhraseSpec Fields
`id`, `startBeat`, `endBeat`, `intent`, `tensionArc` (0-1 peak), `targetResolution?` (beat), `breathAfter?` (beats of silence)

### Harmonic Tension
- `calculateTension()` in `shared/src/music-theory.ts`: tritone=high, perfect intervals=low
- `getHarmonicContext()` returns `tension` (0-1) and `activePhrases`
- Tension modulates: juliaC orbit width (+30%), vignette (+0.1), chromatic aberration (+0.002)
