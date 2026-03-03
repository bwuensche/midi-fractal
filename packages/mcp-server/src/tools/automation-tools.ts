import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { AutomatableParam, InterpolationMode } from '@midi-fractal/shared';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { MAX_BEAT, MAX_ARRAY } from './validation-constants.js';

const automatableParamEnum = z.enum([
  'volume', 'pan', 'filterCutoff', 'filterResonance',
  'reverbWet', 'delayWet', 'delayFeedback', 'distortion',
  'chorusWet', 'tempo',
]);

const interpolationModeEnum = z.enum(['linear', 'exponential', 'step', 'smooth']);

const automationPointSchema = z.object({
  beat: z.number().min(1).max(MAX_BEAT).describe('Beat position (1-based)'),
  value: z.number().describe('Parameter value at this beat'),
  curve: interpolationModeEnum.default('linear').describe('Interpolation curve to the next point'),
});

export function registerAutomationTools(
  server: McpServer,
  state: CompositionState,
  _bridge: WebSocketBridge,
): void {
  server.tool(
    'add_automation',
    `Add automation points to control a parameter over time. Creates smooth parameter changes like filter sweeps, volume fades, tempo changes.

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

Curves: linear (default), exponential (good for frequency), smooth (ease in/out), step (instant jump)`,
    {
      trackId: z.string().describe('Track ID (use "global" for tempo automation)'),
      param: automatableParamEnum.describe('Parameter to automate'),
      points: z.array(automationPointSchema).min(1).max(MAX_ARRAY).describe('Automation points (beat + value pairs)'),
    },
    async (args: { trackId: string; param: AutomatableParam; points: { beat: number; value: number; curve: InterpolationMode }[] }) => {
      // Per-parameter range validation with clamping + warning
      const paramRanges: Record<string, [number, number]> = {
        volume: [0, 1],
        pan: [-1, 1],
        filterCutoff: [20, 20000],
        filterResonance: [0, 20],
        reverbWet: [0, 1],
        delayWet: [0, 1],
        delayFeedback: [0, 0.95],
        distortion: [0, 1],
        chorusWet: [0, 1],
        tempo: [20, 300],
      };
      const range = paramRanges[args.param];
      let clampedCount = 0;
      const validatedPoints = args.points.map(p => {
        if (range) {
          const clamped = Math.max(range[0], Math.min(range[1], p.value));
          if (clamped !== p.value) clampedCount++;
          return { ...p, value: clamped };
        }
        return p;
      });

      const lane = state.addAutomation(args.trackId, args.param, validatedPoints);
      const result: Record<string, unknown> = {
        success: true,
        laneId: lane.id,
        trackId: lane.trackId,
        param: lane.param,
        pointCount: lane.points.length,
      };
      if (clampedCount > 0 && range) {
        result.warning = `${clampedCount} point(s) had values clamped to ${args.param} range [${range[0]}, ${range[1]}]`;
      }
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify(result),
        }],
      };
    },
  );

  server.tool(
    'clear_automation',
    'Remove all automation points for a specific parameter on a track',
    {
      trackId: z.string().describe('Track ID'),
      param: automatableParamEnum.describe('Parameter to clear automation from'),
    },
    async (args: { trackId: string; param: AutomatableParam }) => {
      state.clearAutomation(args.trackId, args.param);
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({ success: true, trackId: args.trackId, param: args.param }),
        }],
      };
    },
  );

  server.tool(
    'get_automation',
    'Retrieve automation lanes for a track (or all tracks if no trackId given)',
    {
      trackId: z.string().optional().describe('Track ID (omit for all tracks)'),
    },
    async (args: { trackId?: string }) => {
      const lanes = state.getAutomation(args.trackId);
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({ lanes, count: lanes.length }),
        }],
      };
    },
  );
}
