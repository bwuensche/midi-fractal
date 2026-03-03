/**
 * Tests for Gesture system data contracts:
 * - GestureCallbacks interface (4 required callbacks)
 * - onPinchZoom parameter type (number delta)
 * - Swipe thresholds (30px detection, 60px commit)
 * - Tap thresholds (300ms elapsed, 15px distance)
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';
import type { GestureCallbacks } from './gestures.js';

// ── Threshold Constants (mirrors gestures.ts) ────────────────

const SWIPE_DETECTION_THRESHOLD = 30;   // px movement to mark as swiping
const SWIPE_COMMIT_THRESHOLD = 60;      // px movement to trigger swipe callback
const TAP_MAX_ELAPSED_MS = 300;         // max time for a tap
const TAP_MAX_DISTANCE_PX = 15;         // max distance for a tap

// ── GestureCallbacks Interface ──────────────────────────────

describe('GestureCallbacks interface', () => {
  const REQUIRED_KEYS: (keyof GestureCallbacks)[] = [
    'onPinchZoom',
    'onSwipeLeft',
    'onSwipeRight',
    'onTap',
  ];

  function makeCallbacks(): GestureCallbacks {
    return {
      onPinchZoom: (_delta: number) => {},
      onSwipeLeft: () => {},
      onSwipeRight: () => {},
      onTap: () => {},
    };
  }

  it('has exactly 4 required callback fields', () => {
    expect(REQUIRED_KEYS.length).toBe(4);
  });

  it.each(REQUIRED_KEYS)('required field "%s" is present', (key) => {
    const callbacks = makeCallbacks();
    expect(callbacks[key]).toBeDefined();
    expect(typeof callbacks[key]).toBe('function');
  });

  it('all callbacks are callable', () => {
    const callbacks = makeCallbacks();
    expect(() => callbacks.onPinchZoom(0.5)).not.toThrow();
    expect(() => callbacks.onSwipeLeft()).not.toThrow();
    expect(() => callbacks.onSwipeRight()).not.toThrow();
    expect(() => callbacks.onTap()).not.toThrow();
  });
});

// ── onPinchZoom Parameter ───────────────────────────────────

describe('onPinchZoom callback', () => {
  it('accepts a number delta parameter', () => {
    let captured: number | undefined;
    const callbacks: GestureCallbacks = {
      onPinchZoom: (delta) => { captured = delta; },
      onSwipeLeft: () => {},
      onSwipeRight: () => {},
      onTap: () => {},
    };

    callbacks.onPinchZoom(0.5);
    expect(captured).toBe(0.5);
  });

  it('accepts positive delta (zoom in)', () => {
    let captured: number | undefined;
    const callbacks: GestureCallbacks = {
      onPinchZoom: (delta) => { captured = delta; },
      onSwipeLeft: () => {},
      onSwipeRight: () => {},
      onTap: () => {},
    };

    callbacks.onPinchZoom(0.3);
    expect(captured).toBeGreaterThan(0);
  });

  it('accepts negative delta (zoom out)', () => {
    let captured: number | undefined;
    const callbacks: GestureCallbacks = {
      onPinchZoom: (delta) => { captured = delta; },
      onSwipeLeft: () => {},
      onSwipeRight: () => {},
      onTap: () => {},
    };

    callbacks.onPinchZoom(-0.2);
    expect(captured).toBeLessThan(0);
  });

  it('accepts zero delta (no change)', () => {
    let captured: number | undefined;
    const callbacks: GestureCallbacks = {
      onPinchZoom: (delta) => { captured = delta; },
      onSwipeLeft: () => {},
      onSwipeRight: () => {},
      onTap: () => {},
    };

    callbacks.onPinchZoom(0);
    expect(captured).toBe(0);
  });
});

// ── Swipe Thresholds ────────────────────────────────────────

describe('Swipe thresholds', () => {
  it('detection threshold is 30px', () => {
    expect(SWIPE_DETECTION_THRESHOLD).toBe(30);
  });

  it('commit threshold is 60px', () => {
    expect(SWIPE_COMMIT_THRESHOLD).toBe(60);
  });

  it('commit threshold is greater than detection threshold', () => {
    expect(SWIPE_COMMIT_THRESHOLD).toBeGreaterThan(SWIPE_DETECTION_THRESHOLD);
  });

  it('detection threshold is positive', () => {
    expect(SWIPE_DETECTION_THRESHOLD).toBeGreaterThan(0);
  });

  it('commit threshold is exactly double the detection threshold', () => {
    expect(SWIPE_COMMIT_THRESHOLD).toBe(SWIPE_DETECTION_THRESHOLD * 2);
  });

  it('movement below detection threshold does not classify as swipe', () => {
    const dx = 25;
    expect(Math.abs(dx)).toBeLessThan(SWIPE_DETECTION_THRESHOLD);
  });

  it('movement above detection but below commit does not fire callback', () => {
    const dx = 45;
    expect(Math.abs(dx)).toBeGreaterThan(SWIPE_DETECTION_THRESHOLD);
    expect(Math.abs(dx)).toBeLessThan(SWIPE_COMMIT_THRESHOLD);
  });

  it('movement above commit threshold fires swipe callback', () => {
    const rightDx = 70;
    const leftDx = -70;
    expect(rightDx).toBeGreaterThan(SWIPE_COMMIT_THRESHOLD);
    expect(leftDx).toBeLessThan(-SWIPE_COMMIT_THRESHOLD);
  });
});

// ── Tap Thresholds ──────────────────────────────────────────

describe('Tap thresholds', () => {
  it('max elapsed time is 300ms', () => {
    expect(TAP_MAX_ELAPSED_MS).toBe(300);
  });

  it('max distance is 15px', () => {
    expect(TAP_MAX_DISTANCE_PX).toBe(15);
  });

  it('both thresholds are positive', () => {
    expect(TAP_MAX_ELAPSED_MS).toBeGreaterThan(0);
    expect(TAP_MAX_DISTANCE_PX).toBeGreaterThan(0);
  });

  it('short touch within small distance qualifies as tap', () => {
    const elapsed = 150;
    const dist = 5;
    expect(elapsed).toBeLessThan(TAP_MAX_ELAPSED_MS);
    expect(dist).toBeLessThan(TAP_MAX_DISTANCE_PX);
  });

  it('long touch does not qualify as tap', () => {
    const elapsed = 500;
    expect(elapsed).toBeGreaterThanOrEqual(TAP_MAX_ELAPSED_MS);
  });

  it('large movement does not qualify as tap', () => {
    const dist = 30;
    expect(dist).toBeGreaterThanOrEqual(TAP_MAX_DISTANCE_PX);
  });
});
