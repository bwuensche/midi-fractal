import type { VisualTransitionType } from '../types';

export interface TransitionState {
  flashColor: [number, number, number];
  flashIntensity: number;
  rippleCenter: [number, number];
  rippleAmount: number;
  zoomMultiplier: number;
  lerpOverride: number | null;
}

interface ActiveTransition {
  type: VisualTransitionType;
  elapsed: number;
  duration: number;
  initialFlash: number;
  flashColor: [number, number, number];
  initialZoom: number;
  initialRipple: number;
  initialLerp: number | null;
}

const DEFAULT_STATE: TransitionState = {
  flashColor: [0, 0, 0],
  flashIntensity: 0,
  rippleCenter: [0.5, 0.5],
  rippleAmount: 0,
  zoomMultiplier: 1.0,
  lerpOverride: null,
};

// Default durations per transition type (seconds)
const DEFAULT_DURATIONS: Record<VisualTransitionType, number> = {
  'crossfade': 2.0,
  'hard-cut': 0.05,
  'zoom-punch': 0.5,
  'pull-back': 1.5,
  'flash-white': 0.8,
  'flash-black': 0.8,
  'bloom-burst': 1.0,
  'ripple': 1.5,
};

export class TransitionEngine {
  private activeTransitions: ActiveTransition[] = [];

  trigger(type: VisualTransitionType, duration?: number): void {
    const dur = duration ?? DEFAULT_DURATIONS[type];

    let initialFlash = 0;
    let flashColor: [number, number, number] = [0, 0, 0];
    let initialZoom = 1.0;
    let initialRipple = 0;
    let initialLerp: number | null = null;

    switch (type) {
      case 'crossfade':
        initialLerp = 0.08;
        break;
      case 'hard-cut':
        initialLerp = 1.0;
        break;
      case 'zoom-punch':
        initialZoom = 1.5;
        break;
      case 'pull-back':
        initialZoom = 0.3;
        break;
      case 'flash-white':
        flashColor = [1, 1, 1];
        initialFlash = 1.0;
        break;
      case 'flash-black':
        flashColor = [0, 0, 0];
        initialFlash = 1.0;
        break;
      case 'bloom-burst':
        flashColor = [1, 1, 1];
        initialFlash = 0.5;
        break;
      case 'ripple':
        initialRipple = 1.0;
        break;
    }

    this.activeTransitions.push({
      type,
      elapsed: 0,
      duration: dur,
      initialFlash,
      flashColor,
      initialZoom,
      initialRipple,
      initialLerp,
    });
  }

  tick(dt: number): TransitionState {
    if (this.activeTransitions.length === 0) {
      return { ...DEFAULT_STATE };
    }

    // Start from defaults
    let flashColor: [number, number, number] = [0, 0, 0];
    let flashIntensity = 0;
    let rippleCenter: [number, number] = [0.5, 0.5];
    let rippleAmount = 0;
    let zoomMultiplier = 1.0;
    let lerpOverride: number | null = null;

    const completed: number[] = [];

    for (let i = 0; i < this.activeTransitions.length; i++) {
      const t = this.activeTransitions[i];
      t.elapsed += dt;

      const progress = Math.min(t.elapsed / t.duration, 1.0);

      if (progress >= 1.0) {
        completed.push(i);
        continue;
      }

      switch (t.type) {
        case 'crossfade':
          // Lerp override decays from 0.08 toward normal (null) as transition completes
          lerpOverride = t.initialLerp! * (1.0 - progress);
          // Keep lerp override active until the transition completes
          if (lerpOverride > 0.02) {
            // Override is still meaningful
          } else {
            lerpOverride = null;
          }
          break;

        case 'hard-cut':
          // Lerp = 1.0 for instant jump
          lerpOverride = t.initialLerp!;
          break;

        case 'zoom-punch': {
          // Exponential decay from initialZoom back to 1.0
          const decay = Math.exp(-progress * 6.0);
          zoomMultiplier *= 1.0 + (t.initialZoom - 1.0) * decay;
          break;
        }

        case 'pull-back': {
          // Smooth return from initialZoom (0.3) back to 1.0
          const s = progress * progress * (3 - 2 * progress); // smoothstep
          zoomMultiplier *= t.initialZoom + (1.0 - t.initialZoom) * s;
          break;
        }

        case 'flash-white':
        case 'flash-black': {
          // Exponential decay of flash intensity
          const flashDecay = Math.exp(-progress * 4.0);
          const intensity = t.initialFlash * flashDecay;
          if (intensity > flashIntensity) {
            flashIntensity = intensity;
            flashColor = [...t.flashColor];
          }
          break;
        }

        case 'bloom-burst': {
          // Flash with bloom-like behavior: slightly slower decay
          const bloomDecay = Math.exp(-progress * 3.5);
          const bloomIntensity = t.initialFlash * bloomDecay;
          if (bloomIntensity > flashIntensity) {
            flashIntensity = bloomIntensity;
            flashColor = [...t.flashColor];
          }
          break;
        }

        case 'ripple': {
          // Ripple amount decays over duration
          const rippleDecay = Math.exp(-progress * 3.0);
          rippleAmount = Math.max(rippleAmount, t.initialRipple * rippleDecay);
          rippleCenter = [0.5, 0.5];
          break;
        }
      }
    }

    // Remove completed transitions in reverse order to preserve indices
    for (let i = completed.length - 1; i >= 0; i--) {
      this.activeTransitions.splice(completed[i], 1);
    }

    return {
      flashColor,
      flashIntensity,
      rippleCenter,
      rippleAmount,
      zoomMultiplier,
      lerpOverride,
    };
  }
}
