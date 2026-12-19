// A displaced latitude/longitude grid. The home screen loads at startup, so this
// uses the browser's WebGL directly. The canvas map stays usable during loading,
// on devices without WebGL and if the browser takes the context back.
import earth from './earth.webp'
import relief from './relief.webp'
import type { Continent, Turn } from './sphere'

// scripts/globe-art.mjs writes these IDs into relief.webp's lossless alpha.
// 0 is water, 8 is an island without a recorded continent name.
const names: (Continent | undefined)[] = [undefined, 'northAmerica', 'southAmerica', 'europe', 'africa', 'asia', 'australia', 'antarctica']

const vertex = `#version 300 es
uniform sampler2D heights;
uniform vec4 turn;
uniform float radius;
out vec2 uv;
out vec3 normal;
void main() {
  // A pair of vertices for each meridian, down one strip of latitude.
  int row = gl_InstanceID + gl_VertexID % 2;
  uv = vec2(float(gl_VertexID / 2) / 512., float(row) / 256.);
  vec2 angle = (uv - .5) * vec2(6.2831853, -3.14159265);
  float a = cos(angle.y) * sin(angle.x);
  float b = sin(angle.y);
  float d = cos(angle.y) * cos(angle.x);
  // Same orthographic projection as the country pins in sphere.ts.
  float z = a * turn.x + d * turn.y;
  normal = vec3(a * turn.y - d * turn.x, b * turn.w - z * turn.z, b * turn.z + z * turn.w);
  float h = textureLod(heights, uv, 0.).r;
  gl_Position = vec4(normal * vec3(radius, radius, -.8) * (1. + h * .107), 1.);
}`

const fragment = `#version 300 es
precision highp float;
uniform sampler2D paint;
uniform sampler2D heights;
uniform bool picking;
in vec2 uv;
in vec3 normal;
out vec4 color;
void main() {
  if (picking) {
    // Use the visible triangle, even where a mountain peeks over the horizon.
    ivec2 pixel = ivec2(vec2(fract(uv.x), clamp(uv.y,0.,.99999)) * vec2(textureSize(heights, 0)));
    color = vec4(texelFetch(heights, pixel, 0).a, 0., 0., 1.);
    return;
  }
  vec3 n = normalize(normal);
  vec3 base = texture(paint, uv).rgb;
  float day = smoothstep(-.65, .94, dot(n, vec3(.60, .72, .35)));
  vec3 lit = base * mix(vec3(.29,.49,.77), vec3(1.11,1.07,.99), day);
  lit += vec3(.015,.057,.16) * (1.-day);
  float rim = pow(1.-max(n.z,0.), 2.6);
  vec3 air = mix(vec3(.15, .96, 1.), vec3(1., .98, .77), day);
  color = vec4(mix(lit,air,rim*.36) + rim*.17, 1.);
}`

export interface Surface {
  draw: (turn: Turn, radius: number) => void
  pick: (x: number, y: number) => Continent | undefined | null
  dispose: () => void
}

export async function makeSurface(canvas: HTMLCanvasElement, signal: AbortSignal): Promise<Surface | undefined> {
  const images = [earth, relief].map((src) => Object.assign(new Image(), { src }))
  await Promise.all(images.map((image) => image.decode()))
  if (signal.aborted || !canvas.isConnected) return
  const gl = canvas.getContext('webgl2', { antialias: true })
  if (!gl) return
  const program = gl.createProgram()!
  for (const [kind, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('Globe shader', gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const textures = images.map((image, i) => {
    const texture = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
    if (!i) gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(gl.getUniformLocation(program, i ? 'heights' : 'paint'), i)
    return texture
  })
  const turn = gl.getUniformLocation(program, 'turn')
  const scale = gl.getUniformLocation(program, 'radius')
  const picking = gl.getUniformLocation(program, 'picking')
  gl.enable(gl.DEPTH_TEST)
  const render = () => {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 1026, 256)
  }
  const dispose = () => {
    gl.useProgram(null)
    gl.deleteProgram(program)
    textures.forEach((texture) => gl.deleteTexture(texture))
    if (!canvas.isConnected) gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  if (gl.getError() !== gl.NO_ERROR) {
    dispose()
    return
  }
  return {
    dispose,
    draw(t, radius) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform4f(turn, t.sl, t.cl, t.sp, t.cp)
      gl.uniform1f(scale, radius)
      render()
    },
    pick(x, y) {
      if (x < 0 || y < 0 || x >= canvas.width || y >= canvas.height) return null
      // Just one pixel, once per tap. Redraw before the browser presents the frame.
      gl.enable(gl.SCISSOR_TEST)
      gl.scissor(x, y, 1, 1)
      gl.uniform1i(picking, 1)
      render()
      const pixel = new Uint8Array(4)
      gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
      gl.disable(gl.SCISSOR_TEST)
      gl.uniform1i(picking, 0)
      render()
      return pixel[3] ? names[Math.round((255 - pixel[0]) / 20)] : null
    },
  }
}
