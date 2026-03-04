/**
 * Tests for the Help System:
 * - HelpStateManager (localStorage persistence, tour progress, feature discovery, hint toggle)
 * - WelcomeOverlay (first-visit overlay, focus trap, improved copy)
 * - GuidedTour (step-by-step spotlight tour, completion screen, clickable dots, ARIA)
 * - TourSteps (viewer + editor tour data contracts)
 * - HelpMenu (persistent help button + modal, resume tour, hints toggle)
 * - SmartHints (context-aware timed hints, shouldShow guards, action buttons)
 * - HelpWiring (integration with AppContext, feature discovery)
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { VIEWER_TOUR, EDITOR_TOUR } from './tour-steps';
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

  it('has tour progress methods for resume', () => {
    expect(src).toContain('getTourProgress()');
    expect(src).toContain('saveTourProgress(');
    expect(src).toContain('clearTourProgress()');
  });

  it('has feature discovery methods', () => {
    expect(src).toContain('isFeatureDiscovered(');
    expect(src).toContain('markFeatureDiscovered(');
  });

  it('has hint disable toggle', () => {
    expect(src).toContain('areHintsDisabled()');
    expect(src).toContain('setHintsDisabled(');
  });

  it('stores featuresDiscovered with timestamps', () => {
    expect(src).toContain('Date.now()');
    expect(src).toContain('featuresDiscovered');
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

  it('uses z-index 460 (above tour)', () => {
    expect(src).toContain('z-index: 460');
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

  it('has improved copy without WebGL jargon', () => {
    expect(src).not.toContain('WebGL shaders');
    expect(src).toContain('living visuals');
  });

  it('has focus trap for keyboard accessibility', () => {
    expect(src).toContain("e.key === 'Tab'");
    expect(src).toContain('e.preventDefault()');
  });

  it('mentions Esc in the hint text', () => {
    expect(src).toContain('Esc');
  });

  it('has responsive layout for small phones', () => {
    expect(src).toContain('max-width: 400px');
    expect(src).toContain('flex-direction: column');
  });

  it('has focus-visible styles for buttons', () => {
    expect(src).toContain('focus-visible');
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

  it('has tour completion screen', () => {
    expect(src).toContain('showCompletionScreen');
    expect(src).toContain('tour-complete');
    expect(src).toContain("You're Ready");
  });

  it('saves tour progress for resume', () => {
    expect(src).toContain('saveTourProgress');
  });

  it('saves progress on dismiss for mid-tour resume', () => {
    expect(src).toContain('saveTourProgress(this.currentStep)');
  });

  it('has clickable dots for step navigation', () => {
    expect(src).toContain("dot.addEventListener('click'");
    expect(src).toContain('cursor: pointer');
  });

  it('has ARIA live region for screen reader announcements', () => {
    expect(src).toContain('aria-live');
    expect(src).toContain('sr-only');
    expect(src).toContain('liveRegion');
  });

  it('has aria labels on tour dots', () => {
    expect(src).toContain("'aria-label', `Go to step");
    expect(src).toContain("'role', 'tab'");
  });

  it('scrolls target into view if off-screen', () => {
    expect(src).toContain('scrollIntoView');
  });

  it('has step counter in tooltip', () => {
    expect(src).toContain('tour-tooltip-step');
    expect(src).toContain('Step ${this.currentStep + 1}');
  });

  it('disables Back button properly', () => {
    expect(src).toContain('backBtn.disabled');
    expect(src).toContain('pointer-events: none');
  });

  it('has onComplete callback for post-tour actions', () => {
    expect(src).toContain('onComplete(');
    expect(src).toContain('onCompleteCallbacks');
  });

  it('completion screen offers Editor and Gallery links', () => {
    expect(src).toContain('Open Editor');
    expect(src).toContain('Browse Gallery');
    expect(src).toContain('#/editor');
    expect(src).toContain('#/gallery');
  });

  it('has larger dots with hover scale', () => {
    expect(src).toContain('width: 8px');
    expect(src).toContain('scale(1.25)');
  });

  it('has mobile-specific larger dots', () => {
    expect(src).toContain('width: 10px');
    expect(src).toContain('height: 10px');
  });

  it('has low-height viewport breakpoint', () => {
    expect(src).toContain('max-height: 500px');
  });
});

// ── TourSteps ───────────────────────────────────────────────

describe('TourSteps (tour-steps.ts)', () => {
  const src = read('tour-steps.ts');

  it('exports VIEWER_TOUR array', () => {
    expect(src).toContain('export const VIEWER_TOUR');
  });

  it('exports EDITOR_TOUR array', () => {
    expect(src).toContain('export const EDITOR_TOUR');
  });

  it('exports TourStep interface', () => {
    expect(src).toContain('export interface TourStep');
  });

  it('has at least 7 viewer steps', () => {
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

  it('vibes step comes before visual-panel (fastest customization first)', () => {
    const vibesIdx = VIEWER_TOUR.findIndex(s => s.id === 'vibes');
    const visualIdx = VIEWER_TOUR.findIndex(s => s.id === 'visual-panel');
    expect(vibesIdx).toBeLessThan(visualIdx);
  });

  it('descriptions use clear language without excess jargon', () => {
    for (const step of VIEWER_TOUR) {
      expect(step.description).not.toContain('WebGL');
      expect(step.description).not.toContain('shader');
    }
  });
});

describe('EDITOR_TOUR data contracts', () => {

  it('is an array with at least 3 steps', () => {
    expect(Array.isArray(EDITOR_TOUR)).toBe(true);
    expect(EDITOR_TOUR.length).toBeGreaterThanOrEqual(3);
  });

  it('each step has required fields', () => {
    for (const step of EDITOR_TOUR) {
      expect(step).toHaveProperty('id');
      expect(step).toHaveProperty('title');
      expect(step).toHaveProperty('description');
      expect(step).toHaveProperty('target');
      expect(step).toHaveProperty('position');
    }
  });

  it('all step IDs are unique', () => {
    const ids = EDITOR_TOUR.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all editor step IDs start with editor-', () => {
    for (const step of EDITOR_TOUR) {
      expect(step.id).toMatch(/^editor-/);
    }
  });

  it('has sound-designer step', () => {
    const step = EDITOR_TOUR.find(s => s.id === 'editor-sound-designer');
    expect(step).toBeDefined();
    expect(step!.title).toBe('Sound Designer');
  });

  it('sound-designer step comes after instrument-browser and before pianoroll', () => {
    const browserIdx = EDITOR_TOUR.findIndex(s => s.id === 'editor-instrument-browser');
    const sdIdx = EDITOR_TOUR.findIndex(s => s.id === 'editor-sound-designer');
    const prIdx = EDITOR_TOUR.findIndex(s => s.id === 'editor-pianoroll');
    expect(browserIdx).toBeLessThan(sdIdx);
    expect(sdIdx).toBeLessThan(prIdx);
  });

  it('sound-designer step targets data-tour attribute', () => {
    const step = EDITOR_TOUR.find(s => s.id === 'editor-sound-designer');
    expect(step!.target).toContain('data-tour');
    expect(step!.target).toContain('sound-designer');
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

  it('uses z-index 445 for overlay (between help menu and tour)', () => {
    expect(src).toContain('z-index: 445');
  });

  it('has aria-role dialog', () => {
    expect(src).toContain("'dialog'");
  });

  it('has tooltip on help button', () => {
    expect(src).toContain("title = 'Help & Tour");
  });

  it('supports tour resume', () => {
    expect(src).toContain('Resume Tour');
    expect(src).toContain('getTourProgress');
  });

  it('has hints toggle in settings', () => {
    expect(src).toContain('Smart Hints');
    expect(src).toContain('areHintsDisabled');
    expect(src).toContain('setHintsDisabled');
  });

  it('uses remix instead of fork for gallery', () => {
    expect(src).toContain('remix');
    expect(src).not.toContain('to explore and fork');
  });

  it('includes tips for gravity wells and keyboard shortcuts', () => {
    expect(src).toContain('gravity wells');
    expect(src).toContain('conductor wand');
    expect(src).toContain('freeze');
  });

  it('has improved kbd contrast', () => {
    expect(src).toContain("rgba(212, 178, 78, 0.12)");
  });

  it('includes Sound Designer tip', () => {
    expect(src).toContain('Sound Designer');
  });

  it('includes sound preset tip', () => {
    expect(src).toContain('Spacey');
    expect(src).toContain('Lo-Fi');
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

  it('supports shouldShow guard on hint configs', () => {
    expect(src).toContain('shouldShow');
    expect(src).toContain('config.shouldShow');
  });

  it('checks areHintsDisabled before triggering', () => {
    expect(src).toContain('areHintsDisabled');
  });

  it('prevents duplicate hints in same session', () => {
    expect(src).toContain('shownThisSession');
  });

  it('scales auto-dismiss duration with message length', () => {
    expect(src).toContain('config.message.length * 80');
  });

  it('has improved hint close button contrast', () => {
    expect(src).toContain('rgba(212, 178, 78, 0.65)');
  });

  it('has responsive hint width on mobile', () => {
    expect(src).toContain('max-width: 480px');
    expect(src).toContain('calc(100vw - 24px)');
  });

  it('sets role=status on hints for screen readers', () => {
    expect(src).toContain("'role', 'status'");
  });
});

describe('SMART_HINT_CONFIGS data contracts', () => {

  it('is a non-empty array with at least 5 hints', () => {
    expect(Array.isArray(SMART_HINT_CONFIGS)).toBe(true);
    expect(SMART_HINT_CONFIGS.length).toBeGreaterThanOrEqual(5);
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

  it('has hints with action buttons', () => {
    const withActions = SMART_HINT_CONFIGS.filter(c => c.action);
    expect(withActions.length).toBeGreaterThanOrEqual(2);
  });

  it('has hints with shouldShow guards', () => {
    const withGuards = SMART_HINT_CONFIGS.filter(c => c.shouldShow);
    expect(withGuards.length).toBeGreaterThanOrEqual(2);
  });

  it('includes canvas-hover trigger for gravity well hint', () => {
    const has = SMART_HINT_CONFIGS.some((c) => c.trigger === 'canvas-hover');
    expect(has).toBe(true);
  });

  it('does not use GitHub jargon like fork', () => {
    for (const config of SMART_HINT_CONFIGS) {
      expect(config.message.toLowerCase()).not.toContain('fork');
    }
  });

  it('playground hint mentions drag-to-paint and Space key', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'playground-genre-hint');
    expect(hint).toBeDefined();
    expect(hint!.message.toLowerCase()).toContain('drag');
    expect(hint!.message).toContain('Space');
  });

  it('automation hint mentions preset curves and scroll zoom', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'automation-hint');
    expect(hint).toBeDefined();
    expect(hint!.message.toLowerCase()).toContain('preset');
    expect(hint!.message.toLowerCase()).toContain('scroll');
  });

  it('includes first-playground-visit trigger', () => {
    const has = SMART_HINT_CONFIGS.some(c => c.trigger === 'first-playground-visit');
    expect(has).toBe(true);
  });

  it('includes first-editor-visit trigger for automation hint', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'automation-hint');
    expect(hint).toBeDefined();
    expect(hint!.trigger).toBe('first-editor-visit');
  });

  it('includes sound-designer-hint with track-selected-in-editor trigger', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'sound-designer-hint');
    expect(hint).toBeDefined();
    expect(hint!.trigger).toBe('track-selected-in-editor');
  });

  it('includes sound-preset-hint with sound-designer-opened trigger', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'sound-preset-hint');
    expect(hint).toBeDefined();
    expect(hint!.trigger).toBe('sound-designer-opened');
  });

  it('includes expression-controls-hint with sound-designer-opened trigger', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'expression-controls-hint');
    expect(hint).toBeDefined();
    expect(hint!.trigger).toBe('sound-designer-opened');
  });

  it('sound-designer-hint has shouldShow guard', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'sound-designer-hint');
    expect(hint!.shouldShow).toBeDefined();
  });

  it('sound-preset-hint has shouldShow guard', () => {
    const hint = SMART_HINT_CONFIGS.find(c => c.id === 'sound-preset-hint');
    expect(hint!.shouldShow).toBeDefined();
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

  it('wires tour resume from progress', () => {
    expect(src).toContain('getTourProgress');
    expect(src).toContain('guidedTour.start(progress)');
  });

  it('wires onComplete callback for auto-play', () => {
    expect(src).toContain('guidedTour.onComplete');
  });

  it('wires feature discovery for visual panel', () => {
    expect(src).toContain('visual-panel-opened');
    expect(src).toContain('markFeatureDiscovered');
  });

  it('wires feature discovery for mixer panel', () => {
    expect(src).toContain('mixer-panel-opened');
  });

  it('wires feature discovery for mode cycling', () => {
    expect(src).toContain('mode-cycled');
  });

  it('wires canvas hover hint trigger', () => {
    expect(src).toContain('canvas-hover');
    expect(src).toContain('mouseenter');
  });

  it('tracks gravity well usage', () => {
    expect(src).toContain('gravity-well-used');
    expect(src).toContain('mousedown');
  });

  it('tracks sound designer opens', () => {
    expect(src).toContain('sound-designer-opened');
  });

  it('tracks sound preset usage', () => {
    expect(src).toContain('sound-preset-applied');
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
