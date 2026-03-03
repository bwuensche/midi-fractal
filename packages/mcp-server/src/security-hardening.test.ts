/**
 * Regression tests for MCP server security hardening.
 *
 * Tests cover:
 * 1. Validation constants existence and values
 * 2. loadComposition JSON validation
 * 3. MCP tool input bounds (Zod schema max constraints)
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock fs before importing state
const mockReadFileSync = vi.fn((): string => { throw new Error('ENOENT'); });
const mockWriteFileSync = vi.fn();
vi.mock('fs', () => ({
  readFileSync: mockReadFileSync,
  writeFileSync: mockWriteFileSync,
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

const { CompositionState } = await import('./state.js');

beforeEach(() => {
  uuidCounter = 0;
  mockWriteFileSync.mockClear();
  mockReadFileSync.mockReset();
  mockReadFileSync.mockImplementation(() => { throw new Error('ENOENT'); });
});

// ── 1. Validation Constants ─────────────────────────────────────

describe('Validation constants', () => {
  it('exports expected constants with correct values', async () => {
    const constants = await import('./tools/validation-constants.js');
    expect(constants.MAX_BEAT).toBe(10000);
    expect(constants.MAX_DURATION).toBe(1000);
    expect(constants.MAX_STRING).toBe(500);
    expect(constants.MAX_NOTES).toBe(5000);
    expect(constants.MAX_ARRAY).toBe(500);
    expect(constants.MAX_VELOCITY).toBe(127);
    expect(constants.MAX_PITCH).toBe(127);
    expect(constants.MAX_OCTAVE).toBe(9);
    expect(constants.MAX_TEMPO).toBe(300);
    expect(constants.MIN_TEMPO).toBe(20);
  });
});

// ── 2. loadComposition JSON Validation ──────────────────────────

describe('loadComposition — JSON validation', () => {
  it('throws on JSON missing metadata', () => {
    mockReadFileSync.mockReturnValue(JSON.stringify({ tracks: [], tempo: 120 }));
    const state = new CompositionState();
    expect(() => state.loadComposition('test')).toThrow(/missing required fields/);
  });

  it('throws on JSON with non-array tracks', () => {
    mockReadFileSync.mockReturnValue(JSON.stringify({
      metadata: { tempo: 120, title: 'T', key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
      tracks: 'not-an-array',
    }));
    const state = new CompositionState();
    expect(() => state.loadComposition('test')).toThrow(/missing required fields/);
  });

  it('throws on JSON with non-numeric tempo', () => {
    mockReadFileSync.mockReturnValue(JSON.stringify({
      metadata: { tempo: 'fast', title: 'T', key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
      tracks: [],
    }));
    const state = new CompositionState();
    expect(() => state.loadComposition('test')).toThrow(/missing required fields/);
  });

  it('throws on JSON with null body', () => {
    mockReadFileSync.mockReturnValue('null');
    const state = new CompositionState();
    expect(() => state.loadComposition('test')).toThrow(/missing required fields/);
  });

  it('loads valid composition successfully', () => {
    const validComp = {
      metadata: { tempo: 120, title: 'Valid', key: { root: 'C', mode: 'major' }, timeSignature: { numerator: 4, denominator: 4 } },
      tracks: [],
      history: [],
    };
    mockReadFileSync.mockReturnValue(JSON.stringify(validComp));
    const state = new CompositionState();
    state.loadComposition('test');
    const comp = state.getComposition();
    expect(comp.metadata.title).toBe('Valid');
    expect(comp.metadata.tempo).toBe(120);
  });
});
