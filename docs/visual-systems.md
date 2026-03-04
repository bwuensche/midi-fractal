# Visual Systems Reference

Documentation for all visual subsystems: rendering, particles, transitions, audio reactivity, and UI controls.

## Visualization Modes (9)

| Mode | Visual Character | juliaC Role | Category |
|------|-----------------|-------------|----------|
| `julia` | Classic Julia set fractal with smooth orbits | Standard orbit parameter | fractal |
| `mandelbrot` | Classic Mandelbrot fractal | Not used | fractal |
| `domain-warp` | Flowing aurora/watercolor via layered noise warping | Warp displacement magnitude | generative |
| `voronoi` | Stained glass cellular pattern with animated cell centers | Cell drift phase offset | generative |
| `flow-field` | Wind-map streamlines using curl noise (Starry Night aesthetic) | Flow direction bias | generative |
| `kaleidoscope` | Radial mandala symmetry with angular folding | Source texture warp amount | generative |
| `reaction-diffusion` | Living organic patterns via Gray-Scott simulation (FBO) | Feed/kill rates (f, k) | simulation |
| `constellation` | Starfield with nebula clouds, twinkling stars, constellation lines | Camera orbit angle | generative |
| `eq-landscape` | Parallax mountain range silhouettes with horizon glow and EQ bars | Audio-reactive ridge modulation | generative |

**Architecture**: All modes share the same 18-uniform interface and integrate with mapper, themes, and audio analysis. Renderer lazily compiles shader programs on first use. Reaction-diffusion uses two FBO textures for ping-pong simulation. Each mode has tuned defaults for zoom, colorCycles, and maxIterations. The mapper reinterprets juliaC per mode.

**Shaders**: `src/fractal/shaders/`. Noise-based modes share `noise-common.glsl` (value noise, hash, FBM). Reaction-diffusion has separate sim and render shaders.

## Visual Themes (16)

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

**Auto-detection**: Mapper scores each theme against composition's instruments, mode, and tempo. Text overlay auto-updates to match genre.

## Post-Processing Pipeline

Multi-pass cinematic rendering:
1. **Scene pass**: Fractal renders to offscreen FBO
2. **Bloom pass**: 4-level Kawase blur (1/2, 1/4, 1/8, 1/16 resolution)
3. **Particle injection**: GPU particles into postFBO with additive blending
4. **Post-process pass**: Fullscreen composite to screen with ACES tone mapping

### Effects
- **Multi-pass Kawase bloom** — intensity scales with energyLevel + audioEnergy
- **ACES tone mapping** — filmic HDR response curve
- **Motion trails** — feedback FBO, dreamy at low energy, crisp at high
- **Anamorphic streak** — horizontal bloom stretch at high energy
- **Chromatic aberration** — radial RGB split, scales with energy + bass + tension
- **Vignette** — edge darkening, loosens at high energy
- **Film grain** — subtle cinematic texture
- **Flash/Ripple** — transition effects driven by TransitionEngine

### FractalParams (extended)
`bloomIntensity`, `vignetteStrength`, `chromaticAmount`, `trailAmount`, `anamorphicStreak`, `flashColor`, `flashIntensity`, `rippleCenter`, `rippleAmount` — computed from section energy, tension, and transition state.

### Architecture
- Shaders: `post-process.glsl`, `bloom-blur.glsl`
- Renderer FBOs: `postFBO`, `bloomFBOs[4]`, `feedbackFBO` — lazily initialized, recreated on resize
- `renderBloom()`: 4-pass progressive downsample
- `copyToFeedback()`: post output → feedback FBO for motion trails
- `renderPostProcess()`: final composite with all effects

## GPU Particle System

16K particles, FBO ping-pong simulation (WebGL 1), 60fps. Renders into postFBO with additive blending for free bloom.

### Per-Instrument Particle Styles (38 styles)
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

*(25 additional styles for batch 2/3 instruments follow similar patterns)*

### Audio-Reactive Forces
- **Bass** → gravity/attraction toward center
- **Mid** → curl noise turbulence
- **Beats** → radial burst impulse
- **Energy** → overall particle activity
- **8 bark-scale bands** → per-frequency reactive forces

### Files
- `particles/particle-system.ts` — GPU sim + render (128x256 FBO, INSTRUMENT_COUNT from INSTRUMENT_ORDER)
- `particles/note-emitter.ts` — Note → SpawnCommand translation
- `particles/particle-config.ts` — 38 instrument styles
- `particles/particle-shaders/` — sim.glsl, render.vert, render.frag
- GLSL uniforms use hardcoded `[38]` array sizes

## Multi-Layer Visual Compositing

```
Single-layer: Fractal → postFBO → post-process → screen
Dual-layer:   Layer 0 → layerFBO[0] ─┐
              Layer 1 → layerFBO[1] ─┤→ composite.glsl → postFBO → post-process → screen
```

### Blend Modes (5)
`additive`, `multiply`, `screen`, `overlay`, `soft-light`

### Architecture
- Single-layer fast path: zero perf cost when not using layers
- Layer FBOs lazily initialized, each layer renders independently
- `composite.glsl` — blend mode compositor
- `renderer.ts` — layer FBO infrastructure, dual-render path

## Visual Transitions (8 types)

| Type | Duration | Effect |
|------|----------|--------|
| `crossfade` | 2.0s | Lerp override for smooth blending |
| `hard-cut` | 0.05s | Instant jump cut |
| `zoom-punch` | 0.5s | Zoom from 1.5x with exponential decay |
| `pull-back` | 1.5s | Zoom from 0.3x with smoothstep return |
| `flash-white` | 0.8s | White flash with exponential decay |
| `flash-black` | 0.8s | Black flash with exponential decay |
| `bloom-burst` | 1.0s | White flash with slower bloom-like decay |
| `ripple` | 1.5s | Radial distortion ripple from center |

### Section Auto-Assignment
`autoAssignTransitions()` assigns based on section type patterns:
- buildup → drop/chorus = `flash-white`
- any → breakdown = `hard-cut`
- verse → chorus = `bloom-burst`
- any → outro = `pull-back`
- intro → any = `crossfade`
- solo → verse/chorus = `zoom-punch`
- default = `crossfade`

### Architecture
- `transition-engine.ts` — TransitionEngine class, per-type animation curves
- `Section.transitionIn?` — optional field, auto-assigned by `autoAssignTransitions()`
- Mapper: `triggerTransition()` → postParams (flashColor, flashIntensity, rippleCenter, rippleAmount, lerpOverride, zoomMultiplier)
- WS: `TransitionTriggerMessage`, `onTransitionTrigger()` handler

## Audio-Reactive Visuals

Real-time audio → visual mapping via `AudioAnalyzer` (FFT + waveform + spectral analysis):

| Audio Signal | Visual Effect |
|-------------|---------------|
| Bass energy | Fractal edge glow + zoom breathing |
| Mid energy | Julia C oscillation speed |
| High energy | Color cycle shimmer |
| RMS | Iteration count boost + avatar throb |
| Beat detection | Zoom kick (exponential decay) + avatar flash |
| Spectral centroid | Color shift modulation |
| 8 bark-scale bands | Per-frequency particle forces + onset detection |
| Spectral flatness | Tonal vs noise discrimination |
| Spectral flux | Particle turbulence |
| Harmonic tension | juliaC orbit widening, vignette, chromatic aberration |

Shader uniforms `u_audioBass` and `u_audioEnergy` drive per-pixel effects (glow + brightness).

Flow: `AudioAnalyzer` → `FractalMapper.applyAudioAnalysis()` + `AgentLayer.applyAudioAnalysis()` → shader uniforms.

## Spectral Audio Analysis

### AudioAnalysis Interface
Base fields: `bass`, `mid`, `high`, `rms`, `peak`, `isBeat`, `beatStrength`, `spectralCentroid`

Extended fields:
- `bands: number[]` — 8 bark-scale perceptual frequency bands (0-1)
- `bandOnsets: boolean[]` — per-band onset detection
- `spectralFlatness` — 0=tonal, 1=noisy
- `spectralRolloff` — frequency below which 85% energy lies (0-1)
- `spectralFlux` — rate of spectral change (0-1)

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

Beat detection uses adaptive spectral flux threshold with fast attack / slow release RMS envelope.

## Expressive Performance Engine

Transforms MIDI notes into human-feeling performances.

### Groove Templates (6)
| Template | Effect |
|----------|--------|
| `straight` | Minimal jitter, instrument-dependent timing |
| `jazz-swing` | Offbeat 8ths delayed ~55% |
| `funk` | 16th note syncopation, beats 2/4 early |
| `rubato` | Sine-wave push/pull, breathing feel |
| `push` | All notes slightly early (-8ms) |
| `drag` | All notes slightly late (+8ms) |

### Articulation (6 types)
`normal`, `staccato`, `legato`, `accent`, `tenuto`, `ghost`

### Phrase Shaping
Auto-detects phrase boundaries (gaps > 1 beat), applies velocity arc: swell to 60% then gentle decline, scales +/-15%.

### Dynamic Synthesis
Velocity-dependent FM modulation index: soft (vel < 40) → modIndex 3, loud (vel > 100) → modIndex 10-14.

## Visual Controls

### Viewer Panel (`src/ui/visual-panel.ts`)
Slide-out left edge. Theme swatches (conic-gradient) + mode pills + 5 mood presets (clean/cinematic/dreamy/intense/reactive) + audio reactivity slider.

### Editor Panel (`src/editor/visual-editor.ts`)
Collapsible sidebar panel. Theme/mode dropdowns + post-process sliders (bloom, trails, vignette, chromatic, anamorphic) + particle toggle/intensity + audio reactivity.

### Mapper Override System
- `setAudioReactivityScale(0-1)` — scales all audio-reactive effects
- `setMoodPreset(preset)` — predefined post-process parameter sets
- `setPostProcessOverride(param, value)` — individual override
- `clearPostProcessOverrides()` — return to energy-driven auto

### Particle Controls
`ParticleSystem.setEnabled(bool)` and `setIntensity(0-2)`. Disabled skips render+spawn. Intensity scales spawn count.

### Client → Server Sync
`SetThemeCommand` and `SetVisualizationModeCommand` handled in `ws-bridge.ts`. Both broadcast back to all connected clients. All visual changes propagate to mapper + renderer + controls + visualPanel + editorPage.
