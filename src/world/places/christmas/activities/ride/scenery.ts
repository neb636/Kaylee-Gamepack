// The set, built once from course.ts's numbers: the snow (one ribbon of ground from the lane to the big tree), the
// cottages, lamps and strings of lights along the lane, the frozen river, the candy bridge, and the village under the
// flight. Everything merges into one toon mesh and three bright meshes per 48 m of the way, so what's behind her or
// far ahead isn't drawn. Solid things register as they're placed; the lane itself is kept clear (docs/collisions.md).
import { CatmullRomCurve3, Vector3, BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshBasicMaterial, AdditiveBlending } from 'three'
import { clamp, smooth } from '../../../../../sdk/math'
import type { Bag } from '../../../../engine3d/dispose'
import { box, disc } from '../../../../engine3d/collisions'
import { merge, P, solid } from '../../../../engine3d/geo'
import { toon } from '../../../../engine3d/toon'
import { ARCH, base, BRIDGE, CHIMNEYS, cx, dcx, FLY, GATES, ground, HALF, LANE_END, LANE_HOUSES, rng, SLEIGH, TREE_S } from './course'
import { arches, bridge, C, cane, cottage, garland, HOUSE, haloMap, lamp, made, move, pine, put, villageLights, type Made } from './props'

export const TARGET_SIZE = 1.25
/** Where a flight house stands so its chimney is at its `lat`. */
export const targetAt = (h: { s: number; lat: number }) => ({ x: cx(h.s) + h.lat - HOUSE.chimney[0] * TARGET_SIZE, z: -h.s - HOUSE.chimney[2] * TARGET_SIZE })

/** How high the sleigh is at `s`: off the snow in one long swoop, then riding gentle waves. */
export function air(s: number) {
  const k = smooth(clamp((s - SLEIGH - 3) / 34))
  return k * (FLY.y + 0.3 * Math.sin(s / 9))
}
/** The sleigh's turn round the big tree, climbing, once the last house is lit (nobody steers it). */
export function circlePath() {
  const [x, z] = [cx(TREE_S), -TREE_S]
  const loop = (a: number, r: number, y: number) => new Vector3(x + Math.cos(a) * r, y, z - Math.sin(a) * r)
  const s = FLY.to
  return new CatmullRomCurve3([
    new Vector3(cx(s - 6), air(s - 6), -(s - 6)), new Vector3(cx(s), air(s), -s), new Vector3(x + 7, 7.4, z + 32), loop(-0.55, 13, 7.4), loop(0.35, 12, 8), loop(1.25, 12, 8.8), loop(2.15, 12, 9.6),
    loop(3.05, 12, 10.6), loop(3.95, 12.5, 11.8), loop(4.75, 15, 13.4), new Vector3(x + 13, 17, z + 22), new Vector3(x + 30, 23, z + 16),
  ], false, 'centripetal')
}

type Glow = Record<'steady' | 'a' | 'b', MeshBasicMaterial>
const CHUNK = 48

export function buildSet(bag: Bag, glow: Glow) {
  const root = new Group()
  const world = bag.collisions
  // Her way: straight pieces the width she can steer, and the sleigh's air over the village.
  // (At the arches the way parts in two, one through each: partWay in course.ts takes her round the posts.)
  for (let s = 0; s < SLEIGH + 4; s += 4) {
    const parted = GATES.some((g) => g.s > s - 0.5 && g.s < s + 4.5)
    for (const lat of parted ? [-2, 2] : [0]) world.corridor('lane', { x: cx(s) + lat, y: base(s) + 0.1, z: -s }, { x: cx(s + 4) + lat, y: base(s + 4) + 0.1, z: -s - 4 }, parted ? 1.05 : HALF - 0.35, 2.2)
  }
  for (let s = FLY.from + 36; s < TREE_S - 24; s += 6) world.corridor('flight', { x: cx(s), y: FLY.y - 0.8, z: -s }, { x: cx(s + 6), y: FLY.y - 0.8, z: -s - 6 }, 6.4, 3.6)

  root.add(floor(bag))

  const chunks = new Map<number, { solid: Made; a: Made; b: Made }>()
  const at = (s: number) => {
    const k = Math.floor(s / CHUNK)
    let c = chunks.get(k)
    if (!c) chunks.set(k, (c = { solid: made(), a: made(), b: made() }))
    return c
  }
  const yawTo = (side: number) => (side < 0 ? Math.PI / 2 : -Math.PI / 2)
  const R = rng(99)
  const pools: Pool[] = []
  /** What wakes up round each chimney she visits: the windows of the houses near it, and their light on the snow. */
  const wakes = CHIMNEYS.map((h) => ({ glow: made(), pools: [[h.s - 3, h.lat, 6.5, '#FF9430', 0.6]] as Pool[] }))

  // ---- The lane and the river ----
  for (const h of LANE_HOUSES) {
    const x = cx(h.s) + h.lat
    const y = ground(h.s, h.lat) - 0.15
    const yaw = yawTo(Math.sign(h.lat)) + Math.sign(h.lat) * 0.38
    put(at(h.s).solid, cottage(h.look), { at: [x, y, -h.s], rot: [0, yaw, 0], scale: [h.size, h.size, h.size] })
    world.add(box('cottage', x, -h.s, (HOUSE.w / 2) * h.size, (HOUSE.d / 2) * h.size, y, y + 4.6, yaw))
    pools.push([h.s, h.lat - Math.sign(h.lat) * 3, 4.2, '#FF8A2A', 0.24])
  }
  const posts: Record<string, [number, number, number]> = {}
  for (let i = 0; i * 14 < SLEIGH - 8; i++) {
    const s = 4 + i * 14
    for (const side of [-1, 1]) {
      const lat = side * (HALF + 0.75)
      const [x, y] = [cx(s) + lat, ground(s, lat)]
      if (Math.abs(s - BRIDGE) < 5) continue
      put(at(s).solid, lamp(), { at: [x, y, -s], rot: [0, yawTo(side), 0] })
      world.add(disc('lamp', x, -s, 0.12, y, y + 2.9))
      posts[side + ':' + i] = [x, y + 2.75, -s]
      pools.push([s, lat - side * 0.7, 3.9, '#FF9430', 0.32])
      // A candy cane between each pair of lamps.
      const s2 = s + 7
      const l2 = side * (HALF + 0.6)
      if (!GATES.some((g) => Math.abs(g.s - s2) < 3) && Math.abs(s2 - BRIDGE) > 5) {
        at(s2).solid.main.push(...move(cane(1.35 + 0.3 * ((i + side) % 2), 0.085), { at: [cx(s2) + l2, ground(s2, l2), -s2], rot: [0, side < 0 ? 0.3 : Math.PI - 0.3, 0] }))
        world.add(disc('candy cane', cx(s2) + l2, -s2, 0.14, 0, 2.2 + base(s2)))
      }
    }
  }
  /** The strings over the lane are their own pieces: gone once she's under them, so none crosses the camera. */
  const overhead: { s: number; g: Made; mat: MeshBasicMaterial }[] = []
  // Strings of lights: post to post along each side, and over the lane at every other pair.
  for (let i = 0; i * 14 < SLEIGH - 22; i++) {
    const s = 4 + i * 14
    const set = i % 2 ? at(s).a : at(s).b
    for (const side of [-1, 1]) {
      const [p, q] = [posts[side + ':' + i], posts[side + ':' + (i + 1)]]
      if (p && q) {
        const g = garland(p, q, 0.55, 13, i)
        at(s).solid.main.push(...g.main)
        set.glow.push(...g.glow)
      }
    }
    const [p, q] = [posts['-1:' + i], posts['1:' + i]]
    if (p && q && i % 2 === 0) {
      const g = garland([p[0], p[1] + 0.9, p[2]], [q[0], q[1] + 0.9, q[2]], 0.22, 11, i)
      g.main.push(...[p, q].map(([x, y, z]) => P.cyl(0.03, 0.03, 0.95, C.ink, { at: [x, y + 0.45, z] }, 6)))
      overhead.push({ s, g, mat: i % 4 ? glow.b : glow.a })
    }
  }
  for (const g of GATES) {
    const y = base(g.s)
    const yaw = -Math.atan(dcx(g.s))
    put(at(g.s).solid, arches(), { at: [cx(g.s), y, -g.s], rot: [0, yaw, 0] })
    for (const p of ARCH.posts) world.add(disc('arch post', cx(g.s) + p * Math.cos(yaw), -g.s - p * Math.sin(yaw), ARCH.r, y, y + 1.9))
  }
  put(at(BRIDGE).solid, bridge(), { at: [cx(BRIDGE), 0, -BRIDGE] })
  for (const side of [-1, 1]) for (const dz of [-0.9, 0.9]) world.add(disc('bridge post', cx(BRIDGE) + side * 5.4, -BRIDGE + dz, 0.26, 0, 5.2))

  // Pines: near ones wear lights, the ones up the hills are only shapes.
  for (let s = -26; s < TREE_S + 40; s += 4.2) {
    for (const side of [-1, 1]) {
      const near = s < SLEIGH + 10
      const n = near ? 3 : 2
      for (let k = 0; k < n; k++) {
        const lat = side * ((near ? 12.5 : 17) + k * 9 + R() * 8)
        const ss = s + R() * 4
        const h = 3.4 + R() * 3 + k * 0.7
        if (LANE_HOUSES.some((o) => Math.hypot(o.s - ss, o.lat - lat) < 4.4) || Math.hypot(ss - TREE_S, lat) < 17) continue
        const [x, y] = [cx(ss) + lat, ground(ss, lat)]
        const lit = near && k === 0
        const c = at(ss)
        const t = pine(h, lit, R() * 6)
        if (lit) (R() < 0.5 ? c.a : c.b).glow.push(...move(t.glow, { at: [x, y, -ss] }))
        c.solid.main.push(...move(t.main, { at: [x, y, -ss] }))
        world.add(disc('pine', x, -ss, h * 0.2, y, y + h))
      }
    }
  }

  // ---- The village under the flight: small lit houses either side; the ones she visits are the world's own ----
  for (let s = FLY.from + 22; s < TREE_S - 26; s += 9.5) {
    for (const side of [-1, 1]) for (let k = 0; k < 2; k++) {
      const lat = side * (10.5 + k * 9 + R() * 4)
      const ss = s + R() * 5
      const [x, y] = [cx(ss) + lat, ground(ss, lat) - 0.2]
      const size = 0.95 + R() * 0.35
      const yaw = R() * 1.2 - 0.6
      const o = { at: [x, y, -ss], rot: [0, yaw, 0], scale: [size, size, size] } as const
      put(at(ss).solid, cottage(Math.floor(R() * 6), false, false), { ...o, at: [...o.at], rot: [...o.rot], scale: [...o.scale] })
      const near = wakes[Math.max(0, Math.min(wakes.length - 1, Math.round((ss - 9 - CHIMNEYS[0].s) / (CHIMNEYS[1].s - CHIMNEYS[0].s))))]
      near.glow.glow.push(...move(villageLights(), { ...o, at: [...o.at], rot: [...o.rot], scale: [...o.scale] }))
      near.pools.push([ss - 1.6, lat, 4.6, '#FF9430', 0.42])
      world.add(box('village house', x, -ss, (HOUSE.w / 2) * size, (HOUSE.d / 2) * size, y, y + 4.3 * size, yaw))
    }
  }
  for (const h of CHIMNEYS) {
    const p = targetAt(h)
    world.add(box('present house', p.x, p.z, (HOUSE.w / 2) * TARGET_SIZE, (HOUSE.d / 2) * TARGET_SIZE, 0, 4.2 * TARGET_SIZE))
  }
  world.add(disc('big tree', cx(TREE_S), -TREE_S, 5.4, 0, 16.5))

  root.add(glowOnSnow(pools, bag))
  const pieces = [...chunks].map(([k, c]) => {
    const g = new Group()
    g.add(solid(merge(c.solid.main), bag, false))
    for (const [made, mat] of [[c.solid, glow.steady], [c.a, glow.a], [c.b, glow.b]] as const) if (made.glow.length) g.add(new Mesh(bag.add(merge(made.glow)), mat))
    root.add(g)
    return { k, g }
  })
  const awake = wakes.map((w, i) => {
    const g = new Group()
    if (w.glow.glow.length) g.add(new Mesh(bag.add(merge(w.glow.glow)), i % 2 ? glow.a : glow.b))
    g.add(glowOnSnow(w.pools, bag))
    g.visible = false
    root.add(g)
    return g
  })
  const over = overhead.map(({ s, g, mat }) => {
    const o = new Group()
    o.add(solid(merge(g.main), bag, false), new Mesh(bag.add(merge(g.glow)), mat))
    root.add(o)
    return { s, o }
  })
  /** Only the stretch the camera can see is drawn: a little behind her, and as far as the haze. */
  const show = (from: number, to: number, her: number) => {
    for (const { k, g } of pieces) g.visible = (k + 1) * CHUNK > from && k * CHUNK < to
    for (const { s, o } of over) o.visible = s > her && s < to
  }
  return { root, awake, show }
}

/** One ribbon of snow, finer near the way: packed blue-white where feet go, tracks down it, ice on the river. */
function floor(bag: Bag) {
  const lats = [-90, -62, -44, -33, -25, -19, -15, -12, -9.5, -7.5, -6, -5.2, -4.6, -4, -3.3, -2.6, -1.9, -1.2, -0.6, 0]
  const cols = [...lats, ...lats.slice(0, -1).reverse().map((v) => -v)]
  const rows: number[] = []
  for (let s = -60; s < TREE_S + 70; s += s < SLEIGH ? 1.5 : 4) rows.push(s)
  const pos: number[] = []
  const col: number[] = []
  const [snow, bank, path, track, ice, streak, deep] = ['#C3CBF5', '#D3D9FB', '#A3AFEA', '#8E9BDD', '#6CB8EA', '#C9ECFF', '#4C9BDB'].map((c) => new Color(c))
  const night = new Color('#5B67C4')
  const c = new Color()
  for (const s of rows) for (const lat of cols) {
    pos.push(cx(s) + lat, ground(s, lat), -s)
    const a = Math.abs(lat)
    const river = Math.min(1, Math.max(0, (s - LANE_END) / 5)) * Math.min(1, Math.max(0, (SLEIGH - 12 - s) / 5))
    if (a <= HALF && s < SLEIGH + 8) {
      c.copy(path)
      if (Math.abs(a - 1.2) < 0.1) c.lerp(track, 0.55)
      if (river > 0) {
        const swirl = Math.sin(s * 0.55 + Math.sin(lat * 1.4 + s * 0.13) * 2.2)
        const on = c.clone().copy(ice).lerp(deep, 0.35 + 0.35 * Math.sin(s * 0.11 + lat)).lerp(streak, Math.max(0, swirl - 0.72) * 3)
        c.lerp(on, river)
      }
    } else c.copy(a < 7 ? bank : snow).lerp(path, 0.16 + 0.16 * Math.sin(s * 0.31 + lat * 0.7))
    // Out over the sleeping village the snow is deep blue, so every house she wakes glows in it.
    c.lerp(night, 0.62 * Math.min(1, Math.max(0, (s - SLEIGH - 4) / 40)) * (1 - 0.5 * Math.min(1, Math.max(0, (s - TREE_S + 40) / 25))))
    col.push(c.r, c.g, c.b)
  }
  const n = cols.length
  const idx: number[] = []
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < n; j++) {
    const a = i * n + j
    idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n)
  }
  const geo = bag.add(new BufferGeometry())
  geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  geo.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  const m = new Mesh(geo, toon('#ffffff', true))
  m.userData.castShadow = false
  m.name = 'snow'
  return m
}

/** Lamplight lying on the snow, following its rises: s, lat, radius, color, how strong. One mesh for all of them. */
type Pool = [number, number, number, string, number]
function glowOnSnow(pools: Pool[], bag: Bag) {
  const N = 9
  const pos: number[] = []
  const uv: number[] = []
  const col: number[] = []
  const idx: number[] = []
  const c = new Color()
  for (const [s, lat, r, color, k] of pools) {
    const from = pos.length / 3
    c.set(color).multiplyScalar(k)
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const [u, v] = [j / N, i / N]
      const [ss, l] = [s + (v * 2 - 1) * r, lat + (u * 2 - 1) * r]
      pos.push(cx(ss) + l, ground(ss, l) + 0.05, -ss)
      uv.push(u, v)
      col.push(c.r, c.g, c.b)
      if (i < N && j < N) {
        const a = from + i * (N + 1) + j
        idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1)
      }
    }
  }
  const geo = bag.add(new BufferGeometry())
  geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  geo.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  geo.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  geo.setIndex(idx)
  const m = new Mesh(geo, bag.add(new MeshBasicMaterial({ map: haloMap(), vertexColors: true, transparent: true, blending: AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4 })))
  m.renderOrder = 3
  return m
}
