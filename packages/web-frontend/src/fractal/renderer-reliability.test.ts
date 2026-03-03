/**
 * Regression tests for WebGL Context Recovery hardening (2.4)
 *
 * Fixes:
 * - handleContextRestored() re-acquires GL context before reinit
 * - New checkFBOComplete() helper with hex status logging
 * - All 5 FBO init sites use checkFBOComplete and set initialized flags to false on failure
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const rendererSrc = readFileSync(
  resolve(__dirname, 'renderer.ts'), 'utf-8'
);

// ── 2.4a: GL Context Re-acquisition ─────────────────────────

describe('WebGL context re-acquisition on restore (2.4)', () => {
  it('handleContextRestored re-acquires GL context via getContext', () => {
    const restoreMatch = rendererSrc.match(
      /handleContextRestored\(\)[\s\S]*?\{([\s\S]*?)\/\/ All WebGL resources/
    );
    expect(restoreMatch).toBeTruthy();
    const beforeResourceCleanup = restoreMatch![1];
    expect(beforeResourceCleanup).toContain("this.canvas.getContext('webgl'");
  });

  it('handleContextRestored assigns new GL context to this.gl', () => {
    const restoreMatch = rendererSrc.match(
      /handleContextRestored\(\)[\s\S]*?\{([\s\S]*?)\/\/ All WebGL resources/
    );
    expect(restoreMatch).toBeTruthy();
    const beforeResourceCleanup = restoreMatch![1];
    expect(beforeResourceCleanup).toContain('this.gl = newGl');
  });

  it('handleContextRestored returns early if context re-acquisition fails', () => {
    const restoreMatch = rendererSrc.match(
      /handleContextRestored\(\)[\s\S]*?\{([\s\S]*?)\/\/ All WebGL resources/
    );
    expect(restoreMatch).toBeTruthy();
    const beforeResourceCleanup = restoreMatch![1];
    expect(beforeResourceCleanup).toContain('if (!newGl)');
    expect(beforeResourceCleanup).toContain("console.error('Failed to re-acquire WebGL context')");
    expect(beforeResourceCleanup).toContain('return');
  });

  it('re-acquisition happens before resource cleanup', () => {
    // getContext must come before programs.clear()
    const getContextPos = rendererSrc.indexOf("this.canvas.getContext('webgl'", rendererSrc.indexOf('handleContextRestored'));
    const programsClearPos = rendererSrc.indexOf('this.programs.clear()', rendererSrc.indexOf('handleContextRestored'));
    expect(getContextPos).toBeGreaterThan(0);
    expect(programsClearPos).toBeGreaterThan(0);
    expect(getContextPos).toBeLessThan(programsClearPos);
  });
});

// ── 2.4b: FBO Completeness Check Helper ─────────────────────

describe('checkFBOComplete helper method (2.4)', () => {
  it('has checkFBOComplete private method', () => {
    expect(rendererSrc).toContain('private checkFBOComplete(gl: WebGLRenderingContext, label: string): boolean');
  });

  it('checks framebuffer status against FRAMEBUFFER_COMPLETE', () => {
    const checkMatch = rendererSrc.match(
      /private checkFBOComplete\([^)]+\)[^{]*\{([\s\S]*?)\n  \}/
    );
    expect(checkMatch).toBeTruthy();
    const body = checkMatch![1];
    expect(body).toContain('gl.checkFramebufferStatus(gl.FRAMEBUFFER)');
    expect(body).toContain('gl.FRAMEBUFFER_COMPLETE');
  });

  it('logs warning with hex status on failure', () => {
    const checkMatch = rendererSrc.match(
      /private checkFBOComplete\([^)]+\)[^{]*\{([\s\S]*?)\n  \}/
    );
    expect(checkMatch).toBeTruthy();
    const body = checkMatch![1];
    expect(body).toContain("console.warn(`FBO '${label}' incomplete: 0x${status.toString(16)}`");
  });

  it('returns false on incomplete FBO', () => {
    const checkMatch = rendererSrc.match(
      /private checkFBOComplete\([^)]+\)[^{]*\{([\s\S]*?)\n  \}/
    );
    expect(checkMatch).toBeTruthy();
    const body = checkMatch![1];
    expect(body).toContain('return false');
  });

  it('returns true on complete FBO', () => {
    const checkMatch = rendererSrc.match(
      /private checkFBOComplete\([^)]+\)[^{]*\{([\s\S]*?)\n  \}/
    );
    expect(checkMatch).toBeTruthy();
    const body = checkMatch![1];
    expect(body).toContain('return true');
  });
});

// ── 2.4c: FBO Init Sites Use checkFBOComplete ────────────────

describe('FBO init sites use checkFBOComplete (2.4)', () => {
  it('reaction-diffusion FBO init uses checkFBOComplete', () => {
    const rdInit = rendererSrc.match(
      /private initReactionDiffusion\(\)[\s\S]*?\n  \}/
    );
    expect(rdInit).toBeTruthy();
    expect(rdInit![0]).toContain("this.checkFBOComplete(gl, `reaction-diffusion-${i}`)");
  });

  it('post-process FBO init uses checkFBOComplete', () => {
    const postInit = rendererSrc.match(
      /private initPostProcessing\(\)[\s\S]*?\n  \}/
    );
    expect(postInit).toBeTruthy();
    expect(postInit![0]).toContain("this.checkFBOComplete(gl, 'post-process')");
  });

  it('bloom FBO init uses checkFBOComplete', () => {
    const bloomInit = rendererSrc.match(
      /private initBloom\(\)[\s\S]*?\n  \}/
    );
    expect(bloomInit).toBeTruthy();
    expect(bloomInit![0]).toContain("this.checkFBOComplete(gl, `bloom-${i}`)");
  });

  it('feedback FBO init uses checkFBOComplete', () => {
    const feedbackInit = rendererSrc.match(
      /private initFeedback\(\)[\s\S]*?\n  \}/
    );
    expect(feedbackInit).toBeTruthy();
    expect(feedbackInit![0]).toContain("this.checkFBOComplete(gl, 'feedback')");
  });

  it('layer compositing FBO init uses checkFBOComplete', () => {
    const layerInit = rendererSrc.match(
      /private initLayerCompositing\(\)[\s\S]*?\n  \}/
    );
    expect(layerInit).toBeTruthy();
    expect(layerInit![0]).toContain("this.checkFBOComplete(gl, `layer-${i}`)");
  });
});

describe('FBO init sets initialized flag to false on failure (2.4)', () => {
  it('reaction-diffusion sets rdInitialized = false on FBO failure', () => {
    const rdInit = rendererSrc.match(
      /private initReactionDiffusion\(\)[\s\S]*?\n  \}/
    );
    expect(rdInit).toBeTruthy();
    // checkFBOComplete returns false -> sets flag to false
    const body = rdInit![0];
    expect(body).toContain('if (!this.checkFBOComplete');
    expect(body).toContain('this.rdInitialized = false');
  });

  it('post-process sets postInitialized = false on FBO failure', () => {
    const postInit = rendererSrc.match(
      /private initPostProcessing\(\)[\s\S]*?\n  \}/
    );
    expect(postInit).toBeTruthy();
    const body = postInit![0];
    expect(body).toContain('if (!this.checkFBOComplete');
    expect(body).toContain('this.postInitialized = false');
  });

  it('bloom sets bloomInitialized = false on FBO failure', () => {
    const bloomInit = rendererSrc.match(
      /private initBloom\(\)[\s\S]*?\n  \}/
    );
    expect(bloomInit).toBeTruthy();
    const body = bloomInit![0];
    expect(body).toContain('if (!this.checkFBOComplete');
    expect(body).toContain('this.bloomInitialized = false');
  });

  it('feedback sets feedbackInitialized = false on FBO failure', () => {
    const feedbackInit = rendererSrc.match(
      /private initFeedback\(\)[\s\S]*?\n  \}/
    );
    expect(feedbackInit).toBeTruthy();
    const body = feedbackInit![0];
    expect(body).toContain('if (!this.checkFBOComplete');
    expect(body).toContain('this.feedbackInitialized = false');
  });

  it('layer compositing sets layerInitialized = false on FBO failure', () => {
    const layerInit = rendererSrc.match(
      /private initLayerCompositing\(\)[\s\S]*?\n  \}/
    );
    expect(layerInit).toBeTruthy();
    const body = layerInit![0];
    expect(body).toContain('if (!this.checkFBOComplete');
    expect(body).toContain('this.layerInitialized = false');
  });
});
