/**
 * Structural tests verifying that state.ts has been hardened with
 * WS message validation and exponential reconnect backoff.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const stateSrc = readFileSync(resolve(__dirname, 'state.ts'), 'utf-8');

describe('WS message validation integration (structural)', () => {
  it('imports validateWSMessage from ws-message-validation', () => {
    expect(stateSrc).toContain("import { validateWSMessage } from './ws-message-validation'");
  });

  it('calls validateWSMessage in onmessage handler', () => {
    expect(stateSrc).toContain('validateWSMessage(raw)');
  });

  it('no longer does a direct WSMessage cast on JSON.parse', () => {
    // The old pattern: const msg: WSMessage = JSON.parse(event.data)
    expect(stateSrc).not.toMatch(/const msg:\s*WSMessage\s*=\s*JSON\.parse/);
  });

  it('logs rejected invalid messages with console.warn', () => {
    expect(stateSrc).toContain("console.warn('[state] Rejected invalid WS message:'");
  });
});

describe('Exponential reconnect backoff (structural)', () => {
  it('has reconnectAttempt field', () => {
    expect(stateSrc).toContain('reconnectAttempt');
  });

  it('has BASE_RECONNECT_MS constant', () => {
    expect(stateSrc).toContain('BASE_RECONNECT_MS');
  });

  it('has MAX_RECONNECT_MS constant', () => {
    expect(stateSrc).toContain('MAX_RECONNECT_MS');
  });

  it('uses exponential formula with Math.pow(2,', () => {
    expect(stateSrc).toMatch(/Math\.pow\(2,\s*this\.reconnectAttempt\)/);
  });

  it('uses jitter with Math.random', () => {
    // Jitter should be applied to the delay in the scheduleReconnect method definition
    const reconnectMethod = stateSrc.match(/private scheduleReconnect\(\)[\s\S]*?^\s{2}\}/m)?.[0] ?? '';
    expect(reconnectMethod).toContain('Math.random()');
  });

  it('resets reconnectAttempt on successful connection', () => {
    // reconnectAttempt = 0 should appear in the onopen handler
    const onopenBlock = stateSrc.match(/this\.ws\.onopen\s*=\s*\(\)\s*=>\s*\{([\s\S]*?)\};/);
    expect(onopenBlock).toBeTruthy();
    expect(onopenBlock![1]).toContain('this.reconnectAttempt = 0');
  });
});
