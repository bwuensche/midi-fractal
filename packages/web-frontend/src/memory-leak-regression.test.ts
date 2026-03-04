/**
 * Memory leak regression tests.
 *
 * Verifies that event listeners are properly cleaned up on all close/dispose
 * paths to prevent accumulation over time.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// ── Export Modal: escape listener cleanup ────────────────────────────

describe('ExportModal escape listener cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'ui/export-modal.ts'), 'utf-8'
  );

  it('defines a cleanup function that removes the escape handler', () => {
    // The cleanup() function must call removeEventListener for the escHandler
    expect(src).toContain('document.removeEventListener(\'keydown\', escHandler)');
  });

  it('calls cleanup() in the cancel button handler', () => {
    // Find the cancel button click handler — it must call cleanup() before resolve
    const cancelSection = src.match(
      /cancelBtn\.addEventListener\('click',\s*\(\)\s*=>\s*\{([\s\S]*?)\}\)/
    );
    expect(cancelSection).toBeTruthy();
    expect(cancelSection![1]).toContain('cleanup()');
  });

  it('calls cleanup() in the export button handler', () => {
    // Find the export button click handler — it must call cleanup()
    const exportSection = src.match(
      /exportBtn\.addEventListener\('click',\s*\(\)\s*=>\s*\{([\s\S]*?)\}\)/
    );
    expect(exportSection).toBeTruthy();
    expect(exportSection![1]).toContain('cleanup()');
  });

  it('calls cleanup() in the overlay click handler', () => {
    // The overlay click handler must call cleanup() before resolve
    const overlaySection = src.match(
      /overlay\.addEventListener\('click',\s*\(e\)\s*=>\s*\{([\s\S]*?)\}\)/
    );
    expect(overlaySection).toBeTruthy();
    expect(overlaySection![1]).toContain('cleanup()');
  });

  it('escape handler itself calls cleanup()', () => {
    // The escHandler must also call cleanup() to remove itself
    const escSection = src.match(
      /const escHandler\s*=\s*\(e:\s*KeyboardEvent\)\s*=>\s*\{([\s\S]*?)\};/
    );
    expect(escSection).toBeTruthy();
    expect(escSection![1]).toContain('cleanup()');
  });
});

// ── Jam UI: modal escape listener cleanup ────────────────────────────

describe('JamUI modal escape listener cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'jam/jam-ui.ts'), 'utf-8'
  );

  it('removes handleEsc on overlay click close', () => {
    // The overlay click handler in showJoinModal must remove handleEsc
    const overlayHandler = src.match(
      /overlay\.addEventListener\('click',\s*\(e\)\s*=>\s*\{([\s\S]*?)\}\)/
    );
    expect(overlayHandler).toBeTruthy();
    expect(overlayHandler![1]).toContain('removeEventListener(\'keydown\', handleEsc)');
  });

  it('removes handleEsc on Start button submit', () => {
    // Start button handler must remove handleEsc
    const startHandler = src.match(
      /startBtn\.addEventListener\('click',\s*\(\)\s*=>\s*\{([\s\S]*?)\}\)/
    );
    expect(startHandler).toBeTruthy();
    expect(startHandler![1]).toContain('removeEventListener(\'keydown\', handleEsc)');
  });

  it('removes handleEsc on Join button submit', () => {
    // Join button handler must remove handleEsc
    const joinHandler = src.match(
      /joinBtn\.addEventListener\('click',\s*\(\)\s*=>\s*\{([\s\S]*?)\}\)/
    );
    expect(joinHandler).toBeTruthy();
    expect(joinHandler![1]).toContain('removeEventListener(\'keydown\', handleEsc)');
  });

  it('removes handleEsc when Escape is pressed', () => {
    // The handleEsc function itself must remove the listener
    const escHandler = src.match(
      /const handleEsc\s*=\s*\(e:\s*KeyboardEvent\)\s*=>\s*\{([\s\S]*?)\};/
    );
    expect(escHandler).toBeTruthy();
    expect(escHandler![1]).toContain('removeEventListener(\'keydown\', handleEsc)');
  });
});

// ── WebSocket Bridge: EventEmitter listener cleanup ──────────────────

describe('WebSocketBridge EventEmitter listener cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, '../../mcp-server/src/ws-bridge.ts'), 'utf-8'
  );

  it('stores state listeners for later removal', () => {
    expect(src).toContain('stateListeners');
  });

  it('registers named listener functions (not anonymous)', () => {
    // Should use named functions stored in stateListeners, not anonymous
    // Check that the 7 event types are tracked
    expect(src).toContain("{ event: 'change'");
    expect(src).toContain("{ event: 'visuals_change'");
    expect(src).toContain("{ event: 'theme_change'");
    expect(src).toContain("{ event: 'visualization_mode_change'");
    expect(src).toContain("{ event: 'blueprint_change'");
    expect(src).toContain("{ event: 'camera_path_change'");
    expect(src).toContain("{ event: 'layer_setup_change'");
  });

  it('removes all state listeners in destroy()', () => {
    const destroyMatch = src.match(
      /destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/
    );
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    // Must iterate stateListeners and call state.off()
    expect(body).toContain('this.stateListeners');
    expect(body).toContain('this.state.off(');
  });
});

// ── Main: complete cleanup on page unload ─────────────────────────────

describe('Main beforeunload cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'main.ts'), 'utf-8'
  );

  it('uses a named beforeunload handler', () => {
    expect(src).toContain('const handleBeforeUnload');
    expect(src).toContain("window.addEventListener('beforeunload', handleBeforeUnload)");
  });

  it('calls player.destroy() on unload', () => {
    expect(src).toContain('player.destroy()');
  });

  it('calls state.destroy() on unload', () => {
    expect(src).toContain('state.destroy()');
  });

  it('calls router.destroy() on unload', () => {
    expect(src).toContain('router.destroy()');
  });

  it('calls theremin.destroy() on unload', () => {
    expect(src).toContain('theremin.destroy()');
  });

  it('calls momentCapture.destroy() on unload', () => {
    expect(src).toContain('momentCapture.destroy()');
  });
});

// ── ExpressionEngine: clear() method ──────────────────────────────────

describe('ExpressionEngine stale data cleanup', () => {
  const engineSrc = readFileSync(
    resolve(__dirname, 'audio/expression-engine.ts'), 'utf-8'
  );
  const playerSrc = readFileSync(
    resolve(__dirname, 'audio/player.ts'), 'utf-8'
  );

  it('has a clear() method that clears both Maps', () => {
    expect(engineSrc).toContain('clear(): void');
    expect(engineSrc).toContain('this.trackNotes.clear()');
    expect(engineSrc).toContain('this.trackPhrases.clear()');
  });

  it('player calls expressionEngine.clear() in scheduleComposition', () => {
    expect(playerSrc).toContain('this.expressionEngine.clear()');
  });
});

// ── ParticleSystem: spawn queue cap ───────────────────────────────────

describe('ParticleSystem spawn queue cap', () => {
  const src = readFileSync(
    resolve(__dirname, 'particles/particle-system.ts'), 'utf-8'
  );

  it('defines MAX_SPAWN_QUEUE constant', () => {
    expect(src).toContain('const MAX_SPAWN_QUEUE');
  });

  it('caps spawnQueue in spawn() method', () => {
    expect(src).toContain('MAX_SPAWN_QUEUE');
    expect(src).toMatch(/spawnQueue\.length\s*>\s*MAX_SPAWN_QUEUE/);
  });
});

// ── NoteEmitter: pending spawns cap ───────────────────────────────────

describe('NoteEmitter pending spawns cap', () => {
  const src = readFileSync(
    resolve(__dirname, 'particles/note-emitter.ts'), 'utf-8'
  );

  it('defines MAX_PENDING_SPAWNS constant', () => {
    expect(src).toContain('const MAX_PENDING_SPAWNS');
  });

  it('caps pendingSpawns in spawn helper', () => {
    // Both emitNote and emitExternalNote delegate to spawnForInstrument
    expect(src).toContain('spawnForInstrument');
    // The private spawnForInstrument method contains the MAX_PENDING_SPAWNS cap
    const spawnDefIdx = src.indexOf('private spawnForInstrument');
    expect(spawnDefIdx).toBeGreaterThan(-1);
    const afterSpawnDef = src.slice(spawnDefIdx);
    expect(afterSpawnDef).toContain('MAX_PENDING_SPAWNS');
  });

  it('emitExternalNote delegates to spawnForInstrument', () => {
    const emitExtMatch = src.match(/emitExternalNote\([\s\S]*?\)\s*(?::\s*void\s*)?\{([\s\S]*?)\n  \}/);
    expect(emitExtMatch).toBeTruthy();
    expect(emitExtMatch![1]).toContain('spawnForInstrument');
  });
});

// ── EffectsManager: disconnect before dispose ────────────────────────

describe('EffectsManager disconnect-before-dispose', () => {
  const src = readFileSync(
    resolve(__dirname, 'audio/effects.ts'), 'utf-8'
  );

  it('disconnects per-track effects before disposing', () => {
    const disposeMatch = src.match(/dispose\(\)\s*\{([\s\S]*?)\n  \}/);
    expect(disposeMatch).toBeTruthy();
    const body = disposeMatch![1];
    // Must disconnect effects before disposing
    expect(body).toContain('e.disconnect()');
    expect(body).toContain('e.dispose()');
  });

  it('disconnects sidechain gains before disposing', () => {
    const disposeMatch = src.match(/dispose\(\)\s*\{([\s\S]*?)\n  \}/);
    expect(disposeMatch).toBeTruthy();
    const body = disposeMatch![1];
    expect(body).toContain('gain.disconnect()');
    expect(body).toContain('gain.dispose()');
  });

  it('disconnects track channels before disposing', () => {
    const disposeMatch = src.match(/dispose\(\)\s*\{([\s\S]*?)\n  \}/);
    expect(disposeMatch).toBeTruthy();
    const body = disposeMatch![1];
    expect(body).toContain('channel.disconnect()');
    expect(body).toContain('channel.dispose()');
  });

  it('disconnects master chain nodes before disposing', () => {
    const disposeMatch = src.match(/dispose\(\)\s*\{([\s\S]*?)\n  \}/);
    expect(disposeMatch).toBeTruthy();
    const body = disposeMatch![1];
    expect(body).toContain('this.masterChannel.disconnect()');
    expect(body).toContain('this.masterCompressor.disconnect()');
    expect(body).toContain('this.masterReverb.disconnect()');
    expect(body).toContain('this.masterLimiter.disconnect()');
  });
});

// ── UI Components: destroy() methods ─────────────────────────────────

describe('WordRain destroy cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'ui/word-rain.ts'), 'utf-8'
  );

  it('has a destroy() method', () => {
    expect(src).toContain('destroy(): void');
  });

  it('removes the container from DOM', () => {
    const destroyMatch = src.match(/destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/);
    expect(destroyMatch).toBeTruthy();
    expect(destroyMatch![1]).toContain('this.container.remove()');
  });
});

describe('BeatStomp destroy cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'ui/beat-stomp.ts'), 'utf-8'
  );

  it('has a destroy() method', () => {
    expect(src).toContain('destroy(): void');
  });

  it('removes key event listeners unconditionally', () => {
    const destroyMatch = src.match(/destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/);
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain("removeEventListener('keydown'");
    expect(body).toContain("removeEventListener('keyup'");
  });

  it('disposes Tone.js kickSynth', () => {
    const destroyMatch = src.match(/destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/);
    expect(destroyMatch).toBeTruthy();
    expect(destroyMatch![1]).toContain('this.kickSynth.dispose()');
  });
});

describe('VisualPanel destroy cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'ui/visual-panel.ts'), 'utf-8'
  );

  it('has a destroy() method', () => {
    expect(src).toContain('destroy(): void');
  });

  it('removes panel and toggle from DOM', () => {
    const destroyMatch = src.match(/destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/);
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.panel.remove()');
    expect(body).toContain('this.toggleBtn.remove()');
  });

  it('nulls all callbacks', () => {
    const destroyMatch = src.match(/destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/);
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.themeCallback = null');
    expect(body).toContain('this.modeCallback = null');
    expect(body).toContain('this.moodCallback = null');
    expect(body).toContain('this.reactivityCallback = null');
  });
});

describe('MixerPanel destroy cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'ui/mixer-panel.ts'), 'utf-8'
  );

  it('has a destroy() method', () => {
    expect(src).toContain('destroy(): void');
  });

  it('removes panel and toggle from DOM', () => {
    const destroyMatch = src.match(/destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/);
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.panel.remove()');
    expect(body).toContain('this.toggleBtn.remove()');
  });

  it('nulls callbacks and references', () => {
    const destroyMatch = src.match(/destroy\(\)[\s\S]*?\{([\s\S]*?)\n  \}/);
    expect(destroyMatch).toBeTruthy();
    const body = destroyMatch![1];
    expect(body).toContain('this.muteCallback = null');
    expect(body).toContain('this.volumeCallback = null');
    expect(body).toContain('this.effectsManager = null');
  });
});

// ── Main: new UI component cleanup on unload ──────────────────────────

describe('Main beforeunload cleans up all UI components', () => {
  const src = readFileSync(
    resolve(__dirname, 'main.ts'), 'utf-8'
  );

  it('calls wordRain.destroy() on unload', () => {
    expect(src).toContain('wordRain.destroy()');
  });

  it('calls beatStomp.destroy() on unload', () => {
    expect(src).toContain('beatStomp.destroy()');
  });

  it('calls visualPanel.destroy() on unload', () => {
    expect(src).toContain('visualPanel.destroy()');
  });

  it('calls mixerPanel.destroy() on unload', () => {
    expect(src).toContain('mixerPanel.destroy()');
  });
});

// ── Soundprint: ImageBitmap.close() after use ────────────────────────

describe('Soundprint ImageBitmap cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, 'ui/soundprint.ts'), 'utf-8'
  );

  it('closes ImageBitmap after drawing in generateSoundprint', () => {
    // Find the first createImageBitmap usage and verify close() follows drawImage
    const matches = src.match(/createImageBitmap[\s\S]*?img\.close\(\)/g);
    expect(matches).toBeTruthy();
    expect(matches!.length).toBeGreaterThanOrEqual(2);
  });
});

// ── SessionManager: sessionLastActivity cleanup ──────────────────────

describe('SessionManager sessionLastActivity cleanup', () => {
  const src = readFileSync(
    resolve(__dirname, '../../api-server/src/session-manager.ts'), 'utf-8'
  );

  it('deletes sessionLastActivity when session closes due to empty participants', () => {
    // Find the block that deletes sessions when participants.size === 0
    const emptyBlock = src.match(/participants\.size\s*===\s*0\)\s*\{([\s\S]*?)\}/);
    expect(emptyBlock).toBeTruthy();
    expect(emptyBlock![1]).toContain('this.sessionLastActivity.delete(sessionId)');
  });
});

// ── Mapper: no intermediate allocations in updateFromComposition ──────

describe('Mapper hot-path allocation avoidance', () => {
  const src = readFileSync(
    resolve(__dirname, 'fractal/mapper.ts'), 'utf-8'
  );

  it('does not have a getActiveNotes method', () => {
    expect(src).not.toContain('getActiveNotes');
  });

  it('does not create intermediate pitch arrays in updateFromComposition', () => {
    const updateMatch = src.match(/updateFromComposition[\s\S]*?\n  \}/);
    expect(updateMatch).toBeTruthy();
    const body = updateMatch![0];
    // Should not use .map(n => n.pitch) or new Set(
    expect(body).not.toMatch(/\.map\(\s*\(?n\)?\s*=>\s*n\.pitch/);
    expect(body).not.toContain('new Set(');
  });
});
