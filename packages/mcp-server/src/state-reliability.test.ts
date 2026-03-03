/**
 * Regression tests for State Persistence Safety hardening (2.3)
 *
 * Fixes:
 * - saveComposition() sanitizes filename to only allow [a-zA-Z0-9_-]
 * - listCompositions() logs errors instead of silently returning []
 * - saveToDiskNow() retries up to 3 times on failure
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock fs before importing state
vi.mock('fs', () => ({
  readFileSync: vi.fn(() => { throw new Error('ENOENT'); }),
  writeFileSync: vi.fn(),
  mkdirSync: vi.fn(),
  unlinkSync: vi.fn(),
  readdirSync: vi.fn(() => []),
  renameSync: vi.fn(),
  existsSync: vi.fn(() => false),
}));

let uuidCounter = 0;
vi.stubGlobal('crypto', {
  randomUUID: () => `test-uuid-${++uuidCounter}`,
});

import { writeFileSync, readFileSync, renameSync, existsSync, readdirSync } from 'fs';
const mockWriteFileSync = vi.mocked(writeFileSync);
const mockReadFileSync = vi.mocked(readFileSync);
const mockRenameSync = vi.mocked(renameSync);
const mockExistsSync = vi.mocked(existsSync);
const mockReaddirSync = vi.mocked(readdirSync);

const { CompositionState } = await import('./state.js');

beforeEach(() => {
  uuidCounter = 0;
  vi.clearAllMocks();
  // Re-establish defaults after clearAllMocks
  mockReadFileSync.mockImplementation(() => { throw new Error('ENOENT'); });
  mockExistsSync.mockReturnValue(false);
});

// ── 2.3a: Filename Sanitization ──────────────────────────────

describe('saveComposition filename sanitization (2.3)', () => {
  it('sanitizes spaces in filename', () => {
    const state = new CompositionState();
    state.saveComposition('My Song');
    // The filename should have spaces replaced with underscores
    const writePath = mockWriteFileSync.mock.calls[0][0] as string;
    expect(writePath).not.toContain(' ');
    expect(writePath).toContain('My_Song');
  });

  it('sanitizes special characters in filename', () => {
    const state = new CompositionState();
    state.saveComposition('song@#$%!');
    const writePath = mockWriteFileSync.mock.calls[0][0] as string;
    expect(writePath).toContain('song_____');
    expect(writePath).not.toMatch(/[@#$%!]/);
  });

  it('preserves valid characters (alphanumeric, dash, underscore)', () => {
    const state = new CompositionState();
    state.saveComposition('my-song_v2');
    const writePath = mockWriteFileSync.mock.calls[0][0] as string;
    expect(writePath).toContain('my-song_v2');
  });

  it('sanitizes dots in filename', () => {
    const state = new CompositionState();
    state.saveComposition('song.backup');
    const writePath = mockWriteFileSync.mock.calls[0][0] as string;
    expect(writePath).toContain('song_backup');
  });
});

// ── 2.3b: listCompositions error logging ─────────────────────

describe('listCompositions error logging (2.3)', () => {
  it('logs error when directory read fails', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockReaddirSync.mockImplementation(() => { throw new Error('EACCES'); });

    const state = new CompositionState();
    const result = state.listCompositions();

    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalledWith(
      'Failed to list compositions:',
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });
});

// ── 2.3c: saveToDiskNow retry logic ─────────────────────────

describe('saveToDiskNow retry logic (2.3)', () => {
  it('succeeds on first attempt without retrying', () => {
    const state = new CompositionState();
    state.saveToDiskNow();

    // writeFileSync should be called exactly once (single successful attempt)
    expect(mockWriteFileSync).toHaveBeenCalledTimes(1);
    expect(mockRenameSync).toHaveBeenCalledTimes(1);
  });

  it('retries on failure and succeeds on second attempt', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let callCount = 0;
    mockWriteFileSync.mockImplementation(() => {
      callCount++;
      if (callCount === 1) throw new Error('EBUSY');
      // Second call succeeds
    });

    const state = new CompositionState();
    state.saveToDiskNow();

    expect(callCount).toBe(2);
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('State save attempt 1/3 failed:'),
      expect.any(Error)
    );
    consoleSpy.mockRestore();
  });

  it('logs final failure message after all retries exhausted', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockWriteFileSync.mockImplementation(() => {
      throw new Error('ENOSPC');
    });

    const state = new CompositionState();
    state.saveToDiskNow();

    expect(mockWriteFileSync).toHaveBeenCalledTimes(3);
    expect(consoleSpy).toHaveBeenCalledWith('Failed to save state after all retries');
    consoleSpy.mockRestore();
  });

  it('retries up to 3 times maximum', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    mockWriteFileSync.mockImplementation(() => {
      throw new Error('ENOSPC');
    });

    const state = new CompositionState();
    state.saveToDiskNow();

    // Should attempt exactly 3 times, not more
    expect(mockWriteFileSync).toHaveBeenCalledTimes(3);
    consoleSpy.mockRestore();
  });
});
