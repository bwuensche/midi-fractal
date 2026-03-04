import { VISUAL_THEMES } from '@midi-fractal/shared';
import { DraftStorage } from '../storage/draft-storage';
import { toast } from '../ui/toast';
import type { AppContext } from './app-context';

/** Wire state updates -> mapper/renderer/particles/agent layer */
export function wireVisuals(ctx: AppContext): () => void {
  const { state, renderer, mapper, agentLayer, sanskritLayer, mixerPanel,
          noteEmitter, nowPlaying, visualPanel, wordRain, particleSystem,
          controls, playback } = ctx;

  // Auto-save drafts to IndexedDB
  const draftStorage = new DraftStorage();
  draftStorage.open().then(async () => {
    try {
      const draft = await draftStorage.getDraft();
      if (draft) {
        const age = Date.now() - draft.timestamp;
        if (age < 24 * 60 * 60 * 1000) {
          toast.show('Unsaved draft found. Click here to restore.', 'info');
        }
      }
    } catch { /* IndexedDB may be unavailable */ }
  }).catch(() => {
    console.warn('[visual-wiring] IndexedDB unavailable — auto-save disabled');
  });

  // Track first composition for hint trigger
  let firstCompositionReceived = false;

  // State updates -> all visual/audio subsystems + draft auto-save
  const cleanupState = state.onStateUpdate((composition) => {
    if (!firstCompositionReceived) {
      firstCompositionReceived = true;
      ctx.helpSystem?.smartHints.trigger('composition-loaded');
    }
    mapper.updateFromComposition(composition);
    if (composition.sections) mapper.updateSections(composition.sections);
    if (composition.cameraPath) mapper.setCameraPath(composition.cameraPath);
    if (composition.layerSetup) {
      renderer.updateLayerSetup({
        layer0Mode: composition.layerSetup.layers[0].mode,
        layer1Mode: composition.layerSetup.layers[1].mode,
        layer1Opacity: composition.layerSetup.layers[1].opacity,
        blendMode: composition.layerSetup.layers[1].blendMode,
      });
    }
    try {
      ctx.player.scheduleComposition(composition);
      // Pass rebuilt EffectsManager to mixer (scheduleComposition recreates it)
      mixerPanel.setEffectsManager(ctx.player.getEffectsManager());
      if (playback.currentSoloIds.size > 0) {
        const allTrackIds = composition.tracks.map(t => t.id);
        const mutedTrackIds = new Set(composition.tracks.filter(t => t.muted).map(t => t.id));
        ctx.player.setSoloTracks(playback.currentSoloIds, allTrackIds, mutedTrackIds);
      }
    } catch (err) {
      console.warn('[visual-wiring] scheduleComposition error:', err);
    }
    agentLayer.updateComposition(composition);
    sanskritLayer.updateComposition(composition);
    mixerPanel.updateComposition(composition);
    noteEmitter.updateTracks(composition.tracks);
    nowPlaying.setComposition(composition);
    sanskritLayer.setTheme(mapper.getCurrentThemeId());
    if (composition.blueprint?.genre) wordRain.setGenre(composition.blueprint.genre);
    ctx.playgroundPage?.updateComposition(composition);
    draftStorage.scheduleSave(composition);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Agent visuals
  const cleanupVisuals = state.onAgentVisualsUpdate((visuals) => {
    agentLayer.updateVisuals(visuals);
  });

  // Theme updates
  const cleanupTheme = state.onThemeUpdate((themeId) => {
    mapper.setTheme(themeId);
    sanskritLayer.setTheme(themeId);
    visualPanel.updateTheme(themeId);
    ctx.editorPage?.updateTheme(themeId);
    const theme = VISUAL_THEMES.get(themeId);
    if (theme) wordRain.setPaletteColors(theme.palette.map(s => s.color));
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Visualization mode
  const cleanupVizMode = state.onVisualizationModeUpdate((mode) => {
    renderer.setMode(mode);
    mapper.setVisualizationMode(mode);
    controls.updateMode(mode);
    visualPanel.updateMode(mode);
    ctx.editorPage?.updateMode(mode);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Blueprint energy curve
  const cleanupBlueprint = state.onBlueprintUpdate((blueprint) => {
    mapper.updateEnergyCurve(blueprint.energyCurve);
  });

  // Camera path
  const cleanupCamera = state.onCameraPathUpdate((cameraPath) => {
    mapper.setCameraPath(cameraPath);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Layer setup
  const cleanupLayer = state.onLayerSetupUpdate((layerSetup) => {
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
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Transition triggers
  const cleanupTransition = state.onTransitionTrigger((transitionType, duration) => {
    mapper.triggerTransition(transitionType, duration);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Section-driven mode changes
  mapper.onSectionModeChange((mode) => {
    renderer.setMode(mode);
    controls.updateMode(mode);
    visualPanel.updateMode(mode);
    ctx.editorPage?.updateMode(mode);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Visual panel callbacks
  visualPanel.onThemeChange((themeId) => {
    mapper.setTheme(themeId);
    sanskritLayer.setTheme(themeId);
    state.send({ type: 'set_theme', themeId });
    if (!playback.playing) ctx.renderIdleFrame();
  });
  visualPanel.onModeChange((mode) => {
    renderer.setMode(mode);
    mapper.setVisualizationMode(mode);
    controls.updateMode(mode);
    state.send({ type: 'set_visualization_mode', mode });
    if (!playback.playing) ctx.renderIdleFrame();
  });
  visualPanel.onMoodPresetChange((preset) => {
    mapper.setMoodPreset(preset);
    if (!playback.playing) ctx.renderIdleFrame();
  });
  visualPanel.onReactivityChange((value) => {
    mapper.setAudioReactivityScale(value);
  });
  visualPanel.onSymmetryChange((mode, amount) => {
    mapper.setSymmetryMode(mode, amount);
    if (!playback.playing) ctx.renderIdleFrame();
  });
  visualPanel.onBeatFxChange((mode) => {
    mapper.setBeatFxMode(mode);
    if (!playback.playing) ctx.renderIdleFrame();
  });
  visualPanel.onPaletteChange((stops) => {
    mapper.setCustomPalette(stops);
    if (!playback.playing) ctx.renderIdleFrame();
  });
  visualPanel.onVibeChange((vibe) => {
    mapper.setTheme(vibe.theme);
    sanskritLayer.setTheme(vibe.theme);
    state.send({ type: 'set_theme', themeId: vibe.theme });
    renderer.setMode(vibe.mode);
    mapper.setVisualizationMode(vibe.mode);
    controls.updateMode(vibe.mode);
    state.send({ type: 'set_visualization_mode', mode: vibe.mode });
    mapper.setMoodPreset(vibe.mood);
    mapper.setBeatFxMode(vibe.beatFxMode ?? 'pulse');
    mapper.setAudioReactivityScale(vibe.reactivity);
    particleSystem.setIntensity(vibe.particleIntensity);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Mixer panel -> WebSocket
  mixerPanel.onMuteChange((trackId, muted) => {
    state.send({ type: 'mute_track', trackId, muted });
  });
  mixerPanel.onVolumeChange((trackId, volume) => {
    state.send({ type: 'set_track_volume', trackId, volume });
  });
  mixerPanel.onGrooveChange((trackId, groove) => {
    state.send({ type: 'set_track_expression', trackId, expression: { grooveTemplate: groove } });
  });

  // Connection status with toast notifications
  let wasConnected = false;
  const cleanupConnection = state.onConnectionChange((connected) => {
    controls.setConnected(connected);
    if (connected && !wasConnected) {
      const queued = state.getQueuedCount();
      if (queued > 0) {
        toast.show(`Reconnected — synced ${queued} queued changes`, 'success');
      }
    } else if (!connected && wasConnected) {
      toast.show('Disconnected — changes will sync when reconnected', 'warning');
    }
    wasConnected = connected;
  });

  // Composition library list
  const cleanupCompList = state.onCompositionList((list) => controls.updateCompositionList(list));

  return () => {
    cleanupState();
    cleanupVisuals();
    cleanupTheme();
    cleanupVizMode();
    cleanupBlueprint();
    cleanupCamera();
    cleanupLayer();
    cleanupTransition();
    cleanupConnection();
    cleanupCompList();
  };
}
