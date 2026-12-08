// The Great Wall's sky: deeper overhead, and at the horizon exactly the air's haze (air.ts), gold toward the sun and
// blue away from it, so the far ridges melt into it; a glow round the sun and its shafts of light; long bands of evening cloud lit gold on the
// side toward the sun, lavender underneath, their edges shining where they cross it; and stars once it's night.
//
// The clouds are one small tiling picture of soft noise made once (no canvas: pixels by hand, like softTexture), laid
// over the sky as a high flat layer and stretched into bands.
import { BackSide, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, RepeatWrapping, RGBAFormat, ShaderMaterial, SphereGeometry } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { rng } from '../../../../engine3d/noise'
import { AIR, AIR_GLSL } from './air'

/** The cloud picture's size (px, square, tiling). */
const N = 128

/** Soft noise that tiles: a few octaves of smoothed random lattices, each wrapping round the picture. */
function cloudTexture() {
  const rand = rng(91)
  const octaves: [number, number][] = [[4, 0.5], [8, 0.26], [16, 0.14], [32, 0.07], [64, 0.03]]
  const lat = octaves.map(([f]) => Float32Array.from({ length: f * f }, () => rand()))
  const sm = (t: number) => t * t * (3 - 2 * t)
  const data = new Uint8Array(N * N * 4)
  let lo = Infinity
  let hi = -Infinity
  const v = new Float32Array(N * N)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let s = 0
      octaves.forEach(([f, a], o) => {
        const fx = (x / N) * f
        const fy = (y / N) * f
        const ix = Math.floor(fx)
        const iy = Math.floor(fy)
        const tx = sm(fx - ix)
        const ty = sm(fy - iy)
        const L = lat[o]
        const at = (i: number, j: number) => L[(j % f) * f + (i % f)]
        const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * tx
        const bot = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * tx
        s += (top + (bot - top) * ty) * a
      })
      v[y * N + x] = s
      lo = Math.min(lo, s)
      hi = Math.max(hi, s)
    }
  for (let i = 0; i < N * N; i++) {
    const k = Math.round(((v[i] - lo) / (hi - lo)) * 255)
    data.set([k, k, k, 255], i * 4)
  }
  const t = new DataTexture(data, N, N, RGBAFormat)
  t.wrapS = t.wrapT = RepeatWrapping
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

/** The sky dome, kept round the camera. Colors are as they show on screen (sRGB, like the haze): `top` overhead, the
 *  clouds' lit side and their shade, how much cloud (0..1) and how many stars (0..1). */
export function buildWallSky(bag: Bag) {
  const u = {
    ...AIR,
    uTop: { value: new Color() },
    uCloudLit: { value: new Color() },
    uCloudShade: { value: new Color() },
    uCloudK: { value: 1 },
    uStars: { value: 0 },
    uTime: { value: 0 },
    uClouds: { value: bag.add(cloudTexture()) },
  }
  const mat = bag.add(
    new ShaderMaterial({
      uniforms: u,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          // (On the far plane: behind everything, whatever its distance, so it can draw last.)
          #ifdef USE_REVERSED_DEPTH_BUFFER
          gl_Position.z = 0.0;
          #else
          gl_Position.z = gl_Position.w;
          #endif
        }
      `,
      fragmentShader: /* glsl */ `
        ${AIR_GLSL}
        uniform vec3 uTop;
        uniform vec3 uCloudLit;
        uniform vec3 uCloudShade;
        uniform float uCloudK;
        uniform float uStars;
        uniform float uTime;
        uniform sampler2D uClouds;
        varying vec3 vDir;
        float skyHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
        void main() {
          vec3 v = normalize(vDir);
          float k = smoothstep(-0.02, 0.6, v.y);
          vec3 col = mix(airHazeCol(v), uTop, k * k * (3.0 - 2.0 * k));
          // (The sun's shafts reach up the sky too.)
          float m = max(dot(v, uSunSky), 0.0);
          if (uRays > 0.0) col += uGlow * pow(m, 4.0) * airRays(v) * 0.45 * k;
          // Stars (above the haze).
          if (uStars > 0.0 && v.y > 0.05) {
            vec2 g = vec2(atan(v.z, v.x) * 120.0, v.y * 260.0);
            vec2 c = floor(g);
            float h = skyHash(c);
            float d = length(fract(g) - 0.5);
            col += vec3(1.0, 0.97, 0.9) * step(0.985, h) * (1.0 - smoothstep(0.12, 0.3, d)) * uStars * smoothstep(0.05, 0.3, v.y);
          }
          // The clouds: a flat layer high up, stretched into long bands, drifting.
          if (v.y > 0.0) {
            vec2 q = v.xz / (v.y + 0.12);
            vec2 st = vec2(0.055, 0.17);
            vec2 uv = q * st + vec2(uTime * 0.0015, 0.0);
            float d = texture2D(uClouds, uv).r;
            vec2 toSun = normalize(uSunSky.xz + vec2(1e-4)) * st * 0.22;
            float d2 = texture2D(uClouds, uv + toSun).r;
            float cover = 0.56;
            float a = smoothstep(cover, cover + 0.07, d) * smoothstep(0.03, 0.2, v.y) * uCloudK;
            float lit = smoothstep(-0.015, 0.03, d2 - d);
            float mu = max(dot(v, uSunSky), 0.0);
            vec3 cc = mix(uCloudShade, uCloudLit, lit);
            // (Their thin edges shine where they cross the sun.)
            cc += uGlow * (0.6 * pow(mu, 5.0) + 0.8 * pow(mu, 30.0)) * (1.0 - smoothstep(cover + 0.02, cover + 0.2, d)) * 1.6;
            col = mix(col, cc, a * 0.92);
          }
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      side: BackSide,
      depthWrite: false,
      fog: false,
    }),
  )
  const mesh = new Mesh(bag.add(new SphereGeometry(1300, 32, 20)), mat)
  // (Drawn after all the land, where nothing is in front of it: only the sky that shows is worked out.)
  mesh.renderOrder = 10
  mesh.frustumCulled = false
  return { mesh, u }
}
