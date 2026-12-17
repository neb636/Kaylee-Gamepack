// The house gecko (a tokay, ตุ๊กแก "tuk-kae", named for its call): it crawls about high on the back wall of Kaylee's
// room upstairs (Dad, 2026-10-19), stops, looks around, and now and then calls. Tap it and it calls and scurries off
// somewhere else.
import { Group } from 'three'
import { P } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'
import { DIM } from '../layout'
import { poke, scenery, type Kit } from './kit'

const SKIN = '#9FB8E8'
const SPOT = '#FFB27A'
/** Where it roams on the back wall: x from..to, y from..to (between the air conditioner and the bathroom door). */
const ZONE = { x0: -0.2, x1: 1.5, y0: DIM.g0 + 1.9, y1: DIM.g0 + 2.65 }
const START = { x: 0.5, y: DIM.g0 + 2.3 }

export class Gecko {
  readonly root: Group
  private heading = new Group()
  private body = new Group()
  private head = new Group()
  private tail = new Group()
  private feet: { foot: Group; side: number; phase: number }[] = []
  private stride = 0
  private weight = 0
  private target = { ...START }
  private speed = 0.18
  private rest = 2
  private callIn = 20 + Math.random() * 15

  constructor(kit: Kit) {
    this.root = poke(kit, 'gecko', [], [START.x, START.y, DIM.back + 0.04], { rotY: -Math.PI / 2 })
    // It goes where it likes: reactions mustn't snap it back to where it started.
    this.root.userData.moves = true
    // Built lying belly-down with its head toward +x; turned so its belly is on the wall and its back faces the room
    // (the root's turn puts that wall at the back: its local +z is the room's -x).
    this.body.rotation.z = -Math.PI / 2
    this.body.add(
      scenery(
        kit,
        [
          P.capsule(0.05, 0.14, SKIN, { rot: [0, 0, Math.PI / 2], scale: [1, 1, 0.8] }),
          ...[
            [0.03, 0.02],
            [-0.04, -0.02],
            [0.08, -0.025],
            [-0.12, 0.012],
          ].map(([x, z]) => P.sphere(0.017, SPOT, { at: [x, 0.04, z], scale: [1, 0.5, 1] })),
        ],
      ),
      this.head, this.tail,
    )
    this.head.position.x = 0.084
    this.head.add(
      scenery(kit, [
        P.sphere(0.06, SKIN, { at: [0.056, 0.005, 0], scale: [1.15, 0.7, 1] }),
        ...[-1, 1].map((s) => P.sphere(0.024, PAL.butter, { at: [0.066, 0.03, s * 0.045] })),
      ]),
      scenery(kit, [-1, 1].flatMap((s) => [
        P.sphere(0.011, PAL.ink, { at: [0.081, 0.042, s * 0.05] }),
        P.sphere(0.004, '#FFFFFF', { at: [0.084, 0.051, s * 0.05] }),
      ]), false),
    )
    this.tail.position.x = -0.1
    // Taper the curve continuously right to the tip, even in silhouette.
    this.tail.add(scenery(kit, Array.from({ length: 14 }, (_, i) =>
      P.sphere(0.039 - i * 0.0022, SKIN, { at: [-i * 0.016, 0, Math.sin(i * 0.28) * 0.04] }, 8))))
    for (const side of [-1, 1]) for (const end of [-1, 1]) {
      const foot = new Group()
      foot.position.set(0.01 + end * 0.06, -0.01, side * 0.029)
      foot.add(scenery(kit, [
        P.capsule(0.014, 0.066, SKIN, { at: [end * 0.017, 0, side * 0.04], rot: [side * 1.4, 0, -end * 0.4] }),
        P.sphere(0.02, SKIN, { at: [end * 0.034, -0.01, side * 0.08], scale: [1, 0.5, 1] }),
      ]))
      this.body.add(foot)
      this.feet.push({ foot, side, phase: side === end ? 0 : Math.PI })
    }
    this.heading.add(this.body)
    // A toy-sized gecko (a real one would be lost on the wall from up here).
    this.heading.scale.setScalar(1.4)
    this.root.add(this.heading)
  }

  /** Startled: off it goes, fast, to the far side of its patch. */
  scare() {
    const p = this.root.position
    this.target = { y: ZONE.y0 + Math.random() * (ZONE.y1 - ZONE.y0), x: p.x < (ZONE.x0 + ZONE.x1) / 2 ? ZONE.x1 - Math.random() * 0.8 : ZONE.x0 + Math.random() * 0.8 }
    this.speed = 1.1
    this.rest = 0
  }

  /** Returns true when it wants to call on its own (the house plays the sound if she's there to hear it). */
  update(dt: number, t: number): boolean {
    const p = this.root.position
    const dy = this.target.y - p.y
    const dx = this.target.x - p.x
    const d = Math.hypot(dy, dx)
    let moving = false
    if (d > 0.01) {
      moving = true
      const step = Math.min(d, this.speed * dt)
      this.stride = (this.stride + step * Math.PI / 0.115) % (Math.PI * 2)
      p.y += (dy / d) * step
      p.x += (dx / d) * step
      // Its head (built along -y once on the wall) points along the way it goes (world x is its local -z).
      const want = Math.atan2(dx, -dy)
      let diff = want - this.heading.rotation.x
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      this.heading.rotation.x += diff * Math.min(1, dt * 10)
    } else {
      this.rest -= dt
      if (this.rest <= 0) {
        this.target = { y: ZONE.y0 + Math.random() * (ZONE.y1 - ZONE.y0), x: ZONE.x0 + Math.random() * (ZONE.x1 - ZONE.x0) }
        this.speed = 0.18
        this.rest = 2 + Math.random() * 4
      }
    }
    // Diagonal feet trade holds on the wall, lift on the way forward.
    // The head steadies as the tail follows a fraction of a step behind.
    this.weight += ((moving ? 1 : 0) - this.weight) * (1 - Math.exp(-dt * 16))
    const w = this.weight, bend = Math.sin(this.stride) * w
    this.body.rotation.x = 0.1 * bend
    for (const { foot, side, phase } of this.feet) {
      const lift = Math.max(0, -Math.sin(this.stride + phase))
      foot.rotation.set(-0.28 * side * w * lift * lift, 0.51 * side * w * Math.cos(this.stride + phase), 0, 'YXZ')
    }
    this.head.rotation.y = -0.13 * bend + (1 - w) * Math.sin(t * 1.8) * 0.29
    this.tail.rotation.y = 0.33 * w * Math.sin(this.stride - 0.95) + (1 - w) * Math.sin(t * 2.4) * 0.07
    this.callIn -= dt
    if (this.callIn <= 0) {
      this.callIn = 30 + Math.random() * 25
      return true
    }
    return false
  }
}
