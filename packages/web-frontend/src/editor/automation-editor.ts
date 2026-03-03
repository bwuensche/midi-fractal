import { evaluateAutomation } from '@midi-fractal/shared';
import type { AutomatableParam, AutomationPoint, AutomationLane, InterpolationMode } from '../types';

/** Parameter display info: label, min, max, unit, default */
const PARAM_INFO: Record<AutomatableParam, { label: string; min: number; max: number; unit: string; default: number }> = {
  volume:          { label: 'Volume',       min: 0,  max: 1,     unit: '',    default: 0.8 },
  pan:             { label: 'Pan',          min: -1, max: 1,     unit: '',    default: 0 },
  filterCutoff:    { label: 'Filter',       min: 20, max: 20000, unit: 'Hz',  default: 20000 },
  filterResonance: { label: 'Resonance',    min: 0,  max: 20,    unit: '',    default: 1 },
  reverbWet:       { label: 'Reverb',       min: 0,  max: 1,     unit: '',    default: 0 },
  delayWet:        { label: 'Delay',        min: 0,  max: 1,     unit: '',    default: 0 },
  delayFeedback:   { label: 'Delay FB',     min: 0,  max: 0.95,  unit: '',    default: 0.3 },
  distortion:      { label: 'Distortion',   min: 0,  max: 1,     unit: '',    default: 0 },
  chorusWet:       { label: 'Chorus',       min: 0,  max: 1,     unit: '',    default: 0 },
  tempo:           { label: 'Tempo',        min: 20, max: 300,   unit: 'BPM', default: 120 },
};

const CURVE_CYCLE: InterpolationMode[] = ['linear', 'smooth', 'exponential', 'step'];
const CURVE_SYMBOLS: Record<InterpolationMode, string> = {
  linear: '\u2215', smooth: '\u223F', exponential: '\u2197', step: '\u2510',
};

const ACCENT = '#c4a441';
const ACCENT_DIM = 'rgba(196, 164, 65, 0.4)';
const BG = '#0d0d1a';
const GRID_LINE = 'rgba(255,255,255,0.06)';
const GRID_BAR = 'rgba(255,255,255,0.12)';
const POINT_RADIUS = 7;
const HIT_RADIUS = 14;

export class AutomationEditor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private container: HTMLElement;

  private trackId: string | null = null;
  private param: AutomatableParam = 'volume';
  private points: AutomationPoint[] = [];
  private playheadBeat = 0;

  private viewStart = 1;
  private viewEnd = 33; // 8 bars default
  private beatsPerBar = 4;

  private dragIndex = -1;
  private hoverIndex = -1;
  private isDragging = false;

  private changeCallback: ((points: AutomationPoint[]) => void) | null = null;

  // Bound handlers for cleanup
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseUp: (e: MouseEvent) => void;
  private boundDblClick: (e: MouseEvent) => void;
  private boundContextMenu: (e: MouseEvent) => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = 'width: 100%; height: 100%; display: block; cursor: crosshair;';
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;

    this.boundMouseDown = this.onMouseDown.bind(this);
    this.boundMouseMove = this.onMouseMove.bind(this);
    this.boundMouseUp = this.onMouseUp.bind(this);
    this.boundDblClick = this.onDblClick.bind(this);
    this.boundContextMenu = this.onContextMenu.bind(this);

    this.canvas.addEventListener('mousedown', this.boundMouseDown);
    this.canvas.addEventListener('mousemove', this.boundMouseMove);
    this.canvas.addEventListener('mouseup', this.boundMouseUp);
    this.canvas.addEventListener('dblclick', this.boundDblClick);
    this.canvas.addEventListener('contextmenu', this.boundContextMenu);

    this.resize();
    this.draw();
  }

  setLane(trackId: string | null, param: AutomatableParam, points: AutomationPoint[]): void {
    this.trackId = trackId;
    this.param = param;
    this.points = points.map(p => ({ ...p })); // deep copy
    this.points.sort((a, b) => a.beat - b.beat);
    this.draw();
  }

  setParam(param: AutomatableParam): void {
    this.param = param;
    this.draw();
  }

  setPlayhead(beat: number): void {
    this.playheadBeat = beat;
    this.draw();
  }

  setViewRange(startBeat: number, endBeat: number): void {
    this.viewStart = startBeat;
    this.viewEnd = endBeat;
    this.draw();
  }

  onChange(cb: (points: AutomationPoint[]) => void): void {
    this.changeCallback = cb;
  }

  resize(): void {
    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  private get w(): number { return this.canvas.width / (Math.min(window.devicePixelRatio || 1, 2)); }
  private get h(): number { return this.canvas.height / (Math.min(window.devicePixelRatio || 1, 2)); }

  private get info() { return PARAM_INFO[this.param]; }

  // Convert beat → x pixel
  private beatToX(beat: number): number {
    return ((beat - this.viewStart) / (this.viewEnd - this.viewStart)) * this.w;
  }

  // Convert value → y pixel (top = max, bottom = min)
  private valueToY(value: number): number {
    const { min, max } = this.info;
    const t = (value - min) / (max - min);
    const padTop = 24;
    const padBottom = 20;
    return padTop + (1 - t) * (this.h - padTop - padBottom);
  }

  // Convert x pixel → beat
  private xToBeat(x: number): number {
    return this.viewStart + (x / this.w) * (this.viewEnd - this.viewStart);
  }

  // Convert y pixel → value
  private yToValue(y: number): number {
    const { min, max } = this.info;
    const padTop = 24;
    const padBottom = 20;
    const t = 1 - (y - padTop) / (this.h - padTop - padBottom);
    return min + Math.max(0, Math.min(1, t)) * (max - min);
  }

  private findPointAt(x: number, y: number): number {
    for (let i = 0; i < this.points.length; i++) {
      const px = this.beatToX(this.points[i].beat);
      const py = this.valueToY(this.points[i].value);
      const dx = x - px;
      const dy = y - py;
      if (dx * dx + dy * dy < HIT_RADIUS * HIT_RADIUS) return i;
    }
    return -1;
  }

  private onMouseDown(e: MouseEvent): void {
    if (e.button !== 0) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const idx = this.findPointAt(x, y);
    if (idx >= 0) {
      this.dragIndex = idx;
      this.isDragging = true;
      this.canvas.style.cursor = 'grabbing';
    } else {
      // Add new point
      const beat = Math.max(0, Math.round(this.xToBeat(x) * 4) / 4); // snap to 16th
      const value = this.yToValue(y);
      const clampedValue = Math.max(this.info.min, Math.min(this.info.max, value));
      this.points.push({ beat, value: clampedValue, curve: 'linear' as InterpolationMode });
      this.points.sort((a, b) => a.beat - b.beat);
      this.emitChange();
      this.draw();
    }
  }

  private onMouseMove(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (this.isDragging && this.dragIndex >= 0) {
      const beat = Math.max(0, Math.round(this.xToBeat(x) * 4) / 4);
      const value = this.yToValue(y);
      const clampedValue = Math.max(this.info.min, Math.min(this.info.max, value));
      this.points[this.dragIndex] = { ...this.points[this.dragIndex], beat, value: clampedValue };
      this.points.sort((a, b) => a.beat - b.beat);
      // Track the dragged point after sort
      this.dragIndex = this.points.findIndex(p => p.beat === beat && p.value === clampedValue);
      this.draw();
    } else {
      const idx = this.findPointAt(x, y);
      if (idx !== this.hoverIndex) {
        this.hoverIndex = idx;
        this.canvas.style.cursor = idx >= 0 ? 'grab' : 'crosshair';
        this.draw();
      }
    }
  }

  private onMouseUp(_e: MouseEvent): void {
    if (this.isDragging) {
      this.isDragging = false;
      this.canvas.style.cursor = 'crosshair';
      this.emitChange();
      this.draw();
    }
    this.dragIndex = -1;
  }

  private onDblClick(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const idx = this.findPointAt(x, y);
    if (idx >= 0) {
      this.points.splice(idx, 1);
      this.hoverIndex = -1;
      this.emitChange();
      this.draw();
    }
  }

  private onContextMenu(e: MouseEvent): void {
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const idx = this.findPointAt(x, y);
    if (idx >= 0) {
      const current = this.points[idx].curve;
      const nextIdx = (CURVE_CYCLE.indexOf(current) + 1) % CURVE_CYCLE.length;
      this.points[idx] = { ...this.points[idx], curve: CURVE_CYCLE[nextIdx] };
      this.emitChange();
      this.draw();
    }
  }

  private emitChange(): void {
    this.changeCallback?.(this.points.map(p => ({ ...p })));
  }

  private formatValue(value: number): string {
    const { unit } = this.info;
    if (this.param === 'filterCutoff') return `${Math.round(value)} ${unit}`;
    if (this.param === 'tempo') return `${Math.round(value)} ${unit}`;
    if (this.param === 'pan') return value.toFixed(2);
    if (this.param === 'filterResonance') return value.toFixed(1);
    return value.toFixed(2);
  }

  draw(): void {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;

    // Background
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    // Grid lines
    const beatsVisible = this.viewEnd - this.viewStart;
    for (let beat = Math.ceil(this.viewStart); beat <= Math.floor(this.viewEnd); beat++) {
      const x = this.beatToX(beat);
      const isBar = (beat - 1) % this.beatsPerBar === 0;
      ctx.strokeStyle = isBar ? GRID_BAR : GRID_LINE;
      ctx.lineWidth = isBar ? 1 : 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();

      // Bar number labels
      if (isBar && beatsVisible < 80) {
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.floor((beat - 1) / this.beatsPerBar) + 1}`, x, h - 4);
      }
    }

    // Value axis labels
    const { min, max, label } = this.info;
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${label}`, 4, 14);
    ctx.textAlign = 'right';
    ctx.fillText(this.formatValue(max), w - 4, 14);
    ctx.fillText(this.formatValue(min), w - 4, h - 8);

    // Horizontal guide lines (25%, 50%, 75%)
    for (const frac of [0.25, 0.5, 0.75]) {
      const val = min + frac * (max - min);
      const y = this.valueToY(val);
      ctx.strokeStyle = GRID_LINE;
      ctx.lineWidth = 0.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw interpolated curve
    if (this.points.length > 0) {
      const lane: AutomationLane = {
        id: 'temp',
        trackId: this.trackId ?? '',
        param: this.param,
        points: this.points,
      };

      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 2;
      ctx.beginPath();

      const step = (this.viewEnd - this.viewStart) / w; // 1 pixel per step
      let started = false;

      for (let px = 0; px < w; px++) {
        const beat = this.viewStart + px * step;
        const val = evaluateAutomation(lane, beat);
        if (val === undefined) continue;

        const x = px;
        const y = this.valueToY(val);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Fill under curve
      if (started) {
        ctx.lineTo(this.beatToX(this.points[this.points.length - 1].beat), this.valueToY(min));
        ctx.lineTo(this.beatToX(this.points[0].beat), this.valueToY(min));
        ctx.closePath();
        ctx.fillStyle = 'rgba(196, 164, 65, 0.08)';
        ctx.fill();
      }
    }

    // Draw points
    for (let i = 0; i < this.points.length; i++) {
      const p = this.points[i];
      const x = this.beatToX(p.beat);
      const y = this.valueToY(p.value);

      const isHovered = i === this.hoverIndex || i === this.dragIndex;

      // Point circle
      ctx.beginPath();
      ctx.arc(x, y, isHovered ? POINT_RADIUS + 2 : POINT_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = isHovered ? ACCENT : ACCENT_DIM;
      ctx.fill();
      ctx.strokeStyle = ACCENT;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Curve type indicator
      const sym = CURVE_SYMBOLS[p.curve];
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, x, y);
      ctx.textBaseline = 'alphabetic';

      // Tooltip on hover
      if (isHovered) {
        const text = `${this.formatValue(p.value)} @ beat ${p.beat.toFixed(2)} [${p.curve}]`;
        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        const tw = ctx.measureText(text).width + 12;
        const tx = Math.min(x - tw / 2, w - tw - 4);
        const ty = y - POINT_RADIUS - 22;
        ctx.fillRect(Math.max(4, tx), ty, tw, 18);
        ctx.fillStyle = '#fff';
        ctx.font = '11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(text, Math.max(4 + tw / 2, x), ty + 13);
      }
    }

    // Playhead
    if (this.playheadBeat >= this.viewStart && this.playheadBeat <= this.viewEnd) {
      const px = this.beatToX(this.playheadBeat);
      ctx.strokeStyle = 'rgba(255, 80, 80, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }

    // Empty state
    if (this.points.length === 0 && this.trackId) {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.font = '13px "Cormorant Garamond", serif';
      ctx.textAlign = 'center';
      ctx.fillText('Click to add automation points', w / 2, h / 2 - 8);
      ctx.font = '11px sans-serif';
      ctx.fillText('Double-click to delete \u00B7 Right-click to change curve', w / 2, h / 2 + 12);
    }
  }

  destroy(): void {
    this.canvas.removeEventListener('mousedown', this.boundMouseDown);
    this.canvas.removeEventListener('mousemove', this.boundMouseMove);
    this.canvas.removeEventListener('mouseup', this.boundMouseUp);
    this.canvas.removeEventListener('dblclick', this.boundDblClick);
    this.canvas.removeEventListener('contextmenu', this.boundContextMenu);
  }
}
