import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { AVATAR_PRESETS, VISUAL_THEMES } from '@midi-fractal/shared';
import type { VisualizationType } from '@midi-fractal/shared';

export function registerVisualTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {
  server.tool(
    'set_track_avatar',
    'Set an SVG avatar for a track, making the agent visible as a sacred geometry mandala floating above the fractal. Use a preset name (e.g., "yantra", "lotus-mandala") or provide custom SVG with currentColor strokes and 200x200 viewBox. Use list_avatar_presets to see all available presets.',
    {
      trackId: z.string().describe('ID of the track'),
      preset: z.string().optional().describe(
        'Name of a preset avatar (e.g., "yantra", "lotus-mandala", "sri-yantra"). ' +
        'If provided, svgContent is optional. Use list_avatar_presets to see all options.',
      ),
      svgContent: z.string().max(10240).optional().describe('Raw SVG markup (max ~10KB), use currentColor for strokes, 200x200 viewBox. Required if no preset is given.'),
      position: z.object({
        x: z.number().min(0).max(1),
        y: z.number().min(0).max(1),
      }).optional().describe('Normalized position {x, y} from 0-1; auto-positioned if omitted'),
      scale: z.number().min(0.1).max(3.0).default(1.0).describe('Scale factor (0.1 - 3.0)'),
      hueShift: z.number().min(0).max(360).optional().describe('Hue rotation in degrees (0-360); auto-set by instrument if omitted'),
      animation: z.enum(['breathe', 'orbit', 'float', 'spin', 'pulse', 'ripple', 'none']).optional().describe('Animation style; defaults to preset suggestion or "breathe"'),
    },
    async (args: {
      trackId: string;
      preset?: string;
      svgContent?: string;
      position?: { x: number; y: number };
      scale: number;
      hueShift?: number;
      animation?: 'breathe' | 'orbit' | 'float' | 'spin' | 'pulse' | 'ripple' | 'none';
    }) => {
      let svg = args.svgContent;
      let animation = args.animation ?? 'breathe';

      if (args.preset) {
        const presetData = AVATAR_PRESETS.get(args.preset);
        if (!presetData) {
          return {
            isError: true,
            content: [{ type: 'text' as const, text: JSON.stringify({ error: `Unknown preset "${args.preset}". Use list_avatar_presets to see available options.` }) }],
          };
        }
        svg = svg ?? presetData.svgContent;
        if (!args.animation) {
          animation = presetData.suggestedAnimation;
        }
      }

      if (!svg) {
        return {
          isError: true,
          content: [{ type: 'text' as const, text: JSON.stringify({ error: 'Either "preset" or "svgContent" must be provided.' }) }],
        };
      }

      state.setTrackAvatar(args.trackId, {
        svgContent: svg,
        position: args.position as { x: number; y: number },
        scale: args.scale,
        hueShift: args.hueShift as number,
        animation,
      });
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, trackId: args.trackId, preset: args.preset ?? null }) }],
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

  server.tool(
    'list_avatar_presets',
    'List all available avatar presets with their categories and suggested instruments',
    {},
    async () => {
      const presets = Array.from(AVATAR_PRESETS.values()).map(p => ({
        id: p.id,
        name: p.name,
        category: p.category,
        description: p.description,
        suggestedAnimation: p.suggestedAnimation,
        suggestedInstruments: p.suggestedInstruments,
      }));
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(presets, null, 2) }],
      };
    },
  );

  server.tool(
    'set_visual_theme',
    'Set the fractal color theme. Use "auto" for automatic selection based on composition.',
    {
      theme: z.string().describe('Theme ID (e.g., "cosmic", "neon-electric", "warm-jazz") or "auto" for automatic'),
    },
    async (args: { theme: string }) => {
      if (args.theme !== 'auto' && !VISUAL_THEMES.has(args.theme)) {
        return {
          content: [{ type: 'text' as const, text: `Unknown theme: "${args.theme}". Use list_visual_themes to see available themes.` }],
          isError: true,
        };
      }
      state.setTheme(args.theme);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, theme: args.theme }) }],
      };
    },
  );

  server.tool(
    'list_visual_themes',
    'List all available visual themes for the fractal renderer',
    {},
    async () => {
      const themes = Array.from(VISUAL_THEMES.values()).map(t => ({
        id: t.id,
        name: t.name,
        description: t.description,
        suggestedGenres: t.suggestedGenres,
        suggestedInstruments: t.suggestedInstruments,
        suggestedModes: t.suggestedModes,
        tempoRange: t.tempoRange,
      }));
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(themes, null, 2) }],
      };
    },
  );

  server.tool(
    'set_visualization_mode',
    'Set the visualization rendering mode. Each mode creates a distinct visual aesthetic that responds to music.',
    {
      mode: z.enum(['julia', 'mandelbrot', 'domain-warp', 'voronoi', 'flow-field', 'kaleidoscope', 'reaction-diffusion', 'constellation', 'eq-landscape'])
        .describe('Visualization mode'),
    },
    async (args: { mode: string }) => {
      state.setVisualizationMode(args.mode as VisualizationType);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ success: true, mode: args.mode }) }],
      };
    },
  );

  server.tool(
    'list_visualization_modes',
    'List all available visualization rendering modes with descriptions',
    {},
    async () => {
      const modes = [
        { id: 'julia', name: 'Julia Set', description: 'Classic Julia set fractal with smooth orbits', category: 'fractal' },
        { id: 'mandelbrot', name: 'Mandelbrot Set', description: 'Classic Mandelbrot fractal', category: 'fractal' },
        { id: 'domain-warp', name: 'Domain Warp', description: 'Flowing aurora/watercolor effect using layered noise warping', category: 'generative' },
        { id: 'voronoi', name: 'Voronoi', description: 'Stained glass cellular pattern with animated cell centers', category: 'generative' },
        { id: 'flow-field', name: 'Flow Field', description: 'Wind-map streamlines using curl noise, Starry Night aesthetic', category: 'generative' },
        { id: 'kaleidoscope', name: 'Kaleidoscope', description: 'Radial mandala symmetry with noise-warped texture', category: 'generative' },
        { id: 'reaction-diffusion', name: 'Reaction-Diffusion', description: 'Living organic patterns via Gray-Scott simulation', category: 'simulation' },
        { id: 'constellation', name: 'Constellation', description: 'Night sky with stars forming luminous constellations that evolve with music', category: 'generative' },
        { id: 'eq-landscape', name: 'EQ Landscape', description: 'Synthwave mountain range where terrain height tracks frequency bands', category: 'generative' },
      ];
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(modes, null, 2) }],
      };
    },
  );
}
