/**
 * Tier 2 regression tests for ParticleSystem:
 * - Fix 3: Eliminate GPU pipeline stalls (no gl.getParameter in render)
 * - Fix 4: Batch particle spawn texture uploads
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

const particleSrc = readFileSync(
  resolve(__dirname, 'particle-system.ts'), 'utf-8'
);

// ── Fix 3: No gl.getParameter stalls in render ─────────────────

describe('GPU pipeline stall prevention in render (structural)', () => {
  // Extract the render() method body
  const renderMatch = particleSrc.match(
    /\n  render\(([\s\S]*?)\n  \}\n/
  );
  const renderBody = renderMatch ? renderMatch[1] : '';

  it('render() method does NOT contain gl.getParameter', () => {
    expect(renderBody).not.toContain('gl.getParameter');
  });

  it('render() does NOT save blend state variables', () => {
    expect(renderBody).not.toContain('prevBlend');
    expect(renderBody).not.toContain('prevBlendSrcRGB');
    expect(renderBody).not.toContain('prevBlendDstRGB');
    expect(renderBody).not.toContain('prevBlendSrcAlpha');
    expect(renderBody).not.toContain('prevBlendDstAlpha');
  });

  it('render() does NOT use blendFuncSeparate for restore', () => {
    expect(renderBody).not.toContain('blendFuncSeparate');
  });

  it('render() restores known blend state directly', () => {
    // After drawing, should restore premultiplied alpha blend:
    // gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    expect(renderBody).toContain('gl.ONE, gl.ONE_MINUS_SRC_ALPHA');
  });

  it('render() still enables additive blending for particles', () => {
    expect(renderBody).toContain('gl.SRC_ALPHA, gl.ONE');
  });
});

// ── Fix 4: Batch particle spawn uploads ─────────────────────────

describe('Batch particle spawn texture uploads (structural)', () => {
  it('processSpawns has batch optimization path for large spawn counts', () => {
    expect(particleSrc).toContain('this.spawnQueue.length <= 8');
  });

  it('processSpawns groups spawns by row for batching', () => {
    expect(particleSrc).toContain('rowGroups');
  });

  it('batch path uses row-wide texSubImage2D with width > 1', () => {
    // Should upload with computed width for multi-pixel row spans
    const batchSection = particleSrc.match(
      /rowGroups[\s\S]*?texSubImage2D[\s\S]*?width, 1/
    );
    expect(batchSection).toBeTruthy();
  });

  it('has uploadSingleSpawn helper for non-batched path', () => {
    expect(particleSrc).toContain('private uploadSingleSpawn(');
  });

  it('has uploadSingleSpawnAt helper for positioned uploads', () => {
    expect(particleSrc).toContain('private uploadSingleSpawnAt(');
  });

  it('small spawn counts (<= 8) use simple per-pixel path', () => {
    // The simple path should call uploadSingleSpawn directly
    const simplePathMatch = particleSrc.match(
      /if \(this\.spawnQueue\.length <= 8\) \{[\s\S]*?uploadSingleSpawn/
    );
    expect(simplePathMatch).toBeTruthy();
  });
});
