// The "+1" tower: every present she runs through flies onto her head and stays there, one on top of the other, swaying
// as she steers. Ten small ones pop together into one golden box, so the tower she sees is tens and ones. A bump makes
// the whole tower jump and land again: nothing is ever lost.
import { Group, Vector3 } from 'three'
import { clamp } from '../../../../../sdk'
import type { Bag } from '../../../../engine3d/dispose'
import { merge, solid } from '../../../../engine3d/geo'
import { GIFT, gift, GOLD } from './props'

interface Box { kind: number; g: Group; p: Vector3; from: Vector3 | null; t: number; lift: number; v: number; pop: number }
const GOLD_SIZE = 0.44
const FLY_S = 0.3
const p0 = new Vector3()

export class Tower {
  readonly root = new Group()
  boxes: Box[] = []
  count = 0
  private squeezeT = -1
  /** Ten became one golden box (where it sits). */
  onGold: (at: Vector3) => void = () => {}

  constructor(private bag: Bag, n: number) {
    for (let i = 0; i < Math.floor(n / 10); i++) this.push(GOLD, null)
    for (let i = 0; i < n % 10; i++) this.push(i % GOLD, null)
    this.count = n
  }
  private push(kind: number, from: Vector3 | null) {
    const g = solid(merge(gift(kind, kind === GOLD ? GOLD_SIZE : GIFT)), this.bag)
    this.root.add(g)
    const b: Box = { kind, g, p: (from ?? p0).clone(), from: from?.clone() ?? null, t: from ? 0 : 1, lift: 0, v: 0, pop: kind === GOLD && from ? 0 : 1 }
    if (kind === GOLD) {
      const at = this.boxes.findIndex((x) => x.kind !== GOLD)
      this.boxes.splice(at < 0 ? this.boxes.length : at, 0, b)
    } else this.boxes.push(b)
    return b
  }
  add(kind: number, from: Vector3) {
    this.count++
    this.push(kind, from)
    if (this.count % 10 === 0) this.squeezeT = FLY_S + 0.28
  }
  /** A bump: every box leaps, the top ones highest, and lands where it was. */
  jump(k = 1) {
    this.boxes.forEach((b, i) => (b.v = Math.max(b.v, k * (2.2 + i * 0.35))))
  }
  /** How tall it is right now, in meters. */
  get height() {
    return this.boxes.reduce((h, b) => h + (b.kind === GOLD ? GOLD_SIZE : GIFT) * 0.86, 0)
  }
  /** Takes the top box off, for a flight somewhere else. */
  take(): { kind: number; at: Vector3 } | null {
    const b = this.boxes.pop()
    if (!b) return null
    b.g.removeFromParent()
    return { kind: b.kind, at: b.p.clone() }
  }

  /** `foot`: where the tower stands (the top of her head), `size` how big she is, `lean` what the ride adds. */
  update(dt: number, t: number, foot: Vector3, size: number, yaw: number) {
    if (this.squeezeT > 0 && (this.squeezeT -= dt) <= 0) {
      // Just the ten: one more may have landed while they waited to merge.
      const small = this.boxes.filter((b) => b.kind !== GOLD).slice(0, 10)
      const at = small[0]?.p.clone() ?? foot.clone()
      small.forEach((b) => b.g.removeFromParent())
      this.boxes = this.boxes.filter((b) => !small.includes(b))
      const b = this.push(GOLD, at)
      b.from = null
      b.t = 1
      this.jump(0.5)
      this.onGold(at)
    }
    let y = foot.y
    let [x, z] = [foot.x, foot.z]
    this.boxes.forEach((b, i) => {
      b.v -= 15 * dt
      b.lift = Math.max(0, b.lift + b.v * dt)
      if (b.lift === 0) b.v = Math.max(0, b.v)
      // Each box follows the one under it, a little late: the tower bends into a curve and springs back.
      const k = 1 - Math.exp(-dt * (30 - Math.min(9, i) * 1.1))
      const h = (b.kind === GOLD ? GOLD_SIZE : GIFT) * 0.86 * size
      if (b.t < 1) {
        b.t = clamp(b.t + dt / FLY_S)
        const e = b.t * b.t * (3 - 2 * b.t)
        b.p.lerpVectors(b.from!, p0.set(x, y, z), e)
        b.p.y += Math.sin(b.t * Math.PI) * 1.1
      } else {
        b.p.x += (x - b.p.x) * (dt ? k : 1)
        b.p.z += (z - b.p.z) * (dt ? k : 1)
        b.p.y = y + b.lift
      }
      if (b.pop < 1) b.pop = clamp(b.pop + dt / 0.5)
      const pop = b.pop < 1 ? 1 - Math.exp(-5 * b.pop) * Math.cos(b.pop * 14) : 1
      const land = b.t >= 1 ? 0 : 0.25 * Math.sin(b.t * Math.PI)
      b.g.position.copy(b.p)
      b.g.scale.set(size * pop * (1 - land), size * pop * (1 + land), size * pop * (1 - land))
      b.g.rotation.set(clamp((z - b.p.z) * -0.8, -0.35, 0.35), yaw + (i % 3 - 1) * 0.16 + b.lift * 1.5, clamp((b.p.x - x) * -1.1, -0.5, 0.5) + 0.025 * Math.sin(t * 5 + i))
      if (b.t >= 1) {
        y = b.p.y + h
        x = b.p.x
        z = b.p.z
      }
    })
  }
}
