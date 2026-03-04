import { VISUAL_THEMES } from '@midi-fractal/shared';
import type { VisualizationType } from '../types';
import type { MoodPreset, BeatFxMode } from '../fractal/mapper';
import { PaletteEditor } from './palette-editor';
import type { PaletteStop } from './palette-editor';
import { attachSliderFill } from './slider-fill';

type ThemeCallback = (themeId: string) => void;
type ModeCallback = (mode: VisualizationType) => void;
type MoodCallback = (preset: MoodPreset) => void;
type ReactivityCallback = (value: number) => void;

export interface VibePreset {
  id: string;
  label: string;
  emoji: string;
  theme: string;
  mode: VisualizationType;
  mood: MoodPreset;
  reactivity: number;
  particleIntensity: number;
  beatFxMode?: BeatFxMode;
}

type PaletteChangeCallback = (stops: PaletteStop[]) => void;
type SymmetryCallback = (mode: number, amount: number) => void;
type VibeCallback = (vibe: VibePreset) => void;
type BeatFxCallback = (mode: BeatFxMode) => void;

export const VIBE_PRESETS: VibePreset[] = [
  { id: 'club-night', label: 'Club Night', emoji: '\u{1F3B6}', theme: 'neon-electric', mode: 'flow-field', mood: 'intense', reactivity: 1.0, particleIntensity: 1.5, beatFxMode: 'shatter' },
  { id: 'deep-space', label: 'Deep Space', emoji: '\u{1F30C}', theme: 'cosmic', mode: 'julia', mood: 'cinematic', reactivity: 0.7, particleIntensity: 0.8, beatFxMode: 'pulse' },
  { id: 'campfire', label: 'Campfire', emoji: '\u{1F525}', theme: 'fire-forge', mode: 'domain-warp', mood: 'dreamy', reactivity: 0.5, particleIntensity: 1.0, beatFxMode: 'none' },
  { id: 'rainy-day', label: 'Rainy Day', emoji: '\u{1F327}\u{FE0F}', theme: 'ocean-deep', mode: 'reaction-diffusion', mood: 'dreamy', reactivity: 0.4, particleIntensity: 0.6, beatFxMode: 'none' },
  { id: 'sunrise', label: 'Sunrise', emoji: '\u{1F305}', theme: 'sunrise', mode: 'kaleidoscope', mood: 'clean', reactivity: 0.6, particleIntensity: 1.0, beatFxMode: 'none' },
  { id: 'fever-dream', label: 'Fever Dream', emoji: '\u{1F300}', theme: 'vapor-wave', mode: 'voronoi', mood: 'intense', reactivity: 1.0, particleIntensity: 1.8, beatFxMode: 'shatter' },
  { id: 'sacred', label: 'Sacred', emoji: '\u{1F549}\u{FE0F}', theme: 'aurora', mode: 'kaleidoscope', mood: 'cinematic', reactivity: 0.5, particleIntensity: 0.7, beatFxMode: 'pulse' },
  { id: 'neon-city', label: 'Neon City', emoji: '\u{1F307}', theme: 'hip-hop-gold', mode: 'flow-field', mood: 'reactive', reactivity: 0.9, particleIntensity: 1.3, beatFxMode: 'pulse' },
  { id: 'enchanted', label: 'Enchanted', emoji: '\u{2728}', theme: 'forest-night', mode: 'reaction-diffusion', mood: 'dreamy', reactivity: 0.6, particleIntensity: 1.0, beatFxMode: 'ripple' },
  { id: 'zen', label: 'Zen', emoji: '\u{1F9D8}', theme: 'earth-ambient', mode: 'domain-warp', mood: 'clean', reactivity: 0.3, particleIntensity: 0.4, beatFxMode: 'none' },
];

const MODES: { id: VisualizationType; label: string; description: string }[] = [
  { id: 'julia', label: 'Fractal', description: 'Swirling mathematical shapes' },
  { id: 'mandelbrot', label: 'Deep Zoom', description: 'Infinite fractal detail' },
  { id: 'domain-warp', label: 'Aurora', description: 'Flowing watercolor waves' },
  { id: 'voronoi', label: 'Glass', description: 'Stained glass cells' },
  { id: 'flow-field', label: 'Wind', description: 'Streaming light trails' },
  { id: 'kaleidoscope', label: 'Mandala', description: 'Radial symmetry mirror' },
  { id: 'reaction-diffusion', label: 'Organic', description: 'Living cell patterns' },
  { id: 'constellation', label: 'Stars', description: 'Starfield with nebulas' },
  { id: 'eq-landscape', label: 'Mountains', description: 'Audio-driven terrain' },
];

const MOOD_PRESETS: { id: MoodPreset; label: string; description: string }[] = [
  { id: 'clean', label: 'Clean', description: 'Minimal effects, crisp visuals' },
  { id: 'cinematic', label: 'Cinematic', description: 'Film-like bloom and vignette' },
  { id: 'dreamy', label: 'Dreamy', description: 'Heavy trails and soft glow' },
  { id: 'intense', label: 'Intense', description: 'High energy light effects' },
  { id: 'reactive', label: 'Reactive', description: 'Auto-driven by music energy' },
];

function colorToCSS(c: [number, number, number]): string {
  return `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;
}

function paletteToConicGradient(palette: { position: number; color: [number, number, number] }[]): string {
  const stops = palette.map(s => `${colorToCSS(s.color)} ${Math.round(s.position * 360)}deg`);
  return `conic-gradient(${stops.join(', ')})`;
}

export class VisualPanel {
  private panel: HTMLDivElement;
  private toggleBtn: HTMLButtonElement;
  private isOpen = false;

  private themeCallback: ThemeCallback | null = null;
  private modeCallback: ModeCallback | null = null;
  private moodCallback: MoodCallback | null = null;
  private reactivityCallback: ReactivityCallback | null = null;
  private vibeCallback: VibeCallback | null = null;
  private paletteCallback: PaletteChangeCallback | null = null;
  private symmetryCallback: SymmetryCallback | null = null;
  private beatFxCallback: BeatFxCallback | null = null;
  private paletteEditor!: PaletteEditor;

  private activeThemeId = 'auto';
  private activeModeId: VisualizationType = 'julia';
  private activeMoodId: MoodPreset = 'reactive';
  private activeVibeId: string | null = null;
  private activeBeatFxId: BeatFxMode = 'pulse';

  private themeSwatches: Map<string, HTMLButtonElement> = new Map();
  private modeBtns: Map<VisualizationType, HTMLButtonElement> = new Map();
  private moodBtns: Map<MoodPreset, HTMLButtonElement> = new Map();
  private vibeBtns: Map<string, HTMLButtonElement> = new Map();
  private beatFxBtns: Map<BeatFxMode, HTMLButtonElement> = new Map();
  private reactivitySlider!: HTMLInputElement;
  private reactivityReadout!: HTMLSpanElement;

  constructor() {
    this.injectStyles();
    PaletteEditor.injectStyles();

    // Toggle button — tab on left edge with icon + label
    this.toggleBtn = document.createElement('button');
    this.toggleBtn.id = 'visual-toggle';
    this.toggleBtn.title = 'Toggle Visual Controls';
    this.toggleBtn.setAttribute('aria-label', 'Toggle visual controls panel');
    this.toggleBtn.setAttribute('aria-expanded', 'false');
    // SVG eye icon + label
    const icon = document.createElement('span');
    icon.className = 'visual-toggle-icon';
    icon.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    this.toggleBtn.appendChild(icon);
    const label = document.createElement('span');
    label.className = 'visual-toggle-label';
    label.textContent = 'Visual';
    this.toggleBtn.appendChild(label);
    this.toggleBtn.addEventListener('click', () => this.toggle());
    document.body.appendChild(this.toggleBtn);

    // Panel
    this.panel = document.createElement('div');
    this.panel.id = 'visual-panel';
    this.panel.setAttribute('role', 'dialog');
    this.panel.setAttribute('aria-label', 'Visual controls');
    this.panel.setAttribute('aria-hidden', 'true');

    // Header
    const header = document.createElement('div');
    header.className = 'visual-header';
    header.textContent = 'Visuals';
    this.panel.appendChild(header);

    // Scrollable content
    const content = document.createElement('div');
    content.className = 'visual-content';

    content.appendChild(this.buildVibeSection());
    content.appendChild(this.buildThemeSection());
    content.appendChild(this.buildPaletteSection());
    content.appendChild(this.buildModeSection());
    content.appendChild(this.buildMoodSection());
    content.appendChild(this.buildBeatFxSection());
    content.appendChild(this.buildSymmetrySection());
    content.appendChild(this.buildReactivitySection());

    this.panel.appendChild(content);
    document.body.appendChild(this.panel);
  }

  // ── Section Builders ─────────────────────────────────────────

  private buildSectionTitle(text: string): HTMLDivElement {
    const title = document.createElement('div');
    title.className = 'visual-section-title';
    title.textContent = text;
    return title;
  }

  private buildVibeSection(): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Vibes'));

    const grid = document.createElement('div');
    grid.className = 'visual-vibe-grid';

    for (const vibe of VIBE_PRESETS) {
      const btn = document.createElement('button');
      btn.className = 'visual-vibe-tile';
      btn.title = vibe.label;

      const emoji = document.createElement('span');
      emoji.className = 'visual-vibe-emoji';
      emoji.textContent = vibe.emoji;
      btn.appendChild(emoji);

      const label = document.createElement('span');
      label.className = 'visual-vibe-label';
      label.textContent = vibe.label;
      btn.appendChild(label);

      btn.addEventListener('click', () => {
        this.setActiveVibe(vibe.id);
        // Update individual control states to reflect the vibe
        this.setActiveTheme(vibe.theme);
        this.setActiveMode(vibe.mode);
        this.setActiveMood(vibe.mood);
        this.setActiveBeatFx(vibe.beatFxMode ?? 'pulse');
        this.reactivitySlider.value = String(Math.round(vibe.reactivity * 100));
        this.reactivityReadout.textContent = `${Math.round(vibe.reactivity * 100)}%`;
        this.vibeCallback?.(vibe);
      });

      grid.appendChild(btn);
      this.vibeBtns.set(vibe.id, btn);
    }

    section.appendChild(grid);
    return section;
  }

  private setActiveVibe(vibeId: string | null): void {
    if (this.activeVibeId) {
      const oldBtn = this.vibeBtns.get(this.activeVibeId);
      if (oldBtn) oldBtn.classList.remove('visual-vibe-tile--active');
    }
    this.activeVibeId = vibeId;
    if (vibeId) {
      const newBtn = this.vibeBtns.get(vibeId);
      if (newBtn) newBtn.classList.add('visual-vibe-tile--active');
    }
  }

  private buildThemeSection(): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Theme'));

    const grid = document.createElement('div');
    grid.className = 'visual-theme-grid';

    // "Auto" swatch
    const autoBtn = document.createElement('button');
    autoBtn.className = 'visual-theme-swatch visual-theme-swatch--active';
    autoBtn.title = 'Auto';
    autoBtn.style.background = 'conic-gradient(from 0deg, #d4b24e, #3a7bd5, #b44aca, #d4b24e)';
    const autoLabel = document.createElement('span');
    autoLabel.className = 'visual-theme-auto-label';
    autoLabel.textContent = 'A';
    autoBtn.appendChild(autoLabel);
    autoBtn.addEventListener('click', () => {
      this.setActiveVibe(null);
      this.setActiveTheme('auto');
      this.themeCallback?.('auto');
    });
    grid.appendChild(autoBtn);
    this.themeSwatches.set('auto', autoBtn);

    // Theme swatches
    for (const [id, theme] of VISUAL_THEMES) {
      const wrapper = document.createElement('span');
      wrapper.className = 'visual-theme-swatch-wrapper';

      const btn = document.createElement('button');
      btn.className = 'visual-theme-swatch';
      btn.style.background = paletteToConicGradient(theme.palette);
      btn.addEventListener('click', () => {
        this.setActiveVibe(null);
        this.setActiveTheme(id);
        this.themeCallback?.(id);
      });

      // Tooltip with name + palette strip
      const tip = document.createElement('span');
      tip.className = 'visual-theme-tooltip';
      const tipName = document.createElement('span');
      tipName.className = 'visual-theme-tooltip-name';
      tipName.textContent = theme.name;
      tip.appendChild(tipName);
      const tipStrip = document.createElement('span');
      tipStrip.className = 'visual-theme-tooltip-strip';
      const colors = theme.palette.map(s => colorToCSS(s.color));
      tipStrip.style.background = `linear-gradient(to right, ${colors.join(', ')})`;
      tip.appendChild(tipStrip);

      wrapper.appendChild(btn);
      wrapper.appendChild(tip);
      grid.appendChild(wrapper);
      this.themeSwatches.set(id, btn);
    }

    section.appendChild(grid);
    return section;
  }

  private buildPaletteSection(): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Palette'));

    this.paletteEditor = new PaletteEditor(section);
    this.paletteEditor.onChange((stops) => {
      this.paletteCallback?.(stops);
    });

    return section;
  }

  private buildModeSection(): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Mode'));

    const row = document.createElement('div');
    row.className = 'visual-pill-row';

    for (const mode of MODES) {
      const btn = document.createElement('button');
      btn.className = 'visual-pill' + (mode.id === this.activeModeId ? ' visual-pill--active' : '');
      btn.textContent = mode.label;
      btn.title = mode.description;
      btn.addEventListener('click', () => {
        this.setActiveVibe(null);
        this.setActiveMode(mode.id);
        this.modeCallback?.(mode.id);
      });
      row.appendChild(btn);
      this.modeBtns.set(mode.id, btn);
    }

    section.appendChild(row);
    return section;
  }

  private buildMoodSection(): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Mood'));

    const row = document.createElement('div');
    row.className = 'visual-pill-row';

    for (const mood of MOOD_PRESETS) {
      const btn = document.createElement('button');
      btn.className = 'visual-pill visual-pill--mood' + (mood.id === this.activeMoodId ? ' visual-pill--mood-active' : '');
      btn.textContent = mood.label;
      btn.title = mood.description;
      btn.addEventListener('click', () => {
        this.setActiveVibe(null);
        this.setActiveMood(mood.id);
        this.moodCallback?.(mood.id);
        // Mood presets have default beat FX — sync the UI
        const moodBeatFx: Record<MoodPreset, BeatFxMode> = {
          clean: 'none', cinematic: 'pulse', dreamy: 'none', intense: 'shatter', reactive: 'pulse',
        };
        this.setActiveBeatFx(moodBeatFx[mood.id]);
      });
      row.appendChild(btn);
      this.moodBtns.set(mood.id, btn);
    }

    section.appendChild(row);
    return section;
  }

  private buildBeatFxSection(): HTMLDivElement {
    const BEAT_FX_MODES: { id: BeatFxMode; label: string; description: string }[] = [
      { id: 'none', label: 'None', description: 'No beat visual effects' },
      { id: 'pulse', label: 'Pulse', description: 'Subtle brightness flash on beats' },
      { id: 'ripple', label: 'Ripple', description: 'Concentric wave on beats' },
      { id: 'shatter', label: 'Shatter', description: 'Voronoi shard fragmentation on beats' },
    ];

    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Beat FX'));

    const row = document.createElement('div');
    row.className = 'visual-pill-row';

    for (const fx of BEAT_FX_MODES) {
      const btn = document.createElement('button');
      btn.className = 'visual-pill' + (fx.id === this.activeBeatFxId ? ' visual-pill--active' : '');
      btn.textContent = fx.label;
      btn.title = fx.description;
      btn.addEventListener('click', () => {
        this.setActiveVibe(null);
        this.setActiveBeatFx(fx.id);
        this.beatFxCallback?.(fx.id);
      });
      row.appendChild(btn);
      this.beatFxBtns.set(fx.id, btn);
    }

    section.appendChild(row);
    return section;
  }

  private setActiveBeatFx(mode: BeatFxMode): void {
    const oldBtn = this.beatFxBtns.get(this.activeBeatFxId);
    if (oldBtn) oldBtn.classList.remove('visual-pill--active');
    this.activeBeatFxId = mode;
    const newBtn = this.beatFxBtns.get(mode);
    if (newBtn) newBtn.classList.add('visual-pill--active');
  }

  private buildSymmetrySection(): HTMLDivElement {
    const SYMMETRY_MODES = [
      { id: 0, label: 'Off' },
      { id: 1, label: 'H-Mirror' },
      { id: 2, label: 'V-Mirror' },
      { id: 3, label: 'Radial 4' },
      { id: 4, label: 'Radial 6' },
      { id: 5, label: 'Radial 8' },
    ];

    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Symmetry'));

    const row = document.createElement('div');
    row.className = 'visual-pill-row';

    let activeMode = 0;
    let activeAmount = 1.0;
    const btns = new Map<number, HTMLButtonElement>();

    for (const mode of SYMMETRY_MODES) {
      const btn = document.createElement('button');
      btn.className = 'visual-pill' + (mode.id === 0 ? ' visual-pill--active' : '');
      btn.textContent = mode.label;
      btn.addEventListener('click', () => {
        const oldBtn = btns.get(activeMode);
        if (oldBtn) oldBtn.classList.remove('visual-pill--active');
        activeMode = mode.id;
        btn.classList.add('visual-pill--active');
        this.symmetryCallback?.(activeMode, activeAmount);
      });
      row.appendChild(btn);
      btns.set(mode.id, btn);
    }

    section.appendChild(row);

    // Amount slider
    const sliderRow = document.createElement('div');
    sliderRow.className = 'visual-slider-row';
    sliderRow.style.marginTop = '6px';

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'visual-slider';
    slider.min = '0';
    slider.max = '100';
    slider.step = '1';
    slider.value = '100';

    const readout = document.createElement('span');
    readout.className = 'visual-slider-readout';
    readout.textContent = '100%';

    slider.addEventListener('input', () => {
      activeAmount = parseInt(slider.value, 10) / 100;
      readout.textContent = `${Math.round(activeAmount * 100)}%`;
      this.symmetryCallback?.(activeMode, activeAmount);
    });

    attachSliderFill(slider);
    sliderRow.appendChild(slider);
    sliderRow.appendChild(readout);
    section.appendChild(sliderRow);

    return section;
  }

  private buildReactivitySection(): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Audio Reactivity'));

    const subtitle = document.createElement('div');
    subtitle.style.cssText = 'font-size: 10px; color: rgba(255,255,255,0.3); margin-bottom: 6px;';
    subtitle.textContent = 'How strongly visuals respond to the music';
    section.appendChild(subtitle);

    const row = document.createElement('div');
    row.className = 'visual-slider-row';

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'visual-slider';
    slider.min = '0';
    slider.max = '100';
    slider.step = '1';
    slider.value = '100';
    this.reactivitySlider = slider;

    const readout = document.createElement('span');
    readout.className = 'visual-slider-readout';
    readout.textContent = '100%';
    this.reactivityReadout = readout;

    slider.addEventListener('input', () => {
      const val = parseInt(slider.value, 10);
      readout.textContent = `${val}%`;
      this.reactivityCallback?.(val / 100);
    });

    attachSliderFill(slider);
    row.appendChild(slider);
    row.appendChild(readout);
    section.appendChild(row);
    return section;
  }

  // ── State Updates ────────────────────────────────────────────

  private setActiveTheme(themeId: string): void {
    // Remove old active
    const oldBtn = this.themeSwatches.get(this.activeThemeId);
    if (oldBtn) oldBtn.classList.remove('visual-theme-swatch--active');
    // Set new active
    this.activeThemeId = themeId;
    const newBtn = this.themeSwatches.get(themeId);
    if (newBtn) newBtn.classList.add('visual-theme-swatch--active');
  }

  private setActiveMode(mode: VisualizationType): void {
    const oldBtn = this.modeBtns.get(this.activeModeId);
    if (oldBtn) oldBtn.classList.remove('visual-pill--active');
    this.activeModeId = mode;
    const newBtn = this.modeBtns.get(mode);
    if (newBtn) newBtn.classList.add('visual-pill--active');
  }

  private setActiveMood(preset: MoodPreset): void {
    const oldBtn = this.moodBtns.get(this.activeMoodId);
    if (oldBtn) oldBtn.classList.remove('visual-pill--mood-active');
    this.activeMoodId = preset;
    const newBtn = this.moodBtns.get(preset);
    if (newBtn) newBtn.classList.add('visual-pill--mood-active');
  }

  // ── Public API ───────────────────────────────────────────────

  destroy(): void {
    this.panel.remove();
    this.toggleBtn.remove();
    this.themeSwatches.clear();
    this.modeBtns.clear();
    this.moodBtns.clear();
    this.vibeBtns.clear();
    this.beatFxBtns.clear();
    this.themeCallback = null;
    this.modeCallback = null;
    this.moodCallback = null;
    this.reactivityCallback = null;
    this.vibeCallback = null;
    this.paletteCallback = null;
    this.symmetryCallback = null;
    this.beatFxCallback = null;
    const style = document.getElementById('midi-fractal-visual-panel-style');
    if (style) style.remove();
  }

  onThemeChange(cb: ThemeCallback): void {
    this.themeCallback = cb;
  }

  onModeChange(cb: ModeCallback): void {
    this.modeCallback = cb;
  }

  onMoodPresetChange(cb: MoodCallback): void {
    this.moodCallback = cb;
  }

  onReactivityChange(cb: ReactivityCallback): void {
    this.reactivityCallback = cb;
  }

  onVibeChange(cb: VibeCallback): void {
    this.vibeCallback = cb;
  }

  onPaletteChange(cb: PaletteChangeCallback): void {
    this.paletteCallback = cb;
  }

  onSymmetryChange(cb: SymmetryCallback): void {
    this.symmetryCallback = cb;
  }

  onBeatFxChange(cb: BeatFxCallback): void {
    this.beatFxCallback = cb;
  }

  /** Sync theme selection from server / external source */
  updateTheme(themeId: string): void {
    this.setActiveTheme(themeId);
  }

  /** Sync mode selection from server / external source */
  updateMode(mode: VisualizationType): void {
    this.setActiveMode(mode);
  }

  // ── Toggle ───────────────────────────────────────────────────

  private toggle(): void {
    this.isOpen = !this.isOpen;
    this.panel.classList.toggle('open', this.isOpen);
    this.toggleBtn.setAttribute('aria-expanded', String(this.isOpen));
    this.panel.setAttribute('aria-hidden', String(!this.isOpen));
  }

  /** Hide panel and toggle (for non-viewer pages) */
  hide(): void {
    if (this.isOpen) {
      this.isOpen = false;
      this.panel.classList.remove('open');
      this.toggleBtn.setAttribute('aria-expanded', 'false');
      this.panel.setAttribute('aria-hidden', 'true');
    }
    this.panel.style.display = 'none';
    this.toggleBtn.style.display = 'none';
  }

  /** Show panel toggle (restore visibility) */
  show(): void {
    this.panel.style.display = '';
    this.toggleBtn.style.display = '';
  }

  // ── Style Injection ──────────────────────────────────────────

  private injectStyles(): void {
    if (document.getElementById('midi-fractal-visual-panel-style')) return;
    const style = document.createElement('style');
    style.id = 'midi-fractal-visual-panel-style';
    style.textContent = `
      #visual-toggle {
        position: fixed;
        left: 0;
        top: 45%;
        transform: translateY(-50%);
        z-index: 11;
        width: 36px;
        height: 80px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(212, 178, 78, 0.15);
        border-left: none;
        border-radius: 0 8px 8px 0;
        color: rgba(212, 178, 78, 0.7);
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: width 0.2s, background 0.2s, color 0.2s, box-shadow 0.2s;
        padding: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 6px;
      }
      #visual-toggle:hover {
        width: 42px;
        background: rgba(5, 8, 16, 0.85);
        color: rgba(212, 178, 78, 0.95);
        box-shadow: 2px 0 16px rgba(212, 178, 78, 0.08);
      }
      .visual-toggle-icon {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .visual-toggle-icon svg {
        opacity: 0.65;
        transition: opacity 0.2s;
      }
      #visual-toggle:hover .visual-toggle-icon svg {
        opacity: 1;
      }
      .visual-toggle-label {
        font-size: 0.55rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        font-weight: 500;
      }
      @media (max-width: 768px) {
        .visual-toggle-label {
          display: none;
        }
        #visual-toggle {
          height: 64px;
        }
      }

      #visual-panel {
        position: fixed;
        left: 0;
        top: 0;
        width: 260px;
        height: 100%;
        z-index: 10;
        background: rgba(5, 8, 16, 0.6);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border-right: 1px solid rgba(212, 178, 78, 0.15);
        box-shadow: 4px 0 40px rgba(26, 58, 138, 0.15), inset -1px 0 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.7);
        transform: translateX(-100%);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      #visual-panel.open {
        transform: translateX(0);
      }

      .visual-header {
        padding: 20px 20px 12px;
        font-size: 1.1rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.8);
        border-bottom: 1px solid rgba(212, 178, 78, 0.1);
        flex-shrink: 0;
      }

      .visual-content {
        flex: 1;
        overflow-y: auto;
        padding: 4px 0 16px;
      }

      .visual-section {
        padding: 14px 16px 10px;
        border-bottom: 1px solid rgba(212, 178, 78, 0.06);
      }

      .visual-section:last-child {
        border-bottom: none;
      }

      .visual-section-title {
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.75);
        margin-bottom: 8px;
        padding-bottom: 4px;
        border-bottom: 1px solid rgba(212, 178, 78, 0.1);
      }

      /* ── Vibe Tiles ─────────────────────────────── */

      .visual-vibe-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 5px;
      }

      .visual-vibe-tile {
        position: relative;
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 9px 10px;
        border-radius: 8px;
        border: 1px solid rgba(212, 178, 78, 0.1);
        background: linear-gradient(135deg, rgba(10, 14, 31, 0.5) 0%, rgba(16, 20, 42, 0.3) 100%);
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        text-align: left;
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Cormorant Garamond', serif;
        overflow: hidden;
      }
      /* Subtle top edge shimmer line */
      .visual-vibe-tile::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(212, 178, 78, 0.18), transparent);
        transition: opacity 0.3s;
        opacity: 0;
      }
      .visual-vibe-tile:hover::before {
        opacity: 1;
      }
      .visual-vibe-tile:hover {
        border-color: rgba(212, 178, 78, 0.25);
        background: linear-gradient(135deg, rgba(212, 178, 78, 0.06) 0%, rgba(10, 14, 31, 0.5) 100%);
        color: rgba(255, 255, 255, 0.85);
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
        transform: translateY(-1px);
      }
      .visual-vibe-tile--active {
        border-color: rgba(212, 178, 78, 0.6);
        background: linear-gradient(135deg, rgba(212, 178, 78, 0.12) 0%, rgba(26, 58, 138, 0.08) 100%);
        color: rgba(212, 178, 78, 0.95);
        box-shadow: 0 0 16px rgba(212, 178, 78, 0.12), 0 2px 8px rgba(0, 0, 0, 0.3);
      }
      .visual-vibe-tile--active::before {
        opacity: 1;
        background: linear-gradient(90deg, transparent, rgba(212, 178, 78, 0.4), transparent);
      }
      .visual-vibe-tile:active {
        transform: scale(0.97);
        transition-duration: 0.1s;
      }
      .visual-vibe-emoji {
        font-size: 15px;
        line-height: 1;
        flex-shrink: 0;
        filter: grayscale(0.3);
        transition: filter 0.3s;
      }
      .visual-vibe-tile:hover .visual-vibe-emoji,
      .visual-vibe-tile--active .visual-vibe-emoji {
        filter: grayscale(0);
      }
      .visual-vibe-label {
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* ── Theme Swatches ─────────────────────────── */

      .visual-theme-grid {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .visual-theme-swatch {
        width: 28px;
        height: 28px;
        border-radius: 50%;
        border: 2px solid transparent;
        cursor: pointer;
        padding: 0;
        position: relative;
        transition: border-color 0.2s, transform 0.15s;
        flex-shrink: 0;
      }
      .visual-theme-swatch-wrapper {
        position: relative;
        display: inline-block;
      }
      .visual-theme-swatch:hover {
        transform: scale(1.25);
        border-color: rgba(212, 178, 78, 0.55);
      }
      .visual-theme-swatch--active {
        border-color: rgba(212, 178, 78, 0.88);
      }
      .visual-theme-tooltip {
        position: absolute;
        bottom: calc(100% + 8px);
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 4px;
        padding: 6px 10px;
        background: rgba(5, 8, 16, 0.92);
        border: 1px solid rgba(212, 178, 78, 0.2);
        border-radius: 6px;
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.2s;
        z-index: 120;
        white-space: nowrap;
      }
      .visual-theme-swatch-wrapper:hover .visual-theme-tooltip {
        opacity: 1;
      }
      .visual-theme-tooltip-name {
        font-size: 10px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.88);
      }
      .visual-theme-tooltip-strip {
        width: 120px;
        height: 6px;
        border-radius: 3px;
      }
      .visual-theme-auto-label {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.9);
        text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
        pointer-events: none;
      }

      /* ── Pill Buttons (Modes & Moods) ───────────── */

      .visual-pill-row {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
      }

      .visual-pill {
        padding: 4px 9px;
        border-radius: 12px;
        border: 1px solid rgba(212, 178, 78, 0.18);
        background: transparent;
        color: rgba(255, 255, 255, 0.55);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.72rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
      }
      .visual-pill:hover {
        border-color: rgba(212, 178, 78, 0.55);
        color: rgba(255, 255, 255, 0.8);
      }
      .visual-pill--active {
        background: rgba(212, 178, 78, 0.18);
        border-color: rgba(212, 178, 78, 0.65);
        color: rgba(212, 178, 78, 0.95);
      }

      /* Mood-specific glow for active state */
      .visual-pill--mood-active {
        background: rgba(212, 178, 78, 0.18);
        border-color: rgba(212, 178, 78, 0.65);
        color: rgba(212, 178, 78, 0.95);
        box-shadow: 0 0 8px rgba(212, 178, 78, 0.25);
      }

      /* ── Reactivity Slider ──────────────────────── */

      .visual-slider-row {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .visual-slider {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .visual-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(212, 178, 78, 0.8);
        cursor: pointer;
        transition: background 0.2s;
      }
      .visual-slider::-webkit-slider-thumb:hover {
        background: rgba(212, 178, 78, 1);
      }
      .visual-slider::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(212, 178, 78, 0.8);
        border: none;
        cursor: pointer;
      }
      .visual-slider::-moz-range-track {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        border: none;
      }

      .visual-slider-readout {
        font-size: 0.75rem;
        color: rgba(212, 178, 78, 0.8);
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(style);
  }
}
