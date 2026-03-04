import * as Tone from 'tone';
import { FractalRenderer } from './fractal/renderer';
import { FractalMapper } from './fractal/mapper';
import { StateManager } from './state';
import { AudioPlayer } from './audio/player';
import { AudioAnalyzer } from './audio/analyzer';
import { AgentLayer } from './ui/agent-layer';
import { SanskritLayer } from './ui/sanskrit-layer';
import { MixerPanel } from './ui/mixer-panel';
import { ParticleSystem } from './particles/particle-system';
import { NoteEmitter } from './particles/note-emitter';
import { NowPlayingBar } from './ui/now-playing';
import { VisualPanel } from './ui/visual-panel';
import { MoodConductor } from './ui/mood-conductor';
import { Router } from './router';
import { WordRain } from './ui/word-rain';
import { Theremin } from './ui/theremin';
import { BeatStomp } from './ui/beat-stomp';
import { RemixModal } from './ui/remix-modal';
import { MomentCapture } from './ui/moment-capture';
import { PerfMonitor } from './ui/perf-monitor';
import type { AudioAnalysis } from './audio/analyzer';
import type { AppContext, PlaybackState } from './wiring/app-context';
import { wireControls } from './wiring/control-wiring';
import { wireVisuals } from './wiring/visual-wiring';
import { wireAudio } from './wiring/audio-wiring';
import { wireRoutes } from './wiring/route-wiring';
import { wireHelp } from './ui/help/help-wiring';

const SILENT_ANALYSIS: AudioAnalysis = {
  bass: 0, mid: 0, high: 0, rms: 0, peak: 0, isBeat: false, beatStrength: 0, spectralCentroid: 0,
  bands: [0, 0, 0, 0, 0, 0, 0, 0], bandOnsets: [false, false, false, false, false, false, false, false],
  spectralFlatness: 0, spectralRolloff: 0, spectralFlux: 0,
};

function main() {
  // ── Instantiate subsystems ──────────────────────────────
  const canvas = document.getElementById('fractal-canvas') as HTMLCanvasElement;
  const renderer = new FractalRenderer(canvas);
  const state = new StateManager();
  const player = new AudioPlayer();
  const analyzer = new AudioAnalyzer();
  const mapper = new FractalMapper();
  const agentLayer = new AgentLayer();
  const sanskritLayer = new SanskritLayer();
  const mixerPanel = new MixerPanel();
  const nowPlaying = new NowPlayingBar(document.getElementById('now-playing')!);
  const visualPanel = new VisualPanel();
  const moodConductor = new MoodConductor();
  const wordRain = new WordRain();
  const theremin = new Theremin();
  theremin.setCanvas(canvas);
  const beatStomp = new BeatStomp();
  const remixModal = new RemixModal();
  const perfMonitor = new PerfMonitor();
  const momentCapture = new MomentCapture();
  momentCapture.setCanvas(canvas);
  const router = new Router();

  const particleSystem = new ParticleSystem(renderer.getGL());
  const noteEmitter = new NoteEmitter();
  try { particleSystem.init(); } catch (err) {
    console.warn('[main] Particle system init failed (will continue without particles):', err);
  }

  // Reinitialize particle system after WebGL context loss recovery
  renderer.setOnContextRestored(() => {
    try {
      particleSystem.destroy();
      particleSystem.init();
    } catch (err) {
      console.warn('[main] Particle system reinit after context restore failed:', err);
    }
  });

  // ── Shared playback state ─────────────────────────────
  const playback: PlaybackState = {
    playing: false,
    currentSoloIds: new Set<string>(),
    currentAnalysis: { ...SILENT_ANALYSIS },
    currentDt: 0.016,
    currentTime: 0,
  };

  // ── Render loop ────────────────────────────────────────
  let lastTime = 0;
  let renderRafId: number | null = null;

  renderer.setBeforePostProcess(() => {
    const spawns = noteEmitter.drainSpawns();
    if (spawns.length > 0) particleSystem.spawn(spawns);
    particleSystem.simulate(
      playback.currentDt, playback.currentTime,
      playback.currentAnalysis.bass, playback.currentAnalysis.rms,
      playback.currentAnalysis.mid, playback.currentAnalysis.bands,
      renderer.getPostFBO(), [0, 0, canvas.width, canvas.height],
    );
    particleSystem.render(
      renderer.getPostFBO(), canvas.width, canvas.height,
      playback.currentTime, [1.0, 1.0, 1.0],
    );
  });

  let lastRenderError: string | null = null;
  let renderErrorCount = 0;

  function runVisualFrame(dt: number, analyzeAudio: boolean) {
    perfMonitor.beginFrame();
    try {
      playback.currentDt = dt;
      playback.currentTime += dt;
      const analysis = analyzeAudio ? analyzer.analyze() : SILENT_ANALYSIS;
      playback.currentAnalysis = analysis;
      mapper.applyAudioAnalysis(analysis);
      agentLayer.applyAudioAnalysis(analysis);
      const influence = agentLayer.tick();
      mapper.applyAgentInfluence(influence);
      const params = mapper.tick(dt);
      sanskritLayer.tick(params.colorShift);
      renderer.updateUniforms(params);
      renderer.updatePostParams(mapper.getPostParams());
      renderer.render();
      // Successful frame — reset error tracking
      if (lastRenderError) {
        lastRenderError = null;
        renderErrorCount = 0;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg !== lastRenderError) {
        console.error('[runVisualFrame] Render error:', msg);
        lastRenderError = msg;
        renderErrorCount = 1;
      } else {
        renderErrorCount++;
        if (renderErrorCount % 60 === 0) {
          console.warn(`[runVisualFrame] Recurring error (${renderErrorCount}x): ${msg}`);
        }
      }
    }
    try { perfMonitor.endFrame(); } catch { /* perf monitor must not break loop */ }
    if (playback.playing) {
      const currentBeat = player.getCurrentBeat();
      nowPlaying.updateProgress(currentBeat);
      ctx.editorPage?.updatePlayhead(currentBeat);
    }
  }

  function renderIdleFrame() { runVisualFrame(0.016, false); }

  function startRenderLoop() {
    if (renderRafId !== null) return;
    lastTime = 0;
    const loop = (timestamp: number) => {
      if (!playback.playing) { renderRafId = null; lastTime = 0; return; }
      const dt = lastTime === 0 ? 0.016 : Math.min((timestamp - lastTime) / 1000, 0.1);
      lastTime = timestamp;
      runVisualFrame(dt, true);
      renderRafId = requestAnimationFrame(loop);
    };
    renderRafId = requestAnimationFrame(loop);
  }

  function stopRenderLoop() {
    if (renderRafId !== null) { cancelAnimationFrame(renderRafId); renderRafId = null; }
    lastTime = 0;
  }

  function resetVisuals() {
    mapper.resetPlaybackState();
    mapper.updateBeat(1);
    agentLayer.deactivateAll();
    sanskritLayer.updateBeat(1);
    ctx.editorPage?.updatePlayhead(1);
  }

  // ── Build app context ──────────────────────────────────
  const ctx: AppContext = {
    canvas, renderer, state, player, analyzer, mapper,
    agentLayer, sanskritLayer, mixerPanel, nowPlaying, visualPanel,
    moodConductor, wordRain, theremin, beatStomp, remixModal, momentCapture,
    particleSystem, noteEmitter, perfMonitor, router, playback,
    editorPage: null, playgroundPage: null, galleryPage: null,
    controls: null as any, // set by wireControls
    helpSystem: null,
    renderIdleFrame, startRenderLoop, stopRenderLoop, resetVisuals,
    cleanupFns: [],
  };

  // ── Mood conductor callbacks ───────────────────────────
  moodConductor.setCallbacks({
    onTempoChange(bpm) { Tone.getTransport().bpm.rampTo(bpm, 0.5); },
    onParticleIntensity(intensity) { particleSystem.setIntensity(intensity); },
    onReactivity(value) { mapper.setAudioReactivityScale(value); },
    onPostOverrides(overrides) {
      for (const [key, val] of Object.entries(overrides)) mapper.setPostProcessOverride(key as keyof import('./fractal/mapper').PostProcessOverrides, val);
      if (!playback.playing) renderIdleFrame();
    },
  });

  // ── Wire all subsystems ────────────────────────────────
  ctx.cleanupFns = [
    wireControls(ctx),  // must be first (creates ctx.controls)
    wireVisuals(ctx),
    wireAudio(ctx),
    wireRoutes(ctx),
    wireHelp(ctx),
  ];

  // Invoke cleanup functions on page unload
  const handleBeforeUnload = () => {
    for (const fn of ctx.cleanupFns) fn();
    particleSystem.destroy();
    analyzer.dispose();
    player.destroy();
    state.destroy();
    router.destroy();
    theremin.destroy();
    momentCapture.destroy();
    wordRain.destroy();
    beatStomp.destroy();
    visualPanel.destroy();
    mixerPanel.destroy();
  };
  window.addEventListener('beforeunload', handleBeforeUnload);

  // Initial still frame
  renderIdleFrame();
}

main();
