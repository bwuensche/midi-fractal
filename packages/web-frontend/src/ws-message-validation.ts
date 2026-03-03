import type { WSMessage } from './types';

/** Known server -> client message types */
const KNOWN_WS_TYPES = new Set([
  'state_update',
  'playback_command',
  'beat_position',
  'composition_list',
  'agent_visuals_update',
  'theme_update',
  'visualization_mode',
  'blueprint_update',
  'camera_path_update',
  'layer_setup_update',
  'transition_trigger',
]);

/**
 * Validate a parsed WebSocket message against known types and per-type structure.
 * Returns null for invalid messages instead of throwing.
 */
export function validateWSMessage(data: unknown): WSMessage | null {
  if (!data || typeof data !== 'object') return null;
  const msg = data as Record<string, unknown>;
  if (typeof msg.type !== 'string' || !KNOWN_WS_TYPES.has(msg.type)) return null;

  switch (msg.type) {
    case 'state_update':
      if (!msg.composition || typeof msg.composition !== 'object') return null;
      if (!validateCompositionStructure(msg.composition)) return null;
      break;
    case 'playback_command':
      if (msg.command !== 'play' && msg.command !== 'stop' && msg.command !== 'pause') return null;
      break;
    case 'beat_position':
      if (typeof msg.beat !== 'number' || !Number.isFinite(msg.beat)) return null;
      break;
    case 'composition_list':
      if (!Array.isArray(msg.compositions)) return null;
      break;
    case 'agent_visuals_update':
      if (!msg.visuals || typeof msg.visuals !== 'object') return null;
      break;
    case 'theme_update':
      if (typeof msg.themeId !== 'string') return null;
      break;
    case 'visualization_mode':
      if (typeof msg.mode !== 'string') return null;
      break;
    case 'blueprint_update':
      if (!msg.blueprint || typeof msg.blueprint !== 'object') return null;
      break;
    case 'camera_path_update':
      if (msg.cameraPath !== null && (typeof msg.cameraPath !== 'object' || !msg.cameraPath)) return null;
      break;
    case 'layer_setup_update':
      if (msg.layerSetup !== null && (typeof msg.layerSetup !== 'object' || !msg.layerSetup)) return null;
      break;
    case 'transition_trigger':
      if (typeof msg.transitionType !== 'string') return null;
      break;
  }

  return msg as unknown as WSMessage;
}

/** Validate minimal composition structure: metadata with numeric tempo and tracks array */
export function validateCompositionStructure(comp: unknown): boolean {
  if (!comp || typeof comp !== 'object') return false;
  const c = comp as Record<string, unknown>;
  if (!c.metadata || typeof c.metadata !== 'object') return false;
  const meta = c.metadata as Record<string, unknown>;
  if (typeof meta.tempo !== 'number' || !Number.isFinite(meta.tempo)) return false;
  if (!Array.isArray(c.tracks)) return false;
  return true;
}
