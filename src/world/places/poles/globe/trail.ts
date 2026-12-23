// The story's way round the world, as she sees it: one winding ribbon from the top of the globe to the bottom, a snow
// globe (snowGlobe.ts) at each chapter, all five from the start, and Sparkle's balloon (story/props.ts, the one in the
// films) sitting on the next one. Behind her the ribbon is solid pink; ahead it's white with pink dots. When she comes
// back with a new stamp the balloon flies the ribbon from the chapter she finished to the next, and that one's frost melts.
import { CatmullRomCurve3, CircleGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Quaternion, Vector3, BufferGeometry, Float32BufferAttribute } from 'three'
import { bell, clamp, smooth, wobble } from '../../../../sdk'
import { merge, P } from '../../../engine3d/geo'
import { radialAlpha, softTexture } from '../../../engine3d/softTexture'
import { PAL } from '../../../engine3d/toon'
import { Balloon } from '../story/props'
import { ll } from './earth'
import type { GlobeHost } from './extras'
import { SnowGlobe, type StopState } from './snowGlobe'
import { hubSfx } from './sounds'

/** The middle of the trail (the globe turns this to the front). */
export const TRAIL_LON = -28
/** A snow globe's glass (the Earth is 1 round): big enough for a finger on the smallest iPhone. */
export const STOP_R = 0.21
/** How far its middle floats off the ground, so its foot clears the round Earth. */
const STOP_OFF = 1.235
/** The balloon's size on the globe (story/props.ts builds it about 6 m tall) and how long it flies to the next stop. */
const BALLOON = { scale: 0.047, wait: 0.9, fly: 2.4, bob: 0.01 }
const RIBBON = { half: 0.021, r: 1.012 }
const BETWEEN = 34

export interface TrailStop {
  id: string
  lat: number
  /** Degrees east of the trail's middle. */
  east: number
  state: StopState
}

const UP = new Vector3(0, 1, 0)
const tmp = new Vector3()
const tmp2 = new Vector3()
const tq = new Quaternion()

export class GlobeTrail {
  readonly globes: SnowGlobe[]
  private at: Vector3[]
  private balloon: Balloon
  private holder = new Group()
  private pokeT = -1
  private jumpT = -1
  /** The balloon's way along the ribbon, in stops (1.5: half way from the second to the third). */
  private k: number
  private flyT: number
  private from: number
  private curve: CatmullRomCurve3

  constructor(
    private host: GlobeHost,
    stops: TrailStop[],
    /** The stop the balloon sits on. */
    private next: number,
    /** She has just come back: it flies there from the stop before. */
    arrive: boolean,
  ) {
    const dirs = stops.map((s) => ll(s.lat, TRAIL_LON + s.east, 1))
    this.at = dirs.map((d) => d.clone().multiplyScalar(STOP_OFF))
    this.curve = new CatmullRomCurve3(dirs, false, 'centripetal')

    // The ribbon: a flat strip hugging the ground, a white edge under it.
    const lit: BufferGeometry[] = [this.strip(0, stops.length - 1, RIBBON.half + 0.011, RIBBON.r, '#FFFFFF')]
    if (next > 0) lit.push(this.strip(0, next, RIBBON.half, RIBBON.r + 0.003, PAL.hotpink))
    for (let i = next * 7 + 1; i < (stops.length - 1) * 7; i++) {
      const p = this.point(i / 7, tmp).multiplyScalar(RIBBON.r + 0.003)
      const o = P.cyl(0.0125, 0.0125, 0.004, PAL.hotpink, {}, 14)
      o.applyQuaternion(tq.setFromUnitVectors(UP, tmp2.copy(p).normalize()))
      o.translate(p.x, p.y, p.z)
      lit.push(o)
    }
    host.spin.add(host.prop(merge(lit)))

    // A soft shadow under each, and the snow globes.
    const shade = host.bag.add(new MeshBasicMaterial({ map: host.bag.add(softTexture(64, 64, [58, 44, 110], (x, y) => radialAlpha(Math.hypot(x - 32, y - 32), 32, [[0, 0.5], [0.5, 0.34], [1, 0]]))), transparent: true, depthWrite: false, side: DoubleSide }))
    const disc = host.bag.add(new CircleGeometry(STOP_R * 1.35, 28))
    this.globes = stops.map((s, i) => {
      const g = new SnowGlobe(s.id, s.state, host.bag, arrive && s.state === 'next', STOP_R)
      g.root.position.copy(this.at[i])
      host.spin.add(g.root)
      const m = new Mesh(disc, shade)
      m.position.copy(dirs[i]).multiplyScalar(1.016)
      m.quaternion.setFromUnitVectors(tmp.set(0, 0, 1), dirs[i])
      m.renderOrder = 1
      host.spin.add(m)
      return g
    })

    this.balloon = new Balloon(host.bag)
    this.balloon.root.scale.setScalar(BALLOON.scale)
    this.holder.add(this.balloon.root)
    host.spin.add(this.holder)
    this.flyT = arrive ? -BALLOON.wait : -1e6
    this.from = Math.max(0, next - 1)
    this.k = arrive ? this.from : next
  }

  /** A point of the ribbon on the unit globe, `k` in stops. */
  private point(k: number, out: Vector3) {
    const n = this.at.length - 1
    return this.curve.getPoint(clamp(k / n, 0, 1), out).normalize()
  }

  private strip(a: number, b: number, half: number, r: number, color: string) {
    const n = Math.round((b - a) * BETWEEN)
    const pos: number[] = []
    const nor: number[] = []
    const idx: number[] = []
    const p = new Vector3()
    const q = new Vector3()
    const side = new Vector3()
    for (let i = 0; i <= n; i++) {
      const k = a + ((b - a) * i) / n
      this.point(k, p)
      this.point(k + 0.01, q).sub(this.point(k - 0.01, side))
      side.crossVectors(q, p).normalize().multiplyScalar(half)
      for (const s of [1, -1]) {
        pos.push(p.x * r + side.x * s, p.y * r + side.y * s, p.z * r + side.z * s)
        nor.push(p.x, p.y, p.z)
      }
      if (i < n) idx.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3)
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(pos, 3))
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3))
    g.setIndex(idx)
    // (Seen from above whichever way it was wound.)
    const c = P.box(0.001, 0.001, 0.001, color)
    const rgb = c.attributes.color
    g.setAttribute('color', new Float32BufferAttribute(Array.from({ length: pos.length / 3 }, () => [rgb.getX(0), rgb.getY(0), rgb.getZ(0)]).flat(), 3))
    c.dispose()
    return g
  }

  /** A tap on the balloon: its burner puffs and it jumps. */
  poke() {
    this.pokeT = 0
    hubSfx.burner()
  }

  /** A tap on a snow globe that isn't its turn yet: it rattles, and the balloon jumps on the one that is. */
  notYet(id: string) {
    this.globe(id)?.shake()
    this.globes[this.next]?.shake()
    this.jumpT = 0
  }

  globe(id: string) {
    return this.globes.find((g) => g.id === id)
  }

  /** Where a stop stands, in the scene (the camera flies in to it). */
  spot(id: string, out: Vector3): { facing: number } | null {
    const i = this.globes.findIndex((g) => g.id === id)
    if (i < 0) return null
    this.host.spin.localToWorld(out.copy(this.at[i]))
    return { facing: tmp.copy(out).normalize().dot(tmp2.subVectors(this.host.camera.position, out).normalize()) }
  }

  get flying() {
    return this.flyT > -10 && this.flyT < BALLOON.fly
  }
  get busy() {
    return this.pokeT >= 0 || this.jumpT >= 0 || this.flying || this.globes.some((g) => g.busy)
  }

  /** Lands at once (she picked before it got there). */
  land() {
    if (!this.flying) return
    this.flyT = BALLOON.fly
    this.k = this.next
    this.globes[this.next]?.thaw()
  }

  tick(dt: number, t: number) {
    this.balloon.update(dt, t)
    for (const g of this.globes) g.tick(dt, t)
    const { spin, camera } = this.host

    if (this.flying) {
      const was = this.flyT
      this.flyT += dt
      if (was < 0 && this.flyT >= 0) hubSfx.burner()
      this.k = this.from + (this.next - this.from) * smooth(clamp(this.flyT / BALLOON.fly, 0, 1))
      if (this.flyT >= BALLOON.fly) {
        this.k = this.next
        this.globes[this.next]?.thaw()
        hubSfx.snow()
      }
    }
    let jump = 0
    let puff = 1
    if (this.pokeT >= 0) {
      this.pokeT += dt
      jump = 0.05 * bell(Math.min(1, this.pokeT / 0.7))
      puff = 1 + 0.16 * wobble(this.pokeT / 0.8, 2)
      if (this.pokeT > 0.8) this.pokeT = -1
    }
    if (this.jumpT >= 0) {
      this.jumpT += dt
      jump += 0.07 * Math.abs(Math.sin(clamp(this.jumpT / 1, 0, 1) * Math.PI * 2))
      if (this.jumpT > 1) this.jumpT = -1
    }
    this.balloon.root.scale.setScalar(BALLOON.scale * puff)

    // Everything on the trail stands upright on the screen and faces her, wherever the globe is turned.
    spin.getWorldQuaternion(tq).invert().multiply(camera.quaternion)
    for (const g of this.globes) g.root.quaternion.copy(tq)
    this.holder.quaternion.copy(tq)
    const up = tmp2.copy(UP).applyQuaternion(tq)
    const air = this.flying ? bell(clamp(this.flyT / BALLOON.fly, 0, 1)) : 0
    this.point(this.k, this.holder.position).multiplyScalar(STOP_OFF + 0.1 * air)
    this.holder.position.addScaledVector(up, STOP_R * 1.02 + jump + 0.05 * air + BALLOON.bob * (1 + Math.sin(t * 1.3)))
  }

  /** The middle of the balloon's envelope, for its tap target. */
  balloonSpot(out: Vector3): { facing: number; size: number } {
    this.holder.localToWorld(out.set(0, 3.4 * BALLOON.scale, 0))
    return { facing: tmp.copy(out).normalize().dot(tmp2.subVectors(this.host.camera.position, out).normalize()), size: 0.24 }
  }

  qa() {
    return { balloonAt: +this.k.toFixed(2), flying: this.flying, stops: this.globes.map((g) => `${g.id}:${g.state}`) }
  }
}
