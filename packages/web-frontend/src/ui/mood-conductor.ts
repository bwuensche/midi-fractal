export interface MoodConductorCallbacks {
  onTempoChange: (bpm: number) => void;
  onParticleIntensity: (intensity: number) => void;
  onReactivity: (value: number) => void;
  onPostOverrides: (overrides: {
    bloomIntensity: number;
    vignetteStrength: number;
    chromaticAmount: number;
    trailAmount: number;
    anamorphicStreak: number;
  }) => void;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export class MoodConductor {
  private slider: HTMLInputElement;
  private container: HTMLDivElement;
  private label: HTMLDivElement;
  private value = 0.5;
  private callbacks: MoodConductorCallbacks | null = null;

  constructor() {
    this.injectStyles();

    this.container = document.createElement('div');
    this.container.id = 'mood-conductor';

    const topLabel = document.createElement('div');
    topLabel.className = 'mood-conductor-label mood-conductor-top';
    topLabel.textContent = 'Energy';
    this.container.appendChild(topLabel);

    this.slider = document.createElement('input');
    this.slider.type = 'range';
    this.slider.className = 'mood-conductor-slider';
    this.slider.min = '0';
    this.slider.max = '100';
    this.slider.step = '1';
    this.slider.value = '50';
    this.slider.orient = 'vertical';
    this.container.appendChild(this.slider);

    const bottomLabel = document.createElement('div');
    bottomLabel.className = 'mood-conductor-label mood-conductor-bottom';
    bottomLabel.textContent = 'Calm';
    this.container.appendChild(bottomLabel);

    this.label = document.createElement('div');
    this.label.className = 'mood-conductor-readout';
    this.label.textContent = '50%';
    this.container.appendChild(this.label);

    this.slider.addEventListener('input', () => {
      this.value = parseInt(this.slider.value, 10) / 100;
      this.label.textContent = `${Math.round(this.value * 100)}%`;
      this.apply();
    });

    document.body.appendChild(this.container);
  }

  setCallbacks(cb: MoodConductorCallbacks): void {
    this.callbacks = cb;
  }

  private apply(): void {
    if (!this.callbacks) return;
    const v = this.value;

    // Tempo: calm=60, energy=160
    const tempo = lerp(60, 160, v);
    this.callbacks.onTempoChange(tempo);

    // Particle intensity: 0.3 → 1.8
    this.callbacks.onParticleIntensity(lerp(0.3, 1.8, v));

    // Reactivity: 0.2 → 1.0
    this.callbacks.onReactivity(lerp(0.2, 1.0, v));

    // Post-process overrides
    this.callbacks.onPostOverrides({
      bloomIntensity: lerp(0.05, 0.5, v),
      vignetteStrength: lerp(0.5, 0.2, v),
      chromaticAmount: lerp(0, 0.005, v),
      trailAmount: v < 0.3 ? lerp(0.5, 0, v / 0.3) : 0,
      anamorphicStreak: v > 0.6 ? lerp(0, 0.3, (v - 0.6) / 0.4) : 0,
    });
  }

  private injectStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      #mood-conductor {
        position: fixed;
        right: 16px;
        top: 50%;
        transform: translateY(-50%);
        z-index: 11;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 12px 6px;
        background: rgba(5, 8, 16, 0.5);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(196, 164, 65, 0.1);
        border-radius: 20px;
      }

      .mood-conductor-label {
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.6rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: rgba(196, 164, 65, 0.45);
        writing-mode: horizontal-tb;
      }

      .mood-conductor-readout {
        font-family: 'Cormorant Garamond', serif;
        font-size: 0.65rem;
        color: rgba(196, 164, 65, 0.6);
        font-variant-numeric: tabular-nums;
      }

      .mood-conductor-slider {
        writing-mode: vertical-lr;
        direction: rtl;
        -webkit-appearance: slider-vertical;
        appearance: slider-vertical;
        width: 4px;
        height: 140px;
        background: rgba(255, 255, 255, 0.08);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
      }
      .mood-conductor-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        cursor: pointer;
        transition: background 0.2s;
        box-shadow: 0 0 8px rgba(196, 164, 65, 0.3);
      }
      .mood-conductor-slider::-webkit-slider-thumb:hover {
        background: rgba(196, 164, 65, 1);
      }
      .mood-conductor-slider::-moz-range-thumb {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: rgba(196, 164, 65, 0.7);
        border: none;
        cursor: pointer;
      }

      .obs-mode #mood-conductor { display: none !important; }
    `;
    document.head.appendChild(style);
  }
}
