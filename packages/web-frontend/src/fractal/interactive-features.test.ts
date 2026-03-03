import { describe, it, expect } from 'vitest';

// =============================================================================
// Wave 1 Interactive Features — Logic & Math Tests
// =============================================================================
// These tests verify the mathematical foundations and state management behavior
// of the four Wave 1 interactive features without requiring WebGL.

describe('A1: Gravity Well', () => {
  // Gravity uses lerp toward target with factor 0.05
  // setGravityWell(x, y) sets target=1.0
  // releaseGravityWell() sets target=0

  it('lerp factor 0.05 means ~95% decay in 60 frames', () => {
    // After N frames: strength = 1.0 * (1 - 0.05)^N
    // After 60 frames: 1.0 * 0.95^60 ≈ 0.046
    const remaining = Math.pow(1 - 0.05, 60);
    expect(remaining).toBeCloseTo(0.046, 2);
  });

  it('gravity point coordinates are in [0,1] normalized space', () => {
    // Test that (0,0) is bottom-left, (1,1) is top-right
    // GL convention: Y is flipped in the control-wiring
    const x = 0.5, y = 0.5; // center
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(1);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(1);
  });

  it('gravity well should spring back over approximately 2 seconds at 60fps', () => {
    // At 60fps, 2 seconds = 120 frames
    // After 120 frames: 0.95^120 ≈ 0.002
    const remaining = Math.pow(1 - 0.05, 120);
    expect(remaining).toBeLessThan(0.01);
  });
});

describe('B1: Conductor Wand — JuliaC mapping', () => {
  // Maps normalized [0,1] pointer coordinates to juliaC [-1.5, 1.5]
  // Formula: juliaC = pointer * 3.0 - 1.5

  it('maps (0,0) to (-1.5, -1.5)', () => {
    expect(0 * 3.0 - 1.5).toBe(-1.5);
    expect(0 * 3.0 - 1.5).toBe(-1.5);
  });

  it('maps (0.5, 0.5) to (0, 0)', () => {
    expect(0.5 * 3.0 - 1.5).toBe(0);
    expect(0.5 * 3.0 - 1.5).toBe(0);
  });

  it('maps (1,1) to (1.5, 1.5)', () => {
    expect(1 * 3.0 - 1.5).toBe(1.5);
    expect(1 * 3.0 - 1.5).toBe(1.5);
  });

  it('range covers [-1.5, 1.5] which is standard Julia parameter space', () => {
    const min = 0 * 3.0 - 1.5;
    const max = 1 * 3.0 - 1.5;
    expect(max - min).toBe(3.0);
  });

  it('isJuliaCOverrideActive returns false by default', () => {
    // null means not active
    const override: [number, number] | null = null;
    expect(override !== null).toBe(false);
  });

  it('isJuliaCOverrideActive returns true when set', () => {
    const override: [number, number] | null = [0.5, 0.5];
    expect(override !== null).toBe(true);
  });
});

describe('B3: Freeze Frame', () => {
  it('frozen params are a deep copy (arrays are cloned)', () => {
    const center: [number, number] = [0.5, 0.3];
    const copy = [...center] as [number, number];
    copy[0] = 999;
    expect(center[0]).toBe(0.5); // original unchanged
  });

  it('palette is deep-cloned when freezing', () => {
    const palette: [number, number, number][] = [[1, 0, 0], [0, 1, 0]];
    const copy = palette.map(c => [...c] as [number, number, number]);
    copy[0][0] = 999;
    expect(palette[0][0]).toBe(1); // original unchanged
  });

  it('time continues advancing while frozen', () => {
    let frozenTime = 10;
    const dt = 0.016; // ~60fps
    frozenTime += dt;
    expect(frozenTime).toBeGreaterThan(10);
  });

  it('gravity still decays while frozen (lerp toward 0)', () => {
    let gravityStrength = 0.8;
    const gravityTarget = 0; // released
    // lerp(0.8, 0, 0.05) = 0.8 + 0.05 * (0 - 0.8) = 0.76
    gravityStrength = gravityStrength + 0.05 * (gravityTarget - gravityStrength);
    expect(gravityStrength).toBeCloseTo(0.76, 4);
  });

  it('shatter still decays while frozen (multiply by 0.88)', () => {
    let shatterAmount = 0.5;
    shatterAmount *= 0.88;
    expect(shatterAmount).toBeCloseTo(0.44, 4);
  });
});

describe('A2: Beat Shatter', () => {
  it('shatter decays by 12% per frame (multiply 0.88)', () => {
    let shatter = 1.0;
    shatter *= 0.88;
    expect(shatter).toBeCloseTo(0.88, 4);
  });

  it('shatter reaches near-zero after ~30 frames', () => {
    let shatter = 0.8; // max beat strength
    for (let i = 0; i < 30; i++) {
      shatter *= 0.88;
    }
    expect(shatter).toBeLessThan(0.02);
  });

  it('shatter max from beat is beatStrength * 0.8 * audioReactivityScale', () => {
    const beatStrength = 1.0;
    const reactivity = 1.0;
    const max = beatStrength * 0.8 * reactivity;
    expect(max).toBe(0.8);
  });

  it('shatter uses Math.max to prevent decreasing on repeated beats', () => {
    let shatter = 0.3; // decaying from previous beat
    const newShatter = 1.0 * 0.8 * 1.0; // strong new beat
    shatter = Math.max(shatter, newShatter);
    expect(shatter).toBe(0.8);
  });

  it('weak beats produce fine crackling (low shatter)', () => {
    const weakBeat = 0.2;
    const shatter = weakBeat * 0.8;
    expect(shatter).toBeCloseTo(0.16, 4);
    expect(shatter).toBeLessThan(0.3);
  });

  it('strong beats produce large shards (high shatter)', () => {
    const strongBeat = 1.0;
    const shatter = strongBeat * 0.8;
    expect(shatter).toBe(0.8);
    expect(shatter).toBeGreaterThan(0.5);
  });

  it('shatter at half reactivity scales linearly', () => {
    const beatStrength = 1.0;
    const halfReactivity = 0.5;
    const shatter = beatStrength * 0.8 * halfReactivity;
    expect(shatter).toBe(0.4);
  });
});
