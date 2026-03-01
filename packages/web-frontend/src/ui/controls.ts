import * as Tone from 'tone';
import type { SavedCompositionInfo, VisualizationType } from '../types';

const MODE_LABELS: Record<VisualizationType, string> = {
  julia: 'Julia',
  mandelbrot: 'Mandelbrot',
  'domain-warp': 'Warp',
  voronoi: 'Voronoi',
  'flow-field': 'Flow',
  kaleidoscope: 'Kaleid',
  'reaction-diffusion': 'R-D',
};

export interface ControlsCallbacks {
  onPlayPause: () => void;
  onStop: () => void;
  onCycleMode: () => void;
  getCurrentMode: () => VisualizationType;
  isPlaying: () => boolean;
  onSave: (name: string) => void;
  onLoad: (name: string) => void;
  onDelete: (name: string) => void;
  onListCompositions: () => void;
  onEditorOpen?: () => void;
}

export function createControls(container: HTMLElement, callbacks: ControlsCallbacks) {
  container.innerHTML = '';

  const style = document.createElement('style');
  style.textContent = `
    :root {
      --akasha-gold: rgba(196, 164, 65, 1);
      --akasha-gold-dim: rgba(196, 164, 65, 0.5);
      --akasha-gold-glow: rgba(196, 164, 65, 0.3);
      --akasha-blue: rgba(26, 58, 138, 1);
      --akasha-blue-glow: rgba(65, 105, 225, 0.4);
      --akasha-void: rgba(5, 8, 16, 0.7);
      --akasha-glass: rgba(10, 14, 31, 0.5);
    }

    @keyframes statusPulse {
      0%, 100% { box-shadow: 0 0 6px var(--akasha-gold-glow); }
      50% { box-shadow: 0 0 12px var(--akasha-gold-glow); }
    }

    #controls button {
      background: var(--akasha-glass);
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: var(--akasha-gold-dim);
      border-radius: 24px;
      padding: 8px 20px;
      font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
      font-size: 11px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      backdrop-filter: blur(12px);
      cursor: pointer;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    #controls button:hover:not(:disabled) {
      background: rgba(196, 164, 65, 0.08);
      border-color: rgba(196, 164, 65, 0.35);
      color: var(--akasha-gold);
      box-shadow: 0 0 20px var(--akasha-gold-glow), 0 0 40px rgba(65, 105, 225, 0.15);
      text-shadow: 0 0 8px var(--akasha-gold-glow);
    }

    #controls button:active:not(:disabled) {
      transform: scale(0.97);
      box-shadow: 0 0 10px var(--akasha-gold-glow);
    }

    #controls button:disabled {
      opacity: 0.35;
      border-color: rgba(196, 164, 65, 0.08);
      cursor: default;
    }

    .controls-separator {
      width: 1px;
      height: 20px;
      background: rgba(196, 164, 65, 0.15);
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(180, 60, 60, 0.6);
      display: inline-block;
      margin-right: 6px;
      transition: background 0.3s;
    }

    .status-dot.connected {
      background: var(--akasha-gold);
      animation: statusPulse 2s ease-in-out infinite;
    }

    .status-label {
      color: var(--akasha-gold-dim);
      font-size: 11px;
      font-family: 'Cormorant Garamond', serif;
      letter-spacing: 0.1em;
      margin-left: auto;
      display: flex;
      align-items: center;
    }

    .library-wrapper {
      position: relative;
    }

    .library-dropdown {
      position: absolute;
      bottom: calc(100% + 12px);
      left: 50%;
      transform: translateX(-50%);
      width: 340px;
      max-height: 420px;
      background: var(--akasha-void);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 12px;
      backdrop-filter: blur(20px);
      box-shadow: 0 -8px 32px rgba(0, 0, 0, 0.5), 0 0 20px var(--akasha-gold-glow);
      display: flex;
      flex-direction: column;
      z-index: 100;
      overflow: hidden;
    }

    .library-save-section {
      display: flex;
      gap: 8px;
      padding: 12px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.1);
    }

    .library-save-section input {
      flex: 1;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 8px;
      padding: 6px 10px;
      color: var(--akasha-gold);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      outline: none;
      transition: border-color 0.3s;
    }

    .library-save-section input::placeholder {
      color: var(--akasha-gold-dim);
      opacity: 0.5;
    }

    .library-save-section input:focus {
      border-color: rgba(196, 164, 65, 0.4);
    }

    .library-save-section button {
      padding: 6px 14px !important;
      font-size: 10px !important;
      border-radius: 8px !important;
    }

    .library-list {
      overflow-y: auto;
      flex: 1;
      padding: 4px 0;
    }

    .library-list::-webkit-scrollbar {
      width: 4px;
    }

    .library-list::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.2);
      border-radius: 2px;
    }

    .library-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      transition: background 0.2s;
    }

    .library-item:hover {
      background: rgba(196, 164, 65, 0.04);
    }

    .library-item-info {
      flex: 1;
      min-width: 0;
    }

    .library-item-name {
      font-weight: 700;
      color: var(--akasha-gold);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .library-item-meta {
      color: var(--akasha-gold-dim);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      opacity: 0.7;
    }

    .library-item-actions {
      display: flex;
      gap: 4px;
      flex-shrink: 0;
    }

    .library-item-actions button {
      padding: 4px 10px !important;
      font-size: 9px !important;
      border-radius: 6px !important;
    }

    .library-item-actions button.confirm-delete {
      border-color: rgba(200, 60, 60, 0.5) !important;
      color: rgba(200, 60, 60, 0.9) !important;
    }

    .library-item-actions button.confirm-delete:hover {
      background: rgba(200, 60, 60, 0.12) !important;
      box-shadow: 0 0 12px rgba(200, 60, 60, 0.2) !important;
    }

    .library-empty {
      text-align: center;
      padding: 20px;
      color: var(--akasha-gold-dim);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      opacity: 0.5;
    }
  `;
  document.head.appendChild(style);

  // Start Audio button (needed for browser autoplay policy)
  const startBtn = document.createElement('button');
  startBtn.textContent = 'Start Audio';
  startBtn.addEventListener('click', async () => {
    await Tone.start();
    startBtn.textContent = 'Audio Ready';
    startBtn.disabled = true;
  });
  container.appendChild(startBtn);

  // Play/Pause
  const playBtn = document.createElement('button');
  playBtn.textContent = 'Play';
  playBtn.addEventListener('click', () => {
    callbacks.onPlayPause();
    playBtn.textContent = callbacks.isPlaying() ? 'Pause' : 'Play';
  });
  container.appendChild(playBtn);

  // Stop
  const stopBtn = document.createElement('button');
  stopBtn.textContent = 'Stop';
  stopBtn.addEventListener('click', () => {
    callbacks.onStop();
    playBtn.textContent = 'Play';
  });
  container.appendChild(stopBtn);

  // Separator between playback and mode toggle
  const separator = document.createElement('span');
  separator.className = 'controls-separator';
  container.appendChild(separator);

  // Visualization mode cycle button
  const modeBtn = document.createElement('button');
  modeBtn.textContent = 'Julia';
  const updateModeStyle = () => {
    const mode = callbacks.getCurrentMode();
    modeBtn.textContent = MODE_LABELS[mode] ?? mode;
    modeBtn.style.boxShadow = 'inset 0 0 10px rgba(65, 105, 225, 0.1)';
  };
  updateModeStyle();
  modeBtn.addEventListener('click', () => {
    callbacks.onCycleMode();
    updateModeStyle();
  });
  container.appendChild(modeBtn);

  // Separator between mode toggle and library
  const libSeparator = document.createElement('span');
  libSeparator.className = 'controls-separator';
  container.appendChild(libSeparator);

  // Library button + dropdown
  const libraryWrapper = document.createElement('span');
  libraryWrapper.className = 'library-wrapper';

  const libraryBtn = document.createElement('button');
  libraryBtn.textContent = 'Library';

  const dropdown = document.createElement('div');
  dropdown.className = 'library-dropdown';
  dropdown.style.display = 'none';

  // Save section
  const saveSection = document.createElement('div');
  saveSection.className = 'library-save-section';
  const saveInput = document.createElement('input');
  saveInput.type = 'text';
  saveInput.placeholder = 'Composition name...';
  const saveBtn = document.createElement('button');
  saveBtn.textContent = 'Save';
  saveBtn.addEventListener('click', () => {
    const name = saveInput.value.trim();
    if (name) {
      callbacks.onSave(name);
      saveInput.value = '';
    }
  });
  saveInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveBtn.click();
  });
  saveSection.appendChild(saveInput);
  saveSection.appendChild(saveBtn);
  dropdown.appendChild(saveSection);

  // List section
  const listSection = document.createElement('div');
  listSection.className = 'library-list';
  dropdown.appendChild(listSection);

  let currentList: SavedCompositionInfo[] = [];

  function renderList() {
    listSection.innerHTML = '';
    if (currentList.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'library-empty';
      empty.textContent = 'No saved compositions';
      listSection.appendChild(empty);
      return;
    }
    for (const comp of currentList) {
      const item = document.createElement('div');
      item.className = 'library-item';

      const info = document.createElement('div');
      info.className = 'library-item-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'library-item-name';
      nameEl.textContent = comp.name;
      const meta = document.createElement('div');
      meta.className = 'library-item-meta';
      meta.textContent = `${comp.key.root} ${comp.key.mode} \u00b7 ${comp.tempo} bpm \u00b7 ${comp.trackCount} tracks`;
      info.appendChild(nameEl);
      info.appendChild(meta);

      const actions = document.createElement('div');
      actions.className = 'library-item-actions';

      const loadBtn = document.createElement('button');
      loadBtn.textContent = 'Load';
      loadBtn.addEventListener('click', () => {
        callbacks.onLoad(comp.name);
        dropdown.style.display = 'none';
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      let confirmTimeout: ReturnType<typeof setTimeout> | null = null;

      deleteBtn.addEventListener('click', () => {
        if (deleteBtn.classList.contains('confirm-delete')) {
          callbacks.onDelete(comp.name);
          if (confirmTimeout) clearTimeout(confirmTimeout);
        } else {
          deleteBtn.textContent = 'Sure?';
          deleteBtn.classList.add('confirm-delete');
          confirmTimeout = setTimeout(() => {
            deleteBtn.textContent = 'Delete';
            deleteBtn.classList.remove('confirm-delete');
            confirmTimeout = null;
          }, 3000);
        }
      });

      actions.appendChild(loadBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(info);
      item.appendChild(actions);
      listSection.appendChild(item);
    }
  }

  renderList();

  libraryBtn.addEventListener('click', () => {
    const isOpen = dropdown.style.display !== 'none';
    if (isOpen) {
      dropdown.style.display = 'none';
    } else {
      callbacks.onListCompositions();
      dropdown.style.display = 'flex';
    }
  });

  // Dismiss on outside click
  document.addEventListener('mousedown', (e) => {
    if (dropdown.style.display !== 'none' && !libraryWrapper.contains(e.target as Node)) {
      dropdown.style.display = 'none';
    }
  });

  libraryWrapper.appendChild(libraryBtn);
  libraryWrapper.appendChild(dropdown);
  container.appendChild(libraryWrapper);

  // Separator before editor button
  const editorSeparator = document.createElement('span');
  editorSeparator.className = 'controls-separator';
  container.appendChild(editorSeparator);

  // Editor button
  const editorBtn = document.createElement('button');
  editorBtn.textContent = 'Editor';
  editorBtn.addEventListener('click', () => {
    callbacks.onEditorOpen?.();
  });
  container.appendChild(editorBtn);

  // Connection status
  const statusContainer = document.createElement('span');
  statusContainer.className = 'status-label';
  const dot = document.createElement('span');
  dot.className = 'status-dot';
  dot.id = 'ws-status-dot';
  statusContainer.appendChild(dot);
  const label = document.createElement('span');
  label.textContent = 'Disconnected';
  label.id = 'ws-status-label';
  statusContainer.appendChild(label);
  container.appendChild(statusContainer);

  return {
    setConnected(connected: boolean) {
      dot.className = connected ? 'status-dot connected' : 'status-dot';
      label.textContent = connected ? 'Connected' : 'Disconnected';
    },
    updatePlayButton(playing: boolean) {
      playBtn.textContent = playing ? 'Pause' : 'Play';
    },
    updateCompositionList(list: SavedCompositionInfo[]) {
      currentList = list;
      renderList();
    },
    updateMode(mode: VisualizationType) {
      modeBtn.textContent = MODE_LABELS[mode] ?? mode;
      modeBtn.style.boxShadow = 'inset 0 0 10px rgba(65, 105, 225, 0.1)';
    },
  };
}
