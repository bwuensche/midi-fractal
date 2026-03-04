import * as Tone from 'tone';
import type { Note } from '../types';

type NoteEmitCallback = (note: Note) => void;

/**
 * Beat Stomp Mode (B2)
 * Spacebar or large tap zone = live drum pad.
 * Each press fires a kick drum, spawns particle explosions,
 * and triggers a zoom-punch transition.
 */
export class BeatStomp {
  private active = false;
  private toggleBtn: HTMLButtonElement;
  private noteCallback: NoteEmitCallback | null = null;
  private transitionCallback: (() => void) | null = null;
  private kickSynth: Tone.MembraneSynth | null = null;
  private trackId = '__beat-stomp__';

  // Bound handlers
  private handleKeyDown: (e: KeyboardEvent) => void;
  private handleKeyUp: (e: KeyboardEvent) => void;
  private isHolding = false;

  constructor() {
    this.injectStyles();

    this.toggleBtn = document.createElement('button');
    this.toggleBtn.id = 'beat-stomp-toggle';
    this.toggleBtn.title = 'Beat Stomp Mode (Space = Kick)';
    // Boot/stomp icon
    this.toggleBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2L8 10h8l-4 8"/>
      <circle cx="12" cy="20" r="2"/>
    </svg>`;
    this.toggleBtn.addEventListener('click', () => this.toggle());

    this.handleKeyDown = this.onKeyDown.bind(this);
    this.handleKeyUp = this.onKeyUp.bind(this);
  }

  getToggleButton(): HTMLButtonElement {
    return this.toggleBtn;
  }

  onNoteEmit(cb: NoteEmitCallback): void {
    this.noteCallback = cb;
  }

  onTransition(cb: () => void): void {
    this.transitionCallback = cb;
  }

  isActive(): boolean {
    return this.active;
  }

  toggle(): void {
    this.active = !this.active;
    this.toggleBtn.classList.toggle('beat-stomp-active', this.active);
    if (this.active) {
      document.addEventListener('keydown', this.handleKeyDown);
      document.addEventListener('keyup', this.handleKeyUp);
      // Create kick synth lazily
      if (!this.kickSynth) {
        this.kickSynth = new Tone.MembraneSynth({
          pitchDecay: 0.05,
          octaves: 6,
          oscillator: { type: 'sine' },
          envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.1 },
        }).toDestination();
      }
    } else {
      document.removeEventListener('keydown', this.handleKeyDown);
      document.removeEventListener('keyup', this.handleKeyUp);
      this.isHolding = false;
    }
  }

  /** Trigger a stomp programmatically (for touch zones) */
  stomp(): void {
    if (!this.active) return;
    this.fireStomp();
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (!this.active) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === ' ' && !e.repeat && !this.isHolding) {
      e.preventDefault();
      e.stopPropagation();
      this.isHolding = true;
      this.fireStomp();
    }
  }

  private onKeyUp(e: KeyboardEvent): void {
    if (e.key === ' ') {
      this.isHolding = false;
    }
  }

  private fireStomp(): void {
    // Play kick drum
    if (this.kickSynth) {
      try {
        this.kickSynth.triggerAttackRelease('C1', '8n');
      } catch {
        // Ignore trigger errors
      }
    }

    // Emit note for particle spawning (big kick burst)
    const note: Note = {
      pitch: 36, // C2 — kick drum territory
      startBeat: 1,
      duration: 0.25,
      velocity: 120,
      trackId: this.trackId,
    };
    this.noteCallback?.(note);

    // Trigger zoom-punch transition
    this.transitionCallback?.();

    // Visual flash on button
    this.toggleBtn.classList.add('beat-stomp-flash');
    setTimeout(() => this.toggleBtn.classList.remove('beat-stomp-flash'), 200);
  }

  destroy(): void {
    // Remove key listeners unconditionally
    document.removeEventListener('keydown', this.handleKeyDown);
    document.removeEventListener('keyup', this.handleKeyUp);
    this.active = false;
    this.isHolding = false;
    // Dispose Tone.js synth
    if (this.kickSynth) {
      this.kickSynth.dispose();
      this.kickSynth = null;
    }
    this.toggleBtn.remove();
    this.noteCallback = null;
    this.transitionCallback = null;
    const style = document.getElementById('beat-stomp-styles');
    if (style) style.remove();
  }

  private injectStyles(): void {
    if (document.getElementById('beat-stomp-styles')) return;
    const style = document.createElement('style');
    style.id = 'beat-stomp-styles';
    style.textContent = `
      #beat-stomp-toggle {
        background: var(--akasha-glass, rgba(10, 14, 31, 0.5));
        border: 1px solid rgba(196, 164, 65, 0.15);
        color: var(--akasha-gold-dim, rgba(196, 164, 65, 0.5));
        border-radius: 24px;
        padding: 8px 10px;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 0;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        font-size: 11px;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        backdrop-filter: blur(12px);
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      }

      #beat-stomp-toggle svg {
        opacity: 0.7;
        transition: opacity 0.3s, transform 0.3s;
      }

      #beat-stomp-toggle:hover svg {
        opacity: 1;
        transform: scale(1.1);
      }

      #beat-stomp-toggle:hover {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
      }

      #beat-stomp-toggle.beat-stomp-active {
        background: rgba(200, 100, 50, 0.12);
        border-color: rgba(200, 100, 50, 0.5);
        color: rgba(200, 100, 50, 1);
        box-shadow: 0 0 16px rgba(200, 100, 50, 0.25),
                    inset 0 0 8px rgba(200, 100, 50, 0.08);
      }

      #beat-stomp-toggle.beat-stomp-active svg {
        opacity: 1;
        filter: drop-shadow(0 0 4px rgba(200, 100, 50, 0.5));
      }

      @keyframes beatStompPulse {
        0%, 100% { box-shadow: 0 0 16px rgba(200, 100, 50, 0.25), inset 0 0 8px rgba(200, 100, 50, 0.08); }
        50% { box-shadow: 0 0 24px rgba(200, 100, 50, 0.4), inset 0 0 12px rgba(200, 100, 50, 0.12); }
      }

      #beat-stomp-toggle.beat-stomp-active {
        animation: beatStompPulse 2s ease-in-out infinite;
      }

      @keyframes beatStompFlash {
        0% { transform: scale(1.2); box-shadow: 0 0 30px rgba(255, 120, 50, 0.6); }
        100% { transform: scale(1); }
      }

      #beat-stomp-toggle.beat-stomp-flash {
        animation: beatStompFlash 0.2s ease-out;
      }

      .obs-mode #beat-stomp-toggle { display: none !important; }
    `;
    document.head.appendChild(style);
  }
}
