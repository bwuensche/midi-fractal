/**
 * Structural regression tests for WebSocket bridge hardening.
 *
 * Verifies that ws-bridge.ts contains the required security features:
 * reduced maxPayload, connection limits, rate limiting, heartbeat,
 * Zod validation, and proper cleanup.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const bridgeSrc = readFileSync(resolve(__dirname, 'ws-bridge.ts'), 'utf-8');

describe('WS Bridge — maxPayload reduction', () => {
  it('uses WS_MAX_PAYLOAD constant (not 10 * 1024 * 1024)', () => {
    expect(bridgeSrc).toContain('WS_MAX_PAYLOAD');
    expect(bridgeSrc).not.toMatch(/maxPayload:\s*10\s*\*\s*1024\s*\*\s*1024/);
  });
});

describe('WS Bridge — connection limit', () => {
  it('imports WS_MAX_CONNECTIONS from validation-constants', () => {
    expect(bridgeSrc).toContain('WS_MAX_CONNECTIONS');
    expect(bridgeSrc).toMatch(/import[\s\S]*WS_MAX_CONNECTIONS[\s\S]*from.*validation-constants/);
  });

  it('checks wss.clients.size and closes with 1013', () => {
    expect(bridgeSrc).toContain('wss.clients.size');
    expect(bridgeSrc).toContain('1013');
    expect(bridgeSrc).toContain('Maximum connections exceeded');
  });
});

describe('WS Bridge — rate limiting', () => {
  it('has rateLimits Map field', () => {
    expect(bridgeSrc).toMatch(/private rateLimits\s*=\s*new Map/);
  });

  it('has checkRateLimit method', () => {
    expect(bridgeSrc).toMatch(/private checkRateLimit\(/);
  });
});

describe('WS Bridge — heartbeat', () => {
  it('has heartbeatInterval field', () => {
    expect(bridgeSrc).toMatch(/private heartbeatInterval/);
  });

  it('has pong handler', () => {
    expect(bridgeSrc).toContain("ws.on('pong'");
  });

  it('uses setInterval with WS_HEARTBEAT_INTERVAL_MS', () => {
    expect(bridgeSrc).toContain('setInterval');
    expect(bridgeSrc).toContain('WS_HEARTBEAT_INTERVAL_MS');
  });
});

describe('WS Bridge — Zod validation', () => {
  it('imports and calls validateClientMessage', () => {
    expect(bridgeSrc).toMatch(/import.*validateClientMessage.*from.*ws-validation/);
    expect(bridgeSrc).toContain('validateClientMessage(');
  });

  it('does not use "as ClientMessage" cast in the message handler', () => {
    // The old pattern: JSON.parse(String(data)) as ClientMessage
    expect(bridgeSrc).not.toMatch(/JSON\.parse\(String\(data\)\)\s*as\s*ClientMessage/);
  });
});

describe('WS Bridge — cleanup', () => {
  it('has ws.on close handler that deletes from rateLimits', () => {
    expect(bridgeSrc).toContain("ws.on('close'");
    expect(bridgeSrc).toContain('rateLimits.delete');
  });

  it('has destroy() method that clears heartbeatInterval and terminates clients', () => {
    expect(bridgeSrc).toMatch(/destroy\(\).*void/);
    expect(bridgeSrc).toContain('clearInterval(this.heartbeatInterval)');
    expect(bridgeSrc).toContain('client.terminate()');
    expect(bridgeSrc).toContain('this.rateLimits.clear()');
  });
});
