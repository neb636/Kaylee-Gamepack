// Everyone stays on the open part of the deck, the gravel lane beside it and the path to the restaurant. Plan in its own axes, but test the actual
// scenery in world space. The same swept path is used for a tap, the stick and the two followers.
import { WALK, type CollisionWorld, type Point } from '../../../../../engine3d/collisions'
import { Planner } from '../../samet-trip/island/route'
import { DECK, DOOR, floorAt, FLOORS, type topOf } from './layout'

const R = 0.37
const bounds = {
  x0: Math.min(...FLOORS.map((f) => f.x0)), x1: Math.max(...FLOORS.map((f) => f.x1)),
  z0: Math.min(...FLOORS.map((f) => f.z0)), z1: Math.max(...FLOORS.map((f) => f.z1)),
}
const onFloor = (p: Point) => floorAt(p.x, p.z) !== null
/** The floors together aren't one rectangle, so a straight line between two of them may cut a corner: look all along it. */
const allOnFloor = (a: Point, b: Point) => {
  const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.25)
  for (let i = 1; i <= n; i++) if (!onFloor({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n })) return false
  return onFloor(b)
}
export const atDoor = (p: Point) => Math.abs(p.x - DOOR.x) <= 1 && Math.abs(p.z - DOOR.z) <= 1.06

export class DeckWalk {
  private planner: Planner
  constructor(private top: ReturnType<typeof topOf>, private world: CollisionWorld) {
    this.planner = new Planner(
      (x, z) => this.clear({ x, z }, { x, z }) ? 1 : Infinity, bounds,
      (a, b) => this.clear(a, b), 0.3,
    )
  }

  clear(a: Point, b: Point) {
    const { at, y } = this.top
    return allOnFloor(a, b) && !this.world.sweep(at(a.x, a.z), at(b.x, b.z), R, y + DECK.floor, y + 2, WALK)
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
}
