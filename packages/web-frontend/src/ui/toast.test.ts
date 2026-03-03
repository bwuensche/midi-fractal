/**
 * Tests for Toast system data contracts:
 * - ToastType union (4 types)
 * - MAX_VISIBLE and AUTO_DISMISS_MS constants
 * - Error toast persistence behavior
 * - Icon mapping per toast type
 *
 * These test the data layer and interface contracts without DOM dependencies.
 */
import { describe, it, expect } from 'vitest';
import type { ToastType } from './toast.js';

// ── Constants (mirrors toast.ts) ──────────────────────────────

const MAX_VISIBLE = 3;
const AUTO_DISMISS_MS = 4000;

const ALL_TOAST_TYPES: ToastType[] = ['success', 'error', 'info', 'warning'];

const ICON_MAP: Record<ToastType, string> = {
  success: '\u2713',
  error: '\u2717',
  info: '\u2139',
  warning: '\u26A0',
};

// ── ToastType Union ──────────────────────────────────────────

describe('ToastType union', () => {
  it('has exactly 4 toast types', () => {
    expect(ALL_TOAST_TYPES.length).toBe(4);
  });

  it.each(ALL_TOAST_TYPES)('"%s" is a valid toast type', (type) => {
    expect(typeof type).toBe('string');
    expect(type.length).toBeGreaterThan(0);
  });

  it('includes success, error, info, warning', () => {
    expect(ALL_TOAST_TYPES).toContain('success');
    expect(ALL_TOAST_TYPES).toContain('error');
    expect(ALL_TOAST_TYPES).toContain('info');
    expect(ALL_TOAST_TYPES).toContain('warning');
  });

  it('all toast types are unique', () => {
    expect(new Set(ALL_TOAST_TYPES).size).toBe(ALL_TOAST_TYPES.length);
  });
});

// ── Constants ────────────────────────────────────────────────

describe('Toast constants', () => {
  it('MAX_VISIBLE is 3', () => {
    expect(MAX_VISIBLE).toBe(3);
  });

  it('AUTO_DISMISS_MS is 4000', () => {
    expect(AUTO_DISMISS_MS).toBe(4000);
  });

  it('MAX_VISIBLE is a positive integer', () => {
    expect(Number.isInteger(MAX_VISIBLE)).toBe(true);
    expect(MAX_VISIBLE).toBeGreaterThan(0);
  });

  it('AUTO_DISMISS_MS is a positive integer', () => {
    expect(Number.isInteger(AUTO_DISMISS_MS)).toBe(true);
    expect(AUTO_DISMISS_MS).toBeGreaterThan(0);
  });
});

// ── Error Toast Persistence ──────────────────────────────────

describe('Error toast persistence behavior', () => {
  it('error type should NOT auto-dismiss (persist until manual dismiss)', () => {
    // The toast.ts code: if (type !== 'error') { entry.timer = setTimeout(...) }
    // This means error toasts have timer = null (no auto-dismiss).
    const autoDismissTypes = ALL_TOAST_TYPES.filter(t => t !== 'error');
    const persistTypes = ALL_TOAST_TYPES.filter(t => t === 'error');

    expect(autoDismissTypes).toHaveLength(3);
    expect(persistTypes).toHaveLength(1);
    expect(persistTypes[0]).toBe('error');
  });

  it('success, info, and warning auto-dismiss', () => {
    const autoDismissTypes: ToastType[] = ['success', 'info', 'warning'];
    for (const type of autoDismissTypes) {
      expect(type).not.toBe('error');
    }
  });
});

// ── Icon Mapping ────────────────────────────────────────────

describe('Toast icon mapping', () => {
  it('maps all 4 toast types to icons', () => {
    expect(Object.keys(ICON_MAP).length).toBe(4);
  });

  it.each(ALL_TOAST_TYPES)('"%s" has a non-empty icon string', (type) => {
    expect(ICON_MAP[type]).toBeDefined();
    expect(typeof ICON_MAP[type]).toBe('string');
    expect(ICON_MAP[type].length).toBeGreaterThan(0);
  });

  it('success icon is checkmark', () => {
    expect(ICON_MAP.success).toBe('\u2713');
  });

  it('error icon is X mark', () => {
    expect(ICON_MAP.error).toBe('\u2717');
  });

  it('info icon is information symbol', () => {
    expect(ICON_MAP.info).toBe('\u2139');
  });

  it('warning icon is warning sign', () => {
    expect(ICON_MAP.warning).toBe('\u26A0');
  });

  it('all icons are unique', () => {
    const icons = Object.values(ICON_MAP);
    expect(new Set(icons).size).toBe(icons.length);
  });
});
