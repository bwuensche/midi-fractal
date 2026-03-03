/**
 * MomentCapture — rolling 15-second video buffer of the fractal visualization.
 *
 * Uses MediaRecorder with canvas.captureStream(30) to continuously record
 * into timestamped chunks. The buffer is trimmed every time new data arrives
 * so that only the most recent 15 seconds of chunks are retained.
 *
 * When the user clicks "Save Moment", the current buffer is assembled into
 * a video Blob and downloaded.
 */

export class MomentCapture {
  private canvas: HTMLCanvasElement | null = null;
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private chunks: { data: Blob; timestamp: number }[] = [];
  private capturing = false;
  private bufferDuration = 15_000; // 15 seconds in ms
  private recordStartTime = 0;

  private toggleBtn: HTMLButtonElement | null = null;
  private saveBtn: HTMLButtonElement | null = null;
  private saveLabelEl: HTMLSpanElement | null = null;
  private saveLabelTimer: number | null = null;
  private onSaveCallback: ((blob: Blob) => void) | null = null;

  constructor() {
    this.injectStyles();
    window.addEventListener('beforeunload', () => this.destroy());
  }

  /** Assign the fractal canvas for capture stream. */
  setCanvas(canvas: HTMLCanvasElement): void {
    const wasCapturing = this.capturing;
    if (wasCapturing) this.stopCapture();
    this.canvas = canvas;
    if (wasCapturing) this.startCapture();
  }

  /** Start capturing frames into the rolling buffer. */
  startCapture(): void {
    if (this.capturing || !this.canvas) return;
    this.capturing = true;

    this.stream = this.canvas.captureStream(30);
    const mimeType = this.getSupportedMimeType();

    this.recorder = new MediaRecorder(this.stream, {
      mimeType,
      videoBitsPerSecond: 5_000_000,
    });

    this.chunks = [];
    this.recordStartTime = Date.now();

    this.recorder.ondataavailable = (e: BlobEvent) => {
      if (e.data.size > 0) {
        this.chunks.push({ data: e.data, timestamp: Date.now() });
        // Trim chunks older than the buffer duration
        const cutoff = Date.now() - this.bufferDuration;
        while (this.chunks.length > 1 && this.chunks[0].timestamp < cutoff) {
          this.chunks.shift();
        }
      }
      this.updateButtonStates();
    };

    // Request data every 1 second for granular buffer trimming
    this.recorder.start(1000);
    this.updateButtonStates();
  }

  /** Stop capturing. */
  stopCapture(): void {
    if (!this.capturing) return;
    this.capturing = false;

    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.stop();
    }
    if (this.stream) {
      this.stream.getTracks().forEach(t => t.stop());
    }

    this.recorder = null;
    this.stream = null;
    this.updateButtonStates();
  }

  /** Whether currently capturing. */
  isCapturing(): boolean {
    return this.capturing;
  }

  /** Get the approximate buffer duration in seconds. */
  getBufferDuration(): number {
    if (this.chunks.length === 0) return 0;
    const oldest = this.chunks[0].timestamp;
    const newest = this.chunks[this.chunks.length - 1].timestamp;
    // Add ~1s for the latest chunk's own duration
    return Math.min(this.bufferDuration / 1000, (newest - oldest + 1000) / 1000);
  }

  /** Save the current buffer as a downloadable video. */
  async saveMoment(): Promise<Blob | null> {
    if (this.chunks.length === 0) return null;

    // Request any pending data from the recorder
    if (this.recorder && this.recorder.state === 'recording') {
      this.recorder.requestData();
      // Brief pause to allow the data event to fire
      await new Promise(r => setTimeout(r, 150));
    }

    if (this.chunks.length === 0) return null;

    // Assemble blob from current chunks
    const mimeType = this.getSupportedMimeType();
    const blob = new Blob(
      this.chunks.map(c => c.data),
      { type: mimeType },
    );

    return blob;
  }

  /** Register a callback for when a moment is saved. */
  onSave(cb: (blob: Blob) => void): void {
    this.onSaveCallback = cb;
  }

  /** Create the toggle button element for insertion into the controls bar. */
  getToggleButton(): HTMLButtonElement {
    if (this.toggleBtn) return this.toggleBtn;

    const btn = document.createElement('button');
    btn.id = 'moment-capture-toggle';
    btn.title = 'Start recording buffer (Moment Capture)';

    // Recording icon: circle with inner dot
    const dot = document.createElement('span');
    dot.className = 'moment-rec-dot';

    const label = document.createElement('span');
    label.className = 'moment-rec-label';
    label.textContent = 'REC';

    btn.appendChild(dot);
    btn.appendChild(label);

    btn.addEventListener('click', () => {
      if (this.capturing) {
        this.stopCapture();
      } else {
        this.startCapture();
      }
      this.updateButtonStates();
    });

    this.toggleBtn = btn;
    return btn;
  }

  /** Create the "Save Moment" button element for insertion into the controls bar. */
  getSaveButton(): HTMLButtonElement {
    if (this.saveBtn) return this.saveBtn;

    const btn = document.createElement('button');
    btn.id = 'moment-save-btn';
    btn.disabled = true;
    btn.title = 'Save the last 15 seconds as a video clip';

    // Save icon (download arrow)
    btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>`;

    const labelSpan = document.createElement('span');
    labelSpan.className = 'moment-save-label';
    labelSpan.textContent = 'Save 0s';
    btn.appendChild(labelSpan);
    this.saveLabelEl = labelSpan;

    btn.addEventListener('click', async () => {
      if (this.chunks.length === 0) return;

      // Visual feedback: flash the button
      btn.classList.add('moment-saving');

      const blob = await this.saveMoment();
      if (!blob) {
        btn.classList.remove('moment-saving');
        return;
      }

      // If external callback registered, use it
      if (this.onSaveCallback) {
        this.onSaveCallback(blob);
      }

      // Download the video file
      this.downloadBlob(blob);

      btn.classList.remove('moment-saving');
    });

    this.saveBtn = btn;

    // Start periodic label updates
    this.startLabelUpdater();

    return btn;
  }

  /** Clean up resources. */
  destroy(): void {
    this.stopCapture();
    if (this.saveLabelTimer !== null) {
      clearInterval(this.saveLabelTimer);
      this.saveLabelTimer = null;
    }
  }

  // ── Private ────────────────────────────────────────────────

  private downloadBlob(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, '-')
      .slice(0, 19);

    const ext = this.getFileExtension();
    a.download = `fractal-moment-${timestamp}.${ext}`;

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  private getFileExtension(): string {
    const mimeType = this.getSupportedMimeType();
    if (mimeType.includes('mp4')) return 'mp4';
    return 'webm';
  }

  private getSupportedMimeType(): string {
    const types = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4',
    ];
    for (const type of types) {
      if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)) {
        return type;
      }
    }
    return 'video/webm';
  }

  private updateButtonStates(): void {
    if (this.toggleBtn) {
      this.toggleBtn.classList.toggle('moment-capture-active', this.capturing);
      this.toggleBtn.title = this.capturing
        ? 'Stop recording buffer'
        : 'Start recording buffer (Moment Capture)';
    }
    if (this.saveBtn) {
      this.saveBtn.disabled = !this.capturing || this.chunks.length === 0;
    }
    this.updateSaveLabel();
  }

  private updateSaveLabel(): void {
    if (!this.saveLabelEl) return;
    if (!this.capturing || this.chunks.length === 0) {
      this.saveLabelEl.textContent = 'Save 0s';
      return;
    }
    const duration = Math.round(this.getBufferDuration());
    this.saveLabelEl.textContent = `Save ${duration}s`;
  }

  private startLabelUpdater(): void {
    // Update the save button label every second to reflect buffer growth
    if (this.saveLabelTimer !== null) return;
    this.saveLabelTimer = window.setInterval(() => {
      this.updateSaveLabel();
    }, 1000);
  }

  // ── Style Injection ────────────────────────────────────────

  private injectStyles(): void {
    if (document.getElementById('moment-capture-styles')) return;
    const style = document.createElement('style');
    style.id = 'moment-capture-styles';
    style.textContent = `
      /* ── Toggle Button ─────────────────────────────── */

      #moment-capture-toggle {
        background: var(--akasha-glass, rgba(10, 14, 31, 0.5));
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: var(--akasha-gold-dim, rgba(196, 164, 65, 0.5));
        border-radius: 24px;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 0;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        font-size: 10px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        backdrop-filter: blur(12px);
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }

      #moment-capture-toggle:hover {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
        text-shadow: 0 0 8px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #moment-capture-toggle:active {
        transform: scale(0.97);
        box-shadow: 0 0 10px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      /* ── Recording Dot ─────────────────────────────── */

      .moment-rec-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.4);
        transition: background 0.3s, box-shadow 0.3s;
        flex-shrink: 0;
      }

      .moment-rec-label {
        transition: color 0.3s;
      }

      /* ── Active (Recording) State ──────────────────── */

      #moment-capture-toggle.moment-capture-active {
        background: rgba(200, 60, 60, 0.1);
        border-color: rgba(200, 60, 60, 0.4);
        color: rgba(200, 60, 60, 0.9);
      }

      #moment-capture-toggle.moment-capture-active:hover {
        background: rgba(200, 60, 60, 0.15);
        border-color: rgba(200, 60, 60, 0.55);
        color: rgba(200, 60, 60, 1);
        box-shadow: 0 0 20px rgba(200, 60, 60, 0.25),
                    0 0 40px rgba(200, 60, 60, 0.1);
        text-shadow: 0 0 8px rgba(200, 60, 60, 0.3);
      }

      #moment-capture-toggle.moment-capture-active .moment-rec-dot {
        background: rgba(200, 60, 60, 0.9);
        box-shadow: 0 0 6px rgba(200, 60, 60, 0.5);
        animation: momentPulse 1s ease-in-out infinite;
      }

      @keyframes momentPulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.35; }
      }

      /* ── Save Button ───────────────────────────────── */

      #moment-save-btn {
        background: var(--akasha-glass, rgba(10, 14, 31, 0.5));
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: var(--akasha-gold-dim, rgba(196, 164, 65, 0.5));
        border-radius: 24px;
        padding: 8px 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        min-width: 0;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        font-size: 10px;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        backdrop-filter: blur(12px);
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }

      #moment-save-btn svg {
        opacity: 0.7;
        transition: opacity 0.3s, transform 0.3s;
        flex-shrink: 0;
      }

      #moment-save-btn:hover:not(:disabled) {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
        text-shadow: 0 0 8px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #moment-save-btn:hover:not(:disabled) svg {
        opacity: 1;
        transform: scale(1.1);
      }

      #moment-save-btn:active:not(:disabled) {
        transform: scale(0.97);
        box-shadow: 0 0 10px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #moment-save-btn:disabled {
        opacity: 0.3;
        cursor: default;
      }

      .moment-save-label {
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }

      /* Saving animation */
      @keyframes momentSaveFlash {
        0% { box-shadow: 0 0 0 0 rgba(196, 164, 65, 0); }
        15% { box-shadow: 0 0 24px 4px rgba(196, 164, 65, 0.5), inset 0 0 12px rgba(196, 164, 65, 0.3); }
        100% { box-shadow: 0 0 0 0 rgba(196, 164, 65, 0); }
      }

      #moment-save-btn.moment-saving {
        animation: momentSaveFlash 0.6s ease-out;
        pointer-events: none;
      }

      /* ── OBS Mode: hide controls ───────────────────── */

      .obs-mode #moment-capture-toggle { display: none !important; }
      .obs-mode #moment-save-btn { display: none !important; }
    `;
    document.head.appendChild(style);
  }
}
