import vertexSrc from './shaders/vertex.glsl';
import mandelbrotSrc from './shaders/mandelbrot.glsl';
import juliaSrc from './shaders/julia.glsl';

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
}

interface ProgramInfo {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

export class FractalRenderer {
  private gl: WebGLRenderingContext;
  private canvas: HTMLCanvasElement;
  private mandelbrotProgram: ProgramInfo;
  private juliaProgram: ProgramInfo;
  private activeMode: 'mandelbrot' | 'julia' = 'julia';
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

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl');
    if (!gl) throw new Error('WebGL not supported');
    this.gl = gl;

    this.mandelbrotProgram = this.createProgram(vertexSrc, mandelbrotSrc);
    this.juliaProgram = this.createProgram(vertexSrc, juliaSrc);

    this.setupGeometry();
    this.resize();
    window.addEventListener('resize', () => this.resize());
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
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(program);
      throw new Error(`Program link error: ${info}`);
    }

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const uniformNames = [
      'u_resolution', 'u_center', 'u_zoom', 'u_maxIterations',
      'u_colorShift', 'u_colorCycles', 'u_time', 'u_juliaC',
      'u_palette[0]', 'u_palette[1]', 'u_palette[2]', 'u_palette[3]', 'u_palette[4]', 'u_palette[5]',
      'u_interiorColor', 'u_glowColor',
      'u_audioBass', 'u_audioEnergy',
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
  }

  private resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.canvas.width = this.canvas.clientWidth * dpr;
    this.canvas.height = this.canvas.clientHeight * dpr;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  updateUniforms(params: Partial<FractalParams>) {
    Object.assign(this.params, params);
  }

  setMode(mode: 'mandelbrot' | 'julia') {
    this.activeMode = mode;
  }

  getMode(): 'mandelbrot' | 'julia' {
    return this.activeMode;
  }

  render() {
    const gl = this.gl;
    const info = this.activeMode === 'mandelbrot' ? this.mandelbrotProgram : this.juliaProgram;

    gl.useProgram(info.program);

    // Bind vertex attribute
    const posLoc = gl.getAttribLocation(info.program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    // Set uniforms
    const u = info.uniforms;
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
    window.removeEventListener('resize', () => this.resize());
  }
}
