import type { FractalRenderer } from '../fractal/renderer';
import type { FractalMapper } from '../fractal/mapper';
import type { StateManager } from '../state';
import type { AudioPlayer } from '../audio/player';
import type { AudioAnalyzer } from '../audio/analyzer';
import type { AgentLayer } from '../ui/agent-layer';
import type { SanskritLayer } from '../ui/sanskrit-layer';
import type { MixerPanel } from '../ui/mixer-panel';
import type { NowPlayingBar } from '../ui/now-playing';
import type { VisualPanel } from '../ui/visual-panel';
import type { MoodConductor } from '../ui/mood-conductor';
import type { WordRain } from '../ui/word-rain';
import type { Theremin } from '../ui/theremin';
import type { BeatStomp } from '../ui/beat-stomp';
import type { RemixModal } from '../ui/remix-modal';
import type { MomentCapture } from '../ui/moment-capture';
import type { ParticleSystem } from '../particles/particle-system';
import type { NoteEmitter } from '../particles/note-emitter';
import type { PerfMonitor } from '../ui/perf-monitor';
import type { Router } from '../router';
import type { EditorPage } from '../editor/editor-page';
import type { AudioAnalysis } from '../audio/analyzer';
import type { VisualizationType } from '../types';
import type { HelpSystem } from '../ui/help/help-wiring';

export const VIZ_MODES: VisualizationType[] = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
];

/** Shared mutable playback state */
export interface PlaybackState {
  playing: boolean;
  currentSoloIds: Set<string>;
  currentAnalysis: AudioAnalysis;
  currentDt: number;
  currentTime: number;
}

/** All subsystem instances, created in main.ts */
export interface AppContext {
  canvas: HTMLCanvasElement;
  renderer: FractalRenderer;
  state: StateManager;
  player: AudioPlayer;
  analyzer: AudioAnalyzer;
  mapper: FractalMapper;
  agentLayer: AgentLayer;
  sanskritLayer: SanskritLayer;
  mixerPanel: MixerPanel;
  nowPlaying: NowPlayingBar;
  visualPanel: VisualPanel;
  moodConductor: MoodConductor;
  wordRain: WordRain;
  theremin: Theremin;
  beatStomp: BeatStomp;
  remixModal: RemixModal;
  momentCapture: MomentCapture;
  particleSystem: ParticleSystem;
  noteEmitter: NoteEmitter;
  perfMonitor: PerfMonitor;
  router: Router;
  playback: PlaybackState;
  // Mutable editor/playground/gallery page refs (set lazily)
  editorPage: EditorPage | null;
  playgroundPage: import('../playground/playground-page').PlaygroundPage | null;
  galleryPage: import('../gallery/gallery-page').GalleryPage | null;
  // Controls API (set after createControls)
  controls: {
    setConnected: (connected: boolean) => void;
    updatePlayButton: (playing: boolean) => void;
    updateCompositionList: (list: import('../types').SavedCompositionInfo[]) => void;
    updateMode: (mode: VisualizationType) => void;
    getGroup?: (name: string) => HTMLDivElement | undefined;
  };
  // Render loop functions (set after creation)
  renderIdleFrame: () => void;
  startRenderLoop: () => void;
  stopRenderLoop: () => void;
  resetVisuals: () => void;
  // Help system (set by wireHelp)
  helpSystem: HelpSystem | null;
  // Wiring cleanup functions (set after wiring)
  cleanupFns: (() => void)[];
}
