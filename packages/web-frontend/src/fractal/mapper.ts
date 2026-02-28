import type { Composition, Note } from '../types';
import type { FractalParams } from './renderer';
import type { FractalInfluenceResult } from '../ui/agent-layer';

// Circle of fifths mapping: note name -> hue position 0-1
const CIRCLE_OF_FIFTHS: Record<string, number> = {
  'C': 0,
  'G': 1 / 12,
  'D': 2 / 12,
  'A': 3 / 12,
  'E': 4 / 12,
  'B': 5 / 12,
  'F#': 6 / 12,
  'Gb': 6 / 12,
  'Db': 7 / 12,
  'C#': 7 / 12,
  'Ab': 8 / 12,
  'G#': 8 / 12,
  'Eb': 9 / 12,
  'D#': 9 / 12,
  'Bb': 10 / 12,
  'A#': 10 / 12,
  'F': 11 / 12,
};

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export class FractalMapper {
  private currentParams: FractalParams = {
    center: [0.0, 0.0],
    zoom: 0.35,
    maxIterations: 200,
    colorShift: 0.0,
    colorCycles: 1.5,
    juliaC: [-0.4, 0.6],
    time: 0.0,
  };

  private targetParams: FractalParams = { ...this.currentParams };
  private beatPosition = 0;
  private lerpFactor = 0.02;
  private agentInfluence: FractalInfluenceResult | null = null;

  updateFromComposition(composition: Composition) {
    const allNotes = this.getActiveNotes(composition);

    if (allNotes.length === 0) {
      // Default state when no notes
      this.targetParams.center = [0.0, 0.0];
      this.targetParams.zoom = 0.35;
      this.targetParams.maxIterations = 200;
      this.targetParams.colorCycles = 1.5;
    } else {
      // Average pitch -> Center Y
      const avgPitch = allNotes.reduce((sum, n) => sum + n.pitch, 0) / allNotes.length;
      const centerY = ((avgPitch - 64) / 64) * 1.5;

      // Pitch spread -> Center X
      const pitches = allNotes.map((n) => n.pitch);
      const spread = Math.max(...pitches) - Math.min(...pitches);
      const centerX = -0.5 + (spread / 127) * 0.5;

      // Pitch class diversity -> Color cycles
      const pitchClasses = new Set(allNotes.map((n) => n.pitch % 12));
      const colorCycles = 0.5 + pitchClasses.size * 0.15;

      // Average velocity -> Max iterations
      const avgVelocity = allNotes.reduce((sum, n) => sum + n.velocity, 0) / allNotes.length;
      const maxIterations = Math.round(50 + (avgVelocity / 127) * 450);

      // Note density -> Zoom level
      const noteCount = allNotes.length;
      const zoom = 0.45 / (1 + noteCount * 0.01);

      this.targetParams.center = [centerX, centerY];
      this.targetParams.zoom = zoom;
      this.targetParams.maxIterations = maxIterations;
      this.targetParams.colorCycles = colorCycles;
    }

    // Key root -> Base color hue
    const root = composition.metadata.key.root;
    const hue = CIRCLE_OF_FIFTHS[root] ?? 0;
    const mode = composition.metadata.key.mode;
    // Minor adds warm shift
    this.targetParams.colorShift = hue + (mode === 'minor' ? 0.1 : 0);
  }

  updateBeat(beat: number) {
    this.beatPosition = beat;
  }

  applyAgentInfluence(influence: FractalInfluenceResult) {
    this.agentInfluence = influence;
  }

  tick(): FractalParams {
    const t = this.lerpFactor;

    // Smooth interpolation toward target
    this.currentParams.center = [
      lerp(this.currentParams.center[0], this.targetParams.center[0], t),
      lerp(this.currentParams.center[1], this.targetParams.center[1], t),
    ];
    this.currentParams.zoom = lerp(this.currentParams.zoom, this.targetParams.zoom, t);
    if (this.agentInfluence) {
      this.currentParams.zoom *= this.agentInfluence.zoomMultiplier;
    }
    this.currentParams.maxIterations = Math.round(
      lerp(this.currentParams.maxIterations, this.targetParams.maxIterations, t)
    );
    this.currentParams.colorShift = lerp(this.currentParams.colorShift, this.targetParams.colorShift, t);
    if (this.agentInfluence) {
      this.currentParams.colorShift += this.agentInfluence.colorShiftDelta;
    }
    this.currentParams.colorCycles = lerp(this.currentParams.colorCycles, this.targetParams.colorCycles, t);

    // Julia C parameter driven by beat and tempo
    const tempoFactor = 0.03;
    this.currentParams.juliaC = [
      0.7885 * Math.sin(this.beatPosition * tempoFactor),
      0.7885 * Math.cos(this.beatPosition * tempoFactor * 0.7),
    ];

    // Apply agent fractal influence
    if (this.agentInfluence) {
      this.currentParams.juliaC[0] += this.agentInfluence.juliaCDelta[0];
      this.currentParams.juliaC[1] += this.agentInfluence.juliaCDelta[1];
    }

    this.currentParams.time += 0.016; // ~60fps

    return { ...this.currentParams };
  }

  private getActiveNotes(composition: Composition): Note[] {
    const notes: Note[] = [];
    for (const track of composition.tracks) {
      if (track.muted) continue;
      notes.push(...track.notes);
    }
    return notes;
  }
}
