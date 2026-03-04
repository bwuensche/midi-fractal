import type { EffectsManager, TrackEffectState } from '../audio/effects';
import type { AutomatableParam, GrooveTemplate, Track } from '../types';
import { SOUND_PRESETS, applySoundPreset, type SoundPreset } from './sound-presets';
import { attachSliderFill } from './slider-fill';

type GrooveChangeCallback = (trackId: string, groove: GrooveTemplate) => void;

const GROOVE_OPTIONS: { id: GrooveTemplate; label: string; description: string }[] = [
  { id: 'straight', label: 'Straight', description: 'Even timing, minimal swing' },
  { id: 'jazz-swing', label: 'Jazz Swing', description: 'Offbeat 8ths delayed for long-short feel' },
  { id: 'funk', label: 'Funk', description: '16th note syncopation, beats 2/4 early' },
  { id: 'rubato', label: 'Rubato', description: 'Push/pull within phrases, breathing feel' },
  { id: 'push', label: 'Push', description: 'All notes slightly early, driving feel' },
  { id: 'drag', label: 'Drag', description: 'All notes slightly late, laid-back feel' },
];

interface MacroSlider {
  param: AutomatableParam;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  format: (v: number) => string;
}

const MACRO_SLIDERS: MacroSlider[] = [
  {
    param: 'reverbWet', label: 'Space', min: 0, max: 1, step: 0.01, defaultValue: 0.15,
    format: (v) => v <= 0.05 ? 'dry' : v <= 0.25 ? 'room' : v <= 0.55 ? 'hall' : 'cathedral',
  },
  {
    param: 'delayWet', label: 'Echo', min: 0, max: 1, step: 0.01, defaultValue: 0,
    format: (v) => v <= 0.05 ? 'off' : v <= 0.25 ? 'subtle' : v <= 0.5 ? 'moderate' : 'drenched',
  },
  {
    param: 'distortion', label: 'Grit', min: 0, max: 1, step: 0.01, defaultValue: 0,
    format: (v) => v <= 0.05 ? 'clean' : v <= 0.2 ? 'warm' : v <= 0.5 ? 'crunchy' : 'crushed',
  },
  {
    param: 'chorusWet', label: 'Width', min: 0, max: 1, step: 0.01, defaultValue: 0.1,
    format: (v) => v <= 0.05 ? 'mono' : v <= 0.25 ? 'narrow' : v <= 0.5 ? 'wide' : 'ultra-wide',
  },
  {
    param: 'filterCutoff', label: 'Tone', min: 20, max: 20000, step: 1, defaultValue: 20000,
    format: (v) => v >= 15000 ? 'bright' : v >= 8000 ? 'open' : v >= 3000 ? 'warm' : 'dark',
  },
];

const ADVANCED_SLIDERS: MacroSlider[] = [
  {
    param: 'filterResonance', label: 'Resonance', min: 0, max: 20, step: 0.1, defaultValue: 1,
    format: (v) => v.toFixed(1),
  },
  {
    param: 'delayFeedback', label: 'Delay FB', min: 0, max: 0.95, step: 0.01, defaultValue: 0.3,
    format: (v) => `${Math.round(v * 100)}%`,
  },
  {
    param: 'pan', label: 'Pan', min: -1, max: 1, step: 0.01, defaultValue: 0,
    format: (v) => v === 0 ? 'C' : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`,
  },
];

/** Snapshot of slider values for copy/paste and reset */
interface SoundSnapshot {
  params: Partial<Record<AutomatableParam, number>>;
  groove?: GrooveTemplate;
}

/** Clipboard for copy/paste between tracks */
let soundClipboard: SoundSnapshot | null = null;

let stylesInjected = false;

function injectStyles(): void {
  if (stylesInjected) return;
  if (document.getElementById('sound-designer-styles')) { stylesInjected = true; return; }
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'sound-designer-styles';
  style.textContent = `
    .sound-designer {
      border-top: 1px solid rgba(212, 178, 78, 0.1);
      padding: 10px 16px 14px;
      background: rgba(212, 178, 78, 0.02);
      animation: sd-slide-in 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    @keyframes sd-slide-in {
      from { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; }
      to { opacity: 1; max-height: 600px; }
    }

    /* ── Presets ────────────────────────────────────────── */

    .sd-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      row-gap: 6px;
      margin-bottom: 10px;
    }

    .sd-preset-pill {
      padding: 4px 10px;
      border-radius: 12px;
      border: 1px solid rgba(212, 178, 78, 0.18);
      background: transparent;
      color: rgba(255, 255, 255, 0.55);
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.72rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      white-space: nowrap;
    }
    .sd-preset-pill:hover {
      border-color: rgba(212, 178, 78, 0.55);
      color: rgba(255, 255, 255, 0.85);
      background: rgba(212, 178, 78, 0.06);
      transform: translateY(-1px);
    }
    .sd-preset-pill:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px rgba(212, 178, 78, 0.45);
    }
    .sd-preset-pill--active {
      background: rgba(212, 178, 78, 0.18);
      border-color: rgba(212, 178, 78, 0.7);
      color: rgba(212, 178, 78, 0.95);
      box-shadow: 0 0 10px rgba(212, 178, 78, 0.2);
    }
    .sd-preset-pill--modified {
      background: rgba(212, 178, 78, 0.12);
      border-color: rgba(212, 178, 78, 0.5);
      color: rgba(212, 178, 78, 0.8);
      border-style: dashed;
    }
    @keyframes sd-preset-apply {
      0% { transform: scale(1); }
      40% { transform: scale(1.08); }
      100% { transform: scale(1); }
    }
    .sd-preset-pill--applying {
      animation: sd-preset-apply 0.35s cubic-bezier(0.4, 0, 0.2, 1);
    }

    /* ── Section Titles ────────────────────────────────── */

    .sd-section-title {
      font-size: 0.65rem;
      font-weight: 600;
      letter-spacing: 0.13em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.6);
      margin: 10px 0 6px;
      padding-top: 8px;
      border-top: 1px solid rgba(212, 178, 78, 0.06);
    }
    .sd-section-title:first-of-type {
      border-top: none;
      padding-top: 0;
    }

    /* ── Slider Rows ───────────────────────────────────── */

    .sd-slider-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 5px 0;
    }

    .sd-slider-label {
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.72rem;
      color: rgba(255, 255, 255, 0.45);
      width: 56px;
      flex-shrink: 0;
      text-align: right;
    }

    .sd-slider {
      flex: 1;
      height: 4px;
      -webkit-appearance: none;
      appearance: none;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 2px;
      outline: none;
      cursor: pointer;
      transition: height 0.15s;
    }
    .sd-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: rgba(212, 178, 78, 0.75);
      cursor: pointer;
      transition: background 0.2s, transform 0.15s, box-shadow 0.2s;
    }
    .sd-slider::-webkit-slider-thumb:hover {
      background: rgba(212, 178, 78, 1);
      transform: scale(1.3);
    }
    .sd-slider:active::-webkit-slider-thumb {
      background: rgba(212, 178, 78, 1);
      box-shadow: 0 0 6px rgba(212, 178, 78, 0.4);
      transform: scale(1.2);
    }
    .sd-slider::-moz-range-thumb {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: rgba(212, 178, 78, 0.75);
      border: none;
      cursor: pointer;
    }
    .sd-slider:focus-visible {
      outline: 2px solid rgba(212, 178, 78, 0.55);
      outline-offset: 3px;
    }

    .sd-slider-readout {
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.68rem;
      color: rgba(212, 178, 78, 0.75);
      min-width: 42px;
      text-align: right;
      font-variant-numeric: tabular-nums;
      transition: color 0.15s;
      text-transform: capitalize;
    }
    .sd-slider-row:has(.sd-slider:active) .sd-slider-readout {
      color: rgba(212, 178, 78, 0.95);
    }

    /* ── Groove Selector ───────────────────────────────── */

    .sd-groove-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 5px 0;
    }

    .sd-groove-select {
      flex: 1;
      padding: 4px 8px;
      border-radius: 6px;
      border: 1px solid rgba(212, 178, 78, 0.18);
      background: rgba(5, 8, 16, 0.6);
      color: rgba(255, 255, 255, 0.7);
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.72rem;
      cursor: pointer;
      outline: none;
      transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
    }
    .sd-groove-select:hover {
      border-color: rgba(212, 178, 78, 0.45);
      background: rgba(5, 8, 16, 0.7);
    }
    .sd-groove-select:focus {
      border-color: rgba(212, 178, 78, 0.65);
      box-shadow: 0 0 0 2px rgba(212, 178, 78, 0.15);
    }
    .sd-groove-select option {
      background: rgba(5, 8, 16, 0.95);
      color: rgba(255, 255, 255, 0.8);
    }

    /* ── More Toggle & Advanced ────────────────────────── */

    .sd-more-toggle {
      display: block;
      background: none;
      border: none;
      color: rgba(212, 178, 78, 0.6);
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.68rem;
      cursor: pointer;
      padding: 6px 0 2px;
      transition: color 0.2s;
    }
    .sd-more-toggle:hover {
      color: rgba(212, 178, 78, 0.88);
    }
    .sd-more-toggle:focus-visible {
      outline: 2px dashed rgba(212, 178, 78, 0.55);
      outline-offset: 2px;
    }

    .sd-advanced {
      max-height: 0;
      opacity: 0;
      overflow: hidden;
      transition: max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease;
    }
    .sd-advanced.open {
      max-height: 300px;
      opacity: 1;
    }

    /* ── Expression Checks ─────────────────────────────── */

    .sd-expression-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 0;
    }

    .sd-expression-check {
      display: flex;
      align-items: center;
      gap: 4px;
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.68rem;
      color: rgba(255, 255, 255, 0.5);
      cursor: pointer;
    }
    .sd-expression-check input {
      accent-color: rgba(212, 178, 78, 0.8);
    }

    /* ── Sound Toggle (in mixer track row) ─────────────── */

    .sd-sound-toggle {
      width: 22px;
      height: 22px;
      border: 1px solid rgba(212, 178, 78, 0.18);
      border-radius: 4px;
      background: transparent;
      color: rgba(255, 255, 255, 0.4);
      cursor: pointer;
      transition: all 0.2s;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .sd-sound-toggle:hover {
      border-color: rgba(212, 178, 78, 0.55);
      color: rgba(212, 178, 78, 0.88);
    }
    .sd-sound-toggle:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px rgba(212, 178, 78, 0.45);
    }
    .sd-sound-toggle.active {
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 0.95);
      background: rgba(212, 178, 78, 0.1);
      box-shadow: 0 0 8px rgba(212, 178, 78, 0.18);
    }

    /* ── Action Buttons ────────────────────────────────── */

    .sd-actions {
      display: flex;
      gap: 6px;
      margin-top: 6px;
      padding-top: 8px;
      border-top: 1px solid rgba(212, 178, 78, 0.06);
    }

    .sd-action-btn {
      padding: 3px 8px;
      border-radius: 6px;
      border: 1px solid rgba(212, 178, 78, 0.15);
      background: transparent;
      color: rgba(255, 255, 255, 0.4);
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.65rem;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .sd-action-btn:hover {
      border-color: rgba(212, 178, 78, 0.5);
      color: rgba(255, 255, 255, 0.75);
      background: rgba(212, 178, 78, 0.04);
    }
    .sd-action-btn:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px rgba(212, 178, 78, 0.45);
    }
    .sd-action-btn--active {
      border-color: rgba(212, 178, 78, 0.5);
      color: rgba(212, 178, 78, 0.8);
    }

    /* ── No Effects Message ────────────────────────────── */

    .sd-no-effects {
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.7rem;
      color: rgba(255, 255, 255, 0.3);
      font-style: italic;
      padding: 4px 0;
    }

    /* ── Reduced Motion ────────────────────────────────── */

    @media (prefers-reduced-motion: reduce) {
      .sound-designer {
        animation: none;
      }
      .sd-preset-pill--applying {
        animation: none;
      }
      .sd-advanced {
        transition: none;
      }
      .sd-preset-pill,
      .sd-slider::-webkit-slider-thumb {
        transition: none;
      }
    }
  `;
  document.head.appendChild(style);
}

export class SoundDesigner {
  private container: HTMLDivElement | null = null;
  private effects: EffectsManager;
  private trackId: string | null = null;
  private activePresetId: string | null = null;
  private presetModified = false;
  private presetBtns: Map<string, HTMLButtonElement> = new Map();
  private sliderElements: Map<AutomatableParam, { slider: HTMLInputElement; readout: HTMLSpanElement }> = new Map();
  private grooveSelect: HTMLSelectElement | null = null;
  private advancedSection: HTMLDivElement | null = null;
  private advancedOpen = false;
  private grooveCallback: GrooveChangeCallback | null = null;
  private initialValues: Map<AutomatableParam, number> = new Map();
  private pasteBtn: HTMLButtonElement | null = null;

  constructor(effects: EffectsManager) {
    this.effects = effects;
    injectStyles();
  }

  /** Show the sound designer for a specific track, mounting into the given parent */
  show(parent: HTMLElement, track: Track): void {
    this.close();
    this.trackId = track.id;

    const state = this.effects.getTrackEffectState(track.id);
    if (!state) return;

    // Store initial values for reset
    this.storeInitialValues(state);

    this.container = document.createElement('div');
    this.container.className = 'sound-designer';
    this.container.setAttribute('data-tour', 'sound-designer');
    this.container.setAttribute('aria-label', `Sound designer for ${track.name}`);

    // Layer 1: Presets
    this.container.appendChild(this.buildPresets(track.id, state));

    // Layer 2: Macro sliders
    const macroTitle = document.createElement('div');
    macroTitle.className = 'sd-section-title';
    macroTitle.textContent = 'Controls';
    this.container.appendChild(macroTitle);
    this.container.appendChild(this.buildMacroSliders(track.id, state));

    // Groove selector
    this.container.appendChild(this.buildGrooveSelector(track));

    // Layer 3: Advanced (animated expand/collapse)
    const advancedCount = ADVANCED_SLIDERS.filter(s => this.getParamValue(s.param, state) !== null).length;
    const moreBtn = document.createElement('button');
    moreBtn.className = 'sd-more-toggle';
    moreBtn.textContent = `\u25B8 Advanced (${advancedCount})`;
    moreBtn.setAttribute('aria-label', `Toggle advanced controls: ${advancedCount} parameters`);
    moreBtn.addEventListener('click', () => {
      this.advancedOpen = !this.advancedOpen;
      if (this.advancedSection) this.advancedSection.classList.toggle('open', this.advancedOpen);
      moreBtn.textContent = this.advancedOpen
        ? `\u25BE Advanced (${advancedCount})`
        : `\u25B8 Advanced (${advancedCount})`;
      moreBtn.setAttribute('aria-expanded', String(this.advancedOpen));
    });
    moreBtn.setAttribute('aria-expanded', 'false');
    this.container.appendChild(moreBtn);

    this.advancedSection = this.buildAdvancedSection(track.id, state);
    this.container.appendChild(this.advancedSection);

    // Action buttons: Reset All, Copy, Paste
    this.container.appendChild(this.buildActionButtons(track.id));

    parent.appendChild(this.container);

    // Dispatch event for help system
    document.dispatchEvent(new CustomEvent('sound-designer-opened'));
  }

  /** Close and unmount */
  close(): void {
    if (this.container) {
      this.container.remove();
      this.container = null;
    }
    this.trackId = null;
    this.activePresetId = null;
    this.presetModified = false;
    this.presetBtns.clear();
    this.sliderElements.clear();
    this.grooveSelect = null;
    this.advancedSection = null;
    this.advancedOpen = false;
    this.initialValues.clear();
    this.pasteBtn = null;
  }

  /** Re-read effect state and update slider positions (e.g., after instrument change) */
  updateTrack(track: Track): void {
    if (!this.container || this.trackId !== track.id) return;
    const state = this.effects.getTrackEffectState(track.id);
    if (!state) return;

    // Update slider values
    for (const [param, { slider, readout }] of this.sliderElements) {
      const value = this.getParamValue(param, state);
      if (value !== null) {
        slider.value = String(value);
        const macro = [...MACRO_SLIDERS, ...ADVANCED_SLIDERS].find(s => s.param === param);
        if (macro) readout.textContent = macro.format(value);
        // Update slider fill
        slider.dispatchEvent(new Event('input'));
      }
    }

    // Update paste button state
    this.updatePasteBtn();
  }

  isOpen(): boolean {
    return this.container !== null;
  }

  getTrackId(): string | null {
    return this.trackId;
  }

  onGrooveChange(cb: GrooveChangeCallback): void {
    this.grooveCallback = cb;
  }

  // ── Build Methods ──────────────────────────────────────

  private buildPresets(trackId: string, state: TrackEffectState): HTMLDivElement {
    const wrapper = document.createElement('div');
    wrapper.className = 'sd-presets';

    for (const preset of SOUND_PRESETS) {
      const btn = document.createElement('button');
      btn.className = 'sd-preset-pill';
      btn.textContent = `${preset.emoji} ${preset.name}`;
      btn.title = preset.description;
      btn.setAttribute('aria-label', `Apply ${preset.name} preset: ${preset.description}`);
      btn.addEventListener('click', () => {
        this.applyPreset(trackId, preset, state);
      });
      wrapper.appendChild(btn);
      this.presetBtns.set(preset.id, btn);
    }

    return wrapper;
  }

  private buildMacroSliders(trackId: string, state: TrackEffectState): HTMLDivElement {
    const wrapper = document.createElement('div');

    let hasAny = false;
    for (const macro of MACRO_SLIDERS) {
      const value = this.getParamValue(macro.param, state);
      if (value === null) continue;
      hasAny = true;
      wrapper.appendChild(this.buildSlider(trackId, macro, value));
    }

    if (!hasAny) {
      const noEffects = document.createElement('div');
      noEffects.className = 'sd-no-effects';
      noEffects.textContent = 'Tone control only (no addressable effects)';
      wrapper.appendChild(noEffects);

      // Still add Tone slider since filterCutoff is always available
      const toneSlider = MACRO_SLIDERS.find(s => s.param === 'filterCutoff');
      if (toneSlider) {
        const value = this.getParamValue('filterCutoff', state);
        if (value !== null) {
          wrapper.innerHTML = '';
          wrapper.appendChild(this.buildSlider(trackId, toneSlider, value));
        }
      }
    }

    return wrapper;
  }

  private buildSlider(trackId: string, macro: MacroSlider, initialValue: number): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'sd-slider-row';

    const label = document.createElement('span');
    label.className = 'sd-slider-label';
    label.textContent = macro.label;
    row.appendChild(label);

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'sd-slider';
    slider.min = String(macro.min);
    slider.max = String(macro.max);
    slider.step = String(macro.step);
    slider.value = String(initialValue);
    slider.setAttribute('aria-label', `${macro.label} control`);

    const readout = document.createElement('span');
    readout.className = 'sd-slider-readout';
    readout.textContent = macro.format(initialValue);
    readout.setAttribute('aria-live', 'polite');
    readout.setAttribute('aria-atomic', 'true');

    slider.addEventListener('input', () => {
      const val = parseFloat(slider.value);
      readout.textContent = macro.format(val);
      this.effects.setTrackParam(trackId, macro.param, val);
      this.markPresetModified();
    });

    // Double-click to reset to default
    slider.addEventListener('dblclick', () => {
      slider.value = String(macro.defaultValue);
      readout.textContent = macro.format(macro.defaultValue);
      this.effects.setTrackParam(trackId, macro.param, macro.defaultValue);
      slider.dispatchEvent(new Event('input', { bubbles: false }));
      this.markPresetModified();
    });

    attachSliderFill(slider);
    row.appendChild(slider);
    row.appendChild(readout);

    this.sliderElements.set(macro.param, { slider, readout });

    return row;
  }

  private buildGrooveSelector(track: Track): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'sd-groove-row';

    const labelEl = document.createElement('label');
    labelEl.className = 'sd-slider-label';
    labelEl.textContent = 'Feel';
    const selectId = `sd-groove-${track.id.slice(0, 8)}`;
    labelEl.setAttribute('for', selectId);
    row.appendChild(labelEl);

    const select = document.createElement('select');
    select.className = 'sd-groove-select';
    select.id = selectId;
    select.setAttribute('aria-label', 'Groove template');

    const currentGroove = track.expression?.grooveTemplate ?? 'straight';

    for (const groove of GROOVE_OPTIONS) {
      const option = document.createElement('option');
      option.value = groove.id;
      option.textContent = groove.label;
      option.title = groove.description;
      if (groove.id === currentGroove) option.selected = true;
      select.appendChild(option);
    }

    select.addEventListener('change', () => {
      if (this.trackId) {
        this.grooveCallback?.(this.trackId, select.value as GrooveTemplate);
      }
    });

    row.appendChild(select);
    this.grooveSelect = select;

    return row;
  }

  private buildAdvancedSection(trackId: string, state: TrackEffectState): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'sd-advanced';

    const title = document.createElement('div');
    title.className = 'sd-section-title';
    title.textContent = 'Advanced';
    section.appendChild(title);

    for (const macro of ADVANCED_SLIDERS) {
      const value = this.getParamValue(macro.param, state);
      if (value === null) continue;
      section.appendChild(this.buildSlider(trackId, macro, value));
    }

    return section;
  }

  private buildActionButtons(trackId: string): HTMLDivElement {
    const row = document.createElement('div');
    row.className = 'sd-actions';

    // Reset All
    const resetBtn = document.createElement('button');
    resetBtn.className = 'sd-action-btn';
    resetBtn.textContent = '\u21BB Reset';
    resetBtn.title = 'Reset all parameters to defaults (or double-click any slider)';
    resetBtn.setAttribute('aria-label', 'Reset all sound parameters to defaults');
    resetBtn.addEventListener('click', () => this.resetAll(trackId));
    row.appendChild(resetBtn);

    // Copy
    const copyBtn = document.createElement('button');
    copyBtn.className = 'sd-action-btn';
    copyBtn.textContent = '\u2398 Copy';
    copyBtn.title = 'Copy current sound settings';
    copyBtn.setAttribute('aria-label', 'Copy sound settings to clipboard');
    copyBtn.addEventListener('click', () => this.copySound());
    row.appendChild(copyBtn);

    // Paste
    const pasteBtn = document.createElement('button');
    pasteBtn.className = 'sd-action-btn';
    pasteBtn.textContent = '\u2399 Paste';
    pasteBtn.title = 'Paste sound settings from another track';
    pasteBtn.setAttribute('aria-label', 'Paste sound settings from clipboard');
    pasteBtn.disabled = !soundClipboard;
    pasteBtn.style.opacity = soundClipboard ? '' : '0.3';
    pasteBtn.addEventListener('click', () => this.pasteSound(trackId));
    this.pasteBtn = pasteBtn;
    row.appendChild(pasteBtn);

    return row;
  }

  // ── Preset Application ─────────────────────────────────

  private applyPreset(trackId: string, preset: SoundPreset, state: TrackEffectState): void {
    applySoundPreset(this.effects, trackId, preset);

    // Update slider values to reflect preset
    const newState = this.effects.getTrackEffectState(trackId);
    if (newState) {
      for (const [param, { slider, readout }] of this.sliderElements) {
        const value = this.getParamValue(param, newState);
        if (value !== null) {
          slider.value = String(value);
          const macro = [...MACRO_SLIDERS, ...ADVANCED_SLIDERS].find(s => s.param === param);
          if (macro) readout.textContent = macro.format(value);
          // Re-trigger fill update
          slider.dispatchEvent(new Event('input', { bubbles: false }));
        }
      }
    }

    // Update groove if preset suggests one
    if (preset.groove && this.grooveSelect) {
      this.grooveSelect.value = preset.groove;
      if (this.trackId) {
        this.grooveCallback?.(this.trackId, preset.groove);
      }
    }

    // Highlight active preset with apply animation
    this.setActivePreset(preset.id);
    const btn = this.presetBtns.get(preset.id);
    if (btn) {
      btn.classList.add('sd-preset-pill--applying');
      btn.addEventListener('animationend', () => {
        btn.classList.remove('sd-preset-pill--applying');
      }, { once: true });
    }

    // Dispatch event for help system
    document.dispatchEvent(new CustomEvent('sound-preset-applied'));
  }

  private setActivePreset(presetId: string): void {
    // Clear previous
    if (this.activePresetId) {
      const oldBtn = this.presetBtns.get(this.activePresetId);
      if (oldBtn) {
        oldBtn.classList.remove('sd-preset-pill--active');
        oldBtn.classList.remove('sd-preset-pill--modified');
      }
    }
    this.activePresetId = presetId;
    this.presetModified = false;
    const newBtn = this.presetBtns.get(presetId);
    if (newBtn) newBtn.classList.add('sd-preset-pill--active');
  }

  /** Instead of clearing the active preset, mark it as modified */
  private markPresetModified(): void {
    if (!this.activePresetId) return;
    if (this.presetModified) return; // Already marked
    this.presetModified = true;
    const btn = this.presetBtns.get(this.activePresetId);
    if (btn) {
      btn.classList.remove('sd-preset-pill--active');
      btn.classList.add('sd-preset-pill--modified');
    }
  }

  private clearActivePreset(): void {
    if (this.activePresetId) {
      const oldBtn = this.presetBtns.get(this.activePresetId);
      if (oldBtn) {
        oldBtn.classList.remove('sd-preset-pill--active');
        oldBtn.classList.remove('sd-preset-pill--modified');
      }
      this.activePresetId = null;
      this.presetModified = false;
    }
  }

  // ── Reset / Copy / Paste ──────────────────────────────

  private storeInitialValues(state: TrackEffectState): void {
    this.initialValues.clear();
    for (const macro of [...MACRO_SLIDERS, ...ADVANCED_SLIDERS]) {
      const value = this.getParamValue(macro.param, state);
      if (value !== null) this.initialValues.set(macro.param, value);
    }
  }

  private resetAll(trackId: string): void {
    for (const macro of [...MACRO_SLIDERS, ...ADVANCED_SLIDERS]) {
      const entry = this.sliderElements.get(macro.param);
      if (!entry) continue;
      const { slider, readout } = entry;
      slider.value = String(macro.defaultValue);
      readout.textContent = macro.format(macro.defaultValue);
      this.effects.setTrackParam(trackId, macro.param, macro.defaultValue);
      slider.dispatchEvent(new Event('input', { bubbles: false }));
    }
    this.clearActivePreset();
  }

  private copySound(): void {
    const snapshot: SoundSnapshot = { params: {} };
    for (const [param, { slider }] of this.sliderElements) {
      snapshot.params[param] = parseFloat(slider.value);
    }
    if (this.grooveSelect) {
      snapshot.groove = this.grooveSelect.value as GrooveTemplate;
    }
    soundClipboard = snapshot;
    this.updatePasteBtn();
  }

  private pasteSound(trackId: string): void {
    if (!soundClipboard) return;
    for (const [param, value] of Object.entries(soundClipboard.params) as [AutomatableParam, number][]) {
      const entry = this.sliderElements.get(param);
      if (!entry) continue;
      const { slider, readout } = entry;
      slider.value = String(value);
      const macro = [...MACRO_SLIDERS, ...ADVANCED_SLIDERS].find(s => s.param === param);
      if (macro) readout.textContent = macro.format(value);
      this.effects.setTrackParam(trackId, param, value);
      slider.dispatchEvent(new Event('input', { bubbles: false }));
    }
    if (soundClipboard.groove && this.grooveSelect) {
      this.grooveSelect.value = soundClipboard.groove;
      if (this.trackId) {
        this.grooveCallback?.(this.trackId, soundClipboard.groove);
      }
    }
    this.clearActivePreset();
  }

  private updatePasteBtn(): void {
    if (this.pasteBtn) {
      this.pasteBtn.disabled = !soundClipboard;
      this.pasteBtn.style.opacity = soundClipboard ? '' : '0.3';
      if (soundClipboard) {
        this.pasteBtn.classList.add('sd-action-btn--active');
      } else {
        this.pasteBtn.classList.remove('sd-action-btn--active');
      }
    }
  }

  // ── Helpers ────────────────────────────────────────────

  private getParamValue(param: AutomatableParam, state: TrackEffectState): number | null {
    switch (param) {
      case 'volume': return state.volume;
      case 'pan': return state.pan;
      case 'filterCutoff': return state.filterCutoff;
      case 'filterResonance': return state.filterResonance;
      case 'reverbWet': return state.reverbWet;
      case 'delayWet': return state.delayWet;
      case 'delayFeedback': return state.delayFeedback;
      case 'distortion': return state.distortion;
      case 'chorusWet': return state.chorusWet;
      default: return null;
    }
  }
}
