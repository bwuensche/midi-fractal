let stylesInjected = false;

function injectWelcomeStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement('style');
  style.textContent = `
    .welcome-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
      padding: 32px 24px;
      text-align: center;
    }
    .welcome-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 18px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.8);
    }
    .welcome-subtitle {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.45);
      max-width: 340px;
      line-height: 1.5;
    }
    .welcome-options {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 12px;
      width: 100%;
      max-width: 480px;
    }
    .welcome-option {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      padding: 20px 12px;
      background: rgba(10, 14, 31, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.3s;
      color: rgba(255, 255, 255, 0.5);
      font-family: 'Cormorant Garamond', serif;
    }
    .welcome-option:hover {
      border-color: rgba(196, 164, 65, 0.35);
      background: rgba(196, 164, 65, 0.05);
      color: rgba(255, 255, 255, 0.85);
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
    }
    .welcome-option-icon {
      font-size: 28px;
      line-height: 1;
    }
    .welcome-option-label {
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.05em;
      color: rgba(196, 164, 65, 0.7);
    }
    .welcome-option-desc {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.35);
      line-height: 1.3;
    }
  `;
  document.head.appendChild(style);
}

export interface WelcomeCallbacks {
  onSurpriseMe: () => void;
  onAddTrack: () => void;
  onStartEmpty: () => void;
}

export class WelcomeCard {
  private el: HTMLElement;

  constructor(container: HTMLElement, callbacks: WelcomeCallbacks) {
    injectWelcomeStyles();

    this.el = document.createElement('div');
    this.el.className = 'welcome-card';
    container.appendChild(this.el);

    const title = document.createElement('div');
    title.className = 'welcome-title';
    title.textContent = 'Create Something';
    this.el.appendChild(title);

    const subtitle = document.createElement('div');
    subtitle.className = 'welcome-subtitle';
    subtitle.textContent = 'Choose how you want to start your composition';
    this.el.appendChild(subtitle);

    const options = document.createElement('div');
    options.className = 'welcome-options';

    options.appendChild(this.makeOption(
      '\u2728', 'Surprise Me',
      'Generate a full composition with one click',
      callbacks.onSurpriseMe,
    ));

    options.appendChild(this.makeOption(
      '\u{1F3B9}', 'Add a Track',
      'Pick an instrument and start building',
      callbacks.onAddTrack,
    ));

    options.appendChild(this.makeOption(
      '\u{1F4DD}', 'Start Empty',
      'Begin with a blank canvas',
      callbacks.onStartEmpty,
    ));

    this.el.appendChild(options);
  }

  private makeOption(icon: string, label: string, desc: string, onClick: () => void): HTMLElement {
    const opt = document.createElement('button');
    opt.className = 'welcome-option';
    opt.innerHTML = `
      <span class="welcome-option-icon">${icon}</span>
      <span class="welcome-option-label">${label}</span>
      <span class="welcome-option-desc">${desc}</span>
    `;
    opt.addEventListener('click', onClick);
    return opt;
  }

  getElement(): HTMLElement { return this.el; }

  show(): void { this.el.style.display = ''; }
  hide(): void { this.el.style.display = 'none'; }
  setVisible(visible: boolean): void { visible ? this.show() : this.hide(); }
}
