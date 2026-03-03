import type { Track, InstrumentType } from '../types';

/** Instrument color palette (matches track-editor.ts INSTRUMENT_COLORS) */
const INSTRUMENT_COLORS: Record<InstrumentType, string> = {
  piano: '#c4a441',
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
  }

  /** Set or update the track list (up to MAX_ROWS). */
  setTracks(tracks: Track[]): void {
    this.tracks = tracks.slice(0, MAX_ROWS).map(t => ({
      id: t.id,
      name: t.name,
      instrument: t.instrument,
      color: INSTRUMENT_COLORS[t.instrument] ?? '#c4a441',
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
    } else {
      this.playheadLine.style.display = 'none';
    }
  }

  /** Register a callback for step toggle events. */
  onToggle(cb: ToggleCallback): void {
    this.toggleCallbacks.push(cb);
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
      if (s % this.stepsPerBar === 0 && s > 0) {
        // Bar boundary
        numEl.classList.add('beat-start');
      } else if (s % 4 === 0 && s > 0) {
        // Beat boundary (every 4 16th-notes)
        numEl.classList.add('beat-start');
      }
      numEl.textContent = String(s + 1);
      numbersContainer.appendChild(numEl);
    }
    this.stepNumbersRow.appendChild(numbersContainer);

    // Empty state
    if (this.tracks.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'playground-empty';
      empty.innerHTML = `
        <div class="playground-empty-icon">\u266B</div>
        <div class="playground-empty-text">
          No tracks yet.<br>
          Add tracks in the Editor to start sequencing.
        </div>
      `;
      this.gridEl.appendChild(empty);
      return;
    }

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

        // Click handler
        const trackIdx = t;
        const stepIdx = s;
        pad.addEventListener('click', () => {
          this.handleToggle(trackIdx, stepIdx);
        });

        // Apply initial state
        if (this.grid[t][s]) {
          pad.classList.add('active');
        }

        cellsEl.appendChild(pad);
        rowPads.push(pad);
      }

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
