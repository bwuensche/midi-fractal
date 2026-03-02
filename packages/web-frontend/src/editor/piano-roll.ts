import type { Note, Track, ClientMessage, Section, SectionType } from '../types';

const PITCH_MIN = 24;   // C1
const PITCH_MAX = 96;   // C7
const PITCH_RANGE = PITCH_MAX - PITCH_MIN;
const KEY_HEIGHT = 10;
const BEAT_WIDTH = 40;
const PIANO_KEY_WIDTH = 36;
const RULER_HEIGHT = 20;
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const BLACK_KEYS = new Set([1, 3, 6, 8, 10]); // C#, D#, F#, G#, A#

const SECTION_COLORS_CANVAS: Record<SectionType, [number, number, number]> = {
  intro:     [100, 160, 255],
  verse:     [100, 200, 120],
  chorus:    [255, 175, 50],
  bridge:    [175, 100, 255],
  outro:     [100, 140, 200],
  drop:      [255, 70, 70],
  breakdown: [70, 90, 220],
  buildup:   [255, 200, 70],
  solo:      [255, 100, 180],
};

function pitchLabel(pitch: number): string {
  const name = NOTE_NAMES[pitch % 12];
  const octave = Math.floor(pitch / 12) - 1;
  return `${name}${octave}`;
}

interface DragState {
  type: 'move' | 'resize-end' | 'select-box';
  noteIndex: number;       // for move/resize
  startX: number;
  startY: number;
  origBeat: number;
  origPitch: number;
  origDuration: number;
}

export class PianoRoll {
  private container: HTMLElement;
  private send: (msg: ClientMessage) => void;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private track: Track | null = null;
  private trackId: string | null = null;

  // View state
  private scrollX = 0;    // in beats
  private scrollY = 0;    // in pitch rows from top
  private zoomX = 1;      // horizontal zoom
  private selectedNotes = new Set<number>(); // note indices
  private playheadBeat = 1;
  private totalBeats = 64;

  // Playback state
  private isPlaying = false;
  private autoFollow = true;
  private lastPlayheadX = 0;

  // Loop region
  private loopStartBeat: number | null = null;
  private loopEndBeat: number | null = null;
  private isSettingLoop = false;
  private loopDragStartBeat = 0;
  private loopChangeCallbacks: ((start: number | null, end: number | null) => void)[] = [];

  // Interaction
  private drag: DragState | null = null;
  private hoverNoteIndex = -1;
  private mode: 'select' | 'draw' = 'draw';

  // Sections overlay
  private sections: Section[] = [];
  private showSections = true;

  // Note defaults
  private defaultVelocity = 80;
  private defaultDuration = 1;

  // Toolbar elements
  private infoEl: HTMLElement;
  private hintEl: HTMLElement;
  private toolbarEl: HTMLElement;
  private modeDrawBtn!: HTMLElement;
  private modeSelectBtn!: HTMLElement;
  private modeSectionsBtn!: HTMLElement;
  private emptyStateEl: HTMLElement;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => void) {
    this.container = container;
    this.send = send;

    // Build directly into the container (no panel wrapper — lives in a tab pane)
    this.container.style.display = 'flex';
    this.container.style.flexDirection = 'column';
    this.container.style.flex = '1';
    this.container.style.minHeight = '0';

    // Toolbar
    this.toolbarEl = document.createElement('div');
    this.toolbarEl.className = 'piano-roll-toolbar';

    // Mode toggle buttons
    const modeGroup = document.createElement('div');
    modeGroup.style.cssText = 'display: flex; gap: 2px; margin-right: 8px;';

    this.modeDrawBtn = document.createElement('button');
    this.modeDrawBtn.className = 'editor-btn small';
    this.modeDrawBtn.textContent = '\u270E';
    this.modeDrawBtn.title = 'Draw mode: click to add notes';
    this.modeDrawBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);';
    this.modeDrawBtn.addEventListener('click', () => this.setMode('draw'));
    modeGroup.appendChild(this.modeDrawBtn);

    this.modeSelectBtn = document.createElement('button');
    this.modeSelectBtn.className = 'editor-btn small';
    this.modeSelectBtn.textContent = '\u25E3';
    this.modeSelectBtn.title = 'Select mode: click to select notes';
    this.modeSelectBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
    this.modeSelectBtn.addEventListener('click', () => this.setMode('select'));
    modeGroup.appendChild(this.modeSelectBtn);

    this.toolbarEl.appendChild(modeGroup);

    this.modeSectionsBtn = document.createElement('button');
    this.modeSectionsBtn.className = 'editor-btn small';
    this.modeSectionsBtn.textContent = '\u00A7';
    this.modeSectionsBtn.title = 'Toggle section overlay';
    this.modeSectionsBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 8px; display: none; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);';
    this.modeSectionsBtn.addEventListener('click', () => this.toggleSections());
    this.toolbarEl.appendChild(this.modeSectionsBtn);

    const velLabel = document.createElement('span');
    velLabel.style.cssText = 'font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em;';
    velLabel.textContent = 'Velocity:';
    this.toolbarEl.appendChild(velLabel);

    const velInput = document.createElement('input');
    velInput.className = 'editor-input';
    velInput.type = 'number';
    velInput.min = '1';
    velInput.max = '127';
    velInput.value = String(this.defaultVelocity);
    velInput.style.width = '50px';
    velInput.addEventListener('change', () => {
      this.defaultVelocity = Math.max(1, Math.min(127, parseInt(velInput.value) || 80));
    });
    this.toolbarEl.appendChild(velInput);

    const durLabel = document.createElement('span');
    durLabel.style.cssText = 'font-size: 10px; color: rgba(196,164,65,0.4); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;';
    durLabel.textContent = 'Duration:';
    this.toolbarEl.appendChild(durLabel);

    const durSelect = document.createElement('select');
    durSelect.className = 'editor-select';
    durSelect.style.fontSize = '10px';
    for (const [label, val] of [['1/4', 0.25], ['1/2', 0.5], ['1', 1], ['2', 2], ['4', 4]] as [string, number][]) {
      const opt = document.createElement('option');
      opt.value = String(val);
      opt.textContent = label + ' beat';
      if (val === 1) opt.selected = true;
      durSelect.appendChild(opt);
    }
    durSelect.addEventListener('change', () => {
      this.defaultDuration = parseFloat(durSelect.value);
    });
    this.toolbarEl.appendChild(durSelect);

    this.infoEl = document.createElement('div');
    this.infoEl.className = 'piano-roll-info';
    this.infoEl.textContent = 'Select a track to edit';
    this.toolbarEl.appendChild(this.infoEl);

    // Hint text
    this.hintEl = document.createElement('div');
    this.hintEl.style.cssText = 'font-size: 9px; color: rgba(196,164,65,0.25); margin-left: auto; white-space: nowrap;';
    this.hintEl.textContent = 'click: add \u00b7 dbl-click: delete \u00b7 drag: move';
    this.toolbarEl.appendChild(this.hintEl);

    this.container.appendChild(this.toolbarEl);

    // Empty state overlay
    this.emptyStateEl = document.createElement('div');
    this.emptyStateEl.style.cssText = 'position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;';
    this.emptyStateEl.innerHTML = '<div style="text-align: center; color: rgba(196,164,65,0.2); font-size: 14px; font-family: \'Cormorant Garamond\', serif;">Select a track in the left panel to begin editing</div>';

    // Canvas
    const canvasContainer = document.createElement('div');
    canvasContainer.className = 'piano-roll-container';
    canvasContainer.style.position = 'relative';

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'piano-roll-canvas';
    canvasContainer.appendChild(this.canvas);
    canvasContainer.appendChild(this.emptyStateEl);
    this.container.appendChild(canvasContainer);

    this.ctx = this.canvas.getContext('2d')!;

    // Set up event listeners
    this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
    this.canvas.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    this.canvas.addEventListener('dblclick', (e) => this.onDoubleClick(e));

    // Document-level mouseup to finalize loop drag even if released outside canvas
    document.addEventListener('mouseup', (e) => {
      if (this.isSettingLoop) {
        this.onMouseUp(e);
      }
    });

    // Key handler for delete and escape — only when piano roll tab is visible
    document.addEventListener('keydown', (e) => {
      if (this.container.offsetParent === null) return; // hidden tab
      if (document.activeElement !== this.canvas && document.activeElement !== document.body) return;

      if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedNotes.size > 0 && this.track) {
        e.preventDefault();
        this.deleteSelectedNotes();
      }

      if (e.key === 'Escape' && (this.loopStartBeat !== null || this.loopEndBeat !== null)) {
        this.clearLoop();
      }
    });

    // Resize observer
    const ro = new ResizeObserver(() => this.resizeCanvas());
    ro.observe(canvasContainer);

    // Initial draw
    requestAnimationFrame(() => {
      this.resizeCanvas();
      this.draw();
    });
  }

  private setMode(mode: 'select' | 'draw'): void {
    this.mode = mode;
    if (mode === 'draw') {
      this.modeDrawBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);';
      this.modeSelectBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
      this.hintEl.textContent = 'click: add \u00b7 dbl-click: delete \u00b7 drag: move';
      this.canvas.style.cursor = 'crosshair';
    } else {
      this.modeSelectBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);';
      this.modeDrawBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
      this.hintEl.textContent = 'dbl-click: add \u00b7 dbl-click note: delete';
      this.canvas.style.cursor = 'default';
    }
  }

  setSections(sections: Section[]): void {
    this.sections = sections;
    this.modeSectionsBtn.style.display = sections.length > 0 ? '' : 'none';
    this.draw();
  }

  private toggleSections(): void {
    this.showSections = !this.showSections;
    if (this.showSections) {
      this.modeSectionsBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(196,164,65,0.9); background: rgba(196,164,65,0.15);';
    } else {
      this.modeSectionsBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 8px; opacity: 0.4;';
    }
    this.draw();
  }

  setTrack(track: Track | null): void {
    this.track = track;
    this.trackId = track?.id ?? null;
    this.selectedNotes.clear();

    if (track) {
      this.emptyStateEl.style.display = 'none';
      this.infoEl.textContent = `${track.name} - ${track.notes.length} notes`;
      if (track.notes.length > 0) {
        // Auto-calculate total beats
        const maxBeat = Math.max(...track.notes.map(n => n.startBeat + n.duration));
        this.totalBeats = Math.max(64, Math.ceil(maxBeat / 16) * 16 + 16);

        // Auto-scroll to center on the note pitch range
        this.fitViewToNotes(track.notes);
      } else {
        // Default to middle of keyboard (around C4) when no notes
        this.scrollY = PITCH_MAX - 72 - Math.floor(this.visiblePitchRows / 2);
        this.scrollX = 0;
      }
    } else {
      this.emptyStateEl.style.display = 'flex';
      this.infoEl.textContent = 'Select a track to edit';
    }
    this.draw();
  }

  setPlayheadBeat(beat: number): void {
    this.playheadBeat = beat;

    // Skip redraw if tab not visible
    if (this.container.offsetParent === null) return;

    // Throttle: only redraw if playhead moved >= 0.5px on screen
    const newX = this.beatToX(beat);
    if (Math.abs(newX - this.lastPlayheadX) < 0.5) return;
    this.lastPlayheadX = newX;

    if (this.isPlaying && this.autoFollow) {
      this.autoScrollToPlayhead();
    }

    this.draw();
  }

  setPlaying(playing: boolean): void {
    this.isPlaying = playing;
    if (playing) {
      this.autoFollow = true;
    }
  }

  onLoopChange(cb: (start: number | null, end: number | null) => void): void {
    this.loopChangeCallbacks.push(cb);
  }

  private emitLoopChange(): void {
    for (const cb of this.loopChangeCallbacks) {
      cb(this.loopStartBeat, this.loopEndBeat);
    }
  }

  clearLoop(): void {
    this.loopStartBeat = null;
    this.loopEndBeat = null;
    this.emitLoopChange();
    this.draw();
  }

  private autoScrollToPlayhead(): void {
    const playheadX = this.beatToX(this.playheadBeat);
    const rightThreshold = PIANO_KEY_WIDTH + this.gridW * 0.75;
    const leftThreshold = PIANO_KEY_WIDTH + this.gridW * 0.10;

    if (playheadX > rightThreshold || playheadX < leftThreshold) {
      // Re-center: put playhead at 25% of visible grid
      const targetX = PIANO_KEY_WIDTH + this.gridW * 0.25;
      // beatToX(beat) = PIANO_KEY_WIDTH + (beat - 1 - scrollX) * beatWidth
      // targetX = PIANO_KEY_WIDTH + (playheadBeat - 1 - newScrollX) * beatWidth
      // newScrollX = playheadBeat - 1 - (targetX - PIANO_KEY_WIDTH) / beatWidth
      this.scrollX = this.playheadBeat - 1 - (targetX - PIANO_KEY_WIDTH) / this.beatWidth;
      this.clampScroll();
    }
  }

  updateTrack(track: Track): void {
    if (track.id === this.trackId) {
      this.track = track;
      this.infoEl.textContent = `${track.name} - ${track.notes.length} notes`;
      this.draw();
    }
  }

  private resizeCanvas(): void {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.canvas.style.width = rect.width + 'px';
    this.canvas.style.height = rect.height + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  private get canvasW(): number { return this.canvas.width / (window.devicePixelRatio || 1); }
  private get canvasH(): number { return this.canvas.height / (window.devicePixelRatio || 1); }
  private get beatWidth(): number { return BEAT_WIDTH * this.zoomX; }
  private get gridW(): number { return this.canvasW - PIANO_KEY_WIDTH; }
  private get gridH(): number { return this.canvasH - RULER_HEIGHT; }
  private get visiblePitchRows(): number { return Math.floor((this.canvasH - RULER_HEIGHT) / KEY_HEIGHT); }

  // Convert pitch to Y position (higher pitches at top)
  private pitchToY(pitch: number): number {
    return RULER_HEIGHT + (PITCH_MAX - pitch - this.scrollY) * KEY_HEIGHT;
  }

  // Convert Y position to pitch
  private yToPitch(y: number): number {
    return Math.floor(PITCH_MAX - ((y - RULER_HEIGHT) / KEY_HEIGHT) - this.scrollY);
  }

  // Convert beat to X position
  private beatToX(beat: number): number {
    return PIANO_KEY_WIDTH + (beat - 1 - this.scrollX) * this.beatWidth;
  }

  // Convert X position to beat
  private xToBeat(x: number): number {
    return (x - PIANO_KEY_WIDTH) / this.beatWidth + 1 + this.scrollX;
  }

  // Snap beat to nearest grid
  private snapBeat(beat: number): number {
    const grid = this.defaultDuration;
    return Math.round((beat - 1) / grid) * grid + 1;
  }

  /** Scroll the view so the given notes are centered vertically, and reset horizontal scroll to 0. */
  private fitViewToNotes(notes: Note[]): void {
    if (notes.length === 0) return;

    let minPitch = 127, maxPitch = 0;
    for (const n of notes) {
      if (n.pitch < minPitch) minPitch = n.pitch;
      if (n.pitch > maxPitch) maxPitch = n.pitch;
    }

    // Add some padding (4 semitones above and below)
    minPitch = Math.max(PITCH_MIN, minPitch - 4);
    maxPitch = Math.min(PITCH_MAX, maxPitch + 4);

    const midPitch = (minPitch + maxPitch) / 2;
    const visRows = this.visiblePitchRows || 30;

    // scrollY is defined so that pitchToY(pitch) = (PITCH_MAX - pitch - scrollY) * KEY_HEIGHT
    // To center midPitch in the view: (PITCH_MAX - midPitch - scrollY) * KEY_HEIGHT = canvasH / 2
    // => scrollY = PITCH_MAX - midPitch - (canvasH / 2) / KEY_HEIGHT
    this.scrollY = PITCH_MAX - midPitch - visRows / 2;

    // Center horizontally on notes
    const minBeat = Math.min(...notes.map(n => n.startBeat));
    const maxBeat = Math.max(...notes.map(n => n.startBeat + n.duration));
    const midBeat = (minBeat + maxBeat) / 2;
    const visBeatCount = this.gridW / this.beatWidth;
    this.scrollX = midBeat - 1 - visBeatCount / 2;

    this.clampScroll();
  }

  private clampScroll(): void {
    // Vertical: keep the view within the pitch range
    const visRows = this.visiblePitchRows || 30;
    const minScrollY = 0;  // can't scroll above C7
    const maxScrollY = Math.max(0, PITCH_RANGE - visRows + 1);  // can scroll down to C1
    this.scrollY = Math.max(minScrollY, Math.min(maxScrollY, this.scrollY));

    // Horizontal: keep within [0, totalBeats - visible beats]
    const visBeats = this.gridW / this.beatWidth;
    this.scrollX = Math.max(0, Math.min(this.totalBeats - visBeats, this.scrollX));
  }

  private draw(): void {
    const ctx = this.ctx;
    const w = this.canvasW;
    const h = this.canvasH;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = 'rgba(5, 8, 16, 0.9)';
    ctx.fillRect(0, 0, w, h);

    // Draw order: section bands -> ruler -> grid -> sections -> loop -> notes -> labels -> playhead -> keys
    this.drawSectionBands();
    this.drawRuler();
    this.drawRulerSectionStrips();
    this.drawGrid();
    this.drawSectionBoundaries();
    this.drawLoopOverlay();

    if (this.track) {
      this.drawNotes();
    }

    this.drawSectionLabels();
    this.drawPlayhead();
    this.drawPianoKeys();
  }

  private drawRuler(): void {
    const ctx = this.ctx;
    const w = this.canvasW;

    // Background strip
    ctx.fillStyle = 'rgba(10, 14, 28, 0.6)';
    ctx.fillRect(PIANO_KEY_WIDTH, 0, w - PIANO_KEY_WIDTH, RULER_HEIGHT);

    // Beat ticks and measure numbers
    const startBeat = Math.max(1, Math.floor(this.scrollX));
    const endBeat = Math.ceil(this.scrollX + this.gridW / this.beatWidth) + 1;

    for (let beat = startBeat; beat <= Math.min(endBeat, this.totalBeats); beat++) {
      const x = this.beatToX(beat);
      if (x < PIANO_KEY_WIDTH || x > w) continue;

      const isMeasure = (beat - 1) % 4 === 0;
      ctx.strokeStyle = isMeasure
        ? 'rgba(196, 164, 65, 0.4)'
        : 'rgba(196, 164, 65, 0.12)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(x, isMeasure ? RULER_HEIGHT * 0.3 : RULER_HEIGHT * 0.6);
      ctx.lineTo(x, RULER_HEIGHT);
      ctx.stroke();

      if (isMeasure) {
        ctx.fillStyle = 'rgba(196, 164, 65, 0.5)';
        ctx.font = '9px "Cormorant Garamond", serif';
        ctx.fillText(String(beat), x + 3, 11);
      }
    }

    // Bottom border
    ctx.strokeStyle = 'rgba(196, 164, 65, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PIANO_KEY_WIDTH, RULER_HEIGHT);
    ctx.lineTo(w, RULER_HEIGHT);
    ctx.stroke();
  }

  private drawLoopOverlay(): void {
    if (this.loopStartBeat === null || this.loopEndBeat === null) return;

    const ctx = this.ctx;
    const x1 = Math.max(PIANO_KEY_WIDTH, this.beatToX(this.loopStartBeat));
    const x2 = Math.min(this.canvasW, this.beatToX(this.loopEndBeat));
    if (x2 <= x1) return;

    // Grid area highlight
    ctx.fillStyle = 'rgba(196, 164, 65, 0.06)';
    ctx.fillRect(x1, RULER_HEIGHT, x2 - x1, this.canvasH - RULER_HEIGHT);

    // Ruler area highlight (brighter)
    ctx.fillStyle = 'rgba(196, 164, 65, 0.15)';
    ctx.fillRect(x1, 0, x2 - x1, RULER_HEIGHT);

    // Edge lines
    ctx.strokeStyle = 'rgba(196, 164, 65, 0.5)';
    ctx.lineWidth = 1;
    for (const ex of [x1, x2]) {
      if (ex > PIANO_KEY_WIDTH && ex < this.canvasW) {
        ctx.beginPath();
        ctx.moveTo(ex, 0);
        ctx.lineTo(ex, this.canvasH);
        ctx.stroke();
      }
    }

    // Edge markers (small triangles at ruler bottom)
    ctx.fillStyle = 'rgba(196, 164, 65, 0.6)';
    for (const ex of [x1, x2]) {
      if (ex > PIANO_KEY_WIDTH && ex < this.canvasW) {
        ctx.beginPath();
        ctx.moveTo(ex - 3, RULER_HEIGHT);
        ctx.lineTo(ex + 3, RULER_HEIGHT);
        ctx.lineTo(ex, RULER_HEIGHT - 5);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  private drawGrid(): void {
    const ctx = this.ctx;
    const w = this.canvasW;
    const h = this.canvasH;

    // Horizontal lines (pitch rows)
    for (let pitch = PITCH_MIN; pitch <= PITCH_MAX; pitch++) {
      const y = this.pitchToY(pitch);
      if (y < RULER_HEIGHT || y > h) continue;

      // Alternate row colors for black vs white keys
      const isBlack = BLACK_KEYS.has(pitch % 12);
      ctx.fillStyle = isBlack ? 'rgba(5, 8, 16, 0.6)' : 'rgba(10, 14, 28, 0.4)';
      ctx.fillRect(PIANO_KEY_WIDTH, y, w - PIANO_KEY_WIDTH, KEY_HEIGHT);

      // Subtle line
      ctx.strokeStyle = 'rgba(196, 164, 65, 0.04)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(PIANO_KEY_WIDTH, y);
      ctx.lineTo(w, y);
      ctx.stroke();

      // C notes get a brighter line
      if (pitch % 12 === 0) {
        ctx.strokeStyle = 'rgba(196, 164, 65, 0.12)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(PIANO_KEY_WIDTH, y + KEY_HEIGHT);
        ctx.lineTo(w, y + KEY_HEIGHT);
        ctx.stroke();
      }
    }

    // Vertical lines (beats)
    const startBeat = Math.max(1, Math.floor(this.scrollX));
    const endBeat = Math.ceil(this.scrollX + this.gridW / this.beatWidth) + 1;

    for (let beat = startBeat; beat <= Math.min(endBeat, this.totalBeats); beat++) {
      const x = this.beatToX(beat);
      if (x < PIANO_KEY_WIDTH || x > w) continue;

      const isMeasure = (beat - 1) % 4 === 0;
      ctx.strokeStyle = isMeasure
        ? 'rgba(196, 164, 65, 0.15)'
        : 'rgba(196, 164, 65, 0.05)';
      ctx.lineWidth = isMeasure ? 1 : 0.5;
      ctx.beginPath();
      ctx.moveTo(x, RULER_HEIGHT);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
  }

  private drawPianoKeys(): void {
    const ctx = this.ctx;
    const h = this.canvasH;

    // Piano key background
    ctx.fillStyle = 'rgba(5, 8, 16, 0.95)';
    ctx.fillRect(0, RULER_HEIGHT, PIANO_KEY_WIDTH, h - RULER_HEIGHT);

    // Corner piece (top-left above piano keys, beside ruler)
    ctx.fillStyle = 'rgba(5, 8, 16, 0.95)';
    ctx.fillRect(0, 0, PIANO_KEY_WIDTH, RULER_HEIGHT);

    // Border
    ctx.strokeStyle = 'rgba(196, 164, 65, 0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PIANO_KEY_WIDTH, RULER_HEIGHT);
    ctx.lineTo(PIANO_KEY_WIDTH, h);
    ctx.stroke();

    for (let pitch = PITCH_MIN; pitch <= PITCH_MAX; pitch++) {
      const y = this.pitchToY(pitch);
      if (y < -KEY_HEIGHT || y > h) continue;

      const isBlack = BLACK_KEYS.has(pitch % 12);

      if (isBlack) {
        ctx.fillStyle = 'rgba(20, 24, 40, 0.8)';
        ctx.fillRect(0, y, PIANO_KEY_WIDTH * 0.65, KEY_HEIGHT);
      }

      // Label C notes
      if (pitch % 12 === 0) {
        ctx.fillStyle = 'rgba(196, 164, 65, 0.5)';
        ctx.font = '9px "Cormorant Garamond", serif';
        ctx.fillText(pitchLabel(pitch), 2, y + KEY_HEIGHT - 1);
      }
    }
  }

  private drawNotes(): void {
    if (!this.track) return;
    const ctx = this.ctx;

    for (let i = 0; i < this.track.notes.length; i++) {
      const note = this.track.notes[i];
      const x = this.beatToX(note.startBeat);
      const y = this.pitchToY(note.pitch);
      const w = note.duration * this.beatWidth;

      if (x + w < PIANO_KEY_WIDTH || x > this.canvasW) continue;
      if (y + KEY_HEIGHT < 0 || y > this.canvasH) continue;

      const isSelected = this.selectedNotes.has(i);
      const isHover = i === this.hoverNoteIndex;

      // Note body
      const alpha = 0.3 + (note.velocity / 127) * 0.5;
      ctx.fillStyle = isSelected
        ? `rgba(196, 164, 65, ${alpha + 0.2})`
        : `rgba(65, 130, 225, ${alpha})`;
      const radius = 2;
      this.roundRect(ctx, x, y + 1, w - 1, KEY_HEIGHT - 2, radius);
      ctx.fill();

      // Border
      ctx.strokeStyle = isSelected
        ? 'rgba(196, 164, 65, 0.8)'
        : isHover
          ? 'rgba(100, 160, 255, 0.6)'
          : 'rgba(65, 130, 225, 0.3)';
      ctx.lineWidth = isSelected ? 1.5 : 0.5;
      this.roundRect(ctx, x, y + 1, w - 1, KEY_HEIGHT - 2, radius);
      ctx.stroke();

      // Resize handle (right edge)
      if (isHover || isSelected) {
        ctx.fillStyle = 'rgba(196, 164, 65, 0.5)';
        ctx.fillRect(x + w - 4, y + 2, 3, KEY_HEIGHT - 4);
      }
    }
  }

  private drawSectionBands(): void {
    if (!this.showSections || this.sections.length === 0) return;
    const ctx = this.ctx;

    for (const sec of this.sections) {
      const [r, g, b] = SECTION_COLORS_CANVAS[sec.type] ?? [150, 150, 150];
      const x1 = Math.max(PIANO_KEY_WIDTH, this.beatToX(sec.startBeat));
      const x2 = Math.min(this.canvasW, this.beatToX(sec.endBeat));
      if (x2 <= x1) continue;

      // Subtle colored wash
      ctx.fillStyle = `rgba(${r},${g},${b},0.045)`;
      ctx.fillRect(x1, RULER_HEIGHT, x2 - x1, this.canvasH - RULER_HEIGHT);

      // Top gradient glow
      const grad = ctx.createLinearGradient(0, RULER_HEIGHT, 0, RULER_HEIGHT + 20);
      grad.addColorStop(0, `rgba(${r},${g},${b},0.06)`);
      grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x1, RULER_HEIGHT, x2 - x1, 20);
    }
  }

  private drawRulerSectionStrips(): void {
    if (!this.showSections || this.sections.length === 0) return;
    const ctx = this.ctx;

    for (const sec of this.sections) {
      const [r, g, b] = SECTION_COLORS_CANVAS[sec.type] ?? [150, 150, 150];
      const x1 = Math.max(PIANO_KEY_WIDTH, this.beatToX(sec.startBeat));
      const x2 = Math.min(this.canvasW, this.beatToX(sec.endBeat));
      if (x2 <= x1) continue;

      ctx.fillStyle = `rgba(${r},${g},${b},0.35)`;
      ctx.fillRect(x1, RULER_HEIGHT - 2, x2 - x1, 2);
    }
  }

  private drawSectionBoundaries(): void {
    if (!this.showSections || this.sections.length === 0) return;
    const ctx = this.ctx;

    // Collect unique boundary beats with their section colors
    const boundaries = new Map<number, [number, number, number]>();
    for (const sec of this.sections) {
      const [r, g, b] = SECTION_COLORS_CANVAS[sec.type] ?? [150, 150, 150];
      if (!boundaries.has(sec.startBeat)) boundaries.set(sec.startBeat, [r, g, b]);
      if (!boundaries.has(sec.endBeat)) boundaries.set(sec.endBeat, [r, g, b]);
    }

    for (const [beat, [r, g, b]] of boundaries) {
      const x = this.beatToX(beat);
      if (x <= PIANO_KEY_WIDTH || x >= this.canvasW) continue;

      // Vertical boundary line
      ctx.strokeStyle = `rgba(${r},${g},${b},0.3)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, RULER_HEIGHT);
      ctx.lineTo(x, this.canvasH);
      ctx.stroke();

      // Small triangle notch at ruler bottom
      ctx.fillStyle = `rgba(${r},${g},${b},0.4)`;
      ctx.beginPath();
      ctx.moveTo(x - 3, RULER_HEIGHT);
      ctx.lineTo(x + 3, RULER_HEIGHT);
      ctx.lineTo(x, RULER_HEIGHT - 5);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawSectionLabels(): void {
    if (!this.showSections || this.sections.length === 0) return;
    const ctx = this.ctx;

    ctx.font = '8px "Cormorant Garamond", serif';

    for (const sec of this.sections) {
      const [r, g, b] = SECTION_COLORS_CANVAS[sec.type] ?? [150, 150, 150];
      const x1 = Math.max(PIANO_KEY_WIDTH, this.beatToX(sec.startBeat));
      const x2 = Math.min(this.canvasW, this.beatToX(sec.endBeat));
      const bandW = x2 - x1;
      if (bandW < 24) continue;

      const label = (sec.name || sec.type).toUpperCase();
      const textW = ctx.measureText(label).width;
      const pillW = Math.min(textW + 10, bandW - 4);
      const pillH = 14;
      const px = x1 + 3;
      const py = RULER_HEIGHT + 3;

      // Frosted dark pill background
      ctx.fillStyle = 'rgba(5,8,16,0.7)';
      this.roundRect(ctx, px, py, pillW, pillH, 3);
      ctx.fill();

      // Colored border
      ctx.strokeStyle = `rgba(${r},${g},${b},0.4)`;
      ctx.lineWidth = 0.5;
      this.roundRect(ctx, px, py, pillW, pillH, 3);
      ctx.stroke();

      // Label text clipped to pill
      ctx.save();
      ctx.beginPath();
      ctx.rect(px + 1, py, pillW - 2, pillH);
      ctx.clip();
      ctx.fillStyle = `rgba(${r},${g},${b},0.8)`;
      ctx.fillText(label, px + 5, py + 10);
      ctx.restore();
    }
  }

  private drawPlayhead(): void {
    const x = this.beatToX(this.playheadBeat);
    if (x < PIANO_KEY_WIDTH || x > this.canvasW) return;

    const ctx = this.ctx;

    // Playhead glow during playback (subtle trailing gradient)
    if (this.isPlaying) {
      const grad = ctx.createLinearGradient(x - 12, 0, x, 0);
      grad.addColorStop(0, 'rgba(196, 164, 65, 0)');
      grad.addColorStop(1, 'rgba(196, 164, 65, 0.06)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 12, RULER_HEIGHT, 12, this.canvasH - RULER_HEIGHT);
    }

    // Playhead line from ruler bottom to canvas bottom
    ctx.strokeStyle = 'rgba(196, 164, 65, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, RULER_HEIGHT);
    ctx.lineTo(x, this.canvasH);
    ctx.stroke();

    // Triangle marker at top of ruler
    ctx.fillStyle = 'rgba(196, 164, 65, 0.8)';
    ctx.beginPath();
    ctx.moveTo(x - 4, 0);
    ctx.lineTo(x + 4, 0);
    ctx.lineTo(x, 7);
    ctx.closePath();
    ctx.fill();

    // Thin line through ruler
    ctx.strokeStyle = 'rgba(196, 164, 65, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 7);
    ctx.lineTo(x, RULER_HEIGHT);
    ctx.stroke();
  }

  private roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // ── Event Handlers ──────────────────────────────────────

  private hitTestNote(mx: number, my: number): { index: number; edge: 'body' | 'end' } | null {
    if (!this.track) return null;

    for (let i = this.track.notes.length - 1; i >= 0; i--) {
      const note = this.track.notes[i];
      const x = this.beatToX(note.startBeat);
      const y = this.pitchToY(note.pitch);
      const w = note.duration * this.beatWidth;

      if (mx >= x && mx <= x + w && my >= y && my <= y + KEY_HEIGHT) {
        // Right edge for resize
        if (mx >= x + w - 6) {
          return { index: i, edge: 'end' };
        }
        return { index: i, edge: 'body' };
      }
    }
    return null;
  }

  private onMouseDown(e: MouseEvent): void {
    if (!this.track) return;
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (mx < PIANO_KEY_WIDTH) return;

    // Ruler interaction: start loop drag
    if (my < RULER_HEIGHT) {
      this.isSettingLoop = true;
      this.loopDragStartBeat = this.xToBeat(mx);
      this.loopStartBeat = this.loopDragStartBeat;
      this.loopEndBeat = this.loopDragStartBeat;
      this.draw();
      return;
    }

    const hit = this.hitTestNote(mx, my);

    if (hit) {
      const note = this.track.notes[hit.index];

      if (e.shiftKey) {
        // Toggle selection
        if (this.selectedNotes.has(hit.index)) {
          this.selectedNotes.delete(hit.index);
        } else {
          this.selectedNotes.add(hit.index);
        }
      } else if (!this.selectedNotes.has(hit.index)) {
        this.selectedNotes.clear();
        this.selectedNotes.add(hit.index);
      }

      if (hit.edge === 'end') {
        this.drag = {
          type: 'resize-end',
          noteIndex: hit.index,
          startX: mx,
          startY: my,
          origBeat: note.startBeat,
          origPitch: note.pitch,
          origDuration: note.duration,
        };
      } else {
        this.drag = {
          type: 'move',
          noteIndex: hit.index,
          startX: mx,
          startY: my,
          origBeat: note.startBeat,
          origPitch: note.pitch,
          origDuration: note.duration,
        };
      }

      this.draw();
    } else {
      // Click on empty space
      if (!e.shiftKey) {
        this.selectedNotes.clear();
      }

      // In draw mode, single-click on empty space adds a note
      if (this.mode === 'draw' && this.trackId) {
        const beat = this.snapBeat(this.xToBeat(mx));
        const pitch = this.yToPitch(my);
        if (pitch >= PITCH_MIN && pitch <= PITCH_MAX && beat >= 1) {
          const newNote = {
            pitch,
            startBeat: beat,
            duration: this.defaultDuration,
            velocity: this.defaultVelocity,
            trackId: this.trackId,
          };
          this.track!.notes.push(newNote);
          this.send({
            type: 'add_notes',
            trackId: this.trackId,
            notes: [{ pitch, startBeat: beat, duration: this.defaultDuration, velocity: this.defaultVelocity }],
          });
        }
      }

      this.draw();
    }
  }

  private onMouseMove(e: MouseEvent): void {
    if (!this.track) return;
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Loop drag in progress
    if (this.isSettingLoop) {
      const currentBeat = this.xToBeat(mx);
      if (currentBeat < this.loopDragStartBeat) {
        this.loopStartBeat = currentBeat;
        this.loopEndBeat = this.loopDragStartBeat;
      } else {
        this.loopStartBeat = this.loopDragStartBeat;
        this.loopEndBeat = currentBeat;
      }
      this.draw();
      return;
    }

    if (this.drag) {
      const dx = mx - this.drag.startX;
      const dy = my - this.drag.startY;

      if (this.drag.type === 'move') {
        const beatDelta = dx / this.beatWidth;
        const pitchDelta = -Math.round(dy / KEY_HEIGHT);
        const newBeat = this.snapBeat(this.drag.origBeat + beatDelta);
        const newPitch = Math.max(PITCH_MIN, Math.min(PITCH_MAX, this.drag.origPitch + pitchDelta));

        // Preview position (won't send until mouseup)
        const note = this.track.notes[this.drag.noteIndex];
        if (note) {
          note.startBeat = Math.max(1, newBeat);
          note.pitch = newPitch;
        }
      } else if (this.drag.type === 'resize-end') {
        const beatDelta = dx / this.beatWidth;
        const newDur = Math.max(0.25, this.snapBeat(this.drag.origDuration + beatDelta + 1) - 1);

        const note = this.track.notes[this.drag.noteIndex];
        if (note) {
          note.duration = newDur;
        }
      }

      this.draw();
    } else {
      // Ruler hover cursor
      if (my < RULER_HEIGHT && mx >= PIANO_KEY_WIDTH) {
        this.canvas.style.cursor = 'col-resize';
        if (this.hoverNoteIndex !== -1) {
          this.hoverNoteIndex = -1;
          this.draw();
        }
        return;
      }

      // Hover detection
      const hit = this.hitTestNote(mx, my);
      const newHover = hit ? hit.index : -1;
      if (newHover !== this.hoverNoteIndex) {
        this.hoverNoteIndex = newHover;
        // Set cursor
        if (hit?.edge === 'end') {
          this.canvas.style.cursor = 'ew-resize';
        } else if (hit) {
          this.canvas.style.cursor = 'grab';
        } else {
          this.canvas.style.cursor = this.mode === 'draw' ? 'crosshair' : 'default';
        }
        this.draw();
      }
    }
  }

  private onMouseUp(e: MouseEvent): void {
    if (this.isSettingLoop) {
      this.isSettingLoop = false;
      // Snap loop bounds to beat boundaries
      if (this.loopStartBeat !== null && this.loopEndBeat !== null) {
        this.loopStartBeat = Math.max(1, Math.round(this.loopStartBeat));
        this.loopEndBeat = Math.round(this.loopEndBeat);
        // Clear loop if range is less than 1 beat
        if (this.loopEndBeat - this.loopStartBeat < 1) {
          this.loopStartBeat = null;
          this.loopEndBeat = null;
        }
      }
      this.emitLoopChange();
      this.draw();
      return;
    }

    if (this.drag && this.track && this.trackId) {
      // Commit the changes by re-sending all notes for this track
      // (simpler than tracking individual changes)
      this.commitNotes();
      this.drag = null;
    }
  }

  private onDoubleClick(e: MouseEvent): void {
    if (!this.track || !this.trackId) return;
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (mx < PIANO_KEY_WIDTH) return;

    // Double-click on ruler clears loop
    if (my < RULER_HEIGHT) {
      this.clearLoop();
      return;
    }

    const hit = this.hitTestNote(mx, my);
    if (hit) {
      // Double-click on a note: delete it (both modes)
      this.selectedNotes.clear();
      this.selectedNotes.add(hit.index);
      this.deleteSelectedNotes();
    } else if (this.mode === 'select') {
      // Double-click on empty space: add a note (select mode only — draw mode uses single-click)
      const beat = this.snapBeat(this.xToBeat(mx));
      const pitch = this.yToPitch(my);
      if (pitch < PITCH_MIN || pitch > PITCH_MAX) return;
      if (beat < 1) return;

      this.send({
        type: 'add_notes',
        trackId: this.trackId,
        notes: [{
          pitch,
          startBeat: beat,
          duration: this.defaultDuration,
          velocity: this.defaultVelocity,
        }],
      });
    }
  }

  private onWheel(e: WheelEvent): void {
    e.preventDefault();

    // Disable auto-follow on manual scroll during playback
    if (this.isPlaying) {
      this.autoFollow = false;
    }

    if (e.ctrlKey || e.metaKey) {
      // Zoom
      const zoomDelta = e.deltaY > 0 ? 0.9 : 1.1;
      this.zoomX = Math.max(0.3, Math.min(4, this.zoomX * zoomDelta));
    } else if (e.shiftKey) {
      // Horizontal scroll (macOS swaps deltaY into deltaX when Shift is held)
      this.scrollX += (e.deltaX || e.deltaY) / this.beatWidth;
    } else {
      // Vertical scroll
      this.scrollY += e.deltaY / KEY_HEIGHT;
      // Horizontal scroll from trackpad deltaX
      if (e.deltaX !== 0) {
        this.scrollX += e.deltaX / this.beatWidth;
      }
    }

    this.clampScroll();
    this.draw();
  }

  private deleteSelectedNotes(): void {
    if (!this.track || !this.trackId || this.selectedNotes.size === 0) return;

    // Get beats of selected notes to determine delete range
    const indices = Array.from(this.selectedNotes).sort((a, b) => b - a);
    const notes = this.track.notes;

    // Remove selected notes locally
    for (const idx of indices) {
      if (idx >= 0 && idx < notes.length) {
        notes.splice(idx, 1);
      }
    }

    this.selectedNotes.clear();
    this.commitNotes();
    this.draw();
  }

  private commitNotes(): void {
    if (!this.track || !this.trackId) return;

    // Clear the track and re-add all notes
    this.send({ type: 'clear_track', trackId: this.trackId });
    if (this.track.notes.length > 0) {
      this.send({
        type: 'add_notes',
        trackId: this.trackId,
        notes: this.track.notes.map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
          articulation: n.articulation,
        })),
      });
    }
  }
}
