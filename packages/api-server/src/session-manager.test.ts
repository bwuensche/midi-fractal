import { describe, it, expect } from 'vitest';
import { validateMessage } from './session-manager.js';

// ── Valid Messages ──────────────────────────────────────────────

describe('validateMessage — valid messages', () => {
  it('accepts create_session with name and composition', () => {
    const msg = validateMessage({ type: 'create_session', name: 'Alice', composition: { tracks: [] } });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('create_session');
  });

  it('accepts join_session with sessionId and name', () => {
    const msg = validateMessage({ type: 'join_session', sessionId: 'ABC123', name: 'Bob' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('join_session');
  });

  it('accepts leave_session with no extra fields', () => {
    const msg = validateMessage({ type: 'leave_session' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('leave_session');
  });

  it('accepts lock_track with trackId', () => {
    const msg = validateMessage({ type: 'lock_track', trackId: 'track-1' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('lock_track');
  });

  it('accepts unlock_track with trackId', () => {
    const msg = validateMessage({ type: 'unlock_track', trackId: 'track-1' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('unlock_track');
  });

  it('accepts edit_track with trackId and changes', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'track-1', changes: { volume: 0.5 } });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('edit_track');
  });

  it('accepts cursor_update with beat number', () => {
    const msg = validateMessage({ type: 'cursor_update', beat: 4.5, trackId: null });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('cursor_update');
  });

  it('accepts chat_message with text', () => {
    const msg = validateMessage({ type: 'chat_message', text: 'hello everyone' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('chat_message');
  });

  it('accepts transport_command play', () => {
    const msg = validateMessage({ type: 'transport_command', command: 'play' });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('transport_command');
  });

  it('accepts transport_command pause', () => {
    const msg = validateMessage({ type: 'transport_command', command: 'pause' });
    expect(msg).not.toBeNull();
  });

  it('accepts transport_command stop', () => {
    const msg = validateMessage({ type: 'transport_command', command: 'stop' });
    expect(msg).not.toBeNull();
  });
});

// ── Missing type field ──────────────────────────────────────────

describe('validateMessage — missing type field', () => {
  it('rejects null', () => {
    expect(validateMessage(null)).toBeNull();
  });

  it('rejects undefined', () => {
    expect(validateMessage(undefined)).toBeNull();
  });

  it('rejects non-object', () => {
    expect(validateMessage('hello')).toBeNull();
    expect(validateMessage(42)).toBeNull();
    expect(validateMessage(true)).toBeNull();
  });

  it('rejects object with no type field', () => {
    expect(validateMessage({ name: 'Alice' })).toBeNull();
  });

  it('rejects empty object', () => {
    expect(validateMessage({})).toBeNull();
  });
});

// ── Unknown type ────────────────────────────────────────────────

describe('validateMessage — unknown type', () => {
  it('rejects unknown message types', () => {
    expect(validateMessage({ type: 'unknown_action' })).toBeNull();
  });

  it('rejects type with extra whitespace', () => {
    expect(validateMessage({ type: ' create_session ', name: 'A', composition: {} })).toBeNull();
  });
});

// ── Wrong field types ───────────────────────────────────────────

describe('validateMessage — wrong field types', () => {
  it('rejects create_session with numeric name', () => {
    expect(validateMessage({ type: 'create_session', name: 123, composition: {} })).toBeNull();
  });

  it('rejects create_session with null composition', () => {
    expect(validateMessage({ type: 'create_session', name: 'A', composition: null })).toBeNull();
  });

  it('rejects create_session with missing composition', () => {
    expect(validateMessage({ type: 'create_session', name: 'A' })).toBeNull();
  });

  it('rejects join_session with numeric sessionId', () => {
    expect(validateMessage({ type: 'join_session', sessionId: 123, name: 'A' })).toBeNull();
  });

  it('rejects join_session with missing name', () => {
    expect(validateMessage({ type: 'join_session', sessionId: 'ABC' })).toBeNull();
  });

  it('rejects lock_track with missing trackId', () => {
    expect(validateMessage({ type: 'lock_track' })).toBeNull();
  });

  it('rejects lock_track with numeric trackId', () => {
    expect(validateMessage({ type: 'lock_track', trackId: 42 })).toBeNull();
  });

  it('rejects unlock_track with missing trackId', () => {
    expect(validateMessage({ type: 'unlock_track' })).toBeNull();
  });

  it('rejects edit_track with missing changes', () => {
    expect(validateMessage({ type: 'edit_track', trackId: 'a' })).toBeNull();
  });

  it('rejects edit_track with null changes', () => {
    expect(validateMessage({ type: 'edit_track', trackId: 'a', changes: null })).toBeNull();
  });

  it('rejects edit_track with missing trackId', () => {
    expect(validateMessage({ type: 'edit_track', changes: {} })).toBeNull();
  });

  it('rejects cursor_update with string beat', () => {
    expect(validateMessage({ type: 'cursor_update', beat: 'four' })).toBeNull();
  });

  it('rejects cursor_update with missing beat', () => {
    expect(validateMessage({ type: 'cursor_update' })).toBeNull();
  });

  it('rejects chat_message with missing text', () => {
    expect(validateMessage({ type: 'chat_message' })).toBeNull();
  });

  it('rejects chat_message with numeric text', () => {
    expect(validateMessage({ type: 'chat_message', text: 42 })).toBeNull();
  });

  it('rejects transport_command with invalid command', () => {
    expect(validateMessage({ type: 'transport_command', command: 'rewind' })).toBeNull();
  });

  it('rejects transport_command with missing command', () => {
    expect(validateMessage({ type: 'transport_command' })).toBeNull();
  });
});
