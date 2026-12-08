// The watchtowers (like Jinshanling's): square brick towers on stone bases, two storeys with arched windows, a stone
// cornice under each, a crenellated roof deck, and on it a bronze beacon brazier (the fire he lights). The summit's
// tower has a little pavilion on its roof, with a red lantern hanging under its curved eaves. No temples here: these
// are watchtowers only.
//
// He runs THROUGH each tower: an arched gateway at each end, a vaulted hall between them that follows the course's turn
// (it turns only inside the towers), wide and high enough for him, the lanes and the chase camera. The hall has no ink
// line (the camera goes in there). A tower's windows, the niches in its hall and its brazier glow when it is lit.
import { Vector3 } from 'three'
import { INDOOR_SUN, K, type Halos } from './brick'
import { frameBox, type GlowBuild, type MeshBuild, type V3 } from './build'
import { COPING, STONE, type Gap, type Sectors, type WallLine } from './wallGeo'

const TOWER = '#C9B394'
const HALL = '#BCA585'
const BRONZE = '#A9744C'
const DOOR = '#4E3E3A'
/** Half its width and the hall's: wide and high enough for the lanes and the camera. */
const W = 5.6
const HW = 2.85
const SPRING = 3.0
const CROWN = 4.85
/** Heights above its floor: the first storey's top, the cornices, the second storey, the roof deck. */
const H1 = 5.4
const DECK = 9.55
/** A window's dark (unlit) color and its lit middle and edge. */
const WIN_DARK = '#4A3A40'
const WIN_MID = '#FFF0B8'
const WIN_EDGE = '#FFB347'
/** How far the flat things on a face stand out from it (m): far enough that the depth buffer keeps them in front out to
 *  where their sector is drawn (the full towers to 380 m, the simple ones out into the haze). Any less and they shimmer
 *  and break up as the camera moves. The windows' glow also has a depth bias (brick.ts). */
const PROUD = { arch: 0.08, frame: 0.06, window: 0.07, lodDoor: 0.4 }
/** How far under the floor the gateways' holes go (m). */
const UNDER_FLOOR = 0.6

export interface TowerSpec {
  /** Which tower (its glow lights with it; -1 for the scenery towers past the course's ends). */
  i: number
  sIn: number
  sOut: number
  /** Its floor (m). */
  y: number
  /** A hall he runs through (the course's towers), or solid with a dark door (scenery). */
  hall: boolean
  summit: boolean
  /** When the summit's wave reaches it (0..1). */
  wave: number
}

export interface TowerOut {
  /** The top of the brazier, where its fire sits. */
  beacon: Vector3
  /** A spot on its roof deck beside the brazier, on the camera's side. */
  roof: Vector3
  gap: Gap
  /** Its middle (floor), for QA. */
  at: Vector3
}

export function buildTower(line: WallLine, sectors: Sectors, glow: GlowBuild, halos: Halos, t: TowerSpec): TowerOut {
  const ground = line.ground
  const A = line.pt(t.sIn, 0, 0)
  const B = line.pt(t.sOut, 0, 0)
  const len = Math.hypot(B[0] - A[0], B[2] - A[2])
  const f: V3 = [(B[0] - A[0]) / len, 0, (B[2] - A[2]) / len]
  const r: V3 = [-f[2], 0, f[0]]
  const nf: V3 = [-f[0], 0, -f[2]]
  const nr: V3 = [-r[0], 0, -r[2]]
  const D = len / 2
  const O: V3 = [(A[0] + B[0]) / 2, t.y, (A[2] + B[2]) / 2]
  const L = (a: number, b: number, c: number): V3 => [O[0] + r[0] * a + f[0] * c, t.y + b, O[2] + r[2] * a + f[2] * c]
  const across = (p: V3) => (p[0] - O[0]) * r[0] + (p[2] - O[2]) * r[2]
  const along = (p: V3) => (p[0] - O[0]) * f[0] + (p[2] - O[2]) * f[2]
  const sec = sectors.at((t.sIn + t.sOut) / 2)
  const out = sec.out
  const split = t.y + 0.6
  // How deep its base goes: under the ground at its corners.
  let low = Infinity
  for (const [a, c] of [[-W, -D], [W, -D], [-W, D], [W, D], [0, -D - 6], [0, D + 6], [-W - 4, 0], [W + 4, 0]]) {
    const p = L(a, 0, c)
    low = Math.min(low, ground.at(p[0], p[2]))
  }
  const BOT = Math.min(low - t.y - 4, -8)

  // ---- The hall: its profile (lat, up), from the right gutter up the right wall, over the vault, down the left ----
  const prof: [number, number][] = [[2.7, 0], [HW, 0], [HW, SPRING]]
  for (let k = 1; k < 12; k++) {
    const th = (k / 12) * Math.PI
    prof.push([HW * Math.cos(th), SPRING + (CROWN - SPRING) * Math.sin(th)])
  }
  prof.push([-HW, SPRING], [-HW, 0], [-2.7, 0])
  // Where each point of the profile meets the tower's two faces (s), so the hall ends exactly on them.
  const onPlane = (lat: number, up: number, P: V3, s0: number) => {
    let s = s0
    for (let k = 0; k < 4; k++) {
      const p = line.pt(s, lat, up)
      const q = line.pt(s + 0.01, lat, up)
      const g = (p[0] - P[0]) * f[0] + (p[2] - P[2]) * f[2]
      const dg = ((q[0] - p[0]) * f[0] + (q[2] - p[2]) * f[2]) / 0.01
      s -= g / dg
    }
    return s
  }
  const sIn = prof.map(([lat, up]) => onPlane(lat, up, A, t.sIn))
  const sOut = prof.map(([lat, up]) => onPlane(lat, up, B, t.sOut))
  const gap: Gap = { from: { [-1]: onPlane(-2.97, 0.5, A, t.sIn), 1: onPlane(2.97, 0.5, A, t.sIn) }, to: { [-1]: onPlane(-2.97, 0.5, B, t.sOut), 1: onPlane(2.97, 0.5, B, t.sOut) } }
  // The hole in each face: the profile as it meets the face (without the gutters).
  const hole = (ss: number[]) => prof.slice(1, -1).map(([lat, up], j) => [across(line.pt(ss[j + 1], lat, up)), up] as [number, number])
  const holeIn = hole(sIn)
  const holeOut = hole(sOut)
  // (The hole cut in the face goes on down under the floor: if its foot were level with the floor, the far face, seen
  // from behind through the hall, would draw its ink line along that edge and it showed as a dark crack across the
  // floor at the far gateway. Under the floor its edge is hidden.)
  const cut = (h: [number, number][]) => h.map(([a, b]) => [a, b <= 1e-3 ? -UNDER_FLOOR : b] as [number, number])

  // ---- The shell: the first storey on its stone base, the two faces with their gateways ----
  const uvF = (p: V3): [number, number] => [across(p), p[1]]
  const uvS = (p: V3): [number, number] => [along(p), p[1]]
  const rect: [number, number][] = [[-W, BOT], [W, BOT], [W, H1], [-W, H1]]
  if (t.hall) {
    out.shape(rect, [cut(holeIn)], (a, b) => L(a, b, -D), TOWER, K.brick, uvF, split, nf)
    out.shape(rect, [cut(holeOut)], (a, b) => L(a, b, D), TOWER, K.brick, uvF, split, f)
  } else {
    out.quad(L(-W, BOT, -D), L(W, BOT, -D), L(W, H1, -D), L(-W, H1, -D), TOWER, K.brick, uvF, split, nf)
    out.quad(L(-W, BOT, D), L(W, BOT, D), L(W, H1, D), L(-W, H1, D), TOWER, K.brick, uvF, split, f)
  }
  out.quad(L(W, BOT, -D), L(W, BOT, D), L(W, H1, D), L(W, H1, -D), TOWER, K.brick, uvS, split, r)
  out.quad(L(-W, BOT, -D), L(-W, BOT, D), L(-W, H1, D), L(-W, H1, -D), TOWER, K.brick, uvS, split, nr)
  // The arch stones round each gateway (or a dark door on a scenery tower).
  for (const [c, dir, h] of [[-D, nf, holeIn], [D, f, holeOut]] as [number, V3, [number, number][]][]) {
    const off = c < 0 ? -PROUD.arch : PROUD.arch
    if (t.hall) archBand(out, h, 0.42, (a, b) => L(a, b, c + off), dir)
    else {
      const y0 = line.y(c < 0 ? t.sIn : t.sOut) - t.y
      const door: V3[] = [L(2.4, y0, c + off), L(2.4, y0 + 2.8, c + off)]
      for (let k = 1; k < 8; k++) door.push(L(2.4 * Math.cos((k / 8) * Math.PI), y0 + 2.8 + 1.5 * Math.sin((k / 8) * Math.PI), c + off))
      door.push(L(-2.4, y0 + 2.8, c + off), L(-2.4, y0, c + off))
      sec.plain.poly(door, DOOR, K.plain, uvF, -1e9, undefined, dir)
    }
  }

  // ---- The hall inside: gutters, walls, the vault (lofted from face to face, following the course's turn) ----
  if (t.hall) {
    const n = Math.max(8, Math.ceil((t.sOut - t.sIn) / 0.5))
    // (The profile's v: up the walls, then round the vault, so its bricks keep their size.)
    const vv: number[] = [0]
    for (let j = 1; j < prof.length; j++) vv.push(vv[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]))
    const P = (k: number, j: number) => {
      const s = sIn[j] + ((sOut[j] - sIn[j]) * k) / n
      return line.pt(s, prof[j][0], prof[j][1])
    }
    for (let k = 0; k < n; k++)
      for (let j = 0; j + 1 < prof.length; j++) {
        const q = [P(k, j), P(k, j + 1), P(k + 1, j + 1), P(k + 1, j)]
        const sm = (sIn[j] + sOut[j]) / 2 + ((sOut[j] - sIn[j]) * (k + 0.5)) / n - (sIn[j] + sOut[j]) / 2
        const axis = line.pt(sIn[j] + sm, 0, 2.2)
        const mid = q.reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4, m[2] + p[2] / 4] as V3, [0, 0, 0] as V3)
        const face: V3 = [axis[0] - mid[0], axis[1] - mid[1], axis[2] - mid[2]]
        const gutter = j === 0 || j === prof.length - 2
        const s0 = sIn[j] + ((sOut[j] - sIn[j]) * k) / n
        const s1 = sIn[j] + ((sOut[j] - sIn[j]) * (k + 1)) / n
        const uvs: [number, number][] = [[s0, t.y + vv[j]], [s0, t.y + vv[j + 1]], [s1, t.y + vv[j + 1]], [s1, t.y + vv[j]]]
        // (Out of the sun in here, but for what bounces in, and in shade where the walls meet the floor.)
        const occ = { up: [prof[j][1], prof[j + 1][1], prof[j + 1][1], prof[j][1]], sun: INDOOR_SUN }
        sec.plain.poly(q, gutter ? STONE : HALL, gutter ? K.plain : K.brick, (p) => uvs[q.indexOf(p)], t.y + 0.55, undefined, face, occ)
      }
    // Niches in the hall's walls that glow when it's lit (two each side, in the straight bits by the gateways).
    for (const side of [-1, 1])
      for (const s of [t.sIn + 2.1, t.sOut - 2.1]) {
        const h = line.heading(s)
        const fw: V3 = [-Math.sin(h), 0, -Math.cos(h)]
        const p0 = line.pt(s, side * (HW - 0.03), 0)
        archWindow(glow, (x, y) => [p0[0] + fw[0] * x, t.y + y, p0[2] + fw[2] * x], 0, 0.85, 0.9, 1.45, t)
      }
  }

  // ---- Cornices, the second storey, the roof deck and its crenellated parapet ----
  frameBox(out, L(0, H1 + 0.2, 0), r, f, [W + 0.22, 0.2, D + 0.22], COPING, K.stone)
  frameBox(out, L(0, 7.5, 0), r, f, [W - 0.12, 1.7, D - 0.12], TOWER, K.brick, -1e9, ['top', 'bottom'])
  frameBox(out, L(0, DECK - 0.18, 0), r, f, [W + 0.14, 0.18, D + 0.14], COPING, K.stone, -1e9, [], K.paving)
  const E = W + 0.1
  const ED = D + 0.1
  const T = 0.42
  frameBox(out, L(0, DECK + 0.3, -ED + T / 2), r, f, [E, 0.3, T / 2], TOWER, K.brick, -1e9, ['bottom'])
  frameBox(out, L(0, DECK + 0.3, ED - T / 2), r, f, [E, 0.3, T / 2], TOWER, K.brick, -1e9, ['bottom'])
  frameBox(out, L(E - T / 2, DECK + 0.3, 0), r, f, [T / 2, 0.3, ED - T], TOWER, K.brick, -1e9, ['bottom'])
  frameBox(out, L(-E + T / 2, DECK + 0.3, 0), r, f, [T / 2, 0.3, ED - T], TOWER, K.brick, -1e9, ['bottom'])
  const merl = (n: number, span: number, at: (x: number) => V3, half: V3) => {
    for (let k = 0; k < n; k++) frameBox(out, at(-span + ((k + 0.5) * 2 * span) / n), r, f, half, TOWER, K.brick, -1e9, ['bottom'])
  }
  const nA = Math.round((2 * E) / 1.45)
  const nC = Math.round((2 * ED - 2 * T) / 1.45)
  merl(nA, E, (x) => L(x, DECK + 0.6 + 0.31, -ED + T / 2), [0.43, 0.31, T / 2])
  merl(nA, E, (x) => L(x, DECK + 0.6 + 0.31, ED - T / 2), [0.43, 0.31, T / 2])
  merl(nC, ED - T, (x) => L(E - T / 2, DECK + 0.6 + 0.31, x), [T / 2, 0.31, 0.43])
  merl(nC, ED - T, (x) => L(-E + T / 2, DECK + 0.6 + 0.31, x), [T / 2, 0.31, 0.43])

  // ---- Windows: two on each side of the first storey, three on every face of the second ----
  const faces: { to: (x: number, y: number, off: number) => V3; n: V3; w: number }[] = [
    { to: (x, y, o) => L(x, y, -(D - 0.12) - o), n: nf, w: W },
    { to: (x, y, o) => L(-x, y, D - 0.12 + o), n: f, w: W },
    { to: (x, y, o) => L(W - 0.12 + o, y, x), n: r, w: D },
    { to: (x, y, o) => L(-(W - 0.12) - o, y, -x), n: nr, w: D },
  ]
  for (const fc of faces) {
    const xs = fc.w > 5 ? [-3.1, 0, 3.1] : [-2.9, 0, 2.9]
    for (const x of xs) {
      archFrame(sec.plain, (a, b) => fc.to(a, b, PROUD.frame), x, 6.45, 1.0, 1.8, fc.n)
      archWindow(glow, (a, b) => fc.to(a, b, PROUD.window), x, 6.45, 1.0, 1.8, t)
    }
  }
  for (const fc of faces.slice(2)) {
    const to = (a: number, b: number, o: number): V3 => {
      const p = fc.to(a, b, o)
      // (The first storey's face is 0.12 further out than the second's.)
      return [p[0] + fc.n[0] * 0.12, p[1], p[2] + fc.n[2] * 0.12]
    }
    for (const x of [-2.6, 2.6]) {
      archFrame(sec.plain, (a, b) => to(a, b, PROUD.frame), x, 1.7, 0.95, 1.6, fc.n)
      archWindow(glow, (a, b) => to(a, b, PROUD.window), x, 1.7, 0.95, 1.6, t)
    }
  }

  // ---- The beacon brazier on the roof (in front of the summit's pavilion) ----
  const bc = t.summit ? -2.4 : 0
  frameBox(out, L(0, DECK + 0.75, bc), r, f, [0.42, 0.75, 0.42], STONE, K.stone, -1e9, ['bottom'])
  const N = 10
  const ring = (rad: number, b: number) => Array.from({ length: N }, (_, k) => L(Math.cos((k / N) * Math.PI * 2) * rad, b, bc + Math.sin((k / N) * Math.PI * 2) * rad))
  const lo = ring(0.4, DECK + 1.48)
  const hi = ring(0.8, DECK + 2.05)
  for (let k = 0; k < N; k++) {
    const k1 = (k + 1) % N
    const m = L(Math.cos(((k + 0.5) / N) * Math.PI * 2), 0, bc + Math.sin(((k + 0.5) / N) * Math.PI * 2))
    const c0 = L(0, 0, bc)
    out.quad(lo[k], lo[k1], hi[k1], hi[k], BRONZE, K.plain, uvF, -1e9, [m[0] - c0[0], -0.4, m[2] - c0[2]])
  }
  const beacon = new Vector3(...L(0, DECK + 2.02, bc))
  // The embers in the bowl (dark until lit), its flame and its glow.
  glow.fan([L(0, DECK + 2.0, bc), ...ring(0.76, DECK + 2.0)], '#3C2C28', ['#FFF3C0', '#FFB347'], t.i, t.wave)
  halos.add(beacon.x, beacon.y - 0.1, beacon.z, 0.85, '#FFB347', t.i, t.wave, 1)
  halos.add(beacon.x, beacon.y + 0.9, beacon.z, t.hall ? 6.5 : 14, '#FFC266', t.i, t.wave, 0)
  const roof = new Vector3(...L(1.55, DECK, bc - 1.5))

  if (t.summit) pavilion(out, glow, L, r, f, t)

  // ---- The same tower simply, for far off: blocks, a dark door each end, the brazier as a block ----
  const lod = sec.lod
  frameBox(lod, L(0, (BOT + H1) / 2, 0), r, f, [W, (H1 - BOT) / 2, D], TOWER, K.plain, -1e9, ['top', 'bottom'])
  for (const [c, dir] of [[-D - PROUD.lodDoor, nf], [D + PROUD.lodDoor, f]] as [number, V3][]) {
    const door: V3[] = [L(HW, 0, c), L(HW, SPRING, c)]
    for (let k = 1; k < 6; k++) door.push(L(HW * Math.cos((k / 6) * Math.PI), SPRING + (CROWN - SPRING) * Math.sin((k / 6) * Math.PI), c))
    door.push(L(-HW, SPRING, c), L(-HW, 0, c))
    lod.poly(door, DOOR, K.plain, uvF, -1e9, undefined, dir)
  }
  frameBox(lod, L(0, H1 + 0.2, 0), r, f, [W + 0.22, 0.2, D + 0.22], COPING, K.plain)
  frameBox(lod, L(0, 7.5, 0), r, f, [W - 0.12, 1.7, D - 0.12], TOWER, K.plain, -1e9, ['top', 'bottom'])
  frameBox(lod, L(0, DECK - 0.18, 0), r, f, [W + 0.14, 0.18, D + 0.14], COPING, K.plain)
  frameBox(lod, L(0, DECK + 0.6, 0), r, f, [E, 0.6, ED], TOWER, K.plain, -1e9, ['bottom'])
  frameBox(lod, L(0, DECK + 1.6, bc), r, f, [0.6, 0.45, 0.6], BRONZE, K.plain, -1e9, ['bottom'])
  if (t.summit) pavilion(lod, null, L, r, f, t)
  return { beacon, roof, gap, at: new Vector3(...L(0, 0, 0)) }
}

/** An arched window `w` wide and `h` tall (its foot at y0, middle at x) glowing with tower t, drawn by `to`. */
function archWindow(glow: GlowBuild, to: (x: number, y: number) => V3, x: number, y0: number, w: number, h: number, t: TowerSpec) {
  const pts = archOutline(x, y0, w, h).map(([a, b]) => to(a, b))
  const lit = [WIN_MID, ...pts.map(() => WIN_EDGE)]
  glow.fan([to(x, y0 + h * 0.42), ...pts], WIN_DARK, lit, t.i, t.wave)
}
/** A stone frame round an arched window. */
function archFrame(m: MeshBuild, to: (x: number, y: number) => V3, x: number, y0: number, w: number, h: number, n: V3) {
  const inner = archOutline(x, y0, w, h)
  const outer = archOutline(x, y0 - 0.12, w + 0.3, h + 0.27)
  const uv = (p: V3): [number, number] => [p[0] + p[2], p[1]]
  for (let k = 0; k + 1 < inner.length; k++) {
    const q = [to(...inner[k]), to(...inner[k + 1]), to(...outer[k + 1]), to(...outer[k])]
    m.poly(q, COPING, K.plain, uv, -1e9, undefined, n)
  }
}
/** An arch's outline: up the right side, round the top, down the left (its foot left open). */
function archOutline(x: number, y0: number, w: number, h: number): [number, number][] {
  const r = w / 2
  const pts: [number, number][] = [[x + r, y0], [x + r, y0 + h - r]]
  for (let k = 1; k < 6; k++) pts.push([x + r * Math.cos((k / 6) * Math.PI), y0 + h - r + r * Math.sin((k / 6) * Math.PI)])
  pts.push([x - r, y0 + h - r], [x - r, y0])
  return pts
}

/** A band of arch stones round a gateway (`hole`, its profile on the face), `wide` m. */
function archBand(m: MeshBuild, hole: [number, number][], wide: number, to: (a: number, b: number) => V3, n: V3) {
  const cy = SPRING
  const outer = hole.map(([a, b]) => {
    if (b <= SPRING + 1e-3) return [a + Math.sign(a) * wide, b] as [number, number]
    // (Round the vault: out along the ellipse's normal.)
    const ry = CROWN - SPRING
    const nx = a / (HW * HW)
    const ny = (b - cy) / (ry * ry)
    const l = Math.hypot(nx, ny)
    return [a + (nx / l) * wide, b + (ny / l) * wide] as [number, number]
  })
  const uv = (p: V3): [number, number] => [p[0] + p[2], p[1]]
  for (let k = 0; k + 1 < hole.length; k++) {
    const q = [to(...hole[k]), to(...hole[k + 1]), to(...outer[k + 1]), to(...outer[k])]
    m.poly(q, COPING, K.stone, uv, -1e9, undefined, n)
  }
}

/** The summit's pavilion: four red columns, a jade beam, a curved hip roof with its corners turned up, and a red lantern
 *  hanging under it. */
function pavilion(out: MeshBuild, glow: GlowBuild | null, L: (a: number, b: number, c: number) => V3, r: V3, f: V3, t: TowerSpec) {
  const cP = 2.4
  const top = DECK + 2.9
  const RED = '#C9584A'
  const JADE = '#4F9A82'
  const GOLD = '#E8B84A'
  const ROOF = '#6E7A98'
  for (const a of [-2.75, 2.75])
    for (const c of [cP - 2.1, cP + 2.1]) {
      const N = 8
      const ring = (b: number) => Array.from({ length: N }, (_, k) => L(a + Math.cos((k / N) * Math.PI * 2) * 0.2, b, c + Math.sin((k / N) * Math.PI * 2) * 0.2))
      const lo = ring(DECK)
      const hi = ring(top)
      for (let k = 0; k < N; k++) {
        const k1 = (k + 1) % N
        const ctr = L(a, 0, c)
        const m = L(a + Math.cos(((k + 0.5) / N) * Math.PI * 2), 0, c + Math.sin(((k + 0.5) / N) * Math.PI * 2))
        out.quad(lo[k], lo[k1], hi[k1], hi[k], RED, K.plain, (p) => [p[0], p[1]], -1e9, [m[0] - ctr[0], 0, m[2] - ctr[2]])
      }
    }
  frameBox(out, L(0, top + 0.18, cP), r, f, [3.0, 0.18, 2.35], JADE, K.plain)
  frameBox(out, L(0, top + 0.42, cP), r, f, [3.2, 0.06, 2.55], GOLD, K.plain)
  // The roof: rings from the eaves up to the ridge, each side's middle lower than its corners (the curve), the eaves'
  // corners turned up.
  const rings: [number, number, number, number][] = [
    [top + 0.5, 4.1, 3.3, 0.6],
    [top + 0.9, 3.3, 2.55, 0.22],
    [top + 1.4, 2.45, 1.8, 0.06],
    [top + 2.0, 1.6, 1.05, 0],
    [top + 2.55, 0.85, 0.35, 0],
  ]
  const ringPts = rings.map(([b, ha, hc, lift]) => {
    const pts: V3[] = []
    for (const [sa, sc, corner] of [[1, 1, 1], [1, 0, 0], [1, -1, 1], [0, -1, 0], [-1, -1, 1], [-1, 0, 0], [-1, 1, 1], [0, 1, 0]] as [number, number, number][])
      pts.push(L(sa * ha, b + corner * lift, cP + sc * hc))
    return pts
  })
  const ctr = L(0, top + 1, cP)
  for (let i = 0; i + 1 < ringPts.length; i++)
    for (let k = 0; k < 8; k++) {
      const k1 = (k + 1) % 8
      const q = [ringPts[i][k], ringPts[i][k1], ringPts[i + 1][k1], ringPts[i + 1][k]]
      const mid = q.reduce((m, p) => [m[0] + p[0] / 4, m[1] + p[1] / 4, m[2] + p[2] / 4] as V3, [0, 0, 0] as V3)
      const dir: V3 = [mid[0] - ctr[0], 0.6, mid[2] - ctr[2]]
      const sideA = Math.abs((mid[0] - ctr[0]) * r[0] + (mid[2] - ctr[2]) * r[2]) / 4.1 > Math.abs((mid[0] - ctr[0]) * f[0] + (mid[2] - ctr[2]) * f[2]) / 3.3
      const uv = (p: V3): [number, number] => [sideA ? (p[0] - ctr[0]) * f[0] + (p[2] - ctr[2]) * f[2] : (p[0] - ctr[0]) * r[0] + (p[2] - ctr[2]) * r[2], p[1]]
      out.poly(q, ROOF, K.tiles, uv, -1e9, undefined, dir)
    }
  // The ridge cap and its ends, and the eaves' underside.
  const last = ringPts[ringPts.length - 1]
  out.poly(last, ROOF, K.plain, (p) => [p[0], p[2]], -1e9, undefined, [0, 1, 0])
  frameBox(out, L(0, top + 2.62, cP), r, f, [1.05, 0.12, 0.14], GOLD, K.plain)
  out.poly(ringPts[0].map((p) => [p[0], top + 0.5, p[2]] as V3), '#8A4A3A', K.plain, (p) => [p[0], p[2]], -1e9, undefined, [0, -1, 0])
  // The lantern: a round red body between two gold caps, glowing with the summit.
  const lc = L(0, top - 0.95, cP)
  const body: V3[] = []
  const lit: string[] = []
  const tri: number[] = []
  const NS = 10
  const NR = 6
  for (let j = 0; j <= NR; j++) {
    const th = (j / NR) * Math.PI
    for (let k = 0; k < NS; k++) {
      const ph = (k / NS) * Math.PI * 2
      body.push([lc[0] + Math.sin(th) * Math.cos(ph) * 0.62, lc[1] + Math.cos(th) * 0.52, lc[2] + Math.sin(th) * Math.sin(ph) * 0.62])
      lit.push(j === 0 || j === NR ? '#FF8A4A' : Math.abs(j - NR / 2) <= 1 ? '#FFE2A0' : '#FF7A45')
    }
  }
  for (let j = 0; j < NR; j++)
    for (let k = 0; k < NS; k++) {
      const a = j * NS + k
      const b = j * NS + ((k + 1) % NS)
      tri.push(a, b, a + NS, b, b + NS, a + NS)
    }
  glow?.tris(body, lit, tri, '#A8403E', t.i, t.wave)
  frameBox(out, [lc[0], lc[1] + 0.55, lc[2]], r, f, [0.26, 0.06, 0.26], GOLD, K.plain)
  frameBox(out, [lc[0], lc[1] - 0.55, lc[2]], r, f, [0.26, 0.06, 0.26], GOLD, K.plain)
  // Its cord, up to the roof's underside. (lc is in the world; `top` is above the tower's floor.)
  const roofY = t.y + top + 0.5
  frameBox(out, [lc[0], (lc[1] + 0.6 + roofY) / 2, lc[2]], r, f, [0.025, (roofY - lc[1] - 0.6) / 2, 0.025], '#5E4A40', K.plain)
}
