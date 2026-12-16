import { FULLSCREEN_VERT, RELIEF_FRAG, SAND_FRAG, TRAIL_FRAG } from './shaders';
import { type ClearRegion, PATTERN, type PatternName, RAKES, type SandState } from './state';
import { sunAt } from './sun';

const TRAIL_SIZE = 512;
/** Half-width of the rake, in ridges of the pattern under it. Five tines across. */
const RAKE_WIDTH = 2.1;
/** Seconds for a rake mark to settle back into the pattern. */
const TRAIL_LIFE = 5;

const SPACINGS = new Float32Array(RAKES.map((rake) => rake.spacing));
const HEIGHTS = new Float32Array(RAKES.map((rake) => rake.height));

/** How many pieces of type can rest on smooth sand at once. */
export const CLEAR_SLOTS = 3;

interface Program {
  handle: WebGLProgram;
  uniform: (name: string) => WebGLUniformLocation | null;
}

/** Starts compiling. Asking for the result here would freeze the page until the driver is done. */
function compile(gl: WebGL2RenderingContext, fragment: string): WebGLProgram {
  const handle = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, FULLSCREEN_VERT],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Could not create a shader');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(handle, shader);
  }
  gl.bindAttribLocation(handle, 0, 'position');
  gl.linkProgram(handle);
  return handle;
}

const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 16));

async function finish(gl: WebGL2RenderingContext, handle: WebGLProgram): Promise<Program> {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  if (parallel) {
    while (!gl.isContextLost() && !gl.getProgramParameter(handle, parallel.COMPLETION_STATUS_KHR))
      await nextFrame();
  }
  if (!gl.getProgramParameter(handle, gl.LINK_STATUS)) {
    const logs = (gl.getAttachedShaders(handle) ?? []).map((shader) => gl.getShaderInfoLog(shader));
    throw new Error(
      [gl.getProgramInfoLog(handle), ...logs].filter(Boolean).join('\n') || 'Shader linking failed',
    );
  }
  for (const shader of gl.getAttachedShaders(handle) ?? []) gl.deleteShader(shader);
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    handle,
    uniform: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(handle, name));
      return cache.get(name) ?? null;
    },
  };
}

interface Target {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
}

export class SandRenderer {
  private readonly quad: WebGLBuffer;
  private readonly vao: WebGLVertexArrayObject;
  private relief: WebGLTexture;
  private trails: [Target, Target];
  private trailLife = 0;
  private trailWindow: [number, number, number, number] = [0, 0, 1, 1];
  private stroke: [number, number, number, number] | null = null;
  private patternA: PatternName = 'garden';
  private patternB: PatternName = 'garden';
  private sweep = 0;
  private disposed = false;

  readonly clear: ClearRegion[] = Array.from({ length: CLEAR_SLOTS }, () => ({
    x: 0,
    y: 0,
    halfWidth: 0,
    halfHeight: 0,
    amount: 0,
  }));

  /** Resolves once the garden can be drawn. Rejects where WebGL2 or half-float targets are missing. */
  static async create(canvas: HTMLCanvasElement, strip: HTMLImageElement): Promise<SandRenderer> {
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL2 is not available');
    // Half-float targets carry the rake trail and the relief slopes.
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) {
      throw new Error('Half-float render targets are not available');
    }
    const handles = [SAND_FRAG, TRAIL_FRAG, RELIEF_FRAG].map((fragment) => compile(gl, fragment));
    const [sand, trail, decode] = await Promise.all(handles.map((handle) => finish(gl, handle)));
    if (!sand || !trail || !decode) throw new Error('Shaders are missing');
    const renderer = new SandRenderer(canvas, gl, sand, trail);
    renderer.decodeRelief(strip, decode);
    return renderer;
  }

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGL2RenderingContext,
    private readonly sand: Program,
    private readonly trail: Program,
  ) {
    const vao = gl.createVertexArray();
    const quad = gl.createBuffer();
    if (!vao || !quad) throw new Error('Could not allocate WebGL buffers');
    this.vao = vao;
    this.quad = quad;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.trails = [this.target(TRAIL_SIZE), this.target(TRAIL_SIZE)];
    this.relief = this.target(4).texture;
  }

  private target(size: number): Target {
    const { gl } = this;
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, size, size, 0, gl.RGBA, gl.HALF_FLOAT, null);
    this.filter();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('Half-float framebuffer is incomplete');
    }
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { texture, framebuffer };
  }

  private filter() {
    const { gl } = this;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  /** Decodes the greyscale strip into smooth half-float slopes and height. */
  private decodeRelief(strip: HTMLImageElement, pass: Program) {
    const { gl } = this;
    const size = strip.height;
    const source = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, source);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, strip);
    this.filter();
    const decoded = this.target(size);
    gl.useProgram(pass.handle);
    gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, source);
    gl.uniform1i(pass.uniform('uStrip'), 0);
    gl.uniform2f(pass.uniform('uTexel'), 1 / size, 1 / size);
    gl.bindFramebuffer(gl.FRAMEBUFFER, decoded.framebuffer);
    gl.viewport(0, 0, size, size);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteTexture(source);
    gl.deleteProgram(pass.handle);
    gl.deleteFramebuffer(decoded.framebuffer);
    gl.deleteTexture(this.relief);
    this.relief = decoded.texture;
  }

  setPatterns(from: PatternName, to: PatternName, sweep: number) {
    this.patternA = from;
    this.patternB = to;
    this.sweep = sweep;
  }

  resize(width: number, height: number) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
  }

  private camera(state: SandState) {
    const rad = Math.PI / 180;
    const pitch = state.pitch * rad;
    const yaw = state.yaw * rad;
    const horizontal = Math.cos(pitch) * state.distance;
    const position = [
      state.targetX + Math.sin(yaw) * horizontal,
      state.targetY - Math.cos(yaw) * horizontal,
      state.targetZ + Math.sin(pitch) * state.distance,
    ] as const;
    const forward = [
      -Math.sin(yaw) * Math.cos(pitch),
      Math.cos(yaw) * Math.cos(pitch),
      -Math.sin(pitch),
    ] as const;
    const right = [Math.cos(yaw), Math.sin(yaw), 0] as const;
    const up = [
      right[1] * forward[2] - right[2] * forward[1],
      right[2] * forward[0] - right[0] * forward[2],
      right[0] * forward[1] - right[1] * forward[0],
    ] as const;
    return {
      position,
      basis: [...right, ...up, ...forward],
      focal: 1 / Math.tan((state.fov * rad) / 2),
      forward,
      right,
      up,
    };
  }

  /** Where a screen position (0..1, origin top left) meets the sand. */
  pick(state: SandState, x: number, y: number): [number, number] | null {
    const { position, forward, right, up, focal } = this.camera(state);
    const aspect = this.canvas.width / this.canvas.height;
    const nx = (x * 2 - 1) * aspect - state.shiftX;
    const ny = 1 - y * 2 - state.shiftY;
    const direction = [0, 1, 2].map((i) => right[i]! * nx + up[i]! * ny + forward[i]! * focal);
    if (direction[2]! >= -1e-4) return null;
    const t = -position[2] / direction[2]!;
    return [position[0] + direction[0]! * t, position[1] + direction[1]! * t];
  }

  /** Queues one rake stroke between two points on the sand. */
  rake(from: [number, number], to: [number, number], state: SandState) {
    if (this.trailLife <= 0) {
      const half = Math.max(4, state.distance * 1.1);
      this.trailWindow = [state.targetX, state.targetY, half, half];
    }
    this.stroke = [...from, ...to];
    this.trailLife = TRAIL_LIFE;
  }

  get raking() {
    return this.trailLife > 0;
  }

  private stepTrail(delta: number) {
    if (this.trailLife <= 0 && !this.stroke) return;
    const { gl, trail } = this;
    const [previous, next] = this.trails;
    gl.useProgram(trail.handle);
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, next.framebuffer);
    gl.viewport(0, 0, TRAIL_SIZE, TRAIL_SIZE);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, previous.texture);
    gl.uniform1i(trail.uniform('uPrevious'), 0);
    gl.uniform2f(trail.uniform('uResolution'), TRAIL_SIZE, TRAIL_SIZE);
    gl.uniform4f(trail.uniform('uWindow'), ...this.trailWindow);
    gl.uniform4f(trail.uniform('uStroke'), ...(this.stroke ?? ([0, 0, 0, 0] as const)));
    gl.uniform1f(trail.uniform('uWidth'), RAKE_WIDTH * RAKES[PATTERN[this.patternA]].spacing);
    gl.uniform1f(trail.uniform('uPress'), this.stroke ? 1 : 0);
    gl.uniform1f(trail.uniform('uFade'), delta / TRAIL_LIFE);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.trails = [next, previous];
    this.stroke = null;
    this.trailLife = Math.max(0, this.trailLife - delta);
  }

  render(state: SandState, time: number, delta: number) {
    if (this.disposed || this.gl.isContextLost()) return;
    this.stepTrail(delta);
    const { gl, sand, canvas } = this;
    const u = sand.uniform;
    const light = sunAt(state.hour);
    const camera = this.camera(state);

    gl.useProgram(sand.handle);
    gl.bindVertexArray(this.vao);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u('uResolution'), canvas.width, canvas.height);
    gl.uniform1f(u('uTime'), time);
    gl.uniform3f(u('uCamPos'), ...camera.position);
    gl.uniformMatrix3fv(u('uCamBasis'), false, camera.basis);
    gl.uniform1f(u('uFocal'), camera.focal);
    gl.uniform2f(u('uShift'), state.shiftX, state.shiftY);
    gl.uniform3f(u('uSunDir'), ...light.direction);
    gl.uniform3f(u('uSunColor'), ...light.sun);
    gl.uniform3f(u('uSkyColor'), ...light.sky);
    gl.uniform1f(u('uExposure'), light.exposure);
    gl.uniform1f(u('uDapple'), state.dapple);
    gl.uniform1f(u('uVignette'), state.vignette);
    gl.uniform1f(u('uShade'), state.shade);
    gl.uniform1fv(u('uSpacings'), SPACINGS);
    gl.uniform1fv(u('uHeights'), HEIGHTS);
    gl.uniform1f(u('uRelief'), state.relief);
    gl.uniform1f(u('uDrawn'), state.drawn);
    gl.uniform1i(u('uPatternA'), PATTERN[this.patternA]);
    gl.uniform1i(u('uPatternB'), PATTERN[this.patternB]);
    gl.uniform1f(u('uSweep'), this.sweep);
    gl.uniform4f(u('uTouch'), state.touchX, state.touchY, state.touchRadius, state.touchStrength);
    this.clear.forEach((region, i) => {
      gl.uniform4f(u(`uClear[${i}]`), region.x, region.y, region.halfWidth, region.halfHeight);
      gl.uniform1f(u(`uClearAmount[${i}]`), region.amount);
    });
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.relief);
    gl.uniform1i(u('uReliefMap'), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.trails[0].texture);
    gl.uniform1i(u('uTrail'), 1);
    gl.uniform4f(u('uTrailWindow'), ...this.trailWindow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const { gl } = this;
    for (const { texture, framebuffer } of this.trails) {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(framebuffer);
    }
    gl.deleteTexture(this.relief);
    gl.deleteBuffer(this.quad);
    gl.deleteVertexArray(this.vao);
    gl.deleteProgram(this.sand.handle);
    gl.deleteProgram(this.trail.handle);
  }
}
