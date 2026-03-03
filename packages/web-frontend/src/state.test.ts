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
// Single-callback slot regression: StateManager.onStateUpdate
// ══════════════════════════════════════════════════════════════

describe('StateManager.onStateUpdate single-callback slot (structural)', () => {
  it('uses single-slot field (not array)', () => {
    expect(stateSrc).toContain('private stateCallback: StateUpdateCallback | null = null');
    expect(stateSrc).not.toContain('private stateListeners: StateUpdateCallback[]');
  });

  it('onStateUpdate assigns to slot (not push)', () => {
    const onStateBody = stateSrc.match(/onStateUpdate\(cb: StateUpdateCallback\)[^{]*\{([\s\S]*?)\}/);
    expect(onStateBody).toBeTruthy();
    expect(onStateBody![1]).toContain('this.stateCallback = cb');
    expect(onStateBody![1]).not.toContain('.push(');
  });

  it('dispatch uses safeInvoke for stateCallback (not forEach)', () => {
    // The reliability hardening wraps stateCallback in safeInvoke for exception isolation
    expect(stateSrc).toContain('this.safeInvoke(this.stateCallback');
    expect(stateSrc).not.toContain('this.stateListeners.forEach');
  });

  it('removeStateListener no longer exists', () => {
    expect(stateSrc).not.toContain('removeStateListener');
  });

  it('destroy nulls stateCallback (not empties array)', () => {
    const destroyBody = stateSrc.match(/destroy\(\) \{([\s\S]*?)\}/);
    expect(destroyBody).toBeTruthy();
    expect(destroyBody![1]).toContain('this.stateCallback = null');
    expect(destroyBody![1]).not.toContain('this.stateListeners = []');
  });
});
