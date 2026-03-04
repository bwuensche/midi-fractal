const HISTORY_SIZE = 60;

export class PerfMonitor {
  private el: HTMLDivElement;
  private visible = false;
  private frameTimes: number[] = [];
  private frameStart = 0;
  private fpsEl: HTMLSpanElement;
  private msEl: HTMLSpanElement;
  private particleEl: HTMLSpanElement;
  private particleCount = 0;
  private stylesInjected = false;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'perf-monitor';
    this.el.style.display = 'none';

    this.fpsEl = document.createElement('span');
    this.msEl = document.createElement('span');
    this.particleEl = document.createElement('span');

    this.el.appendChild(this.fpsEl);
    this.el.appendChild(this.msEl);
    this.el.appendChild(this.particleEl);
  }

  private injectStyles() {
    if (this.stylesInjected) return;
    this.stylesInjected = true;

    const style = document.createElement('style');
    style.textContent = `
      .perf-monitor {
        position: fixed;
        top: 8px;
        left: 8px;
        z-index: 200;
        background: rgba(0, 0, 0, 0.7);
        border: 1px solid rgba(212, 178, 78, 0.2);
        border-radius: 6px;
        padding: 6px 10px;
        font-family: monospace;
        font-size: 11px;
        color: rgba(212, 178, 78, 0.88);
        pointer-events: none;
        display: flex;
        gap: 12px;
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(this.el);
  }

  toggle(): void {
    this.injectStyles();
    this.visible = !this.visible;
    this.el.style.display = this.visible ? 'flex' : 'none';
  }

  beginFrame(): void {
    this.frameStart = performance.now();
  }

  endFrame(): void {
    if (!this.visible) return;
    const dt = performance.now() - this.frameStart;
    this.frameTimes.push(dt);
    if (this.frameTimes.length > HISTORY_SIZE) {
      this.frameTimes.shift();
    }

    const avgMs = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    const fps = avgMs > 0 ? Math.round(1000 / avgMs) : 0;

    this.fpsEl.textContent = `${fps} FPS`;
    this.msEl.textContent = `${avgMs.toFixed(1)} ms`;
    this.particleEl.textContent = `${this.particleCount} P`;
  }

  setParticleCount(count: number): void {
    this.particleCount = count;
  }

  isVisible(): boolean {
    return this.visible;
  }
}
