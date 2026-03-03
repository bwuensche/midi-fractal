import * as Tone from 'tone';
import type { InstrumentType, Note } from '../types';
import { isDrumKit, isPluckSynth, type Instrument } from '../audio/instruments';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function midiToNoteName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const note = NOTE_NAMES[pitch % 12];
  return `${note}${octave}`;
}

function midiToDisplayName(pitch: number): string {
  const octave = Math.floor(pitch / 12) - 1;
  const note = NOTE_NAMES[pitch % 12];
  return `${note}${octave}`;
}

type NoteEmitCallback = (note: Note) => void;

export class Theremin {
  private active = false;
  private canvas: HTMLCanvasElement | null = null;
  private synth: Instrument | null = null;
  private instrumentType: InstrumentType = 'synth';
  private scalePitches: number[] = [];
  private noteCallback: NoteEmitCallback | null = null;

  private toggleBtn: HTMLButtonElement;
  private labelEl: HTMLDivElement;
  private isPointerDown = false;
  private lastPitch = -1;
  private lastTriggerTime = 0;
  private trackId = '__theremin__';

  // Bound handlers so we can add/remove them cleanly
  private handlePointerDown: (e: PointerEvent) => void;
  private handlePointerMove: (e: PointerEvent) => void;
  private handlePointerUp: (e: PointerEvent) => void;
  private handlePointerLeave: (e: PointerEvent) => void;
  private handleToggleClick: () => void;

  constructor() {
    this.injectStyles();

    // Toggle button
    this.toggleBtn = document.createElement('button');
    this.toggleBtn.id = 'theremin-toggle';
    this.toggleBtn.title = 'Fractal Touch Theremin';
    this.toggleBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 2v4"/>
      <path d="M12 18v4"/>
      <circle cx="12" cy="12" r="4"/>
      <path d="M4.93 4.93l2.83 2.83"/>
      <path d="M16.24 16.24l2.83 2.83"/>
      <path d="M2 12h4"/>
      <path d="M18 12h4"/>
      <path d="M4.93 19.07l2.83-2.83"/>
      <path d="M16.24 7.76l2.83-2.83"/>
    </svg>`;
    this.handleToggleClick = () => this.toggle();
    this.toggleBtn.addEventListener('click', this.handleToggleClick);

    // Floating note label
    this.labelEl = document.createElement('div');
    this.labelEl.id = 'theremin-label';
    this.labelEl.style.display = 'none';
    document.body.appendChild(this.labelEl);

    // Bind event handlers
    this.handlePointerDown = this.onPointerDown.bind(this);
    this.handlePointerMove = this.onPointerMove.bind(this);
    this.handlePointerUp = this.onPointerUp.bind(this);
    this.handlePointerLeave = this.onPointerUp.bind(this);
  }

  /** Returns the toggle button element for insertion into the controls bar. */
  getToggleButton(): HTMLButtonElement {
    return this.toggleBtn;
  }

  /** Assign the fractal canvas for pointer event listening. */
  setCanvas(canvas: HTMLCanvasElement): void {
    // Remove from old canvas if any
    if (this.canvas && this.active) {
      this.detachCanvasListeners(this.canvas);
    }
    this.canvas = canvas;
    if (this.active) {
      this.attachCanvasListeners(canvas);
    }
  }

  /** Set the synth instrument used for sound output. */
  setInstrument(synth: Instrument, instrumentType: InstrumentType): void {
    this.synth = synth;
    this.instrumentType = instrumentType;
  }

  /** Set the scale pitches (MIDI numbers) that the X-axis maps to. */
  setScale(pitches: number[]): void {
    this.scalePitches = pitches;
  }

  /** Register a callback that receives synthetic Note objects for particle spawning. */
  onNoteEmit(cb: NoteEmitCallback): void {
    this.noteCallback = cb;
  }

  /** Clean up all event listeners and DOM elements. */
  destroy(): void {
    if (this.active && this.canvas) {
      this.detachCanvasListeners(this.canvas);
    }
    this.toggleBtn.removeEventListener('click', this.handleToggleClick);
    this.labelEl.remove();
    this.active = false;
    this.canvas = null;
    this.synth = null;
  }

  /** Whether the theremin is currently active/listening. */
  isActive(): boolean {
    return this.active;
  }

  /** Returns the currently selected instrument type. */
  getCurrentInstrumentType(): InstrumentType {
    return this.instrumentType;
  }

  /** Toggle the theremin on or off. */
  toggle(): void {
    this.active = !this.active;
    this.toggleBtn.classList.toggle('theremin-active', this.active);
    if (this.canvas) {
      if (this.active) {
        this.attachCanvasListeners(this.canvas);
        this.canvas.style.cursor = 'crosshair';
      } else {
        this.detachCanvasListeners(this.canvas);
        this.canvas.style.cursor = '';
        this.labelEl.style.display = 'none';
        this.isPointerDown = false;
      }
    }
  }

  // ── Private: pointer event handling ────────────────────────────

  private attachCanvasListeners(canvas: HTMLCanvasElement): void {
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointerleave', this.handlePointerLeave);
  }

  private detachCanvasListeners(canvas: HTMLCanvasElement): void {
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointerleave', this.handlePointerLeave);
  }

  private onPointerDown(e: PointerEvent): void {
    if (!this.active) return;
    e.preventDefault();
    this.isPointerDown = true;
    this.lastPitch = -1;
    this.triggerFromEvent(e);
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.active || !this.isPointerDown) return;
    e.preventDefault();
    this.triggerFromEvent(e);
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.active) return;
    e.preventDefault();
    this.isPointerDown = false;
    this.lastPitch = -1;
    this.labelEl.style.display = 'none';

    // Release any sustained notes on compatible synths
    if (this.synth && !isDrumKit(this.synth) && !isPluckSynth(this.synth)) {
      try {
        (this.synth as Tone.PolySynth).releaseAll();
      } catch {
        // MonoSynth doesn't have releaseAll — just ignore
      }
    }
  }

  private triggerFromEvent(e: PointerEvent): void {
    if (!this.canvas || this.scalePitches.length === 0) return;

    const rect = this.canvas.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    // Map X to pitch via scale array (spanning multiple octaves)
    const pitch = this.pitchFromNormX(nx);

    // Map Y to velocity: top = loud (127), bottom = soft (30)
    const velocity = Math.round(30 + (1 - ny) * 97);

    // Throttle: don't re-trigger the same pitch within 60ms
    const now = performance.now();
    if (pitch === this.lastPitch && now - this.lastTriggerTime < 60) {
      // Still update the label position
      this.updateLabel(e.clientX, e.clientY, pitch);
      return;
    }

    this.lastPitch = pitch;
    this.lastTriggerTime = now;

    // Trigger synth sound
    this.triggerSynthNote(pitch, velocity);

    // Emit synthetic Note for particle system
    const note: Note = {
      pitch,
      startBeat: 1,
      duration: 0.25,
      velocity,
      trackId: this.trackId,
    };
    this.noteCallback?.(note);

    // Update label
    this.updateLabel(e.clientX, e.clientY, pitch);
  }

  private pitchFromNormX(nx: number): number {
    if (this.scalePitches.length === 0) return 60;

    // Build a multi-octave pitch array from the single-octave scale
    // spanning from octave 2 to octave 7 for a wide range
    const baseOctavePitches = this.scalePitches;
    const baseMidi = baseOctavePitches[0];
    // Determine the base octave from the lowest pitch
    const baseOctave = Math.floor(baseMidi / 12);

    // Calculate intervals relative to the first pitch
    const intervals = baseOctavePitches.map(p => p - baseMidi);

    // Build full range: octaves 2-7
    const fullPitches: number[] = [];
    const startOctave = 2;
    const endOctave = 7;
    for (let oct = startOctave; oct <= endOctave; oct++) {
      const octBase = oct * 12 + (baseMidi % 12);
      for (const interval of intervals) {
        const p = octBase + interval;
        if (p >= 24 && p <= 108) { // Keep within playable range (C1 to C8)
          fullPitches.push(p);
        }
      }
    }

    // Remove duplicates and sort
    const uniquePitches = [...new Set(fullPitches)].sort((a, b) => a - b);

    if (uniquePitches.length === 0) return 60;

    // Map normalized X to index in the full pitch array
    const index = Math.round(nx * (uniquePitches.length - 1));
    return uniquePitches[Math.max(0, Math.min(uniquePitches.length - 1, index))];
  }

  private triggerSynthNote(pitch: number, velocity: number): void {
    if (!this.synth) return;

    const noteName = midiToNoteName(pitch);
    const vel = velocity / 127;

    try {
      if (isDrumKit(this.synth)) {
        // Drums: use membrane for low pitches, noise for mid, metal for high
        if (pitch <= 40) {
          this.synth.membrane.triggerAttackRelease(noteName, '16n', undefined, vel);
        } else if (pitch <= 53) {
          this.synth.noise.triggerAttackRelease('16n', undefined, vel);
        } else {
          const freq = Tone.Frequency(pitch, 'midi').toFrequency();
          this.synth.metal.triggerAttackRelease(freq, '16n', undefined, vel);
        }
      } else if (isPluckSynth(this.synth)) {
        this.synth.triggerAttack(noteName);
      } else {
        // PolySynth or MonoSynth — use short duration for responsive theremin feel
        (this.synth as Tone.PolySynth).triggerAttackRelease(noteName, '8n', undefined, vel);
      }
    } catch {
      // Silently handle any triggering errors (e.g. too many voices)
    }
  }

  private updateLabel(clientX: number, clientY: number, pitch: number): void {
    const name = midiToDisplayName(pitch);
    this.labelEl.textContent = name;
    this.labelEl.style.display = 'block';
    // Position label offset from cursor
    this.labelEl.style.left = `${clientX + 16}px`;
    this.labelEl.style.top = `${clientY - 28}px`;
  }

  // ── Style Injection ────────────────────────────────────────────

  private injectStyles(): void {
    if (document.getElementById('theremin-styles')) return;
    const style = document.createElement('style');
    style.id = 'theremin-styles';
    style.textContent = `
      #theremin-toggle {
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

      #theremin-toggle svg {
        opacity: 0.7;
        transition: opacity 0.3s, transform 0.3s;
      }

      #theremin-toggle:hover svg {
        opacity: 1;
        transform: scale(1.1);
      }

      #theremin-toggle:hover {
        background: rgba(196, 164, 65, 0.08);
        border-color: rgba(196, 164, 65, 0.35);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 20px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3)),
                    0 0 40px rgba(65, 105, 225, 0.15);
        text-shadow: 0 0 8px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #theremin-toggle:active {
        transform: scale(0.97);
        box-shadow: 0 0 10px var(--akasha-gold-glow, rgba(196, 164, 65, 0.3));
      }

      #theremin-toggle.theremin-active {
        background: rgba(196, 164, 65, 0.12);
        border-color: rgba(196, 164, 65, 0.5);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        box-shadow: 0 0 16px rgba(196, 164, 65, 0.25),
                    inset 0 0 8px rgba(196, 164, 65, 0.08);
      }

      #theremin-toggle.theremin-active svg {
        opacity: 1;
        filter: drop-shadow(0 0 4px rgba(196, 164, 65, 0.5));
      }

      @keyframes thereminPulse {
        0%, 100% { box-shadow: 0 0 16px rgba(196, 164, 65, 0.25), inset 0 0 8px rgba(196, 164, 65, 0.08); }
        50% { box-shadow: 0 0 24px rgba(196, 164, 65, 0.4), inset 0 0 12px rgba(196, 164, 65, 0.12); }
      }

      #theremin-toggle.theremin-active {
        animation: thereminPulse 2s ease-in-out infinite;
      }

      #theremin-label {
        position: fixed;
        z-index: 200;
        pointer-events: none;
        padding: 3px 8px;
        border-radius: 6px;
        background: rgba(5, 8, 16, 0.85);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border: 1px solid rgba(196, 164, 65, 0.25);
        color: var(--akasha-gold, rgba(196, 164, 65, 1));
        font-family: 'Cormorant Garamond', serif;
        font-size: 12px;
        font-weight: 600;
        letter-spacing: 0.08em;
        white-space: nowrap;
        text-shadow: 0 0 6px rgba(196, 164, 65, 0.3);
        box-shadow: 0 2px 12px rgba(0, 0, 0, 0.4),
                    0 0 8px rgba(196, 164, 65, 0.1);
        transition: opacity 0.15s;
      }

      .obs-mode #theremin-toggle { display: none !important; }
      .obs-mode #theremin-label { display: none !important; }
    `;
    document.head.appendChild(style);
  }
}
