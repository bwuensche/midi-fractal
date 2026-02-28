import { z } from 'zod';
export function registerTrackTools(server, state, bridge) {
    server.tool('create_track', 'Create a new instrument track in the composition', {
        name: z.string().describe('Name for the track'),
        instrument: z.enum(['piano', 'strings', 'bass', 'synth', 'drums', 'organ', 'bells', 'pluck', 'pad', 'lead', 'brass', 'woodwind', 'marimba', 'harp', 'guitar', 'sitar', 'kalimba']).describe('Instrument type'),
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
    server.tool('mute_track', 'Mute or unmute a track', {
        trackId: z.string().describe('ID of the track to mute/unmute'),
        muted: z.boolean().describe('True to mute, false to unmute'),
    }, async (args) => {
        state.muteTrack(args.trackId, args.muted);
        return {
            content: [{ type: 'text', text: JSON.stringify({ success: true, trackId: args.trackId, muted: args.muted }) }],
        };
    });
    server.tool('set_track_volume', 'Set the volume of a track (0.0 to 1.0)', {
        trackId: z.string().describe('ID of the track'),
        volume: z.number().min(0).max(1).describe('Volume level from 0.0 (silent) to 1.0 (full)'),
    }, async (args) => {
        state.setTrackVolume(args.trackId, args.volume);
        return {
            content: [{ type: 'text', text: JSON.stringify({ success: true, trackId: args.trackId, volume: args.volume }) }],
        };
    });
}
//# sourceMappingURL=track-tools.js.map