/**
 * Regression tests for StateManager callback exception isolation (2.2)
 *
 * Fixes:
 * - Added safeInvoke() and safeForEach() helpers to catch listener exceptions
 * - All 10 listener dispatch sites in handleMessage() wrapped with safe helpers
 * - notifyConnection() wrapped with safeForEach
 * - One broken listener no longer prevents other listeners from being called
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const stateSrc = readFileSync(
  resolve(__dirname, 'state.ts'), 'utf-8'
);

describe('StateManager safe dispatch helpers (2.2)', () => {
  it('has safeInvoke private helper method', () => {
    expect(stateSrc).toContain('private safeInvoke(fn: Function');
  });

  it('safeInvoke wraps call in try-catch with error logging', () => {
    // safeInvoke is a one-liner, match the full line including catch
    const safeInvokeLine = stateSrc.match(
      /private safeInvoke\([^)]+\)[^{]*\{([^}]+\}[^}]+)\}/
    );
    expect(safeInvokeLine).toBeTruthy();
    const body = safeInvokeLine![1];
    expect(body).toContain('try');
    expect(body).toContain('catch');
    expect(body).toContain("console.error('StateManager listener error:'");
  });

  it('has safeForEach private helper method', () => {
    expect(stateSrc).toContain('private safeForEach');
  });

  it('safeForEach wraps each listener call in try-catch', () => {
    const safeForEachMatch = stateSrc.match(
      /private safeForEach[\s\S]*?\{([\s\S]*?)\n  \}/
    );
    expect(safeForEachMatch).toBeTruthy();
    const body = safeForEachMatch![1];
    expect(body).toContain('for (const listener of listeners)');
    expect(body).toContain('try');
    expect(body).toContain('catch');
    expect(body).toContain("console.error('StateManager listener error:'");
  });
});

describe('handleMessage uses safe dispatch (2.2)', () => {
  // Extract handleMessage body
  const handleMessageMatch = stateSrc.match(
    /private handleMessage\(msg: WSMessage\)\s*\{([\s\S]*?)\n  \}/
  );
  const body = handleMessageMatch ? handleMessageMatch[1] : '';

  it('handleMessage body was found', () => {
    expect(handleMessageMatch).toBeTruthy();
  });

  it('state_update uses safeInvoke for stateCallback', () => {
    expect(body).toContain('this.safeInvoke(this.stateCallback');
  });

  it('state_update guards stateCallback with if check', () => {
    expect(body).toContain('if (this.stateCallback)');
  });

  it('playback_command uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.playbackListeners');
  });

  it('composition_list uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.compositionListListeners');
  });

  it('agent_visuals_update uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.agentVisualsListeners');
  });

  it('theme_update uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.themeListeners');
  });

  it('visualization_mode uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.visualizationModeListeners');
  });

  it('blueprint_update uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.blueprintListeners');
  });

  it('camera_path_update uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.cameraPathListeners');
  });

  it('layer_setup_update uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.layerSetupListeners');
  });

  it('transition_trigger uses safeForEach', () => {
    expect(body).toContain('this.safeForEach(this.transitionTriggerListeners');
  });

  it('does not use raw .forEach for any listener dispatch', () => {
    // All .forEach calls in handleMessage should be gone (replaced with safeForEach)
    const rawForEachInHandleMessage = body.match(/\.forEach\s*\(\s*\(?cb\)?\s*=>/g);
    expect(rawForEachInHandleMessage).toBeNull();
  });
});

describe('notifyConnection uses safe dispatch (2.2)', () => {
  it('notifyConnection uses safeForEach for connectionListeners', () => {
    const notifyMatch = stateSrc.match(
      /private notifyConnection\([^)]+\)\s*\{([\s\S]*?)\n  \}/
    );
    expect(notifyMatch).toBeTruthy();
    const body = notifyMatch![1];
    expect(body).toContain('this.safeForEach(this.connectionListeners');
  });

  it('notifyConnection does not use raw .forEach', () => {
    const notifyMatch = stateSrc.match(
      /private notifyConnection\([^)]+\)\s*\{([\s\S]*?)\n  \}/
    );
    expect(notifyMatch).toBeTruthy();
    const body = notifyMatch![1];
    expect(body).not.toContain('.forEach');
  });
});
