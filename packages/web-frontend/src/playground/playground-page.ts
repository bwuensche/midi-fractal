import { injectPlaygroundStyles } from './playground-styles';
import { StepSequencer } from './step-sequencer';
import type { Composition, Track } from '../types';
import type { Router } from '../router';

type StepToggleCallback = (trackIndex: number, step: number, active: boolean) => void;

export interface PlaygroundCallbacks {
  onPlayPause: () => void;
  onStop: () => void;
  isPlaying: () => boolean;
  onLoopChange: (start: number, end: number) => void;
  onStepToggle: StepToggleCallback;
  onClear: () => void;
}

export class PlaygroundPage {
  private container: HTMLElement;
  private router: Router;

  private canvasContainer: HTMLElement | null = null;
  private overlay: HTMLElement | null = null;
  private sequencerWrapper: HTMLElement | null = null;
  private sequencer: StepSequencer | null = null;

  private playBtn: HTMLElement | null = null;
  private barButtons: HTMLElement[] = [];

  private callbacks: PlaygroundCallbacks | null = null;
  private currentBars: number = 2;
  private tracks: Track[] = [];
  private stepsPerBar: number = 16;

  private built = false;

  // Bound handlers for proper event listener cleanup
  private boundHandleBackClick: () => void;
  private boundHandleEditorClick: () => void;
  private boundHandleClearClick: (() => void) | null = null;
  private boundHandlePlayClick: (() => void) | null = null;
  private boundHandleStopClick: (() => void) | null = null;
  private boundBarHandlers: (() => void)[] = [];
  // References to removable elements
  private clearBtn: HTMLElement | null = null;
  private stopBtn: HTMLElement | null = null;
  private backBtn: HTMLElement | null = null;
  private editorBtn: HTMLElement | null = null;

  constructor(container: HTMLElement, router: Router) {
    this.container = container;
    this.router = router;
    this.boundHandleBackClick = () => this.router.navigate('viewer');
    this.boundHandleEditorClick = () => this.router.navigate('editor');
  }

  build(): void {
    if (this.built) return;
    this.built = true;

    injectPlaygroundStyles();

    // Root wrapper
    const page = document.createElement('div');
    page.className = 'playground-page';

    // Canvas container (fractal background, z-0)
    this.canvasContainer = document.createElement('div');
    this.canvasContainer.className = 'playground-canvas-container';
    page.appendChild(this.canvasContainer);

    // Overlay (all UI elements)
    this.overlay = document.createElement('div');
    this.overlay.className = 'playground-overlay';

    // ── Header ──────────────────────────────────────────────
    const header = document.createElement('div');
    header.className = 'playground-header';

    // Left: title + back button
    const leftGroup = document.createElement('div');
    leftGroup.style.cssText = 'display: flex; align-items: center; gap: 12px;';

    this.backBtn = document.createElement('button');
    this.backBtn.className = 'playground-btn';
    this.backBtn.textContent = '\u2190 Viewer';
    this.backBtn.addEventListener('click', this.boundHandleBackClick);
    leftGroup.appendChild(this.backBtn);

    const title = document.createElement('div');
    title.className = 'playground-title';
    title.textContent = 'Loop Playground';
    leftGroup.appendChild(title);

    header.appendChild(leftGroup);

    // Center: bar length selector
    const controls = document.createElement('div');
    controls.className = 'playground-header-controls';

    const barLabel = document.createElement('span');
    barLabel.style.cssText = `
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(196, 164, 65, 0.4);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-right: 4px;
    `;
    barLabel.textContent = 'Bars:';
    controls.appendChild(barLabel);

    const barsGroup = document.createElement('div');
    barsGroup.className = 'playground-bars';

    for (const barCount of [2, 4, 8]) {
      const btn = document.createElement('button');
      btn.className = 'playground-btn';
      btn.textContent = String(barCount);
      if (barCount === this.currentBars) btn.classList.add('active');
      const handler = () => this.selectBars(barCount);
      btn.addEventListener('click', handler);
      this.boundBarHandlers.push(handler);
      barsGroup.appendChild(btn);
      this.barButtons.push(btn);
    }
    controls.appendChild(barsGroup);

    header.appendChild(controls);

    // Right: expand to editor button
    const rightGroup = document.createElement('div');
    rightGroup.style.cssText = 'display: flex; align-items: center; gap: 8px;';

    this.editorBtn = document.createElement('button');
    this.editorBtn.className = 'playground-btn';
    this.editorBtn.textContent = 'Editor \u2192';
    this.editorBtn.addEventListener('click', this.boundHandleEditorClick);
    rightGroup.appendChild(this.editorBtn);

    header.appendChild(rightGroup);
    this.overlay.appendChild(header);

    // ── Sequencer Panel ─────────────────────────────────────
    this.sequencerWrapper = document.createElement('div');
    this.sequencerWrapper.className = 'playground-sequencer-wrapper';

    const seqContainer = document.createElement('div');
    this.sequencer = new StepSequencer(seqContainer);
    this.sequencer.setStepsPerBar(this.stepsPerBar);
    this.sequencer.setBars(this.currentBars);

    // Wire toggle events
    this.sequencer.onToggle((trackIndex, step, active) => {
      if (this.callbacks) {
        this.callbacks.onStepToggle(trackIndex, step, active);
      }
    });

    this.sequencerWrapper.appendChild(seqContainer);
    this.overlay.appendChild(this.sequencerWrapper);

    // ── Bottom Transport Bar ────────────────────────────────
    const bottomBar = document.createElement('div');
    bottomBar.className = 'playground-bottom-bar';

    // Clear button
    this.clearBtn = document.createElement('button');
    this.clearBtn.className = 'playground-btn playground-clear-btn';
    this.clearBtn.textContent = 'Clear';
    this.boundHandleClearClick = () => {
      this.sequencer?.clearAll();
      if (this.callbacks) this.callbacks.onClear();
    };
    this.clearBtn.addEventListener('click', this.boundHandleClearClick);
    bottomBar.appendChild(this.clearBtn);

    // Play/pause
    this.playBtn = document.createElement('button');
    this.playBtn.className = 'playground-transport-btn';
    this.playBtn.textContent = '\u25B6';
    this.playBtn.title = 'Play / Pause';
    this.boundHandlePlayClick = () => {
      if (this.callbacks) {
        this.callbacks.onPlayPause();
        this.updatePlayState(this.callbacks.isPlaying());
      }
    };
    this.playBtn.addEventListener('click', this.boundHandlePlayClick);
    bottomBar.appendChild(this.playBtn);

    // Stop
    this.stopBtn = document.createElement('button');
    this.stopBtn.className = 'playground-transport-btn';
    this.stopBtn.textContent = '\u25A0';
    this.stopBtn.title = 'Stop';
    this.boundHandleStopClick = () => {
      if (this.callbacks) {
        this.callbacks.onStop();
        this.updatePlayState(false);
        this.sequencer?.updatePlayhead(-1);
      }
    };
    this.stopBtn.addEventListener('click', this.boundHandleStopClick);
    bottomBar.appendChild(this.stopBtn);

    this.overlay.appendChild(bottomBar);

    page.appendChild(this.overlay);
    this.container.appendChild(page);

    // Apply initial track state if already available
    if (this.tracks.length > 0) {
      this.sequencer.setTracks(this.tracks);
    }

    // Fire initial loop change
    this.emitLoopChange();
  }

  /**
   * Returns the canvas container element for reparenting the fractal canvas.
   * The caller should do: container.appendChild(canvas)
   */
  setCanvas(canvas: HTMLCanvasElement): HTMLElement {
    if (!this.canvasContainer) {
      // Build lazily if setCanvas is called before build()
      this.canvasContainer = document.createElement('div');
      this.canvasContainer.className = 'playground-canvas-container';
    }
    return this.canvasContainer;
  }

  /** Tear down the playground page. */
  destroy(): void {
    // Remove event listeners before clearing DOM
    if (this.backBtn) this.backBtn.removeEventListener('click', this.boundHandleBackClick);
    if (this.editorBtn) this.editorBtn.removeEventListener('click', this.boundHandleEditorClick);
    if (this.clearBtn && this.boundHandleClearClick) this.clearBtn.removeEventListener('click', this.boundHandleClearClick);
    if (this.playBtn && this.boundHandlePlayClick) this.playBtn.removeEventListener('click', this.boundHandlePlayClick);
    if (this.stopBtn && this.boundHandleStopClick) this.stopBtn.removeEventListener('click', this.boundHandleStopClick);
    for (let i = 0; i < this.barButtons.length; i++) {
      if (this.boundBarHandlers[i]) {
        this.barButtons[i].removeEventListener('click', this.boundBarHandlers[i]);
      }
    }
    this.container.innerHTML = '';
    this.sequencer = null;
    this.canvasContainer = null;
    this.overlay = null;
    this.sequencerWrapper = null;
    this.playBtn = null;
    this.clearBtn = null;
    this.stopBtn = null;
    this.backBtn = null;
    this.editorBtn = null;
    this.barButtons = [];
    this.boundBarHandlers = [];
    this.built = false;
  }

  /** Update the grid from a new composition state. */
  updateComposition(composition: Composition): void {
    this.tracks = composition.tracks.slice(0, 8);
    this.stepsPerBar = this.computeStepsPerBar(composition);

    if (this.sequencer) {
      this.sequencer.setStepsPerBar(this.stepsPerBar);
      this.sequencer.setTracks(this.tracks);
      // Populate grid from existing notes
      this.populateFromNotes();
    }
  }

  /** Animate the playhead to the given beat position. */
  updatePlayhead(beat: number): void {
    if (!this.sequencer) return;

    // Convert beat (1-based) to step index (0-based)
    // Each step is 1/stepsPerBar of a bar, where a bar = timeSignature.numerator beats
    // For simplicity: step = (beat - 1) * (stepsPerBar / beatsPerBar)
    const beatsPerBar = 4; // assume 4/4
    const stepFloat = (beat - 1) * (this.stepsPerBar / beatsPerBar);
    const totalSteps = this.stepsPerBar * this.currentBars;
    const step = Math.floor(stepFloat % totalSteps);

    this.sequencer.updatePlayhead(step);
  }

  /** Set transport callbacks. */
  setCallbacks(cb: PlaygroundCallbacks): void {
    this.callbacks = cb;
  }

  /** Update play button visual state. */
  updatePlayState(isPlaying: boolean): void {
    if (!this.playBtn) return;
    this.playBtn.textContent = isPlaying ? '\u23F8' : '\u25B6';
    this.playBtn.classList.toggle('playing', isPlaying);
  }

  /** Get the underlying step sequencer for direct access. */
  getSequencer(): StepSequencer | null {
    return this.sequencer;
  }

  /** Get the current number of bars. */
  getBars(): number {
    return this.currentBars;
  }

  /** Get the current steps per bar. */
  getStepsPerBar(): number {
    return this.stepsPerBar;
  }

  /** Get the current list of tracks displayed. */
  getTracks(): Track[] {
    return this.tracks;
  }

  // ── Private ──────────────────────────────────────────────────

  private selectBars(bars: number): void {
    this.currentBars = bars;

    // Update button active states
    const barCounts = [2, 4, 8];
    for (let i = 0; i < this.barButtons.length; i++) {
      this.barButtons[i].classList.toggle('active', barCounts[i] === bars);
    }

    if (this.sequencer) {
      this.sequencer.setBars(bars);
    }

    this.emitLoopChange();
  }

  private emitLoopChange(): void {
    if (!this.callbacks) return;
    // Loop from beat 1 to endBeat
    // bars * beatsPerBar (assume 4/4, so beatsPerBar = 4)
    const beatsPerBar = 4;
    const endBeat = 1 + this.currentBars * beatsPerBar;
    this.callbacks.onLoopChange(1, endBeat);
  }

  /**
   * Compute steps-per-bar from time signature.
   * For 4/4 => 16 (16th notes), for 3/4 => 12, etc.
   */
  private computeStepsPerBar(comp: Composition): number {
    const ts = comp.metadata?.timeSignature;
    if (!ts) return 16;
    // 4 subdivisions per beat (16th note resolution)
    return ts.numerator * 4;
  }

  /**
   * Populate the sequencer grid from existing note data in the tracks.
   * Maps each note's startBeat to the nearest step within the loop range.
   */
  private populateFromNotes(): void {
    if (!this.sequencer) return;

    const totalSteps = this.stepsPerBar * this.currentBars;
    const beatsPerBar = 4;
    const totalBeats = this.currentBars * beatsPerBar;

    for (let t = 0; t < this.tracks.length; t++) {
      const track = this.tracks[t];
      for (const note of track.notes) {
        // Convert beat (1-based) to step
        const beatOffset = note.startBeat - 1;
        if (beatOffset < 0 || beatOffset >= totalBeats) continue;

        const stepFloat = beatOffset * (this.stepsPerBar / beatsPerBar);
        const step = Math.round(stepFloat) % totalSteps;

        if (step >= 0 && step < totalSteps) {
          this.sequencer.setStep(t, step, true);
        }
      }
    }
  }
}
