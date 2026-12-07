// The Great Wall's materials: one toon material for every brick and stone of the wall and its towers (the mortar lines
// drawn in its shader, so the wall is a few big flat faces, not thousands of bricks), the glow of the towers' windows and
// beacons (dark until a tower is lit), and the soft halos and flames round the lit beacons.
//
// Each vertex says what it is made of (`pat`: u, v in meters across the face, the kind, and the height below which a
// brick face turns to stone base courses), so the walkway can be flagstones down the middle with brick either side and
// the wall's foot big grey blocks under the brick.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, MeshToonMaterial, ShaderMaterial, UniformsLib, UniformsUtils } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { toonGradient } from '../../../../engine3d/toon'

/** China's warm-brown ink (STYLE.md). */
export const INK = '#6E3B24'
/** The wall's brick, and its loopholes' dark (wallGeo.ts). */
export const BRICK = '#CDB89A'
export const LOOP = '#5E4A40'

/** What a face is made of (`pat.z`). */
export const K = {
  /** Plain: copings, timber, the lantern's frame. */
  plain: 0,
  /** Brick in running bond, big grey stone blocks below `pat.w` (world height). */
  brick: 1,
  /** The walkway: flagstones down the middle lane, brick paving either side, a kerb at the edges (u = s, v = lat). */
  walk: 2,
  /** Big stone blocks (the base courses, the step risers, the arch stones). */
  stone: 3,
  /** Roof tiles: rows of tiles running down the slope (u across, v down). */
  tiles: 4,
  /** Square brick paving (the roof decks). */
  paving: 5,
  /** A merlon's loophole: its dark color far off turns to the merlon's brick, before the row of slots can sparkle. */
  slot: 6,
} as const

export const PAT_SIZE = 4

/** The brick toon: vertex colors, the toon bands, and the mortar lines of whatever `pat` says the face is made of. */
export function brickMaterial(bag: Bag) {
  const m = bag.add(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() }))
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 pat;\nvarying vec4 vPat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPat = pat;')
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec4 vPat;\n${slotTint()}\n${PATTERN}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= wallPattern(vPat);')
  }
  m.customProgramCacheKey = () => 'wall-brick'
  return m
}

// (Every pattern: cells of w x h meters in rows, each row shifted by `off` of a cell; a mortar line `mw` meters wide
// round each cell, anti-aliased by how many meters a pixel covers, fading out far away before it can shimmer (once the
// line is thinner than about a pixel and a half, each way on its own, or the cells get small on screen); and each cell a little lighter or
// darker than the next.)
const PATTERN = /* glsl */ `
float wallHash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }
vec3 cells(vec2 p, vec2 size, float off, float mw, float mortar, float vary) {
  float row = floor(p.y / size.y);
  float x = p.x / size.x + off * mod(row, 2.0);
  vec2 c = vec2(floor(x), row);
  vec2 f = vec2(fract(x), fract(p.y / size.y));
  vec2 e = min(f, 1.0 - f) * size;
  vec2 fw = max(fwidth(p), vec2(1e-4));
  // (Each way on its own: seen at a slant, the lines across the view go thin first, the lines along it stay wide.)
  vec2 keep = smoothstep(vec2(0.6), vec2(1.6), mw / fw);
  vec2 line = (1.0 - vec2(smoothstep(mw * 0.5 - fw.x, mw * 0.5 + fw.x, e.x), smoothstep(mw * 0.5 - fw.y, mw * 0.5 + fw.y, e.y))) * keep;
  float inside = 1.0 - max(line.x, line.y);
  float fade = 1.0 - smoothstep(size.y * 0.08, size.y * 0.3, max(fw.x, fw.y));
  float tone = 1.0 + (wallHash(c) - 0.5) * vary;
  return vec3(mix(1.0, mix(mortar, tone, inside), fade));
}
vec3 wallPattern(vec4 pat) {
  float k = pat.z;
  vec2 p = pat.xy;
  if (k < 0.5) return vec3(1.0);
  if (k > 5.5) {
    // (The slot is 0.22 m wide: fully dark while it's over ~3.5 px wide, the merlon's brick by ~1.2 px.)
    vec2 fw = max(fwidth(p), vec2(1e-4));
    return mix(vec3(1.0), SLOT_TO_BRICK, smoothstep(0.22 / 3.5, 0.22 / 1.2, max(fw.x, fw.y)));
  }
  if (k < 1.5) {
    if (p.y < pat.w) return cells(p, vec2(1.55, 0.62), 0.37, 0.07, 0.8, 0.12) * vec3(0.93, 0.95, 1.0);
    return cells(p, vec2(0.86, 0.3), 0.5, 0.05, 0.8, 0.1);
  }
  if (k < 2.5) {
    float a = abs(p.y);
    if (a < 0.86) return cells(vec2(p.y + 0.86, p.x), vec2(1.72, 1.2), 0.0, 0.07, 0.82, 0.09) * vec3(1.05, 1.05, 1.03);
    if (a < 2.42) return cells(vec2(p.x, a), vec2(0.62, 0.32), 0.5, 0.045, 0.84, 0.1) * vec3(1.0, 0.96, 0.9);
    return cells(p, vec2(1.6, 1.0), 0.0, 0.06, 0.82, 0.08) * vec3(0.94, 0.95, 0.98);
  }
  if (k < 3.5) return cells(p, vec2(1.3, 0.55), 0.41, 0.07, 0.8, 0.12);
  if (k < 4.5) {
    float fw = max(fwidth(p.x), 1e-4);
    float f = fract(p.x / 0.42);
    float e = min(f, 1.0 - f) * 0.42;
    float groove = smoothstep(0.05 - fw, 0.05 + fw, e);
    float fade = 1.0 - smoothstep(0.03, 0.12, fw);
    return vec3(mix(1.0, mix(0.74, 1.0, groove), fade));
  }
  return cells(p, vec2(0.7, 0.7), 0.5, 0.05, 0.84, 0.08);
}
`

/** The loophole's color times this is the merlon's brick (linear color, as the shader sees vertex colors). */
function slotTint() {
  const b = new Color(BRICK)
  const l = new Color(LOOP)
  return `const vec3 SLOT_TO_BRICK = vec3(${(b.r / l.r).toFixed(4)}, ${(b.g / l.g).toFixed(4)}, ${(b.b / l.b).toFixed(4)});`
}

/** The glow of the towers' windows and beacons, and the far walls' windows: each vertex has its dark color (`dark`, a
 *  window at golden hour before its tower is lit) and its lit one (`color`), which tower it belongs to (`tw`, -1 for
 *  the far walls) and when the summit's wave reaches it (`wave`, 0..1). */
export function glowMaterial(bag: Bag) {
  const m = bag.add(
    new ShaderMaterial({
      uniforms: UniformsUtils.merge([UniformsLib.fog, { uLit: { value: new Array(12).fill(0) }, uAll: { value: 0 } }]),
      vertexShader: /* glsl */ `
        #include <fog_pars_vertex>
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
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader: /* glsl */ `
        #include <fog_pars_fragment>
        varying vec3 vCol;
        void main() {
          gl_FragColor = vec4(vCol, 1.0);
          #include <colorspace_fragment>
          #include <fog_fragment>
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
