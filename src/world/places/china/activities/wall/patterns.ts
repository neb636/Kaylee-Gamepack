// The lantern route from tower to tower. Each row is one landing, three lanes across.
// B go round, T spring drum, K chop, J low basket/barrel/bricks, D tea chests, C cart ramp,
// M moving ox cart, R roll. Dots are open paving.
import { clamp, lerp, smooth } from '../../../../../sdk/math'
import { CLEAR_AFTER, CLEAR_BEFORE, LANES, type Course } from './course'

export type Cell = '.' | 'B' | 'J' | 'R' | 'C' | 'M' | 'T' | 'D' | 'K'
export type Teach = 'jump' | 'roll' | 'double' | 'chop'

// A beat is close to one second at the start. Linked flights use distance along the path, so the
// same route still works uphill, after a bump and with the speed slider turned down.
export const BEAT = 11.5
export const DRUM_TOP = 0.55
export const STRIKE_Y = 0.58
export const CART = { length: 6.5, ramp: 2.2, roof: 1.2 }
export const TEACH_AT: Record<number, Teach> = { 3: 'chop', 4: 'jump', 6: 'double', 7: 'roll' }

interface Route {
  open: string
  /** Choose a variation on each run. A whole sequence mirrors together, preserving the jumps. */
  runs: string[]
}

const ROUTES: Record<number, Route> = {
  1: { open: '.B. ..B .T.', runs: ['B.. .B. T.. .T.', '..B .B. .T. T..', '.B. T.. .T. ..B'] },
  // Free bounce, second landing straight ahead, then steer in the air. A miss lands on empty paving.
  2: { open: 'TTT .T. T.. .T.', runs: ['.T. ..T .T. T..', 'T.T .T. .T. ..T', '.T. .T. T.. T..'] },
  // A single chop carries all the way to the skin. Then pick a side and cut back in.
  3: { open: 'KKK .T. T.T .K. .T.', runs: ['.K. T.. .T.', '.T. .K. ..T', 'T.T .T. .K.'] },
  4: { open: 'JJJ .T. .J. T..', runs: ['.K. ..T .J. .K.', 'J.B .T. ..K .T.', 'T.. .J. ..T .J.'] },
  // Only the far side of the kite flight is available here.
  5: { open: '.T. K.J .T. .J.', runs: ['.C.', 'T.T'] },
  6: { open: 'DDD .T. .D. T..', runs: ['.C. T.T .D. .T.', '.C. J.K .T. .D.', '.C. T.. .D. .T.'] },
  7: { open: 'RRR M.T .K. T..', runs: ['R.J .T. ..K .T.', '.R. K.T .J. .T.', 'J.R .T. .D. ..T'] },
  8: { open: '.T. K.J .T. .D. ..T', runs: ['.R. T.. .K. .T.', 'T.M .D. .T. K.J', '.K. .T. J.K .T.'] },
  9: { open: 'J.R .T. T.K .D. .T.', runs: ['.K. T.T .K. .T.', '.T. K.J .T. .K.', 'T.T .K. .T. .D.'] },
}

/** The height to aim for when sailing into the next row. */
export function landingY(c: Cell) {
  if (c === 'T') return DRUM_TOP
  if (c === 'K') return STRIKE_Y
  if (c === 'J') return 0.62
  if (c === 'D') return 1.5
  return 0
}

/** One parabola for the physical jump and the paper lanterns marking it. */
export function arcY(from: number, to: number, height: number, u: number) {
  return lerp(from, to, u) + 4 * u * (1 - u) * height
}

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
  /** Landing at the next row of this sequence. She steers across to it in the air. */
  link?: { s: number; y: number }
  /** First encounter with a new move. */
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
  /** The tower the stretch runs to (1-9). */
  tower: number
  /** 0..2 how much the run has eased off after bumps. */
  ease: number
  /** Top speed here (m/s) and the lane change time (s), for the check. */
  speed: number
  laneT: number
  /** Leave out obstacles over this range of s (the kite's flight). */
  skip?: [number, number]
  /** Teach this move with the first pattern. */
  teach?: Teach
  easeDensity: number
  heights: { drum: number; chop: number; stomp: number }
}

export function generateStretch(course: Course, seed: number, o: StretchOpts): Stretch {
  const rnd = rand32(seed * 7919 + o.tower * 131)
  const a = course.towers[o.tower - 1].sOut + CLEAR_AFTER
  const b = course.towers[o.tower].sIn - CLEAR_BEFORE
  const route = ROUTES[o.tower]
  const variation = route.runs[Math.floor(rnd() * route.runs.length)]
  const phrases = [route.open, variation]
  const things: Thing[] = []
  const patterns: string[] = []
  let s = Math.max(a + 4, o.skip ? o.skip[1] + 5 : 0)
  for (const phrase of phrases) {
    const flip = rnd() < 0.5
    let prev: Thing[] = []
    const used: string[] = []
    for (const spec of phrase.split(' ')) {
      if (s > b - 1) break
      const teach = !things.length ? o.teach : undefined
      let row = flip ? [...spec].reverse().join('') : spec
      // Keep the same invitation on stairs without balancing a cart on the steps.
      if (/[CM]/.test(row) && [s, s + CART.length].some((d) => Math.abs(course.at(d).grade) > 0.08)) row = row.replace('C', 'T').replace('M', 'B')
      if (!teach && o.ease && rnd() < o.ease * o.easeDensity) row = row.replace(/[BMRDJK]/g, '.')
      const now: Thing[] = []
      const look = Math.floor(rnd() * 1000)
      for (let lane = 0; lane < 3; lane++) {
        const kind = row[lane] as Cell
        if (kind !== '.') now.push({ kind, s, lane, look: look + lane * 7, from: phrase, teach })
      }
      // At most one lane change per flight. A fork's two landings are within a hand span in height.
      for (const pad of prev) {
        if (!landingY(pad.kind)) continue
        const to = now.find((t) => t.lane === pad.lane && landingY(t.kind)) ??
          now.find((t) => Math.abs(t.lane - pad.lane) === 1 && landingY(t.kind))
        if (to) pad.link = { s, y: landingY(to.kind) }
      }
      things.push(...now)
      used.push(row)
      prev = now
      s += BEAT
    }
    if (used.length) patterns.push(used.join(' '))
    // The tea cart sits down in the level saddle beyond the chests.
    s += o.tower === 6 ? 17 : 8
  }
  // If there is room before the beacon, give her one last spring into the tower lights.
  if (s <= b - 2 && o.tower !== 5) {
    const lane = things[things.length - 1]?.lane ?? 1
    const last = Math.min(b - 2, s + 3)
    things.push({ kind: 'T', lane, s: last, look: 0, from: 'beacon' })
    patterns.push('beacon')
  }
  // A clear path is always preferable to a dead end, even at extreme feel lab settings.
  if (!check(things, o.speed, o.laneT)) things.length = 0
  return { tower: o.tower, things, lanterns: lanternPath(things, a, b, o), patterns }
}

/** The rows of a list of things, in order: where, and what's in each lane. */
function rowsOf(things: Thing[]): { s: number; cells: Cell[] }[] {
  const rows = new Map<number, Cell[]>()
  for (const t of things) {
    const key = t.s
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

interface Waypoint {
  s: number
  lane: number
  cell: Cell
}

/** Pick a continuous route, preferring a playable pad to an empty lane. Both options at a
 *  fork work. When the chain ends, the lights settle back to the ground. */
function lanternPath(things: Thing[], a: number, b: number, o: StretchOpts): LanternSpot[] {
  let lane = 1
  const plan: Waypoint[] = []
  for (const { s, cells } of rowsOf(things)) {
    const options = [0, 1, 2].filter((i) => passable(cells[i]))
    const score = (i: number) => Math.abs(lane - i) + (cells[i] === '.' ? 3 : 0)
    lane = options.sort((i, j) => score(i) - score(j))[0]
    plan.push({ s, lane, cell: cells[lane] })
  }
  const out: LanternSpot[] = []
  let i = 0
  for (let s = a - CLEAR_AFTER + 6; s < b + CLEAR_BEFORE - 6; s += 2.05) {
    if (o.skip && s > o.skip[0] && s < o.skip[1]) continue
    while (i < plan.length && s > plan[i].s) i++
    const prev: Waypoint | undefined = plan[i - 1]
    const next: Waypoint | undefined = plan[i]
    const start = prev ? LANES[prev.lane] : 0
    const end = next ? LANES[next.lane] : start
    const d = prev ? s - prev.s : Infinity
    const left = next ? next.s - s : Infinity
    const joined = prev && next && next.s - prev.s <= BEAT + 0.1
    const travel = smooth(joined ? (d - 1) / (BEAT - 2) : (16 - left) / 11)
    const lat = lerp(start, end, travel)
    let up = 0.56
    if (prev && landingY(prev.cell) && d < BEAT) {
      const high = prev.cell === 'T' ? o.heights.drum : prev.cell === 'K' ? o.heights.chop : o.heights.stomp
      up += arcY(landingY(prev.cell), joined ? landingY(next.cell) : 0, high, d / BEAT)
    } else if (prev?.cell === 'C' && d < CART.length + 3) {
      up += CART.roof * clamp(d / CART.ramp) * (1 - smooth((d - CART.length) / 3))
    } else if (next?.cell === 'D' || next?.cell === 'J') {
      up += (next.cell === 'D' ? 1.9 : 1.1) * smooth(1 - left / 5)
    } else if ((next?.cell === 'R' && left < 2) || (prev?.cell === 'R' && d < 1)) up = 0.28
    // Keep the target on a gate and the skin of a drum clear.
    if ((next?.cell === 'K' && left < 2) || (prev?.cell === 'K' && d < 1)) continue
    if (next?.cell === 'T' && left < 0.85) continue
    out.push({ s, lat, up })
    // A fork fans out from the same takeoff. Both paths have a payoff.
    if (joined && landingY(prev.cell) && travel > 0.27 && left > 1.5) {
      const fork = things.find((th) => th.s === next.s && th.lane !== next.lane && landingY(th.kind))
      if (fork) out.push({ s, lat: lerp(start, LANES[fork.lane], travel), up })
    }
  }
  return out
}
