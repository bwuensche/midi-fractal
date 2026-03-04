import type { Track, InstrumentType } from '../types';

/** Instrument color palette (matches track-editor.ts INSTRUMENT_COLORS) */
const INSTRUMENT_COLORS: Record<InstrumentType, string> = {
  piano: '#d4b24e',
  strings: '#8b5cf6',
  bass: '#3b82f6',
  synth: '#06b6d4',
  drums: '#ef4444',
  organ: '#f59e0b',
  bells: '#a3e635',
  pluck: '#22d3ee',
  pad: '#a855f7',
  lead: '#facc15',
  brass: '#f97316',
  woodwind: '#34d399',
  marimba: '#fb923c',
  harp: '#e879f9',
  guitar: '#84cc16',
  sitar: '#d97706',
  kalimba: '#2dd4bf',
  cello: '#7c3aed',
  flute: '#67e8f9',
  choir: '#f9a8d4',
  subbass: '#4338ca',
  wobble: '#4ade80',
  timpani: '#d97706',
  tabla: '#fb923c',
  vibraphone: '#93c5fd',
  clavinet: '#fbbf24',
  harpsichord: '#a78bfa',
  steelpan: '#34d399',
  noise: '#6b7280',
  accordion: '#f87171',
  glockenspiel: '#bef264',
  rain: '#7dd3fc',
  wind: '#a5b4fc',
  ocean: '#67e8f9',
  musicbox: '#fcd34d',
  rhodes: '#fdba74',
  supersaw: '#c084fc',
  didgeridoo: '#a16207',
};

/** Maximum number of track rows displayed */
const MAX_ROWS = 8;

/** Default steps per bar (16th notes in 4/4) */
const DEFAULT_STEPS_PER_BAR = 16;

interface TrackInfo {
  id: string;
  name: string;
  instrument: InstrumentType;
  color: string;
}

type ToggleCallback = (trackIndex: number, step: number, active: boolean) => void;

/**
 * StepSequencer renders a pad grid for toggling steps.
 * Each row is a track, each column is a step within the loop range.
 */
export class StepSequencer {
  private container: HTMLElement;
  private gridContainer: HTMLElement;
  private gridEl: HTMLElement;
  private playheadLine: HTMLElement;
  private stepNumbersRow: HTMLElement;

  private tracks: TrackInfo[] = [];
  private stepsPerBar: number = DEFAULT_STEPS_PER_BAR;
  private bars: number = 2;

  /** grid[trackIndex][step] = active */
  private grid: boolean[][] = [];

  /** DOM references: padEls[trackIndex][step] */
  private padEls: HTMLElement[][] = [];

  private currentPlayheadStep: number = -1;
  private toggleCallbacks: ToggleCallback[] = [];

  // Drag-to-paint state
  private isPainting = false;
  private paintMode = false; // true = painting ON, false = painting OFF

  // Mute/Solo state
  private muteState: boolean[] = [];
  private soloState: boolean[] = [];
  private muteCallbacks: ((trackIndex: number, muted: boolean) => void)[] = [];
  private soloCallbacks: ((trackIndex: number, soloed: boolean) => void)[] = [];

  // Document-level mouseup handler for drag-to-paint
  private boundDocMouseUp = () => { this.isPainting = false; };

  /** Called when there are no tracks to display (empty state). */
  onEmptyState: (() => void) | null = null;

  constructor(container: HTMLElement) {
    this.container = container;

    // Step numbers row
    this.stepNumbersRow = document.createElement('div');
    this.stepNumbersRow.className = 'seq-step-numbers';
    this.container.appendChild(this.stepNumbersRow);

    // Grid scroll container (for horizontal overflow when many bars)
    this.gridContainer = document.createElement('div');
    this.gridContainer.className = 'seq-grid-container';
    this.gridContainer.style.position = 'relative';

    this.gridEl = document.createElement('div');
    this.gridEl.className = 'seq-grid';
    this.gridContainer.appendChild(this.gridEl);

    // Playhead line (vertical)
    this.playheadLine = document.createElement('div');
    this.playheadLine.className = 'seq-playhead-line';
    this.playheadLine.style.display = 'none';
    this.gridContainer.appendChild(this.playheadLine);

    this.container.appendChild(this.gridContainer);

    // Document-level mouseup to stop drag-to-paint
    document.addEventListener('mouseup', this.boundDocMouseUp);
  }

  /** Set or update the track list (up to MAX_ROWS). */
  setTracks(tracks: Track[]): void {
    this.tracks = tracks.slice(0, MAX_ROWS).map(t => ({
      id: t.id,
      name: t.name,
      instrument: t.instrument,
      color: INSTRUMENT_COLORS[t.instrument] ?? '#d4b24e',
    }));
    this.rebuildGrid();
  }

  /** Set steps-per-bar resolution (typically 16 for 16th notes in 4/4). */
  setStepsPerBar(steps: number): void {
    if (steps === this.stepsPerBar) return;
    this.stepsPerBar = steps;
    this.rebuildGrid();
  }

  /** Set number of bars in the loop (2, 4, or 8). */
  setBars(bars: number): void {
    if (bars === this.bars) return;
    const oldTotal = this.totalSteps;
    this.bars = bars;
    const newTotal = this.totalSteps;

    // Preserve existing step data: expand or truncate
    for (let t = 0; t < this.grid.length; t++) {
      if (newTotal > oldTotal) {
        // Extend with inactive steps
        while (this.grid[t].length < newTotal) {
          this.grid[t].push(false);
        }
      } else {
        // Truncate
        this.grid[t].length = newTotal;
      }
    }

    this.rebuildGrid();
  }

  /** Set a specific step to active or inactive. */
  setStep(trackIndex: number, step: number, active: boolean): void {
    if (trackIndex < 0 || trackIndex >= this.grid.length) return;
    if (step < 0 || step >= this.totalSteps) return;
    this.grid[trackIndex][step] = active;
    this.updatePadVisual(trackIndex, step);
  }

  /** Update the playhead to the given step index. */
  updatePlayhead(step: number): void {
    const prevStep = this.currentPlayheadStep;
    this.currentPlayheadStep = step;

    // Remove playhead class from previous column
    if (prevStep >= 0 && prevStep < this.totalSteps) {
      for (const row of this.padEls) {
        if (row[prevStep]) {
          row[prevStep].classList.remove('playhead');
        }
      }
    }

    // Add playhead class to current column
    if (step >= 0 && step < this.totalSteps) {
      for (const row of this.padEls) {
        if (row[step]) {
          row[step].classList.add('playhead');
        }
      }

      // Position the vertical playhead line
      const referenceRow = this.padEls[0];
      if (referenceRow && referenceRow[step]) {
        const pad = referenceRow[step];
        const containerRect = this.gridContainer.getBoundingClientRect();
        const padRect = pad.getBoundingClientRect();
        const left = padRect.left - containerRect.left + padRect.width / 2;
        this.playheadLine.style.left = `${left}px`;
        this.playheadLine.style.display = '';
      }
      // Loop wrap detection: flash the grid container border
      if (prevStep >= 0 && step < prevStep) {
        this.gridContainer.classList.add('seq-loop-wrap');
        setTimeout(() => this.gridContainer.classList.remove('seq-loop-wrap'), 300);
      }
    } else {
      this.playheadLine.style.display = 'none';
    }
  }

  /** Register a callback for step toggle events. */
  onToggle(cb: ToggleCallback): void {
    this.toggleCallbacks.push(cb);
  }

  /** Register a callback for track mute events. */
  onMute(cb: (trackIndex: number, muted: boolean) => void): void {
    this.muteCallbacks.push(cb);
  }

  /** Register a callback for track solo events. */
  onSolo(cb: (trackIndex: number, soloed: boolean) => void): void {
    this.soloCallbacks.push(cb);
  }

  /** Clean up document-level event listeners. */
  destroy(): void {
    document.removeEventListener('mouseup', this.boundDocMouseUp);
  }

  /** Clear all steps to inactive. */
  clearAll(): void {
    for (let t = 0; t < this.grid.length; t++) {
      for (let s = 0; s < this.grid[t].length; s++) {
        this.grid[t][s] = false;
      }
    }
    // Update all pad visuals
    for (let t = 0; t < this.padEls.length; t++) {
      for (let s = 0; s < this.padEls[t].length; s++) {
        this.updatePadVisual(t, s);
      }
    }
  }

  /** Get the full grid state: grid[trackIndex][step] = active */
  getGrid(): boolean[][] {
    return this.grid;
  }

  /** Get total number of steps. */
  get totalSteps(): number {
    return this.stepsPerBar * this.bars;
  }

  // ── Private ──────────────────────────────────────────────────

  private rebuildGrid(): void {
    const total = this.totalSteps;

    // Ensure grid data is sized correctly
    while (this.grid.length < this.tracks.length) {
      this.grid.push(new Array(total).fill(false));
    }
    // Trim extra rows if tracks were removed
    this.grid.length = this.tracks.length;
    // Ensure each row has the right number of steps
    for (let t = 0; t < this.grid.length; t++) {
      while (this.grid[t].length < total) this.grid[t].push(false);
      this.grid[t].length = total;
    }

    // Clear DOM
    this.gridEl.innerHTML = '';
    this.stepNumbersRow.innerHTML = '';
    this.padEls = [];

    // Build step numbers header
    const spacer = document.createElement('div');
    spacer.className = 'seq-step-numbers-spacer';
    this.stepNumbersRow.appendChild(spacer);

    const numbersContainer = document.createElement('div');
    numbersContainer.className = 'seq-step-numbers-cells';
    for (let s = 0; s < total; s++) {
      const numEl = document.createElement('div');
      numEl.className = 'seq-step-number';
      if (s % this.stepsPerBar === 0) {
        // Bar boundary
        if (s > 0) numEl.classList.add('beat-start');
        const barNumber = Math.floor(s / this.stepsPerBar) + 1;
        numEl.textContent = `B${barNumber}`;
        numEl.classList.add('seq-bar-label');
        numEl.style.fontWeight = '600';
        numEl.style.color = 'rgba(212, 178, 78, 0.65)';
      } else if (s % 4 === 0) {
        // Beat boundary within bar
        numEl.classList.add('beat-start');
        const beatInBar = Math.floor((s % this.stepsPerBar) / 4) + 1;
        numEl.textContent = String(beatInBar);
      } else {
        // Sub-beat step: leave blank
        numEl.textContent = '';
      }
      numbersContainer.appendChild(numEl);
    }
    this.stepNumbersRow.appendChild(numbersContainer);

    // Empty state — notify parent instead of showing dead-end message
    if (this.tracks.length === 0) {
      if (this.onEmptyState) {
        this.onEmptyState();
      }
      return;
    }

    // Ensure mute/solo arrays are sized
    while (this.muteState.length < this.tracks.length) this.muteState.push(false);
    while (this.soloState.length < this.tracks.length) this.soloState.push(false);
    this.muteState.length = this.tracks.length;
    this.soloState.length = this.tracks.length;

    // Build rows
    for (let t = 0; t < this.tracks.length; t++) {
      const track = this.tracks[t];
      const rowEl = document.createElement('div');
      rowEl.className = 'seq-row';

      // Label
      const labelEl = document.createElement('div');
      labelEl.className = 'seq-row-label';
      const dot = document.createElement('span');
      dot.className = 'seq-instrument-dot';
      dot.style.background = track.color;
      labelEl.appendChild(dot);
      labelEl.appendChild(document.createTextNode(track.name));
      labelEl.title = `${track.name} (${track.instrument})`;
      rowEl.appendChild(labelEl);

      // Mute/Solo controls
      const controlsDiv = document.createElement('div');
      controlsDiv.style.cssText = 'display: flex; gap: 2px; margin-right: 6px; flex-shrink: 0;';

      const createMSButton = (label: string, trackIdx: number, isMute: boolean): HTMLElement => {
        const btn = document.createElement('button');
        btn.textContent = label;
        btn.style.cssText = 'background: rgba(10,14,31,0.5); border: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.25); cursor: pointer; width: 20px; height: 20px; border-radius: 3px; font-size: 9px; font-family: sans-serif; padding: 0; display: flex; align-items: center; justify-content: center;';

        const isActive = isMute ? this.muteState[trackIdx] : this.soloState[trackIdx];
        if (isActive) {
          if (isMute) {
            btn.style.background = 'rgba(200, 60, 60, 0.8)';
            btn.style.borderColor = 'rgba(200, 60, 60, 0.8)';
            btn.style.color = '#fff';
          } else {
            btn.style.background = 'rgba(212, 178, 78, 0.88)';
            btn.style.borderColor = 'rgba(212, 178, 78, 0.88)';
            btn.style.color = '#fff';
          }
        }

        btn.addEventListener('mouseenter', () => {
          if (!(isMute ? this.muteState[trackIdx] : this.soloState[trackIdx])) {
            btn.style.color = 'rgba(255,255,255,0.5)';
          }
        });
        btn.addEventListener('mouseleave', () => {
          if (!(isMute ? this.muteState[trackIdx] : this.soloState[trackIdx])) {
            btn.style.color = 'rgba(255,255,255,0.25)';
          }
        });

        btn.addEventListener('click', () => {
          if (isMute) {
            this.muteState[trackIdx] = !this.muteState[trackIdx];
            const muted = this.muteState[trackIdx];
            if (muted) {
              btn.style.background = 'rgba(200, 60, 60, 0.8)';
              btn.style.borderColor = 'rgba(200, 60, 60, 0.8)';
              btn.style.color = '#fff';
            } else {
              btn.style.background = 'rgba(10,14,31,0.5)';
              btn.style.borderColor = 'rgba(255,255,255,0.08)';
              btn.style.color = 'rgba(255,255,255,0.25)';
            }
            for (const cb of this.muteCallbacks) cb(trackIdx, muted);
          } else {
            this.soloState[trackIdx] = !this.soloState[trackIdx];
            const soloed = this.soloState[trackIdx];
            if (soloed) {
              btn.style.background = 'rgba(212, 178, 78, 0.88)';
              btn.style.borderColor = 'rgba(212, 178, 78, 0.88)';
              btn.style.color = '#fff';
            } else {
              btn.style.background = 'rgba(10,14,31,0.5)';
              btn.style.borderColor = 'rgba(255,255,255,0.08)';
              btn.style.color = 'rgba(255,255,255,0.25)';
            }
            for (const cb of this.soloCallbacks) cb(trackIdx, soloed);
          }
        });

        return btn;
      };

      controlsDiv.appendChild(createMSButton('M', t, true));
      controlsDiv.appendChild(createMSButton('S', t, false));
      rowEl.appendChild(controlsDiv);

      // Cells
      const cellsEl = document.createElement('div');
      cellsEl.className = 'seq-row-cells';
      const rowPads: HTMLElement[] = [];

      for (let s = 0; s < total; s++) {
        const pad = document.createElement('div');
        pad.className = 'seq-pad';

        // Beat grouping visual separator
        if (s % 4 === 0 && s > 0) {
          pad.classList.add('beat-start');
        }

        // Set CSS custom properties for this track's color
        pad.style.setProperty('--pad-color', this.hexToRgba(track.color, 0.5));
        pad.style.setProperty('--pad-color-bg', this.hexToRgba(track.color, 0.2));
        pad.style.setProperty('--pad-color-glow', this.hexToRgba(track.color, 0.3));

        // Store track/step indices on the element for drag-to-paint lookup
        pad.dataset.trackIdx = String(t);
        pad.dataset.stepIdx = String(s);

        // Drag-to-paint: mousedown
        const trackIdx = t;
        const stepIdx = s;
        pad.addEventListener('mousedown', (e: MouseEvent) => {
          e.preventDefault(); // prevent text selection
          this.isPainting = true;
          // Determine paint mode from current pad state
          this.paintMode = !this.grid[trackIdx][stepIdx];
          this.handleToggle(trackIdx, stepIdx);
        });

        // Drag-to-paint: mouseenter (while dragging)
        pad.addEventListener('mouseenter', () => {
          if (this.isPainting) {
            const current = this.grid[trackIdx][stepIdx];
            if (current !== this.paintMode) {
              this.grid[trackIdx][stepIdx] = this.paintMode;
              this.updatePadVisual(trackIdx, stepIdx);
              for (const cb of this.toggleCallbacks) {
                cb(trackIdx, stepIdx, this.paintMode);
              }
            }
          }
        });

        // Touch support: touchstart
        pad.addEventListener('touchstart', (e: TouchEvent) => {
          e.preventDefault(); // prevent scroll while painting
          this.isPainting = true;
          this.paintMode = !this.grid[trackIdx][stepIdx];
          this.handleToggle(trackIdx, stepIdx);
        }, { passive: false });

        // Apply initial state
        if (this.grid[t][s]) {
          pad.classList.add('active');
        }

        cellsEl.appendChild(pad);
        rowPads.push(pad);
      }

      // Touch support: touchmove on cells container
      cellsEl.addEventListener('touchmove', (e: TouchEvent) => {
        if (!this.isPainting || e.touches.length === 0) return;
        e.preventDefault();
        const touch = e.touches[0];
        const el = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement | null;
        if (el && el.dataset.trackIdx !== undefined && el.dataset.stepIdx !== undefined) {
          const ti = parseInt(el.dataset.trackIdx, 10);
          const si = parseInt(el.dataset.stepIdx, 10);
          const current = this.grid[ti]?.[si];
          if (current !== undefined && current !== this.paintMode) {
            this.grid[ti][si] = this.paintMode;
            this.updatePadVisual(ti, si);
            for (const cb of this.toggleCallbacks) {
              cb(ti, si, this.paintMode);
            }
          }
        }
      }, { passive: false });

      // Touch support: touchend on cells container
      cellsEl.addEventListener('touchend', () => {
        this.isPainting = false;
      });

      rowEl.appendChild(cellsEl);
      this.gridEl.appendChild(rowEl);
      this.padEls.push(rowPads);
    }

    // Re-apply playhead if it was active
    if (this.currentPlayheadStep >= 0) {
      this.updatePlayhead(this.currentPlayheadStep);
    }
  }

  private handleToggle(trackIndex: number, step: number): void {
    const newState = !this.grid[trackIndex][step];
    this.grid[trackIndex][step] = newState;
    this.updatePadVisual(trackIndex, step);

    for (const cb of this.toggleCallbacks) {
      cb(trackIndex, step, newState);
    }
  }

  private updatePadVisual(trackIndex: number, step: number): void {
    const pad = this.padEls[trackIndex]?.[step];
    if (!pad) return;

    if (this.grid[trackIndex][step]) {
      pad.classList.add('active');
    } else {
      pad.classList.remove('active');
    }
  }

  /** Convert hex color to rgba string. */
  private hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}
