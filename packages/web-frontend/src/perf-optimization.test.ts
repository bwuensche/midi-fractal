/**
 * Regression tests for performance optimizations:
 * - P1: AudioAnalyzer per-frame allocation elimination
 * - P2: ParticleSystem GPU pipeline stall removal
 * - P3: Renderer attribute location caching + bloom early-exit
 * - P4: Mapper palette convergence optimization
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// ═══════════════════════════════════════════════════════════════
// P1: AudioAnalyzer — per-frame allocation elimination
// ═══════════════════════════════════════════════════════════════

const analyzerSrc = readFileSync(
  resolve(__dirname, 'audio/analyzer.ts'), 'utf-8'
);

describe('P1: AudioAnalyzer per-frame allocation elimination', () => {
  describe('structural: pre-allocated buffers', () => {
    it('linearPower is a pre-allocated class field, not created in analyze()', () => {
      // Class field declaration
      expect(analyzerSrc).toContain('private linearPower = new Float32Array(SPECTRUM_BINS)');
      // analyze() should NOT contain new Float32Array for linearPower
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      expect(analyzeBody![1]).not.toContain('new Float32Array(spectrum.length)');
      expect(analyzeBody![1]).not.toContain('new Float32Array(FFT_SIZE');
    });

    it('bands buffer is a pre-allocated Float32Array class field', () => {
      expect(analyzerSrc).toContain('private bandsBuffer = new Float32Array(NUM_BANDS)');
    });

    it('bandOnsets buffer is a pre-allocated class field', () => {
      expect(analyzerSrc).toContain('private bandOnsetsBuffer: boolean[]');
    });

    it('analyze() does NOT allocate new Array(NUM_BANDS) for bands', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      expect(analyzeBody![1]).not.toContain('new Array(NUM_BANDS).fill(0)');
      expect(analyzeBody![1]).not.toContain('new Array(8).fill(0)');
    });

    it('analyze() does NOT allocate new Array for bandOnsets', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      expect(analyzeBody![1]).not.toContain('new Array(NUM_BANDS).fill(false)');
      expect(analyzeBody![1]).not.toContain('new Array(8).fill(false)');
    });
  });

  describe('structural: bin→band lookup table', () => {
    it('has precomputed binToBand lookup table as class field', () => {
      expect(analyzerSrc).toContain('private readonly binToBand: Int8Array');
    });

    it('binToBand is built once in constructor from BARK_BANDS', () => {
      const constructorBody = analyzerSrc.match(/constructor\(\) \{([\s\S]*?)\n  \}\n\n  (?:\/\*\*[\s\S]*?\*\/\n  )?analyze/);
      expect(constructorBody).toBeTruthy();
      expect(constructorBody![1]).toContain('binToBand');
      expect(constructorBody![1]).toContain('BARK_BANDS');
    });

    it('analyze() uses single-pass binToBand lookup instead of nested loop', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      // Should use this.binToBand[i] not nested for-b/for-i loop
      expect(analyzeBody![1]).toContain('this.binToBand[i]');
      // Should NOT have the old nested O(8×512) pattern
      expect(analyzeBody![1]).not.toMatch(/for \(let b = 0;[\s\S]*?for \(let i = 0;[\s\S]*?freq >= lo/);
    });
  });

  describe('structural: circular buffers for flux history', () => {
    it('uses Float32Array circular buffer for flux history', () => {
      expect(analyzerSrc).toContain('private fluxRing = new Float32Array(FLUX_HISTORY_LEN)');
      expect(analyzerSrc).toContain('private fluxHead = 0');
      expect(analyzerSrc).toContain('private fluxCount = 0');
    });

    it('uses Float32Array circular buffer for band flux history', () => {
      expect(analyzerSrc).toContain('private bandFluxRing = new Float32Array(NUM_BANDS * BAND_FLUX_HISTORY_LEN)');
      expect(analyzerSrc).toContain('private bandFluxHead = new Uint8Array(NUM_BANDS)');
      expect(analyzerSrc).toContain('private bandFluxCount = new Uint8Array(NUM_BANDS)');
    });

    it('does NOT use Array.shift() for flux history', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      expect(analyzeBody![1]).not.toContain('.shift()');
    });

    it('does NOT use Array.push() for flux history (circular buffer overwrites)', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      expect(analyzeBody![1]).not.toContain('fluxHistory.push');
      expect(analyzeBody![1]).not.toContain('bandFluxHistory[b].push');
    });
  });

  describe('structural: constants computed once', () => {
    it('binHz is computed once in constructor, not per frame', () => {
      expect(analyzerSrc).toContain('private readonly binHz: number');
      const constructorBody = analyzerSrc.match(/constructor\(\) \{([\s\S]*?)\n  \}\n\n  (?:\/\*\*[\s\S]*?\*\/\n  )?analyze/);
      expect(constructorBody).toBeTruthy();
      expect(constructorBody![1]).toContain('this.binHz =');
    });

    it('analyze() does NOT call Tone.getContext().sampleRate', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      expect(analyzeBody![1]).not.toContain('getContext()');
      expect(analyzeBody![1]).not.toContain('sampleRate');
    });

    it('BAND_SCALING is a module-level constant, not allocated per frame', () => {
      expect(analyzerSrc).toContain('const BAND_SCALING =');
    });
  });

  describe('structural: reusable result object', () => {
    it('has a pre-allocated result object as class field', () => {
      expect(analyzerSrc).toContain('private result: AudioAnalysis');
    });

    it('analyze() updates fields of the reusable result', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      expect(analyzeBody![1]).toContain('r.bass =');
      expect(analyzeBody![1]).toContain('r.mid =');
      expect(analyzeBody![1]).toContain('r.isBeat =');
    });

    it('analyze() does NOT create a new object literal to return', () => {
      const analyzeBody = analyzerSrc.match(/analyze\(\): AudioAnalysis \{([\s\S]*?)\n  \}\n\n  dispose/);
      expect(analyzeBody).toBeTruthy();
      // Should NOT have return { bass, mid, ... }
      expect(analyzeBody![1]).not.toMatch(/return \{[\s\S]*?bass,[\s\S]*?mid,/);
    });
  });
});

// Functional tests using mock
let mockFFTData: Float32Array;
let mockWaveformData: Float32Array;
const mockSampleRate = 44100;
const FFT_SIZE = 1024;
// Tone.FFT(N).getValue() returns N bins
const SPECTRUM_BINS = FFT_SIZE;

vi.mock('tone', () => {
  function FFT() {
    return {
      size: FFT_SIZE,
      getValue: () => mockFFTData,
      connect: vi.fn(),
      disconnect: vi.fn(),
      dispose: vi.fn(),
    };
  }
  function Waveform() {
    return {
      size: 256,
      getValue: () => mockWaveformData,
      connect: vi.fn(),
      disconnect: vi.fn(),
      dispose: vi.fn(),
    };
  }
  return {
    FFT,
    Waveform,
    getDestination: vi.fn(() => ({
      connect: vi.fn(),
      disconnect: vi.fn(),
    })),
    getContext: vi.fn(() => ({ sampleRate: mockSampleRate })),
  };
});

import { AudioAnalyzer } from './audio/analyzer';

describe('P1: AudioAnalyzer functional regression', () => {
  let analyzer: AudioAnalyzer;

  beforeEach(() => {
    mockFFTData = new Float32Array(SPECTRUM_BINS).fill(-Infinity);
    mockWaveformData = new Float32Array(256).fill(0);
    analyzer = new AudioAnalyzer();
  });

  afterEach(() => {
    analyzer.dispose();
  });

  it('returns same object reference on consecutive calls (reused result)', () => {
    const r1 = analyzer.analyze();
    const r2 = analyzer.analyze();
    expect(r1).toBe(r2); // same object reference
  });

  it('result values update correctly despite reused object', () => {
    // Silent
    const r1 = analyzer.analyze();
    expect(r1.bass).toBe(0);

    // Add bass energy
    for (let i = 0; i < SPECTRUM_BINS; i++) {
      const freq = i * (mockSampleRate / (FFT_SIZE * 2));
      if (freq < 250) mockFFTData[i] = -10;
    }
    const r2 = analyzer.analyze();
    expect(r2.bass).toBeGreaterThan(0);
  });

  it('bands array has correct length and values after optimization', () => {
    mockFFTData.fill(-20);
    const r = analyzer.analyze();
    expect(r.bands).toHaveLength(8);
    for (const b of r.bands) {
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThanOrEqual(1);
    }
  });

  it('band onset detection works with circular buffers', () => {
    // Silent first
    analyzer.analyze();
    // Sudden energy in sub-bass
    for (let i = 0; i < SPECTRUM_BINS; i++) {
      const freq = i * (mockSampleRate / (FFT_SIZE * 2));
      if (freq < 100) mockFFTData[i] = -5;
    }
    const r = analyzer.analyze();
    expect(r.bandOnsets[0]).toBe(true);
  });

  it('beat detection works with circular flux buffer', () => {
    mockFFTData.fill(-80);
    for (let i = 0; i < 5; i++) analyzer.analyze();
    // Sudden loud spectrum
    mockFFTData.fill(-10);
    const r = analyzer.analyze();
    expect(r.isBeat).toBe(true);
    expect(r.beatStrength).toBeGreaterThan(0);
  });

  it('steady input does not produce beats after threshold adaptation', () => {
    mockFFTData.fill(-30);
    for (let i = 0; i < 40; i++) analyzer.analyze();
    const r = analyzer.analyze();
    expect(r.isBeat).toBe(false);
  });

  it('spectral flatness computation is correct with optimized code', () => {
    // Flat spectrum should produce high flatness
    mockFFTData.fill(-20);
    const r = analyzer.analyze();
    expect(r.spectralFlatness).toBeGreaterThan(0.7);
  });

  it('spectral rolloff is correct with optimized code', () => {
    // Low-only energy
    for (let i = 0; i < SPECTRUM_BINS; i++) {
      const freq = i * (mockSampleRate / (FFT_SIZE * 2));
      if (freq < 500) mockFFTData[i] = -10;
    }
    const r = analyzer.analyze();
    expect(r.spectralRolloff).toBeLessThan(0.3);
  });

  it('50+ consecutive analyze() calls do not produce NaN values', () => {
    for (let frame = 0; frame < 50; frame++) {
      // Alternate between loud and quiet
      if (frame % 10 < 5) {
        mockFFTData.fill(-15);
        mockWaveformData.fill(0.3);
      } else {
        mockFFTData.fill(-Infinity);
        mockWaveformData.fill(0);
      }
      const r = analyzer.analyze();
      expect(Number.isNaN(r.bass)).toBe(false);
      expect(Number.isNaN(r.rms)).toBe(false);
      expect(Number.isNaN(r.spectralCentroid)).toBe(false);
      expect(Number.isNaN(r.spectralFlatness)).toBe(false);
      expect(Number.isNaN(r.spectralFlux)).toBe(false);
      for (const b of r.bands) {
        expect(Number.isNaN(b)).toBe(false);
      }
    }
  });
});

// ═══════════════════════════════════════════════════════════════
// P2: ParticleSystem — GPU pipeline stall removal
// ═══════════════════════════════════════════════════════════════

const particleSrc = readFileSync(
  resolve(__dirname, 'particles/particle-system.ts'), 'utf-8'
);

describe('P2: ParticleSystem GPU pipeline stall removal', () => {
  describe('no gl.getParameter calls in simulate()', () => {
    const simulateBody = particleSrc.match(
      /\n  simulate\(([\s\S]*?)\n  \}\n/
    );

    it('simulate() does NOT call gl.getParameter', () => {
      expect(simulateBody).toBeTruthy();
      expect(simulateBody![1]).not.toContain('gl.getParameter');
    });

    it('simulate() accepts parentFBO parameter for state restoration', () => {
      expect(particleSrc).toContain('parentFBO');
      expect(simulateBody![1]).toContain('parentFBO');
    });

    it('simulate() accepts parentViewport parameter for state restoration', () => {
      expect(particleSrc).toContain('parentViewport');
      expect(simulateBody![1]).toContain('parentViewport');
    });

    it('simulate() restores framebuffer from parentFBO, not gl.getParameter', () => {
      expect(simulateBody![1]).not.toContain('prevFramebuffer');
      expect(simulateBody![1]).not.toContain('prevViewport');
    });
  });

  describe('cached attribute locations', () => {
    it('has simPosLoc cached field', () => {
      expect(particleSrc).toContain('private simPosLoc = -1');
    });

    it('has renderIndexLoc cached field', () => {
      expect(particleSrc).toContain('private renderIndexLoc = -1');
    });

    it('caches simPosLoc during init, not per frame', () => {
      const initBody = particleSrc.match(/init\(\): void \{([\s\S]*?)\n    this\.initialized = true;\n  \}/);
      expect(initBody).toBeTruthy();
      expect(initBody![1]).toContain("this.simPosLoc = gl.getAttribLocation(this.simProg.program, 'a_position')");
    });

    it('caches renderIndexLoc during init, not per frame', () => {
      const initBody = particleSrc.match(/init\(\): void \{([\s\S]*?)\n    this\.initialized = true;\n  \}/);
      expect(initBody).toBeTruthy();
      expect(initBody![1]).toContain("this.renderIndexLoc = gl.getAttribLocation(this.renderProg.program, 'a_index')");
    });

    it('simulate() uses cached simPosLoc, not getAttribLocation', () => {
      const simulateBody = particleSrc.match(/\n  simulate\(([\s\S]*?)\n  \}\n/);
      expect(simulateBody).toBeTruthy();
      expect(simulateBody![1]).toContain('this.simPosLoc');
      expect(simulateBody![1]).not.toContain('getAttribLocation');
    });

    it('render() uses cached renderIndexLoc, not getAttribLocation', () => {
      const renderBody = particleSrc.match(/\n  render\(([\s\S]*?)\n  \}\n/);
      expect(renderBody).toBeTruthy();
      expect(renderBody![1]).toContain('this.renderIndexLoc');
      expect(renderBody![1]).not.toContain('getAttribLocation');
    });
  });

  describe('pre-allocated spawn buffers', () => {
    it('has pre-allocated Float32Array spawn row buffers', () => {
      expect(particleSrc).toContain('private spawnPosVelRow = new Float32Array(PARTICLE_TEX_WIDTH * 4)');
      expect(particleSrc).toContain('private spawnMetaRow = new Float32Array(PARTICLE_TEX_WIDTH * 4)');
    });

    it('has pre-allocated Uint8Array spawn row buffers for fallback', () => {
      expect(particleSrc).toContain('private spawnPosVelRowU8 = new Uint8Array(PARTICLE_TEX_WIDTH * 4)');
      expect(particleSrc).toContain('private spawnMetaRowU8 = new Uint8Array(PARTICLE_TEX_WIDTH * 4)');
    });

    it('has pre-allocated single-pixel spawn buffers', () => {
      expect(particleSrc).toContain('private singlePosVel = new Float32Array(4)');
      expect(particleSrc).toContain('private singleMeta = new Float32Array(4)');
    });

    it('batch processSpawns uses subarray views instead of new allocations', () => {
      expect(particleSrc).toContain('this.spawnPosVelRow');
      expect(particleSrc).toContain('.subarray(0, width * 4)');
    });

    it('uploadSingleSpawnAt reuses pre-allocated single-pixel buffer', () => {
      const methodBody = particleSrc.match(/uploadSingleSpawnAt[\s\S]*?UNSIGNED_BYTE, m\);\n    \}\n  \}/);
      expect(methodBody).toBeTruthy();
      expect(methodBody![0]).toContain('this.singlePosVel');
      expect(methodBody![0]).toContain('this.singleMeta');
      // Should NOT create new Float32Array per spawn
      expect(methodBody![0]).not.toContain('new Float32Array([');
    });
  });

  describe('destroy resets cached locations', () => {
    it('destroy sets simPosLoc to -1', () => {
      expect(particleSrc).toContain('this.simPosLoc = -1');
    });

    it('destroy sets renderIndexLoc to -1', () => {
      expect(particleSrc).toContain('this.renderIndexLoc = -1');
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// P3: Renderer — attribute location caching + bloom early-exit
// ═══════════════════════════════════════════════════════════════

const rendererSrc = readFileSync(
  resolve(__dirname, 'fractal/renderer.ts'), 'utf-8'
);

describe('P3: Renderer attribute location caching', () => {
  it('ProgramInfo interface includes posLoc field', () => {
    expect(rendererSrc).toContain('posLoc: number');
  });

  it('createProgram caches posLoc during program creation', () => {
    const createProgramBody = rendererSrc.match(
      /private createProgram\([\s\S]*?\n    return \{ program, uniforms, posLoc \}/
    );
    expect(createProgramBody).toBeTruthy();
  });

  it('setCommonUniforms uses info.posLoc, not getAttribLocation', () => {
    const setCommonBody = rendererSrc.match(
      /private setCommonUniforms[\s\S]*?u_audioEnergy/
    );
    expect(setCommonBody).toBeTruthy();
    expect(setCommonBody![0]).toContain('info.posLoc');
    expect(setCommonBody![0]).not.toContain('getAttribLocation');
  });

  it('renderPostProcess uses cached posLoc', () => {
    const renderPPBody = rendererSrc.match(
      /private renderPostProcess[\s\S]*?copyToFeedback/
    );
    expect(renderPPBody).toBeTruthy();
    expect(renderPPBody![0]).toContain('this.postProgram.posLoc');
    expect(renderPPBody![0]).not.toContain('getAttribLocation');
  });

  it('renderBloom uses cached posLoc', () => {
    const renderBloomBody = rendererSrc.match(
      /private renderBloom[\s\S]*?Restore viewport/
    );
    expect(renderBloomBody).toBeTruthy();
    expect(renderBloomBody![0]).toContain('this.bloomProgram.posLoc');
    expect(renderBloomBody![0]).not.toContain('getAttribLocation');
  });

  it('copyToFeedback uses cached posLoc', () => {
    const copyBody = rendererSrc.match(
      /private copyToFeedback[\s\S]*?\/\/ Restore/
    );
    expect(copyBody).toBeTruthy();
    expect(copyBody![0]).toContain('this.bloomProgram.posLoc');
    expect(copyBody![0]).not.toContain('getAttribLocation');
  });

  it('renderComposite uses cached posLoc', () => {
    const compositeBody = rendererSrc.match(
      /private renderComposite[\s\S]*?Reset active texture/
    );
    expect(compositeBody).toBeTruthy();
    expect(compositeBody![0]).toContain('this.compositeProgram.posLoc');
    expect(compositeBody![0]).not.toContain('getAttribLocation');
  });

  it('initPostProcessing caches posLoc on postProgram', () => {
    const initPPBody = rendererSrc.match(
      /private initPostProcessing[\s\S]*?this\.postInitialized = true/
    );
    expect(initPPBody).toBeTruthy();
    expect(initPPBody![0]).toContain("posLoc = gl.getAttribLocation(program, 'a_position')");
    expect(initPPBody![0]).toContain('program, uniforms, posLoc');
  });

  it('initBloom caches posLoc on bloomProgram', () => {
    const initBloomBody = rendererSrc.match(
      /private initBloom[\s\S]*?this\.bloomInitialized = true/
    );
    expect(initBloomBody).toBeTruthy();
    expect(initBloomBody![0]).toContain("posLoc = gl.getAttribLocation(program, 'a_position')");
    expect(initBloomBody![0]).toContain('program, uniforms, posLoc');
  });

  it('initLayerCompositing caches posLoc on compositeProgram', () => {
    const initLayerBody = rendererSrc.match(
      /private initLayerCompositing[\s\S]*?this\.layerInitialized = true/
    );
    expect(initLayerBody).toBeTruthy();
    expect(initLayerBody![0]).toContain("posLoc = gl.getAttribLocation(program, 'a_position')");
    expect(initLayerBody![0]).toContain('program, uniforms, posLoc');
  });
});

describe('P3: Renderer bloom early-exit', () => {
  it('renderBloom has early-exit when bloomIntensity < 0.01', () => {
    const renderBloomBody = rendererSrc.match(
      /private renderBloom[\s\S]*?Restore viewport/
    );
    expect(renderBloomBody).toBeTruthy();
    expect(renderBloomBody![0]).toContain('< 0.01) return');
  });

  it('early-exit check uses bloomIntensity param with fallback', () => {
    expect(rendererSrc).toContain("(this.params.bloomIntensity ?? 0.15) < 0.01");
  });

  it('early-exit is before bloom FBO initialization (saves lazy init cost)', () => {
    const renderBloomBody = rendererSrc.match(
      /private renderBloom[\s\S]*?Restore viewport/
    );
    expect(renderBloomBody).toBeTruthy();
    const body = renderBloomBody![0];
    const earlyExitPos = body.indexOf('< 0.01) return');
    const initPos = body.indexOf('this.initBloom()');
    expect(earlyExitPos).toBeGreaterThan(0);
    expect(initPos).toBeGreaterThan(0);
    expect(earlyExitPos).toBeLessThan(initPos);
  });
});

// ═══════════════════════════════════════════════════════════════
// P4: Mapper — palette convergence optimization
// ═══════════════════════════════════════════════════════════════

const mapperSrc = readFileSync(
  resolve(__dirname, 'fractal/mapper.ts'), 'utf-8'
);

describe('P4: Mapper palette convergence optimization (structural)', () => {
  it('has paletteConverged flag as class field', () => {
    expect(mapperSrc).toContain('private paletteConverged = false');
  });

  it('paletteConverged is cleared when theme changes (applyTheme)', () => {
    const applyThemeBody = mapperSrc.match(
      /private applyTheme[\s\S]*?paletteConverged = false/
    );
    expect(applyThemeBody).toBeTruthy();
  });

  it('paletteConverged is cleared when custom palette is set', () => {
    const setCustomBody = mapperSrc.match(
      /setCustomPalette[\s\S]*?paletteConverged = false/
    );
    expect(setCustomBody).toBeTruthy();
  });

  it('tick() skips palette lerping when paletteConverged is true', () => {
    expect(mapperSrc).toContain('if (!this.paletteConverged)');
  });

  it('convergence check uses an epsilon threshold', () => {
    expect(mapperSrc).toContain('EPSILON');
  });

  it('sets paletteConverged to true when all components are within epsilon', () => {
    expect(mapperSrc).toContain('this.paletteConverged = true');
  });
});

// Functional tests for mapper convergence
const {
  MOCK_COSMIC_THEME: MOCK_COSMIC,
  MOCK_NEON_THEME: MOCK_NEON,
  DEFAULT_TRANSITION_STATE: DEFAULT_TS,
  mockTrigger: mTrigger,
  mockTick: mTick,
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

vi.mock('@midi-fractal/shared', () => ({
  getThemeForComposition: vi.fn(() => MOCK_COSMIC),
  evaluateCameraPath: vi.fn(() => ({ center: [0, 0] as [number, number], zoom: 0.5 })),
  VISUAL_THEMES: new Map<string, any>([
    ['cosmic', MOCK_COSMIC],
    ['neon-electric', MOCK_NEON],
  ]),
}));

vi.mock('./fractal/transition-engine', () => {
  return {
    TransitionEngine: class MockTransitionEngine {
      trigger = mTrigger;
      tick = mTick;
    },
  };
});

import { FractalMapper } from './fractal/mapper';

describe('P4: Mapper palette convergence functional', () => {
  let mapper: FractalMapper;

  beforeEach(() => {
    mapper = new FractalMapper();
    mTick.mockReturnValue({ ...DEFAULT_TS });
  });

  it('palette converges after many ticks and stops lerping', () => {
    // Run enough ticks for convergence at default lerp factor (0.02)
    for (let i = 0; i < 500; i++) {
      mapper.tick(0.016);
    }
    // At this point paletteConverged should be true internally
    // Verify by checking that another tick still returns valid params
    const params = mapper.tick(0.016);
    expect(params.palette).toBeTruthy();
    expect(params.palette!.length).toBe(6);
    // All palette values should be very close to target (cosmic palette)
    const cosmicPalette = MOCK_COSMIC.palette;
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        expect(params.palette![i][j]).toBeCloseTo(cosmicPalette[i].color[j], 2);
      }
    }
  });

  it('setting a new theme breaks convergence and starts lerping again', () => {
    // Converge first
    for (let i = 0; i < 500; i++) {
      mapper.tick(0.016);
    }

    // Switch theme — should start lerping toward new values
    mapper.setTheme('neon-electric');
    const p1 = mapper.tick(0.016);
    const p2 = mapper.tick(0.016);

    // After only 2 ticks, palette should not yet match the neon theme exactly
    const neonPalette = MOCK_NEON.palette;
    let diff = 0;
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        diff += Math.abs(p2.palette![i][j] - neonPalette[i].color[j]);
      }
    }
    expect(diff).toBeGreaterThan(0.01); // still lerping
  });
});

// ═══════════════════════════════════════════════════════════════
// Cross-cutting: call site integration
// ═══════════════════════════════════════════════════════════════

const mainSrc = readFileSync(
  resolve(__dirname, 'main.ts'), 'utf-8'
);

describe('Call site integration', () => {
  it('main.ts passes parentFBO and parentViewport to particle simulate', () => {
    const simulateCall = mainSrc.match(/particleSystem\.simulate\(([\s\S]*?)\);/);
    expect(simulateCall).toBeTruthy();
    expect(simulateCall![1]).toContain('renderer.getPostFBO()');
    expect(simulateCall![1]).toContain('canvas.width');
    expect(simulateCall![1]).toContain('canvas.height');
  });
});
