export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastEntry {
  el: HTMLDivElement;
  timer: ReturnType<typeof setTimeout> | null;
}

const MAX_VISIBLE = 3;
const AUTO_DISMISS_MS = 4000;

class ToastManager {
  private container: HTMLDivElement | null = null;
  private toasts: ToastEntry[] = [];
  private stylesInjected = false;

  private ensureContainer(): HTMLDivElement {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
    }
    return this.container;
  }

  private ensureStyles() {
    if (this.stylesInjected) return;
    this.stylesInjected = true;

    const style = document.createElement('style');
    style.textContent = `
      .toast-container {
        position: fixed;
        top: 16px;
        right: 16px;
        z-index: 300;
        display: flex;
        flex-direction: column;
        gap: 8px;
        pointer-events: none;
        max-width: 360px;
      }

      .toast {
        pointer-events: auto;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 12px 16px;
        border-radius: 10px;
        background: rgba(5, 8, 16, 0.92);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(212, 178, 78, 0.18);
        box-shadow: 0 4px 24px rgba(0, 0, 0, 0.4);
        font-family: 'Cormorant Garamond', serif;
        font-size: 13px;
        color: rgba(255, 255, 255, 0.85);
        animation: toastSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        transition: opacity 0.3s, transform 0.3s;
        max-width: 360px;
        word-break: break-word;
      }

      .toast.toast-exit {
        opacity: 0;
        transform: translateX(20px);
      }

      .toast-icon {
        font-size: 15px;
        flex-shrink: 0;
        line-height: 1.2;
      }

      .toast-body {
        flex: 1;
        min-width: 0;
      }

      .toast-dismiss {
        flex-shrink: 0;
        background: none;
        border: none;
        color: rgba(255, 255, 255, 0.4);
        cursor: pointer;
        font-size: 16px;
        line-height: 1;
        padding: 0;
        margin-left: 4px;
        transition: color 0.2s;
      }
      .toast-dismiss:hover {
        color: rgba(255, 255, 255, 0.8);
      }

      .toast-action {
        display: inline-block;
        margin-left: 8px;
        padding: 2px 10px;
        background: transparent;
        border: 1px solid rgba(212, 178, 78, 0.45);
        border-radius: 4px;
        color: rgba(212, 178, 78, 0.88);
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        cursor: pointer;
        transition: all 0.2s;
        white-space: nowrap;
      }
      .toast-action:hover {
        background: rgba(212, 178, 78, 0.12);
        border-color: rgba(212, 178, 78, 0.65);
        color: rgba(212, 178, 78, 1);
      }

      /* Type-specific borders */
      .toast--success { border-color: rgba(212, 178, 78, 0.55); }
      .toast--error   { border-color: rgba(220, 50, 50, 0.5); }
      .toast--info    { border-color: rgba(65, 105, 225, 0.4); }
      .toast--warning { border-color: rgba(220, 170, 40, 0.5); }

      @keyframes toastSlideIn {
        from {
          opacity: 0;
          transform: translateX(40px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(this.ensureContainer());
  }

  show(message: string, type: ToastType = 'info', action?: { label: string; onClick: () => void }): void {
    this.ensureStyles();

    const icons: Record<ToastType, string> = {
      success: '\u2713',
      error: '\u2717',
      info: '\u2139',
      warning: '\u26A0',
    };

    const el = document.createElement('div');
    el.className = `toast toast--${type}`;

    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.textContent = icons[type];
    el.appendChild(icon);

    const body = document.createElement('span');
    body.className = 'toast-body';
    body.textContent = message;

    if (action) {
      const actionBtn = document.createElement('button');
      actionBtn.className = 'toast-action';
      actionBtn.textContent = action.label;
      actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        action.onClick();
        this.remove(entry);
      });
      body.appendChild(actionBtn);
    }

    el.appendChild(body);

    const dismiss = document.createElement('button');
    dismiss.className = 'toast-dismiss';
    dismiss.textContent = '\u00D7';
    dismiss.addEventListener('click', () => this.remove(entry));
    el.appendChild(dismiss);

    const entry: ToastEntry = { el, timer: null };

    // Error toasts persist until dismissed; others auto-dismiss
    if (type !== 'error') {
      entry.timer = setTimeout(() => this.remove(entry), AUTO_DISMISS_MS);
    }

    this.toasts.push(entry);
    this.ensureContainer().appendChild(el);

    // Evict oldest if over max
    while (this.toasts.length > MAX_VISIBLE) {
      this.remove(this.toasts[0]);
    }
  }

  private remove(entry: ToastEntry): void {
    const idx = this.toasts.indexOf(entry);
    if (idx < 0) return;
    if (entry.timer) clearTimeout(entry.timer);
    entry.el.classList.add('toast-exit');
    setTimeout(() => {
      entry.el.remove();
    }, 300);
    this.toasts.splice(idx, 1);
  }
}

/** Singleton toast manager */
export const toast = new ToastManager();
