import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';

export function registerPlaybackTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {
  server.tool(
    'get_composition',
    'Get the full current composition including all tracks, notes, and metadata',
    {},
    async () => {
      const composition = state.getComposition();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(composition, null, 2) }],
      };
    },
  );

  server.tool(
    'play_composition',
    'Control playback of the composition in the web frontend',
    {
      command: z.enum(['play', 'stop', 'pause']).describe('Playback command'),
    },
    async (args: { command: 'play' | 'stop' | 'pause' }) => {
      bridge.sendPlaybackCommand(args.command);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ playback: args.command }) }],
      };
    },
  );
}
