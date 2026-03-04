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
      border: 1px solid rgba(212, 178, 78, 0.45);
      border-radius: 8px;
      box-shadow: 0 0 20px rgba(212, 178, 78, 0.15), 0 0 40px rgba(212, 178, 78, 0.06), inset 0 0 20px rgba(212, 178, 78, 0.05);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      z-index: 451;
    }

    .tour-tooltip {
      position: fixed;
      z-index: 452;
      background: rgba(5, 8, 16, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.4);
      border-radius: 16px;
      padding: 20px 24px 16px;
      max-width: 360px;
      width: max-content;
      box-shadow: 0 0 40px rgba(26, 58, 138, 0.2);
      opacity: 0;
      transform: translateY(8px) scale(0.97);
      transition: opacity 0.3s ease, transform 0.3s ease;
    }
    .tour-tooltip.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    .tour-tooltip-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 13px;
      font-weight: 400;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.92);
      margin: 0 0 8px;
    }

    .tour-tooltip-step {
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(212, 178, 78, 0.55);
      margin: 0 0 4px;
    }

    .tour-tooltip-desc {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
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
      border: 1px solid rgba(212, 178, 78, 0.4);
      background: transparent;
      color: rgba(212, 178, 78, 0.8);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s;
      min-height: 32px;
    }
    .tour-btn:hover {
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 1);
    }
    .tour-btn:focus-visible {
      outline: 2px solid rgba(212, 178, 78, 0.75);
      outline-offset: 2px;
    }
    .tour-btn.primary {
      border-color: rgba(212, 178, 78, 0.55);
      color: rgba(212, 178, 78, 0.95);
    }
    .tour-btn:disabled {
      opacity: 0.3;
      cursor: default;
      pointer-events: none;
    }

    .tour-dots {
      display: flex;
      gap: 4px;
      flex: 1;
      justify-content: center;
    }

    .tour-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(212, 178, 78, 0.18);
      transition: all 0.3s;
      cursor: pointer;
      border: none;
      padding: 0;
    }
    .tour-dot:hover {
      background: rgba(212, 178, 78, 0.55);
      transform: scale(1.25);
    }
    .tour-dot:focus-visible {
      outline: 2px solid rgba(212, 178, 78, 0.75);
      outline-offset: 2px;
    }
    .tour-dot.current {
      background: rgba(212, 178, 78, 0.88);
      transform: scale(1.15);
    }
    .tour-dot.visited {
      background: rgba(212, 178, 78, 0.55);
    }

    .tour-skip {
      display: block;
      margin-top: 10px;
      text-align: center;
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      color: rgba(212, 178, 78, 0.5);
      background: none;
      border: none;
      cursor: pointer;
      transition: color 0.2s;
      padding: 4px;
    }
    .tour-skip:hover {
      color: rgba(212, 178, 78, 0.75);
    }

    /* Tour completion screen */
    .tour-complete {
      text-align: center;
      padding: 24px 20px;
    }
    .tour-complete-icon {
      font-size: 36px;
      margin-bottom: 12px;
      display: block;
    }
    .tour-complete-title {
      font-family: 'Cinzel Decorative', serif;
      font-size: 15px;
      letter-spacing: 0.15em;
      text-transform: uppercase;
      color: rgba(212, 178, 78, 0.95);
      margin: 0 0 10px;
    }
    .tour-complete-desc {
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      color: rgba(255, 255, 255, 0.6);
      line-height: 1.5;
      margin: 0 0 20px;
    }
    .tour-complete-actions {
      display: flex;
      gap: 10px;
      justify-content: center;
      flex-wrap: wrap;
    }
    .tour-complete-action {
      padding: 8px 18px;
      border-radius: 14px;
      border: 1px solid rgba(212, 178, 78, 0.45);
      background: transparent;
      color: rgba(212, 178, 78, 0.75);
      font-family: 'Cormorant Garamond', serif;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .tour-complete-action:hover {
      border-color: rgba(212, 178, 78, 0.7);
      color: rgba(212, 178, 78, 1);
      background: rgba(212, 178, 78, 0.06);
    }
    .tour-complete-action.primary {
      border-color: rgba(212, 178, 78, 0.65);
      color: rgba(212, 178, 78, 0.95);
      background: rgba(212, 178, 78, 0.1);
    }

    /* Screen reader only */
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    @keyframes helpPulse {
      0%, 100% { box-shadow: 0 0 8px rgba(212, 178, 78, 0.1); }
      50% { box-shadow: 0 0 20px rgba(212, 178, 78, 0.35), 0 0 40px rgba(212, 178, 78, 0.12); }
    }
    .help-pulse {
      animation: helpPulse 3s ease-in-out infinite !important;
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
      .tour-tooltip-desc {
        font-size: 16px;
      }
      .tour-dot {
        width: 10px;
        height: 10px;
      }
    }

    @media (max-height: 500px) {
      .tour-tooltip {
        bottom: 40px !important;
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
  private onCompleteCallbacks: (() => void)[] = [];
  private liveRegion: HTMLDivElement | null = null;

  constructor(helpState: HelpStateManager, steps: TourStep[]) {
    this.helpState = helpState;
    this.steps = steps;
  }

  onComplete(cb: () => void): void {
    this.onCompleteCallbacks.push(cb);
  }

  start(fromStep?: number): void {
    if (this.overlay) this.destroy();
    injectStyles();

    this.currentStep = fromStep ?? 0;

    // ARIA live region for step announcements
    this.liveRegion = document.createElement('div');
    this.liveRegion.setAttribute('role', 'status');
    this.liveRegion.setAttribute('aria-live', 'polite');
    this.liveRegion.setAttribute('aria-atomic', 'true');
    this.liveRegion.className = 'sr-only';
    document.body.appendChild(this.liveRegion);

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
      this.showCompletionScreen();
    }
  }

  prev(): void {
    if (this.currentStep > 0) {
      this.showStep(this.currentStep - 1);
    }
  }

  dismiss(): void {
    // Save progress so user can resume later
    if (this.currentStep > 0 && this.currentStep < this.steps.length - 1) {
      this.helpState.saveTourProgress(this.currentStep);
    } else {
      this.helpState.markTourCompleted();
    }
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
    this.liveRegion?.remove();
    this.liveRegion = null;
    this.currentStep = -1;
  }

  private showStep(index: number): void {
    // Exit previous step
    if (this.currentStep >= 0 && this.currentStep < this.steps.length) {
      this.steps[this.currentStep].onExit?.();
    }

    this.currentStep = index;
    const step = this.steps[index];

    // Save progress for resume
    this.helpState.saveTourProgress(index);

    // Enter new step
    step.onEnter?.();

    // Announce to screen readers
    if (this.liveRegion) {
      this.liveRegion.textContent = `Step ${index + 1} of ${this.steps.length}: ${step.title}. ${step.description}`;
    }

    // Scroll target into view if needed
    const target = document.querySelector(step.target) as HTMLElement | null;
    if (target) {
      const rect = target.getBoundingClientRect();
      const inViewport = rect.top >= 0 && rect.left >= 0 &&
                         rect.bottom <= window.innerHeight &&
                         rect.right <= window.innerWidth;
      if (!inViewport) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    // Observe target for resize/repositioning
    this.resizeOb?.disconnect();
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

    // Step counter
    const stepNum = document.createElement('p');
    stepNum.className = 'tour-tooltip-step';
    stepNum.textContent = `Step ${this.currentStep + 1} of ${this.steps.length}`;
    this.tooltip.appendChild(stepNum);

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
    backBtn.addEventListener('click', () => this.prev());
    footer.appendChild(backBtn);

    const dots = document.createElement('div');
    dots.className = 'tour-dots';
    dots.setAttribute('role', 'tablist');
    dots.setAttribute('aria-label', 'Tour steps');
    for (let i = 0; i < this.steps.length; i++) {
      const dot = document.createElement('button');
      dot.className = 'tour-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Go to step ${i + 1}: ${this.steps[i].title}`);
      dot.setAttribute('aria-selected', i === this.currentStep ? 'true' : 'false');
      if (i === this.currentStep) dot.classList.add('current');
      else if (i < this.currentStep) dot.classList.add('visited');
      dot.addEventListener('click', () => this.showStep(i));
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

  private showCompletionScreen(): void {
    // Exit the last step
    if (this.currentStep >= 0 && this.currentStep < this.steps.length) {
      this.steps[this.currentStep].onExit?.();
    }

    this.helpState.markTourCompleted();

    // Hide spotlight
    if (this.backdrop) this.backdrop.style.clipPath = '';
    if (this.glowEl) this.glowEl.style.display = 'none';

    if (!this.tooltip) return;
    this.tooltip.innerHTML = '';
    this.tooltip.classList.remove('visible');

    const complete = document.createElement('div');
    complete.className = 'tour-complete';

    const icon = document.createElement('span');
    icon.className = 'tour-complete-icon';
    icon.textContent = '\u2728';
    complete.appendChild(icon);

    const title = document.createElement('h3');
    title.className = 'tour-complete-title';
    title.textContent = "You're Ready";
    complete.appendChild(title);

    const desc = document.createElement('p');
    desc.className = 'tour-complete-desc';
    desc.textContent = 'You know the basics! Press Space to play, M to change modes, and drag the canvas to create gravity wells.';
    complete.appendChild(desc);

    const actions = document.createElement('div');
    actions.className = 'tour-complete-actions';

    const startBtn = document.createElement('button');
    startBtn.className = 'tour-complete-action primary';
    startBtn.textContent = 'Start Listening';
    startBtn.addEventListener('click', () => {
      this.destroy();
      for (const cb of this.onCompleteCallbacks) cb();
    });
    actions.appendChild(startBtn);

    const editorBtn = document.createElement('button');
    editorBtn.className = 'tour-complete-action';
    editorBtn.textContent = 'Open Editor';
    editorBtn.addEventListener('click', () => {
      this.destroy();
      window.location.hash = '#/editor';
    });
    actions.appendChild(editorBtn);

    const galleryBtn = document.createElement('button');
    galleryBtn.className = 'tour-complete-action';
    galleryBtn.textContent = 'Browse Gallery';
    galleryBtn.addEventListener('click', () => {
      this.destroy();
      window.location.hash = '#/gallery';
    });
    actions.appendChild(galleryBtn);

    complete.appendChild(actions);
    this.tooltip.appendChild(complete);

    // Center the completion tooltip
    this.tooltip.style.left = '50%';
    this.tooltip.style.top = '50%';
    this.tooltip.style.transform = 'translate(-50%, -50%)';
    this.tooltip.style.right = '';
    this.tooltip.style.bottom = '';
    this.tooltip.style.maxWidth = '400px';

    requestAnimationFrame(() => {
      this.tooltip?.classList.add('visible');
      startBtn.focus();
    });

    // Announce to screen readers
    if (this.liveRegion) {
      this.liveRegion.textContent = "Tour complete! You're ready to explore MIDI Fractal.";
    }
  }

  private positionTooltip(step: TourStep, target: HTMLElement | null): void {
    if (!this.tooltip) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Reset transform for positioning
    this.tooltip.style.maxWidth = '360px';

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
    const tooltipW = 360;
    const tooltipH = 240; // approximate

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
