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
Node.js MCP server (stdio transport) with ~32 tools and 4 resources. `CompositionState` is the single source of truth — it persists to disk and emits events. `WebSocketBridge` listens on port 9900 and broadcasts state/visuals/theme changes to connected frontends. Tools are registered in `src/tools/` by category.

### packages/web-frontend
Vite-built SPA with three main subsystems:
- **Audio** (`src/audio/`): Tone.js synthesis with 17 instrument types, per-instrument effect chains, and transport-based note scheduling.
- **Fractal** (`src/fractal/`): WebGL renderer with 7 visualization modes (Julia, Mandelbrot, Domain Warp, Voronoi, Flow Field, Kaleidoscope, Reaction-Diffusion). Lazy-compiled shader programs via `Map<string, ProgramInfo>`. Two-pass rendering pipeline: fractals render to an FBO, then a post-processing pass composites to screen with bloom, chromatic aberration, vignette, and film grain. `FractalMapper` translates composition state (pitch, velocity, key, tempo, sections) into shader uniforms with per-mode juliaC reinterpretation and section-driven post-process params. Shaders accept palette colors as uniforms for dynamic theming. DPR capped at 1.5, shader iterations capped at 300. Reaction-Diffusion uses FBO ping-pong for Gray-Scott simulation.
- **UI** (`src/ui/`): Agent avatar layer (SVG mandalas with CSS animations), theme-aware text layer (10 genre text sets with auto-detection), mixer panel, playback controls.

`StateManager` is the WebSocket client that receives server broadcasts and dispatches to all subsystems.

## Instruments (17 types)

`piano`, `strings`, `bass`, `synth`, `drums`, `organ`, `bells`, `pluck`, `pad`, `lead`, `brass`, `woodwind`, `marimba`, `harp`, `guitar`, `sitar`, `kalimba`

Each instrument has a distinct sonic character and effect chain. Choose instruments deliberately to shape both audio and visuals — instrument selection drives auto-theme detection.

## Visualization Modes (7 modes)

The renderer supports 7 visualization modes, each creating a distinct visual aesthetic. Set via `set_visualization_mode` MCP tool or cycled via the UI button. Mode persists in `Composition.visualizationMode`.

| Mode | Visual Character | juliaC Role | Category |
|------|-----------------|-------------|----------|
| `julia` | Classic Julia set fractal with smooth orbits | Standard orbit parameter | fractal |
| `mandelbrot` | Classic Mandelbrot fractal | Not used (no u_juliaC) | fractal |
| `domain-warp` | Flowing aurora/watercolor via layered noise warping | Warp displacement magnitude | generative |
| `voronoi` | Stained glass cellular pattern with animated cell centers | Cell drift phase offset | generative |
| `flow-field` | Wind-map streamlines using curl noise (Starry Night aesthetic) | Flow direction bias | generative |
| `kaleidoscope` | Radial mandala symmetry with angular folding | Source texture warp amount | generative |
| `reaction-diffusion` | Living organic patterns via Gray-Scott simulation (FBO) | Feed/kill rates (f, k) | simulation |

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

All fractal rendering goes through a two-pass pipeline:
1. **Scene pass**: Fractal renders to an offscreen FBO texture
2. **Post-process pass**: Fullscreen quad composites to screen with effects

### Effects (driven by section energy + audio reactivity)
- **Bloom**: 9-tap bright-pass blur, intensity scales with `energyLevel` + `audioEnergy`
- **Chromatic aberration**: Radial RGB split, scales with `energyLevel` + `audioBass`
- **Vignette**: Edge darkening, loosens at high energy
- **Film grain**: Subtle noise for cinematic texture

### FractalParams (extended)
`bloomIntensity`, `vignetteStrength`, `chromaticAmount` are optional fields on `FractalParams`. The mapper computes them from section energy; the renderer uses them in the post-process pass.

### Architecture
- Shader: `web-frontend/src/fractal/shaders/post-process.glsl`
- Renderer: `postFBO`, `postTexture`, `postProgram` fields; `initPostProcessing()`, `renderPostProcess()`, `updatePostParams()` methods
- The post-processing FBO is initialized lazily on first render and recreated on resize
- Reaction-diffusion's final render pass targets `postFBO` instead of the default framebuffer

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

1. Composer calls `set_blueprint` first (auto-generates sections)
2. Teammates call `get_harmonic_context` before writing any notes
3. All agents use `add_notes_from_motif` for thematic coherence
4. Composer uses `generate_section_automation` for dynamics
5. Composer uses `validate_composition` to check structural integrity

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

The fractal renderer responds to actual audio output in real-time via `AudioAnalyzer` (FFT + waveform analysis).

- **Bass energy** → fractal edge glow intensification + zoom breathing
- **Mid energy** → Julia C oscillation speed (faster morphing)
- **High energy** → color cycle shimmer
- **RMS** → iteration count boost (louder = more detail) + avatar throb
- **Beat detection** → sharp zoom kick (exponential decay) + avatar flash
- **Spectral centroid** → color shift modulation
- Shader uniforms `u_audioBass` and `u_audioEnergy` drive per-pixel effects (glow + brightness)

Architecture: `AudioAnalyzer` → `FractalMapper.applyAudioAnalysis()` + `AgentLayer.applyAudioAnalysis()` → shader uniforms.

## Key Patterns

**Dual type files**: `shared/src/types.ts` and `web-frontend/src/types.ts` mirror each other. When changing types (especially `InstrumentType`), update both files. The frontend maintains its own copy because it uses `bundler` module resolution while shared uses `Node16`.

**InstrumentType exhaustiveness**: Adding an instrument requires changes in 4+ places:
1. `InstrumentType` union in both type files
2. `z.enum()` in `mcp-server/src/tools/track-tools.ts`
3. Synth creation in `web-frontend/src/audio/instruments.ts`
4. Effect chain in `web-frontend/src/audio/effects.ts`
5. `hueMap` in `mcp-server/src/state.ts`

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
