/**
 * Tests for WebSocket client message Zod validation.
 *
 * Validates all 22 ClientMessage types and rejects malformed input.
 */
import { describe, it, expect } from 'vitest';
import { validateClientMessage } from './ws-validation.js';

// ── Valid Messages (22 tests — one per type) ─────────────────

describe('validateClientMessage — valid messages', () => {
  it('accepts save_composition', () => {
    const msg = validateClientMessage({ type: 'save_composition', name: 'my-song' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('save_composition');
  });

  it('accepts load_composition', () => {
    const msg = validateClientMessage({ type: 'load_composition', name: 'my-song' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('load_composition');
  });

  it('accepts delete_composition', () => {
    const msg = validateClientMessage({ type: 'delete_composition', name: 'my-song' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('delete_composition');
  });

  it('accepts list_compositions', () => {
    const msg = validateClientMessage({ type: 'list_compositions' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('list_compositions');
  });

  it('accepts mute_track', () => {
    const msg = validateClientMessage({ type: 'mute_track', trackId: 'abc', muted: true });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('mute_track');
  });

  it('accepts set_track_volume', () => {
    const msg = validateClientMessage({ type: 'set_track_volume', trackId: 'abc', volume: 0.5 });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('set_track_volume');
  });

  it('accepts create_track', () => {
    const msg = validateClientMessage({ type: 'create_track', name: 'Lead', instrument: 'piano' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('create_track');
  });

  it('accepts delete_track', () => {
    const msg = validateClientMessage({ type: 'delete_track', trackId: 'abc' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('delete_track');
  });

  it('accepts rename_track', () => {
    const msg = validateClientMessage({ type: 'rename_track', trackId: 'abc', name: 'New Name' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('rename_track');
  });

  it('accepts change_instrument', () => {
    const msg = validateClientMessage({ type: 'change_instrument', trackId: 'abc', instrument: 'drums' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('change_instrument');
  });

  it('accepts set_tempo', () => {
    const msg = validateClientMessage({ type: 'set_tempo', bpm: 120 });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('set_tempo');
  });

  it('accepts set_key', () => {
    const msg = validateClientMessage({ type: 'set_key', root: 'C', mode: 'major' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('set_key');
  });

  it('accepts set_time_signature', () => {
    const msg = validateClientMessage({ type: 'set_time_signature', numerator: 4, denominator: 4 });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('set_time_signature');
  });

  it('accepts clear_track', () => {
    const msg = validateClientMessage({ type: 'clear_track', trackId: 'abc' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('clear_track');
  });

  it('accepts add_notes with valid notes array', () => {
    const msg = validateClientMessage({
      type: 'add_notes',
      trackId: 'abc',
      notes: [{ pitch: 60, startBeat: 1, duration: 0.5, velocity: 80 }],
    });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('add_notes');
  });

  it('accepts delete_notes', () => {
    const msg = validateClientMessage({ type: 'delete_notes', trackId: 'abc', startBeat: 1, endBeat: 5 });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('delete_notes');
  });

  it('accepts add_section', () => {
    const msg = validateClientMessage({
      type: 'add_section',
      section: { name: 'Verse 1', type: 'verse', startBeat: 1, endBeat: 17, energyLevel: 0.5 },
    });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('add_section');
  });

  it('accepts remove_section', () => {
    const msg = validateClientMessage({ type: 'remove_section', sectionId: 'sec-1' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('remove_section');
  });

  it('accepts new_composition', () => {
    const msg = validateClientMessage({ type: 'new_composition' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('new_composition');
  });

  it('accepts set_title', () => {
    const msg = validateClientMessage({ type: 'set_title', title: 'My Song' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('set_title');
  });

  it('accepts set_theme', () => {
    const msg = validateClientMessage({ type: 'set_theme', themeId: 'cosmic' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('set_theme');
  });

  it('accepts set_visualization_mode', () => {
    const msg = validateClientMessage({ type: 'set_visualization_mode', mode: 'julia' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('set_visualization_mode');
  });
});

// ── Valid edge cases ─────────────────────────────────────────

describe('validateClientMessage — boundary values', () => {
  it('accepts tempo at minimum (20)', () => {
    const msg = validateClientMessage({ type: 'set_tempo', bpm: 20 });
    expect(msg).not.toBeNull();
  });

  it('accepts tempo at maximum (300)', () => {
    const msg = validateClientMessage({ type: 'set_tempo', bpm: 300 });
    expect(msg).not.toBeNull();
  });

  it('accepts pitch at 0', () => {
    const msg = validateClientMessage({
      type: 'add_notes',
      trackId: 'abc',
      notes: [{ pitch: 0, startBeat: 1, duration: 0.5, velocity: 80 }],
    });
    expect(msg).not.toBeNull();
  });

  it('accepts pitch at 127', () => {
    const msg = validateClientMessage({
      type: 'add_notes',
      trackId: 'abc',
      notes: [{ pitch: 127, startBeat: 1, duration: 0.5, velocity: 80 }],
    });
    expect(msg).not.toBeNull();
  });

  it('accepts volume at 0', () => {
    const msg = validateClientMessage({ type: 'set_track_volume', trackId: 'abc', volume: 0 });
    expect(msg).not.toBeNull();
  });

  it('accepts volume at 1', () => {
    const msg = validateClientMessage({ type: 'set_track_volume', trackId: 'abc', volume: 1 });
    expect(msg).not.toBeNull();
  });

  it('accepts section with optional visual overrides', () => {
    const msg = validateClientMessage({
      type: 'add_section',
      section: {
        name: 'Drop',
        type: 'drop',
        startBeat: 33,
        endBeat: 49,
        energyLevel: 1.0,
        visualMode: 'reaction-diffusion',
        visualTheme: 'neon-electric',
        transitionIn: 'flash-white',
      },
    });
    expect(msg).not.toBeNull();
  });

  it('accepts notes with articulation', () => {
    const msg = validateClientMessage({
      type: 'add_notes',
      trackId: 'abc',
      notes: [{ pitch: 60, startBeat: 1, duration: 0.5, velocity: 80, articulation: 'staccato' }],
    });
    expect(msg).not.toBeNull();
  });
});

// ── Invalid Messages (~18 tests) ────────────────────────────

describe('validateClientMessage — invalid messages', () => {
  it('rejects null input', () => {
    expect(validateClientMessage(null)).toBeNull();
  });

  it('rejects non-object input (string)', () => {
    expect(validateClientMessage('hello')).toBeNull();
  });

  it('rejects non-object input (number)', () => {
    expect(validateClientMessage(42)).toBeNull();
  });

  it('rejects missing type field', () => {
    expect(validateClientMessage({ name: 'test' })).toBeNull();
  });

  it('rejects unknown type', () => {
    expect(validateClientMessage({ type: 'hack_server' })).toBeNull();
  });

  it('rejects wrong field types (bpm as string)', () => {
    expect(validateClientMessage({ type: 'set_tempo', bpm: 'fast' })).toBeNull();
  });

  it('rejects tempo above 300', () => {
    expect(validateClientMessage({ type: 'set_tempo', bpm: 301 })).toBeNull();
  });

  it('rejects tempo below 20', () => {
    expect(validateClientMessage({ type: 'set_tempo', bpm: 19 })).toBeNull();
  });

  it('rejects pitch above 127', () => {
    expect(validateClientMessage({
      type: 'add_notes',
      trackId: 'abc',
      notes: [{ pitch: 128, startBeat: 1, duration: 0.5, velocity: 80 }],
    })).toBeNull();
  });

  it('rejects pitch below 0', () => {
    expect(validateClientMessage({
      type: 'add_notes',
      trackId: 'abc',
      notes: [{ pitch: -1, startBeat: 1, duration: 0.5, velocity: 80 }],
    })).toBeNull();
  });

  it('rejects volume above 1', () => {
    expect(validateClientMessage({ type: 'set_track_volume', trackId: 'abc', volume: 1.5 })).toBeNull();
  });

  it('rejects volume below 0', () => {
    expect(validateClientMessage({ type: 'set_track_volume', trackId: 'abc', volume: -0.1 })).toBeNull();
  });

  it('rejects oversized strings (name >500 chars)', () => {
    const longName = 'a'.repeat(501);
    expect(validateClientMessage({ type: 'save_composition', name: longName })).toBeNull();
  });

  it('rejects oversized notes array (>5000 elements)', () => {
    const notes = Array.from({ length: 5001 }, () => ({ pitch: 60, startBeat: 1, duration: 0.5, velocity: 80 }));
    expect(validateClientMessage({ type: 'add_notes', trackId: 'abc', notes })).toBeNull();
  });

  it('rejects missing required fields (mute_track without trackId)', () => {
    expect(validateClientMessage({ type: 'mute_track', muted: true })).toBeNull();
  });

  it('rejects missing required fields (add_notes without notes)', () => {
    expect(validateClientMessage({ type: 'add_notes', trackId: 'abc' })).toBeNull();
  });

  it('rejects invalid instrument enum', () => {
    expect(validateClientMessage({ type: 'create_track', name: 'Test', instrument: 'theremin' })).toBeNull();
  });

  it('rejects invalid visualization mode enum', () => {
    expect(validateClientMessage({ type: 'set_visualization_mode', mode: 'psychedelic' })).toBeNull();
  });

  it('rejects invalid section type enum', () => {
    expect(validateClientMessage({
      type: 'add_section',
      section: { name: 'X', type: 'interlude', startBeat: 1, endBeat: 5, energyLevel: 0.5 },
    })).toBeNull();
  });

  it('rejects negative beats', () => {
    expect(validateClientMessage({
      type: 'delete_notes',
      trackId: 'abc',
      startBeat: -1,
      endBeat: 5,
    })).toBeNull();
  });

  it('rejects zero-duration notes (below minimum 0.01)', () => {
    expect(validateClientMessage({
      type: 'add_notes',
      trackId: 'abc',
      notes: [{ pitch: 60, startBeat: 1, duration: 0, velocity: 80 }],
    })).toBeNull();
  });
});
