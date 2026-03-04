import { getWordsForGenre } from '../data/word-sets';

export type WordRainMode = 'rain' | 'float' | 'burst' | 'wave';

export interface WordRainConfig {
  enabled: boolean;
  mode: WordRainMode;
  customWords?: string[];
  genre?: string;
}

const MAX_ACTIVE = 30;

export class WordRain {
  private container: HTMLDivElement;
  private words: string[] = [];
  private activeCount = 0;
  private enabled = false;
  private mode: WordRainMode = 'rain';
  private paletteColors: string[] = ['rgba(212, 178, 78, 0.88)', 'rgba(65, 105, 225, 0.7)', 'rgba(200, 200, 200, 0.6)'];

  constructor() {
    this.injectStyles();

    this.container = document.createElement('div');
    this.container.id = 'word-rain-overlay';
    document.body.appendChild(this.container);

    this.words = getWordsForGenre('default');
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.container.style.display = enabled ? 'block' : 'none';
  }

  setMode(mode: WordRainMode): void {
    this.mode = mode;
  }

  setGenre(genre: string): void {
    this.words = getWordsForGenre(genre);
  }

  setCustomWords(words: string[]): void {
    if (words.length > 0) {
      this.words = words;
    }
  }

  setPaletteColors(colors: [number, number, number][]): void {
    this.paletteColors = colors.map(c =>
      `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, 0.7)`
    );
  }

  /** Call on each beat to spawn words */
  onBeat(beatStrength: number): void {
    if (!this.enabled || this.activeCount >= MAX_ACTIVE) return;

    // Spawn 1-3 words based on beat strength
    const count = Math.min(3, 1 + Math.floor(beatStrength * 2));
    for (let i = 0; i < count; i++) {
      this.spawnWord();
    }
  }

  private spawnWord(): void {
    if (this.activeCount >= MAX_ACTIVE) return;

    const word = this.words[Math.floor(Math.random() * this.words.length)];
    const el = document.createElement('span');
    el.className = `word-rain-word word-rain-${this.mode}`;
    el.textContent = word.toUpperCase();

    // Random styling
    const color = this.paletteColors[Math.floor(Math.random() * this.paletteColors.length)];
    el.style.color = color;
    el.style.fontSize = `${0.7 + Math.random() * 1.2}rem`;
    el.style.fontWeight = Math.random() > 0.5 ? '700' : '300';
    el.style.opacity = `${0.3 + Math.random() * 0.5}`;

    // Position based on mode
    switch (this.mode) {
      case 'rain':
        el.style.left = `${5 + Math.random() * 90}%`;
        el.style.top = '-5%';
        break;
      case 'float':
        el.style.left = `${5 + Math.random() * 90}%`;
        el.style.bottom = '-5%';
        break;
      case 'burst':
        el.style.left = '50%';
        el.style.top = '50%';
        el.style.transform = 'translate(-50%, -50%)';
        // Random direction via custom property
        el.style.setProperty('--dx', `${(Math.random() - 0.5) * 100}vw`);
        el.style.setProperty('--dy', `${(Math.random() - 0.5) * 100}vh`);
        break;
      case 'wave':
        el.style.left = '-10%';
        el.style.top = `${20 + Math.random() * 60}%`;
        break;
    }

    // Animation duration with some randomness
    const duration = 2 + Math.random() * 3;
    el.style.animationDuration = `${duration}s`;

    this.container.appendChild(el);
    this.activeCount++;

    // Remove on animation end
    let removed = false;
    el.addEventListener('animationend', () => {
      if (removed) return;
      removed = true;
      el.remove();
      this.activeCount = Math.max(0, this.activeCount - 1);
    });

    // Safety: remove after max duration
    setTimeout(() => {
      if (removed) return;
      removed = true;
      if (el.parentNode) {
        el.remove();
      }
      this.activeCount = Math.max(0, this.activeCount - 1);
    }, (duration + 0.5) * 1000);
  }

  destroy(): void {
    this.enabled = false;
    this.container.remove();
    const style = document.getElementById('word-rain-styles');
    if (style) style.remove();
  }

  private injectStyles(): void {
    if (document.getElementById('word-rain-styles')) return;
    const style = document.createElement('style');
    style.id = 'word-rain-styles';
    style.textContent = `
      #word-rain-overlay {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 4;
        overflow: hidden;
        display: none;
      }

      .word-rain-word {
        position: absolute;
        font-family: 'Cinzel Decorative', 'Cormorant Garamond', serif;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        white-space: nowrap;
        pointer-events: none;
        text-shadow: 0 0 12px currentColor;
      }

      /* Rain: fall from top */
      .word-rain-rain {
        animation: wordRainFall linear forwards;
      }
      @keyframes wordRainFall {
        0% { transform: translateY(0); opacity: 0.6; }
        20% { opacity: 0.8; }
        80% { opacity: 0.4; }
        100% { transform: translateY(110vh); opacity: 0; }
      }

      /* Float: rise from bottom */
      .word-rain-float {
        animation: wordRainFloat ease-out forwards;
      }
      @keyframes wordRainFloat {
        0% { transform: translateY(0); opacity: 0.5; }
        30% { opacity: 0.7; }
        100% { transform: translateY(-120vh); opacity: 0; }
      }

      /* Burst: center outward */
      .word-rain-burst {
        animation: wordRainBurst ease-out forwards;
      }
      @keyframes wordRainBurst {
        0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.8; }
        100% {
          transform: translate(
            calc(-50% + var(--dx, 0px)),
            calc(-50% + var(--dy, 0px))
          ) scale(1.5);
          opacity: 0;
        }
      }

      /* Wave: left to right sine */
      .word-rain-wave {
        animation: wordRainWave linear forwards;
      }
      @keyframes wordRainWave {
        0% { transform: translateX(0) translateY(0); opacity: 0.6; }
        25% { transform: translateX(30vw) translateY(-3vh); opacity: 0.8; }
        50% { transform: translateX(60vw) translateY(3vh); opacity: 0.7; }
        75% { transform: translateX(90vw) translateY(-2vh); opacity: 0.4; }
        100% { transform: translateX(120vw) translateY(0); opacity: 0; }
      }

      .obs-mode #word-rain-overlay { display: none !important; }
    `;
    document.head.appendChild(style);
  }
}
