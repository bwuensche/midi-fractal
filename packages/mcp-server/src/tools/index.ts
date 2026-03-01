import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { registerTrackTools } from './track-tools.js';
import { registerNoteTools } from './note-tools.js';
import { registerMetadataTools } from './metadata-tools.js';
import { registerPlaybackTools } from './playback-tools.js';
import { registerCompositionTools } from './composition-tools.js';
import { registerVisualTools } from './visual-tools.js';
import { registerAutomationTools } from './automation-tools.js';
import { registerSectionTools } from './section-tools.js';
import { registerBlueprintTools } from './blueprint-tools.js';
import { registerCameraTools } from './camera-tools.js';
import { registerGenerationTools } from './generation-tools.js';

export function registerAllTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {
  registerTrackTools(server, state, bridge);
  registerNoteTools(server, state, bridge);
  registerMetadataTools(server, state, bridge);
  registerPlaybackTools(server, state, bridge);
  registerCompositionTools(server, state, bridge);
  registerVisualTools(server, state, bridge);
  registerAutomationTools(server, state, bridge);
  registerSectionTools(server, state, bridge);
  registerBlueprintTools(server, state, bridge);
  registerCameraTools(server, state, bridge);
  registerGenerationTools(server, state, bridge);
}
