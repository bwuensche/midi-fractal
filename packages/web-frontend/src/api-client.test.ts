/**
 * Tests for API client data contracts and integration behavior:
 * - fetchGallery URL construction and query param handling
 * - fetchComposition URL construction
 * - publishComposition POST body format
 * - forkComposition POST URL and method
 * - saveMoment POST body format
 * - Error handling for non-OK responses
 * - Default API_BASE URL
 *
 * Uses mocked fetch to test the HTTP integration layer without a real server.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  fetchGallery,
  fetchComposition,
  publishComposition,
  forkComposition,
  saveMoment,
} from './api-client.js';
import type { GalleryItem, GalleryResponse } from './api-client.js';

// ── Mock Setup ───────────────────────────────────────────────

const mockFetch = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', mockFetch);
  mockFetch.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function mockOkResponse(data: unknown) {
  return { ok: true, status: 200, json: () => Promise.resolve(data) };
}

function mockErrorResponse(status: number) {
  return { ok: false, status, json: () => Promise.resolve({}) };
}

// ── Default API_BASE ─────────────────────────────────────────

describe('API base URL', () => {
  it('uses http://localhost:3001/api as the default base', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery();
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toMatch(/^http:\/\/localhost:3001\/api\//);
  });
});

// ── fetchGallery ─────────────────────────────────────────────

describe('fetchGallery', () => {
  it('calls /compositions endpoint', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery();
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain('/compositions');
  });

  it('calls endpoint with no query params when options omitted', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery();
    const url = mockFetch.mock.calls[0][0] as string;
    // URL ends with ? and empty params, or no params at all
    const paramPart = url.split('?')[1] || '';
    expect(paramPart).toBe('');
  });

  it('passes limit as query param', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery({ limit: 20 });
    const url = mockFetch.mock.calls[0][0] as string;
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('limit')).toBe('20');
  });

  it('passes offset as query param', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery({ offset: 40 });
    const url = mockFetch.mock.calls[0][0] as string;
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('offset')).toBe('40');
  });

  it('passes search as query param', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery({ search: 'jazz' });
    const url = mockFetch.mock.calls[0][0] as string;
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('search')).toBe('jazz');
  });

  it('passes all three params together', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery({ limit: 10, offset: 20, search: 'ambient' });
    const url = mockFetch.mock.calls[0][0] as string;
    const params = new URLSearchParams(url.split('?')[1]);
    expect(params.get('limit')).toBe('10');
    expect(params.get('offset')).toBe('20');
    expect(params.get('search')).toBe('ambient');
  });

  it('returns parsed GalleryResponse', async () => {
    const data: GalleryResponse = {
      items: [
        {
          id: 'abc-123',
          title: 'Night Jazz',
          trackCount: 4,
          publishedAt: '2026-03-01T00:00:00Z',
        },
      ],
      total: 1,
    };
    mockFetch.mockResolvedValue(mockOkResponse(data));
    const result = await fetchGallery();
    expect(result.items).toHaveLength(1);
    expect(result.items[0].id).toBe('abc-123');
    expect(result.total).toBe(1);
  });

  it('throws on non-OK response (404)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(404));
    await expect(fetchGallery()).rejects.toThrow('Gallery fetch failed: 404');
  });

  it('throws on server error (500)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(500));
    await expect(fetchGallery()).rejects.toThrow('Gallery fetch failed: 500');
  });

  it('omits falsy limit (0 is falsy)', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ items: [], total: 0 }));
    await fetchGallery({ limit: 0 });
    const url = mockFetch.mock.calls[0][0] as string;
    const params = new URLSearchParams(url.split('?')[1]);
    // limit=0 is falsy, should not be set
    expect(params.has('limit')).toBe(false);
  });
});

// ── fetchComposition ─────────────────────────────────────────

describe('fetchComposition', () => {
  it('calls /compositions/:id endpoint', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'xyz' }));
    await fetchComposition('xyz');
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toBe('http://localhost:3001/api/compositions/xyz');
  });

  it('returns parsed composition data', async () => {
    const data = { id: 'xyz', title: 'Test', tempo: 120 };
    mockFetch.mockResolvedValue(mockOkResponse(data));
    const result = await fetchComposition('xyz');
    expect(result.id).toBe('xyz');
    expect(result.tempo).toBe(120);
  });

  it('throws on non-OK response (404)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(404));
    await expect(fetchComposition('missing')).rejects.toThrow('Composition fetch failed: 404');
  });

  it('throws on server error (500)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(500));
    await expect(fetchComposition('error')).rejects.toThrow('Composition fetch failed: 500');
  });

  it('handles IDs with special characters', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'a-b-c-123' }));
    await fetchComposition('a-b-c-123');
    const url = mockFetch.mock.calls[0][0] as string;
    expect(url).toContain('/compositions/a-b-c-123');
  });
});

// ── publishComposition ───────────────────────────────────────

describe('publishComposition', () => {
  it('sends POST to /compositions', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'new-1', publishedAt: '2026-03-01T00:00:00Z' }));
    await publishComposition({ tracks: [] }, 'My Song', 'Author');
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, opts] = mockFetch.mock.calls[0];
    expect(url).toBe('http://localhost:3001/api/compositions');
    expect(opts.method).toBe('POST');
  });

  it('sends JSON content type header', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'new-1', publishedAt: '2026-03-01T00:00:00Z' }));
    await publishComposition({ tracks: [] }, 'My Song');
    const [, opts] = mockFetch.mock.calls[0];
    expect(opts.headers['Content-Type']).toBe('application/json');
  });

  it('includes composition, title, and author in body', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'new-1', publishedAt: '2026-03-01T00:00:00Z' }));
    const comp = { tracks: [{ id: 't1' }] };
    await publishComposition(comp, 'Night Jazz', 'DJ Claude');
    const [, opts] = mockFetch.mock.calls[0];
    const body = JSON.parse(opts.body);
    expect(body.composition).toEqual(comp);
    expect(body.title).toBe('Night Jazz');
    expect(body.author).toBe('DJ Claude');
  });

  it('returns id and publishedAt on success', async () => {
    const response = { id: 'pub-123', publishedAt: '2026-03-01T12:00:00Z' };
    mockFetch.mockResolvedValue(mockOkResponse(response));
    const result = await publishComposition({}, 'Test');
    expect(result.id).toBe('pub-123');
    expect(result.publishedAt).toBe('2026-03-01T12:00:00Z');
  });

  it('throws on non-OK response (400)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(400));
    await expect(publishComposition({}, 'Bad')).rejects.toThrow('Publish failed: 400');
  });

  it('throws on server error (500)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(500));
    await expect(publishComposition({}, 'Err')).rejects.toThrow('Publish failed: 500');
  });

  it('handles optional title and author (undefined)', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'x', publishedAt: '' }));
    await publishComposition({ tracks: [] });
    const [, opts] = mockFetch.mock.calls[0];
    const body = JSON.parse(opts.body);
    expect(body.title).toBeUndefined();
    expect(body.author).toBeUndefined();
  });
});

// ── forkComposition ──────────────────────────────────────────

describe('forkComposition', () => {
  it('sends POST to /compositions/:id/fork', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'forked-1' }));
    await forkComposition('original-1');
    const [url, opts] = mockFetch.mock.calls[0];
    expect(url).toBe('http://localhost:3001/api/compositions/original-1/fork');
    expect(opts.method).toBe('POST');
  });

  it('returns the forked composition data', async () => {
    const data = { id: 'forked-1', provenance: { originalId: 'original-1' } };
    mockFetch.mockResolvedValue(mockOkResponse(data));
    const result = await forkComposition('original-1');
    expect(result.id).toBe('forked-1');
    expect(result.provenance.originalId).toBe('original-1');
  });

  it('throws on non-OK response (404)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(404));
    await expect(forkComposition('missing')).rejects.toThrow('Fork failed: 404');
  });

  it('throws on non-OK response (403)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(403));
    await expect(forkComposition('protected')).rejects.toThrow('Fork failed: 403');
  });
});

// ── saveMoment ───────────────────────────────────────────────

describe('saveMoment', () => {
  it('sends POST to /moments', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'moment-1' }));
    await saveMoment({ videoData: 'base64...', duration: 5.0 });
    const [url, opts] = mockFetch.mock.calls[0];
    expect(url).toBe('http://localhost:3001/api/moments');
    expect(opts.method).toBe('POST');
  });

  it('sends JSON content type header', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'moment-1' }));
    await saveMoment({ videoData: 'base64...', duration: 5.0 });
    const [, opts] = mockFetch.mock.calls[0];
    expect(opts.headers['Content-Type']).toBe('application/json');
  });

  it('includes all required fields in body', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'moment-1' }));
    await saveMoment({ videoData: 'base64data', duration: 3.5 });
    const [, opts] = mockFetch.mock.calls[0];
    const body = JSON.parse(opts.body);
    expect(body.videoData).toBe('base64data');
    expect(body.duration).toBe(3.5);
  });

  it('includes optional fields when provided', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'moment-1' }));
    await saveMoment({
      compositionId: 'comp-1',
      beat: 32,
      videoData: 'base64data',
      thumbnailData: 'thumb-base64',
      duration: 10.0,
    });
    const [, opts] = mockFetch.mock.calls[0];
    const body = JSON.parse(opts.body);
    expect(body.compositionId).toBe('comp-1');
    expect(body.beat).toBe(32);
    expect(body.thumbnailData).toBe('thumb-base64');
  });

  it('returns the moment id on success', async () => {
    mockFetch.mockResolvedValue(mockOkResponse({ id: 'moment-xyz' }));
    const result = await saveMoment({ videoData: 'data', duration: 1.0 });
    expect(result.id).toBe('moment-xyz');
  });

  it('throws on non-OK response (413 — payload too large)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(413));
    await expect(
      saveMoment({ videoData: 'huge-data', duration: 60.0 })
    ).rejects.toThrow('Moment save failed: 413');
  });

  it('throws on server error (500)', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(500));
    await expect(
      saveMoment({ videoData: 'data', duration: 1.0 })
    ).rejects.toThrow('Moment save failed: 500');
  });
});

// ── GalleryItem Type Contract ────────────────────────────────

describe('GalleryItem type contract', () => {
  it('required fields are id, title, trackCount, publishedAt', () => {
    const item: GalleryItem = {
      id: 'test-1',
      title: 'Test',
      trackCount: 3,
      publishedAt: '2026-03-01T00:00:00Z',
    };
    expect(item.id).toBeDefined();
    expect(item.title).toBeDefined();
    expect(item.trackCount).toBeDefined();
    expect(item.publishedAt).toBeDefined();
  });

  it('optional fields include author, genre, tempo, provenance', () => {
    const item: GalleryItem = {
      id: 'test-2',
      title: 'Full Item',
      author: 'Claude',
      genre: 'jazz',
      tempo: 120,
      trackCount: 5,
      publishedAt: '2026-03-01T00:00:00Z',
      provenance: {
        originalId: 'orig-1',
        originalTitle: 'Original Song',
        originalAuthor: 'First Author',
        forkDate: '2026-03-02T00:00:00Z',
        generation: 2,
      },
    };
    expect(item.author).toBe('Claude');
    expect(item.genre).toBe('jazz');
    expect(item.tempo).toBe(120);
    expect(item.provenance).toBeDefined();
    expect(item.provenance!.generation).toBe(2);
  });

  it('provenance tracks fork lineage with originalId and generation', () => {
    const provenance = {
      originalId: 'root-1',
      originalTitle: 'Root Song',
      forkDate: '2026-03-01T00:00:00Z',
      generation: 3,
    };
    expect(provenance.originalId).toBe('root-1');
    expect(provenance.generation).toBe(3);
  });
});

// ── Error Message Consistency ────────────────────────────────

describe('error message consistency', () => {
  it('fetchGallery includes status code in error', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(502));
    try {
      await fetchGallery();
    } catch (e: any) {
      expect(e.message).toMatch(/502/);
    }
  });

  it('fetchComposition includes status code in error', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(503));
    try {
      await fetchComposition('test');
    } catch (e: any) {
      expect(e.message).toMatch(/503/);
    }
  });

  it('publishComposition includes status code in error', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(422));
    try {
      await publishComposition({}, 'test');
    } catch (e: any) {
      expect(e.message).toMatch(/422/);
    }
  });

  it('forkComposition includes status code in error', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(409));
    try {
      await forkComposition('test');
    } catch (e: any) {
      expect(e.message).toMatch(/409/);
    }
  });

  it('saveMoment includes status code in error', async () => {
    mockFetch.mockResolvedValue(mockErrorResponse(429));
    try {
      await saveMoment({ videoData: 'x', duration: 1 });
    } catch (e: any) {
      expect(e.message).toMatch(/429/);
    }
  });
});
