import type { Composition } from '../types';

type SeekCallback = (beat: number) => void;

export class NowPlayingBar {
  private container: HTMLElement;
  private titleEl: HTMLElement;
  private fillEl: HTMLElement;
  private glowEl: HTMLElement;
  private currentTimeEl: HTMLElement;
  private totalTimeEl: HTMLElement;
  private progressWrapper: HTMLElement;
  private trackEl: HTMLElement;

  private totalBeats = 0;
  private totalSeconds = 0;
  private tempo = 120;
  private seekCallback: SeekCallback | null = null;
  private dragging = false;
  private activePointerId: number | null = null;

  private onPointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    this.dragging = true;
    this.activePointerId = e.pointerId;
    this.progressWrapper.setPointerCapture(e.pointerId);
    this.seekFromClientX(e.clientX);
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.dragging || this.activePointerId !== e.pointerId) return;
    this.seekFromClientX(e.clientX);
  };

  private onPointerEnd = (e: PointerEvent) => {
    if (this.activePointerId !== e.pointerId) return;
    this.dragging = false;
    this.activePointerId = null;
    if (this.progressWrapper.hasPointerCapture(e.pointerId)) {
      this.progressWrapper.releasePointerCapture(e.pointerId);
    }
  };

  constructor(container: HTMLElement) {
    this.container = container;
    this.injectStyles();

    // Title
    this.titleEl = document.createElement('div');
    this.titleEl.className = 'np-title';
    container.appendChild(this.titleEl);

    // Progress wrapper (click/drag target)
    this.progressWrapper = document.createElement('div');
    this.progressWrapper.className = 'np-progress-wrapper';

    // Times row
    const timesRow = document.createElement('div');
    timesRow.className = 'np-times';
    this.currentTimeEl = document.createElement('span');
    this.currentTimeEl.textContent = '0:00';
    this.totalTimeEl = document.createElement('span');
    this.totalTimeEl.textContent = '0:00';
    timesRow.appendChild(this.currentTimeEl);
    timesRow.appendChild(this.totalTimeEl);

    // Track rail
    this.trackEl = document.createElement('div');
    this.trackEl.className = 'np-track';
    this.fillEl = document.createElement('div');
    this.fillEl.className = 'np-fill';
    this.glowEl = document.createElement('div');
    this.glowEl.className = 'np-glow';
    this.trackEl.appendChild(this.fillEl);
    this.trackEl.appendChild(this.glowEl);

    this.progressWrapper.appendChild(this.trackEl);
    this.progressWrapper.appendChild(timesRow);
    container.appendChild(this.progressWrapper);

    this.setupSeekInteraction();
  }

  private injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      #now-playing {
        position: fixed;
        bottom: 76px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        opacity: 0;
        transition: opacity 0.6s ease;
        pointer-events: none;
      }

      #now-playing.visible {
        opacity: 1;
        pointer-events: auto;
      }

      .np-title {
        font-family: 'Cinzel Decorative', serif;
        font-size: 13px;
        font-weight: 400;
        color: rgba(212, 178, 78, 0.75);
        letter-spacing: 0.2em;
        text-transform: uppercase;
        max-width: 400px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-align: center;
        text-shadow: 0 0 12px rgba(212, 178, 78, 0.2);
      }

      .np-progress-wrapper {
        width: 320px;
        cursor: pointer;
        padding: 12px 0;
        touch-action: none;
      }

      .np-track {
        position: relative;
        width: 100%;
        height: 4px;
        background: rgba(212, 178, 78, 0.15);
        border-radius: 2px;
        transition: height 0.2s ease;
      }

      .np-fill {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        width: 0%;
        background: linear-gradient(90deg, rgba(212, 178, 78, 0.4), rgba(212, 178, 78, 0.8));
        border-radius: 2px;
        transition: width 0.05s linear;
        box-shadow: 0 0 8px rgba(212, 178, 78, 0.3);
      }

      .np-glow {
        position: absolute;
        top: 50%;
        left: 0%;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: rgba(212, 178, 78, 0.9);
        box-shadow: 0 0 10px rgba(212, 178, 78, 0.6);
        transform: translate(-50%, -50%);
        opacity: 0;
        transition: opacity 0.3s ease;
      }

      #now-playing.playing .np-glow {
        opacity: 1;
      }

      .np-progress-wrapper:hover .np-glow {
        opacity: 1;
      }

      .np-progress-wrapper:hover .np-track {
        height: 6px;
      }

      .np-times {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
        font-family: 'Cormorant Garamond', serif;
        font-size: 11px;
        font-variant-numeric: tabular-nums;
        color: rgba(212, 178, 78, 0.55);
        letter-spacing: 0.05em;
      }
    `;
    document.head.appendChild(style);
  }

  private setupSeekInteraction() {
    this.progressWrapper.addEventListener('pointerdown', this.onPointerDown);
    this.progressWrapper.addEventListener('pointermove', this.onPointerMove);
    this.progressWrapper.addEventListener('pointerup', this.onPointerEnd);
    this.progressWrapper.addEventListener('pointercancel', this.onPointerEnd);
  }

  private seekFromClientX(clientX: number) {
    if (this.totalBeats <= 0) return;
    const rect = this.trackEl.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const targetBeat = ratio * this.totalBeats + 1;
    this.seekCallback?.(targetBeat);
    // Immediately update visuals for responsiveness
    this.updateProgress(targetBeat);
  }

  private formatTime(seconds: number): string {
    const s = Math.max(0, Math.floor(seconds));
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  setComposition(comp: Composition) {
    // Set title
    const title = comp.metadata?.title || `${comp.metadata.key.root} ${comp.metadata.key.mode}`;
    this.titleEl.textContent = title;

    // Compute total beats from notes and sections
    let maxBeat = 0;
    for (const track of comp.tracks) {
      for (const note of track.notes) {
        const end = note.startBeat + note.duration;
        if (end > maxBeat) maxBeat = end;
      }
    }
    if (comp.sections) {
      for (const section of comp.sections) {
        if (section.endBeat > maxBeat) maxBeat = section.endBeat;
      }
    }

    this.totalBeats = maxBeat;
    this.tempo = comp.metadata.tempo;
    this.totalSeconds = this.totalBeats > 0 ? (this.totalBeats / this.tempo) * 60 : 0;
    this.totalTimeEl.textContent = this.formatTime(this.totalSeconds);

    // Show the bar
    this.container.classList.add('visible');
  }

  updateProgress(currentBeat: number) {
    if (this.totalBeats <= 0) return;
    const progress = Math.max(0, Math.min(1, (currentBeat - 1) / this.totalBeats));
    const pct = progress * 100;
    this.fillEl.style.width = `${pct}%`;
    this.glowEl.style.left = `${pct}%`;
    const currentSeconds = ((currentBeat - 1) / this.tempo) * 60;
    this.currentTimeEl.textContent = this.formatTime(currentSeconds);
  }

  setPlaying(playing: boolean) {
    if (playing) {
      this.container.classList.add('playing');
    } else {
      this.container.classList.remove('playing');
    }
  }

  onSeek(cb: SeekCallback) {
    this.seekCallback = cb;
  }

  destroy() {
    this.progressWrapper.removeEventListener('pointerdown', this.onPointerDown);
    this.progressWrapper.removeEventListener('pointermove', this.onPointerMove);
    this.progressWrapper.removeEventListener('pointerup', this.onPointerEnd);
    this.progressWrapper.removeEventListener('pointercancel', this.onPointerEnd);
    this.seekCallback = null;
    this.dragging = false;
    this.activePointerId = null;
  }
}
