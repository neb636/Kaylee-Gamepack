// The Great Wall's course: where the wall runs, in meters, as pure math (no three.js), so the world, the wall's
// geometry, the hills, the obstacles and QA all read one source.
//
// Like the real wall at Jinshanling, it runs along a mountain ridge from watchtower to watchtower: straight between two
// towers (seen from above), climbing and dipping through a saddle between them, and turning only inside a tower. That
// isn't just how it looks: on a curve, the lanes 25 m ahead drift a whole lane sideways on screen, and a five-year-old
// must always see which lane a basket is in. Tower 0 is Ye Ye's, where the story starts; towers 1-9 are the ones Hou
// Hou lights, three to a leg; tower 9 is the summit, at the top of steep stairs. The wall carries on past both ends
// (only scenery there).
//
// `s` is meters along the middle of the walkway from the far side of Ye Ye's tower (negative before it), `lat` meters
// to the right of the middle (looking along the wall). Heading `h` (radians): 0 runs toward -z, positive turns toward
// -x, the same as the camera's yaw (engine3d/camera.ts), so a chase shot's yaw is just the heading.

/** The walkway, between the parapets (m), and its three lanes (lat, m). */
export const HALF = 2.7
export const LANES = [-1.6, 0, 1.6] as const
/** How deep a tower is along the wall (m): its vaulted hall, gateway to gateway. */
export const TOWER_DEPTH = 10
/** How far the wall carries on, scenery only, before Ye Ye's tower and after the summit (m). */
export const PRE = 220
export const POST = 260
/** Clear of obstacles: after a tower's far gateway, and before the next tower's near one (m). */
export const CLEAR_AFTER = 20
export const CLEAR_BEFORE = 15

/** The towers, from Ye Ye's (0) to the summit (9): the stretch of wall before each (m, from the last tower's far
 *  gateway), the turn inside it (degrees, + toward the left), and how high its floor is (m). */
const TOWERS: { gap: number; turn: number; y: number; dip: number }[] = [
  { gap: 0, turn: 0, y: 100, dip: 0 },
  { gap: 140, turn: 22, y: 104, dip: 6 },
  { gap: 150, turn: -28, y: 110, dip: 8 },
  { gap: 150, turn: 18, y: 103, dip: 5 },
  { gap: 160, turn: -30, y: 116, dip: 9 },
  { gap: 165, turn: 25, y: 122, dip: 7 },
  { gap: 160, turn: -20, y: 117, dip: 8 },
  { gap: 165, turn: 30, y: 132, dip: 6 },
  { gap: 165, turn: -22, y: 141, dip: 5 },
  // The summit: a long stretch, a little dip, then the steep stairs.
  { gap: 150, turn: 0, y: 156, dip: 3 },
]
export const TOWER_N = TOWERS.length - 1

export interface Tower {
  /** 0 = Ye Ye's, 1-9 the ones he lights (9 the summit). */
  i: number
  /** Where its near and far gateways are along the wall (m). */
  sIn: number
  sOut: number
  /** Its floor (m). */
  y: number
  /** How far the wall turns inside it (radians, + to the left). */
  turn: number
  /** Which leg of the run it ends (1-3; 0 for Ye Ye's). */
  leg: number
}

export interface Sample {
  s: number
  x: number
  y: number
  z: number
  /** The way the wall runs here (radians, see the top). */
  h: number
  /** Rise per meter along the wall. */
  grade: number
}

const STEP = 0.5
const smooth01 = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const DEG = Math.PI / 180

/** Which leg tower `i` belongs to: 1-3, 4-6, 7-9. */
export const legOf = (i: number) => (i <= 0 ? 0 : Math.ceil(i / 3))

export class Course {
  readonly towers: Tower[] = []
  /** From the far gateway of Ye Ye's tower to the summit's near gateway: the run itself (m). */
  readonly length: number
  readonly s0 = -PRE
  readonly s1: number
  private samples: Sample[] = []
  /** Where the walkway climbs or drops steeply enough to be stairs ([s0, s1] ranges). */
  readonly stairs: [number, number][] = []

  constructor() {
    // Tower 0's far gateway is s = 0, so its hall runs from -TOWER_DEPTH to 0.
    let s = 0
    this.towers.push({ i: 0, sIn: -TOWER_DEPTH, sOut: 0, y: TOWERS[0].y, turn: 0, leg: 0 })
    for (let i = 1; i < TOWERS.length; i++) {
      s += TOWERS[i].gap
      this.towers.push({ i, sIn: s, sOut: s + TOWER_DEPTH, y: TOWERS[i].y, turn: TOWERS[i].turn * DEG, leg: legOf(i) })
      s += TOWER_DEPTH
    }
    const summit = this.towers[TOWER_N]
    this.length = summit.sIn
    this.s1 = summit.sOut + POST

    // Walk the wall from one end to the other, turning inside the towers.
    let h = 0.18
    let x = 0
    let z = 0
    // (Start before Ye Ye's tower: walk backwards first to find where the wall begins.)
    const back = Math.ceil(PRE / STEP)
    x += Math.sin(h) * back * STEP
    z += Math.cos(h) * back * STEP
    for (let k = 0; ; k++) {
      const at = this.s0 + k * STEP
      if (at > this.s1 + 1e-6) break
      this.samples.push({ s: at, x, y: this.heightAt(at), z, h, grade: 0 })
      // (Turn through the middle 6 m of a tower's hall, so its gateways stay square to the wall.)
      const t = this.towerAt(at)
      if (t && t.turn) {
        const mid = (t.sIn + t.sOut) / 2
        if (at >= mid - 3 && at < mid + 3) h += (t.turn * STEP) / 6
      }
      x += -Math.sin(h) * STEP
      z += -Math.cos(h) * STEP
    }
    for (let k = 0; k < this.samples.length; k++) {
      const a = this.samples[Math.max(0, k - 1)]
      const b = this.samples[Math.min(this.samples.length - 1, k + 1)]
      this.samples[k].grade = (b.y - a.y) / Math.max(1e-6, b.s - a.s)
    }
    let st = -1
    for (const p of this.samples) {
      const steep = Math.abs(p.grade) > 0.12
      if (steep && st < 0) st = p.s
      if (!steep && st >= 0) {
        this.stairs.push([st, p.s])
        st = -1
      }
    }
  }

  /** The tower whose hall `s` is in (or null). */
  towerAt(s: number): Tower | null {
    for (const t of this.towers) if (s >= t.sIn && s <= t.sOut) return t
    return null
  }
  /** The next tower he hasn't reached the near gateway of (the summit past the end). */
  towerAhead(s: number): Tower {
    for (const t of this.towers) if (t.sIn > s) return t
    return this.towers[TOWER_N]
  }
  /** The towers either side of `s` on the open wall: the one behind (its far gateway) and the one ahead. */
  stretchAt(s: number): { from: Tower; to: Tower } | null {
    for (let i = 1; i < this.towers.length; i++) {
      const a = this.towers[i - 1]
      const b = this.towers[i]
      if (s > a.sOut && s < b.sIn) return { from: a, to: b }
    }
    return null
  }

  /** How high the walkway is at `s`: flat in the towers and just outside them, dipping through a saddle between. */
  heightAt(s: number): number {
    if (s < -TOWER_DEPTH) {
      // Before Ye Ye's tower: down the ridge the way the wall came.
      const u = -TOWER_DEPTH - s
      return TOWERS[0].y - 14 * smooth01((u - 15) / 120) + 6 * smooth01((u - 140) / 70)
    }
    const summit = this.towers[TOWER_N]
    if (s > summit.sOut) {
      // Past the summit: down the far side and on along the ridge.
      const u = s - summit.sOut
      return summit.y - 22 * smooth01((u - 12) / 110) + 5 * smooth01((u - 150) / 90)
    }
    const t = this.towerAt(s)
    if (t) return t.y
    const st = this.stretchAt(s)
    if (!st) return TOWERS[0].y
    const { from, to } = st
    const a = from.sOut + CLEAR_AFTER
    const b = to.sIn - CLEAR_BEFORE
    const u = (s - a) / (b - a)
    if (u <= 0) return from.y
    if (u >= 1) return to.y
    const dip = TOWERS[to.i].dip
    return from.y + (to.y - from.y) * smooth01(u) - dip * Math.sin(Math.PI * u) ** 1.4
  }

  /** The wall at `s` (between samples, eased). */
  at(s: number, out: Sample = { s: 0, x: 0, y: 0, z: 0, h: 0, grade: 0 }): Sample {
    const f = (Math.min(this.s1, Math.max(this.s0, s)) - this.s0) / STEP
    const i = Math.min(this.samples.length - 2, Math.floor(f))
    const k = f - i
    const a = this.samples[i]
    const b = this.samples[i + 1]
    out.s = s
    out.x = a.x + (b.x - a.x) * k
    out.y = a.y + (b.y - a.y) * k
    out.z = a.z + (b.z - a.z) * k
    out.h = a.h + (b.h - a.h) * k
    out.grade = a.grade + (b.grade - a.grade) * k
    // (Off either end: carry straight on.)
    if (s < this.s0 || s > this.s1) {
      const d = s - Math.min(this.s1, Math.max(this.s0, s))
      out.x += -Math.sin(out.h) * d
      out.z += -Math.cos(out.h) * d
    }
    return out
  }

  /** A point on the walkway: `lat` m to the right of the middle, `up` m above the floor. */
  pos(s: number, lat: number, up = 0, out: [number, number, number] = [0, 0, 0]): [number, number, number] {
    const p = this.at(s, tmpS)
    out[0] = p.x + Math.cos(p.h) * lat
    out[1] = p.y + up
    out[2] = p.z - Math.sin(p.h) * lat
    return out
  }

  /** Every sample (for building the wall and the hills along it). */
  get points(): readonly Sample[] {
    return this.samples
  }

  /** The nearest point of the wall's middle to (x, z): how far along (s) and how far to its right (lat). Searches the
   *  samples near `near` when given (fast), or all of them. */
  nearest(x: number, z: number, near?: number): { s: number; lat: number; d: number } {
    const n = this.samples.length
    let lo = 0
    let hi = n - 1
    if (near !== undefined) {
      const c = Math.round((near - this.s0) / STEP)
      lo = Math.max(0, c - 80)
      hi = Math.min(n - 1, c + 80)
    }
    let best = lo
    let bd = Infinity
    for (let i = lo; i <= hi; i += near !== undefined ? 1 : 4) {
      const p = this.samples[i]
      const d = (p.x - x) ** 2 + (p.z - z) ** 2
      if (d < bd) {
        bd = d
        best = i
      }
    }
    if (near === undefined) {
      for (let i = Math.max(0, best - 4); i <= Math.min(n - 1, best + 4); i++) {
        const p = this.samples[i]
        const d = (p.x - x) ** 2 + (p.z - z) ** 2
        if (d < bd) {
          bd = d
          best = i
        }
      }
    }
    const p = this.samples[best]
    const lat = (x - p.x) * Math.cos(p.h) - (z - p.z) * Math.sin(p.h)
    return { s: p.s, lat, d: Math.sqrt(bd) }
  }

  /** 0 outside a tower, 1 deep inside its hall (eased over the gateway), for the camera to come down under the vault. */
  tunnelK(s: number): number {
    for (const t of this.towers) {
      const k = Math.min(s - (t.sIn - 3), t.sOut + 2 - s)
      if (k > 0) return smooth01(k / 4)
    }
    return 0
  }

  /** Bounds of the wall (m): for the hills and the far ridges. */
  bounds(pad = 0) {
    let x0 = Infinity
    let x1 = -Infinity
    let z0 = Infinity
    let z1 = -Infinity
    let y0 = Infinity
    for (const p of this.samples) {
      x0 = Math.min(x0, p.x)
      x1 = Math.max(x1, p.x)
      z0 = Math.min(z0, p.z)
      z1 = Math.max(z1, p.z)
      y0 = Math.min(y0, p.y)
    }
    return { x0: x0 - pad, x1: x1 + pad, z0: z0 - pad, z1: z1 + pad, y0 }
  }
}
const tmpS: Sample = { s: 0, x: 0, y: 0, z: 0, h: 0, grade: 0 }

let course: Course | null = null
/** The wall (built once per visit). */
export function wallCourse(): Course {
  return (course ??= new Course())
}
