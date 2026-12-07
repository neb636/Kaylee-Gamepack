// Round the wall (like the hills at Jinshanling, drawn like the Nan roads): the forest packed down every slope (lumpy
// broadleaf crowns each their own green, flat-topped pines, the first autumn colors, now and then a pink one), more wall
// with little towers riding the far ridges, range behind range of hazy blue mountains, mist in the valleys, and the sun
// going down ahead of him while a full moon comes up behind.
import { BackSide, BufferAttribute, BufferGeometry, Color, CylinderGeometry, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, type MeshToonMaterial, Quaternion, ShaderMaterial, Sprite, SpriteMaterial, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { buildMist, buildRidges, hazy, type Box, type Ridge } from '../../../../engine3d/far'
import { forestKinds, type PlantKind } from '../../../../engine3d/forest'
import { fbm, rng } from '../../../../engine3d/noise'
import { hullGeometry, instancedOutlineMaterial } from '../../../../engine3d/outline'
import { joinParts, leafBlob, plantPart, tintedToon } from '../../../../engine3d/plants'
import { over, radialAlpha, softTexture } from '../../../../engine3d/softTexture'
import type { Halos } from './brick'
import { crownOver, Crowns, DISSOLVE, DITHER, type Crown, type Leaves } from './crowns'
import type { GlowBuild, V3 } from './build'
import type { Ground } from './ridge'
import { SHORTCUTS } from './shortcuts'
import type { WallLine } from './wallGeo'

// ---------------------------------------------------------------------------------------------- the forest

/** Near the camera the full trees (their ink line fading out between INK - 15 and INK m), each one InstancedMesh per
 *  kind refilled as the camera moves; further off every tree is a crown facing the camera (crowns.ts). The two dissolve
 *  into each other over DISSOLVE m past DETAIL (a dither, so no tree switches in one frame as the films sweep in), and
 *  inside DETAIL there are no crowns, so every tree in there must be drawn: the caps sit above the most ever in reach
 *  (oak 663, pine 296, shrub 113 on any section), or the trees past the cap leave holes that open and close as he runs. */
const DETAIL = 125
const INK = 85
/** How far the camera moves before the trees are picked again (m): the ink line is kept that much past INK. */
const REPICK = 6
const CAP = { oak: 760, pine: 340, shrub: 160 }
/** Without the far-off shortcuts (shortcuts.ts): every tree drawn in full all the time, in square tiles this wide (m) so
 *  the ones out of view or past the haze aren't drawn; and every crown picture on the far slopes a full tree too. */
const TILE = 250

const GREENS = ['#5DA453', '#6BB25A', '#4E9A55', '#7DBE5E', '#8CC762', '#56A06A', '#479150', '#93C96A', '#6AA84E', '#7BA94E']
const PINES = ['#3F7F5A', '#4A8A60', '#3C7452', '#557F4E', '#48865A']
/** Mid-autumn (Moon Festival): now and then a crown turning gold or orange, and a few pink. */
const AUTUMN = ['#F2B84A', '#F09A48', '#E9C25A', '#E8894E']
const PINK = ['#FF9CC4', '#F7B0D0']

/** How wide a plant's leaves look from any side (the mean of a dozen views round it) and where they start and stop
 *  (m up), for its crown far off (crowns.ts `crownOver`). */
function leavesOf(parts: BufferGeometry[]): Leaves {
  let w = 0
  let y0 = Infinity
  let y1 = -Infinity
  for (let a = 0; a < 12; a++) {
    const c = Math.cos((a * Math.PI) / 12)
    const s = Math.sin((a * Math.PI) / 12)
    let lo = Infinity
    let hi = -Infinity
    for (const g of parts) {
      const p = g.attributes.position
      for (let i = 0; i < p.count; i++) {
        const t = p.getX(i) * c + p.getZ(i) * s
        lo = Math.min(lo, t)
        hi = Math.max(hi, t)
        y0 = Math.min(y0, p.getY(i))
        y1 = Math.max(y1, p.getY(i))
      }
    }
    w += (hi - lo) / 12
  }
  return { w, y0, y1 }
}

/** A plant's shape from its trunk (if any) and its leaves, and where the leaves reach. */
function plant(trunk: BufferGeometry | null, leaves: BufferGeometry[]) {
  const at = leavesOf(leaves)
  return { geo: joinParts(trunk ? [trunk, ...leaves] : leaves), leaves: at }
}

/** China's ridge plants: a broadleaf crown (the engine's), a flat-topped pine (like the old pines on the ridges in the
 *  paintings) and a round bush; and where each one's leaves reach (by id: 0 oak, 1 pine, 2 bush). */
function kinds() {
  const base = forestKinds()
  for (const k of [base.bamboo, base.banana, base.palm, base.tuft, base.tall, base.canopy, base.far]) k.geo.dispose()
  const pineAt = plant(plantPart(new CylinderGeometry(0.2, 0.34, 6, 5, 1, true), '#8A6B5A', 0, { at: [0, 3, 0], rot: [0.06, 0, 0.05] }), [
    leafBlob(2.5, '#FFFFFF', [0.35, 6.6, 0.1], [1.35, 0.36, 1.2], 70, [7, 3]),
    leafBlob(2.0, '#E2EBDA', [-1.1, 5.3, 0.6], [1.3, 0.4, 1.1], 71, [7, 3]),
    leafBlob(1.5, '#F4F8EE', [0.7, 7.6, -0.4], [1.2, 0.45, 1.1], 72, [6, 3]),
  ])
  const pine: PlantKind = {
    geo: pineAt.geo,
    h: 8.2,
    px: 1.4,
    colors: PINES,
  }
  // (A round bush of three soft lumps: the engine's is too faceted this close under the wall.)
  base.shrub.geo.dispose()
  const shrubAt = plant(null, [
    leafBlob(1.5, '#FFFFFF', [0, 1.25, 0], [1.2, 0.82, 1.1], 60, [9, 6]),
    leafBlob(1.15, '#E6EEDD', [1.05, 0.95, 0.45], [1, 0.82, 1], 61, [8, 5]),
    leafBlob(1.05, '#F2F6EC', [-0.9, 1.05, -0.5], [1, 0.86, 1], 62, [8, 5]),
  ])
  const shrub: PlantKind = {
    geo: shrubAt.geo,
    h: 2.5,
    px: 1.2,
    colors: GREENS,
  }
  // (The engine's broadleaf tree, its lumps rounder: up close under the wall the low-poly ones look like rocks.)
  base.broadleaf.geo.dispose()
  const oakAt = plant(plantPart(new CylinderGeometry(0.22, 0.36, 3.4, 6), '#8A6B5A', 0, { at: [0, 1.7, 0] }), [
    leafBlob(3, '#FFFFFF', [0, 6.2, 0], [1.2, 0.85, 1.15], 1, [8, 5]),
    leafBlob(2.5, '#E6EEDE', [2.3, 4.9, 0.8], [1, 0.85, 1], 2, [7, 5]),
    leafBlob(2.6, '#E0E9D8', [-2.1, 5, -0.7], [1, 0.85, 1], 3, [7, 5]),
    leafBlob(2.3, '#D2DDCA', [0.2, 4.5, -2.3], [1, 0.8, 1], 4, [6, 4]),
  ])
  const oak: PlantKind = {
    geo: oakAt.geo,
    h: 8.6,
    px: 1.6,
    colors: GREENS,
  }
  return { oak, shrub, pine, leaves: [oakAt.leaves, pineAt.leaves, shrubAt.leaves] }
}

/** Trees placed once: where (for picking them), their matrix and color, and their kind. */
class Trees {
  x: number[] = []
  z: number[] = []
  m: number[] = []
  c: number[] = []
  kind: number[] = []
  private cells = new Map<number, number[]>()
  constructor(readonly cell: number) {}
  add(x: number, z: number, m: Matrix4, c: Color, kind: number) {
    const i = this.x.length
    this.x.push(x)
    this.z.push(z)
    this.m.push(...m.elements)
    this.c.push(c.r, c.g, c.b)
    this.kind.push(kind)
    const key = this.key(Math.floor(x / this.cell), Math.floor(z / this.cell))
    const l = this.cells.get(key)
    if (l) l.push(i)
    else this.cells.set(key, [i])
  }
  private key(i: number, j: number) {
    return (i + 2048) * 4096 + (j + 2048)
  }
  get count() {
    return this.x.length
  }
  /** Each tree within `r` m of (x, z) and not behind the camera (`fx`, `fz` its way, flat; 0, 0: any way). */
  near(x: number, z: number, r: number, fx: number, fz: number, out: (i: number, d: number) => void) {
    const c = this.cell
    for (let i = Math.floor((x - r) / c); i <= Math.floor((x + r) / c); i++)
      for (let j = Math.floor((z - r) / c); j <= Math.floor((z + r) / c); j++) {
        const l = this.cells.get(this.key(i, j))
        if (!l) continue
        for (const t of l) {
          const dx = this.x[t] - x
          const dz = this.z[t] - z
          const d = Math.hypot(dx, dz)
          if (d > r) continue
          if ((fx || fz) && dx * fx + dz * fz < -30 - d * 0.25) continue
          out(t, d)
        }
      }
  }
}

/** One kind drawn many times, refilled from a picked list (nearest first); with its ink line on the nearest. */
class Drawn {
  readonly mesh: InstancedMesh
  readonly hull: InstancedMesh | null
  constructor(kind: PlantKind, readonly cap: number, bag: Bag, mat: MeshToonMaterial, ink: ShaderMaterial | null) {
    this.mesh = bag.add(new InstancedMesh(bag.add(kind.geo), mat, cap))
    this.mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(cap * 3), 3)
    this.mesh.frustumCulled = false
    this.mesh.count = 0
    this.hull = ink ? bag.add(new InstancedMesh(bag.add(hullGeometry(kind.geo)), ink, cap)) : null
    if (this.hull) {
      this.hull.instanceMatrix = this.mesh.instanceMatrix
      this.hull.frustumCulled = false
      this.hull.count = 0
    }
  }
  fill(trees: Trees, picked: [number, number][], inkR: number) {
    picked.sort((a, b) => a[1] - b[1])
    const n = Math.min(this.cap, picked.length)
    const m = this.mesh.instanceMatrix.array as Float32Array
    const c = this.mesh.instanceColor!.array as Float32Array
    let ink = 0
    for (let k = 0; k < n; k++) {
      const t = picked[k][0]
      for (let e = 0; e < 16; e++) m[k * 16 + e] = trees.m[t * 16 + e]
      c[k * 3] = trees.c[t * 3]
      c[k * 3 + 1] = trees.c[t * 3 + 1]
      c[k * 3 + 2] = trees.c[t * 3 + 2]
      if (picked[k][1] < inkR) ink = k + 1
    }
    this.mesh.count = n
    this.mesh.instanceMatrix.needsUpdate = true
    this.mesh.instanceColor!.needsUpdate = true
    if (this.hull) this.hull.count = ink
  }
}

/** Every tree drawn all the time (no crowns): one InstancedMesh per kind per tile, filled once, culled by tile. */
class Planted {
  readonly root = new Group()
  readonly tiles: { mesh: InstancedMesh; center: Vector3; radius: number }[] = []
  constructor(trees: Trees, geos: BufferGeometry[]) {
    const groups = new Map<string, number[]>()
    for (let t = 0; t < trees.count; t++) {
      const key = `${trees.kind[t]},${Math.floor(trees.x[t] / TILE)},${Math.floor(trees.z[t] / TILE)}`
      const l = groups.get(key)
      if (l) l.push(t)
      else groups.set(key, [t])
    }
    const mat = new Matrix4()
    for (const [key, l] of groups) {
      // (The engine's shared tinted toon; the kinds' shapes belong to the Drawn meshes' bag.)
      const mesh = new InstancedMesh(geos[+key.split(',')[0]], tintedToon(), l.length)
      mesh.instanceColor = new InstancedBufferAttribute(new Float32Array(l.length * 3), 3)
      l.forEach((t, i) => {
        mesh.setMatrixAt(i, mat.fromArray(trees.m, t * 16))
        mesh.instanceColor!.setXYZ(i, trees.c[t * 3], trees.c[t * 3 + 1], trees.c[t * 3 + 2])
      })
      mesh.computeBoundingSphere()
      const sph = mesh.boundingSphere!
      this.tiles.push({ mesh, center: sph.center, radius: sph.radius })
      this.root.add(mesh)
    }
  }
  /** Tiles wholly past the haze aren't drawn (the camera's frustum culls the rest). */
  update(cam: Vector3, reach: number) {
    let shown = 0
    for (const t of this.tiles) {
      t.mesh.visible = t.center.distanceTo(cam) - t.radius < reach
      if (t.mesh.visible) shown += t.mesh.count
    }
    return shown
  }
  dispose() {
    for (const t of this.tiles) t.mesh.dispose()
  }
}

/** The forest on the slopes: never up through the walkway (the trees by the wall stay 4 m under it). */
export class Forest {
  readonly root = new Group()
  private trees = new Trees(40)
  private drawn: Drawn[]
  private planted: Planted | null = null
  readonly crowns: Crowns
  private at = new Vector3(Infinity, 0, 0)
  private dir = new Vector3()
  readonly counts = { trees: 0, crowns: 0, shown: 0, wanted: 0 }

  constructor(ground: Ground, line: WallLine, bag: Bag) {
    const K = kinds()
    const rand = rng(ground.seed * 97 + 13)
    const q = new Quaternion()
    const yAxis = new Vector3(0, 1, 0)
    const crowns: Crown[] = []
    const tint = (pine: boolean, x: number, z: number, colors: string[]) => {
      const r = rand()
      const autumn = fbm(x / 120, z / 120, ground.seed + 40) > 0.3 ? 0.09 : 0.025
      const c = new Color(r < 0.012 ? PINK[Math.floor(rand() * PINK.length)] : r < autumn && !pine ? AUTUMN[Math.floor(rand() * AUTUMN.length)] : colors[Math.floor(rand() * colors.length)])
      c.offsetHSL((rand() - 0.5) * 0.03, 0, (rand() - 0.5) * 0.07)
      return c
    }
    /** A plant at (x, z), `k` times its size, its top under `cap` (smaller, or none if it would be tiny); and its crown
     *  for further off, over its leaves exactly (no tree grows or jumps as the two dissolve into each other). */
    const put = (id: number, kind: PlantKind, x: number, z: number, k: number, cap: number) => {
      const y = ground.at(x, z)
      if (y + kind.h * k > cap) k = (cap - y) / kind.h
      if (k < 0.45) return false
      q.setFromAxisAngle(yAxis, rand() * Math.PI * 2)
      const c = tint(id === 1, x, z, kind.colors)
      const base = y - 0.25 * k
      const ky = k * (0.88 + rand() * 0.24)
      this.trees.add(x, z, new Matrix4().compose(new Vector3(x, base, z), q, new Vector3(k, ky, k)), c, id)
      const L = K.leaves[id]
      crowns.push(crownOver(x, z, { w: L.w * k, y0: base + L.y0 * ky, y1: base + L.y1 * ky }, c, id === 1 ? 1 : 0))
      return true
    }
    /** How tall a tree may be here: 4 m under the walkway near the wall, more further down the slope. */
    const capAt = (x: number, z: number, d: number) => ground.wallY(x, z) - 4 + Math.max(0, d - 40) * 0.5
    const sA = line.sA - 40
    const sB = line.sB + 40
    // Near the wall (every ~7 m): oaks, pines and bushes.
    const G = 7
    for (let u = ground.u0 + 20; u < ground.u1 - 20; u += G)
      for (let v = -230; v < 230; v += G) {
        const [x, z] = ground.xz(u + (rand() - 0.5) * G, v + (rand() - 0.5) * G)
        const d = ground.dist(x, z)
        if (d < 6.5 || d > 200) continue
        // (Only along the drawn wall; past it the far canopy carries on.)
        const s = ground.sAt(x, z)
        if (s < sA || s > sB) continue
        if (d > 120 && rand() < (d - 120) / 80) continue
        const cap = capAt(x, z, d)
        const r = rand()
        if (d < 16) {
          if (r < 0.55) put(2, K.shrub, x, z, 0.8 + rand() * 0.5, cap)
          else put(1, K.pine, x, z, 0.6 + rand() * 0.4, cap)
        } else if (r < 0.24) put(1, K.pine, x, z, 0.8 + rand() * 0.45, cap)
        else if (r < 0.3) put(2, K.shrub, x, z, 1.1 + rand() * 0.8, cap)
        else put(0, K.oak, x, z, 0.85 + rand() * 0.55, cap) || put(2, K.shrub, x, z, 1 + rand() * 0.6, cap)
      }
    this.counts.trees = this.trees.count
    // Everywhere else (every ~13 m): crowns only, packed down every slope and up the far ridges, thinner in patches; none
    // on the valley meadows.
    const F = 13
    for (let u = ground.u0 + 20; u < ground.u1 - 20; u += F)
      for (let v = -690; v < 690; v += F) {
        const [x, z] = ground.xz(u + (rand() - 0.5) * F, v + (rand() - 0.5) * F)
        const d = ground.dist(x, z)
        if (d < 120 && Math.abs(v) < 225) {
          const s = ground.sAt(x, z)
          if (s >= sA && s <= sB) continue
        }
        if (d < 12 || fbm(x / 60, z / 60, ground.seed + 31) < -0.5) continue
        const y = ground.at(x, z)
        if (y < ground.y0 + 3) continue
        const pine = rand() < 0.15
        const size = Math.min(11.5 + rand() * 5.5, (capAt(x, z, d) - y) * 0.9)
        if (size < 3) continue
        // (Without the shortcuts, a full tree as wide as the crown's leaves would have been.)
        if (!SHORTCUTS) {
          const kind = pine ? K.pine : K.oak
          put(pine ? 1 : 0, kind, x, z, (size * (pine ? 0.8 : 0.84)) / K.leaves[pine ? 1 : 0].w, capAt(x, z, d))
          continue
        }
        const w = size * (pine ? 1.05 : 1)
        crowns.push({ x, y: y + size * (pine ? 0.7 : 0.62), z, w, h: w, c: tint(pine, x, z, pine ? PINES : GREENS), shape: pine ? 1 : 0 })
      }
    if (!SHORTCUTS) {
      this.counts.trees = this.trees.count
      crowns.length = 0
    }
    this.counts.crowns = crowns.length
    // (Tiles: 600 m along the frame, either side of the wall: she looks along it, so most are in view, but the ones past
    // the haze aren't.)
    this.crowns = new Crowns(crowns, bag, (c) => {
      const [u, v] = ground.uv(c.x, c.z)
      return `${Math.floor((u - ground.u0) / 600)},${v < 0 ? 0 : 1}`
    })
    this.root.add(this.crowns.root)
    const ink = brownOutline(bag)
    const mat = dissolving(bag)
    this.drawn = [new Drawn(K.oak, CAP.oak, bag, mat, ink(K.oak.px)), new Drawn(K.pine, CAP.pine, bag, mat, ink(K.pine.px)), new Drawn(K.shrub, CAP.shrub, bag, mat, null)]
    if (!SHORTCUTS) {
      // Every tree all the time; the picked nearest ones only carry the ink line (their own copies aren't drawn).
      this.planted = new Planted(this.trees, this.drawn.map((d) => d.mesh.geometry))
      this.root.add(this.planted.root)
      bag.add({ dispose: () => this.planted?.dispose() })
    }
    for (const d of this.drawn) {
      if (SHORTCUTS) this.root.add(d.mesh)
      if (d.hull) this.root.add(d.hull)
    }
  }

  /** Picks the full trees to draw round the camera (when it has moved or turned enough); the crowns follow the light. */
  update(cam: Vector3, look: Vector3, amb: Color, sun: Color, reach: number) {
    this.crowns.update(cam, DETAIL, amb, sun, reach)
    if (this.planted) this.counts.shown = this.planted.update(cam, reach)
    const flat = Math.hypot(look.x, look.z)
    const fx = flat > 0.3 ? look.x / flat : 0
    const fz = flat > 0.3 ? look.z / flat : 0
    if (this.at.distanceTo(cam) < REPICK && fx * this.dir.x + fz * this.dir.z > 0.995) return
    this.at.copy(cam)
    this.dir.set(fx, 0, fz)
    const lists: [number, number][][] = [[], [], []]
    // (Without the shortcuts the picked trees only carry the ink line, so only those near enough for it are picked.)
    this.trees.near(cam.x, cam.z, this.planted ? INK + REPICK : DETAIL + DISSOLVE + REPICK, fx, fz, (t, d) => lists[this.trees.kind[t]].push([t, d]))
    lists.forEach((l, k) => this.drawn[k].fill(this.trees, l, INK + REPICK))
    if (this.planted) return
    this.counts.shown = this.drawn.reduce((n, d) => n + d.mesh.count, 0)
    this.counts.wanted = lists.reduce((n, l) => n + l.length, 0)
  }
}

/** The plants' tinted toon (the engine's), dissolving in over the band past DETAIL where the crowns dissolve out. */
function dissolving(bag: Bag): MeshToonMaterial {
  const base = tintedToon()
  const m = bag.add(base.clone())
  m.onBeforeCompile = (sh, r) => {
    base.onBeforeCompile(sh, r)
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying float vNear;\n${DITHER}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvNear = dissolveNear(distance((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz, cameraPosition.xz), ${DETAIL.toFixed(1)});`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vNear;\n${DITHER}`)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vNear <= dissolveAt(gl_FragCoord.xy)) discard;')
  }
  m.customProgramCacheKey = () => 'wall-dissolving-toon'
  return m
}

/** The trees' ink line in China's warm brown (the engine's instanced line, recolored), thinning to nothing by INK m from
 *  the camera so it never switches on or off where it shows. */
function brownOutline(bag: Bag) {
  const made = new Map<number, ShaderMaterial>()
  return (px: number) => {
    let m = made.get(px)
    if (!m) {
      const base = instancedOutlineMaterial(px)
      const fade = `float w = uPx * uScale * clamp(14.0 / max(clip.w, 1.0), 0.55, 1.0) * (1.0 - smoothstep(${(INK - 15).toFixed(1)}, ${INK.toFixed(1)}, distance(m[3].xz, cameraPosition.xz)));`
      const vertexShader = base.vertexShader.replace(/float w = [^\n]*;/, fade)
      if (vertexShader === base.vertexShader) throw new Error('outline shader changed: the trees\' ink fade needs updating')
      m = bag.add(new ShaderMaterial({ uniforms: { ...base.uniforms, uColor: { value: new Color('#4E3A22') } }, vertexShader, fragmentShader: base.fragmentShader, side: BackSide, fog: true }))
      made.set(px, m)
    }
    return m
  }
}

// ---------------------------------------------------------------------------------------------- far away

/** The rings of mountains: green near, then blue-green, blue, and nearly the sky. */
const RINGS: Ridge[] = [
  { color: '#76A88E', haze: 0.36, h: [95, 175], out: 40 },
  { color: '#7AA2A8', haze: 0.48, h: [140, 235], out: 230 },
  { color: '#8299C2', haze: 0.6, h: [175, 290], out: 430 },
  { color: '#9DA4D0', haze: 0.72, h: [205, 330], out: 640 },
]

/** The far mountains round the ground's grid, and the crest of the nearest ring (for its wall). */
export function buildFar(ground: Ground, bag: Bag) {
  // (The box the rings stand round: the grid's corners, pulled in along its length so the rings ahead and behind stay
  // within the camera's reach.)
  const corners = [ground.xz(ground.u0 + 260, -620), ground.xz(ground.u0 + 260, 620), ground.xz(ground.u1 - 300, -620), ground.xz(ground.u1 - 300, 620)]
  const box: Box = { x0: Math.min(...corners.map((c) => c[0])), x1: Math.max(...corners.map((c) => c[0])), z0: Math.min(...corners.map((c) => c[1])), z1: Math.max(...corners.map((c) => c[1])) }
  const g = buildRidges(box, ground.y0, ground.seed, bag, RINGS, '#4F8A58')
  // (Ring 0's crest: the 5th row of each of its columns, see engine3d/far.ts.)
  const pos = ((g.children[0] as Mesh).geometry as BufferGeometry).attributes.position
  const crest: V3[] = []
  for (let i = 4; i < pos.count; i += 7) crest.push([pos.getX(i), pos.getY(i), pos.getZ(i)])
  return { root: g, box, crest }
}

/** More wall with little towers along the far ridges (either side, and over the ring ahead and behind), and the
 *  ridge line on past the wall's ends: one hazy mesh each, their windows in the glow and their towers' halos. */
export function buildFarWalls(ground: Ground, line: WallLine, crest: V3[], glow: GlowBuild, halos: Halos, start: Vector3, bag: Bag) {
  const root = new Group()
  const near = new FarWall()
  const ringWall = new FarWall()
  const rand = rng(ground.seed * 7 + 3)
  // The wave reaches the far walls after it has run down the whole wall to Ye Ye's tower.
  const waveAt = (x: number, z: number) => 0.46 + 0.5 * Math.min(1, Math.hypot(x - start.x, z - start.z) / 1900)
  const along = (pts: V3[], w: number, hgt: number, wall: FarWall, every: [number, number], tower: number) => {
    let next = every[0] * rand()
    let run = 0
    for (let k = 0; k + 1 < pts.length; k++) {
      const a = pts[k]
      const b = pts[k + 1]
      wall.segment(a, b, w, hgt)
      run += Math.hypot(b[0] - a[0], b[2] - a[2])
      if (run > next) {
        run = 0
        next = every[0] + rand() * (every[1] - every[0])
        const h = Math.atan2(b[0] - a[0], b[2] - a[2])
        wall.tower(b, h, tower, glow, halos, waveAt(b[0], b[2]))
      }
    }
  }
  // Along the far ridges' crests.
  for (const r of ground.far) {
    const pts: V3[] = []
    for (let u = ground.u0 + 120; u < ground.u1 - 120; u += 6) {
      const [x, z] = ground.xz(u, r.v(u))
      pts.push([x, ground.at(x, z) + 4.2, z])
    }
    // (Smoothed along: the ground's grid is coarse out there.)
    const sm = pts.map((p, i) => {
      let y = 0
      let n = 0
      for (let k = Math.max(0, i - 3); k <= Math.min(pts.length - 1, i + 3); k++) {
        y += pts[k][1]
        n++
      }
      return [p[0], y / n, p[2]] as V3
    })
    along(sm, 4.6, 9, near, [110, 170], 8)
  }
  // The ridge line on past the wall's ends (to the edge of the grid).
  for (const [from, to, step] of [[line.sA, line.sA - 900, -6], [line.sB, line.sB + 900, 6]] as [number, number, number][]) {
    const pts: V3[] = []
    for (let s = from; step < 0 ? s > to : s < to; s += step) {
      const p = line.course.at(s)
      if (!ground.covers(p.x, p.z, 60)) break
      pts.push([p.x, ground.lineY(s), p.z])
    }
    along(pts, 5.4, 10, near, [120, 160], 9)
  }
  // Over the nearest ring's crest, ahead past the summit and behind past Ye Ye's tower.
  const ahead: V3[] = []
  const behind: V3[] = []
  for (const p of crest) {
    const [u, v] = ground.uv(p[0], p[2])
    if (Math.abs(v) > 1100) continue
    if (u > ground.u1 - 500) ahead.push([p[0], p[1] + 3, p[2]])
    if (u < ground.u0 + 300) behind.push([p[0], p[1] + 3, p[2]])
  }
  const order = (pts: V3[]) => pts.sort((a, b) => ground.uv(a[0], a[2])[1] - ground.uv(b[0], b[2])[1])
  for (const pts of [order(ahead), order(behind)]) if (pts.length > 2) along(pts, 9, 16, ringWall, [90, 130], 16)
  root.add(new Mesh(bag.add(near.geometry()), hazy(0.22, bag)))
  if (ringWall.count) root.add(new Mesh(bag.add(ringWall.geometry()), hazy(0.3, bag)))
  return root
}

/** A far wall as one simple mesh: a long block along its ridge, its top lit like a walkway; square towers. */
class FarWall {
  private pos: number[] = []
  private col: number[] = []
  private idx: number[] = []
  count = 0
  private quad(a: V3, b: V3, c: V3, d: V3, color: string) {
    const n = this.pos.length / 3
    this.pos.push(...a, ...b, ...c, ...d)
    const cc = new Color(color)
    for (let i = 0; i < 4; i++) this.col.push(cc.r, cc.g, cc.b)
    this.idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
    this.count++
  }
  segment(a: V3, b: V3, w: number, hgt: number) {
    const dx = b[0] - a[0]
    const dz = b[2] - a[2]
    const l = Math.hypot(dx, dz) || 1
    const rx = (-dz / l) * (w / 2)
    const rz = (dx / l) * (w / 2)
    const P = (p: V3, side: number, up: number, spread = 1): V3 => [p[0] + rx * side * spread, p[1] + up, p[2] + rz * side * spread]
    // (Both sides, the top; wound so each faces out.)
    this.quad(P(a, 1, -hgt, 1.3), P(b, 1, -hgt, 1.3), P(b, 1, 0.9), P(a, 1, 0.9), '#C9B496')
    this.quad(P(b, -1, -hgt, 1.3), P(a, -1, -hgt, 1.3), P(a, -1, 0.9), P(b, -1, 0.9), '#C9B496')
    this.quad(P(a, -1, 0.9), P(a, 1, 0.9), P(b, 1, 0.9), P(b, -1, 0.9), '#E6D9C2')
  }
  tower(p: V3, h: number, size: number, glow: GlowBuild, halos: Halos, wave: number) {
    const s = size / 2
    const c = Math.cos(h)
    const sn = Math.sin(h)
    const at = (a: number, y: number, b: number): V3 => [p[0] + a * c + b * sn, p[1] + y, p[2] - a * sn + b * c]
    const top = size * 0.95
    const faces: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]]
    for (const [fa, fb] of faces) {
      // (A face: its two corners going round counter-clockwise seen from outside.)
      const a1: [number, number] = [fa * s + fb * s, fb * s - fa * s]
      const a0: [number, number] = [fa * s - fb * s, fb * s + fa * s]
      this.quad(at(a0[0], -size * 1.2, a0[1]), at(a1[0], -size * 1.2, a1[1]), at(a1[0], top, a1[1]), at(a0[0], top, a0[1]), '#C4AD8D')
      // Its two windows, glowing when the wave reaches it.
      for (const k of [-0.4, 0.4]) {
        const m: [number, number] = [fa * (s + 0.05) + fb * s * k, fb * (s + 0.05) - fa * s * k]
        const w = size * 0.08
        const hh = size * 0.14
        const y = top * 0.55
        const ex = -fb * w
        const ez = fa * w
        glow.fan([at(m[0], y, m[1]), at(m[0] + ex, y - hh, m[1] + ez), at(m[0] - ex, y - hh, m[1] - ez), at(m[0] - ex, y + hh, m[1] - ez), at(m[0] + ex, y + hh, m[1] + ez)], '#5A4A50', ['#FFF0B8', '#FFB347'], -1, wave)
      }
    }
    // A cornice and the roof.
    const S = s * 1.12
    this.quad(at(-S, top + size * 0.12, -S), at(-S, top + size * 0.12, S), at(S, top + size * 0.12, S), at(S, top + size * 0.12, -S), '#E6D9C2')
    for (const [fa, fb] of faces) {
      const a1: [number, number] = [fa * S + fb * S, fb * S - fa * S]
      const a0: [number, number] = [fa * S - fb * S, fb * S + fa * S]
      this.quad(at(a0[0], top, a0[1]), at(a1[0], top, a1[1]), at(a1[0], top + size * 0.12, a1[1]), at(a0[0], top + size * 0.12, a0[1]), '#D9CBB2')
    }
    halos.add(p[0], p[1] + top + size * 0.4, p[2], size * 1.6, '#FFC266', -1, wave, 0)
  }
  geometry() {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(this.pos), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(this.col), 3))
    g.setIndex(this.idx)
    g.computeVertexNormals()
    return g
  }
}

/** Mist in the valleys and hanging on the slopes away from the wall. */
export function buildValleyMist(ground: Ground, box: Box, bag: Bag) {
  return buildMist({ at: (x, z) => ground.at(x, z), dist: (x, z) => ground.dist(x, z) }, ground.y0, box, 0.12, ground.seed, bag)
}

// ---------------------------------------------------------------------------------------------- the sun and the moon

/** The low sun ahead (golden hour, setting behind the mountains by dusk) and the full moon coming up behind (blue
 *  hour): each a disc and a soft glow, kept far out round the camera. */
export function buildSunMoon(bag: Bag) {
  const disc = (r: number, spots: boolean) =>
    softTexture(128, 128, [255, 255, 255], (x, y) => {
      const d = Math.hypot(x - 64, y - 64) / 64
      let a = 1 - Math.min(1, Math.max(0, (d - r) / 0.025))
      // (The moon's darker seas: a little of the sky shows through.)
      if (spots && a > 0) {
        const sp = over([radialAlpha(Math.hypot(x - 50, y - 52), 16, [[0, 0.22], [1, 0]]), radialAlpha(Math.hypot(x - 76, y - 70), 12, [[0, 0.2], [1, 0]]), radialAlpha(Math.hypot(x - 60, y - 82), 9, [[0, 0.16], [1, 0]])])
        a *= 1 - sp
      }
      return a
    })
  const glowTex = softTexture(128, 128, [255, 255, 255], (x, y) => radialAlpha(Math.hypot(x - 64, y - 64), 64, [[0, 0.75], [0.25, 0.4], [0.6, 0.12], [1, 0]]))
  const mk = (map: ReturnType<typeof disc>, color: string, additive: boolean) => {
    const m = bag.add(new SpriteMaterial({ map: bag.add(map), color, transparent: true, depthWrite: false, fog: false }))
    if (additive) m.blending = 2
    const s = new Sprite(m)
    s.renderOrder = -5
    return s
  }
  const sun = mk(disc(0.9, false), '#FFF4D6', false)
  const sunGlow = mk(glowTex, '#FFC77A', true)
  const moon = mk(disc(0.92, true), '#FFF6DE', false)
  const moonGlow = mk(glowTex.clone(), '#C9D2FF', true)
  bag.add(moonGlow.material.map!)
  return { sun, sunGlow, moon, moonGlow }
}
