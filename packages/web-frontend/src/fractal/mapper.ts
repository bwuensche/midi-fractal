import type { Composition, VisualizationType, VisualTransitionType, Section, EnergyPoint, CameraPath } from '../types';
import type { FractalParams } from './renderer';
import type { FractalInfluenceResult } from '../ui/agent-layer';
import type { AudioAnalysis } from '../audio/analyzer';
import { VISUAL_THEMES, getThemeForComposition, evaluateCameraPath } from '@midi-fractal/shared';
import { TransitionEngine } from './transition-engine';

export type MoodPreset = 'clean' | 'cinematic' | 'dreamy' | 'intense' | 'reactive';

export type BeatFxMode = 'none' | 'shatter' | 'pulse' | 'ripple';

export type PostProcessOverrides = Partial<{
  bloomIntensity: number;
  vignetteStrength: number;
  chromaticAmount: number;
  trailAmount: number;
  anamorphicStreak: number;
  beatFxMode: BeatFxMode;
}>;

const MOOD_PRESETS: Record<MoodPreset, Partial<{
  bloomIntensity: number; vignetteStrength: number; chromaticAmount: number;
  trailAmount: number; anamorphicStreak: number; beatFxMode: BeatFxMode;
}> | null> = {
  clean:     { bloomIntensity: 0.05, vignetteStrength: 0.3, chromaticAmount: 0, trailAmount: 0, anamorphicStreak: 0, beatFxMode: 'none' },
  cinematic: { bloomIntensity: 0.25, vignetteStrength: 0.55, chromaticAmount: 0.003, trailAmount: 0.2, anamorphicStreak: 0.15, beatFxMode: 'pulse' },
  dreamy:    { bloomIntensity: 0.45, vignetteStrength: 0.35, chromaticAmount: 0.001, trailAmount: 0.6, anamorphicStreak: 0, beatFxMode: 'none' },
  intense:   { bloomIntensity: 0.55, vignetteStrength: 0.2, chromaticAmount: 0.006, trailAmount: 0, anamorphicStreak: 0.35, beatFxMode: 'shatter' },
  reactive:  null, // use energy-driven auto computation
};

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

// Default cosmic palette values
const COSMIC_PALETTE: [number, number, number][] = [
  [0.035, 0.045, 0.16],
  [0.08, 0.2, 0.6],
  [0.35, 0.15, 0.55],
  [0.85, 0.7, 0.22],
  [1.0, 1.0, 1.0],
  [0.035, 0.045, 0.16],
];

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
    palette: COSMIC_PALETTE.map(c => [...c] as [number, number, number]),
    interiorColor: [0.02, 0.03, 0.08],
    glowColor: [0.12, 0.08, 0.2],
  };

  private targetParams: FractalParams = {
    ...this.currentParams,
    center: [...this.currentParams.center] as [number, number],
    juliaC: [...this.currentParams.juliaC] as [number, number],
    palette: COSMIC_PALETTE.map(c => [...c] as [number, number, number]),
    interiorColor: [0.02, 0.03, 0.08],
    glowColor: [0.12, 0.08, 0.2],
  };

  private beatPosition = 0;
  private lerpFactor = 0.02;
  private agentInfluence: FractalInfluenceResult | null = null;
  private manualTheme: string | null = null;
  private currentThemeId: string = 'cosmic';
  private visualizationMode: VisualizationType = 'julia';

  // Section tracking
  private sections: Section[] = [];
  private currentSection: Section | null = null;
  private sectionModeCallback: ((mode: VisualizationType) => void) | null = null;

  // Post-processing params driven by section energy + transitions
  private postParams = {
    bloomIntensity: 0.15,
    vignetteStrength: 0.5,
    chromaticAmount: 0.0,
    trailAmount: 0,
    anamorphicStreak: 0,
    flashColor: [0, 0, 0] as [number, number, number],
    flashIntensity: 0,
    rippleCenter: [0.5, 0.5] as [number, number],
    rippleAmount: 0,
  };

  // Visual transition engine
  private transitionEngine = new TransitionEngine();

  // Continuous energy curve from blueprint
  private energyCurve: EnergyPoint[] = [];

  // Camera path for scripted camera journeys
  private cameraPath: CameraPath | null = null;

  // Tension tracking (derived from energy curve gradient)
  private currentTension = 0;

  // Audio reactivity state
  private audioAnalysis: AudioAnalysis | null = null;
  private beatKick = 0; // Decaying beat impulse
  private audioZoomPulse = 1.0;
  private audioColorSpeed = 0;
  private audioJuliaSpeed = 1.0;

  // Symmetry state
  private symmetryMode = 0;
  private symmetryAmount = 0;

  // Gravity well state (A1: Mouse/Touch Gravity Well)
  private gravityPoint: [number, number] = [0.5, 0.5];
  private gravityStrength = 0;
  private gravityTarget = 0; // target strength (springs back to 0 on release)

  // JuliaC override state (B1: Fractal Conductor Wand)
  private juliaCOverride: [number, number] | null = null;

  // Freeze state (B3: Fractal Freeze Frame)
  private frozen = false;
  private frozenParams: FractalParams | null = null;

  // Beat shatter state (A2: Beat Shatter)
  private shatterAmount = 0;

  // Beat FX mode: controls which visual effect fires on beats
  private beatFxMode: BeatFxMode = 'pulse';
  private beatPulseAmount = 0;

  // Palette convergence flag (skip 24 lerp ops when palette matches target)
  private paletteConverged = false;

  // Theme transition boost: fast lerp for ~30 frames after user-initiated theme change
  private themeLerpBoost = 0;

  // UI-driven overrides
  private audioReactivityScale = 1.0;
  private postOverrides: PostProcessOverrides = {};

  setTheme(themeId: string): void {
    if (themeId === 'auto') {
      this.manualTheme = null;
    } else {
      this.manualTheme = themeId;
    }
    this.applyTheme(themeId === 'auto' ? this.currentThemeId : themeId);
    // Boost lerp for ~30 frames so user-initiated theme changes feel instant
    this.themeLerpBoost = 30;
  }

  private applyTheme(themeId: string): void {
    const theme = VISUAL_THEMES.get(themeId);
    if (!theme) return;
    this.currentThemeId = themeId;
    this.targetParams.palette = theme.palette.map(s => [...s.color] as [number, number, number]);
    this.targetParams.interiorColor = [...theme.interiorColor] as [number, number, number];
    this.targetParams.glowColor = [...theme.glowColor] as [number, number, number];
    this.paletteConverged = false; // new target, need to lerp again
  }

  setVisualizationMode(mode: VisualizationType): void {
    this.visualizationMode = mode;
    this.applyModeDefaults(mode);
  }

  getVisualizationMode(): VisualizationType {
    return this.visualizationMode;
  }

  updateSections(sections: Section[]): void {
    this.sections = sections;
  }

  onSectionModeChange(cb: (mode: VisualizationType) => void): void {
    this.sectionModeCallback = cb;
  }

  getPostParams(): {
    bloomIntensity: number;
    vignetteStrength: number;
    chromaticAmount: number;
    trailAmount: number;
    anamorphicStreak: number;
    flashColor: [number, number, number];
    flashIntensity: number;
    rippleCenter: [number, number];
    rippleAmount: number;
    symmetryMode: number;
    symmetryAmount: number;
    gravityPoint: [number, number];
    gravityStrength: number;
    shatterAmount: number;
    beatPulseAmount: number;
    beatFxModeInt: number;
  } {
    const BEAT_FX_MODE_MAP: Record<BeatFxMode, number> = {
      'none': 0, 'shatter': 1, 'pulse': 2, 'ripple': 3,
    };
    return {
      ...this.postParams,
      symmetryMode: this.symmetryMode,
      symmetryAmount: this.symmetryAmount,
      gravityPoint: this.gravityPoint,
      gravityStrength: this.gravityStrength,
      shatterAmount: this.shatterAmount,
      beatPulseAmount: this.beatPulseAmount,
      beatFxModeInt: BEAT_FX_MODE_MAP[this.beatFxMode],
    };
  }

  triggerTransition(type: VisualTransitionType, duration?: number): void {
    this.transitionEngine.trigger(type, duration);
  }

  updateEnergyCurve(curve: EnergyPoint[]): void {
    this.energyCurve = curve;
  }

  setCameraPath(path: CameraPath | null): void {
    this.cameraPath = path;
  }

  /** Adjust zoom by a relative delta (used for pinch-to-zoom gestures) */
  adjustZoom(delta: number): void {
    this.targetParams.zoom *= (1.0 + delta);
    this.targetParams.zoom = Math.max(0.01, Math.min(10, this.targetParams.zoom));
  }

  setAudioReactivityScale(scale: number): void {
    this.audioReactivityScale = Math.max(0, Math.min(1, scale));
  }

  getAudioReactivityScale(): number {
    return this.audioReactivityScale;
  }

  setMoodPreset(preset: MoodPreset): void {
    const moodDefaults = MOOD_PRESETS[preset];
    this.postOverrides = moodDefaults ?? {};
    if (moodDefaults?.beatFxMode !== undefined) {
      this.beatFxMode = moodDefaults.beatFxMode;
    }
  }

  setBeatFxMode(mode: BeatFxMode): void {
    this.beatFxMode = mode;
  }

  getBeatFxMode(): BeatFxMode {
    return this.beatFxMode;
  }

  setPostProcessOverride(param: keyof PostProcessOverrides, value: number | null): void {
    if (value === null) {
      delete this.postOverrides[param];
    } else {
      this.postOverrides[param] = value;
    }
  }

  clearPostProcessOverrides(): void {
    this.postOverrides = {};
  }

  setCustomPalette(stops: { position: number; color: [number, number, number] }[]): void {
    this.targetParams.palette = stops.map(s => [...s.color] as [number, number, number]);
    this.paletteConverged = false;
  }

  setSymmetryMode(mode: number, amount: number): void {
    this.symmetryMode = mode;
    this.symmetryAmount = amount;
  }

  // ── A1: Gravity Well ─────────────────────────────────
  setGravityWell(x: number, y: number): void {
    this.gravityPoint = [x, y];
    this.gravityTarget = 1.0;
  }

  releaseGravityWell(): void {
    this.gravityTarget = 0;
  }

  // ── B1: Conductor Wand ──────────────────────────────
  setJuliaCOverride(x: number, y: number): void {
    this.juliaCOverride = [x, y];
  }

  clearJuliaCOverride(): void {
    this.juliaCOverride = null;
  }

  isJuliaCOverrideActive(): boolean {
    return this.juliaCOverride !== null;
  }

  // ── B3: Fractal Freeze Frame ────────────────────────
  setFrozen(frozen: boolean): void {
    if (frozen && !this.frozen) {
      // Capture current params when freezing
      this.frozenParams = {
        ...this.currentParams,
        center: [...this.currentParams.center] as [number, number],
        juliaC: [...this.currentParams.juliaC] as [number, number],
        palette: this.currentParams.palette?.map(c => [...c] as [number, number, number]),
        interiorColor: this.currentParams.interiorColor ? [...this.currentParams.interiorColor] as [number, number, number] : undefined,
        glowColor: this.currentParams.glowColor ? [...this.currentParams.glowColor] as [number, number, number] : undefined,
      };
    }
    this.frozen = frozen;
  }

  isFrozen(): boolean {
    return this.frozen;
  }

  private getEnergyFromCurve(beat: number): number {
    const points = this.energyCurve;
    if (points.length === 0) return -1;

    // Before the first point — no curve data
    if (beat < points[0].beat) return -1;

    // After or at the last point — hold last value
    if (beat >= points[points.length - 1].beat) {
      return points[points.length - 1].energy;
    }

    // Binary search for the interval containing 'beat'
    let lo = 0;
    let hi = points.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (points[mid].beat <= beat) {
        lo = mid;
      } else {
        hi = mid;
      }
    }

    const p0 = points[lo];
    const p1 = points[hi];
    const span = p1.beat - p0.beat;
    if (span <= 0) return p0.energy;

    const t = (beat - p0.beat) / span;

    // Interpolate using the destination point's curve mode
    switch (p1.curve) {
      case 'step':
        return p0.energy;
      case 'linear':
        return p0.energy + (p1.energy - p0.energy) * t;
      case 'exponential': {
        const safeA = Math.max(0.001, p0.energy);
        const safeB = Math.max(0.001, p1.energy);
        return safeA * Math.pow(safeB / safeA, t);
      }
      case 'smooth': {
        const s = t * t * (3 - 2 * t);
        return p0.energy + (p1.energy - p0.energy) * s;
      }
      default:
        return p0.energy + (p1.energy - p0.energy) * t;
    }
  }

  private applyModeDefaults(mode: VisualizationType): void {
    switch (mode) {
      case 'julia':
      case 'mandelbrot':
        // Defaults already correct, no changes needed
        break;
      case 'domain-warp':
        this.targetParams.zoom = 0.5;
        this.targetParams.colorCycles = 2.0;
        this.targetParams.maxIterations = 150;
        break;
      case 'voronoi':
        this.targetParams.zoom = 0.4;
        this.targetParams.colorCycles = 1.0;
        this.targetParams.maxIterations = 100;
        break;
      case 'flow-field':
        this.targetParams.zoom = 0.45;
        this.targetParams.colorCycles = 1.5;
        this.targetParams.maxIterations = 200;
        break;
      case 'kaleidoscope':
        this.targetParams.zoom = 0.5;
        this.targetParams.colorCycles = 2.5;
        this.targetParams.maxIterations = 150;
        break;
      case 'reaction-diffusion':
        this.targetParams.zoom = 0.5;
        this.targetParams.colorCycles = 1.5;
        this.targetParams.maxIterations = 100;
        break;
      case 'constellation':
        this.targetParams.zoom = 0.3;
        this.targetParams.colorCycles = 1.5;
        this.targetParams.maxIterations = 100;
        break;
      case 'eq-landscape':
        this.targetParams.zoom = 0.5;
        this.targetParams.colorCycles = 2.0;
        this.targetParams.maxIterations = 80;
        break;
    }
  }

  // Reusable pitch-class counter to avoid per-call allocation
  private pitchClassBuf = new Uint8Array(12);

  updateFromComposition(composition: Composition) {
    // Single-pass aggregation over all unmuted notes — avoids intermediate arrays,
    // spread operators, map/Set allocations that cause GC pressure every update.
    let noteCount = 0;
    let pitchSum = 0;
    let velocitySum = 0;
    let minPitch = 127;
    let maxPitch = 0;
    const pcBuf = this.pitchClassBuf;
    pcBuf.fill(0);

    for (const track of composition.tracks) {
      if (track.muted) continue;
      for (const note of track.notes) {
        noteCount++;
        pitchSum += note.pitch;
        velocitySum += note.velocity;
        if (note.pitch < minPitch) minPitch = note.pitch;
        if (note.pitch > maxPitch) maxPitch = note.pitch;
        pcBuf[note.pitch % 12] = 1;
      }
    }

    if (noteCount === 0) {
      // Default state when no notes
      this.targetParams.center = [0.0, 0.0];
      this.targetParams.zoom = 0.35;
      this.targetParams.maxIterations = 200;
      this.targetParams.colorCycles = 1.5;
    } else {
      // Average pitch -> Center Y
      const avgPitch = pitchSum / noteCount;
      const centerY = ((avgPitch - 64) / 64) * 1.5;

      // Pitch spread -> Center X
      const spread = maxPitch - minPitch;
      const centerX = -0.5 + (spread / 127) * 0.5;

      // Pitch class diversity -> Color cycles
      let pitchClassCount = 0;
      for (let i = 0; i < 12; i++) { if (pcBuf[i]) pitchClassCount++; }
      const colorCycles = 0.5 + pitchClassCount * 0.15;

      // Average velocity -> Max iterations
      const avgVelocity = velocitySum / noteCount;
      const maxIterations = Math.round(80 + (avgVelocity / 127) * 220);

      // Note density -> Zoom level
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

    // Auto-detect theme when no manual theme is set
    if (!this.manualTheme) {
      const instruments = composition.tracks.map(t => t.instrument);
      const tempo = composition.metadata.tempo;
      const autoTheme = getThemeForComposition(instruments, mode, tempo);
      if (autoTheme.id !== this.currentThemeId) {
        this.applyTheme(autoTheme.id);
      }
    }
  }

  updateBeat(beat: number) {
    this.beatPosition = beat;

    // Detect section transitions using the section contract: endBeat is exclusive
    const newSection = this.sections.find(s => beat >= s.startBeat && beat < s.endBeat) ?? null;
    if (newSection !== this.currentSection) {
      this.currentSection = newSection;
      if (newSection) {
        // Use faster lerp during section transitions for smooth crossfade
        this.lerpFactor = 0.05;

        // Trigger visual transition if defined on the section
        if (newSection.transitionIn) {
          this.transitionEngine.trigger(newSection.transitionIn);
        }

        // Apply section visual mode override
        if (newSection.visualMode) {
          this.visualizationMode = newSection.visualMode;
          this.applyModeDefaults(newSection.visualMode);
          if (this.sectionModeCallback) {
            this.sectionModeCallback(newSection.visualMode);
          }
        }

        // Apply section theme override
        if (newSection.visualTheme) {
          this.applyTheme(newSection.visualTheme);
        }
      } else {
        // Return to normal lerp when outside sections
        this.lerpFactor = 0.02;
      }
    }
  }

  applyAgentInfluence(influence: FractalInfluenceResult) {
    this.agentInfluence = influence;
  }

  applyAudioAnalysis(analysis: AudioAnalysis): void {
    this.audioAnalysis = analysis;
    const s = this.audioReactivityScale;

    // Bass → zoom pulse (fractal breathes with bass)
    this.audioZoomPulse = 1.0 + analysis.bass * 0.15 * s;

    // Mid energy → Julia C oscillation speed
    this.audioJuliaSpeed = 1.0 + analysis.mid * 2.0 * s;

    // High energy → color cycle speed (shimmer)
    this.audioColorSpeed = analysis.high * 0.02 * s;

    // Beat detection → sharp zoom kick (decays exponentially)
    if (analysis.isBeat) {
      this.beatKick = Math.max(this.beatKick, 0.20 * analysis.beatStrength * s);

      // Beat FX mode gating
      if (this.beatFxMode === 'shatter') {
        this.shatterAmount = Math.max(this.shatterAmount, analysis.beatStrength * 0.8 * s);
      } else if (this.beatFxMode === 'pulse') {
        this.beatPulseAmount = Math.max(this.beatPulseAmount, analysis.beatStrength * s);
      } else if (this.beatFxMode === 'ripple') {
        this.transitionEngine.trigger('ripple', 0.6);
      }
    }
  }

  /** Reset beat position and audio reactivity to idle state. */
  resetPlaybackState(): void {
    this.beatPosition = 0;
    this.currentSection = null;
    this.lerpFactor = 0.02;
    this.beatKick = 0;
    this.audioZoomPulse = 1.0;
    this.audioColorSpeed = 0;
    this.audioJuliaSpeed = 1.0;
    this.audioAnalysis = null;
    this.currentTension = 0;
    this.gravityStrength = 0;
    this.gravityTarget = 0;
    this.shatterAmount = 0;
    this.beatPulseAmount = 0;
    this.frozen = false;
    this.frozenParams = null;
    this.juliaCOverride = null;
  }

  getCurrentThemeId(): string {
    return this.currentThemeId;
  }

  tick(dt: number = 0.016): FractalParams {
    // ── B3: Freeze Frame — return frozen params if active ──
    if (this.frozen && this.frozenParams) {
      // Still update time for subtle shimmer even when frozen
      this.frozenParams.time += dt;
      // Still decay gravity/shatter/pulse while frozen
      this.gravityStrength = lerp(this.gravityStrength, this.gravityTarget, 0.05);
      this.shatterAmount *= 0.88;
      this.beatPulseAmount *= 0.90;
      // Still tick transitions
      this.transitionEngine.tick(dt);
      return this.frozenParams;
    }

    // Tick the transition engine and apply its state
    const transitionState = this.transitionEngine.tick(dt);

    // Use transition lerp override if active, otherwise normal lerpFactor
    // Theme lerp boost: temporarily use fast lerp (0.12) for user-initiated theme changes
    let baseLerp = this.lerpFactor;
    if (this.themeLerpBoost > 0) {
      baseLerp = 0.12;
      this.themeLerpBoost--;
    }
    const t = transitionState.lerpOverride !== null ? transitionState.lerpOverride : baseLerp;

    // Smooth interpolation toward target
    this.currentParams.center = [
      lerp(this.currentParams.center[0], this.targetParams.center[0], t),
      lerp(this.currentParams.center[1], this.targetParams.center[1], t),
    ];
    this.currentParams.zoom = lerp(this.currentParams.zoom, this.targetParams.zoom, t);

    // Camera path overrides center/zoom when active
    if (this.cameraPath) {
      const camResult = evaluateCameraPath(this.cameraPath, this.beatPosition);
      if (camResult) {
        this.currentParams.center = camResult.center;
        this.currentParams.zoom = camResult.zoom;

        // Apply audio modulation to camera if configured
        if (this.cameraPath.audioModulation && this.audioAnalysis) {
          const mod = this.cameraPath.audioModulation;

          // Bass sway: perpendicular offset from bass energy
          if (mod.bassSway > 0) {
            const bassOffset = this.audioAnalysis.bass * mod.bassSway * 0.1;
            this.currentParams.center[0] += bassOffset * Math.sin(this.beatPosition * 0.1);
            this.currentParams.center[1] += bassOffset * Math.cos(this.beatPosition * 0.1);
          }

          // Centroid drift: spectral centroid shifts center
          if (mod.centroidDrift > 0) {
            const drift = (this.audioAnalysis.spectralCentroid - 0.5) * mod.centroidDrift * 0.05;
            this.currentParams.center[0] += drift;
            this.currentParams.center[1] += drift * 0.7;
          }

          // Beat pulse zoom: zoom kick on detected beats
          if (mod.beatPulseZoom > 0 && this.audioAnalysis.isBeat) {
            this.beatKick = Math.max(this.beatKick, mod.beatPulseZoom * 0.1 * this.audioAnalysis.beatStrength);
          }
        }
      }
    }

    if (this.agentInfluence) {
      this.currentParams.zoom *= this.agentInfluence.zoomMultiplier;
    }
    // Audio-reactive zoom: bass breathing + beat kick
    this.currentParams.zoom *= this.audioZoomPulse * (1.0 + this.beatKick);
    this.beatKick *= 0.88; // Exponential decay (slower for visible punch)
    // RMS → iteration count boost (louder = more fractal detail), capped
    const rmsBoost = (this.audioAnalysis?.rms ?? 0) * 30;
    this.currentParams.maxIterations = Math.min(500, Math.round(
      lerp(this.currentParams.maxIterations, this.targetParams.maxIterations, t) + rmsBoost
    ));
    this.currentParams.colorShift = lerp(this.currentParams.colorShift, this.targetParams.colorShift, t);
    if (this.agentInfluence) {
      this.currentParams.colorShift += this.agentInfluence.colorShiftDelta;
    }
    // High-frequency shimmer from audio
    this.currentParams.colorShift += this.audioColorSpeed;
    // Spectral centroid modulates color shift
    if (this.audioAnalysis) {
      this.currentParams.colorShift += (this.audioAnalysis.spectralCentroid - 0.5) * 0.01;
    }
    // Wrap colorShift to prevent unbounded growth (palette uses fract() anyway)
    this.currentParams.colorShift = ((this.currentParams.colorShift % 1.0) + 1.0) % 1.0;
    this.currentParams.colorCycles = lerp(this.currentParams.colorCycles, this.targetParams.colorCycles, t);

    // Lerp palette + interior + glow colors (skip when already converged)
    if (!this.paletteConverged) {
      const EPSILON = 0.0005;
      let allConverged = true;

      if (this.currentParams.palette && this.targetParams.palette) {
        for (let i = 0; i < 6; i++) {
          for (let j = 0; j < 3; j++) {
            this.currentParams.palette[i][j] = lerp(
              this.currentParams.palette[i][j],
              this.targetParams.palette[i][j],
              t
            );
            if (Math.abs(this.currentParams.palette[i][j] - this.targetParams.palette[i][j]) > EPSILON) {
              allConverged = false;
            }
          }
        }
      }
      if (this.currentParams.interiorColor && this.targetParams.interiorColor) {
        for (let j = 0; j < 3; j++) {
          this.currentParams.interiorColor[j] = lerp(
            this.currentParams.interiorColor[j],
            this.targetParams.interiorColor[j],
            t
          );
          if (Math.abs(this.currentParams.interiorColor[j] - this.targetParams.interiorColor[j]) > EPSILON) {
            allConverged = false;
          }
        }
      }
      if (this.currentParams.glowColor && this.targetParams.glowColor) {
        for (let j = 0; j < 3; j++) {
          this.currentParams.glowColor[j] = lerp(
            this.currentParams.glowColor[j],
            this.targetParams.glowColor[j],
            t
          );
          if (Math.abs(this.currentParams.glowColor[j] - this.targetParams.glowColor[j]) > EPSILON) {
            allConverged = false;
          }
        }
      }

      if (allConverged) {
        this.paletteConverged = true;
      }
    }

    // Julia C parameter driven by beat, tempo, and visualization mode,
    // modulated by audio mid energy
    const tempoFactor = 0.03 * this.audioJuliaSpeed;
    switch (this.visualizationMode) {
      case 'julia':
      case 'mandelbrot':
        this.currentParams.juliaC = [
          0.7885 * Math.sin(this.beatPosition * tempoFactor),
          0.7885 * Math.cos(this.beatPosition * tempoFactor * 0.7),
        ];
        break;
      case 'domain-warp':
      case 'kaleidoscope':
        this.currentParams.juliaC = [
          0.3 + 0.2 * Math.sin(this.beatPosition * tempoFactor),
          0.3 + 0.2 * Math.cos(this.beatPosition * tempoFactor),
        ];
        break;
      case 'flow-field':
        this.currentParams.juliaC = [
          0.5 * Math.sin(this.beatPosition * tempoFactor * 0.3),
          0.5 * Math.cos(this.beatPosition * tempoFactor * 0.3),
        ];
        break;
      case 'voronoi':
        this.currentParams.juliaC = [
          Math.sin(this.beatPosition * tempoFactor * 0.5),
          Math.cos(this.beatPosition * tempoFactor * 0.5),
        ];
        break;
      case 'reaction-diffusion':
        // feed/kill rates for Gray-Scott model
        this.currentParams.juliaC = [
          0.04 + 0.02 * Math.sin(this.beatPosition * tempoFactor * 0.2),
          0.06 + 0.005 * Math.cos(this.beatPosition * tempoFactor * 0.15),
        ];
        break;
      case 'constellation':
        // Slow orbit rotation + star field drift
        this.currentParams.juliaC = [
          0.5 * Math.sin(this.beatPosition * tempoFactor * 0.2),
          0.5 * Math.cos(this.beatPosition * tempoFactor * 0.15),
        ];
        break;
      case 'eq-landscape':
        // Terrain modulation + ridge frequency
        this.currentParams.juliaC = [
          0.3 * Math.sin(this.beatPosition * tempoFactor * 0.3),
          0.3 * Math.cos(this.beatPosition * tempoFactor * 0.25),
        ];
        break;
    }

    // ── B1: Conductor Wand Override ────────────────────
    if (this.juliaCOverride) {
      // Map normalized pointer [0,1] to juliaC space [-1.5, 1.5]
      this.currentParams.juliaC = [
        this.juliaCOverride[0] * 3.0 - 1.5,
        this.juliaCOverride[1] * 3.0 - 1.5,
      ];
    }

    // Apply agent fractal influence
    if (this.agentInfluence) {
      this.currentParams.juliaC[0] += this.agentInfluence.juliaCDelta[0];
      this.currentParams.juliaC[1] += this.agentInfluence.juliaCDelta[1];
    }

    // Compute tension as energy gradient proxy
    // Rising energy = building tension, falling = resolving, high = high tension
    if (this.energyCurve.length >= 2) {
      const curEnergy = this.getEnergyFromCurve(this.beatPosition);
      const prevEnergy = this.getEnergyFromCurve(this.beatPosition - 2);
      if (curEnergy >= 0 && prevEnergy >= 0) {
        const gradient = curEnergy - prevEnergy; // positive = building
        this.currentTension = curEnergy * 0.5 + Math.max(0, gradient) * 2;
        this.currentTension = Math.min(1, Math.max(0, this.currentTension));
      }
    }

    // Tension widens juliaC orbit for more complex fractal geometry
    const tensionScale = 1.0 + this.currentTension * 0.3;
    this.currentParams.juliaC[0] *= tensionScale;
    this.currentParams.juliaC[1] *= tensionScale;

    // Pass audio data to shader uniforms (scaled by reactivity, clamped to 0-1)
    this.currentParams.audioBass = Math.min(1, (this.audioAnalysis?.bass ?? 0) * this.audioReactivityScale);
    this.currentParams.audioEnergy = Math.min(1, (this.audioAnalysis?.rms ?? 0) * this.audioReactivityScale);

    // Compute post-processing params from energy curve (preferred) or section energy
    const curveEnergy = this.getEnergyFromCurve(this.beatPosition);
    const energy = curveEnergy >= 0 ? curveEnergy : (this.currentSection?.energyLevel ?? 0.35);
    this.postParams.bloomIntensity = lerp(0.15, 0.6, energy);
    this.postParams.vignetteStrength = lerp(0.5, 0.3, energy);
    this.postParams.chromaticAmount = lerp(0.0, 0.006, energy);

    // Tension tightens vignette and increases chromatic aberration (clamped)
    this.postParams.vignetteStrength = Math.min(1, this.postParams.vignetteStrength + this.currentTension * 0.1);
    this.postParams.chromaticAmount = Math.min(0.01, this.postParams.chromaticAmount + this.currentTension * 0.002);

    // Apply transition state to post-params
    this.postParams.flashColor = transitionState.flashColor;
    this.postParams.flashIntensity = transitionState.flashIntensity;
    this.postParams.rippleCenter = transitionState.rippleCenter;
    this.postParams.rippleAmount = transitionState.rippleAmount;

    // Apply transition zoom multiplier
    this.currentParams.zoom *= transitionState.zoomMultiplier;

    // Low energy = dreamy trails, high energy = crisp
    this.postParams.trailAmount = energy < 0.3 ? lerp(0, 0.6, 1 - energy / 0.3) : 0;
    // Anamorphic streak scales with energy (cinematic light flares at high intensity)
    this.postParams.anamorphicStreak = energy > 0.5 ? lerp(0, 0.4, (energy - 0.5) * 2) : 0;

    // Apply manual post-process overrides (mood presets or individual sliders)
    if (this.postOverrides.bloomIntensity !== undefined)
      this.postParams.bloomIntensity = this.postOverrides.bloomIntensity;
    if (this.postOverrides.vignetteStrength !== undefined)
      this.postParams.vignetteStrength = this.postOverrides.vignetteStrength;
    if (this.postOverrides.chromaticAmount !== undefined)
      this.postParams.chromaticAmount = this.postOverrides.chromaticAmount;
    if (this.postOverrides.trailAmount !== undefined)
      this.postParams.trailAmount = this.postOverrides.trailAmount;
    if (this.postOverrides.anamorphicStreak !== undefined)
      this.postParams.anamorphicStreak = this.postOverrides.anamorphicStreak;

    // Section energy also modulates fractal params (additive to avoid stacking with audio zoom)
    if (this.currentSection) {
      const e = this.currentSection.energyLevel;
      // Higher energy = more zoom amplitude (additive, not multiplicative)
      this.currentParams.zoom += this.targetParams.zoom * (e * 0.15);
      // Higher energy = more color cycles (clamped)
      this.currentParams.colorCycles = Math.min(4.0, this.currentParams.colorCycles * lerp(1.0, 1.3, e));
      // Higher energy = more iterations (capped)
      this.currentParams.maxIterations = Math.min(500, Math.round(this.currentParams.maxIterations * lerp(1.0, 1.2, e)));
    }

    // ── A1: Gravity well decay (springs back over ~2s) ──
    this.gravityStrength = lerp(this.gravityStrength, this.gravityTarget, 0.05);

    // ── A2: Beat shatter exponential decay ────────────
    this.shatterAmount *= 0.88;
    // Beat pulse decay (slightly slower than shatter for visible glow)
    this.beatPulseAmount *= 0.90;

    this.currentParams.time += dt;

    return this.currentParams;
  }

}
