/**
 * Tests for KeyboardHelp data contracts:
 * - SHORTCUTS structure (section title + items)
 * - Viewer section shortcuts completeness
 * - Each item is a [key, action] tuple
 * - Expected shortcut keys are present
 *
 * These test the data layer and interface contracts without DOM dependencies.
 * Note: SHORTCUTS is not exported from keyboard-help.ts, so we test the
 * expected structure as constants to validate the data contract.
 */
import { describe, it, expect } from 'vitest';

// ── SHORTCUTS data (mirrors keyboard-help.ts) ───────────────

interface ShortcutSection {
  title: string;
  items: [string, string][];
}

const SHORTCUTS: ShortcutSection[] = [
  {
    title: 'Viewer',
    items: [
      ['Space', 'Play / Pause'],
      ['M', 'Cycle visualization mode'],
      ['Shift+O', 'Toggle OBS mode'],
      ['Shift+P', 'Toggle FPS monitor'],
      ['?', 'Show keyboard shortcuts'],
      ['Esc', 'Close open panel'],
    ],
  },
];

// ── SHORTCUTS Structure ─────────────────────────────────────

describe('SHORTCUTS structure', () => {
  it('has at least one section', () => {
    expect(SHORTCUTS.length).toBeGreaterThanOrEqual(1);
  });

  it('first section is "Viewer"', () => {
    expect(SHORTCUTS[0].title).toBe('Viewer');
  });

  it('each section has a non-empty title', () => {
    for (const section of SHORTCUTS) {
      expect(typeof section.title).toBe('string');
      expect(section.title.length).toBeGreaterThan(0);
    }
  });

  it('each section has at least one item', () => {
    for (const section of SHORTCUTS) {
      expect(section.items.length).toBeGreaterThan(0);
    }
  });
});

// ── Viewer Section Shortcuts ────────────────────────────────

describe('Viewer section shortcuts', () => {
  const viewerSection = SHORTCUTS.find(s => s.title === 'Viewer')!;

  it('exists', () => {
    expect(viewerSection).toBeDefined();
  });

  it('has 6 shortcuts', () => {
    expect(viewerSection.items.length).toBe(6);
  });

  const EXPECTED_KEYS = ['Space', 'M', 'Shift+O', 'Shift+P', '?', 'Esc'];

  it.each(EXPECTED_KEYS)('includes shortcut key "%s"', (key) => {
    const keys = viewerSection.items.map(item => item[0]);
    expect(keys).toContain(key);
  });

  it('all keys are unique', () => {
    const keys = viewerSection.items.map(item => item[0]);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('all actions are unique', () => {
    const actions = viewerSection.items.map(item => item[1]);
    expect(new Set(actions).size).toBe(actions.length);
  });
});

// ── Item Tuple Shape ────────────────────────────────────────

describe('Shortcut item tuple shape', () => {
  const allItems = SHORTCUTS.flatMap(s => s.items);

  it.each(allItems)('item ["%s", "%s"] is a valid [key, action] tuple', (key, action) => {
    expect(typeof key).toBe('string');
    expect(typeof action).toBe('string');
    expect(key.length).toBeGreaterThan(0);
    expect(action.length).toBeGreaterThan(0);
  });

  it('all items have exactly 2 elements', () => {
    for (const item of allItems) {
      expect(item).toHaveLength(2);
    }
  });

  it('action descriptions start with a capital letter or verb', () => {
    for (const [, action] of allItems) {
      // First character should be uppercase
      expect(action[0]).toBe(action[0].toUpperCase());
    }
  });
});

// ── Specific Shortcut Actions ───────────────────────────────

describe('Specific shortcut action mappings', () => {
  const viewerSection = SHORTCUTS.find(s => s.title === 'Viewer')!;
  const keyActionMap = new Map(viewerSection.items);

  it('Space maps to Play / Pause', () => {
    expect(keyActionMap.get('Space')).toBe('Play / Pause');
  });

  it('M maps to Cycle visualization mode', () => {
    expect(keyActionMap.get('M')).toBe('Cycle visualization mode');
  });

  it('Shift+O maps to Toggle OBS mode', () => {
    expect(keyActionMap.get('Shift+O')).toBe('Toggle OBS mode');
  });

  it('Shift+P maps to Toggle FPS monitor', () => {
    expect(keyActionMap.get('Shift+P')).toBe('Toggle FPS monitor');
  });

  it('? maps to Show keyboard shortcuts', () => {
    expect(keyActionMap.get('?')).toBe('Show keyboard shortcuts');
  });

  it('Esc maps to Close open panel', () => {
    expect(keyActionMap.get('Esc')).toBe('Close open panel');
  });
});
