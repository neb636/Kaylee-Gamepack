// The upper lid drops quickly. Hold contact for a couple of frames, then
// reopen more slowly. Keep the 1..0.1 aperture used by existing pose cues.
import type { Object3D } from 'three'
import { smoothstep } from '../../../sdk/math'

export function blinkAt(seconds: number) {
  return 1 - 0.9 * smoothstep(0, 0.072, seconds) * (1 - smoothstep(0.111, 0.245, seconds))
}

/** One clock per face, with occasional pairs and no synchronized crowds. */
export class Blink {
  private left = 0.85 + 3 * Math.random()
  private age = 1
  private pair = false

  update(dt: number) {
    this.left -= dt
    if (this.left <= 0) {
      this.pair = !this.pair && Math.random() < 0.14
      this.left = this.pair ? 0.34 : 2.3 + Math.random() * 3.6
      this.age = 0
    }
    this.age += dt
    return this.age < 0.245 ? blinkAt(this.age) : 1
  }
}

// One aperture for a pair of eyes. Treat it as a pose, independent of the
// dimensions of the eye sockets. Ancillary glints in the dark read it too.
const eyelids = new WeakMap<Object3D, { open: number; move: (open: number) => void }>()

export function bindLids(eyes: Object3D, move: (open: number) => void) {
  eyelids.set(eyes, { open: 1, move })
}

export function aperture(eyes: Object3D) {
  return eyelids.get(eyes)?.open ?? 1
}

export function setLids(eyes: Object3D, open: number) {
  const lids = eyelids.get(eyes)
  if (!lids || lids.open === open) return
  lids.open = open
  lids.move(open)
}
