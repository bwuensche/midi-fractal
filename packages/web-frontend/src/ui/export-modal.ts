/**
 * Export Modal UI.
 * Two-phase modal:
 * 1. Configuration: resolution, orientation, fps, format, quality
 * 2. Progress: phase name, progress bar, percentage, ETA
 *
 * Styled in the gold/glass akasha aesthetic matching the visual panel.
 */
import type { VideoExportOptions } from '../export/video-exporter';

type Resolution = { label: string; width: number; height: number };

const RESOLUTIONS: Resolution[] = [
  { label: '720p', width: 1280, height: 720 },
  { label: '1080p', width: 1920, height: 1080 },
  { label: '4K', width: 3840, height: 2160 },
];

export class ExportModal {
  private overlay: HTMLDivElement | null = null;
  private stylesInjected = false;

  constructor() {}

  /**
   * Show the export configuration modal.
   * Returns the chosen options, or null if the user cancelled.
   */
  show(): Promise<VideoExportOptions | null> {
    this.injectStyles();

    return new Promise((resolve) => {
      // Create overlay
      const overlay = document.createElement('div');
      overlay.className = 'export-overlay';
      this.overlay = overlay;

      const modal = document.createElement('div');
      modal.className = 'export-modal';

      // Header
      const header = document.createElement('div');
      header.className = 'export-header';
      header.textContent = 'Export Video';
      modal.appendChild(header);

      // Content
      const content = document.createElement('div');
      content.className = 'export-content';

      // State
      let selectedResIndex = 1; // Default to 1080p
      let isPortrait = false;
      let selectedFps = 30;
      let selectedFormat: 'mp4' | 'webm' = 'mp4';
      let selectedQuality = 0.8;

      // ── Resolution Section ─────────────────────────
      content.appendChild(this.buildLabel('Resolution'));
      const resRow = document.createElement('div');
      resRow.className = 'export-btn-row';

      const resBtns: HTMLButtonElement[] = [];
      RESOLUTIONS.forEach((res, idx) => {
        const btn = document.createElement('button');
        btn.className = 'export-option-btn' + (idx === selectedResIndex ? ' export-option-btn--active' : '');
        btn.textContent = res.label;
        btn.addEventListener('click', () => {
          resBtns.forEach(b => b.classList.remove('export-option-btn--active'));
          btn.classList.add('export-option-btn--active');
          selectedResIndex = idx;
          updateDimensionsDisplay();
        });
        resBtns.push(btn);
        resRow.appendChild(btn);
      });
      content.appendChild(resRow);

      // ── Orientation Section ────────────────────────
      content.appendChild(this.buildLabel('Orientation'));
      const orientRow = document.createElement('div');
      orientRow.className = 'export-btn-row';

      const landscapeBtn = document.createElement('button');
      landscapeBtn.className = 'export-option-btn export-option-btn--active';
      landscapeBtn.textContent = 'Landscape';

      const portraitBtn = document.createElement('button');
      portraitBtn.className = 'export-option-btn';
      portraitBtn.textContent = 'Portrait';

      landscapeBtn.addEventListener('click', () => {
        isPortrait = false;
        landscapeBtn.classList.add('export-option-btn--active');
        portraitBtn.classList.remove('export-option-btn--active');
        updateDimensionsDisplay();
      });
      portraitBtn.addEventListener('click', () => {
        isPortrait = true;
        portraitBtn.classList.add('export-option-btn--active');
        landscapeBtn.classList.remove('export-option-btn--active');
        updateDimensionsDisplay();
      });

      orientRow.appendChild(landscapeBtn);
      orientRow.appendChild(portraitBtn);
      content.appendChild(orientRow);

      // Dimensions display
      const dimDisplay = document.createElement('div');
      dimDisplay.className = 'export-dim-display';
      content.appendChild(dimDisplay);

      function updateDimensionsDisplay() {
        const res = RESOLUTIONS[selectedResIndex];
        const w = isPortrait ? res.height : res.width;
        const h = isPortrait ? res.width : res.height;
        dimDisplay.textContent = `${w} x ${h}`;
      }
      updateDimensionsDisplay();

      // ── FPS Section ────────────────────────────────
      content.appendChild(this.buildLabel('Frame Rate'));
      const fpsRow = document.createElement('div');
      fpsRow.className = 'export-btn-row';

      const fps30Btn = document.createElement('button');
      fps30Btn.className = 'export-option-btn export-option-btn--active';
      fps30Btn.textContent = '30 fps';

      const fps60Btn = document.createElement('button');
      fps60Btn.className = 'export-option-btn';
      fps60Btn.textContent = '60 fps';

      fps30Btn.addEventListener('click', () => {
        selectedFps = 30;
        fps30Btn.classList.add('export-option-btn--active');
        fps60Btn.classList.remove('export-option-btn--active');
      });
      fps60Btn.addEventListener('click', () => {
        selectedFps = 60;
        fps60Btn.classList.add('export-option-btn--active');
        fps30Btn.classList.remove('export-option-btn--active');
      });

      fpsRow.appendChild(fps30Btn);
      fpsRow.appendChild(fps60Btn);
      content.appendChild(fpsRow);

      // ── Format Section ─────────────────────────────
      content.appendChild(this.buildLabel('Format'));
      const formatRow = document.createElement('div');
      formatRow.className = 'export-btn-row';

      const mp4Btn = document.createElement('button');
      mp4Btn.className = 'export-option-btn export-option-btn--active';
      mp4Btn.textContent = 'MP4';

      const webmBtn = document.createElement('button');
      webmBtn.className = 'export-option-btn';
      webmBtn.textContent = 'WebM';

      mp4Btn.addEventListener('click', () => {
        selectedFormat = 'mp4';
        mp4Btn.classList.add('export-option-btn--active');
        webmBtn.classList.remove('export-option-btn--active');
      });
      webmBtn.addEventListener('click', () => {
        selectedFormat = 'webm';
        webmBtn.classList.add('export-option-btn--active');
        mp4Btn.classList.remove('export-option-btn--active');
      });

      formatRow.appendChild(mp4Btn);
      formatRow.appendChild(webmBtn);
      content.appendChild(formatRow);

      // ── Quality Section ────────────────────────────
      content.appendChild(this.buildLabel('Quality'));
      const qualityRow = document.createElement('div');
      qualityRow.className = 'export-slider-row';

      const qualitySlider = document.createElement('input');
      qualitySlider.type = 'range';
      qualitySlider.className = 'export-slider';
      qualitySlider.min = '10';
      qualitySlider.max = '100';
      qualitySlider.step = '5';
      qualitySlider.value = '80';

      const qualityReadout = document.createElement('span');
      qualityReadout.className = 'export-slider-readout';
      qualityReadout.textContent = '80%';

      qualitySlider.addEventListener('input', () => {
        const val = parseInt(qualitySlider.value, 10);
        selectedQuality = val / 100;
        qualityReadout.textContent = `${val}%`;
      });

      qualityRow.appendChild(qualitySlider);
      qualityRow.appendChild(qualityReadout);
      content.appendChild(qualityRow);

      modal.appendChild(content);

      // ── Action Buttons ─────────────────────────────
      const actions = document.createElement('div');
      actions.className = 'export-actions';

      const cancelBtn = document.createElement('button');
      cancelBtn.className = 'export-action-btn export-action-btn--cancel';
      cancelBtn.textContent = 'Cancel';
      // Escape key to cancel — defined early so cleanup() can reference it
      const escHandler = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          cleanup();
          this.close();
          resolve(null);
        }
      };

      /** Remove the escape listener. Must be called on ALL resolve paths. */
      const cleanup = () => {
        document.removeEventListener('keydown', escHandler);
      };

      cancelBtn.addEventListener('click', () => {
        cleanup();
        this.close();
        resolve(null);
      });

      const exportBtn = document.createElement('button');
      exportBtn.className = 'export-action-btn export-action-btn--export';
      exportBtn.textContent = 'Export';
      exportBtn.addEventListener('click', () => {
        const res = RESOLUTIONS[selectedResIndex];
        const w = isPortrait ? res.height : res.width;
        const h = isPortrait ? res.width : res.height;

        const options: VideoExportOptions = {
          width: w,
          height: h,
          fps: selectedFps,
          format: selectedFormat,
          quality: selectedQuality,
        };

        cleanup();
        this.close();
        resolve(options);
      });

      actions.appendChild(cancelBtn);
      actions.appendChild(exportBtn);
      modal.appendChild(actions);

      overlay.appendChild(modal);
      document.body.appendChild(overlay);

      // Click on overlay background to cancel
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          cleanup();
          this.close();
          resolve(null);
        }
      });

      document.addEventListener('keydown', escHandler);

      // Animate in
      requestAnimationFrame(() => {
        overlay.classList.add('export-overlay--visible');
      });
    });
  }

  /**
   * Show the progress UI during export.
   * Returns controls for updating progress and closing the modal.
   */
  showProgress(onCancel: () => void): {
    update: (phase: string, progress: number) => void;
    close: () => void;
  } {
    this.injectStyles();

    const overlay = document.createElement('div');
    overlay.className = 'export-overlay';
    this.overlay = overlay;

    const modal = document.createElement('div');
    modal.className = 'export-modal export-modal--progress';

    // Header
    const header = document.createElement('div');
    header.className = 'export-header';
    header.textContent = 'Exporting Video';
    modal.appendChild(header);

    // Content
    const content = document.createElement('div');
    content.className = 'export-content';

    // Phase label
    const phaseLabel = document.createElement('div');
    phaseLabel.className = 'export-phase-label';
    phaseLabel.textContent = 'Preparing...';
    content.appendChild(phaseLabel);

    // Progress bar container
    const barContainer = document.createElement('div');
    barContainer.className = 'export-progress-container';

    const barFill = document.createElement('div');
    barFill.className = 'export-progress-fill';
    barContainer.appendChild(barFill);
    content.appendChild(barContainer);

    // Stats row
    const statsRow = document.createElement('div');
    statsRow.className = 'export-stats-row';

    const percentLabel = document.createElement('span');
    percentLabel.className = 'export-stat';
    percentLabel.textContent = '0%';

    const etaLabel = document.createElement('span');
    etaLabel.className = 'export-stat';
    etaLabel.textContent = 'Estimating...';

    statsRow.appendChild(percentLabel);
    statsRow.appendChild(etaLabel);
    content.appendChild(statsRow);

    modal.appendChild(content);

    // Cancel button
    const actions = document.createElement('div');
    actions.className = 'export-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'export-action-btn export-action-btn--cancel';
    cancelBtn.textContent = 'Cancel';
    cancelBtn.addEventListener('click', onCancel);

    actions.appendChild(cancelBtn);
    modal.appendChild(actions);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    requestAnimationFrame(() => {
      overlay.classList.add('export-overlay--visible');
    });

    // Track timing for ETA calculation
    let phaseStartTime = performance.now();
    let currentPhase = '';

    return {
      update: (phase: string, progress: number) => {
        // Reset timer when phase changes
        if (phase !== currentPhase) {
          currentPhase = phase;
          phaseStartTime = performance.now();
          phaseLabel.textContent = phase;
        }

        const pct = Math.round(progress * 100);
        percentLabel.textContent = `${pct}%`;
        barFill.style.width = `${pct}%`;

        // Compute ETA
        if (progress > 0.02) {
          const elapsed = (performance.now() - phaseStartTime) / 1000;
          const totalEstimate = elapsed / progress;
          const remaining = totalEstimate - elapsed;

          if (remaining > 60) {
            const mins = Math.floor(remaining / 60);
            const secs = Math.round(remaining % 60);
            etaLabel.textContent = `~${mins}m ${secs}s remaining`;
          } else if (remaining > 1) {
            etaLabel.textContent = `~${Math.round(remaining)}s remaining`;
          } else {
            etaLabel.textContent = 'Almost done...';
          }
        }
      },
      close: () => {
        this.close();
      },
    };
  }

  // ── Private Helpers ────────────────────────────────────────────

  private close(): void {
    if (this.overlay) {
      this.overlay.classList.remove('export-overlay--visible');
      // Remove after transition
      setTimeout(() => {
        this.overlay?.remove();
        this.overlay = null;
      }, 300);
    }
  }

  private buildLabel(text: string): HTMLDivElement {
    const label = document.createElement('div');
    label.className = 'export-label';
    label.textContent = text;
    return label;
  }

  private injectStyles(): void {
    if (this.stylesInjected) return;
    this.stylesInjected = true;

    const style = document.createElement('style');
    style.textContent = `
      /* ── Overlay ─────────────────────────────────── */

      .export-overlay {
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: rgba(0, 0, 0, 0.6);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        display: flex;
        align-items: center;
        justify-content: center;
        opacity: 0;
        transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        pointer-events: none;
      }
      .export-overlay--visible {
        opacity: 1;
        pointer-events: auto;
      }

      /* ── Modal ───────────────────────────────────── */

      .export-modal {
        width: 380px;
        max-width: 90vw;
        background: rgba(8, 12, 24, 0.92);
        backdrop-filter: blur(24px);
        -webkit-backdrop-filter: blur(24px);
        border: 1px solid rgba(196, 164, 65, 0.15);
        border-radius: 16px;
        box-shadow:
          0 24px 80px rgba(0, 0, 0, 0.5),
          0 0 1px rgba(196, 164, 65, 0.2),
          inset 0 1px 0 rgba(255, 255, 255, 0.04);
        font-family: 'Cormorant Garamond', serif;
        color: rgba(255, 255, 255, 0.85);
        transform: scale(0.95);
        transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        overflow: hidden;
      }
      .export-overlay--visible .export-modal {
        transform: scale(1);
      }

      .export-modal--progress {
        width: 420px;
      }

      /* ── Header ──────────────────────────────────── */

      .export-header {
        padding: 20px 24px 14px;
        font-size: 1.15rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.85);
        border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      }

      /* ── Content ─────────────────────────────────── */

      .export-content {
        padding: 16px 24px;
      }

      .export-label {
        font-size: 0.72rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.55);
        margin: 14px 0 6px;
      }
      .export-label:first-child {
        margin-top: 4px;
      }

      /* ── Button Row ──────────────────────────────── */

      .export-btn-row {
        display: flex;
        gap: 6px;
      }

      .export-option-btn {
        flex: 1;
        padding: 8px 12px;
        border-radius: 8px;
        border: 1px solid rgba(196, 164, 65, 0.12);
        background: rgba(255, 255, 255, 0.03);
        color: rgba(255, 255, 255, 0.5);
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.82rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        text-align: center;
      }
      .export-option-btn:hover {
        border-color: rgba(196, 164, 65, 0.3);
        color: rgba(255, 255, 255, 0.8);
        background: rgba(196, 164, 65, 0.05);
      }
      .export-option-btn--active {
        border-color: rgba(196, 164, 65, 0.5);
        background: rgba(196, 164, 65, 0.15);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 12px rgba(196, 164, 65, 0.1);
      }

      /* ── Dimensions Display ──────────────────────── */

      .export-dim-display {
        margin: 8px 0 4px;
        padding: 6px 10px;
        border-radius: 6px;
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid rgba(255, 255, 255, 0.06);
        font-size: 0.78rem;
        color: rgba(255, 255, 255, 0.4);
        text-align: center;
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.08em;
      }

      /* ── Quality Slider ──────────────────────────── */

      .export-slider-row {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .export-slider {
        flex: 1;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .export-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.8);
        cursor: pointer;
        transition: background 0.2s;
      }
      .export-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .export-slider::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.8);
        border: none;
        cursor: pointer;
      }
      .export-slider::-moz-range-track {
        height: 4px;
        background: rgba(255, 255, 255, 0.1);
        border-radius: 2px;
        border: none;
      }

      .export-slider-readout {
        font-size: 0.78rem;
        color: rgba(196, 164, 65, 0.7);
        min-width: 36px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }

      /* ── Actions ─────────────────────────────────── */

      .export-actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
        padding: 14px 24px 18px;
        border-top: 1px solid rgba(196, 164, 65, 0.06);
      }

      .export-action-btn {
        padding: 9px 22px;
        border-radius: 8px;
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.85rem;
        font-weight: 600;
        letter-spacing: 0.06em;
        cursor: pointer;
        transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        border: 1px solid transparent;
      }

      .export-action-btn--cancel {
        background: transparent;
        border-color: rgba(255, 255, 255, 0.1);
        color: rgba(255, 255, 255, 0.5);
      }
      .export-action-btn--cancel:hover {
        border-color: rgba(255, 255, 255, 0.2);
        color: rgba(255, 255, 255, 0.8);
        background: rgba(255, 255, 255, 0.05);
      }

      .export-action-btn--export {
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.25) 0%, rgba(196, 164, 65, 0.15) 100%);
        border-color: rgba(196, 164, 65, 0.4);
        color: rgba(196, 164, 65, 0.95);
        box-shadow: 0 0 16px rgba(196, 164, 65, 0.1);
      }
      .export-action-btn--export:hover {
        background: linear-gradient(135deg, rgba(196, 164, 65, 0.35) 0%, rgba(196, 164, 65, 0.2) 100%);
        border-color: rgba(196, 164, 65, 0.6);
        box-shadow: 0 0 24px rgba(196, 164, 65, 0.15);
        transform: translateY(-1px);
      }
      .export-action-btn--export:active {
        transform: translateY(0);
        transition-duration: 0.1s;
      }

      /* ── Progress UI ─────────────────────────────── */

      .export-phase-label {
        font-size: 0.88rem;
        color: rgba(255, 255, 255, 0.7);
        margin-bottom: 14px;
        letter-spacing: 0.04em;
      }

      .export-progress-container {
        width: 100%;
        height: 6px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 3px;
        overflow: hidden;
        position: relative;
      }

      .export-progress-fill {
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, rgba(196, 164, 65, 0.6), rgba(196, 164, 65, 0.9));
        border-radius: 3px;
        transition: width 0.15s ease-out;
        position: relative;
      }
      .export-progress-fill::after {
        content: '';
        position: absolute;
        top: 0;
        right: 0;
        width: 30px;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3));
        border-radius: 3px;
      }

      .export-stats-row {
        display: flex;
        justify-content: space-between;
        margin-top: 10px;
      }

      .export-stat {
        font-size: 0.72rem;
        color: rgba(255, 255, 255, 0.4);
        font-variant-numeric: tabular-nums;
        letter-spacing: 0.04em;
      }
    `;
    document.head.appendChild(style);
  }
}

/**
 * Trigger a browser download for a Blob.
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}
