// What's on the wall between two towers: short hand-made patterns of obstacles in the three lanes, picked at random
// (seeded) and strung together, harder as each leg goes on. A kung fu run: every kind of thing asks for its own move.
// Pure numbers, no three.js.
//
// A pattern is rows of three cells (left, middle, right), each row some meters after the pattern's start:
//   .  free
//   B  a tall thing (a drum on its stand, a stack of orange baskets, a sleeping lion-dance head): change lanes
//   J  a low thing (a basket of oranges, a barrel, a pile of bricks): jump it (or change lanes)
//   R  a banner or a string of lanterns across at his head: roll under it (or change lanes)
//   C  a hay cart with a ramp at the near end: run up it and along its roof (or change lanes)
//   M  an ox pulling a cart, plodding the same way: change lanes
//   T  a festival drum lying flat: it throws him high (no move needed; a second drum a flight on, a lane over, is there
//      to land on: bounce, swipe across in the air, bounce)
//   D  a stack of two tea chests, too tall for one jump: a second jump in the air clears it (so does a drum's bounce)
//   K  a gate of wooden boards right up the lane: a tap close to it chops it in two (or change lanes)
// Leg 1 is kung fu from the start: tall things (lanes), from the second tower drums to bounce on, and at the third the
// boards (the chop: just a tap). Leg 2 adds low things and carts (jumps), and at its last tower the chests (the second
// jump). Leg 3 adds banners and oxen (rolls); its last two stretches, up to the summit, mix every move.
// Each new move is taught by a row with no way round (KKK, JJJ, DDD, RRR) and a moment of slow motion.
//
// Every stretch is checked before it's used: there must be a way through at top speed with only one move between two
// rows (and at least two lanes open in the easier ones), so she never meets a wall she can't pass. The lantern lines
// follow that way through, quietly showing it.
import { CLEAR_AFTER, CLEAR_BEFORE, LANES, type Course } from './course'

export type Cell = '.' | 'B' | 'J' | 'R' | 'C' | 'M' | 'T' | 'D' | 'K'
export type Teach = 'jump' | 'roll' | 'double' | 'chop'

interface Pattern {
  id: string
  /** The legs it can turn up in, and how hard it is (0 easy .. 3). */
  legs: number[]
  diff: number
  /** The first tower's stretch it can turn up on (after its move was taught). */
  minTower?: number
  rows: [ds: number, cells: string][]
  teach?: Teach
}

/** Drum to drum (m): about the flight a drum gives at the run's middle speed. The world aims each bounce at the next
 *  drum when there is one about this far on, so the hop works at any speed. */
export const DRUM_HOP = 10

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
  // Drums (from the second tower): a bounce for free, then drum to drum across the lanes.
  { id: 'drum', legs: [1, 2, 3], diff: 0, minTower: 2, rows: [[0, '.T.']] },
  { id: 'drumRow', legs: [1, 2, 3], diff: 1, minTower: 2, rows: [[0, 'TTT']] },
  { id: 'drumSide', legs: [1, 2, 3], diff: 0, minTower: 2, rows: [[0, 'T..']] },
  { id: 'drumOver', legs: [1, 2, 3], diff: 1, minTower: 2, rows: [[0, 'T.B'], [DRUM_HOP * 0.5, 'B..']] },
  { id: 'drums2', legs: [1, 2, 3], diff: 1, minTower: 2, rows: [[0, 'T..'], [DRUM_HOP, '.T.']] },
  { id: 'drums3', legs: [1, 2, 3], diff: 2, minTower: 3, rows: [[0, 'T..'], [DRUM_HOP, '.T.'], [DRUM_HOP * 2, '..T']] },
  { id: 'drumZig', legs: [2, 3], diff: 2, minTower: 3, rows: [[0, '.T.'], [DRUM_HOP, 'T.B'], [DRUM_HOP * 2, '.T.']] },
  // Chests (from the sixth tower): the second jump, or a drum's bounce over them.
  { id: 'chests', legs: [2], diff: 0, rows: [[0, 'DDD']], teach: 'double' },
  { id: 'chest', legs: [2, 3], diff: 0, minTower: 6, rows: [[0, '.D.']] },
  { id: 'chestOrHop', legs: [2, 3], diff: 1, minTower: 6, rows: [[0, 'DJ.']] },
  { id: 'chestGate', legs: [2, 3], diff: 2, minTower: 6, rows: [[0, 'BDB']] },
  { id: 'drumChest', legs: [2, 3], diff: 1, minTower: 6, rows: [[0, '.T.'], [DRUM_HOP * 0.5, 'BDB']] },
  // Boards (from the third tower): the chop.
  { id: 'boards', legs: [1], diff: 0, rows: [[0, 'KKK']], teach: 'chop' },
  { id: 'board', legs: [1, 2, 3], diff: 0, minTower: 3, rows: [[0, '.K.']] },
  { id: 'boardSide', legs: [1, 2, 3], diff: 0, minTower: 3, rows: [[0, 'K..']] },
  { id: 'boardWall', legs: [1, 2, 3], diff: 1, minTower: 3, rows: [[0, 'KKK']] },
  { id: 'boardGate', legs: [1, 2, 3], diff: 1, minTower: 3, rows: [[0, 'BKB']] },
  { id: 'boardRow', legs: [2, 3], diff: 1, minTower: 4, rows: [[0, 'K.K'], [13, '.K.']] },
  { id: 'chopHop', legs: [2, 3], diff: 2, minTower: 5, rows: [[0, 'BKB'], [13, 'JJJ']] },
  { id: 'drumBoard', legs: [2, 3], diff: 2, minTower: 4, rows: [[0, '.T.'], [DRUM_HOP + 9, 'KKK']] },
  // Every move in a row (the last stretches).
  { id: 'kungFu', legs: [3], diff: 3, minTower: 8, rows: [[0, 'KBK'], [13, 'RRR'], [26, '.T.'], [26 + DRUM_HOP * 0.5, 'BDB']] },
  { id: 'master', legs: [3], diff: 3, minTower: 8, rows: [[0, 'T.B'], [DRUM_HOP, '.TB'], [DRUM_HOP * 2 + 10, 'KKK']] },
]

/** The moves a stretch can teach, by the tower it runs to. */
export const TEACH_AT: Record<number, Teach> = { 3: 'chop', 4: 'jump', 6: 'double', 7: 'roll' }

/** The stretch (by its tower) that opens with a pattern to meet something new that needs no teaching: a row of drums
 *  right across, so whichever lane she's in, the first drum throws him. */
export const INTRO_AT: Record<number, string> = { 2: 'drumRow' }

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
  /** Or open with this pattern (its id). */
  intro?: string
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
  const pool = PATTERNS.filter((p) => p.legs.includes(o.leg) && !p.teach && p.diff <= maxDiff && (p.minTower ?? 0) <= o.tower && (!roomy || p.rows.every(([, c]) => /\..*\./.test(c))))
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
    const opener = first ? PATTERNS.find((q) => (o.teach ? q.teach === o.teach : q.id === o.intro)) : undefined
    if (opener) p = opener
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

/** Can a lane get through this cell (free, or with its move: a jump, a roll, the ramp, a second jump, a chop; a drum
 *  just throws him)? Tall things and oxen: no. */
const passable = (c: Cell) => c !== 'B' && c !== 'M'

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
    if (next && s > next.s + (next.cell === 'C' ? 6 : next.cell === 'T' ? DRUM_HOP - 0.5 : 1.5)) {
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
    let lat: number = LANES[want]
    if (next && next.lane === want) {
      const d = s - next.s
      if (next.cell === 'J' && Math.abs(d) < 3.2) up = 0.55 + 1.15 * Math.cos((d / 3.2) * (Math.PI / 2))
      else if (next.cell === 'R' && Math.abs(d) < 1.6) up = 0.3
      else if (next.cell === 'C' && d > -0.5 && d < 6.5) up = 0.55 + (d < 2.2 ? (Math.max(0, d) / 2.2) * 1.2 : 1.2)
      else if (next.cell === 'D' && Math.abs(d) < 3.4) up = 0.55 + 1.9 * Math.cos((d / 3.4) * (Math.PI / 2))
      // (A drum: the arc it throws him along.)
      else if (next.cell === 'T' && d > 0.5 && d < DRUM_HOP - 0.5) {
        const u = d / DRUM_HOP
        up = 1 + 2.2 * 4 * u * (1 - u)
        // (Drum to drum: the line crosses to the next drum's lane at the top.)
        const to = plan[pi + 1]
        if (to && to.cell === 'T' && Math.abs(to.s - next.s - DRUM_HOP) < 1.5) lat += (LANES[to.lane] - lat) * u * u * (3 - 2 * u)
      }
    }
    out.push({ s, lat, up })
    s += spacing
  }
  // (No lantern inside a tall thing: drop any that land on one.)
  return out.filter((l) => !things.some((t) => (t.kind === 'B' || t.kind === 'M') && l.up < 2.3 && Math.abs(t.s - l.s) < 1.4 && Math.abs(LANES[t.lane] - l.lat) < 0.5))
}
