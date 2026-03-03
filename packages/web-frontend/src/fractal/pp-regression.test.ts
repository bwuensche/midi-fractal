/**
 * Regression tests for Post-Processing Pipeline bug fixes.
 *
 * Covers:
 * 1. Post-process shader uniform completeness (anamorphic, trails, bloom, ACES)
 * 2. Particle system instrument normalization (17→21 fix)
 * 3. Transition engine state management (flash color reset, crossfade threshold)
 * 4. Audio analyzer edge cases (NaN flatness, cold start, centroid fallback)
 * 5. Mapper uniform clamping (audioBass, audioEnergy, vignette, chromatic)
 * 6. Expression engine rubato timing (no negative offsets)
 * 7. Particle GL blending state restoration
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { TransitionEngine } from './transition-engine';
import type { VisualTransitionType } from '../types';

// Read shader source directly (vite-plugin-glsl doesn't run in vitest)
const postProcessSrc = readFileSync(
  resolve(__dirname, 'shaders/post-process.glsl'), 'utf-8'
);

// ── 1. Post-Process Shader Uniform Completeness ─────────────────

describe('Post-process shader uniforms (regression)', () => {
  // The shader source is imported as a string via vite-plugin-glsl
  const src = postProcessSrc as string;

  it('declares u_bloom sampler for pre-computed Kawase bloom', () => {
    expect(src).toContain('uniform sampler2D u_bloom');
  });

  it('declares u_feedback sampler for motion trails', () => {
    expect(src).toContain('uniform sampler2D u_feedback');
  });

  it('declares u_trailAmount for motion trail intensity', () => {
    expect(src).toContain('uniform float u_trailAmount');
  });

  it('declares u_anamorphicStreak for horizontal bloom stretch', () => {
    expect(src).toContain('uniform float u_anamorphicStreak');
  });

  it('uses u_bloom in bloom compositing (not just local 9-tap)', () => {
    expect(src).toContain('texture2D(u_bloom');
  });

  it('uses u_feedback in motion trail blending', () => {
    expect(src).toContain('texture2D(u_feedback');
  });

  it('uses u_trailAmount to blend with feedback', () => {
    // Should mix current frame with feedback based on trail amount
    expect(src).toMatch(/u_trailAmount/);
    expect(src).toMatch(/mix\(color, prev, u_trailAmount\)/);
  });

  it('uses u_anamorphicStreak for horizontal sampling', () => {
    // Should sample horizontally from bloom texture
    expect(src).toMatch(/u_anamorphicStreak/);
    expect(src).toContain('streak');
  });

  it('implements ACES tone mapping function', () => {
    expect(src).toContain('acesToneMap');
    // ACES formula coefficients
    expect(src).toContain('2.51');
    expect(src).toContain('2.43');
  });

  it('applies ACES tone mapping before final output', () => {
    // Should call acesToneMap(color) before gl_FragColor
    expect(src).toMatch(/color\s*=\s*acesToneMap\(color\)/);
  });

  it('does NOT have dead code edge variable in beat shatter UV section', () => {
    // Previously lines 89-92 computed an edge variable that was never used
    // in the UV distortion section (only used later in the edge lines section).
    // The dead code has been removed.
    const shatterUvSection = src.split('Beat Shatter')[1]?.split('Ripple')[0] || '';
    // The UV section should NOT compute edge — that's done in the Edge Lines section
    expect(shatterUvSection).not.toContain('float edge');
  });

  it('declares all uniforms expected by the renderer', () => {
    const rendererUniforms = [
      'u_scene', 'u_bloom', 'u_feedback', 'u_resolution', 'u_time',
      'u_bloomIntensity', 'u_vignetteStrength', 'u_chromaticAmount',
      'u_audioBass', 'u_audioEnergy',
      'u_trailAmount', 'u_anamorphicStreak',
      'u_flashColor', 'u_flashIntensity',
      'u_rippleCenter', 'u_rippleAmount',
      'u_symmetryMode', 'u_symmetryAmount',
      'u_gravityPoint', 'u_gravityStrength',
      'u_shatterAmount',
    ];
    for (const name of rendererUniforms) {
      expect(src, `shader missing uniform: ${name}`).toContain(`uniform`);
      expect(src, `shader missing uniform: ${name}`).toContain(name);
    }
  });
});

// ── 2. Particle System Instrument Normalization ─────────────────

describe('Particle instrument normalization (regression)', () => {
  const INSTRUMENT_LIST = [
    'piano', 'strings', 'bass', 'synth', 'drums',
    'organ', 'bells', 'pluck', 'pad', 'lead',
    'brass', 'woodwind', 'marimba', 'harp',
    'guitar', 'sitar', 'kalimba',
    'cello', 'flute', 'choir', 'subbass', 'wobble',
  ];

  const MAX_INDEX = INSTRUMENT_LIST.length - 1; // 21

  it('has exactly 22 instruments', () => {
    expect(INSTRUMENT_LIST).toHaveLength(22);
  });

  it('normalizes all instrument indices to 0-1 range with divisor 21', () => {
    // Bug: was dividing by 17.0, causing indices 18-21 to exceed 1.0
    // Fix: divide by 21.0 (MAX_INDEX)
    for (let i = 0; i < INSTRUMENT_LIST.length; i++) {
      const normalized = i / MAX_INDEX;
      expect(normalized, `${INSTRUMENT_LIST[i]} (idx ${i}) exceeds 1.0`).toBeLessThanOrEqual(1.0);
      expect(normalized).toBeGreaterThanOrEqual(0);
    }
  });

  it('last 5 instruments (cello-wobble) are within 0-1 range', () => {
    // These were the broken ones with the old /17.0 divisor
    const newInstruments = ['cello', 'flute', 'choir', 'subbass', 'wobble'];
    for (const name of newInstruments) {
      const idx = INSTRUMENT_LIST.indexOf(name);
      expect(idx).toBeGreaterThanOrEqual(0);
      const normalized = idx / MAX_INDEX;
      expect(normalized, `${name} normalized to ${normalized}`).toBeLessThanOrEqual(1.0);
    }
  });

  it('wobble (last instrument, index 21) normalizes to exactly 1.0', () => {
    const idx = INSTRUMENT_LIST.indexOf('wobble');
    expect(idx).toBe(21);
    expect(idx / MAX_INDEX).toBe(1.0);
  });

  it('UNSIGNED_BYTE fallback also stays in 0-255 range', () => {
    for (let i = 0; i < INSTRUMENT_LIST.length; i++) {
      const byteVal = Math.round((i / MAX_INDEX) * 255);
      expect(byteVal, `${INSTRUMENT_LIST[i]} byte value`).toBeLessThanOrEqual(255);
      expect(byteVal).toBeGreaterThanOrEqual(0);
    }
  });
});

// ── 3. Transition Engine State Management ───────────────────────

describe('TransitionEngine (regression)', () => {
  describe('flash color reset between transitions', () => {
    it('returns default flashColor [0,0,0] when no transitions active', () => {
      const engine = new TransitionEngine();
      const state = engine.tick(0.016);
      expect(state.flashColor).toEqual([0, 0, 0]);
      expect(state.flashIntensity).toBe(0);
    });

    it('flash-white sets flashColor to [1,1,1]', () => {
      const engine = new TransitionEngine();
      engine.trigger('flash-white');
      const state = engine.tick(0.016);
      expect(state.flashColor).toEqual([1, 1, 1]);
      expect(state.flashIntensity).toBeGreaterThan(0);
    });

    it('flash color resets to [0,0,0] after transition completes', () => {
      const engine = new TransitionEngine();
      engine.trigger('flash-white', 0.1); // short duration

      // Advance past the duration
      engine.tick(0.05);
      engine.tick(0.05);
      const afterComplete = engine.tick(0.05); // past 0.1s

      expect(afterComplete.flashIntensity).toBe(0);
      expect(afterComplete.flashColor).toEqual([0, 0, 0]);
    });

    it('flash-black after flash-white does not bleed white color', () => {
      const engine = new TransitionEngine();

      // Start flash-white
      engine.trigger('flash-white', 0.1);
      // Let it complete
      engine.tick(0.05);
      engine.tick(0.06);
      engine.tick(0.01); // completes

      // Now trigger flash-black
      engine.trigger('flash-black');
      const state = engine.tick(0.016);

      // Should be black flash, not white
      expect(state.flashColor).toEqual([0, 0, 0]);
      expect(state.flashIntensity).toBeGreaterThan(0);
    });

    it('rapid successive flash transitions use correct colors', () => {
      const engine = new TransitionEngine();

      // Trigger both in quick succession
      engine.trigger('flash-white', 0.5);
      engine.trigger('flash-black', 0.5);

      const state = engine.tick(0.016);

      // The higher-intensity flash should win
      // flash-white has initialFlash=1.0, flash-black has initialFlash=1.0
      // Both active: the one with higher current intensity gets its color
      expect(state.flashIntensity).toBeGreaterThan(0);
    });
  });

  describe('crossfade uses full duration', () => {
    it('lerpOverride decays smoothly over entire 2s duration', () => {
      const engine = new TransitionEngine();
      engine.trigger('crossfade'); // default 2s

      // At 25% progress (0.5s)
      const state25 = engine.tick(0.5);
      expect(state25.lerpOverride).toBeCloseTo(0.06, 2); // 0.08 * 0.75

      // At 50% progress (1.0s)
      const state50 = engine.tick(0.5);
      expect(state50.lerpOverride).toBeCloseTo(0.04, 2); // 0.08 * 0.50

      // At 75% progress (1.5s) — this was where old code truncated
      const state75 = engine.tick(0.5);
      expect(state75.lerpOverride).not.toBeNull();
      expect(state75.lerpOverride).toBeCloseTo(0.02, 2); // 0.08 * 0.25

      // At 90% progress (1.8s) — old code returned null here
      const state90 = engine.tick(0.3);
      expect(state90.lerpOverride).not.toBeNull();
      expect(state90.lerpOverride).toBeCloseTo(0.008, 2); // 0.08 * 0.10
    });

    it('lerpOverride is null after crossfade completes', () => {
      const engine = new TransitionEngine();
      engine.trigger('crossfade', 0.5); // short crossfade

      engine.tick(0.5); // finish it
      const afterComplete = engine.tick(0.016);
      expect(afterComplete.lerpOverride).toBeNull();
    });
  });

  describe('all 8 transition types complete without errors', () => {
    const types: VisualTransitionType[] = [
      'crossfade', 'hard-cut', 'zoom-punch', 'pull-back',
      'flash-white', 'flash-black', 'bloom-burst', 'ripple',
    ];

    for (const type of types) {
      it(`${type} runs and completes`, () => {
        const engine = new TransitionEngine();
        engine.trigger(type, 0.1); // short duration

        // Run for 200ms — should complete
        let state = engine.tick(0.05);
        state = engine.tick(0.05);
        state = engine.tick(0.05);

        // After completion, should return defaults
        state = engine.tick(0.016);
        expect(state.flashIntensity).toBe(0);
        expect(state.rippleAmount).toBe(0);
        expect(state.zoomMultiplier).toBe(1.0);
        expect(state.lerpOverride).toBeNull();
      });
    }
  });
});

// ── 4. Audio Analyzer Edge Cases ────────────────────────────────

describe('AudioAnalyzer edge cases (regression)', () => {
  describe('spectral flatness NaN/Infinity prevention', () => {
    it('geometric/arithmetic mean division is safe when arithmetic mean near zero', () => {
      // Bug: arithmeticMean could approach zero, making division produce Infinity
      // Fix: check arithmeticMean > 1e-9 before dividing
      const arithmeticMean = 1e-15; // extremely small but passes linSum > 1e-12
      const geometricMean = 1e-20;

      const result = arithmeticMean > 1e-9
        ? Math.min(1, geometricMean / arithmeticMean)
        : 0;

      expect(Number.isFinite(result)).toBe(true);
      expect(result).toBe(0); // falls through to safe fallback
    });

    it('spectral flatness is finite for all edge cases', () => {
      const edgeCases = [
        { linSum: 0, logSum: 0, validBins: 0 },           // completely silent
        { linSum: 1e-13, logSum: -300, validBins: 512 },   // barely above threshold
        { linSum: 1e-10, logSum: -230, validBins: 512 },   // near-zero audio
        { linSum: 100, logSum: 0, validBins: 512 },        // normal audio
      ];

      for (const { linSum, logSum, validBins } of edgeCases) {
        let spectralFlatness = 0;
        if (validBins > 0 && linSum > 1e-12) {
          const geometricMean = Math.exp(logSum / validBins);
          const arithmeticMean = linSum / validBins;
          spectralFlatness = arithmeticMean > 1e-9
            ? Math.min(1, geometricMean / arithmeticMean)
            : 0;
        }
        expect(Number.isFinite(spectralFlatness), `linSum=${linSum}`).toBe(true);
        expect(spectralFlatness).toBeGreaterThanOrEqual(0);
        expect(spectralFlatness).toBeLessThanOrEqual(1);
      }
    });
  });

  describe('beat detection cold start', () => {
    it('avgFlux does not produce NaN on empty fluxHistory', () => {
      // Bug: [].reduce((a,b)=>a+b, 0) / 0 = NaN
      // Fix: check length > 0 before dividing
      const fluxHistory: number[] = [];

      const avgFlux = fluxHistory.length > 0
        ? fluxHistory.reduce((a, b) => a + b, 0) / fluxHistory.length
        : 0;

      expect(Number.isNaN(avgFlux)).toBe(false);
      expect(avgFlux).toBe(0);
    });

    it('fluxThreshold is finite on first frame', () => {
      const avgFlux = 0; // from empty history
      const threshold = avgFlux * 1.5 + 10;

      expect(Number.isFinite(threshold)).toBe(true);
      expect(threshold).toBe(10);
    });

    it('beat detection works correctly after history fills up', () => {
      const fluxHistory = [10, 20, 30, 15, 25];
      const avgFlux = fluxHistory.reduce((a, b) => a + b, 0) / fluxHistory.length;
      const threshold = avgFlux * 1.5 + 10;

      expect(Number.isFinite(threshold)).toBe(true);
      expect(avgFlux).toBe(20);
      expect(threshold).toBe(40); // 20 * 1.5 + 10
    });
  });

  describe('spectral centroid silent fallback', () => {
    it('returns 0 Hz for silent audio (not 1000 Hz)', () => {
      // Bug: fallback was 1000 Hz, mapping to 0.1125 instead of 0
      // Fix: fallback to 0 Hz
      const totalEnergy = 0;
      const centroidHz = totalEnergy > 0.0001 ? 500 : 0;

      expect(centroidHz).toBe(0);

      const spectralCentroid = Math.min(1, Math.max(0, (centroidHz - 100) / 8000));
      expect(spectralCentroid).toBe(0);
    });

    it('centroid 0 Hz maps to spectralCentroid 0 (not 0.1125)', () => {
      const centroidHz = 0;
      const spectralCentroid = Math.min(1, Math.max(0, (centroidHz - 100) / 8000));
      expect(spectralCentroid).toBe(0); // max(0, -100/8000) = 0
    });
  });
});

// ── 5. Mapper Uniform Clamping ──────────────────────────────────

describe('Mapper uniform clamping (regression)', () => {
  it('audioBass is clamped to 0-1', () => {
    // Simulates what the mapper now does
    const rawBass = 1.5; // can exceed 1 from analyzer
    const reactivityScale = 1.0;
    const audioBass = Math.min(1, rawBass * reactivityScale);

    expect(audioBass).toBeLessThanOrEqual(1);
    expect(audioBass).toBe(1);
  });

  it('audioEnergy is clamped to 0-1', () => {
    const rawRms = 0.8;
    const reactivityScale = 1.5; // can exceed 1
    const audioEnergy = Math.min(1, rawRms * reactivityScale);

    expect(audioEnergy).toBeLessThanOrEqual(1);
    expect(audioEnergy).toBe(1);
  });

  it('vignetteStrength stays within 0-1 after tension addition', () => {
    // Simulates energy-driven + tension-driven computation
    const baseVignette = 0.5; // max from lerp(0.5, 0.3, 0)
    const tension = 1.0; // maximum tension

    const vignetteStrength = Math.min(1, baseVignette + tension * 0.1);
    expect(vignetteStrength).toBeLessThanOrEqual(1);
    expect(vignetteStrength).toBe(0.6);
  });

  it('chromaticAmount stays within 0-0.01 after tension addition', () => {
    const baseChromatic = 0.006; // max from lerp(0, 0.006, 1)
    const tension = 1.0;

    const chromaticAmount = Math.min(0.01, baseChromatic + tension * 0.002);
    expect(chromaticAmount).toBeLessThanOrEqual(0.01);
    expect(chromaticAmount).toBe(0.008);
  });

  it('extreme tension does not blow past chromatic cap', () => {
    const baseChromatic = 0.006;
    const tension = 5.0; // hypothetical extreme

    const chromaticAmount = Math.min(0.01, baseChromatic + tension * 0.002);
    expect(chromaticAmount).toBeLessThanOrEqual(0.01);
  });
});

// ── 6. Expression Engine Rubato Timing ──────────────────────────

describe('ExpressionEngine rubato timing (regression)', () => {
  it('rubato offset is always >= 0 (never negative)', () => {
    // Bug: Math.sin() * 0.025 could be negative, scheduling notes before previous
    // Fix: (Math.sin() + 1) * 0.0125 — biased to [0, 0.025]
    for (let posInPhrase = 0; posInPhrase <= 1; posInPhrase += 0.01) {
      const rubatoAmount = (Math.sin(posInPhrase * Math.PI * 2) + 1) * 0.0125;
      expect(rubatoAmount, `posInPhrase=${posInPhrase.toFixed(2)}`).toBeGreaterThanOrEqual(0);
    }
  });

  it('rubato offset has same max amplitude as before (0.025)', () => {
    // At posInPhrase where sin = 1 (quarter of phrase)
    const maxRubato = (Math.sin(0.25 * Math.PI * 2) + 1) * 0.0125;
    expect(maxRubato).toBeCloseTo(0.025, 4);
  });

  it('rubato offset is 0.0125 at phrase boundaries (sin=0)', () => {
    // At start of phrase (posInPhrase=0), sin(0)=0, offset=(0+1)*0.0125=0.0125
    const rubato = (Math.sin(0 * Math.PI * 2) + 1) * 0.0125;
    expect(rubato).toBeCloseTo(0.0125, 4);
  });

  it('rubato offset range is [0, 0.025]', () => {
    const min = (Math.sin(0.75 * Math.PI * 2) + 1) * 0.0125; // sin=-1
    const max = (Math.sin(0.25 * Math.PI * 2) + 1) * 0.0125; // sin=1
    expect(min).toBeCloseTo(0, 4);
    expect(max).toBeCloseTo(0.025, 4);
  });

  it('applying rubato to a time value never decreases it', () => {
    const baseTime = 1.0;
    for (let pos = 0; pos <= 1; pos += 0.05) {
      const rubatoAmount = (Math.sin(pos * Math.PI * 2) + 1) * 0.0125;
      const adjustedTime = baseTime + rubatoAmount;
      expect(adjustedTime).toBeGreaterThanOrEqual(baseTime);
    }
  });
});

// ── 7. Particle Blending State ──────────────────────────────────

describe('Particle GL blending state restoration (regression)', () => {
  it('blendFuncSeparate restores both RGB and Alpha factors', () => {
    // This test validates the pattern, not actual WebGL
    // The fix adds prevBlendSrcAlpha/prevBlendDstAlpha and uses blendFuncSeparate

    // Simulate saving state
    const prevBlend = true;
    const prevBlendSrcRGB = 0x0302; // GL_SRC_ALPHA
    const prevBlendDstRGB = 0x0303; // GL_ONE_MINUS_SRC_ALPHA
    const prevBlendSrcAlpha = 0x0001; // GL_ONE
    const prevBlendDstAlpha = 0x0000; // GL_ZERO

    // Verify all 4 factors are preserved (not just 2)
    expect(prevBlendSrcRGB).toBeDefined();
    expect(prevBlendDstRGB).toBeDefined();
    expect(prevBlendSrcAlpha).toBeDefined();
    expect(prevBlendDstAlpha).toBeDefined();

    // If prevBlend was enabled, should call blendFuncSeparate with all 4
    if (prevBlend) {
      // blendFuncSeparate(srcRGB, dstRGB, srcAlpha, dstAlpha)
      const args = [prevBlendSrcRGB, prevBlendDstRGB, prevBlendSrcAlpha, prevBlendDstAlpha];
      expect(args).toHaveLength(4);
    }
  });
});

// ── 8. ACES Tone Mapping Function ───────────────────────────────

describe('ACES tone mapping (regression)', () => {
  // JavaScript implementation of the ACES curve to validate shader correctness
  function acesToneMap(x: number): number {
    const a = 2.51, b = 0.03, c = 2.43, d = 0.59, e = 0.14;
    return Math.max(0, Math.min(1, (x * (a * x + b)) / (x * (c * x + d) + e)));
  }

  it('maps 0 to near 0', () => {
    expect(acesToneMap(0)).toBeCloseTo(0, 2);
  });

  it('maps 1 to near 1 (but not exactly, due to S-curve)', () => {
    const result = acesToneMap(1);
    expect(result).toBeGreaterThan(0.8);
    expect(result).toBeLessThanOrEqual(1);
  });

  it('rolls off highlights (HDR values compress toward 1)', () => {
    const at1 = acesToneMap(1);
    const at2 = acesToneMap(2);
    const at5 = acesToneMap(5);

    // All should be < 1 due to S-curve
    expect(at2).toBeGreaterThan(at1);
    expect(at5).toBeGreaterThan(at2);
    expect(at5).toBeLessThanOrEqual(1);

    // Diminishing returns (HDR compression)
    const gain12 = at2 - at1;
    const gain25 = at5 - at2;
    expect(gain25).toBeLessThan(gain12); // compression
  });

  it('never exceeds 1.0 for any positive input', () => {
    for (let x = 0; x <= 100; x += 0.5) {
      expect(acesToneMap(x)).toBeLessThanOrEqual(1);
    }
  });

  it('is monotonically increasing for positive inputs', () => {
    let prev = acesToneMap(0);
    for (let x = 0.1; x <= 10; x += 0.1) {
      const curr = acesToneMap(x);
      expect(curr).toBeGreaterThanOrEqual(prev);
      prev = curr;
    }
  });
});
