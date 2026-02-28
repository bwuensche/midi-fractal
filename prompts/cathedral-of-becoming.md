# The Cathedral of Becoming

Compose a 5-minute piece in D minor at 118 BPM called **"The Cathedral of Becoming"** — a journey from darkness through struggle to transcendence. This is a showcase of the blueprint system. Every section uses a different visualization mode, creating a cinematic visual narrative synchronized with the music.

## Instructions

Use the multi-agent team (composer + melody-writer + harmony-specialist + rhythm-designer). The composer MUST call `set_blueprint` before assigning any parts. Every teammate MUST call `get_harmonic_context` before writing notes and use `add_notes_from_motif` for thematic coherence. The composer MUST call `generate_section_automation` for all melodic and harmonic tracks, and `validate_composition` before finalizing.

Clear all existing tracks first.

## Blueprint Specification

### Key & Feel
- **Key**: D minor
- **Tempo**: 118 BPM (with subtle automation: 118→122 at peak, 116 at collapse)
- **Time Signature**: 4/4
- **Visual Theme**: Start with `midnight`, end with `midnight` — the journey returns home transformed

### Three Motifs

**"cathedral"** — The main theme. An ascending minor arc that reaches upward like stone vaulting.
- Intervals: `[0, 3, 7, 12, 7, 3]`
- Rhythm: `[0.5, 0.5, 1, 1, 0.5, 0.5]`
- Character: "main-theme"
- Usage: Exact in Emergence (strings), augmented in Rebuilding (strings, slow and grand), diminished in Resolution (harp, delicate), inverted as counter-melody in Transcendence (piano)

**"shadow"** — A chromatic descent into darkness. Four notes falling like fading light.
- Intervals: `[0, -1, -3, -5]`
- Rhythm: `[1, 1, 1, 1]`
- Character: "counter-melody"
- Usage: Exact in Building (bass, ominous undertow), retrograde in Collapse (piano solo, reaching back up)

**"light"** — A bright, quick arpeggio fragment. Hope breaking through.
- Intervals: `[0, 4, 7, 11]`
- Rhythm: `[0.25, 0.25, 0.25, 0.25]`
- Character: "hook"
- Usage: Exact as bells arpeggio in First Peak and Transcendence — the recurring spark

### Energy Arc (Continuous Curve)

| Beat | Energy | Curve | Moment |
|------|--------|-------|--------|
| 1 | 0.08 | smooth | Absolute stillness |
| 16 | 0.12 | smooth | First breath |
| 33 | 0.25 | smooth | Emergence begins |
| 48 | 0.35 | smooth | Growing |
| 65 | 0.45 | smooth | Building momentum |
| 80 | 0.55 | linear | Accelerating |
| 97 | 0.85 | smooth | First Peak — euphoria |
| 112 | 0.85 | step | Sustain the peak |
| 113 | 0.25 | step | Collapse — sudden drop |
| 128 | 0.30 | smooth | Bottom of the valley |
| 129 | 0.35 | smooth | Rebuilding begins |
| 144 | 0.50 | smooth | Gathering strength |
| 160 | 0.65 | smooth | Almost there |
| 161 | 0.80 | smooth | Transcendence begins |
| 176 | 0.95 | smooth | Full radiance |
| 192 | 1.00 | smooth | Absolute peak — the cathedral complete |
| 193 | 0.60 | smooth | Resolution begins |
| 208 | 0.25 | smooth | Fading |
| 224 | 0.08 | smooth | Return to stillness |

### Arrangement Directives

| Section | Beats | Instruments | Density | Dynamic |
|---------|-------|-------------|---------|---------|
| Whisper | 1-32 | pad | sparse | pp |
| Emergence | 33-64 | pad, bells, harp | sparse | p |
| Building | 65-96 | strings, piano, bass, pad, bells | moderate | mp |
| First Peak | 97-112 | strings, piano, bass, drums, lead, bells, pad | dense | f |
| Collapse | 113-128 | piano, pad | sparse | p |
| Rebuilding | 129-160 | strings, bass, bells, piano, pad | moderate | mf |
| Transcendence | 161-192 | strings, piano, bass, drums, lead, bells, pad, harp | tutti | ff |
| Resolution | 193-224 | pad, harp | sparse | pp |

### Visual Narrative (All 7 Modes)

| Section | Beats | Mode | Theme | Why |
|---------|-------|------|-------|-----|
| Whisper | 1-32 | reaction-diffusion | midnight | Living cells in darkness, primal soup |
| Emergence | 33-64 | domain-warp | ocean-deep | Aurora-like flowing — life awakening |
| Building | 65-96 | flow-field | aurora | Wind currents gathering — energy building |
| First Peak | 97-112 | kaleidoscope | cosmic | Mandala symmetry — unity achieved |
| Collapse | 113-128 | mandelbrot | forest-night | Infinite zoom — falling inward |
| Rebuilding | 129-160 | voronoi | earth-ambient | Stained glass — reconstructing beauty |
| Transcendence | 161-192 | julia | crystal | Classic fractal — mathematical perfection |
| Resolution | 193-224 | domain-warp | midnight | Return to flowing darkness — transformed |

### Harmonic Rhythm

**Whisper/Emergence (beats 1-64):** Dm (i) held as drone, slowly introducing Am (v) — sparse, open fifths

**Building (beats 65-96):**
- Dm → Bb → F → C (i → VI → III → VII) — the classic minor ascent, 4 beats each, repeating

**First Peak (beats 97-112):**
- Gm → A → Dm (iv → V → i) — powerful resolution, 4 beats each with the final Dm held

**Collapse (beats 113-128):**
- Dm → C → Bb → A (chromatic descent, 4 beats each) — "shadow" motif in the harmony

**Rebuilding (beats 129-160):**
- Dm → Bb → F → C (same as Building but with richer voicing) — familiarity brings comfort

**Transcendence (beats 161-192):**
- Bb → C → D major (bVI → bVII → I) — Picardy third! The shift from D minor to D MAJOR is the emotional climax. The fractal palette shifts from dark crystal to blazing light.

**Resolution (beats 193-224):**
- D major → Dm → held Dm (the major third fades back to minor — bittersweet acceptance)

### Automation (Generated from Energy Curve)

After all notes are written, the composer should run `generate_section_automation` for:
- **All melodic tracks** (piano, lead, bells, harp): `filterCutoff` — brightness follows the journey
- **Pad and strings**: `reverbWet` — space expands at peaks, contracts in intimate moments
- **Bass**: `volume` — presence follows energy
- **Global**: `tempo` with subtle intensity (0.3) — 118→122 at peaks, 116 at collapse

### Avatar & Fractal Influence Guidelines

- **Pad**: `nebula-cloud`, center-left, float, hue 240 — the ever-present atmosphere
- **Bells**: `snowflake`, upper-center, float, hue 190 — crystalline sparks
- **Harp**: `nautilus-spiral`, right, spin, hue 300 — golden ratio beauty
- **Strings**: `lotus-mandala`, center, breathe, hue 270 — the heart of the piece
- **Piano**: `yantra`, center-right, breathe, hue 45 — warm geometry
- **Bass**: `concentric-rings`, lower-center, breathe, hue 200 — deep foundation
- **Drums**: `geometric-flames`, lower-left, pulse, hue 20 — rhythmic fire
- **Lead**: `supernova`, upper-right, breathe, hue 30 — blazing voice

### Musical Direction for Each Agent

**Melody Writer** (piano in Building/Collapse/Rebuilding, lead in First Peak/Transcendence, bells arpeggios):
- Building: Introduce "cathedral" motif on piano, octave 4, tentative, velocity 70-80
- First Peak: "light" motif on bells (rapid arpeggios), lead plays soaring line above using "cathedral" intervals freely, velocity 95-110
- Collapse: Piano solo — "shadow" motif retrograde (ascending from darkness), rubato feel with varying durations, velocity 55-70. This is the emotional core. Let the notes breathe.
- Rebuilding: Piano returns to "cathedral" but with ornamental passing tones between intervals
- Transcendence: Lead plays "cathedral" inverted as counter-melody against the harmony's Picardy shift. Bells play "light" arpeggios continuously. This is the climax — velocity 100-115.
- Resolution: Harp plays "cathedral" diminished (half-speed), fading from velocity 65 to 40

**Harmony Specialist** (strings chords, bass lines, pad drones):
- Follow the harmonic rhythm exactly — the blueprint's `harmonicRhythm` is the source of truth
- Strings: Sustained chords in octave 3-4, voice-lead smoothly between changes
- Bass: Root notes in octave 2, following chord changes. In Building, add "shadow" motif (exact) as a chromatic descending bass line between chord roots. In Transcendence, the bass note shifts from D2 to D2 (same note, but now it's the root of D MAJOR — let the harmony above it tell the story)
- Pad: Long whole-note drones throughout, providing the warm bed. Start from beat 1 and never fully stop.

**Rhythm Designer** (drums in First Peak and Transcendence only):
- First Peak: Full kit — kick on 1 and 3, snare on 2 and 4, closed hi-hats on 8ths, crash on beat 97. Velocity 85-105. Fill into beat 113 (the collapse).
- Transcendence: Start with ride pattern only (beats 161-168), then full kit (169-192). Build from velocity 80 to 110. Crash on beat 161, 177, 192. The drums should feel like a heartbeat accelerating toward revelation.
- NO drums in any other section. The power of drums here comes from their absence elsewhere.

### The Emotional Story

This piece is about becoming — the slow, painful, beautiful process of growing into what you were always meant to be. The whisper is the seed in darkness. The emergence is the first green shoot. Building is the struggle upward. The first peak is the first bloom — beautiful but fragile. The collapse is winter, loss, doubt. But the rebuilding carries memory of that first bloom. And the transcendence — the shift from minor to major, from crystal darkness to blazing light — is the moment of understanding that every collapse was necessary. The resolution returns to darkness, but it's a different darkness now. A darkness that knows light.

### After Composition

1. Run `validate_composition` — fix any issues
2. Save as `cathedral-of-becoming`
3. Play and watch the fractal journey unfold across all 7 visualization modes
