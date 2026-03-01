import { injectEditorStyles } from './editor-styles';
import { SongBrowser } from './song-browser';
import { MetadataEditor } from './metadata-editor';
import { TrackEditor } from './track-editor';
import { PianoRoll } from './piano-roll';
import { SectionEditor } from './section-editor';
import type { StateManager } from '../state';
import type { Composition, ClientMessage, SavedCompositionInfo } from '../types';
import type { Router } from '../router';

export class EditorPage {
  private container: HTMLElement;
  private state: StateManager;
  private router: Router;

  private headerEl!: HTMLElement;
  private leftPanel!: HTMLElement;
  private rightPanel!: HTMLElement;

  private songBrowser!: SongBrowser;
  private metadataEditor!: MetadataEditor;
  private trackEditor!: TrackEditor;
  private pianoRoll!: PianoRoll;
  private sectionEditor!: SectionEditor;

  private statusDot!: HTMLElement;
  private statusLabel!: HTMLElement;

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

    const send = (msg: ClientMessage) => this.state.send(msg);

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

    // Song browser
    const browserContainer = document.createElement('div');
    this.songBrowser = new SongBrowser(browserContainer, {
      onLoad: (name) => {
        this.state.send({ type: 'load_composition', name });
      },
      onDelete: (name) => {
        this.state.send({ type: 'delete_composition', name });
        this.state.send({ type: 'list_compositions' });
      },
      onNew: () => {
        this.state.send({ type: 'new_composition' });
      },
    });
    this.leftPanel.appendChild(browserContainer);

    // Metadata editor
    const metaContainer = document.createElement('div');
    this.metadataEditor = new MetadataEditor(metaContainer, send);
    this.leftPanel.appendChild(metaContainer);

    // Track editor
    const trackContainer = document.createElement('div');
    this.trackEditor = new TrackEditor(trackContainer, send);
    this.leftPanel.appendChild(trackContainer);

    // Section editor
    const sectionContainer = document.createElement('div');
    this.sectionEditor = new SectionEditor(sectionContainer, send);
    this.leftPanel.appendChild(sectionContainer);

    // Piano roll
    const pianoContainer = document.createElement('div');
    pianoContainer.style.display = 'flex';
    pianoContainer.style.flexDirection = 'column';
    pianoContainer.style.minHeight = '350px';
    this.pianoRoll = new PianoRoll(pianoContainer, send);
    this.leftPanel.appendChild(pianoContainer);

    body.appendChild(this.leftPanel);

    // Right panel (fractal preview placeholder — canvas is moved here by main.ts)
    this.rightPanel = document.createElement('div');
    this.rightPanel.className = 'editor-right';
    this.rightPanel.id = 'editor-fractal-preview';
    body.appendChild(this.rightPanel);

    this.container.appendChild(body);

    // Wire track selection to piano roll
    this.trackEditor.onTrackSelect((trackId) => {
      if (!trackId) {
        this.pianoRoll.setTrack(null);
        return;
      }
      const comp = this.state.getComposition();
      if (comp) {
        const track = comp.tracks.find(t => t.id === trackId);
        if (track) this.pianoRoll.setTrack(track);
      }
    });

    // Wire state updates
    this.state.onStateUpdate((comp) => this.onCompositionUpdate(comp));
    this.state.onCompositionList((list) => this.songBrowser.updateList(list));
    this.state.onConnectionChange((connected) => this.setConnected(connected));

    // Fetch initial data
    this.state.send({ type: 'list_compositions' });
  }

  private onCompositionUpdate(comp: Composition): void {
    this.metadataEditor.updateFromComposition(comp);
    this.trackEditor.updateFromComposition(comp);
    this.sectionEditor.updateSections(comp.sections ?? []);

    // Update piano roll if the selected track still exists
    const selectedId = this.trackEditor.getSelectedTrackId();
    if (selectedId) {
      const track = comp.tracks.find(t => t.id === selectedId);
      if (track) {
        this.pianoRoll.updateTrack(track);
      } else {
        this.pianoRoll.setTrack(null);
      }
    }
  }

  setConnected(connected: boolean): void {
    if (this.statusDot) {
      this.statusDot.className = connected ? 'editor-status-dot connected' : 'editor-status-dot';
    }
    if (this.statusLabel) {
      this.statusLabel.textContent = connected ? 'Connected' : 'Disconnected';
    }
  }

  getRightPanel(): HTMLElement {
    return this.rightPanel;
  }
}
