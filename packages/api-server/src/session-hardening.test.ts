import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import {
  validateMessage,
  ALLOWED_TRACK_CHANGE_FIELDS,
  MAX_NAME_LENGTH,
  MAX_SESSION_ID_LENGTH,
  MAX_TRACK_ID_LENGTH,
  MAX_CHAT_LENGTH,
  MAX_CURSOR_BEAT,
  MAX_COMPOSITION_SIZE,
} from './session-manager.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));

// ── Enhanced validateMessage bounds ────────────────────────────

describe('validateMessage — enhanced bounds', () => {
  it('rejects create_session with empty name', () => {
    expect(validateMessage({ type: 'create_session', name: '', composition: {} })).toBeNull();
  });

  it('rejects create_session with name > 50 chars', () => {
    const longName = 'A'.repeat(51);
    expect(validateMessage({ type: 'create_session', name: longName, composition: {} })).toBeNull();
  });

  it('rejects join_session with sessionId > 20 chars', () => {
    const longId = 'X'.repeat(21);
    expect(validateMessage({ type: 'join_session', sessionId: longId, name: 'Bob' })).toBeNull();
  });

  it('rejects join_session with empty name', () => {
    expect(validateMessage({ type: 'join_session', sessionId: 'ABC', name: '' })).toBeNull();
  });

  it('rejects edit_track with unknown field (__proto__)', () => {
    expect(validateMessage({
      type: 'edit_track', trackId: 'trk-1', changes: { __proto__: {} }
    })).toBeNull();
  });

  it('rejects edit_track with changes as array', () => {
    expect(validateMessage({
      type: 'edit_track', trackId: 'trk-1', changes: [1, 2, 3]
    })).toBeNull();
  });

  it('rejects edit_track with empty changes object', () => {
    expect(validateMessage({
      type: 'edit_track', trackId: 'trk-1', changes: {}
    })).toBeNull();
  });

  it('rejects cursor_update with negative beat', () => {
    expect(validateMessage({ type: 'cursor_update', beat: -1, trackId: null })).toBeNull();
  });

  it('rejects cursor_update with NaN beat', () => {
    expect(validateMessage({ type: 'cursor_update', beat: NaN, trackId: null })).toBeNull();
  });

  it('rejects cursor_update with Infinity beat', () => {
    expect(validateMessage({ type: 'cursor_update', beat: Infinity, trackId: null })).toBeNull();
  });

  it('rejects cursor_update with beat > MAX_CURSOR_BEAT', () => {
    expect(validateMessage({ type: 'cursor_update', beat: MAX_CURSOR_BEAT + 1, trackId: null })).toBeNull();
  });

  it('rejects chat_message with empty text', () => {
    expect(validateMessage({ type: 'chat_message', text: '' })).toBeNull();
  });

  it('rejects chat_message with text > 500 chars', () => {
    const longText = 'A'.repeat(501);
    expect(validateMessage({ type: 'chat_message', text: longText })).toBeNull();
  });

  it('accepts valid create_session with name and composition', () => {
    const msg = validateMessage({ type: 'create_session', name: 'Alice', composition: { tracks: [] } });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('create_session');
  });

  it('accepts valid edit_track with allowed field (notes)', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { notes: [] } });
    expect(msg).not.toBeNull();
    expect(msg!.type).toBe('edit_track');
  });
});

// ── ALLOWED_TRACK_CHANGE_FIELDS whitelist ──────────────────────

describe('ALLOWED_TRACK_CHANGE_FIELDS whitelist', () => {
  it('contains exactly 6 fields: notes, expression, instrument, name, volume, muted', () => {
    const expected = new Set(['notes', 'expression', 'instrument', 'name', 'volume', 'muted']);
    expect(ALLOWED_TRACK_CHANGE_FIELDS).toEqual(expected);
    expect(ALLOWED_TRACK_CHANGE_FIELDS.size).toBe(6);
  });

  it('single allowed field passes (notes)', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { notes: [] } });
    expect(msg).not.toBeNull();
  });

  it('multiple allowed fields pass', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { notes: [], volume: 0.5 } });
    expect(msg).not.toBeNull();
  });

  it('mixed disallowed field rejected', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { notes: [], malicious: true } });
    expect(msg).toBeNull();
  });
});

// ── Constants ──────────────────────────────────────────────────

describe('exported constants', () => {
  it('MAX_NAME_LENGTH = 50', () => {
    expect(MAX_NAME_LENGTH).toBe(50);
  });

  it('MAX_SESSION_ID_LENGTH = 20', () => {
    expect(MAX_SESSION_ID_LENGTH).toBe(20);
  });

  it('MAX_CHAT_LENGTH = 500', () => {
    expect(MAX_CHAT_LENGTH).toBe(500);
  });

  it('MAX_CURSOR_BEAT = 10000', () => {
    expect(MAX_CURSOR_BEAT).toBe(10000);
  });

  it('MAX_COMPOSITION_SIZE = 2 * 1024 * 1024', () => {
    expect(MAX_COMPOSITION_SIZE).toBe(2 * 1024 * 1024);
  });
});

// ── Structural regression (source-reading) ─────────────────────

describe('session-manager structural regression', () => {
  const src = readFileSync(resolve(__dirname, 'session-manager.ts'), 'utf-8');

  it('has editRateLimits field', () => {
    expect(src).toContain('editRateLimits');
  });

  it('has chatRateLimits field', () => {
    expect(src).toContain('chatRateLimits');
  });

  it('has checkMessageRateLimit method', () => {
    expect(src).toContain('checkMessageRateLimit');
  });

  it('has cleanupStaleSessions method', () => {
    expect(src).toContain('cleanupStaleSessions');
  });

  it('has touchSession method', () => {
    expect(src).toContain('touchSession');
  });

  it('has sessionLastActivity field', () => {
    expect(src).toContain('sessionLastActivity');
  });

  it('uses MAX_COMPOSITION_SIZE in handleCreateSession', () => {
    // Extract the handleCreateSession method body and check it references MAX_COMPOSITION_SIZE
    const createIdx = src.indexOf('handleCreateSession');
    const sizeCheckIdx = src.indexOf('MAX_COMPOSITION_SIZE', createIdx);
    expect(sizeCheckIdx).toBeGreaterThan(createIdx);
  });

  it('removeParticipant cleans editRateLimits and chatRateLimits', () => {
    const removeIdx = src.indexOf('removeParticipant');
    const afterRemove = src.slice(removeIdx);
    expect(afterRemove).toContain('editRateLimits.delete');
    expect(afterRemove).toContain('chatRateLimits.delete');
  });
});
