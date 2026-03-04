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

Four-package monorepo where an MCP server exposes music composition tools to AI agents, and a web frontend renders the composition as audio + fractal visuals in real-time.

```
AI Agent ←──stdio──→ MCP Server ←──WebSocket:9900──→ Web Frontend
                         ↕                                ↕
               .midi-fractal-state.json          API Server (port 3001)
                   (persistence)              (gallery, jam sessions)
```

### packages/shared
Type definitions, constants, music theory utilities, avatar SVG presets (37 presets across 8 categories), and visual theme palettes (16 themes). Consumed by both other packages.

### packages/mcp-server
Node.js MCP server (stdio transport) with ~48 tools and 4 resources. `CompositionState` is the single source of truth — it persists to disk and emits events. `WebSocketBridge` listens on port 9900 and broadcasts state/visuals/theme/camera/layer changes to connected frontends. Tools are registered in `src/tools/` by category.

### packages/api-server
Express HTTP server on port 3001 with file-based JSON storage. CRUD compositions, fork/provenance, moments, WebSocket jam sessions (`/ws/jam`).

### packages/web-frontend
Vite-built SPA with four main subsystems:
- **Audio** (`src/audio/`): Tone.js synthesis with 38 instrument types, per-instrument effect chains, transport scheduling, expression engine, spectral analyzer (8 bark-scale bands).
- **Fractal** (`src/fractal/`): WebGL renderer with 9 visualization modes, multi-layer compositing, camera journeys, transition engine, lazy-compiled shaders. Multi-pass pipeline: fractal(s) → composite → particles → bloom → feedback → post-process.
- **Particles** (`src/particles/`): GPU particle system (16K particles, FBO ping-pong). 38 instrument-specific styles. Audio-reactive forces.
- **UI** (`src/ui/`): Avatar layer, text layer, mixer panel, visual panel, playback controls, theremin, word rain, soundprint, moment capture.

`StateManager` is the WebSocket client that receives server broadcasts and dispatches to all subsystems.

## Key Files

- **Types**: `shared/src/types.ts` + `web-frontend/src/types.ts` (must be kept in sync)
- **Instruments**: `web-frontend/src/audio/instruments.ts` (38 types)
- **Samples**: `web-frontend/src/audio/sample-manager.ts` (lazy-load HD samples) + `sample-definitions.ts` (CDN URLs)
- **Effects**: `web-frontend/src/audio/effects.ts` (per-instrument effect chains)
- **Player**: `web-frontend/src/audio/player.ts` (scheduling + note event callbacks)
- **Expression**: `web-frontend/src/audio/expression-engine.ts` (groove, articulation, phrase shaping)
- **Analyzer**: `web-frontend/src/audio/analyzer.ts` (FFT, bark-scale bands, spectral features)
- **Automation**: `web-frontend/src/audio/automation-engine.ts` + `shared/src/automation.ts`
- **Shaders**: `web-frontend/src/fractal/shaders/` — julia, mandelbrot, domain-warp, voronoi, flow-field, kaleidoscope, reaction-diffusion-sim/render, noise-common, post-process, bloom-blur, composite
- **Renderer**: `web-frontend/src/fractal/renderer.ts` (WebGL, lazy programs, FBO management, multi-layer)
- **Mapper**: `web-frontend/src/fractal/mapper.ts` (theme, modes, sections, camera, audio reactivity)
- **Transition**: `web-frontend/src/fractal/transition-engine.ts`
- **Camera**: `shared/src/camera.ts` (`evaluateCameraPath()`, `generateCameraPath()`)
- **Particles**: `web-frontend/src/particles/` — particle-system.ts, note-emitter.ts, particle-config.ts (38 styles)
- **Avatar Presets**: `shared/src/avatar-presets.ts` (37 SVG presets)
- **Visual Themes**: `shared/src/visual-themes.ts` (16 themes)
- **Music Theory**: `shared/src/music-theory.ts` (scales, tension, generation functions)
- **MCP Tools**: `mcp-server/src/tools/` — track-tools, visual-tools, section-tools, note-tools, blueprint-tools, generation-tools, camera-tools
- **State**: `mcp-server/src/state.ts` (composition + theme + camera + layer state)
- **WS Bridge**: `mcp-server/src/ws-bridge.ts` (broadcasts + client command handling)
- **Visual Panel**: `web-frontend/src/ui/visual-panel.ts` (viewer slide-out)
- **Visual Editor**: `web-frontend/src/editor/visual-editor.ts` (editor sidebar panel)
- **Router**: `web-frontend/src/router.ts` (viewer, editor, playground, gallery)
- **API Client**: `web-frontend/src/api-client.ts`
- **Gallery**: `web-frontend/src/gallery/gallery-page.ts`
- **Jam Session**: `web-frontend/src/jam/jam-session.ts` + `jam-ui.ts`
- **Playground**: `web-frontend/src/playground/`
- **Export**: `web-frontend/src/export/` (video-exporter, offline-renderer, encoder)

## Instruments (38 types)

`piano`, `strings`, `bass`, `synth`, `drums`, `organ`, `bells`, `pluck`, `pad`, `lead`, `brass`, `woodwind`, `marimba`, `harp`, `guitar`, `sitar`, `kalimba`, `cello`, `flute`, `choir`, `subbass`, `wobble`, `timpani`, `tabla`, `vibraphone`, `clavinet`, `harpsichord`, `steelpan`, `noise`, `accordion`, `glockenspiel`, `rain`, `wind`, `ocean`, `musicbox`, `rhodes`, `supersaw`, `didgeridoo`

**Five instrument shapes**: `Tone.PolySynth | DrumKit | Tone.PluckSynth | Tone.MonoSynth | Tone.Sampler`. Use `isDrumKit()`, `isPluckSynth()`, and `isSampler()` guards. DrumKit = noise/membrane/metal with pitch routing. PluckSynth (pluck/harp/guitar/harpsichord) uses `triggerAttack` only. Sampler = HD sample-based instruments that lazy-load from CDN (piano, strings, guitar, rhodes, flute, cello, drums). SampleManager singleton manages loading/caching with synth fallback. Disable with `?samples=0`.

See [docs/composition-reference.md](docs/composition-reference.md) for categorized list, MCP tool reference, and blueprint workflow.

## Visualization Modes (9)

`julia`, `mandelbrot`, `domain-warp`, `voronoi`, `flow-field`, `kaleidoscope`, `reaction-diffusion`, `constellation`, `eq-landscape`

See [docs/visual-systems.md](docs/visual-systems.md) for mode details, post-processing pipeline, particle system, transitions, and audio-reactive mapping.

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

**Event flow**: MCP tool call → `CompositionState` mutation → `emitChange()` → `WebSocketBridge.broadcast()` → frontend `StateManager` → dispatches to mapper/player/agentLayer/mixer.

**Visual event flow**: Theme changes propagate to fractal renderer (palette, glow, interior) and text layer (genre-matched content, font, color). Avatars pulse proportional to track activity.

**Render loop**: Single `requestAnimationFrame` in `main.ts`: audio analyze → mapper applyAudioAnalysis → agent applyAudioAnalysis → agent tick → mapper tick(dt) → text layer tick → uniform update → post-params → WebGL render. Delta time capped at 100ms.

**GLSL imports**: `vite-plugin-glsl` allows direct `.glsl` imports. Types in `src/glsl.d.ts`.

## Conventions

- InstrumentType changes must be updated in BOTH shared and web-frontend types files
- State `hueMap` in `mcp-server/src/state.ts` must cover all instrument types
- MCP tool `z.enum` must match `InstrumentType` union
- GLSL particle uniforms use hardcoded `[38]` array sizes

## Song Creation Rules

- **Always start clean**: Before creating a new song, clear ALL existing tracks to avoid leftovers
- **Save immediately**: After composing, save to `compositions/<name>.json`
- **MCP server must be rebuilt**: After changing source code, run `npm run build` AND restart the MCP server
- **Verify track IDs**: MCP agents use UUID track IDs — verify consistency across tracks, notes, avatars, and fractal influences
- **State file is shared**: `.midi-fractal-state.json` is the single source of truth — don't overwrite without checking for in-flight changes

## MCP Server Configuration

The `.mcp.json` at project root configures the server entry point:
```json
{ "mcpServers": { "midi-fractal": { "command": "node", "args": ["packages/mcp-server/dist/index.js"] } } }
```

Build the mcp-server before using it. The server must be running for the frontend to receive data.

## Custom Agents

`.claude/agents/` contains 4 role definitions for multi-agent music composition: composer (lead), melody-writer, harmony-specialist, rhythm-designer. These are used when spawning team-based compositions. The composer coordinates the team, designs the visual identity, and selects the theme.
