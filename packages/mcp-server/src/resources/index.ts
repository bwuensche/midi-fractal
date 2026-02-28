import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CompositionState } from '../state.js';

export function registerAllResources(
  server: McpServer,
  state: CompositionState,
): void {
  server.resource(
    'current-composition',
    'composition://current',
    async () => {
      return {
        contents: [{
          uri: 'composition://current',
          mimeType: 'application/json',
          text: JSON.stringify(state.getComposition(), null, 2),
        }],
      };
    },
  );

  server.resource(
    'tracks-list',
    'tracks://list',
    async () => {
      return {
        contents: [{
          uri: 'tracks://list',
          mimeType: 'application/json',
          text: JSON.stringify(state.getComposition().tracks, null, 2),
        }],
      };
    },
  );

  server.resource(
    'current-metadata',
    'metadata://current',
    async () => {
      return {
        contents: [{
          uri: 'metadata://current',
          mimeType: 'application/json',
          text: JSON.stringify(state.getComposition().metadata, null, 2),
        }],
      };
    },
  );

  server.resource(
    'history-log',
    'history://log',
    async () => {
      return {
        contents: [{
          uri: 'history://log',
          mimeType: 'application/json',
          text: JSON.stringify(state.getHistory(), null, 2),
        }],
      };
    },
  );
}
