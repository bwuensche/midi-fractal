import vertexSrc from './shaders/vertex.glsl';
import mandelbrotSrc from './shaders/mandelbrot.glsl';
import juliaSrc from './shaders/julia.glsl';
import domainWarpSrc from './shaders/domain-warp.glsl';
import voronoiSrc from './shaders/voronoi.glsl';
import flowFieldSrc from './shaders/flow-field.glsl';
import kaleidoscopeSrc from './shaders/kaleidoscope.glsl';
import rdRenderSrc from './shaders/reaction-diffusion-render.glsl';
import rdSimSrc from './shaders/reaction-diffusion-sim.glsl';
import postProcessSrc from './shaders/post-process.glsl';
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
}

export class FractalRenderer {
  private gl: WebGLRenderingContext;
  private canvas: HTMLCanvasElement;
  private programs: Map<string, ProgramInfo> = new Map();
  private activeMode: VisualizationType = 'julia';
  private animationId: number | null = null;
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

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl');
    if (!gl) throw new Error('WebGL not supported');
    this.gl = gl;

    this.setupGeometry();
    this.resize();
    window.addEventListener('resize', this.resizeListener);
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

    return { program, uniforms };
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

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = this.canvas.clientWidth * dpr;
    this.canvas.height = this.canvas.clientHeight * dpr;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    // Recreate RD textures on resize if active
    if (this.rdInitialized) {
      this.cleanupReactionDiffusion();
      this.initReactionDiffusion();
    }

    // Recreate post-processing FBO on resize
    if (this.postInitialized) {
      this.cleanupPostProcessing();
      this.initPostProcessing();
    }

    // Recreate layer compositing FBOs on resize
    if (this.layerInitialized) {
      this.cleanupLayerCompositing();
      this.initLayerCompositing();
    }
  }

  updateUniforms(params: Partial<FractalParams>) {
    Object.assign(this.params, params);
  }

  setMode(mode: VisualizationType) {
    if (this.activeMode === mode) return;
    // Clean up reaction-diffusion resources when switching away
    if (this.activeMode === 'reaction-diffusion' && mode !== 'reaction-diffusion') {
      this.cleanupReactionDiffusion();
    }
    this.activeMode = mode;
  }

  getMode(): VisualizationType {
    return this.activeMode;
  }

  /** Expose the WebGL context for shared use (e.g., particle system). */
  getGL(): WebGLRenderingContext {
    return this.gl;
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

      this.rdTextures.push(tex);
      this.rdFBOs.push(fbo);
    }

    // Compile sim program
    this.rdSimProgram = this.createProgram(vertexSrc, rdSimSrc);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.rdPingPong = 0;
    this.rdInitialized = true;
  }

  private cleanupReactionDiffusion(): void {
    const gl = this.gl;
    for (const fbo of this.rdFBOs) {
      gl.deleteFramebuffer(fbo);
    }
    for (const tex of this.rdTextures) {
      gl.deleteTexture(tex);
    }
    this.rdFBOs = [];
    this.rdTextures = [];
    this.rdSimProgram = null;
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

    this.postTexture = tex;
    this.postFBO = fbo;

    // Compile post-process program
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
      'u_scene', 'u_resolution', 'u_time',
      'u_bloomIntensity', 'u_vignetteStrength', 'u_chromaticAmount',
      'u_audioBass', 'u_audioEnergy',
    ];
    for (const name of postUniformNames) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }

    this.postProgram = { program, uniforms };

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.postInitialized = true;
  }

  private cleanupPostProcessing(): void {
    const gl = this.gl;
    if (this.postFBO) {
      gl.deleteFramebuffer(this.postFBO);
      this.postFBO = null;
    }
    if (this.postTexture) {
      gl.deleteTexture(this.postTexture);
      this.postTexture = null;
    }
    this.postProgram = null;
    this.postInitialized = false;
  }

  private renderPostProcess(): void {
    const gl = this.gl;
    if (!this.postProgram || !this.postTexture) return;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);

    gl.useProgram(this.postProgram.program);

    // Explicitly rebind vertex buffer before setting attributes (may have changed between passes)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    const posLoc = gl.getAttribLocation(this.postProgram.program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Bind scene texture
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.postTexture);

    const u = this.postProgram.uniforms;
    gl.uniform1i(u['u_scene']!, 0);
    gl.uniform2f(u['u_resolution']!, this.canvas.width, this.canvas.height);
    gl.uniform1f(u['u_time']!, this.params.time);
    gl.uniform1f(u['u_bloomIntensity']!, this.params.bloomIntensity ?? 0.15);
    gl.uniform1f(u['u_vignetteStrength']!, this.params.vignetteStrength ?? 0.5);
    gl.uniform1f(u['u_chromaticAmount']!, this.params.chromaticAmount ?? 0.0);
    gl.uniform1f(u['u_audioBass']!, this.params.audioBass ?? 0);
    gl.uniform1f(u['u_audioEnergy']!, this.params.audioEnergy ?? 0);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  updatePostParams(params: { bloomIntensity?: number; vignetteStrength?: number; chromaticAmount?: number }) {
    if (params.bloomIntensity !== undefined) this.params.bloomIntensity = params.bloomIntensity;
    if (params.vignetteStrength !== undefined) this.params.vignetteStrength = params.vignetteStrength;
    if (params.chromaticAmount !== undefined) this.params.chromaticAmount = params.chromaticAmount;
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

      this.layerTextures.push(tex);
      this.layerFBOs.push(fbo);
    }

    // Compile composite program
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

    this.compositeProgram = { program, uniforms };

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.layerInitialized = true;
  }

  private cleanupLayerCompositing(): void {
    const gl = this.gl;
    for (const fbo of this.layerFBOs) {
      gl.deleteFramebuffer(fbo);
    }
    for (const tex of this.layerTextures) {
      gl.deleteTexture(tex);
    }
    this.layerFBOs = [];
    this.layerTextures = [];
    if (this.compositeProgram) {
      gl.deleteProgram(this.compositeProgram.program);
      this.compositeProgram = null;
    }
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

    // Rebind vertex buffer
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    const posLoc = gl.getAttribLocation(this.compositeProgram.program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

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

    // Reset active texture to unit 0
    gl.activeTexture(gl.TEXTURE0);
  }

  // ── Uniform Helpers ──────────────────────────────────────────

  private setCommonUniforms(info: ProgramInfo): void {
    const gl = this.gl;
    const u = info.uniforms;

    // Bind vertex attribute
    const posLoc = gl.getAttribLocation(info.program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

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

  startLoop() {
    const loop = () => {
      this.render();
      this.animationId = requestAnimationFrame(loop);
    };
    loop();
  }

  stopLoop() {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  destroy() {
    this.stopLoop();
    this.cleanupReactionDiffusion();
    this.cleanupLayerCompositing();
    this.cleanupPostProcessing();
    window.removeEventListener('resize', this.resizeListener);
  }
}
