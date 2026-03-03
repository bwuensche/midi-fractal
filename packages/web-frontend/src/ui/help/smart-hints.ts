import { HelpStateManager } from './help-state';

export interface SmartHintConfig {
  id: string;
  trigger: string;
  delayMs: number;
  message: string;
  action?: { label: string; callback: () => void };
  durationMs: number;
}

export const SMART_HINT_CONFIGS: SmartHintConfig[] = [
  {
    id: 'playback-hint',
    trigger: 'playback-start',
    delayMs: 5000,
    message: 'Try the Visual panel (left edge) to change how the music looks',
    durationMs: 8000,
  },
  {
    id: 'editor-hint',
    trigger: 'first-editor-visit',
    delayMs: 1500,
    message: 'Add tracks, draw notes, and arrange sections here',
    durationMs: 8000,
  },
  {
    id: 'gallery-hint',
    trigger: 'first-gallery-visit',
    delayMs: 1000,
    message: 'Discover and fork community compositions',
    durationMs: 8000,
  },
  {
    id: 'idle-hint',
    trigger: 'idle-on-viewer',
    delayMs: 0,
    message: 'Press ? for help, or explore the Editor',
    durationMs: 8000,
  },
  {
    id: 'composition-loaded',
    trigger: 'composition-loaded',
    delayMs: 2000,
    message: 'Press Space or tap Play to start',
    durationMs: 8000,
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
      max-width: 380px;
      width: max-content;
      padding: 12px 20px 12px 16px;
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-top: 2px solid rgba(196, 164, 65, 0.4);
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
      transform: translateX(-50%) translateY(-8px);
      pointer-events: none;
    }

    .smart-hint-msg {
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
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
      color: rgba(196, 164, 65, 0.35);
      font-size: 14px;
      cursor: pointer;
      padding: 2px 4px;
      line-height: 1;
      transition: color 0.2s;
    }
    .smart-hint-close:hover {
      color: rgba(196, 164, 65, 0.7);
    }

    .smart-hint-action {
      padding: 4px 12px;
      border-radius: 10px;
      border: 1px solid rgba(196, 164, 65, 0.3);
      background: transparent;
      color: rgba(196, 164, 65, 0.7);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.2s;
    }
    .smart-hint-action:hover {
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 1);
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

  constructor(helpState: HelpStateManager) {
    this.helpState = helpState;
  }

  trigger(triggerId: string): void {
    if (this.destroyed) return;
    const config = SMART_HINT_CONFIGS.find(c => c.trigger === triggerId);
    if (!config) return;
    if (this.helpState.isHintShown(config.id)) return;

    const timer = setTimeout(() => {
      if (this.destroyed) return;
      this.showHint(config);
    }, config.delayMs);
    this.timers.push(timer);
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
    injectStyles();

    const hint = document.createElement('div');
    hint.className = 'smart-hint';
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

    // Auto-dismiss after duration
    const autoClose = setTimeout(() => this.dismissCurrent(), config.durationMs);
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
