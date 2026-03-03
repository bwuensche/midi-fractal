import { HelpStateManager } from './help-state';
import type { TourStep } from './tour-steps';

let stylesInjected = false;

function injectStyles() {
  if (stylesInjected) return;
  if (document.getElementById('help-tour-styles')) { stylesInjected = true; return; }
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'help-tour-styles';
  style.textContent = `
    .tour-overlay {
      position: fixed;
      inset: 0;
      z-index: 450;
      pointer-events: auto;
      transition: clip-path 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .tour-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(5, 8, 16, 0.75);
      transition: clip-path 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .tour-glow {
      position: fixed;
      pointer-events: none;
      border: 1px solid rgba(196, 164, 65, 0.3);
      border-radius: 8px;
      box-shadow: 0 0 20px rgba(196, 164, 65, 0.15), inset 0 0 20px rgba(196, 164, 65, 0.05);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 451;
    }

    .tour-tooltip {
      position: fixed;
      z-index: 452;
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(196, 164, 65, 0.25);
      border-radius: 16px;
      padding: 20px 24px 16px;
      max-width: 340px;
      width: max-content;
      box-shadow: 0 0 40px rgba(26, 58, 138, 0.2);
      opacity: 0;
      transform: translateY(8px);
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    .tour-tooltip.visible {
      opacity: 1;
      transform: translateY(0);
    }

    .tour-tooltip-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 13px;
      font-weight: 400;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(196, 164, 65, 0.85);
      margin: 0 0 8px;
    }

    .tour-tooltip-desc {
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
      line-height: 1.55;
      margin: 0 0 16px;
    }

    .tour-footer {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .tour-btn {
      padding: 5px 14px;
      border-radius: 14px;
      border: 1px solid rgba(196, 164, 65, 0.25);
      background: transparent;
      color: rgba(196, 164, 65, 0.7);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .tour-btn:hover {
      border-color: rgba(196, 164, 65, 0.5);
      color: rgba(196, 164, 65, 1);
    }
    .tour-btn.primary {
      border-color: rgba(196, 164, 65, 0.4);
      color: rgba(196, 164, 65, 0.9);
    }

    .tour-dots {
      display: flex;
      gap: 5px;
      flex: 1;
      justify-content: center;
    }

    .tour-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(196, 164, 65, 0.15);
      transition: background 0.3s;
    }
    .tour-dot.current {
      background: rgba(196, 164, 65, 0.8);
    }
    .tour-dot.visited {
      background: rgba(196, 164, 65, 0.35);
    }

    .tour-skip {
      display: block;
      margin-top: 10px;
      text-align: center;
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(196, 164, 65, 0.3);
      background: none;
      border: none;
      cursor: pointer;
      transition: color 0.2s;
      padding: 2px;
    }
    .tour-skip:hover {
      color: rgba(196, 164, 65, 0.6);
    }

    @keyframes helpPulse {
      0%, 100% { box-shadow: 0 0 8px rgba(196, 164, 65, 0.1); }
      50% { box-shadow: 0 0 16px rgba(196, 164, 65, 0.35), 0 0 32px rgba(196, 164, 65, 0.1); }
    }
    .help-pulse {
      animation: helpPulse 2s ease-in-out infinite !important;
    }

    @media (max-width: 768px) {
      .tour-tooltip {
        position: fixed !important;
        bottom: 80px !important;
        left: 12px !important;
        right: 12px !important;
        top: auto !important;
        max-width: none;
        width: auto;
        border-radius: 16px 16px 8px 8px;
      }
    }
  `;
  document.head.appendChild(style);
}

const PADDING = 12;

export class GuidedTour {
  private helpState: HelpStateManager;
  private steps: TourStep[];
  private currentStep = -1;
  private overlay: HTMLDivElement | null = null;
  private backdrop: HTMLDivElement | null = null;
  private glowEl: HTMLDivElement | null = null;
  private tooltip: HTMLDivElement | null = null;
  private resizeOb: ResizeObserver | null = null;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(helpState: HelpStateManager, steps: TourStep[]) {
    this.helpState = helpState;
    this.steps = steps;
  }

  start(fromStep?: number): void {
    if (this.overlay) this.destroy();
    injectStyles();

    this.currentStep = fromStep ?? 0;

    // Overlay container
    this.overlay = document.createElement('div');
    this.overlay.className = 'tour-overlay';
    this.overlay.setAttribute('role', 'dialog');
    this.overlay.setAttribute('aria-modal', 'true');
    this.overlay.setAttribute('aria-label', 'Guided tour');

    // Backdrop with clip-path cutout
    this.backdrop = document.createElement('div');
    this.backdrop.className = 'tour-backdrop';
    this.backdrop.addEventListener('click', () => this.dismiss());
    this.overlay.appendChild(this.backdrop);

    // Glow border around cutout
    this.glowEl = document.createElement('div');
    this.glowEl.className = 'tour-glow';
    document.body.appendChild(this.glowEl);

    // Tooltip
    this.tooltip = document.createElement('div');
    this.tooltip.className = 'tour-tooltip';
    document.body.appendChild(this.tooltip);

    document.body.appendChild(this.overlay);

    // Resize observer to update spotlight on layout changes
    this.resizeOb = new ResizeObserver(() => this.updateSpotlight());

    // Keyboard navigation
    this.keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { this.dismiss(); return; }
      if (e.key === 'ArrowRight' || e.key === 'Enter') { this.next(); return; }
      if (e.key === 'ArrowLeft') { this.prev(); return; }
    };
    document.addEventListener('keydown', this.keyHandler);

    this.showStep(this.currentStep);
  }

  next(): void {
    if (this.currentStep < this.steps.length - 1) {
      this.showStep(this.currentStep + 1);
    } else {
      this.helpState.markTourCompleted();
      this.destroy();
    }
  }

  prev(): void {
    if (this.currentStep > 0) {
      this.showStep(this.currentStep - 1);
    }
  }

  dismiss(): void {
    this.helpState.markTourCompleted();
    this.destroy();
  }

  isActive(): boolean {
    return this.overlay !== null;
  }

  destroy(): void {
    // Call onExit for current step
    if (this.currentStep >= 0 && this.currentStep < this.steps.length) {
      this.steps[this.currentStep].onExit?.();
    }

    if (this.keyHandler) {
      document.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
    this.resizeOb?.disconnect();
    this.resizeOb = null;
    this.overlay?.remove();
    this.overlay = null;
    this.backdrop = null;
    this.glowEl?.remove();
    this.glowEl = null;
    this.tooltip?.remove();
    this.tooltip = null;
    this.currentStep = -1;
  }

  private showStep(index: number): void {
    // Exit previous step
    if (this.currentStep >= 0 && this.currentStep < this.steps.length) {
      this.steps[this.currentStep].onExit?.();
    }

    this.currentStep = index;
    const step = this.steps[index];

    // Enter new step
    step.onEnter?.();

    // Observe target for resize/repositioning
    this.resizeOb?.disconnect();
    const target = document.querySelector(step.target) as HTMLElement | null;
    if (target) {
      this.resizeOb?.observe(target);
    }

    this.updateSpotlight();
    this.updateTooltip();
  }

  private updateSpotlight(): void {
    if (!this.backdrop || !this.glowEl || this.currentStep < 0) return;
    const step = this.steps[this.currentStep];
    const target = document.querySelector(step.target) as HTMLElement | null;

    if (!target) {
      // If target not found, show full overlay
      this.backdrop.style.clipPath = '';
      this.glowEl.style.display = 'none';
      return;
    }

    const rect = target.getBoundingClientRect();
    const x1 = rect.left - PADDING;
    const y1 = rect.top - PADDING;
    const x2 = rect.right + PADDING;
    const y2 = rect.bottom + PADDING;

    // Clip-path: outer polygon with rectangular cutout
    // Points go: outer full-screen clockwise, then cutout counter-clockwise
    this.backdrop.style.clipPath = `polygon(
      0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%,
      ${x1}px ${y1}px, ${x1}px ${y2}px, ${x2}px ${y2}px, ${x2}px ${y1}px, ${x1}px ${y1}px
    )`;

    // Glow border around cutout
    this.glowEl.style.display = '';
    this.glowEl.style.left = `${x1}px`;
    this.glowEl.style.top = `${y1}px`;
    this.glowEl.style.width = `${x2 - x1}px`;
    this.glowEl.style.height = `${y2 - y1}px`;
  }

  private updateTooltip(): void {
    if (!this.tooltip || this.currentStep < 0) return;
    const step = this.steps[this.currentStep];
    const target = document.querySelector(step.target) as HTMLElement | null;

    // Build tooltip content
    this.tooltip.innerHTML = '';
    this.tooltip.classList.remove('visible');

    const titleEl = document.createElement('h3');
    titleEl.className = 'tour-tooltip-title';
    titleEl.textContent = step.title;
    this.tooltip.appendChild(titleEl);

    const descEl = document.createElement('p');
    descEl.className = 'tour-tooltip-desc';
    descEl.textContent = step.description;
    this.tooltip.appendChild(descEl);

    // Footer: Back - dots - Next/Done
    const footer = document.createElement('div');
    footer.className = 'tour-footer';

    const backBtn = document.createElement('button');
    backBtn.className = 'tour-btn';
    backBtn.textContent = 'Back';
    backBtn.disabled = this.currentStep === 0;
    backBtn.style.opacity = this.currentStep === 0 ? '0.3' : '1';
    backBtn.addEventListener('click', () => this.prev());
    footer.appendChild(backBtn);

    const dots = document.createElement('div');
    dots.className = 'tour-dots';
    for (let i = 0; i < this.steps.length; i++) {
      const dot = document.createElement('span');
      dot.className = 'tour-dot';
      if (i === this.currentStep) dot.classList.add('current');
      else if (i < this.currentStep) dot.classList.add('visited');
      dots.appendChild(dot);
    }
    footer.appendChild(dots);

    const isLast = this.currentStep === this.steps.length - 1;
    const nextBtn = document.createElement('button');
    nextBtn.className = 'tour-btn primary';
    nextBtn.textContent = isLast ? 'Done' : 'Next';
    nextBtn.addEventListener('click', () => this.next());
    footer.appendChild(nextBtn);

    this.tooltip.appendChild(footer);

    // Skip link
    const skip = document.createElement('button');
    skip.className = 'tour-skip';
    skip.textContent = 'Skip Tour';
    skip.addEventListener('click', () => this.dismiss());
    this.tooltip.appendChild(skip);

    // Position tooltip
    this.positionTooltip(step, target);

    // Animate in
    requestAnimationFrame(() => {
      this.tooltip?.classList.add('visible');
      nextBtn.focus();
    });
  }

  private positionTooltip(step: TourStep, target: HTMLElement | null): void {
    if (!this.tooltip) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Mobile: fixed bottom sheet
    if (vw < 768) {
      this.tooltip.style.top = '';
      this.tooltip.style.bottom = '80px';
      this.tooltip.style.left = '12px';
      this.tooltip.style.right = '12px';
      return;
    }

    if (!target || step.position === 'center') {
      // Center in viewport
      this.tooltip.style.left = '50%';
      this.tooltip.style.top = '50%';
      this.tooltip.style.transform = 'translate(-50%, -50%)';
      this.tooltip.style.right = '';
      this.tooltip.style.bottom = '';
      return;
    }

    this.tooltip.style.transform = '';
    this.tooltip.style.right = '';
    this.tooltip.style.bottom = '';

    const rect = target.getBoundingClientRect();
    const tooltipW = 340;
    const tooltipH = 220; // approximate

    let left: number;
    let top: number;

    switch (step.position) {
      case 'top':
        left = rect.left + rect.width / 2 - tooltipW / 2;
        top = rect.top - PADDING - tooltipH - 12;
        break;
      case 'bottom':
        left = rect.left + rect.width / 2 - tooltipW / 2;
        top = rect.bottom + PADDING + 12;
        break;
      case 'left':
        left = rect.left - PADDING - tooltipW - 12;
        top = rect.top + rect.height / 2 - tooltipH / 2;
        break;
      case 'right':
        left = rect.right + PADDING + 12;
        top = rect.top + rect.height / 2 - tooltipH / 2;
        break;
      default:
        left = vw / 2 - tooltipW / 2;
        top = vh / 2 - tooltipH / 2;
    }

    // Clamp to viewport
    left = Math.max(12, Math.min(left, vw - tooltipW - 12));
    top = Math.max(12, Math.min(top, vh - tooltipH - 12));

    this.tooltip.style.left = `${left}px`;
    this.tooltip.style.top = `${top}px`;
  }
}
