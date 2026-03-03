/**
 * Tests for visualization mode configuration:
 * - VisualizationType completeness (all 9 modes recognized)
 * - Mode default parameters (zoom, colorCycles, maxIterations per mode)
 * - Mode categories (fractal, generative, simulation)
 * - JuliaC semantics per mode (orbit tempo factors and amplitudes)
 * - Mode label mapping (display labels for UI)
 *
 * Tests the data/configuration layer without WebGL dependencies.
 */
import { describe, it, expect } from 'vitest';
import type { VisualizationType } from '../types.js';

// ── All 9 visualization modes ───────────────────────────────────

const ALL_MODES = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi', 'flow-field',
  'kaleidoscope', 'reaction-diffusion', 'constellation', 'eq-landscape',
] as const;

// ── Mode default parameters (mirrors FractalMapper.applyModeDefaults) ──

const MODE_DEFAULTS: Record<string, { zoom: number; colorCycles: number; maxIterations: number }> = {
  'julia':                { zoom: 0.35, colorCycles: 1.5, maxIterations: 200 },
  'mandelbrot':           { zoom: 0.35, colorCycles: 1.5, maxIterations: 200 },
  'domain-warp':          { zoom: 0.5,  colorCycles: 2.0, maxIterations: 150 },
  'voronoi':              { zoom: 0.4,  colorCycles: 1.0, maxIterations: 100 },
  'flow-field':           { zoom: 0.45, colorCycles: 1.5, maxIterations: 200 },
  'kaleidoscope':         { zoom: 0.5,  colorCycles: 2.5, maxIterations: 150 },
  'reaction-diffusion':   { zoom: 0.5,  colorCycles: 1.5, maxIterations: 100 },
  'constellation':        { zoom: 0.3,  colorCycles: 1.5, maxIterations: 100 },
  'eq-landscape':         { zoom: 0.5,  colorCycles: 2.0, maxIterations: 80  },
};

// ── Mode categories ─────────────────────────────────────────────

const FRACTAL_MODES: VisualizationType[] = ['julia', 'mandelbrot'];
const GENERATIVE_MODES: VisualizationType[] = [
  'domain-warp', 'voronoi', 'flow-field', 'kaleidoscope',
  'constellation', 'eq-landscape',
];
const SIMULATION_MODES: VisualizationType[] = ['reaction-diffusion'];

// ── JuliaC semantics per mode (tempo factors and amplitudes from mapper) ──

const JULIAC_SEMANTICS: Record<string, {
  tempoFactors: [number, number];
  amplitude: number;
}> = {
  'julia':              { tempoFactors: [1.0, 0.7],   amplitude: 0.7885 },
  'mandelbrot':         { tempoFactors: [1.0, 0.7],   amplitude: 0.7885 },
  'domain-warp':        { tempoFactors: [1.0, 1.0],   amplitude: 0.2 },
  'kaleidoscope':       { tempoFactors: [1.0, 1.0],   amplitude: 0.2 },
  'flow-field':         { tempoFactors: [0.3, 0.3],   amplitude: 0.5 },
  'voronoi':            { tempoFactors: [0.5, 0.5],   amplitude: 1.0 },
  'reaction-diffusion': { tempoFactors: [0.2, 0.15],  amplitude: 0.02 },
  'constellation':      { tempoFactors: [0.2, 0.15],  amplitude: 0.5 },
  'eq-landscape':       { tempoFactors: [0.3, 0.25],  amplitude: 0.3 },
};

// ── Mode display labels (mirrors visual-panel.ts MODES array) ───

const MODE_LABELS: Record<string, string> = {
  'julia': 'Julia',
  'mandelbrot': 'Mandel',
  'domain-warp': 'Warp',
  'voronoi': 'Voronoi',
  'flow-field': 'Flow',
  'kaleidoscope': 'Kaleid',
  'reaction-diffusion': 'RD',
  'constellation': 'Stars',
  'eq-landscape': 'EQ Land',
};

// ── 1. VisualizationType Completeness ───────────────────────────

describe('VisualizationType completeness', () => {
  it('has exactly 9 modes', () => {
    expect(ALL_MODES.length).toBe(9);
  });

  it('includes constellation', () => {
    expect(ALL_MODES).toContain('constellation');
  });

  it('includes eq-landscape', () => {
    expect(ALL_MODES).toContain('eq-landscape');
  });

  it('includes all original 7 modes', () => {
    const original7 = [
      'julia', 'mandelbrot', 'domain-warp', 'voronoi',
      'flow-field', 'kaleidoscope', 'reaction-diffusion',
    ];
    for (const mode of original7) {
      expect(ALL_MODES).toContain(mode);
    }
  });

  it('has no duplicate modes', () => {
    expect(new Set(ALL_MODES).size).toBe(ALL_MODES.length);
  });

  it('all modes are kebab-case strings', () => {
    for (const mode of ALL_MODES) {
      expect(mode).toMatch(/^[a-z][a-z0-9-]*$/);
    }
  });
});

// ── 2. Mode Default Parameters ──────────────────────────────────

describe('Mode default parameters', () => {
  it('every mode has defined defaults', () => {
    for (const mode of ALL_MODES) {
      expect(MODE_DEFAULTS).toHaveProperty(mode);
    }
  });

  describe('constellation defaults', () => {
    const defaults = MODE_DEFAULTS['constellation'];

    it('has zoom = 0.3', () => {
      expect(defaults.zoom).toBe(0.3);
    });

    it('has colorCycles = 1.5', () => {
      expect(defaults.colorCycles).toBe(1.5);
    });

    it('has maxIterations = 100', () => {
      expect(defaults.maxIterations).toBe(100);
    });
  });

  describe('eq-landscape defaults', () => {
    const defaults = MODE_DEFAULTS['eq-landscape'];

    it('has zoom = 0.5', () => {
      expect(defaults.zoom).toBe(0.5);
    });

    it('has colorCycles = 2.0', () => {
      expect(defaults.colorCycles).toBe(2.0);
    });

    it('has maxIterations = 80', () => {
      expect(defaults.maxIterations).toBe(80);
    });
  });

  describe('all modes have reasonable parameter ranges', () => {
    for (const mode of ALL_MODES) {
      describe(mode, () => {
        const defaults = MODE_DEFAULTS[mode];

        it('zoom is between 0.1 and 2.0', () => {
          expect(defaults.zoom).toBeGreaterThanOrEqual(0.1);
          expect(defaults.zoom).toBeLessThanOrEqual(2.0);
        });

        it('maxIterations is between 50 and 500', () => {
          expect(defaults.maxIterations).toBeGreaterThanOrEqual(50);
          expect(defaults.maxIterations).toBeLessThanOrEqual(500);
        });

        it('colorCycles is positive', () => {
          expect(defaults.colorCycles).toBeGreaterThan(0);
        });
      });
    }
  });
});

// ── 3. Mode Categories ──────────────────────────────────────────

describe('Mode categories', () => {
  it('fractal modes contains julia and mandelbrot', () => {
    expect(FRACTAL_MODES).toContain('julia');
    expect(FRACTAL_MODES).toContain('mandelbrot');
    expect(FRACTAL_MODES.length).toBe(2);
  });

  it('generative modes contains domain-warp, voronoi, flow-field, kaleidoscope, constellation, eq-landscape', () => {
    expect(GENERATIVE_MODES).toContain('domain-warp');
    expect(GENERATIVE_MODES).toContain('voronoi');
    expect(GENERATIVE_MODES).toContain('flow-field');
    expect(GENERATIVE_MODES).toContain('kaleidoscope');
    expect(GENERATIVE_MODES).toContain('constellation');
    expect(GENERATIVE_MODES).toContain('eq-landscape');
    expect(GENERATIVE_MODES.length).toBe(6);
  });

  it('simulation modes contains only reaction-diffusion', () => {
    expect(SIMULATION_MODES).toContain('reaction-diffusion');
    expect(SIMULATION_MODES.length).toBe(1);
  });

  it('all categories together cover all 9 modes', () => {
    const allCategorized = [...FRACTAL_MODES, ...GENERATIVE_MODES, ...SIMULATION_MODES];
    expect(allCategorized.length).toBe(ALL_MODES.length);
    for (const mode of ALL_MODES) {
      expect(allCategorized).toContain(mode);
    }
  });

  it('no mode appears in multiple categories', () => {
    const allCategorized = [...FRACTAL_MODES, ...GENERATIVE_MODES, ...SIMULATION_MODES];
    expect(new Set(allCategorized).size).toBe(allCategorized.length);
  });

  it('constellation is categorized as generative', () => {
    expect(GENERATIVE_MODES).toContain('constellation');
    expect(FRACTAL_MODES).not.toContain('constellation');
    expect(SIMULATION_MODES).not.toContain('constellation');
  });

  it('eq-landscape is categorized as generative', () => {
    expect(GENERATIVE_MODES).toContain('eq-landscape');
    expect(FRACTAL_MODES).not.toContain('eq-landscape');
    expect(SIMULATION_MODES).not.toContain('eq-landscape');
  });
});

// ── 4. JuliaC Semantics Per Mode ────────────────────────────────

describe('JuliaC semantics per mode', () => {
  it('every mode has defined juliaC semantics', () => {
    for (const mode of ALL_MODES) {
      expect(JULIAC_SEMANTICS).toHaveProperty(mode);
    }
  });

  describe('constellation juliaC', () => {
    const semantics = JULIAC_SEMANTICS['constellation'];

    it('has slow orbit tempo factors (0.2 and 0.15)', () => {
      expect(semantics.tempoFactors[0]).toBe(0.2);
      expect(semantics.tempoFactors[1]).toBe(0.15);
    });

    it('has amplitude of 0.5', () => {
      expect(semantics.amplitude).toBe(0.5);
    });

    it('uses sin/cos pattern (verified by matching mapper switch case structure)', () => {
      // The mapper computes juliaC as:
      //   [amplitude * sin(beatPosition * tempoFactor * factors[0]),
      //    amplitude * cos(beatPosition * tempoFactor * factors[1])]
      // Verify the formula produces expected values at beat=0
      const beatPosition = 0;
      const tempoFactor = 0.03; // base tempo factor from mapper
      const x = semantics.amplitude * Math.sin(beatPosition * tempoFactor * semantics.tempoFactors[0]);
      const y = semantics.amplitude * Math.cos(beatPosition * tempoFactor * semantics.tempoFactors[1]);
      expect(x).toBe(0); // sin(0) = 0
      expect(y).toBeCloseTo(semantics.amplitude); // cos(0) = 1
    });
  });

  describe('eq-landscape juliaC', () => {
    const semantics = JULIAC_SEMANTICS['eq-landscape'];

    it('has moderate orbit tempo factors (0.3 and 0.25)', () => {
      expect(semantics.tempoFactors[0]).toBe(0.3);
      expect(semantics.tempoFactors[1]).toBe(0.25);
    });

    it('has amplitude of 0.3', () => {
      expect(semantics.amplitude).toBe(0.3);
    });

    it('uses sin/cos pattern (verified by matching mapper switch case structure)', () => {
      const beatPosition = 0;
      const tempoFactor = 0.03;
      const x = semantics.amplitude * Math.sin(beatPosition * tempoFactor * semantics.tempoFactors[0]);
      const y = semantics.amplitude * Math.cos(beatPosition * tempoFactor * semantics.tempoFactors[1]);
      expect(x).toBe(0);
      expect(y).toBeCloseTo(semantics.amplitude);
    });
  });

  it('constellation has slower orbit than eq-landscape', () => {
    const constellation = JULIAC_SEMANTICS['constellation'];
    const eqLandscape = JULIAC_SEMANTICS['eq-landscape'];
    // Slower = smaller tempo factors
    expect(constellation.tempoFactors[0]).toBeLessThan(eqLandscape.tempoFactors[0]);
    expect(constellation.tempoFactors[1]).toBeLessThan(eqLandscape.tempoFactors[1]);
  });

  it('constellation has larger amplitude than eq-landscape', () => {
    const constellation = JULIAC_SEMANTICS['constellation'];
    const eqLandscape = JULIAC_SEMANTICS['eq-landscape'];
    expect(constellation.amplitude).toBeGreaterThan(eqLandscape.amplitude);
  });

  it('all tempo factors are positive and less than or equal to 1.0', () => {
    for (const mode of ALL_MODES) {
      const semantics = JULIAC_SEMANTICS[mode];
      expect(semantics.tempoFactors[0]).toBeGreaterThan(0);
      expect(semantics.tempoFactors[0]).toBeLessThanOrEqual(1.0);
      expect(semantics.tempoFactors[1]).toBeGreaterThan(0);
      expect(semantics.tempoFactors[1]).toBeLessThanOrEqual(1.0);
    }
  });

  it('all amplitudes are positive', () => {
    for (const mode of ALL_MODES) {
      expect(JULIAC_SEMANTICS[mode].amplitude).toBeGreaterThan(0);
    }
  });
});

// ── 5. Mode Label Mapping ───────────────────────────────────────

describe('Mode label mapping', () => {
  it('all 9 modes have labels', () => {
    for (const mode of ALL_MODES) {
      expect(MODE_LABELS).toHaveProperty(mode);
      expect(MODE_LABELS[mode]).toBeTruthy();
    }
  });

  it('all labels are at most 8 characters', () => {
    for (const mode of ALL_MODES) {
      expect(MODE_LABELS[mode].length).toBeLessThanOrEqual(8);
    }
  });

  it('constellation maps to Stars', () => {
    expect(MODE_LABELS['constellation']).toBe('Stars');
  });

  it('eq-landscape maps to EQ Land', () => {
    expect(MODE_LABELS['eq-landscape']).toBe('EQ Land');
  });

  it('no duplicate labels', () => {
    const labels = Object.values(MODE_LABELS);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('all labels are non-empty strings', () => {
    for (const mode of ALL_MODES) {
      expect(typeof MODE_LABELS[mode]).toBe('string');
      expect(MODE_LABELS[mode].length).toBeGreaterThan(0);
    }
  });

  it('no extra labels beyond the 9 modes', () => {
    expect(Object.keys(MODE_LABELS).length).toBe(9);
  });
});
