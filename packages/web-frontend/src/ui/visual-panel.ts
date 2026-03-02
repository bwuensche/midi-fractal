import { VISUAL_THEMES } from '@midi-fractal/shared';
import type { VisualizationType } from '../types';
import type { MoodPreset } from '../fractal/mapper';

type ThemeCallback = (themeId: string) => void;
type ModeCallback = (mode: VisualizationType) => void;
type MoodCallback = (preset: MoodPreset) => void;
type ReactivityCallback = (value: number) => void;

const MODES: { id: VisualizationType; label: string }[] = [
  { id: 'julia', label: 'Julia' },
  { id: 'mandelbrot', label: 'Mandel' },
  { id: 'domain-warp', label: 'Warp' },
  { id: 'voronoi', label: 'Voronoi' },
  { id: 'flow-field', label: 'Flow' },
  { id: 'kaleidoscope', label: 'Kaleid' },
  { id: 'reaction-diffusion', label: 'RD' },
];

const MOOD_PRESETS: { id: MoodPreset; label: string }[] = [
  { id: 'clean', label: 'Clean' },
  { id: 'cinematic', label: 'Cinematic' },
  { id: 'dreamy', label: 'Dreamy' },
  { id: 'intense', label: 'Intense' },
  { id: 'reactive', label: 'Reactive' },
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

  private themeCallbacks: ThemeCallback[] = [];
  private modeCallbacks: ModeCallback[] = [];
  private moodCallbacks: MoodCallback[] = [];
  private reactivityCallbacks: ReactivityCallback[] = [];

  private activeThemeId = 'auto';
  private activeModeId: VisualizationType = 'julia';
  private activeMoodId: MoodPreset = 'reactive';

  private themeSwatches: Map<string, HTMLButtonElement> = new Map();
  private modeBtns: Map<VisualizationType, HTMLButtonElement> = new Map();
  private moodBtns: Map<MoodPreset, HTMLButtonElement> = new Map();
  private reactivitySlider!: HTMLInputElement;
  private reactivityReadout!: HTMLSpanElement;

  constructor() {
    this.injectStyles();

    // Toggle button -- small tab on left edge
    this.toggleBtn = document.createElement('button');
    this.toggleBtn.id = 'visual-toggle';
    this.toggleBtn.innerHTML = '&#9671;'; // diamond
    this.toggleBtn.title = 'Toggle Visual Controls';
    this.toggleBtn.addEventListener('click', () => this.toggle());
    document.body.appendChild(this.toggleBtn);

    // Panel
    this.panel = document.createElement('div');
    this.panel.id = 'visual-panel';

    // Header
    const header = document.createElement('div');
    header.className = 'visual-header';
    header.textContent = 'Visuals';
    this.panel.appendChild(header);

    // Scrollable content
    const content = document.createElement('div');
    content.className = 'visual-content';

    content.appendChild(this.buildThemeSection());
    content.appendChild(this.buildModeSection());
    content.appendChild(this.buildMoodSection());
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
    autoBtn.style.background = 'conic-gradient(from 0deg, #c4a441, #3a7bd5, #b44aca, #c4a441)';
    const autoLabel = document.createElement('span');
    autoLabel.className = 'visual-theme-auto-label';
    autoLabel.textContent = 'A';
    autoBtn.appendChild(autoLabel);
    autoBtn.addEventListener('click', () => {
      this.setActiveTheme('auto');
      this.themeCallbacks.forEach(cb => cb('auto'));
    });
    grid.appendChild(autoBtn);
    this.themeSwatches.set('auto', autoBtn);

    // Theme swatches
    for (const [id, theme] of VISUAL_THEMES) {
      const btn = document.createElement('button');
      btn.className = 'visual-theme-swatch';
      btn.title = theme.name;
      btn.style.background = paletteToConicGradient(theme.palette);
      btn.addEventListener('click', () => {
        this.setActiveTheme(id);
        this.themeCallbacks.forEach(cb => cb(id));
      });
      grid.appendChild(btn);
      this.themeSwatches.set(id, btn);
    }

    section.appendChild(grid);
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
      btn.addEventListener('click', () => {
        this.setActiveMode(mode.id);
        this.modeCallbacks.forEach(cb => cb(mode.id));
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
      btn.addEventListener('click', () => {
        this.setActiveMood(mood.id);
        this.moodCallbacks.forEach(cb => cb(mood.id));
      });
      row.appendChild(btn);
      this.moodBtns.set(mood.id, btn);
    }

    section.appendChild(row);
    return section;
  }

  private buildReactivitySection(): HTMLDivElement {
    const section = document.createElement('div');
    section.className = 'visual-section';
    section.appendChild(this.buildSectionTitle('Audio Reactivity'));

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
      this.reactivityCallbacks.forEach(cb => cb(val / 100));
    });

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

  onThemeChange(cb: ThemeCallback): void {
    this.themeCallbacks.push(cb);
  }

  onModeChange(cb: ModeCallback): void {
    this.modeCallbacks.push(cb);
  }

  onMoodPresetChange(cb: MoodCallback): void {
    this.moodCallbacks.push(cb);
  }

  onReactivityChange(cb: ReactivityCallback): void {
    this.reactivityCallbacks.push(cb);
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
  }

  // ── Style Injection ──────────────────────────────────────────

  private injectStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      #visual-toggle {
        position: fixed;
        left: 0;
        top: 45%;
        transform: translateY(-50%);
        z-index: 11;
        width: 28px;
        height: 64px;
        background: rgba(5, 8, 16, 0.7);
        backdrop-filter: blur(20px);
        -webkit-backdrop-filter: blur(20px);
        border: 1px solid rgba(196, 164, 65, 0.12);
        border-left: none;
        border-radius: 0 8px 8px 0;
        color: rgba(196, 164, 65, 0.6);
        font-size: 14px;
        cursor: pointer;
        font-family: 'Cormorant Garamond', serif;
        transition: background 0.2s, color 0.2s;
        padding: 0;
        line-height: 64px;
        text-align: center;
      }
      #visual-toggle:hover {
        background: rgba(5, 8, 16, 0.85);
        color: rgba(196, 164, 65, 0.9);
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
        border-right: 1px solid rgba(196, 164, 65, 0.12);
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
        color: rgba(196, 164, 65, 0.7);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
        flex-shrink: 0;
      }

      .visual-content {
        flex: 1;
        overflow-y: auto;
        padding: 4px 0 16px;
      }

      .visual-section {
        padding: 12px 16px 8px;
      }

      .visual-section-title {
        font-size: 0.7rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.55);
        margin-bottom: 8px;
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
      .visual-theme-swatch:hover {
        transform: scale(1.15);
        border-color: rgba(196, 164, 65, 0.4);
      }
      .visual-theme-swatch--active {
        border-color: rgba(196, 164, 65, 0.8);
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
        border: 1px solid rgba(196, 164, 65, 0.15);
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
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(255, 255, 255, 0.8);
      }
      .visual-pill--active {
        background: rgba(196, 164, 65, 0.18);
        border-color: rgba(196, 164, 65, 0.5);
        color: rgba(196, 164, 65, 0.95);
      }

      /* Mood-specific glow for active state */
      .visual-pill--mood-active {
        background: rgba(196, 164, 65, 0.18);
        border-color: rgba(196, 164, 65, 0.5);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.25);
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
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
      }
      .visual-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .visual-slider::-moz-range-thumb {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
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
        color: rgba(196, 164, 65, 0.7);
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
    `;
    document.head.appendChild(style);
  }
}
