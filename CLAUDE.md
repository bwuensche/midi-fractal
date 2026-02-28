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
Type definitions, constants, music theory utilities, avatar SVG presets, and visual theme palettes. Consumed by both other packages.

### packages/mcp-server
Node.js MCP server (stdio transport) with ~25 tools and 4 resources. `CompositionState` is the single source of truth — it persists to disk and emits events. `WebSocketBridge` listens on port 9900 and broadcasts state/visuals/theme changes to connected frontends. Tools are registered in `src/tools/` by category.

### packages/web-frontend
Vite-built SPA with three main subsystems:
- **Audio** (`src/audio/`): Tone.js synthesis with 14 instrument types (FMSynth, DuoSynth, MonoSynth, PluckSynth, MetalSynth, AMSynth), per-instrument effect chains, and transport-based note scheduling.
- **Fractal** (`src/fractal/`): WebGL renderer with Julia/Mandelbrot shaders. `FractalMapper` translates composition state (pitch, velocity, key, tempo) into shader uniforms. Shaders accept palette colors as uniforms for dynamic theming.
- **UI** (`src/ui/`): Agent avatar layer (SVG mandalas with CSS animations), Sanskrit text layer, mixer panel, playback controls.

`StateManager` is the WebSocket client that receives server broadcasts and dispatches to all subsystems.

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

**GLSL imports**: The `vite-plugin-glsl` plugin allows direct `.glsl` imports. Type declarations are in `src/glsl.d.ts`.

## MCP Server Configuration

The `.mcp.json` at project root configures the server entry point:
```json
{ "mcpServers": { "midi-fractal": { "command": "node", "args": ["packages/mcp-server/dist/index.js"] } } }
```

Build the mcp-server before using it. The server must be running for the frontend to receive data.

## Custom Agents

`.claude/agents/` contains 4 role definitions for multi-agent music composition: composer (lead), melody-writer, harmony-specialist, rhythm-designer. These are used when spawning team-based compositions.
