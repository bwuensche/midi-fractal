import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';

export function registerVisualTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {
  server.tool(
    'set_track_avatar',
    'Set an SVG avatar for a track, making the agent visible as a sacred geometry mandala floating above the fractal. Use currentColor for strokes, 200x200 viewBox. Consider: Yantra (nested squares/circles) for piano, Lotus mandala (concentric petals) for strings, Concentric ripple rings for bass, Sri Yantra (interlocking triangles) for synth, Ring of geometric flames for drums.',
    {
      trackId: z.string().describe('ID of the track'),
      svgContent: z.string().max(10240).describe('Raw SVG markup (max ~10KB), use currentColor for strokes, 200x200 viewBox'),
      position: z.object({
        x: z.number().min(0).max(1),
        y: z.number().min(0).max(1),
      }).optional().describe('Normalized position {x, y} from 0-1; auto-positioned if omitted'),
      scale: z.number().min(0.1).max(3.0).default(1.0).describe('Scale factor (0.1 - 3.0)'),
      hueShift: z.number().min(0).max(360).optional().describe('Hue rotation in degrees (0-360); auto-set by instrument if omitted'),
      animation: z.enum(['breathe', 'orbit', 'float', 'spin', 'none']).default('breathe').describe('Animation style'),
    },
    async (args: {
      trackId: string;
      svgContent: string;
      position?: { x: number; y: number };
      scale: number;
      hueShift?: number;
      animation: 'breathe' | 'orbit' | 'float' | 'spin' | 'none';
    }) => {
      state.setTrackAvatar(args.trackId, {
        svgContent: args.svgContent,
        position: args.position as { x: number; y: number },
        scale: args.scale,
        hueShift: args.hueShift as number,
        animation: args.animation,
      });
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId }) }],
      };
    },
  );

  server.tool(
    'set_fractal_influence',
    'Set how a track influences the fractal mathematics when its notes play. This creates a deeper connection between the agent\'s music and the visual reality.',
    {
      trackId: z.string().describe('ID of the track'),
      juliaCOffset: z.tuple([z.number(), z.number()]).default([0, 0]).describe('Offset added to Julia C parameter when playing'),
      colorShiftOffset: z.number().default(0).describe('Color shift offset'),
      zoomFactor: z.number().min(0.8).max(1.2).default(1.0).describe('Zoom multiplier (0.8 - 1.2)'),
      intensity: z.number().min(0).max(1).default(0.5).describe('Effect intensity (0 - 1)'),
    },
    async (args: {
      trackId: string;
      juliaCOffset: [number, number];
      colorShiftOffset: number;
      zoomFactor: number;
      intensity: number;
    }) => {
      state.setFractalInfluence(args.trackId, {
        juliaCOffset: args.juliaCOffset,
        colorShiftOffset: args.colorShiftOffset,
        zoomFactor: args.zoomFactor,
        intensity: args.intensity,
      });
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId }) }],
      };
    },
  );

  server.tool(
    'remove_track_avatar',
    'Remove the visual identity (avatar and fractal influence) from a track',
    {
      trackId: z.string().describe('ID of the track'),
    },
    async (args: { trackId: string }) => {
      state.removeTrackAvatar(args.trackId);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId }) }],
      };
    },
  );
}
