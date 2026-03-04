import type { AutomationLane } from '../types';
import { evaluateAutomation } from '@midi-fractal/shared';
import type { EffectsManager } from './effects';

/**
 * Evaluates automation lanes and applies parameter values to the effects chain.
 * Called at sub-beat resolution (16th notes) for smooth parameter transitions.
 */
export class AutomationEngine {
  private lanes: AutomationLane[] = [];
  private effects: EffectsManager;

  constructor(effects: EffectsManager) {
    this.effects = effects;
  }

  setLanes(lanes: AutomationLane[]): void {
    this.lanes = lanes;
  }

  /**
   * Evaluate all automation lanes at the given beat and apply values.
   */
  applyAtBeat(beat: number): void {
    for (const lane of this.lanes) {
      const value = evaluateAutomation(lane, beat);
      if (value !== undefined) {
        this.effects.setTrackParam(lane.trackId, lane.param, value);
      }
    }
  }
}
