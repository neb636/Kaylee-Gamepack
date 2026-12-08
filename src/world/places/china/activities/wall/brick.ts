// The Great Wall's materials: one toon material for every brick and stone of the wall and its towers (the mortar lines
// drawn in its shader, so the wall is a few big flat faces, not thousands of bricks), the glow of the towers' windows and
// beacons (dark until a tower is lit), and the soft halos and flames round the lit beacons.
//
// Each vertex says what it is made of (`pat`: u, v in meters across the face, the kind, and the height below which a
// brick face turns to stone base courses), so the walkway can be flagstones down the middle with brick either side and
// the wall's foot big grey blocks under the brick; and how it sits (`occ`, build.ts: how high above the floor, whether
// the sun gets in). The wall is old: every brick its own shade with its top edge catching the light, rain streaks down
// the faces, lichen, the walkway worn pale down the middle and darker in its corners, and the merlons' shadows lying
// across it in the low sun. It's lit by the golden hour (air.ts), not the scene's lights.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshToonMaterial, RedFormat, RepeatWrapping, ShaderMaterial, UniformsLib, UniformsUtils } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { rng } from '../../../../engine3d/noise'
import { toonGradient } from '../../../../engine3d/toon'
import { AIR, AIR_GLSL, AIR_REL, airToon } from './air'
import { HALF } from './course'

/** China's warm-brown ink (STYLE.md). */
export const INK = '#6E3B24'

/** What a face is made of (`pat.z`). */
export const K = {
  /** Plain: copings, timber, the lantern's frame. */
  plain: 0,
  /** Brick in running bond, big grey stone blocks below `pat.w` (world height). */
  brick: 1,
  /** The walkway: flagstones down the middle lane, brick paving either side, a kerb at the edges (u = s, v = lat).
   *  `pat.w` says which way the wall runs there and where its merlons stand (walkSun), for their shadows. */
  walk: 2,
  /** Big stone blocks (the base courses, the step risers, the arch stones). */
  stone: 3,
  /** Roof tiles: rows of tiles running down the slope (u across, v down). */
  tiles: 4,
  /** Square brick paving (the roof decks). */
  paving: 5,
} as const

export const PAT_SIZE = 4

/** The parapets the walkway's shadows fall from (wallGeo.ts): the outer one's height (left), its merlons' height over
 *  it, their length and spacing; the inner one's height (right). */
export const SHADOW_FROM = { outTop: 0.95, merlonH: 0.72, merlonLen: 1.0, pitch: 1.55, inTop: 0.9 }

/** How much of the sun gets into a tower's hall (bounced in through the gateways). */
export const INDOOR_SUN = 0.3

/** The walkway's `pat.w`: which way the wall runs (its heading) and where the outer parapet's merlons start (m along
 *  the wall, within one spacing), packed in one number (decoded in the shader). */
export function walkSun(heading: number, merlonsFrom: number) {
  const h = ((heading % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  const ph = ((merlonsFrom % SHADOW_FROM.pitch) + SHADOW_FROM.pitch) % SHADOW_FROM.pitch
  return Math.round(ph * 100) * 8 + h
}

/** The brick toon: vertex colors, the golden hour's light and air, and the mortar lines, wear and weather of whatever
 *  `pat` says the face is made of. */
export function brickMaterial(bag: Bag) {
  const m = bag.add(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() }))
  const noise = { value: bag.add(noiseTexture()) }
  airToon(m, 'brick', {
    before: (sh) => {
      sh.uniforms.uWallNoise = noise
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec4 pat;\nattribute vec2 occ;\nvarying vec4 vPat;\nvarying vec2 vOcc;\nvarying vec4 vWalk;\n${WALK_VERTEX}`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPat = pat;\nvOcc = occ;\nvWalk = walkFrame(pat);')
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec4 vPat;\nvarying vec2 vOcc;\nvarying vec4 vWalk;\n${PATTERN}`)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          diffuseColor.rgb *= wallPattern(vPat);
          airSunK = vOcc.y * walkSun(vPat, vWalk);
          airAO = mix(0.66, 1.0, smoothstep(-0.05, 0.75, vOcc.x)) * walkAO(vPat);`,
        )
    },
  })
  return m
}

/** The weathering's soft noise, as a picture (worked out once here, not for every pixel): value noise tiling every
 *  NOISE_CELLS lattice cells, NOISE_PX pixels per cell so sampling it smoothly matches the noise. */
const NOISE_CELLS = 64
const NOISE_PX = 8
function noiseTexture() {
  const n = NOISE_CELLS * NOISE_PX
  const rand = rng(53)
  const lat = Float32Array.from({ length: NOISE_CELLS * NOISE_CELLS }, () => rand())
  const at = (i: number, j: number) => lat[(j % NOISE_CELLS) * NOISE_CELLS + (i % NOISE_CELLS)]
  const sm = (t: number) => t * t * (3 - 2 * t)
  const data = new Uint8Array(n * n)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const fx = (x + 0.5) / NOISE_PX
      const fy = (y + 0.5) / NOISE_PX
      const ix = Math.floor(fx)
      const iy = Math.floor(fy)
      const tx = sm(fx - ix)
      const ty = sm(fy - iy)
      const top = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * tx
      const bot = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * tx
      data[y * n + x] = Math.round((top + (bot - top) * ty) * 255)
    }
  const t = new DataTexture(data, n, n, RedFormat)
  t.wrapS = t.wrapT = RepeatWrapping
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

/** Which way the low sun crosses the walkway, worked out per vertex (it's the same all over a stretch of walkway): how
 *  much it comes from the right and from ahead, how high it is, and where the merlons start; w < 0 off the walkway. */
const WALK_VERTEX = /* glsl */ `
uniform vec3 uSunDir;
vec4 walkFrame(vec4 pat) {
  if (pat.z < 1.5 || pat.z > 2.5 || pat.w < 0.0) return vec4(0.0, 0.0, 0.0, -1.0);
  float ph = floor(pat.w / 8.0);
  float h = pat.w - ph * 8.0;
  vec3 right = vec3(cos(h), 0.0, -sin(h));
  vec3 fwd = vec3(-sin(h), 0.0, -cos(h));
  return vec4(dot(uSunDir, right), dot(uSunDir, fwd), max(uSunDir.y, 0.02), ph * 0.01);
}
`

// (Every pattern: cells of w x h meters in rows, each row shifted by `off` of a cell; a mortar line `mw` meters wide
// round each cell, anti-aliased by how many meters a pixel covers, fading out far away before it can shimmer; each
// cell a little lighter or darker than the next and now and then warmer, greyer or darker; and a bevel, its top edge
// catching the light and its foot in shade. Then the weather over it all: rain streaks, lichen, grime.)
const PATTERN = /* glsl */ `
float wallHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
uniform sampler2D uWallNoise;
// The noise at p * s + o, its filtering from p's slopes across the pixel (dx, dy: worked out once, up front, since
// they can't be inside the branches).
float wallNoise(vec2 p, vec2 s, vec2 o, vec2 dx, vec2 dy) {
  const float N = ${(1 / NOISE_CELLS).toFixed(6)};
  return textureGrad(uWallNoise, (p * s + o) * N, dx * s * N, dy * s * N).r;
}
vec3 cells(vec2 p, vec2 fw, vec2 size, float off, float mw, float mortar, float vary) {
  float row = floor(p.y / size.y);
  float x = p.x / size.x + off * mod(row, 2.0);
  vec2 c = vec2(floor(x), row);
  vec2 f = vec2(fract(x), fract(p.y / size.y));
  vec2 e = min(f, 1.0 - f) * size;
  fw = max(fw, vec2(1e-4));
  float inside = smoothstep(mw * 0.5 - fw.x, mw * 0.5 + fw.x, e.x) * smoothstep(mw * 0.5 - fw.y, mw * 0.5 + fw.y, e.y);
  float fade = 1.0 - smoothstep(size.y * 0.08, size.y * 0.3, max(fw.x, fw.y));
  float h = wallHash(c);
  float h2 = fract(h * 7.31 + 0.17);
  vec3 tint = h2 < 0.26 ? vec3(1.07, 1.0, 0.86) : h2 < 0.48 ? vec3(0.92, 0.93, 0.96) : h2 < 0.55 ? vec3(0.78, 0.74, 0.72) : h2 < 0.62 ? vec3(1.1, 1.06, 0.97) : vec3(1.0);
  float bw = mw * 1.6 + fw.y * 1.5;
  float top = 1.0 - smoothstep(mw * 0.5, mw * 0.5 + bw, (1.0 - f.y) * size.y);
  float foot = 1.0 - smoothstep(mw * 0.5, mw * 0.5 + bw, f.y * size.y);
  float side = 1.0 - smoothstep(mw * 0.5, mw * 0.5 + bw, f.x * size.x);
  vec3 brick = (1.0 + (h - 0.5) * vary) * tint * (1.0 + 0.16 * top - 0.18 * foot - 0.08 * side);
  return mix(vec3(1.0), mix(vec3(mortar), brick, inside), fade);
}
// Rain streaks down a face (u along, v up), patches of lichen and grime: darker and a little green. (Fading out far
// off, before the fine ones can shimmer.)
vec3 weather(vec2 p, vec2 dx, vec2 dy, float k) {
  vec2 fw = abs(dx) + abs(dy);
  k *= 1.0 - smoothstep(0.05, 0.3, max(fw.x, fw.y));
  if (k < 0.01) return vec3(1.0);
  float streak = wallNoise(p, vec2(2.1, 0.16), vec2(0.0), dx, dy) * 0.75 + wallNoise(p, vec2(5.3, 0.3), vec2(0.0), dx, dy) * 0.25;
  float where = wallNoise(p, vec2(0.22), vec2(7.0), dx, dy);
  float s = smoothstep(0.5, 0.82, streak) * smoothstep(0.35, 0.75, where);
  float blot = wallNoise(p, vec2(0.8), vec2(3.0), dx, dy) * 0.7 + where * 0.3;
  float lichen = smoothstep(0.6, 0.76, blot) * smoothstep(0.3, 0.6, wallNoise(p, vec2(0.15), vec2(21.0), dx, dy));
  vec3 c = mix(vec3(1.0), vec3(0.74, 0.71, 0.7), s * 0.8 * k);
  return c * mix(vec3(1.0), vec3(0.78, 0.86, 0.7), lichen * 0.7 * k);
}
vec3 wallPattern(vec4 pat) {
  float k = pat.z;
  vec2 p = pat.xy;
  // (How p changes across the pixel, for the mortar's anti-aliasing and the noise's filtering: worked out here, before
  // any branch, as a pixel's neighbours may take another one.)
  vec2 dx = dFdx(p);
  vec2 dy = dFdy(p);
  vec2 fw = abs(dx) + abs(dy);
  if (k < 0.5) return vec3(1.0);
  if (k < 1.5) {
    if (p.y < pat.w) return cells(p, fw, vec2(1.55, 0.62), 0.37, 0.07, 0.76, 0.14) * vec3(0.92, 0.94, 0.98) * weather(p, dx, dy, 1.3);
    return cells(p, fw, vec2(0.86, 0.3), 0.5, 0.05, 0.76, 0.14) * weather(p, dx, dy, 1.0);
  }
  if (k < 2.5) {
    float a = abs(p.y);
    // (Worn smooth and pale down the middle where everyone walks; grime and moss gathering toward the edges.)
    float worn = 1.0 + 0.06 * (1.0 - smoothstep(0.4, 1.8, a));
    float edge = smoothstep(${(HALF - 0.9).toFixed(2)}, ${HALF.toFixed(2)}, a);
    float blot = wallNoise(p, vec2(0.7), vec2(5.0), dx, dy) * 0.6 + wallNoise(p, vec2(2.3), vec2(0.0), dx, dy) * 0.4;
    vec3 grime = mix(vec3(1.0), vec3(0.84, 0.86, 0.78), edge * smoothstep(0.35, 0.75, blot)) * (1.0 - 0.07 * smoothstep(0.55, 0.8, blot));
    vec3 base;
    if (a < 0.86) base = cells(vec2(p.y + 0.86, p.x), fw.yx, vec2(1.72, 1.2), 0.0, 0.07, 0.78, 0.12) * vec3(1.05, 1.05, 1.03);
    else if (a < 2.42) base = cells(vec2(p.x, a), fw, vec2(0.62, 0.32), 0.5, 0.045, 0.8, 0.13) * vec3(1.0, 0.96, 0.9);
    else base = cells(p, fw, vec2(1.6, 1.0), 0.0, 0.06, 0.78, 0.1) * vec3(0.94, 0.95, 0.98);
    return base * worn * grime;
  }
  if (k < 3.5) return cells(p, fw, vec2(1.3, 0.55), 0.41, 0.07, 0.76, 0.15) * weather(p, dx, dy, 1.1);
  if (k < 4.5) {
    float gw = max(fw.x, 1e-4);
    float f = fract(p.x / 0.42);
    float e = min(f, 1.0 - f) * 0.42;
    float groove = smoothstep(0.05 - gw, 0.05 + gw, e);
    float fade = 1.0 - smoothstep(0.03, 0.12, gw);
    return vec3(mix(1.0, mix(0.74, 1.0, groove), fade)) * weather(p, dx, dy, 0.5);
  }
  return cells(p, fw, vec2(0.7, 0.7), 0.5, 0.05, 0.8, 0.12) * weather(p, dx, dy, 0.8);
}
// How much of the sun reaches the walkway: the low sun throws the parapets' shadows across it, the outer one's merlons
// a row of teeth (the walkway as flat, the parapets as walls straight up from its edges).
uniform float uShadowK;
float walkSun(vec4 pat, vec4 w) {
  if (w.w < 0.0) return 1.0;
  float sr = w.x;
  float sa = w.y;
  float su = w.z;
  float ph = w.w;
  float lat = pat.y;
  float shade = 0.0;
  if (sr < -0.01) {
    float t = (lat + ${HALF.toFixed(2)}) / -sr;
    float up = su * t;
    float m = mod(pat.x + sa * t - ph, ${SHADOW_FROM.pitch.toFixed(2)});
    float merlon = smoothstep(0.0, 0.05, m) * (1.0 - smoothstep(${SHADOW_FROM.merlonLen.toFixed(2)}, ${(SHADOW_FROM.merlonLen + 0.05).toFixed(2)}, m));
    float wall = 1.0 - smoothstep(${SHADOW_FROM.outTop.toFixed(2)} - 0.04, ${SHADOW_FROM.outTop.toFixed(2)} + 0.04, up);
    float teeth = merlon * (1.0 - smoothstep(${(SHADOW_FROM.outTop + SHADOW_FROM.merlonH).toFixed(2)} - 0.04, ${(SHADOW_FROM.outTop + SHADOW_FROM.merlonH).toFixed(2)} + 0.04, up));
    shade = max(wall, teeth);
  } else if (sr > 0.01) {
    float t = (${HALF.toFixed(2)} - lat) / sr;
    shade = 1.0 - smoothstep(${SHADOW_FROM.inTop.toFixed(2)} - 0.04, ${SHADOW_FROM.inTop.toFixed(2)} + 0.04, su * t);
  }
  return 1.0 - shade * uShadowK;
}
// The walkway darker in its corners against the parapets.
float walkAO(vec4 pat) {
  if (pat.z < 1.5 || pat.z > 2.5) return 1.0;
  return mix(0.7, 1.0, smoothstep(0.0, 0.5, ${HALF.toFixed(2)} - abs(pat.y)));
}
`

/** The glow of the towers' windows and beacons, and the far walls' windows: each vertex has its dark color (`dark`, a
 *  window at golden hour before its tower is lit) and its lit one (`color`), which tower it belongs to (`tw`, -1 for
 *  the far walls) and when the summit's wave reaches it (`wave`, 0..1). */
export function glowMaterial(bag: Bag) {
  const m = bag.add(
    new ShaderMaterial({
      uniforms: { ...UniformsUtils.merge([UniformsLib.fog, { uLit: { value: new Array(12).fill(0) }, uAll: { value: 0 } }]), ...AIR },
      vertexShader: /* glsl */ `
        #include <fog_pars_vertex>
        varying vec3 vAirRel;
        attribute vec3 dark;
        attribute float tw;
        attribute float wave;
        uniform float uLit[12];
        uniform float uAll;
        varying vec3 vCol;
        void main() {
          int i = int(tw + 0.5);
          float k = 0.0;
          if (tw > -0.5) k = uLit[i];
          k = max(k, smoothstep(wave, wave + 0.05, uAll));
          vCol = mix(dark, color, k);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          ${AIR_REL}
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <fog_pars_fragment>
        varying vec3 vCol;
        varying vec3 vAirRel;
        ${AIR_GLSL}
        void main() {
          gl_FragColor = vec4(vCol, 1.0);
          #include <colorspace_fragment>
          #ifdef USE_FOG
          gl_FragColor.rgb = airHaze(gl_FragColor.rgb, vAirRel, 1.0, fogNear, fogFar);
          #endif
        }
      `,
      vertexColors: true,
      side: DoubleSide,
      fog: true,
      // (Pulled toward the camera in depth: the windows sit a few cm off their faces, which the depth buffer can't tell
      // apart from the face far off, so they shimmered on the far towers and the far walls.)
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -4,
    }),
  )
  return m
}

/** Soft halos round lit beacons and far towers, and the beacons' flames: camera-facing quads in one mesh. Each quad:
 *  its middle (`position`), its corner (-1..1), how big (m), its tower and wave (like the glow), and its shape (0 a round
 *  halo, 1 a flame that flickers). Drawn added on top, so they only brighten. */
export function haloMaterial(bag: Bag) {
  return bag.add(
    new ShaderMaterial({
      uniforms: UniformsUtils.merge([UniformsLib.fog, { uLit: { value: new Array(12).fill(0) }, uAll: { value: 0 }, uTime: { value: 0 }, uGain: { value: 1 } }]),
      vertexShader: /* glsl */ `
        #include <fog_pars_vertex>
        attribute vec2 corner;
        attribute float size;
        attribute float tw;
        attribute float wave;
        attribute float shape;
        uniform float uLit[12];
        uniform float uAll;
        uniform float uTime;
        varying vec2 vC;
        varying float vK;
        varying float vShape;
        varying vec3 vCol;
        varying float vNear;
        void main() {
          int i = int(tw + 0.5);
          float k = 0.0;
          if (tw > -0.5) k = uLit[i];
          k = max(k, smoothstep(wave, wave + 0.05, uAll));
          vK = k;
          vShape = shape;
          vCol = color;
          vC = corner;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          float s = size * (0.55 + 0.45 * k);
          // (A round halo fades away as the camera comes close, so passing a beacon or standing by it never whites out
          // the screen: a halo is for seeing a light from afar.)
          vNear = shape > 0.5 ? 1.0 : smoothstep(s * 0.5, s * 1.6, -mvPosition.z);
          if (shape > 0.5) {
            // (A flame: taller than wide, standing on its base, flickering.)
            float fl = 1.0 + 0.12 * sin(uTime * 13.0 + position.x) + 0.08 * sin(uTime * 23.0 + position.z);
            mvPosition.xy += vec2(corner.x * s * 0.55, (corner.y + 0.75) * s * fl);
          } else mvPosition.xy += corner * s;
          gl_Position = k < 0.002 ? vec4(0.0, 0.0, -2.0, 1.0) : projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <fog_pars_fragment>
        uniform float uGain;
        varying vec2 vC;
        varying float vK;
        varying float vShape;
        varying vec3 vCol;
        varying float vNear;
        void main() {
          float a;
          vec3 col = vCol;
          if (vShape > 0.5) {
            // A teardrop: round at the bottom, pointed at the top; white-gold in the middle, orange at the edge.
            vec2 p = vec2(vC.x / max(0.15, 1.0 - (vC.y + 1.0) * 0.42), vC.y);
            float d = length(p);
            a = smoothstep(1.0, 0.55, d);
            col = mix(vec3(1.0, 0.45, 0.12), vec3(1.0, 0.95, 0.7), smoothstep(0.8, 0.1, d));
          } else {
            float d = length(vC);
            a = pow(max(0.0, 1.0 - d), 2.2);
          }
          a *= vK * uGain * vNear;
          #ifdef USE_FOG
            #ifdef FOG_EXP2
              float fogK = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
            #else
              float fogK = smoothstep(fogNear, fogFar, vFogDepth);
            #endif
            a *= 1.0 - 0.6 * fogK;
          #endif
          gl_FragColor = vec4(col * a, a);
          #include <colorspace_fragment>
        }
      `,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      fog: true,
    }),
  )
}

/** Builds camera-facing quads for haloMaterial. */
export class Halos {
  private pos: number[] = []
  private cor: number[] = []
  private size: number[] = []
  private tw: number[] = []
  private wave: number[] = []
  private shape: number[] = []
  private col: number[] = []
  private idx: number[] = []
  add(x: number, y: number, z: number, size: number, color: string, tw: number, wave: number, shape = 0) {
    const c = new Color(color)
    const n = this.pos.length / 3
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      this.pos.push(x, y, z)
      this.cor.push(cx, cy)
      this.size.push(size)
      this.tw.push(tw)
      this.wave.push(wave)
      this.shape.push(shape)
      this.col.push(c.r, c.g, c.b)
    }
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  get count() {
    return this.idx.length / 6
  }
  geometry(bag: Bag) {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('corner', new BufferAttribute(new Float32Array(this.cor), 2))
    g.setAttribute('size', new BufferAttribute(new Float32Array(this.size), 1))
    g.setAttribute('tw', new BufferAttribute(new Float32Array(this.tw), 1))
    g.setAttribute('wave', new BufferAttribute(new Float32Array(this.wave), 1))
    g.setAttribute('shape', new BufferAttribute(new Float32Array(this.shape), 1))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3))
    g.setIndex(this.idx)
    // (Its bounds grow by the biggest halo: the quads are only points until the shader spreads them.)
    g.computeBoundingSphere()
    let big = 0
    for (const s of this.size) big = Math.max(big, s)
    if (g.boundingSphere) g.boundingSphere.radius += big * 1.8
    return bag.add(g)
  }
}
