// Keeps the camera out of the stone. On a tall screen (her iPhone held upright) every shot backs off along its line of
// sight to show as much across (engine3d/film.ts), and the chase camera sits further back: backed off far enough it
// went through a parapet, into the wall's body or under the stairs behind him, and the screen showed the ink inside
// the wall, or a parapet's top cutting the friends in half. Each frame the camera slides in along its line of sight,
// toward what it looks at, until it's in the open air: what it frames stays in the middle, only a little closer.
import { Vector3, type PerspectiveCamera } from 'three'
import { HALF, type Course } from './course'
import { CROWN, DECK, HW, SPRING, W } from './towers'
import { IN_OUT, IN_TOP, MERLON, OUT_OUT, OUT_TOP } from './wallGeo'

/** How far from any stone the camera keeps (m): its near plane is 0.1 m, and an ink line is a few cm proud. */
const PAD = 0.25
/** Steps along the line of sight (at most), and how fine they are close up (m). */
const STEPS = 220
const FINE = 0.12
/** How much taller than they are the parapets count, between the camera and what it looks at (m). */
const OVER = 0.8

export class KeepClear {
  private near: number | undefined
  constructor(
    private course: Course,
    private groundAt: (x: number, z: number) => number,
  ) {}

  /** Is `p` inside the wall, a tower or the hill (or within PAD of them)? The parapets count as this much taller, so
   *  the camera never looks across one from outside the wall, low, with its top cutting through everyone. */
  solid(p: Vector3, over = OVER): boolean {
    if (p.y < this.groundAt(p.x, p.z) + PAD * 2) return true
    const c = this.course
    const n = c.nearest(p.x, p.z, this.near)
    // (Far from the wall: only the hill matters.)
    if (Math.abs(n.lat) > W + 8) return false
    const lat = n.lat
    const up = p.y - c.at(n.s).y
    const t = c.towerAt(n.s)
    if (t && Math.abs(lat) < W + PAD) {
      // A tower: open only in its hall (under the vault) and above its roof deck's parapet.
      if (up > DECK + 1.3) return false
      const a = Math.abs(lat)
      if (a > HW - PAD || up < PAD) return true
      const vault = SPRING + (CROWN - SPRING) * Math.sqrt(Math.max(0, 1 - (a / HW) ** 2))
      return up > vault - PAD
    }
    // The wall: its body under the walkway (leaning out as it goes down), the parapets either side.
    const lean = 0.07 * Math.max(0, -up)
    if (lat < OUT_OUT - PAD - lean || lat > IN_OUT + PAD + lean) return false
    if (up < PAD) return true
    if (lat < -HALF + PAD) return up < OUT_TOP + MERLON.h + PAD + over
    if (lat > HALF - PAD) return up < IN_TOP + PAD + over
    return false
  }

  /** Slides the camera in toward `target` (along its line of sight) until it's clear. Returns how far it moved. */
  apply(cam: PerspectiveCamera, target: Vector3): number {
    const eye = cam.position
    const dist = eye.distanceTo(target)
    if (dist < 0.5) return 0
    const look = tmpL.copy(eye).addScaledVector(cam.getWorldDirection(tmpD), dist)
    this.near = this.course.nearest(look.x, look.z).s
    if (this.solid(look)) return 0
    // From the target out toward the camera: the last clear point before the first stone (or a parapet in the way).
    const steps = Math.min(STEPS, Math.ceil(dist / FINE))
    let clear = 0
    for (let i = 1; i <= steps; i++) {
      const k = i / steps
      tmpP.lerpVectors(look, eye, k)
      if (this.solid(tmpP)) break
      clear = k
    }
    const moved = dist * (1 - clear)
    eye.lerpVectors(look, eye, clear)
    cam.updateMatrixWorld()
    return moved
  }
}

const tmpL = new Vector3()
const tmpD = new Vector3()
const tmpP = new Vector3()
