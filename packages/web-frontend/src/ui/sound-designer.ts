import type { EffectsManager, TrackEffectState } from '../audio/effects';
import type { AutomatableParam, GrooveTemplate, Track } from '../types';
import { SOUND_PRESETS, applySoundPreset, type SoundPreset } from './sound-presets';
import { attachSliderFill } from './slider-fill';

type GrooveChangeCallback = (trackId: string, groove: GrooveTemplate) => void;

const GROOVE_OPTIONS: { id: GrooveTemplate; label: string }[] = [
  { id: 'straight', label: 'Straight' },
  { id: 'jazz-swing', label: 'Jazz Swing' },
  { id: 'funk', label: 'Funk' },
  { id: 'rubato', label: 'Rubato' },
  { id: 'push', label: 'Push' },
  { id: 'drag', label: 'Drag' },
];

interface MacroSlider {
  param: AutomatableParam;
  label: string;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
}

const MACRO_SLIDERS: MacroSlider[] = [
  {
    param: 'reverbWet', label: 'Space', min: 0, max: 1, step: 0.01,
    format: (v) => `${Math.round(v * 100)}%`,
  },
  {
    param: 'delayWet', label: 'Echo', min: 0, max: 1, step: 0.01,
    format: (v) => `${Math.round(v * 100)}%`,
  },
  {
    param: 'distortion', label: 'Grit', min: 0, max: 1, step: 0.01,
    format: (v) => `${Math.round(v * 100)}%`,
  },
  {
    param: 'chorusWet', label: 'Width', min: 0, max: 1, step: 0.01,
    format: (v) => `${Math.round(v * 100)}%`,
  },
  {
    param: 'filterCutoff', label: 'Tone', min: 20, max: 20000, step: 1,
    format: (v) => v >= 15000 ? 'bright' : v >= 8000 ? 'open' : v >= 3000 ? 'warm' : 'dark',
  },
];

const ADVANCED_SLIDERS: MacroSlider[] = [
  {
    param: 'filterResonance', label: 'Resonance', min: 0, max: 20, step: 0.1,
    format: (v) => v.toFixed(1),
  },
  {
    param: 'delayFeedback', label: 'Delay FB', min: 0, max: 0.95, step: 0.01,
    format: (v) => `${Math.round(v * 100)}%`,
  },
  {
    param: 'pan', label: 'Pan', min: -1, max: 1, step: 0.01,
    format: (v) => v === 0 ? 'C' : v < 0 ? `L${Math.round(-v * 100)}` : `R${Math.round(v * 100)}`,
  },
];

let stylesInjected = false;

function injectStyles(): void {
  if (stylesInjected) return;
  if (document.getElementById('sound-designer-styles')) { stylesInjected = true; return; }
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'sound-designer-styles';
  style.textContent = `
    .sound-designer {
      border-top: 1px solid rgba(196, 164, 65, 0.08);
      padding: 10px 16px 14px;
      background: rgba(196, 164, 65, 0.02);
      animation: sd-slide-in 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    }
    @keyframes sd-slide-in {
      from { opacity: 0; max-height: 0; padding-top: 0; padding-bottom: 0; }
      to { opacity: 1; max-height: 600px; }
    }

    .sd-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-bottom: 10px;
    }

    .sd-preset-pill {
      padding: 3px 8px;
      border-radius: 10px;
      border: 1px solid rgba(196, 164, 65, 0.12);
      background: transparent;
      color: rgba(255, 255, 255, 0.5);
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.68rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    .sd-preset-pill:hover {
      border-color: rgba(196, 164, 65, 0.35);
      color: rgba(255, 255, 255, 0.8);
      background: rgba(196, 164, 65, 0.04);
    }
    .sd-preset-pill--active {
      background: rgba(196, 164, 65, 0.15);
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 0.95);
      box-shadow: 0 0 6px rgba(196, 164, 65, 0.15);
    }

    .sd-section-title {
      font-size: 0.62rem;
      font-weight: 600;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.45);
      margin: 8px 0 5px;
    }

    .sd-slider-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 3px 0;
    }

    .sd-slider-label {
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.72rem;
      color: rgba(255, 255, 255, 0.5);
      width: 52px;
      flex-shrink: 0;
      text-align: right;
    }

    .sd-slider {
      flex: 1;
      height: 3px;
      -webkit-appearance: none;
      appearance: none;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 2px;
      outline: none;
      cursor: pointer;
    }
    .sd-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(196, 164, 65, 0.65);
      cursor: pointer;
      transition: background 0.2s, transform 0.15s;
    }
    .sd-slider::-webkit-slider-thumb:hover {
      background: rgba(196, 164, 65, 1);
      transform: scale(1.3);
    }
    .sd-slider::-moz-range-thumb {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: rgba(196, 164, 65, 0.65);
      border: none;
      cursor: pointer;
    }

    .sd-slider-readout {
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.68rem;
      color: rgba(196, 164, 65, 0.55);
      min-width: 38px;
      text-align: right;
      font-variant-numeric: tabular-nums;
    }

    .sd-groove-row {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 3px 0;
    }

    .sd-groove-select {
      flex: 1;
      padding: 3px 6px;
      border-radius: 6px;
      border: 1px solid rgba(196, 164, 65, 0.15);
      background: rgba(5, 8, 16, 0.6);
      color: rgba(255, 255, 255, 0.7);
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.72rem;
      cursor: pointer;
      outline: none;
    }
    .sd-groove-select:focus {
      border-color: rgba(196, 164, 65, 0.4);
    }
    .sd-groove-select option {
      background: rgba(5, 8, 16, 0.95);
      color: rgba(255, 255, 255, 0.8);
    }

    .sd-more-toggle {
      display: block;
      background: none;
      border: none;
      color: rgba(196, 164, 65, 0.45);
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.68rem;
      cursor: pointer;
      padding: 4px 0;
      transition: color 0.2s;
    }
    .sd-more-toggle:hover {
      color: rgba(196, 164, 65, 0.8);
    }

    .sd-advanced {
      display: none;
    }
    .sd-advanced.open {
      display: block;
    }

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
      accent-color: rgba(196, 164, 65, 0.7);
    }

    .sd-sound-toggle {
      width: 22px;
      height: 22px;
      border: 1px solid rgba(196, 164, 65, 0.15);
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
      border-color: rgba(196, 164, 65, 0.4);
      color: rgba(196, 164, 65, 0.8);
    }
    .sd-sound-toggle.active {
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 0.9);
      background: rgba(196, 164, 65, 0.08);
    }

    .sd-no-effects {
      font-family: 'Cormorant Garamond', serif;
      font-size: 0.7rem;
      color: rgba(255, 255, 255, 0.3);
      font-style: italic;
      padding: 4px 0;
    }
  `;
  document.head.appendChild(style);
}

export class SoundDesigner {
  private container: HTMLDivElement | null = null;
  private effects: EffectsManager;
  private trackId: string | null = null;
  private activePresetId: string | null = null;
  private presetBtns: Map<string, HTMLButtonElement> = new Map();
  private sliderElements: Map<AutomatableParam, { slider: HTMLInputElement; readout: HTMLSpanElement }> = new Map();
  private grooveSelect: HTMLSelectElement | null = null;
  private advancedSection: HTMLDivElement | null = null;
  private advancedOpen = false;
  private grooveCallback: GrooveChangeCallback | null = null;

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

    // Layer 3: Advanced (hidden by default)
    const moreBtn = document.createElement('button');
    moreBtn.className = 'sd-more-toggle';
    moreBtn.textContent = '\u25B8 More';
    moreBtn.setAttribute('aria-label', 'Toggle advanced controls');
    moreBtn.addEventListener('click', () => {
      this.advancedOpen = !this.advancedOpen;
      if (this.advancedSection) this.advancedSection.classList.toggle('open', this.advancedOpen);
      moreBtn.textContent = this.advancedOpen ? '\u25BE More' : '\u25B8 More';
    });
    this.container.appendChild(moreBtn);

    this.advancedSection = this.buildAdvancedSection(track.id, state);
    this.container.appendChild(this.advancedSection);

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
    this.presetBtns.clear();
    this.sliderElements.clear();
    this.grooveSelect = null;
    this.advancedSection = null;
    this.advancedOpen = false;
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

    slider.addEventListener('input', () => {
      const val = parseFloat(slider.value);
      readout.textContent = macro.format(val);
      this.effects.setTrackParam(trackId, macro.param, val);
      this.clearActivePreset();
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

    const label = document.createElement('span');
    label.className = 'sd-slider-label';
    label.textContent = 'Feel';
    row.appendChild(label);

    const select = document.createElement('select');
    select.className = 'sd-groove-select';
    select.setAttribute('aria-label', 'Groove template');

    const currentGroove = track.expression?.grooveTemplate ?? 'straight';

    for (const groove of GROOVE_OPTIONS) {
      const option = document.createElement('option');
      option.value = groove.id;
      option.textContent = groove.label;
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

    // Highlight active preset
    this.setActivePreset(preset.id);

    // Dispatch event for help system
    document.dispatchEvent(new CustomEvent('sound-preset-applied'));
  }

  private setActivePreset(presetId: string): void {
    if (this.activePresetId) {
      const oldBtn = this.presetBtns.get(this.activePresetId);
      if (oldBtn) oldBtn.classList.remove('sd-preset-pill--active');
    }
    this.activePresetId = presetId;
    const newBtn = this.presetBtns.get(presetId);
    if (newBtn) newBtn.classList.add('sd-preset-pill--active');
  }

  private clearActivePreset(): void {
    if (this.activePresetId) {
      const oldBtn = this.presetBtns.get(this.activePresetId);
      if (oldBtn) oldBtn.classList.remove('sd-preset-pill--active');
      this.activePresetId = null;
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
