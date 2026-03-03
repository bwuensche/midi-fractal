import { injectEditorStyles } from './editor-styles';
import { SongBrowser } from './song-browser';
import { MetadataEditor } from './metadata-editor';
import { TrackEditor } from './track-editor';
import { PianoRoll } from './piano-roll';
import { SectionEditor } from './section-editor';
import { VisualEditor } from './visual-editor';
import type { VisualEditorDeps } from './visual-editor';
import { StoryArcBuilder } from './story-arc';
import { RightPanel } from './right-panel';
import { exportMidi, importMidi } from './midi-io';
import { ChordHelper } from './chord-helper';
import { GenerationToolbar } from './generation-toolbar';
import { QuickStart } from './quick-start';
import { StickerPanel } from './sticker-panel';
import { WelcomeCard } from './welcome-card';
import { AutomationEditor } from './automation-editor';
import { toast } from '../ui/toast';
import type { StateManager } from '../state';
import type { Composition, ClientMessage, SavedCompositionInfo, VisualizationType, AutomatableParam, AutomationPoint } from '../types';
import type { Router } from '../router';

const AUTOMATABLE_PARAMS: { value: AutomatableParam; label: string }[] = [
  { value: 'volume', label: 'Volume' },
  { value: 'pan', label: 'Pan' },
  { value: 'filterCutoff', label: 'Filter Cutoff' },
  { value: 'filterResonance', label: 'Resonance' },
  { value: 'reverbWet', label: 'Reverb' },
  { value: 'delayWet', label: 'Delay' },
  { value: 'delayFeedback', label: 'Delay Feedback' },
  { value: 'distortion', label: 'Distortion' },
  { value: 'chorusWet', label: 'Chorus' },
  { value: 'tempo', label: 'Tempo' },
];

export interface EditorCallbacks {
  onPlayPause: () => void;
  onStop: () => void;
  onSave: (name: string) => void;
  isPlaying: () => boolean;
  onSoloChange: (soloIds: Set<string>) => void;
  onLoopChange: (start: number | null, end: number | null) => void;
}

export class EditorPage {
  private container: HTMLElement;
  private state: StateManager;
  private router: Router;

  private headerEl!: HTMLElement;
  private leftPanel!: HTMLElement;
  private rightPanelEl!: HTMLElement;
  private rightPanelTabs!: RightPanel;
  private previewContent!: HTMLElement;

  private songBrowser!: SongBrowser;
  private metadataEditor!: MetadataEditor;
  private trackEditor!: TrackEditor;
  private stickerPanel!: StickerPanel;
  private pianoRoll!: PianoRoll;
  private sectionEditor!: SectionEditor;
  private chordHelper!: ChordHelper;
  private generationToolbar!: GenerationToolbar;
  private quickStart!: QuickStart;
  private visualEditor: VisualEditor | null = null;
  private storyArc!: StoryArcBuilder;
  private welcomeCard!: WelcomeCard;
  private automationEditor!: AutomationEditor;
  private automationParamSelect!: HTMLSelectElement;
  private automationContainer!: HTMLElement;
  private selectedAutomationParam: AutomatableParam = 'volume';

  private statusDot!: HTMLElement;
  private statusLabel!: HTMLElement;
  private tabChangeCallback: ((tabId: string) => void) | null = null;

  private playBtn!: HTMLElement;
  private callbacks: EditorCallbacks | null = null;

  private built = false;

  constructor(container: HTMLElement, state: StateManager, router: Router) {
    this.container = container;
    this.state = state;
    this.router = router;
  }

  build(): void {
    if (this.built) return;
    this.built = true;

    injectEditorStyles();

    const send = (msg: ClientMessage): boolean => this.state.send(msg);

    // Header
    this.headerEl = document.createElement('div');
    this.headerEl.className = 'editor-header';

    const backBtn = document.createElement('button');
    backBtn.className = 'editor-btn';
    backBtn.textContent = '\u2190 Viewer';
    backBtn.addEventListener('click', () => this.router.navigate('viewer'));
    this.headerEl.appendChild(backBtn);

    const title = document.createElement('div');
    title.className = 'editor-header-title';
    title.textContent = 'Song Editor';
    this.headerEl.appendChild(title);

    // Transport & save controls
    const controls = document.createElement('div');
    controls.className = 'editor-header-controls';

    this.playBtn = document.createElement('button');
    this.playBtn.className = 'editor-transport-btn';
    this.playBtn.title = 'Play / Pause';
    this.playBtn.textContent = '\u25B6';
    this.playBtn.addEventListener('click', () => {
      if (this.callbacks) {
        this.callbacks.onPlayPause();
        this.updatePlayState(this.callbacks.isPlaying());
      }
    });
    controls.appendChild(this.playBtn);

    const stopBtn = document.createElement('button');
    stopBtn.className = 'editor-transport-btn';
    stopBtn.title = 'Stop';
    stopBtn.textContent = '\u25A0';
    stopBtn.addEventListener('click', () => {
      if (this.callbacks) {
        this.callbacks.onStop();
        this.updatePlayState(false);
      }
    });
    controls.appendChild(stopBtn);

    // Preview button (navigate to viewer)
    const previewBtn = document.createElement('button');
    previewBtn.className = 'editor-btn small';
    previewBtn.title = 'Preview in full-screen viewer';
    previewBtn.textContent = '\u{1F441} Preview';
    previewBtn.addEventListener('click', () => {
      if (this.callbacks && !this.callbacks.isPlaying()) this.callbacks.onPlayPause();
      this.router.navigate('viewer');
    });
    controls.appendChild(previewBtn);

    // Thin separator between preview and save
    const sep1 = document.createElement('span');
    sep1.className = 'editor-header-sep';
    controls.appendChild(sep1);

    const saveBtn = document.createElement('button');
    saveBtn.className = 'editor-btn small';
    saveBtn.title = 'Save composition';
    saveBtn.textContent = 'Save';
    saveBtn.addEventListener('click', () => {
      if (!this.callbacks) return;
      this.showSaveModal();
    });
    controls.appendChild(saveBtn);

    // Thin separator between save and MIDI
    const sep2 = document.createElement('span');
    sep2.className = 'editor-header-sep';
    controls.appendChild(sep2);

    // MIDI dropdown (combines Export + Import)
    const midiWrapper = document.createElement('span');
    midiWrapper.className = 'editor-midi-wrapper';

    const midiBtn = document.createElement('button');
    midiBtn.className = 'editor-btn small';
    midiBtn.textContent = 'MIDI \u25BE';
    midiBtn.title = 'MIDI import/export';

    const midiDropdown = document.createElement('div');
    midiDropdown.className = 'editor-midi-dropdown';
    midiDropdown.style.display = 'none';

    const exportOpt = document.createElement('button');
    exportOpt.className = 'editor-btn small';
    exportOpt.textContent = 'Export MIDI';
    exportOpt.addEventListener('click', () => {
      midiDropdown.style.display = 'none';
      const comp = this.state.getComposition();
      if (comp && comp.tracks.length > 0) {
        exportMidi(comp);
      }
    });
    midiDropdown.appendChild(exportOpt);

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.mid,.midi';
    fileInput.style.display = 'none';

    const importOpt = document.createElement('button');
    importOpt.className = 'editor-btn small';
    importOpt.textContent = 'Import MIDI';
    importOpt.addEventListener('click', () => {
      midiDropdown.style.display = 'none';
      fileInput.click();
    });
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (file) {
        midiBtn.textContent = 'MIDI...';
        midiBtn.style.opacity = '0.5';
        try {
          await importMidi(file, send, this.state);
          toast.show('MIDI file imported', 'success');
        } catch {
          toast.show('Failed to import MIDI file', 'error');
        } finally {
          midiBtn.textContent = 'MIDI \u25BE';
          midiBtn.style.opacity = '1';
          fileInput.value = '';
        }
      }
    });
    midiDropdown.appendChild(importOpt);
    midiDropdown.appendChild(fileInput);

    midiBtn.addEventListener('click', () => {
      const open = midiDropdown.style.display !== 'none';
      midiDropdown.style.display = open ? 'none' : 'flex';
    });

    // Click-outside handler
    document.addEventListener('mousedown', (e) => {
      if (midiDropdown.style.display !== 'none' && !midiWrapper.contains(e.target as Node)) {
        midiDropdown.style.display = 'none';
      }
    });

    midiWrapper.appendChild(midiBtn);
    midiWrapper.appendChild(midiDropdown);
    controls.appendChild(midiWrapper);

    this.headerEl.appendChild(controls);

    // Connection status
    const status = document.createElement('div');
    status.className = 'editor-status';
    this.statusDot = document.createElement('div');
    this.statusDot.className = 'editor-status-dot';
    status.appendChild(this.statusDot);
    this.statusLabel = document.createElement('span');
    this.statusLabel.textContent = 'Disconnected';
    status.appendChild(this.statusLabel);
    this.headerEl.appendChild(status);

    this.container.appendChild(this.headerEl);

    // Body (split view)
    const body = document.createElement('div');
    body.className = 'editor-body';

    // Left panel
    this.leftPanel = document.createElement('div');
    this.leftPanel.className = 'editor-left';

    // Quick Start modal
    this.quickStart = new QuickStart(send, this.state, () => {
      this.songBrowser.collapse();
      toast.show('Composition ready!', 'success', {
        label: 'Preview',
        onClick: () => {
          if (this.callbacks && !this.callbacks.isPlaying()) this.callbacks.onPlayPause();
          this.router.navigate('viewer');
        },
      });
    });
    this.container.appendChild(this.quickStart.getElement());

    // ── GROUP: Create ──
    const createLabel = document.createElement('div');
    createLabel.className = 'editor-panel-group-label';
    createLabel.textContent = 'CREATE';
    this.leftPanel.appendChild(createLabel);

    // Song browser
    const browserContainer = document.createElement('div');
    this.songBrowser = new SongBrowser(browserContainer, {
      onLoad: (name) => {
        this.state.send({ type: 'load_composition', name });
        this.songBrowser.collapse();
      },
      onDelete: (name) => {
        this.state.send({ type: 'delete_composition', name });
        this.state.send({ type: 'list_compositions' });
      },
      onNew: () => {
        this.state.send({ type: 'new_composition' });
        this.songBrowser.collapse();
      },
      onQuickStart: () => {
        this.quickStart.open();
      },
    });
    this.leftPanel.appendChild(browserContainer);

    // Welcome card (shown when no tracks)
    const welcomeContainer = document.createElement('div');
    this.welcomeCard = new WelcomeCard(welcomeContainer, {
      onSurpriseMe: () => this.quickStart.open(),
      onAddTrack: () => this.trackEditor.showAddForm(),
      onStartEmpty: () => send({ type: 'new_composition' }),
    });
    this.leftPanel.appendChild(welcomeContainer);

    // ── GROUP: Compose ──
    const composeLabel = document.createElement('div');
    composeLabel.className = 'editor-panel-group-label';
    composeLabel.textContent = 'COMPOSE';
    this.leftPanel.appendChild(composeLabel);

    // Metadata editor
    const metaContainer = document.createElement('div');
    this.metadataEditor = new MetadataEditor(metaContainer, send);
    this.leftPanel.appendChild(metaContainer);

    // Track editor
    const trackContainer = document.createElement('div');
    this.trackEditor = new TrackEditor(trackContainer, send);
    this.leftPanel.appendChild(trackContainer);

    // Chord helper
    const chordContainer = document.createElement('div');
    this.chordHelper = new ChordHelper(chordContainer, send);
    this.leftPanel.appendChild(chordContainer);

    // Sound sticker panel
    const stickerContainer = document.createElement('div');
    this.stickerPanel = new StickerPanel(stickerContainer, send);
    this.leftPanel.appendChild(stickerContainer);

    // ── GROUP: Structure & Visuals ──
    const structureLabel = document.createElement('div');
    structureLabel.className = 'editor-panel-group-label';
    structureLabel.textContent = 'STRUCTURE & VISUALS';
    this.leftPanel.appendChild(structureLabel);

    // Section editor
    const sectionContainer = document.createElement('div');
    this.sectionEditor = new SectionEditor(sectionContainer, send);
    this.leftPanel.appendChild(sectionContainer);

    // Story Arc builder (alternative to section editor)
    const storyArcContainer = document.createElement('div');
    this.storyArc = new StoryArcBuilder(storyArcContainer);
    this.storyArc.onChange((sections) => {
      // Confirm if replacing existing sections
      const comp = this.state.getComposition();
      const existing = comp?.sections ?? [];
      if (existing.length > 0) {
        const ok = confirm(`Replace ${existing.length} existing section${existing.length > 1 ? 's' : ''} with ${sections.length} new section${sections.length > 1 ? 's' : ''}?`);
        if (!ok) return;
      }
      // Remove existing sections via server commands, then add new ones
      for (const s of existing) {
        send({ type: 'remove_section', sectionId: s.id });
      }
      for (const s of sections) {
        const { id: _id, ...sectionData } = s;
        send({ type: 'add_section', section: sectionData });
      }
    });
    this.leftPanel.appendChild(storyArcContainer);

    // Auto-collapse secondary panels (2.1)
    this.stickerPanel.collapse();
    this.sectionEditor.collapse();
    this.storyArc.collapse();
    this.chordHelper.collapse();

    body.appendChild(this.leftPanel);

    // Right panel with tabs (Preview + Piano Roll)
    this.rightPanelEl = document.createElement('div');
    this.rightPanelEl.className = 'editor-right';
    this.rightPanelEl.id = 'editor-fractal-preview';
    this.rightPanelTabs = new RightPanel(this.rightPanelEl);

    // Preview tab (fractal canvas will be moved here by main.ts)
    this.previewContent = document.createElement('div');
    this.previewContent.style.cssText = 'width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; position: relative;';
    // Empty state placeholder
    const previewEmpty = document.createElement('div');
    previewEmpty.className = 'editor-preview-empty';
    previewEmpty.innerHTML = `
      <div class="editor-preview-empty-icon">\u25C9</div>
      <div class="editor-preview-empty-title">No Preview Available</div>
      <div class="editor-preview-empty-hint">Add tracks and notes to see the fractal visualization</div>
    `;
    this.previewContent.appendChild(previewEmpty);
    this.rightPanelTabs.addTab('preview', 'Preview', '\u25C9', this.previewContent);

    // Piano Roll tab (with generation toolbar)
    const pianoContainer = document.createElement('div');
    this.generationToolbar = new GenerationToolbar(send);
    pianoContainer.appendChild(this.generationToolbar.getElement());
    this.pianoRoll = new PianoRoll(pianoContainer, send);
    this.rightPanelTabs.addTab('piano-roll', 'Piano Roll', '\u266B', pianoContainer);

    // Automation tab
    this.automationContainer = document.createElement('div');
    this.automationContainer.style.cssText = 'display: flex; flex-direction: column; width: 100%; height: 100%;';

    // Parameter selector bar
    const autoBar = document.createElement('div');
    autoBar.style.cssText = 'display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-bottom: 1px solid rgba(196,164,65,0.15); flex-shrink: 0;';

    const autoLabel = document.createElement('span');
    autoLabel.textContent = 'Parameter:';
    autoLabel.style.cssText = 'font-size: 12px; color: rgba(255,255,255,0.5); font-family: "Cormorant Garamond", serif;';
    autoBar.appendChild(autoLabel);

    this.automationParamSelect = document.createElement('select');
    this.automationParamSelect.style.cssText = `
      background: rgba(255,255,255,0.06); border: 1px solid rgba(196,164,65,0.25);
      border-radius: 4px; color: rgba(255,255,255,0.9); padding: 4px 8px; font-size: 12px;
      font-family: "Cormorant Garamond", serif; outline: none; cursor: pointer;
    `;
    for (const p of AUTOMATABLE_PARAMS) {
      const opt = document.createElement('option');
      opt.value = p.value;
      opt.textContent = p.label;
      this.automationParamSelect.appendChild(opt);
    }
    this.automationParamSelect.addEventListener('change', () => {
      this.selectedAutomationParam = this.automationParamSelect.value as AutomatableParam;
      this.loadAutomationLane();
    });
    autoBar.appendChild(this.automationParamSelect);

    const clearAutoBtn = document.createElement('button');
    clearAutoBtn.textContent = 'Clear';
    clearAutoBtn.className = 'editor-btn small';
    clearAutoBtn.style.cssText = 'margin-left: auto; font-size: 11px; padding: 3px 10px;';
    clearAutoBtn.addEventListener('click', () => {
      const trackId = this.trackEditor.getSelectedTrackId();
      if (!trackId) return;
      send({ type: 'clear_automation', trackId, param: this.selectedAutomationParam });
    });
    autoBar.appendChild(clearAutoBtn);

    this.automationContainer.appendChild(autoBar);

    const autoCanvas = document.createElement('div');
    autoCanvas.style.cssText = 'flex: 1; min-height: 0; position: relative;';
    this.automationEditor = new AutomationEditor(autoCanvas);
    this.automationEditor.onChange((points: AutomationPoint[]) => {
      const trackId = this.trackEditor.getSelectedTrackId();
      if (!trackId) return;
      send({ type: 'set_automation', trackId, param: this.selectedAutomationParam, points });
    });
    this.automationContainer.appendChild(autoCanvas);

    this.rightPanelTabs.addTab('automation', 'Automation', '\u2248', this.automationContainer);

    // Forward tab change events
    this.rightPanelTabs.onTabChange((tabId) => {
      this.tabChangeCallback?.(tabId);
      if (tabId === 'automation') {
        this.loadAutomationLane();
        // Defer resize to after display:flex takes effect
        requestAnimationFrame(() => this.automationEditor.resize());
      }
    });

    body.appendChild(this.rightPanelEl);

    this.container.appendChild(body);

    // Wire track selection to piano roll, generation toolbar, chord helper, automation + auto-switch tab
    this.trackEditor.onTrackSelect((trackId) => {
      this.stickerPanel.setTrackId(trackId);
      if (!trackId) {
        this.pianoRoll.setTrack(null);
        this.generationToolbar.setTrack(null);
        this.chordHelper.setSelectedTrack(null);
        this.automationEditor.setLane(null, this.selectedAutomationParam, []);
        return;
      }
      const comp = this.state.getComposition();
      if (comp) {
        const track = comp.tracks.find(t => t.id === trackId);
        if (track) {
          this.pianoRoll.setTrack(track);
          this.generationToolbar.setTrack(track);
          this.chordHelper.setSelectedTrack(trackId);
          this.loadAutomationLane();
          // Switch to piano-roll unless already on automation
          const activeTab = this.rightPanelTabs.getActiveTabId();
          if (activeTab !== 'automation') {
            this.rightPanelTabs.switchTab('piano-roll');
          }
        }
      }
    });

    // Wire solo changes
    this.trackEditor.onSoloChange((soloIds) => {
      if (this.callbacks) this.callbacks.onSoloChange(soloIds);
    });

    // Wire loop region changes from piano roll
    this.pianoRoll.onLoopChange((start, end) => {
      if (this.callbacks) this.callbacks.onLoopChange(start, end);
    });

    // Wire state updates
    this.state.onStateUpdate((comp) => this.onCompositionUpdate(comp));
    this.state.onCompositionList((list) => this.songBrowser.updateList(list));
    this.state.onConnectionChange((connected) => this.setConnected(connected));

    // Sync current state (editor is built lazily, so events may have already fired)
    this.setConnected(this.state.isConnected());
    const comp = this.state.getComposition();
    if (comp) this.onCompositionUpdate(comp);

    // Fetch initial data
    this.state.send({ type: 'list_compositions' });

    // Editor keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      // Only handle when editor is visible and no input/modal is focused
      if (!this.built) return;
      const tag = (document.activeElement?.tagName ?? '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      // Don't intercept if a modal overlay is open
      if (document.querySelector('.ie-overlay, .icm-overlay, .lb-overlay, .save-modal-overlay')) return;

      if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        this.trackEditor.showAddForm();
      }
    });
  }

  private previousTrackCount = 0;

  private onCompositionUpdate(comp: Composition): void {
    this.metadataEditor.updateFromComposition(comp);
    this.trackEditor.updateFromComposition(comp);
    this.stickerPanel.setKey(comp.metadata.key);
    this.sectionEditor.updateSections(comp.sections ?? []);
    this.storyArc.setFromSections(comp.sections ?? []);
    this.pianoRoll.setSections(comp.sections ?? []);
    this.pianoRoll.setComposition(comp);
    this.generationToolbar.setComposition(comp);

    // Show/hide welcome card based on track count
    const hasTracks = comp.tracks.length > 0;
    this.welcomeCard?.setVisible(!hasTracks);

    // Contextual toast when a track is created
    if (comp.tracks.length > this.previousTrackCount && this.previousTrackCount >= 0) {
      const newTrack = comp.tracks[comp.tracks.length - 1];
      if (newTrack) {
        toast.show(`Track "${newTrack.name}" created!`, 'success', {
          label: 'Open Piano Roll',
          onClick: () => {
            this.trackEditor.selectTrack(newTrack.id);
            this.rightPanelTabs.switchTab('piano-roll');
          },
        });
      }
    }
    this.previousTrackCount = comp.tracks.length;

    // Hide preview empty state when composition has tracks
    const emptyEl = this.previewContent?.querySelector('.editor-preview-empty') as HTMLElement | null;
    if (emptyEl) {
      emptyEl.style.display = hasTracks ? 'none' : '';
    }

    // Update automation editor if active
    if (this.rightPanelTabs?.getActiveTabId() === 'automation') {
      this.loadAutomationLane();
    }

    // Update key for chord helper
    if (comp.metadata?.key) {
      this.chordHelper.setKey(comp.metadata.key);
    }

    // Update piano roll if the selected track still exists
    const selectedId = this.trackEditor.getSelectedTrackId();
    if (selectedId) {
      const track = comp.tracks.find(t => t.id === selectedId);
      if (track) {
        this.pianoRoll.updateTrack(track);
        this.generationToolbar.setTrack(track);
      } else {
        this.pianoRoll.setTrack(null);
        this.generationToolbar.setTrack(null);
      }
    }
  }

  private showSaveModal(): void {
    // Prevent stacking
    if (this.container.querySelector('.save-modal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.className = 'save-modal-overlay';
    overlay.style.cssText = 'position: fixed; inset: 0; z-index: 200; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.5);';

    const modal = document.createElement('div');
    modal.style.cssText = `
      background: rgba(5, 8, 16, 0.92);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 12px;
      padding: 24px;
      min-width: 320px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.6);
      font-family: 'Cormorant Garamond', serif;
    `;

    const heading = document.createElement('div');
    heading.textContent = 'Save Composition';
    heading.style.cssText = 'font-size: 16px; color: rgba(196, 164, 65, 0.9); margin-bottom: 16px; font-weight: 600;';
    modal.appendChild(heading);

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Composition name';
    input.style.cssText = `
      width: 100%; box-sizing: border-box;
      padding: 8px 12px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(196, 164, 65, 0.25);
      border-radius: 6px;
      color: rgba(255, 255, 255, 0.9);
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s;
    `;
    input.addEventListener('focus', () => { input.style.borderColor = 'rgba(196, 164, 65, 0.5)'; });
    input.addEventListener('blur', () => { input.style.borderColor = 'rgba(196, 164, 65, 0.25)'; });
    modal.appendChild(input);

    const btnRow = document.createElement('div');
    btnRow.style.cssText = 'display: flex; gap: 8px; justify-content: flex-end; margin-top: 16px;';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'editor-btn small';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', () => overlay.remove());
    btnRow.appendChild(cancelBtn);

    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'editor-btn small primary';
    confirmBtn.textContent = 'Save';

    const doSave = () => {
      const name = input.value.trim();
      if (!name) {
        input.style.borderColor = 'rgba(220, 50, 50, 0.6)';
        return;
      }
      this.callbacks!.onSave(name);
      overlay.remove();
      toast.show(`Saved "${name}"`, 'success', {
        label: 'Share',
        onClick: () => {
          if (this.callbacks && !this.callbacks.isPlaying()) this.callbacks.onPlayPause();
          this.router.navigate('viewer');
        },
      });
    };

    confirmBtn.addEventListener('click', doSave);
    btnRow.appendChild(confirmBtn);
    modal.appendChild(btnRow);

    // Enter to save, Escape to cancel
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') doSave();
      if (e.key === 'Escape') overlay.remove();
    });

    // Click outside to cancel
    overlay.addEventListener('mousedown', (e) => {
      if (e.target === overlay) overlay.remove();
    });

    overlay.appendChild(modal);
    this.container.appendChild(overlay);
    input.focus();
  }

  setConnected(connected: boolean): void {
    if (this.statusDot) {
      this.statusDot.className = connected ? 'editor-status-dot connected' : 'editor-status-dot';
    }
    if (this.statusLabel) {
      this.statusLabel.textContent = connected ? 'Connected' : 'Disconnected';
    }
  }

  setCallbacks(cb: EditorCallbacks): void {
    this.callbacks = cb;
  }

  updatePlayState(isPlaying: boolean): void {
    if (!this.playBtn) return;
    this.playBtn.textContent = isPlaying ? '\u23F8' : '\u25B6';
    this.playBtn.classList.toggle('playing', isPlaying);
    this.pianoRoll?.setPlaying(isPlaying);
  }

  updatePlayhead(beat: number): void {
    this.pianoRoll?.setPlayheadBeat(beat);
    this.chordHelper?.setPlayheadBeat(beat);
    this.automationEditor?.setPlayhead(beat);
  }

  getRightPanel(): HTMLElement {
    return this.previewContent;
  }

  onTabChange(cb: (tabId: string) => void): void {
    this.tabChangeCallback = cb;
  }

  onSidechainChange(cb: (targetTrackId: string, sourceTrackId: string | null) => void): void {
    this.trackEditor?.onSidechainChange(cb);
  }

  private loadAutomationLane(): void {
    const trackId = this.trackEditor.getSelectedTrackId();
    const comp = this.state.getComposition();
    if (!trackId || !comp) {
      this.automationEditor.setLane(null, this.selectedAutomationParam, []);
      return;
    }
    const lane = (comp.automation ?? []).find(
      l => l.trackId === trackId && l.param === this.selectedAutomationParam
    );
    this.automationEditor.setLane(trackId, this.selectedAutomationParam, lane?.points ?? []);
  }

  setVisualDeps(deps: VisualEditorDeps): void {
    if (this.visualEditor || !this.leftPanel) return;
    const container = document.createElement('div');
    const send = (msg: ClientMessage): boolean => this.state.send(msg);
    this.visualEditor = new VisualEditor(container, send, deps);
    this.leftPanel.appendChild(container);
  }

  updateTheme(themeId: string): void {
    this.visualEditor?.updateTheme(themeId);
  }

  updateMode(mode: VisualizationType): void {
    this.visualEditor?.updateMode(mode);
  }
}
