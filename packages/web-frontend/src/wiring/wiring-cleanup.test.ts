import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

/**
 * Structural regression tests for wiring cleanup functions.
 *
 * Each wiring function (wireAudio, wireVisuals, wireControls, wireRoutes)
 * must return a cleanup function to enable proper teardown.
 */

const wiringDir = resolve(__dirname);

const audioSrc = readFileSync(resolve(wiringDir, 'audio-wiring.ts'), 'utf-8');
const visualSrc = readFileSync(resolve(wiringDir, 'visual-wiring.ts'), 'utf-8');
const controlSrc = readFileSync(resolve(wiringDir, 'control-wiring.ts'), 'utf-8');
const routeSrc = readFileSync(resolve(wiringDir, 'route-wiring.ts'), 'utf-8');
const contextSrc = readFileSync(resolve(wiringDir, 'app-context.ts'), 'utf-8');

describe('Wiring functions return cleanup', () => {
  it('wireAudio returns () => void', () => {
    expect(audioSrc).toContain('export function wireAudio(ctx: AppContext): () => void');
    expect(audioSrc).toMatch(/return \(\) => \{/);
  });

  it('wireVisuals returns () => void', () => {
    expect(visualSrc).toContain('export function wireVisuals(ctx: AppContext): () => void');
    expect(visualSrc).toMatch(/return \(\) => \{/);
  });

  it('wireControls returns () => void', () => {
    expect(controlSrc).toContain('export function wireControls(ctx: AppContext): () => void');
    expect(controlSrc).toMatch(/return \(\) => \{/);
  });

  it('wireRoutes returns () => void', () => {
    expect(routeSrc).toContain('export function wireRoutes(ctx: AppContext): () => void');
    expect(routeSrc).toMatch(/return \(\) => \{/);
  });
});

describe('AppContext has cleanupFns', () => {
  it('AppContext interface includes cleanupFns array', () => {
    expect(contextSrc).toContain('cleanupFns: (() => void)[]');
  });
});

describe('wireControls removes DOM listeners in cleanup', () => {
  it('stores keydown handler reference', () => {
    expect(controlSrc).toContain('const handleKeydown');
    expect(controlSrc).toContain('document.addEventListener(\'keydown\', handleKeydown)');
  });

  it('stores keyup handler reference', () => {
    expect(controlSrc).toContain('const handleKeyup');
    expect(controlSrc).toContain('document.addEventListener(\'keyup\', handleKeyup)');
  });

  it('removes keydown listener in cleanup', () => {
    expect(controlSrc).toContain('document.removeEventListener(\'keydown\', handleKeydown)');
  });

  it('removes keyup listener in cleanup', () => {
    expect(controlSrc).toContain('document.removeEventListener(\'keyup\', handleKeyup)');
  });
});

describe('wireVisuals captures cleanup returns from state listeners', () => {
  it('captures onStateUpdate cleanup', () => {
    expect(visualSrc).toContain('const cleanupState = state.onStateUpdate(');
  });

  it('captures onAgentVisualsUpdate cleanup', () => {
    expect(visualSrc).toContain('const cleanupVisuals = state.onAgentVisualsUpdate(');
  });

  it('captures onThemeUpdate cleanup', () => {
    expect(visualSrc).toContain('const cleanupTheme = state.onThemeUpdate(');
  });

  it('captures onTransitionTrigger cleanup', () => {
    expect(visualSrc).toContain('const cleanupTransition = state.onTransitionTrigger(');
  });

  it('calls all cleanups in returned function', () => {
    const cleanupBody = visualSrc.match(/return \(\) => \{([\s\S]*?)\};[\s\n]*\}/);
    expect(cleanupBody).toBeTruthy();
    const body = cleanupBody![1];
    expect(body).toContain('cleanupState()');
    expect(body).toContain('cleanupVisuals()');
    expect(body).toContain('cleanupTheme()');
    expect(body).toContain('cleanupVizMode()');
    expect(body).toContain('cleanupBlueprint()');
    expect(body).toContain('cleanupCamera()');
    expect(body).toContain('cleanupLayer()');
    expect(body).toContain('cleanupTransition()');
    expect(body).toContain('cleanupConnection()');
    expect(body).toContain('cleanupCompList()');
  });
});

describe('visual-wiring merges onStateUpdate calls', () => {
  it('has exactly one onStateUpdate registration', () => {
    const matches = visualSrc.match(/state\.onStateUpdate\(/g);
    expect(matches).toHaveLength(1);
  });

  it('merged callback includes draftStorage.scheduleSave', () => {
    // The single onStateUpdate callback should contain draft saving
    const stateUpdateBody = visualSrc.match(
      /state\.onStateUpdate\(\(composition\) => \{([\s\S]*?)\n  \}\)/
    );
    expect(stateUpdateBody).toBeTruthy();
    expect(stateUpdateBody![1]).toContain('draftStorage.scheduleSave(composition)');
  });
});

describe('route-wiring does not use removeStateListener', () => {
  it('removeStateListener is not referenced', () => {
    expect(routeSrc).not.toContain('removeStateListener');
  });
});
