#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CompositionState } from './state.js';
import { WebSocketBridge } from './ws-bridge.js';
import { registerAllTools } from './tools/index.js';
import { registerAllResources } from './resources/index.js';
const state = new CompositionState();
const bridge = new WebSocketBridge(state);
const server = new McpServer({
    name: 'midi-fractal',
    version: '1.0.0',
});
registerAllTools(server, state, bridge);
registerAllResources(server, state);
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('[mcp-server] MIDI Fractal MCP server running on stdio');
//# sourceMappingURL=index.js.map