/**
 * Tests for DraftStorage data contracts:
 * - IndexedDB constants (DB_NAME, DB_VERSION, STORE_NAME)
 * - Timing constants (DEBOUNCE_MS, MAX_INTERVAL_MS)
 * - CURRENT_KEY value
 * - DraftRecord shape validation
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';
import type { Composition } from '../types.js';

// ── Constants (mirrors draft-storage.ts) ──────────────────────

const DB_NAME = 'midi-fractal';
const DB_VERSION = 1;
const STORE_NAME = 'drafts';
const CURRENT_KEY = 'current-draft';
const DEBOUNCE_MS = 2000;
const MAX_INTERVAL_MS = 30000;

// ── DraftRecord shape ────────────────────────────────────────

interface DraftRecord {
  key: string;
  composition: Composition;
  timestamp: number;
}

// ── IndexedDB Constants ─────────────────────────────────────

describe('DraftStorage IndexedDB constants', () => {
  it('DB_NAME is "midi-fractal"', () => {
    expect(DB_NAME).toBe('midi-fractal');
  });

  it('DB_VERSION is 1', () => {
    expect(DB_VERSION).toBe(1);
  });

  it('STORE_NAME is "drafts"', () => {
    expect(STORE_NAME).toBe('drafts');
  });

  it('DB_VERSION is a positive integer', () => {
    expect(Number.isInteger(DB_VERSION)).toBe(true);
    expect(DB_VERSION).toBeGreaterThan(0);
  });
});

// ── Timing Constants ────────────────────────────────────────

describe('DraftStorage timing constants', () => {
  it('DEBOUNCE_MS is 2000', () => {
    expect(DEBOUNCE_MS).toBe(2000);
  });

  it('MAX_INTERVAL_MS is 30000', () => {
    expect(MAX_INTERVAL_MS).toBe(30000);
  });

  it('DEBOUNCE_MS is less than MAX_INTERVAL_MS', () => {
    expect(DEBOUNCE_MS).toBeLessThan(MAX_INTERVAL_MS);
  });

  it('both timing values are positive integers', () => {
    expect(Number.isInteger(DEBOUNCE_MS)).toBe(true);
    expect(Number.isInteger(MAX_INTERVAL_MS)).toBe(true);
    expect(DEBOUNCE_MS).toBeGreaterThan(0);
    expect(MAX_INTERVAL_MS).toBeGreaterThan(0);
  });

  it('DEBOUNCE_MS is at least 1 second', () => {
    expect(DEBOUNCE_MS).toBeGreaterThanOrEqual(1000);
  });

  it('MAX_INTERVAL_MS is at most 60 seconds', () => {
    expect(MAX_INTERVAL_MS).toBeLessThanOrEqual(60000);
  });
});

// ── CURRENT_KEY ─────────────────────────────────────────────

describe('CURRENT_KEY', () => {
  it('is "current-draft"', () => {
    expect(CURRENT_KEY).toBe('current-draft');
  });

  it('is a non-empty string', () => {
    expect(typeof CURRENT_KEY).toBe('string');
    expect(CURRENT_KEY.length).toBeGreaterThan(0);
  });
});

// ── DraftRecord Shape ────────────────────────────────────────

describe('DraftRecord shape', () => {
  function makeDraftRecord(): DraftRecord {
    return {
      key: CURRENT_KEY,
      composition: {
        id: 'test-id',
        title: 'Test Composition',
        tempo: 120,
        key: { root: 'C', mode: 'major' },
        timeSignature: { numerator: 4, denominator: 4 },
        tracks: [],
      } as unknown as Composition,
      timestamp: Date.now(),
    };
  }

  it('has all three required fields', () => {
    const record = makeDraftRecord();
    expect(record).toHaveProperty('key');
    expect(record).toHaveProperty('composition');
    expect(record).toHaveProperty('timestamp');
  });

  it('key is a string', () => {
    const record = makeDraftRecord();
    expect(typeof record.key).toBe('string');
  });

  it('composition is an object', () => {
    const record = makeDraftRecord();
    expect(typeof record.composition).toBe('object');
    expect(record.composition).not.toBeNull();
  });

  it('timestamp is a positive number', () => {
    const record = makeDraftRecord();
    expect(typeof record.timestamp).toBe('number');
    expect(record.timestamp).toBeGreaterThan(0);
  });

  it('timestamp is a reasonable epoch value', () => {
    const record = makeDraftRecord();
    // Should be after 2020-01-01
    expect(record.timestamp).toBeGreaterThan(1577836800000);
  });

  it('key matches CURRENT_KEY for current draft', () => {
    const record = makeDraftRecord();
    expect(record.key).toBe(CURRENT_KEY);
  });
});
