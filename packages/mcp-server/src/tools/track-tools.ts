import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { InstrumentType, GrooveTemplate, TrackExpression } from '@midi-fractal/shared';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { MAX_STRING } from './validation-constants.js';

export function registerTrackTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {
  server.tool(
    'create_track',
    'Create a new instrument track in the composition',
    {
      name: z.string().max(MAX_STRING).describe('Name for the track'),
      instrument: z.enum(['piano', 'strings', 'bass', 'synth', 'drums', 'organ', 'bells', 'pluck', 'pad', 'lead', 'brass', 'woodwind', 'marimba', 'harp', 'guitar', 'sitar', 'kalimba', 'cello', 'flute', 'choir', 'subbass', 'wobble', 'timpani', 'tabla', 'vibraphone', 'clavinet', 'harpsichord', 'steelpan', 'noise', 'accordion', 'glockenspiel', 'rain', 'wind', 'ocean', 'musicbox', 'rhodes', 'supersaw', 'didgeridoo']).describe('Instrument type'),
    },
    async (args: { name: string; instrument: InstrumentType }) => {
      const track = state.createTrack(args.name, args.instrument);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ trackId: track.id, name: track.name, instrument: track.instrument }) }],
      };
    },
  );

  server.tool(
    'clear_track',
    'Remove all notes from a track',
    {
      trackId: z.string().describe('ID of the track to clear'),
    },
    async (args: { trackId: string }) => {
      state.clearTrack(args.trackId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId }) }],
      };
    },
  );

  server.tool(
    'delete_track',
    'Delete a track from the composition',
    {
      trackId: z.string().describe('ID of the track to delete'),
    },
    async (args: { trackId: string }) => {
      state.deleteTrack(args.trackId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId }) }],
      };
    },
  );

  server.tool(
    'mute_track',
    'Mute or unmute a track',
    {
      trackId: z.string().describe('ID of the track to mute/unmute'),
      muted: z.boolean().describe('True to mute, false to unmute'),
    },
    async (args: { trackId: string; muted: boolean }) => {
      state.muteTrack(args.trackId, args.muted);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId, muted: args.muted }) }],
      };
    },
  );

  server.tool(
    'set_track_volume',
    'Set the volume of a track (0.0 to 1.0)',
    {
      trackId: z.string().describe('ID of the track'),
      volume: z.number().min(0).max(1).describe('Volume level from 0.0 (silent) to 1.0 (full)'),
    },
    async (args: { trackId: string; volume: number }) => {
      state.setTrackVolume(args.trackId, args.volume);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId, volume: args.volume }) }],
      };
    },
  );

  server.tool(
    'set_track_expression',
    'Set expression parameters for a track: groove template (straight, jazz-swing, funk, rubato, push, drag), phrase shaping (auto-detect phrases and shape dynamics), and dynamic synthesis (velocity controls synth timbre).',
    {
      trackId: z.string().describe('ID of the track'),
      grooveTemplate: z.enum(['straight', 'jazz-swing', 'funk', 'rubato', 'push', 'drag']).optional()
        .describe('Groove template: straight, jazz-swing, funk, rubato, push, drag'),
      phraseShaping: z.boolean().optional()
        .describe('Auto-detect phrases and shape velocity arcs (default true)'),
      dynamicSynthesis: z.boolean().optional()
        .describe('Velocity controls synth timbre per-note for FM synths (default true)'),
    },
    async (args: {
      trackId: string;
      grooveTemplate?: GrooveTemplate;
      phraseShaping?: boolean;
      dynamicSynthesis?: boolean;
    }) => {
      try {
        const expression = state.setTrackExpression(args.trackId, {
          ...(args.grooveTemplate !== undefined ? { grooveTemplate: args.grooveTemplate } : {}),
          ...(args.phraseShaping !== undefined ? { phraseShaping: args.phraseShaping } : {}),
          ...(args.dynamicSynthesis !== undefined ? { dynamicSynthesis: args.dynamicSynthesis } : {}),
        });
        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              success: true,
              trackId: args.trackId,
              expression,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );
}
