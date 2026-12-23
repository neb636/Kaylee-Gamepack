// Everyone stays on the level, open part of the deck. Plan in its own axes, but test the actual
// scenery in world space. The same swept path is used for a tap, the stick and the two followers.
import { WALK, type CollisionWorld, type Point } from '../../../../../engine3d/collisions'
import { Planner } from '../../samet-trip/island/route'
import { DECK, DOOR, type topOf } from './layout'

const R = 0.37
const bounds = {
  x0: -5.8, x1: DOOR.x + 0.2, // leave space behind the family for the follow camera
  z0: DECK.z0 + R, z1: DECK.z1 - R,
}
const onDeck = (p: Point) => p.x >= bounds.x0 && p.x <= bounds.x1 && p.z >= bounds.z0 && p.z <= bounds.z1
export const atDoor = (p: Point) => Math.abs(p.x - DOOR.x) <= 1 && Math.abs(p.z - DOOR.z) <= 1.06

export class DeckWalk {
  private planner: Planner
  constructor(private top: ReturnType<typeof topOf>, private world: CollisionWorld) {
    this.planner = new Planner(
      (x, z) => this.clear({ x, z }, { x, z }) ? 1 : Infinity, bounds,
      (a, b) => this.clear(a, b), 0.22,
    )
  }

  clear(a: Point, b: Point) {
    const { at, y } = this.top
    return onDeck(b) && !this.world.sweep(at(a.x, a.z), at(b.x, b.z), R, y + DECK.floor, y + 2, WALK)
  }

  /** A tap on a stool means walk up to it. Snap only the destination, never the walker. */
  path(from: Point, goal: Point) {
    if (!onDeck(goal)) return null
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
