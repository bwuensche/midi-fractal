import { z } from 'zod';
export function registerCompositionTools(server, state, bridge) {
    server.tool('save_composition', 'Save the current composition to a file', {
        name: z.string().describe('Name for the saved composition'),
    }, async (args) => {
        state.saveComposition(args.name);
        bridge.broadcastCompositionList();
        return {
            content: [{ type: 'text', text: JSON.stringify({ saved: args.name }) }],
        };
    });
    server.tool('load_composition', 'Load a previously saved composition by name', {
        name: z.string().describe('Name of composition to load'),
    }, async (args) => {
        state.loadComposition(args.name);
        bridge.broadcastCompositionList();
        return {
            content: [{ type: 'text', text: JSON.stringify({ loaded: args.name }) }],
        };
    });
    server.tool('delete_composition', 'Delete a saved composition by name', {
        name: z.string().describe('Name of composition to delete'),
    }, async (args) => {
        state.deleteComposition(args.name);
        bridge.broadcastCompositionList();
        return {
            content: [{ type: 'text', text: JSON.stringify({ deleted: args.name }) }],
        };
    });
    server.tool('list_compositions', 'List all saved compositions', {}, async () => {
        const compositions = state.listCompositions();
        return {
            content: [{ type: 'text', text: JSON.stringify(compositions, null, 2) }],
        };
    });
}
//# sourceMappingURL=composition-tools.js.map