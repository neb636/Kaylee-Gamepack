// What grows along the Nan roads (forest.ts says where): real leaves near the road (engine3d/foliage.ts, the rice farm's
// leaves), and lumpy canopies with the leaves drawn in the shader further off. Each about its real size in meters.
//
// The near plants are what she drives past; there are only ever a few dozen on screen, in small tiles. Everything past
// the first rows is a handful of triangles, thousands of times. The near plants have few, big leaves: every tile of them is
// drawn in full however far off it is (swapping shapes with distance showed as leaves popping in).
// A road with `look.cards` has finer ones instead, and photos of them far off (`cardKinds`).
import { Color, SphereGeometry, Vector3, MeshToonMaterial, type BufferGeometry } from 'three'
import { blade, crown, LEAF_STYLES, leafToon, limb, plant, Sheet, tuft, woody, type LeafLook, type Lobe } from '../../../../engine3d/foliage'
import type { PlantKind } from '../../../../engine3d/forest'
import { fadeOut, type CardKind, type CardLook } from '../../../../engine3d/impostor'
import { rng } from '../../../../engine3d/noise'
import { joinParts, leafBlob, type V3 } from '../../../../engine3d/plants'
import { noiseTexture } from '../../../../engine3d/surface'
import { toonGradient } from '../../../../engine3d/toon'
import { FAR_FOG, LAND_HAZE } from './land'

const BARK = '#7D6350'
const PALE_BARK = '#A8978A'
/** Rainy-season greens: deep and a little cool, a fresh one here and there. */
const LEAVES = ['#528B48', '#437B46', '#5F954B', '#3B7152', '#6F9F52', '#4D8654', '#7CA657', '#467B41', '#629458']

/** Clumps of leaves, light on top with dark gaps between, read from the shared noise texture in the plant's own space (so
 *  no two match; `alike`: they do, as photos of them must). Added to a plant's material: a ball of few triangles then reads as a tree. */
function dapple(sh: Parameters<MeshToonMaterial['onBeforeCompile']>[0], scale: number, gap: string, alike = false) {
  sh.uniforms.tNoise = { value: noiseTexture() }
  sh.uniforms.uLandHaze = LAND_HAZE
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLeafAt;\nvarying vec3 vLeafN;').replace(
    '#include <begin_vertex>',
    `#include <begin_vertex>
    vLeafAt = position * ${scale.toFixed(3)};
    vLeafN = abs( normal ) + 0.01;
    ${alike ? '' : `#ifdef USE_INSTANCING
      vLeafAt += instanceMatrix[ 3 ].xyz * 0.11;
    #endif`}`,
  )
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <fog_fragment>', FAR_FOG)
    .replace('#include <common>', '#include <common>\nuniform sampler2D tNoise;\nuniform float uLandHaze;\nvarying vec3 vLeafAt;\nvarying vec3 vLeafN;')
    .replace(
      '#include <color_fragment>',
      `#include <color_fragment>
      {
        vec3 w = vLeafN / ( vLeafN.x + vLeafN.y + vLeafN.z );
        vec4 clump = texture2D( tNoise, vLeafAt.zy ) * w.x + texture2D( tNoise, vLeafAt.xz ) * w.y + texture2D( tNoise, vLeafAt.xy ) * w.z;
        diffuseColor.rgb *= mix( ${gap}, vec3( 1.1, 1.08, 0.98 ), smoothstep( 0.02, 0.42, clump.b ) );
        diffuseColor.rgb *= mix( 0.8, 1.2, clump.g );
      }`,
    )
}

let leafy: MeshToonMaterial | null = null
/** The near trees: the rice farm's swaying leaves (leafToon), with clumps of leaves drawn on the crown between them. */
function leafyToon() {
  if (leafy) return leafy
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), side: 2 })
  m.onBeforeCompile = (sh, renderer) => {
    leafToon().onBeforeCompile(sh, renderer)
    dapple(sh, 0.17, 'vec3( 0.6, 0.7, 0.66 )')
  }
  m.customProgramCacheKey = () => 'nan-leafy'
  return (leafy = m)
}

/** The clumps on the trees that turn into cards further off (`cardKinds`). */
const CLUMPS: CardLook['clumps'] = { scale: 0.17, gap: [0.6, 0.7, 0.66] }
const cardToons = new Map<string, MeshToonMaterial>()
/** `leafyToon` for a tree with a card: every one dappled alike, as in its photos. `fade`: how it fades into its card. */
function cardToon(fade?: Pick<CardLook, 'from' | 'to'>) {
  const key = `nan-leafy-card|${fade ? `${fade.from}-${fade.to}` : ''}`
  const had = cardToons.get(key)
  if (had) return had
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), side: 2 })
  m.onBeforeCompile = (sh, renderer) => {
    leafToon().onBeforeCompile(sh, renderer)
    dapple(sh, CLUMPS.scale, `vec3( ${CLUMPS.gap.join(', ')} )`, true)
    if (fade) fadeOut(sh, fade)
  }
  m.customProgramCacheKey = () => key
  cardToons.set(key, m)
  return m
}
const landHaze: CardLook['haze'] = (sh) => {
  sh.uniforms.uLandHaze = LAND_HAZE
  sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', FAR_FOG).replace('#include <common>', '#include <common>\nuniform float uLandHaze;')
}

let far: MeshToonMaterial | null = null
/** The canopy further off: tinted per plant like the leaves, its clumps all drawn. */
function canopyToon() {
  if (far) return far
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() })
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float tint;').replace(
      '#include <color_vertex>',
      `vColor = vec4( 1.0 );
      #if defined( USE_COLOR_ALPHA )
        vColor *= color;
      #elif defined( USE_COLOR )
        vColor.rgb *= color;
      #endif
      #ifdef USE_INSTANCING_COLOR
        vColor.rgb *= mix( vec3( 1.0 ), instanceColor.rgb, tint );
      #endif`,
    )
    dapple(sh, 0.15, 'vec3( 0.58, 0.68, 0.66 )')
  }
  m.customProgramCacheKey = () => 'nan-canopy'
  return (far = m)
}

/** A distant crown: lumps shaded dark underneath and fresh on top. */
function lumps(list: { r: number; at: V3; s: V3; seg: [number, number] }[], seed: number) {
  const g = joinParts(list.map((l, i) => leafBlob(l.r, '#FFFFFF', l.at, l.s, seed + i, l.seg)))
  const p = g.attributes.position
  const n = g.attributes.normal
  const c = g.attributes.color
  g.computeBoundingBox()
  const { min, max } = g.boundingBox!
  const lo = new Color(0.46, 0.58, 0.54)
  const hi = new Color(1.14, 1.14, 1.02)
  const k = new Color()
  for (let i = 0; i < p.count; i++) {
    const y = (p.getY(i) - min.y) / (max.y - min.y)
    k.copy(lo).lerp(hi, Math.min(1, Math.max(0, y * 0.6 + (n.getY(i) * 0.5 + 0.5) * 0.45)))
    c.setXYZ(i, k.r, k.g, k.b)
  }
  return g
}

/** A trunk of a few limbs, one on top of the other, wandering a little on its way up; flared at its foot. */
function trunk(points: V3[], r0: number, r1: number, color: string, seg = 7) {
  const n = points.length - 1
  const r = (i: number) => r0 + ((r1 - r0) * i) / n
  return points.slice(1).map((p, i) => limb(points[i], p, r(i) * (i ? 1 : 1.35), r(i + 1), color, seg))
}

/** A coconut palm's frond from (0, 0, 0) toward +z: a drooping rib with narrow leaflets hanging off both sides. */
function frond(len: number, lift: number, droop: number, seed: number, N: number): BufferGeometry {
  const rand = rng(seed)
  const s = new Sheet()
  const p = new Vector3()
  const dir = new Vector3()
  const up = new Vector3()
  const dark = new Color(0.62, 0.74, 0.6)
  const tip = new Color(1.15, 1.12, 0.92)
  const rib = new Color(1.1, 1.05, 0.7)
  const v = new Vector3()
  let a = lift
  let prev: [number, number] | null = null
  for (let i = 0; i <= N; i++) {
    const t = i / N
    dir.set(0, Math.sin(a), Math.cos(a))
    up.set(0, Math.cos(a), -Math.sin(a))
    const w = 0.05 * (1 - t) + 0.012
    const l = s.corner(v.copy(p).add(new Vector3(-w, 0, 0)), up, rib, 0.12 * t)
    const r = s.corner(v.copy(p).add(new Vector3(w, 0, 0)), up, rib, 0.12 * t)
    if (prev) {
      s.tri(prev[0], l, prev[1])
      s.tri(prev[1], l, r)
    }
    prev = [l, r]
    if (i > 0)
      for (const side of [-1, 1]) {
        // Longest a third of the way out; swept toward the tip and hanging down.
        const L = len * 0.3 * Math.pow(Math.sin(Math.PI * (0.12 + t * 0.8)), 0.7) * (0.85 + rand() * 0.3)
        const W = (len * 0.374) / N
        const out = new Vector3(side * 0.78, -0.42 - rand() * 0.25, 0).addScaledVector(dir, 0.55).normalize()
        const n = up.clone().add(new Vector3(side * 0.5, 0, 0)).normalize()
        const b0 = s.corner(v.copy(p).addScaledVector(dir, -W), n, dark, 0.12 * t)
        const b1 = s.corner(v.copy(p).addScaledVector(dir, W), n, dark, 0.12 * t)
        const m = s.corner(v.copy(p).addScaledVector(out, L * 0.55).addScaledVector(dir, W * 1.2), n, tip, 0.12 * t + 0.03)
        const e = s.corner(v.copy(p).addScaledVector(out, L).add(new Vector3(0, -L * 0.14, 0)), n, tip, 0.12 * t + 0.08)
        s.tri(b0, m, b1)
        s.tri(b0, e, m)
      }
    p.addScaledVector(dir, len / N)
    a -= (droop / N) * (0.4 + t * 1.2)
  }
  return s.done()
}

const turned = (g: BufferGeometry, a: number, at: V3) => g.rotateY(a).translate(...at)

/** A big broadleaf tree: a forked trunk under a wide heap of leafy lobes. */
function broadleaf(seed: number, lobes: Lobe[], lean: number, style: 'tree' | 'far' | LeafLook = 'tree', rooted = false) {
  return plant([
    ...trunk([[0, -0.4, 0], [lean * 0.4, 1.5, 0.05], [lean, 3.2, 0]], 0.36, 0.2, BARK),
    ...lobes.slice(1, 4).map((l) => limb([lean * 0.8, 2.6, 0], [l.at[0] * 0.75, l.at[1] - l.r * 0.35, l.at[2] * 0.75], 0.16, 0.08, BARK, 5)),
    crown(lobes, style, { seed, sway: 0.07, rooted }),
  ])
}
const ROUND: Lobe[] = [
  { at: [0, 6.3, 0], r: 2.6, s: [1.2, 0.85, 1.15] },
  { at: [2.3, 5.0, 0.9], r: 2.05, s: [1, 0.85, 1] },
  { at: [-2.1, 5.1, -0.7], r: 2.15, s: [1, 0.85, 1] },
  { at: [-0.2, 4.6, 1.9], r: 1.9, s: [1.15, 0.8, 1] },
]
const TALLER: Lobe[] = [
  { at: [0.3, 6.9, 0.1], r: 2.1, s: [1.1, 0.95, 1.1] },
  { at: [1.9, 5.5, -0.8], r: 1.75 },
  { at: [-1.7, 5.7, 0.7], r: 1.9 },
  { at: [0.1, 4.5, 1.5], r: 1.7, s: [1.25, 0.8, 1] },
]

const TALL: Lobe[] = [
  { at: [0, 12.6, 0], r: 2.7, s: [1.3, 0.62, 1.3] },
  { at: [2.7, 11.5, 0.9], r: 2.1, s: [1.1, 0.6, 1.1] },
  { at: [-2.4, 11.7, -1.2], r: 2.1, s: [1.1, 0.6, 1.1] },
]

/** A tall tree standing out of the canopy: a long bare trunk, a few limbs, a wide flat crown. */
const tallTree = (style: 'far' | LeafLook, rooted = false) =>
  plant([
    ...trunk([[0, -0.4, 0], [0.2, 4, 0.1], [-0.1, 8, 0], [0.1, 11.4, 0.1]], 0.5, 0.26, PALE_BARK, 6),
    ...([[2.4, 11.2, 0.8], [-2.2, 11.4, -1], [0.4, 11.6, 2]] as V3[]).map((p) => limb([0, 9.6, 0], p, 0.2, 0.09, PALE_BARK, 5)),
    crown(TALL, style, { seed: 5, sway: 0.09, rooted }),
  ])

/** A clump of bamboo: arching canes with sprays of narrow leaves along their upper half. */
function bamboo() {
  const rand = rng(8)
  const parts: BufferGeometry[] = []
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rand() * 0.5
    const L = 6.6 + rand() * 2.2
    const lean = 0.1 + rand() * 0.16
    const c = i % 3 ? '#9DB45A' : '#B3BE63'
    // The cane: four straight joints, each leaning out further than the last.
    let p = new Vector3(Math.sin(a) * 0.35, -0.2, Math.cos(a) * 0.35)
    for (let k = 0; k < 4; k++) {
      const th = lean + k * k * 0.085
      const q = p.clone().add(new Vector3(Math.sin(a) * Math.sin(th), Math.cos(th), Math.cos(a) * Math.sin(th)).multiplyScalar(L / 4))
      parts.push(limb([p.x, p.y, p.z], [q.x, q.y, q.z], 0.075 - k * 0.014, 0.062 - k * 0.014, c, 3))
      // Sprays at each joint from the second up, thickest at the bowed tip.
      for (let m = 0; m < (k ? 2 + k * 2 : 0); m++) {
        const at = p.clone().lerp(q, (m + 0.5) / (2 + k * 2))
        const turn = a + (rand() - 0.5) * 3.6
        // (Every other spray has a second leaf. Both always take their number, so the canes stand where they always have.)
        const lens = [1 + rand() * 0.6, 1 + rand() * 0.6]
        for (let n = 0; n < (m % 2 ? 1 : 2); n++)
          parts.push(turned(blade({ len: lens[n], wide: 0.4, lift: 0.35 - n * 0.4, droop: 1.3, seed: i * 90 + k * 20 + m * 3 + n, seg: 2, thin: true, sway: 0.12, color: n ? '#E6EEDA' : '#FFFFFF' }), turn + (n - 0.5) * 0.9, [at.x, at.y, at.z]))
      }
      p = q
    }
  }
  return plant(parts)
}

/** A banana plant: a fat pale stem and big arching paddles with torn edges and a pale rib. */
export function banana() {
  const parts: BufferGeometry[] = trunk([[0, -0.2, 0], [0.04, 1.3, 0], [0.02, 2.5, 0]], 0.2, 0.12, '#A9BB66', 6)
  for (let k = 0; k < 8; k++)
    parts.push(turned(blade({ len: 2.1 + (k % 3) * 0.35, wide: 0.72, lift: [1.45, 0.95, 0.6, 1.15, 0.35][k % 5], droop: [0.9, 1.7, 1.6, 1.8, 1.3][k % 5], seed: 50 + k, color: k % 2 ? '#FFFFFF' : '#DCE8CC', rib: '#F6F3B4', torn: 0.32, seg: 6, thin: true, sway: 0.12 }), k * 2.4 + 0.3, [0.02, 2.35 + (k % 2) * 0.1, 0]))
  return plant(parts)
}

/** A coconut palm: a slim leaning trunk, a full head of feathered fronds, coconuts under it. */
function palm() {
  const parts: BufferGeometry[] = trunk([[0, -0.4, 0], [0.25, 2.8, 0], [0.7, 5.8, 0], [1.3, 9, 0]], 0.26, 0.15, PALE_BARK, 6)
  for (let i = 0; i < 13; i++)
    parts.push(turned(frond(3.5 + (i % 3) * 0.4, [0.95, 0.45, 0.05][i % 3], [1.9, 1.7, 1.3][i % 3], 120 + i, 9), i * 2.3999, [1.3, 9, 0]))
  for (let i = 0; i < 5; i++) parts.push(woody(new SphereGeometry(0.21, 6, 4), i % 2 ? '#8FA04A' : '#8A6A3A', { at: [1.3 + Math.sin(i * 1.3) * 0.3, 8.72, Math.cos(i * 1.3) * 0.3], scale: [1, 1.15, 1] }))
  return plant(parts)
}

/** A fern at the forest's edge: a ring of arching fronds. */
const fern = () => plant(Array.from({ length: 8 }, (_, k) => turned(blade({ len: 1.05 + (k % 3) * 0.2, wide: 0.39, lift: 1.1 - (k % 3) * 0.3, droop: 1.9, seed: 300 + k, seg: 2, thin: true, sway: 0.05, color: k % 2 ? '#FFFFFF' : '#C8D6BA' }), k * 0.785 + (k % 2) * 0.2, [0, 0, 0])))

/** A slim garden palm: a ringed green-grey trunk and a neat head of arching fronds. */
export function areca() {
  const parts: BufferGeometry[] = trunk([[0, -0.4, 0], [0.05, 2.2, 0], [0.02, 4.6, 0], [0.1, 6.8, 0]], 0.15, 0.09, '#8E8A78', 7)
  for (let i = 0; i < 10; i++) parts.push(turned(frond(2.1 + (i % 3) * 0.25, [1.1, 0.7, 0.25][i % 3], [1.7, 1.8, 1.5][i % 3], 160 + i, 11), i * 2.3999, [0.1, 6.8, 0]))
  return plant(parts)
}

/** A dracaena by a gate: a few bare stems, each with a round head of stiff narrow leaves. */
export function spiky() {
  const parts: BufferGeometry[] = []
  for (const [x, z, h, seed] of [[0, 0, 3.1, 1], [0.75, 0.25, 2.3, 2], [-0.6, 0.4, 1.7, 3]]) {
    parts.push(...trunk([[x * 0.3, -0.2, z * 0.3], [x * 0.8, h * 0.6, z * 0.8], [x, h, z]], 0.12, 0.08, PALE_BARK, 6))
    for (let k = 0; k < 20; k++) parts.push(turned(blade({ len: 0.85 + (k % 3) * 0.12, wide: 0.11, lift: 1.35 - (k / 20) * 1.9, droop: 0.55, seed: seed * 60 + k, seg: 2, thin: true, sway: 0.03, color: k % 2 ? '#FFFFFF' : '#C6D4B8' }), k * 2.3999, [x, h, z]))
  }
  return plant(parts)
}

/** The flowers on a `bush(33)`: drawn over the same spot at the same turn, scattered on its near and upper sides. */
export function blossoms() {
  const rand = rng(71)
  return crown(Array.from({ length: 15 }, (): Lobe => {
    const a = rand() * 6.283
    const up = 0.1 + rand() * 1.1
    return { at: [Math.cos(a) * Math.cos(up) * 1.16, 0.75 + Math.sin(up) * 0.84, Math.sin(a) * Math.cos(up) * 1.06], r: 0.085 }
  }), 'flower', { seed: 72, sway: 0.03 })
}

const BUSH: Lobe[] = [{ at: [0, 0.75, 0], r: 0.95, s: [1.15, 0.85, 1.05] }, { at: [0.85, 0.5, 0.3], r: 0.68 }, { at: [-0.75, 0.52, -0.35], r: 0.72 }]
export const bush = (seed: number, rooted = false, style: 'bush' | LeafLook = 'bush') =>
  crown(BUSH, style, { seed, sway: 0.03, rooted })

/** A square of young rice (1.6 m), three rows of three clumps, 1 m tall (scaled): paddies.ts lays them side by side.
 *  A clump is five wide triangles. */
function rice() {
  const s = new Sheet()
  const rand = rng(17)
  const foot = new Color(0.52, 0.66, 0.44)
  const tip = new Color(1.2, 1.16, 0.95)
  const up = new Vector3(0, 1, 0)
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const at = new Vector3((r - 1) * 0.533, 0, (c - 1) * 0.533 + (rand() - 0.5) * 0.12)
      for (let k = 0; k < 5; k++) {
        const a = k * 1.257 + rand() * 0.6
        const out = new Vector3(Math.sin(a), 0, Math.cos(a))
        const side = new Vector3(out.z, 0, -out.x)
        const h = 0.75 + rand() * 0.3
        const n = up.clone().addScaledVector(out, 0.4).normalize()
        s.tri(
          s.corner(at.clone().addScaledVector(side, 0.078), n, foot, 0),
          s.corner(at.clone().addScaledVector(side, -0.078), n, foot, 0),
          s.corner(at.clone().addScaledVector(out, 0.3).addScaledVector(up, h), n, tip, 0.1),
        )
      }
    }
  return s.done()
}

/** One big leafy tree, for a landmark's own garden. */
export const shadeTree = () => broadleaf(4, ROUND, 0.2)

/** Rice in rows, for paddies.ts. */
export const riceKind = (): PlantKind => ({ geo: rice(), h: 1, colors: [], mat: leafToon, tile: 40, shade: false })

/** The plants of the Nan roads. `near`, `tallNear`: the first rows; `mid`: behind them; `canopy` and `far`: the hills.
 *  `rooted`: every leaf grows out of its crown (foliage.ts). */
export function nanKinds({ rooted = false } = {}) {
  const leafy = { mat: leafToon, tile: 60 }
  const tree = { mat: leafyToon, tile: 60 }
  return {
    near: { ...tree, geo: broadleaf(1, ROUND, 0.2, 'tree', rooted), h: 8.6, colors: LEAVES },
    near2: { ...tree, geo: broadleaf(2, TALLER, -0.3, 'tree', rooted), h: 8.9, colors: LEAVES },
    mid: { ...tree, tile: 70, shade: false, geo: broadleaf(3, ROUND.slice(0, 3), 0.1, 'far', rooted), h: 8.6, colors: LEAVES },
    tall: {
      ...tree,
      tile: 100,
      geo: tallTree('far', rooted),
      h: 14.5,
      shade: false,
      colors: ['#54914A', '#64A04E', '#468650', '#74AC55'],
    },
    bamboo: { ...leafy, geo: bamboo(), h: 8.4, colors: ['#8DB850', '#7DAD4C', '#9DC25A'] },
    banana: { ...leafy, geo: banana(), h: 4.4, colors: ['#72AE48', '#65A244', '#80B850'] },
    palm: { ...leafy, tile: 100, geo: palm(), h: 11, colors: ['#66A04A', '#74AC50', '#5C9848'] },
    shrub: { ...tree, shade: false, geo: bush(30, rooted), h: 1.8, colors: ['#5B9A4A', '#4A8A48', '#6CA84E', '#3F7E4C'] },
    fern: { ...leafy, geo: fern(), h: 0.9, colors: ['#6CAC4A', '#5C9C48', '#7CB852'], shade: false },
    tuft: { ...leafy, tile: 50, geo: tuft(5), h: 1, colors: ['#FFFFFF'], shade: false },
    canopy: { geo: lumps([{ r: 2.8, at: [0, 6.6, 0], s: [1.2, 0.85, 1.15], seg: [7, 5] }, { r: 2.3, at: [2.1, 5.5, 0.6], s: [1, 0.85, 1], seg: [6, 4] }, { r: 2.3, at: [-1.8, 5.6, -0.9], s: [1, 0.85, 1], seg: [6, 4] }], 40), h: 8.6, colors: LEAVES, mat: canopyToon, tile: 100, shade: false },
    far: { geo: lumps([{ r: 4.2, at: [0, 6.4, 0], s: [1.25, 0.8, 1.2], seg: [7, 5] }, { r: 3.2, at: [3.4, 5.2, 1], s: [1, 0.8, 1], seg: [6, 4] }], 50), h: 9.5, colors: LEAVES, mat: canopyToon, shade: false },
  } satisfies Record<string, PlantKind>
}
export type NanKinds = ReturnType<typeof nanKinds>

/** The leafy trees and bushes with finer leaves than `nanKinds`' (finer than before they were cut back for speed),
 *  because only the near ones are drawn whole: the rest are photos of them (engine3d/impostor.ts). Each stands for the
 *  kind of the same name, same size and same colors. */
export function cardKinds(): Partial<Record<keyof NanKinds, CardKind>> {
  const kind = (geo: BufferGeometry, o: { px: number; from: number; to: number; barkTo: number; bark?: string; shade?: boolean }): CardKind => {
    const look: CardLook = { px: o.px, from: o.from, to: o.to, bark: o.bark ?? BARK, barkTo: o.barkTo, clumps: CLUMPS, haze: landHaze }
    return { geo, look, mat: () => cardToon(), fading: () => cardToon(look), shade: o.shade }
  }
  const tree = { px: 192, from: 42, to: 58 }
  const fine: LeafLook = { ...LEAF_STYLES.tree, size: 0.28, cover: 0.9, core: [6, 9] }
  const behind: LeafLook = { ...fine, size: 0.36 }
  return {
    near: kind(broadleaf(1, ROUND, 0.2, fine), { ...tree, barkTo: 3.3 }),
    near2: kind(broadleaf(2, TALLER, -0.3, fine), { ...tree, barkTo: 3.3 }),
    mid: kind(broadleaf(3, ROUND.slice(0, 3), 0.1, behind), { ...tree, barkTo: 3.4, shade: false }),
    tall: kind(tallTree(behind), { ...tree, barkTo: 9.9, bark: PALE_BARK, shade: false }),
    shrub: kind(bush(30, false, { ...LEAF_STYLES.bush, size: 0.42, cover: 1 }), { px: 96, from: 30, to: 42, barkTo: -9, shade: false }),
  }
}

/** The same plants, drawn by smaller squares of ground: at most `size` meters for the ones that cast a shadow, twice that
 *  for the rest. Far fewer are drawn out of view and into the sun's shadow, for a few more draws. */
export function smallTiles<K extends Record<string, PlantKind>>(kinds: K, size = Infinity): K {
  for (const kind of Object.values<PlantKind>(kinds)) if (kind.tile && kind.mat !== canopyToon) kind.tile = Math.min(kind.tile, kind.shade === false ? size * 2 : size)
  return kinds
}
