// What's on the wall between two towers, Subway Surfers style: short hand-made patterns of obstacles in the three
// lanes, picked at random (seeded) and strung together, harder as each leg goes on. Pure numbers, no three.js.
//
// A pattern is rows of three cells (left, middle, right), each row some meters after the pattern's start:
//   .  free
//   B  a tall thing (a drum on its stand, a stack of orange baskets, a sleeping lion-dance head): change lanes
//   J  a low thing (a basket of oranges, a barrel, a pile of bricks): jump it (or change lanes)
//   R  a banner or a string of lanterns across at his head: roll under it (or change lanes)
//   C  a hay cart with a ramp at the near end: run up it and along its roof (or change lanes)
//   M  an ox pulling a cart, plodding the same way: change lanes
// Leg 1 has only tall things (lanes), leg 2 adds low things and carts (jumps), leg 3 adds banners and oxen (rolls).
// The first jump and the first roll are taught by a row with no way round (JJJ, RRR) and a second of slow motion.
//
// Every stretch is checked before it's used: there must be a way through at top speed with only one move between two
// rows (and at least two lanes open in the easier ones), so she never meets a wall she can't pass. The lantern lines
// follow that way through, quietly showing it.
import { CLEAR_AFTER, CLEAR_BEFORE, LANES, type Course } from './course'

export type Cell = '.' | 'B' | 'J' | 'R' | 'C' | 'M'
export type Teach = 'jump' | 'roll'

interface Pattern {
  id: string
  /** The legs it can turn up in, and how hard it is (0 easy .. 3). */
  legs: number[]
  diff: number
  rows: [ds: number, cells: string][]
  teach?: Teach
}

const PATTERNS: Pattern[] = [
  // Leg 1: lanes.
  { id: 'one', legs: [1, 2, 3], diff: 0, rows: [[0, 'B..']] },
  { id: 'mid', legs: [1, 2, 3], diff: 0, rows: [[0, '.B.']] },
  { id: 'two', legs: [1, 2, 3], diff: 1, rows: [[0, 'BB.']] },
  { id: 'gate', legs: [1, 2, 3], diff: 1, rows: [[0, 'B.B']] },
  { id: 'zig', legs: [1, 2, 3], diff: 2, rows: [[0, 'BB.'], [14, '.BB']] },
  { id: 'pair', legs: [1, 2, 3], diff: 2, rows: [[0, '.B.'], [12, 'B.B']] },
  { id: 'slalom', legs: [1, 2], diff: 2, rows: [[0, 'B..'], [11, '.B.'], [22, '..B']] },
  { id: 'weave3', legs: [1, 2, 3], diff: 3, rows: [[0, 'BB.'], [13, '.BB'], [26, 'BB.']] },
  // Leg 2: jumps and carts.
  { id: 'hop', legs: [2], diff: 0, rows: [[0, 'JJJ']], teach: 'jump' },
  { id: 'hops', legs: [2, 3], diff: 0, rows: [[0, 'J.J']] },
  { id: 'hopOrDodge', legs: [2, 3], diff: 1, rows: [[0, 'JB.']] },
  { id: 'barrels', legs: [2, 3], diff: 1, rows: [[0, 'J.J'], [12, '.J.']] },
  { id: 'cart', legs: [2, 3], diff: 1, rows: [[0, 'C..']] },
  { id: 'cartMid', legs: [2, 3], diff: 1, rows: [[0, '.C.']] },
  { id: 'carts', legs: [2, 3], diff: 2, rows: [[0, 'CBC']] },
  { id: 'jumpWall', legs: [2, 3], diff: 2, rows: [[0, 'BJ.'], [13, '.JB']] },
  { id: 'cartHop', legs: [2, 3], diff: 3, rows: [[0, 'C.B'], [12, '.JB'], [24, 'BJ.']] },
  // Leg 3: rolls and oxen.
  { id: 'duck', legs: [3], diff: 0, rows: [[0, 'RRR']], teach: 'roll' },
  { id: 'ducks', legs: [3], diff: 0, rows: [[0, 'R.R']] },
  { id: 'duckOrDodge', legs: [3], diff: 1, rows: [[0, 'RB.']] },
  { id: 'ox', legs: [3], diff: 1, rows: [[0, 'M..']] },
  { id: 'mixed', legs: [3], diff: 2, rows: [[0, 'JR.'], [12, '.RJ']] },
  { id: 'oxCart', legs: [3], diff: 2, rows: [[0, 'M.C']] },
  { id: 'gauntlet', legs: [3], diff: 3, rows: [[0, 'BRJ'], [13, 'JBR']] },
]

/** One thing on the wall. */
export interface Thing {
  kind: Exclude<Cell, '.'>
  /** Where along the wall (m) and in which lane (0 left .. 2 right). */
  s: number
  lane: number
  /** Which variety it is (the world picks a look from this). */
  look: number
  /** The pattern it came from (for QA). */
  from: string
  /** The row it's in teaches a jump or a roll. */
  teach?: Teach
}

/** A lantern to collect: where along the wall, across it (lat, m) and how high above the walkway (m). */
export interface LanternSpot {
  s: number
  lat: number
  up: number
}

export interface Stretch {
  /** The tower it runs toward. */
  tower: number
  things: Thing[]
  lanterns: LanternSpot[]
  patterns: string[]
}

/** How long a cart is (m, ramp included) and how long its ramp is; how high its roof is (m). */
export const CART = { length: 6.5, ramp: 2.2, roof: 1.2 }
/** Rows of a stretch must be at least this many seconds apart at top speed (a move and a breath). */
const ROW_GAP_S = 0.9

/** A seeded random 0..1 (mulberry32; the engine's noise.ts has the same, kept here so this file stays three-free). */
function rand32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface StretchOpts {
  /** The tower the stretch runs to (1-9), and its leg (1-3). */
  tower: number
  leg: number
  /** 0..1 how far through the leg (harder later). */
  through: number
  /** 0..2 how much the run has eased off after bumps. */
  ease: number
  /** Top speed here (m/s) and the lane change time (s), for the check. */
  speed: number
  laneT: number
  /** Leave out obstacles over this range of s (the kite's flight). */
  skip?: [number, number]
  /** Teach this move with the first pattern. */
  teach?: Teach
}

/** Fills the wall between two towers. */
export function generateStretch(course: Course, seed: number, o: StretchOpts): Stretch {
  const from = course.towers[o.tower - 1]
  const to = course.towers[o.tower]
  const a = from.sOut + CLEAR_AFTER
  const b = to.sIn - CLEAR_BEFORE
  for (let attempt = 0; attempt < 12; attempt++) {
    const st = tryStretch(course, seed * 7919 + o.tower * 131 + attempt * 17, o, a, b)
    if (st && check(st.things, o.speed, o.laneT)) {
      st.lanterns = lanternPath(st.things, a, b, o, seed + o.tower)
      return st
    }
  }
  // (Never happens with this library, but a clear stretch beats a stuck one.)
  return { tower: o.tower, things: [], lanterns: lanternPath([], a, b, o, seed), patterns: ['clear'] }
}

function tryStretch(course: Course, seed: number, o: StretchOpts, a: number, b: number): Stretch | null {
  const rnd = rand32(seed)
  const things: Thing[] = []
  const used: string[] = []
  const maxDiff = Math.max(0, Math.min(3, Math.round(o.through * 3 + (o.leg - 1) * 0.6)) - o.ease)
  // Early in a leg, or once it has eased off, every row leaves at least two lanes open: a real choice, no squeeze.
  const roomy = o.through < 0.4 || o.ease >= 1
  const pool = PATTERNS.filter((p) => p.legs.includes(o.leg) && !p.teach && p.diff <= maxDiff && (!roomy || p.rows.every(([, c]) => /\..*\./.test(c))))
  let s = a + 4
  let first = true
  while (s < b - 4) {
    if (o.skip && s > o.skip[0] - 10 && s < o.skip[1]) {
      s = o.skip[1] + 6
      continue
    }
    // Fewer things when it has eased off: a gap instead of a pattern now and then.
    if (!first && rnd() < o.ease * 0.25) {
      s += 14
      continue
    }
    let p: Pattern
    if (first && o.teach) p = PATTERNS.find((q) => q.teach === o.teach)!
    else {
      // Weighted toward the harder ones the further into the leg.
      const w = pool.map((q) => 1 + q.diff * o.through * 1.5)
      let r = rnd() * w.reduce((x, y) => x + y, 0)
      p = pool[0]
      for (let i = 0; i < pool.length; i++) if ((r -= w[i]) <= 0) {
        p = pool[i]
        break
      }
    }
    const len = p.rows[p.rows.length - 1][0]
    if (s + len > b - 2) break
    // Carts and oxen only where the wall is fairly flat (not on the stairs).
    const flatOk = p.rows.every(([ds, cells]) => !/[CM]/.test(cells) || (Math.abs(course.at(s + ds).grade) < 0.08 && Math.abs(course.at(s + ds + CART.length).grade) < 0.08))
    if (!flatOk) {
      s += 6
      continue
    }
    const flip = rnd() < 0.5
    const look = Math.floor(rnd() * 1000)
    for (const [ds, cells] of p.rows) {
      const row = flip ? [...cells].reverse().join('') : cells
      for (let lane = 0; lane < 3; lane++) {
        const c = row[lane] as Cell
        if (c !== '.') things.push({ kind: c, s: s + ds, lane, look: look + lane * 7 + ds, from: p.id, teach: p.teach })
      }
    }
    used.push(p.id + (flip ? '~' : ''))
    first = false
    // The gap to the next pattern: a breath, longer in the easy parts.
    s += len + (o.speed * ROW_GAP_S + 4) + rnd() * 10 * (1 - o.through * 0.5) + (p.rows.some(([, c]) => c.includes('C')) ? CART.length : 0)
  }
  return { tower: o.tower, things, lanterns: [], patterns: used }
}

/** The rows of a list of things, in order: where, and what's in each lane. */
function rowsOf(things: Thing[]): { s: number; cells: Cell[] }[] {
  const rows = new Map<number, Cell[]>()
  for (const t of things) {
    const key = Math.round(t.s * 10) / 10
    const r = rows.get(key) ?? ['.', '.', '.']
    r[t.lane] = t.kind
    rows.set(key, r)
  }
  return [...rows.entries()].sort((x, y) => x[0] - y[0]).map(([s, cells]) => ({ s, cells }))
}

/** Can a lane get through this cell, and does it need a move to (a jump, a roll, the ramp)? Tall things and oxen: no. */
const passable = (c: Cell) => c === '.' || c === 'J' || c === 'R' || c === 'C'

/** Is there a way through at top speed? From any lane at the start, row by row, moving at most as far as the time
 *  between two rows allows. */
export function check(things: Thing[], speed: number, laneT: number): boolean {
  const rows = rowsOf(things)
  let reach = [true, true, true]
  let lastS = -Infinity
  for (const r of rows) {
    const dt = (r.s - lastS) / speed
    const steps = Math.min(2, Math.floor((dt - 0.12) / laneT))
    const next = [false, false, false]
    for (let j = 0; j < 3; j++) {
      if (!passable(r.cells[j])) continue
      for (let i = 0; i < 3; i++) if (reach[i] && Math.abs(i - j) <= Math.max(0, steps)) next[j] = true
    }
    if (!next.some(Boolean)) return false
    // (A cart's roof is long: from it she can only drop off ahead, so treat its row and the length after it as one.)
    reach = next
    lastS = r.s + (r.cells.includes('C') ? 3 : 0)
  }
  return true
}

/** The lantern lines: along the way through, a lantern every couple of meters, arcing over the low things, low under
 *  the banners, up the ramp and along a cart's roof; weaving from lane to lane on the open stretches. */
function lanternPath(things: Thing[], a: number, b: number, o: StretchOpts, seed: number): LanternSpot[] {
  const rnd = rand32(seed * 31 + 5)
  const rows = rowsOf(things)
  const out: LanternSpot[] = []
  // Pick the way through: for each row, the open lane nearest the last one (preferring the thing to do: a jump over a
  // low thing or a ramp is more fun than going round).
  let lane = 1
  const plan: { s: number; lane: number; cell: Cell }[] = []
  for (const r of rows) {
    const options = [0, 1, 2].filter((j) => passable(r.cells[j]))
    if (!options.length) continue
    const fun = options.filter((j) => r.cells[j] !== '.' && rnd() < 0.6)
    const pick = (fun.length ? fun : options).sort((x, y) => Math.abs(x - lane) - Math.abs(y - lane))[0]
    plan.push({ s: r.s, lane: pick, cell: r.cells[pick] })
    lane = pick
  }
  const spacing = 2.2
  let s = a - CLEAR_AFTER + 6
  let cur = 1
  let pi = 0
  let weave = 0
  while (s < b + CLEAR_BEFORE - 6) {
    if (o.skip && s > o.skip[0] && s < o.skip[1]) {
      s += spacing
      continue
    }
    const next = plan[pi]
    if (next && s > next.s + (next.cell === 'C' ? 6 : 1.5)) {
      cur = next.lane
      pi++
      continue
    }
    // Head for the next row's lane in good time; on open wall, weave now and then.
    let want = cur
    if (next && next.s - s < 16) want = next.lane
    else if (!next || next.s - s > 30) {
      weave -= spacing
      if (weave <= 0) {
        cur = Math.max(0, Math.min(2, cur + (rnd() < 0.5 ? -1 : 1)))
        weave = 18 + rnd() * 16
      }
      want = cur
    }
    let up = 0.55
    if (next && next.lane === want) {
      const d = s - next.s
      if (next.cell === 'J' && Math.abs(d) < 3.2) up = 0.55 + 1.15 * Math.cos((d / 3.2) * (Math.PI / 2))
      else if (next.cell === 'R' && Math.abs(d) < 1.6) up = 0.3
      else if (next.cell === 'C' && d > -0.5 && d < 6.5) up = 0.55 + (d < 2.2 ? (Math.max(0, d) / 2.2) * 1.2 : 1.2)
    }
    out.push({ s, lat: LANES[want], up })
    s += spacing
  }
  // (No lantern inside a tall thing: drop any that land on one.)
  return out.filter((l) => !things.some((t) => (t.kind === 'B' || t.kind === 'M') && Math.abs(t.s - l.s) < 1.4 && Math.abs(LANES[t.lane] - l.lat) < 0.5))
}
