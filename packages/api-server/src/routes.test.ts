/**
 * Regression tests for API server route-level bug fixes.
 *
 * Covers:
 * - Bug #4: Schema validation on POST /api/compositions
 * - Bug #5: thumbnailData size validation on moments endpoint
 * - Bug #6: Structure validation in fork endpoint
 * - Bug #29: ID validation on GET/DELETE routes
 * - Bug #30: Search query trimming
 * - Bug #31: Operation logging (structural)
 * - Bug #33: Pagination offset cap
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const routesSrc = readFileSync(resolve(__dirname, 'routes.ts'), 'utf-8');

// ══════════════════════════════════════════════════════════════
// Bug #4: Schema validation on POST /api/compositions
// ══════════════════════════════════════════════════════════════

describe('Bug #4: POST /api/compositions schema validation (structural)', () => {
  it('checks composition is an object (typeof check)', () => {
    expect(routesSrc).toContain("typeof body.composition !== 'object'");
  });

  it('validates tracks array exists', () => {
    expect(routesSrc).toContain('Array.isArray(comp.tracks)');
  });

  it('validates tempo when present', () => {
    expect(routesSrc).toContain("typeof comp.tempo !== 'number'");
  });

  it('validates title is a string', () => {
    expect(routesSrc).toContain("typeof body.title !== 'string'");
  });

  it('validates author is a string', () => {
    expect(routesSrc).toContain("typeof body.author !== 'string'");
  });

  it('validates author max length (100 chars)', () => {
    expect(routesSrc).toContain('body.author.length > 100');
  });

  it('validates thumbnail size (500KB)', () => {
    expect(routesSrc).toContain('500 * 1024');
  });

  it('returns 413 for oversized thumbnail', () => {
    // Check that the thumbnail check is followed by a 413 response
    const thumbIdx = routesSrc.indexOf('500 * 1024');
    const statusIdx = routesSrc.indexOf('413', thumbIdx);
    expect(statusIdx).toBeGreaterThan(thumbIdx);
    expect(statusIdx - thumbIdx).toBeLessThan(200); // within nearby code
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #5: thumbnailData size validation on moments endpoint
// ══════════════════════════════════════════════════════════════

describe('Bug #5: thumbnailData size validation on POST /api/moments (structural)', () => {
  it('has thumbnailData size check', () => {
    expect(routesSrc).toContain('thumbnailData exceeds 2MB limit');
  });

  it('checks thumbnailData length against 2MB limit', () => {
    expect(routesSrc).toContain('2 * 1024 * 1024');
  });

  it('returns 413 for oversized thumbnailData', () => {
    const thumbDataIdx = routesSrc.indexOf('thumbnailData exceeds 2MB limit');
    expect(thumbDataIdx).toBeGreaterThan(0);
    // Find the status(413) call before this error message
    const before = routesSrc.slice(Math.max(0, thumbDataIdx - 200), thumbDataIdx);
    expect(before).toContain('413');
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #6: Structure validation in fork endpoint
// ══════════════════════════════════════════════════════════════

describe('Bug #6: Fork endpoint structure validation (structural)', () => {
  it('validates original composition has tracks array before forking', () => {
    // Find the fork endpoint section
    const forkIdx = routesSrc.indexOf("'/api/compositions/:id/fork'");
    expect(forkIdx).toBeGreaterThan(0);
    const afterFork = routesSrc.slice(forkIdx);
    expect(afterFork).toContain('originalComp');
    expect(afterFork).toContain('Array.isArray(originalComp.tracks)');
  });

  it('returns 400 with descriptive error for invalid fork source', () => {
    expect(routesSrc).toContain('Original composition has invalid structure');
  });

  it('validates fork source ID format', () => {
    const forkIdx = routesSrc.indexOf("'/api/compositions/:id/fork'");
    const afterFork = routesSrc.slice(forkIdx, forkIdx + 400);
    expect(afterFork).toContain('SAFE_ID_PATTERN');
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #29: GET/DELETE routes validate IDs at route layer
// ══════════════════════════════════════════════════════════════

describe('Bug #29: Route-layer ID validation (structural)', () => {
  it('defines SAFE_ID_PATTERN constant', () => {
    expect(routesSrc).toContain('SAFE_ID_PATTERN');
    expect(routesSrc).toContain('/^[a-zA-Z0-9_-]+$/');
  });

  it('validates ID on GET /api/compositions/:id', () => {
    const getCompIdx = routesSrc.indexOf("router.get('/api/compositions/:id'");
    expect(getCompIdx).toBeGreaterThan(0);
    const afterGet = routesSrc.slice(getCompIdx, getCompIdx + 400);
    expect(afterGet).toContain('SAFE_ID_PATTERN.test(req.params.id)');
    expect(afterGet).toContain('Invalid composition ID format');
  });

  it('validates ID on DELETE /api/compositions/:id', () => {
    const delIdx = routesSrc.indexOf("router.delete('/api/compositions/:id'");
    expect(delIdx).toBeGreaterThan(0);
    const afterDel = routesSrc.slice(delIdx, delIdx + 400);
    expect(afterDel).toContain('SAFE_ID_PATTERN.test(req.params.id)');
    expect(afterDel).toContain('Invalid composition ID format');
  });

  it('validates ID on GET /api/moments/:id', () => {
    const getMomIdx = routesSrc.indexOf("router.get('/api/moments/:id'");
    expect(getMomIdx).toBeGreaterThan(0);
    const afterGetMom = routesSrc.slice(getMomIdx, getMomIdx + 400);
    expect(afterGetMom).toContain('SAFE_ID_PATTERN.test(req.params.id)');
    expect(afterGetMom).toContain('Invalid moment ID format');
  });

  it('validates ID on POST /api/compositions/:id/fork', () => {
    const forkIdx = routesSrc.indexOf("router.post('/api/compositions/:id/fork'");
    expect(forkIdx).toBeGreaterThan(0);
    const afterFork = routesSrc.slice(forkIdx, forkIdx + 400);
    expect(afterFork).toContain('SAFE_ID_PATTERN.test(req.params.id)');
  });

  it('returns 400 status for invalid IDs (not 500)', () => {
    // All ID validation blocks should return 400
    const matches = routesSrc.match(/Invalid .* ID format/g);
    expect(matches).not.toBeNull();
    expect(matches!.length).toBeGreaterThanOrEqual(3); // composition GET, DELETE, moment GET
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #30: Search query trimming
// ══════════════════════════════════════════════════════════════

describe('Bug #30: Search query trimming (structural)', () => {
  it('trims search string before length check', () => {
    // Find the GET /api/compositions list handler
    const listIdx = routesSrc.indexOf("router.get('/api/compositions',");
    expect(listIdx).toBeGreaterThan(0);
    const listBlock = routesSrc.slice(listIdx, listIdx + 600);

    // search.trim() should appear BEFORE the length check
    const trimIdx = listBlock.indexOf('search.trim()');
    const lengthIdx = listBlock.indexOf('search.length', trimIdx);
    expect(trimIdx).toBeGreaterThan(0);
    expect(lengthIdx).toBeGreaterThan(trimIdx);
  });

  it('treats empty-after-trim search as undefined', () => {
    const listIdx = routesSrc.indexOf("router.get('/api/compositions',");
    const listBlock = routesSrc.slice(listIdx, listIdx + 600);
    expect(listBlock).toContain('search = undefined');
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #31: Operation logging for publish/delete/fork
// ══════════════════════════════════════════════════════════════

describe('Bug #31: Operation logging (structural)', () => {
  it('logs publish operation', () => {
    expect(routesSrc).toContain('[api] Published composition');
  });

  it('logs delete operation', () => {
    expect(routesSrc).toContain('[api] Deleted composition');
  });

  it('logs fork operation', () => {
    expect(routesSrc).toContain('[api] Forked composition');
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #33: Pagination offset cap
// ══════════════════════════════════════════════════════════════

describe('Bug #33: Pagination offset cap (structural)', () => {
  it('caps offset on composition list endpoint', () => {
    const listIdx = routesSrc.indexOf("router.get('/api/compositions',");
    const listBlock = routesSrc.slice(listIdx, listIdx + 400);
    expect(listBlock).toContain('100000');
  });

  it('caps offset on moments list endpoint', () => {
    const momListIdx = routesSrc.indexOf("router.get('/api/moments',");
    const momBlock = routesSrc.slice(momListIdx, momListIdx + 400);
    expect(momBlock).toContain('100000');
  });

  it('uses Math.min to cap offset', () => {
    // Both list endpoints should cap offset with Math.min(..., 100000)
    const matches = routesSrc.match(/Math\.min\(Math\.max\(0.*?100000\)/g);
    expect(matches).not.toBeNull();
    expect(matches!.length).toBeGreaterThanOrEqual(2);
  });
});
