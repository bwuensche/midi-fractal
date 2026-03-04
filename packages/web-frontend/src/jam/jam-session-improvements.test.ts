/**
 * Tests for Jam Session improvements (Tiers 1-3):
 *
 * Tier 1 (Critical):
 *   1. StateManager.setComposition() exists and notifies listeners
 *   2. control-wiring wires session.onComposition → state.setComposition
 *   3. control-wiring onTrackEdit merges whitelisted fields into composition
 *   4. Router parses ?jam= query param
 *   5. control-wiring auto-joins from ?jam= URL param
 *
 * Tier 2 (Quick Wins):
 *   6. MixerPanel.setJamSession() exists
 *   7. Mixer track lock visualization (CSS class + lock info)
 *   8. Controls setJamSession / participant badge
 *   9. Host badge shown for first participant (not just self)
 *  10. Leave session has undo-delay pattern (not immediate disconnect)
 *  11. JamUI.showJoinModal accepts prefilledSessionId
 *
 * Tier 3 (Polish):
 *  12. Responsive sidebar CSS for mobile (<600px)
 *  13. Session code card with dedicated copy button
 *  14. Playback sync indicator in sidebar
 *  15. Loading/connecting overlay
 *  16. Close button on panel header
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const stateSrc = readFileSync(resolve(__dirname, '../state.ts'), 'utf-8');
const routerSrc = readFileSync(resolve(__dirname, '../router.ts'), 'utf-8');
const controlWiringSrc = readFileSync(resolve(__dirname, '../wiring/control-wiring.ts'), 'utf-8');
const jamUiSrc = readFileSync(resolve(__dirname, 'jam-ui.ts'), 'utf-8');
const mixerSrc = readFileSync(resolve(__dirname, '../ui/mixer-panel.ts'), 'utf-8');
const controlsSrc = readFileSync(resolve(__dirname, '../ui/controls.ts'), 'utf-8');

// ══════════════════════════════════════════════════════════════
// Tier 1: Critical Fixes
// ══════════════════════════════════════════════════════════════

describe('Tier 1: StateManager.setComposition (structural)', () => {
  it('setComposition method exists on StateManager', () => {
    expect(stateSrc).toContain('setComposition(comp: Composition)');
  });

  it('setComposition sets this.composition', () => {
    const body = stateSrc.match(/setComposition\(comp: Composition\)[^{]*\{([\s\S]*?)\n  \}/);
    expect(body).toBeTruthy();
    expect(body![1]).toContain('this.composition = comp');
  });

  it('setComposition notifies stateListeners via safeForEach', () => {
    const body = stateSrc.match(/setComposition\(comp: Composition\)[^{]*\{([\s\S]*?)\n  \}/);
    expect(body).toBeTruthy();
    expect(body![1]).toContain('this.safeForEach(this.stateListeners');
  });
});

describe('Tier 1: control-wiring wires session.onComposition (structural)', () => {
  it('calls session.onComposition to receive full composition on join', () => {
    expect(controlWiringSrc).toContain('session.onComposition(');
  });

  it('onComposition handler calls state.setComposition', () => {
    expect(controlWiringSrc).toContain('state.setComposition(comp)');
  });

  it('onComposition handler updates mapper, player, mixer, noteEmitter', () => {
    // All subsystems must be updated when composition is received
    expect(controlWiringSrc).toContain('mapper.updateFromComposition(comp)');
    expect(controlWiringSrc).toContain('player.scheduleComposition(comp)');
    expect(controlWiringSrc).toContain('mixerPanel.updateComposition(comp)');
    expect(controlWiringSrc).toContain('noteEmitter.updateTracks(comp.tracks)');
  });
});

describe('Tier 1: control-wiring onTrackEdit merges changes (structural)', () => {
  it('onTrackEdit handler finds track by ID', () => {
    expect(controlWiringSrc).toContain("comp.tracks.find(t => t.id === trackId)");
  });

  it('onTrackEdit whitelists allowed fields', () => {
    // Must only merge safe fields, not arbitrary data
    expect(controlWiringSrc).toContain("'notes', 'volume', 'muted', 'name', 'instrument', 'expression'");
  });

  it('onTrackEdit propagates merged composition to state and subsystems', () => {
    // After merging, the onTrackEdit block must call setComposition and update subsystems
    // Use a broader regex that captures the full onTrackEdit block including nested calls
    const trackEditBlock = controlWiringSrc.match(
      /session\.onTrackEdit\([\s\S]*?\/\/ Wire transport/
    );
    expect(trackEditBlock).toBeTruthy();
    const body = trackEditBlock![0];
    expect(body).toContain('state.setComposition(comp)');
    expect(body).toContain('mixerPanel.updateComposition(comp)');
  });
});

describe('Tier 1: Router parses ?jam= query param (structural)', () => {
  it('QueryParams interface includes jam field', () => {
    expect(routerSrc).toContain('jam: string | null');
  });

  it("parseQueryParams reads params.get('jam')", () => {
    expect(routerSrc).toContain("params.get('jam')");
  });
});

describe('Tier 1: Auto-join from ?jam= URL param (structural)', () => {
  it('control-wiring reads jam param from router', () => {
    expect(controlWiringSrc).toContain('router.getQueryParams().jam');
  });

  it('auto-join calls launchJamSession with the jam param', () => {
    expect(controlWiringSrc).toContain('launchJamSession(jamParam)');
  });
});

// ══════════════════════════════════════════════════════════════
// Tier 2: Quick Wins
// ══════════════════════════════════════════════════════════════

describe('Tier 2: MixerPanel track lock visualization (structural)', () => {
  it('MixerPanel has setJamSession method', () => {
    expect(mixerSrc).toContain('setJamSession(');
  });

  it('MixerPanel stores jamSession reference', () => {
    expect(mixerSrc).toContain('private jamSession');
  });

  it('rebuildTrackList queries lock state from jamSession', () => {
    expect(mixerSrc).toContain('this.jamSession?.getTrackLockerName(track.id)');
    expect(mixerSrc).toContain('this.jamSession?.getTrackLockerColor(track.id)');
    expect(mixerSrc).toContain('this.jamSession?.isTrackLockedByMe(track.id)');
  });

  it('locked tracks get mixer-track--locked CSS class', () => {
    expect(mixerSrc).toContain("'mixer-track--locked'");
  });

  it('locked-by-other tracks disable mute button', () => {
    expect(mixerSrc).toContain('lockedByOther');
    expect(mixerSrc).toContain('muteBtn.disabled = true');
  });

  it('locked-by-other tracks disable volume slider', () => {
    expect(mixerSrc).toContain('vol.disabled = true');
  });

  it('lock indicator CSS shows colored left border', () => {
    expect(mixerSrc).toContain('--mixer-lock-color');
    expect(mixerSrc).toContain('border-left: 3px solid');
  });

  it('lock info element shows locker name', () => {
    expect(mixerSrc).toContain('mixer-track-lock-info');
    expect(mixerSrc).toContain('Locked by you');
    expect(mixerSrc).toContain('Locked by ${lockerName}');
  });
});

describe('Tier 2: Participant count badge on Jam button (structural)', () => {
  it('controls creates jam-badge element', () => {
    expect(controlsSrc).toContain("'jam-badge'");
  });

  it('controls has setJamSession method in return object', () => {
    expect(controlsSrc).toContain('setJamSession(session');
  });

  it('setJamSession updates badge with participant count', () => {
    expect(controlsSrc).toContain('session.getParticipants()');
    expect(controlsSrc).toContain('jamBadge.textContent');
  });

  it('badge is hidden by default', () => {
    expect(controlsSrc).toContain("jamBadge.style.display = 'none'");
  });

  it('badge CSS is injected', () => {
    expect(controlsSrc).toContain('.jam-badge {');
  });
});

describe('Tier 2: Host badge visible to all participants (structural)', () => {
  it('host badge is shown for first participant (not just self)', () => {
    // Should NOT check isHost && p.id === myId
    expect(jamUiSrc).not.toContain('isHost && p.id === myId');
    // Should check if participant is first in the list
    expect(jamUiSrc).toContain('participants.indexOf(p) === 0');
  });
});

describe('Tier 2: Leave session with undo (structural)', () => {
  it('leave click has a delayed timeout before disconnecting', () => {
    const leaveHandler = jamUiSrc.match(/boundLeaveClick = \(\) => \{([\s\S]*?)\};/);
    expect(leaveHandler).toBeTruthy();
    const body = leaveHandler![1];
    // Should have a timeout (delayed leave)
    expect(body).toContain('setTimeout');
    // Should have an undo mechanism
    expect(body).toContain('Undo');
  });

  it('leave click does not immediately call leaveSession', () => {
    // The first line of the handler should NOT be this.session.leaveSession()
    const leaveHandler = jamUiSrc.match(/boundLeaveClick = \(\) => \{([\s\S]*?)\};/);
    expect(leaveHandler).toBeTruthy();
    const body = leaveHandler![1];
    const lines = body.trim().split('\n').map(l => l.trim());
    // First non-empty line should NOT be leaveSession
    const firstLine = lines.find(l => l.length > 0);
    expect(firstLine).not.toContain('this.session.leaveSession()');
  });

  it('leave can be cancelled', () => {
    const leaveHandler = jamUiSrc.match(/boundLeaveClick = \(\) => \{([\s\S]*?)\};/);
    expect(leaveHandler).toBeTruthy();
    const body = leaveHandler![1];
    expect(body).toContain('cancelled = true');
    expect(body).toContain('clearTimeout');
  });
});

describe('Tier 2: showJoinModal accepts prefilledSessionId (structural)', () => {
  it('showJoinModal signature includes prefilledSessionId parameter', () => {
    expect(jamUiSrc).toContain('showJoinModal(prefilledSessionId');
  });

  it('prefilled session ID is applied to the session input', () => {
    expect(jamUiSrc).toContain('sessionIdInput.value = prefilledSessionId');
  });

  it('auto-switches to Join tab when prefilledSessionId is set', () => {
    expect(jamUiSrc).toContain("activeTab = 'join'");
  });
});

describe('Tier 2: Reconnection feedback (structural)', () => {
  it('control-wiring shows toast on connection loss', () => {
    expect(controlWiringSrc).toContain('Connection lost, reconnecting...');
  });

  it('control-wiring shows toast on reconnection', () => {
    expect(controlWiringSrc).toContain('Reconnected to jam session');
  });

  it('connection check interval is cleaned up when session ends', () => {
    expect(controlWiringSrc).toContain('clearInterval(checkConnection)');
  });
});

// ══════════════════════════════════════════════════════════════
// Tier 3: Polish
// ══════════════════════════════════════════════════════════════

describe('Tier 3: Responsive sidebar (structural)', () => {
  it('has media query for mobile viewport', () => {
    expect(jamUiSrc).toContain('@media (max-width: 600px)');
  });

  it('jam panel goes full-width on mobile', () => {
    expect(jamUiSrc).toContain('width: 100% !important');
  });

  it('modal uses bottom-sheet style on mobile', () => {
    expect(jamUiSrc).toContain('align-items: flex-end');
  });
});

describe('Tier 3: Session code card redesign (structural)', () => {
  it('has jam-code-card container', () => {
    expect(jamUiSrc).toContain('jam-code-card');
  });

  it('has dedicated copy button', () => {
    expect(jamUiSrc).toContain('jam-code-copy-btn');
  });

  it('copy button shows "Copied!" feedback', () => {
    expect(jamUiSrc).toContain("'Copied!'");
    expect(jamUiSrc).toContain('jam-code-copy-btn--copied');
  });

  it('session code uses large monospace font', () => {
    expect(jamUiSrc).toContain('font-size: 1.3rem');
    expect(jamUiSrc).toContain('letter-spacing: 0.25em');
  });
});

describe('Tier 3: Playback sync indicator (structural)', () => {
  it('has playback indicator element', () => {
    expect(jamUiSrc).toContain('jam-playback-indicator');
  });

  it('updates indicator on transport events', () => {
    expect(jamUiSrc).toContain("this.playbackIndicatorEl.textContent = 'Playing'");
    expect(jamUiSrc).toContain('jam-playback--active');
  });

  it('shows Paused/Stopped states', () => {
    expect(jamUiSrc).toContain("'Paused'");
    expect(jamUiSrc).toContain("'Stopped'");
  });
});

describe('Tier 3: Loading/connecting state (structural)', () => {
  it('has connecting overlay element', () => {
    expect(jamUiSrc).toContain('jam-connecting-overlay');
  });

  it('shows spinner during connection', () => {
    expect(jamUiSrc).toContain('jam-connecting-spinner');
    expect(jamUiSrc).toContain("'Connecting...'");
  });

  it('removes overlay when session is established', () => {
    expect(jamUiSrc).toContain("document.getElementById('jam-connecting')");
    expect(jamUiSrc).toContain('el.remove()');
  });

  it('has spin animation CSS', () => {
    expect(jamUiSrc).toContain('@keyframes jam-spin');
  });
});

describe('Tier 3: Close button on panel (structural)', () => {
  it('has close button in panel header', () => {
    expect(jamUiSrc).toContain('jam-panel-close');
  });

  it('close button calls hide()', () => {
    expect(jamUiSrc).toContain("this.closeBtn.addEventListener('click', () => this.hide())");
  });

  it('close button CSS exists', () => {
    expect(jamUiSrc).toContain('.jam-panel-close {');
  });
});
