/**
 * Tests for Router class data contracts and integration behavior:
 * - Route type union completeness
 * - Hash-to-route mapping
 * - Default route behavior
 * - QueryParams interface fields
 * - OBS mode detection from query params
 * - Navigation hash setting
 * - Route change listener registration
 *
 * Since vitest runs in Node (no jsdom), we mock the window object before
 * importing Router. The Router constructor accesses window.location.hash,
 * window.location.search, and window.addEventListener.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';

// ── Window Mock ──────────────────────────────────────────────

// We need to set up a complete window.location mock because Router
// accesses it in the constructor and in static methods.

let hashValue = '';
let searchValue = '';
const hashChangeListeners: Function[] = [];

function setupWindowMock(hash: string, search: string = '') {
  hashValue = hash;
  searchValue = search;
  hashChangeListeners.length = 0;

  const locationObj: any = {
    get hash() { return hashValue; },
    set hash(v: string) { hashValue = v; },
    get search() { return searchValue; },
    set search(v: string) { searchValue = v; },
    get href() { return `http://localhost${searchValue}${hashValue}`; },
  };

  // If globalThis.window doesn't exist (pure Node), create it
  if (typeof globalThis.window === 'undefined') {
    (globalThis as any).window = {
      location: locationObj,
      addEventListener: vi.fn((event: string, cb: Function) => {
        if (event === 'hashchange') hashChangeListeners.push(cb);
      }),
    };
  } else {
    // Patch existing window
    Object.defineProperty(window, 'location', {
      value: locationObj,
      writable: true,
      configurable: true,
    });
    if (!(window as any)._addEventListenerMocked) {
      (window as any).addEventListener = vi.fn((event: string, cb: Function) => {
        if (event === 'hashchange') hashChangeListeners.push(cb);
      });
      (window as any)._addEventListenerMocked = true;
    } else {
      (window.addEventListener as ReturnType<typeof vi.fn>).mockClear();
    }
  }
}

// Re-import Router fresh for each test to avoid constructor caching issues.
// Since ES modules are cached, we use dynamic import with cache busting.
// However, for vitest, we can just import once since Router reads
// window.location at construction time, and we set it before constructing.

import { Router } from './router.js';
import type { Route, QueryParams, RouteChangeCallback } from './router.js';

beforeEach(() => {
  setupWindowMock('', '');
});

// ── Route Type Union ─────────────────────────────────────────

describe('Route type union', () => {
  const ALL_ROUTES: Route[] = ['viewer', 'editor', 'playground', 'gallery'];

  it('includes exactly 4 route values', () => {
    expect(ALL_ROUTES.length).toBe(4);
  });

  it('includes viewer', () => {
    expect(ALL_ROUTES).toContain('viewer');
  });

  it('includes editor', () => {
    expect(ALL_ROUTES).toContain('editor');
  });

  it('includes playground', () => {
    expect(ALL_ROUTES).toContain('playground');
  });

  it('includes gallery', () => {
    expect(ALL_ROUTES).toContain('gallery');
  });

  it('has unique values', () => {
    expect(new Set(ALL_ROUTES).size).toBe(ALL_ROUTES.length);
  });
});

// ── Default Route ────────────────────────────────────────────

describe('default route', () => {
  it('is "viewer" when hash is empty', () => {
    setupWindowMock('');
    const router = new Router();
    expect(router.getRoute()).toBe('viewer');
  });

  it('is "viewer" when hash is "#/"', () => {
    setupWindowMock('#/');
    const router = new Router();
    expect(router.getRoute()).toBe('viewer');
  });

  it('is "viewer" when hash is "#"', () => {
    setupWindowMock('#');
    const router = new Router();
    expect(router.getRoute()).toBe('viewer');
  });
});

// ── Hash to Route Mapping ────────────────────────────────────

describe('hash to route mapping', () => {
  it('#/editor maps to "editor"', () => {
    setupWindowMock('#/editor');
    const router = new Router();
    expect(router.getRoute()).toBe('editor');
  });

  it('#/playground maps to "playground"', () => {
    setupWindowMock('#/playground');
    const router = new Router();
    expect(router.getRoute()).toBe('playground');
  });

  it('#/gallery maps to "gallery"', () => {
    setupWindowMock('#/gallery');
    const router = new Router();
    expect(router.getRoute()).toBe('gallery');
  });

  it('unknown hash "#/settings" maps to "viewer"', () => {
    setupWindowMock('#/settings');
    const router = new Router();
    expect(router.getRoute()).toBe('viewer');
  });

  it('unknown hash "#/about" maps to "viewer"', () => {
    setupWindowMock('#/about');
    const router = new Router();
    expect(router.getRoute()).toBe('viewer');
  });

  it('random hash "#/xyz123" maps to "viewer"', () => {
    setupWindowMock('#/xyz123');
    const router = new Router();
    expect(router.getRoute()).toBe('viewer');
  });

  it('hash with trailing slash "#/editor/" maps to "viewer" (strict match)', () => {
    setupWindowMock('#/editor/');
    const router = new Router();
    // parseHash uses strict equality, so trailing slash does not match
    expect(router.getRoute()).toBe('viewer');
  });
});

// ── QueryParams Interface ────────────────────────────────────

describe('QueryParams interface', () => {
  it('has obs, bg, composition, and jam fields', () => {
    setupWindowMock('', '');
    const router = new Router();
    const params = router.getQueryParams();
    expect(params).toHaveProperty('obs');
    expect(params).toHaveProperty('bg');
    expect(params).toHaveProperty('composition');
    expect(params).toHaveProperty('jam');
  });

  it('obs is boolean', () => {
    setupWindowMock('', '');
    const router = new Router();
    expect(typeof router.getQueryParams().obs).toBe('boolean');
  });

  it('bg defaults to null when not present', () => {
    setupWindowMock('', '');
    const router = new Router();
    expect(router.getQueryParams().bg).toBeNull();
  });

  it('composition defaults to null when not present', () => {
    setupWindowMock('', '');
    const router = new Router();
    expect(router.getQueryParams().composition).toBeNull();
  });

  it('parses bg from ?bg=dark', () => {
    setupWindowMock('', '?bg=dark');
    const router = new Router();
    expect(router.getQueryParams().bg).toBe('dark');
  });

  it('parses composition from ?c=my-song-id', () => {
    setupWindowMock('', '?c=my-song-id');
    const router = new Router();
    expect(router.getQueryParams().composition).toBe('my-song-id');
  });

  it('jam defaults to null when not present', () => {
    setupWindowMock('', '');
    const router = new Router();
    expect(router.getQueryParams().jam).toBeNull();
  });

  it('parses jam session code from ?jam=ABC123', () => {
    setupWindowMock('', '?jam=ABC123');
    const router = new Router();
    expect(router.getQueryParams().jam).toBe('ABC123');
  });

  it('parses multiple query params together', () => {
    setupWindowMock('#/gallery', '?obs=1&bg=black&c=song-123');
    const router = new Router();
    const params = router.getQueryParams();
    expect(params.obs).toBe(true);
    expect(params.bg).toBe('black');
    expect(params.composition).toBe('song-123');
  });

  it('parses jam alongside other params', () => {
    setupWindowMock('', '?jam=XYZ789&bg=green');
    const router = new Router();
    const params = router.getQueryParams();
    expect(params.jam).toBe('XYZ789');
    expect(params.bg).toBe('green');
  });
});

// ── OBS Mode Detection ───────────────────────────────────────

describe('isOBSMode', () => {
  it('returns false when no OBS params present', () => {
    setupWindowMock('', '');
    const router = new Router();
    expect(router.isOBSMode()).toBe(false);
  });

  it('detects ?obs=1', () => {
    setupWindowMock('', '?obs=1');
    const router = new Router();
    expect(router.isOBSMode()).toBe(true);
  });

  it('detects ?stream=1', () => {
    setupWindowMock('', '?stream=1');
    const router = new Router();
    expect(router.isOBSMode()).toBe(true);
  });

  it('detects ?clean=1', () => {
    setupWindowMock('', '?clean=1');
    const router = new Router();
    expect(router.isOBSMode()).toBe(true);
  });

  it('detects ?obs (param present without value)', () => {
    setupWindowMock('', '?obs');
    const router = new Router();
    expect(router.isOBSMode()).toBe(true);
  });

  it('detects ?stream (param present without value)', () => {
    setupWindowMock('', '?stream');
    const router = new Router();
    expect(router.isOBSMode()).toBe(true);
  });

  it('detects ?clean (param present without value)', () => {
    setupWindowMock('', '?clean');
    const router = new Router();
    expect(router.isOBSMode()).toBe(true);
  });

  it('returns false for unrelated params like ?mode=obs', () => {
    setupWindowMock('', '?mode=obs');
    const router = new Router();
    expect(router.isOBSMode()).toBe(false);
  });
});

// ── Navigation ───────────────────────────────────────────────

describe('navigate', () => {
  it('sets hash to #/editor for editor route', () => {
    setupWindowMock('');
    const router = new Router();
    router.navigate('editor');
    expect(window.location.hash).toBe('#/editor');
  });

  it('sets hash to #/playground for playground route', () => {
    setupWindowMock('');
    const router = new Router();
    router.navigate('playground');
    expect(window.location.hash).toBe('#/playground');
  });

  it('sets hash to #/gallery for gallery route', () => {
    setupWindowMock('');
    const router = new Router();
    router.navigate('gallery');
    expect(window.location.hash).toBe('#/gallery');
  });

  it('sets hash to #/ for viewer route', () => {
    setupWindowMock('#/editor');
    const router = new Router();
    router.navigate('viewer');
    expect(window.location.hash).toBe('#/');
  });
});

// ── Route Change Listener ────────────────────────────────────

describe('onChange listener', () => {
  it('registers a hashchange event listener on window', () => {
    setupWindowMock('');
    new Router();
    expect(window.addEventListener).toHaveBeenCalledWith('hashchange', expect.any(Function));
  });

  it('onChange accepts a callback function', () => {
    setupWindowMock('');
    const router = new Router();
    const cb: RouteChangeCallback = (_route: Route) => {};
    expect(() => router.onChange(cb)).not.toThrow();
  });

  it('multiple onChange callbacks can be registered', () => {
    setupWindowMock('');
    const router = new Router();
    const cb1: RouteChangeCallback = () => {};
    const cb2: RouteChangeCallback = () => {};
    expect(() => {
      router.onChange(cb1);
      router.onChange(cb2);
    }).not.toThrow();
  });
});

// ── Static parseQueryParams ──────────────────────────────────

describe('Router.parseQueryParams (static)', () => {
  it('returns a QueryParams object', () => {
    setupWindowMock('', '');
    const params = Router.parseQueryParams();
    expect(params).toHaveProperty('obs');
    expect(params).toHaveProperty('bg');
    expect(params).toHaveProperty('composition');
    expect(params).toHaveProperty('jam');
  });

  it('obs is false when no relevant params', () => {
    setupWindowMock('', '?foo=bar');
    const params = Router.parseQueryParams();
    expect(params.obs).toBe(false);
  });

  it('obs is true when stream param is present', () => {
    setupWindowMock('', '?stream=true');
    const params = Router.parseQueryParams();
    expect(params.obs).toBe(true);
  });

  it('composition uses ?c param key', () => {
    setupWindowMock('', '?c=test-comp');
    const params = Router.parseQueryParams();
    expect(params.composition).toBe('test-comp');
  });
});

// ── Edge Cases ───────────────────────────────────────────────

describe('edge cases', () => {
  it('getRoute returns the current route without mutation', () => {
    setupWindowMock('#/gallery');
    const router = new Router();
    const route1 = router.getRoute();
    const route2 = router.getRoute();
    expect(route1).toBe(route2);
    expect(route1).toBe('gallery');
  });

  it('getQueryParams returns stable cached object', () => {
    setupWindowMock('', '?obs=1&bg=dark');
    const router = new Router();
    const params1 = router.getQueryParams();
    const params2 = router.getQueryParams();
    // Should return the same cached object
    expect(params1).toBe(params2);
  });

  it('isOBSMode is consistent with queryParams.obs', () => {
    setupWindowMock('', '?clean=1');
    const router = new Router();
    expect(router.isOBSMode()).toBe(router.getQueryParams().obs);
  });

  it('navigate to all routes and verify hash values', () => {
    setupWindowMock('');
    const router = new Router();
    const expectedHashes: Record<Route, string> = {
      editor: '#/editor',
      playground: '#/playground',
      gallery: '#/gallery',
      viewer: '#/',
    };
    for (const [route, expectedHash] of Object.entries(expectedHashes)) {
      router.navigate(route as Route);
      expect(window.location.hash).toBe(expectedHash);
    }
  });
});
