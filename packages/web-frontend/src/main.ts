import { FractalRenderer } from './fractal/renderer';
import { FractalMapper } from './fractal/mapper';
import { StateManager } from './state';
import { AudioPlayer } from './audio/player';
import { createControls } from './ui/controls';
import { AgentLayer } from './ui/agent-layer';

function main() {
  // 1. Initialize WebGL renderer
  const canvas = document.getElementById('fractal-canvas') as HTMLCanvasElement;
  const renderer = new FractalRenderer(canvas);

  // 2. Create state manager (WebSocket client)
  const state = new StateManager();

  // 3. Create audio player
  const player = new AudioPlayer();

  // 4. Create fractal mapper
  const mapper = new FractalMapper();

  // 4b. Create agent layer for visual performers
  const agentLayer = new AgentLayer();

  // 5. Wire state updates -> mapper -> renderer
  let playing = false;

  state.onStateUpdate((composition) => {
    mapper.updateFromComposition(composition);
    player.scheduleComposition(composition);
    agentLayer.updateComposition(composition);
  });

  state.onAgentVisualsUpdate((visuals) => {
    agentLayer.updateVisuals(visuals);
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
  });

  // 8. Start render loop with mapper tick
  function renderLoop() {
    const influence = agentLayer.tick();
    mapper.applyAgentInfluence(influence);
    const params = mapper.tick();
    renderer.updateUniforms(params);
    requestAnimationFrame(renderLoop);
  }
  renderer.startLoop();
  renderLoop();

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
    onToggleMode() {
      const current = renderer.getMode();
      renderer.setMode(current === 'mandelbrot' ? 'julia' : 'mandelbrot');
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
}

main();
