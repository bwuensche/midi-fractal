import type { Composition } from '../types';

export type RemixModalResult = 'accept' | 'retry' | 'cancel';

/**
 * A modal component that displays a remix change summary and lets the user
 * accept, retry, or cancel. Uses the project's gold/glass aesthetic.
 */
export class RemixModal {
  private overlay: HTMLDivElement | null = null;
  private styleEl: HTMLStyleElement | null = null;
  private resolve: ((result: RemixModalResult) => void) | null = null;
  private onKeyHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor() {
    this.injectStyles();
  }

  /**
   * Show the remix modal with a change summary.
   *
   * @param original  - The original composition (used for title display).
   * @param remixed   - The remixed composition (used for title display).
   * @param summary   - Array of human-readable change descriptions.
   * @returns A promise resolving to the user's choice.
   */
  show(original: Composition, remixed: Composition, summary: string[]): Promise<RemixModalResult> {
    // Tear down any existing modal
    this.destroy();

    return new Promise<RemixModalResult>((resolve) => {
      this.resolve = resolve;

      // ── Overlay (backdrop) ────────────────────────────────────
      this.overlay = document.createElement('div');
      this.overlay.className = 'remix-modal-overlay';
      this.overlay.addEventListener('click', (e) => {
        if (e.target === this.overlay) this.close('cancel');
      });

      // ── Modal container ───────────────────────────────────────
      const modal = document.createElement('div');
      modal.className = 'remix-modal';

      // ── Header ────────────────────────────────────────────────
      const header = document.createElement('div');
      header.className = 'remix-modal-header';

      const title = document.createElement('h2');
      title.className = 'remix-modal-title';
      title.textContent = 'Remix Preview';
      header.appendChild(title);

      const subtitle = document.createElement('div');
      subtitle.className = 'remix-modal-subtitle';
      const origTitle = original.metadata.title || 'Untitled';
      const remixTitle = remixed.metadata.title || 'Untitled Remix';
      subtitle.textContent = `${origTitle}  \u2192  ${remixTitle}`;
      header.appendChild(subtitle);

      modal.appendChild(header);

      // ── Change summary ────────────────────────────────────────
      const body = document.createElement('div');
      body.className = 'remix-modal-body';

      const summaryLabel = document.createElement('div');
      summaryLabel.className = 'remix-modal-summary-label';
      summaryLabel.textContent = 'Changes';
      body.appendChild(summaryLabel);

      const list = document.createElement('ul');
      list.className = 'remix-modal-change-list';

      for (const change of summary) {
        const li = document.createElement('li');
        li.className = 'remix-modal-change-item';

        // Parse the change string for an icon hint
        const icon = document.createElement('span');
        icon.className = 'remix-modal-change-icon';
        icon.textContent = this.getChangeIcon(change);
        li.appendChild(icon);

        const text = document.createElement('span');
        text.className = 'remix-modal-change-text';
        text.textContent = change;
        li.appendChild(text);

        list.appendChild(li);
      }

      body.appendChild(list);

      // Metadata comparison bar
      const meta = document.createElement('div');
      meta.className = 'remix-modal-meta';

      const tempoInfo = document.createElement('span');
      tempoInfo.className = 'remix-modal-meta-item';
      tempoInfo.textContent = `${remixed.metadata.tempo} BPM`;
      meta.appendChild(tempoInfo);

      const keyInfo = document.createElement('span');
      keyInfo.className = 'remix-modal-meta-item';
      keyInfo.textContent = `${remixed.metadata.key.root} ${remixed.metadata.key.mode}`;
      meta.appendChild(keyInfo);

      const trackInfo = document.createElement('span');
      trackInfo.className = 'remix-modal-meta-item';
      trackInfo.textContent = `${remixed.tracks.length} tracks`;
      meta.appendChild(trackInfo);

      const noteCount = remixed.tracks.reduce((sum, t) => sum + t.notes.length, 0);
      const noteInfo = document.createElement('span');
      noteInfo.className = 'remix-modal-meta-item';
      noteInfo.textContent = `${noteCount} notes`;
      meta.appendChild(noteInfo);

      body.appendChild(meta);
      modal.appendChild(body);

      // ── Footer with buttons ───────────────────────────────────
      const footer = document.createElement('div');
      footer.className = 'remix-modal-footer';

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'remix-modal-btn remix-modal-btn--cancel';
      cancelBtn.textContent = 'Cancel';
      cancelBtn.addEventListener('click', () => this.close('cancel'));

      const retryBtn = document.createElement('button');
      retryBtn.className = 'remix-modal-btn remix-modal-btn--retry';
      retryBtn.textContent = 'Try Again';
      retryBtn.addEventListener('click', () => this.close('retry'));

      const acceptBtn = document.createElement('button');
      acceptBtn.className = 'remix-modal-btn remix-modal-btn--accept';
      acceptBtn.textContent = 'Accept';
      acceptBtn.addEventListener('click', () => this.close('accept'));

      footer.appendChild(cancelBtn);
      footer.appendChild(retryBtn);
      footer.appendChild(acceptBtn);
      modal.appendChild(footer);

      this.overlay.appendChild(modal);
      document.body.appendChild(this.overlay);

      // Trigger entrance animation on next frame
      requestAnimationFrame(() => {
        if (this.overlay) this.overlay.classList.add('remix-modal-overlay--visible');
      });

      // Keyboard shortcut: Escape to cancel
      this.onKeyHandler = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          this.close('cancel');
        }
      };
      document.addEventListener('keydown', this.onKeyHandler);
    });
  }

  /** Resolve the promise and tear down the modal. */
  private close(result: RemixModalResult): void {
    if (this.resolve) {
      const cb = this.resolve;
      this.resolve = null;

      // Animate out
      if (this.overlay) {
        let resolved = false;
        this.overlay.classList.remove('remix-modal-overlay--visible');
        this.overlay.addEventListener('transitionend', () => {
          if (resolved) return;
          resolved = true;
          this.destroy();
          cb(result);
        }, { once: true });

        // Safety fallback if transitionend doesn't fire
        setTimeout(() => {
          if (resolved) return;
          resolved = true;
          this.destroy();
          cb(result);
        }, 400);
      } else {
        this.destroy();
        cb(result);
      }
    }
  }

  /** Remove the modal DOM elements. */
  private destroy(): void {
    if (this.onKeyHandler) {
      document.removeEventListener('keydown', this.onKeyHandler);
      this.onKeyHandler = null;
    }
    if (this.overlay && this.overlay.parentNode) {
      this.overlay.parentNode.removeChild(this.overlay);
    }
    this.overlay = null;
    this.resolve = null;
  }

  /** Return a small text icon based on the type of change described. */
  private getChangeIcon(change: string): string {
    const lower = change.toLowerCase();
    if (lower.startsWith('tempo')) return '\u266A'; // musical note
    if (lower.startsWith('key')) return '\u266D';   // flat sign (key change)
    if (lower.startsWith('track')) return '\u2194';  // left-right arrow (instrument swap)
    if (lower.includes('velocity')) return '\u25B2'; // up triangle
    if (lower.includes('pitch')) return '\u2195';    // up-down arrow
    if (lower.includes('duration')) return '\u23E9'; // fast forward
    if (lower.includes('articulation')) return '\u2727'; // sparkle/star
    return '\u2022'; // bullet
  }

  /** Inject the modal's CSS into the document head. */
  private injectStyles(): void {
    // Avoid injecting twice
    if (document.getElementById('remix-modal-styles')) return;

    this.styleEl = document.createElement('style');
    this.styleEl.id = 'remix-modal-styles';
    this.styleEl.textContent = `
      /* ── Overlay ─────────────────────────────────────────── */

      .remix-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0);
        backdrop-filter: blur(0px);
        -webkit-backdrop-filter: blur(0px);
        transition: background 0.3s ease, backdrop-filter 0.3s ease, -webkit-backdrop-filter 0.3s ease;
      }

      .remix-modal-overlay--visible {
        background: rgba(0, 0, 0, 0.55);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }

      /* ── Modal Container ─────────────────────────────────── */

      .remix-modal {
        position: relative;
        width: 420px;
        max-width: calc(100vw - 40px);
        max-height: calc(100vh - 80px);
        display: flex;
        flex-direction: column;
        background: rgba(5, 8, 16, 0.85);
        border: 1px solid rgba(212, 178, 78, 0.2);
        border-radius: 16px;
        box-shadow:
          0 24px 80px rgba(0, 0, 0, 0.6),
          0 0 1px rgba(212, 178, 78, 0.3),
          inset 0 1px 0 rgba(255, 255, 255, 0.05);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.85);
        overflow: hidden;
        transform: scale(0.92) translateY(20px);
        opacity: 0;
        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.25s ease;
      }

      .remix-modal-overlay--visible .remix-modal {
        transform: scale(1) translateY(0);
        opacity: 1;
      }

      /* Decorative top edge line */
      .remix-modal::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(212, 178, 78, 0.4), transparent);
        pointer-events: none;
      }

      /* ── Header ──────────────────────────────────────────── */

      .remix-modal-header {
        padding: 24px 28px 16px;
        border-bottom: 1px solid rgba(212, 178, 78, 0.1);
        flex-shrink: 0;
      }

      .remix-modal-title {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.92);
      }

      .remix-modal-subtitle {
        margin-top: 6px;
        font-size: 0.82rem;
        color: rgba(255, 255, 255, 0.45);
        letter-spacing: 0.03em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* ── Body / Summary ──────────────────────────────────── */

      .remix-modal-body {
        flex: 1;
        overflow-y: auto;
        padding: 20px 28px;
      }

      .remix-modal-summary-label {
        font-size: 0.68rem;
        font-weight: 500;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: rgba(212, 178, 78, 0.65);
        margin-bottom: 12px;
      }

      .remix-modal-change-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .remix-modal-change-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 8px 12px;
        border-radius: 8px;
        background: rgba(212, 178, 78, 0.03);
        border: 1px solid rgba(212, 178, 78, 0.06);
        transition: background 0.2s;
      }

      .remix-modal-change-item:hover {
        background: rgba(212, 178, 78, 0.07);
      }

      .remix-modal-change-icon {
        flex-shrink: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.85rem;
        color: rgba(212, 178, 78, 0.8);
        background: rgba(212, 178, 78, 0.1);
        border-radius: 50%;
      }

      .remix-modal-change-text {
        font-size: 0.82rem;
        line-height: 1.4;
        color: rgba(255, 255, 255, 0.72);
      }

      /* ── Metadata bar ────────────────────────────────────── */

      .remix-modal-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid rgba(212, 178, 78, 0.06);
      }

      .remix-modal-meta-item {
        font-size: 0.7rem;
        font-weight: 500;
        letter-spacing: 0.06em;
        padding: 3px 10px;
        border-radius: 10px;
        background: rgba(212, 178, 78, 0.06);
        border: 1px solid rgba(212, 178, 78, 0.12);
        color: rgba(212, 178, 78, 0.75);
        white-space: nowrap;
      }

      /* ── Footer / Buttons ────────────────────────────────── */

      .remix-modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 16px 28px 20px;
        border-top: 1px solid rgba(212, 178, 78, 0.1);
        flex-shrink: 0;
      }

      .remix-modal-btn {
        padding: 8px 20px;
        border-radius: 8px;
        border: 1px solid rgba(212, 178, 78, 0.18);
        background: transparent;
        color: rgba(255, 255, 255, 0.6);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.82rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        cursor: pointer;
        transition: all 0.2s ease;
        position: relative;
        overflow: hidden;
      }

      .remix-modal-btn:hover {
        color: rgba(255, 255, 255, 0.9);
      }

      .remix-modal-btn:active {
        transform: scale(0.97);
        transition-duration: 0.08s;
      }

      /* Cancel */
      .remix-modal-btn--cancel {
        border-color: rgba(255, 255, 255, 0.1);
      }
      .remix-modal-btn--cancel:hover {
        border-color: rgba(255, 255, 255, 0.25);
        background: rgba(255, 255, 255, 0.04);
      }

      /* Try Again */
      .remix-modal-btn--retry {
        border-color: rgba(212, 178, 78, 0.25);
        color: rgba(212, 178, 78, 0.8);
      }
      .remix-modal-btn--retry:hover {
        border-color: rgba(212, 178, 78, 0.65);
        background: rgba(212, 178, 78, 0.1);
        color: rgba(212, 178, 78, 0.95);
      }

      /* Accept */
      .remix-modal-btn--accept {
        border-color: rgba(212, 178, 78, 0.55);
        background: linear-gradient(135deg, rgba(212, 178, 78, 0.15) 0%, rgba(212, 178, 78, 0.06) 100%);
        color: rgba(212, 178, 78, 0.95);
        box-shadow: 0 0 12px rgba(212, 178, 78, 0.08);
      }
      .remix-modal-btn--accept:hover {
        border-color: rgba(212, 178, 78, 0.75);
        background: linear-gradient(135deg, rgba(212, 178, 78, 0.2) 0%, rgba(212, 178, 78, 0.12) 100%);
        color: rgba(212, 178, 78, 1);
        box-shadow: 0 0 20px rgba(212, 178, 78, 0.15);
      }
      /* Subtle shine on accept button */
      .remix-modal-btn--accept::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(212, 178, 78, 0.3), transparent);
        pointer-events: none;
      }

      /* ── Scrollbar styling ───────────────────────────────── */

      .remix-modal-body::-webkit-scrollbar {
        width: 4px;
      }
      .remix-modal-body::-webkit-scrollbar-track {
        background: transparent;
      }
      .remix-modal-body::-webkit-scrollbar-thumb {
        background: rgba(212, 178, 78, 0.18);
        border-radius: 2px;
      }
      .remix-modal-body::-webkit-scrollbar-thumb:hover {
        background: rgba(212, 178, 78, 0.45);
      }
    `;
    document.head.appendChild(this.styleEl);
  }
}
