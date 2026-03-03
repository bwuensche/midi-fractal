import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { MAX_STRING } from './validation-constants.js';

export function registerCompositionTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {
  server.tool(
    'save_composition',
    'Save the current composition to a file',
    {
      name: z.string().max(MAX_STRING).describe('Name for the saved composition'),
    },
    async (args: { name: string }) => {
      state.saveComposition(args.name);
      bridge.broadcastCompositionList();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ saved: args.name }) }],
      };
    },
  );

  server.tool(
    'load_composition',
    'Load a previously saved composition by name',
    {
      name: z.string().max(MAX_STRING).describe('Name of composition to load'),
    },
    async (args: { name: string }) => {
      state.loadComposition(args.name);
      bridge.broadcastCompositionList();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ loaded: args.name }) }],
      };
    },
  );

  server.tool(
    'delete_composition',
    'Delete a saved composition by name',
    {
      name: z.string().max(MAX_STRING).describe('Name of composition to delete'),
    },
    async (args: { name: string }) => {
      state.deleteComposition(args.name);
      bridge.broadcastCompositionList();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ deleted: args.name }) }],
      };
    },
  );

  server.tool(
    'list_compositions',
    'List all saved compositions',
    {},
    async () => {
      const compositions = state.listCompositions();
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(compositions, null, 2) }],
      };
    },
  );
}
