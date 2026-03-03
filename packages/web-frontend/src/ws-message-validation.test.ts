import { describe, it, expect } from 'vitest';
import { validateWSMessage, validateCompositionStructure } from './ws-message-validation';

const validComposition = {
  metadata: { tempo: 120, title: 'Test', key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
  tracks: [],
};

describe('validateWSMessage', () => {
  // ── Valid messages ──

  it('accepts state_update with valid composition', () => {
    const msg = validateWSMessage({ type: 'state_update', composition: validComposition });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('state_update');
  });

  it('accepts playback_command with play', () => {
    const msg = validateWSMessage({ type: 'playback_command', command: 'play' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('playback_command');
  });

  it('accepts playback_command with stop', () => {
    const msg = validateWSMessage({ type: 'playback_command', command: 'stop' });
    expect(msg).not.toBeNull();
  });

  it('accepts playback_command with pause', () => {
    const msg = validateWSMessage({ type: 'playback_command', command: 'pause' });
    expect(msg).not.toBeNull();
  });

  it('accepts beat_position with valid beat number', () => {
    const msg = validateWSMessage({ type: 'beat_position', beat: 4.5 });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('beat_position');
  });

  it('accepts composition_list with array', () => {
    const msg = validateWSMessage({ type: 'composition_list', compositions: [{ name: 'a' }] });
    expect(msg).not.toBeNull();
  });

  it('accepts agent_visuals_update with visuals object', () => {
    const msg = validateWSMessage({ type: 'agent_visuals_update', visuals: { avatars: [], fractalInfluences: [] } });
    expect(msg).not.toBeNull();
  });

  it('accepts theme_update with string themeId', () => {
    const msg = validateWSMessage({ type: 'theme_update', themeId: 'cosmic' });
    expect(msg).not.toBeNull();
  });

  it('accepts visualization_mode with string mode', () => {
    const msg = validateWSMessage({ type: 'visualization_mode', mode: 'julia' });
    expect(msg).not.toBeNull();
  });

  it('accepts blueprint_update with object blueprint', () => {
    const msg = validateWSMessage({ type: 'blueprint_update', blueprint: { id: 'bp1' } });
    expect(msg).not.toBeNull();
  });

  it('accepts camera_path_update with null cameraPath', () => {
    const msg = validateWSMessage({ type: 'camera_path_update', cameraPath: null });
    expect(msg).not.toBeNull();
  });

  it('accepts camera_path_update with object cameraPath', () => {
    const msg = validateWSMessage({ type: 'camera_path_update', cameraPath: { id: 'cp1', keyframes: [] } });
    expect(msg).not.toBeNull();
  });

  it('accepts layer_setup_update with null layerSetup', () => {
    const msg = validateWSMessage({ type: 'layer_setup_update', layerSetup: null });
    expect(msg).not.toBeNull();
  });

  it('accepts transition_trigger with string transitionType', () => {
    const msg = validateWSMessage({ type: 'transition_trigger', transitionType: 'flash-white' });
    expect(msg).not.toBeNull();
  });

  // ── Invalid messages ──

  it('rejects null', () => {
    expect(validateWSMessage(null)).toBeNull();
  });

  it('rejects non-object string', () => {
    expect(validateWSMessage('hello')).toBeNull();
  });

  it('rejects non-object number', () => {
    expect(validateWSMessage(42)).toBeNull();
  });

  it('rejects missing type field', () => {
    expect(validateWSMessage({ data: 'foo' })).toBeNull();
  });

  it('rejects unknown type field', () => {
    expect(validateWSMessage({ type: 'hacked_payload' })).toBeNull();
  });

  it('rejects state_update with missing composition', () => {
    expect(validateWSMessage({ type: 'state_update' })).toBeNull();
  });

  it('rejects state_update with non-object composition', () => {
    expect(validateWSMessage({ type: 'state_update', composition: 'string' })).toBeNull();
  });

  it('rejects state_update with missing metadata', () => {
    expect(validateWSMessage({ type: 'state_update', composition: { tracks: [] } })).toBeNull();
  });

  it('rejects state_update with non-array tracks', () => {
    expect(validateWSMessage({
      type: 'state_update',
      composition: { metadata: { tempo: 120 }, tracks: 'not-array' },
    })).toBeNull();
  });

  it('rejects state_update with non-numeric tempo', () => {
    expect(validateWSMessage({
      type: 'state_update',
      composition: { metadata: { tempo: 'fast' }, tracks: [] },
    })).toBeNull();
  });

  it('rejects playback_command with invalid command', () => {
    expect(validateWSMessage({ type: 'playback_command', command: 'rewind' })).toBeNull();
  });

  it('rejects beat_position with NaN', () => {
    expect(validateWSMessage({ type: 'beat_position', beat: NaN })).toBeNull();
  });

  it('rejects beat_position with Infinity', () => {
    expect(validateWSMessage({ type: 'beat_position', beat: Infinity })).toBeNull();
  });
});

describe('validateCompositionStructure', () => {
  it('rejects null', () => {
    expect(validateCompositionStructure(null)).toBe(false);
  });

  it('rejects missing metadata', () => {
    expect(validateCompositionStructure({ tracks: [] })).toBe(false);
  });

  it('rejects non-array tracks', () => {
    expect(validateCompositionStructure({ metadata: { tempo: 120 }, tracks: {} })).toBe(false);
  });

  it('rejects non-numeric tempo', () => {
    expect(validateCompositionStructure({ metadata: { tempo: 'fast' }, tracks: [] })).toBe(false);
  });

  it('accepts valid minimal composition', () => {
    expect(validateCompositionStructure(validComposition)).toBe(true);
  });
});
