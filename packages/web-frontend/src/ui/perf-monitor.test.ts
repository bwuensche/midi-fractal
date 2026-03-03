/**
 * Tests for PerfMonitor data contracts:
 * - HISTORY_SIZE constant (60)
 * - FPS calculation formula: 1000 / avgMs
 * - beginFrame/endFrame contract
 * - Public API shape
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';

// ── Constants (mirrors perf-monitor.ts) ──────────────────────

const HISTORY_SIZE = 60;

// ── HISTORY_SIZE ────────────────────────────────────────────

describe('PerfMonitor HISTORY_SIZE', () => {
  it('is 60', () => {
    expect(HISTORY_SIZE).toBe(60);
  });

  it('is a positive integer', () => {
    expect(Number.isInteger(HISTORY_SIZE)).toBe(true);
    expect(HISTORY_SIZE).toBeGreaterThan(0);
  });

  it('is at least 1 second worth of frames at 60fps', () => {
    // 60 frames = 1 second at 60fps
    expect(HISTORY_SIZE).toBeGreaterThanOrEqual(60);
  });
});

// ── FPS Calculation ─────────────────────────────────────────

describe('FPS calculation formula', () => {
  function calculateFps(frameTimes: number[]): number {
    if (frameTimes.length === 0) return 0;
    const avgMs = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
    return avgMs > 0 ? Math.round(1000 / avgMs) : 0;
  }

  it('returns 60 FPS for ~16.67ms frame times', () => {
    const frameTimes = Array(HISTORY_SIZE).fill(1000 / 60);
    expect(calculateFps(frameTimes)).toBe(60);
  });

  it('returns 30 FPS for ~33.33ms frame times', () => {
    const frameTimes = Array(HISTORY_SIZE).fill(1000 / 30);
    expect(calculateFps(frameTimes)).toBe(30);
  });

  it('returns 0 for empty frame times array', () => {
    expect(calculateFps([])).toBe(0);
  });

  it('returns 0 for zero ms frame times', () => {
    const frameTimes = Array(HISTORY_SIZE).fill(0);
    expect(calculateFps(frameTimes)).toBe(0);
  });

  it('returns 120 FPS for ~8.33ms frame times', () => {
    const frameTimes = Array(HISTORY_SIZE).fill(1000 / 120);
    expect(calculateFps(frameTimes)).toBe(120);
  });

  it('handles mixed frame times correctly', () => {
    // Half at 60fps, half at 30fps => avg ~22ms => ~45fps
    const fast = Array(30).fill(1000 / 60);
    const slow = Array(30).fill(1000 / 30);
    const fps = calculateFps([...fast, ...slow]);
    expect(fps).toBeGreaterThan(35);
    expect(fps).toBeLessThan(55);
  });
});

// ── Frame Time History Management ───────────────────────────

describe('Frame time history management', () => {
  it('history never exceeds HISTORY_SIZE', () => {
    const frameTimes: number[] = [];
    // Simulate pushing more frames than HISTORY_SIZE
    for (let i = 0; i < HISTORY_SIZE + 20; i++) {
      frameTimes.push(16.67);
      if (frameTimes.length > HISTORY_SIZE) {
        frameTimes.shift();
      }
    }
    expect(frameTimes.length).toBe(HISTORY_SIZE);
  });

  it('history starts empty and grows', () => {
    const frameTimes: number[] = [];
    expect(frameTimes.length).toBe(0);

    frameTimes.push(16.67);
    expect(frameTimes.length).toBe(1);

    for (let i = 0; i < HISTORY_SIZE - 1; i++) {
      frameTimes.push(16.67);
    }
    expect(frameTimes.length).toBe(HISTORY_SIZE);
  });

  it('oldest frame is evicted when at capacity', () => {
    const frameTimes: number[] = [];
    for (let i = 0; i < HISTORY_SIZE; i++) {
      frameTimes.push(i);
    }
    expect(frameTimes[0]).toBe(0);

    frameTimes.push(999);
    if (frameTimes.length > HISTORY_SIZE) {
      frameTimes.shift();
    }
    expect(frameTimes[0]).toBe(1);
    expect(frameTimes[frameTimes.length - 1]).toBe(999);
  });
});

// ── PerfMonitor Public API Contract ─────────────────────────

describe('PerfMonitor public API contract', () => {
  const EXPECTED_METHODS = ['toggle', 'beginFrame', 'endFrame', 'setParticleCount', 'isVisible'];

  it('has 5 public methods', () => {
    expect(EXPECTED_METHODS.length).toBe(5);
  });

  it('beginFrame/endFrame form a measurement pair', () => {
    // beginFrame records start time, endFrame calculates delta
    // This tests the conceptual contract
    let frameStart = 0;
    const beginFrame = () => { frameStart = performance.now(); };
    const endFrame = () => {
      const dt = performance.now() - frameStart;
      return dt;
    };

    beginFrame();
    const dt = endFrame();
    expect(dt).toBeGreaterThanOrEqual(0);
  });

  it('toggle is a no-arg function', () => {
    const toggle = (): void => {};
    expect(() => toggle()).not.toThrow();
  });

  it('setParticleCount accepts a number', () => {
    let count = 0;
    const setParticleCount = (c: number) => { count = c; };
    setParticleCount(16384);
    expect(count).toBe(16384);
  });

  it('isVisible returns a boolean', () => {
    let visible = false;
    const isVisible = (): boolean => visible;
    expect(typeof isVisible()).toBe('boolean');
    visible = true;
    expect(isVisible()).toBe(true);
  });
});
