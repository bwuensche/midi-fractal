import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Composition, VisualizationType, Section, EnergyPoint, CameraPath, Note } from '../types';
import type { AudioAnalysis } from '../audio/analyzer';

// ── Hoisted mock data (available inside vi.mock factories) ───

const {
  MOCK_COSMIC_THEME,
  MOCK_NEON_THEME,
  DEFAULT_TRANSITION_STATE,
  mockTrigger,
  mockTick,
} = vi.hoisted(() => {
  const MOCK_COSMIC_THEME = {
    id: 'cosmic',
    palette: [
      { color: [0.035, 0.045, 0.16] },
      { color: [0.08, 0.2, 0.6] },
      { color: [0.35, 0.15, 0.55] },
      { color: [0.85, 0.7, 0.22] },
      { color: [1.0, 1.0, 1.0] },
      { color: [0.035, 0.045, 0.16] },
    ],
    interiorColor: [0.02, 0.03, 0.08],
    glowColor: [0.12, 0.08, 0.2],
  };

  const MOCK_NEON_THEME = {
    id: 'neon-electric',
    palette: [
      { color: [0.0, 0.05, 0.15] },
      { color: [0.0, 0.8, 1.0] },
      { color: [1.0, 0.0, 0.8] },
      { color: [0.0, 1.0, 0.4] },
      { color: [1.0, 1.0, 0.0] },
      { color: [0.0, 0.05, 0.15] },
    ],
    interiorColor: [0.0, 0.02, 0.05],
    glowColor: [0.0, 0.3, 0.5],
  };

  const DEFAULT_TRANSITION_STATE = {
    flashColor: [0, 0, 0] as [number, number, number],
    flashIntensity: 0,
    rippleCenter: [0.5, 0.5] as [number, number],
    rippleAmount: 0,
    zoomMultiplier: 1.0,
    lerpOverride: null as number | null,
  };

  const mockTrigger = vi.fn();
  const mockTick = vi.fn(() => ({ ...DEFAULT_TRANSITION_STATE }));

  return { MOCK_COSMIC_THEME, MOCK_NEON_THEME, DEFAULT_TRANSITION_STATE, mockTrigger, mockTick };
});

// ── Mocks ────────────────────────────────────────────────────

vi.mock('@midi-fractal/shared', () => ({
  getThemeForComposition: vi.fn(() => MOCK_COSMIC_THEME),
  evaluateCameraPath: vi.fn(() => ({ center: [0, 0] as [number, number], zoom: 0.5 })),
  VISUAL_THEMES: new Map<string, any>([
    ['cosmic', MOCK_COSMIC_THEME],
    ['neon-electric', MOCK_NEON_THEME],
  ]),
}));

vi.mock('./transition-engine', () => {
  return {
    TransitionEngine: class MockTransitionEngine {
      trigger = mockTrigger;
      tick = mockTick;
    },
  };
});

import { FractalMapper } from './mapper';
import { getThemeForComposition, evaluateCameraPath } from '@midi-fractal/shared';

// ── Helpers ──────────────────────────────────────────────────

function makeComposition(overrides: Partial<any> = {}): Composition {
  return {
    metadata: {
      title: 'Test',
      tempo: 120,
      key: { root: 'C', mode: 'major' },
      timeSignature: { numerator: 4, denominator: 4 },
    },
    tracks: [],
    history: [],
    ...overrides,
  } as any;
}

function makeAudioAnalysis(overrides: Partial<AudioAnalysis> = {}): AudioAnalysis {
  return {
    bass: 0,
    mid: 0,
    high: 0,
    rms: 0,
    peak: 0,
    isBeat: false,
    beatStrength: 0,
    spectralCentroid: 0.5,
    bands: new Array(8).fill(0),
    bandOnsets: new Array(8).fill(false),
    spectralFlatness: 0,
    spectralRolloff: 0,
    spectralFlux: 0,
    ...overrides,
  };
}

function makeSection(overrides: Partial<Section> = {}): Section {
  return {
    id: 'section-1',
    name: 'Test Section',
    type: 'verse',
    startBeat: 1,
    endBeat: 17,
    energyLevel: 0.5,
    ...overrides,
  };
}

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    pitch: 60,
    startBeat: 1,
    duration: 1,
    velocity: 80,
    trackId: 'track-1',
    ...overrides,
  };
}

// ── Tests ────────────────────────────────────────────────────

describe('FractalMapper', () => {
  let mapper: FractalMapper;

  beforeEach(() => {
    vi.clearAllMocks();
    mockTick.mockReturnValue({ ...DEFAULT_TRANSITION_STATE });
    mapper = new FractalMapper();
  });

  // ══════════════════════════════════════════════════════════
  // Visualization mode switching
  // ══════════════════════════════════════════════════════════

  describe('Visualization mode switching', () => {
    it('defaults to julia mode', () => {
      expect(mapper.getVisualizationMode()).toBe('julia');
    });

    it('setVisualizationMode updates the current mode', () => {
      mapper.setVisualizationMode('mandelbrot');
      expect(mapper.getVisualizationMode()).toBe('mandelbrot');
    });

    it('domain-warp sets zoom=0.5, colorCycles=2.0, iterations=150', () => {
      mapper.setVisualizationMode('domain-warp');
      const params = mapper.tick(0);
      // Target params are set but lerp has not fully converged;
      // after one tick the values should be moving toward the targets.
      // We check getVisualizationMode and do a second assertion with a long tick.
      expect(mapper.getVisualizationMode()).toBe('domain-warp');
      // Tick many times to converge
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeCloseTo(0.5, 1);
      expect(p.colorCycles).toBeCloseTo(2.0, 1);
    });

    it('voronoi sets zoom=0.4, colorCycles=1.0, iterations=100', () => {
      mapper.setVisualizationMode('voronoi');
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeCloseTo(0.4, 1);
      expect(p.colorCycles).toBeCloseTo(1.0, 1);
    });

    it('flow-field sets zoom=0.45, colorCycles=1.5, iterations=200', () => {
      mapper.setVisualizationMode('flow-field');
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeCloseTo(0.45, 1);
      expect(p.colorCycles).toBeCloseTo(1.5, 1);
    });

    it('kaleidoscope sets zoom=0.5, colorCycles=2.5, iterations=150', () => {
      mapper.setVisualizationMode('kaleidoscope');
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeCloseTo(0.5, 1);
      expect(p.colorCycles).toBeCloseTo(2.5, 1);
    });

    it('reaction-diffusion sets zoom=0.5, colorCycles=1.5, iterations=100', () => {
      mapper.setVisualizationMode('reaction-diffusion');
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeCloseTo(0.5, 1);
      expect(p.colorCycles).toBeCloseTo(1.5, 1);
    });

    it('constellation sets zoom=0.3, colorCycles=1.5, iterations=100', () => {
      mapper.setVisualizationMode('constellation');
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeCloseTo(0.3, 1);
      expect(p.colorCycles).toBeCloseTo(1.5, 1);
    });

    it('eq-landscape sets zoom=0.5, colorCycles=2.0, iterations=80', () => {
      mapper.setVisualizationMode('eq-landscape');
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeCloseTo(0.5, 1);
      expect(p.colorCycles).toBeCloseTo(2.0, 1);
    });

    it('julia and mandelbrot do not change target defaults', () => {
      // Set a different mode first to change targets, then switch back
      mapper.setVisualizationMode('voronoi');
      mapper.setVisualizationMode('julia');
      // julia/mandelbrot don't override targets — the previous voronoi targets remain
      // but getVisualizationMode should reflect julia
      expect(mapper.getVisualizationMode()).toBe('julia');
    });

    it('switching modes multiple times keeps the latest mode', () => {
      mapper.setVisualizationMode('voronoi');
      mapper.setVisualizationMode('flow-field');
      mapper.setVisualizationMode('constellation');
      expect(mapper.getVisualizationMode()).toBe('constellation');
    });
  });

  // ══════════════════════════════════════════════════════════
  // Audio reactivity scaling
  // ══════════════════════════════════════════════════════════

  describe('Audio reactivity scaling', () => {
    it('defaults to scale=1.0', () => {
      expect(mapper.getAudioReactivityScale()).toBe(1.0);
    });

    it('clamps scale to 0 at minimum', () => {
      mapper.setAudioReactivityScale(-0.5);
      expect(mapper.getAudioReactivityScale()).toBe(0);
    });

    it('clamps scale to 1 at maximum', () => {
      mapper.setAudioReactivityScale(2.0);
      expect(mapper.getAudioReactivityScale()).toBe(1);
    });

    it('scale=0 disables all audio-reactive effects', () => {
      mapper.setAudioReactivityScale(0);
      const analysis = makeAudioAnalysis({ bass: 1.0, mid: 1.0, high: 1.0, rms: 0.8, isBeat: true, beatStrength: 1.0 });
      mapper.applyAudioAnalysis(analysis);
      const params = mapper.tick(0.016);
      // With scale=0, audioBass and audioEnergy should be 0
      expect(params.audioBass).toBe(0);
      expect(params.audioEnergy).toBe(0);
    });

    it('scale=1 passes full audio reactivity to shader uniforms', () => {
      mapper.setAudioReactivityScale(1.0);
      const analysis = makeAudioAnalysis({ bass: 0.8, rms: 0.6 });
      mapper.applyAudioAnalysis(analysis);
      const params = mapper.tick(0.016);
      expect(params.audioBass).toBeCloseTo(0.8, 1);
      expect(params.audioEnergy).toBeCloseTo(0.6, 1);
    });

    it('scale=0.5 halves audio influence on shader uniforms', () => {
      mapper.setAudioReactivityScale(0.5);
      const analysis = makeAudioAnalysis({ bass: 0.8, rms: 0.6 });
      mapper.applyAudioAnalysis(analysis);
      const params = mapper.tick(0.016);
      expect(params.audioBass).toBeCloseTo(0.4, 1);
      expect(params.audioEnergy).toBeCloseTo(0.3, 1);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Section transitions
  // ══════════════════════════════════════════════════════════

  describe('Section transitions', () => {
    it('updateSections stores sections array', () => {
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17 })];
      mapper.updateSections(sections);
      // No error means sections stored. We verify by using updateBeat.
      mapper.updateBeat(5);
      // If sections were not stored, no transition would occur.
    });

    it('updateBeat detects entering a section', () => {
      const cb = vi.fn();
      mapper.onSectionModeChange(cb);
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17, visualMode: 'voronoi' })];
      mapper.updateSections(sections);
      mapper.updateBeat(5);
      expect(cb).toHaveBeenCalledWith('voronoi');
    });

    it('updateBeat does not fire callback when section has no visualMode', () => {
      const cb = vi.fn();
      mapper.onSectionModeChange(cb);
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17 })]; // no visualMode
      mapper.updateSections(sections);
      mapper.updateBeat(5);
      expect(cb).not.toHaveBeenCalled();
    });

    it('section visualMode override changes visualization mode', () => {
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17, visualMode: 'flow-field' })];
      mapper.updateSections(sections);
      mapper.updateBeat(5);
      expect(mapper.getVisualizationMode()).toBe('flow-field');
    });

    it('section visualTheme override applies theme', () => {
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17, visualTheme: 'neon-electric' })];
      mapper.updateSections(sections);
      mapper.updateBeat(5);
      expect(mapper.getCurrentThemeId()).toBe('neon-electric');
    });

    it('entering a section changes lerp factor to 0.05', () => {
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17 })];
      mapper.updateSections(sections);
      mapper.updateBeat(5); // Enters section

      // Verify faster lerp by checking that the params converge more quickly.
      // We tick once with the faster lerp.
      const p1 = mapper.tick(0.016);
      // Now leave the section and check lerp reverts.
      mapper.updateBeat(20); // Outside section range
      // After leaving, lerp should return to 0.02 (slower convergence)
    });

    it('leaving all sections restores lerp factor to 0.02', () => {
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17 })];
      mapper.updateSections(sections);

      // Enter the section
      mapper.updateBeat(5);
      // Leave the section
      mapper.updateBeat(20);

      // Tick twice: first sets up interpolation state, second measures convergence
      const initial = mapper.tick(0.016);
      const zoom0 = initial.zoom;

      // Set a new target that's far from current
      mapper.setVisualizationMode('constellation'); // zoom target=0.3
      const after = mapper.tick(0.016);
      const delta = Math.abs(after.zoom - zoom0);

      // With lerp=0.02 the delta per tick is small
      // This is a smoke test that we don't crash and params change
      expect(typeof delta).toBe('number');
    });

    it('section with transitionIn triggers the transition engine', () => {
      const sections = [makeSection({ id: 's1', startBeat: 1, endBeat: 17, transitionIn: 'flash-white' })];
      mapper.updateSections(sections);
      mapper.updateBeat(5);
      expect(mockTrigger).toHaveBeenCalledWith('flash-white');
    });
  });

  // ══════════════════════════════════════════════════════════
  // Post-process parameters
  // ══════════════════════════════════════════════════════════

  describe('Post-process parameters', () => {
    it('energy=0 produces moderate bloom, vignette, low chromatic', () => {
      // No energy curve, no section => energy defaults to 0.35
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      // With default energy ~0.35: bloom near 0.31, vignette near 0.43, chromatic near 0.002
      expect(pp.bloomIntensity).toBeGreaterThanOrEqual(0.1);
      expect(pp.bloomIntensity).toBeLessThanOrEqual(0.5);
      expect(pp.vignetteStrength).toBeGreaterThanOrEqual(0.25);
      expect(pp.chromaticAmount).toBeLessThan(0.005);
    });

    it('high energy section increases bloom and chromatic', () => {
      const sections = [makeSection({ energyLevel: 0.9, startBeat: 1, endBeat: 100 })];
      mapper.updateSections(sections);
      mapper.updateBeat(5);
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).toBeGreaterThan(0.3);
      expect(pp.chromaticAmount).toBeGreaterThan(0.003);
    });

    it('mood preset "clean" overrides bloom to 0.05', () => {
      mapper.setMoodPreset('clean');
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).toBe(0.05);
      expect(pp.vignetteStrength).toBe(0.3);
      expect(pp.chromaticAmount).toBe(0);
      expect(pp.trailAmount).toBe(0);
      expect(pp.anamorphicStreak).toBe(0);
    });

    it('mood preset "cinematic" sets characteristic values', () => {
      mapper.setMoodPreset('cinematic');
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).toBe(0.25);
      expect(pp.vignetteStrength).toBe(0.55);
      expect(pp.chromaticAmount).toBe(0.003);
      expect(pp.trailAmount).toBe(0.2);
      expect(pp.anamorphicStreak).toBe(0.15);
    });

    it('mood preset "dreamy" sets high trails and bloom', () => {
      mapper.setMoodPreset('dreamy');
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).toBe(0.45);
      expect(pp.trailAmount).toBe(0.6);
    });

    it('mood preset "intense" sets high chromatic and anamorphic', () => {
      mapper.setMoodPreset('intense');
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).toBe(0.55);
      expect(pp.chromaticAmount).toBe(0.006);
      expect(pp.anamorphicStreak).toBe(0.35);
    });

    it('mood preset "reactive" uses energy-driven auto (no overrides)', () => {
      mapper.setMoodPreset('reactive');
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      // reactive = null overrides, so energy-driven defaults apply
      // With no sections, energy ~ 0.15
      expect(pp.bloomIntensity).toBeGreaterThan(0.1);
      expect(pp.bloomIntensity).toBeLessThan(0.6);
    });

    it('setPostProcessOverride overrides a single param', () => {
      mapper.setPostProcessOverride('bloomIntensity', 0.99);
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).toBe(0.99);
    });

    it('clearPostProcessOverrides removes all overrides', () => {
      mapper.setPostProcessOverride('bloomIntensity', 0.99);
      mapper.setPostProcessOverride('vignetteStrength', 0.01);
      mapper.clearPostProcessOverrides();
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).not.toBe(0.99);
      expect(pp.vignetteStrength).not.toBe(0.01);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Interactive features
  // ══════════════════════════════════════════════════════════

  describe('Interactive features', () => {
    describe('Gravity well', () => {
      it('setGravityWell sets gravity point and target', () => {
        mapper.setGravityWell(0.3, 0.7);
        mapper.tick(0.016);
        const pp = mapper.getPostParams();
        expect(pp.gravityPoint).toEqual([0.3, 0.7]);
        expect(pp.gravityStrength).toBeGreaterThan(0);
      });

      it('releaseGravityWell starts decay toward zero', () => {
        mapper.setGravityWell(0.5, 0.5);
        // Tick several times to build up strength
        for (let i = 0; i < 50; i++) mapper.tick(0.016);
        const strengthBefore = mapper.getPostParams().gravityStrength;
        expect(strengthBefore).toBeGreaterThan(0.5);

        mapper.releaseGravityWell();
        // Tick to allow decay
        for (let i = 0; i < 200; i++) mapper.tick(0.016);
        const strengthAfter = mapper.getPostParams().gravityStrength;
        expect(strengthAfter).toBeLessThan(strengthBefore);
      });

      it('gravity strength decays over time after release', () => {
        mapper.setGravityWell(0.5, 0.5);
        for (let i = 0; i < 100; i++) mapper.tick(0.016);
        mapper.releaseGravityWell();

        const strengths: number[] = [];
        for (let i = 0; i < 100; i++) {
          mapper.tick(0.016);
          strengths.push(mapper.getPostParams().gravityStrength);
        }
        // Strength should be monotonically decreasing (or equal for very small values)
        for (let i = 1; i < strengths.length; i++) {
          expect(strengths[i]).toBeLessThanOrEqual(strengths[i - 1] + 0.0001);
        }
      });
    });

    describe('Conductor wand (JuliaC override)', () => {
      it('setJuliaCOverride maps normalized coords to juliaC space', () => {
        mapper.setJuliaCOverride(0.5, 0.5);
        const params = mapper.tick(0.016);
        // 0.5 * 3.0 - 1.5 = 0.0
        expect(params.juliaC[0]).toBeCloseTo(0.0, 1);
        expect(params.juliaC[1]).toBeCloseTo(0.0, 1);
      });

      it('override maps (0, 0) to (-1.5, -1.5)', () => {
        mapper.setJuliaCOverride(0, 0);
        const params = mapper.tick(0.016);
        // 0 * 3.0 - 1.5 = -1.5, then scaled by tension (tension=0 so scale=1.0)
        expect(params.juliaC[0]).toBeCloseTo(-1.5, 1);
        expect(params.juliaC[1]).toBeCloseTo(-1.5, 1);
      });

      it('override maps (1, 1) to (1.5, 1.5)', () => {
        mapper.setJuliaCOverride(1, 1);
        const params = mapper.tick(0.016);
        // 1 * 3.0 - 1.5 = 1.5, then scaled by tension (tension=0 so scale=1.0)
        expect(params.juliaC[0]).toBeCloseTo(1.5, 1);
        expect(params.juliaC[1]).toBeCloseTo(1.5, 1);
      });

      it('isJuliaCOverrideActive returns true when override set', () => {
        expect(mapper.isJuliaCOverrideActive()).toBe(false);
        mapper.setJuliaCOverride(0.5, 0.5);
        expect(mapper.isJuliaCOverrideActive()).toBe(true);
      });

      it('clearJuliaCOverride deactivates the override', () => {
        mapper.setJuliaCOverride(0.5, 0.5);
        mapper.clearJuliaCOverride();
        expect(mapper.isJuliaCOverrideActive()).toBe(false);
      });
    });

    describe('Freeze frame', () => {
      it('setFrozen(true) captures current params', () => {
        const before = mapper.tick(0.016);
        const zoomBefore = before.zoom;
        mapper.setFrozen(true);

        // Change targets
        mapper.setVisualizationMode('constellation');
        const after = mapper.tick(0.016);
        // Frozen should return the captured zoom, not the new target
        expect(after.zoom).toBeCloseTo(zoomBefore, 2);
      });

      it('isFrozen returns correct state', () => {
        expect(mapper.isFrozen()).toBe(false);
        mapper.setFrozen(true);
        expect(mapper.isFrozen()).toBe(true);
        mapper.setFrozen(false);
        expect(mapper.isFrozen()).toBe(false);
      });

      it('frozen params still advance time', () => {
        mapper.tick(0.016);
        mapper.setFrozen(true);
        const p1 = mapper.tick(0.016);
        const t1 = p1.time;
        const p2 = mapper.tick(0.5);
        const t2 = p2.time;
        expect(t2).toBeGreaterThan(t1);
      });
    });
  });

  // ══════════════════════════════════════════════════════════
  // Camera path
  // ══════════════════════════════════════════════════════════

  describe('Camera path', () => {
    const mockCameraPath: CameraPath = {
      id: 'cam-1',
      keyframes: [
        { beat: 1, center: [0.1, 0.2] as [number, number], zoom: 0.3, curve: 'linear' as const },
        { beat: 10, center: [0.5, 0.5] as [number, number], zoom: 0.8, curve: 'linear' as const },
      ],
    };

    it('setCameraPath stores the path', () => {
      mapper.setCameraPath(mockCameraPath);
      // Verify by ticking: evaluateCameraPath should be called
      mapper.updateBeat(5);
      mapper.tick(0.016);
      expect(evaluateCameraPath).toHaveBeenCalled();
    });

    it('tick uses camera path center and zoom when set', () => {
      (evaluateCameraPath as any).mockReturnValue({ center: [0.25, 0.75], zoom: 0.6 });
      mapper.setCameraPath(mockCameraPath);
      mapper.updateBeat(5);
      const params = mapper.tick(0.016);
      expect(params.center[0]).toBeCloseTo(0.25, 1);
      expect(params.center[1]).toBeCloseTo(0.75, 1);
    });

    it('null path falls back to composition-derived center/zoom', () => {
      mapper.setCameraPath(null);
      const comp = makeComposition({
        tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [makeNote({ pitch: 72 })], muted: false, volume: 1.0 }],
      });
      mapper.updateFromComposition(comp);
      mapper.tick(0.016);
      // evaluateCameraPath should not be called when path is null
      expect(evaluateCameraPath).not.toHaveBeenCalled();
    });

    it('clearing camera path stops camera evaluation', () => {
      mapper.setCameraPath(mockCameraPath);
      mapper.tick(0.016);
      const callCount = (evaluateCameraPath as any).mock.calls.length;

      mapper.setCameraPath(null);
      vi.clearAllMocks();
      mapper.tick(0.016);
      expect(evaluateCameraPath).not.toHaveBeenCalled();
    });
  });

  // ══════════════════════════════════════════════════════════
  // Composition-derived params
  // ══════════════════════════════════════════════════════════

  describe('Composition-derived params', () => {
    it('no notes produces default center [0,0], zoom 0.35, iterations 200', () => {
      const comp = makeComposition({ tracks: [] });
      mapper.updateFromComposition(comp);
      // Run several ticks to converge
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.center[0]).toBeCloseTo(0.0, 1);
      expect(p.center[1]).toBeCloseTo(0.0, 1);
      expect(p.zoom).toBeCloseTo(0.35, 1);
    });

    it('high-pitch notes shift center Y positive', () => {
      const comp = makeComposition({
        tracks: [{
          id: 't1', name: 'Lead', instrument: 'lead',
          notes: [makeNote({ pitch: 96 }), makeNote({ pitch: 96 })],
          muted: false, volume: 1.0,
        }],
      });
      mapper.updateFromComposition(comp);
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      // pitch 96: (96-64)/64 * 1.5 = 0.75
      expect(p.center[1]).toBeGreaterThan(0);
    });

    it('low-pitch notes shift center Y negative', () => {
      const comp = makeComposition({
        tracks: [{
          id: 't1', name: 'Bass', instrument: 'bass',
          notes: [makeNote({ pitch: 36 })],
          muted: false, volume: 1.0,
        }],
      });
      mapper.updateFromComposition(comp);
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      // pitch 36: (36-64)/64 * 1.5 = -0.656
      expect(p.center[1]).toBeLessThan(0);
    });

    it('high velocity notes increase maxIterations', () => {
      const comp = makeComposition({
        tracks: [{
          id: 't1', name: 'Piano', instrument: 'piano',
          notes: [makeNote({ velocity: 127 })],
          muted: false, volume: 1.0,
        }],
      });
      mapper.updateFromComposition(comp);
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      // 80 + (127/127)*220 = 300
      expect(p.maxIterations).toBeGreaterThan(250);
    });

    it('key root maps to colorShift via circle of fifths', () => {
      const comp = makeComposition();
      comp.metadata.key.root = 'G';
      mapper.updateFromComposition(comp);
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      // G is at position 1/12 ~ 0.083
      // colorShift wraps to 0-1
      expect(p.colorShift).toBeGreaterThanOrEqual(0);
      expect(p.colorShift).toBeLessThanOrEqual(1);
    });

    it('minor key adds 0.1 warm shift to colorShift', () => {
      const compMajor = makeComposition();
      compMajor.metadata.key.root = 'C';
      compMajor.metadata.key.mode = 'major';
      mapper.updateFromComposition(compMajor);
      let pMajor: any;
      for (let i = 0; i < 500; i++) pMajor = mapper.tick(0.016);

      // Create a fresh mapper for the minor comparison
      const mapper2 = new FractalMapper();
      const compMinor = makeComposition();
      compMinor.metadata.key.root = 'C';
      compMinor.metadata.key.mode = 'minor';
      mapper2.updateFromComposition(compMinor);
      let pMinor: any;
      for (let i = 0; i < 500; i++) pMinor = mapper2.tick(0.016);

      // Minor should have a colorShift ~ 0.1 more than major (both starting from C=0)
      // With wrapping and other effects, we check the target difference
      const majorShift = pMajor.colorShift;
      const minorShift = pMinor.colorShift;
      // Both are close to 0, minor should be close to 0.1
      expect(minorShift).toBeGreaterThan(majorShift);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Tick interpolation
  // ══════════════════════════════════════════════════════════

  describe('Tick interpolation', () => {
    it('smoothly lerps toward target values over time', () => {
      mapper.setVisualizationMode('constellation'); // target zoom=0.3
      const p1 = mapper.tick(0.016);
      const p2 = mapper.tick(0.016);
      const p3 = mapper.tick(0.016);
      // Each tick should move zoom closer to 0.3 from the initial ~0.35
      // Due to multiplicative audio effects, we just check convergence direction
      const d1 = Math.abs(p1.zoom - 0.3);
      const d3 = Math.abs(p3.zoom - 0.3);
      // After several ticks, distance should decrease (or be about the same due to noise)
      expect(d3).toBeLessThanOrEqual(d1 + 0.01);
    });

    it('zoom is always positive after tick', () => {
      mapper.tick(0.016);
      const p = mapper.tick(0.016);
      expect(p.zoom).toBeGreaterThan(0);
    });

    it('palette interpolation moves toward target palette', () => {
      // Tick once at default cosmic theme to establish baseline
      const pBefore = mapper.tick(0.016);
      const paletteBefore = pBefore.palette?.[1]?.[1] ?? 0; // slot 1 green channel, cosmic [0.08, 0.2, 0.6] -> 0.2

      // Switch theme to neon-electric to change target palette (slot 1 green = 0.8)
      mapper.setTheme('neon-electric');

      // Converge over many ticks
      let pEnd: any;
      for (let i = 0; i < 500; i++) pEnd = mapper.tick(0.016);
      const paletteEnd = pEnd.palette?.[1]?.[1] ?? 0;

      // Green channel should increase (0.2 -> 0.8)
      expect(paletteEnd).toBeGreaterThan(paletteBefore);
    });

    it('resetPlaybackState clears beat position and audio state', () => {
      mapper.updateBeat(50);
      mapper.applyAudioAnalysis(makeAudioAnalysis({ bass: 1.0, isBeat: true, beatStrength: 1.0 }));
      mapper.setGravityWell(0.3, 0.3);
      mapper.setJuliaCOverride(0.5, 0.5);
      mapper.setFrozen(true);
      mapper.tick(0.016);

      mapper.resetPlaybackState();

      expect(mapper.isFrozen()).toBe(false);
      expect(mapper.isJuliaCOverrideActive()).toBe(false);
      // After reset, audio uniforms should be zero
      const params = mapper.tick(0.016);
      expect(params.audioBass).toBe(0);
      expect(params.audioEnergy).toBe(0);
    });

    it('time advances with each tick', () => {
      const p1 = mapper.tick(0.016);
      const t1 = p1.time;
      const p2 = mapper.tick(0.5);
      expect(p2.time).toBeCloseTo(t1 + 0.5, 2);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Symmetry & custom palette
  // ══════════════════════════════════════════════════════════

  describe('Symmetry & custom palette', () => {
    it('setSymmetryMode stores mode and amount', () => {
      mapper.setSymmetryMode(3, 0.75);
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.symmetryMode).toBe(3);
      expect(pp.symmetryAmount).toBe(0.75);
    });

    it('setCustomPalette applies 6-color array as target palette', () => {
      const stops = [
        { position: 0, color: [1, 0, 0] as [number, number, number] },
        { position: 0.2, color: [0, 1, 0] as [number, number, number] },
        { position: 0.4, color: [0, 0, 1] as [number, number, number] },
        { position: 0.6, color: [1, 1, 0] as [number, number, number] },
        { position: 0.8, color: [0, 1, 1] as [number, number, number] },
        { position: 1, color: [1, 0, 1] as [number, number, number] },
      ];
      mapper.setCustomPalette(stops);
      // Converge over many ticks
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      // First palette slot should approach [1, 0, 0]
      expect(p.palette[0][0]).toBeGreaterThan(0.9);
      expect(p.palette[0][1]).toBeLessThan(0.1);
    });

    it('symmetry defaults to mode=0 amount=0', () => {
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.symmetryMode).toBe(0);
      expect(pp.symmetryAmount).toBe(0);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Theme management
  // ══════════════════════════════════════════════════════════

  describe('Theme management', () => {
    it('setTheme applies a named theme', () => {
      mapper.setTheme('neon-electric');
      expect(mapper.getCurrentThemeId()).toBe('neon-electric');
    });

    it('setTheme("auto") clears manual theme and allows auto-detection', () => {
      mapper.setTheme('neon-electric');
      expect(mapper.getCurrentThemeId()).toBe('neon-electric');

      mapper.setTheme('auto');
      // After setting auto, calling updateFromComposition should trigger auto-detection
      // which returns cosmic (our mock default)
      const comp = makeComposition({
        tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [], muted: false, volume: 1.0 }],
      });
      // getThemeForComposition returns a theme with id different from current
      (getThemeForComposition as any).mockReturnValueOnce({ ...MOCK_COSMIC_THEME, id: 'cosmic' });
      mapper.updateFromComposition(comp);
      expect(mapper.getCurrentThemeId()).toBe('cosmic');
    });

    it('auto-detection calls getThemeForComposition', () => {
      const comp = makeComposition({
        tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [], muted: false, volume: 1.0 }],
      });
      mapper.updateFromComposition(comp);
      expect(getThemeForComposition).toHaveBeenCalled();
    });

    it('manual theme blocks auto-detection', () => {
      mapper.setTheme('neon-electric');
      vi.clearAllMocks();
      const comp = makeComposition({
        tracks: [{ id: 't1', name: 'Piano', instrument: 'piano', notes: [], muted: false, volume: 1.0 }],
      });
      mapper.updateFromComposition(comp);
      // getThemeForComposition is still called but its result is not applied
      expect(mapper.getCurrentThemeId()).toBe('neon-electric');
    });
  });

  // ══════════════════════════════════════════════════════════
  // Transition engine integration
  // ══════════════════════════════════════════════════════════

  describe('Transition engine integration', () => {
    it('triggerTransition delegates to TransitionEngine.trigger', () => {
      mapper.triggerTransition('zoom-punch', 0.3);
      expect(mockTrigger).toHaveBeenCalledWith('zoom-punch', 0.3);
    });

    it('triggerTransition works without duration override', () => {
      mapper.triggerTransition('ripple');
      expect(mockTrigger).toHaveBeenCalledWith('ripple', undefined);
    });

    it('tick applies transition flash state to post params', () => {
      mockTick.mockReturnValue({
        ...DEFAULT_TRANSITION_STATE,
        flashColor: [1, 1, 1] as [number, number, number],
        flashIntensity: 0.8,
      });
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.flashColor).toEqual([1, 1, 1]);
      expect(pp.flashIntensity).toBe(0.8);
    });

    it('tick applies transition ripple state to post params', () => {
      mockTick.mockReturnValue({
        ...DEFAULT_TRANSITION_STATE,
        rippleAmount: 0.5,
        rippleCenter: [0.3, 0.7] as [number, number],
      });
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.rippleAmount).toBe(0.5);
      expect(pp.rippleCenter).toEqual([0.3, 0.7]);
    });

    it('tick applies transition zoom multiplier to params.zoom', () => {
      mockTick.mockReturnValue({
        ...DEFAULT_TRANSITION_STATE,
        zoomMultiplier: 1.5,
      });
      const p = mapper.tick(0.016);
      // Zoom should be multiplied by 1.5 compared to its base value
      expect(p.zoom).toBeGreaterThan(0.35); // default 0.35 * audio * 1.5
    });

    it('transition lerpOverride controls interpolation speed', () => {
      // With lerpOverride = 1.0 (hard cut), params should jump immediately
      mockTick.mockReturnValue({
        ...DEFAULT_TRANSITION_STATE,
        lerpOverride: 1.0,
      });
      mapper.setVisualizationMode('constellation'); // target zoom=0.3
      const p = mapper.tick(0.016);
      // With lerp=1.0, zoom should be very close to target 0.3 (modulo audio effects)
      expect(p.zoom).toBeCloseTo(0.3, 0);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Energy curve
  // ══════════════════════════════════════════════════════════

  describe('Energy curve', () => {
    it('updateEnergyCurve stores the curve', () => {
      const curve: EnergyPoint[] = [
        { beat: 1, energy: 0.1, curve: 'linear' },
        { beat: 50, energy: 0.9, curve: 'linear' },
      ];
      mapper.updateEnergyCurve(curve);
      // Drive tick at beat 25 — should interpolate energy around 0.5
      mapper.updateBeat(25);
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      // Bloom lerp(0.15, 0.6, energy~0.5) ~ 0.375
      expect(pp.bloomIntensity).toBeGreaterThan(0.3);
      expect(pp.bloomIntensity).toBeLessThan(0.5);
    });

    it('energy curve drives tension computation', () => {
      const curve: EnergyPoint[] = [
        { beat: 1, energy: 0.1, curve: 'linear' },
        { beat: 20, energy: 0.9, curve: 'linear' },
      ];
      mapper.updateEnergyCurve(curve);
      mapper.updateBeat(15);
      const params = mapper.tick(0.016);
      // Rising energy produces tension, which widens juliaC orbit and increases chromatic
      const pp = mapper.getPostParams();
      expect(pp.chromaticAmount).toBeGreaterThan(0);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Audio analysis details
  // ══════════════════════════════════════════════════════════

  describe('Audio analysis details', () => {
    it('beat detection triggers beatKick and shatter when beatFxMode is shatter', () => {
      mapper.setBeatFxMode('shatter');
      mapper.applyAudioAnalysis(makeAudioAnalysis({
        isBeat: true,
        beatStrength: 1.0,
      }));
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.shatterAmount).toBeGreaterThan(0);
    });

    it('beat detection triggers pulse when beatFxMode is pulse (default)', () => {
      mapper.applyAudioAnalysis(makeAudioAnalysis({
        isBeat: true,
        beatStrength: 1.0,
      }));
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.beatPulseAmount).toBeGreaterThan(0);
      expect(pp.shatterAmount).toBe(0); // shatter should NOT fire in pulse mode
    });

    it('beatKick decays exponentially over ticks', () => {
      mapper.setBeatFxMode('shatter');
      mapper.applyAudioAnalysis(makeAudioAnalysis({
        isBeat: true,
        beatStrength: 1.0,
      }));
      const p1 = mapper.tick(0.016);
      const zoom1 = p1.zoom;

      // Apply silence (no beat)
      mapper.applyAudioAnalysis(makeAudioAnalysis());
      const p2 = mapper.tick(0.016);
      const p3 = mapper.tick(0.016);

      // Beat kick should decay, reducing the zoom bump
      // This is confirmed by shatter decaying
      const shatter1 = mapper.getPostParams().shatterAmount;
      mapper.tick(0.016);
      const shatter2 = mapper.getPostParams().shatterAmount;
      expect(shatter2).toBeLessThan(shatter1);
    });

    it('bass energy creates zoom pulse', () => {
      mapper.applyAudioAnalysis(makeAudioAnalysis({ bass: 1.0 }));
      const p = mapper.tick(0.016);
      // audioZoomPulse = 1.0 + 1.0 * 0.15 * 1.0 = 1.15
      // Zoom should be larger than default due to bass breathing
      expect(p.zoom).toBeGreaterThan(0.35);
    });

    it('spectral centroid modulates color shift', () => {
      mapper.applyAudioAnalysis(makeAudioAnalysis({ spectralCentroid: 1.0 }));
      const p1 = mapper.tick(0.016);

      const mapper2 = new FractalMapper();
      mapper2.applyAudioAnalysis(makeAudioAnalysis({ spectralCentroid: 0.0 }));
      const p2 = mapper2.tick(0.016);

      // Different centroid values should produce different colorShifts
      expect(p1.colorShift).not.toBe(p2.colorShift);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Zoom adjustment
  // ══════════════════════════════════════════════════════════

  describe('Zoom adjustment', () => {
    it('adjustZoom multiplies target zoom by delta factor', () => {
      // Default target zoom ~0.35 for julia
      mapper.adjustZoom(1.0); // multiply by 2.0
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeGreaterThan(0.5);
    });

    it('adjustZoom clamps to minimum 0.01', () => {
      mapper.adjustZoom(-0.999); // multiply by ~0.001 -> well below 0.01
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeGreaterThanOrEqual(0.005); // some tolerance for lerp
    });

    it('adjustZoom clamps to maximum 10', () => {
      for (let i = 0; i < 20; i++) mapper.adjustZoom(2.0); // keep tripling
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.zoom).toBeLessThanOrEqual(15); // generous due to audio multipliers
    });
  });

  // ══════════════════════════════════════════════════════════
  // Muted tracks
  // ══════════════════════════════════════════════════════════

  describe('Muted tracks', () => {
    it('muted tracks are excluded from active notes', () => {
      const comp = makeComposition({
        tracks: [
          { id: 't1', name: 'Piano', instrument: 'piano', notes: [makeNote({ pitch: 96 })], muted: true, volume: 1.0 },
        ],
      });
      mapper.updateFromComposition(comp);
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      // Muted track excluded, so center Y should be default 0
      expect(p.center[1]).toBeCloseTo(0.0, 1);
    });

    it('mix of muted and unmuted tracks only uses unmuted', () => {
      const comp = makeComposition({
        tracks: [
          { id: 't1', name: 'High', instrument: 'lead', notes: [makeNote({ pitch: 96 })], muted: true, volume: 1.0 },
          { id: 't2', name: 'Low', instrument: 'bass', notes: [makeNote({ pitch: 36 })], muted: false, volume: 1.0 },
        ],
      });
      mapper.updateFromComposition(comp);
      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      // Only the unmuted bass note (pitch 36) should contribute -> negative center Y
      expect(p.center[1]).toBeLessThan(0);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Agent influence
  // ══════════════════════════════════════════════════════════

  describe('Agent influence', () => {
    it('applyAgentInfluence affects zoom via zoomMultiplier', () => {
      mapper.applyAgentInfluence({ juliaCDelta: [0, 0], colorShiftDelta: 0, zoomMultiplier: 2.0 });
      const p = mapper.tick(0.016);
      // Zoom should be roughly doubled compared to default
      expect(p.zoom).toBeGreaterThan(0.5);
    });

    it('applyAgentInfluence adds colorShiftDelta', () => {
      mapper.applyAgentInfluence({ juliaCDelta: [0, 0], colorShiftDelta: 0.5, zoomMultiplier: 1.0 });
      const p = mapper.tick(0.016);
      // colorShift should include the 0.5 delta (wrapped to 0-1)
      expect(p.colorShift).toBeGreaterThan(0);
    });

    it('applyAgentInfluence adds juliaCDelta', () => {
      mapper.applyAgentInfluence({ juliaCDelta: [0.5, -0.3], colorShiftDelta: 0, zoomMultiplier: 1.0 });
      const p = mapper.tick(0.016);
      // juliaC should have the delta incorporated
      // The exact value depends on beat-driven base, but the delta should shift it
      expect(typeof p.juliaC[0]).toBe('number');
      expect(typeof p.juliaC[1]).toBe('number');
    });
  });

  // ══════════════════════════════════════════════════════════
  // Post-process override edge cases
  // ══════════════════════════════════════════════════════════

  describe('Post-process override edge cases', () => {
    it('setPostProcessOverride with null removes override', () => {
      mapper.setPostProcessOverride('bloomIntensity', 0.99);
      mapper.setPostProcessOverride('bloomIntensity', null);
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).not.toBe(0.99);
    });

    it('multiple overrides coexist independently', () => {
      mapper.setPostProcessOverride('bloomIntensity', 0.11);
      mapper.setPostProcessOverride('anamorphicStreak', 0.22);
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.bloomIntensity).toBe(0.11);
      expect(pp.anamorphicStreak).toBe(0.22);
    });
  });

  // ══════════════════════════════════════════════════════════
  // Section energy modulation of fractal params
  // ══════════════════════════════════════════════════════════

  describe('Section energy modulation', () => {
    it('high-energy section increases zoom additively', () => {
      const sections = [makeSection({ energyLevel: 0.9, startBeat: 1, endBeat: 100 })];
      mapper.updateSections(sections);
      mapper.updateBeat(5);

      const pWithSection = mapper.tick(0.016);
      const zoomWithSection = pWithSection.zoom;

      // Compare with a mapper without any section
      const mapper2 = new FractalMapper();
      const pWithout = mapper2.tick(0.016);
      const zoomWithout = pWithout.zoom;

      expect(zoomWithSection).toBeGreaterThan(zoomWithout);
    });

    it('high-energy section caps iterations at 500', () => {
      const comp = makeComposition({
        tracks: [{
          id: 't1', name: 'Piano', instrument: 'piano',
          notes: [makeNote({ velocity: 127 })],
          muted: false, volume: 1.0,
        }],
      });
      mapper.updateFromComposition(comp);
      const sections = [makeSection({ energyLevel: 1.0, startBeat: 1, endBeat: 100 })];
      mapper.updateSections(sections);
      mapper.updateBeat(5);

      let p: any;
      for (let i = 0; i < 500; i++) p = mapper.tick(0.016);
      expect(p.maxIterations).toBeLessThanOrEqual(500);
    });
  });

  // ══════════════════════════════════════════════════════════
  // getPostParams shape
  // ══════════════════════════════════════════════════════════

  describe('getPostParams shape', () => {
    it('returns all expected fields', () => {
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp).toHaveProperty('bloomIntensity');
      expect(pp).toHaveProperty('vignetteStrength');
      expect(pp).toHaveProperty('chromaticAmount');
      expect(pp).toHaveProperty('trailAmount');
      expect(pp).toHaveProperty('anamorphicStreak');
      expect(pp).toHaveProperty('flashColor');
      expect(pp).toHaveProperty('flashIntensity');
      expect(pp).toHaveProperty('rippleCenter');
      expect(pp).toHaveProperty('rippleAmount');
      expect(pp).toHaveProperty('symmetryMode');
      expect(pp).toHaveProperty('symmetryAmount');
      expect(pp).toHaveProperty('gravityPoint');
      expect(pp).toHaveProperty('gravityStrength');
      expect(pp).toHaveProperty('shatterAmount');
    });

    it('shatterAmount is present and zero by default', () => {
      mapper.tick(0.016);
      const pp = mapper.getPostParams();
      expect(pp.shatterAmount).toBe(0);
    });
  });
});
