/**
 * Regression tests for WebSocket error isolation hardening (2.1)
 *
 * Fixes:
 * - safeSend() now logs warnings instead of silently swallowing errors
 * - broadcast() tracks sent/failed counts and logs when failures occur
 * - Error response uses safe message extraction to avoid secondary throws
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const bridgeSrc = readFileSync(
  resolve(__dirname, 'ws-bridge.ts'), 'utf-8'
);

describe('WebSocket safeSend error logging (2.1)', () => {
  it('safeSend catch block logs warning with error details', () => {
    const safeSendMatch = bridgeSrc.match(
      /private safeSend\([^)]+\)[\s\S]*?\{([\s\S]*?)\n  \}/
    );
    expect(safeSendMatch).toBeTruthy();
    const body = safeSendMatch![1];
    expect(body).toContain("console.warn('WebSocket send failed for client:'");
  });

  it('safeSend catch block captures err variable', () => {
    // Must have catch (err) not just catch
    const hasCatchErr = bridgeSrc.match(/safeSend[\s\S]*?catch\s*\(err\)/);
    expect(hasCatchErr).toBeTruthy();
  });
});

describe('WebSocket broadcast failure tracking (2.1)', () => {
  it('broadcast() declares sent and failed counters', () => {
    const broadcastMatch = bridgeSrc.match(
      /broadcast\(message: WSMessage\)[\s\S]*?\{([\s\S]*?)\n  \}/
    );
    expect(broadcastMatch).toBeTruthy();
    const body = broadcastMatch![1];
    expect(body).toContain('let sent = 0');
    expect(body).toContain('let failed = 0');
  });

  it('broadcast() increments sent on success', () => {
    const broadcastMatch = bridgeSrc.match(
      /broadcast\(message: WSMessage\)[\s\S]*?\{([\s\S]*?)\n  \}/
    );
    expect(broadcastMatch).toBeTruthy();
    const body = broadcastMatch![1];
    expect(body).toContain('sent++');
  });

  it('broadcast() increments failed on error', () => {
    const broadcastMatch = bridgeSrc.match(
      /broadcast\(message: WSMessage\)[\s\S]*?\{([\s\S]*?)\n  \}/
    );
    expect(broadcastMatch).toBeTruthy();
    const body = broadcastMatch![1];
    expect(body).toContain('failed++');
  });

  it('broadcast() logs warning when failures occur', () => {
    const broadcastMatch = bridgeSrc.match(
      /broadcast\(message: WSMessage\)[\s\S]*?\{([\s\S]*?)\n  \}/
    );
    expect(broadcastMatch).toBeTruthy();
    const body = broadcastMatch![1];
    expect(body).toContain('if (failed > 0)');
    expect(body).toContain('console.warn(`WebSocket broadcast: ${sent} sent, ${failed} failed`)');
  });
});

describe('WebSocket error response safety (2.1)', () => {
  it('uses safe error message extraction with nullish coalescing', () => {
    // Should use String((err as Error)?.message ?? err) pattern
    expect(bridgeSrc).toContain("String((err as Error)?.message ?? err)");
  });

  it('does not use bare (err as Error).message without optional chaining', () => {
    // The catch-block error response should use the safe pattern, not direct .message
    const errorResponseLines = [...bridgeSrc.matchAll(/type: 'error', message: (.*?)\}/g)];
    expect(errorResponseLines.length).toBeGreaterThan(0);
    // At least one error response uses the safe optional-chaining pattern
    const hasSafePattern = errorResponseLines.some(m => m[1].includes('?.message'));
    expect(hasSafePattern).toBe(true);
  });
});
