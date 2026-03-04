import { VISUAL_THEMES } from '@midi-fractal/shared';
import type { VisualizationType, ClientMessage } from '../types';
import type { FractalMapper, MoodPreset } from '../fractal/mapper';
import type { ParticleSystem } from '../particles/particle-system';
import { createHelpIcon } from './editor-styles';
import { attachSliderFill } from '../ui/slider-fill';

export interface VisualEditorDeps {
  mapper: FractalMapper;
  particleSystem: ParticleSystem;
  onRenderIdle: () => void;
  onReverbPreset?: (preset: string) => void;
  getReverbPreset?: () => string;
}

const VISUALIZATION_MODES: VisualizationType[] = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
];

interface SliderConfig {
  param: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

const POST_PROCESS_SLIDERS: (SliderConfig & { tooltip?: string })[] = [
  { param: 'bloomIntensity',  label: 'Glow',           min: 0, max: 1,    step: 0.01,  defaultValue: 0.15, tooltip: 'Soft light around bright areas' },
  { param: 'trailAmount',     label: 'Motion Trails',  min: 0, max: 1,    step: 0.01,  defaultValue: 0,    tooltip: 'Ghostly echoes of movement' },
  { param: 'vignetteStrength', label: 'Edge Darkening', min: 0, max: 1,    step: 0.01,  defaultValue: 0.50, tooltip: 'Cinematic darkened corners' },
  { param: 'chromaticAmount', label: 'Color Split',    min: 0, max: 0.01, step: 0.001, defaultValue: 0,    tooltip: 'Rainbow fringing for dreamy look' },
  { param: 'anamorphicStreak', label: 'Light Streaks',  min: 0, max: 0.5,  step: 0.01,  defaultValue: 0,    tooltip: 'Horizontal flares on highlights' },
];

let stylesInjected = false;

function injectStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;

  const style = document.createElement('style');
  style.textContent = `
.visual-slider {
  -webkit-appearance: none;
  appearance: none;
  height: 4px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
  flex: 1;
}
.visual-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(212, 178, 78, 0.8);
  cursor: pointer;
}
.visual-slider::-moz-range-thumb {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: rgba(212, 178, 78, 0.8);
  border: none;
  cursor: pointer;
}
.visual-toggle-switch {
  width: 28px;
  height: 16px;
  border-radius: 8px;
  background: rgba(255,255,255,0.1);
  border: 1px solid rgba(212,178,78,0.18);
  cursor: pointer;
  position: relative;
  transition: background 0.2s, border-color 0.2s;
  flex-shrink: 0;
}
.visual-toggle-switch.on {
  background: rgba(212,178,78,0.45);
  border-color: rgba(212,178,78,0.65);
}
.visual-toggle-switch::after {
  content: '';
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(212,178,78,0.65);
  top: 2px;
  left: 2px;
  transition: transform 0.2s;
}
.visual-toggle-switch.on::after {
  transform: translateX(12px);
  background: rgba(212,178,78,0.95);
}
.visual-subheading {
  font-size: 9px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(212,178,78,0.5);
  margin: 12px 0 6px;
  padding-bottom: 4px;
  border-bottom: 1px solid rgba(212,178,78,0.06);
}
.visual-slider-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.visual-slider-label {
  min-width: 70px;
  font-size: 11px;
  color: rgba(212,178,78,0.55);
  text-align: left;
}
.visual-slider-value {
  min-width: 35px;
  font-size: 11px;
  color: rgba(212,178,78,0.65);
  text-align: right;
}
.visual-theme-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.visual-theme-swatch {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1px solid rgba(212,178,78,0.2);
  flex-shrink: 0;
}
`;
  document.head.appendChild(style);
}

function formatValue(value: number, step: number): string {
  if (step >= 1) return String(Math.round(value));
  if (step >= 0.1) return value.toFixed(1);
  if (step >= 0.01) return value.toFixed(2);
  return value.toFixed(3);
}

function makeSwatchGradient(themeId: string): string {
  const theme = VISUAL_THEMES.get(themeId);
  if (!theme) return 'rgba(128,128,128,0.3)';

  const stops = theme.palette.map(stop => {
    const r = Math.round(stop.color[0] * 255);
    const g = Math.round(stop.color[1] * 255);
    const b = Math.round(stop.color[2] * 255);
    return `rgb(${r},${g},${b})`;
  });
  return `conic-gradient(${stops.join(', ')})`;
}

export class VisualEditor {
  private panelEl: HTMLElement;
  private themeSelect: HTMLSelectElement;
  private themeSwatchEl: HTMLElement;
  private modeSelect: HTMLSelectElement;
  private postSliders: Map<string, { input: HTMLInputElement; readout: HTMLElement }> = new Map();
  private audioReactivityInput!: HTMLInputElement;
  private audioReactivityReadout!: HTMLElement;
  private particleToggle!: HTMLElement;
  private particleIntensityInput!: HTMLInputElement;
  private particleIntensityReadout!: HTMLElement;
  private deps: VisualEditorDeps;
  private send: (msg: ClientMessage) => boolean;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean, deps: VisualEditorDeps) {
    this.send = send;
    this.deps = deps;

    injectStyles();

    // Panel wrapper
    this.panelEl = document.createElement('div');
    this.panelEl.className = 'editor-panel collapsed';

    // Header
    const header = document.createElement('div');
    header.className = 'editor-panel-header';
    const title = document.createElement('div');
    title.className = 'editor-panel-title';
    title.innerHTML = '<span class="editor-panel-chevron">\u25BC</span> Visuals';
    title.appendChild(createHelpIcon('Control how the visuals look and respond to music.'));
    header.addEventListener('click', () => this.toggle());
    header.appendChild(title);
    this.panelEl.appendChild(header);

    // Body
    const body = document.createElement('div');
    body.className = 'editor-panel-body';

    // ── Theme dropdown + swatch ──
    const themeRow = document.createElement('div');
    themeRow.className = 'visual-theme-row';

    const themeLabel = document.createElement('span');
    themeLabel.className = 'visual-slider-label';
    themeLabel.textContent = 'Theme';
    themeRow.appendChild(themeLabel);

    this.themeSelect = document.createElement('select');
    this.themeSelect.className = 'editor-select';
    this.themeSelect.style.flex = '1';

    const autoOpt = document.createElement('option');
    autoOpt.value = 'auto';
    autoOpt.textContent = 'Auto';
    this.themeSelect.appendChild(autoOpt);

    for (const [id, theme] of VISUAL_THEMES) {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = theme.name;
      this.themeSelect.appendChild(opt);
    }

    this.themeSelect.addEventListener('change', () => {
      const val = this.themeSelect.value;
      this.send({ type: 'set_theme', themeId: val === 'auto' ? 'auto' : val });
      this.updateSwatchFromSelect();
    });
    themeRow.appendChild(this.themeSelect);

    this.themeSwatchEl = document.createElement('div');
    this.themeSwatchEl.className = 'visual-theme-swatch';
    this.updateSwatchFromSelect();
    themeRow.appendChild(this.themeSwatchEl);

    body.appendChild(themeRow);

    // ── Mode dropdown ──
    const modeRow = document.createElement('div');
    modeRow.className = 'visual-theme-row';

    const modeLabel = document.createElement('span');
    modeLabel.className = 'visual-slider-label';
    modeLabel.textContent = 'Mode';
    modeRow.appendChild(modeLabel);

    this.modeSelect = document.createElement('select');
    this.modeSelect.className = 'editor-select';
    this.modeSelect.style.flex = '1';

    const MODE_FRIENDLY: Record<string, string> = {
      julia: 'Fractal', mandelbrot: 'Deep Zoom', 'domain-warp': 'Aurora',
      voronoi: 'Glass', 'flow-field': 'Wind', kaleidoscope: 'Mandala',
      'reaction-diffusion': 'Organic', constellation: 'Stars', 'eq-landscape': 'Mountains',
    };
    for (const mode of VISUALIZATION_MODES) {
      const opt = document.createElement('option');
      opt.value = mode;
      opt.textContent = MODE_FRIENDLY[mode] || mode;
      this.modeSelect.appendChild(opt);
    }

    this.modeSelect.addEventListener('change', () => {
      this.send({ type: 'set_visualization_mode', mode: this.modeSelect.value as VisualizationType });
    });
    modeRow.appendChild(this.modeSelect);

    body.appendChild(modeRow);

    // ── POST-PROCESSING ──
    body.appendChild(this.createSubheading('Post-Processing'));

    for (const cfg of POST_PROCESS_SLIDERS) {
      const { row, input, readout } = this.createSliderRow(cfg);
      if (cfg.tooltip) {
        const labelEl = row.querySelector('.visual-slider-label') as HTMLElement;
        if (labelEl) labelEl.title = cfg.tooltip;
      }
      input.addEventListener('input', () => {
        const value = parseFloat(input.value);
        readout.textContent = formatValue(value, cfg.step);
        deps.mapper.setPostProcessOverride(cfg.param as keyof import('../fractal/mapper').PostProcessOverrides, value);
        deps.onRenderIdle();
      });
      this.postSliders.set(cfg.param, { input, readout });
      body.appendChild(row);
    }

    // Reset button
    const resetBtn = document.createElement('button');
    resetBtn.className = 'editor-btn small';
    resetBtn.textContent = 'Reset to Auto';
    resetBtn.style.marginTop = '6px';
    resetBtn.style.marginBottom = '4px';
    resetBtn.addEventListener('click', () => {
      deps.mapper.clearPostProcessOverrides();
      for (const cfg of POST_PROCESS_SLIDERS) {
        const entry = this.postSliders.get(cfg.param);
        if (entry) {
          entry.input.value = String(cfg.defaultValue);
          entry.readout.textContent = formatValue(cfg.defaultValue, cfg.step);
        }
      }
      deps.onRenderIdle();
    });
    body.appendChild(resetBtn);

    // ── AUDIO REACTIVITY ──
    body.appendChild(this.createSubheading('Audio Reactivity'));
    const arSubtitle = document.createElement('div');
    arSubtitle.style.cssText = 'font-size: 9px; color: rgba(255,255,255,0.25); margin-bottom: 6px;';
    arSubtitle.textContent = 'How strongly visuals respond to the music';
    body.appendChild(arSubtitle);

    const arCfg: SliderConfig = {
      param: 'audioReactivity', label: 'Master', min: 0, max: 1, step: 0.01, defaultValue: 1.0,
    };
    const { row: arRow, input: arInput, readout: arReadout } = this.createSliderRow(arCfg);
    this.audioReactivityInput = arInput;
    this.audioReactivityReadout = arReadout;
    arInput.addEventListener('input', () => {
      const value = parseFloat(arInput.value);
      arReadout.textContent = formatValue(value, arCfg.step);
      deps.mapper.setAudioReactivityScale(value);
    });
    body.appendChild(arRow);

    // ── PARTICLES ──
    body.appendChild(this.createSubheading('Particles'));

    // Enabled toggle row
    const toggleRow = document.createElement('div');
    toggleRow.className = 'visual-slider-row';

    const toggleLabel = document.createElement('span');
    toggleLabel.className = 'visual-slider-label';
    toggleLabel.textContent = 'Enabled';
    toggleRow.appendChild(toggleLabel);

    this.particleToggle = document.createElement('div');
    this.particleToggle.className = 'visual-toggle-switch on';
    this.particleToggle.addEventListener('click', () => {
      const isOn = this.particleToggle.classList.contains('on');
      if (isOn) {
        this.particleToggle.classList.remove('on');
        deps.particleSystem.setEnabled(false);
      } else {
        this.particleToggle.classList.add('on');
        deps.particleSystem.setEnabled(true);
      }
      deps.onRenderIdle();
    });
    toggleRow.appendChild(this.particleToggle);

    body.appendChild(toggleRow);

    // Intensity slider
    const piCfg: SliderConfig = {
      param: 'particleIntensity', label: 'Intensity', min: 0, max: 2, step: 0.01, defaultValue: 1.0,
    };
    const { row: piRow, input: piInput, readout: piReadout } = this.createSliderRow(piCfg);
    this.particleIntensityInput = piInput;
    this.particleIntensityReadout = piReadout;
    piInput.addEventListener('input', () => {
      const value = parseFloat(piInput.value);
      piReadout.textContent = formatValue(value, piCfg.step);
      deps.particleSystem.setIntensity(value);
    });
    body.appendChild(piRow);

    // ── REVERB ──
    if (deps.onReverbPreset) {
      body.appendChild(this.createSubheading('Master Reverb'));

      const reverbRow = document.createElement('div');
      reverbRow.className = 'visual-theme-row';

      const reverbLabel = document.createElement('span');
      reverbLabel.className = 'visual-slider-label';
      reverbLabel.textContent = 'Preset';
      reverbRow.appendChild(reverbLabel);

      const reverbSelect = document.createElement('select');
      reverbSelect.className = 'editor-select';
      reverbSelect.style.flex = '1';

      const presets = [
        { value: 'algorithmic', label: 'Algorithmic (Default)' },
        { value: 'hall', label: 'Concert Hall' },
        { value: 'cathedral', label: 'Cathedral' },
        { value: 'plate', label: 'Plate' },
        { value: 'room', label: 'Small Room' },
      ];
      for (const p of presets) {
        const opt = document.createElement('option');
        opt.value = p.value;
        opt.textContent = p.label;
        reverbSelect.appendChild(opt);
      }

      // Set initial value
      if (deps.getReverbPreset) {
        reverbSelect.value = deps.getReverbPreset();
      }

      reverbSelect.addEventListener('change', () => {
        deps.onReverbPreset!(reverbSelect.value);
      });
      reverbRow.appendChild(reverbSelect);

      body.appendChild(reverbRow);
    }

    this.panelEl.appendChild(body);
    container.appendChild(this.panelEl);
  }

  collapse(): void { this.panelEl.classList.add('collapsed'); }
  expand(): void { this.panelEl.classList.remove('collapsed'); }
  toggle(): void { this.panelEl.classList.toggle('collapsed'); }

  updateTheme(themeId: string): void {
    if (document.activeElement === this.themeSelect) return;
    if (themeId && VISUAL_THEMES.has(themeId)) {
      this.themeSelect.value = themeId;
    } else {
      this.themeSelect.value = 'auto';
    }
    this.updateSwatchFromSelect();
  }

  updateMode(mode: VisualizationType): void {
    if (document.activeElement === this.modeSelect) return;
    this.modeSelect.value = mode;
  }

  private updateSwatchFromSelect(): void {
    const val = this.themeSelect.value;
    if (val === 'auto') {
      this.themeSwatchEl.style.background = 'rgba(128,128,128,0.3)';
    } else {
      this.themeSwatchEl.style.background = makeSwatchGradient(val);
    }
  }

  private createSubheading(text: string): HTMLElement {
    const el = document.createElement('div');
    el.className = 'visual-subheading';
    el.textContent = text;
    return el;
  }

  private createSliderRow(cfg: SliderConfig): { row: HTMLElement; input: HTMLInputElement; readout: HTMLElement } {
    const row = document.createElement('div');
    row.className = 'visual-slider-row';

    const label = document.createElement('span');
    label.className = 'visual-slider-label';
    label.textContent = cfg.label;
    row.appendChild(label);

    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'visual-slider';
    input.min = String(cfg.min);
    input.max = String(cfg.max);
    input.step = String(cfg.step);
    input.value = String(cfg.defaultValue);
    attachSliderFill(input);
    row.appendChild(input);

    const readout = document.createElement('span');
    readout.className = 'visual-slider-value';
    readout.textContent = formatValue(cfg.defaultValue, cfg.step);
    row.appendChild(readout);

    return { row, input, readout };
  }
}
