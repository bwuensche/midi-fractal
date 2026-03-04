import { injectPlaygroundStyles } from './playground-styles';
import { StepSequencer } from './step-sequencer';
import { GenrePicker } from './genre-picker';
import { generateStarterPatterns } from './starter-patterns';
import { VIBE_PRESETS } from '../ui/visual-panel';
import type { VibePreset } from '../ui/visual-panel';
import type { Composition, Track, VisualizationType, ClientMessage } from '../types';
import type { Router } from '../router';
import type { StateManager } from '../state';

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
  private genrePickerEl: HTMLElement | null = null;
  private vibeBar: HTMLElement | null = null;
  private changeGenreBtn: HTMLElement | null = null;
  private activeVibeId: string | null = null;

  private playBtn: HTMLElement | null = null;
  private barButtons: HTMLElement[] = [];

  private callbacks: PlaygroundCallbacks | null = null;
  private currentBars: number = 2;
  private tracks: Track[] = [];
  private stepsPerBar: number = 16;
  private beatsPerBar: number = 4;

  private built = false;
  private showingGenrePicker = true;

  // State manager for sending commands
  private state: StateManager | null = null;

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

  // Vibe callbacks
  private onVibeChange: ((vibe: VibePreset) => void) | null = null;

  // Keyboard shortcuts
  private boundKeyDown: ((e: KeyboardEvent) => void) | null = null;

  // BPM/key display
  private bpmKeyLabel: HTMLElement | null = null;

  // Clear confirmation
  private clearConfirming = false;
  private clearConfirmTimeout: ReturnType<typeof setTimeout> | null = null;

  // Loading overlay
  private loadingOverlay: HTMLElement | null = null;

  // Randomize button
  private randomBtn: HTMLElement | null = null;
  private boundRandomClick: (() => void) | null = null;

  constructor(container: HTMLElement, router: Router) {
    this.container = container;
    this.router = router;
    this.boundHandleBackClick = () => this.router.navigate('viewer');
    this.boundHandleEditorClick = () => this.router.navigate('editor');
  }

  /** Set the state manager for sending commands to the server. */
  setStateManager(stateManager: StateManager): void {
    this.state = stateManager;
  }

  /** Set callback for vibe preset changes. */
  setVibeCallback(cb: (vibe: VibePreset) => void): void {
    this.onVibeChange = cb;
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

    // Left: title + back button + change genre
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

    // Change Genre button (hidden when picker is showing)
    this.changeGenreBtn = document.createElement('button');
    this.changeGenreBtn.className = 'playground-btn playground-change-genre';
    this.changeGenreBtn.textContent = 'Change Genre';
    this.changeGenreBtn.style.display = 'none';
    this.changeGenreBtn.addEventListener('click', () => this.showGenrePicker());
    leftGroup.appendChild(this.changeGenreBtn);

    header.appendChild(leftGroup);

    // Center: vibe selector + bar length selector
    const controls = document.createElement('div');
    controls.className = 'playground-header-controls';

    // Vibe selector bar
    this.vibeBar = document.createElement('div');
    this.vibeBar.className = 'playground-vibe-bar';
    this.vibeBar.style.display = 'none'; // hidden until genre selected
    this.buildVibeBar();
    controls.appendChild(this.vibeBar);

    const barLabel = document.createElement('span');
    barLabel.style.cssText = `
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(212, 178, 78, 0.55);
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

    // BPM/Key info label (shown after genre selection)
    this.bpmKeyLabel = document.createElement('span');
    this.bpmKeyLabel.className = 'playground-bpm-key';
    this.bpmKeyLabel.style.display = 'none';
    controls.appendChild(this.bpmKeyLabel);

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

    // Wire empty state to show genre picker
    this.sequencer.onEmptyState = () => {
      this.showGenrePicker();
    };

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
      if (!this.clearConfirming) {
        this.clearConfirming = true;
        if (this.clearBtn) this.clearBtn.textContent = 'Sure?';
        this.clearConfirmTimeout = setTimeout(() => {
          this.clearConfirming = false;
          if (this.clearBtn) this.clearBtn.textContent = 'Clear';
        }, 2000);
        return;
      }
      this.clearConfirming = false;
      if (this.clearConfirmTimeout) clearTimeout(this.clearConfirmTimeout);
      if (this.clearBtn) this.clearBtn.textContent = 'Clear';
      this.sequencer?.clearAll();
      if (this.callbacks) this.callbacks.onClear();
    };
    this.clearBtn.addEventListener('click', this.boundHandleClearClick);
    bottomBar.appendChild(this.clearBtn);

    // Randomize/shuffle
    this.randomBtn = document.createElement('button');
    this.randomBtn.className = 'playground-btn';
    this.randomBtn.textContent = 'Shuffle';
    this.randomBtn.title = 'Randomly mutate the pattern';
    this.boundRandomClick = () => {
      if (!this.sequencer) return;
      const grid = this.sequencer.getGrid();
      const totalSteps = this.sequencer.totalSteps;
      for (let t = 0; t < grid.length; t++) {
        for (let s = 0; s < totalSteps; s++) {
          if (Math.random() < 0.15) {
            const newState = !grid[t][s];
            this.sequencer.setStep(t, s, newState);
            if (this.callbacks) this.callbacks.onStepToggle(t, s, newState);
          }
        }
      }
    };
    this.randomBtn.addEventListener('click', this.boundRandomClick);
    bottomBar.appendChild(this.randomBtn);

    // Play/pause
    this.playBtn = document.createElement('button');
    this.playBtn.className = 'playground-transport-btn playground-play-btn';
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
      this.showingGenrePicker = false;
    } else {
      // Show genre picker for empty state
      this.showGenrePicker();
    }

    // Fire initial loop change
    this.emitLoopChange();

    // Keyboard shortcuts (Space = play/pause, Escape = stop)
    this.boundKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (this.callbacks) {
          this.callbacks.onPlayPause();
          this.updatePlayState(this.callbacks.isPlaying());
        }
      } else if (e.code === 'Escape') {
        if (this.callbacks) {
          this.callbacks.onStop();
          this.updatePlayState(false);
          this.sequencer?.updatePlayhead(-1);
        }
      }
    };
    document.addEventListener('keydown', this.boundKeyDown);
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

  /** Called when leaving the playground page. */
  deactivate(): void {
    // Nothing to do currently
  }

  /** Tear down the playground page. */
  destroy(): void {
    // Remove event listeners before clearing DOM
    if (this.boundKeyDown) document.removeEventListener('keydown', this.boundKeyDown);
    if (this.backBtn) this.backBtn.removeEventListener('click', this.boundHandleBackClick);
    if (this.editorBtn) this.editorBtn.removeEventListener('click', this.boundHandleEditorClick);
    if (this.clearBtn && this.boundHandleClearClick) this.clearBtn.removeEventListener('click', this.boundHandleClearClick);
    if (this.playBtn && this.boundHandlePlayClick) this.playBtn.removeEventListener('click', this.boundHandlePlayClick);
    if (this.stopBtn && this.boundHandleStopClick) this.stopBtn.removeEventListener('click', this.boundHandleStopClick);
    if (this.randomBtn && this.boundRandomClick) this.randomBtn.removeEventListener('click', this.boundRandomClick);
    if (this.clearConfirmTimeout) clearTimeout(this.clearConfirmTimeout);
    for (let i = 0; i < this.barButtons.length; i++) {
      if (this.boundBarHandlers[i]) {
        this.barButtons[i].removeEventListener('click', this.boundBarHandlers[i]);
      }
    }
    this.sequencer?.destroy();
    this.container.innerHTML = '';
    this.sequencer = null;
    this.canvasContainer = null;
    this.overlay = null;
    this.sequencerWrapper = null;
    this.genrePickerEl = null;
    this.vibeBar = null;
    this.changeGenreBtn = null;
    this.playBtn = null;
    this.clearBtn = null;
    this.stopBtn = null;
    this.backBtn = null;
    this.editorBtn = null;
    this.barButtons = [];
    this.boundBarHandlers = [];
    this.bpmKeyLabel = null;
    this.loadingOverlay = null;
    this.randomBtn = null;
    this.boundKeyDown = null;
    this.built = false;
  }

  /** Update the grid from a new composition state. */
  updateComposition(composition: Composition): void {
    this.tracks = composition.tracks.slice(0, 8);
    this.stepsPerBar = this.computeStepsPerBar(composition);
    const ts = composition.metadata?.timeSignature;
    this.beatsPerBar = ts ? ts.numerator : 4;

    if (this.sequencer) {
      this.sequencer.setStepsPerBar(this.stepsPerBar);
      this.sequencer.setTracks(this.tracks);
      // Populate grid from existing notes
      this.populateFromNotes();
    }

    // If tracks appeared, hide genre picker
    if (this.tracks.length > 0 && this.showingGenrePicker) {
      this.hideGenrePicker();
    }
  }

  /** Animate the playhead to the given beat position. */
  updatePlayhead(beat: number): void {
    if (!this.sequencer) return;

    // Convert beat (1-based) to step index (0-based)
    const stepFloat = (beat - 1) * (this.stepsPerBar / this.beatsPerBar);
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

  // ── Genre Picker ────────────────────────────────────────────

  private showGenrePicker(): void {
    this.showingGenrePicker = true;

    // Hide sequencer, show genre picker
    if (this.sequencerWrapper) this.sequencerWrapper.style.display = 'none';
    if (this.changeGenreBtn) this.changeGenreBtn.style.display = 'none';
    if (this.vibeBar) this.vibeBar.style.display = 'none';

    if (this.genrePickerEl) {
      this.genrePickerEl.style.display = '';
      return;
    }

    // Create genre picker
    const picker = new GenrePicker(this.container, (genreId) => {
      this.handleGenreSelect(genreId);
    });
    this.genrePickerEl = picker.render();

    // Insert before bottom bar
    if (this.overlay) {
      const bottomBar = this.overlay.querySelector('.playground-bottom-bar');
      if (bottomBar) {
        this.overlay.insertBefore(this.genrePickerEl, bottomBar);
      } else {
        this.overlay.appendChild(this.genrePickerEl);
      }
    }
  }

  private hideGenrePicker(): void {
    this.showingGenrePicker = false;
    if (this.genrePickerEl) this.genrePickerEl.style.display = 'none';
    if (this.sequencerWrapper) this.sequencerWrapper.style.display = '';
    if (this.changeGenreBtn) this.changeGenreBtn.style.display = '';
    if (this.vibeBar) this.vibeBar.style.display = '';
  }

  private showLoading(): void {
    if (this.loadingOverlay) return;
    this.loadingOverlay = document.createElement('div');
    this.loadingOverlay.className = 'playground-loading';
    this.loadingOverlay.innerHTML = '<div class="playground-loading-spinner"></div><div class="playground-loading-text">Generating\u2026</div>';
    if (this.genrePickerEl) this.genrePickerEl.style.display = 'none';
    if (this.overlay) {
      const bottomBar = this.overlay.querySelector('.playground-bottom-bar');
      if (bottomBar) {
        this.overlay.insertBefore(this.loadingOverlay, bottomBar);
      } else {
        this.overlay.appendChild(this.loadingOverlay);
      }
    }
  }

  private hideLoading(): void {
    if (this.loadingOverlay) {
      this.loadingOverlay.remove();
      this.loadingOverlay = null;
    }
  }

  private async handleGenreSelect(genreId: string): Promise<void> {
    if (!this.state) return;

    if (genreId === 'blank') {
      // Just clear and show empty sequencer — user navigates to editor to add tracks
      this.state.send({ type: 'new_composition' });
      this.hideGenrePicker();
      return;
    }

    // Show loading overlay
    this.showLoading();

    // Generate starter patterns
    const result = generateStarterPatterns(genreId);

    // Update BPM/key display
    if (this.bpmKeyLabel) {
      const modeName = result.key.mode === 'major' ? 'Major' : 'Minor';
      this.bpmKeyLabel.textContent = `${result.tempo} BPM \u00B7 ${result.key.root} ${modeName}`;
      this.bpmKeyLabel.style.display = '';
    }

    // Clear state
    this.state.send({ type: 'new_composition' });
    await this.waitForState();

    // Set metadata
    this.state.send({ type: 'set_tempo', bpm: result.tempo });
    this.state.send({ type: 'set_key', root: result.key.root, mode: result.key.mode });
    this.state.send({ type: 'set_theme', themeId: result.theme });
    this.state.send({ type: 'set_visualization_mode', mode: result.mode as VisualizationType });

    // Create tracks and add notes
    for (const trackDef of result.tracks) {
      this.state.send({
        type: 'create_track',
        name: trackDef.name,
        instrument: trackDef.instrument,
      });

      const trackId = await this.waitForTrack(trackDef.name);
      if (!trackId) continue;

      // Send notes
      if (trackDef.notes.length > 0) {
        this.state.send({
          type: 'add_notes',
          trackId,
          notes: trackDef.notes.map(n => ({
            pitch: n.pitch,
            startBeat: n.startBeat,
            duration: n.duration,
            velocity: n.velocity,
          })),
        });
      }
    }

    // Hide loading + genre picker, show sequencer
    this.hideLoading();
    this.hideGenrePicker();

    // Set loop and auto-play
    const endBeat = 1 + this.currentBars * this.beatsPerBar;
    if (this.callbacks) {
      this.callbacks.onLoopChange(1, endBeat);
      // Auto-start playback
      if (!this.callbacks.isPlaying()) {
        this.callbacks.onPlayPause();
        this.updatePlayState(this.callbacks.isPlaying());
      }
    }
  }

  // ── Vibe Selector ──────────────────────────────────────────

  private buildVibeBar(): void {
    if (!this.vibeBar) return;
    this.vibeBar.innerHTML = '';

    for (const vibe of VIBE_PRESETS) {
      const tile = document.createElement('button');
      tile.className = 'playground-vibe-tile';
      if (this.activeVibeId === vibe.id) tile.classList.add('active');

      const emojiSpan = document.createElement('span');
      emojiSpan.className = 'playground-vibe-emoji';
      emojiSpan.textContent = vibe.emoji;
      tile.appendChild(emojiSpan);
      tile.appendChild(document.createTextNode(vibe.label));
      tile.title = `${vibe.label} \u2014 ${vibe.mood} mood, ${vibe.theme} theme`;

      tile.addEventListener('click', () => {
        // Toggle: clicking active vibe deselects it
        if (this.activeVibeId === vibe.id) {
          this.activeVibeId = null;
          this.updateVibeActiveStates();
          return;
        }
        this.activeVibeId = vibe.id;
        this.updateVibeActiveStates();

        // Apply vibe: send theme + mode to server, notify callback
        if (this.state) {
          this.state.send({ type: 'set_theme', themeId: vibe.theme });
          this.state.send({ type: 'set_visualization_mode', mode: vibe.mode });
        }
        if (this.onVibeChange) {
          this.onVibeChange(vibe);
        }
      });

      this.vibeBar.appendChild(tile);
    }
  }

  private updateVibeActiveStates(): void {
    if (!this.vibeBar) return;
    const tiles = this.vibeBar.querySelectorAll('.playground-vibe-tile');
    tiles.forEach((tile, i) => {
      tile.classList.toggle('active', VIBE_PRESETS[i]?.id === this.activeVibeId);
    });
  }

  // ── Private helpers ────────────────────────────────────────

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
    const endBeat = 1 + this.currentBars * this.beatsPerBar;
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

  private waitForState(): Promise<void> {
    return new Promise(resolve => {
      if (!this.state) { resolve(); return; }
      const state = this.state;
      const listener = () => {
        state.removeStateListener(listener);
        resolve();
      };
      state.onStateUpdate(listener);
      setTimeout(() => {
        state.removeStateListener(listener);
        resolve();
      }, 2000);
    });
  }

  private waitForTrack(name: string): Promise<string> {
    return new Promise(resolve => {
      if (!this.state) { resolve(''); return; }
      const state = this.state;
      const listener = (comp: Composition) => {
        const newTrack = comp.tracks.find(t => t.name === name);
        if (newTrack) {
          state.removeStateListener(listener);
          resolve(newTrack.id);
        }
      };
      state.onStateUpdate(listener);
      setTimeout(() => {
        state.removeStateListener(listener);
        const comp = state.getComposition();
        const fallback = comp?.tracks.find(t => t.name === name);
        resolve(fallback?.id || '');
      }, 3000);
    });
  }
}
