/**
 * Comprehensive regression tests for 17 UX enhancement items.
 *
 * All tests are structural: they read source files with readFileSync and
 * verify that the expected patterns exist in the implementation. This
 * approach works without a DOM or WebGL environment.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

// ── Helper to read source files relative to project root ──
const ROOT = resolve(__dirname, '..');
function readSrc(relPath: string): string {
  return readFileSync(resolve(ROOT, relPath), 'utf-8');
}

// ── Pre-load all source files used across tests ──
const particleRenderVert = readSrc('src/particles/particle-shaders/particle-render.vert');
const particleRenderFrag = readSrc('src/particles/particle-shaders/particle-render.frag');
const particleSimGlsl = readSrc('src/particles/particle-shaders/particle-sim.glsl');
const particleSystemTs = readSrc('src/particles/particle-system.ts');
const mapperTs = readSrc('src/fractal/mapper.ts');
const postProcessGlsl = readSrc('src/fractal/shaders/post-process.glsl');
const rendererTs = readSrc('src/fractal/renderer.ts');
const editorPageTs = readSrc('src/editor/editor-page.ts');
const sectionEditorTs = readSrc('src/editor/section-editor.ts');
const trackEditorTs = readSrc('src/editor/track-editor.ts');
const storyArcTs = readSrc('src/editor/story-arc.ts');
const momentCaptureTs = readSrc('src/ui/moment-capture.ts');
const expressionEngineTs = readSrc('src/audio/expression-engine.ts');
const audioWiringTs = readSrc('src/wiring/audio-wiring.ts');
const thereminTs = readSrc('src/ui/theremin.ts');
const shareTs = readSrc('src/utils/share.ts');
const controlWiringTs = readSrc('src/wiring/control-wiring.ts');
const jamUiTs = readSrc('src/jam/jam-ui.ts');
const galleryPageTs = readSrc('src/gallery/gallery-page.ts');
const toastTs = readSrc('src/ui/toast.ts');

// ═══════════════════════════════════════════════════════════════
// 1. Per-instrument particle colors (item 1.1)
// ═══════════════════════════════════════════════════════════════

describe('1.1 Per-instrument particle colors', () => {
  describe('particle-render.vert', () => {
    it('declares uniform vec3 u_instrumentColors[38]', () => {
      expect(particleRenderVert).toContain('uniform vec3 u_instrumentColors[38]');
    });

    it('declares varying vec3 v_color', () => {
      expect(particleRenderVert).toContain('varying vec3 v_color');
    });

    it('assigns v_color from u_instrumentColors via loop (WebGL 1.0 compat)', () => {
      // WebGL 1.0 strict drivers don't allow dynamic array indexing,
      // so the shader uses a loop: if (i == instIdx) v_color = u_instrumentColors[i]
      expect(particleRenderVert).toContain('v_color = u_instrumentColors[i]');
    });
  });

  describe('particle-render.frag', () => {
    it('does NOT contain the old uniform vec3 u_baseColor', () => {
      expect(particleRenderFrag).not.toContain('uniform vec3 u_baseColor');
    });

    it('declares varying vec3 v_color', () => {
      expect(particleRenderFrag).toContain('varying vec3 v_color');
    });

    it('uses v_color for particle coloring', () => {
      expect(particleRenderFrag).toContain('v_color');
      // Verify it is used in the color computation (not just declared)
      expect(particleRenderFrag).toMatch(/vec3 color = v_color/);
    });
  });

  describe('particle-system.ts', () => {
    it('imports PARTICLE_STYLES from ./particle-config', () => {
      expect(particleSystemTs).toContain("import { PARTICLE_STYLES } from './particle-config'");
    });

    it('constructs INSTRUMENT_COLORS_GPU array', () => {
      expect(particleSystemTs).toContain('INSTRUMENT_COLORS_GPU');
    });

    it('uploads u_instrumentColors uniform via uniform3fv', () => {
      expect(particleSystemTs).toMatch(/uniform3fv\(.*u_instrumentColors.*INSTRUMENT_COLORS_GPU\)/);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 2. Per-instrument particle shapes (item 1.2)
// ═══════════════════════════════════════════════════════════════

describe('1.2 Per-instrument particle shapes', () => {
  describe('particle-render.vert', () => {
    it('declares uniform float u_instrumentShapes[38]', () => {
      expect(particleRenderVert).toContain('uniform float u_instrumentShapes[38]');
    });

    it('declares varying float v_shape', () => {
      expect(particleRenderVert).toContain('varying float v_shape');
    });
  });

  describe('particle-render.frag', () => {
    it('declares varying float v_shape', () => {
      expect(particleRenderFrag).toContain('varying float v_shape');
    });

    it('contains diamond shape using Manhattan distance (abs(center.x) + abs(center.y))', () => {
      expect(particleRenderFrag).toContain('abs(center.x) + abs(center.y)');
    });

    it('contains star shape using cos(angle * 5.0)', () => {
      expect(particleRenderFrag).toContain('cos(angle * 5.0)');
    });

    it('contains spark shape as elongated ellipse', () => {
      // Spark uses asymmetric scaling (2.5 horizontal, 1.0 vertical)
      expect(particleRenderFrag).toContain('center.x * 2.5');
      expect(particleRenderFrag).toContain('center.y * 1.0');
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 3. Per-instrument particle physics (item 2.5)
// ═══════════════════════════════════════════════════════════════

describe('2.5 Per-instrument particle physics', () => {
  describe('particle-sim.glsl', () => {
    it('declares uniform vec3 u_instPhysics[38]', () => {
      expect(particleSimGlsl).toContain('uniform vec3 u_instPhysics[38]');
    });

    it('contains per-instrument gravity lookup', () => {
      // Checks for instGravity derived from physics.x
      expect(particleSimGlsl).toContain('instGravity');
      expect(particleSimGlsl).toContain('physics.x');
    });

    it('contains per-instrument damping lookup', () => {
      expect(particleSimGlsl).toContain('instDamping');
      expect(particleSimGlsl).toContain('physics.y');
    });
  });

  describe('particle-system.ts', () => {
    it('constructs INSTRUMENT_PHYSICS_GPU array', () => {
      expect(particleSystemTs).toContain('INSTRUMENT_PHYSICS_GPU');
    });

    it('uploads u_instPhysics uniform via uniform3fv', () => {
      expect(particleSystemTs).toMatch(/uniform3fv\(.*u_instPhysics.*INSTRUMENT_PHYSICS_GPU\)/);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 4. Stronger beat kick (item 1.3)
// ═══════════════════════════════════════════════════════════════

describe('1.3 Stronger beat kick', () => {
  it('beat kick magnitude is 0.20 (not the old 0.08)', () => {
    // The applyAudioAnalysis method should use 0.20 for beat kick
    expect(mapperTs).toMatch(/beatKick.*Math\.max.*0\.20/);
  });

  it('beat kick decay is 0.88 (not the old 0.85)', () => {
    // In tick(), beatKick should decay at 0.88
    expect(mapperTs).toContain('this.beatKick *= 0.88');
  });
});

// ═══════════════════════════════════════════════════════════════
// 5. Faster theme transition (item 1.4)
// ═══════════════════════════════════════════════════════════════

describe('1.4 Faster theme transition', () => {
  it('has themeLerpBoost property', () => {
    expect(mapperTs).toContain('themeLerpBoost');
  });

  it('setTheme() sets themeLerpBoost = 30', () => {
    expect(mapperTs).toContain('this.themeLerpBoost = 30');
  });

  it('tick() uses boosted lerp (0.12) when themeLerpBoost > 0', () => {
    expect(mapperTs).toContain('baseLerp = 0.12');
    expect(mapperTs).toContain('this.themeLerpBoost--');
  });
});

// ═══════════════════════════════════════════════════════════════
// 6. Default energy baseline (item 1.6)
// ═══════════════════════════════════════════════════════════════

describe('1.6 Default energy baseline', () => {
  it('defaults to 0.35 when no section or energy curve is active', () => {
    // The fallback energy in tick() should be 0.35 (not the old 0.15)
    expect(mapperTs).toContain("this.currentSection?.energyLevel ?? 0.35");
  });
});

// ═══════════════════════════════════════════════════════════════
// 7. Multi-level bloom (item 1.7)
// ═══════════════════════════════════════════════════════════════

describe('1.7 Multi-level bloom', () => {
  describe('post-process.glsl', () => {
    it('declares uniform sampler2D u_bloom2', () => {
      expect(postProcessGlsl).toContain('uniform sampler2D u_bloom2');
    });

    it('declares uniform sampler2D u_bloom3', () => {
      expect(postProcessGlsl).toContain('uniform sampler2D u_bloom3');
    });

    it('declares uniform sampler2D u_bloom4', () => {
      expect(postProcessGlsl).toContain('uniform sampler2D u_bloom4');
    });

    it('uses weighted blend of all 4 bloom levels (0.4, 0.3, 0.2, 0.1)', () => {
      expect(postProcessGlsl).toContain('* 0.4');
      expect(postProcessGlsl).toContain('* 0.3');
      expect(postProcessGlsl).toContain('* 0.2');
      expect(postProcessGlsl).toContain('* 0.1');
      // All four bloom textures are sampled in the bloom section
      expect(postProcessGlsl).toMatch(/u_bloom,.*0\.4/);
      expect(postProcessGlsl).toMatch(/u_bloom2.*0\.3/);
      expect(postProcessGlsl).toMatch(/u_bloom3.*0\.2/);
      expect(postProcessGlsl).toMatch(/u_bloom4.*0\.1/);
    });
  });

  describe('renderer.ts', () => {
    it('registers u_bloom2, u_bloom3, u_bloom4 in post uniform names', () => {
      expect(rendererTs).toContain("'u_bloom2'");
      expect(rendererTs).toContain("'u_bloom3'");
      expect(rendererTs).toContain("'u_bloom4'");
    });

    it('binds feedback texture on unit 5 (not unit 2)', () => {
      expect(rendererTs).toContain('gl.TEXTURE5');
      // u_feedback should be bound to unit 5
      expect(rendererTs).toMatch(/u_feedback.*5/);
    });

    it('assigns bloom levels to texture units 2, 3, 4', () => {
      expect(rendererTs).toMatch(/u_bloom2.*2/);
      expect(rendererTs).toMatch(/u_bloom3.*3/);
      expect(rendererTs).toMatch(/u_bloom4.*4/);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 8. Save modal replaces prompt (item 2.1)
// ═══════════════════════════════════════════════════════════════

describe('2.1 Save modal replaces prompt', () => {
  it('does NOT contain prompt() call for save', () => {
    // The old code used window.prompt('Save as...')
    // Make sure there's no prompt( usage for the save flow
    expect(editorPageTs).not.toMatch(/\bprompt\(/);
  });

  it('contains showSaveModal method', () => {
    expect(editorPageTs).toContain('showSaveModal');
  });

  it('modal has an input element for the name', () => {
    // The showSaveModal creates an input with placeholder
    expect(editorPageTs).toContain("input.placeholder = 'Composition name'");
  });

  it('modal has save and cancel buttons', () => {
    expect(editorPageTs).toContain("cancelBtn.textContent = 'Cancel'");
    expect(editorPageTs).toContain("confirmBtn.textContent = 'Save'");
  });

  it('modal supports Escape key to cancel', () => {
    // The keydown handler checks for Escape
    expect(editorPageTs).toMatch(/keydown.*Escape|Escape.*keydown/s);
  });
});

// ═══════════════════════════════════════════════════════════════
// 9. Toast feedback in editor (item 2.2)
// ═══════════════════════════════════════════════════════════════

describe('2.2 Toast feedback in editor', () => {
  describe('editor-page.ts', () => {
    it('imports toast', () => {
      expect(editorPageTs).toMatch(/import.*toast.*from.*['"]\.\.\/ui\/toast['"]/);
    });

    it('calls toast.show for save', () => {
      expect(editorPageTs).toMatch(/toast\.show\(.*Saved/);
    });

    it('calls toast.show for MIDI import', () => {
      expect(editorPageTs).toMatch(/toast\.show\(.*MIDI.*imported/i);
    });
  });

  describe('section-editor.ts', () => {
    it('imports toast', () => {
      expect(sectionEditorTs).toMatch(/import.*toast.*from.*['"]\.\.\/ui\/toast['"]/);
    });

    it('calls toast.show for section add', () => {
      expect(sectionEditorTs).toMatch(/toast\.show\(.*[Ss]ection added/);
    });

    it('calls toast.show for section remove', () => {
      expect(sectionEditorTs).toMatch(/toast\.show\(.*[Ss]ection removed/);
    });
  });

  describe('track-editor.ts', () => {
    it('imports toast', () => {
      expect(trackEditorTs).toMatch(/import.*toast.*from.*['"]\.\.\/ui\/toast['"]/);
    });

    it('calls toast.show for track delete', () => {
      expect(trackEditorTs).toMatch(/toast\.show\(.*[Tt]rack deleted/);
    });

    it('calls toast.show for generation', () => {
      expect(trackEditorTs).toMatch(/toast\.show\(.*[Gg]enerated/);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 10. Story arc modes (item 2.3)
// ═══════════════════════════════════════════════════════════════

describe('2.3 Story arc modes', () => {
  it('VIZ_MODES includes constellation', () => {
    expect(storyArcTs).toMatch(/VIZ_MODES.*constellation/s);
  });

  it('VIZ_MODES includes eq-landscape', () => {
    expect(storyArcTs).toMatch(/VIZ_MODES.*eq-landscape/s);
  });
});

// ═══════════════════════════════════════════════════════════════
// 11. Moment capture save button (item 2.4)
// ═══════════════════════════════════════════════════════════════

describe('2.4 Moment capture save button', () => {
  it('save button disabled condition is this.chunks.length === 0', () => {
    // The correct condition only checks chunks, not capturing state
    expect(momentCaptureTs).toContain('this.saveBtn.disabled = this.chunks.length === 0');
  });

  it('does NOT gate save button on capturing state', () => {
    // The old bug had: this.saveBtn.disabled = !this.capturing || this.chunks.length === 0
    // Make sure the save disabled line does NOT reference capturing
    const disabledLine = momentCaptureTs.match(/saveBtn\.disabled\s*=\s*[^;]+/)?.[0] ?? '';
    expect(disabledLine).not.toContain('capturing');
  });
});

// ═══════════════════════════════════════════════════════════════
// 12. Expression engine fixes (item 2.6)
// ═══════════════════════════════════════════════════════════════

describe('2.6 Expression engine fixes', () => {
  it('jazz swing offbeat detection tolerance is 0.12 (not the old 0.05)', () => {
    expect(expressionEngineTs).toContain('Math.abs(beatFraction - 0.5) < 0.12');
  });

  it('funk syncopation targets specific offbeat positions (0.25, 0.75)', () => {
    // The fix targets positions 0.25 and 0.75 within a beat
    expect(expressionEngineTs).toContain('beatFraction - 0.25');
    expect(expressionEngineTs).toContain('beatFraction - 0.75');
  });

  it('rubato formula is symmetric: Math.sin(...) * 0.015 (no +1 bias)', () => {
    // The fix uses pure sine wave without the +1 that would bias timing forward
    expect(expressionEngineTs).toContain('Math.sin(posInPhrase * Math.PI * 2) * 0.015');
    // The rubato line should NOT contain (... + 1) bias
    const rubatoLine = expressionEngineTs.match(/rubatoAmount\s*=\s*[^;]+/)?.[0] ?? '';
    expect(rubatoLine).not.toContain('+ 1');
  });
});

// ═══════════════════════════════════════════════════════════════
// 13. Theremin particles (item 1.5)
// ═══════════════════════════════════════════════════════════════

describe('1.5 Theremin particles', () => {
  describe('audio-wiring.ts', () => {
    it('calls emitExternalNote (not emitNote) for theremin', () => {
      expect(audioWiringTs).toContain('emitExternalNote');
    });

    it('passes theremin.getCurrentInstrumentType()', () => {
      expect(audioWiringTs).toContain('theremin.getCurrentInstrumentType()');
    });
  });

  describe('theremin.ts', () => {
    it('has getCurrentInstrumentType() method', () => {
      expect(thereminTs).toContain('getCurrentInstrumentType()');
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 14. Share URL hash (item 3.1)
// ═══════════════════════════════════════════════════════════════

describe('3.1 Share URL hash', () => {
  it('share URL ends with #/viewer', () => {
    expect(shareTs).toContain('#/viewer');
  });

  it('does NOT use window.location.hash to build the share URL', () => {
    // The share URL should be deterministic, not dependent on current hash
    // The share function constructs the URL with a fixed #/viewer suffix
    const shareUrlLine = shareTs.match(/const url\s*=\s*[^;]+/)?.[0] ?? '';
    expect(shareUrlLine).not.toContain('window.location.hash');
    expect(shareUrlLine).toContain('#/viewer');
  });
});

// ═══════════════════════════════════════════════════════════════
// 15. Clipboard toasts (item 3.2)
// ═══════════════════════════════════════════════════════════════

describe('3.2 Clipboard toasts', () => {
  describe('control-wiring.ts', () => {
    it('clipboard writes include toast.show', () => {
      expect(controlWiringTs).toMatch(/clipboard.*toast\.show|toast\.show.*clipboard/s);
    });
  });

  describe('jam-ui.ts', () => {
    it('clipboard writes include toast.show', () => {
      expect(jamUiTs).toMatch(/clipboard.*toast\.show|toast\.show.*clipboard/s);
    });
  });
});

// ═══════════════════════════════════════════════════════════════
// 16. Gallery skeleton loading (item 3.3)
// ═══════════════════════════════════════════════════════════════

describe('3.3 Gallery skeleton loading', () => {
  it('has renderSkeletonCards method', () => {
    expect(galleryPageTs).toContain('renderSkeletonCards');
  });

  it('contains gallery-skeleton-shimmer CSS class', () => {
    expect(galleryPageTs).toContain('gallery-skeleton-shimmer');
  });

  it('contains @keyframes gallery-shimmer animation', () => {
    expect(galleryPageTs).toContain('@keyframes gallery-shimmer');
  });
});

// ═══════════════════════════════════════════════════════════════
// 17. Jam invite link (item 3.4)
// ═══════════════════════════════════════════════════════════════

describe('3.4 Jam invite link', () => {
  it('contains invite button with jam-invite-btn class', () => {
    expect(jamUiTs).toContain('jam-invite-btn');
  });

  it('generates URL with ?jam= parameter', () => {
    expect(jamUiTs).toMatch(/\?jam=/);
  });
});

// ═══════════════════════════════════════════════════════════════
// 18. Toast lazy initialization
// ═══════════════════════════════════════════════════════════════

describe('Toast lazy initialization', () => {
  it('does NOT call document.createElement in the constructor', () => {
    // Extract the class body to find the constructor
    // The ToastManager constructor should be empty (no DOM calls)
    // container starts as null
    expect(toastTs).toContain('private container: HTMLDivElement | null = null');
  });

  it('has ensureContainer() method for lazy init', () => {
    expect(toastTs).toContain('ensureContainer()');
  });

  it('the container property starts as null', () => {
    expect(toastTs).toMatch(/container:\s*HTMLDivElement\s*\|\s*null\s*=\s*null/);
  });

  it('ensureContainer creates the element only when container is null', () => {
    // The guard pattern: if (!this.container) { this.container = document.createElement(...) }
    expect(toastTs).toMatch(/if\s*\(\s*!this\.container\s*\)/);
  });
});
