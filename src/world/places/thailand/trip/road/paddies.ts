// The rice fields of Pua's valley (build.ts, `look.paddies` on the Nan roads): beside the road, long fields that follow it,
// each a thick stand of rice with its rows running along the road; past those, fields of every shape out to the hills.
// Between them the grassy bunds, with a palm or a field hut here and there. Most are green, young or full grown; a few
// are ripe and gold, a few still flooded, with the seedlings just in.
import { BufferGeometry, Color, Group, Matrix4, Mesh, Quaternion, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { box } from '../../../../engine3d/collisions'
import { instancePlants, type Placed } from '../../../../engine3d/forest'
import { hash, rng } from '../../../../engine3d/noise'
import { surfaces } from '../../../../engine3d/surface'
import type { HeightField, RoadLook } from './build'
import type { Clear } from './forest'
import { riceKind } from './greens'
import { LAND, LandSheet, landToon } from './land'

const GREENS = ['#8FB45A', '#7BA750', '#67964B', '#9DBE62', '#72A052', '#86AD55'].map((c) => new Color(c))
const GOLD = ['#D3B95A', '#C9B758'].map((c) => new Color(c))
const WATER = new Color('#75897A')
/** How far out the fields that follow the road go (meters from its edge), on the left and on the right (past the power
 *  poles), and the bund left between two. */
const NEAR = { 1: 4.4, [-1]: 7.6 } as Record<number, number>
const DEEP = 11
const BANDS = 2
const BUND = 1
/** Where the fields of every shape begin (meters from the road's middle). */
const WIDE = 32

const K = surfaces({ '#9A7452': ['wood'], '#B58A5E': ['wood'], '#D2B06A': ['straw'], '#C09C58': ['straw'] })

export interface Paddies {
  root: Group
  /** Corners on the bunds, away from the road: where a palm may stand. */
  bunds: [number, number][]
}

export function buildPaddies(field: HeightField, look: RoadLook, clears: Clear[], bag: Bag): Paddies {
  const { road } = field
  const half = road.half
  const root = new Group()
  const bunds: [number, number][] = []
  const sheet = new LandSheet()
  const plants: Placed[] = []
  const rand = rng(look.seed * 41 + 9)
  const c = new Color()
  const side = new Color()
  const free = (x: number, z: number, r: number) =>
    !clears.some((k) => (k.across ? Math.abs((x - k.x) * k.across.tx + (z - k.z) * k.across.tz) < k.across.w + r : Math.hypot(x - k.x, z - k.z) < k.r + r))

  /** What a field is today: how tall its rice stands, and its color. */
  const crop = (k: number, j: number) => {
    if (k < 0.16) return { kind: LAND.flooded, tall: 0, color: WATER }
    if (k < 0.3) return { kind: LAND.rice, tall: 0.5, color: GOLD[Math.floor(j * GOLD.length)] }
    return { kind: LAND.rice, tall: 0.34 + j * 0.16, color: GREENS[Math.floor(j * 97) % GREENS.length] }
  }
  /** One field: a grid of points (`at(i, j)`, i across the rows, j along them), its top and the rice's cut edge. */
  const lay = (n: number, m: number, at: (i: number, j: number) => [number, number], uv: (i: number, j: number) => [number, number], f: ReturnType<typeof crop>) => {
    const top: number[][] = []
    c.copy(f.color)
    side.copy(f.color).multiplyScalar(0.52)
    for (let i = 0; i <= n; i++) {
      top.push([])
      for (let j = 0; j <= m; j++) {
        const [x, z] = at(i, j)
        const [u, v] = uv(i, j)
        top[i].push(sheet.corner(x, field.at(x, z) + 0.07 + f.tall, z, c, f.kind, u, v))
      }
    }
    const up = facesUp(at(0, 0), at(1, 0), at(0, 1))
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        if (up) sheet.quad(top[i][j], top[i][j + 1], top[i + 1][j], top[i + 1][j + 1])
        else sheet.quad(top[i][j], top[i + 1][j], top[i][j + 1], top[i + 1][j + 1])
      }
    if (!f.tall) return
    // Round the edge: the stalks, dark at the foot.
    const ring: [number, number][] = []
    for (let i = 0; i < n; i++) ring.push([i, 0])
    for (let j = 0; j < m; j++) ring.push([n, j])
    for (let i = n; i > 0; i--) ring.push([i, m])
    for (let j = m; j > 0; j--) ring.push([0, j])
    const wall = ring.map(([i, j]) => {
      const [x, z] = at(i, j)
      const y = field.at(x, z)
      return [sheet.corner(x, y + 0.07 + f.tall, z, c, LAND.ground), sheet.corner(x, y - 0.1, z, side, LAND.ground)]
    })
    wall.forEach((w, i) => {
      const e = wall[(i + 1) % wall.length]
      if (up) sheet.quad(w[0], e[0], w[1], e[1])
      else sheet.quad(w[0], w[1], e[0], e[1])
    })
  }

  // ---- Along the road: long fields that bend with it ----
  const q = new Quaternion()
  const Y = new Vector3(0, 1, 0)
  for (const sd of [1, -1])
    for (let b = 0; b < BANDS; b++) {
      const l0 = half + NEAR[sd] + b * (DEEP + BUND)
      const l1 = l0 + DEEP
      let s = 4 + rand() * 4
      while (s < road.length - 14) {
        const len = 17 + rand() * 15
        const s1 = Math.min(road.length - 2, s + len)
        const m = Math.max(2, Math.round((s1 - s) / 4))
        const at = (i: number, j: number): [number, number] => {
          const p = road.spotAt(s + ((s1 - s) * j) / m, sd * (l0 + (DEEP * i) / 3))
          return [p.x, p.z]
        }
        // (None where the bend is so tight the field would fold over, or a neighbor bit of road comes near.)
        let ok = true
        for (let i = 0; i <= 3 && ok; i++)
          for (let j = 0; j <= m && ok; j++) {
            const [x, z] = at(i, j)
            ok = free(x, z, 1.5) && field.dist(x, z) > l0 + (DEEP * i) / 3 - 1.6
          }
        if (ok) {
          const f = crop(rand(), rand())
          const s0 = s
          lay(3, m, at, (i, j) => [l0 + (DEEP * i) / 3, s0 + ((s1 - s0) * j) / m], f)
          // The first field's rice stands up in leaves (seedlings, if it's flooded).
          if (b === 0)
            for (let l = l0 + 0.85; l < l1 - 0.6; l += 1.6)
              for (let k = s + 0.9; k < s1 - 0.7; k += 1.6) {
                const p = road.spotAt(k, sd * l)
                const y = field.at(p.x, p.z)
                const tall = f.tall ? f.tall * 0.62 + 0.42 : 0.42
                q.setFromAxisAngle(Y, p.heading + Math.PI * Math.floor(rand() * 2))
                plants.push({
                  m: new Matrix4().compose(new Vector3(p.x, y + (f.tall ? f.tall * 0.55 : 0), p.z), q, new Vector3(1, tall * (0.92 + rand() * 0.16), 1)),
                  c: (f.tall ? f.color.clone() : GREENS[3].clone()).offsetHSL((rand() - 0.5) * 0.012, 0, (rand() - 0.5) * 0.03),
                })
              }
          if (b) bunds.push(at(3, 0))
        }
        s = s1 + BUND
      }
    }

  // ---- Out to the hills: a grid pulled about, its inner edge pushed back to where the road's own fields end ----
  const C = 15
  const nx = Math.ceil(((field.nx - 1) * field.cell) / C)
  const nz = Math.ceil(((field.nz - 1) * field.cell) / C)
  const corner = (i: number, j: number): [number, number] => {
    let x = field.x0 + i * C + (hash(i, j, look.seed) - 0.5) * C * 0.5
    let z = field.z0 + j * C + (hash(i, j, look.seed + 1) - 0.5) * C * 0.5
    for (let k = 0; k < 4; k++) {
      const d = field.dist(x, z)
      if (d >= WIDE || d < WIDE - 9) break
      const gx = field.dist(x + 2, z) - field.dist(x - 2, z)
      const gz = field.dist(x, z + 2) - field.dist(x, z - 2)
      const g = Math.hypot(gx, gz) || 1
      x += (gx / g) * (WIDE + 0.2 - d)
      z += (gz / g) * (WIDE + 0.2 - d)
    }
    return [x, z]
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const e = [corner(i, j), corner(i + 1, j), corner(i, j + 1), corner(i + 1, j + 1)]
      if (e.some(([x, z]) => field.dist(x, z) < WIDE - 0.6 || !field.paddyAt(field.dist(x, z) + 2))) continue
      const cx = (e[0][0] + e[1][0] + e[2][0] + e[3][0]) / 4
      const cz = (e[0][1] + e[1][1] + e[2][1] + e[3][1]) / 4
      if (e.some(([x, z]) => !free(x, z, 1)) || !free(cx, cz, 5)) continue
      const v = e.map(([x, z]): [number, number] => {
        const l = Math.hypot(cx - x, cz - z) || 1
        return [x + ((cx - x) / l) * 0.8, z + ((cz - z) / l) * 0.8]
      })
      // (Squeezed flat against the road's own fields: leave it grass.)
      const area = Math.abs((v[3][0] - v[0][0]) * (v[2][1] - v[1][1]) - (v[3][1] - v[0][1]) * (v[2][0] - v[1][0])) / 2
      if (area < 45) continue
      const at = (a: number, b: number): [number, number] => {
        const s = a / 3
        const t = b / 3
        return [0, 1].map((k) => (v[0][k] * (1 - s) + v[1][k] * s) * (1 - t) + (v[2][k] * (1 - s) + v[3][k] * s) * t) as [number, number]
      }
      const turn = hash(i, j, look.seed + 5) * 3
      lay(3, 3, at, (a, b) => {
        const [x, z] = at(a, b)
        return [x * Math.cos(turn) - z * Math.sin(turn), x * Math.sin(turn) + z * Math.cos(turn)]
      }, crop(hash(i, j, look.seed + 2), hash(i, j, look.seed + 3)))
      if (hash(i, j, look.seed + 4) < 0.3) bunds.push(e[0])
    }

  if (!sheet.empty) root.add(new Mesh(bag.add(sheet.into(new BufferGeometry())), landToon()))
  root.add(instancePlants(new Map([['rice' as const, plants]]), { rice: riceKind() }, bag))
  root.add(huts(field, clears, rand, bag))
  return { root, bunds }
}

/** The rice steps: every level bit of the terraced hill is a field of its own, young, full grown, ripe or flooded, up to
 *  the grassy banks between one step and the next. Laid on the ground's own grid, so it never shows through. */
export function buildTerraces(field: HeightField, look: RoadLook, clears: Clear[], bag: Bag): Paddies {
  const { nx, nz, cell, h } = field
  const root = new Group()
  const bunds: [number, number][] = []
  const sheet = new LandSheet()
  const step = look.terraces!
  const plants: Placed[] = []
  const q = new Quaternion()
  const Y = new Vector3(0, 1, 0)
  /** How far from the road's middle the rice stands up in leaves. */
  const near = field.road.half + (look.race ?? 0) + 13
  /** Never on the road or the grass beside it. */
  const verge = field.road.half + (look.race ?? 0) + 1.5
  const c = new Color()
  for (let j = 0; j < nz - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const at = [j * nx + i, (j + 1) * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1]
      const y = h[at[0]]
      const x = field.x0 + i * cell
      const z = field.z0 + j * cell
      if (!field.paddyAt(field.d[at[0]] + 3) || at.some((k) => field.d[k] < verge)) continue
      const level = at.every((k) => Math.abs(h[k] - y) < 0.05)
      if (!level) {
        if (hash(i, j, look.seed + 4) < 0.02) bunds.push([x, z])
        continue
      }
      const mid: [number, number] = [x + cell / 2, z + cell / 2]
      if (clears.some((k) => (k.across ? Math.abs((mid[0] - k.x) * k.across.tx + (mid[1] - k.z) * k.across.tz) < k.across.w + 2 : Math.hypot(mid[0] - k.x, mid[1] - k.z) < k.r + 2))) continue
      // (Each step its own field, a new one every so often along the road.)
      const n = Math.round(y / step)
      const part = Math.floor(field.rs[at[0]] / 34)
      const k = hash(n, part, look.seed + 2)
      const pick = hash(n, part, look.seed + 3)
      const kind = k < 0.3 ? LAND.flooded : LAND.rice
      c.copy(k < 0.3 ? WATER : k < 0.42 ? GOLD[Math.floor(pick * GOLD.length)] : GREENS[Math.floor(pick * 97) % GREENS.length])
      const ids = [[x, z], [x, z + cell], [x + cell, z], [x + cell, z + cell]].map(([px, pz]) => sheet.corner(px, y + 0.06, pz, c, kind, px * 0.8 + pz * 0.6, pz * 0.8 - px * 0.6))
      sheet.quad(ids[0], ids[1], ids[2], ids[3])
      if (field.d[at[0]] > near) continue
      for (const [a, b] of [[0.8, 0.8], [2.4, 0.8], [0.8, 2.4], [2.4, 2.4]]) {
        const r = hash(i * 2 + a, j * 2 + b, look.seed + 6)
        q.setFromAxisAngle(Y, 0.64 + (r < 0.5 ? Math.PI : 0))
        plants.push({
          m: new Matrix4().compose(new Vector3(x + a + 0.4, y, z + b + 0.4), q, new Vector3(1.25, (kind === LAND.rice ? 0.62 : 0.4) * (0.9 + r * 0.2), 1.25)),
          c: (kind === LAND.rice ? c.clone() : GREENS[3].clone()).offsetHSL((r - 0.5) * 0.012, 0, (r - 0.5) * 0.04),
        })
      }
    }
  root.add(instancePlants(new Map([['rice' as const, plants]]), { rice: riceKind() }, bag))
  if (!sheet.empty) root.add(new Mesh(bag.add(sheet.into(new BufferGeometry())), landToon()))
  return { root, bunds }
}

/** Is the triangle a-b-c wound so it's seen from above when drawn a, c, b? */
const facesUp = (a: [number, number], b: [number, number], c: [number, number]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0

/** Little thatched huts on stilts out in the fields, where the farmers rest at noon. */
function huts(field: HeightField, clears: Clear[], rand: () => number, bag: Bag) {
  const { P, merge, solid } = K
  const { road } = field
  const root = new Group()
  let n = 0
  for (let s = 45; s < road.length - 40; s += 62 + rand() * 40) {
    const side = n++ % 2 ? -1 : 1
    const p = road.spotAt(s, side * (road.half + NEAR[side] + DEEP + BUND / 2 + 0.6))
    if (field.dist(p.x, p.z) < road.half + 13 || clears.some((c) => !c.across && Math.hypot(p.x - c.x, p.z - c.z) < c.r + 5)) continue
    const y = field.at(p.x, p.z)
    const yaw = p.heading - side * Math.PI / 2 + (rand() - 0.5) * 0.4
    const shape = box('field hut', p.x, p.z, 1.9, 1.5, y - 0.3, y + 3.9, yaw)
    if (!bag.collisions.fits(shape)) continue
    bag.collisions.add(shape)
    const pitch = 0.62
    const g = solid(merge([
      ...[-1.25, 1.25].flatMap((x) => [-0.95, 0.95].map((z) => P.cyl(0.07, 0.08, 3, '#9A7452', { at: [x, 1.4, z] }, 7))),
      P.box(3, 0.12, 2.3, '#B58A5E', { at: [0, 1.05, 0] }),
      ...[-0.9, -0.3, 0.3, 0.9].map((x) => P.box(0.05, 0.02, 2.3, '#9A7452', { at: [x, 1.12, 0] })),
      P.box(2.6, 0.07, 0.07, '#9A7452', { at: [0, 1.7, -0.95] }),
      ...[-1, 1].map((k) => P.box(0.07, 0.07, 1.9, '#9A7452', { at: [k * 1.25, 1.7, 0] })),
      // The thatch: two thick slopes, a second layer over the top half, the ridge.
      ...[-1, 1].flatMap((k) => [
        P.box(3.8, 0.16, 1.95, '#C09C58', { at: [0, 3.02, k * 0.78], rot: [k * pitch, 0, 0] }),
        P.box(3.9, 0.12, 1.15, '#D2B06A', { at: [0, 3.36, k * 0.46], rot: [k * pitch, 0, 0] }),
      ]),
      P.cyl(0.13, 0.13, 3.95, '#C09C58', { at: [0, 3.62, 0], rot: [0, 0, Math.PI / 2] }, 8),
      // The ladder.
      ...[-0.25, 0.25].map((x) => P.box(0.06, 1.35, 0.06, '#9A7452', { at: [x - 0.6, 0.5, 1.4], rot: [-0.35, 0, 0] })),
      ...[0.25, 0.6, 0.95].map((h) => P.box(0.55, 0.05, 0.06, '#B58A5E', { at: [-0.6, h, 1.55 - h * 0.36] })),
    ]), bag, false)
    g.position.set(p.x, y, p.z)
    g.rotation.y = yaw
    root.add(g)
  }
  return root
}
