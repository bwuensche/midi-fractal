import { z } from 'zod';
export function registerPlaybackTools(server, state, bridge) {
    server.tool('get_composition', 'Get the full current composition including all tracks, notes, and metadata', {}, async () => {
        const composition = state.getComposition();
        return {
            content: [{ type: 'text', text: JSON.stringify(composition, null, 2) }],
        };
    });
    server.tool('play_composition', 'Control playback of the composition in the web frontend', {
        command: z.enum(['play', 'stop', 'pause']).describe('Playback command'),
    }, async (args) => {
        bridge.sendPlaybackCommand(args.command);
        return {
            content: [{ type: 'text', text: JSON.stringify({ playback: args.command }) }],
        };
    });
}
//# sourceMappingURL=playback-tools.js.map