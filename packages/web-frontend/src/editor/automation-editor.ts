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

const TOOLBAR_HEIGHT = 28;

const MIN_VIEW_RANGE = 4;
const MAX_VIEW_RANGE = 256;
const ZOOM_FACTOR = 1.1;

export class AutomationEditor {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private container: HTMLElement;
  private toolbar: HTMLElement;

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
  private boundWheel: (e: WheelEvent) => void;
  private boundTouchStart: (e: TouchEvent) => void;
  private boundTouchMove: (e: TouchEvent) => void;
  private boundTouchEnd: (e: TouchEvent) => void;

  constructor(container: HTMLElement) {
    this.container = container;

    // Ensure container uses flex column layout for toolbar + canvas stacking
    this.container.style.display = 'flex';
    this.container.style.flexDirection = 'column';

    // --- Preset toolbar ---
    this.toolbar = document.createElement('div');
    this.toolbar.style.cssText = `display: flex; gap: 6px; padding: 4px 8px; background: rgba(10,14,31,0.7); border-bottom: 1px solid rgba(196,164,65,0.1); align-items: center; flex-shrink: 0; height: ${TOOLBAR_HEIGHT}px; box-sizing: border-box;`;

    const presetLabel = document.createElement('span');
    presetLabel.textContent = 'Presets:';
    presetLabel.style.cssText = 'font-size: 10px; color: rgba(196,164,65,0.5); font-family: sans-serif; white-space: nowrap;';
    this.toolbar.appendChild(presetLabel);

    const presetDefs: { label: string; generate: () => AutomationPoint[] }[] = [
      { label: 'Ramp \u2191', generate: () => this.generateRampUp() },
      { label: 'Ramp \u2193', generate: () => this.generateRampDown() },
      { label: '\u25B2 Triangle', generate: () => this.generateTriangle() },
      { label: 'S-Curve', generate: () => this.generateSCurve() },
      { label: '\u2AE8 Sawtooth', generate: () => this.generateSawtooth() },
    ];

    const btnBaseStyle = 'background: rgba(196,164,65,0.08); border: 1px solid rgba(196,164,65,0.15); color: rgba(196,164,65,0.6); border-radius: 4px; padding: 2px 8px; font-size: 10px; cursor: pointer; font-family: sans-serif;';
    const btnHoverStyle = 'background: rgba(196,164,65,0.2); color: rgba(196,164,65,0.9);';

    for (const preset of presetDefs) {
      const btn = document.createElement('button');
      btn.textContent = preset.label;
      btn.style.cssText = btnBaseStyle;
      btn.addEventListener('mouseenter', () => {
        btn.style.background = 'rgba(196,164,65,0.2)';
        btn.style.color = 'rgba(196,164,65,0.9)';
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.background = 'rgba(196,164,65,0.08)';
        btn.style.color = 'rgba(196,164,65,0.6)';
      });
      btn.addEventListener('click', () => {
        this.points = preset.generate();
        this.emitChange();
        this.draw();
      });
      this.toolbar.appendChild(btn);
    }

    this.container.appendChild(this.toolbar);

    // --- Canvas ---
    this.canvas = document.createElement('canvas');
    this.canvas.style.cssText = 'width: 100%; flex: 1; display: block; cursor: crosshair; min-height: 0;';
    this.container.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d')!;

    this.boundMouseDown = this.onMouseDown.bind(this);
    this.boundMouseMove = this.onMouseMove.bind(this);
    this.boundMouseUp = this.onMouseUp.bind(this);
    this.boundDblClick = this.onDblClick.bind(this);
    this.boundContextMenu = this.onContextMenu.bind(this);
    this.boundWheel = this.onWheel.bind(this);
    this.boundTouchStart = this.onTouchStart.bind(this);
    this.boundTouchMove = this.onTouchMove.bind(this);
    this.boundTouchEnd = this.onTouchEnd.bind(this);

    this.canvas.addEventListener('mousedown', this.boundMouseDown);
    this.canvas.addEventListener('mousemove', this.boundMouseMove);
    this.canvas.addEventListener('mouseup', this.boundMouseUp);
    this.canvas.addEventListener('dblclick', this.boundDblClick);
    this.canvas.addEventListener('contextmenu', this.boundContextMenu);
    this.canvas.addEventListener('wheel', this.boundWheel, { passive: false });
    this.canvas.addEventListener('touchstart', this.boundTouchStart, { passive: false });
    this.canvas.addEventListener('touchmove', this.boundTouchMove, { passive: false });
    this.canvas.addEventListener('touchend', this.boundTouchEnd);

    this.resize();
    this.draw();
  }

  // --- Preset generators ---

  private generateRampUp(): AutomationPoint[] {
    const { min, max } = this.info;
    return [
      { beat: this.viewStart, value: min, curve: 'linear' as InterpolationMode },
      { beat: this.viewEnd, value: max, curve: 'linear' as InterpolationMode },
    ];
  }

  private generateRampDown(): AutomationPoint[] {
    const { min, max } = this.info;
    return [
      { beat: this.viewStart, value: max, curve: 'linear' as InterpolationMode },
      { beat: this.viewEnd, value: min, curve: 'linear' as InterpolationMode },
    ];
  }

  private generateTriangle(): AutomationPoint[] {
    const { min, max } = this.info;
    const mid = (this.viewStart + this.viewEnd) / 2;
    return [
      { beat: this.viewStart, value: min, curve: 'linear' as InterpolationMode },
      { beat: mid, value: max, curve: 'linear' as InterpolationMode },
      { beat: this.viewEnd, value: min, curve: 'linear' as InterpolationMode },
    ];
  }

  private generateSCurve(): AutomationPoint[] {
    const { min, max } = this.info;
    return [
      { beat: this.viewStart, value: min, curve: 'smooth' as InterpolationMode },
      { beat: this.viewEnd, value: max, curve: 'smooth' as InterpolationMode },
    ];
  }

  private generateSawtooth(): AutomationPoint[] {
    const { min, max } = this.info;
    const range = this.viewEnd - this.viewStart;
    const teethCount = 4;
    const toothWidth = range / teethCount;
    const pts: AutomationPoint[] = [];
    for (let i = 0; i < teethCount; i++) {
      const start = this.viewStart + i * toothWidth;
      const end = start + toothWidth;
      pts.push({ beat: start, value: min, curve: 'linear' as InterpolationMode });
      // Just before the reset, push the max value
      pts.push({ beat: end - 0.01, value: max, curve: 'step' as InterpolationMode });
    }
    // Final point at min to close the last tooth
    pts.push({ beat: this.viewEnd, value: min, curve: 'linear' as InterpolationMode });
    return pts;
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
    const rect = this.canvas.getBoundingClientRect();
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

  // --- Scroll wheel zoom ---
  private onWheel(e: WheelEvent): void {
    e.preventDefault();

    const rect = this.canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const beatAtCursor = this.xToBeat(mouseX);

    const currentRange = this.viewEnd - this.viewStart;

    // Scroll up (negative deltaY) = zoom in, scroll down = zoom out
    const zoomIn = e.deltaY < 0;
    const factor = zoomIn ? (1 / ZOOM_FACTOR) : ZOOM_FACTOR;

    let newRange = currentRange * factor;
    newRange = Math.max(MIN_VIEW_RANGE, Math.min(MAX_VIEW_RANGE, newRange));

    // Keep the beat under the cursor stationary
    const cursorFraction = (beatAtCursor - this.viewStart) / currentRange;
    const newStart = beatAtCursor - cursorFraction * newRange;
    const newEnd = newStart + newRange;

    this.viewStart = newStart;
    this.viewEnd = newEnd;

    this.draw();
  }

  // --- Touch support ---
  private onTouchStart(e: TouchEvent): void {
    e.preventDefault();
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const idx = this.findPointAt(x, y);
    if (idx >= 0) {
      this.dragIndex = idx;
      this.isDragging = true;
    } else {
      const beat = Math.max(0, Math.round(this.xToBeat(x) * 4) / 4);
      const value = this.yToValue(y);
      const clampedValue = Math.max(this.info.min, Math.min(this.info.max, value));
      this.points.push({ beat, value: clampedValue, curve: 'linear' as InterpolationMode });
      this.points.sort((a, b) => a.beat - b.beat);
      this.emitChange();
      this.draw();
    }
  }

  private onTouchMove(e: TouchEvent): void {
    e.preventDefault();
    if (!this.isDragging || this.dragIndex < 0 || e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = this.canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;

    const beat = Math.max(0, Math.round(this.xToBeat(x) * 4) / 4);
    const value = this.yToValue(y);
    const clampedValue = Math.max(this.info.min, Math.min(this.info.max, value));
    this.points[this.dragIndex] = { ...this.points[this.dragIndex], beat, value: clampedValue };
    this.points.sort((a, b) => a.beat - b.beat);
    this.dragIndex = this.points.findIndex(p => p.beat === beat && p.value === clampedValue);
    this.draw();
  }

  private onTouchEnd(_e: TouchEvent): void {
    if (this.isDragging) {
      this.isDragging = false;
      this.emitChange();
      this.draw();
    }
    this.dragIndex = -1;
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

      // Build the curve path as an array of [x, y] for reuse
      const step = (this.viewEnd - this.viewStart) / w; // 1 pixel per step
      const curvePoints: [number, number][] = [];

      for (let px = 0; px < w; px++) {
        const beat = this.viewStart + px * step;
        const val = evaluateAutomation(lane, beat);
        if (val === undefined) continue;
        curvePoints.push([px, this.valueToY(val)]);
      }

      if (curvePoints.length > 0) {
        // --- Glow pass (soft wide stroke under the main curve) ---
        ctx.strokeStyle = 'rgba(196, 164, 65, 0.15)';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(curvePoints[0][0], curvePoints[0][1]);
        for (let i = 1; i < curvePoints.length; i++) {
          ctx.lineTo(curvePoints[i][0], curvePoints[i][1]);
        }
        ctx.stroke();

        // --- Main curve ---
        ctx.strokeStyle = ACCENT;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(curvePoints[0][0], curvePoints[0][1]);
        for (let i = 1; i < curvePoints.length; i++) {
          ctx.lineTo(curvePoints[i][0], curvePoints[i][1]);
        }
        ctx.stroke();

        // --- Gradient fill under curve ---
        const firstPt = curvePoints[0];
        const lastPt = curvePoints[curvePoints.length - 1];
        const bottomY = this.valueToY(min);

        // Create vertical gradient from curve area to bottom
        const gradientTopY = Math.min(...curvePoints.map(p => p[1]));
        const fillGradient = ctx.createLinearGradient(0, gradientTopY, 0, bottomY);
        fillGradient.addColorStop(0, 'rgba(196, 164, 65, 0.15)');
        fillGradient.addColorStop(1, 'rgba(196, 164, 65, 0.0)');

        ctx.beginPath();
        ctx.moveTo(firstPt[0], firstPt[1]);
        for (let i = 1; i < curvePoints.length; i++) {
          ctx.lineTo(curvePoints[i][0], curvePoints[i][1]);
        }
        ctx.lineTo(lastPt[0], bottomY);
        ctx.lineTo(firstPt[0], bottomY);
        ctx.closePath();
        ctx.fillStyle = fillGradient;
        ctx.fill();

        // --- Curve type indicators between consecutive points ---
        for (let i = 0; i < this.points.length - 1; i++) {
          const p0 = this.points[i];
          const p1 = this.points[i + 1];
          const midBeat = (p0.beat + p1.beat) / 2;
          const midX = this.beatToX(midBeat);
          // Evaluate actual curve value at midpoint for vertical position
          const midVal = evaluateAutomation(lane, midBeat);
          if (midVal === undefined) continue;
          const midY = this.valueToY(midVal);

          if (p0.curve === 'step') {
            // Draw a small right-angle symbol
            const sz = 4;
            ctx.strokeStyle = 'rgba(196, 164, 65, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(midX - sz, midY - sz);
            ctx.lineTo(midX - sz, midY + sz);
            ctx.lineTo(midX + sz, midY + sz);
            ctx.stroke();
          } else if (p0.curve === 'exponential') {
            // Draw segment in slightly brighter color (subtle highlight line)
            const segStartX = this.beatToX(p0.beat);
            const segEndX = this.beatToX(p1.beat);
            ctx.strokeStyle = 'rgba(196, 164, 65, 0.25)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            // Draw a short highlight in the middle portion of the segment
            const highlightStart = segStartX + (segEndX - segStartX) * 0.3;
            const highlightEnd = segStartX + (segEndX - segStartX) * 0.7;
            let firstInSegment = true;
            for (let px = Math.floor(highlightStart); px <= Math.ceil(highlightEnd); px++) {
              const beat = this.viewStart + px * step;
              const val = evaluateAutomation(lane, beat);
              if (val === undefined) continue;
              const y = this.valueToY(val);
              if (firstInSegment) {
                ctx.moveTo(px, y);
                firstInSegment = false;
              } else {
                ctx.lineTo(px, y);
              }
            }
            ctx.stroke();
          }
        }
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

      // Tooltip on hover (static)
      if (isHovered && !this.isDragging) {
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

    // Value readout during drag
    if (this.isDragging && this.dragIndex >= 0 && this.dragIndex < this.points.length) {
      const dp = this.points[this.dragIndex];
      const dx = this.beatToX(dp.beat);
      const dy = this.valueToY(dp.value);

      const valText = this.formatValue(dp.value);
      const beatText = `beat ${dp.beat.toFixed(2)}`;
      const dragLabel = `${valText}  ${beatText}`;

      ctx.font = '11px sans-serif';
      const labelWidth = ctx.measureText(dragLabel).width + 12;
      const labelHeight = 20;
      // Position above the point, offset up
      let labelX = dx - labelWidth / 2;
      let labelY = dy - POINT_RADIUS - 28;
      // Clamp to canvas bounds
      if (labelX < 4) labelX = 4;
      if (labelX + labelWidth > w - 4) labelX = w - 4 - labelWidth;
      if (labelY < 4) labelY = dy + POINT_RADIUS + 8; // flip below if too high

      ctx.fillStyle = 'rgba(196, 164, 65, 0.9)';
      ctx.beginPath();
      // Rounded rect
      const r = 4;
      ctx.moveTo(labelX + r, labelY);
      ctx.lineTo(labelX + labelWidth - r, labelY);
      ctx.arcTo(labelX + labelWidth, labelY, labelX + labelWidth, labelY + r, r);
      ctx.lineTo(labelX + labelWidth, labelY + labelHeight - r);
      ctx.arcTo(labelX + labelWidth, labelY + labelHeight, labelX + labelWidth - r, labelY + labelHeight, r);
      ctx.lineTo(labelX + r, labelY + labelHeight);
      ctx.arcTo(labelX, labelY + labelHeight, labelX, labelY + labelHeight - r, r);
      ctx.lineTo(labelX, labelY + r);
      ctx.arcTo(labelX, labelY, labelX + r, labelY, r);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#0d0d1a';
      ctx.textAlign = 'center';
      ctx.fillText(dragLabel, labelX + labelWidth / 2, labelY + 14);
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
    this.canvas.removeEventListener('wheel', this.boundWheel);
    this.canvas.removeEventListener('touchstart', this.boundTouchStart);
    this.canvas.removeEventListener('touchmove', this.boundTouchMove);
    this.canvas.removeEventListener('touchend', this.boundTouchEnd);

    // Clean up DOM
    if (this.toolbar.parentElement) {
      this.toolbar.parentElement.removeChild(this.toolbar);
    }
  }
}
