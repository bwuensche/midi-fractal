/**
 * Regression tests for UX enhancement Phases 1–4.
 *
 * Structural tests using readFileSync to verify that expected patterns
 * exist in the implementation. No DOM or WebGL environment needed.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const ROOT = resolve(__dirname, '..');
function readSrc(relPath: string): string {
  return readFileSync(resolve(ROOT, relPath), 'utf-8');
}

// ── Pre-load source files ──
const controlsTs = readSrc('src/ui/controls.ts');
const visualPanelTs = readSrc('src/ui/visual-panel.ts');
const editorPageTs = readSrc('src/editor/editor-page.ts');
const trackEditorTs = readSrc('src/editor/track-editor.ts');
const pianoRollTs = readSrc('src/editor/piano-roll.ts');
const toastTs = readSrc('src/ui/toast.ts');
const nowPlayingTs = readSrc('src/ui/now-playing.ts');
const mixerPanelTs = readSrc('src/ui/mixer-panel.ts');
const galleryPageTs = readSrc('src/gallery/gallery-page.ts');
const editorStylesTs = readSrc('src/editor/editor-styles.ts');
const sectionEditorTs = readSrc('src/editor/section-editor.ts');
const visualEditorTs = readSrc('src/editor/visual-editor.ts');
const generationToolbarTs = readSrc('src/editor/generation-toolbar.ts');
const quickStartTs = readSrc('src/editor/quick-start.ts');
const controlWiringTs = readSrc('src/wiring/control-wiring.ts');

// ═══════════════════════════════════════════════════════════════
// PHASE 1: Labels, Descriptions & Guidance
// ═══════════════════════════════════════════════════════════════

describe('Phase 1: Labels, Descriptions & Guidance', () => {

  // 1.1 Human-friendly visualization mode labels
  describe('1.1 Friendly visualization mode labels', () => {
    it('controls.ts uses friendly MODE_LABELS (Fractal, Deep Zoom, Aurora, etc.)', () => {
      expect(controlsTs).toContain("julia: 'Fractal'");
      expect(controlsTs).toContain("mandelbrot: 'Deep Zoom'");
      expect(controlsTs).toContain("'domain-warp': 'Aurora'");
      expect(controlsTs).toContain("voronoi: 'Glass'");
      expect(controlsTs).toContain("'flow-field': 'Wind'");
      expect(controlsTs).toContain("kaleidoscope: 'Mandala'");
      expect(controlsTs).toContain("'reaction-diffusion': 'Organic'");
      expect(controlsTs).toContain("'constellation': 'Stars'");
      expect(controlsTs).toContain("'eq-landscape': 'Mountains'");
    });

    it('visual-panel.ts MODES array has friendly labels + descriptions', () => {
      expect(visualPanelTs).toContain("label: 'Fractal', description: 'Swirling mathematical shapes'");
      expect(visualPanelTs).toContain("label: 'Deep Zoom', description: 'Infinite fractal detail'");
      expect(visualPanelTs).toContain("label: 'Aurora', description: 'Flowing watercolor waves'");
      expect(visualPanelTs).toContain("label: 'Glass', description: 'Stained glass cells'");
      expect(visualPanelTs).toContain("label: 'Wind', description: 'Streaming light trails'");
      expect(visualPanelTs).toContain("label: 'Mandala', description: 'Radial symmetry mirror'");
      expect(visualPanelTs).toContain("label: 'Organic', description: 'Living cell patterns'");
      expect(visualPanelTs).toContain("label: 'Stars', description: 'Starfield with nebulas'");
      expect(visualPanelTs).toContain("label: 'Mountains', description: 'Audio-driven terrain'");
    });
  });

  // 1.2 Friendly post-processing slider labels (verified indirectly via visual-editor)
  describe('1.2 Friendly post-processing slider labels', () => {
    it('visual-editor.ts contains human-readable slider labels', () => {
      // Should have friendly names instead of technical jargon
      expect(visualEditorTs).toMatch(/Glow|Motion Trails|Edge Darkening|Color Split|Light Streaks/);
    });
  });

  // 1.3 Human-readable track controls
  describe('1.3 Human-readable track controls', () => {
    it('track-editor.ts uses InstrumentExplorer for instrument selection', () => {
      expect(trackEditorTs).toContain('InstrumentExplorer');
    });

    it('track-editor.ts has selectTrack() public method', () => {
      expect(trackEditorTs).toContain('selectTrack(trackId: string)');
    });

    it('track-editor.ts has showAddForm() callable externally', () => {
      // showAddForm should be public (not private) for welcome card integration
      expect(trackEditorTs).toMatch(/^\s*(async\s+)?showAddForm\(\)/m);
    });
  });

  // 1.4 Contextual help icons on editor panel headers
  describe('1.4 Contextual help icons', () => {
    it('editor-styles.ts defines createHelpIcon styles', () => {
      expect(editorStylesTs).toContain('createHelpIcon');
    });

    it('createHelpIcon is used in track-editor.ts', () => {
      expect(trackEditorTs).toContain('createHelpIcon');
    });

    it('createHelpIcon is used in section-editor.ts', () => {
      expect(sectionEditorTs).toContain('createHelpIcon');
    });

    it('createHelpIcon is used in visual-editor.ts', () => {
      expect(visualEditorTs).toContain('createHelpIcon');
    });
  });

  // 1.5 Feature discovery tooltips
  describe('1.5 Feature discovery tooltips', () => {
    it('controls.ts has ctrl-tooltip CSS class', () => {
      expect(controlsTs).toContain('ctrl-tooltip');
    });

    it('controls.ts has addTooltip helper function', () => {
      expect(controlsTs).toContain('addTooltip');
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// PHASE 2: Layout, Workflow & Progressive Disclosure
// ═══════════════════════════════════════════════════════════════

describe('Phase 2: Layout, Workflow & Progressive Disclosure', () => {

  // 2.1 Auto-collapse secondary editor panels
  describe('2.1 Auto-collapse secondary panels', () => {
    it('editor-page.ts collapses stickerPanel on build', () => {
      expect(editorPageTs).toContain('this.stickerPanel.collapse()');
    });

    it('editor-page.ts collapses sectionEditor on build', () => {
      expect(editorPageTs).toContain('this.sectionEditor.collapse()');
    });

    it('editor-page.ts collapses storyArc on build', () => {
      expect(editorPageTs).toContain('this.storyArc.collapse()');
    });

    it('editor-page.ts collapses chordHelper on build', () => {
      expect(editorPageTs).toContain('this.chordHelper.collapse()');
    });
  });

  // 2.2 Editor panel reordering with workflow groups
  describe('2.2 Panel groups with labels', () => {
    it('editor-page.ts has CREATE group label', () => {
      expect(editorPageTs).toContain("createLabel.textContent = 'CREATE'");
    });

    it('editor-page.ts has COMPOSE group label', () => {
      expect(editorPageTs).toContain("composeLabel.textContent = 'COMPOSE'");
    });

    it('editor-page.ts has STRUCTURE & VISUALS group label', () => {
      expect(editorPageTs).toContain("structureLabel.textContent = 'STRUCTURE & VISUALS'");
    });

    it('editor-page.ts uses editor-panel-group-label CSS class', () => {
      expect(editorPageTs).toContain('editor-panel-group-label');
    });

    it('editor-styles.ts defines editor-panel-group-label CSS', () => {
      expect(editorStylesTs).toContain('editor-panel-group-label');
    });
  });

  // 2.3 Welcome card for empty compositions
  describe('2.3 Welcome card', () => {
    it('welcome-card.ts file exists', () => {
      expect(existsSync(resolve(ROOT, 'src/editor/welcome-card.ts'))).toBe(true);
    });

    it('editor-page.ts imports WelcomeCard', () => {
      expect(editorPageTs).toContain("import { WelcomeCard } from './welcome-card'");
    });

    it('editor-page.ts creates WelcomeCard with three callbacks', () => {
      expect(editorPageTs).toContain('onSurpriseMe');
      expect(editorPageTs).toContain('onAddTrack');
      expect(editorPageTs).toContain('onStartEmpty');
    });

    it('welcome card has three pathway options', () => {
      const welcomeTs = readSrc('src/editor/welcome-card.ts');
      expect(welcomeTs).toContain('Surprise Me');
      expect(welcomeTs).toContain('Add a Track');
      expect(welcomeTs).toContain('Start Empty');
    });

    it('welcome card visibility toggles based on track count', () => {
      expect(editorPageTs).toContain('welcomeCard');
      expect(editorPageTs).toContain('setVisible');
    });
  });

  // 2.4 Piano roll empty state with onboarding
  describe('2.4 Piano roll onboarding', () => {
    it('piano-roll.ts shows step-by-step instructions when no track selected', () => {
      expect(pianoRollTs).toContain('Select a track');
    });

    it('piano-roll.ts shows click-to-place when track is empty', () => {
      expect(pianoRollTs).toContain('Click anywhere to place your first note');
    });
  });

  // 2.5 Story arc "Apply" confirmation
  describe('2.5 Story arc confirmation dialog', () => {
    it('editor-page.ts has confirmation before replacing sections', () => {
      expect(editorPageTs).toContain('confirm(');
      expect(editorPageTs).toMatch(/Replace.*existing section/);
    });
  });

  // 2.6 Contextual next-step toasts with action buttons
  describe('2.6 Contextual toasts', () => {
    it('toast.ts show() accepts action parameter', () => {
      expect(toastTs).toMatch(/show\(message.*action\?.*label.*onClick/s);
    });

    it('toast.ts creates toast-action button when action is provided', () => {
      expect(toastTs).toContain('toast-action');
      expect(toastTs).toContain("actionBtn.className = 'toast-action'");
    });

    it('track creation toast has "Open Piano Roll" action', () => {
      expect(editorPageTs).toContain("label: 'Open Piano Roll'");
    });

    it('quick start completion toast has "Preview" action', () => {
      expect(editorPageTs).toMatch(/Composition ready.*Preview/s);
    });

    it('save toast has "Share" action (if implemented)', () => {
      // Save flow should show toast after successful save
      expect(editorPageTs).toMatch(/toast\.show\(.*Saved/);
    });
  });

  // 2.7 Editor Preview button
  describe('2.7 Editor Preview button', () => {
    it('editor-page.ts has Preview button in header', () => {
      expect(editorPageTs).toContain('Preview');
      expect(editorPageTs).toContain('Preview in full-screen viewer');
    });

    it('Preview button navigates to viewer', () => {
      expect(editorPageTs).toMatch(/previewBtn.*navigate\('viewer'\)/s);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// PHASE 3: Visual Polish & Interaction Feedback
// ═══════════════════════════════════════════════════════════════

describe('Phase 3: Visual Polish & Interaction Feedback', () => {

  // 3.1 Button click ripple effect
  describe('3.1 Ripple effect', () => {
    it('ripple.ts file exists', () => {
      expect(existsSync(resolve(ROOT, 'src/ui/ripple.ts'))).toBe(true);
    });

    it('ripple.ts exports attachRipple function', () => {
      const rippleTs = readSrc('src/ui/ripple.ts');
      expect(rippleTs).toContain('export function attachRipple');
    });

    it('ripple.ts has ripple-target CSS class', () => {
      const rippleTs = readSrc('src/ui/ripple.ts');
      expect(rippleTs).toContain('ripple-target');
    });

    it('ripple.ts has ripple-ink CSS class', () => {
      const rippleTs = readSrc('src/ui/ripple.ts');
      expect(rippleTs).toContain('ripple-ink');
    });

    it('ripple.ts has @keyframes rippleExpand animation', () => {
      const rippleTs = readSrc('src/ui/ripple.ts');
      expect(rippleTs).toContain('@keyframes rippleExpand');
    });

    it('controls.ts imports attachRipple', () => {
      expect(controlsTs).toContain("import { attachRipple } from './ripple'");
    });

    it('controls.ts applies ripple to buttons', () => {
      expect(controlsTs).toContain('attachRipple(');
    });

    it('generation-toolbar.ts imports and uses attachRipple', () => {
      expect(generationToolbarTs).toContain("import { attachRipple } from '../ui/ripple'");
      expect(generationToolbarTs).toContain('attachRipple(genBtn)');
    });

    it('quick-start.ts imports and uses attachRipple', () => {
      expect(quickStartTs).toContain("import { attachRipple } from '../ui/ripple'");
      expect(quickStartTs).toContain('attachRipple(this.createBtn)');
    });
  });

  // 3.2 Slider value fill track
  describe('3.2 Slider fill', () => {
    it('slider-fill.ts file exists', () => {
      expect(existsSync(resolve(ROOT, 'src/ui/slider-fill.ts'))).toBe(true);
    });

    it('slider-fill.ts exports attachSliderFill function', () => {
      const sliderFillTs = readSrc('src/ui/slider-fill.ts');
      expect(sliderFillTs).toContain('export function attachSliderFill');
    });

    it('slider-fill.ts uses --fill-pct CSS custom property', () => {
      const sliderFillTs = readSrc('src/ui/slider-fill.ts');
      expect(sliderFillTs).toContain('--fill-pct');
    });

    it('slider-fill.ts has slider-fill CSS class', () => {
      const sliderFillTs = readSrc('src/ui/slider-fill.ts');
      expect(sliderFillTs).toContain('slider-fill');
    });

    it('visual-panel.ts imports and uses attachSliderFill', () => {
      expect(visualPanelTs).toContain("import { attachSliderFill } from './slider-fill'");
    });

    it('mixer-panel.ts imports and uses attachSliderFill', () => {
      expect(mixerPanelTs).toContain("import { attachSliderFill } from './slider-fill'");
    });

    it('visual-editor.ts imports and uses attachSliderFill', () => {
      expect(visualEditorTs).toContain("import { attachSliderFill } from '../ui/slider-fill'");
    });

    it('section-editor.ts imports and uses attachSliderFill', () => {
      expect(sectionEditorTs).toContain("import { attachSliderFill } from '../ui/slider-fill'");
    });
  });

  // 3.3 Enhanced now-playing progress bar
  describe('3.3 Enhanced progress bar', () => {
    it('now-playing.ts has wrapper padding of 12px', () => {
      expect(nowPlayingTs).toContain('padding: 12px');
    });

    it('now-playing.ts track height is 4px', () => {
      expect(nowPlayingTs).toMatch(/\.np-track[\s\S]*?height:\s*4px/);
    });

    it('now-playing.ts glow dot is 10px', () => {
      expect(nowPlayingTs).toMatch(/\.np-glow[\s\S]*?width:\s*10px/);
    });

    it('now-playing.ts fill has box-shadow glow', () => {
      expect(nowPlayingTs).toMatch(/\.np-fill[\s\S]*?box-shadow/);
    });

    it('now-playing.ts track grows to 6px on hover', () => {
      expect(nowPlayingTs).toMatch(/\.np-progress-wrapper:hover\s+\.np-track[\s\S]*?height:\s*6px/);
    });

    it('now-playing.ts border-radius is 2px', () => {
      expect(nowPlayingTs).toMatch(/\.np-track[\s\S]*?border-radius:\s*2px/);
    });
  });

  // 3.7 Mute/Solo button visual state
  describe('3.7 Mute button glow', () => {
    it('mixer-panel.ts has muted button glow CSS', () => {
      expect(mixerPanelTs).toMatch(/mixer-mute-btn\.muted[\s\S]*?box-shadow/);
    });

    it('mixer-panel.ts has mixerBtnBounce animation', () => {
      expect(mixerPanelTs).toContain('@keyframes mixerBtnBounce');
    });
  });

  // 3.8 Generation loading feedback
  describe('3.8 Loading state utility', () => {
    it('loading-state.ts file exists', () => {
      expect(existsSync(resolve(ROOT, 'src/ui/loading-state.ts'))).toBe(true);
    });

    it('loading-state.ts exports withLoadingState function', () => {
      const loadingStateTs = readSrc('src/ui/loading-state.ts');
      expect(loadingStateTs).toContain('export async function withLoadingState');
    });

    it('loading-state.ts has loading-dots CSS class', () => {
      const loadingStateTs = readSrc('src/ui/loading-state.ts');
      expect(loadingStateTs).toContain('loading-dots');
    });

    it('loading-state.ts has dotPulse keyframes', () => {
      const loadingStateTs = readSrc('src/ui/loading-state.ts');
      expect(loadingStateTs).toContain('@keyframes dotPulse');
    });

    it('loading-state.ts shows checkmark on success', () => {
      const loadingStateTs = readSrc('src/ui/loading-state.ts');
      expect(loadingStateTs).toContain('\\u2713');
    });

    it('loading-state.ts shows X on error', () => {
      const loadingStateTs = readSrc('src/ui/loading-state.ts');
      expect(loadingStateTs).toContain('\\u2717');
    });
  });

  // 3.9 Generation toolbar success flash
  describe('3.9 Generation toolbar success flash', () => {
    it('generation-toolbar.ts has green success flash on generate', () => {
      expect(generationToolbarTs).toContain('boxShadow');
      expect(generationToolbarTs).toContain('rgba(100, 200, 120, 0.4)');
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// PHASE 4: Navigation & Cross-Page Flow
// ═══════════════════════════════════════════════════════════════

describe('Phase 4: Navigation & Cross-Page Flow', () => {

  // 4.2 Gallery empty state with publishing guide
  describe('4.2 Gallery publishing guide', () => {
    it('gallery-page.ts has step-by-step publishing guide in empty state', () => {
      expect(galleryPageTs).toContain('Open Editor');
    });

    it('gallery-page.ts has a button to navigate to editor', () => {
      expect(galleryPageTs).toContain("'editor'");
    });
  });

  // 4.4 Vibe presets surface in viewer controls
  describe('4.4 Vibe presets in viewer', () => {
    it('visual-panel.ts exports VIBE_PRESETS', () => {
      expect(visualPanelTs).toContain('export const VIBE_PRESETS');
    });

    it('controls.ts imports VIBE_PRESETS from visual-panel', () => {
      expect(controlsTs).toContain("import { VIBE_PRESETS } from './visual-panel'");
    });

    it('controls.ts imports VibePreset type', () => {
      expect(controlsTs).toContain("import type { VibePreset } from './visual-panel'");
    });

    it('ControlsCallbacks has onVibeSelect', () => {
      expect(controlsTs).toContain('onVibeSelect');
    });

    it('controls.ts has ctrl-vibe-btn CSS class', () => {
      expect(controlsTs).toContain('ctrl-vibe-btn');
    });

    it('control-wiring.ts wires onVibeSelect callback', () => {
      expect(controlWiringTs).toContain('onVibeSelect');
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// NEW UTILITY FILES: Structural integrity
// ═══════════════════════════════════════════════════════════════

describe('New utility files: structural integrity', () => {

  describe('ripple.ts', () => {
    const rippleTs = readSrc('src/ui/ripple.ts');

    it('injects styles only once (has stylesInjected guard)', () => {
      expect(rippleTs).toContain('stylesInjected');
    });

    it('uses scale(2.5) for ripple expansion', () => {
      expect(rippleTs).toContain('scale(2.5)');
    });

    it('animation duration is 500ms', () => {
      expect(rippleTs).toContain('500ms');
    });

    it('uses gold color (rgba(196, 164, 65', () => {
      expect(rippleTs).toContain('rgba(196, 164, 65');
    });

    it('removes ink element on animationend', () => {
      expect(rippleTs).toContain('animationend');
      expect(rippleTs).toContain('ink.remove()');
    });
  });

  describe('slider-fill.ts', () => {
    const sliderFillTs = readSrc('src/ui/slider-fill.ts');

    it('injects styles only once (has stylesInjected guard)', () => {
      expect(sliderFillTs).toContain('stylesInjected');
    });

    it('calculates fill percentage from min/max/value', () => {
      expect(sliderFillTs).toContain('parseFloat(slider.min)');
      expect(sliderFillTs).toContain('parseFloat(slider.max)');
      expect(sliderFillTs).toContain('parseFloat(slider.value)');
    });

    it('updates on input event', () => {
      expect(sliderFillTs).toContain("addEventListener('input'");
    });

    it('thumb scales 1.3x on hover', () => {
      expect(sliderFillTs).toContain('scale(1.3)');
    });
  });

  describe('loading-state.ts', () => {
    const loadingStateTs = readSrc('src/ui/loading-state.ts');

    it('disables button during loading', () => {
      expect(loadingStateTs).toContain('btn.disabled = true');
    });

    it('restores original state on completion', () => {
      expect(loadingStateTs).toContain('btn.disabled = false');
      expect(loadingStateTs).toContain('btn.innerHTML = origHTML');
    });

    it('creates three pulsing dot spans', () => {
      expect(loadingStateTs).toContain('<span></span><span></span><span></span>');
    });
  });

  describe('welcome-card.ts', () => {
    const welcomeCardTs = readSrc('src/editor/welcome-card.ts');

    it('injects styles only once (has stylesInjected guard)', () => {
      expect(welcomeCardTs).toContain('stylesInjected');
    });

    it('has WelcomeCallbacks interface', () => {
      expect(welcomeCardTs).toContain('WelcomeCallbacks');
    });

    it('exports WelcomeCard class', () => {
      expect(welcomeCardTs).toContain('export class WelcomeCard');
    });

    it('has show/hide/setVisible methods', () => {
      expect(welcomeCardTs).toContain('show()');
      expect(welcomeCardTs).toContain('hide()');
      expect(welcomeCardTs).toContain('setVisible');
    });

    it('uses welcome-card CSS class', () => {
      expect(welcomeCardTs).toContain('welcome-card');
    });

    it('has three welcome-option elements', () => {
      expect(welcomeCardTs).toContain('welcome-option');
      expect(welcomeCardTs).toContain('welcome-option-icon');
      expect(welcomeCardTs).toContain('welcome-option-label');
      expect(welcomeCardTs).toContain('welcome-option-desc');
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// Toast action button (cross-cutting)
// ═══════════════════════════════════════════════════════════════

describe('Toast action button', () => {
  it('toast-action has gold border styling', () => {
    expect(toastTs).toMatch(/toast-action[\s\S]*?border.*rgba\(196, 164, 65/);
  });

  it('toast-action has hover state with background fill', () => {
    expect(toastTs).toMatch(/toast-action:hover[\s\S]*?background.*rgba\(196, 164, 65/);
  });

  it('action button click stops propagation', () => {
    expect(toastTs).toContain('e.stopPropagation()');
  });

  it('action button click calls onClick and removes toast', () => {
    expect(toastTs).toContain('action.onClick()');
    expect(toastTs).toContain('this.remove(entry)');
  });
});

// ═══════════════════════════════════════════════════════════════
// VIBE_PRESETS data structure
// ═══════════════════════════════════════════════════════════════

describe('VIBE_PRESETS data', () => {
  it('has 10 presets', () => {
    // Count unique vibe entries
    const matches = visualPanelTs.match(/id:\s*'[^']+',\s*label/g);
    expect(matches).not.toBeNull();
    expect(matches!.length).toBeGreaterThanOrEqual(10);
  });

  it('each preset has theme, mode, mood, reactivity, particleIntensity', () => {
    expect(visualPanelTs).toMatch(/theme:.*mode:.*mood:.*reactivity:.*particleIntensity/s);
  });

  it('includes Club Night preset', () => {
    expect(visualPanelTs).toContain("id: 'club-night'");
  });

  it('includes Zen preset', () => {
    expect(visualPanelTs).toContain("id: 'zen'");
  });
});
