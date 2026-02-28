import { z } from 'zod';
export function registerTrackTools(server, state, bridge) {
    server.tool('create_track', 'Create a new instrument track in the composition', {
        name: z.string().describe('Name for the track'),
        instrument: z.enum(['piano', 'strings', 'bass', 'synth', 'drums']).describe('Instrument type'),
    }, async (args) => {
        const track = state.createTrack(args.name, args.instrument);
        return {
            content: [{ type: 'text', text: JSON.stringify({ trackId: track.id, name: track.name, instrument: track.instrument }) }],
        };
    });
    server.tool('clear_track', 'Remove all notes from a track', {
        trackId: z.string().describe('ID of the track to clear'),
    }, async (args) => {
        state.clearTrack(args.trackId);
        return {
            content: [{ type: 'text', text: JSON.stringify({ success: true, trackId: args.trackId }) }],
        };
    });
    server.tool('delete_track', 'Delete a track from the composition', {
        trackId: z.string().describe('ID of the track to delete'),
    }, async (args) => {
        state.deleteTrack(args.trackId);
        return {
            content: [{ type: 'text', text: JSON.stringify({ success: true, trackId: args.trackId }) }],
        };
    });
}
//# sourceMappingURL=track-tools.js.map