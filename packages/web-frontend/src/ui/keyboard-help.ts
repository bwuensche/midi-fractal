let overlay: HTMLDivElement | null = null;
let stylesInjected = false;

function injectStyles() {
  if (stylesInjected) return;
  stylesInjected = true;

  const style = document.createElement('style');
  style.textContent = `
    .kbd-help-overlay {
      position: fixed;
      inset: 0;
      z-index: 400;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .kbd-help-modal {
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.4);
      border-radius: 16px;
      padding: 28px 32px;
      max-width: 480px;
      width: 90%;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 0 60px rgba(26, 58, 138, 0.2);
      font-family: 'Cormorant Garamond', serif;
      color: rgba(255, 255, 255, 0.8);
    }

    .kbd-help-modal h2 {
      font-family: 'Cinzel Decorative', serif;
      font-size: 14px;
      font-weight: 400;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.88);
      margin-bottom: 20px;
    }

    .kbd-help-section {
      margin-bottom: 16px;
    }

    .kbd-help-section h3 {
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.7);
      margin-bottom: 8px;
    }

    .kbd-help-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0;
    }

    .kbd-help-action {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
    }

    .kbd-key {
      display: inline-block;
      padding: 2px 8px;
      border: 1px solid rgba(212, 178, 78, 0.2);
      border-radius: 4px;
      background: rgba(212, 178, 78, 0.06);
      color: rgba(212, 178, 78, 0.88);
      font-family: monospace;
      font-size: 11px;
      min-width: 24px;
      text-align: center;
    }

    .kbd-help-close {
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
    .kbd-help-close:hover {
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 1);
    }
  `;
  document.head.appendChild(style);
}

const SHORTCUTS = [
  {
    title: 'Viewer',
    items: [
      ['Space', 'Play / Pause'],
      ['M', 'Cycle visualization mode'],
      ['Shift+O', 'Toggle OBS mode (hide UI)'],
      ['Shift+P', 'Toggle FPS monitor'],
      ['?', 'Show keyboard shortcuts'],
      ['Esc', 'Close open panel'],
    ],
  },
  {
    title: 'Editor',
    items: [
      ['Ctrl+S', 'Save composition'],
      ['Ctrl+Z', 'Undo (piano roll)'],
      ['Ctrl+Shift+Z', 'Redo (piano roll)'],
      ['Ctrl+C / V', 'Copy / Paste notes'],
      ['Delete', 'Delete selected notes'],
      ['Shift+Click', 'Select multiple notes'],
      ['I', 'Open Instrument Browser'],
      ['D', 'Open Sound Designer for selected track'],
    ],
  },
  {
    title: 'Pro Tips',
    items: [
      ['?obs=1', 'URL param: OBS mode (no UI)'],
      ['?c=...', 'URL param: share via link'],
      ['#/editor', 'Go to editor page'],
      ['#/gallery', 'Go to gallery page'],
    ],
  },
];

export function toggleKeyboardHelp(): void {
  if (overlay) {
    closeKeyboardHelp();
    return;
  }
  showKeyboardHelp();
}

export function showKeyboardHelp(): void {
  if (overlay) return;
  injectStyles();

  overlay = document.createElement('div');
  overlay.className = 'kbd-help-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Keyboard shortcuts');

  const modal = document.createElement('div');
  modal.className = 'kbd-help-modal';

  const title = document.createElement('h2');
  title.textContent = 'Keyboard Shortcuts';
  modal.appendChild(title);

  for (const section of SHORTCUTS) {
    const sec = document.createElement('div');
    sec.className = 'kbd-help-section';

    const h3 = document.createElement('h3');
    h3.textContent = section.title;
    sec.appendChild(h3);

    for (const [key, action] of section.items) {
      const row = document.createElement('div');
      row.className = 'kbd-help-row';

      const actionEl = document.createElement('span');
      actionEl.className = 'kbd-help-action';
      actionEl.textContent = action;
      row.appendChild(actionEl);

      const keyEl = document.createElement('span');
      keyEl.className = 'kbd-key';
      keyEl.textContent = key;
      row.appendChild(keyEl);

      sec.appendChild(row);
    }

    modal.appendChild(sec);
  }

  const closeBtn = document.createElement('button');
  closeBtn.className = 'kbd-help-close';
  closeBtn.textContent = 'Close (Esc)';
  closeBtn.addEventListener('click', closeKeyboardHelp);
  modal.appendChild(closeBtn);

  overlay.appendChild(modal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeKeyboardHelp();
  });

  document.body.appendChild(overlay);
  closeBtn.focus();
}

export function closeKeyboardHelp(): void {
  if (!overlay) return;
  overlay.remove();
  overlay = null;
}
