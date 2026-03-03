# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
# Full build (must run in order: shared → mcp-server → web-frontend)
npm run build

# Build individual packages
npm run build:shared
npm run build:mcp-server
npm run build:web-frontend

# Dev servers
npm run dev:frontend    # Vite dev server on port 5173 (HMR)
npm run dev:mcp         # MCP server with --watch (auto-restart on changes)
```

No linter or test runner is configured.

After modifying shared types, rebuild shared before building dependent packages. The web-frontend uses Vite (bundles `@midi-fractal/shared` at build time), while mcp-server uses tsc and resolves shared at runtime.

## Architecture

Three-package monorepo where an MCP server exposes music composition tools to AI agents, and a web frontend renders the composition as audio + fractal visuals in real-time.

```
AI Agent ←──stdio──→ MCP Server ←──WebSocket:9900──→ Web Frontend
                         ↕
               .midi-fractal-state.json (persistence)
```

### packages/shared
Type definitions, constants, music theory utilities, avatar SVG presets (37 presets across 8 categories), and visual theme palettes (16 themes). Consumed by both other packages.

### packages/mcp-server
Node.js MCP server (stdio transport) with ~48 tools and 4 resources. `CompositionState` is the single source of truth — it persists to disk and emits events. `WebSocketBridge` listens on port 9900 and broadcasts state/visuals/theme/camera/layer changes to connected frontends. Tools are registered in `src/tools/` by category.

### packages/web-frontend
Vite-built SPA with four main subsystems:
- **Audio** (`src/audio/`): Tone.js synthesis with 22 instrument types, per-instrument effect chains, transport-based note scheduling, note event callbacks for particle spawning, expression engine (phrase shaping, groove templates, articulation), and spectral audio analyzer (8 bark-scale bands, per-band onsets, spectral features).
- **Fractal** (`src/fractal/`): WebGL renderer with 7 visualization modes, multi-layer compositing (dual-mode blending with 5 blend modes), camera journey evaluation, visual transition engine (8 transition types), and lazy-compiled shader programs. Multi-pass rendering pipeline: fractal(s) → optional composite → particles → multi-pass Kawase bloom → feedback (motion trails) → post-process (ACES tone mapping, chromatic aberration, vignette, film grain, flash/ripple transitions, anamorphic streak). `FractalMapper` translates composition state + camera paths + tension + transitions into shader uniforms. DPR capped at 1.5, shader iterations capped at 300.
- **Particles** (`src/particles/`): GPU particle system (16K particles, FBO ping-pong simulation). Notes spawn instrument-specific particles (22 distinct styles). Audio-reactive forces (bass gravity, mid turbulence, beat bursts). Renders into postFBO with additive blending for free bloom.
- **UI** (`src/ui/`): Agent avatar layer (SVG mandalas with CSS animations), theme-aware text layer (10 genre text sets with auto-detection), mixer panel, visual panel (slide-out theme/mode/mood/reactivity controls), playback controls.

`StateManager` is the WebSocket client that receives server broadcasts and dispatches to all subsystems.

## Instruments (22 types)

`piano`, `strings`, `bass`, `synth`, `drums`, `organ`, `bells`, `pluck`, `pad`, `lead`, `brass`, `woodwind`, `marimba`, `harp`, `guitar`, `sitar`, `kalimba`, `cello`, `flute`, `choir`, `subbass`, `wobble`

Each instrument has a distinct sonic character and effect chain. Choose instruments deliberately to shape both audio and visuals — instrument selection drives auto-theme detection.

## Visualization Modes (9 modes)

The renderer supports 9 visualization modes, each creating a distinct visual aesthetic. Set via `set_visualization_mode` MCP tool or cycled via the UI button. Mode persists in `Composition.visualizationMode`.

| Mode | Visual Character | juliaC Role | Category |
|------|-----------------|-------------|----------|
| `julia` | Classic Julia set fractal with smooth orbits | Standard orbit parameter | fractal |
| `mandelbrot` | Classic Mandelbrot fractal | Not used (no u_juliaC) | fractal |
| `domain-warp` | Flowing aurora/watercolor via layered noise warping | Warp displacement magnitude | generative |
| `voronoi` | Stained glass cellular pattern with animated cell centers | Cell drift phase offset | generative |
| `flow-field` | Wind-map streamlines using curl noise (Starry Night aesthetic) | Flow direction bias | generative |
| `kaleidoscope` | Radial mandala symmetry with angular folding | Source texture warp amount | generative |
| `reaction-diffusion` | Living organic patterns via Gray-Scott simulation (FBO) | Feed/kill rates (f, k) | simulation |
| `constellation` | Starfield with nebula clouds, twinkling stars, and constellation lines | Camera orbit angle | generative |
| `eq-landscape` | Parallax mountain range silhouettes with horizon glow and EQ bars | Audio-reactive ridge modulation | generative |

**Architecture**: All modes share the same 18-uniform interface (palette, audio reactivity, juliaC, etc.) and integrate seamlessly with the mapper, themes, and audio analysis. The renderer lazily compiles shader programs on first use. Reaction-diffusion uses two FBO textures for ping-pong simulation passes.

**Mapper per-mode defaults**: Each mode has tuned default values for zoom, colorCycles, and maxIterations. The mapper also reinterprets juliaC per mode (e.g., for reaction-diffusion, juliaC.x/y become feed/kill rates).

**Shaders**: Located in `src/fractal/shaders/`. Noise-based modes share `noise-common.glsl` (value noise, hash, FBM). Reaction-diffusion has separate sim and render shaders. `post-process.glsl` handles the fullscreen post-processing pass.

## Song Sections (Visual Storytelling)

Sections define the structural arc of a composition and drive automatic visual transitions. Each section can override the visualization mode and theme, creating a cinematic narrative that evolves with the music.

### Section Types
`intro`, `verse`, `chorus`, `bridge`, `outro`, `drop`, `breakdown`, `buildup`, `solo`

### Section Fields
- `name` — display name (e.g. "Verse 1", "Big Drop")
- `type` — section type from the list above
- `startBeat` / `endBeat` — beat range (1-based, endBeat exclusive)
- `energyLevel` — 0.0-1.0, drives post-processing intensity and fractal modulation
- `visualMode` — optional override: switches visualization mode at section boundary
- `visualTheme` — optional override: switches color theme at section boundary

### MCP Tools
- `add_section` — Add a section with optional visual overrides
- `remove_section` — Remove by ID
- `list_sections` — All sections sorted by startBeat
- `get_section_at_beat` — Section active at a given beat

### How Sections Drive Visuals
At section boundaries, the mapper detects transitions and:
1. Applies `visualMode` override (triggers renderer mode switch + mapper defaults)
2. Applies `visualTheme` override (smooth palette crossfade)
3. Uses faster lerp (0.05 vs 0.02) for smooth visual crossfade
4. Energy level modulates:
   - **Bloom**: 0.15 (quiet) → 0.6 (intense)
   - **Vignette**: 0.5 (quiet, tight frame) → 0.3 (intense, open)
   - **Chromatic aberration**: 0.0 (quiet) → 0.006 (intense)
   - **Zoom amplitude**: scales up with energy
   - **Color cycles**: more cycles at higher energy
   - **Iteration count**: more detail at higher energy

### Architecture
- Types: `SectionType`, `Section` in both `shared/src/types.ts` and `web-frontend/src/types.ts`
- State: `mcp-server/src/state.ts` — `addSection()`, `removeSection()`, `getSections()`, `getSectionAtBeat()`
- Mapper: `web-frontend/src/fractal/mapper.ts` — `updateSections()`, `updateBeat()` detects transitions, `getPostParams()` returns energy-driven post-process values
- Wiring: `web-frontend/src/main.ts` — sections passed from composition, post-params wired to renderer

## Post-Processing Pipeline

Multi-pass cinematic rendering pipeline:
1. **Scene pass**: Fractal renders to an offscreen FBO texture
2. **Bloom pass**: 4-level Kawase blur (1/2, 1/4, 1/8, 1/16 resolution) for wide, soft glow
3. **Particle injection**: GPU particles rendered into postFBO with additive blending
4. **Post-process pass**: Fullscreen quad composites to screen with ACES tone mapping

### Effects (driven by section energy + audio reactivity + transitions)
- **Multi-pass Kawase bloom**: 4-level progressive blur, intensity scales with `energyLevel` + `audioEnergy`
- **ACES tone mapping**: Filmic response curve for natural HDR handling
- **Motion trails**: Feedback FBO for dreamy persistence at low energy, crisp at high energy
- **Anamorphic streak**: Horizontal bloom stretch at high energy for cinematic light flares
- **Chromatic aberration**: Radial RGB split, scales with `energyLevel` + `audioBass` + harmonic tension
- **Vignette**: Edge darkening, loosens at high energy, tightens with harmonic tension
- **Film grain**: Subtle noise for cinematic texture
- **Flash/Ripple**: Transition effects (flash-white, flash-black, bloom-burst, ripple) driven by `TransitionEngine`

### FractalParams (extended)
`bloomIntensity`, `vignetteStrength`, `chromaticAmount`, `trailAmount`, `anamorphicStreak`, `flashColor`, `flashIntensity`, `rippleCenter`, `rippleAmount` are optional fields on `FractalParams`. The mapper computes them from section energy, harmonic tension, and transition state; the renderer uses them in the post-process pass.

### Architecture
- Shaders: `post-process.glsl` (main composite + effects), `bloom-blur.glsl` (Kawase blur pass)
- Renderer: `postFBO`/`postTexture`, `bloomFBOs[]`/`bloomTextures[]` (4 levels), `feedbackFBO`/`feedbackTexture`; all lazily initialized and recreated on resize
- `renderBloom()`: 4-pass progressive downsample blur
- `copyToFeedback()`: copies post-process output to feedback FBO for motion trails
- `renderPostProcess()`: final composite pass with all effects

## Expressive Performance Engine

Transforms mechanically-perfect MIDI notes into human-feeling performances.

### Components
- **ExpressionEngine** (`web-frontend/src/audio/expression-engine.ts`): processes notes through phrase shaping, articulation, groove templates, and dynamic synthesis
- **TrackExpression** type on `Track`: `{ grooveTemplate, phraseShaping, dynamicSynthesis }`
- **Articulation** type on `Note`: `'normal' | 'staccato' | 'legato' | 'accent' | 'tenuto' | 'ghost'`

### Groove Templates (6)
| Template | Effect |
|----------|--------|
| `straight` | Minimal jitter, instrument-dependent timing variation |
| `jazz-swing` | Offbeat 8th notes delayed ~55% for long-short feel |
| `funk` | 16th note syncopation, beats 2/4 slightly early |
| `rubato` | Sine-wave push/pull within phrases, breathing feel |
| `push` | All notes slightly early (-8ms), driving feel |
| `drag` | All notes slightly late (+8ms), laid-back feel |

### Phrase Shaping
Auto-detects phrase boundaries (gaps > 1 beat), applies velocity arc within each phrase: swell to 60% then gentle decline. Scales by +/-15% of original velocity.

### Dynamic Synthesis
Velocity-dependent FM synth modulation index: soft notes (vel < 40) → pure tone (modIndex 3), loud notes (vel > 100) → bright, harmonically rich (modIndex 10-14).

## Spectral Audio Analysis

Enhanced audio analysis with perceptual frequency bands and spectral features.

### AudioAnalysis Interface
Original fields (`bass`, `mid`, `high`, `rms`, `peak`, `isBeat`, `beatStrength`, `spectralCentroid`) plus:
- `bands: number[]` — 8 bark-scale perceptual frequency bands (0-1 each)
- `bandOnsets: boolean[]` — Per-band onset detection (8 booleans)
- `spectralFlatness: number` — 0=tonal (pitched), 1=noisy (drums/noise)
- `spectralRolloff: number` — Frequency below which 85% of energy lies (0-1)
- `spectralFlux: number` — Rate of spectral change (0-1)

### Bark-Scale Bands (8)
| Band | Range | Character |
|------|-------|-----------|
| 0 | 0-100 Hz | Sub-bass |
| 1 | 100-200 Hz | Bass |
| 2 | 200-400 Hz | Low-mid |
| 3 | 400-800 Hz | Mid |
| 4 | 800-1.6 kHz | Upper-mid |
| 5 | 1.6-3.2 kHz | Presence |
| 6 | 3.2-6.4 kHz | Brilliance |
| 7 | 6.4-20 kHz | Air |

### Architecture
- `web-frontend/src/audio/analyzer.ts` — FFT analysis with bark-scale bands, per-band onset detection, spectral features
- Particle system uses `bands` for per-frequency-band reactive forces
- Beat detection uses adaptive spectral flux threshold with fast attack / slow release RMS envelope

## Phrase-Aware Composition Intelligence

Emotional intent vocabulary and harmonic tension tracking for blueprint-driven composition.

### Types
- `EmotionalIntent`: `'yearning' | 'triumphant' | 'melancholy' | 'playful' | 'mysterious' | 'resolving' | 'building' | 'serene' | 'urgent' | 'contemplative'`
- `PhraseSpec`: `{ id, startBeat, endBeat, intent, tensionArc, targetResolution?, breathAfter? }`
- `CompositionBlueprint.phrases?: PhraseSpec[]`

### MCP Tool: `add_phrase`
Add an emotional phrase to the blueprint. Params: `startBeat`, `endBeat`, `intent`, `tensionArc` (0-1 peak tension), `targetResolution` (beat), `breathAfter` (beats of silence).

### Harmonic Tension
- `calculateTension()` in `shared/src/music-theory.ts`: computes harmonic tension from chord intervals (tritone=high, perfect intervals=low)
- `getHarmonicContext()` now returns `tension: number` (0-1) and `activePhrases: PhraseSpec[]`
- Mapper computes continuous tension from energy curve gradient (rising = building, falling = resolving)
- Tension modulates: juliaC orbit width (+30%), vignette tightening (+0.1), chromatic aberration (+0.002)

## Visual Transition Language

8 visual transition types triggered at section boundaries or via MCP tool.

### Transition Types
| Type | Duration | Effect |
|------|----------|--------|
| `crossfade` | 2.0s | Lerp override (0.08 → normal) for smooth blending |
| `hard-cut` | 0.05s | Instant lerp = 1.0 for jump cut |
| `zoom-punch` | 0.5s | Zoom from 1.5x with exponential decay |
| `pull-back` | 1.5s | Zoom from 0.3x with smoothstep return |
| `flash-white` | 0.8s | White flash with exponential decay |
| `flash-black` | 0.8s | Black flash with exponential decay |
| `bloom-burst` | 1.0s | White flash with slower bloom-like decay |
| `ripple` | 1.5s | Radial distortion ripple from center |

### MCP Tool: `trigger_transition`
Manually trigger a visual transition. Params: `type` (VisualTransitionType), `duration` (optional override).

### Section Auto-Assignment
`autoAssignTransitions()` assigns transition types based on section type patterns:
- buildup → drop/chorus = `flash-white`
- any → breakdown = `hard-cut`
- verse → chorus = `bloom-burst`
- any → outro = `pull-back`
- intro → any = `crossfade`
- solo → verse/chorus = `zoom-punch`
- default = `crossfade`

### Architecture
- `web-frontend/src/fractal/transition-engine.ts` — `TransitionEngine` class, manages active transitions with per-type animation curves
- `Section.transitionIn?: VisualTransitionType` — optional field on sections
- Mapper: `triggerTransition()` method, transition state → postParams (flashColor, flashIntensity, rippleCenter, rippleAmount, lerpOverride, zoomMultiplier)
- State: `autoAssignTransitions()` called at end of `generateSectionsFromBlueprint()`
- WS: `TransitionTriggerMessage` type, `onTransitionTrigger()` handler in StateManager

## Compositional Intelligence Tools

Higher-level composition tools that accelerate music creation:

### `get_scale_pitches`
Returns MIDI pitches for a scale. Modes: `major`, `minor`, `harmonicMinor`, `melodicMinor`, `dorian`, `mixolydian`, `pentatonicMajor`, `pentatonicMinor`, `blues`. Uses `getScalePitches()` from shared.

### `clone_notes`
Copy notes from beat range A to beat range B with optional transposition and optional target track. Enables section-based composition: write a pattern once, clone it across sections.

Params: `trackId`, `sourceStart`, `sourceEnd`, `targetStart`, `transpose` (semitones, ±48), `targetTrackId` (optional).

### `add_arpeggio`
Generate arpeggiated notes from a chord specification. Chords can be Roman numerals (resolved against current key) or explicit `{root, quality}`.

Params: `trackId`, `chord`, `startBeat`, `beats`, `pattern` (`up`/`down`/`updown`/`random`), `noteDuration` (default 0.25), `octave`, `velocity`, `octaveSpan` (1-4).

## Compositional Blueprints

A Compositional Blueprint is a machine-readable song plan the composer creates BEFORE any notes are written. It describes the entire composition's structure, harmonic rhythm, energy arc, motifs, and visual narrative. Every agent reads the blueprint before writing their part, ensuring cross-track coherence. The blueprint also auto-generates sections and can drive automation generation.

### Blueprint Types

| Type | Purpose | Key Fields |
|------|---------|------------|
| `CompositionBlueprint` | Top-level container | `id`, `description`, `genre`, `mood` |
| `HarmonicEvent` | Chord at a beat position | `chord`, `startBeat`, `duration` |
| `Motif` | Reusable melodic/rhythmic idea | `id`, `name`, `intervals` (semitone offsets), `rhythm` (beat durations), `character` |
| `MotifVariation` | Transform applied to a motif | `'exact'` \| `'augmented'` \| `'diminished'` \| `'retrograde'` \| `'inverted'` |
| `ArrangementDirective` | Instrumentation + density for a range | `startBeat`, `endBeat`, `instruments`, `density` (sparse/moderate/dense/tutti), `dynamic` (pp/p/mp/mf/f/ff) |
| `EnergyPoint` | Energy level at a beat | `beat`, `energy` (0-1), `curve` (interpolation mode) |
| `VisualDirective` | Visual overrides for a range | `startBeat`, `endBeat`, `mode?`, `theme?` |

The `Composition` type has an optional `blueprint?: CompositionBlueprint` field.

### MCP Tools (6 tools)

### `set_blueprint`
Creates the entire song plan. Auto-generates `Section[]` from arrangement directives + energy curve. Must be called before any notes are written.

Params: `description`, `genre`, `mood`, `harmonicRhythm[]`, `energyCurve[]`, `motifs[]`, `arrangement[]`, `visualNarrative[]`.

### `get_blueprint`
Returns the full blueprint. Key cross-agent coordination tool — teammates call this to understand the song plan before writing their parts.

### `get_harmonic_context`
Context-aware query for a beat range. Returns everything an agent needs to write musically coherent notes for that range.

Params: `startBeat`, `endBeat`. Returns: `chords`, `key`, `scalePitches`, `motifs`, `density`, `dynamic`, `energy`.

### `add_notes_from_motif`
Generate notes from a named motif with optional variation. Resolves the motif from the blueprint and applies the specified transformation.

Params: `trackId`, `motifId`, `startBeat`, `rootPitch`, `variation`, `velocityBase`.

### `generate_section_automation`
Auto-generate automation curves from the blueprint's energy curve. Maps energy values to parameter ranges for a beat range.

Params: `trackId`, `startBeat`, `endBeat`, `params[]`, `intensity` (0-1).

### `validate_composition`
Check the composition against its blueprint. Returns a list of issues with `type`, `severity`, and `message` for structural problems (missing instruments, empty sections, harmonic mismatches, etc.).

### Motif Variations

| Variation | Transform | Effect |
|-----------|-----------|--------|
| `exact` | None | Play intervals and rhythm as-is from root pitch |
| `retrograde` | Reverse order | Reverse the order of intervals and rhythm |
| `inverted` | Negate intervals | Mirror intervals (negate each semitone offset) |
| `augmented` | Double durations | Double all rhythm durations (slower) |
| `diminished` | Halve durations | Halve all rhythm durations (faster) |

### Energy Curve to Automation Mapping

When `generate_section_automation` is called, energy values (0-1) map to parameter ranges:

| Param | Energy 0 | Energy 1 |
|-------|----------|----------|
| `filterCutoff` | 200 Hz | 18000 Hz |
| `volume` | 0.3 | 1.0 |
| `reverbWet` | 0.1 | 0.8 |
| `delayWet` | 0.0 | 0.5 |

The `intensity` param (0-1) scales how dramatic the automation range is.

### Blueprint to Section Auto-Generation

`set_blueprint` auto-generates sections from arrangement directives + energy curve:
- Section type inferred from energy gradient: ascending = buildup, descending = breakdown, high = chorus/drop, low = intro/outro, mid = verse
- Energy level from curve midpoint of each directive's beat range
- Visual mode/theme from matching `VisualDirective`

### Agent Workflow

1. Composer calls `suggest_arrangement` for genre-based skeleton, then `set_blueprint` (auto-generates sections)
2. Teammates call `get_harmonic_context` before writing any notes
3. Melody writer uses `generate_melody` + `add_countermelody` for melodic lines
4. Harmony specialist uses `generate_voicing` + `generate_bass_line` + `generate_texture`
5. Rhythm designer uses `generate_drum_pattern` + `apply_groove` + `generate_fill`
6. All agents can use `add_notes_from_motif` for thematic coherence
7. Composer uses `generate_section_automation` for dynamics
8. Composer uses `auto_camera_path` + `set_layer_setup` for visual cinematography
9. Composer uses `validate_composition` to check structural integrity

## GPU Particle System

When notes play, particles spawn and dance through fractal space — each instrument has a distinct visual style.

### Architecture
- FBO ping-pong simulation (WebGL 1), same pattern as reaction-diffusion
- 16,384 particles (128x128 texture), 60fps
- Renders INTO postFBO between fractal and post-process → particles get bloom for free
- Additive blending for natural glow

### Per-Instrument Particle Styles
| Instrument | Style | Color | Character |
|-----------|-------|-------|-----------|
| piano | Crystalline diamonds | White-gold | Moderate spawn, medium life |
| strings | Flowing trails | Purple/violet | Low spawn, long life, high trail |
| bass | Heavy bursts | Deep blue | Low spawn, short life, high gravity |
| synth | Electric sparks | Cyan/green | High spawn, medium life |
| drums | Explosive bursts | Orange/red | Very high spawn, very short life |
| bells | Twinkling stars | Silver/white | Low spawn, long life |
| pad | Soft clouds | Purple/pink | Low spawn, very long life, no gravity |
| lead | Bright trails | Yellow | High spawn, high trail |
| cello | Warm embers | Deep amber | Moderate spawn, long life, moderate trail |
| flute | Floating sparks | Silver-blue | Slight levitation, medium life |
| choir | Rose clouds | Rose-gold | Zero gravity, very long life, high trail |
| subbass | Dense masses | Deep indigo | Very high gravity, large, short life |
| wobble | Toxic sparks | Toxic green | High spawn, high variance |

### Audio-Reactive Forces
- **Bass** → gravity/attraction toward center
- **Mid** → curl noise turbulence
- **Beats** → radial burst impulse
- **Energy** → overall particle activity

### Files
- `web-frontend/src/particles/particle-system.ts` — GPU sim + render
- `web-frontend/src/particles/note-emitter.ts` — Note → spawn command translation
- `web-frontend/src/particles/particle-config.ts` — 22 instrument styles
- `web-frontend/src/particles/particle-shaders/` — sim + render shaders

## Camera Journeys

Programmatic zoom paths through fractal space with audio modulation.

### Types
- `CameraKeyframe { beat, center: [x,y], zoom, curve }` — position at a beat
- `CameraPath { id, keyframes[], loopMode, audioModulation }` — full path definition
- `CameraAudioModulation { bassSway, centroidDrift, beatPulseZoom }` — audio-reactive overlays

### MCP Tools (3)
| Tool | Purpose |
|------|---------|
| `set_camera_path` | Define camera keyframes with audio modulation |
| `clear_camera_path` | Remove camera path |
| `auto_camera_path` | Auto-generate from sections/energy. Styles: deep-dive, panoramic, orbit, zoom-breathe, static |

### How It Works
- Camera path evaluator uses binary-search + interpolation (same as automation)
- When active, overrides mapper's note-derived center/zoom
- Audio modulation multiplies on top: bass → lateral sway, centroid → perpendicular drift, beat → zoom pulse
- Auto-generation: high energy = deep zoom, low = wide view

### Files
- `shared/src/camera.ts` — `evaluateCameraPath()`, `generateCameraPath()`
- `mcp-server/src/tools/camera-tools.ts` — MCP tool wrappers
- `web-frontend/src/fractal/mapper.ts` — camera path integration in `tick()`

## Multi-Layer Visual Compositing

Render two visualization modes simultaneously with blend modes and crossfade transitions.

### Pipeline
```
Single-layer: Fractal → postFBO → post-process → screen
Dual-layer:   Layer 0 → layerFBO[0] ─┐
              Layer 1 → layerFBO[1] ─┤→ composite.glsl → postFBO → post-process → screen
```

### Blend Modes (5)
`additive`, `multiply`, `screen`, `overlay`, `soft-light`

### MCP Tools (3)
| Tool | Purpose |
|------|---------|
| `set_layer_setup` | Configure dual-layer compositing (2 modes + blend mode + opacity) |
| `clear_layer_setup` | Return to single-layer mode |
| `list_blend_modes` | List available blend modes |

### Key Design
- Single-layer fast path: zero perf cost when not using layers
- Layer FBOs are lazily initialized
- Each layer renders independently with its own visualization mode
- Composite shader blends based on opacity and blend mode

### Files
- `web-frontend/src/fractal/shaders/composite.glsl` — blend mode compositor
- `web-frontend/src/fractal/renderer.ts` — layer FBO infrastructure, dual-render path

## Compositional Intelligence Tools (10 generation tools)

High-level tools that generate entire musical passages from constraints.

### Tier 1: Melodic Intelligence
| Tool | What It Does |
|------|-------------|
| `generate_melody` | Generate melodic lines from contour shape, scale, rhythm density, phrase length. Auto-reads harmonic context for chord-tone emphasis. |
| `generate_bass_line` | Generate bass lines from chord progression. 5 styles: walking, root-fifth, arpeggio, pedal, octave. |
| `add_countermelody` | Generate countermelody against existing track. 4 techniques: contrary-motion, oblique, rhythmic-complement, imitation. |

### Tier 2: Rhythmic Intelligence
| Tool | What It Does |
|------|-------------|
| `generate_drum_pattern` | Full drum patterns from 9 genre presets with ghost notes, fills, energy-scaled dynamics. |
| `apply_groove` | Apply swing/shuffle to existing notes (timing only). |
| `generate_fill` | Drum fills: crash, snare-roll, tom-cascade, buildup, breakdown. |

### Tier 3: Harmonic Intelligence
| Tool | What It Does |
|------|-------------|
| `generate_voicing` | Voice chords with proper voice leading. 6 types: close, open, drop-2, drop-3, spread, shell. |
| `analyze_harmony` | Detect chords, cadences, tension curve from existing notes. Read-only. |

### Tier 4: Meta-Composition
| Tool | What It Does |
|------|-------------|
| `suggest_arrangement` | Given genre + duration + mood, suggest full arrangement. |
| `generate_texture` | Create ambient textures: pad-sustain, drone, shimmer, evolving-chord, granular. |

### Files
- `shared/src/music-theory.ts` — Pure generation functions
- `mcp-server/src/tools/generation-tools.ts` — MCP tool wrappers

## Visual Themes (16 themes)

Themes control fractal palette, glow colors, interior color, and the text overlay content/style. Set via `set_visual_theme` or auto-detected from instruments + mode + tempo.

| ID | Best For | Genres |
|----|----------|--------|
| `cosmic` | Default — ambient, classical, electronic | ambient, classical, electronic |
| `warm-jazz` | Intimate jazz, blues, soul | jazz, blues, soul |
| `neon-electric` | Energetic synth-driven music | electronic, synthwave, techno |
| `earth-ambient` | Natural, grounding ambience | ambient, new-age, folk |
| `ocean-deep` | Mysterious, deep atmospheres | ambient, downtempo, experimental |
| `fire-forge` | Aggressive, high-energy | metal, industrial, drum-and-bass |
| `aurora` | Ethereal, dreamy | ambient, classical, new-age |
| `midnight` | Dark, minimal | dark-ambient, drone, minimal |
| `sunrise` | Warm, optimistic | classical, folk, pop |
| `crystal` | Bright, clean, prismatic | classical, electronic, new-age |
| `hip-hop-gold` | Bold urban energy | hip-hop, rap, trap |
| `world-spice` | Warm earthy world music | world, folk, raga, latin |
| `punk-raw` | Raw aggressive energy | punk, garage, noise-rock |
| `gospel-light` | Uplifting spiritual radiance | gospel, choir, spiritual |
| `vapor-wave` | Dreamy retro-digital | vaporwave, lo-fi, chillwave |
| `forest-night` | Mysterious nocturnal nature | dark-ambient, drone, meditation |

**Auto-detection**: When no manual theme is set, the mapper scores each theme against the composition's instruments, mode, and tempo to pick the best match. The text overlay automatically updates to match — jazz gets "GROOVE", "Blue Note", etc.; electronic gets "SYNTH", "PULSE", etc.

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

## Automation (Parameter Automation Over Time)

Automation allows smooth parameter changes during playback — filter sweeps, volume fades, reverb swells, tempo changes. Automation data lives in `Composition.automation[]` and persists with save/load.

### MCP Tools
- `add_automation` — Add/merge automation points: `{ trackId, param, points: [{ beat, value, curve }] }`
- `clear_automation` — Clear automation for a track+param pair
- `get_automation` — Retrieve automation lanes (optionally filtered by trackId)

### AutomatableParam Reference

| Param | Range | Recommended Curve | Notes |
|-------|-------|-------------------|-------|
| `volume` | 0.0-1.0 | linear | Track volume |
| `pan` | -1.0 to 1.0 | smooth | Stereo position |
| `filterCutoff` | 20-20000 Hz | exponential | Every track has a transparent automation filter |
| `filterResonance` | 0-20 | linear | Filter Q factor |
| `reverbWet` | 0.0-1.0 | smooth | Requires track to have reverb in chain |
| `delayWet` | 0.0-1.0 | smooth | Requires track to have delay in chain |
| `delayFeedback` | 0.0-0.95 | linear | Echo feedback amount |
| `distortion` | 0.0-1.0 | linear | Requires track to have distortion |
| `chorusWet` | 0.0-1.0 | linear | Requires track to have chorus |
| `tempo` | 20-300 BPM | smooth | Global (use trackId "global") |

### Interpolation Curves
- `linear` — Straight line between points
- `exponential` — Musical frequency/volume curves (e.g., filter sweeps)
- `smooth` — Cubic Hermite ease in/out
- `step` — Instant jump (good for drops)

### Architecture
- Types: `AutomationLane`, `AutomationPoint` in both `shared/src/types.ts` and `web-frontend/src/types.ts`
- Evaluation: `shared/src/automation.ts` — pure functions with binary search + interpolation
- State: `mcp-server/src/state.ts` — `addAutomation()`, `clearAutomation()`, `getAutomation()`
- Frontend: `web-frontend/src/audio/automation-engine.ts` — evaluates lanes at 16th-note resolution
- Effects: `web-frontend/src/audio/effects.ts` — `setTrackParam()` routes to correct audio nodes

## Audio-Reactive Visuals

The fractal renderer responds to actual audio output in real-time via `AudioAnalyzer` (FFT + waveform + spectral analysis).

- **Bass energy** → fractal edge glow intensification + zoom breathing
- **Mid energy** → Julia C oscillation speed (faster morphing)
- **High energy** → color cycle shimmer
- **RMS** → iteration count boost (louder = more detail) + avatar throb (fast attack / slow release envelope)
- **Beat detection** → sharp zoom kick (exponential decay) + avatar flash (adaptive spectral flux threshold)
- **Spectral centroid** → color shift modulation
- **8 bark-scale bands** → per-frequency reactive particle forces, per-band onset detection
- **Spectral flatness** → tonal vs noise discrimination (affects particle behavior)
- **Spectral flux** → rate of spectral change (drives particle turbulence)
- **Harmonic tension** → juliaC orbit widening, vignette tightening, chromatic aberration
- Shader uniforms `u_audioBass` and `u_audioEnergy` drive per-pixel effects (glow + brightness)

Architecture: `AudioAnalyzer` → `FractalMapper.applyAudioAnalysis()` + `AgentLayer.applyAudioAnalysis()` → shader uniforms. `ExpressionEngine` processes notes before scheduling for phrase-aware humanization.

## Visual Controls

Three UI surfaces expose visual parameters that were previously only accessible via MCP tools.

### Viewer Visual Panel (`src/ui/visual-panel.ts`)

Slide-out panel on the left edge (mirrors mixer panel on right). Toggle button: diamond icon at left: 0, top: 45%.

| Section | Controls | Behavior |
|---------|----------|----------|
| **Theme** | Grid of 28px circular swatches (conic-gradient from palette colors) + "Auto" | Sends `set_theme` to server, mapper applies theme |
| **Mode** | 9 pill buttons (Julia, Mandel, Warp, Voronoi, Flow, Kaleid, RD, Constellation, EQ) | Sends `set_visualization_mode` to server |
| **Mood** | 5 presets: Clean, Cinematic, Dreamy, Intense, Reactive | Calls `mapper.setMoodPreset()` — overrides post-process params |
| **Audio Reactivity** | Slider 0-100% | Calls `mapper.setAudioReactivityScale()` — scales all audio-reactive effects |

### Editor Visual Panel (`src/editor/visual-editor.ts`)

Collapsible panel in the editor left sidebar (below Sections). Follows `editor-panel` pattern.

- **Theme/Mode dropdowns** — Send `SetThemeCommand` / `SetVisualizationModeCommand` via WebSocket
- **Post-processing sliders** — Bloom, Motion Trails, Vignette, Chromatic, Anamorphic Streak — call `mapper.setPostProcessOverride()` directly (local, no persistence)
- **Reset to Auto** — Calls `mapper.clearPostProcessOverrides()`
- **Audio Reactivity** slider — `mapper.setAudioReactivityScale()`
- **Particle toggle + intensity** — `particleSystem.setEnabled()` / `setIntensity()`

### Section Editor Visual Overrides

The section add form now includes energy slider, mode/theme/transition override dropdowns. Section list shows override badges (blue=mode, gold=theme, purple=transition) and energy mini-bars.

### Mapper Override System

`FractalMapper` exposes:
- `setAudioReactivityScale(0-1)` — scales all audio-reactive effects (zoom pulse, julia speed, beat kick, shader uniforms)
- `setMoodPreset(preset)` — applies predefined post-process parameter sets
- `setPostProcessOverride(param, value)` — individual post-process param override
- `clearPostProcessOverrides()` — return to energy-driven auto computation

5 mood presets: `clean` (minimal effects), `cinematic` (bloom + vignette + chromatic + trails), `dreamy` (heavy trails + bloom), `intense` (high bloom + chromatic + anamorphic), `reactive` (energy-driven auto).

### Particle Controls

`ParticleSystem` exposes `setEnabled(bool)` and `setIntensity(0-2)`. When disabled, `render()` early-returns and `spawn()` drops commands. Intensity scales spawn count (< 1 reduces, > 1 duplicates).

### Client → Server Visual Commands

Two new `ClientMessage` types enable the frontend to change theme/mode on the server:
- `SetThemeCommand { type: 'set_theme', themeId }` — handled in `ws-bridge.ts`, calls `state.setTheme()`
- `SetVisualizationModeCommand { type: 'set_visualization_mode', mode }` — calls `state.setVisualizationMode()`

Both trigger server events that broadcast back to all connected clients, keeping all UIs in sync.

### Sync Flow

All visual state changes (server push, viewer panel, editor panel, section transitions, cycle button) propagate to every UI surface: `mapper` + `renderer` + `controls` + `visualPanel` + `editorPage`.

## Key Patterns

**Dual type files**: `shared/src/types.ts` and `web-frontend/src/types.ts` mirror each other. When changing types (especially `InstrumentType`), update both files. The frontend maintains its own copy because it uses `bundler` module resolution while shared uses `Node16`.

**InstrumentType exhaustiveness**: Adding an instrument requires changes in 8+ places:
1. `InstrumentType` union in both type files
2. `z.enum()` in `mcp-server/src/tools/track-tools.ts` and `blueprint-tools.ts`
3. Synth creation in `web-frontend/src/audio/instruments.ts`
4. Effect chain in `web-frontend/src/audio/effects.ts`
5. `hueMap` in `mcp-server/src/state.ts`
6. `PARTICLE_STYLES` in `web-frontend/src/particles/particle-config.ts`
7. `INSTRUMENT_LIST` in `web-frontend/src/particles/note-emitter.ts`
8. `INSTRUMENTS` + `INSTRUMENT_COLORS` in `web-frontend/src/editor/track-editor.ts`
9. `jitterMap` + `fmInstruments` (if FM) in `web-frontend/src/audio/expression-engine.ts`

**Three instrument shapes**: The `Instrument` type is `Tone.PolySynth | DrumKit | Tone.PluckSynth`. Use `isDrumKit()` and `isPluckSynth()` guards. DrumKit has three components (noise/membrane/metal) with pitch-based routing. PluckSynth uses `triggerAttack` only (no release).

**Event flow**: MCP tool call → `CompositionState` mutation → `emitChange()` → `WebSocketBridge.broadcast()` → frontend `StateManager` → dispatches to mapper/player/agentLayer/mixer.

**Visual event flow**: Theme changes (manual or auto-detected) propagate to both the fractal renderer (palette, glow, interior colors) and the text layer (genre-matched text content, font, color). Avatars pulse and glow proportional to their track's note activity.

**Render loop**: A single `requestAnimationFrame` callback in `main.ts` drives the entire visual pipeline: audio analyze → mapper applyAudioAnalysis → agent applyAudioAnalysis → agent tick → mapper tick(dt) → text layer tick → uniform update → post-params update → WebGL two-pass render (scene FBO → post-process to screen). Delta time is computed from RAF timestamps (capped at 100ms).

**GLSL imports**: The `vite-plugin-glsl` plugin allows direct `.glsl` imports. Type declarations are in `src/glsl.d.ts`.

## MCP Server Configuration

The `.mcp.json` at project root configures the server entry point:
```json
{ "mcpServers": { "midi-fractal": { "command": "node", "args": ["packages/mcp-server/dist/index.js"] } } }
```

Build the mcp-server before using it. The server must be running for the frontend to receive data.

## Custom Agents

`.claude/agents/` contains 4 role definitions for multi-agent music composition: composer (lead), melody-writer, harmony-specialist, rhythm-designer. These are used when spawning team-based compositions. The composer coordinates the team, designs the visual identity, and selects the theme.
