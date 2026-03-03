import { EditorPage } from '../editor/editor-page';
import { decompressComposition } from '../utils/share';
import type { ReverbPreset } from '../audio/effects';
import type { AppContext } from './app-context';

/** Wire router, page switching, and URL-based composition loading */
export function wireRoutes(ctx: AppContext): () => void {
  const { canvas, renderer, state, mapper, player, agentLayer, sanskritLayer,
          mixerPanel, noteEmitter, nowPlaying, controls, router, playback } = ctx;

  const viewerPage = document.getElementById('viewer-page')!;
  const editorPageEl = document.getElementById('editor-page')!;
  const playgroundPageEl = document.getElementById('playground-page')!;
  const galleryPageEl = document.getElementById('gallery-page')!;

  /** Apply a full composition to all subsystems */
  function loadCompositionIntoApp(composition: any) {
    mapper.updateFromComposition(composition);
    if (composition.sections) mapper.updateSections(composition.sections);
    try { player.scheduleComposition(composition); } catch (e) {
      console.warn('[route-wiring] Scheduling error:', e);
    }
    agentLayer.updateComposition(composition);
    sanskritLayer.updateComposition(composition);
    mixerPanel.updateComposition(composition);
    noteEmitter.updateTracks(composition.tracks);
    nowPlaying.setComposition(composition);
    sanskritLayer.setTheme(mapper.getCurrentThemeId());
    ctx.renderIdleFrame();
  }

  function switchPage(route: 'viewer' | 'editor' | 'playground' | 'gallery') {
    if (route === 'editor') ctx.helpSystem?.smartHints.trigger('first-editor-visit');
    if (route === 'gallery') ctx.helpSystem?.smartHints.trigger('first-gallery-visit');
    if (route === 'playground') ctx.helpSystem?.smartHints.trigger('first-playground-visit');
    // Deactivate outgoing pages before hiding them
    ctx.editorPage?.deactivate?.();
    ctx.playgroundPage?.deactivate?.();
    ctx.galleryPage?.deactivate?.();

    viewerPage.style.display = 'none';
    editorPageEl.style.display = 'none';
    playgroundPageEl.style.display = 'none';
    galleryPageEl.style.display = 'none';

    // Show/hide side panels based on page
    if (route === 'viewer') {
      ctx.mixerPanel.show();
      ctx.visualPanel.show();
    } else if (route === 'playground') {
      ctx.mixerPanel.show();
      ctx.visualPanel.hide();
    } else {
      // editor, gallery: hide both panels
      ctx.mixerPanel.hide();
      ctx.visualPanel.hide();
    }

    if (route === 'gallery') {
      if (!ctx.galleryPage) {
        import('../gallery/gallery-page').then(({ GalleryPage }) => {
          ctx.galleryPage = new GalleryPage(galleryPageEl, router);
          ctx.galleryPage.build(); // build() already calls refresh() internally
          ctx.galleryPage.onLoad(loadCompositionIntoApp);
          galleryPageEl.style.display = '';
        }).catch((err) => {
          console.error('[route-wiring] Failed to load gallery module:', err);
          galleryPageEl.style.display = '';
          galleryPageEl.innerHTML = '<div style="padding:24px;color:rgba(220,210,190,0.6)">Failed to load gallery.</div>';
        });
      } else {
        ctx.galleryPage.refresh();
        galleryPageEl.style.display = '';
      }
      return;
    }

    if (route === 'playground') {
      if (!ctx.playgroundPage) {
        import('../playground/playground-page').then(({ PlaygroundPage }) => {
          ctx.playgroundPage = new PlaygroundPage(playgroundPageEl, router);
          ctx.playgroundPage.setStateManager(state);
          ctx.playgroundPage.setVibeCallback((vibe) => {
            mapper.setMoodPreset(vibe.mood);
            mapper.setAudioReactivityScale(vibe.reactivity);
            if (ctx.particleSystem) {
              ctx.particleSystem.setIntensity(vibe.particleIntensity);
            }
          });
          ctx.playgroundPage.build();
          ctx.playgroundPage!.setCallbacks({
            onPlayPause() {
              if (playback.playing) {
                player.pause(); playback.playing = false; ctx.stopRenderLoop();
              } else {
                player.play(); playback.playing = true; ctx.startRenderLoop();
              }
              controls.updatePlayButton(playback.playing);
              ctx.playgroundPage?.updatePlayState(playback.playing);
            },
            onStop() {
              player.stop(); playback.playing = false; ctx.stopRenderLoop();
              controls.updatePlayButton(false);
              ctx.resetVisuals(); ctx.renderIdleFrame();
              ctx.playgroundPage?.updatePlayState(false);
            },
            isPlaying() { return playback.playing; },
            onLoopChange(start, end) { player.setLoop(start, end); },
            onStepToggle(trackIndex: number, step: number, active: boolean) {
              const tracks = ctx.playgroundPage?.getTracks() ?? [];
              const track = tracks[trackIndex];
              if (!track) return;
              const stepsPerBar = ctx.playgroundPage?.getStepsPerBar() ?? 16;
              const beatsPerBar = 4;
              const beatOffset = step * (beatsPerBar / stepsPerBar);
              const startBeat = 1 + beatOffset;
              const duration = beatsPerBar / stepsPerBar; // one step duration
              if (active) {
                // Determine a default pitch: drums use 36 (kick), others use 60 (C4)
                const pitch = track.instrument === 'drums' ? 36 : 60;
                state.send({ type: 'add_notes', trackId: track.id, notes: [{ pitch, startBeat, duration, velocity: 80 }] });
              } else {
                state.send({ type: 'delete_notes', trackId: track.id, startBeat, endBeat: startBeat + duration });
              }
            },
            onClear() {
              const tracks = ctx.playgroundPage?.getTracks() ?? [];
              const bars = ctx.playgroundPage?.getBars() ?? 2;
              const beatsPerBar = 4;
              const endBeat = 1 + bars * beatsPerBar;
              for (const track of tracks) {
                state.send({ type: 'delete_notes', trackId: track.id, startBeat: 1, endBeat });
              }
            },
          });
          const canvasContainer = ctx.playgroundPage.setCanvas(canvas);
          canvasContainer.appendChild(canvas);
          playgroundPageEl.style.display = '';
          renderer.resize();
          const comp = state.getComposition();
          if (comp) ctx.playgroundPage.updateComposition(comp);
        }).catch((err) => {
          console.error('[route-wiring] Failed to load playground module:', err);
          playgroundPageEl.style.display = '';
          playgroundPageEl.innerHTML = '<div style="padding:24px;color:rgba(220,210,190,0.6)">Failed to load playground.</div>';
        });
      } else {
        const canvasContainer = ctx.playgroundPage.setCanvas(canvas);
        canvasContainer.appendChild(canvas);
        playgroundPageEl.style.display = '';
        renderer.resize();
      }
      return;
    }

    if (route === 'editor') {
      if (!ctx.editorPage) {
        ctx.editorPage = new EditorPage(editorPageEl, state, router);
        ctx.editorPage.build();
        ctx.editorPage.setCallbacks({
          onPlayPause() {
            if (playback.playing) {
              player.pause(); playback.playing = false; ctx.stopRenderLoop();
            } else {
              player.play(); playback.playing = true; ctx.startRenderLoop();
            }
            controls.updatePlayButton(playback.playing);
            nowPlaying.setPlaying(playback.playing);
          },
          onStop() {
            player.stop(); playback.playing = false; ctx.stopRenderLoop();
            controls.updatePlayButton(false);
            nowPlaying.setPlaying(false); nowPlaying.updateProgress(1);
            ctx.resetVisuals(); ctx.renderIdleFrame();
          },
          onSave(name) { state.send({ type: 'save_composition', name }); },
          isPlaying() { return playback.playing; },
          onSoloChange(soloIds) {
            playback.currentSoloIds = soloIds;
            const comp = state.getComposition();
            if (comp) {
              const allTrackIds = comp.tracks.map(t => t.id);
              const mutedTrackIds = new Set(comp.tracks.filter(t => t.muted).map(t => t.id));
              player.setSoloTracks(soloIds, allTrackIds, mutedTrackIds);
            }
          },
          onLoopChange(start, end) { player.setLoop(start, end); },
        });
        // Wire tab changes to resize canvas when preview becomes visible
        ctx.editorPage.onTabChange((tabId) => {
          if (tabId === 'preview') requestAnimationFrame(() => renderer.resize());
        });

        // Wire sidechain changes from track editor to player
        ctx.editorPage.onSidechainChange((targetTrackId, sourceTrackId) => {
          player.setSidechainSource(targetTrackId, sourceTrackId);
        });
      }

      ctx.editorPage.setVisualDeps({
        mapper,
        particleSystem: ctx.particleSystem,
        onRenderIdle: () => { if (!playback.playing) ctx.renderIdleFrame(); },
        onReverbPreset: (preset) => { player.setReverbPreset(preset as ReverbPreset); },
        getReverbPreset: () => player.getReverbPreset(),
      });
      editorPageEl.style.display = 'flex';
      const previewPanel = ctx.editorPage.getRightPanel();
      previewPanel.appendChild(canvas);
      renderer.resize();
    } else {
      // Viewer mode
      viewerPage.style.display = '';
      viewerPage.insertBefore(canvas, viewerPage.firstChild);
      renderer.resize();
    }
  }

  router.onChange((route) => switchPage(route));

  // Load shared composition from URL if present (one-shot: only on first connection)
  const sharedComp = router.getQueryParams().composition;
  if (sharedComp) {
    let sharedCompLoaded = false;
    const composition = decompressComposition(sharedComp);
    if (composition) {
      state.onConnectionChange((connected) => {
        if (connected && !sharedCompLoaded) {
          sharedCompLoaded = true;
          const name = `shared-${Date.now()}`;
          state.send({ type: 'save_composition', name });
          // Load composition on next tick (save is fire-and-forget)
          loadCompositionIntoApp(composition);
        }
      });
    } else {
      console.warn('[route-wiring] Failed to load shared composition: invalid data');
    }
  }

  // Apply initial route
  const initialRoute = router.getRoute();
  if (initialRoute === 'editor' || initialRoute === 'playground' || initialRoute === 'gallery') {
    switchPage(initialRoute);
  }

  return () => {
    // Router cleanup is handled by single-slot replacement
  };
}
