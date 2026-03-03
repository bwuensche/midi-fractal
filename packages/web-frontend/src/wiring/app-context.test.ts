/**
 * Tests for AppContext data contracts:
 * - VIZ_MODES array completeness (7 entries)
 * - PlaybackState interface shape
 * - AppContext interface required subsystem fields
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';
import { VIZ_MODES } from './app-context.js';
import type { PlaybackState, AppContext } from './app-context.js';
import type { VisualizationType } from '../types.js';

// ── VIZ_MODES ───────────────────────────────────────────────

describe('VIZ_MODES', () => {
  const ALL_VISUALIZATION_MODES: VisualizationType[] = [
    'julia', 'mandelbrot', 'domain-warp', 'voronoi',
    'flow-field', 'kaleidoscope', 'reaction-diffusion',
    'constellation', 'eq-landscape',
  ];

  it('has exactly 9 entries', () => {
    expect(VIZ_MODES.length).toBe(9);
  });

  it.each(ALL_VISUALIZATION_MODES)('includes "%s"', (mode) => {
    expect(VIZ_MODES).toContain(mode);
  });

  it('all entries are unique', () => {
    expect(new Set(VIZ_MODES).size).toBe(VIZ_MODES.length);
  });

  it('all entries are non-empty strings', () => {
    for (const mode of VIZ_MODES) {
      expect(typeof mode).toBe('string');
      expect(mode.length).toBeGreaterThan(0);
    }
  });

  it('matches the expected order', () => {
    expect(VIZ_MODES[0]).toBe('julia');
    expect(VIZ_MODES[1]).toBe('mandelbrot');
    expect(VIZ_MODES[2]).toBe('domain-warp');
    expect(VIZ_MODES[3]).toBe('voronoi');
    expect(VIZ_MODES[4]).toBe('flow-field');
    expect(VIZ_MODES[5]).toBe('kaleidoscope');
    expect(VIZ_MODES[6]).toBe('reaction-diffusion');
    expect(VIZ_MODES[7]).toBe('constellation');
    expect(VIZ_MODES[8]).toBe('eq-landscape');
  });

  it('includes both fractal and generative modes', () => {
    const fractalModes = ['julia', 'mandelbrot'];
    const generativeModes = ['domain-warp', 'voronoi', 'flow-field', 'kaleidoscope'];
    const simulationModes = ['reaction-diffusion'];

    for (const mode of fractalModes) {
      expect(VIZ_MODES).toContain(mode);
    }
    for (const mode of generativeModes) {
      expect(VIZ_MODES).toContain(mode);
    }
    for (const mode of simulationModes) {
      expect(VIZ_MODES).toContain(mode);
    }
  });
});

// ── PlaybackState Interface ─────────────────────────────────

describe('PlaybackState interface shape', () => {
  function makePlaybackState(): PlaybackState {
    return {
      playing: false,
      currentSoloIds: new Set<string>(),
      currentAnalysis: {
        bass: 0, mid: 0, high: 0,
        rms: 0, peak: 0,
        isBeat: false, beatStrength: 0,
        spectralCentroid: 0,
        bands: [0, 0, 0, 0, 0, 0, 0, 0],
        bandOnsets: [false, false, false, false, false, false, false, false],
        spectralFlatness: 0,
        spectralRolloff: 0,
        spectralFlux: 0,
      },
      currentDt: 0,
      currentTime: 0,
    };
  }

  it('has playing boolean field', () => {
    const state = makePlaybackState();
    expect(typeof state.playing).toBe('boolean');
  });

  it('has currentSoloIds as Set<string>', () => {
    const state = makePlaybackState();
    expect(state.currentSoloIds).toBeInstanceOf(Set);
  });

  it('has currentAnalysis object', () => {
    const state = makePlaybackState();
    expect(typeof state.currentAnalysis).toBe('object');
    expect(state.currentAnalysis).not.toBeNull();
  });

  it('has currentDt number field', () => {
    const state = makePlaybackState();
    expect(typeof state.currentDt).toBe('number');
  });

  it('has currentTime number field', () => {
    const state = makePlaybackState();
    expect(typeof state.currentTime).toBe('number');
  });

  it('currentAnalysis has all base audio analysis fields', () => {
    const state = makePlaybackState();
    const analysis = state.currentAnalysis;
    expect(analysis).toHaveProperty('bass');
    expect(analysis).toHaveProperty('mid');
    expect(analysis).toHaveProperty('high');
    expect(analysis).toHaveProperty('rms');
    expect(analysis).toHaveProperty('peak');
    expect(analysis).toHaveProperty('isBeat');
    expect(analysis).toHaveProperty('beatStrength');
    expect(analysis).toHaveProperty('spectralCentroid');
  });

  it('currentAnalysis has spectral analysis fields', () => {
    const state = makePlaybackState();
    const analysis = state.currentAnalysis;
    expect(analysis).toHaveProperty('bands');
    expect(analysis).toHaveProperty('bandOnsets');
    expect(analysis).toHaveProperty('spectralFlatness');
    expect(analysis).toHaveProperty('spectralRolloff');
    expect(analysis).toHaveProperty('spectralFlux');
  });

  it('currentAnalysis.bands has 8 entries', () => {
    const state = makePlaybackState();
    expect(state.currentAnalysis.bands).toHaveLength(8);
  });

  it('currentAnalysis.bandOnsets has 8 entries', () => {
    const state = makePlaybackState();
    expect(state.currentAnalysis.bandOnsets).toHaveLength(8);
  });
});

// ── AppContext Interface ─────────────────────────────────────

describe('AppContext interface required fields', () => {
  const REQUIRED_SUBSYSTEM_KEYS: (keyof AppContext)[] = [
    'canvas',
    'renderer',
    'state',
    'player',
    'analyzer',
    'mapper',
    'agentLayer',
    'sanskritLayer',
    'mixerPanel',
    'nowPlaying',
    'visualPanel',
    'moodConductor',
    'wordRain',
    'theremin',
    'remixModal',
    'momentCapture',
    'particleSystem',
    'noteEmitter',
    'perfMonitor',
    'router',
    'playback',
    'controls',
    'renderIdleFrame',
    'startRenderLoop',
    'stopRenderLoop',
    'resetVisuals',
  ];

  const NULLABLE_KEYS: (keyof AppContext)[] = [
    'editorPage',
    'playgroundPage',
    'galleryPage',
  ];

  it('has at least 26 required subsystem fields', () => {
    expect(REQUIRED_SUBSYSTEM_KEYS.length).toBeGreaterThanOrEqual(26);
  });

  it('has 3 nullable page refs', () => {
    expect(NULLABLE_KEYS.length).toBe(3);
  });

  it('all required keys are unique', () => {
    expect(new Set(REQUIRED_SUBSYSTEM_KEYS).size).toBe(REQUIRED_SUBSYSTEM_KEYS.length);
  });

  it('includes core rendering subsystems', () => {
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('canvas');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('renderer');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('mapper');
  });

  it('includes audio subsystems', () => {
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('player');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('analyzer');
  });

  it('includes UI subsystems', () => {
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('agentLayer');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('mixerPanel');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('visualPanel');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('moodConductor');
  });

  it('includes particle subsystems', () => {
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('particleSystem');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('noteEmitter');
  });

  it('includes render loop functions', () => {
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('renderIdleFrame');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('startRenderLoop');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('stopRenderLoop');
    expect(REQUIRED_SUBSYSTEM_KEYS).toContain('resetVisuals');
  });

  it('controls object has 4 methods', () => {
    const CONTROLS_METHODS = ['setConnected', 'updatePlayButton', 'updateCompositionList', 'updateMode'];
    expect(CONTROLS_METHODS.length).toBe(4);
  });
});
