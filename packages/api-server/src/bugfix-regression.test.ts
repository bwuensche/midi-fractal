/**
 * Regression tests for API server bug fixes (session-manager, index, storage).
 *
 * Covers:
 * - Bug #17: Composition validation in jam session creation
 * - Bug #18: Track edit changes type-checking
 * - Bug #19: Graceful shutdown handler
 * - Bug #32: UUID-based tmp filenames in storage
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { validateMessage } from './session-manager.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const sessionSrc = readFileSync(resolve(__dirname, 'session-manager.ts'), 'utf-8');
const indexSrc = readFileSync(resolve(__dirname, 'index.ts'), 'utf-8');
const storageSrc = readFileSync(resolve(__dirname, 'storage.ts'), 'utf-8');

// ══════════════════════════════════════════════════════════════
// Bug #17: Composition validation in jam session creation
// ══════════════════════════════════════════════════════════════

describe('Bug #17: Composition validation in handleCreateSession (structural)', () => {
  // Find the handleCreateSession method body
  const createIdx = sessionSrc.indexOf('private handleCreateSession');
  const afterCreate = sessionSrc.slice(createIdx, createIdx + 2000);

  it('validates composition has tracks array', () => {
    expect(afterCreate).toContain('Array.isArray(composition.tracks)');
  });

  it('sends error for missing tracks', () => {
    expect(afterCreate).toContain('Composition must have a tracks array');
  });

  it('validates composition is an object', () => {
    expect(afterCreate).toContain("typeof composition !== 'object'");
  });

  it('validation occurs before size cap check', () => {
    const tracksCheckIdx = afterCreate.indexOf('Array.isArray(composition.tracks)');
    const sizeCapIdx = afterCreate.indexOf('MAX_COMPOSITION_SIZE');
    expect(tracksCheckIdx).toBeGreaterThan(0);
    expect(sizeCapIdx).toBeGreaterThan(tracksCheckIdx);
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #18: Track edit changes type-checking
// ══════════════════════════════════════════════════════════════

describe('Bug #18: Track edit type-checking in applyTrackChanges (structural)', () => {
  // Find the applyTrackChanges method definition (not call site)
  const applyIdx = sessionSrc.indexOf('private applyTrackChanges');
  const afterApply = sessionSrc.slice(applyIdx, applyIdx + 2500);

  it('validates volume is a number between 0 and 1', () => {
    expect(afterApply).toContain("typeof changes.volume !== 'number'");
    expect(afterApply).toContain('changes.volume < 0');
    expect(afterApply).toContain('changes.volume > 1');
  });

  it('validates muted is a boolean', () => {
    expect(afterApply).toContain("typeof changes.muted !== 'boolean'");
  });

  it('validates name is a non-empty string with max length', () => {
    expect(afterApply).toContain("typeof changes.name !== 'string'");
    expect(afterApply).toContain('changes.name.length > 100');
  });

  it('validates instrument is a non-empty string', () => {
    expect(afterApply).toContain("typeof changes.instrument !== 'string'");
  });

  it('validates notes is an array', () => {
    expect(afterApply).toContain('Array.isArray(changes.notes)');
  });

  it('validates expression is an object', () => {
    expect(afterApply).toContain("typeof changes.expression !== 'object'");
  });

  it('returns error string on validation failure (not void)', () => {
    expect(afterApply).toContain("return 'volume must be");
    expect(afterApply).toContain('return null; // success');
  });

  it('handleEditTrack checks error from applyTrackChanges', () => {
    const editIdx = sessionSrc.indexOf('private handleEditTrack');
    const afterEdit = sessionSrc.slice(editIdx, editIdx + 1000);
    expect(afterEdit).toContain('const error = this.applyTrackChanges');
    expect(afterEdit).toContain('if (error)');
  });
});

// Functional tests for validateMessage edge cases related to edit_track
describe('Bug #18: validateMessage still passes valid edit_track', () => {
  it('accepts edit_track with volume field', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { volume: 0.5 } });
    expect(msg).not.toBeNull();
  });

  it('accepts edit_track with muted field', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { muted: true } });
    expect(msg).not.toBeNull();
  });

  it('accepts edit_track with name field', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { name: 'Piano' } });
    expect(msg).not.toBeNull();
  });

  it('accepts edit_track with instrument field', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { instrument: 'piano' } });
    expect(msg).not.toBeNull();
  });

  it('accepts edit_track with expression field', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { expression: {} } });
    expect(msg).not.toBeNull();
  });

  it('still rejects disallowed fields', () => {
    const msg = validateMessage({ type: 'edit_track', trackId: 'trk-1', changes: { volume: 0.5, badField: true } });
    expect(msg).toBeNull();
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #19: Graceful shutdown handler
// ══════════════════════════════════════════════════════════════

describe('Bug #19: Graceful shutdown handler (structural)', () => {
  it('defines gracefulShutdown function', () => {
    expect(indexSrc).toContain('function gracefulShutdown');
  });

  it('registers SIGTERM handler', () => {
    expect(indexSrc).toContain("process.on('SIGTERM'");
  });

  it('registers SIGINT handler', () => {
    expect(indexSrc).toContain("process.on('SIGINT'");
  });

  it('calls sessionManager.destroy() in shutdown', () => {
    const shutdownIdx = indexSrc.indexOf('gracefulShutdown');
    const afterShutdown = indexSrc.slice(shutdownIdx, shutdownIdx + 500);
    expect(afterShutdown).toContain('sessionManager.destroy()');
  });

  it('calls server.close() in shutdown', () => {
    const shutdownIdx = indexSrc.indexOf('gracefulShutdown');
    const afterShutdown = indexSrc.slice(shutdownIdx, shutdownIdx + 500);
    expect(afterShutdown).toContain('server.close(');
  });

  it('has force-exit timeout as safety net', () => {
    const shutdownIdx = indexSrc.indexOf('gracefulShutdown');
    const afterShutdown = indexSrc.slice(shutdownIdx, shutdownIdx + 500);
    expect(afterShutdown).toContain('setTimeout');
    expect(afterShutdown).toContain('Forced shutdown');
  });

  it('exports gracefulShutdown for testing', () => {
    expect(indexSrc).toContain('export { gracefulShutdown');
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #32: UUID-based tmp filenames in storage
// ══════════════════════════════════════════════════════════════

describe('Bug #32: UUID-based tmp filenames (structural)', () => {
  // Find the actual function definition, not a call site
  const atomicIdx = storageSrc.indexOf('async function atomicWriteFile');
  const afterAtomic = storageSrc.slice(atomicIdx, atomicIdx + 400);

  it('imports crypto module', () => {
    expect(storageSrc).toContain("import crypto from 'node:crypto'");
  });

  it('uses crypto.randomUUID() in atomicWriteFile', () => {
    expect(afterAtomic).toContain('crypto.randomUUID()');
  });

  it('uses .tmp- prefix with UUID (not just .tmp suffix)', () => {
    expect(afterAtomic).toContain('.tmp-');
  });

  it('uses path.join with directory from path.dirname', () => {
    expect(afterAtomic).toContain('path.dirname(filePath)');
    expect(afterAtomic).toContain('path.join(dir');
  });
});
