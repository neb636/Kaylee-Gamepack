// The view from Khaothong Hill, from the user's photos of it: a calm, milky turquoise sea that turns bluer toward the
// horizon, low round islands thick with jungle (wider than they are tall, a pale cliff showing at the water here and
// there), long blue ranges on the horizon, thin high cloud and a row of little white ones low down.
//
// The islands are placed by what the photo shows: how far left or right each one is, how far away (from where its foot
// meets the water under the horizon) and its size. They are too far off to light or shadow live, so their sunlight and
// how much haze is in front of them are painted on once; the haze's color and the light's can change (`tint`).
//
// Two scenes look out at it: the ride's deck (`buildView`, with the sunny sky), and the terrace where she paints
// (`buildBay`: the sea and the islands alone, under her own sky, hill/sky.ts).
import { BackSide, BufferAttribute, BufferGeometry, Color, Group, IcosahedronGeometry, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3 } from 'three'
import { DEG, lerp, smoothstep } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge } from '../../../../../engine3d/geo'
import { fbm, rng } from '../../../../../engine3d/noise'
import { over, radialAlpha, softTexture } from '../../../../../engine3d/softTexture'
import { noiseTexture } from '../../../../../engine3d/surface'
import { SUNNY } from '../hill/layout'

/** Where a spot is in the world: `x` meters to the left of whoever looks out, `z` meters out toward the bay. */
type At = (x: number, z: number) => { x: number; z: number }

/** How far the camera has to see for the horizon to sit where it should. */
export const VIEW_FAR = 9500
/** Which way the photo looks from the ride's deck: degrees round from straight out over the rail (+ is right, back along the lane). */
const PHOTO = -12

/** An island: degrees right of the photo's middle, meters from the deck, its width and height (m). */
interface Isle { az: number; d: number; w: number; h: number }
const ISLES: Isle[] = [
  // The big one, and the crumb beside it.
  { az: -15.3, d: 1180, w: 262, h: 92 },
  { az: -8.6, d: 1800, w: 34, h: 27 },
  { az: -6.7, d: 2400, w: 126, h: 47 },
  { az: 3.2, d: 1910, w: 130, h: 86 },
  { az: 10.8, d: 2650, w: 22, h: 22 },
  { az: 12.4, d: 2560, w: 146, h: 66 },
  { az: 17.9, d: 2950, w: 76, h: 38 },
  { az: 21.4, d: 2800, w: 48, h: 32 },
  // Outside the photo, for when the camera turns.
  { az: -40, d: 1750, w: 150, h: 72 },
  { az: -35.5, d: 2700, w: 62, h: 34 },
  { az: 41, d: 2100, w: 120, h: 58 },
  { az: 58, d: 2700, w: 170, h: 66 },
]
/** The ranges on the horizon: from and to (degrees), how far (m), how high (m), how much haze is in front. */
const RANGES: [from: number, to: number, d: number, h: number, haze: number][] = [
  [-90, 90, 7000, 78, 0.8],
  [-34, -20, 5200, 84, 0.62],
  [-13, -8, 5200, 62, 0.66],
  [5, 10.5, 4600, 84, 0.58],
  [11.6, 27, 4900, 112, 0.6],
  [-66, -47, 5000, 96, 0.62],
  [36, 62, 5200, 104, 0.64],
]

const HAZE = new Color('#A9D3EC')
const SUN = new Vector3(7, 10, 4).normalize()
const GREENS = ['#2F6B3E', '#3E7F43', '#27593A', '#568F48'].map((c) => new Color(c))
const ROCK = [new Color('#9DA09B'), new Color('#E6E0D0')]
const FOOT = new Color('#3B4A47')

/** The photo's middle turned `deg` round from straight out. */
const turned = (at: At, deg: number): At => {
  const [c, s] = [Math.cos(deg * DEG), Math.sin(deg * DEG)]
  return (x, z) => at(x * c - z * s, x * s + z * c)
}
/** Where a spot on the photo is on the sea. */
const placed = (at: At, az: number, d: number) => at(-Math.sin(az * DEG) * d, Math.cos(az * DEG) * d)

/** Paints each corner its color in the light, and (what `at` returns) how much haze is in front of it, 0..1. */
function paint(g: BufferGeometry, at: (i: number, n: Vector3, p: Vector3, out: Color) => number) {
  const { position, normal } = g.attributes
  const tone = new Float32Array(position.count * 4)
  const [n, p, c] = [new Vector3(), new Vector3(), new Color()]
  for (let i = 0; i < position.count; i++) {
    const haze = at(i, n.fromBufferAttribute(normal, i), p.fromBufferAttribute(position, i), c)
    tone.set([c.r, c.g, c.b, haze], i * 4)
  }
  g.setAttribute('tone', new BufferAttribute(tone, 4))
  return g
}

/** One island: a flat-topped mound with a lumpy shore, and treetops all over the side that shows. */
function isle(at: At, { az, d, w, h }: Isle, seed: number): BufferGeometry[] {
  const c = placed(at, az, d)
  const eye = at(0, 0)
  const back = new Vector3(eye.x - c.x, 0, eye.z - c.z).normalize()
  const side = new Vector3(back.z, 0, -back.x)
  const haze = lerp(0.05, 0.46, smoothstep(900, 3300, d))
  const [seg, rows] = w > 100 ? [72, 14] : [32, 8]
  /** On the mound: `a` round it (0 faces the deck), `u` from the water (0) to the middle of the top (1). */
  const on = (a: number, u: number, out = new Vector3()) => {
    const th = (u * Math.PI) / 2
    const [ca, sa] = [Math.cos(a), Math.sin(a)]
    const rim = 1 + 0.17 * fbm(ca * 1.7 + seed * 9, sa * 1.7, seed) + 0.05 * fbm(ca * 7, sa * 7 + seed, seed + 4)
    const r = Math.max(0, Math.cos(th)) ** 0.72 * rim * 0.94
    const [x, z] = [sa * r * w * 0.5, ca * r * w * 0.36]
    // (Its highest part is off to one side, and the rest rolls down from it.)
    const roll = 0.86 + 0.24 * fbm((x / w) * 3.1 + seed * 5, (z / w) * 3.1, seed + 2)
    return out.set(c.x, 0, c.z).addScaledVector(side, x).addScaledVector(back, z).setY(h * Math.sin(th) ** 0.74 * roll - 0.5)
  }
  /** How high the bare cliff goes there (a share of the height; hardly any in most places). */
  const cliff = (a: number) => 0.08 + 0.42 * smoothstep(0.12, 0.5, fbm(Math.cos(a) * 2.6 + seed * 3, Math.sin(a) * 2.6, seed + 7))
  const pos: number[] = []
  const idx: number[] = []
  const p = new Vector3()
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) {
    on((i / seg) * Math.PI * 2, j / rows, p)
    pos.push(p.x, p.y, p.z)
    if (i < seg && j < rows) {
      const k = j * (seg + 1) + i
      idx.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  paint(g, (i, n, q, out) => {
    const a = ((i % (seg + 1)) / seg) * Math.PI * 2
    const up = q.y / h
    const streak = 0.5 + 0.5 * fbm(a * 14, up * 1.2, seed + 11)
    if (up < 0.035) out.copy(FOOT)
    else if (up < cliff(a)) out.copy(ROCK[0]).lerp(ROCK[1], streak)
    else out.copy(GREENS[2])
    out.multiplyScalar(0.62 + 0.5 * Math.max(0, n.dot(SUN)))
    return haze
  })
  const parts = [g]
  // The treetops: round clumps, bigger on a bigger island, sunny on top and dark between.
  const rand = rng(seed * 77 + 5)
  const size = Math.max(d / 420, Math.min(6, w * 0.034))
  const count = Math.round((w * (w * 0.5 + h)) / (size * size * 1.7))
  const toward = new Vector3().copy(back).setY(0.55).normalize()
  const pos2: number[] = []
  const tone: number[] = []
  const [n, q, tint] = [new Vector3(), new Vector3(), new Color()]
  // (Far off, a treetop is a few pixels: the plainest ball will do.)
  const ball = new IcosahedronGeometry(1, d < 1400 ? 1 : 0).attributes.position
  for (let k = 0; k < count; k++) {
    // (Only the side that faces the deck, and over the top.)
    const a = (rand() - 0.5) * Math.PI * 1.35
    const u = 0.02 + 0.98 * rand() ** 0.8
    on(a, u, p)
    if (p.y / h < cliff(a) + 0.02) continue
    const wide = size * (0.65 + rand() * 0.8)
    const tall = wide * (0.55 + rand() * 0.45)
    const green = GREENS[Math.floor(rand() * GREENS.length)]
    const lit = 0.92 + rand() * 0.16
    for (let i = 0; i < ball.count; i += 3) {
      // (And of each crown, only the triangles that can be seen.)
      if (n.set(0, 0, 0).add(q.fromBufferAttribute(ball, i)).add(q.fromBufferAttribute(ball, i + 1)).add(q.fromBufferAttribute(ball, i + 2)).normalize().dot(toward) < -0.25) continue
      for (let m = i; m < i + 3; m++) {
        n.fromBufferAttribute(ball, m)
        // Lumpy, the same lump at each shared corner.
        const lump = 1 + 0.2 * Math.sin(n.x * 5 + k) * Math.cos(n.z * 6 + n.y * 4 + k * 1.7)
        pos2.push(p.x + n.x * wide * lump, p.y + (n.y + 0.2) * tall * lump, p.z + n.z * wide * lump)
        tint.copy(green).multiplyScalar(lit * (0.68 + 0.16 * n.y + 0.42 * Math.max(0, n.dot(SUN))))
        tone.push(tint.r, tint.g, tint.b, haze)
      }
    }
  }
  const trees = new BufferGeometry()
  trees.setAttribute('position', new BufferAttribute(new Float32Array(pos2), 3))
  trees.setAttribute('normal', new BufferAttribute(new Float32Array(pos2.length), 3))
  trees.setAttribute('tone', new BufferAttribute(new Float32Array(tone), 4))
  parts.push(trees)
  return parts.map((q) => (q.index ? q.toNonIndexed() : q))
}

/** A range on the horizon: a lumpy skyline of hills, only its face. */
function range(at: At, [from, to, d, h, haze]: (typeof RANGES)[number], seed: number) {
  const n = Math.round((to - from) * 6)
  const pos: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= n; i++) {
    const az = from + ((to - from) * i) / n
    const p = placed(at, az, d)
    const ends = Math.min(1, i / 9, (n - i) / 9) ** 0.6
    const y = h * ends * Math.max(0.1, 0.56 + 0.62 * fbm(az * 0.42, seed, seed) + 0.16 * fbm(az * 1.9, seed, seed + 3))
    pos.push(p.x, -1, p.z, p.x, y, p.z)
    if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  // (Paler at its foot, where the air over the sea is thickest.)
  return paint(g, (i, _n, _p, out) => {
    out.set('#3F7488')
    return Math.min(1, haze + (i % 2 ? 0 : 0.16))
  }).toNonIndexed()
}

const farVertex = /* glsl */ `
  attribute vec4 tone;
  varying vec4 vTone;
  void main() {
    vTone = tone;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const farFragment = /* glsl */ `
  uniform vec3 uLight, uHaze;
  varying vec4 vTone;
  void main() {
    gl_FragColor = vec4(mix(vTone.rgb * uLight, uHaze, vTone.a), 1.0);
    #include <colorspace_fragment>
  }
`
const seaVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const seaFragment = /* glsl */ `
  uniform vec3 uMilk, uTeal, uBlue, uHaze, uGlow;
  uniform vec2 uHome, uOut;
  uniform float uTime, uSunAz;
  uniform sampler2D tNoise;
  varying vec3 vWorld;
  void main() {
    vec2 p = vWorld.xz - uHome;
    // Along the shore and out from it: the currents lie in long bands across the view.
    vec2 q = vec2(dot(p, vec2(-uOut.y, uOut.x)), dot(p, uOut));
    float band = texture2D(tNoise, q * vec2(0.00022, 0.0009) + uTime * vec2(0.0006, 0.0002)).r;
    float fine = texture2D(tNoise, q * vec2(0.0016, 0.0061) - uTime * vec2(0.0011, 0.0016)).g;
    float d = length(p) * (0.86 + 0.28 * band);
    vec3 col = mix(uMilk, uTeal, smoothstep(380.0, 1150.0, d));
    col = mix(col, uBlue, smoothstep(1100.0, 3600.0, d));
    col *= 0.95 + 0.07 * band + 0.05 * fine;
    col = mix(col, uHaze, 0.62 * smoothstep(3200.0, 7600.0, d));
    // The low sun's path on the water: broken glints, wider toward whoever looks out.
    float off = (atan(q.x, q.y) - uSunAz) / (0.05 + 0.05 * smoothstep(3000.0, 300.0, d));
    float glint = texture2D(tNoise, q * vec2(0.0046, 0.021) + uTime * vec2(0.004, -0.009)).r;
    col += uGlow * exp(-off * off) * (0.25 + 0.75 * smoothstep(0.42, 0.68, glint));
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const skyFragment = /* glsl */ `
  uniform vec3 uTop, uHorizon;
  uniform float uTime;
  uniform sampler2D tNoise;
  varying vec3 vDir;
  void main() {
    vec3 dir = normalize(vDir);
    float k = smoothstep(-0.03, 0.46, dir.y);
    vec3 col = mix(uHorizon, uTop, k * (2.0 - k));
    // Thin high cloud, combed out one way.
    vec2 q = dir.xz / (max(dir.y, 0.0) + 0.22);
    q = vec2(q.x * 0.8 + q.y * 0.6, q.y * 0.8 - q.x * 0.6);
    float soft = texture2D(tNoise, q * vec2(0.05, 0.13) + uTime * 0.0004).r;
    float comb = texture2D(tNoise, q * vec2(0.07, 0.55) + soft * 0.12).r;
    float wisp = smoothstep(0.5, 0.95, soft * 0.62 + comb * 0.42) * smoothstep(0.02, 0.16, dir.y) * (1.0 - smoothstep(0.55, 0.9, dir.y));
    gl_FragColor = vec4(mix(col, vec3(1.0), 0.6 * wisp), 1.0);
    #include <colorspace_fragment>
  }
`

/** A small fair-weather cloud: round on top, flat underneath. */
function puffTexture() {
  const rand = rng(41)
  const lobes = Array.from({ length: 15 }, (_, i) => {
    const x = 34 + (i / 14) * 188
    const mid = 1 - Math.abs(x - 128) / 118
    return [x, 88 - mid * 30 * rand(), 15 + mid * 24 * (0.6 + rand() * 0.5)] as const
  })
  return softTexture(256, 128, [255, 255, 255], (x, y) => over(lobes.map(([cx, cy, r]) => radialAlpha(Math.hypot(x - cx, (y - cy) * 1.1), r, [[0, 0.9], [0.55, 0.62], [1, 0]]))) * (1 - smoothstep(84, 108, y)))
}
/** Degrees right of the photo's middle, degrees up, and how wide (degrees). */
const PUFFS = [[-28, 2.2, 4.2], [-25.6, 1.8, 2.6], [-17, 3.4, 5.6], [-14.2, 2.6, 3.2], [-6, 1.9, 2.2], [-4.6, 2.1, 3], [3, 4.4, 6.8], [6, 3.2, 3.6], [9.6, 2, 2.2], [17, 2.4, 3], [18.6, 2.1, 2], [25, 3.6, 6], [34, 2.2, 3], [46, 3.2, 5.6], [57, 2.2, 3.4], [-37, 2.8, 5.4], [-41, 2.2, 3], [-52, 2.6, 4], [-60, 3.6, 6.4]] as const

/** The colors the bay is seen in: the sea near, further and far, the haze, the light on the
 *  islands (white: a sunny day), and the sun's path on the water (black: none). */
const TINTS = ['milk', 'teal', 'blue', 'haze', 'light', 'glow'] as const
export type BayTint = Record<(typeof TINTS)[number], Color>

export interface Bay {
  /** The sea and what stands in it (fixed to the world; the sea is at its 0). */
  root: Group
  tint(c: BayTint): void
  update(t: number): void
}

/** The sea, the islands and the ranges. `facing`: degrees from straight out to the photo's middle (+ is right).
 *  `sunAz`: where the sun goes down, degrees right of straight out. */
export function buildBay(from: At, facing: number, bag: Bag, sunAz = 0): Bay {
  const at = turned(from, facing)
  const root = new Group()
  root.name = 'khaothong bay'
  const home = from(0, 0)
  const out = from(0, 1)
  const time = { value: 0 }
  const colors: BayTint = { milk: new Color(SUNNY.milk), teal: new Color(SUNNY.teal), blue: new Color(SUNNY.blue), haze: HAZE.clone(), light: new Color('#FFFFFF'), glow: new Color(0, 0, 0) }
  const haze = { value: colors.haze }

  const sea = new Mesh(bag.add(new PlaneGeometry(17000, 17000)), bag.add(new ShaderMaterial({
    uniforms: {
      uMilk: { value: colors.milk }, uTeal: { value: colors.teal }, uBlue: { value: colors.blue }, uHaze: haze, uGlow: { value: colors.glow }, uSunAz: { value: sunAz * DEG },
      uHome: { value: [home.x, home.z] }, uOut: { value: [out.x - home.x, out.z - home.z] }, uTime: time, tNoise: { value: noiseTexture() },
    },
    vertexShader: seaVertex, fragmentShader: seaFragment,
  })))
  sea.rotation.x = -Math.PI / 2
  root.add(sea)

  const far = new Mesh(
    bag.add(merge([...ISLES.flatMap((s, i) => isle(at, s, i + 1)), ...RANGES.map((r, i) => range(at, r, i + 31))])),
    bag.add(new ShaderMaterial({ uniforms: { uLight: { value: colors.light }, uHaze: haze }, vertexShader: farVertex, fragmentShader: farFragment })),
  )
  root.add(far)

  // Each island's soft dark reflection, lying on the water toward whoever looks out.
  const smudge = bag.add(softTexture(64, 64, [255, 255, 255], (x, y) => radialAlpha(Math.hypot(x - 32, y - 32), 32, [[0, 1], [0.45, 0.8], [1, 0]])))
  const dark = bag.add(new MeshBasicMaterial({ map: smudge, color: '#2C7F80', transparent: true, opacity: 0.5, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))
  for (const s of ISLES) {
    const p = placed(at, s.az, s.d - s.h * 2.4)
    const m = new Mesh(bag.add(new PlaneGeometry(s.w * 1.16, s.h * 9)), dark)
    m.rotation.set(-Math.PI / 2, 0, Math.atan2(home.x - p.x, home.z - p.z))
    m.position.set(p.x, 0.5, p.z)
    root.add(m)
  }
  root.traverse((o) => (o.userData.castShadow = false))

  return {
    root,
    tint(c) {
      for (const key of TINTS) colors[key].copy(c[key])
      dark.color.copy(c.teal).multiplyScalar(0.42)
    },
    update: (t) => (time.value = t),
  }
}

export interface BayView {
  root: Group
  /** The sky (keep it on the camera). */
  sky: Group
  update(t: number, eye: Vector3): void
}

/** The bay from the ride's deck, under a sunny sky. */
export function buildView(top: { at: At }, bag: Bag): BayView {
  const bay = buildBay(top.at, PHOTO, bag)
  const at = turned(top.at, PHOTO)
  const home = top.at(0, 0)
  const sky = new Group()
  const time = { value: 0 }

  const dome = new Mesh(bag.add(new SphereGeometry(1300, 32, 20)), bag.add(new ShaderMaterial({
    uniforms: { uTop: { value: new Color(SUNNY.top) }, uHorizon: { value: new Color('#C4E6F8') }, uTime: time, tNoise: { value: noiseTexture() } },
    vertexShader: skyVertex, fragmentShader: skyFragment, side: BackSide, depthWrite: false, fog: false,
  })))
  dome.renderOrder = -10
  dome.frustumCulled = false
  sky.add(dome)
  // (Behind the ranges, so the skyline cuts across them.)
  const puff = bag.add(new MeshBasicMaterial({ map: bag.add(puffTexture()), transparent: true, opacity: 0.85, depthWrite: false, fog: false }))
  const card = bag.add(new PlaneGeometry(1, 0.5))
  for (const [az, el, wide] of PUFFS) {
    const m = new Mesh(card, puff)
    const p = placed(at, az, 7600)
    m.position.set(p.x - home.x, Math.tan(el * DEG) * 7600, p.z - home.z)
    m.scale.setScalar(wide * DEG * 7600)
    m.rotation.y = Math.atan2(-m.position.x, -m.position.z)
    sky.add(m)
  }
  sky.traverse((o) => (o.userData.castShadow = false))

  return {
    root: bay.root, sky,
    update(t, eye) {
      time.value = t
      bay.update(t)
      sky.position.copy(eye)
    },
  }
}
