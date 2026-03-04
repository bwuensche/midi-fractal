import { HelpStateManager } from './help-state';

export interface SmartHintConfig {
  id: string;
  trigger: string;
  delayMs: number;
  message: string;
  action?: { label: string; callback: () => void };
  durationMs: number;
  /** Optional guard: only show if this returns true */
  shouldShow?: (helpState: HelpStateManager) => boolean;
}

export const SMART_HINT_CONFIGS: SmartHintConfig[] = [
  {
    id: 'playback-hint',
    trigger: 'playback-start',
    delayMs: 5000,
    message: 'Tap the diamond on the left to change colors and visual style',
    durationMs: 8000,
    action: {
      label: 'Open Panel',
      callback: () => document.getElementById('visual-toggle')?.click(),
    },
    shouldShow: (hs) => !hs.isFeatureDiscovered('visual-panel-opened'),
  },
  {
    id: 'editor-hint',
    trigger: 'first-editor-visit',
    delayMs: 1500,
    message: 'Click + Add Track to browse instruments with sound previews, or select a track to edit notes on the piano roll',
    durationMs: 8000,
  },
  {
    id: 'gallery-hint',
    trigger: 'first-gallery-visit',
    delayMs: 1000,
    message: 'Click any composition to play it, or tap Remix to make your own version',
    durationMs: 8000,
  },
  {
    id: 'idle-hint',
    trigger: 'idle-on-viewer',
    delayMs: 0,
    message: 'Press ? for help, M to cycle visual modes, or Space to play',
    durationMs: 8000,
  },
  {
    id: 'composition-loaded',
    trigger: 'composition-loaded',
    delayMs: 2000,
    message: 'Press Space or tap Play to hear the composition come alive',
    durationMs: 8000,
  },
  {
    id: 'gravity-well-hint',
    trigger: 'canvas-hover',
    delayMs: 3000,
    message: 'Click and drag on the canvas to create glowing gravity wells',
    durationMs: 6000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('gravity-well-used'),
  },
  {
    id: 'keyboard-shortcuts-hint',
    trigger: 'playback-start',
    delayMs: 20000,
    message: 'Press M to cycle visual modes, W for conductor wand, F to freeze the frame',
    durationMs: 8000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('mode-cycled'),
  },
  {
    id: 'mixer-hint',
    trigger: 'playback-start',
    delayMs: 12000,
    message: 'Open the Mixer (right edge) to control volumes \u2014 each instrument has its own particle style',
    durationMs: 8000,
    action: {
      label: 'Open Mixer',
      callback: () => document.getElementById('mixer-toggle')?.click(),
    },
    shouldShow: (hs) => !hs.isFeatureDiscovered('mixer-panel-opened'),
  },
  {
    id: 'playground-genre-hint',
    trigger: 'first-playground-visit',
    delayMs: 1500,
    message: 'Pick a genre to start making music instantly \u2014 drag across pads to paint beats, press Space to play',
    durationMs: 8000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('playground-genre-selected'),
  },
  {
    id: 'automation-hint',
    trigger: 'first-editor-visit',
    delayMs: 15000,
    message: 'Select a track and switch to the Automation tab to draw filter sweeps \u2014 try the preset curves or scroll to zoom',
    durationMs: 8000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('automation-tab-opened'),
  },
  {
    id: 'instrument-preview-hint',
    trigger: 'instrument-browser-opened',
    delayMs: 3000,
    message: 'Click Preview on any card to hear how each instrument sounds before adding it',
    durationMs: 8000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('instrument-previewed'),
  },
  {
    id: 'groove-hint',
    trigger: 'instrument-browser-step2',
    delayMs: 2000,
    message: 'Try Jazz Swing or Funk groove to add feel to your track automatically',
    durationMs: 7000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('groove-used'),
  },
  {
    id: 'sound-designer-hint',
    trigger: 'track-selected-in-editor',
    delayMs: 8000,
    message: 'Click the sound icon on your track to shape its tone with effects and presets',
    durationMs: 8000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('sound-designer-opened'),
  },
  {
    id: 'sound-preset-hint',
    trigger: 'sound-designer-opened',
    delayMs: 3000,
    message: 'Try a sound preset to instantly transform your instrument',
    durationMs: 7000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('sound-preset-applied'),
  },
  {
    id: 'expression-controls-hint',
    trigger: 'sound-designer-opened',
    delayMs: 12000,
    message: 'Scroll down to find groove and articulation controls for expressive timing',
    durationMs: 7000,
    shouldShow: (hs) => !hs.isFeatureDiscovered('expression-controls-used'),
  },
];

let stylesInjected = false;

function injectStyles() {
  if (stylesInjected) return;
  if (document.getElementById('help-hints-styles')) { stylesInjected = true; return; }
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'help-hints-styles';
  style.textContent = `
    .smart-hint {
      position: fixed;
      bottom: 80px;
      left: 50%;
      transform: translateX(-50%) translateY(10px);
      max-width: 420px;
      width: max-content;
      padding: 12px 28px 12px 16px;
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-top: 2px solid rgba(212, 178, 78, 0.55);
      border-radius: 12px;
      box-shadow: 0 0 30px rgba(26, 58, 138, 0.15);
      z-index: 350;
      opacity: 0;
      transition: opacity 0.4s ease, transform 0.4s ease;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .smart-hint.visible {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    .smart-hint.fade-out {
      opacity: 0;
      transform: translateX(-50%) translateY(10px);
      pointer-events: none;
    }

    .smart-hint-msg {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.75);
      line-height: 1.4;
      flex: 1;
    }

    .smart-hint-close {
      position: absolute;
      top: 6px;
      right: 8px;
      background: none;
      border: none;
      color: rgba(212, 178, 78, 0.65);
      font-size: 14px;
      cursor: pointer;
      padding: 4px 6px;
      line-height: 1;
      transition: color 0.2s;
      min-width: 24px;
      min-height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .smart-hint-close:hover {
      color: rgba(212, 178, 78, 0.88);
    }

    .smart-hint-action {
      padding: 6px 14px;
      border-radius: 10px;
      border: 1px solid rgba(212, 178, 78, 0.5);
      background: rgba(212, 178, 78, 0.06);
      color: rgba(212, 178, 78, 0.88);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
    }
    .smart-hint-action:hover {
      border-color: rgba(212, 178, 78, 0.75);
      color: rgba(212, 178, 78, 1);
      background: rgba(212, 178, 78, 0.12);
    }

    @media (max-width: 480px) {
      .smart-hint {
        max-width: calc(100vw - 24px);
      }
      .smart-hint-msg {
        font-size: 16px;
      }
    }
  `;
  document.head.appendChild(style);
}

export class SmartHints {
  private helpState: HelpStateManager;
  private activeHint: HTMLDivElement | null = null;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private idleListenerCleanup: (() => void) | null = null;
  private destroyed = false;
  private shownThisSession = new Set<string>();

  constructor(helpState: HelpStateManager) {
    this.helpState = helpState;
  }

  trigger(triggerId: string): void {
    if (this.destroyed) return;
    if (this.helpState.areHintsDisabled()) return;

    // Find all matching configs for this trigger (multiple hints can share a trigger)
    const configs = SMART_HINT_CONFIGS.filter(c => c.trigger === triggerId);
    for (const config of configs) {
      if (this.helpState.isHintShown(config.id)) continue;
      if (this.shownThisSession.has(config.id)) continue;
      if (config.shouldShow && !config.shouldShow(this.helpState)) continue;

      const timer = setTimeout(() => {
        if (this.destroyed) return;
        if (this.activeHint) return; // Don't stack hints
        this.showHint(config);
      }, config.delayMs);
      this.timers.push(timer);
    }
  }

  installIdleListener(): void {
    if (this.destroyed) return;
    const resetIdle = () => {
      if (this.idleTimer) clearTimeout(this.idleTimer);
      this.idleTimer = setTimeout(() => {
        this.trigger('idle-on-viewer');
      }, 30000);
    };

    const events = ['mousemove', 'keydown', 'click', 'touchstart'];
    for (const evt of events) {
      document.addEventListener(evt, resetIdle, { passive: true });
    }
    resetIdle();

    this.idleListenerCleanup = () => {
      for (const evt of events) {
        document.removeEventListener(evt, resetIdle);
      }
      if (this.idleTimer) clearTimeout(this.idleTimer);
    };
  }

  private showHint(config: SmartHintConfig): void {
    if (this.activeHint) this.dismissCurrent();

    this.helpState.markHintShown(config.id);
    this.shownThisSession.add(config.id);
    injectStyles();

    const hint = document.createElement('div');
    hint.className = 'smart-hint';
    hint.setAttribute('role', 'status');
    this.activeHint = hint;

    const msg = document.createElement('span');
    msg.className = 'smart-hint-msg';
    msg.textContent = config.message;
    hint.appendChild(msg);

    if (config.action) {
      const actionBtn = document.createElement('button');
      actionBtn.className = 'smart-hint-action';
      actionBtn.textContent = config.action.label;
      actionBtn.addEventListener('click', () => {
        config.action!.callback();
        this.dismissCurrent();
      });
      hint.appendChild(actionBtn);
    }

    const closeBtn = document.createElement('button');
    closeBtn.className = 'smart-hint-close';
    closeBtn.textContent = '\u00d7';
    closeBtn.setAttribute('aria-label', 'Dismiss hint');
    closeBtn.addEventListener('click', () => this.dismissCurrent());
    hint.appendChild(closeBtn);

    document.body.appendChild(hint);

    requestAnimationFrame(() => hint.classList.add('visible'));

    // Auto-dismiss: scale with message length (min 6s, ~80ms per char)
    const duration = Math.max(config.durationMs, config.message.length * 80);
    const autoClose = setTimeout(() => this.dismissCurrent(), duration);
    this.timers.push(autoClose);
  }

  private dismissCurrent(): void {
    if (!this.activeHint) return;
    const hint = this.activeHint;
    hint.classList.remove('visible');
    hint.classList.add('fade-out');
    setTimeout(() => hint.remove(), 400);
    this.activeHint = null;
  }

  destroy(): void {
    this.destroyed = true;
    this.dismissCurrent();
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    this.idleListenerCleanup?.();
    this.idleListenerCleanup = null;
  }
}
