// Everyone stays on the deck, the lane, the landing, the stairs and the terrace. Plan in the top's own axes, but test the
// actual scenery in world space, at the height of the floor underfoot. The same swept path is used for a tap, the stick
// and the two followers.
import { WALK, type CollisionWorld, type Point } from '../../../../../engine3d/collisions'
import { Planner } from '../../samet-trip/island/route'
import { DOOR, floorAt, FLOORS, STAIRS, WAY, type topOf } from './layout'

const R = 0.37
const bounds = {
  x0: Math.min(...FLOORS.map((f) => f.x0)), x1: Math.max(...FLOORS.map((f) => f.x1)),
  z0: Math.min(...FLOORS.map((f) => f.z0)), z1: Math.max(...FLOORS.map((f) => f.z1)),
}
const onFloor = (p: Point) => floorAt(p.x, p.z) !== null
/** The most anyone steps up or down at once. */
const STEP = 0.4
export const atDoor = (p: Point) => Math.abs(p.x - DOOR.x) <= 1 && Math.abs(p.z - DOOR.z) <= 1.06

export class DeckWalk {
  private planner: Planner
  constructor(private top: ReturnType<typeof topOf>, private world: CollisionWorld) {
    this.planner = new Planner(
      (x, z) => this.clear({ x, z }, { x, z }) ? 1 : Infinity, bounds,
      (a, b) => this.clear(a, b), 0.3,
    )
  }

  /** The floors together aren't one rectangle, and they aren't level: look all along the way, a short piece at a time. */
  clear(a: Point, b: Point) {
    const { at, y } = this.top
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25))
    let p = a
    let from = floorAt(a.x, a.z) ?? floorAt(b.x, b.z)
    for (let i = 1; i <= n; i++) {
      const q = { x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }
      const to = floorAt(q.x, q.z)
      if (from === null || to === null || Math.abs(to - from) > STEP) return false
      if (this.world.sweep(at(p.x, p.z), at(q.x, q.z), R, y + Math.max(from, to) + 0.2, y + Math.min(from, to) + 1.8, WALK)) return false
      p = q
      from = to
    }
    return true
  }

  /** A tap on a stool means walk up to it. Snap only the destination, never the walker. */
  path(from: Point, goal: Point) {
    if (!onFloor(goal)) return null
    let to = goal
    if (!this.clear(to, to)) {
      outer: for (let r = 0.2; r < 1.6; r += 0.2) {
        const angle = Math.atan2(from.z - goal.z, from.x - goal.x)
        for (let i = 0; i < 12; i++) {
          const a = angle + i * Math.PI / 6
          to = { x: goal.x + r * Math.cos(a), z: goal.z + r * Math.sin(a) }
          if (this.clear(to, to)) break outer
        }
      }
      if (!this.clear(to, to)) return null
    }
    const pts = this.clear(from, to) ? [to] : this.planner.plan(from, to)?.pts.slice(1)
    return pts?.map(p => this.top.at(p.x, p.z)) ?? null
  }

  /** To the terrace, down the middle of the slabs (from wherever she is along them). */
  pathIn(from: Point) {
    const out: Point[] = []
    let at = from
    for (const p of [...(from.z < STAIRS.z0 ? WAY.filter((w) => w.x > from.x + 1.5) : []), DOOR]) {
      const leg = this.path(at, p)
      if (!leg) return null
      out.push(...leg)
      at = p
    }
    return out
  }
}
