import * as Tone from 'tone';
import type { SavedCompositionInfo, VisualizationType } from '../types';
import { attachRipple } from './ripple';
import { VIBE_PRESETS } from './visual-panel';
import type { VibePreset } from './visual-panel';

const MODE_LABELS: Record<VisualizationType, string> = {
  julia: 'Fractal',
  mandelbrot: 'Deep Zoom',
  'domain-warp': 'Aurora',
  voronoi: 'Glass',
  'flow-field': 'Wind',
  kaleidoscope: 'Mandala',
  'reaction-diffusion': 'Organic',
  'constellation': 'Stars',
  'eq-landscape': 'Mountains',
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
  onPlaygroundOpen?: () => void;
  onScreenshot?: () => void;
  onShare?: () => void;
  onRemix?: () => void;
  onAlbumArt?: () => void;
  onVideoExport?: () => void;
  onGalleryOpen?: () => void;
  onPublish?: () => void;
  onJamSession?: () => void;
  onVibeSelect?: (vibe: VibePreset) => void;
}

// ── Tooltip helper ──────────────────────────────────────────
function addTooltip(btn: HTMLElement, text: string): void {
  btn.removeAttribute('title');
  const tip = document.createElement('span');
  tip.className = 'ctrl-tooltip';
  tip.textContent = text;
  btn.style.position = 'relative';
  btn.appendChild(tip);
}

// ── Group + divider helpers ─────────────────────────────────
function createGroup(name: string): HTMLDivElement {
  const g = document.createElement('div');
  g.className = 'ctrl-group';
  g.dataset.group = name;
  return g;
}

function createDivider(): HTMLSpanElement {
  const d = document.createElement('span');
  d.className = 'ctrl-divider';
  return d;
}

export function createControls(container: HTMLElement, callbacks: ControlsCallbacks) {
  container.innerHTML = '';
  container.setAttribute('role', 'toolbar');
  container.setAttribute('aria-label', 'Playback and composition controls');

  if (!document.getElementById('midi-fractal-controls-style')) {
  const style = document.createElement('style');
  style.id = 'midi-fractal-controls-style';
  style.textContent = `
    :root {
      --akasha-gold: rgba(212, 178, 78, 1);
      --akasha-gold-dim: rgba(212, 178, 78, 0.65);
      --akasha-gold-glow: rgba(212, 178, 78, 0.4);
      --akasha-gold-rgb: 212, 178, 78;
      --akasha-blue: rgba(26, 58, 138, 1);
      --akasha-blue-glow: rgba(65, 105, 225, 0.4);
      --akasha-void: rgba(5, 8, 16, 0.7);
      --akasha-glass: rgba(10, 14, 31, 0.5);
    }

    @keyframes statusPulse {
      0%, 100% { box-shadow: 0 0 6px var(--akasha-gold-glow); }
      50% { box-shadow: 0 0 12px var(--akasha-gold-glow); }
    }

    @keyframes ctrlPulse {
      0%, 100% { box-shadow: 0 0 8px rgba(212, 178, 78, 0.15); }
      50% { box-shadow: 0 0 20px rgba(212, 178, 78, 0.35), 0 0 40px rgba(212, 178, 78, 0.12); }
    }

    #controls {
      /* Use margin centering instead of left/transform so bar can grow to fit content */
      left: 0;
      right: 0;
      transform: none;
      margin-left: auto;
      margin-right: auto;
      width: fit-content;
      max-width: calc(100vw - 48px);
      overflow: visible;
    }

    #controls button {
      background: var(--akasha-glass);
      border: 1px solid rgba(212, 178, 78, 0.18);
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
      background: rgba(212, 178, 78, 0.08);
      border-color: rgba(212, 178, 78, 0.35);
      color: var(--akasha-gold);
      box-shadow: 0 0 20px var(--akasha-gold-glow), 0 0 40px rgba(65, 105, 225, 0.15);
      text-shadow: 0 0 8px var(--akasha-gold-glow);
    }

    #controls button:active:not(:disabled) {
      transform: scale(0.97);
      box-shadow: 0 0 10px var(--akasha-gold-glow);
    }

    #controls button:disabled {
      opacity: 0.5;
      border-color: rgba(212, 178, 78, 0.1);
      cursor: default;
    }

    /* ── Group containers ────────────────── */
    .ctrl-group {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-shrink: 0;
    }

    .ctrl-divider {
      width: 1px;
      height: 18px;
      background: rgba(212, 178, 78, 0.18);
      flex-shrink: 0;
    }

    /* ── Visual hierarchy ────────────────── */
    .ctrl-primary {
      border-color: rgba(212, 178, 78, 0.35) !important;
      color: rgba(212, 178, 78, 0.88) !important;
      animation: ctrlPulse 2.5s ease-in-out infinite;
    }
    .ctrl-primary:disabled {
      animation: none !important;
    }

    .ctrl-transport {
      border-color: rgba(212, 178, 78, 0.25) !important;
      color: rgba(212, 178, 78, 0.8) !important;
    }

    .ctrl-icon {
      padding: 8px 10px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
    }
    .ctrl-icon svg {
      opacity: 0.65;
      transition: opacity 0.3s, transform 0.3s;
    }
    .ctrl-icon:hover:not(:disabled) svg {
      opacity: 1;
      transform: scale(1.1);
    }

    /* ── Icon button hover labels ──────── */
    .ctrl-icon-label {
      display: inline-block;
      max-width: 0;
      overflow: hidden;
      opacity: 0;
      white-space: nowrap;
      font-size: 10px;
      letter-spacing: 0.06em;
      transition: max-width 0.3s, opacity 0.3s, margin 0.3s;
      vertical-align: middle;
    }
    .ctrl-icon:hover .ctrl-icon-label {
      max-width: 80px;
      opacity: 1;
      margin-left: 5px;
    }

    /* ── Mode label crossfade ──────────── */
    .mode-label-exit {
      display: inline-block;
      animation: modeLabelExit 150ms ease-out forwards;
    }
    .mode-label-enter {
      display: inline-block;
      animation: modeLabelEnter 200ms ease-out forwards;
    }
    @keyframes modeLabelExit {
      to { transform: translateY(-8px); opacity: 0; }
    }
    @keyframes modeLabelEnter {
      from { transform: translateY(8px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
    @keyframes modePulse {
      0% { border-color: rgba(65, 105, 225, 0.4); }
      50% { border-color: rgba(65, 105, 225, 0.7); }
      100% { border-color: rgba(212, 178, 78, 0.18); }
    }

    /* ── Vibe preset buttons ────────────── */
    .ctrl-vibe-btn {
      font-size: 16px;
      padding: 4px 6px;
      min-width: 28px;
      border-radius: 6px;
      transition: transform 0.2s ease, background 0.2s ease;
    }
    .ctrl-vibe-btn:hover {
      transform: scale(1.2);
      background: rgba(212, 178, 78, 0.15);
    }

    @keyframes screenshotFlash {
      0% { box-shadow: 0 0 0 0 rgba(212, 178, 78, 0); }
      15% { box-shadow: 0 0 24px 4px rgba(212, 178, 78, 0.5), inset 0 0 12px rgba(212, 178, 78, 0.3); }
      100% { box-shadow: 0 0 0 0 rgba(212, 178, 78, 0); }
    }
    .ctrl-icon.screenshot-flash {
      animation: screenshotFlash 0.6s ease-out;
    }

    /* ── Tooltip ──────────────────────────── */
    .ctrl-tooltip {
      position: absolute;
      bottom: calc(100% + 8px);
      left: 50%;
      transform: translateX(-50%);
      padding: 4px 10px;
      background: rgba(5, 8, 16, 0.9);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 6px;
      color: rgba(212, 178, 78, 0.92);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      letter-spacing: 0.06em;
      text-transform: none;
      white-space: nowrap;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.2s;
      z-index: 120;
    }
    .ctrl-icon:hover .ctrl-tooltip,
    .ctrl-group button:hover .ctrl-tooltip {
      opacity: 1;
    }

    /* ── Overflow menu ────────────────────── */
    .ctrl-overflow-btn {
      padding: 8px 10px !important;
      font-size: 14px !important;
      letter-spacing: 0 !important;
    }

    .ctrl-overflow-menu {
      position: absolute;
      bottom: calc(100% + 12px);
      right: 0;
      min-width: 180px;
      background: rgba(5, 8, 16, 0.9);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 10px;
      box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.5), 0 0 16px var(--akasha-gold-glow);
      padding: 6px 0;
      z-index: 110;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .ctrl-overflow-menu button {
      border-radius: 6px !important;
      margin: 0 6px;
      text-align: left;
    }

    /* ── Share modal (unchanged) ──────────── */
    .share-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 200;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .share-modal {
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.25);
      border-radius: 16px;
      padding: 24px;
      max-width: 500px;
      width: 90%;
      box-shadow: 0 0 60px rgba(26, 58, 138, 0.2);
    }

    .share-modal h3 {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.88);
      margin-bottom: 16px;
    }

    .share-url-box {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
    }

    .share-url-box input {
      flex: 1;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.18);
      border-radius: 8px;
      padding: 8px 12px;
      color: rgba(212, 178, 78, 0.9);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      outline: none;
    }

    .share-url-box button {
      flex-shrink: 0;
    }

    .share-modal textarea {
      width: 100%;
      height: 120px;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.18);
      border-radius: 8px;
      padding: 8px 12px;
      color: rgba(212, 178, 78, 0.9);
      font-family: monospace;
      font-size: 11px;
      resize: vertical;
      outline: none;
      margin-bottom: 12px;
    }

    .share-modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
    }

    /* Keep old class aliases for backwards compat */
    .controls-separator {
      width: 1px;
      height: 20px;
      background: rgba(212, 178, 78, 0.18);
    }

    .screenshot-btn {
      padding: 8px 10px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
    }
    .screenshot-btn svg {
      opacity: 0.7;
      transition: opacity 0.3s, transform 0.3s;
    }
    .screenshot-btn:hover svg {
      opacity: 1;
      transform: scale(1.1);
    }

    .share-btn {
      padding: 8px 10px !important;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 0;
    }
    .share-btn svg {
      opacity: 0.7;
      transition: opacity 0.3s, transform 0.3s;
    }
    .share-btn:hover svg {
      opacity: 1;
      transform: scale(1.1);
    }

    .jam-badge {
      position: absolute;
      top: -4px;
      right: -4px;
      min-width: 16px;
      height: 16px;
      border-radius: 8px;
      background: rgba(65, 105, 225, 0.85);
      color: #fff;
      font-family: sans-serif;
      font-size: 9px;
      font-weight: 700;
      line-height: 16px;
      text-align: center;
      padding: 0 4px;
      box-shadow: 0 0 8px rgba(65, 105, 225, 0.4);
      pointer-events: none;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(180, 60, 60, 0.6);
      display: inline-block;
      flex-shrink: 0;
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
      display: flex;
      align-items: center;
      gap: 6px;
      cursor: default;
    }

    .ctrl-group[data-group="status"] {
      margin-left: 0;
    }

    .status-text {
      display: inline-block;
      overflow: hidden;
      max-width: 0;
      white-space: nowrap;
      opacity: 0;
      transition: max-width 0.3s ease, opacity 0.25s ease;
    }

    .status-label:hover .status-text {
      max-width: 100px;
      opacity: 1;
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
      border: 1px solid rgba(212, 178, 78, 0.2);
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
      border-bottom: 1px solid rgba(212, 178, 78, 0.12);
    }

    .library-save-section input {
      flex: 1;
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.18);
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
      opacity: 0.65;
    }

    .library-save-section input:focus {
      border-color: rgba(212, 178, 78, 0.4);
    }

    .library-save-section button {
      padding: 6px 14px !important;
      font-size: 10px !important;
      border-radius: 8px !important;
    }

    .library-list {
      overflow-y: auto;
      flex: 1;
      min-height: 0;
      padding: 4px 0;
    }

    .library-list::-webkit-scrollbar {
      width: 4px;
    }

    .library-list::-webkit-scrollbar-thumb {
      background: rgba(212, 178, 78, 0.2);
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
      background: rgba(212, 178, 78, 0.04);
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
      opacity: 0.8;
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
      opacity: 0.65;
    }
  `;
  document.head.appendChild(style);
  }

  // ── Group references (for getGroup API) ─────────────────────
  const groups = new Map<string, HTMLDivElement>();

  function makeGroup(name: string): HTMLDivElement {
    const g = createGroup(name);
    groups.set(name, g);
    return g;
  }

  // ═══════════════════════════════════════════════════════════
  // Audio Init group
  // ═══════════════════════════════════════════════════════════
  const audioInitGroup = makeGroup('audio-init');
  const startBtn = document.createElement('button');
  startBtn.className = 'ctrl-primary';
  startBtn.textContent = 'Start Audio';
  startBtn.setAttribute('aria-label', 'Start audio engine');
  startBtn.addEventListener('click', async () => {
    await Tone.start();
    startBtn.textContent = 'Audio Ready';
    startBtn.disabled = true;
  });
  audioInitGroup.appendChild(startBtn);
  container.appendChild(audioInitGroup);

  container.appendChild(createDivider());

  // ═══════════════════════════════════════════════════════════
  // Transport group
  // ═══════════════════════════════════════════════════════════
  const transportGroup = makeGroup('transport');

  const playBtn = document.createElement('button');
  playBtn.className = 'ctrl-transport';
  playBtn.textContent = 'Play';
  playBtn.setAttribute('aria-label', 'Play or pause composition');
  playBtn.addEventListener('click', () => {
    callbacks.onPlayPause();
    playBtn.textContent = callbacks.isPlaying() ? 'Pause' : 'Play';
  });
  transportGroup.appendChild(playBtn);

  const stopBtn = document.createElement('button');
  stopBtn.className = 'ctrl-transport';
  stopBtn.textContent = 'Stop';
  stopBtn.setAttribute('aria-label', 'Stop playback');
  stopBtn.addEventListener('click', () => {
    callbacks.onStop();
    playBtn.textContent = 'Play';
  });
  transportGroup.appendChild(stopBtn);

  container.appendChild(transportGroup);

  container.appendChild(createDivider());

  // ═══════════════════════════════════════════════════════════
  // Mode group
  // ═══════════════════════════════════════════════════════════
  const modeGroup = makeGroup('mode');

  const modeBtn = document.createElement('button');
  modeBtn.setAttribute('aria-label', 'Cycle visualization mode');
  const modeLabelSpan = document.createElement('span');
  modeLabelSpan.textContent = 'Fractal';
  modeBtn.appendChild(modeLabelSpan);
  const animateModeLabel = (newText: string) => {
    modeLabelSpan.className = 'mode-label-exit';
    setTimeout(() => {
      modeLabelSpan.textContent = newText;
      modeLabelSpan.className = 'mode-label-enter';
      modeBtn.style.animation = 'modePulse 0.6s ease-out';
      setTimeout(() => { modeBtn.style.animation = ''; }, 600);
    }, 150);
  };
  const updateModeStyle = () => {
    const mode = callbacks.getCurrentMode();
    const label = MODE_LABELS[mode] ?? mode;
    animateModeLabel(label);
    modeBtn.style.boxShadow = 'inset 0 0 10px rgba(65, 105, 225, 0.1)';
  };
  // Initial (no animation)
  modeLabelSpan.textContent = MODE_LABELS[callbacks.getCurrentMode()] ?? callbacks.getCurrentMode();
  modeBtn.style.boxShadow = 'inset 0 0 10px rgba(65, 105, 225, 0.1)';
  modeBtn.addEventListener('click', () => {
    callbacks.onCycleMode();
    updateModeStyle();
  });
  attachRipple(modeBtn);
  modeGroup.appendChild(modeBtn);

  container.appendChild(modeGroup);

  container.appendChild(createDivider());

  // ═══════════════════════════════════════════════════════════
  // Vibe presets (top 5 quick-access)
  // ═══════════════════════════════════════════════════════════
  const vibeGroup = makeGroup('vibes');
  vibeGroup.style.gap = '2px';
  const TOP_VIBES = VIBE_PRESETS.slice(0, 5);
  for (const vibe of TOP_VIBES) {
    const vibeBtn = document.createElement('button');
    vibeBtn.className = 'ctrl-icon ctrl-vibe-btn';
    vibeBtn.textContent = vibe.emoji;
    vibeBtn.title = vibe.label;
    vibeBtn.addEventListener('click', () => {
      callbacks.onVibeSelect?.(vibe);
    });
    vibeGroup.appendChild(vibeBtn);
  }
  container.appendChild(vibeGroup);

  container.appendChild(createDivider());

  // ═══════════════════════════════════════════════════════════
  // Interactive group (buttons injected by control-wiring)
  // ═══════════════════════════════════════════════════════════
  const interactiveGroup = makeGroup('interactive');
  container.appendChild(interactiveGroup);

  // ═══════════════════════════════════════════════════════════
  // Create group (screenshot, album art, video, share, remix)
  // ═══════════════════════════════════════════════════════════
  const createGrp = makeGroup('create');

  const screenshotBtn = document.createElement('button');
  screenshotBtn.className = 'ctrl-icon';
  screenshotBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="2" x2="15" y2="9.5"/>
    <line x1="21" y1="8" x2="14" y2="10"/>
    <line x1="19" y1="17" x2="13.5" y2="12"/>
    <line x1="12" y1="22" x2="9" y2="14.5"/>
    <line x1="3" y1="16" x2="10" y2="14"/>
    <line x1="5" y1="7" x2="10.5" y2="12"/>
  </svg>`;
  const screenshotLabel = document.createElement('span');
  screenshotLabel.className = 'ctrl-icon-label';
  screenshotLabel.textContent = 'Screenshot';
  screenshotBtn.appendChild(screenshotLabel);
  addTooltip(screenshotBtn, 'Capture fractal as image');
  screenshotBtn.addEventListener('click', () => {
    screenshotBtn.classList.add('screenshot-flash');
    setTimeout(() => screenshotBtn.classList.remove('screenshot-flash'), 600);
    callbacks.onScreenshot?.();
  });
  createGrp.appendChild(screenshotBtn);

  const albumArtBtn = document.createElement('button');
  albumArtBtn.className = 'ctrl-icon';
  albumArtBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="2"/>
    <circle cx="9" cy="9" r="2"/>
    <path d="M21 15l-5-5L5 21"/>
  </svg>`;
  const albumArtLabel = document.createElement('span');
  albumArtLabel.className = 'ctrl-icon-label';
  albumArtLabel.textContent = 'Album Art';
  albumArtBtn.appendChild(albumArtLabel);
  addTooltip(albumArtBtn, 'Generate album art from current view');
  albumArtBtn.addEventListener('click', () => {
    albumArtBtn.classList.add('screenshot-flash');
    setTimeout(() => albumArtBtn.classList.remove('screenshot-flash'), 600);
    callbacks.onAlbumArt?.();
  });
  createGrp.appendChild(albumArtBtn);

  const videoBtn = document.createElement('button');
  videoBtn.className = 'ctrl-icon';
  videoBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/>
    <line x1="2" y1="8" x2="22" y2="8"/>
    <line x1="6" y1="4" x2="6" y2="8"/>
    <line x1="10" y1="4" x2="10" y2="8"/>
    <line x1="14" y1="4" x2="14" y2="8"/>
    <line x1="18" y1="4" x2="18" y2="8"/>
    <polygon points="10,12 10,18 16,15" fill="currentColor" stroke="none"/>
  </svg>`;
  const videoLabel = document.createElement('span');
  videoLabel.className = 'ctrl-icon-label';
  videoLabel.textContent = 'Video';
  videoBtn.appendChild(videoLabel);
  addTooltip(videoBtn, 'Export composition as video');
  videoBtn.addEventListener('click', () => {
    callbacks.onVideoExport?.();
  });
  createGrp.appendChild(videoBtn);

  const shareBtn = document.createElement('button');
  shareBtn.className = 'ctrl-icon';
  shareBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>`;
  const shareLabel = document.createElement('span');
  shareLabel.className = 'ctrl-icon-label';
  shareLabel.textContent = 'Share';
  shareBtn.appendChild(shareLabel);
  addTooltip(shareBtn, 'Share composition via link');
  shareBtn.addEventListener('click', () => {
    callbacks.onShare?.();
  });
  createGrp.appendChild(shareBtn);

  const remixBtn = document.createElement('button');
  remixBtn.className = 'ctrl-icon';
  remixBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="3"/>
    <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="8" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="8" cy="16" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none"/>
  </svg>`;
  const remixLabel = document.createElement('span');
  remixLabel.className = 'ctrl-icon-label';
  remixLabel.textContent = 'Remix';
  remixBtn.appendChild(remixLabel);
  addTooltip(remixBtn, 'Create a remix variation');
  remixBtn.addEventListener('click', () => {
    callbacks.onRemix?.();
  });
  createGrp.appendChild(remixBtn);

  // Attach ripple effects to icon buttons
  for (const btn of [screenshotBtn, albumArtBtn, videoBtn, shareBtn, remixBtn]) {
    attachRipple(btn);
  }

  container.appendChild(createGrp);

  container.appendChild(createDivider());

  // ═══════════════════════════════════════════════════════════
  // Recording group (injected by control-wiring)
  // ═══════════════════════════════════════════════════════════
  const recordingGroup = makeGroup('recording');
  container.appendChild(recordingGroup);

  container.appendChild(createDivider());

  // ═══════════════════════════════════════════════════════════
  // Library group
  // ═══════════════════════════════════════════════════════════
  const libraryGroup = makeGroup('library');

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
  libraryGroup.appendChild(libraryWrapper);

  const publishBtn = document.createElement('button');
  publishBtn.className = 'ctrl-icon';
  publishBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="17 8 12 3 7 8"/>
    <line x1="12" y1="3" x2="12" y2="15"/>
  </svg>`;
  const publishLabel = document.createElement('span');
  publishLabel.className = 'ctrl-icon-label';
  publishLabel.textContent = 'Publish';
  publishBtn.appendChild(publishLabel);
  addTooltip(publishBtn, 'Publish to community gallery');
  publishBtn.addEventListener('click', () => {
    callbacks.onPublish?.();
  });
  libraryGroup.appendChild(publishBtn);

  container.appendChild(libraryGroup);

  container.appendChild(createDivider());

  // ═══════════════════════════════════════════════════════════
  // Navigation group
  // ═══════════════════════════════════════════════════════════
  const navGroup = makeGroup('nav');

  const playgroundBtn = document.createElement('button');
  playgroundBtn.textContent = 'Playground';
  playgroundBtn.addEventListener('click', () => {
    callbacks.onPlaygroundOpen?.();
  });
  navGroup.appendChild(playgroundBtn);

  const editorBtn = document.createElement('button');
  editorBtn.textContent = 'Editor';
  editorBtn.addEventListener('click', () => {
    callbacks.onEditorOpen?.();
  });
  navGroup.appendChild(editorBtn);

  const galleryBtn = document.createElement('button');
  galleryBtn.textContent = 'Gallery';
  galleryBtn.addEventListener('click', () => {
    callbacks.onGalleryOpen?.();
  });
  navGroup.appendChild(galleryBtn);

  const jamBtn = document.createElement('button');
  jamBtn.textContent = 'Jam';
  jamBtn.title = 'Start or join a jam session';
  jamBtn.style.position = 'relative';
  jamBtn.addEventListener('click', () => {
    callbacks.onJamSession?.();
  });

  // Participant count badge (hidden by default)
  const jamBadge = document.createElement('span');
  jamBadge.className = 'jam-badge';
  jamBadge.style.display = 'none';
  jamBtn.appendChild(jamBadge);
  navGroup.appendChild(jamBtn);

  container.appendChild(navGroup);

  // ═══════════════════════════════════════════════════════════
  // Status group (right-aligned via margin-left: auto)
  // ═══════════════════════════════════════════════════════════
  const statusGroup = makeGroup('status');
  const statusContainer = document.createElement('span');
  statusContainer.className = 'status-label';
  const dot = document.createElement('span');
  dot.className = 'status-dot';
  dot.id = 'ws-status-dot';
  statusContainer.appendChild(dot);
  const statusLabel = document.createElement('span');
  statusLabel.className = 'status-text';
  statusLabel.textContent = 'Disconnected';
  statusLabel.id = 'ws-status-label';
  statusContainer.appendChild(statusLabel);
  statusGroup.appendChild(statusContainer);
  container.appendChild(statusGroup);

  // ═══════════════════════════════════════════════════════════
  // Overflow handling
  // ═══════════════════════════════════════════════════════════
  const COLLAPSE_PRIORITY = ['nav', 'recording', 'interactive', 'create'];
  const overflowWrapper = document.createElement('span');
  overflowWrapper.style.cssText = 'position: relative; display: none;';

  const overflowBtn = document.createElement('button');
  overflowBtn.className = 'ctrl-overflow-btn';
  overflowBtn.textContent = '\u22EF';
  overflowBtn.setAttribute('aria-label', 'More controls');
  overflowWrapper.appendChild(overflowBtn);

  const overflowMenu = document.createElement('div');
  overflowMenu.className = 'ctrl-overflow-menu';
  overflowMenu.style.display = 'none';
  overflowWrapper.appendChild(overflowMenu);

  // Insert overflow button before status group
  container.insertBefore(overflowWrapper, statusGroup);

  overflowBtn.addEventListener('click', () => {
    const open = overflowMenu.style.display !== 'none';
    overflowMenu.style.display = open ? 'none' : 'flex';
  });

  document.addEventListener('mousedown', (e) => {
    if (overflowMenu.style.display !== 'none' && !overflowWrapper.contains(e.target as Node)) {
      overflowMenu.style.display = 'none';
    }
  });

  // Track which groups are collapsed
  const collapsedGroups: string[] = [];
  // Track dividers that precede groups
  const groupDividers = new Map<string, HTMLSpanElement>();

  // Map each collapsible group to its preceding divider
  for (const name of COLLAPSE_PRIORITY) {
    const g = groups.get(name);
    if (g && g.previousElementSibling?.classList.contains('ctrl-divider')) {
      groupDividers.set(name, g.previousElementSibling as HTMLSpanElement);
    }
  }

  function collapseGroup(name: string) {
    const g = groups.get(name);
    if (!g) return;
    // Move children to overflow menu, tagging them with source group
    while (g.firstChild) {
      const child = g.firstChild as HTMLElement;
      if (child.dataset) child.dataset.sourceGroup = name;
      overflowMenu.appendChild(child);
    }
    g.style.display = 'none';
    const div = groupDividers.get(name);
    if (div) div.style.display = 'none';
    collapsedGroups.push(name);
    overflowWrapper.style.display = '';
  }

  function restoreGroup(name: string) {
    const g = groups.get(name);
    if (!g) return;
    // Move children back from overflow menu to their original group
    const children = Array.from(overflowMenu.children).filter(
      (el) => (el as HTMLElement).dataset?.sourceGroup === name
    );
    for (const child of children) {
      delete (child as HTMLElement).dataset.sourceGroup;
      g.appendChild(child);
    }
    g.style.display = '';
    const div = groupDividers.get(name);
    if (div) div.style.display = '';
    const idx = collapsedGroups.indexOf(name);
    if (idx >= 0) collapsedGroups.splice(idx, 1);
    if (collapsedGroups.length === 0) {
      overflowWrapper.style.display = 'none';
      overflowMenu.style.display = 'none';
    }
  }

  // Overflow check: collapse/restore groups to fit the viewport
  let lastFailedRestore = '';

  // With fit-content, the bar grows to fit so scrollWidth === clientWidth.
  // Detect overflow by checking if the bar is at or near its max-width cap.
  function checkOverflow(): boolean {
    const maxDesired = window.innerWidth - 48;
    return container.getBoundingClientRect().width >= maxDesired - 2;
  }

  function updateOverflow() {
    if (checkOverflow()) {
      // Collapse groups until content fits (may need multiple in one pass)
      for (const name of COLLAPSE_PRIORITY) {
        if (!collapsedGroups.includes(name)) {
          const g = groups.get(name);
          if (g && g.children.length > 0) {
            collapseGroup(name);
            lastFailedRestore = '';
            if (!checkOverflow()) break;
          }
        }
      }
    } else if (collapsedGroups.length > 0) {
      // Reset failed-restore memory when viewport has grown (more space available)
      const headroom = (window.innerWidth - 48) - container.getBoundingClientRect().width;
      if (headroom > 100) lastFailedRestore = '';

      // Try restoring last collapsed group (skip if it just caused overflow)
      const last = collapsedGroups[collapsedGroups.length - 1];
      if (last !== lastFailedRestore) {
        restoreGroup(last);
        // Check synchronously: if restoring caused overflow, re-collapse immediately
        if (checkOverflow()) {
          collapseGroup(last);
          lastFailedRestore = last;
        }
      }
    }
  }

  const resizeObserver = new ResizeObserver(updateOverflow);
  resizeObserver.observe(container);
  // Also listen for viewport changes (fit-content bar doesn't resize when window grows)
  window.addEventListener('resize', updateOverflow);

  return {
    setConnected(connected: boolean) {
      dot.className = connected ? 'status-dot connected' : 'status-dot';
      statusLabel.textContent = connected ? 'Connected' : 'Disconnected';
    },
    updatePlayButton(playing: boolean) {
      playBtn.textContent = playing ? 'Pause' : 'Play';
    },
    updateCompositionList(list: SavedCompositionInfo[]) {
      currentList = list;
      renderList();
    },
    updateMode(mode: VisualizationType) {
      animateModeLabel(MODE_LABELS[mode] ?? mode);
      modeBtn.style.boxShadow = 'inset 0 0 10px rgba(65, 105, 225, 0.1)';
    },
    /** Get a group element by name for external button injection */
    getGroup(name: string): HTMLDivElement | undefined {
      return groups.get(name);
    },
    /** Set or clear the active jam session for badge updates */
    setJamSession(session: { getParticipants(): { id: string }[]; onStateChange(cb: (s: any) => void): void } | null): void {
      if (!session) {
        jamBadge.style.display = 'none';
        return;
      }
      const update = () => {
        const count = session.getParticipants().length;
        if (count > 0) {
          jamBadge.textContent = String(count);
          jamBadge.style.display = '';
        } else {
          jamBadge.style.display = 'none';
        }
      };
      update();
      session.onStateChange(update);
    },
  };
}
