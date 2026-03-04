import { createControls } from '../ui/controls';
import { toast } from '../ui/toast';
import { GestureManager } from '../ui/gestures';
import { toggleKeyboardHelp, closeKeyboardHelp } from '../ui/keyboard-help';
import { generateShareUrl } from '../utils/share';
import { generateSoundprint, generateThumbnail } from '../ui/soundprint';
import { generateRemix, generateRemixSummary } from '@midi-fractal/shared';
import { publishComposition } from '../api-client';
import type { AppContext } from './app-context';
import { VIZ_MODES } from './app-context';

function applyOBSMode(bg: string | null) {
  document.body.classList.add('obs-mode');
  if (bg === 'green') {
    document.body.style.background = '#00ff00';
    const canvas = document.getElementById('fractal-canvas') as HTMLCanvasElement;
    if (canvas) canvas.style.background = '#00ff00';
  } else if (bg === 'black') {
    document.body.style.background = '#000000';
  }
}

let obsMode = false;
function toggleOBSMode() {
  obsMode = !obsMode;
  document.body.classList.toggle('obs-mode', obsMode);
}

/** Wire controls, keyboard shortcuts, touch gestures, OBS mode */
export function wireControls(ctx: AppContext): () => void {
  const { canvas, state, renderer, mapper, player, visualPanel,
          nowPlaying, remixModal, agentLayer, sanskritLayer, mixerPanel,
          noteEmitter, particleSystem, theremin, beatStomp, momentCapture, perfMonitor,
          router, playback } = ctx;

  // OBS mode from URL
  if (router.isOBSMode()) {
    obsMode = true;
    applyOBSMode(router.getQueryParams().bg);
  }

  // ── A1: Gravity Well — pointer listeners on canvas ────
  let gravityActive = false;
  const onPointerDown = (e: PointerEvent) => {
    // Only activate gravity well when no other interaction mode is active
    if (theremin.isActive() || beatStomp.isActive()) return;
    if (mapper.isJuliaCOverrideActive()) return;
    gravityActive = true;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = 1.0 - (e.clientY - rect.top) / rect.height; // flip Y for GL
    mapper.setGravityWell(x, y);
    if (!playback.playing) ctx.renderIdleFrame();
  };
  const onPointerMove = (e: PointerEvent) => {
    // A1: Gravity well drag
    if (gravityActive) {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - (e.clientY - rect.top) / rect.height;
      mapper.setGravityWell(x, y);
      if (!playback.playing) ctx.renderIdleFrame();
    }
    // B1: Conductor wand
    if (mapper.isJuliaCOverrideActive()) {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - (e.clientY - rect.top) / rect.height;
      mapper.setJuliaCOverride(x, y);
      if (!playback.playing) ctx.renderIdleFrame();
    }
  };
  const onPointerUp = () => {
    if (gravityActive) {
      gravityActive = false;
      mapper.releaseGravityWell();
    }
  };
  const onPointerLeave = () => {
    if (gravityActive) {
      gravityActive = false;
      mapper.releaseGravityWell();
    }
  };
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', onPointerUp);
  canvas.addEventListener('pointerleave', onPointerLeave);

  // ── B2: Beat Stomp — wire callbacks ──────────────────
  beatStomp.onNoteEmit((note) => {
    ctx.noteEmitter.emitExternalNote(note, 'drums');
  });
  beatStomp.onTransition(() => {
    mapper.triggerTransition('zoom-punch', 0.3);
    if (!playback.playing) ctx.renderIdleFrame();
  });

  // Global keyboard shortcuts
  const handleKeydown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.shiftKey && e.key === 'O' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      toggleOBSMode();
      return;
    }
    if (e.shiftKey && e.key === 'P' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      perfMonitor.toggle();
      return;
    }
    // B1: Toggle conductor wand with 'w' key
    if ((e.key === 'w' || e.key === 'W') && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      if (mapper.isJuliaCOverrideActive()) {
        mapper.clearJuliaCOverride();
        canvas.style.cursor = '';
      } else {
        mapper.setJuliaCOverride(0.5, 0.5);
        canvas.style.cursor = 'none';
      }
      if (!playback.playing) ctx.renderIdleFrame();
      return;
    }
    // B3: Freeze frame with 'f' key (hold)
    if ((e.key === 'f' || e.key === 'F') && !e.repeat && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      mapper.setFrozen(true);
      return;
    }
    // Beat stomp takes priority over space for play/pause when active
    if (beatStomp.isActive() && e.key === ' ' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      // BeatStomp handles space via its own keydown listener
      return;
    }
    if (e.key === ' ' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      e.preventDefault();
      if (playback.playing) {
        player.pause();
        playback.playing = false;
        ctx.stopRenderLoop();
        nowPlaying.setPlaying(false);
      } else {
        player.play();
        playback.playing = true;
        ctx.startRenderLoop();
        nowPlaying.setPlaying(true);
        ctx.helpSystem?.smartHints.trigger('playback-start');
      }
      ctx.controls.updatePlayButton(playback.playing);
      ctx.editorPage?.updatePlayState(playback.playing);
      return;
    }
    if ((e.key === 'm' || e.key === 'M') && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
      const current = renderer.getMode();
      const idx = VIZ_MODES.indexOf(current);
      const next = VIZ_MODES[(idx + 1) % VIZ_MODES.length];
      renderer.setMode(next);
      mapper.setVisualizationMode(next);
      ctx.controls.updateMode(next);
      visualPanel.updateMode(next);
      if (!playback.playing) ctx.renderIdleFrame();
      return;
    }
    if (e.key === '?') { toggleKeyboardHelp(); return; }
    if (e.key === 'Escape') { closeKeyboardHelp(); return; }
  };
  document.addEventListener('keydown', handleKeydown);

  // B3: Freeze frame release -> bloom-burst transition
  const handleKeyup = (e: KeyboardEvent) => {
    if ((e.key === 'f' || e.key === 'F') && mapper.isFrozen()) {
      mapper.setFrozen(false);
      mapper.triggerTransition('bloom-burst', 0.8);
      if (!playback.playing) ctx.renderIdleFrame();
    }
  };
  document.addEventListener('keyup', handleKeyup);

  // ── Jam Session launcher (used by button + auto-join from URL) ──
  let activeControls: ReturnType<typeof createControls> | null = null;
  async function launchJamSession(prefilledSessionId?: string) {
    try {
      const { JamSession } = await import('../jam/jam-session');
      const { JamUI } = await import('../jam/jam-ui');
      const session = new JamSession();
      const envApiUrl = (import.meta as any).env?.VITE_API_URL;
      const jamApiUrl = envApiUrl || (window.location.hostname !== 'localhost' ? window.location.origin : 'http://localhost:3001');
      session.connect(jamApiUrl);
      const jamContainer = document.createElement('div');
      document.body.appendChild(jamContainer);
      const jamUi = new JamUI(jamContainer, session);
      const result = await jamUi.showJoinModal(prefilledSessionId);
      if (!result) { jamContainer.remove(); session.disconnect(); return; }
      if (result.action === 'create') {
        const comp = state.getComposition();
        if (comp) session.createSession(result.name, comp);
      } else if (result.sessionId) {
        session.joinSession(result.sessionId, result.name);
      }
      jamUi.buildPanel();
      jamUi.show();

      // Wire composition sync: when joiner receives full composition
      session.onComposition((comp) => {
        state.setComposition(comp);
        mapper.updateFromComposition(comp);
        if (comp.sections) mapper.updateSections(comp.sections);
        try { player.scheduleComposition(comp); } catch (e) {
          console.warn('[control-wiring] Scheduling error on jam sync:', e);
        }
        agentLayer.updateComposition(comp);
        sanskritLayer.updateComposition(comp);
        mixerPanel.updateComposition(comp);
        noteEmitter.updateTracks(comp.tracks);
        nowPlaying.setComposition(comp);
        ctx.renderIdleFrame();
      });

      // Wire track edits: merge remote changes into composition
      session.onTrackEdit((trackId, changes, _participantId) => {
        const comp = state.getComposition();
        if (!comp) return;
        const track = comp.tracks.find(t => t.id === trackId);
        if (!track) return;
        const allowed = ['notes', 'volume', 'muted', 'name', 'instrument', 'expression'] as const;
        for (const key of allowed) {
          if (key in changes) {
            (track as any)[key] = changes[key];
          }
        }
        state.setComposition(comp);
        mapper.updateFromComposition(comp);
        try { player.scheduleComposition(comp); } catch (e) {
          console.warn('[control-wiring] Scheduling error on track edit:', e);
        }
        mixerPanel.updateComposition(comp);
        noteEmitter.updateTracks(comp.tracks);
        ctx.renderIdleFrame();
      });

      // Wire transport sync
      session.onTransport((command) => {
        if (command === 'play') {
          player.play(); playback.playing = true; ctx.startRenderLoop(); activeControls?.updatePlayButton(true);
        } else if (command === 'pause') {
          player.pause(); playback.playing = false; ctx.stopRenderLoop(); activeControls?.updatePlayButton(false);
        } else if (command === 'stop') {
          player.stop(); playback.playing = false; ctx.stopRenderLoop(); activeControls?.updatePlayButton(false);
          ctx.resetVisuals(); ctx.renderIdleFrame();
        }
      });

      // Wire state changes to update mixer lock visualization
      session.onStateChange(() => {
        mixerPanel.setJamSession(session);
        const comp = state.getComposition();
        if (comp) mixerPanel.updateComposition(comp);
      });

      // Store session reference for badge updates
      activeControls?.setJamSession(session);

      // Reconnection feedback
      let wasDisconnected = false;
      const checkConnection = setInterval(() => {
        if (!session.isInSession() && !session.isConnected() && !wasDisconnected) {
          wasDisconnected = true;
          toast.show('Connection lost, reconnecting...', 'error');
        } else if (session.isConnected() && wasDisconnected) {
          wasDisconnected = false;
          toast.show('Reconnected to jam session', 'success');
        }
      }, 2000);

      // Clean up interval when session ends
      session.onStateChange((s) => {
        if (!s.sessionId) {
          clearInterval(checkConnection);
          activeControls?.setJamSession(null);
        }
      });
    } catch (err) {
      console.error('[controls] Jam session failed:', err);
      toast.show('Failed to start jam session. Is the API server running?', 'error');
    }
  }

  // Build controls bar
  const controlsEl = document.getElementById('controls')!;
  const controls = createControls(controlsEl, {
    onPlayPause() {
      if (playback.playing) {
        player.pause();
        playback.playing = false;
        ctx.stopRenderLoop();
        nowPlaying.setPlaying(false);
      } else {
        player.play();
        playback.playing = true;
        ctx.startRenderLoop();
        nowPlaying.setPlaying(true);
        ctx.helpSystem?.smartHints.trigger('playback-start');
      }
      ctx.editorPage?.updatePlayState(playback.playing);
    },
    onStop() {
      player.stop();
      playback.playing = false;
      ctx.stopRenderLoop();
      nowPlaying.setPlaying(false);
      nowPlaying.updateProgress(1);
      ctx.editorPage?.updatePlayState(false);
      ctx.resetVisuals();
      ctx.renderIdleFrame();
    },
    onCycleMode() {
      const current = renderer.getMode();
      const idx = VIZ_MODES.indexOf(current);
      const next = VIZ_MODES[(idx + 1) % VIZ_MODES.length];
      renderer.setMode(next);
      mapper.setVisualizationMode(next);
      visualPanel.updateMode(next);
      if (!playback.playing) ctx.renderIdleFrame();
    },
    getCurrentMode() { return renderer.getMode(); },
    isPlaying() { return playback.playing; },
    onVibeSelect(vibe) {
      mapper.setTheme(vibe.theme);
      sanskritLayer.setTheme(vibe.theme);
      state.send({ type: 'set_theme', themeId: vibe.theme });
      renderer.setMode(vibe.mode);
      mapper.setVisualizationMode(vibe.mode);
      state.send({ type: 'set_visualization_mode', mode: vibe.mode });
      mapper.setMoodPreset(vibe.mood);
      mapper.setAudioReactivityScale(vibe.reactivity);
      particleSystem.setIntensity(vibe.particleIntensity);
      visualPanel.updateTheme(vibe.theme);
      visualPanel.updateMode(vibe.mode);
      ctx.controls.updateMode(vibe.mode);
      if (!playback.playing) ctx.renderIdleFrame();
    },
    onSave(name) { state.send({ type: 'save_composition', name }); },
    onLoad(name) { state.send({ type: 'load_composition', name }); },
    onDelete(name) { state.send({ type: 'delete_composition', name }); },
    onListCompositions() { state.send({ type: 'list_compositions' }); },
    onEditorOpen() { router.navigate('editor'); },
    onPlaygroundOpen() { router.navigate('playground'); },
    onGalleryOpen() { router.navigate('gallery'); },
    async onPublish() {
      const comp = state.getComposition();
      if (!comp) return;
      const author = prompt('Your name (optional):') || undefined;
      try {
        // Generate fractal thumbnail before publishing
        let thumbnail: string | undefined;
        try {
          ctx.renderIdleFrame();
          thumbnail = await generateThumbnail(renderer);
        } catch (thumbErr) {
          console.warn('[controls] Thumbnail generation failed, publishing without:', thumbErr);
        }
        const result = await publishComposition(comp, comp.metadata?.title, author, thumbnail);
        toast.show(`Published! ID: ${result.id}`, 'success');
      } catch (err) {
        console.error('[controls] Publish failed:', err);
        toast.show('Failed to publish. Is the API server running?', 'error');
      }
    },
    onJamSession() { launchJamSession(); },
    onShare() {
      const comp = state.getComposition();
      if (!comp) return;
      const result = generateShareUrl(comp);
      const overlay = document.createElement('div');
      overlay.className = 'share-modal-overlay';
      const modal = document.createElement('div');
      modal.className = 'share-modal';
      if (result.url) {
        modal.innerHTML = `<h3>Share Composition</h3>`;
        const urlBox = document.createElement('div');
        urlBox.className = 'share-url-box';
        const urlInput = document.createElement('input');
        urlInput.type = 'text'; urlInput.readOnly = true; urlInput.value = result.url;
        const copyBtn = document.createElement('button');
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(result.url).then(() => {
            copyBtn.textContent = 'Copied!';
            toast.show('Copied to clipboard', 'success');
            setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
          }).catch(() => {
            copyBtn.textContent = 'Failed';
            setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
          });
        });
        urlBox.appendChild(urlInput); urlBox.appendChild(copyBtn); modal.appendChild(urlBox);
      } else {
        modal.innerHTML = `<h3>Share Composition</h3>
          <p style="color: rgba(212,178,78,0.75); font-size: 12px; margin-bottom: 12px;">
            Composition too large for URL. Copy JSON below:
          </p>`;
        const textarea = document.createElement('textarea');
        textarea.value = result.fallbackJson || ''; textarea.readOnly = true;
        modal.appendChild(textarea);
        const copyBtn = document.createElement('button');
        copyBtn.textContent = 'Copy JSON';
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText(textarea.value).then(() => {
            copyBtn.textContent = 'Copied!';
            toast.show('Copied to clipboard', 'success');
            setTimeout(() => { copyBtn.textContent = 'Copy JSON'; }, 2000);
          }).catch(() => {
            copyBtn.textContent = 'Failed';
            setTimeout(() => { copyBtn.textContent = 'Copy JSON'; }, 2000);
          });
        });
        modal.appendChild(copyBtn);
      }
      const footer = document.createElement('div');
      footer.className = 'share-modal-footer';
      const closeBtn = document.createElement('button');
      closeBtn.textContent = 'Close';
      closeBtn.addEventListener('click', () => overlay.remove(), { once: true });
      footer.appendChild(closeBtn); modal.appendChild(footer);
      overlay.appendChild(modal);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); }, { once: true });
      document.body.appendChild(overlay);
    },
    async onVideoExport() {
      const comp = state.getComposition();
      if (!comp) return;
      try {
        const { ExportModal } = await import('../ui/export-modal');
        const { VideoExporter } = await import('../export/video-exporter');
        const exportModal = new ExportModal();
        const options = await exportModal.show();
        if (!options) return;
        const exporter = new VideoExporter(renderer, mapper);
        const progress = exportModal.showProgress(() => exporter.cancel());
        try {
          const blob = await exporter.export(comp, options, (phase, pct) => { progress.update(phase, pct); });
          progress.close();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          const name = comp.metadata?.title || 'fractal-video';
          const ext = options.format === 'webm' ? 'webm' : 'mp4';
          a.download = `${name}.${ext}`;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          URL.revokeObjectURL(url);
          ctx.renderIdleFrame();
        } catch (err) {
          progress.close();
          if ((err as Error).message !== 'Export cancelled') console.error('[controls] Video export failed:', err);
          ctx.renderIdleFrame();
        }
      } catch (err) {
        console.error('[controls] Failed to load video export modules:', err);
      }
    },
    onRemix() {
      const comp = state.getComposition();
      if (!comp) return;
      const doRemix = async () => {
        const remixed = generateRemix(comp);
        const summary = generateRemixSummary(comp, remixed);
        const result = await remixModal.show(comp, remixed, summary);
        if (result === 'accept') {
          mapper.updateFromComposition(remixed);
          if (remixed.sections) mapper.updateSections(remixed.sections);
          try { player.scheduleComposition(remixed); } catch (e) {
            console.warn('[control-wiring] Scheduling error:', e);
            toast.show('Playback error: ' + (e as Error).message, 'error');
          }
          agentLayer.updateComposition(remixed);
          sanskritLayer.updateComposition(remixed);
          mixerPanel.updateComposition(remixed);
          noteEmitter.updateTracks(remixed.tracks);
          nowPlaying.setComposition(remixed);
          sanskritLayer.setTheme(mapper.getCurrentThemeId());
          ctx.renderIdleFrame();
        } else if (result === 'retry') {
          doRemix();
        }
      };
      doRemix();
    },
    async onScreenshot() {
      ctx.renderIdleFrame();
      try {
        const blob = await renderer.captureFrame();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const comp = state.getComposition();
        const name = comp?.metadata?.title || 'fractal';
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        a.download = `${name}-${timestamp}.png`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast.show('Screenshot saved', 'success');
      } catch (err) {
        console.error('[controls] Screenshot failed:', err);
        toast.show('Screenshot failed', 'error');
      }
    },
    async onAlbumArt() {
      const comp = state.getComposition();
      if (!comp) return;
      ctx.renderIdleFrame();
      try {
        const blob = await generateSoundprint(renderer, comp, { size: 2048 });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const name = comp.metadata?.title || 'soundprint';
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        a.download = `${name}-album-art-${timestamp}.png`;
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        URL.revokeObjectURL(url);
        ctx.renderIdleFrame();
      } catch (err) {
        console.error('[controls] Album art generation failed:', err);
        ctx.renderIdleFrame();
      }
    },
  });

  // Store controls reference on context
  ctx.controls = controls;
  activeControls = controls;

  // Insert interactive mode toggles into the 'interactive' group
  const interactiveGroup = controls.getGroup?.('interactive');
  if (interactiveGroup) {
    interactiveGroup.appendChild(theremin.getToggleButton());
    interactiveGroup.appendChild(beatStomp.getToggleButton());
  }

  // Insert moment capture buttons into the 'recording' group
  const recordingGroup = controls.getGroup?.('recording');
  if (recordingGroup) {
    recordingGroup.appendChild(momentCapture.getToggleButton());
    recordingGroup.appendChild(momentCapture.getSaveButton());
  }

  // Auto-join jam session from URL param (?jam=SESSION_ID)
  const jamParam = router.getQueryParams().jam;
  if (jamParam) {
    setTimeout(() => launchJamSession(jamParam), 500);
  }

  // Touch gestures for mobile
  const gestures = new GestureManager(canvas, {
    onPinchZoom(delta) {
      mapper.adjustZoom(delta);
      if (!playback.playing) ctx.renderIdleFrame();
    },
    onSwipeLeft() {
      const current = renderer.getMode();
      const idx = VIZ_MODES.indexOf(current);
      const next = VIZ_MODES[(idx + 1) % VIZ_MODES.length];
      renderer.setMode(next); mapper.setVisualizationMode(next);
      controls.updateMode(next); visualPanel.updateMode(next);
      if (!playback.playing) ctx.renderIdleFrame();
    },
    onSwipeRight() {
      const current = renderer.getMode();
      const idx = VIZ_MODES.indexOf(current);
      const prev = VIZ_MODES[(idx - 1 + VIZ_MODES.length) % VIZ_MODES.length];
      renderer.setMode(prev); mapper.setVisualizationMode(prev);
      controls.updateMode(prev); visualPanel.updateMode(prev);
      if (!playback.playing) ctx.renderIdleFrame();
    },
    onTap() {
      if (playback.playing) {
        player.pause(); playback.playing = false; ctx.stopRenderLoop(); nowPlaying.setPlaying(false);
      } else {
        player.play(); playback.playing = true; ctx.startRenderLoop(); nowPlaying.setPlaying(true);
      }
      controls.updatePlayButton(playback.playing);
      ctx.editorPage?.updatePlayState(playback.playing);
    },
  });

  return () => {
    document.removeEventListener('keydown', handleKeydown);
    document.removeEventListener('keyup', handleKeyup);
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', onPointerUp);
    canvas.removeEventListener('pointerleave', onPointerLeave);
    gestures.destroy();
  };
}
