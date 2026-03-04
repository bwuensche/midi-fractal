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
