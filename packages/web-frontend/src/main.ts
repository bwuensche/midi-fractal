import { FractalRenderer } from './fractal/renderer';
import { FractalMapper } from './fractal/mapper';
import { StateManager } from './state';
import { AudioPlayer } from './audio/player';
import { AudioAnalyzer } from './audio/analyzer';
import { createControls } from './ui/controls';
import { AgentLayer } from './ui/agent-layer';
import { SanskritLayer } from './ui/sanskrit-layer';
import { MixerPanel } from './ui/mixer-panel';
import { ParticleSystem } from './particles/particle-system';
import { NoteEmitter } from './particles/note-emitter';
import { NowPlayingBar } from './ui/now-playing';
import { VisualPanel } from './ui/visual-panel';
import { Router } from './router';
import { EditorPage } from './editor/editor-page';
import type { VisualizationType } from './types';

const VIZ_MODES: VisualizationType[] = [
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
];

function main() {
  // 1. Initialize WebGL renderer
  const canvas = document.getElementById('fractal-canvas') as HTMLCanvasElement;
  const renderer = new FractalRenderer(canvas);

  // 2. Create state manager (WebSocket client)
  const state = new StateManager();

  // 3. Create audio player and analyzer
  const player = new AudioPlayer();
  const analyzer = new AudioAnalyzer();

  // 4. Create fractal mapper
  const mapper = new FractalMapper();

  // 4b. Create agent layer for visual performers
  const agentLayer = new AgentLayer();

  // 4c. Create beat-reactive Sanskrit text layer
  const sanskritLayer = new SanskritLayer();

  // 4d. Create track mixer panel
  const mixerPanel = new MixerPanel();

  // 4e. Create now playing bar
  const nowPlayingEl = document.getElementById('now-playing')!;
  const nowPlaying = new NowPlayingBar(nowPlayingEl);

  // 4g. Create visual controls panel (viewer slide-out)
  const visualPanel = new VisualPanel();

  // 4f. Create GPU particle system and note emitter
  const particleSystem = new ParticleSystem(renderer.getGL());
  const noteEmitter = new NoteEmitter();
  try {
    particleSystem.init();
  } catch (err) {
    console.warn('[main] Particle system init failed (will continue without particles):', err);
  }

  // Wire visual panel callbacks
  visualPanel.onThemeChange((themeId) => {
    mapper.setTheme(themeId);
    sanskritLayer.setTheme(themeId);
    state.send({ type: 'set_theme', themeId });
    if (!playing) renderIdleFrame();
  });
  visualPanel.onModeChange((mode) => {
    renderer.setMode(mode);
    mapper.setVisualizationMode(mode);
    controls.updateMode(mode);
    state.send({ type: 'set_visualization_mode', mode });
    if (!playing) renderIdleFrame();
  });
  visualPanel.onMoodPresetChange((preset) => {
    mapper.setMoodPreset(preset);
    if (!playing) renderIdleFrame();
  });
  visualPanel.onReactivityChange((value) => {
    mapper.setAudioReactivityScale(value);
  });

  // ── Router & Editor ──────────────────────────────────────
  const router = new Router();
  const viewerPage = document.getElementById('viewer-page')!;
  const editorPageEl = document.getElementById('editor-page')!;

  // Lazily build editor page on first visit
  let editorPage: EditorPage | null = null;

  function switchPage(route: 'viewer' | 'editor') {
    if (route === 'editor') {
      // Build editor on first visit
      if (!editorPage) {
        editorPage = new EditorPage(editorPageEl, state, router);
        editorPage.build();
        editorPage.setCallbacks({
          onPlayPause() {
            if (playing) {
              player.pause();
              playing = false;
              stopRenderLoop();
            } else {
              player.play();
              playing = true;
              startRenderLoop();
            }
            controls.updatePlayButton(playing);
            nowPlaying.setPlaying(playing);
          },
          onStop() {
            player.stop();
            playing = false;
            stopRenderLoop();
            controls.updatePlayButton(false);
            nowPlaying.setPlaying(false);
            nowPlaying.updateProgress(1);
            resetVisuals();
            renderIdleFrame();
          },
          onSave(name) {
            state.send({ type: 'save_composition', name });
          },
          isPlaying() {
            return playing;
          },
          onSoloChange(soloIds) {
            currentSoloIds = soloIds;
            const comp = state.getComposition();
            if (comp) {
              const allTrackIds = comp.tracks.map(t => t.id);
              const mutedTrackIds = new Set(comp.tracks.filter(t => t.muted).map(t => t.id));
              player.setSoloTracks(soloIds, allTrackIds, mutedTrackIds);
            }
          },
          onLoopChange(start, end) {
            player.setLoop(start, end);
          },
        });
      }

      // Set visual deps after build
      editorPage.setVisualDeps({
        mapper,
        particleSystem,
        onRenderIdle: () => { if (!playing) renderIdleFrame(); },
      });

      viewerPage.style.display = 'none';
      editorPageEl.style.display = 'flex';

      // Move canvas into editor's right panel (preview tab content)
      const previewPanel = editorPage.getRightPanel();
      previewPanel.appendChild(canvas);

      // Wire tab changes to resize the WebGL canvas when preview becomes visible
      editorPage.onTabChange((tabId) => {
        if (tabId === 'preview') {
          requestAnimationFrame(() => renderer.resize());
        }
      });

      renderer.resize();
    } else {
      editorPageEl.style.display = 'none';
      viewerPage.style.display = '';

      // Move canvas back to viewer
      viewerPage.insertBefore(canvas, viewerPage.firstChild);
      renderer.resize();
    }
  }

  router.onChange((route) => switchPage(route));

  // Apply initial route
  if (router.getRoute() === 'editor') {
    switchPage('editor');
  }

  // Helper: reset all visual subsystems to idle after stop
  function resetVisuals() {
    mapper.resetPlaybackState();
    mapper.updateBeat(1);
    agentLayer.deactivateAll();
    sanskritLayer.updateBeat(1);
    editorPage?.updatePlayhead(1);
  }

  const SILENT_ANALYSIS: import('./audio/analyzer').AudioAnalysis = {
    bass: 0, mid: 0, high: 0, rms: 0, peak: 0, isBeat: false, beatStrength: 0, spectralCentroid: 0,
    bands: [0, 0, 0, 0, 0, 0, 0, 0], bandOnsets: [false, false, false, false, false, false, false, false],
    spectralFlatness: 0, spectralRolloff: 0, spectralFlux: 0,
  };

  // 5. Wire state updates -> mapper -> renderer
  let playing = false;
  let currentSoloIds = new Set<string>();

  state.onStateUpdate((composition) => {
    mapper.updateFromComposition(composition);
    // Pass sections to mapper
    if (composition.sections) {
      mapper.updateSections(composition.sections);
    }
    // Extract camera path from composition (may not arrive via dedicated message)
    if (composition.cameraPath) {
      mapper.setCameraPath(composition.cameraPath);
    }
    // Extract layer setup from composition
    if (composition.layerSetup) {
      renderer.updateLayerSetup({
        layer0Mode: composition.layerSetup.layers[0].mode,
        layer1Mode: composition.layerSetup.layers[1].mode,
        layer1Opacity: composition.layerSetup.layers[1].opacity,
        blendMode: composition.layerSetup.layers[1].blendMode,
      });
    }
    try {
      player.scheduleComposition(composition);
      // Re-apply solo state after reschedule (scheduleComposition rebuilds effects)
      if (currentSoloIds.size > 0) {
        const allTrackIds = composition.tracks.map(t => t.id);
        const mutedTrackIds = new Set(composition.tracks.filter(t => t.muted).map(t => t.id));
        player.setSoloTracks(currentSoloIds, allTrackIds, mutedTrackIds);
      }
    } catch (err) {
      console.warn('[main] scheduleComposition error (will retry on play):', err);
    }
    agentLayer.updateComposition(composition);
    sanskritLayer.updateComposition(composition);
    mixerPanel.updateComposition(composition);
    noteEmitter.updateTracks(composition.tracks);
    nowPlaying.setComposition(composition);
    // Sync auto-detected theme to text layer
    sanskritLayer.setTheme(mapper.getCurrentThemeId());
    if (!playing) {
      renderIdleFrame();
    }
  });

  state.onAgentVisualsUpdate((visuals) => {
    agentLayer.updateVisuals(visuals);
  });

  state.onThemeUpdate((themeId) => {
    mapper.setTheme(themeId);
    sanskritLayer.setTheme(themeId);
    visualPanel.updateTheme(themeId);
    editorPage?.updateTheme(themeId);
    if (!playing) {
      renderIdleFrame();
    }
  });

  state.onVisualizationModeUpdate((mode) => {
    renderer.setMode(mode);
    mapper.setVisualizationMode(mode);
    controls.updateMode(mode);
    visualPanel.updateMode(mode);
    editorPage?.updateMode(mode);
    if (!playing) {
      renderIdleFrame();
    }
  });

  state.onBlueprintUpdate((blueprint) => {
    mapper.updateEnergyCurve(blueprint.energyCurve);
    if (blueprint.visualNarrative.length > 0) {
      // Sections are auto-generated server-side and come via state_update
      // but we wire the energy curve directly for smooth interpolation
    }
  });

  state.onCameraPathUpdate((cameraPath) => {
    mapper.setCameraPath(cameraPath);
    if (!playing) {
      renderIdleFrame();
    }
  });

  state.onLayerSetupUpdate((layerSetup) => {
    if (layerSetup) {
      renderer.updateLayerSetup({
        layer0Mode: layerSetup.layers[0].mode,
        layer1Mode: layerSetup.layers[1].mode,
        layer1Opacity: layerSetup.layers[1].opacity,
        blendMode: layerSetup.layers[1].blendMode,
      });
    } else {
      renderer.updateLayerSetup(null);
    }
    if (!playing) {
      renderIdleFrame();
    }
  });

  // Wire transition trigger messages -> mapper transition engine
  state.onTransitionTrigger((transitionType, duration) => {
    mapper.triggerTransition(transitionType, duration);
    if (!playing) {
      renderIdleFrame();
    }
  });

  // Wire section-driven mode changes to renderer and controls
  mapper.onSectionModeChange((mode) => {
    renderer.setMode(mode);
    controls.updateMode(mode);
    visualPanel.updateMode(mode);
    editorPage?.updateMode(mode);
    if (!playing) {
      renderIdleFrame();
    }
  });

  // 6. Wire playback commands -> audio player
  state.onPlaybackCommand((command) => {
    switch (command) {
      case 'play':
        player.play();
        playing = true;
        startRenderLoop();
        controls.updatePlayButton(true);
        nowPlaying.setPlaying(true);
        editorPage?.updatePlayState(true);
        break;
      case 'pause':
        player.pause();
        playing = false;
        stopRenderLoop();
        controls.updatePlayButton(false);
        nowPlaying.setPlaying(false);
        editorPage?.updatePlayState(false);
        break;
      case 'stop':
        player.stop();
        playing = false;
        stopRenderLoop();
        controls.updatePlayButton(false);
        nowPlaying.setPlaying(false);
        nowPlaying.updateProgress(1);
        editorPage?.updatePlayState(false);
        resetVisuals();
        renderIdleFrame();
        break;
    }
  });

  // 7. Wire audio beat position -> mapper
  player.onBeat((beat) => {
    mapper.updateBeat(beat);
    agentLayer.updateBeat(beat);
    sanskritLayer.updateBeat(beat);
  });

  // 7b. Wire note events -> particle emitter
  player.onNote((note) => {
    noteEmitter.emitNote(note);
  });

  // 8. Start render loop with mapper tick (runs only while actively playing)
  let lastTime = 0;
  let currentAnalysis: import('./audio/analyzer').AudioAnalysis = {
    bass: 0, mid: 0, high: 0, rms: 0, peak: 0, isBeat: false, beatStrength: 0, spectralCentroid: 0,
    bands: [0, 0, 0, 0, 0, 0, 0, 0], bandOnsets: [false, false, false, false, false, false, false, false],
    spectralFlatness: 0, spectralRolloff: 0, spectralFlux: 0,
  };
  let currentDt = 0.016;
  let currentTime = 0;
  let renderRafId: number | null = null;

  // Register particle rendering callback to inject between fractal and post-process
  renderer.setBeforePostProcess(() => {
    // Drain pending spawns from note emitter
    const spawns = noteEmitter.drainSpawns();
    if (spawns.length > 0) {
      particleSystem.spawn(spawns);
    }

    // Run particle simulation
    particleSystem.simulate(
      currentDt,
      currentTime,
      currentAnalysis.bass,
      currentAnalysis.rms,
      currentAnalysis.mid,
      currentAnalysis.bands,
    );

    // Render particles into postFBO with additive blending
    particleSystem.render(
      renderer.getPostFBO(),
      canvas.width,
      canvas.height,
      currentTime,
      [1.0, 1.0, 1.0],
    );
  });

  function runVisualFrame(dt: number, analyzeAudio: boolean) {
    currentDt = dt;
    currentTime += currentDt;

    const analysis = analyzeAudio ? analyzer.analyze() : SILENT_ANALYSIS;
    currentAnalysis = analysis;
    mapper.applyAudioAnalysis(analysis);
    agentLayer.applyAudioAnalysis(analysis);

    const influence = agentLayer.tick();
    mapper.applyAgentInfluence(influence);
    const params = mapper.tick(currentDt);
    sanskritLayer.tick(params.colorShift);
    renderer.updateUniforms(params);
    renderer.updatePostParams(mapper.getPostParams());
    renderer.render();

    // Update now-playing progress and editor playhead from transport position
    if (playing) {
      const currentBeat = player.getCurrentBeat();
      nowPlaying.updateProgress(currentBeat);
      editorPage?.updatePlayhead(currentBeat);
    }
  }

  function renderIdleFrame() {
    runVisualFrame(0.016, false);
  }

  function startRenderLoop() {
    if (renderRafId !== null) return;
    lastTime = 0;
    const renderLoop = (timestamp: number) => {
      if (!playing) {
        renderRafId = null;
        lastTime = 0;
        return;
      }
      const dt = lastTime === 0 ? 0.016 : Math.min((timestamp - lastTime) / 1000, 0.1);
      lastTime = timestamp;
      runVisualFrame(dt, true);
      renderRafId = requestAnimationFrame(renderLoop);
    };
    renderRafId = requestAnimationFrame(renderLoop);
  }

  function stopRenderLoop() {
    if (renderRafId !== null) {
      cancelAnimationFrame(renderRafId);
      renderRafId = null;
    }
    lastTime = 0;
  }

  // Render initial still frame before playback starts.
  renderIdleFrame();

  // Wire seek from now-playing bar
  nowPlaying.onSeek((beat) => {
    player.seekToBeat(beat);
    mapper.updateBeat(beat);
    agentLayer.updateBeat(beat);
    sanskritLayer.updateBeat(beat);
    editorPage?.updatePlayhead(beat);
    if (!playing) {
      renderIdleFrame();
    }
  });

  // 9. Set up controls UI
  const controlsEl = document.getElementById('controls')!;
  const controls = createControls(controlsEl, {
    onPlayPause() {
      if (playing) {
        player.pause();
        playing = false;
        stopRenderLoop();
        nowPlaying.setPlaying(false);
      } else {
        player.play();
        playing = true;
        startRenderLoop();
        nowPlaying.setPlaying(true);
      }
      editorPage?.updatePlayState(playing);
    },
    onStop() {
      player.stop();
      playing = false;
      stopRenderLoop();
      nowPlaying.setPlaying(false);
      nowPlaying.updateProgress(1);
      editorPage?.updatePlayState(false);
      resetVisuals();
      renderIdleFrame();
    },
    onCycleMode() {
      const current = renderer.getMode();
      const idx = VIZ_MODES.indexOf(current);
      const next = VIZ_MODES[(idx + 1) % VIZ_MODES.length];
      renderer.setMode(next);
      mapper.setVisualizationMode(next);
      visualPanel.updateMode(next);
      if (!playing) {
        renderIdleFrame();
      }
    },
    getCurrentMode() {
      return renderer.getMode();
    },
    isPlaying() {
      return playing;
    },
    onSave(name) { state.send({ type: 'save_composition', name }); },
    onLoad(name) { state.send({ type: 'load_composition', name }); },
    onDelete(name) { state.send({ type: 'delete_composition', name }); },
    onListCompositions() { state.send({ type: 'list_compositions' }); },
    onEditorOpen() {
      router.navigate('editor');
    },
  });

  // Composition library list updates
  state.onCompositionList((list) => controls.updateCompositionList(list));

  // Connection status
  state.onConnectionChange((connected) => {
    controls.setConnected(connected);
  });

  // 10. Wire mixer panel callbacks -> WebSocket commands
  mixerPanel.onMuteChange((trackId, muted) => {
    state.send({ type: 'mute_track', trackId, muted });
  });
  mixerPanel.onVolumeChange((trackId, volume) => {
    state.send({ type: 'set_track_volume', trackId, volume });
  });
}

main();
