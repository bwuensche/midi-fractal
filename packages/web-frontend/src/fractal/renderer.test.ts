/**
 * Regression tests for FractalRenderer crash & data-loss prevention:
 * - WebGL context loss handling (Fix 3)
 * - WebGL resource cleanup on resize (Fix 4)
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// Read renderer source for structural analysis (since we can't instantiate WebGL in Node)
const rendererSrc = readFileSync(
  resolve(__dirname, 'renderer.ts'), 'utf-8'
);

// ── Fix 3: WebGL Context Loss Handling ─────────────────────────

describe('WebGL context loss handling (structural)', () => {
  it('registers webglcontextlost listener in constructor', () => {
    expect(rendererSrc).toContain("addEventListener('webglcontextlost'");
  });

  it('registers webglcontextrestored listener in constructor', () => {
    expect(rendererSrc).toContain("addEventListener('webglcontextrestored'");
  });

  it('removes context listeners in destroy()', () => {
    expect(rendererSrc).toContain("removeEventListener('webglcontextlost'");
    expect(rendererSrc).toContain("removeEventListener('webglcontextrestored'");
  });

  it('has contextLost flag defaulting to false', () => {
    expect(rendererSrc).toContain('private contextLost = false');
  });

  it('render() returns early when contextLost is true', () => {
    expect(rendererSrc).toContain('if (this.contextLost) return');
  });

  it('handleContextLost calls preventDefault to request restore', () => {
    expect(rendererSrc).toContain('event.preventDefault()');
    expect(rendererSrc).toContain('this.contextLost = true');
  });

  it('handleContextRestored clears all resource references', () => {
    // Should null out all program references without calling gl.delete*
    expect(rendererSrc).toContain('this.programs.clear()');
    expect(rendererSrc).toContain('this.rdSimProgram = null');
    expect(rendererSrc).toContain('this.postProgram = null');
    expect(rendererSrc).toContain('this.bloomProgram = null');
    expect(rendererSrc).toContain('this.compositeProgram = null');
    expect(rendererSrc).toContain('this.vertexBuffer = null');
  });

  it('handleContextRestored resets all initialized flags', () => {
    expect(rendererSrc).toContain('this.rdInitialized = false');
    expect(rendererSrc).toContain('this.postInitialized = false');
    expect(rendererSrc).toContain('this.bloomInitialized = false');
    expect(rendererSrc).toContain('this.feedbackInitialized = false');
    expect(rendererSrc).toContain('this.layerInitialized = false');
  });

  it('handleContextRestored nulls FBO/texture arrays', () => {
    // Should set arrays to empty (references already invalid after context loss)
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.rdFBOs = \[\]/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.rdTextures = \[\]/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.bloomFBOs = \[\]/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.bloomTextures = \[\]/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.layerFBOs = \[\]/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.layerTextures = \[\]/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.postFBO = null/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.postTexture = null/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.feedbackFBO = null/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.feedbackTexture = null/);
  });

  it('handleContextRestored calls setupGeometry and resize for recovery', () => {
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.setupGeometry\(\)/);
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.resize\(\)/);
  });

  it('handleContextRestored clears contextLost flag', () => {
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.contextLost = false/);
  });

  it('handleContextRestored fires onContextRestored callback', () => {
    expect(rendererSrc).toMatch(/handleContextRestored[\s\S]*?this\.onContextRestoredCb\(\)/);
  });

  it('exposes setOnContextRestored for external systems', () => {
    expect(rendererSrc).toContain('setOnContextRestored(cb:');
  });

  it('exposes isContextLost() getter', () => {
    expect(rendererSrc).toContain('isContextLost()');
    expect(rendererSrc).toContain('return this.contextLost');
  });
});

// ── Fix 4: WebGL Resource Cleanup on Resize ────────────────────

describe('WebGL resource cleanup on resize (structural)', () => {
  it('has FBO-only cleanup for post-processing (preserves program)', () => {
    expect(rendererSrc).toContain('cleanupPostProcessingFBOs()');
    // FBO-only method should NOT delete postProgram — extract between method signature and next private method
    const fboOnlyMatch = rendererSrc.match(
      /cleanupPostProcessingFBOs\(\): void \{([\s\S]*?)\n  \}\n/
    );
    expect(fboOnlyMatch).toBeTruthy();
    expect(fboOnlyMatch![1]).not.toContain('deleteProgram');
    expect(fboOnlyMatch![1]).not.toContain('postProgram');
  });

  it('has FBO-only cleanup for bloom (preserves program)', () => {
    expect(rendererSrc).toContain('cleanupBloomFBOs()');
    const fboOnlyMatch = rendererSrc.match(
      /cleanupBloomFBOs\(\): void \{([\s\S]*?)\n  \}\n/
    );
    expect(fboOnlyMatch).toBeTruthy();
    expect(fboOnlyMatch![1]).not.toContain('deleteProgram');
    expect(fboOnlyMatch![1]).not.toContain('bloomProgram');
  });

  it('has FBO-only cleanup for layer compositing (preserves program)', () => {
    expect(rendererSrc).toContain('cleanupLayerCompositingFBOs()');
    const fboOnlyMatch = rendererSrc.match(
      /cleanupLayerCompositingFBOs\(\): void \{([\s\S]*?)\n  \}\n/
    );
    expect(fboOnlyMatch).toBeTruthy();
    expect(fboOnlyMatch![1]).not.toContain('deleteProgram');
    expect(fboOnlyMatch![1]).not.toContain('compositeProgram');
  });

  it('has FBO-only cleanup for reaction-diffusion (preserves program)', () => {
    expect(rendererSrc).toContain('cleanupReactionDiffusionFBOs()');
    const fboOnlyMatch = rendererSrc.match(
      /cleanupReactionDiffusionFBOs\(\): void \{([\s\S]*?)\n  \}\n/
    );
    expect(fboOnlyMatch).toBeTruthy();
    expect(fboOnlyMatch![1]).not.toContain('deleteProgram');
    expect(fboOnlyMatch![1]).not.toContain('rdSimProgram');
  });

  it('resize() uses FBO-only cleanup (not full cleanup)', () => {
    // Extract the resize() method body
    const resizeMatch = rendererSrc.match(/\n  resize\(\)[^}]*\{([\s\S]*?)\n  \}/);
    expect(resizeMatch).toBeTruthy();
    const resizeBody = resizeMatch![1];

    // Should use FBO-only variants
    expect(resizeBody).toContain('cleanupReactionDiffusionFBOs()');
    expect(resizeBody).toContain('cleanupPostProcessingFBOs()');
    expect(resizeBody).toContain('cleanupBloomFBOs()');
    expect(resizeBody).toContain('cleanupLayerCompositingFBOs()');

    // Should NOT use full cleanup (which deletes programs)
    expect(resizeBody).not.toContain('cleanupReactionDiffusion()');
    expect(resizeBody).not.toContain('cleanupPostProcessing()');
    expect(resizeBody).not.toContain('cleanupBloom()');
    expect(resizeBody).not.toContain('cleanupLayerCompositing()');
  });

  it('init methods skip program compilation if program already exists', () => {
    // Post-processing
    expect(rendererSrc).toContain('if (!this.postProgram)');
    // Bloom
    expect(rendererSrc).toContain('if (!this.bloomProgram)');
    // Layer compositing
    expect(rendererSrc).toContain('if (!this.compositeProgram)');
    // Reaction diffusion
    expect(rendererSrc).toContain('if (!this.rdSimProgram)');
  });

  it('destroy() still uses full cleanup (deletes programs)', () => {
    const destroyMatch = rendererSrc.match(/destroy\(\) \{([\s\S]*?)\n  \}\n/);
    expect(destroyMatch).toBeTruthy();
    const destroyBody = destroyMatch![1];

    // destroy should use full cleanup methods (not FBO-only variants)
    expect(destroyBody).toContain('this.cleanupReactionDiffusion()');
    expect(destroyBody).toContain('this.cleanupBloom()');
    expect(destroyBody).toContain('this.cleanupPostProcessing()');
    expect(destroyBody).toContain('this.cleanupLayerCompositing()');
  });
});

// ── Fix 2: Render Loop Protection (main.ts structural) ─────────

describe('Render loop protection (structural)', () => {
  const mainSrc = readFileSync(
    resolve(__dirname, '../main.ts'), 'utf-8'
  );

  it('runVisualFrame has try/catch around rendering body', () => {
    expect(mainSrc).toMatch(/function runVisualFrame[\s\S]*?try\s*\{/);
    expect(mainSrc).toMatch(/\}\s*catch\s*\(err\)/);
  });

  it('perfMonitor.endFrame() is called outside the try block (always executes)', () => {
    // endFrame should be after the catch block, not inside try
    expect(mainSrc).toMatch(/catch[\s\S]*?\}\s*\n\s*try \{ perfMonitor\.endFrame\(\)/);
  });

  it('deduplicates errors using lastRenderError tracking', () => {
    expect(mainSrc).toContain('lastRenderError');
    expect(mainSrc).toContain('renderErrorCount');
  });

  it('resets error state on successful frame', () => {
    expect(mainSrc).toMatch(/lastRenderError = null/);
    expect(mainSrc).toMatch(/renderErrorCount = 0/);
  });

  it('context restore wiring reinitializes particle system', () => {
    expect(mainSrc).toContain('setOnContextRestored');
    expect(mainSrc).toContain('particleSystem.destroy()');
    expect(mainSrc).toContain('particleSystem.init()');
  });
});
