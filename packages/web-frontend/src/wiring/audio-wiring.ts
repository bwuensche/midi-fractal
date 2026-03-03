import type { AppContext } from './app-context';

/** Wire audio beat/note events and playback commands from WebSocket */
export function wireAudio(ctx: AppContext): () => void {
  const { state, player, mapper, agentLayer, sanskritLayer, wordRain,
          noteEmitter, nowPlaying, theremin, controls, playback } = ctx;

  // Playback commands from MCP server
  const cleanupPlayback = state.onPlaybackCommand((command) => {
    switch (command) {
      case 'play':
        player.play();
        playback.playing = true;
        ctx.startRenderLoop();
        controls.updatePlayButton(true);
        nowPlaying.setPlaying(true);
        ctx.editorPage?.updatePlayState(true);
        ctx.playgroundPage?.updatePlayState(true);
        break;
      case 'pause':
        player.pause();
        playback.playing = false;
        ctx.stopRenderLoop();
        controls.updatePlayButton(false);
        nowPlaying.setPlaying(false);
        ctx.editorPage?.updatePlayState(false);
        ctx.playgroundPage?.updatePlayState(false);
        break;
      case 'stop':
        player.stop();
        playback.playing = false;
        ctx.stopRenderLoop();
        controls.updatePlayButton(false);
        nowPlaying.setPlaying(false);
        nowPlaying.updateProgress(1);
        ctx.editorPage?.updatePlayState(false);
        ctx.playgroundPage?.updatePlayState(false);
        ctx.resetVisuals();
        ctx.renderIdleFrame();
        break;
    }
  });

  // Beat position -> visual subsystems
  player.onBeat((beat) => {
    mapper.updateBeat(beat);
    agentLayer.updateBeat(beat);
    sanskritLayer.updateBeat(beat);
    wordRain.onBeat(playback.currentAnalysis.beatStrength);
    ctx.playgroundPage?.updatePlayhead(beat);
  });

  // Note events -> particle emitter
  player.onNote((note) => {
    noteEmitter.emitNote(note);
  });

  // Theremin notes -> particles (use emitExternalNote with explicit instrument type)
  theremin.onNoteEmit((note) => {
    noteEmitter.emitExternalNote(note, theremin.getCurrentInstrumentType());
  });

  // Seek from now-playing bar
  nowPlaying.onSeek((beat) => {
    player.seekToBeat(beat);
    mapper.updateBeat(beat);
    agentLayer.updateBeat(beat);
    sanskritLayer.updateBeat(beat);
    ctx.editorPage?.updatePlayhead(beat);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  return () => {
    cleanupPlayback();
  };
}
