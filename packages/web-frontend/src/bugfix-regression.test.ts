/**
 * Regression tests for 14 web-frontend bugfixes.
 *
 * Bugs #1-3,#25: Event listener cleanup in gallery-page, jam-ui, playground-page, theremin
 * Bug #10: WebGL context recovery flag on failed re-acquisition
 * Bug #11: Jam session WS closed in cleanup
 * Bug #12: Video exporter cancellation checks
 * Bug #13: Player scheduleErrorCount bounded
 * Bug #20: Promise chains with .catch() in route-wiring and control-wiring
 * Bug #21: particleSystem.destroy() on unload
 * Bug #22: Analyzer FFT buffer reuse documentation
 * Bug #23: Gallery search timeout / destroyed guard
 * Bug #24: Canvas getContext null checks in soundprint
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// ── Source file readers ──────────────────────────────────────────

const galleryPageSrc = readFileSync(
  resolve(__dirname, 'gallery/gallery-page.ts'), 'utf-8'
);

const jamUiSrc = readFileSync(
  resolve(__dirname, 'jam/jam-ui.ts'), 'utf-8'
);

const jamSessionSrc = readFileSync(
  resolve(__dirname, 'jam/jam-session.ts'), 'utf-8'
);

const playgroundPageSrc = readFileSync(
  resolve(__dirname, 'playground/playground-page.ts'), 'utf-8'
);

const thereminSrc = readFileSync(
  resolve(__dirname, 'ui/theremin.ts'), 'utf-8'
);

const rendererSrc = readFileSync(
  resolve(__dirname, 'fractal/renderer.ts'), 'utf-8'
);

const videoExporterSrc = readFileSync(
  resolve(__dirname, 'export/video-exporter.ts'), 'utf-8'
);

const playerSrc = readFileSync(
  resolve(__dirname, 'audio/player.ts'), 'utf-8'
);

const routeWiringSrc = readFileSync(
  resolve(__dirname, 'wiring/route-wiring.ts'), 'utf-8'
);

const controlWiringSrc = readFileSync(
  resolve(__dirname, 'wiring/control-wiring.ts'), 'utf-8'
);

const mainSrc = readFileSync(
  resolve(__dirname, 'main.ts'), 'utf-8'
);

const analyzerSrc = readFileSync(
  resolve(__dirname, 'audio/analyzer.ts'), 'utf-8'
);

const soundprintSrc = readFileSync(
  resolve(__dirname, 'ui/soundprint.ts'), 'utf-8'
);

// ── Bug #1: Gallery page event listener cleanup ─────────────────

describe('Bug #1: Gallery page event listener cleanup', () => {
  it('stores bound handler references as class members', () => {
    expect(galleryPageSrc).toContain('private boundHandleSearchInput');
    expect(galleryPageSrc).toContain('private boundHandleBackClick');
    expect(galleryPageSrc).toContain('private boundHandleLoadMore');
  });

  it('build() uses bound handlers for addEventListener', () => {
    expect(galleryPageSrc).toContain("addEventListener('input', this.boundHandleSearchInput)");
    expect(galleryPageSrc).toContain("addEventListener('click', this.boundHandleLoadMore)");
    expect(galleryPageSrc).toContain("addEventListener('click', this.boundHandleBackClick)");
  });

  it('destroy() removes search input listener', () => {
    const destroyMatch = galleryPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('input', this.boundHandleSearchInput)");
  });

  it('destroy() removes load more button listener', () => {
    const destroyMatch = galleryPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('click', this.boundHandleLoadMore)");
  });

  it('destroy() clears search timeout', () => {
    const destroyMatch = galleryPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('clearTimeout(this.searchTimeout)');
  });
});

// ── Bug #2: Jam UI event listener cleanup ───────────────────────

describe('Bug #2: Jam UI event listener cleanup', () => {
  it('stores bound handler references for session ID click', () => {
    expect(jamUiSrc).toContain('private boundSessionIdClick');
  });

  it('stores bound handler references for chat keydown', () => {
    expect(jamUiSrc).toContain('private boundChatKeydown');
  });

  it('stores bound handler references for chat send click', () => {
    expect(jamUiSrc).toContain('private boundChatSendClick');
  });

  it('stores bound handler references for leave click', () => {
    expect(jamUiSrc).toContain('private boundLeaveClick');
  });

  it('buildPanel() uses bound handlers for addEventListener', () => {
    expect(jamUiSrc).toContain("addEventListener('click', this.boundSessionIdClick)");
    expect(jamUiSrc).toContain("addEventListener('keydown', this.boundChatKeydown)");
    expect(jamUiSrc).toContain("addEventListener('click', this.boundChatSendClick)");
    expect(jamUiSrc).toContain("addEventListener('click', this.boundLeaveClick)");
  });

  it('destroy() removes session ID click listener', () => {
    const destroyMatch = jamUiSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('click', this.boundSessionIdClick)");
  });

  it('destroy() removes chat keydown listener', () => {
    const destroyMatch = jamUiSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('keydown', this.boundChatKeydown)");
  });

  it('destroy() removes leave button listener', () => {
    const destroyMatch = jamUiSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('click', this.boundLeaveClick)");
  });

  it('destroy() nulls out element references', () => {
    const destroyMatch = jamUiSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.sessionIdDisplayEl = null');
    expect(body).toContain('this.chatInputEl = null');
    expect(body).toContain('this.leaveBtn = null');
  });
});

// ── Bug #3: Playground page event listener cleanup ──────────────

describe('Bug #3: Playground page event listener cleanup', () => {
  it('stores bound handler references', () => {
    expect(playgroundPageSrc).toContain('private boundHandleBackClick');
    expect(playgroundPageSrc).toContain('private boundHandleEditorClick');
    expect(playgroundPageSrc).toContain('private boundHandleClearClick');
    expect(playgroundPageSrc).toContain('private boundHandlePlayClick');
    expect(playgroundPageSrc).toContain('private boundHandleStopClick');
    expect(playgroundPageSrc).toContain('private boundBarHandlers');
  });

  it('build() uses bound handlers for addEventListener', () => {
    expect(playgroundPageSrc).toContain("addEventListener('click', this.boundHandleBackClick)");
    expect(playgroundPageSrc).toContain("addEventListener('click', this.boundHandleEditorClick)");
    expect(playgroundPageSrc).toContain("addEventListener('click', this.boundHandleClearClick)");
    expect(playgroundPageSrc).toContain("addEventListener('click', this.boundHandlePlayClick)");
    expect(playgroundPageSrc).toContain("addEventListener('click', this.boundHandleStopClick)");
  });

  it('destroy() removes back and editor button listeners', () => {
    const destroyMatch = playgroundPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('click', this.boundHandleBackClick)");
    expect(body).toContain("removeEventListener('click', this.boundHandleEditorClick)");
  });

  it('destroy() removes transport button listeners', () => {
    const destroyMatch = playgroundPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('click', this.boundHandleClearClick)");
    expect(body).toContain("removeEventListener('click', this.boundHandlePlayClick)");
    expect(body).toContain("removeEventListener('click', this.boundHandleStopClick)");
  });

  it('destroy() removes bar button listeners via loop', () => {
    const destroyMatch = playgroundPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.barButtons[i].removeEventListener');
    expect(body).toContain('this.boundBarHandlers[i]');
  });

  it('destroy() resets bound handler arrays', () => {
    const destroyMatch = playgroundPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.boundBarHandlers = []');
    expect(body).toContain('this.barButtons = []');
  });
});

// ── Bug #25: Theremin toggle button listener cleanup ────────────

describe('Bug #25: Theremin toggle button listener cleanup', () => {
  it('stores bound toggle click handler', () => {
    expect(thereminSrc).toContain('private handleToggleClick');
  });

  it('constructor uses bound handler for toggle button', () => {
    expect(thereminSrc).toContain("addEventListener('click', this.handleToggleClick)");
  });

  it('has a destroy() method', () => {
    expect(thereminSrc).toContain('destroy(): void');
  });

  it('destroy() removes toggle button listener', () => {
    const destroyMatch = thereminSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('click', this.handleToggleClick)");
  });

  it('destroy() detaches canvas listeners if active', () => {
    const destroyMatch = thereminSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.detachCanvasListeners');
  });

  it('destroy() removes label element from DOM', () => {
    const destroyMatch = thereminSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.labelEl.remove()');
  });
});

// ── Bug #10: WebGL context recovery flag ────────────────────────

describe('Bug #10: WebGL context recovery prevents rendering after failed re-acquisition', () => {
  it('handleContextRestored returns early on failed getContext', () => {
    const restoreMatch = rendererSrc.match(
      /handleContextRestored\(\)[\s\S]*?\{([\s\S]*?)\/\/ All WebGL resources/
    );
    expect(restoreMatch).toBeTruthy();
    const body = restoreMatch![1];
    expect(body).toContain('if (!newGl)');
    expect(body).toContain('return');
  });

  it('contextLost stays true when getContext fails (not set to false before return)', () => {
    // The contextLost = false line should appear AFTER the early return check
    const restoreBody = rendererSrc.substring(
      rendererSrc.indexOf('handleContextRestored'),
      rendererSrc.indexOf('setOnContextRestored')
    );
    const earlyReturnPos = restoreBody.indexOf('if (!newGl)');
    const contextLostFalsePos = restoreBody.indexOf('this.contextLost = false');
    expect(earlyReturnPos).toBeGreaterThan(0);
    expect(contextLostFalsePos).toBeGreaterThan(0);
    // contextLost = false must come AFTER the early return, so it won't execute on failure
    expect(contextLostFalsePos).toBeGreaterThan(earlyReturnPos);
  });

  it('render() checks contextLost and returns early', () => {
    const renderMatch = rendererSrc.match(
      /\n  render\(\)\s*\{([\s\S]*?)\/\/ Skip rendering when canvas/
    );
    expect(renderMatch).toBeTruthy();
    const body = renderMatch![1];
    expect(body).toContain('if (this.contextLost) return');
  });

  it('logs permanent disable message on failed re-acquisition', () => {
    expect(rendererSrc).toContain('rendering permanently disabled');
  });
});

// ── Bug #11: Jam session WS closed in cleanup ───────────────────

describe('Bug #11: Jam session WS closed in cleanup', () => {
  it('cleanup() closes WebSocket if open', () => {
    const cleanupMatch = jamSessionSrc.match(
      /private cleanup\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(cleanupMatch).toBeTruthy();
    const body = cleanupMatch![1];
    expect(body).toContain('this.ws.close()');
  });

  it('cleanup() checks WebSocket readyState before closing', () => {
    const cleanupMatch = jamSessionSrc.match(
      /private cleanup\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(cleanupMatch).toBeTruthy();
    const body = cleanupMatch![1];
    expect(body).toContain('this.ws.readyState');
  });

  it('cleanup() prevents recursive cleanup via onclose', () => {
    const cleanupMatch = jamSessionSrc.match(
      /private cleanup\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(cleanupMatch).toBeTruthy();
    const body = cleanupMatch![1];
    expect(body).toContain('this.ws.onclose = null');
  });

  it('cleanup() resets reconnectAttempts', () => {
    const cleanupMatch = jamSessionSrc.match(
      /private cleanup\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(cleanupMatch).toBeTruthy();
    const body = cleanupMatch![1];
    expect(body).toContain('this.reconnectAttempts = 0');
  });

  it('cleanup() nulls out ws reference', () => {
    const cleanupMatch = jamSessionSrc.match(
      /private cleanup\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(cleanupMatch).toBeTruthy();
    const body = cleanupMatch![1];
    expect(body).toContain('this.ws = null');
  });
});

// ── Bug #12: Video exporter cancellation checks ─────────────────

describe('Bug #12: Video exporter cancellation flag used throughout export pipeline', () => {
  it('checks cancelled after encoder init in WebCodecs path', () => {
    // The cancellation check should appear between encoder.init() and audio encoding
    const webCodecsBody = videoExporterSrc.match(
      /exportWithWebCodecs[\s\S]*?await encoder\.init[\s\S]*?\n([\s\S]*?)\/\/ Encode audio first/
    );
    expect(webCodecsBody).toBeTruthy();
    expect(webCodecsBody![1]).toContain('if (this.cancelled) throw new ExportCancelledError()');
  });

  it('checks cancelled before recording start in MediaRecorder path', () => {
    const recorderMatch = videoExporterSrc.match(
      /exportWithMediaRecorder[\s\S]*?prepare\(width, height\)([\s\S]*?)recorderEncoder\.start\(\)/
    );
    expect(recorderMatch).toBeTruthy();
    expect(recorderMatch![1]).toContain('if (this.cancelled) throw new ExportCancelledError()');
  });

  it('checks cancelled inside frame rendering loop (WebCodecs)', () => {
    const webCodecsMatch = videoExporterSrc.match(
      /exportWithWebCodecs[\s\S]*?for \(let i = 0; i < totalFrames([\s\S]*?)\/\/ Yield to UI/
    );
    expect(webCodecsMatch).toBeTruthy();
    expect(webCodecsMatch![1]).toContain('if (this.cancelled) throw new ExportCancelledError()');
  });

  it('checks cancelled inside frame rendering loop (MediaRecorder)', () => {
    const recorderMatch = videoExporterSrc.match(
      /exportWithMediaRecorder[\s\S]*?for \(let i = 0; i < totalFrames([\s\S]*?)\/\/ Yield to UI/
    );
    expect(recorderMatch).toBeTruthy();
    expect(recorderMatch![1]).toContain('if (this.cancelled) throw new ExportCancelledError()');
  });

  it('checks cancelled after audio rendering', () => {
    const afterAudio = videoExporterSrc.match(
      /audioBuffer = await renderOfflineAudio[\s\S]*?\}([\s\S]*?)Phase 2/
    );
    expect(afterAudio).toBeTruthy();
    expect(afterAudio![1]).toContain('if (this.cancelled) throw new ExportCancelledError()');
  });

  it('checks cancelled after audio analysis', () => {
    const afterAnalysis = videoExporterSrc.match(
      /preAnalyzeAudio\(audioBuffer[\s\S]*?\}([\s\S]*?)Phase 3/
    );
    expect(afterAnalysis).toBeTruthy();
    expect(afterAnalysis![1]).toContain('if (this.cancelled) throw new ExportCancelledError()');
  });
});

// ── Bug #13: Player scheduleErrorCount bounded ──────────────────

describe('Bug #13: Player scheduleErrorCount bounded at threshold', () => {
  it('defines MAX_SCHEDULE_ERRORS constant', () => {
    expect(playerSrc).toContain('MAX_SCHEDULE_ERRORS');
  });

  it('MAX_SCHEDULE_ERRORS is set to 50', () => {
    expect(playerSrc).toContain('MAX_SCHEDULE_ERRORS = 50');
  });

  it('checks error count against threshold', () => {
    expect(playerSrc).toContain('this.scheduleErrorCount >= AudioPlayer.MAX_SCHEDULE_ERRORS');
  });

  it('calls clearScheduled when threshold reached', () => {
    // Find the block around the threshold check — use a wider match
    const thresholdMatch = playerSrc.match(
      /scheduleErrorCount >= AudioPlayer\.MAX_SCHEDULE_ERRORS\)([\s\S]*?)return;/
    );
    expect(thresholdMatch).toBeTruthy();
    expect(thresholdMatch![1]).toContain('this.clearScheduled()');
  });

  it('logs warning when threshold reached', () => {
    expect(playerSrc).toContain('Max scheduling errors');
    expect(playerSrc).toContain('halting note scheduling');
  });

  it('resets error count when scheduling new composition', () => {
    const scheduleMatch = playerSrc.match(
      /scheduleComposition\(composition[\s\S]*?clearScheduled\(\);([\s\S]*?)const \{ tempo \}/
    );
    expect(scheduleMatch).toBeTruthy();
    const body = scheduleMatch![1];
    expect(body).toContain('this.scheduleErrorCount = 0');
    expect(body).toContain('this.lastScheduleError = null');
  });
});

// ── Bug #20: Promise chains missing .catch() ────────────────────

describe('Bug #20: Promise chains have .catch() handlers', () => {
  it('gallery dynamic import has .catch() in route-wiring', () => {
    const galleryImport = routeWiringSrc.match(
      /import\('\.\.\/gallery\/gallery-page'\)[\s\S]*?\.then\([\s\S]*?\}\)\.catch/
    );
    expect(galleryImport).toBeTruthy();
  });

  it('playground dynamic import has .catch() in route-wiring', () => {
    const playgroundImport = routeWiringSrc.match(
      /import\('\.\.\/playground\/playground-page'\)[\s\S]*?\.then\([\s\S]*?\}\)\.catch/
    );
    expect(playgroundImport).toBeTruthy();
  });

  it('gallery import catch handler shows error in container', () => {
    expect(routeWiringSrc).toContain('Failed to load gallery module');
    expect(routeWiringSrc).toContain('Failed to load gallery.');
  });

  it('playground import catch handler shows error in container', () => {
    expect(routeWiringSrc).toContain('Failed to load playground module');
    expect(routeWiringSrc).toContain('Failed to load playground.');
  });

  it('clipboard writeText in share URL has .catch()', () => {
    // There should be at least 2 clipboard .catch() handlers (URL copy + JSON copy)
    const clipboardCatches = (controlWiringSrc.match(/clipboard\.writeText[\s\S]*?\.catch\(/g) || []);
    expect(clipboardCatches.length).toBeGreaterThanOrEqual(2);
  });
});

// ── Bug #21: particleSystem.destroy() on unload ─────────────────

describe('Bug #21: particleSystem.destroy() called on unload', () => {
  // The beforeunload handler is extracted to a named const (handleBeforeUnload).
  // Match the named handler body instead of the inline arrow.
  const handlerMatch = mainSrc.match(
    /const handleBeforeUnload\s*=\s*\(\)\s*=>\s*\{([\s\S]*?)\};/
  );

  it('beforeunload handler calls particleSystem.destroy()', () => {
    expect(handlerMatch).toBeTruthy();
    expect(handlerMatch![1]).toContain('particleSystem.destroy()');
  });

  it('beforeunload handler calls analyzer.dispose()', () => {
    expect(handlerMatch).toBeTruthy();
    expect(handlerMatch![1]).toContain('analyzer.dispose()');
  });
});

// ── Bug #22: Analyzer FFT buffer reuse documentation ────────────

describe('Bug #22: Analyzer FFT buffer reuse safety', () => {
  it('analyze() has JSDoc warning about reused result object', () => {
    const jsdocMatch = analyzerSrc.match(
      /\/\*\*([\s\S]*?)\*\/\s*analyze\(\)/
    );
    expect(jsdocMatch).toBeTruthy();
    const jsdoc = jsdocMatch![1];
    expect(jsdoc).toContain('REUSED');
    expect(jsdoc).toContain('must NOT store references');
  });

  it('result object is declared as a private class member', () => {
    expect(analyzerSrc).toContain('private result: AudioAnalysis');
  });

  it('analyze() returns this.result (the reused object)', () => {
    expect(analyzerSrc).toContain('return r;');
    expect(analyzerSrc).toContain('const r = this.result;');
  });
});

// ── Bug #23: Gallery search timeout after navigation ────────────

describe('Bug #23: Gallery search timeout + destroyed guard', () => {
  it('GalleryPage has a destroyed flag', () => {
    expect(galleryPageSrc).toContain('private destroyed');
  });

  it('destroy() sets destroyed = true', () => {
    const destroyMatch = galleryPageSrc.match(
      /destroy\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    expect(destroyMatch![1]).toContain('this.destroyed = true');
  });

  it('fetchItems checks destroyed before updating DOM', () => {
    const fetchMatch = galleryPageSrc.match(
      /private async fetchItems[\s\S]*?const res = await fetchGallery([\s\S]*?)if \(offset === 0\)/
    );
    expect(fetchMatch).toBeTruthy();
    expect(fetchMatch![1]).toContain('if (this.destroyed) return');
  });

  it('deactivate() clears search timeout', () => {
    const deactivateMatch = galleryPageSrc.match(
      /deactivate\(\).*?\{([\s\S]*?)\n  \}/
    );
    expect(deactivateMatch).toBeTruthy();
    expect(deactivateMatch![1]).toContain('clearTimeout(this.searchTimeout)');
  });
});

// ── Bug #24: Canvas getContext null checks in soundprint ─────────

describe('Bug #24: Canvas getContext null checks in soundprint', () => {
  it('generateSoundprint checks getContext return value', () => {
    // Should NOT use the non-null assertion (!) for getContext
    expect(soundprintSrc).not.toContain("offscreen.getContext('2d')!");
    // Should check for null
    expect(soundprintSrc).toContain("if (!ctx) throw new Error('Failed to get 2D canvas context for soundprint')");
  });

  it('generateThumbnail checks getContext return value', () => {
    expect(soundprintSrc).toContain("if (!ctx) throw new Error('Failed to get 2D canvas context for thumbnail')");
  });
});
