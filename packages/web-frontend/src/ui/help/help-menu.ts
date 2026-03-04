import { HelpStateManager } from './help-state';
import { toggleKeyboardHelp } from '../keyboard-help';

let stylesInjected = false;

function injectStyles() {
  if (stylesInjected) return;
  if (document.getElementById('help-menu-styles')) { stylesInjected = true; return; }
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'help-menu-styles';
  style.textContent = `
    .help-modal-overlay {
      position: fixed;
      inset: 0;
      z-index: 445;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .help-modal {
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.4);
      border-radius: 16px;
      padding: 28px 32px;
      max-width: 460px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 0 60px rgba(26, 58, 138, 0.2);
    }

    .help-modal h2 {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.88);
      margin: 0 0 20px;
    }

    .help-section {
      margin-bottom: 12px;
    }

    .help-section-header {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 0;
      cursor: pointer;
      user-select: none;
    }

    .help-section-arrow {
      font-size: 8px;
      color: rgba(212, 178, 78, 0.65);
      transition: transform 0.2s;
    }
    .help-section.open .help-section-arrow {
      transform: rotate(90deg);
    }

    .help-section-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.75);
    }

    .help-section-body {
      display: none;
      padding: 4px 0 8px 16px;
    }
    .help-section.open .help-section-body {
      display: block;
    }

    .help-tip {
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.65);
      padding: 5px 0;
      line-height: 1.5;
    }

    .help-tip kbd {
      display: inline-block;
      padding: 1px 6px;
      border: 1px solid rgba(212, 178, 78, 0.4);
      border-radius: 3px;
      background: rgba(212, 178, 78, 0.12);
      color: rgba(212, 178, 78, 0.8);
      font-family: monospace;
      font-size: 11px;
    }

    .help-page-link {
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      color: rgba(212, 178, 78, 0.75);
      padding: 5px 0;
      display: block;
      text-decoration: none;
      transition: color 0.2s;
    }
    .help-page-link:hover {
      color: rgba(212, 178, 78, 1);
    }

    .help-page-desc {
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.4);
      margin-top: 2px;
    }

    .help-tour-btn {
      display: block;
      width: 100%;
      padding: 8px 16px;
      border-radius: 10px;
      border: 1px solid rgba(212, 178, 78, 0.4);
      background: transparent;
      color: rgba(212, 178, 78, 0.8);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .help-tour-btn:hover {
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 1);
      background: rgba(212, 178, 78, 0.05);
    }

    .help-toggle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 5px 0;
    }
    .help-toggle-label {
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.65);
    }
    .help-toggle-btn {
      padding: 3px 12px;
      border-radius: 10px;
      border: 1px solid rgba(212, 178, 78, 0.2);
      background: transparent;
      color: rgba(212, 178, 78, 0.75);
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.2s;
      min-width: 40px;
    }
    .help-toggle-btn:hover {
      border-color: rgba(212, 178, 78, 0.45);
      color: rgba(212, 178, 78, 0.95);
    }
    .help-toggle-btn.active {
      border-color: rgba(212, 178, 78, 0.55);
      background: rgba(212, 178, 78, 0.12);
      color: rgba(212, 178, 78, 0.92);
    }

    .help-close {
      display: block;
      margin: 16px auto 0;
      padding: 6px 20px;
      border-radius: 16px;
      border: 1px solid rgba(212, 178, 78, 0.2);
      background: transparent;
      color: rgba(212, 178, 78, 0.8);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .help-close:hover {
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 1);
    }
  `;
  document.head.appendChild(style);
}

export class HelpMenu {
  private helpState: HelpStateManager;
  private overlay: HTMLDivElement | null = null;
  private button: HTMLButtonElement;
  private onTourStart: (() => void) | null = null;
  private onWelcomeShow: (() => void) | null = null;

  constructor(helpState: HelpStateManager) {
    this.helpState = helpState;

    // Create the help button for injection into controls nav group
    this.button = document.createElement('button');
    this.button.className = 'ctrl-icon';
    this.button.title = 'Help & Tour (press ?)';
    this.button.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10"/>
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
      <circle cx="12" cy="17" r="0.5" fill="currentColor"/>
    </svg>`;
    const label = document.createElement('span');
    label.className = 'ctrl-icon-label';
    label.textContent = 'Help';
    this.button.appendChild(label);
    this.button.setAttribute('aria-label', 'Help & Tour (press ? to open)');
    this.button.addEventListener('click', () => this.toggle());
  }

  getButton(): HTMLButtonElement {
    return this.button;
  }

  setOnTourStart(cb: () => void): void {
    this.onTourStart = cb;
  }

  setOnWelcomeShow(cb: () => void): void {
    this.onWelcomeShow = cb;
  }

  toggle(): void {
    if (this.overlay) {
      this.close();
    } else {
      this.open();
    }
  }

  open(): void {
    if (this.overlay) return;
    injectStyles();

    this.overlay = document.createElement('div');
    this.overlay.className = 'help-modal-overlay';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', 'Help');
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) this.close();
    });

    const modal = document.createElement('div');
    modal.className = 'help-modal';

    const title = document.createElement('h2');
    title.textContent = 'Help';
    modal.appendChild(title);

    // Section 1: Tour
    const tourSection = this.createSection('Guided Tour');
    const tourProgress = this.helpState.getTourProgress();
    const tourCompleted = this.helpState.isTourCompleted();

    const tourBtn = document.createElement('button');
    tourBtn.className = 'help-tour-btn';
    if (tourProgress !== null && !tourCompleted) {
      tourBtn.textContent = `Resume Tour (step ${tourProgress + 1})`;
    } else {
      tourBtn.textContent = tourCompleted ? 'Retake the Tour' : 'Start the Tour';
    }
    tourBtn.addEventListener('click', () => {
      this.close();
      if (tourProgress !== null && !tourCompleted) {
        this.onTourStart?.();
      } else {
        this.helpState.resetTour();
        this.onTourStart?.();
      }
    });
    tourSection.body.appendChild(tourBtn);
    tourSection.el.classList.add('open');
    modal.appendChild(tourSection.el);

    // Section 2: Keyboard Shortcuts
    const kbdSection = this.createSection('Keyboard Shortcuts');
    const kbdBtn = document.createElement('button');
    kbdBtn.className = 'help-tour-btn';
    kbdBtn.textContent = 'Show Keyboard Shortcuts';
    kbdBtn.addEventListener('click', () => {
      this.close();
      toggleKeyboardHelp();
    });
    kbdSection.body.appendChild(kbdBtn);
    modal.appendChild(kbdSection.el);

    // Section 3: Quick Tips
    const tipsSection = this.createSection('Quick Tips');
    const tips = [
      'Press <kbd>Space</kbd> to play/pause',
      'Press <kbd>M</kbd> to cycle visual modes',
      'Press <kbd>Esc</kbd> to close any overlay',
      'Click and drag on the canvas to create gravity wells',
      'Press <kbd>W</kbd> for the conductor wand, <kbd>F</kbd> to freeze',
      'Open the Visual panel (left edge) for themes & moods',
      'Open the Mixer panel (right edge) for instrument volumes',
      'Click the sound icon on a mixer track to open the Sound Designer \u2014 try presets like "Spacey" or "Lo-Fi"',
      'Use the Sound Designer sliders to dial in reverb, delay, distortion, and filter \u2014 double-click any slider to reset it',
      'Visit the Editor to compose songs \u2014 use the Automation tab to draw filter sweeps and fades',
      'Click <kbd>+ Add Track</kbd> in the Editor to browse all 38 instruments with sound previews and groove presets',
      'Try the Playground \u2014 pick a genre and start making music in one tap',
      'Browse the Gallery to hear and remix community creations',
    ];
    for (const tip of tips) {
      const tipEl = document.createElement('div');
      tipEl.className = 'help-tip';
      tipEl.innerHTML = tip;
      tipsSection.body.appendChild(tipEl);
    }
    modal.appendChild(tipsSection.el);

    // Section 4: Pages
    const pagesSection = this.createSection('Pages');
    const pages = [
      { label: 'Viewer', hash: '#/', desc: 'Watch fractal visuals react to music' },
      { label: 'Editor', hash: '#/editor', desc: 'Compose music with piano roll, automation curves, and song sections' },
      { label: 'Playground', hash: '#/playground', desc: 'Pick a genre and make music instantly \u2014 tap pads on the fractal' },
      { label: 'Gallery', hash: '#/gallery', desc: 'Community compositions to explore and remix' },
    ];
    for (const page of pages) {
      const link = document.createElement('a');
      link.className = 'help-page-link';
      link.href = page.hash;
      link.textContent = page.label;
      link.addEventListener('click', (e) => {
        e.preventDefault();
        this.close();
        window.location.hash = page.hash;
      });
      const desc = document.createElement('div');
      desc.className = 'help-page-desc';
      desc.textContent = page.desc;
      link.appendChild(desc);
      pagesSection.body.appendChild(link);
    }
    modal.appendChild(pagesSection.el);

    // Section 5: Settings
    const settingsSection = this.createSection('Settings');
    const toggleRow = document.createElement('div');
    toggleRow.className = 'help-toggle-row';
    const toggleLabel = document.createElement('span');
    toggleLabel.className = 'help-toggle-label';
    toggleLabel.textContent = 'Smart Hints';
    toggleRow.appendChild(toggleLabel);

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'help-toggle-btn';
    const hintsOff = this.helpState.areHintsDisabled();
    toggleBtn.textContent = hintsOff ? 'Off' : 'On';
    if (!hintsOff) toggleBtn.classList.add('active');
    toggleBtn.addEventListener('click', () => {
      const nowDisabled = !this.helpState.areHintsDisabled();
      this.helpState.setHintsDisabled(nowDisabled);
      toggleBtn.textContent = nowDisabled ? 'Off' : 'On';
      toggleBtn.classList.toggle('active', !nowDisabled);
    });
    toggleRow.appendChild(toggleBtn);
    settingsSection.body.appendChild(toggleRow);
    modal.appendChild(settingsSection.el);

    // Close button
    const closeBtn = document.createElement('button');
    closeBtn.className = 'help-close';
    closeBtn.textContent = 'Close (Esc)';
    closeBtn.addEventListener('click', () => this.close());
    modal.appendChild(closeBtn);

    this.overlay.appendChild(modal);
    document.body.appendChild(this.overlay);

    // Keyboard close
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.close();
        document.removeEventListener('keydown', onKey);
      }
    };
    document.addEventListener('keydown', onKey);

    closeBtn.focus();
  }

  close(): void {
    if (!this.overlay) return;
    this.overlay.remove();
    this.overlay = null;
  }

  private createSection(title: string): { el: HTMLDivElement; body: HTMLDivElement } {
    const section = document.createElement('div');
    section.className = 'help-section';

    const header = document.createElement('div');
    header.className = 'help-section-header';
    header.addEventListener('click', () => section.classList.toggle('open'));

    const arrow = document.createElement('span');
    arrow.className = 'help-section-arrow';
    arrow.textContent = '\u25b6';
    header.appendChild(arrow);

    const titleEl = document.createElement('span');
    titleEl.className = 'help-section-title';
    titleEl.textContent = title;
    header.appendChild(titleEl);

    section.appendChild(header);

    const body = document.createElement('div');
    body.className = 'help-section-body';
    section.appendChild(body);

    return { el: section, body };
  }
}
