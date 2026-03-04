/**
 * Regression tests for jam session bugs found during multi-tab browser testing.
 *
 * Bug #1: Host name shows as "Unknown" in participants list
 *   - session_created server message didn't include name/color
 *   - Client stored name: '' for the host participant
 *
 * Bug #2: showConnecting callback leak in JamUI
 *   - onStateChange callback added in showConnecting() was never removed
 *   - Each show() while not in session leaked a closure
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const jamSessionSrc = readFileSync(resolve(__dirname, 'jam-session.ts'), 'utf-8');
const jamUiSrc = readFileSync(resolve(__dirname, 'jam-ui.ts'), 'utf-8');
const sessionManagerSrc = readFileSync(
  resolve(__dirname, '../../../api-server/src/session-manager.ts'),
  'utf-8',
);

// ══════════════════════════════════════════════════════════════
// Bug #1: Host name shows as "Unknown"
// ══════════════════════════════════════════════════════════════

describe('Bug #1: session_created includes host name and color', () => {
  it('server session_created response type includes name field', () => {
    // The JamServerMessage type for session_created must include name
    expect(sessionManagerSrc).toMatch(
      /type:\s*'session_created'.*name:\s*string/,
    );
  });

  it('server sends name in session_created response', () => {
    // In handleCreateSession, the send() call must include name
    const createBlock = sessionManagerSrc.match(
      /handleCreateSession[\s\S]*?console\.log/,
    );
    expect(createBlock).toBeTruthy();
    const sendBlock = createBlock![0].match(
      /this\.send\(ws,\s*\{[\s\S]*?type:\s*'session_created'[\s\S]*?\}\)/,
    );
    expect(sendBlock).toBeTruthy();
    expect(sendBlock![0]).toContain('name');
  });

  it('server sends color in session_created response', () => {
    const createBlock = sessionManagerSrc.match(
      /handleCreateSession[\s\S]*?console\.log/,
    );
    expect(createBlock).toBeTruthy();
    const sendBlock = createBlock![0].match(
      /this\.send\(ws,\s*\{[\s\S]*?type:\s*'session_created'[\s\S]*?\}\)/,
    );
    expect(sendBlock).toBeTruthy();
    expect(sendBlock![0]).toContain('color');
  });

  it('client session_created type includes name field', () => {
    expect(jamSessionSrc).toMatch(
      /type:\s*'session_created'.*name:\s*string/,
    );
  });

  it('client uses message.name for host participant (not empty string)', () => {
    // The handleMessage session_created case must use message.name
    const createdBlock = jamSessionSrc.match(
      /case 'session_created':[\s\S]*?break;/,
    );
    expect(createdBlock).toBeTruthy();
    expect(createdBlock![0]).toContain('message.name');
    // Must NOT have name: ''
    expect(createdBlock![0]).not.toContain("name: ''");
    expect(createdBlock![0]).not.toContain('name: ""');
  });

  it('client uses message.color for host participant (not hardcoded)', () => {
    const createdBlock = jamSessionSrc.match(
      /case 'session_created':[\s\S]*?break;/,
    );
    expect(createdBlock).toBeTruthy();
    expect(createdBlock![0]).toContain('message.color');
  });
});

// ══════════════════════════════════════════════════════════════
// Bug #2: showConnecting callback leak
// ══════════════════════════════════════════════════════════════

describe('Bug #2: showConnecting does not leak onStateChange callbacks', () => {
  it('showConnecting removes the onStateChange callback after overlay is removed', () => {
    // The showConnecting method must have a mechanism to remove the callback
    // Either: use a stored reference and remove it, or use a one-shot pattern
    const showConnectingBlock = jamUiSrc.match(
      /private showConnecting\(\): void \{[\s\S]*?this\.session\.onStateChange\(removeOnState\);\s*\}/,
    );
    expect(showConnectingBlock).toBeTruthy();
    const body = showConnectingBlock![0];
    // Must have cleanup: guard that prevents repeated firing after overlay is removed
    expect(body).toContain('alreadyRemoved');
    expect(body).toContain('alreadyRemoved = true');
    expect(body).toContain('if (alreadyRemoved) return');
  });
});
