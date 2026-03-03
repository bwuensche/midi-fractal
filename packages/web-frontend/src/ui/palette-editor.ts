export interface PaletteStop {
  position: number;
  color: [number, number, number];
}

type PaletteCallback = (stops: PaletteStop[]) => void;

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (v: number) => Math.round(v * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
}

function colorToCSS(c: [number, number, number]): string {
  return `rgb(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)})`;
}

const DEFAULT_STOPS: PaletteStop[] = [
  { position: 0.0, color: [0.035, 0.045, 0.16] },
  { position: 0.2, color: [0.08, 0.2, 0.6] },
  { position: 0.35, color: [0.35, 0.15, 0.55] },
  { position: 0.55, color: [0.85, 0.7, 0.22] },
  { position: 0.8, color: [1.0, 1.0, 1.0] },
  { position: 1.0, color: [0.035, 0.045, 0.16] },
];

export class PaletteEditor {
  private container: HTMLDivElement;
  private gradientBar: HTMLDivElement;
  private stops: PaletteStop[];
  private callbacks: PaletteCallback[] = [];
  private enabled = false;
  private toggleBtn: HTMLButtonElement;

  constructor(parent: HTMLElement) {
    this.stops = DEFAULT_STOPS.map(s => ({ position: s.position, color: [...s.color] as [number, number, number] }));

    this.container = document.createElement('div');
    this.container.className = 'palette-editor';

    // Toggle between theme palettes and custom
    this.toggleBtn = document.createElement('button');
    this.toggleBtn.className = 'visual-pill';
    this.toggleBtn.textContent = 'Custom Palette';
    this.toggleBtn.addEventListener('click', () => {
      this.enabled = !this.enabled;
      this.toggleBtn.classList.toggle('visual-pill--active', this.enabled);
      this.gradientBar.style.display = this.enabled ? 'block' : 'none';
      this.handleRow.style.display = this.enabled ? 'flex' : 'none';
      if (this.enabled) {
        this.callbacks.forEach(cb => cb(this.stops));
      }
    });
    this.container.appendChild(this.toggleBtn);

    // Gradient preview bar
    this.gradientBar = document.createElement('div');
    this.gradientBar.className = 'palette-gradient-bar';
    this.gradientBar.style.display = 'none';
    this.container.appendChild(this.gradientBar);

    // Color pickers row
    this.handleRow = document.createElement('div');
    this.handleRow.className = 'palette-handle-row';
    this.handleRow.style.display = 'none';
    this.container.appendChild(this.handleRow);

    this.buildHandles();
    this.updateGradient();

    parent.appendChild(this.container);
  }

  private handleRow!: HTMLDivElement;

  private buildHandles(): void {
    this.handleRow.innerHTML = '';
    for (let i = 0; i < this.stops.length; i++) {
      const stop = this.stops[i];
      const picker = document.createElement('input');
      picker.type = 'color';
      picker.className = 'palette-color-picker';
      picker.value = rgbToHex(stop.color[0], stop.color[1], stop.color[2]);
      picker.title = `Stop ${i + 1} (${Math.round(stop.position * 100)}%)`;

      picker.addEventListener('input', () => {
        this.stops[i].color = hexToRgb(picker.value);
        this.updateGradient();
        if (this.enabled) {
          this.callbacks.forEach(cb => cb(this.stops));
        }
      });

      this.handleRow.appendChild(picker);
    }
  }

  private updateGradient(): void {
    const stops = this.stops.map(s =>
      `${colorToCSS(s.color)} ${Math.round(s.position * 100)}%`
    );
    this.gradientBar.style.background = `linear-gradient(to right, ${stops.join(', ')})`;
  }

  /** Update stops from theme palette */
  setFromTheme(stops: PaletteStop[]): void {
    if (this.enabled) return; // Don't override custom palette
    this.stops = stops.map(s => ({ position: s.position, color: [...s.color] as [number, number, number] }));
    this.buildHandles();
    this.updateGradient();
  }

  onChange(cb: PaletteCallback): void {
    this.callbacks.push(cb);
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  getStops(): PaletteStop[] {
    return this.stops;
  }

  static injectStyles(): void {
    const style = document.createElement('style');
    style.textContent = `
      .palette-editor {
        margin-top: 4px;
      }

      .palette-gradient-bar {
        height: 16px;
        border-radius: 4px;
        border: 1px solid rgba(196, 164, 65, 0.15);
        margin: 8px 0 6px;
      }

      .palette-handle-row {
        display: flex;
        justify-content: space-between;
        gap: 2px;
      }

      .palette-color-picker {
        width: 28px;
        height: 28px;
        padding: 0;
        border: 1px solid rgba(196, 164, 65, 0.2);
        border-radius: 50%;
        cursor: pointer;
        background: transparent;
        -webkit-appearance: none;
        appearance: none;
      }
      .palette-color-picker::-webkit-color-swatch-wrapper {
        padding: 2px;
      }
      .palette-color-picker::-webkit-color-swatch {
        border: none;
        border-radius: 50%;
      }
    `;
    document.head.appendChild(style);
  }
}
