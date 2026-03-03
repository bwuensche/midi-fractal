import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CameraPath, CameraPathStyle } from '@midi-fractal/shared';
import { generateCameraPath } from '@midi-fractal/shared';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { MAX_BEAT, MAX_ARRAY } from './validation-constants.js';

const interpolationEnum = z.enum(['linear', 'exponential', 'step', 'smooth']);

const visualModeEnum = z.enum([
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
]);

const blendModeEnum = z.enum([
  'additive', 'multiply', 'screen', 'overlay', 'soft-light',
]);

export function registerCameraTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {

  // ── 1. set_camera_path ──────────────────────────────────────

  server.tool(
    'set_camera_path',
    'Define a camera journey with keyframes that control center position and zoom over time. Supports loop modes and audio-reactive modulation for bass sway, spectral drift, and beat-synced zoom pulses.',
    {
      keyframes: z.array(z.object({
        beat: z.number().positive().max(MAX_BEAT).describe('Beat position for this keyframe (1-based)'),
        center: z.tuple([z.number(), z.number()]).describe('Fractal plane center [x, y]'),
        zoom: z.number().positive().describe('Zoom level (smaller = more zoomed in)'),
        curve: interpolationEnum.describe('Interpolation curve to this keyframe'),
      })).min(1).max(MAX_ARRAY).describe('Camera keyframes defining the journey path'),
      loopMode: z.enum(['none', 'loop', 'pingpong']).optional()
        .describe('How the path behaves after the last keyframe (default: none)'),
      audioModulation: z.object({
        bassSway: z.number().min(0).max(1).describe('Bass energy lateral sway amount (0-1)'),
        centroidDrift: z.number().min(0).max(1).describe('Spectral centroid perpendicular drift (0-1)'),
        beatPulseZoom: z.number().min(0).max(1).describe('Zoom pulse on detected beats (0-1)'),
      }).optional().describe('Audio-reactive modulation applied on top of keyframe path'),
    },
    async (args) => {
      const cameraPath: CameraPath = {
        id: crypto.randomUUID(),
        keyframes: args.keyframes,
        loopMode: args.loopMode,
        audioModulation: args.audioModulation,
      };

      state.setCameraPath(cameraPath);

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            id: cameraPath.id,
            keyframeCount: cameraPath.keyframes.length,
            loopMode: cameraPath.loopMode ?? 'none',
            audioModulation: cameraPath.audioModulation ? 'enabled' : 'disabled',
            beatRange: `${cameraPath.keyframes[0].beat}-${cameraPath.keyframes[cameraPath.keyframes.length - 1].beat}`,
          }),
        }],
      };
    },
  );

  // ── 2. clear_camera_path ──────────────────────────────────────

  server.tool(
    'clear_camera_path',
    'Remove the camera path and return to composition-driven camera behavior.',
    {},
    async () => {
      state.clearCameraPath();
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({ status: 'Camera path cleared' }),
        }],
      };
    },
  );

  // ── 3. auto_camera_path ──────────────────────────────────────

  server.tool(
    'auto_camera_path',
    'Auto-generate a camera path from the composition sections and energy curve. Styles: deep-dive (zoom into a landmark at peak energy), panoramic (sweep across the fractal plane), orbit (circular path with energy-driven radius), zoom-breathe (zoom in/out per section), static (fixed position).',
    {
      style: z.enum(['deep-dive', 'panoramic', 'orbit', 'zoom-breathe', 'static'])
        .describe('Camera movement style'),
    },
    async (args) => {
      const sections = state.getSections();
      const blueprint = state.getBlueprint();
      const energyCurve = blueprint?.energyCurve ?? [];

      // Compute total beats from sections or composition
      const composition = state.getComposition();
      const hasNotes = composition.tracks.some(t => t.notes.length > 0);

      if (sections.length === 0 && !hasNotes) {
        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({ error: 'Cannot auto-generate camera path: composition has no sections and no notes. Add sections or notes first.' }),
          }],
          isError: true,
        };
      }

      let totalBeats = 64; // default
      if (sections.length > 0) {
        totalBeats = Math.max(...sections.map(s => s.endBeat));
      } else {
        // Estimate from notes
        for (const track of composition.tracks) {
          for (const note of track.notes) {
            totalBeats = Math.max(totalBeats, note.startBeat + note.duration);
          }
        }
      }

      const cameraPath = generateCameraPath(
        args.style as CameraPathStyle,
        sections,
        energyCurve,
        totalBeats,
      );

      state.setCameraPath(cameraPath);

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            id: cameraPath.id,
            style: args.style,
            keyframeCount: cameraPath.keyframes.length,
            loopMode: cameraPath.loopMode ?? 'none',
            audioModulation: cameraPath.audioModulation ? 'enabled' : 'disabled',
            totalBeats,
          }),
        }],
      };
    },
  );

  // ── 4. set_layer_setup ──────────────────────────────────────

  server.tool(
    'set_layer_setup',
    'Configure dual-layer fractal compositing. Two visualization modes are rendered simultaneously and blended together. Each layer has its own mode, opacity, and blend mode.',
    {
      layers: z.tuple([
        z.object({
          mode: visualModeEnum.describe('Visualization mode for layer 1'),
          opacity: z.number().min(0).max(1).describe('Layer opacity (0-1)'),
          blendMode: blendModeEnum.describe('How this layer blends with the other'),
        }),
        z.object({
          mode: visualModeEnum.describe('Visualization mode for layer 2'),
          opacity: z.number().min(0).max(1).describe('Layer opacity (0-1)'),
          blendMode: blendModeEnum.describe('How this layer blends with the other'),
        }),
      ]).describe('Two layer configurations'),
      transitionBeats: z.number().positive().optional()
        .describe('Beats for crossfade transition when layer setup changes'),
    },
    async (args) => {
      state.setLayerSetup({
        layers: args.layers,
        transitionBeats: args.transitionBeats,
      });

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            layer1: { mode: args.layers[0].mode, opacity: args.layers[0].opacity, blendMode: args.layers[0].blendMode },
            layer2: { mode: args.layers[1].mode, opacity: args.layers[1].opacity, blendMode: args.layers[1].blendMode },
            transitionBeats: args.transitionBeats ?? 'none',
          }),
        }],
      };
    },
  );

  // ── 5. clear_layer_setup ──────────────────────────────────────

  server.tool(
    'clear_layer_setup',
    'Return to single-layer rendering mode, removing dual-layer compositing.',
    {},
    async () => {
      state.clearLayerSetup();
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({ status: 'Layer setup cleared, single-layer mode restored' }),
        }],
      };
    },
  );

  // ── 6. list_blend_modes ──────────────────────────────────────

  server.tool(
    'list_blend_modes',
    'List all available blend modes for dual-layer compositing.',
    {},
    async () => {
      const modes = ['additive', 'multiply', 'screen', 'overlay', 'soft-light'];
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            blendModes: modes,
            descriptions: {
              additive: 'Colors are added together — bright, glowing result',
              multiply: 'Colors are multiplied — darker, richer result',
              screen: 'Inverse multiply — lighter, airy result',
              overlay: 'Combines multiply and screen based on brightness',
              'soft-light': 'Subtle, gentle blend similar to diffused light',
            },
          }),
        }],
      };
    },
  );
}
