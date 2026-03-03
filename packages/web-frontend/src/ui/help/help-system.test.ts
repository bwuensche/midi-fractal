/**
 * Tests for the Help System:
 * - HelpStateManager (localStorage persistence)
 * - WelcomeOverlay (first-visit overlay)
 * - GuidedTour (step-by-step spotlight tour)
 * - TourSteps (tour step data contracts)
 * - HelpMenu (persistent help button + modal)
 * - SmartHints (context-aware timed hints)
 * - HelpWiring (integration with AppContext)
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { VIEWER_TOUR } from './tour-steps';
import { SMART_HINT_CONFIGS } from './smart-hints';

const SRC = resolve(__dirname);

function read(filename: string): string {
  return readFileSync(resolve(SRC, filename), 'utf-8');
}

// ── HelpStateManager ────────────────────────────────────────

describe('HelpStateManager (help-state.ts)', () => {
  const src = read('help-state.ts');

  it('exports HelpStateManager class', () => {
    expect(src).toContain('export class HelpStateManager');
  });

  it('uses localStorage key midi-fractal-help', () => {
    expect(src).toContain("'midi-fractal-help'");
  });

  it('has resetAll method', () => {
    expect(src).toContain('resetAll()');
  });

  it('has resetTour method', () => {
    expect(src).toContain('resetTour()');
  });

  it('has isWelcomeSeen and markWelcomeSeen methods', () => {
    expect(src).toContain('isWelcomeSeen()');
    expect(src).toContain('markWelcomeSeen()');
  });

  it('has isTourCompleted and markTourCompleted methods', () => {
    expect(src).toContain('isTourCompleted()');
    expect(src).toContain('markTourCompleted()');
  });

  it('has isHintShown and markHintShown methods', () => {
    expect(src).toContain('isHintShown(');
    expect(src).toContain('markHintShown(');
  });
});

// ── WelcomeOverlay ──────────────────────────────────────────

describe('WelcomeOverlay (welcome-overlay.ts)', () => {
  const src = read('welcome-overlay.ts');

  it('exports WelcomeOverlay class', () => {
    expect(src).toContain('export class WelcomeOverlay');
  });

  it('has show() method returning a Promise', () => {
    expect(src).toContain('show()');
    expect(src).toContain('Promise');
  });

  it('has forceShow() method', () => {
    expect(src).toContain('forceShow()');
  });

  it('sets aria-role dialog', () => {
    expect(src).toContain("'dialog'");
  });

  it('sets aria-modal true', () => {
    expect(src).toContain("'aria-modal'");
  });

  it('uses z-index 450', () => {
    expect(src).toContain('z-index: 450');
  });

  it('exports WelcomeChoice type', () => {
    expect(src).toContain('export type WelcomeChoice');
  });

  it('includes explore, tour, and listen choices', () => {
    expect(src).toContain("'explore'");
    expect(src).toContain("'tour'");
    expect(src).toContain("'listen'");
  });

  it('has destroy method for cleanup', () => {
    expect(src).toContain('destroy()');
  });

  it('uses Cinzel Decorative for title', () => {
    expect(src).toContain('Cinzel Decorative');
  });

  it('uses Cormorant Garamond for body text', () => {
    expect(src).toContain('Cormorant Garamond');
  });
});

// ── GuidedTour ──────────────────────────────────────────────

describe('GuidedTour (guided-tour.ts)', () => {
  const src = read('guided-tour.ts');

  it('exports GuidedTour class', () => {
    expect(src).toContain('export class GuidedTour');
  });

  it('has start() method', () => {
    expect(src).toContain('start(');
  });

  it('has next() method', () => {
    expect(src).toContain('next()');
  });

  it('has prev() method', () => {
    expect(src).toContain('prev()');
  });

  it('has dismiss() method', () => {
    expect(src).toContain('dismiss()');
  });

  it('has destroy() method', () => {
    expect(src).toContain('destroy()');
  });

  it('has isActive() method', () => {
    expect(src).toContain('isActive()');
  });

  it('uses ResizeObserver for responsive spotlight', () => {
    expect(src).toContain('ResizeObserver');
  });

  it('uses clip-path for spotlight cutout', () => {
    expect(src).toContain('clip-path');
    expect(src).toContain('clipPath');
  });

  it('uses z-index 450 for overlay', () => {
    expect(src).toContain('z-index: 450');
  });

  it('defines help-pulse animation', () => {
    expect(src).toContain('help-pulse');
    expect(src).toContain('helpPulse');
  });

  it('has mobile breakpoint at 768px', () => {
    expect(src).toContain('768px');
  });
});

// ── TourSteps ───────────────────────────────────────────────

describe('TourSteps (tour-steps.ts)', () => {
  const src = read('tour-steps.ts');

  it('exports VIEWER_TOUR array', () => {
    expect(src).toContain('export const VIEWER_TOUR');
  });

  it('exports TourStep interface', () => {
    expect(src).toContain('export interface TourStep');
  });

  it('has at least 7 steps', () => {
    const stepCount = (src.match(/\bid:\s*'/g) || []).length;
    expect(stepCount).toBeGreaterThanOrEqual(7);
  });
});

describe('VIEWER_TOUR data contracts', () => {

  it('is an array with at least 7 steps', () => {
    expect(Array.isArray(VIEWER_TOUR)).toBe(true);
    expect(VIEWER_TOUR.length).toBeGreaterThanOrEqual(7);
  });

  it('each step has required fields: id, title, description, target, position', () => {
    for (const step of VIEWER_TOUR) {
      expect(step).toHaveProperty('id');
      expect(step).toHaveProperty('title');
      expect(step).toHaveProperty('description');
      expect(step).toHaveProperty('target');
      expect(step).toHaveProperty('position');
      expect(typeof step.id).toBe('string');
      expect(typeof step.title).toBe('string');
      expect(typeof step.description).toBe('string');
      expect(typeof step.target).toBe('string');
    }
  });

  it('first step targets #fractal-canvas', () => {
    expect(VIEWER_TOUR[0].target).toBe('#fractal-canvas');
  });

  it('includes a navigation step', () => {
    const hasNav = VIEWER_TOUR.some((s) => s.id === 'nav' || s.target.includes('nav'));
    expect(hasNav).toBe(true);
  });

  it('all step IDs are unique', () => {
    const ids = VIEWER_TOUR.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all positions are valid', () => {
    const validPositions = ['top', 'bottom', 'left', 'right', 'center'];
    for (const step of VIEWER_TOUR) {
      expect(validPositions).toContain(step.position);
    }
  });

  it('step IDs are non-empty strings', () => {
    for (const step of VIEWER_TOUR) {
      expect(step.id.length).toBeGreaterThan(0);
    }
  });

  it('step descriptions are non-empty', () => {
    for (const step of VIEWER_TOUR) {
      expect(step.description.length).toBeGreaterThan(10);
    }
  });
});

// ── HelpMenu ────────────────────────────────────────────────

describe('HelpMenu (help-menu.ts)', () => {
  const src = read('help-menu.ts');

  it('exports HelpMenu class', () => {
    expect(src).toContain('export class HelpMenu');
  });

  it('has getButton() method', () => {
    expect(src).toContain('getButton()');
  });

  it('references toggleKeyboardHelp', () => {
    expect(src).toContain('toggleKeyboardHelp');
  });

  it('has open and close methods', () => {
    expect(src).toContain('open()');
    expect(src).toContain('close()');
  });

  it('has toggle method', () => {
    expect(src).toContain('toggle()');
  });

  it('uses z-index 440 for overlay', () => {
    expect(src).toContain('z-index: 440');
  });

  it('has aria-role dialog', () => {
    expect(src).toContain("'dialog'");
  });
});

// ── SmartHints ──────────────────────────────────────────────

describe('SmartHints (smart-hints.ts)', () => {
  const src = read('smart-hints.ts');

  it('exports SmartHints class', () => {
    expect(src).toContain('export class SmartHints');
  });

  it('has trigger() method', () => {
    expect(src).toContain('trigger(');
  });

  it('has installIdleListener method', () => {
    expect(src).toContain('installIdleListener');
  });

  it('exports SMART_HINT_CONFIGS', () => {
    expect(src).toContain('export const SMART_HINT_CONFIGS');
  });

  it('has destroy method for cleanup', () => {
    expect(src).toContain('destroy()');
  });

  it('uses z-index 350 for hints', () => {
    expect(src).toContain('z-index: 350');
  });
});

describe('SMART_HINT_CONFIGS data contracts', () => {

  it('is a non-empty array', () => {
    expect(Array.isArray(SMART_HINT_CONFIGS)).toBe(true);
    expect(SMART_HINT_CONFIGS.length).toBeGreaterThan(0);
  });

  it('each config has required fields: id, trigger, message', () => {
    for (const config of SMART_HINT_CONFIGS) {
      expect(config).toHaveProperty('id');
      expect(config).toHaveProperty('trigger');
      expect(config).toHaveProperty('message');
      expect(typeof config.id).toBe('string');
      expect(typeof config.trigger).toBe('string');
      expect(typeof config.message).toBe('string');
    }
  });

  it('all hint IDs are unique', () => {
    const ids = SMART_HINT_CONFIGS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all triggers are unique', () => {
    const triggers = SMART_HINT_CONFIGS.map((c) => c.trigger);
    expect(new Set(triggers).size).toBe(triggers.length);
  });

  it('all configs have positive durationMs', () => {
    for (const config of SMART_HINT_CONFIGS) {
      expect(config.durationMs).toBeGreaterThan(0);
    }
  });

  it('all configs have non-negative delayMs', () => {
    for (const config of SMART_HINT_CONFIGS) {
      expect(config.delayMs).toBeGreaterThanOrEqual(0);
    }
  });

  it('includes playback-start trigger', () => {
    const has = SMART_HINT_CONFIGS.some((c) => c.trigger === 'playback-start');
    expect(has).toBe(true);
  });

  it('includes composition-loaded trigger', () => {
    const has = SMART_HINT_CONFIGS.some((c) => c.trigger === 'composition-loaded');
    expect(has).toBe(true);
  });
});

// ── HelpWiring ──────────────────────────────────────────────

describe('HelpWiring (help-wiring.ts)', () => {
  const src = read('help-wiring.ts');

  it('exports wireHelp function', () => {
    expect(src).toContain('export function wireHelp');
  });

  it('creates HelpStateManager', () => {
    expect(src).toContain('new HelpStateManager');
  });

  it('checks isOBSMode', () => {
    expect(src).toContain('isOBSMode');
  });

  it('exports HelpSystem interface', () => {
    expect(src).toContain('export interface HelpSystem');
  });

  it('returns a cleanup function', () => {
    expect(src).toContain('return ()');
  });

  it('creates WelcomeOverlay', () => {
    expect(src).toContain('new WelcomeOverlay');
  });

  it('creates GuidedTour', () => {
    expect(src).toContain('new GuidedTour');
  });

  it('creates SmartHints', () => {
    expect(src).toContain('new SmartHints');
  });

  it('creates HelpMenu', () => {
    expect(src).toContain('new HelpMenu');
  });
});

// ── Integration: AppContext ─────────────────────────────────

describe('AppContext integration', () => {
  const appCtxSrc = readFileSync(resolve(SRC, '../../wiring/app-context.ts'), 'utf-8');

  it('has helpSystem field', () => {
    expect(appCtxSrc).toContain('helpSystem');
  });

  it('imports HelpSystem type', () => {
    expect(appCtxSrc).toContain('HelpSystem');
  });
});

// ── Integration: main.ts ────────────────────────────────────

describe('main.ts integration', () => {
  const mainSrc = readFileSync(resolve(SRC, '../../main.ts'), 'utf-8');

  it('imports wireHelp', () => {
    expect(mainSrc).toContain('wireHelp');
  });

  it('calls wireHelp', () => {
    expect(mainSrc).toContain('wireHelp(ctx)');
  });

  it('initializes helpSystem to null', () => {
    expect(mainSrc).toContain('helpSystem: null');
  });
});

// ── Integration: control-wiring.ts ──────────────────────────

describe('control-wiring.ts smart hint triggers', () => {
  const src = readFileSync(resolve(SRC, '../../wiring/control-wiring.ts'), 'utf-8');

  it('triggers playback-start hint', () => {
    expect(src).toContain("trigger('playback-start')");
  });

  it('accesses helpSystem on ctx', () => {
    expect(src).toContain('ctx.helpSystem');
  });
});

// ── Integration: route-wiring.ts ────────────────────────────

describe('route-wiring.ts smart hint triggers', () => {
  const src = readFileSync(resolve(SRC, '../../wiring/route-wiring.ts'), 'utf-8');

  it('triggers editor visit hint', () => {
    expect(src).toContain("trigger('first-editor-visit')");
  });

  it('triggers gallery visit hint', () => {
    expect(src).toContain("trigger('first-gallery-visit')");
  });
});

// ── Integration: visual-wiring.ts ───────────────────────────

describe('visual-wiring.ts smart hint triggers', () => {
  const src = readFileSync(resolve(SRC, '../../wiring/visual-wiring.ts'), 'utf-8');

  it('triggers composition-loaded hint', () => {
    expect(src).toContain("trigger('composition-loaded')");
  });
});
