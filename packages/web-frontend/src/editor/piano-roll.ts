import type { Note, Track, ClientMessage, Section, SectionType, Composition, Articulation } from '../types';
import { NOTE_NAMES } from '@midi-fractal/shared';
import { INSTRUMENT_COLORS } from './track-editor';

const PITCH_MIN = 24;   // C1
const PITCH_MAX = 96;   // C7
const PITCH_RANGE = PITCH_MAX - PITCH_MIN;
const KEY_HEIGHT = 10;
const BEAT_WIDTH = 40;
const PIANO_KEY_WIDTH = 36;
const RULER_HEIGHT = 20;
const VELOCITY_LANE_H = 60;
const MAX_UNDO = 100;

const BLACK_KEYS = new Set([1, 3, 6, 8, 10]); // C#, D#, F#, G#, A#

const SCALE_INTERVALS: Record<string, number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
};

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

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ];
}

// ── Undo/Redo types ──

interface NoteSnapshot {
  pitch: number;
  startBeat: number;
  duration: number;
  velocity: number;
  articulation?: Articulation;
}

type UndoAction =
  | { type: 'add';          added: NoteSnapshot[] }
  | { type: 'delete';       deleted: NoteSnapshot[] }
  | { type: 'move';         before: NoteSnapshot[]; after: NoteSnapshot[] }
  | { type: 'resize';       before: NoteSnapshot[]; after: NoteSnapshot[] }
  | { type: 'paste';        added: NoteSnapshot[] }
  | { type: 'velocity';     before: NoteSnapshot[]; after: NoteSnapshot[] }
  | { type: 'articulation'; before: NoteSnapshot[]; after: NoteSnapshot[] }
  | { type: 'compound';     deleted: NoteSnapshot[]; added: NoteSnapshot[] };

interface DragState {
  type: 'move' | 'resize-end' | 'select-box';
  noteIndex: number;       // for move/resize
  startX: number;
  startY: number;
  origBeat: number;
  origPitch: number;
  origDuration: number;
}

interface Clipboard {
  notes: NoteSnapshot[];
  baseStartBeat: number;
}

export class PianoRoll {
  private container: HTMLElement;
  private send: (msg: ClientMessage) => boolean;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private track: Track | null = null;
  private trackId: string | null = null;

  // View state
  private scrollX = 0;    // in beats
  private scrollY = 0;    // in pitch rows from top
  private zoomX = 1;      // horizontal zoom
  private zoomY = 1;      // vertical zoom (0.5–3.0)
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
  private loopChangeCallback: ((start: number | null, end: number | null) => void) | null = null;

  // Interaction
  private drag: DragState | null = null;
  private hoverNoteIndex = -1;
  private mode: 'select' | 'draw' = 'draw';

  // Marquee selection
  private marqueeRect: { x1: number; y1: number; x2: number; y2: number } | null = null;

  // Undo/Redo
  private undoStack: UndoAction[] = [];
  private redoStack: UndoAction[] = [];
  private preDragSnapshots: NoteSnapshot[] = [];

  // Clipboard
  private clipboard: Clipboard | null = null;

  // Velocity lane
  private showVelocityLane = true;
  private velocityDrag: {
    noteIndex: number;
    startY: number;
    origVelocity: number;
    origVelocities: Map<number, number>;
  } | null = null;

  // Velocity curve drawing
  private velocityDrawMode: 'off' | 'linear' | 'arc' = 'off';
  private velocityCurveStart: { beat: number; velocity: number } | null = null;
  private velocityCurveEnd: { beat: number; velocity: number } | null = null;
  private velocityCurvePreDrag: NoteSnapshot[] = [];

  // Ghost notes
  private showGhostNotes = true;
  private composition: Composition | null = null;

  // Sections overlay
  private sections: Section[] = [];
  private showSections = true;

  // Snap-to-scale
  private snapToScale = false;
  private scalePitchClasses: Set<number> = new Set();

  // Note defaults
  private defaultVelocity = 80;
  private defaultDuration = 1;
  private defaultArticulation: Articulation = 'normal';

  // Context menu
  private contextMenuEl: HTMLElement | null = null;

  // Step input
  private stepInputMode = false;
  private stepCursor = 1; // current beat position
  private stepBaseOctave = 4; // base octave for key mapping
  private stepInputKeys = new Set<string>();
  private stepInputTimer: ReturnType<typeof setTimeout> | null = null;
  private modeStepBtn!: HTMLElement;

  // Minimap
  private showMinimap = false;
  private minimapCanvas!: HTMLCanvasElement;
  private minimapCtx!: CanvasRenderingContext2D;
  private minimapH = 50;
  private minimapDrag = false;
  private modeMinimapBtn!: HTMLElement;

  // Toolbar elements
  private infoEl: HTMLElement;
  private hintEl: HTMLElement;
  private toolbarEl: HTMLElement;
  private modeDrawBtn!: HTMLElement;
  private modeSelectBtn!: HTMLElement;
  private modeSectionsBtn!: HTMLElement;
  private modeGhostBtn!: HTMLElement;
  private modeScaleBtn!: HTMLElement;
  private modeVelBtn!: HTMLElement;
  private tooltipEl!: HTMLElement;
  private emptyStateEl: HTMLElement;

  constructor(container: HTMLElement, send: (msg: ClientMessage) => boolean) {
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
    this.modeDrawBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    this.modeDrawBtn.addEventListener('click', () => this.setMode('draw'));
    modeGroup.appendChild(this.modeDrawBtn);

    this.modeSelectBtn = document.createElement('button');
    this.modeSelectBtn.className = 'editor-btn small';
    this.modeSelectBtn.textContent = '\u25E3';
    this.modeSelectBtn.title = 'Select mode: click to select notes';
    this.modeSelectBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
    this.modeSelectBtn.addEventListener('click', () => this.setMode('select'));
    modeGroup.appendChild(this.modeSelectBtn);

    this.modeStepBtn = document.createElement('button');
    this.modeStepBtn.className = 'editor-btn small';
    this.modeStepBtn.textContent = '⌨';
    this.modeStepBtn.title = 'Step input: enter notes via keyboard';
    this.modeStepBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
    this.modeStepBtn.addEventListener('click', () => this.toggleStepInput());
    modeGroup.appendChild(this.modeStepBtn);

    this.modeMinimapBtn = document.createElement('button');
    this.modeMinimapBtn.className = 'editor-btn small';
    this.modeMinimapBtn.textContent = 'M';
    this.modeMinimapBtn.title = 'Toggle mini-map overview';
    this.modeMinimapBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; opacity: 0.4;';
    this.modeMinimapBtn.addEventListener('click', () => this.toggleMinimap());
    modeGroup.appendChild(this.modeMinimapBtn);

    this.toolbarEl.appendChild(modeGroup);

    this.modeSectionsBtn = document.createElement('button');
    this.modeSectionsBtn.className = 'editor-btn small';
    this.modeSectionsBtn.textContent = '\u00A7';
    this.modeSectionsBtn.title = 'Toggle section overlay';
    this.modeSectionsBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 4px; display: none; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    this.modeSectionsBtn.addEventListener('click', () => this.toggleSections());
    this.toolbarEl.appendChild(this.modeSectionsBtn);

    // Ghost notes toggle
    this.modeGhostBtn = document.createElement('button');
    this.modeGhostBtn.className = 'editor-btn small';
    this.modeGhostBtn.textContent = 'G';
    this.modeGhostBtn.title = 'Show/hide ghost notes from other tracks';
    this.modeGhostBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    this.modeGhostBtn.addEventListener('click', () => this.toggleGhostNotes());
    this.toolbarEl.appendChild(this.modeGhostBtn);

    // Snap-to-scale toggle
    this.modeScaleBtn = document.createElement('button');
    this.modeScaleBtn.className = 'editor-btn small';
    this.modeScaleBtn.textContent = 'S';
    this.modeScaleBtn.title = 'Snap to scale: constrain notes to scale tones';
    this.modeScaleBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;';
    this.modeScaleBtn.addEventListener('click', () => this.toggleSnapToScale());
    this.toolbarEl.appendChild(this.modeScaleBtn);

    // Velocity lane toggle
    this.modeVelBtn = document.createElement('button');
    this.modeVelBtn.className = 'editor-btn small';
    this.modeVelBtn.textContent = 'V';
    this.modeVelBtn.title = 'Toggle velocity lane';
    this.modeVelBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    this.modeVelBtn.addEventListener('click', () => this.toggleVelocityLane());
    this.toolbarEl.appendChild(this.modeVelBtn);

    // Velocity curve draw toggle
    const velCurveBtn = document.createElement('button');
    velCurveBtn.className = 'editor-btn small';
    velCurveBtn.textContent = '~';
    velCurveBtn.title = 'Velocity curve draw: off → linear → arc → off';
    velCurveBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;';
    velCurveBtn.addEventListener('click', () => {
      const modes: Array<'off' | 'linear' | 'arc'> = ['off', 'linear', 'arc'];
      const idx = modes.indexOf(this.velocityDrawMode);
      this.velocityDrawMode = modes[(idx + 1) % modes.length];
      if (this.velocityDrawMode === 'off') {
        velCurveBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4; font-weight: bold;';
        velCurveBtn.title = 'Velocity curve draw: off → linear → arc → off';
      } else {
        velCurveBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18); font-weight: bold;';
        velCurveBtn.title = `Velocity curve: ${this.velocityDrawMode} (click to cycle)`;
      }
      velCurveBtn.textContent = this.velocityDrawMode === 'arc' ? '⌒' : '~';
    });
    this.toolbarEl.appendChild(velCurveBtn);

    // Select dropdown
    const selectDropdown = document.createElement('select');
    selectDropdown.className = 'editor-select';
    selectDropdown.style.fontSize = '10px';
    selectDropdown.title = 'Advanced selection tools';
    const selectOptions: [string, string][] = [
      ['Select...', ''],
      ['Same Pitch', 'pitch'],
      ['Same Octave', 'octave'],
      ['Loop Region', 'loop'],
      ['High Velocity (>80)', 'vel-high'],
      ['Low Velocity (<50)', 'vel-low'],
      ['Similar Notes', 'similar'],
    ];
    for (const [label, val] of selectOptions) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      selectDropdown.appendChild(opt);
    }
    selectDropdown.addEventListener('change', () => {
      const val = selectDropdown.value;
      if (val === 'pitch' && this.track && this.selectedNotes.size > 0) {
        const firstIdx = this.selectedNotes.values().next().value;
        if (firstIdx !== undefined) this.selectByPitch(this.track.notes[firstIdx]?.pitch);
      } else if (val === 'octave' && this.track && this.selectedNotes.size > 0) {
        const firstIdx = this.selectedNotes.values().next().value;
        if (firstIdx !== undefined) this.selectByOctave(Math.floor(this.track.notes[firstIdx]?.pitch / 12));
      } else if (val === 'loop') {
        this.selectInLoopRegion();
      } else if (val === 'vel-high') {
        this.selectByVelocityRange(80, 127);
      } else if (val === 'vel-low') {
        this.selectByVelocityRange(1, 50);
      } else if (val === 'similar') {
        this.selectSimilar();
      }
      // Keep dropdown showing current selection so user sees what was picked
    });
    this.toolbarEl.appendChild(selectDropdown);

    // Articulation dropdown
    const artLabel = document.createElement('span');
    artLabel.style.cssText = 'font-size: 10px; color: rgba(212,178,78,0.55); text-transform: uppercase; letter-spacing: 0.08em;';
    artLabel.textContent = 'Art:';
    this.toolbarEl.appendChild(artLabel);

    const artSelect = document.createElement('select');
    artSelect.className = 'editor-select';
    artSelect.style.fontSize = '10px';
    artSelect.title = 'Default articulation for new notes (right-click note to change)';
    const artOptions: [string, Articulation][] = [
      ['Normal', 'normal'], ['Staccato', 'staccato'], ['Legato', 'legato'],
      ['Accent', 'accent'], ['Tenuto', 'tenuto'], ['Ghost', 'ghost'],
    ];
    for (const [label, val] of artOptions) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      artSelect.appendChild(opt);
    }
    artSelect.addEventListener('change', () => {
      this.defaultArticulation = artSelect.value as Articulation;
      // Apply to selected notes
      if (this.track && this.selectedNotes.size > 0) {
        const before: NoteSnapshot[] = [];
        for (const idx of this.selectedNotes) {
          if (idx < this.track.notes.length) before.push(this.snapshotNote(this.track.notes[idx]));
        }
        for (const idx of this.selectedNotes) {
          const n = this.track.notes[idx];
          if (n) n.articulation = this.defaultArticulation === 'normal' ? undefined : this.defaultArticulation;
        }
        const after: NoteSnapshot[] = [];
        for (const idx of this.selectedNotes) {
          if (idx < this.track.notes.length) after.push(this.snapshotNote(this.track.notes[idx]));
        }
        this.pushUndo({ type: 'articulation', before, after });
        this.commitNotes();
        this.draw();
      }
    });
    this.toolbarEl.appendChild(artSelect);

    const velLabel = document.createElement('span');
    velLabel.style.cssText = 'font-size: 10px; color: rgba(212,178,78,0.55); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;';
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
    durLabel.style.cssText = 'font-size: 10px; color: rgba(212,178,78,0.55); text-transform: uppercase; letter-spacing: 0.08em; margin-left: 8px;';
    durLabel.textContent = 'Duration:';
    this.toolbarEl.appendChild(durLabel);

    const durSelect = document.createElement('select');
    durSelect.className = 'editor-select';
    durSelect.style.fontSize = '10px';
    const durOptions: [string, number][] = [
      ['1/16', 0.0625], ['1/8T', 1/12], ['1/8', 0.125], ['1/4T', 1/6],
      ['1/4', 0.25], ['1/2', 0.5], ['1', 1], ['2', 2], ['4', 4],
    ];
    for (const [label, val] of durOptions) {
      const opt = document.createElement('option');
      opt.value = String(val);
      opt.textContent = label + ' beat';
      if (val === 1) opt.selected = true;
      durSelect.appendChild(opt);
    }
    durSelect.addEventListener('change', () => {
      this.defaultDuration = parseFloat(durSelect.value);
      this.draw();
    });
    this.toolbarEl.appendChild(durSelect);

    this.infoEl = document.createElement('div');
    this.infoEl.className = 'piano-roll-info';
    this.infoEl.textContent = 'Select a track to edit';
    this.toolbarEl.appendChild(this.infoEl);

    // Hint text
    this.hintEl = document.createElement('div');
    this.hintEl.style.cssText = 'font-size: 9px; color: rgba(212,178,78,0.4); margin-left: auto; white-space: nowrap;';
    this.hintEl.textContent = 'click: add \u00b7 dbl-click: delete \u00b7 drag: move \u00b7 \u2318Z: undo \u00b7 Alt+scroll: V-zoom';
    this.toolbarEl.appendChild(this.hintEl);

    this.container.appendChild(this.toolbarEl);

    // Minimap canvas (hidden by default)
    this.minimapCanvas = document.createElement('canvas');
    this.minimapCanvas.style.cssText = `display: none; width: 100%; height: ${this.minimapH}px; flex-shrink: 0; cursor: pointer; border-bottom: 1px solid rgba(212,178,78,0.1);`;
    this.minimapCanvas.addEventListener('mousedown', (e) => this.onMinimapMouseDown(e));
    this.minimapCanvas.addEventListener('mousemove', (e) => this.onMinimapMouseMove(e));
    this.minimapCanvas.addEventListener('mouseup', () => { this.minimapDrag = false; });
    this.minimapCanvas.addEventListener('mouseleave', () => { this.minimapDrag = false; });
    this.container.appendChild(this.minimapCanvas);
    this.minimapCtx = this.minimapCanvas.getContext('2d')!;

    // Empty state overlay
    this.emptyStateEl = document.createElement('div');
    this.emptyStateEl.style.cssText = 'position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; z-index: 2;';
    this.emptyStateEl.innerHTML = `<div style="text-align: center; color: rgba(212,178,78,0.4); font-family: 'Cormorant Garamond', serif; line-height: 2;">
      <div style="font-size: 28px; margin-bottom: 8px; opacity: 0.3;">\u266B</div>
      <div style="font-size: 14px; color: rgba(212,178,78,0.5);">Select a track to start editing</div>
      <div style="font-size: 11px; margin-top: 8px; color: rgba(212,178,78,0.35);">1. Click a track in the left panel</div>
      <div style="font-size: 11px; color: rgba(212,178,78,0.35);">2. Click to draw notes</div>
      <div style="font-size: 11px; color: rgba(212,178,78,0.35);">3. Drag edges to change length</div>
    </div>`;

    // Canvas
    const canvasContainer = document.createElement('div');
    canvasContainer.className = 'piano-roll-container';
    canvasContainer.style.position = 'relative';

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'piano-roll-canvas';
    canvasContainer.appendChild(this.canvas);
    canvasContainer.appendChild(this.emptyStateEl);

    // Tooltip
    this.tooltipEl = document.createElement('div');
    this.tooltipEl.style.cssText = 'position: absolute; pointer-events: none; z-index: 10; display: none; background: rgba(10, 14, 28, 0.9); color: rgba(212, 178, 78, 0.88); padding: 2px 6px; border-radius: 3px; font: 9px "Cormorant Garamond", serif; white-space: nowrap;';
    canvasContainer.appendChild(this.tooltipEl);

    this.container.appendChild(canvasContainer);

    this.ctx = this.canvas.getContext('2d')!;

    // Set up event listeners
    this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
    this.canvas.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    this.canvas.addEventListener('dblclick', (e) => this.onDoubleClick(e));
    this.canvas.addEventListener('mouseleave', () => { this.tooltipEl.style.display = 'none'; });
    this.canvas.addEventListener('contextmenu', (e) => this.onContextMenu(e));

    // Document-level mouseup to finalize loop drag even if released outside canvas
    document.addEventListener('mouseup', (e) => {
      if (this.isSettingLoop) {
        this.onMouseUp(e);
      }
    });

    // Key handler for delete, escape, undo/redo, copy/paste — only when piano roll tab is visible
    document.addEventListener('keydown', (e) => {
      if (this.container.offsetParent === null) return; // hidden tab
      if (document.activeElement !== this.canvas && document.activeElement !== document.body) return;

      // Step input mode gets first dibs on key events
      if (this.stepInputMode && this.handleStepInput(e)) return;

      const mod = e.metaKey || e.ctrlKey;

      if ((e.key === 'Delete' || e.key === 'Backspace') && this.selectedNotes.size > 0 && this.track) {
        e.preventDefault();
        this.deleteSelectedNotes();
        return;
      }

      if (e.key === 'Escape' && (this.loopStartBeat !== null || this.loopEndBeat !== null)) {
        this.clearLoop();
        return;
      }

      // Undo
      if (mod && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        this.undo();
        return;
      }

      // Redo (Cmd+Shift+Z or Cmd+Y)
      if ((mod && e.key === 'z' && e.shiftKey) || (mod && e.key === 'y')) {
        e.preventDefault();
        this.redo();
        return;
      }

      // Select all
      if (mod && e.key === 'a') {
        e.preventDefault();
        this.selectAll();
        return;
      }

      // Copy
      if (mod && e.key === 'c') {
        e.preventDefault();
        this.copySelectedNotes();
        return;
      }

      // Paste
      if (mod && e.key === 'v') {
        e.preventDefault();
        this.pasteNotes();
        return;
      }

      // Duplicate
      if (mod && e.key === 'd') {
        e.preventDefault();
        this.duplicateSelectedNotes();
        return;
      }

      // Quantize
      if (mod && e.key === 'q') {
        e.preventDefault();
        this.quantizeSelected();
        return;
      }

      // Split at playhead
      if (mod && e.key === 'b') {
        e.preventDefault();
        this.splitSelectedAtPlayhead();
        return;
      }

      // Join adjacent notes
      if (mod && e.key === 'j') {
        e.preventDefault();
        this.joinSelectedNotes();
        return;
      }

      // Transpose
      if (e.key === 'ArrowUp' && this.selectedNotes.size > 0) {
        e.preventDefault();
        this.transposeSelected(e.shiftKey ? 12 : 1);
        return;
      }
      if (e.key === 'ArrowDown' && this.selectedNotes.size > 0) {
        e.preventDefault();
        this.transposeSelected(e.shiftKey ? -12 : -1);
        return;
      }
    });

    // Resize observer
    const ro = new ResizeObserver(() => {
      this.resizeCanvas();
      if (this.showMinimap) this.resizeMinimap();
    });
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
      this.modeDrawBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
      this.modeSelectBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
      this.hintEl.textContent = 'click: add \u00b7 dbl-click: delete \u00b7 drag: move \u00b7 \u2318Z: undo \u00b7 \u2318Q: quantize \u00b7 Alt+scroll: V-zoom';
      this.canvas.style.cursor = 'crosshair';
    } else {
      this.modeSelectBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
      this.modeDrawBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
      this.hintEl.textContent = 'dbl-click: add \u00b7 marquee: drag-select \u00b7 \u2318Z: undo \u00b7 \u2318Q: quantize \u00b7 Alt+scroll: V-zoom';
      this.canvas.style.cursor = 'default';
    }
  }

  setSections(sections: Section[]): void {
    this.sections = sections;
    this.modeSectionsBtn.style.display = sections.length > 0 ? '' : 'none';
    this.draw();
  }

  setComposition(comp: Composition): void {
    this.composition = comp;
    this.updateScalePitchClasses();
    this.draw();
  }

  private toggleSections(): void {
    this.showSections = !this.showSections;
    if (this.showSections) {
      this.modeSectionsBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    } else {
      this.modeSectionsBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;';
    }
    this.draw();
  }

  private toggleGhostNotes(): void {
    this.showGhostNotes = !this.showGhostNotes;
    if (this.showGhostNotes) {
      this.modeGhostBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    } else {
      this.modeGhostBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;';
    }
    this.draw();
  }

  private toggleSnapToScale(): void {
    this.snapToScale = !this.snapToScale;
    if (this.snapToScale) {
      this.modeScaleBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    } else {
      this.modeScaleBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 4px; opacity: 0.4;';
    }
    this.draw();
  }

  private toggleVelocityLane(): void {
    this.showVelocityLane = !this.showVelocityLane;
    if (this.showVelocityLane) {
      this.modeVelBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
    } else {
      this.modeVelBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; margin-right: 8px; opacity: 0.4;';
    }
    this.draw();
  }

  private updateScalePitchClasses(): void {
    this.scalePitchClasses.clear();
    if (!this.composition?.metadata?.key) return;
    const key = this.composition.metadata.key;
    const intervals = SCALE_INTERVALS[key.mode] ?? SCALE_INTERVALS.major;
    const rootIdx = NOTE_NAMES.indexOf(key.root);
    if (rootIdx < 0) return;
    for (const interval of intervals) {
      this.scalePitchClasses.add((rootIdx + interval) % 12);
    }
  }

  private snapPitch(pitch: number): number {
    if (!this.snapToScale || this.scalePitchClasses.size === 0) return pitch;
    if (this.scalePitchClasses.has(((pitch % 12) + 12) % 12)) return pitch;
    for (let d = 1; d <= 6; d++) {
      const up = pitch + d;
      if (up <= PITCH_MAX && this.scalePitchClasses.has(up % 12)) return up;
      const down = pitch - d;
      if (down >= PITCH_MIN && this.scalePitchClasses.has(((down % 12) + 12) % 12)) return down;
    }
    return pitch;
  }

  private nextScalePitch(pitch: number, direction: 1 | -1): number {
    for (let step = 1; step <= 12; step++) {
      const candidate = pitch + step * direction;
      if (candidate < PITCH_MIN || candidate > PITCH_MAX) return pitch;
      if (this.scalePitchClasses.has(((candidate % 12) + 12) % 12)) return candidate;
    }
    return pitch;
  }

  private quantizeSelected(): void {
    if (!this.track || !this.trackId || this.selectedNotes.size === 0) return;
    const beforeSnapshots: NoteSnapshot[] = [];
    for (const idx of this.selectedNotes) {
      if (idx < this.track.notes.length) {
        beforeSnapshots.push(this.snapshotNote(this.track.notes[idx]));
      }
    }
    for (const idx of this.selectedNotes) {
      const n = this.track.notes[idx];
      if (n) n.startBeat = this.snapBeat(n.startBeat);
    }
    const afterSnapshots: NoteSnapshot[] = [];
    for (const idx of this.selectedNotes) {
      if (idx < this.track.notes.length) {
        afterSnapshots.push(this.snapshotNote(this.track.notes[idx]));
      }
    }
    const changed = beforeSnapshots.some((s, i) =>
      i < afterSnapshots.length && Math.abs(s.startBeat - afterSnapshots[i].startBeat) > 0.001
    );
    if (changed) {
      this.pushUndo({ type: 'move', before: beforeSnapshots, after: afterSnapshots });
    }
    this.commitNotes();
    this.draw();
  }

  private transposeSelected(semitones: number): void {
    if (!this.track || !this.trackId || this.selectedNotes.size === 0) return;
    const beforeSnapshots: NoteSnapshot[] = [];
    for (const idx of this.selectedNotes) {
      if (idx < this.track.notes.length) {
        beforeSnapshots.push(this.snapshotNote(this.track.notes[idx]));
      }
    }
    for (const idx of this.selectedNotes) {
      const n = this.track.notes[idx];
      if (!n) continue;
      if (this.snapToScale && this.scalePitchClasses.size > 0 && Math.abs(semitones) === 1) {
        n.pitch = this.nextScalePitch(n.pitch, semitones > 0 ? 1 : -1);
      } else {
        n.pitch = Math.max(PITCH_MIN, Math.min(PITCH_MAX, n.pitch + semitones));
      }
    }
    const afterSnapshots: NoteSnapshot[] = [];
    for (const idx of this.selectedNotes) {
      if (idx < this.track.notes.length) {
        afterSnapshots.push(this.snapshotNote(this.track.notes[idx]));
      }
    }
    const changed = beforeSnapshots.some((s, i) =>
      i < afterSnapshots.length && s.pitch !== afterSnapshots[i].pitch
    );
    if (changed) {
      this.pushUndo({ type: 'move', before: beforeSnapshots, after: afterSnapshots });
    }
    this.commitNotes();
    this.draw();
  }

  setTrack(track: Track | null): void {
    this.track = track;
    this.trackId = track?.id ?? null;
    this.selectedNotes.clear();
    this.undoStack = [];
    this.redoStack = [];

    if (track) {
      if (track.notes.length === 0) {
        this.emptyStateEl.style.display = 'flex';
        this.emptyStateEl.innerHTML = `<div style="text-align: center; color: rgba(212,178,78,0.4); font-family: 'Cormorant Garamond', serif;">
          <div style="font-size: 13px; color: rgba(212,178,78,0.45);">Click anywhere to place your first note</div>
        </div>`;
      } else {
        this.emptyStateEl.style.display = 'none';
      }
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

  getPlayheadBeat(): number {
    return this.playheadBeat;
  }

  getContainer(): HTMLElement {
    return this.container;
  }

  setPlaying(playing: boolean): void {
    this.isPlaying = playing;
    if (playing) {
      this.autoFollow = true;
    }
  }

  onLoopChange(cb: (start: number | null, end: number | null) => void): void {
    this.loopChangeCallback = cb;
  }

  private emitLoopChange(): void {
    this.loopChangeCallback?.(this.loopStartBeat, this.loopEndBeat);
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
      const targetX = PIANO_KEY_WIDTH + this.gridW * 0.25;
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
  private get keyHeight(): number { return KEY_HEIGHT * this.zoomY; }
  private get beatWidth(): number { return BEAT_WIDTH * this.zoomX; }
  private get gridW(): number { return this.canvasW - PIANO_KEY_WIDTH; }
  private get velocityLaneHeight(): number { return this.showVelocityLane ? VELOCITY_LANE_H : 0; }
  private get gridBottom(): number { return this.canvasH - this.velocityLaneHeight; }
  private get gridH(): number { return this.canvasH - RULER_HEIGHT - this.velocityLaneHeight; }
  private get visiblePitchRows(): number { return Math.floor(this.gridH / this.keyHeight); }

  // Convert pitch to Y position (higher pitches at top)
  private pitchToY(pitch: number): number {
    return RULER_HEIGHT + (PITCH_MAX - pitch - this.scrollY) * this.keyHeight;
  }

  // Convert Y position to pitch
  private yToPitch(y: number): number {
    return Math.floor(PITCH_MAX - ((y - RULER_HEIGHT) / this.keyHeight) - this.scrollY);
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
    const result = Math.round((beat - 1) / grid) * grid + 1;
    return Math.round(result * 10000) / 10000; // 4 decimal precision for triplets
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
    const minScrollY = 0;
    const maxScrollY = Math.max(0, PITCH_RANGE - visRows + 1);
    this.scrollY = Math.max(minScrollY, Math.min(maxScrollY, this.scrollY));

    // Horizontal: keep within [0, totalBeats - visible beats]
    const visBeats = this.gridW / this.beatWidth;
    this.scrollX = Math.max(0, Math.min(this.totalBeats - visBeats, this.scrollX));
  }

  // ── Undo/Redo ──

  private snapshotNote(note: Note): NoteSnapshot {
    return {
      pitch: note.pitch,
      startBeat: note.startBeat,
      duration: note.duration,
      velocity: note.velocity,
      articulation: note.articulation,
    };
  }

  private pushUndo(action: UndoAction): void {
    this.undoStack.push(action);
    if (this.undoStack.length > MAX_UNDO) this.undoStack.shift();
    this.redoStack = [];
  }

  private findNoteIndex(snap: NoteSnapshot): number {
    if (!this.track) return -1;
    const eps = 0.001;
    return this.track.notes.findIndex(n =>
      n.pitch === snap.pitch &&
      Math.abs(n.startBeat - snap.startBeat) < eps &&
      Math.abs(n.duration - snap.duration) < eps &&
      Math.abs(n.velocity - snap.velocity) < eps &&
      (n.articulation ?? 'normal') === (snap.articulation ?? 'normal')
    );
  }

  private applyUndoAction(action: UndoAction, reverse: boolean): void {
    if (!this.track) return;

    const doAdd = (snaps: NoteSnapshot[]) => {
      for (const s of snaps) {
        this.track!.notes.push({
          ...s,
          trackId: this.trackId!,
        });
      }
    };

    const doRemove = (snaps: NoteSnapshot[]) => {
      // Remove from end to avoid index shifting
      const indices = snaps.map(s => this.findNoteIndex(s)).filter(i => i >= 0).sort((a, b) => b - a);
      for (const idx of indices) {
        this.track!.notes.splice(idx, 1);
      }
    };

    const doReplace = (from: NoteSnapshot[], to: NoteSnapshot[]) => {
      for (let i = 0; i < from.length; i++) {
        const idx = this.findNoteIndex(from[i]);
        if (idx >= 0) {
          const note = this.track!.notes[idx];
          note.pitch = to[i].pitch;
          note.startBeat = to[i].startBeat;
          note.duration = to[i].duration;
          note.velocity = to[i].velocity;
          note.articulation = to[i].articulation;
        }
      }
    };

    switch (action.type) {
      case 'add':
      case 'paste':
        if (reverse) doRemove(action.added);
        else doAdd(action.added);
        break;
      case 'delete':
        if (reverse) doAdd(action.deleted);
        else doRemove(action.deleted);
        break;
      case 'move':
      case 'resize':
      case 'velocity':
      case 'articulation':
        if (reverse) doReplace(action.after, action.before);
        else doReplace(action.before, action.after);
        break;
      case 'compound':
        if (reverse) {
          doRemove(action.added);
          doAdd(action.deleted);
        } else {
          doRemove(action.deleted);
          doAdd(action.added);
        }
        break;
    }
  }

  private undo(): void {
    if (this.undoStack.length === 0 || !this.track) return;
    const action = this.undoStack.pop()!;
    this.applyUndoAction(action, true);
    this.redoStack.push(action);
    this.selectedNotes.clear();
    this.commitNotes();
    this.draw();
  }

  private redo(): void {
    if (this.redoStack.length === 0 || !this.track) return;
    const action = this.redoStack.pop()!;
    this.applyUndoAction(action, false);
    this.undoStack.push(action);
    this.selectedNotes.clear();
    this.commitNotes();
    this.draw();
  }

  // ── Selection / Clipboard ──

  private selectAll(): void {
    if (!this.track) return;
    this.selectedNotes.clear();
    for (let i = 0; i < this.track.notes.length; i++) {
      this.selectedNotes.add(i);
    }
    this.draw();
  }

  private selectByPredicate(pred: (note: Note, idx: number) => boolean): void {
    if (!this.track) return;
    this.selectedNotes.clear();
    for (let i = 0; i < this.track.notes.length; i++) {
      if (pred(this.track.notes[i], i)) this.selectedNotes.add(i);
    }
    this.draw();
  }

  private selectByPitch(pitch: number): void {
    this.selectByPredicate(n => n.pitch === pitch);
  }

  private selectByOctave(octave: number): void {
    this.selectByPredicate(n => Math.floor(n.pitch / 12) === octave);
  }

  private selectByVelocityRange(min: number, max: number): void {
    this.selectByPredicate(n => n.velocity >= min && n.velocity <= max);
  }

  private selectByBeatRange(start: number, end: number): void {
    this.selectByPredicate(n => n.startBeat + n.duration > start && n.startBeat < end);
  }

  private selectInLoopRegion(): void {
    if (this.loopStartBeat !== null && this.loopEndBeat !== null) {
      this.selectByBeatRange(this.loopStartBeat, this.loopEndBeat);
    }
  }

  private selectSimilar(): void {
    if (!this.track || this.selectedNotes.size === 0) return;
    const refNotes = Array.from(this.selectedNotes).map(i => this.track!.notes[i]).filter(Boolean);
    if (refNotes.length === 0) return;
    const refPitches = new Set(refNotes.map(n => n.pitch));
    const refDurs = refNotes.map(n => n.duration);
    const avgDur = refDurs.reduce((a, b) => a + b, 0) / refDurs.length;
    this.selectByPredicate(n => refPitches.has(n.pitch) && Math.abs(n.duration - avgDur) <= avgDur * 0.25);
  }

  // ── Step Input ──

  private toggleStepInput(): void {
    this.stepInputMode = !this.stepInputMode;
    if (this.stepInputMode) {
      this.modeStepBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 1; color: rgba(100,200,200,0.9); background: rgba(100,200,200,0.15);';
      this.stepCursor = this.playheadBeat;
      this.stepInputKeys.clear();
    } else {
      this.modeStepBtn.style.cssText = 'font-size: 13px; padding: 2px 6px; opacity: 0.4;';
    }
    this.draw();
  }

  private static STEP_KEY_MAP: Record<string, number> = {
    // White keys: A=C, S=D, D=E, F=F, G=G, H=A, J=B, K=C+
    'a': 0, 's': 2, 'd': 4, 'f': 5, 'g': 7, 'h': 9, 'j': 11, 'k': 12,
    // Black keys: W=C#, E=D#, T=F#, Y=G#, U=A#
    'w': 1, 'e': 3, 't': 6, 'y': 8, 'u': 10,
  };

  private handleStepInput(e: KeyboardEvent): boolean {
    if (!this.stepInputMode || !this.track || !this.trackId) return false;
    const mod = e.metaKey || e.ctrlKey;

    // Let Cmd/Ctrl combos pass through
    if (mod) return false;

    // Octave shift
    if (e.key === 'z' || e.key === 'Z') {
      e.preventDefault();
      this.stepBaseOctave = Math.max(1, this.stepBaseOctave - 1);
      return true;
    }
    if (e.key === 'x' || e.key === 'X') {
      e.preventDefault();
      this.stepBaseOctave = Math.min(7, this.stepBaseOctave + 1);
      return true;
    }

    // Space = rest (advance cursor)
    if (e.key === ' ') {
      e.preventDefault();
      this.stepCursor += this.defaultDuration;
      this.draw();
      return true;
    }

    // Backspace = undo last note + move cursor back
    if (e.key === 'Backspace') {
      e.preventDefault();
      this.undo();
      this.stepCursor = Math.max(1, this.stepCursor - this.defaultDuration);
      this.draw();
      return true;
    }

    // Arrow keys for cursor movement
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this.stepCursor = Math.max(1, this.stepCursor - this.defaultDuration);
      this.draw();
      return true;
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this.stepCursor += this.defaultDuration;
      this.draw();
      return true;
    }

    // Escape exits step input
    if (e.key === 'Escape') {
      e.preventDefault();
      this.toggleStepInput();
      return true;
    }

    // Note entry
    const semitone = PianoRoll.STEP_KEY_MAP[e.key.toLowerCase()];
    if (semitone !== undefined) {
      e.preventDefault();
      this.stepInputKeys.add(e.key.toLowerCase());
      // Chord accumulation: wait ~80ms for more keys
      if (this.stepInputTimer) clearTimeout(this.stepInputTimer);
      this.stepInputTimer = setTimeout(() => this.commitStepChord(), 80);
      return true;
    }

    return false;
  }

  private commitStepChord(): void {
    if (!this.track || !this.trackId || this.stepInputKeys.size === 0) return;
    this.stepInputTimer = null;
    const artVal = this.defaultArticulation === 'normal' ? undefined : this.defaultArticulation;
    const added: NoteSnapshot[] = [];

    for (const key of this.stepInputKeys) {
      const semitone = PianoRoll.STEP_KEY_MAP[key];
      if (semitone === undefined) continue;
      const pitch = this.stepBaseOctave * 12 + 12 + semitone; // +12 because MIDI octave -1 starts at 0
      if (pitch < PITCH_MIN || pitch > PITCH_MAX) continue;

      const snap = this.snapPitch(pitch);
      const newNote = {
        pitch: snap,
        startBeat: this.stepCursor,
        duration: this.defaultDuration,
        velocity: this.defaultVelocity,
        articulation: artVal,
        trackId: this.trackId!,
      };
      this.track.notes.push(newNote);
      added.push(this.snapshotNote(newNote));
    }

    if (added.length > 0) {
      this.pushUndo({ type: 'add', added });
      this.stepCursor += this.defaultDuration;
      this.commitNotes();
    }

    this.stepInputKeys.clear();
    this.draw();
  }

  // ── Minimap ──

  private toggleMinimap(): void {
    this.showMinimap = !this.showMinimap;
    this.minimapCanvas.style.display = this.showMinimap ? 'block' : 'none';
    if (this.showMinimap) {
      this.modeMinimapBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; opacity: 1; color: rgba(212,178,78,0.95); background: rgba(212,178,78,0.18);';
      this.resizeMinimap();
    } else {
      this.modeMinimapBtn.style.cssText = 'font-size: 11px; padding: 2px 6px; opacity: 0.4;';
    }
  }

  private resizeMinimap(): void {
    const parent = this.minimapCanvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    this.minimapCanvas.width = rect.width * dpr;
    this.minimapCanvas.height = this.minimapH * dpr;
    this.minimapCanvas.style.width = rect.width + 'px';
    this.minimapCanvas.style.height = this.minimapH + 'px';
    this.minimapCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawMinimap();
  }

  private drawMinimap(): void {
    if (!this.showMinimap) return;
    const ctx = this.minimapCtx;
    const w = this.minimapCanvas.width / (window.devicePixelRatio || 1);
    const h = this.minimapH;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(5, 8, 16, 0.95)';
    ctx.fillRect(0, 0, w, h);

    const totalBeats = this.totalBeats;
    const xScale = w / totalBeats;
    const yScale = h / PITCH_RANGE;

    // Section color bands
    if (this.showSections && this.sections.length > 0) {
      for (const sec of this.sections) {
        const [r, g, b] = SECTION_COLORS_CANVAS[sec.type] ?? [150, 150, 150];
        const x1 = (sec.startBeat - 1) * xScale;
        const x2 = (sec.endBeat - 1) * xScale;
        ctx.fillStyle = `rgba(${r},${g},${b},0.12)`;
        ctx.fillRect(x1, 0, x2 - x1, h);
      }
    }

    // Ghost notes from other tracks
    if (this.showGhostNotes && this.composition) {
      for (const track of this.composition.tracks) {
        if (track.id === this.trackId) continue;
        if (track.muted) continue;
        const colorHex = INSTRUMENT_COLORS[track.instrument] || '#666666';
        const [r, g, b] = hexToRgb(colorHex);
        ctx.fillStyle = `rgba(${r},${g},${b},0.2)`;
        for (const note of track.notes) {
          const nx = (note.startBeat - 1) * xScale;
          const ny = (PITCH_MAX - note.pitch) * yScale;
          const nw = Math.max(1, note.duration * xScale);
          ctx.fillRect(nx, ny, nw, Math.max(1, yScale));
        }
      }
    }

    // Current track notes
    if (this.track) {
      for (let i = 0; i < this.track.notes.length; i++) {
        const note = this.track.notes[i];
        const nx = (note.startBeat - 1) * xScale;
        const ny = (PITCH_MAX - note.pitch) * yScale;
        const nw = Math.max(1, note.duration * xScale);
        const isSelected = this.selectedNotes.has(i);
        ctx.fillStyle = isSelected ? 'rgba(212, 178, 78, 0.88)' : 'rgba(65, 130, 225, 0.7)';
        ctx.fillRect(nx, ny, nw, Math.max(1, yScale));
      }
    }

    // Viewport rectangle
    const vpLeft = this.scrollX * xScale;
    const visBeatCount = this.gridW / this.beatWidth;
    const vpWidth = visBeatCount * xScale;
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(vpLeft, 0, vpWidth, h);
    ctx.fillStyle = 'rgba(212, 178, 78, 0.04)';
    ctx.fillRect(vpLeft, 0, vpWidth, h);

    // Playhead
    const phX = (this.playheadBeat - 1) * xScale;
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(phX, 0);
    ctx.lineTo(phX, h);
    ctx.stroke();
  }

  private onMinimapMouseDown(e: MouseEvent): void {
    this.minimapDrag = true;
    this.minimapJumpTo(e);
  }

  private onMinimapMouseMove(e: MouseEvent): void {
    if (!this.minimapDrag) return;
    this.minimapJumpTo(e);
  }

  private minimapJumpTo(e: MouseEvent): void {
    const rect = this.minimapCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const w = rect.width;
    const visBeatCount = this.gridW / this.beatWidth;
    const beat = (mx / w) * this.totalBeats;
    this.scrollX = beat - visBeatCount / 2;
    this.clampScroll();
    this.draw();
  }

  private drawStepCursor(): void {
    if (!this.stepInputMode) return;
    const ctx = this.ctx;
    const x = this.beatToX(this.stepCursor);
    const xEnd = this.beatToX(this.stepCursor + this.defaultDuration);
    if (xEnd < PIANO_KEY_WIDTH || x > this.canvasW) return;

    // Teal/cyan vertical band
    ctx.fillStyle = 'rgba(100, 200, 200, 0.08)';
    ctx.fillRect(x, RULER_HEIGHT, xEnd - x, this.gridBottom - RULER_HEIGHT);

    // Left edge line
    ctx.strokeStyle = 'rgba(100, 200, 200, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, RULER_HEIGHT);
    ctx.lineTo(x, this.gridBottom);
    ctx.stroke();

    // Octave indicator text
    ctx.fillStyle = 'rgba(100, 200, 200, 0.6)';
    ctx.font = '9px "Cormorant Garamond", serif';
    ctx.fillText(`Oct ${this.stepBaseOctave}`, x + 3, RULER_HEIGHT + 12);
  }

  private copySelectedNotes(): void {
    if (!this.track || this.selectedNotes.size === 0) return;
    const snaps: NoteSnapshot[] = [];
    let minBeat = Infinity;
    for (const idx of this.selectedNotes) {
      const note = this.track.notes[idx];
      if (note) {
        snaps.push(this.snapshotNote(note));
        if (note.startBeat < minBeat) minBeat = note.startBeat;
      }
    }
    this.clipboard = { notes: snaps, baseStartBeat: minBeat };
  }

  private pasteNotes(): void {
    if (!this.clipboard || !this.track || !this.trackId) return;
    const offset = this.playheadBeat - this.clipboard.baseStartBeat;
    const added: NoteSnapshot[] = [];
    for (const snap of this.clipboard.notes) {
      const newSnap: NoteSnapshot = {
        ...snap,
        startBeat: Math.round((snap.startBeat + offset) * 10000) / 10000,
      };
      added.push(newSnap);
      this.track.notes.push({ ...newSnap, trackId: this.trackId });
    }
    this.pushUndo({ type: 'paste', added });
    // Select pasted notes
    this.selectedNotes.clear();
    const len = this.track.notes.length;
    for (let i = len - added.length; i < len; i++) {
      this.selectedNotes.add(i);
    }
    this.commitNotes();
    this.draw();
  }

  private duplicateSelectedNotes(): void {
    if (!this.track || !this.trackId || this.selectedNotes.size === 0) return;
    // Compute selection span
    let minBeat = Infinity, maxBeat = -Infinity;
    const snaps: NoteSnapshot[] = [];
    for (const idx of this.selectedNotes) {
      const note = this.track.notes[idx];
      if (note) {
        snaps.push(this.snapshotNote(note));
        if (note.startBeat < minBeat) minBeat = note.startBeat;
        const end = note.startBeat + note.duration;
        if (end > maxBeat) maxBeat = end;
      }
    }
    const span = maxBeat - minBeat;
    const added: NoteSnapshot[] = [];
    for (const snap of snaps) {
      const newSnap: NoteSnapshot = {
        ...snap,
        startBeat: Math.round((snap.startBeat + span) * 10000) / 10000,
      };
      added.push(newSnap);
      this.track.notes.push({ ...newSnap, trackId: this.trackId });
    }
    this.pushUndo({ type: 'paste', added });
    // Select duplicated notes
    this.selectedNotes.clear();
    const len = this.track.notes.length;
    for (let i = len - added.length; i < len; i++) {
      this.selectedNotes.add(i);
    }
    this.commitNotes();
    this.draw();
  }

  // ── Drawing ──

  private draw(): void {
    const ctx = this.ctx;
    const w = this.canvasW;
    const h = this.canvasH;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = 'rgba(5, 8, 16, 0.9)';
    ctx.fillRect(0, 0, w, h);

    // Draw order
    this.drawSectionBands();
    this.drawRuler();
    this.drawRulerSectionStrips();
    this.drawGrid();
    this.drawSectionBoundaries();
    this.drawLoopOverlay();

    if (this.track) {
      this.drawGhostNotes();
      this.drawNotes();
    }

    this.drawMarquee();
    this.drawStepCursor();
    this.drawVelocityLane();
    this.drawSectionLabels();
    this.drawPlayhead();
    this.drawPianoKeys();
    this.drawMinimap();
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
        ? 'rgba(212, 178, 78, 0.55)'
        : 'rgba(212, 178, 78, 0.15)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(x, isMeasure ? RULER_HEIGHT * 0.3 : RULER_HEIGHT * 0.6);
      ctx.lineTo(x, RULER_HEIGHT);
      ctx.stroke();

      if (isMeasure) {
        ctx.fillStyle = 'rgba(212, 178, 78, 0.65)';
        ctx.font = '9px "Cormorant Garamond", serif';
        ctx.fillText(String(beat), x + 3, 11);
      }
    }

    // Subdivision ticks in ruler
    if (this.defaultDuration < 1) {
      const subPerBeat = Math.round(1 / this.defaultDuration);
      const subWidth = this.beatWidth / subPerBeat;
      if (subWidth >= 6) {
        const isTriplet = (subPerBeat === 3 || subPerBeat === 6 || subPerBeat === 12);
        for (let beat = startBeat; beat <= Math.min(endBeat, this.totalBeats); beat++) {
          for (let s = 1; s < subPerBeat; s++) {
            const x = this.beatToX(beat + s / subPerBeat);
            if (x < PIANO_KEY_WIDTH || x > w) continue;
            ctx.strokeStyle = isTriplet
              ? 'rgba(160, 120, 200, 0.15)'
              : 'rgba(212, 178, 78, 0.1)';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(x, RULER_HEIGHT * 0.75);
            ctx.lineTo(x, RULER_HEIGHT);
            ctx.stroke();
          }
        }
      }
    }

    // Bottom border
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.15)';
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
    ctx.fillStyle = 'rgba(212, 178, 78, 0.06)';
    ctx.fillRect(x1, RULER_HEIGHT, x2 - x1, this.gridBottom - RULER_HEIGHT);

    // Ruler area highlight (brighter)
    ctx.fillStyle = 'rgba(212, 178, 78, 0.18)';
    ctx.fillRect(x1, 0, x2 - x1, RULER_HEIGHT);

    // Edge lines
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.65)';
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
    ctx.fillStyle = 'rgba(212, 178, 78, 0.75)';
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
    const gb = this.gridBottom;

    // Horizontal lines (pitch rows)
    for (let pitch = PITCH_MIN; pitch <= PITCH_MAX; pitch++) {
      const y = this.pitchToY(pitch);
      if (y < RULER_HEIGHT || y > gb) continue;

      // Alternate row colors for black vs white keys
      const isBlack = BLACK_KEYS.has(pitch % 12);
      ctx.fillStyle = isBlack ? 'rgba(5, 8, 16, 0.6)' : 'rgba(10, 14, 28, 0.4)';
      ctx.fillRect(PIANO_KEY_WIDTH, y, w - PIANO_KEY_WIDTH, this.keyHeight);

      // Dim non-scale rows when snap-to-scale is on
      if (this.snapToScale && this.scalePitchClasses.size > 0 && !this.scalePitchClasses.has(((pitch % 12) + 12) % 12)) {
        ctx.fillStyle = 'rgba(5, 8, 16, 0.3)';
        ctx.fillRect(PIANO_KEY_WIDTH, y, w - PIANO_KEY_WIDTH, this.keyHeight);
      }

      // Subtle line
      ctx.strokeStyle = 'rgba(212, 178, 78, 0.04)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(PIANO_KEY_WIDTH, y);
      ctx.lineTo(w, y);
      ctx.stroke();

      // C notes get a brighter line
      if (pitch % 12 === 0) {
        ctx.strokeStyle = 'rgba(212, 178, 78, 0.15)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(PIANO_KEY_WIDTH, y + this.keyHeight);
        ctx.lineTo(w, y + this.keyHeight);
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
        ? 'rgba(212, 178, 78, 0.18)'
        : 'rgba(212, 178, 78, 0.05)';
      ctx.lineWidth = isMeasure ? 1 : 0.5;
      ctx.beginPath();
      ctx.moveTo(x, RULER_HEIGHT);
      ctx.lineTo(x, gb);
      ctx.stroke();
    }

    // Subdivision lines when duration < 1 beat
    if (this.defaultDuration < 1) {
      const subPerBeat = Math.round(1 / this.defaultDuration);
      const subWidth = this.beatWidth / subPerBeat;
      if (subWidth >= 6) {
        const isTriplet = (subPerBeat === 3 || subPerBeat === 6 || subPerBeat === 12);
        for (let beat = startBeat; beat <= Math.min(endBeat, this.totalBeats); beat++) {
          for (let s = 1; s < subPerBeat; s++) {
            const x = this.beatToX(beat + s / subPerBeat);
            if (x < PIANO_KEY_WIDTH || x > w) continue;
            ctx.strokeStyle = isTriplet
              ? 'rgba(160, 120, 200, 0.08)'
              : 'rgba(212, 178, 78, 0.03)';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(x, RULER_HEIGHT);
            ctx.lineTo(x, gb);
            ctx.stroke();
          }
        }
      }
    }
  }

  private drawPianoKeys(): void {
    const ctx = this.ctx;
    const gb = this.gridBottom;

    // Piano key background
    ctx.fillStyle = 'rgba(5, 8, 16, 0.95)';
    ctx.fillRect(0, RULER_HEIGHT, PIANO_KEY_WIDTH, gb - RULER_HEIGHT);

    // Corner piece (top-left above piano keys, beside ruler)
    ctx.fillStyle = 'rgba(5, 8, 16, 0.95)';
    ctx.fillRect(0, 0, PIANO_KEY_WIDTH, RULER_HEIGHT);

    // Border
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PIANO_KEY_WIDTH, RULER_HEIGHT);
    ctx.lineTo(PIANO_KEY_WIDTH, gb);
    ctx.stroke();

    for (let pitch = PITCH_MIN; pitch <= PITCH_MAX; pitch++) {
      const y = this.pitchToY(pitch);
      if (y < -this.keyHeight || y > gb) continue;

      const isBlack = BLACK_KEYS.has(pitch % 12);

      if (isBlack) {
        ctx.fillStyle = 'rgba(20, 24, 40, 0.8)';
        ctx.fillRect(0, y, PIANO_KEY_WIDTH * 0.65, this.keyHeight);
      }

      // Label C notes (hide when too small to read)
      if (pitch % 12 === 0 && this.keyHeight >= 8) {
        ctx.fillStyle = 'rgba(212, 178, 78, 0.65)';
        ctx.font = `${Math.min(9, this.keyHeight - 1)}px "Cormorant Garamond", serif`;
        ctx.fillText(pitchLabel(pitch), 2, y + this.keyHeight - 1);
      }

      // Scale tone indicator
      if (this.snapToScale && this.scalePitchClasses.size > 0 && this.scalePitchClasses.has(((pitch % 12) + 12) % 12)) {
        ctx.fillStyle = 'rgba(212, 178, 78, 0.65)';
        ctx.beginPath();
        ctx.arc(PIANO_KEY_WIDTH - 5, y + this.keyHeight / 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawGhostNotes(): void {
    if (!this.showGhostNotes || !this.composition || !this.trackId) return;
    const ctx = this.ctx;
    const gb = this.gridBottom;

    for (const track of this.composition.tracks) {
      if (track.id === this.trackId) continue;
      if (track.muted) continue;

      const colorHex = INSTRUMENT_COLORS[track.instrument] || '#666666';
      const [r, g, b] = hexToRgb(colorHex);

      for (const note of track.notes) {
        const x = this.beatToX(note.startBeat);
        const y = this.pitchToY(note.pitch);
        const w = note.duration * this.beatWidth;

        if (x + w < PIANO_KEY_WIDTH || x > this.canvasW) continue;
        if (y + this.keyHeight < RULER_HEIGHT || y > gb) continue;

        ctx.fillStyle = `rgba(${r},${g},${b},0.15)`;
        const radius = 2;
        this.roundRect(ctx, x, y + 1, w - 1, this.keyHeight - 2, radius);
        ctx.fill();
      }
    }
  }

  private drawNotes(): void {
    if (!this.track) return;
    const ctx = this.ctx;
    const gb = this.gridBottom;

    for (let i = 0; i < this.track.notes.length; i++) {
      const note = this.track.notes[i];
      const x = this.beatToX(note.startBeat);
      const y = this.pitchToY(note.pitch);
      const w = note.duration * this.beatWidth;

      if (x + w < PIANO_KEY_WIDTH || x > this.canvasW) continue;
      if (y + this.keyHeight < 0 || y > gb) continue;

      const isSelected = this.selectedNotes.has(i);
      const isHover = i === this.hoverNoteIndex;

      // Note body
      const alpha = 0.3 + (note.velocity / 127) * 0.5;
      ctx.fillStyle = isSelected
        ? `rgba(212, 178, 78, ${alpha + 0.2})`
        : `rgba(65, 130, 225, ${alpha})`;
      const radius = 2;
      this.roundRect(ctx, x, y + 1, w - 1, this.keyHeight - 2, radius);
      ctx.fill();

      // Border
      ctx.strokeStyle = isSelected
        ? 'rgba(212, 178, 78, 0.88)'
        : isHover
          ? 'rgba(100, 160, 255, 0.6)'
          : 'rgba(65, 130, 225, 0.3)';
      ctx.lineWidth = isSelected ? 1.5 : 0.5;
      this.roundRect(ctx, x, y + 1, w - 1, this.keyHeight - 2, radius);
      ctx.stroke();

      // Resize handle (right edge)
      if (isHover || isSelected) {
        ctx.fillStyle = 'rgba(212, 178, 78, 0.65)';
        ctx.fillRect(x + w - 4, y + 2, 3, this.keyHeight - 4);
      }

      // Articulation indicator
      const art = note.articulation;
      if (art && art !== 'normal') {
        const artColors: Record<string, string> = {
          staccato: 'rgba(255,165,0,0.8)',
          legato: 'rgba(80,200,80,0.8)',
          accent: 'rgba(255,70,70,0.8)',
          tenuto: 'rgba(80,140,255,0.8)',
          ghost: 'rgba(150,150,150,0.6)',
        };
        const artLetters: Record<string, string> = {
          staccato: 'S', legato: 'L', accent: 'A', tenuto: 'T', ghost: 'G',
        };
        // Left edge stripe
        ctx.fillStyle = artColors[art] || 'rgba(150,150,150,0.6)';
        ctx.fillRect(x, y + 1, 2, this.keyHeight - 2);
        // Letter indicator (only if note is wide enough and tall enough)
        if (w > 12 && this.keyHeight >= 8) {
          ctx.font = `${Math.min(8, this.keyHeight - 3)}px "Cormorant Garamond", serif`;
          ctx.fillText(artLetters[art] || '', x + 4, y + this.keyHeight - 2);
        }
      }
    }
  }

  private drawMarquee(): void {
    if (!this.marqueeRect) return;
    const ctx = this.ctx;
    const { x1, y1, x2, y2 } = this.marqueeRect;
    const rx = Math.min(x1, x2);
    const ry = Math.min(y1, y2);
    const rw = Math.abs(x2 - x1);
    const rh = Math.abs(y2 - y1);

    // Semi-transparent fill
    ctx.fillStyle = 'rgba(212, 178, 78, 0.1)';
    ctx.fillRect(rx, ry, rw, rh);

    // Dashed border
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.65)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.setLineDash([]);
  }

  private drawVelocityLane(): void {
    if (!this.showVelocityLane || !this.track) return;
    const ctx = this.ctx;
    const w = this.canvasW;
    const gb = this.gridBottom;
    const laneH = VELOCITY_LANE_H;
    const laneTop = gb;

    // Dark background
    ctx.fillStyle = 'rgba(5, 8, 16, 0.95)';
    ctx.fillRect(0, laneTop, w, laneH);

    // Divider line
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, laneTop);
    ctx.lineTo(w, laneTop);
    ctx.stroke();

    // "VEL" label in piano key area
    ctx.fillStyle = 'rgba(5, 8, 16, 0.95)';
    ctx.fillRect(0, laneTop, PIANO_KEY_WIDTH, laneH);
    ctx.fillStyle = 'rgba(212, 178, 78, 0.45)';
    ctx.font = '8px "Cormorant Garamond", serif';
    ctx.fillText('VEL', 4, laneTop + laneH / 2 + 3);

    // Piano key border extension
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PIANO_KEY_WIDTH, laneTop);
    ctx.lineTo(PIANO_KEY_WIDTH, laneTop + laneH);
    ctx.stroke();

    // Reference lines at 25%, 50%, 75%
    for (const frac of [0.25, 0.5, 0.75]) {
      const refY = laneTop + laneH * (1 - frac);
      ctx.strokeStyle = frac === 0.5 ? 'rgba(212, 178, 78, 0.15)' : 'rgba(212, 178, 78, 0.05)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(PIANO_KEY_WIDTH, refY);
      ctx.lineTo(w, refY);
      ctx.stroke();
    }

    // Per-note velocity bars
    const barMaxH = laneH - 4;
    for (let i = 0; i < this.track.notes.length; i++) {
      const note = this.track.notes[i];
      const x = this.beatToX(note.startBeat);
      if (x < PIANO_KEY_WIDTH - 2 || x > w + 2) continue;

      const barH = (note.velocity / 127) * barMaxH;
      const barW = Math.max(3, Math.min(8, note.duration * this.beatWidth * 0.6));
      const barX = x + 1;
      const barY = laneTop + laneH - 2 - barH;

      const isSelected = this.selectedNotes.has(i);
      ctx.fillStyle = isSelected
        ? 'rgba(212, 178, 78, 0.88)'
        : 'rgba(65, 130, 225, 0.6)';
      ctx.fillRect(barX, barY, barW, barH);

      // Top cap (drag handle)
      ctx.fillStyle = isSelected
        ? 'rgba(212, 178, 78, 1)'
        : 'rgba(100, 160, 255, 0.8)';
      ctx.fillRect(barX - 1, barY - 1, barW + 2, 2);
    }

    // Velocity curve preview
    if (this.velocityCurveStart && this.velocityCurveEnd) {
      const cs = this.velocityCurveStart;
      const ce = this.velocityCurveEnd;
      const x1 = this.beatToX(cs.beat);
      const x2 = this.beatToX(ce.beat);
      const velToLaneY = (v: number) => laneTop + laneH - 2 - ((v / 127) * barMaxH);

      ctx.strokeStyle = 'rgba(212, 178, 78, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();

      if (this.velocityDrawMode === 'arc') {
        const steps = 40;
        const startVel = cs.velocity;
        const endVel = ce.velocity;
        const peak = Math.max(startVel, endVel) + Math.abs(endVel - startVel) * 0.3;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const px = x1 + (x2 - x1) * t;
          const vel = startVel * (1 - t) * (1 - t) + 2 * peak * t * (1 - t) + endVel * t * t;
          const py = velToLaneY(Math.max(1, Math.min(127, vel)));
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      } else {
        ctx.moveTo(x1, velToLaneY(cs.velocity));
        ctx.lineTo(x2, velToLaneY(ce.velocity));
      }
      ctx.stroke();
    }
  }

  private drawSectionBands(): void {
    if (!this.showSections || this.sections.length === 0) return;
    const ctx = this.ctx;
    const gb = this.gridBottom;

    for (const sec of this.sections) {
      const [r, g, b] = SECTION_COLORS_CANVAS[sec.type] ?? [150, 150, 150];
      const x1 = Math.max(PIANO_KEY_WIDTH, this.beatToX(sec.startBeat));
      const x2 = Math.min(this.canvasW, this.beatToX(sec.endBeat));
      if (x2 <= x1) continue;

      // Subtle colored wash
      ctx.fillStyle = `rgba(${r},${g},${b},0.045)`;
      ctx.fillRect(x1, RULER_HEIGHT, x2 - x1, gb - RULER_HEIGHT);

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
    const gb = this.gridBottom;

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
      ctx.lineTo(x, gb);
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
      grad.addColorStop(0, 'rgba(212, 178, 78, 0)');
      grad.addColorStop(1, 'rgba(212, 178, 78, 0.06)');
      ctx.fillStyle = grad;
      ctx.fillRect(x - 12, RULER_HEIGHT, 12, this.gridBottom - RULER_HEIGHT);
    }

    // Playhead line from ruler bottom to full canvas bottom (extends through velocity lane)
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, RULER_HEIGHT);
    ctx.lineTo(x, this.canvasH);
    ctx.stroke();

    // Triangle marker at top of ruler
    ctx.fillStyle = 'rgba(212, 178, 78, 0.88)';
    ctx.beginPath();
    ctx.moveTo(x - 4, 0);
    ctx.lineTo(x + 4, 0);
    ctx.lineTo(x, 7);
    ctx.closePath();
    ctx.fill();

    // Thin line through ruler
    ctx.strokeStyle = 'rgba(212, 178, 78, 0.65)';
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

      if (mx >= x && mx <= x + w && my >= y && my <= y + this.keyHeight) {
        // Right edge for resize
        if (mx >= x + w - 6) {
          return { index: i, edge: 'end' };
        }
        return { index: i, edge: 'body' };
      }
    }
    return null;
  }

  private hitTestVelocityBar(mx: number, my: number): number {
    if (!this.track || !this.showVelocityLane) return -1;
    const gb = this.gridBottom;
    const laneH = VELOCITY_LANE_H;
    if (my < gb || my > gb + laneH) return -1;

    const barMaxH = laneH - 4;
    for (let i = this.track.notes.length - 1; i >= 0; i--) {
      const note = this.track.notes[i];
      const x = this.beatToX(note.startBeat);
      const barW = Math.max(3, Math.min(8, note.duration * this.beatWidth * 0.6));
      const barX = x + 1;
      const barH = (note.velocity / 127) * barMaxH;
      const barY = gb + laneH - 2 - barH;

      // Hit the top cap area (generous: 6px)
      if (mx >= barX - 2 && mx <= barX + barW + 2 && my >= barY - 4 && my <= barY + 6) {
        return i;
      }
    }
    return -1;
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

    // Velocity lane interaction
    if (my >= this.gridBottom && this.showVelocityLane) {
      // Velocity curve draw mode
      if (this.velocityDrawMode !== 'off') {
        const beat = this.xToBeat(mx);
        const vel = this.yToVelocity(my);
        this.velocityCurveStart = { beat, velocity: vel };
        this.velocityCurveEnd = { beat, velocity: vel };
        // Snapshot all notes for undo
        this.velocityCurvePreDrag = this.track.notes.map(n => this.snapshotNote(n));
        this.draw();
        return;
      }

      const velIdx = this.hitTestVelocityBar(mx, my);
      if (velIdx >= 0) {
        const origVelocities = new Map<number, number>();
        origVelocities.set(velIdx, this.track.notes[velIdx].velocity);
        // If the hit note is selected, include all selected notes
        if (this.selectedNotes.has(velIdx)) {
          for (const idx of this.selectedNotes) {
            if (idx < this.track.notes.length) {
              origVelocities.set(idx, this.track.notes[idx].velocity);
            }
          }
        } else {
          this.selectedNotes.clear();
          this.selectedNotes.add(velIdx);
        }
        // Capture pre-drag snapshots for undo
        this.preDragSnapshots = [];
        for (const idx of origVelocities.keys()) {
          this.preDragSnapshots.push(this.snapshotNote(this.track.notes[idx]));
        }
        this.velocityDrag = {
          noteIndex: velIdx,
          startY: my,
          origVelocity: this.track.notes[velIdx].velocity,
          origVelocities,
        };
        this.draw();
      }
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

      // Capture pre-drag snapshots for undo
      this.preDragSnapshots = [];
      for (const idx of this.selectedNotes) {
        if (idx < this.track.notes.length) {
          this.preDragSnapshots.push(this.snapshotNote(this.track.notes[idx]));
        }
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
      if (this.mode === 'select') {
        // Start marquee selection
        if (!e.shiftKey) {
          this.selectedNotes.clear();
        }
        this.marqueeRect = { x1: mx, y1: my, x2: mx, y2: my };
        this.drag = {
          type: 'select-box',
          noteIndex: -1,
          startX: mx,
          startY: my,
          origBeat: 0,
          origPitch: 0,
          origDuration: 0,
        };
        this.draw();
      } else {
        // Draw mode: single-click on empty space adds a note
        if (!e.shiftKey) {
          this.selectedNotes.clear();
        }
        if (this.trackId) {
          const beat = this.snapBeat(this.xToBeat(mx));
          const pitch = this.snapPitch(this.yToPitch(my));
          if (pitch >= PITCH_MIN && pitch <= PITCH_MAX && beat >= 1) {
            const artVal = this.defaultArticulation === 'normal' ? undefined : this.defaultArticulation;
            const newNote = {
              pitch,
              startBeat: beat,
              duration: this.defaultDuration,
              velocity: this.defaultVelocity,
              articulation: artVal,
              trackId: this.trackId,
            };
            this.track!.notes.push(newNote);
            this.pushUndo({ type: 'add', added: [this.snapshotNote(newNote)] });
            this.send({
              type: 'add_notes',
              trackId: this.trackId,
              notes: [{ pitch, startBeat: beat, duration: this.defaultDuration, velocity: this.defaultVelocity, articulation: artVal }],
            });
          }
        }
        this.draw();
      }
    }
  }

  private onMouseMove(e: MouseEvent): void {
    if (!this.track) { this.tooltipEl.style.display = 'none'; return; }
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    // Hide tooltip during any drag
    if (this.isSettingLoop || this.velocityDrag || this.drag || this.velocityCurveStart) {
      this.tooltipEl.style.display = 'none';
    }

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

    // Velocity curve draw in progress
    if (this.velocityCurveStart && this.velocityCurveEnd !== null) {
      const beat = this.xToBeat(mx);
      const vel = this.yToVelocity(my);
      this.velocityCurveEnd = { beat, velocity: vel };
      this.draw();
      return;
    }

    // Velocity drag in progress
    if (this.velocityDrag && this.track) {
      const dy = this.velocityDrag.startY - my; // up = increase
      const velDelta = Math.round(dy * 1.5);
      for (const [idx, origVel] of this.velocityDrag.origVelocities) {
        if (idx < this.track.notes.length) {
          this.track.notes[idx].velocity = Math.max(1, Math.min(127, origVel + velDelta));
        }
      }
      this.draw();
      return;
    }

    if (this.drag) {
      if (this.drag.type === 'select-box') {
        // Update marquee
        if (this.marqueeRect) {
          this.marqueeRect.x2 = mx;
          this.marqueeRect.y2 = my;
        }
        this.draw();
        return;
      }

      const dx = mx - this.drag.startX;
      const dy = my - this.drag.startY;

      if (this.drag.type === 'move') {
        const beatDelta = dx / this.beatWidth;
        const pitchDelta = -Math.round(dy / this.keyHeight);
        const newBeat = this.snapBeat(this.drag.origBeat + beatDelta);
        const primaryBeatDelta = Math.max(1, newBeat) - this.drag.origBeat;

        // Move all selected notes by the same delta from their original positions
        let i = 0;
        for (const idx of this.selectedNotes) {
          const n = this.track.notes[idx];
          if (n && i < this.preDragSnapshots.length) {
            n.startBeat = Math.max(1, this.preDragSnapshots[i].startBeat + primaryBeatDelta);
            n.pitch = this.snapPitch(Math.max(PITCH_MIN, Math.min(PITCH_MAX, this.preDragSnapshots[i].pitch + pitchDelta)));
          }
          i++;
        }
      } else if (this.drag.type === 'resize-end') {
        const beatDelta = dx / this.beatWidth;
        const newDur = Math.max(0.25, this.snapBeat(this.drag.origDuration + beatDelta + 1) - 1);

        // Resize all selected notes by the same ratio
        const durDelta = newDur - this.drag.origDuration;
        let i = 0;
        for (const idx of this.selectedNotes) {
          const n = this.track.notes[idx];
          if (n && i < this.preDragSnapshots.length) {
            n.duration = Math.max(0.25, this.preDragSnapshots[i].duration + durDelta);
          }
          i++;
        }
      }

      this.draw();
    } else {
      // Ruler hover cursor
      if (my < RULER_HEIGHT && mx >= PIANO_KEY_WIDTH) {
        this.canvas.style.cursor = 'col-resize';
        this.tooltipEl.style.display = 'none';
        if (this.hoverNoteIndex !== -1) {
          this.hoverNoteIndex = -1;
          this.draw();
        }
        return;
      }

      // Velocity lane hover cursor
      if (my >= this.gridBottom && this.showVelocityLane) {
        const velIdx = this.hitTestVelocityBar(mx, my);
        this.canvas.style.cursor = velIdx >= 0 ? 'ns-resize' : 'default';
        this.tooltipEl.style.display = 'none';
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

      // Tooltip
      if (hit && this.track) {
        const note = this.track.notes[hit.index];
        this.tooltipEl.textContent = `${pitchLabel(note.pitch)}  beat ${parseFloat(note.startBeat.toFixed(2))}`;
        this.tooltipEl.style.display = 'block';
        this.tooltipEl.style.left = `${Math.min(mx + 10, this.canvasW - 80)}px`;
        this.tooltipEl.style.top = `${Math.max(my - 20, 0)}px`;
      } else if (my > RULER_HEIGHT && my < this.gridBottom && mx >= PIANO_KEY_WIDTH) {
        const pitch = this.yToPitch(my);
        const beat = this.snapBeat(this.xToBeat(mx));
        if (pitch >= PITCH_MIN && pitch <= PITCH_MAX) {
          this.tooltipEl.textContent = `${pitchLabel(pitch)}  beat ${parseFloat(beat.toFixed(2))}`;
          this.tooltipEl.style.display = 'block';
          this.tooltipEl.style.left = `${Math.min(mx + 10, this.canvasW - 80)}px`;
          this.tooltipEl.style.top = `${Math.max(my - 20, 0)}px`;
        } else {
          this.tooltipEl.style.display = 'none';
        }
      } else {
        this.tooltipEl.style.display = 'none';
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

    // Velocity curve draw end
    if (this.velocityCurveStart && this.velocityCurveEnd && this.track && this.trackId) {
      const startBeat = Math.min(this.velocityCurveStart.beat, this.velocityCurveEnd.beat);
      const endBeat = Math.max(this.velocityCurveStart.beat, this.velocityCurveEnd.beat);
      const startVel = this.velocityCurveStart.beat <= this.velocityCurveEnd.beat
        ? this.velocityCurveStart.velocity : this.velocityCurveEnd.velocity;
      const endVel = this.velocityCurveStart.beat <= this.velocityCurveEnd.beat
        ? this.velocityCurveEnd.velocity : this.velocityCurveStart.velocity;

      const before = this.velocityCurvePreDrag;
      // Apply curve to notes in beat range
      for (const note of this.track.notes) {
        if (note.startBeat >= startBeat && note.startBeat <= endBeat && endBeat > startBeat) {
          const t = (note.startBeat - startBeat) / (endBeat - startBeat);
          let vel: number;
          if (this.velocityDrawMode === 'arc') {
            // Parabolic arc: peak at midpoint
            const peak = Math.max(startVel, endVel) + Math.abs(endVel - startVel) * 0.3;
            vel = startVel * (1 - t) * (1 - t) + 2 * peak * t * (1 - t) + endVel * t * t;
          } else {
            // Linear interpolation
            vel = startVel + (endVel - startVel) * t;
          }
          note.velocity = Math.max(1, Math.min(127, Math.round(vel)));
        }
      }
      const after = this.track.notes.map(n => this.snapshotNote(n));
      const changed = before.some((s, i) => i < after.length && s.velocity !== after[i].velocity);
      if (changed) {
        this.pushUndo({ type: 'velocity', before, after });
      }
      this.velocityCurveStart = null;
      this.velocityCurveEnd = null;
      this.velocityCurvePreDrag = [];
      this.commitNotes();
      this.draw();
      return;
    }

    // Velocity drag end
    if (this.velocityDrag && this.track && this.trackId) {
      // Push undo
      const afterSnapshots: NoteSnapshot[] = [];
      for (const idx of this.velocityDrag.origVelocities.keys()) {
        if (idx < this.track.notes.length) {
          afterSnapshots.push(this.snapshotNote(this.track.notes[idx]));
        }
      }
      // Only push undo if velocity actually changed
      if (this.preDragSnapshots.length > 0 && afterSnapshots.length > 0) {
        const changed = this.preDragSnapshots.some((s, i) =>
          i < afterSnapshots.length && s.velocity !== afterSnapshots[i].velocity
        );
        if (changed) {
          this.pushUndo({ type: 'velocity', before: this.preDragSnapshots, after: afterSnapshots });
        }
      }
      this.velocityDrag = null;
      this.preDragSnapshots = [];
      this.commitNotes();
      this.draw();
      return;
    }

    // Marquee selection end
    if (this.drag?.type === 'select-box' && this.marqueeRect && this.track) {
      const { x1, y1, x2, y2 } = this.marqueeRect;
      const rx = Math.min(x1, x2);
      const ry = Math.min(y1, y2);
      const rw = Math.abs(x2 - x1);
      const rh = Math.abs(y2 - y1);

      // Only select if drag was > 3px (distinguish from click)
      if (rw > 3 || rh > 3) {
        for (let i = 0; i < this.track.notes.length; i++) {
          const note = this.track.notes[i];
          const nx = this.beatToX(note.startBeat);
          const ny = this.pitchToY(note.pitch);
          const nw = note.duration * this.beatWidth;
          const nh = this.keyHeight;

          // Check intersection
          if (nx + nw > rx && nx < rx + rw && ny + nh > ry && ny < ry + rh) {
            this.selectedNotes.add(i);
          }
        }
      }

      this.marqueeRect = null;
      this.drag = null;
      this.draw();
      return;
    }

    if (this.drag && this.track && this.trackId) {
      // Push undo for move/resize
      if (this.preDragSnapshots.length > 0 && (this.drag.type === 'move' || this.drag.type === 'resize-end')) {
        const afterSnapshots: NoteSnapshot[] = [];
        for (const idx of this.selectedNotes) {
          if (idx < this.track.notes.length) {
            afterSnapshots.push(this.snapshotNote(this.track.notes[idx]));
          }
        }
        const undoType = this.drag.type === 'move' ? 'move' as const : 'resize' as const;
        // Only push if something changed
        const changed = this.preDragSnapshots.some((s, i) => {
          if (i >= afterSnapshots.length) return false;
          const a = afterSnapshots[i];
          return s.pitch !== a.pitch || Math.abs(s.startBeat - a.startBeat) > 0.001 ||
            Math.abs(s.duration - a.duration) > 0.001;
        });
        if (changed) {
          this.pushUndo({ type: undoType, before: this.preDragSnapshots, after: afterSnapshots });
        }
      }
      this.preDragSnapshots = [];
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

    // Ignore double-click in velocity lane
    if (my >= this.gridBottom && this.showVelocityLane) return;

    const hit = this.hitTestNote(mx, my);
    if (hit) {
      // Double-click on a note: delete it (both modes)
      this.selectedNotes.clear();
      this.selectedNotes.add(hit.index);
      this.deleteSelectedNotes();
    } else if (this.mode === 'select') {
      // Double-click on empty space: add a note (select mode only — draw mode uses single-click)
      const beat = this.snapBeat(this.xToBeat(mx));
      const pitch = this.snapPitch(this.yToPitch(my));
      if (pitch < PITCH_MIN || pitch > PITCH_MAX) return;
      if (beat < 1) return;

      const artVal = this.defaultArticulation === 'normal' ? undefined : this.defaultArticulation;
      const newNote = {
        pitch,
        startBeat: beat,
        duration: this.defaultDuration,
        velocity: this.defaultVelocity,
        articulation: artVal,
        trackId: this.trackId,
      };
      this.track.notes.push(newNote);
      this.pushUndo({ type: 'add', added: [this.snapshotNote(newNote)] });

      this.send({
        type: 'add_notes',
        trackId: this.trackId,
        notes: [{
          pitch,
          startBeat: beat,
          duration: this.defaultDuration,
          velocity: this.defaultVelocity,
          articulation: artVal,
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

    if (e.altKey) {
      // Vertical zoom
      const zoomDelta = e.deltaY > 0 ? 0.9 : 1.1;
      this.zoomY = Math.max(0.5, Math.min(3.0, this.zoomY * zoomDelta));
    } else if (e.ctrlKey || e.metaKey) {
      // Horizontal zoom
      const zoomDelta = e.deltaY > 0 ? 0.9 : 1.1;
      this.zoomX = Math.max(0.3, Math.min(4, this.zoomX * zoomDelta));
    } else if (e.shiftKey) {
      // Horizontal scroll (macOS swaps deltaY into deltaX when Shift is held)
      this.scrollX += (e.deltaX || e.deltaY) / this.beatWidth;
    } else {
      // Vertical scroll
      this.scrollY += e.deltaY / this.keyHeight;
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

    // Capture snapshots for undo
    const indices = Array.from(this.selectedNotes).sort((a, b) => b - a);
    const deletedSnapshots: NoteSnapshot[] = [];
    for (const idx of indices) {
      if (idx >= 0 && idx < this.track.notes.length) {
        deletedSnapshots.push(this.snapshotNote(this.track.notes[idx]));
      }
    }

    // Remove selected notes locally
    for (const idx of indices) {
      if (idx >= 0 && idx < this.track.notes.length) {
        this.track.notes.splice(idx, 1);
      }
    }

    this.pushUndo({ type: 'delete', deleted: deletedSnapshots });
    this.selectedNotes.clear();
    this.commitNotes();
    this.draw();
  }

  private onContextMenu(e: MouseEvent): void {
    e.preventDefault();
    if (!this.track) return;
    const rect = this.canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    const hit = this.hitTestNote(mx, my);
    if (!hit) {
      this.closeContextMenu();
      return;
    }

    // Ensure the right-clicked note is selected
    if (!this.selectedNotes.has(hit.index)) {
      this.selectedNotes.clear();
      this.selectedNotes.add(hit.index);
      this.draw();
    }

    this.closeContextMenu();
    const menu = document.createElement('div');
    menu.style.cssText = `
      position: fixed; z-index: 1000;
      left: ${e.clientX}px; top: ${e.clientY}px;
      background: rgba(10, 14, 28, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 6px; padding: 4px 0;
      backdrop-filter: blur(12px);
      font: 11px "Cormorant Garamond", serif;
      min-width: 120px;
    `;

    const items: [string, Articulation, string][] = [
      ['Normal', 'normal', ''],
      ['Staccato', 'staccato', 'S'],
      ['Legato', 'legato', 'L'],
      ['Accent', 'accent', 'A'],
      ['Tenuto', 'tenuto', 'T'],
      ['Ghost', 'ghost', 'G'],
    ];

    for (const [label, art, shortcut] of items) {
      const item = document.createElement('div');
      item.style.cssText = `
        padding: 4px 12px; cursor: pointer; display: flex;
        justify-content: space-between; align-items: center;
        color: rgba(212, 178, 78, 0.8);
      `;
      item.innerHTML = `<span>${label}</span>${shortcut ? `<span style="color: rgba(212,178,78,0.65); font-size: 10px; margin-left: 16px;">${shortcut}</span>` : ''}`;
      item.addEventListener('mouseenter', () => { item.style.background = 'rgba(212, 178, 78, 0.1)'; });
      item.addEventListener('mouseleave', () => { item.style.background = 'transparent'; });
      item.addEventListener('click', () => {
        this.setArticulationOnSelected(art);
        this.closeContextMenu();
      });
      menu.appendChild(item);
    }

    document.body.appendChild(menu);
    this.contextMenuEl = menu;

    // Close on click outside or Escape
    const closeHandler = (ev: MouseEvent) => {
      if (!menu.contains(ev.target as Node)) {
        this.closeContextMenu();
        document.removeEventListener('mousedown', closeHandler);
      }
    };
    const escHandler = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        this.closeContextMenu();
        document.removeEventListener('keydown', escHandler);
      }
    };
    setTimeout(() => {
      document.addEventListener('mousedown', closeHandler);
      document.addEventListener('keydown', escHandler);
    }, 0);
  }

  private closeContextMenu(): void {
    if (this.contextMenuEl) {
      this.contextMenuEl.remove();
      this.contextMenuEl = null;
    }
  }

  private yToVelocity(y: number): number {
    const gb = this.gridBottom;
    const laneH = VELOCITY_LANE_H;
    const frac = 1 - (y - gb - 2) / (laneH - 4);
    return Math.max(1, Math.min(127, Math.round(frac * 127)));
  }

  private splitSelectedAtPlayhead(): void {
    if (!this.track || !this.trackId || this.selectedNotes.size === 0) return;
    const pb = this.playheadBeat;
    const deleted: NoteSnapshot[] = [];
    const added: NoteSnapshot[] = [];
    const minDur = 0.0625; // 1/16 beat

    const indices = Array.from(this.selectedNotes).sort((a, b) => b - a);
    for (const idx of indices) {
      const note = this.track.notes[idx];
      if (!note) continue;
      const noteEnd = note.startBeat + note.duration;
      // Skip if playhead not inside note (or at edges)
      if (pb <= note.startBeat + minDur || pb >= noteEnd - minDur) continue;

      deleted.push(this.snapshotNote(note));
      const dur1 = pb - note.startBeat;
      const dur2 = noteEnd - pb;
      const n1: NoteSnapshot = { pitch: note.pitch, startBeat: note.startBeat, duration: dur1, velocity: note.velocity, articulation: note.articulation };
      const n2: NoteSnapshot = { pitch: note.pitch, startBeat: pb, duration: dur2, velocity: note.velocity, articulation: note.articulation };
      added.push(n1, n2);
      // Remove original and add two halves
      this.track.notes.splice(idx, 1);
      this.track.notes.push({ ...n1, trackId: this.trackId! }, { ...n2, trackId: this.trackId! });
    }
    if (deleted.length > 0) {
      this.pushUndo({ type: 'compound', deleted, added });
      this.selectedNotes.clear();
      this.commitNotes();
      this.draw();
    }
  }

  private joinSelectedNotes(): void {
    if (!this.track || !this.trackId || this.selectedNotes.size < 2) return;
    const tolerance = 0.01;
    // Group selected notes by pitch
    const byPitch = new Map<number, number[]>();
    for (const idx of this.selectedNotes) {
      const n = this.track.notes[idx];
      if (!n) continue;
      let arr = byPitch.get(n.pitch);
      if (!arr) { arr = []; byPitch.set(n.pitch, arr); }
      arr.push(idx);
    }

    const deleted: NoteSnapshot[] = [];
    const added: NoteSnapshot[] = [];

    for (const [, indices] of byPitch) {
      if (indices.length < 2) continue;
      // Sort by startBeat
      indices.sort((a, b) => this.track!.notes[a].startBeat - this.track!.notes[b].startBeat);
      // Find adjacent groups
      const groups: number[][] = [[indices[0]]];
      for (let i = 1; i < indices.length; i++) {
        const prev = this.track.notes[indices[i - 1]];
        const curr = this.track.notes[indices[i]];
        if (Math.abs((prev.startBeat + prev.duration) - curr.startBeat) <= tolerance) {
          groups[groups.length - 1].push(indices[i]);
        } else {
          groups.push([indices[i]]);
        }
      }
      // Merge each group of 2+ adjacent notes
      for (const group of groups) {
        if (group.length < 2) continue;
        for (const idx of group) deleted.push(this.snapshotNote(this.track.notes[idx]));
        const first = this.track.notes[group[0]];
        const last = this.track.notes[group[group.length - 1]];
        const merged: NoteSnapshot = {
          pitch: first.pitch,
          startBeat: first.startBeat,
          duration: (last.startBeat + last.duration) - first.startBeat,
          velocity: first.velocity,
          articulation: first.articulation,
        };
        added.push(merged);
      }
    }

    if (deleted.length > 0) {
      // Remove old notes (in reverse order) and add merged
      const delIndices = deleted.map(s => this.findNoteIndex(s)).filter(i => i >= 0).sort((a, b) => b - a);
      for (const idx of delIndices) this.track.notes.splice(idx, 1);
      for (const s of added) this.track.notes.push({ ...s, trackId: this.trackId! });
      this.pushUndo({ type: 'compound', deleted, added });
      this.selectedNotes.clear();
      this.commitNotes();
      this.draw();
    }
  }

  private setArticulationOnSelected(art: Articulation): void {
    if (!this.track || this.selectedNotes.size === 0) return;
    const before: NoteSnapshot[] = [];
    for (const idx of this.selectedNotes) {
      if (idx < this.track.notes.length) before.push(this.snapshotNote(this.track.notes[idx]));
    }
    for (const idx of this.selectedNotes) {
      const n = this.track.notes[idx];
      if (n) n.articulation = art === 'normal' ? undefined : art;
    }
    const after: NoteSnapshot[] = [];
    for (const idx of this.selectedNotes) {
      if (idx < this.track.notes.length) after.push(this.snapshotNote(this.track.notes[idx]));
    }
    this.pushUndo({ type: 'articulation', before, after });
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
