import vertexSrc from './shaders/vertex.glsl';
import mandelbrotSrc from './shaders/mandelbrot.glsl';
import juliaSrc from './shaders/julia.glsl';
import domainWarpSrc from './shaders/domain-warp.glsl';
import voronoiSrc from './shaders/voronoi.glsl';
import flowFieldSrc from './shaders/flow-field.glsl';
import kaleidoscopeSrc from './shaders/kaleidoscope.glsl';
import rdRenderSrc from './shaders/reaction-diffusion-render.glsl';
import rdSimSrc from './shaders/reaction-diffusion-sim.glsl';
import constellationSrc from './shaders/constellation.glsl';
import eqLandscapeSrc from './shaders/eq-landscape.glsl';
import postProcessSrc from './shaders/post-process.glsl';
import bloomBlurSrc from './shaders/bloom-blur.glsl';
import compositeSrc from './shaders/composite.glsl';
import type { VisualizationType } from '../types';

// Default cosmic palette values
const COSMIC_PALETTE: [number, number, number][] = [
  [0.035, 0.045, 0.16],
  [0.08, 0.2, 0.6],
  [0.35, 0.15, 0.55],
  [0.85, 0.7, 0.22],
  [1.0, 1.0, 1.0],
  [0.035, 0.045, 0.16],
];

export interface FractalParams {
  center: [number, number];
  zoom: number;
  maxIterations: number;
  colorShift: number;
  colorCycles: number;
  juliaC: [number, number];
  time: number;
  palette?: [number, number, number][];  // 6 RGB triplets
  interiorColor?: [number, number, number];
  glowColor?: [number, number, number];
  audioBass?: number;
  audioEnergy?: number;
  bloomIntensity?: number;
  vignetteStrength?: number;
  chromaticAmount?: number;
  trailAmount?: number;       // 0-0.85, motion trail persistence
  anamorphicStreak?: number;  // 0-1, horizontal bloom streak
  // Visual transition params
  flashColor?: [number, number, number];
  flashIntensity?: number;
  rippleCenter?: [number, number];
  rippleAmount?: number;
  // Symmetry params
  symmetryMode?: number;     // 0=off, 1=horiz, 2=vert, 3=radial-4, 4=radial-6, 5=radial-8
  symmetryAmount?: number;   // 0-1 blend
  // Gravity well params (A1)
  gravityPoint?: [number, number]; // Normalized 0-1 screen position
  gravityStrength?: number;        // 0-1 displacement strength
  // Beat shatter (A2)
  shatterAmount?: number;          // 0-1, decaying on beats
  // Beat FX mode
  beatPulseAmount?: number;        // 0-1, decaying brightness pulse
  beatFxModeInt?: number;          // 0=none, 1=shatter, 2=pulse, 3=ripple
  // Layer compositing params (optional - only used when dual-layer active)
  layerSetup?: {
    layer0Mode: VisualizationType;
    layer1Mode: VisualizationType;
    layer1Opacity: number;
    blendMode: number;  // 0-4 matching shader enum
  };
}

interface ProgramInfo {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
  posLoc: number; // cached a_position attribute location
}

export class FractalRenderer {
  private gl: WebGLRenderingContext;
  private canvas: HTMLCanvasElement;
  private programs: Map<string, ProgramInfo> = new Map();
  private activeMode: VisualizationType = 'julia';

  private params: FractalParams = {
    center: [0.0, 0.0],
    zoom: 0.35,
    maxIterations: 200,
    colorShift: 0.0,
    colorCycles: 1.5,
    juliaC: [-0.4, 0.6],
    time: 0.0,
    palette: COSMIC_PALETTE.map(c => [...c] as [number, number, number]),
    interiorColor: [0.02, 0.03, 0.08],
    glowColor: [0.12, 0.08, 0.2],
  };

  // Reaction-diffusion FBO ping-pong state
  private rdFBOs: WebGLFramebuffer[] = [];
  private rdTextures: WebGLTexture[] = [];
  private rdPingPong: number = 0;
  private rdSimProgram: ProgramInfo | null = null;
  private rdInitialized: boolean = false;

  // Post-processing FBO state
  private postFBO: WebGLFramebuffer | null = null;
  private postTexture: WebGLTexture | null = null;
  private postProgram: ProgramInfo | null = null;
  private postInitialized: boolean = false;

  // Multi-pass Kawase bloom FBOs (4 levels: 1/2, 1/4, 1/8, 1/16)
  private bloomFBOs: WebGLFramebuffer[] = [];
  private bloomTextures: WebGLTexture[] = [];
  private bloomProgram: ProgramInfo | null = null;
  private bloomInitialized: boolean = false;

  // Feedback FBO for motion trails
  private feedbackFBO: WebGLFramebuffer | null = null;
  private feedbackTexture: WebGLTexture | null = null;
  private feedbackInitialized: boolean = false;

  // Multi-layer compositing FBO state
  private layerFBOs: WebGLFramebuffer[] = [];
  private layerTextures: WebGLTexture[] = [];
  private compositeProgram: ProgramInfo | null = null;
  private layerInitialized: boolean = false;

  // Vertex buffer reference for explicit rebinding between passes
  private vertexBuffer: WebGLBuffer | null = null;

  // Callback invoked after fractal renders to postFBO but before post-process pass.
  // Used by the particle system to render particles into the same FBO, so they
  // receive bloom and other post-process effects for free.
  private beforePostProcessCb: (() => void) | null = null;

  // Bound resize listener for proper cleanup
  private resizeListener = () => this.resize();

  // WebGL context loss state
  private contextLost = false;
  private contextLostListener = (e: Event) => this.handleContextLost(e);
  private contextRestoredListener = () => this.handleContextRestored();
  private onContextRestoredCb: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL not supported');
    this.gl = gl;

    this.setupGeometry();
    this.resize();
    window.addEventListener('resize', this.resizeListener);
    canvas.addEventListener('webglcontextlost', this.contextLostListener);
    canvas.addEventListener('webglcontextrestored', this.contextRestoredListener);
  }

  private handleContextLost(event: Event): void {
    event.preventDefault(); // tells browser to attempt restore
    this.contextLost = true;
    console.warn('[FractalRenderer] WebGL context lost');
  }

  private handleContextRestored(): void {
    console.info('[FractalRenderer] WebGL context restored — reinitializing resources');

    // Re-acquire GL context
    const newGl = this.canvas.getContext('webgl', { preserveDrawingBuffer: true }) as WebGLRenderingContext;
    if (!newGl) {
      console.error('[FractalRenderer] Failed to re-acquire WebGL context — rendering permanently disabled');
      // contextLost stays true, preventing any future render() calls
      return;
    }
    this.gl = newGl;

    // All WebGL resources are already invalid — null out references without calling gl.delete*
    this.programs.clear();
    this.rdFBOs = [];
    this.rdTextures = [];
    this.rdSimProgram = null;
    this.rdPingPong = 0;
    this.rdInitialized = false;
    this.postFBO = null;
    this.postTexture = null;
    this.postProgram = null;
    this.postInitialized = false;
    this.bloomFBOs = [];
    this.bloomTextures = [];
    this.bloomProgram = null;
    this.bloomInitialized = false;
    this.feedbackFBO = null;
    this.feedbackTexture = null;
    this.feedbackInitialized = false;
    this.layerFBOs = [];
    this.layerTextures = [];
    this.compositeProgram = null;
    this.layerInitialized = false;
    this.vertexBuffer = null;

    // Re-create geometry and resize (which recreates FBOs on demand)
    this.setupGeometry();
    this.resize();

    this.contextLost = false;
    if (this.onContextRestoredCb) this.onContextRestoredCb();
  }

  /** Register a callback to fire when WebGL context is restored (e.g. to reinit particle system). */
  setOnContextRestored(cb: (() => void) | null): void {
    this.onContextRestoredCb = cb;
  }

  isContextLost(): boolean {
    return this.contextLost;
  }

  private checkFBOComplete(gl: WebGLRenderingContext, label: string): boolean {
    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      console.warn(`FBO '${label}' incomplete: 0x${status.toString(16)}`);
      return false;
    }
    return true;
  }

  private getFragmentSource(mode: VisualizationType): string {
    switch (mode) {
      case 'mandelbrot': return mandelbrotSrc;
      case 'julia': return juliaSrc;
      case 'domain-warp': return domainWarpSrc;
      case 'voronoi': return voronoiSrc;
      case 'flow-field': return flowFieldSrc;
      case 'kaleidoscope': return kaleidoscopeSrc;
      case 'reaction-diffusion': return rdRenderSrc;
      case 'constellation': return constellationSrc;
      case 'eq-landscape': return eqLandscapeSrc;
      default:
        console.warn(`Unknown visualization mode: ${mode}, falling back to julia`);
        return juliaSrc;
    }
  }

  private getProgram(mode: VisualizationType): ProgramInfo {
    const cached = this.programs.get(mode);
    if (cached) return cached;

    const fragSrc = this.getFragmentSource(mode);
    const info = this.createProgram(vertexSrc, fragSrc);
    this.programs.set(mode, info);
    return info;
  }

  private createShader(type: number, source: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`Shader compile error: ${info}`);
    }
    return shader;
  }

  private createProgram(vertSrc: string, fragSrc: string): ProgramInfo {
    const gl = this.gl;
    const vs = this.createShader(gl.VERTEX_SHADER, vertSrc);
    const fs = this.createShader(gl.FRAGMENT_SHADER, fragSrc);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    // Shaders can be deleted after linking (they remain attached until program is deleted)
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error(`Program link error: ${info}`);
    }

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const uniformNames = [
      'u_resolution', 'u_center', 'u_zoom', 'u_maxIterations',
      'u_colorShift', 'u_colorCycles', 'u_time', 'u_juliaC',
      'u_palette[0]', 'u_palette[1]', 'u_palette[2]', 'u_palette[3]', 'u_palette[4]', 'u_palette[5]',
      'u_interiorColor', 'u_glowColor',
      'u_audioBass', 'u_audioEnergy',
      'u_state',
    ];
    for (const name of uniformNames) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }

    const posLoc = gl.getAttribLocation(program, 'a_position');
    return { program, uniforms, posLoc };
  }

  private setupGeometry() {
    const gl = this.gl;
    const buffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    // Fullscreen quad as two triangles
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1,  -1, 1,
      -1,  1,  1, -1,   1, 1,
    ]), gl.STATIC_DRAW);
    this.vertexBuffer = buffer;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = this.canvas.clientWidth * dpr;
    const h = this.canvas.clientHeight * dpr;

    // Skip resize if canvas has zero dimensions (e.g. hidden tab)
    if (w === 0 || h === 0) return;

    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);

    // Recreate RD textures on resize if active (FBO-only: preserves compiled program)
    if (this.rdInitialized) {
      this.cleanupReactionDiffusionFBOs();
      this.initReactionDiffusion();
    }

    // Recreate post-processing FBO on resize (FBO-only: preserves compiled program)
    if (this.postInitialized) {
      this.cleanupPostProcessingFBOs();
      this.initPostProcessing();
    }

    // Recreate bloom FBOs on resize (FBO-only: preserves compiled program)
    if (this.bloomInitialized) {
      this.cleanupBloomFBOs();
      this.initBloom();
    }

    // Recreate feedback FBO on resize
    if (this.feedbackInitialized) {
      this.cleanupFeedback();
      this.initFeedback();
    }

    // Recreate layer compositing FBOs on resize (FBO-only: preserves compiled program)
    if (this.layerInitialized) {
      this.cleanupLayerCompositingFBOs();
      this.initLayerCompositing();
    }
  }

  updateUniforms(params: Partial<FractalParams>) {
    Object.assign(this.params, params);
  }

  setMode(mode: VisualizationType) {
    if (this.activeMode === mode) return;
    // Mark mode for switching - actual RD cleanup deferred to avoid race with active render
    this.activeMode = mode;
    // Clean up reaction-diffusion resources when switching away (safe: render() checks rdInitialized)
    if (mode !== 'reaction-diffusion' && this.rdInitialized) {
      this.cleanupReactionDiffusion();
    }
  }

  getMode(): VisualizationType {
    return this.activeMode;
  }

  /** Expose the WebGL context for shared use (e.g., particle system). */
  getGL(): WebGLRenderingContext {
    return this.gl;
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  /** Expose the post-processing FBO so particles can render into it. */
  getPostFBO(): WebGLFramebuffer | null {
    return this.postFBO;
  }

  /**
   * Register a callback that runs after the fractal scene renders to postFBO
   * but before the post-process pass composites to screen. This allows
   * external systems (e.g., particle renderer) to inject additional content
   * into the postFBO so it receives bloom, vignette, etc. for free.
   */
  setBeforePostProcess(cb: (() => void) | null): void {
    this.beforePostProcessCb = cb;
  }

  // ── Reaction-Diffusion FBO Infrastructure ────────────────────

  private initReactionDiffusion(): void {
    const gl = this.gl;
    const width = this.canvas.width;
    const height = this.canvas.height;

    for (let i = 0; i < 2; i++) {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      // Initial state: A=1, B=0 everywhere -> RGBA(255, 0, 0, 255)
      const pixels = new Uint8Array(width * height * 4);
      for (let j = 0; j < width * height; j++) {
        pixels[j * 4 + 0] = 255; // R = chemical A
        pixels[j * 4 + 1] = 0;   // G = chemical B
        pixels[j * 4 + 2] = 0;   // B = unused
        pixels[j * 4 + 3] = 255; // A = 1
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      if (!this.checkFBOComplete(gl, `reaction-diffusion-${i}`)) {
        this.rdInitialized = false;
      }

      this.rdTextures.push(tex);
      this.rdFBOs.push(fbo);
    }

    // Compile sim program only if not already compiled (preserved across resize)
    if (!this.rdSimProgram) {
      this.rdSimProgram = this.createProgram(vertexSrc, rdSimSrc);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.rdPingPong = 0;
    this.rdInitialized = true;
  }

  /** Full cleanup: FBOs + textures + program. Used by destroy() and mode switch. */
  private cleanupReactionDiffusion(): void {
    this.cleanupReactionDiffusionFBOs();
    const gl = this.gl;
    if (this.rdSimProgram) {
      gl.deleteProgram(this.rdSimProgram.program);
      this.rdSimProgram = null;
    }
  }

  /** FBO-only cleanup: preserves program. Used by resize(). */
  private cleanupReactionDiffusionFBOs(): void {
    const gl = this.gl;
    for (const fbo of this.rdFBOs) {
      gl.deleteFramebuffer(fbo);
    }
    for (const tex of this.rdTextures) {
      gl.deleteTexture(tex);
    }
    this.rdFBOs = [];
    this.rdTextures = [];
    this.rdPingPong = 0;
    this.rdInitialized = false;
  }

  // ── Post-Processing FBO Infrastructure ─────────────────────

  private initPostProcessing(): void {
    const gl = this.gl;
    const width = this.canvas.width;
    const height = this.canvas.height;

    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

    if (!this.checkFBOComplete(gl, 'post-process')) {
      this.postInitialized = false;
    }

    this.postTexture = tex;
    this.postFBO = fbo;

    // Compile post-process program only if not already compiled (preserved across resize)
    if (!this.postProgram) {
      const vs = this.createShader(gl.VERTEX_SHADER, vertexSrc);
      const fs = this.createShader(gl.FRAGMENT_SHADER, postProcessSrc);
      const program = gl.createProgram()!;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(program);
        gl.deleteProgram(program);
        throw new Error(`Post-process program link error: ${info}`);
      }

      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const postUniformNames = [
        'u_scene', 'u_bloom', 'u_bloom2', 'u_bloom3', 'u_bloom4', 'u_feedback', 'u_resolution', 'u_time',
        'u_bloomIntensity', 'u_vignetteStrength', 'u_chromaticAmount',
        'u_audioBass', 'u_audioEnergy',
        'u_trailAmount', 'u_anamorphicStreak',
        'u_flashColor', 'u_flashIntensity',
        'u_rippleCenter', 'u_rippleAmount',
        'u_symmetryMode', 'u_symmetryAmount',
        'u_gravityPoint', 'u_gravityStrength',
        'u_shatterAmount',
        'u_beatPulseAmount', 'u_beatFxMode',
      ];
      for (const name of postUniformNames) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }

      const posLoc = gl.getAttribLocation(program, 'a_position');
      this.postProgram = { program, uniforms, posLoc };
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.postInitialized = true;
  }

  /** Full cleanup: FBOs + textures + program. Used by destroy(). */
  private cleanupPostProcessing(): void {
    this.cleanupPostProcessingFBOs();
    const gl = this.gl;
    if (this.postProgram) {
      gl.deleteProgram(this.postProgram.program);
      this.postProgram = null;
    }
  }

  /** FBO-only cleanup: preserves program. Used by resize(). */
  private cleanupPostProcessingFBOs(): void {
    const gl = this.gl;
    if (this.postFBO) {
      gl.deleteFramebuffer(this.postFBO);
      this.postFBO = null;
    }
    if (this.postTexture) {
      gl.deleteTexture(this.postTexture);
      this.postTexture = null;
    }
    this.postInitialized = false;
  }

  private renderPostProcess(): void {
    const gl = this.gl;
    if (!this.postProgram || !this.postTexture) return;

    // Run multi-pass bloom to generate bloom texture
    this.renderBloom();

    // Initialize feedback FBO lazily
    if (!this.feedbackInitialized) {
      this.initFeedback();
    }

    // Render post-process to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    gl.useProgram(this.postProgram.program);

    // Explicitly rebind vertex buffer before setting attributes (may have changed between passes)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.enableVertexAttribArray(this.postProgram.posLoc);
    gl.vertexAttribPointer(this.postProgram.posLoc, 2, gl.FLOAT, false, 0, 0);

    // Bind scene texture (unit 0)
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.postTexture);

    // Bind all 4 bloom textures (units 1-4) for multi-level cinematic bloom
    for (let i = 0; i < 4; i++) {
      gl.activeTexture(gl.TEXTURE1 + i);
      if (this.bloomTextures.length > i) {
        gl.bindTexture(gl.TEXTURE_2D, this.bloomTextures[i]);
      } else {
        gl.bindTexture(gl.TEXTURE_2D, this.postTexture);
      }
    }

    // Bind feedback texture (unit 5)
    gl.activeTexture(gl.TEXTURE5);
    if (this.feedbackTexture) {
      gl.bindTexture(gl.TEXTURE_2D, this.feedbackTexture);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, this.postTexture);
    }

    const u = this.postProgram.uniforms;
    gl.uniform1i(u['u_scene']!, 0);
    gl.uniform1i(u['u_bloom']!, 1);
    gl.uniform1i(u['u_bloom2']!, 2);
    gl.uniform1i(u['u_bloom3']!, 3);
    gl.uniform1i(u['u_bloom4']!, 4);
    gl.uniform1i(u['u_feedback']!, 5);
    gl.uniform2f(u['u_resolution']!, this.canvas.width, this.canvas.height);
    gl.uniform1f(u['u_time']!, this.params.time);
    gl.uniform1f(u['u_bloomIntensity']!, this.params.bloomIntensity ?? 0.15);
    gl.uniform1f(u['u_vignetteStrength']!, this.params.vignetteStrength ?? 0.5);
    gl.uniform1f(u['u_chromaticAmount']!, this.params.chromaticAmount ?? 0.0);
    gl.uniform1f(u['u_audioBass']!, this.params.audioBass ?? 0);
    gl.uniform1f(u['u_audioEnergy']!, this.params.audioEnergy ?? 0);
    gl.uniform1f(u['u_trailAmount']!, this.params.trailAmount ?? 0);
    gl.uniform1f(u['u_anamorphicStreak']!, this.params.anamorphicStreak ?? 0);

    // Flash/ripple uniforms (driven by transition engine)
    gl.uniform3f(u['u_flashColor']!,
      this.params.flashColor?.[0] ?? 1.0,
      this.params.flashColor?.[1] ?? 1.0,
      this.params.flashColor?.[2] ?? 1.0);
    gl.uniform1f(u['u_flashIntensity']!, this.params.flashIntensity ?? 0.0);
    gl.uniform2f(u['u_rippleCenter']!,
      this.params.rippleCenter?.[0] ?? 0.5,
      this.params.rippleCenter?.[1] ?? 0.5);
    gl.uniform1f(u['u_rippleAmount']!, this.params.rippleAmount ?? 0.0);
    gl.uniform1i(u['u_symmetryMode']!, this.params.symmetryMode ?? 0);
    gl.uniform1f(u['u_symmetryAmount']!, this.params.symmetryAmount ?? 0.0);
    gl.uniform2f(u['u_gravityPoint']!,
      this.params.gravityPoint?.[0] ?? 0.5,
      this.params.gravityPoint?.[1] ?? 0.5);
    gl.uniform1f(u['u_gravityStrength']!, this.params.gravityStrength ?? 0.0);
    gl.uniform1f(u['u_shatterAmount']!, this.params.shatterAmount ?? 0.0);
    gl.uniform1f(u['u_beatPulseAmount']!, this.params.beatPulseAmount ?? 0.0);
    gl.uniform1i(u['u_beatFxMode']!, this.params.beatFxModeInt ?? 2);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(this.postProgram.posLoc);

    // Reset active texture to unit 0
    gl.activeTexture(gl.TEXTURE0);

    // Copy the rendered result to feedback FBO for motion trails
    this.copyToFeedback();
  }

  updatePostParams(params: {
    bloomIntensity?: number;
    vignetteStrength?: number;
    chromaticAmount?: number;
    trailAmount?: number;
    anamorphicStreak?: number;
    flashColor?: [number, number, number];
    flashIntensity?: number;
    rippleCenter?: [number, number];
    rippleAmount?: number;
    symmetryMode?: number;
    symmetryAmount?: number;
    gravityPoint?: [number, number];
    gravityStrength?: number;
    shatterAmount?: number;
    beatPulseAmount?: number;
    beatFxModeInt?: number;
  }) {
    if (params.bloomIntensity !== undefined) this.params.bloomIntensity = params.bloomIntensity;
    if (params.vignetteStrength !== undefined) this.params.vignetteStrength = params.vignetteStrength;
    if (params.chromaticAmount !== undefined) this.params.chromaticAmount = params.chromaticAmount;
    if (params.trailAmount !== undefined) this.params.trailAmount = params.trailAmount;
    if (params.anamorphicStreak !== undefined) this.params.anamorphicStreak = params.anamorphicStreak;
    if (params.flashColor !== undefined) this.params.flashColor = params.flashColor;
    if (params.flashIntensity !== undefined) this.params.flashIntensity = params.flashIntensity;
    if (params.rippleCenter !== undefined) this.params.rippleCenter = params.rippleCenter;
    if (params.rippleAmount !== undefined) this.params.rippleAmount = params.rippleAmount;
    if (params.symmetryMode !== undefined) this.params.symmetryMode = params.symmetryMode;
    if (params.symmetryAmount !== undefined) this.params.symmetryAmount = params.symmetryAmount;
    if (params.gravityPoint !== undefined) this.params.gravityPoint = params.gravityPoint;
    if (params.gravityStrength !== undefined) this.params.gravityStrength = params.gravityStrength;
    if (params.shatterAmount !== undefined) this.params.shatterAmount = params.shatterAmount;
    if (params.beatPulseAmount !== undefined) this.params.beatPulseAmount = params.beatPulseAmount;
    if (params.beatFxModeInt !== undefined) this.params.beatFxModeInt = params.beatFxModeInt;
  }

  // ── Multi-pass Kawase Bloom Infrastructure ─────────────────

  private initBloom(): void {
    const gl = this.gl;
    const baseWidth = this.canvas.width;
    const baseHeight = this.canvas.height;

    // Create 4 FBO/texture pairs at decreasing resolutions: 1/2, 1/4, 1/8, 1/16
    for (let i = 0; i < 4; i++) {
      const scale = Math.pow(2, i + 1);
      const w = Math.max(1, Math.floor(baseWidth / scale));
      const h = Math.max(1, Math.floor(baseHeight / scale));

      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      if (!this.checkFBOComplete(gl, `bloom-${i}`)) {
        this.bloomInitialized = false;
      }

      this.bloomTextures.push(tex);
      this.bloomFBOs.push(fbo);
    }

    // Compile bloom blur program only if not already compiled (preserved across resize)
    if (!this.bloomProgram) {
      const vs = this.createShader(gl.VERTEX_SHADER, vertexSrc);
      const fs = this.createShader(gl.FRAGMENT_SHADER, bloomBlurSrc);
      const program = gl.createProgram()!;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(program);
        gl.deleteProgram(program);
        throw new Error(`Bloom blur program link error: ${info}`);
      }

      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      for (const name of ['u_texture', 'u_texelSize', 'u_offset']) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }

      const posLoc = gl.getAttribLocation(program, 'a_position');
      this.bloomProgram = { program, uniforms, posLoc };
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.bloomInitialized = true;
  }

  /** Full cleanup: FBOs + textures + program. Used by destroy(). */
  private cleanupBloom(): void {
    this.cleanupBloomFBOs();
    const gl = this.gl;
    if (this.bloomProgram) {
      gl.deleteProgram(this.bloomProgram.program);
      this.bloomProgram = null;
    }
  }

  /** FBO-only cleanup: preserves program. Used by resize(). */
  private cleanupBloomFBOs(): void {
    const gl = this.gl;
    for (const fbo of this.bloomFBOs) {
      gl.deleteFramebuffer(fbo);
    }
    for (const tex of this.bloomTextures) {
      gl.deleteTexture(tex);
    }
    this.bloomFBOs = [];
    this.bloomTextures = [];
    this.bloomInitialized = false;
  }

  private renderBloom(): void {
    const gl = this.gl;
    if (!this.postTexture) return;

    // Early-exit when bloom is negligible (skips 4 draw calls + 4 FBO binds)
    if ((this.params.bloomIntensity ?? 0.15) < 0.01) return;

    // Initialize bloom FBOs lazily
    if (!this.bloomInitialized) {
      this.initBloom();
    }

    if (!this.bloomProgram || this.bloomFBOs.length < 4) return;

    gl.useProgram(this.bloomProgram.program);

    // Rebind vertex buffer (use cached attribute location)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.enableVertexAttribArray(this.bloomProgram.posLoc);
    gl.vertexAttribPointer(this.bloomProgram.posLoc, 2, gl.FLOAT, false, 0, 0);

    const u = this.bloomProgram.uniforms;
    gl.uniform1i(u['u_texture']!, 0);

    const baseWidth = this.canvas.width;
    const baseHeight = this.canvas.height;

    // Kawase blur offsets for progressively wider blur
    const offsets = [0.5, 1.5, 2.5, 3.5];

    // Source texture for first pass is the scene (postTexture)
    let srcTexture = this.postTexture;

    for (let i = 0; i < 4; i++) {
      const scale = Math.pow(2, i + 1);
      const w = Math.max(1, Math.floor(baseWidth / scale));
      const h = Math.max(1, Math.floor(baseHeight / scale));

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.bloomFBOs[i]);
      gl.viewport(0, 0, w, h);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcTexture);

      gl.uniform2f(u['u_texelSize']!, 1.0 / w, 1.0 / h);
      gl.uniform1f(u['u_offset']!, offsets[i]);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Each subsequent pass reads from the previous pass's output
      srcTexture = this.bloomTextures[i];
    }

    gl.disableVertexAttribArray(this.bloomProgram.posLoc);

    // Restore viewport and framebuffer state
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.activeTexture(gl.TEXTURE0);
  }

  // ── Feedback FBO Infrastructure (Motion Trails) ───────────

  private initFeedback(): void {
    const gl = this.gl;
    const width = this.canvas.width;
    const height = this.canvas.height;

    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    // Initialize to black so first frame doesn't have garbage
    const black = new Uint8Array(width * height * 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, black);

    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

    if (!this.checkFBOComplete(gl, 'feedback')) {
      this.feedbackInitialized = false;
    }

    this.feedbackTexture = tex;
    this.feedbackFBO = fbo;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.feedbackInitialized = true;
  }

  private cleanupFeedback(): void {
    const gl = this.gl;
    if (this.feedbackFBO) {
      gl.deleteFramebuffer(this.feedbackFBO);
      this.feedbackFBO = null;
    }
    if (this.feedbackTexture) {
      gl.deleteTexture(this.feedbackTexture);
      this.feedbackTexture = null;
    }
    this.feedbackInitialized = false;
  }

  /**
   * Copy the current screen contents (from postTexture after post-process)
   * to the feedback FBO for use as the previous frame in the next render.
   * We re-render the postTexture to the feedback FBO using the bloom program
   * with offset 0 (effectively a copy pass).
   */
  private copyToFeedback(): void {
    const gl = this.gl;
    if (!this.feedbackFBO || !this.feedbackTexture || !this.postTexture) return;
    if (!this.bloomProgram) return;

    // Use bloom program as a simple copy pass (offset=0 averages 4 identical samples = copy)
    gl.useProgram(this.bloomProgram.program);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.enableVertexAttribArray(this.bloomProgram.posLoc);
    gl.vertexAttribPointer(this.bloomProgram.posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.feedbackFBO);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.postTexture);

    const u = this.bloomProgram.uniforms;
    gl.uniform1i(u['u_texture']!, 0);
    gl.uniform2f(u['u_texelSize']!, 1.0 / this.canvas.width, 1.0 / this.canvas.height);
    gl.uniform1f(u['u_offset']!, 0.0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(this.bloomProgram.posLoc);

    // Restore
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.activeTexture(gl.TEXTURE0);
  }

  // ── Multi-Layer Compositing Infrastructure ─────────────────

  updateLayerSetup(setup: { layer0Mode: VisualizationType; layer1Mode: VisualizationType; layer1Opacity: number; blendMode: string } | null): void {
    if (!setup) {
      this.params.layerSetup = undefined;
      if (this.layerInitialized) this.cleanupLayerCompositing();
      return;
    }
    const blendModeMap: Record<string, number> = {
      'additive': 0, 'multiply': 1, 'screen': 2, 'overlay': 3, 'soft-light': 4,
    };
    this.params.layerSetup = {
      layer0Mode: setup.layer0Mode,
      layer1Mode: setup.layer1Mode,
      layer1Opacity: setup.layer1Opacity,
      blendMode: blendModeMap[setup.blendMode] ?? 0,
    };
  }

  private initLayerCompositing(): void {
    const gl = this.gl;
    const width = this.canvas.width;
    const height = this.canvas.height;

    for (let i = 0; i < 2; i++) {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      if (!this.checkFBOComplete(gl, `layer-${i}`)) {
        this.layerInitialized = false;
      }

      this.layerTextures.push(tex);
      this.layerFBOs.push(fbo);
    }

    // Compile composite program only if not already compiled (preserved across resize)
    if (!this.compositeProgram) {
      const vs = this.createShader(gl.VERTEX_SHADER, vertexSrc);
      const fs = this.createShader(gl.FRAGMENT_SHADER, compositeSrc);
      const program = gl.createProgram()!;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const info = gl.getProgramInfoLog(program);
        gl.deleteProgram(program);
        throw new Error(`Composite program link error: ${info}`);
      }

      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const compositeUniformNames = [
        'u_layer0', 'u_layer1', 'u_resolution', 'u_opacity1', 'u_blendMode',
      ];
      for (const name of compositeUniformNames) {
        uniforms[name] = gl.getUniformLocation(program, name);
      }

      const posLoc = gl.getAttribLocation(program, 'a_position');
      this.compositeProgram = { program, uniforms, posLoc };
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.layerInitialized = true;
  }

  /** Full cleanup: FBOs + textures + program. Used by destroy(). */
  private cleanupLayerCompositing(): void {
    this.cleanupLayerCompositingFBOs();
    const gl = this.gl;
    if (this.compositeProgram) {
      gl.deleteProgram(this.compositeProgram.program);
      this.compositeProgram = null;
    }
  }

  /** FBO-only cleanup: preserves program. Used by resize(). */
  private cleanupLayerCompositingFBOs(): void {
    const gl = this.gl;
    for (const fbo of this.layerFBOs) {
      gl.deleteFramebuffer(fbo);
    }
    for (const tex of this.layerTextures) {
      gl.deleteTexture(tex);
    }
    this.layerFBOs = [];
    this.layerTextures = [];
    this.layerInitialized = false;
  }

  private renderModeToFBO(mode: VisualizationType, fbo: WebGLFramebuffer): void {
    const gl = this.gl;

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    if (mode === 'reaction-diffusion') {
      // RD needs its sim passes first, then render to the specified FBO
      this.renderReactionDiffusionToFBO(fbo);
    } else {
      const info = this.getProgram(mode);
      gl.useProgram(info.program);

      // Rebind vertex buffer for this pass
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
      this.setCommonUniforms(info);

      const stateLoc = info.uniforms['u_state'];
      if (stateLoc) gl.uniform1i(stateLoc, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
  }

  private renderReactionDiffusionToFBO(targetFBO: WebGLFramebuffer): void {
    const gl = this.gl;

    if (!this.rdInitialized) {
      this.initReactionDiffusion();
    }

    // Simulation passes (4 per frame)
    const simProgram = this.rdSimProgram!;
    gl.useProgram(simProgram.program);

    // Rebind vertex buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    this.setCommonUniforms(simProgram);

    for (let i = 0; i < 4; i++) {
      const readIdx = this.rdPingPong;
      const writeIdx = 1 - this.rdPingPong;

      gl.bindFramebuffer(gl.FRAMEBUFFER, this.rdFBOs[writeIdx]);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.rdTextures[readIdx]);
      const simStateLoc = simProgram.uniforms['u_state'];
      if (simStateLoc) gl.uniform1i(simStateLoc, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      this.rdPingPong = writeIdx;
    }

    // Render to the target FBO using the render program
    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFBO);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    const renderProgram = this.getProgram('reaction-diffusion');
    gl.useProgram(renderProgram.program);

    // Rebind vertex buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    this.setCommonUniforms(renderProgram);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.rdTextures[this.rdPingPong]);
    const renderStateLoc = renderProgram.uniforms['u_state'];
    if (renderStateLoc) gl.uniform1i(renderStateLoc, 0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  private renderComposite(): void {
    const gl = this.gl;
    if (!this.compositeProgram || this.layerTextures.length < 2) return;

    // Composite both layers to the post-processing FBO
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.postFBO);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    gl.useProgram(this.compositeProgram.program);

    // Rebind vertex buffer (use cached attribute location)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.enableVertexAttribArray(this.compositeProgram.posLoc);
    gl.vertexAttribPointer(this.compositeProgram.posLoc, 2, gl.FLOAT, false, 0, 0);

    // Bind layer 0 texture to unit 0
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.layerTextures[0]);

    // Bind layer 1 texture to unit 1
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.layerTextures[1]);

    const u = this.compositeProgram.uniforms;
    gl.uniform1i(u['u_layer0']!, 0);
    gl.uniform1i(u['u_layer1']!, 1);
    gl.uniform2f(u['u_resolution']!, this.canvas.width, this.canvas.height);
    gl.uniform1f(u['u_opacity1']!, this.params.layerSetup?.layer1Opacity ?? 0.5);
    gl.uniform1i(u['u_blendMode']!, this.params.layerSetup?.blendMode ?? 0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(this.compositeProgram.posLoc);

    // Reset active texture to unit 0
    gl.activeTexture(gl.TEXTURE0);
  }

  // ── Uniform Helpers ──────────────────────────────────────────

  private setCommonUniforms(info: ProgramInfo): void {
    const gl = this.gl;
    const u = info.uniforms;

    // Bind vertex attribute (use cached location)
    gl.enableVertexAttribArray(info.posLoc);
    gl.vertexAttribPointer(info.posLoc, 2, gl.FLOAT, false, 0, 0);

    gl.uniform2f(u['u_resolution']!, this.canvas.width, this.canvas.height);
    gl.uniform2f(u['u_center']!, this.params.center[0], this.params.center[1]);
    gl.uniform1f(u['u_zoom']!, this.params.zoom);
    gl.uniform1i(u['u_maxIterations']!, this.params.maxIterations);
    gl.uniform1f(u['u_colorShift']!, this.params.colorShift);
    gl.uniform1f(u['u_colorCycles']!, this.params.colorCycles);
    gl.uniform1f(u['u_time']!, this.params.time);
    if (u['u_juliaC'] !== null) {
      gl.uniform2f(u['u_juliaC']!, this.params.juliaC[0], this.params.juliaC[1]);
    }

    // Set palette uniforms
    const p = this.params.palette;
    if (p) {
      for (let i = 0; i < 6; i++) {
        const loc = u[`u_palette[${i}]`];
        if (loc) gl.uniform3f(loc, p[i][0], p[i][1], p[i][2]);
      }
    }
    if (this.params.interiorColor) {
      const loc = u['u_interiorColor'];
      if (loc) gl.uniform3f(loc, this.params.interiorColor[0], this.params.interiorColor[1], this.params.interiorColor[2]);
    }
    if (this.params.glowColor) {
      const loc = u['u_glowColor'];
      if (loc) gl.uniform3f(loc, this.params.glowColor[0], this.params.glowColor[1], this.params.glowColor[2]);
    }

    // Audio-reactive uniforms
    const bassLoc = u['u_audioBass'];
    if (bassLoc) gl.uniform1f(bassLoc, this.params.audioBass ?? 0);
    const energyLoc = u['u_audioEnergy'];
    if (energyLoc) gl.uniform1f(energyLoc, this.params.audioEnergy ?? 0);
  }

  // ── Main Render ──────────────────────────────────────────────

  render() {
    const gl = this.gl;

    // Skip rendering when context is lost (GPU resources are invalid)
    if (this.contextLost) return;

    // Skip rendering when canvas has zero dimensions (e.g. hidden tab)
    if (this.canvas.width === 0 || this.canvas.height === 0) return;

    // Initialize post-processing on first render
    if (!this.postInitialized) {
      this.initPostProcessing();
    }

    if (this.params.layerSetup) {
      // ── Dual-layer compositing path ──────────────────────

      // Initialize layer FBOs lazily
      if (!this.layerInitialized) {
        this.initLayerCompositing();
      }

      const { layer0Mode, layer1Mode } = this.params.layerSetup;

      // Pass 1a: Render layer 0 to layerFBO[0]
      this.renderModeToFBO(layer0Mode, this.layerFBOs[0]);

      // Pass 1b: Render layer 1 to layerFBO[1]
      this.renderModeToFBO(layer1Mode, this.layerFBOs[1]);

      // Pass 2: Composite both layers to postFBO
      this.renderComposite();

    } else {
      // ── Single-layer path (zero perf cost when no layer setup) ──

      // Pass 1: Render fractal to post-processing FBO
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.postFBO);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);

      if (this.activeMode === 'reaction-diffusion') {
        this.renderReactionDiffusion();
      } else {
        const info = this.getProgram(this.activeMode);
        gl.useProgram(info.program);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        this.setCommonUniforms(info);

        const stateLoc = info.uniforms['u_state'];
        if (stateLoc) gl.uniform1i(stateLoc, 0);

        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
    }

    // Inject particles (or other content) into postFBO before post-processing
    if (this.beforePostProcessCb) {
      this.beforePostProcessCb();
    }

    // Final pass: Post-process to screen
    this.renderPostProcess();
  }

  private renderReactionDiffusion(): void {
    const gl = this.gl;

    if (!this.rdInitialized) {
      this.initReactionDiffusion();
    }

    // Simulation passes (4 per frame)
    const simProgram = this.rdSimProgram!;
    gl.useProgram(simProgram.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    this.setCommonUniforms(simProgram);

    for (let i = 0; i < 4; i++) {
      const readIdx = this.rdPingPong;
      const writeIdx = 1 - this.rdPingPong;

      // Bind write FBO
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.rdFBOs[writeIdx]);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);

      // Bind read texture to unit 0
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.rdTextures[readIdx]);
      const simStateLoc = simProgram.uniforms['u_state'];
      if (simStateLoc) gl.uniform1i(simStateLoc, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      // Swap ping-pong
      this.rdPingPong = writeIdx;
    }

    // Render to current FBO (postFBO) using the render program
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.postFBO);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    const renderProgram = this.getProgram('reaction-diffusion');
    gl.useProgram(renderProgram.program);
    this.setCommonUniforms(renderProgram);

    // Bind final simulation texture
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.rdTextures[this.rdPingPong]);
    const renderStateLoc = renderProgram.uniforms['u_state'];
    if (renderStateLoc) gl.uniform1i(renderStateLoc, 0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }


  /** Capture the current canvas frame as a PNG Blob */
  captureFrame(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      this.canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas capture failed'));
      }, 'image/png');
    });
  }

  destroy() {
    this.cleanupReactionDiffusion();
    this.cleanupBloom();
    this.cleanupFeedback();
    this.cleanupLayerCompositing();
    this.cleanupPostProcessing();
    const gl = this.gl;
    for (const prog of this.programs.values()) {
      gl.deleteProgram(prog.program);
    }
    this.programs.clear();
    if (this.vertexBuffer) {
      gl.deleteBuffer(this.vertexBuffer);
      this.vertexBuffer = null;
    }
    window.removeEventListener('resize', this.resizeListener);
    this.canvas.removeEventListener('webglcontextlost', this.contextLostListener);
    this.canvas.removeEventListener('webglcontextrestored', this.contextRestoredListener);
  }
}
