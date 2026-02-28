import { z } from 'zod';
const automatableParamEnum = z.enum([
    'volume', 'pan', 'filterCutoff', 'filterResonance',
    'reverbWet', 'delayWet', 'delayFeedback', 'distortion',
    'chorusWet', 'tempo',
]);
const interpolationModeEnum = z.enum(['linear', 'exponential', 'step', 'smooth']);
const automationPointSchema = z.object({
    beat: z.number().min(1).describe('Beat position (1-based)'),
    value: z.number().describe('Parameter value at this beat'),
    curve: interpolationModeEnum.default('linear').describe('Interpolation curve to the next point'),
});
export function registerAutomationTools(server, state, _bridge) {
    server.tool('add_automation', `Add automation points to control a parameter over time. Creates smooth parameter changes like filter sweeps, volume fades, tempo changes.

Value ranges by parameter:
- volume: 0.0-1.0 (linear amplitude)
- pan: -1.0 (left) to 1.0 (right)
- filterCutoff: 20-20000 (Hz, use exponential curve for musical sweeps)
- filterResonance: 0-20 (Q factor)
- reverbWet: 0.0-1.0 (dry/wet mix)
- delayWet: 0.0-1.0 (dry/wet mix)
- delayFeedback: 0.0-0.95 (feedback amount)
- distortion: 0.0-1.0 (drive amount)
- chorusWet: 0.0-1.0 (dry/wet mix)
- tempo: 20-300 (BPM)

Curves: linear (default), exponential (good for frequency), smooth (ease in/out), step (instant jump)`, {
        trackId: z.string().describe('Track ID (use "global" for tempo automation)'),
        param: automatableParamEnum.describe('Parameter to automate'),
        points: z.array(automationPointSchema).min(1).describe('Automation points (beat + value pairs)'),
    }, async (args) => {
        const lane = state.addAutomation(args.trackId, args.param, args.points);
        return {
            content: [{
                    type: 'text',
                    text: JSON.stringify({
                        success: true,
                        laneId: lane.id,
                        trackId: lane.trackId,
                        param: lane.param,
                        pointCount: lane.points.length,
                    }),
                }],
        };
    });
    server.tool('clear_automation', 'Remove all automation points for a specific parameter on a track', {
        trackId: z.string().describe('Track ID'),
        param: automatableParamEnum.describe('Parameter to clear automation from'),
    }, async (args) => {
        state.clearAutomation(args.trackId, args.param);
        return {
            content: [{
                    type: 'text',
                    text: JSON.stringify({ success: true, trackId: args.trackId, param: args.param }),
                }],
        };
    });
    server.tool('get_automation', 'Retrieve automation lanes for a track (or all tracks if no trackId given)', {
        trackId: z.string().optional().describe('Track ID (omit for all tracks)'),
    }, async (args) => {
        const lanes = state.getAutomation(args.trackId);
        return {
            content: [{
                    type: 'text',
                    text: JSON.stringify({ lanes, count: lanes.length }),
                }],
        };
    });
}
//# sourceMappingURL=automation-tools.js.map