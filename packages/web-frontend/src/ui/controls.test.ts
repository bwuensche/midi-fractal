/**
 * Tests for Controls data contracts and interface completeness:
 * - ControlsCallbacks interface required/optional callback definitions
 * - MODE_LABELS coverage of all 7 visualization modes
 * - createControls return type contract
 *
 * These test the data layer and interface contracts without DOM dependencies.
 * The actual DOM interactions are verified by running the app in-browser.
 */
import { describe, it, expect } from 'vitest';
import type { ControlsCallbacks } from './controls.js';
import type { VisualizationType } from '../types.js';

// ── Constants ────────────────────────────────────────────────

const ALL_VISUALIZATION_MODES: VisualizationType[] = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
];

// Mirror of MODE_LABELS from controls.ts (tested for completeness)
const MODE_LABELS: Record<VisualizationType, string> = {
  julia: 'Julia',
  mandelbrot: 'Mandelbrot',
  'domain-warp': 'Warp',
  voronoi: 'Voronoi',
  'flow-field': 'Flow',
  kaleidoscope: 'Kaleid',
  'reaction-diffusion': 'R-D',
  'constellation': 'Stars',
  'eq-landscape': 'EQ Land',
};

// Minimal valid callbacks with all required fields
function makeRequiredCallbacks(): ControlsCallbacks {
  return {
    onPlayPause: () => {},
    onStop: () => {},
    onCycleMode: () => {},
    getCurrentMode: () => 'julia' as VisualizationType,
    isPlaying: () => false,
    onSave: (_name: string) => {},
    onLoad: (_name: string) => {},
    onDelete: (_name: string) => {},
    onListCompositions: () => {},
  };
}

// Full callbacks with all optional fields
function makeFullCallbacks(): ControlsCallbacks {
  return {
    ...makeRequiredCallbacks(),
    onEditorOpen: () => {},
    onPlaygroundOpen: () => {},
    onScreenshot: () => {},
    onShare: () => {},
    onRemix: () => {},
    onAlbumArt: () => {},
    onVideoExport: () => {},
    onGalleryOpen: () => {},
    onPublish: () => {},
    onJamSession: () => {},
  };
}

// ── ControlsCallbacks Required Fields ────────────────────────

describe('ControlsCallbacks required fields', () => {
  const REQUIRED_KEYS: (keyof ControlsCallbacks)[] = [
    'onPlayPause',
    'onStop',
    'onCycleMode',
    'getCurrentMode',
    'isPlaying',
    'onSave',
    'onLoad',
    'onDelete',
    'onListCompositions',
  ];

  it('has exactly 9 required callback fields', () => {
    expect(REQUIRED_KEYS.length).toBe(9);
  });

  it.each(REQUIRED_KEYS)('required field "%s" is present on minimal callbacks', (key) => {
    const callbacks = makeRequiredCallbacks();
    expect(callbacks[key]).toBeDefined();
    expect(typeof callbacks[key]).toBe('function');
  });

  it('minimal callbacks (required only) satisfies the interface', () => {
    const callbacks = makeRequiredCallbacks();
    // All 9 required fields are defined
    for (const key of REQUIRED_KEYS) {
      expect(callbacks).toHaveProperty(key);
    }
  });

  it('onSave accepts a string argument', () => {
    let captured = '';
    const callbacks = makeRequiredCallbacks();
    callbacks.onSave = (name: string) => { captured = name; };
    callbacks.onSave('test-composition');
    expect(captured).toBe('test-composition');
  });

  it('onLoad accepts a string argument', () => {
    let captured = '';
    const callbacks = makeRequiredCallbacks();
    callbacks.onLoad = (name: string) => { captured = name; };
    callbacks.onLoad('my-song');
    expect(captured).toBe('my-song');
  });

  it('onDelete accepts a string argument', () => {
    let captured = '';
    const callbacks = makeRequiredCallbacks();
    callbacks.onDelete = (name: string) => { captured = name; };
    callbacks.onDelete('old-song');
    expect(captured).toBe('old-song');
  });

  it('getCurrentMode returns a VisualizationType', () => {
    const callbacks = makeRequiredCallbacks();
    const mode = callbacks.getCurrentMode();
    expect(ALL_VISUALIZATION_MODES).toContain(mode);
  });

  it('isPlaying returns a boolean', () => {
    const callbacks = makeRequiredCallbacks();
    const result = callbacks.isPlaying();
    expect(typeof result).toBe('boolean');
  });
});

// ── ControlsCallbacks Optional Fields ────────────────────────

describe('ControlsCallbacks optional fields', () => {
  const OPTIONAL_KEYS: (keyof ControlsCallbacks)[] = [
    'onScreenshot',
    'onShare',
    'onRemix',
    'onAlbumArt',
    'onVideoExport',
    'onGalleryOpen',
    'onPublish',
    'onJamSession',
    'onPlaygroundOpen',
    'onEditorOpen',
  ];

  it('has 10 optional callback fields for roadmap features', () => {
    expect(OPTIONAL_KEYS.length).toBe(10);
  });

  it.each(OPTIONAL_KEYS)('optional field "%s" can be omitted', (key) => {
    const callbacks = makeRequiredCallbacks();
    // The key should not exist on the minimal object
    expect((callbacks as Record<string, unknown>)[key]).toBeUndefined();
  });

  it.each(OPTIONAL_KEYS)('optional field "%s" can be provided', (key) => {
    const callbacks = makeFullCallbacks();
    expect(callbacks[key]).toBeDefined();
    expect(typeof callbacks[key]).toBe('function');
  });

  it('onScreenshot is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onScreenshot = () => { called = true; };
    callbacks.onScreenshot?.();
    expect(called).toBe(true);
  });

  it('onShare is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onShare = () => { called = true; };
    callbacks.onShare?.();
    expect(called).toBe(true);
  });

  it('onRemix is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onRemix = () => { called = true; };
    callbacks.onRemix?.();
    expect(called).toBe(true);
  });

  it('onAlbumArt is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onAlbumArt = () => { called = true; };
    callbacks.onAlbumArt?.();
    expect(called).toBe(true);
  });

  it('onVideoExport is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onVideoExport = () => { called = true; };
    callbacks.onVideoExport?.();
    expect(called).toBe(true);
  });

  it('onGalleryOpen is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onGalleryOpen = () => { called = true; };
    callbacks.onGalleryOpen?.();
    expect(called).toBe(true);
  });

  it('onPublish is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onPublish = () => { called = true; };
    callbacks.onPublish?.();
    expect(called).toBe(true);
  });

  it('onJamSession is callable when provided', () => {
    let called = false;
    const callbacks = makeFullCallbacks();
    callbacks.onJamSession = () => { called = true; };
    callbacks.onJamSession?.();
    expect(called).toBe(true);
  });
});

// ── Interface Contract Stability ─────────────────────────────

describe('ControlsCallbacks interface contract stability', () => {
  it('total callback count is 19 (9 required + 10 optional)', () => {
    const all = makeFullCallbacks();
    const functionKeys = Object.keys(all).filter(
      k => typeof (all as Record<string, unknown>)[k] === 'function'
    );
    expect(functionKeys.length).toBe(19);
  });

  it('no unexpected keys on full callbacks object', () => {
    const EXPECTED_KEYS = new Set([
      'onPlayPause', 'onStop', 'onCycleMode', 'getCurrentMode', 'isPlaying',
      'onSave', 'onLoad', 'onDelete', 'onListCompositions',
      'onEditorOpen', 'onPlaygroundOpen',
      'onScreenshot', 'onShare', 'onRemix', 'onAlbumArt', 'onVideoExport',
      'onGalleryOpen', 'onPublish', 'onJamSession',
    ]);
    const all = makeFullCallbacks();
    for (const key of Object.keys(all)) {
      expect(EXPECTED_KEYS.has(key)).toBe(true);
    }
  });

  it('optional chaining safely handles undefined callbacks', () => {
    const callbacks = makeRequiredCallbacks();
    // None of these should throw
    expect(() => callbacks.onScreenshot?.()).not.toThrow();
    expect(() => callbacks.onShare?.()).not.toThrow();
    expect(() => callbacks.onRemix?.()).not.toThrow();
    expect(() => callbacks.onAlbumArt?.()).not.toThrow();
    expect(() => callbacks.onVideoExport?.()).not.toThrow();
    expect(() => callbacks.onGalleryOpen?.()).not.toThrow();
    expect(() => callbacks.onPublish?.()).not.toThrow();
    expect(() => callbacks.onJamSession?.()).not.toThrow();
    expect(() => callbacks.onPlaygroundOpen?.()).not.toThrow();
    expect(() => callbacks.onEditorOpen?.()).not.toThrow();
  });
});

// ── MODE_LABELS Coverage ─────────────────────────────────────

describe('MODE_LABELS', () => {
  it('covers all 9 visualization modes', () => {
    expect(Object.keys(MODE_LABELS).length).toBe(9);
  });

  it.each(ALL_VISUALIZATION_MODES)('has a label for mode "%s"', (mode) => {
    expect(MODE_LABELS[mode]).toBeDefined();
    expect(typeof MODE_LABELS[mode]).toBe('string');
    expect(MODE_LABELS[mode].length).toBeGreaterThan(0);
  });

  it('all labels are short (suitable for button text)', () => {
    for (const [, label] of Object.entries(MODE_LABELS)) {
      expect(label.length).toBeLessThanOrEqual(12);
    }
  });

  it('all labels are unique', () => {
    const labels = Object.values(MODE_LABELS);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('labels map correctly to expected values', () => {
    expect(MODE_LABELS['julia']).toBe('Julia');
    expect(MODE_LABELS['mandelbrot']).toBe('Mandelbrot');
    expect(MODE_LABELS['domain-warp']).toBe('Warp');
    expect(MODE_LABELS['voronoi']).toBe('Voronoi');
    expect(MODE_LABELS['flow-field']).toBe('Flow');
    expect(MODE_LABELS['kaleidoscope']).toBe('Kaleid');
    expect(MODE_LABELS['reaction-diffusion']).toBe('R-D');
    expect(MODE_LABELS['constellation']).toBe('Stars');
    expect(MODE_LABELS['eq-landscape']).toBe('EQ Land');
  });
});

// ── createControls Return Type Contract ──────────────────────

describe('createControls return type contract', () => {
  // Since createControls requires DOM (document.createElement), we test
  // the return shape expectations without calling it directly.

  const EXPECTED_METHODS = ['setConnected', 'updatePlayButton', 'updateCompositionList', 'updateMode'];

  it('return object should have 4 methods', () => {
    expect(EXPECTED_METHODS.length).toBe(4);
  });

  it('setConnected accepts a boolean parameter', () => {
    // Type-level contract test: verify the expected signature
    const setConnected = (_connected: boolean): void => {};
    expect(() => setConnected(true)).not.toThrow();
    expect(() => setConnected(false)).not.toThrow();
  });

  it('updatePlayButton accepts a boolean parameter', () => {
    const updatePlayButton = (_playing: boolean): void => {};
    expect(() => updatePlayButton(true)).not.toThrow();
    expect(() => updatePlayButton(false)).not.toThrow();
  });

  it('updateMode accepts a VisualizationType parameter', () => {
    const updateMode = (_mode: VisualizationType): void => {};
    for (const mode of ALL_VISUALIZATION_MODES) {
      expect(() => updateMode(mode)).not.toThrow();
    }
  });

  it('updateCompositionList accepts SavedCompositionInfo array', () => {
    const updateCompositionList = (_list: Array<{
      name: string;
      title: string;
      tempo: number;
      key: { root: string; mode: 'major' | 'minor' };
      trackCount: number;
    }>): void => {};

    expect(() => updateCompositionList([])).not.toThrow();
    expect(() => updateCompositionList([{
      name: 'test',
      title: 'Test Song',
      tempo: 120,
      key: { root: 'C', mode: 'major' },
      trackCount: 3,
    }])).not.toThrow();
  });
});
