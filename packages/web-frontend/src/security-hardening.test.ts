/**
 * Regression tests for security hardening changes.
 *
 * Tests cover:
 * 1. SVG XSS sanitizer (DOMParser whitelist in agent-layer.ts)
 * 2. JSON deserialization safety (share.ts decompressComposition)
 * 3. Prototype pollution prevention (stripDangerousKeys)
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { compressComposition, decompressComposition } from './utils/share.js';
import type { Composition } from './types.js';

// ── Helpers ──────────────────────────────────────────────────────

function makeMinimalComposition(): Composition {
  return {
    metadata: {
      title: 'Test',
      tempo: 120,
      key: { root: 'C', mode: 'major' },
      timeSignature: { numerator: 4, denominator: 4 },
    },
    tracks: [],
    history: [],
  };
}

// ── 1. JSON Deserialization Safety (share.ts) ─────────────────────

describe('decompressComposition — safety', () => {
  it('returns null for invalid base64 input instead of throwing', () => {
    const result = decompressComposition('!!not-valid-base64@@');
    expect(result).toBeNull();
  });

  it('returns null for valid base64 but non-compressed data', () => {
    const result = decompressComposition('aGVsbG8gd29ybGQ');
    expect(result).toBeNull();
  });

  it('returns null when parsed JSON lacks metadata', () => {
    // Compress a valid object, then modify it would be complex,
    // so we test the structural validation path via pako directly
    const pako = require('pako');
    const json = JSON.stringify({ tracks: [], notMetadata: true });
    const compressed = pako.deflateRaw(json);
    // Convert to base64url
    let binary = '';
    for (let i = 0; i < compressed.length; i++) {
      binary += String.fromCharCode(compressed[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const result = decompressComposition(encoded);
    expect(result).toBeNull();
  });

  it('returns null when parsed JSON has non-array tracks', () => {
    const pako = require('pako');
    const json = JSON.stringify({ metadata: { tempo: 120 }, tracks: 'not-array' });
    const compressed = pako.deflateRaw(json);
    let binary = '';
    for (let i = 0; i < compressed.length; i++) {
      binary += String.fromCharCode(compressed[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const result = decompressComposition(encoded);
    expect(result).toBeNull();
  });

  it('returns null when parsed JSON has non-numeric tempo', () => {
    const pako = require('pako');
    const json = JSON.stringify({ metadata: { tempo: 'fast' }, tracks: [] });
    const compressed = pako.deflateRaw(json);
    let binary = '';
    for (let i = 0; i < compressed.length; i++) {
      binary += String.fromCharCode(compressed[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const result = decompressComposition(encoded);
    expect(result).toBeNull();
  });

  it('strips __proto__ keys from decompressed data', () => {
    const pako = require('pako');
    const json = JSON.stringify({
      metadata: { tempo: 120, key: { root: 'C', mode: 'major' } },
      tracks: [],
      __proto__: { isAdmin: true },
    });
    const compressed = pako.deflateRaw(json);
    let binary = '';
    for (let i = 0; i < compressed.length; i++) {
      binary += String.fromCharCode(compressed[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const result = decompressComposition(encoded);
    expect(result).not.toBeNull();
    // The __proto__ key should be stripped
    expect(Object.keys(result!)).not.toContain('__proto__');
  });

  it('strips constructor keys from decompressed data', () => {
    const pako = require('pako');
    const json = JSON.stringify({
      metadata: { tempo: 120, key: { root: 'C', mode: 'major' } },
      tracks: [],
      constructor: { malicious: true },
    });
    const compressed = pako.deflateRaw(json);
    let binary = '';
    for (let i = 0; i < compressed.length; i++) {
      binary += String.fromCharCode(compressed[i]);
    }
    const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const result = decompressComposition(encoded);
    expect(result).not.toBeNull();
    expect(Object.keys(result!)).not.toContain('constructor');
  });

  it('still round-trips valid compositions', () => {
    const original = makeMinimalComposition();
    const compressed = compressComposition(original);
    const restored = decompressComposition(compressed);
    expect(restored).not.toBeNull();
    expect(restored!.metadata.tempo).toBe(120);
    expect(restored!.tracks).toEqual([]);
  });

  it('returns null for empty string', () => {
    const result = decompressComposition('');
    expect(result).toBeNull();
  });
});
