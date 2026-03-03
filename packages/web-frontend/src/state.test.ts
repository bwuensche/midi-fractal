/**
 * Tier 2 regression: WebSocket cleanup on reconnection (Fix 2)
 *
 * Bug: connect() created a new WebSocket without closing the old one,
 * leaving orphaned WebSocket instances with active onclose handlers
 * that could fire and trigger duplicate reconnect cycles.
 *
 * Fix: Before creating a new WebSocket, null all handlers and close
 * the old instance to prevent ghost reconnections.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const stateSrc = readFileSync(
  resolve(__dirname, 'state.ts'), 'utf-8'
);

describe('WebSocket cleanup on reconnection (structural)', () => {
  it('connect() nulls old WebSocket handlers before creating new one', () => {
    // The connect method should null onclose, onmessage, onerror
    // BEFORE creating a new WebSocket
    const connectBody = stateSrc.match(
      /private connect\(\) \{([\s\S]*?)this\.ws = new WebSocket/
    );
    expect(connectBody).toBeTruthy();
    const beforeNew = connectBody![1];
    expect(beforeNew).toContain('this.ws.onclose = null');
    expect(beforeNew).toContain('this.ws.onmessage = null');
    expect(beforeNew).toContain('this.ws.onerror = null');
  });

  it('connect() closes old WebSocket if OPEN or CONNECTING', () => {
    const connectBody = stateSrc.match(
      /private connect\(\) \{([\s\S]*?)this\.ws = new WebSocket/
    );
    expect(connectBody).toBeTruthy();
    const beforeNew = connectBody![1];
    expect(beforeNew).toContain('WebSocket.OPEN');
    expect(beforeNew).toContain('WebSocket.CONNECTING');
    expect(beforeNew).toContain('this.ws.close()');
  });

  it('connect() nulls ws reference after closing old one', () => {
    const connectBody = stateSrc.match(
      /private connect\(\) \{([\s\S]*?)this\.ws = new WebSocket/
    );
    expect(connectBody).toBeTruthy();
    const beforeNew = connectBody![1];
    // After closing the old WS, set this.ws = null before creating new one
    expect(beforeNew).toContain('this.ws = null');
  });

  it('cleanup is guarded by if (this.ws) check', () => {
    const connectBody = stateSrc.match(
      /private connect\(\) \{([\s\S]*?)this\.ws = new WebSocket/
    );
    expect(connectBody).toBeTruthy();
    const beforeNew = connectBody![1];
    expect(beforeNew).toContain('if (this.ws)');
  });
});

// ══════════════════════════════════════════════════════════════
// Multi-listener stateListeners regression
//
// Bug: stateCallback was a single-slot field. quick-start.ts called
// this.state.removeStateListener(listener) which didn't exist,
// and onStateUpdate would overwrite any existing listener.
//
// Fix: Converted to stateListeners[] array with push/filter pattern
// and added removeStateListener() method.
// ══════════════════════════════════════════════════════════════

describe('StateManager.onStateUpdate multi-listener (structural)', () => {
  it('uses array-based stateListeners (not single-slot)', () => {
    expect(stateSrc).toContain('private stateListeners: StateUpdateCallback[]');
    expect(stateSrc).not.toContain('private stateCallback: StateUpdateCallback | null');
  });

  it('onStateUpdate pushes to array (not assigns to slot)', () => {
    const onStateBody = stateSrc.match(/onStateUpdate\(cb: StateUpdateCallback\)[^{]*\{([\s\S]*?)\}/);
    expect(onStateBody).toBeTruthy();
    expect(onStateBody![1]).toContain('this.stateListeners.push(cb)');
    expect(onStateBody![1]).not.toContain('this.stateCallback = cb');
  });

  it('onStateUpdate returns an unsubscribe function that filters the listener', () => {
    const onStateBody = stateSrc.match(/onStateUpdate\(cb: StateUpdateCallback\)[^{]*\{([\s\S]*?)\}/);
    expect(onStateBody).toBeTruthy();
    expect(onStateBody![1]).toContain('this.stateListeners.filter');
  });

  it('dispatch uses safeForEach for stateListeners', () => {
    expect(stateSrc).toContain('this.safeForEach(this.stateListeners');
    expect(stateSrc).not.toContain('this.safeInvoke(this.stateCallback');
  });

  it('removeStateListener method exists and filters by reference', () => {
    expect(stateSrc).toContain('removeStateListener(cb: StateUpdateCallback)');
    const removeBody = stateSrc.match(/removeStateListener\(cb: StateUpdateCallback\)[^{]*\{([\s\S]*?)\}/);
    expect(removeBody).toBeTruthy();
    expect(removeBody![1]).toContain('this.stateListeners.filter');
  });

  it('destroy empties stateListeners array', () => {
    const destroyBody = stateSrc.match(/destroy\(\) \{([\s\S]*?)\}/);
    expect(destroyBody).toBeTruthy();
    expect(destroyBody![1]).toContain('this.stateListeners = []');
    expect(destroyBody![1]).not.toContain('this.stateCallback = null');
  });
});

// ══════════════════════════════════════════════════════════════
// quick-start.ts compatibility: removeStateListener usage
//
// Verifies that quick-start.ts can safely register and unregister
// temporary listeners without disrupting the main state listener.
// ══════════════════════════════════════════════════════════════

describe('quick-start.ts removeStateListener compatibility (structural)', () => {
  const quickStartSrc = readFileSync(
    resolve(__dirname, 'editor/quick-start.ts'), 'utf-8'
  );

  it('quick-start uses removeStateListener to clean up waitForState listener', () => {
    const waitForState = quickStartSrc.match(
      /private waitForState\(\)[^{]*\{([\s\S]*?)\n  \}/
    );
    expect(waitForState).toBeTruthy();
    const body = waitForState![1];
    // Registers a listener
    expect(body).toContain('this.state.onStateUpdate(listener)');
    // Removes it in two places: on success and on timeout
    const removeCount = (body.match(/this\.state\.removeStateListener\(listener\)/g) || []).length;
    expect(removeCount).toBe(2);
  });

  it('quick-start uses removeStateListener to clean up waitForTrack listener', () => {
    const waitForTrack = quickStartSrc.match(
      /private waitForTrack\(name: string\)[^{]*\{([\s\S]*?)\n  \}/
    );
    expect(waitForTrack).toBeTruthy();
    const body = waitForTrack![1];
    // Registers a listener
    expect(body).toContain('this.state.onStateUpdate(listener)');
    // Removes it in two places: when track found and on timeout
    const removeCount = (body.match(/this\.state\.removeStateListener\(listener\)/g) || []).length;
    expect(removeCount).toBe(2);
  });
});
