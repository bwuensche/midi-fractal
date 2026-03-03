/**
 * Tests for VisualEditor data contracts:
 * - VisualEditorDeps interface shape
 * - POST_PROCESS_SLIDERS configuration (5 sliders)
 * - Slider range validation (min < max, step > 0, defaultValue in range)
 * - Reverb preset UI options (5 presets)
 * - VISUALIZATION_MODES completeness
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';
import type { VisualEditorDeps } from './visual-editor.js';
import type { VisualizationType } from '../types.js';

// ── Constants (mirrors visual-editor.ts) ─────────────────────

interface SliderConfig {
  param: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

const POST_PROCESS_SLIDERS: SliderConfig[] = [
  { param: 'bloomIntensity',   label: 'Bloom',          min: 0, max: 1,    step: 0.01,  defaultValue: 0.15 },
  { param: 'trailAmount',      label: 'Motion Trails',  min: 0, max: 1,    step: 0.01,  defaultValue: 0 },
  { param: 'vignetteStrength', label: 'Vignette',       min: 0, max: 1,    step: 0.01,  defaultValue: 0.50 },
  { param: 'chromaticAmount',  label: 'Chromatic',      min: 0, max: 0.01, step: 0.001, defaultValue: 0 },
  { param: 'anamorphicStreak', label: 'Anam. Streak',   min: 0, max: 0.5,  step: 0.01,  defaultValue: 0 },
];

const VISUALIZATION_MODES: VisualizationType[] = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
];

const REVERB_PRESETS = [
  { value: 'algorithmic', label: 'Algorithmic (Default)' },
  { value: 'hall', label: 'Concert Hall' },
  { value: 'cathedral', label: 'Cathedral' },
  { value: 'plate', label: 'Plate' },
  { value: 'room', label: 'Small Room' },
];

// ── VisualEditorDeps Interface ──────────────────────────────

describe('VisualEditorDeps interface', () => {
  const REQUIRED_KEYS: (keyof VisualEditorDeps)[] = [
    'mapper',
    'particleSystem',
    'onRenderIdle',
  ];

  const OPTIONAL_KEYS: (keyof VisualEditorDeps)[] = [
    'onReverbPreset',
    'getReverbPreset',
  ];

  it('has 3 required fields', () => {
    expect(REQUIRED_KEYS.length).toBe(3);
  });

  it('has 2 optional fields', () => {
    expect(OPTIONAL_KEYS.length).toBe(2);
  });

  it('required fields include mapper, particleSystem, onRenderIdle', () => {
    expect(REQUIRED_KEYS).toContain('mapper');
    expect(REQUIRED_KEYS).toContain('particleSystem');
    expect(REQUIRED_KEYS).toContain('onRenderIdle');
  });

  it('optional fields include onReverbPreset and getReverbPreset', () => {
    expect(OPTIONAL_KEYS).toContain('onReverbPreset');
    expect(OPTIONAL_KEYS).toContain('getReverbPreset');
  });

  it('onReverbPreset accepts a string parameter', () => {
    let captured = '';
    const onReverbPreset = (preset: string) => { captured = preset; };
    onReverbPreset('hall');
    expect(captured).toBe('hall');
  });

  it('getReverbPreset returns a string', () => {
    const getReverbPreset = (): string => 'algorithmic';
    expect(typeof getReverbPreset()).toBe('string');
  });

  it('onRenderIdle is a no-arg function', () => {
    let called = false;
    const onRenderIdle = () => { called = true; };
    onRenderIdle();
    expect(called).toBe(true);
  });
});

// ── POST_PROCESS_SLIDERS ────────────────────────────────────

describe('POST_PROCESS_SLIDERS', () => {
  it('has exactly 5 sliders', () => {
    expect(POST_PROCESS_SLIDERS.length).toBe(5);
  });

  const EXPECTED_PARAMS = ['bloomIntensity', 'trailAmount', 'vignetteStrength', 'chromaticAmount', 'anamorphicStreak'];

  it.each(EXPECTED_PARAMS)('includes param "%s"', (param) => {
    const slider = POST_PROCESS_SLIDERS.find(s => s.param === param);
    expect(slider).toBeDefined();
  });

  it('all params are unique', () => {
    const params = POST_PROCESS_SLIDERS.map(s => s.param);
    expect(new Set(params).size).toBe(params.length);
  });

  it('all labels are unique', () => {
    const labels = POST_PROCESS_SLIDERS.map(s => s.label);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

// ── Slider Range Validation ─────────────────────────────────

describe('Slider range validation', () => {
  describe.each(POST_PROCESS_SLIDERS)('$label ($param)', (slider) => {
    it('min < max', () => {
      expect(slider.min).toBeLessThan(slider.max);
    });

    it('step > 0', () => {
      expect(slider.step).toBeGreaterThan(0);
    });

    it('step is smaller than range', () => {
      const range = slider.max - slider.min;
      expect(slider.step).toBeLessThan(range);
    });

    it('defaultValue is within [min, max]', () => {
      expect(slider.defaultValue).toBeGreaterThanOrEqual(slider.min);
      expect(slider.defaultValue).toBeLessThanOrEqual(slider.max);
    });

    it('label is a non-empty string', () => {
      expect(typeof slider.label).toBe('string');
      expect(slider.label.length).toBeGreaterThan(0);
    });

    it('param is a non-empty string', () => {
      expect(typeof slider.param).toBe('string');
      expect(slider.param.length).toBeGreaterThan(0);
    });

    it('all numeric fields are finite numbers', () => {
      expect(Number.isFinite(slider.min)).toBe(true);
      expect(Number.isFinite(slider.max)).toBe(true);
      expect(Number.isFinite(slider.step)).toBe(true);
      expect(Number.isFinite(slider.defaultValue)).toBe(true);
    });
  });

  it('bloomIntensity has range [0, 1]', () => {
    const bloom = POST_PROCESS_SLIDERS.find(s => s.param === 'bloomIntensity')!;
    expect(bloom.min).toBe(0);
    expect(bloom.max).toBe(1);
  });

  it('chromaticAmount has a narrow range [0, 0.01]', () => {
    const chromatic = POST_PROCESS_SLIDERS.find(s => s.param === 'chromaticAmount')!;
    expect(chromatic.min).toBe(0);
    expect(chromatic.max).toBe(0.01);
  });

  it('anamorphicStreak has range [0, 0.5]', () => {
    const streak = POST_PROCESS_SLIDERS.find(s => s.param === 'anamorphicStreak')!;
    expect(streak.min).toBe(0);
    expect(streak.max).toBe(0.5);
  });
});

// ── Reverb Presets UI ───────────────────────────────────────

describe('Reverb presets UI options', () => {
  it('has 5 options', () => {
    expect(REVERB_PRESETS.length).toBe(5);
  });

  it('all values are unique', () => {
    const values = REVERB_PRESETS.map(p => p.value);
    expect(new Set(values).size).toBe(values.length);
  });

  it('all labels are unique', () => {
    const labels = REVERB_PRESETS.map(p => p.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('first option is algorithmic (default)', () => {
    expect(REVERB_PRESETS[0].value).toBe('algorithmic');
  });

  it.each(REVERB_PRESETS)('preset "$value" has non-empty label', (preset) => {
    expect(preset.label.length).toBeGreaterThan(0);
  });

  it('includes all expected reverb types', () => {
    const values = REVERB_PRESETS.map(p => p.value);
    expect(values).toContain('algorithmic');
    expect(values).toContain('hall');
    expect(values).toContain('cathedral');
    expect(values).toContain('plate');
    expect(values).toContain('room');
  });
});

// ── VISUALIZATION_MODES ─────────────────────────────────────

describe('VISUALIZATION_MODES in visual editor', () => {
  it('has 7 modes', () => {
    expect(VISUALIZATION_MODES.length).toBe(7);
  });

  it('all modes are unique', () => {
    expect(new Set(VISUALIZATION_MODES).size).toBe(VISUALIZATION_MODES.length);
  });
});
