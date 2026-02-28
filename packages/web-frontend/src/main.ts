import { FractalRenderer } from './fractal/renderer';
import { FractalMapper } from './fractal/mapper';
import { StateManager } from './state';
import { AudioPlayer } from './audio/player';
import { AudioAnalyzer } from './audio/analyzer';
import { createControls } from './ui/controls';
import { AgentLayer } from './ui/agent-layer';
import { SanskritLayer } from './ui/sanskrit-layer';
import { MixerPanel } from './ui/mixer-panel';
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

  // 5. Wire state updates -> mapper -> renderer
  let playing = false;

  state.onStateUpdate((composition) => {
    mapper.updateFromComposition(composition);
    // Pass sections to mapper
    if (composition.sections) {
      mapper.updateSections(composition.sections);
    }
    try {
      player.scheduleComposition(composition);
    } catch (err) {
      console.warn('[main] scheduleComposition error (will retry on play):', err);
    }
    agentLayer.updateComposition(composition);
    sanskritLayer.updateComposition(composition);
    mixerPanel.updateComposition(composition);
    // Sync auto-detected theme to text layer
    sanskritLayer.setTheme(mapper.getCurrentThemeId());
  });

  state.onAgentVisualsUpdate((visuals) => {
    agentLayer.updateVisuals(visuals);
  });

  state.onThemeUpdate((themeId) => {
    mapper.setTheme(themeId);
    sanskritLayer.setTheme(themeId);
  });

  state.onVisualizationModeUpdate((mode) => {
    renderer.setMode(mode);
    mapper.setVisualizationMode(mode);
    controls.updateMode(mode);
  });

  state.onBlueprintUpdate((blueprint) => {
    mapper.updateEnergyCurve(blueprint.energyCurve);
    if (blueprint.visualNarrative.length > 0) {
      // Sections are auto-generated server-side and come via state_update
      // but we wire the energy curve directly for smooth interpolation
    }
  });

  // Wire section-driven mode changes to renderer and controls
  mapper.onSectionModeChange((mode) => {
    renderer.setMode(mode);
    controls.updateMode(mode);
  });

  // 6. Wire playback commands -> audio player
  state.onPlaybackCommand((command) => {
    switch (command) {
      case 'play':
        player.play();
        playing = true;
        controls.updatePlayButton(true);
        break;
      case 'pause':
        player.pause();
        playing = false;
        controls.updatePlayButton(false);
        break;
      case 'stop':
        player.stop();
        playing = false;
        controls.updatePlayButton(false);
        break;
    }
  });

  // 7. Wire audio beat position -> mapper
  player.onBeat((beat) => {
    mapper.updateBeat(beat);
    agentLayer.updateBeat(beat);
    sanskritLayer.updateBeat(beat);
  });

  // 8. Start render loop with mapper tick (single RAF loop)
  let lastTime = 0;
  function renderLoop(timestamp: number) {
    const dt = lastTime === 0 ? 0.016 : Math.min((timestamp - lastTime) / 1000, 0.1);
    lastTime = timestamp;

    // Analyze audio and feed into visuals
    const analysis = analyzer.analyze();
    mapper.applyAudioAnalysis(analysis);
    agentLayer.applyAudioAnalysis(analysis);

    const influence = agentLayer.tick();
    mapper.applyAgentInfluence(influence);
    const params = mapper.tick(dt);
    sanskritLayer.tick(params.colorShift);
    renderer.updateUniforms(params);
    renderer.updatePostParams(mapper.getPostParams());
    renderer.render();
    requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);

  // 9. Set up controls UI
  const controlsEl = document.getElementById('controls')!;
  const controls = createControls(controlsEl, {
    onPlayPause() {
      if (playing) {
        player.pause();
        playing = false;
      } else {
        player.play();
        playing = true;
      }
    },
    onStop() {
      player.stop();
      playing = false;
    },
    onCycleMode() {
      const current = renderer.getMode();
      const idx = VIZ_MODES.indexOf(current);
      const next = VIZ_MODES[(idx + 1) % VIZ_MODES.length];
      renderer.setMode(next);
      mapper.setVisualizationMode(next);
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
