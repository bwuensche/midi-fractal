import type { SpawnCommand } from './note-emitter';
import type { InstrumentType } from '../types';
import { PARTICLE_STYLES } from './particle-config';

// Import shaders
import particleSimSrc from './particle-shaders/particle-sim.glsl';
import particleRenderVert from './particle-shaders/particle-render.vert';
import particleRenderFrag from './particle-shaders/particle-render.frag';

// Build static per-instrument color and shape arrays for GPU upload
const INSTRUMENT_ORDER: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
];
const INSTRUMENT_COUNT = INSTRUMENT_ORDER.length;
const SHAPE_MAP: Record<string, number> = { circle: 0, diamond: 1, star: 2, spark: 3 };
const INSTRUMENT_COLORS_GPU = new Float32Array(INSTRUMENT_COUNT * 3);
const INSTRUMENT_SHAPES_GPU = new Float32Array(INSTRUMENT_COUNT);
const INSTRUMENT_PHYSICS_GPU = new Float32Array(INSTRUMENT_COUNT * 3); // vec3: gravity, damping, unused
for (let i = 0; i < INSTRUMENT_ORDER.length; i++) {
  const s = PARTICLE_STYLES[INSTRUMENT_ORDER[i]];
  INSTRUMENT_COLORS_GPU[i * 3] = s.color[0];
  INSTRUMENT_COLORS_GPU[i * 3 + 1] = s.color[1];
  INSTRUMENT_COLORS_GPU[i * 3 + 2] = s.color[2];
  INSTRUMENT_SHAPES_GPU[i] = SHAPE_MAP[s.shape] ?? 0;
  INSTRUMENT_PHYSICS_GPU[i * 3] = s.gravity;
  INSTRUMENT_PHYSICS_GPU[i * 3 + 1] = s.damping;
  INSTRUMENT_PHYSICS_GPU[i * 3 + 2] = 0.0;
}

// Fullscreen quad vertex shader for simulation pass
const SIM_VERT_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const PARTICLE_TEX_WIDTH = 128;
const PARTICLE_TEX_HEIGHT = 128;
const PARTICLE_COUNT = PARTICLE_TEX_WIDTH * PARTICLE_TEX_HEIGHT; // 16384
const MAX_SPAWN_QUEUE = PARTICLE_COUNT;

interface ProgramUniforms {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
}

export class ParticleSystem {
  private gl: WebGLRenderingContext;
  private initialized = false;
  private enabled = true;
  private intensityScale = 1.0;

  // FBO ping-pong for simulation
  private fbos: WebGLFramebuffer[] = [];
  private textures: WebGLTexture[] = [];
  private pingPong = 0;

  // Shader programs
  private simProg: ProgramUniforms | null = null;
  private renderProg: ProgramUniforms | null = null;

  // Cached attribute locations (avoids per-frame getAttribLocation calls)
  private simPosLoc = -1;
  private renderIndexLoc = -1;

  // Geometry buffers
  private quadBuffer: WebGLBuffer | null = null;
  private indexBuffer: WebGLBuffer | null = null;

  // CPU-side spawn queue
  private spawnQueue: SpawnCommand[] = [];
  private nextFreeSlot = 0;

  // OES_texture_float availability
  private hasFloatTexture = false;

  // Pre-allocated spawn row buffers (avoids per-batch allocation)
  private spawnPosVelRow = new Float32Array(PARTICLE_TEX_WIDTH * 4);
  private spawnMetaRow = new Float32Array(PARTICLE_TEX_WIDTH * 4);
  private spawnPosVelRowU8 = new Uint8Array(PARTICLE_TEX_WIDTH * 4);
  private spawnMetaRowU8 = new Uint8Array(PARTICLE_TEX_WIDTH * 4);

  // Pre-allocated single-pixel spawn buffers
  private singlePosVel = new Float32Array(4);
  private singleMeta = new Float32Array(4);
  private singlePosVelU8 = new Uint8Array(4);
  private singleMetaU8 = new Uint8Array(4);

  constructor(gl: WebGLRenderingContext) {
    this.gl = gl;
  }

  init(): void {
    if (this.initialized) return;

    const gl = this.gl;

    // Try to enable float textures for better precision
    const floatExt = gl.getExtension('OES_texture_float');
    this.hasFloatTexture = floatExt !== null;

    // Also try linear filtering for float textures
    if (this.hasFloatTexture) {
      gl.getExtension('OES_texture_float_linear');
    }

    // Create 2 particle data textures (size: PARTICLE_TEX_WIDTH x PARTICLE_TEX_HEIGHT*2)
    // Bottom half: position (RG) + velocity (BA)
    // Top half: life (R), initial life (G), instrument index (B), size (A)
    const texWidth = PARTICLE_TEX_WIDTH;
    const texHeight = PARTICLE_TEX_HEIGHT * 2;

    for (let i = 0; i < 2; i++) {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      if (this.hasFloatTexture) {
        // Float texture: all zeros = dead particles
        const data = new Float32Array(texWidth * texHeight * 4);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, texWidth, texHeight, 0, gl.RGBA, gl.FLOAT, data);
      } else {
        // Unsigned byte fallback: all zeros
        const data = new Uint8Array(texWidth * texHeight * 4);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, texWidth, texHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      }

      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      // Verify framebuffer completeness
      const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (status !== gl.FRAMEBUFFER_COMPLETE) {
        console.warn('[ParticleSystem] FBO incomplete with float textures, falling back to UNSIGNED_BYTE');
        // Fall back to UNSIGNED_BYTE
        if (this.hasFloatTexture) {
          this.hasFloatTexture = false;
          const data = new Uint8Array(texWidth * texHeight * 4);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, texWidth, texHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
        }
      }

      this.textures.push(tex);
      this.fbos.push(fbo);
    }

    // If we fell back on the first texture, redo the second
    if (!this.hasFloatTexture && this.textures.length === 2) {
      const secondTex = this.textures[1];
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbos[1]);
      gl.bindTexture(gl.TEXTURE_2D, secondTex);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, secondTex, 0);
      const status2 = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
      if (status2 !== gl.FRAMEBUFFER_COMPLETE) {
        const data = new Uint8Array(texWidth * texHeight * 4);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, texWidth, texHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      }
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    // Compile simulation program (fullscreen quad)
    this.simProg = this.compileProgram(SIM_VERT_SRC, particleSimSrc, [
      'u_particles', 'u_resolution', 'u_dt', 'u_time',
      'u_audioBass', 'u_audioEnergy', 'u_gravity', 'u_damping', 'u_turbulence',
      'u_bands', 'u_bandsHigh', 'u_instPhysics',
    ]);
    // Cache attribute location once
    this.simPosLoc = gl.getAttribLocation(this.simProg.program, 'a_position');

    // Upload static per-instrument physics data (only needs to happen once)
    gl.useProgram(this.simProg.program);
    gl.uniform3fv(this.simProg.uniforms['u_instPhysics']!, INSTRUMENT_PHYSICS_GPU);

    // Compile render program (point sprites)
    this.renderProg = this.compileProgram(particleRenderVert, particleRenderFrag, [
      'u_particles', 'u_texSize', 'u_pointScale',
      'u_time', 'u_instrumentColors', 'u_instrumentShapes',
    ]);
    // Cache attribute location once
    this.renderIndexLoc = gl.getAttribLocation(this.renderProg.program, 'a_index');

    // Upload static per-instrument color and shape data (only needs to happen once)
    gl.useProgram(this.renderProg.program);
    gl.uniform3fv(this.renderProg.uniforms['u_instrumentColors']!, INSTRUMENT_COLORS_GPU);
    gl.uniform1fv(this.renderProg.uniforms['u_instrumentShapes']!, INSTRUMENT_SHAPES_GPU);

    // Create fullscreen quad buffer for simulation
    this.quadBuffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1,  -1, 1,
      -1,  1,  1, -1,   1, 1,
    ]), gl.STATIC_DRAW);

    // Create index buffer for particle rendering (float indices 0..PARTICLE_COUNT-1)
    this.indexBuffer = gl.createBuffer()!;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.indexBuffer);
    const indices = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      indices[i] = i;
    }
    gl.bufferData(gl.ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    gl.bindBuffer(gl.ARRAY_BUFFER, null);

    this.pingPong = 0;
    this.nextFreeSlot = 0;
    this.initialized = true;
  }

  setEnabled(enabled: boolean): void { this.enabled = enabled; }
  setIntensity(scale: number): void { this.intensityScale = Math.max(0, Math.min(2, scale)); }
  isEnabled(): boolean { return this.enabled; }
  getIntensity(): number { return this.intensityScale; }

  private createShader(type: number, src: string): WebGLShader {
    const gl = this.gl;
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(`[ParticleSystem] Shader compile error: ${info}`);
    }
    return shader;
  }

  private compileProgram(vertSrc: string, fragSrc: string, uniformNames: string[]): ProgramUniforms {
    const gl = this.gl;
    const vs = this.createShader(gl.VERTEX_SHADER, vertSrc);
    const fs = this.createShader(gl.FRAGMENT_SHADER, fragSrc);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const info = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error(`[ParticleSystem] Program link error: ${info}`);
    }

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    for (const name of uniformNames) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }

    return { program, uniforms };
  }

  spawn(commands: SpawnCommand[]): void {
    if (!this.enabled) return;
    // Scale spawn count by intensity
    if (this.intensityScale < 1.0 && commands.length > 1) {
      const count = Math.max(1, Math.round(commands.length * this.intensityScale));
      this.spawnQueue.push(...commands.slice(0, count));
    } else if (this.intensityScale > 1.0) {
      // Duplicate some commands for higher intensity
      this.spawnQueue.push(...commands);
      const extra = Math.round(commands.length * (this.intensityScale - 1.0));
      for (let i = 0; i < extra && i < commands.length; i++) {
        this.spawnQueue.push(commands[i]);
      }
    } else {
      this.spawnQueue.push(...commands);
    }
    // Cap queue to prevent unbounded growth in dense passages
    if (this.spawnQueue.length > MAX_SPAWN_QUEUE) {
      this.spawnQueue = this.spawnQueue.slice(-MAX_SPAWN_QUEUE);
    }
  }

  /**
   * Write spawn data to the current read texture via texSubImage2D.
   * Each particle occupies one pixel in the bottom half (pos/vel)
   * and one pixel in the top half (metadata).
   * When many spawns land on the same texture row, they are batched
   * into a single texSubImage2D call to reduce GPU memory transfers.
   */
  private processSpawns(): void {
    if (this.spawnQueue.length === 0) return;
    if (!this.initialized) return;

    const gl = this.gl;
    const readIdx = this.pingPong;
    const tex = this.textures[readIdx];

    gl.bindTexture(gl.TEXTURE_2D, tex);

    // For small spawn counts, use the simple per-pixel path
    if (this.spawnQueue.length <= 8) {
      for (const cmd of this.spawnQueue) {
        this.uploadSingleSpawn(gl, cmd);
      }
    } else {
      // Batch spawns by row to reduce texSubImage2D calls
      // Group spawns by their destination row
      const rowGroups = new Map<number, { col: number; cmd: SpawnCommand }[]>();
      for (const cmd of this.spawnQueue) {
        const slot = this.nextFreeSlot;
        this.nextFreeSlot = (this.nextFreeSlot + 1) % PARTICLE_COUNT;
        const col = slot % PARTICLE_TEX_WIDTH;
        const row = Math.floor(slot / PARTICLE_TEX_WIDTH);
        let group = rowGroups.get(row);
        if (!group) { group = []; rowGroups.set(row, group); }
        group.push({ col, cmd });
      }

      for (const [row, entries] of rowGroups) {
        if (entries.length === 1) {
          // Single entry in row — upload directly
          const { col, cmd } = entries[0];
          this.uploadSingleSpawnAt(gl, col, row, cmd);
        } else {
          // Multiple entries in same row — batch into row-wide upload
          // Find contiguous range
          entries.sort((a, b) => a.col - b.col);
          const minCol = entries[0].col;
          const maxCol = entries[entries.length - 1].col;
          const width = maxCol - minCol + 1;

          if (this.hasFloatTexture) {
            // Use pre-allocated buffer (subarray view for the needed width)
            const posVelRow = this.spawnPosVelRow;
            const metaRow = this.spawnMetaRow;
            // Zero the region we'll use
            for (let k = 0; k < width * 4; k++) { posVelRow[k] = 0; metaRow[k] = 0; }
            for (const { col, cmd } of entries) {
              const offset = (col - minCol) * 4;
              posVelRow[offset] = cmd.x;
              posVelRow[offset + 1] = cmd.y;
              posVelRow[offset + 2] = cmd.vx;
              posVelRow[offset + 3] = cmd.vy;
              metaRow[offset] = cmd.life;
              metaRow[offset + 1] = cmd.life;
              metaRow[offset + 2] = cmd.instrumentIndex / (INSTRUMENT_COUNT - 1);
              metaRow[offset + 3] = cmd.size / 20.0;
            }
            const pvView = posVelRow.subarray(0, width * 4);
            const mView = metaRow.subarray(0, width * 4);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, minCol, row, width, 1, gl.RGBA, gl.FLOAT, pvView);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, minCol, row + PARTICLE_TEX_HEIGHT, width, 1, gl.RGBA, gl.FLOAT, mView);
          } else {
            const posVelRow = this.spawnPosVelRowU8;
            const metaRow = this.spawnMetaRowU8;
            for (let k = 0; k < width * 4; k++) { posVelRow[k] = 0; metaRow[k] = 0; }
            for (const { col, cmd } of entries) {
              const offset = (col - minCol) * 4;
              posVelRow[offset] = Math.round(cmd.x * 255);
              posVelRow[offset + 1] = Math.round(cmd.y * 255);
              posVelRow[offset + 2] = Math.round(((cmd.vx + 1) * 0.5) * 255);
              posVelRow[offset + 3] = Math.round(((cmd.vy + 1) * 0.5) * 255);
              metaRow[offset] = Math.round(Math.min(1, cmd.life / 5.0) * 255);
              metaRow[offset + 1] = Math.round(Math.min(1, cmd.life / 5.0) * 255);
              metaRow[offset + 2] = Math.round((cmd.instrumentIndex / (INSTRUMENT_COUNT - 1)) * 255);
              metaRow[offset + 3] = Math.round(Math.min(1, cmd.size / 20.0) * 255);
            }
            const pvView = posVelRow.subarray(0, width * 4);
            const mView = metaRow.subarray(0, width * 4);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, minCol, row, width, 1, gl.RGBA, gl.UNSIGNED_BYTE, pvView);
            gl.texSubImage2D(gl.TEXTURE_2D, 0, minCol, row + PARTICLE_TEX_HEIGHT, width, 1, gl.RGBA, gl.UNSIGNED_BYTE, mView);
          }
        }
      }
    }

    gl.bindTexture(gl.TEXTURE_2D, null);
    this.spawnQueue = [];
  }

  /** Upload a single particle spawn (allocates slot internally) */
  private uploadSingleSpawn(gl: WebGLRenderingContext, cmd: SpawnCommand): void {
    const slot = this.nextFreeSlot;
    this.nextFreeSlot = (this.nextFreeSlot + 1) % PARTICLE_COUNT;
    const col = slot % PARTICLE_TEX_WIDTH;
    const row = Math.floor(slot / PARTICLE_TEX_WIDTH);
    this.uploadSingleSpawnAt(gl, col, row, cmd);
  }

  /** Upload a single particle spawn at a specific texture position */
  private uploadSingleSpawnAt(gl: WebGLRenderingContext, col: number, row: number, cmd: SpawnCommand): void {
    if (this.hasFloatTexture) {
      const pv = this.singlePosVel;
      pv[0] = cmd.x; pv[1] = cmd.y; pv[2] = cmd.vx; pv[3] = cmd.vy;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, col, row, 1, 1, gl.RGBA, gl.FLOAT, pv);
      const m = this.singleMeta;
      m[0] = cmd.life; m[1] = cmd.life;
      m[2] = cmd.instrumentIndex / (INSTRUMENT_COUNT - 1);
      m[3] = cmd.size / 20.0;
      gl.texSubImage2D(gl.TEXTURE_2D, 0, col, row + PARTICLE_TEX_HEIGHT, 1, 1, gl.RGBA, gl.FLOAT, m);
    } else {
      const pv = this.singlePosVelU8;
      pv[0] = Math.round(cmd.x * 255);
      pv[1] = Math.round(cmd.y * 255);
      pv[2] = Math.round(((cmd.vx + 1) * 0.5) * 255);
      pv[3] = Math.round(((cmd.vy + 1) * 0.5) * 255);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, col, row, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pv);
      const m = this.singleMetaU8;
      m[0] = Math.round(Math.min(1, cmd.life / 5.0) * 255);
      m[1] = Math.round(Math.min(1, cmd.life / 5.0) * 255);
      m[2] = Math.round((cmd.instrumentIndex / (INSTRUMENT_COUNT - 1)) * 255);
      m[3] = Math.round(Math.min(1, cmd.size / 20.0) * 255);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, col, row + PARTICLE_TEX_HEIGHT, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, m);
    }
  }

  /**
   * Run the simulation pass: read from current texture, write to the other FBO.
   * parentFBO and parentViewport allow restoring GL state without costly gl.getParameter() calls.
   */
  simulate(
    dt: number, time: number, audioBass: number, audioEnergy: number, turbulence: number,
    bands?: number[],
    parentFBO?: WebGLFramebuffer | null,
    parentViewport?: [number, number, number, number],
  ): void {
    if (!this.initialized || !this.simProg) return;

    // Process any pending spawns into the read texture
    this.processSpawns();

    const gl = this.gl;
    const readIdx = this.pingPong;
    const writeIdx = 1 - this.pingPong;

    // Bind write FBO
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbos[writeIdx]);
    gl.viewport(0, 0, PARTICLE_TEX_WIDTH, PARTICLE_TEX_HEIGHT * 2);

    gl.useProgram(this.simProg.program);

    // Bind quad buffer (use cached attribute location)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.enableVertexAttribArray(this.simPosLoc);
    gl.vertexAttribPointer(this.simPosLoc, 2, gl.FLOAT, false, 0, 0);

    // Bind read texture
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[readIdx]);

    const u = this.simProg.uniforms;
    gl.uniform1i(u['u_particles']!, 0);
    gl.uniform2f(u['u_resolution']!, PARTICLE_TEX_WIDTH, PARTICLE_TEX_HEIGHT * 2);
    gl.uniform1f(u['u_dt']!, Math.min(dt, 0.05)); // Cap dt to prevent instability
    gl.uniform1f(u['u_time']!, time);
    gl.uniform1f(u['u_audioBass']!, audioBass);
    gl.uniform1f(u['u_audioEnergy']!, audioEnergy);
    gl.uniform2f(u['u_gravity']!, 0.0, -0.5);
    gl.uniform1f(u['u_damping']!, 0.98);
    gl.uniform1f(u['u_turbulence']!, turbulence * 0.3);

    // Per-frequency band data (8 bark-scale bands)
    if (bands && bands.length >= 8) {
      gl.uniform4f(u['u_bands']!, bands[0], bands[1], bands[2], bands[3]);
      gl.uniform4f(u['u_bandsHigh']!, bands[4], bands[5], bands[6], bands[7]);
    } else {
      // Fallback: derive from existing audio values
      gl.uniform4f(u['u_bands']!, audioBass, audioBass * 0.8, turbulence * 0.5, turbulence);
      gl.uniform4f(u['u_bandsHigh']!, 0.0, 0.0, 0.0, 0.0);
    }

    // Disable blending for simulation (pure data pass)
    gl.disable(gl.BLEND);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(this.simPosLoc);

    // Swap ping-pong
    this.pingPong = writeIdx;

    // Restore framebuffer and viewport from known state (avoids GPU→CPU sync stalls)
    if (parentFBO !== undefined) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, parentFBO);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    if (parentViewport) {
      gl.viewport(parentViewport[0], parentViewport[1], parentViewport[2], parentViewport[3]);
    }
  }

  /**
   * Render particles as point sprites to the given FBO (or screen if null).
   * Uses additive blending so particles glow against the fractal background.
   */
  render(
    targetFBO: WebGLFramebuffer | null,
    canvasWidth: number,
    canvasHeight: number,
    time: number,
    baseColor: [number, number, number],
  ): void {
    if (!this.initialized || !this.renderProg || !this.enabled) return;

    const gl = this.gl;

    // Bind target FBO
    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFBO);
    gl.viewport(0, 0, canvasWidth, canvasHeight);

    gl.useProgram(this.renderProg.program);

    // Bind particle index buffer (use cached attribute location)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.indexBuffer);
    gl.enableVertexAttribArray(this.renderIndexLoc);
    gl.vertexAttribPointer(this.renderIndexLoc, 1, gl.FLOAT, false, 0, 0);

    // Bind current particle texture
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.textures[this.pingPong]);

    const u = this.renderProg.uniforms;
    gl.uniform1i(u['u_particles']!, 0);
    gl.uniform2f(u['u_texSize']!, PARTICLE_TEX_WIDTH, PARTICLE_TEX_HEIGHT);
    gl.uniform1f(u['u_pointScale']!, Math.min(canvasWidth, canvasHeight) / 400);
    gl.uniform1f(u['u_time']!, time);
    // Per-instrument colors/shapes are uploaded once at init (static data)

    // Enable additive blending
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    // Draw particles as points
    gl.drawArrays(gl.POINTS, 0, PARTICLE_COUNT);

    // Restore renderer's standard blend state (known context: called between
    // fractal render and post-process, where blending is always enabled with
    // premultiplied alpha). Avoids 5 costly GPU state readbacks per frame.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // Clean up attribute
    gl.disableVertexAttribArray(this.renderIndexLoc);
  }

  destroy(): void {
    if (!this.initialized) return;

    const gl = this.gl;

    for (const fbo of this.fbos) {
      gl.deleteFramebuffer(fbo);
    }
    for (const tex of this.textures) {
      gl.deleteTexture(tex);
    }
    if (this.quadBuffer) gl.deleteBuffer(this.quadBuffer);
    if (this.indexBuffer) gl.deleteBuffer(this.indexBuffer);
    if (this.simProg) gl.deleteProgram(this.simProg.program);
    if (this.renderProg) gl.deleteProgram(this.renderProg.program);

    this.fbos = [];
    this.textures = [];
    this.quadBuffer = null;
    this.indexBuffer = null;
    this.simProg = null;
    this.renderProg = null;
    this.simPosLoc = -1;
    this.renderIndexLoc = -1;
    this.spawnQueue = [];
    this.initialized = false;
  }
}
