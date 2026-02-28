import { z } from 'zod';
export function registerMetadataTools(server, state, bridge) {
    server.tool('set_tempo', 'Set the composition tempo in BPM', {
        bpm: z.number().min(20).max(300).describe('Tempo in beats per minute (20-300)'),
    }, async (args) => {
        state.setTempo(args.bpm);
        return {
            content: [{ type: 'text', text: JSON.stringify({ tempo: args.bpm }) }],
        };
    });
    server.tool('set_key', 'Set the composition key signature', {
        root: z.string().describe('Root note (C, D, F#, Bb, etc.)'),
        mode: z.enum(['major', 'minor']).describe('Major or minor mode'),
    }, async (args) => {
        state.setKey(args.root, args.mode);
        return {
            content: [{ type: 'text', text: JSON.stringify({ key: { root: args.root, mode: args.mode } }) }],
        };
    });
    server.tool('set_time_signature', 'Set the composition time signature', {
        numerator: z.number().int().min(1).max(16).describe('Beats per measure'),
        denominator: z.number().int().refine(v => [2, 4, 8, 16].includes(v), {
            message: 'Denominator must be 2, 4, 8, or 16',
        }).describe('Beat unit (4 = quarter note)'),
    }, async (args) => {
        state.setTimeSignature(args.numerator, args.denominator);
        return {
            content: [{ type: 'text', text: JSON.stringify({ timeSignature: { numerator: args.numerator, denominator: args.denominator } }) }],
        };
    });
}
//# sourceMappingURL=metadata-tools.js.map