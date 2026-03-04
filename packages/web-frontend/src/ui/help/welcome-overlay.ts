import { HelpStateManager } from './help-state';

export type WelcomeChoice = 'explore' | 'tour' | 'listen';

let stylesInjected = false;

function injectStyles() {
  if (stylesInjected) return;
  if (document.getElementById('help-welcome-styles')) { stylesInjected = true; return; }
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'help-welcome-styles';
  style.textContent = `
    .welcome-overlay {
      position: fixed;
      inset: 0;
      z-index: 460;
      background: rgba(5, 8, 16, 0.88);
      backdrop-filter: blur(6px);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.5s ease;
    }
    .welcome-overlay.visible {
      opacity: 1;
    }
    .welcome-overlay.fade-out {
      opacity: 0;
      pointer-events: none;
    }

    .welcome-card {
      position: relative;
      background: rgba(10, 14, 31, 0.7);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 20px;
      padding: 40px 48px 36px;
      max-width: 520px;
      width: 90%;
      text-align: center;
      box-shadow: 0 0 80px rgba(26, 58, 138, 0.15);
      transform: translateY(20px);
      opacity: 0;
      transition: transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s ease;
    }
    .welcome-overlay.visible .welcome-card {
      transform: translateY(0);
      opacity: 1;
    }

    .welcome-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 20px;
      right: 20px;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(212, 178, 78, 0.5), transparent);
    }

    @keyframes welcomeTitleGlow {
      0%, 100% { text-shadow: 0 0 12px rgba(212, 178, 78, 0.2); }
      50% { text-shadow: 0 0 16px rgba(212, 178, 78, 0.35), 0 0 40px rgba(212, 178, 78, 0.08); }
    }

    .welcome-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 22px;
      font-weight: 400;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.95);
      margin: 0 0 8px;
      animation: welcomeTitleGlow 4s ease-in-out infinite;
    }

    .welcome-subtitle {
      font-family: 'Cormorant Garamond', serif;
      font-style: italic;
      font-size: 16px;
      color: rgba(255, 255, 255, 0.55);
      margin: 0 0 20px;
    }

    .welcome-desc {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.6);
      line-height: 1.6;
      margin: 0 0 28px;
    }

    .welcome-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
      flex-wrap: wrap;
    }

    .welcome-action {
      flex: 1;
      min-width: 120px;
      max-width: 160px;
      padding: 14px 12px;
      background: rgba(5, 8, 16, 0.6);
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .welcome-action:hover {
      border-color: rgba(212, 178, 78, 0.45);
      background: rgba(212, 178, 78, 0.06);
      box-shadow: 0 0 20px rgba(212, 178, 78, 0.1);
      transform: translateY(-2px);
    }
    .welcome-action:focus-visible {
      outline: 2px solid rgba(212, 178, 78, 0.6);
      outline-offset: 2px;
    }
    .welcome-action:active {
      transform: translateY(0) scale(0.98);
    }

    .welcome-action-icon {
      font-size: 22px;
      margin-bottom: 6px;
      display: block;
    }

    .welcome-action-label {
      font-family: 'Cinzel Decorative', serif;
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.88);
      display: block;
      margin-bottom: 4px;
    }

    .welcome-action-desc {
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.45);
      display: block;
    }

    .welcome-hint {
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      color: rgba(212, 178, 78, 0.5);
      margin-top: 20px;
    }

    .welcome-hint kbd {
      display: inline-block;
      padding: 1px 6px;
      border: 1px solid rgba(212, 178, 78, 0.4);
      border-radius: 3px;
      background: rgba(212, 178, 78, 0.12);
      color: rgba(212, 178, 78, 0.75);
      font-family: monospace;
      font-size: 11px;
    }

    @media (max-width: 400px) {
      .welcome-actions {
        flex-direction: column;
        align-items: center;
      }
      .welcome-action {
        max-width: 220px;
        width: 100%;
      }
    }
  `;
  document.head.appendChild(style);
}

export class WelcomeOverlay {
  private helpState: HelpStateManager;
  private overlay: HTMLDivElement | null = null;

  constructor(helpState: HelpStateManager) {
    this.helpState = helpState;
  }

  show(): Promise<WelcomeChoice> {
    if (this.helpState.isWelcomeSeen()) return Promise.resolve('explore');
    return this.render();
  }

  forceShow(): Promise<WelcomeChoice> {
    return this.render();
  }

  private render(): Promise<WelcomeChoice> {
    this.destroy();
    injectStyles();

    return new Promise<WelcomeChoice>((resolve) => {
      const overlay = document.createElement('div');
      overlay.className = 'welcome-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Welcome to MIDI Fractal');
      this.overlay = overlay;

      const card = document.createElement('div');
      card.className = 'welcome-card';

      const title = document.createElement('h1');
      title.className = 'welcome-title';
      title.textContent = 'MIDI Fractal';
      card.appendChild(title);

      const subtitle = document.createElement('p');
      subtitle.className = 'welcome-subtitle';
      subtitle.textContent = 'Watch your music become living visuals';
      card.appendChild(subtitle);

      const desc = document.createElement('p');
      desc.className = 'welcome-desc';
      desc.textContent = 'Compose music and see it come alive. Every note, chord, and rhythm creates swirling patterns of light and color in real-time.';
      card.appendChild(desc);

      const actions = document.createElement('div');
      actions.className = 'welcome-actions';

      const choices: { choice: WelcomeChoice; icon: string; label: string; desc: string }[] = [
        { choice: 'explore', icon: '\u2728', label: 'Explore Freely', desc: 'Discover on your own' },
        { choice: 'tour', icon: '\u{1F9ED}', label: 'Take the Tour', desc: 'Guided walkthrough' },
        { choice: 'listen', icon: '\u{1F3B6}', label: 'Listen to a Demo', desc: 'Watch a composition play' },
      ];

      const buttons: HTMLButtonElement[] = [];

      const finish = (choice: WelcomeChoice) => {
        this.helpState.markWelcomeSeen();
        overlay.classList.add('fade-out');
        document.removeEventListener('keydown', onKey);
        setTimeout(() => { this.destroy(); resolve(choice); }, 500);
      };

      for (const c of choices) {
        const btn = document.createElement('button');
        btn.className = 'welcome-action';
        btn.innerHTML = `
          <span class="welcome-action-icon">${c.icon}</span>
          <span class="welcome-action-label">${c.label}</span>
          <span class="welcome-action-desc">${c.desc}</span>
        `;
        btn.addEventListener('click', () => finish(c.choice));
        actions.appendChild(btn);
        buttons.push(btn);
      }

      card.appendChild(actions);

      const hint = document.createElement('div');
      hint.className = 'welcome-hint';
      hint.innerHTML = 'Press <kbd>?</kbd> anytime for help &middot; <kbd>Esc</kbd> to close';
      card.appendChild(hint);

      overlay.appendChild(card);

      // Focus trap + keyboard handler
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') { finish('explore'); return; }
        if (e.key === 'Tab') {
          const first = buttons[0];
          const last = buttons[buttons.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      };
      document.addEventListener('keydown', onKey);

      // Click backdrop to dismiss
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) finish('explore');
      });

      document.body.appendChild(overlay);

      // Trigger entrance animation on next frame
      requestAnimationFrame(() => {
        overlay.classList.add('visible');
        buttons[0]?.focus();
      });
    });
  }

  destroy(): void {
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }
}
