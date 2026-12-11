import { Group, Vector3 } from 'three'
import { FilmActor } from '../../../../engine3d/characters/actor'
import type { EyeProps, Look } from '../../../../engine3d/characters/look'
import type { Bag } from '../../../../engine3d/dispose'
import { blobShadow } from '../../../../engine3d/geo'
import { cream, gold } from './keeperArt'
import { keeperBody } from './keeperBody'
import { keeperFace } from './keeperFace'
import { feelLab } from '../../../../kit/knobs'
import { RUN } from './feel'
import type { Hit } from './runner'

export interface RunPose {
  mode: 'stand' | 'run' | 'kite'
  speed: number
  air: boolean
  vy: number
  roll: number
  flip: number
  hop: number
  hopK: number
  hit: Hit
  hitK: number
  flame: number
  lookBack: number
}
export const STANDING: RunPose = {
  mode: 'stand', speed: 0, air: false, vy: 0, roll: 0, flip: 0, hop: 0, hopK: 0, hit: 'none', hitK: 0, flame: 1, lookBack: 0,
}
export const KITE_GRIP = [0.362, 0.54, 0.135] as const

export class HouHou {
  readonly actor: FilmActor
  readonly root: Group
  readonly lantern: Group
  // Read the wall's public sliders by id so saved feel links still drive this independent rig.
  // A standalone character preview can mount without the wall's control panel.
  private readonly motion = feelLab.groups().find(g => g.id === 'wallHouHou')?.values
  private model
  private shadow
  treadmill = 0
  private t = 0
  private stride = 0

  constructor(bag: Bag, eye?: Partial<EyeProps>) {
    const look: Look = { species: 'monkey', height: 1.24, fur: gold, light: cream, dark: '#773221', eye }
    const m = this.model = keeperBody(bag)
    const { eyes, mouth } = keeperFace(m.head, bag, eye)
    this.actor = new FilmActor(look, bag, { voice: 'houhou', rig: {
      root: m.root, body: m.body, head: m.head, eyes, mouth, talk: new Group(), open: true,
      armL: m.left.arm, armR: m.right.arm, tail: m.tail, mane: null, height: look.height, radius: 0.17,
      phone: null, face: { R: 0.325, headY: 0, mouth: [0, -0.145, 0.306] },
    } })
    this.root = this.actor.root
    this.root.visible = true
    this.lantern = m.lamp
    this.shadow = blobShadow(0.33, bag)
    this.root.add(this.shadow)
    this.update(0, STANDING)
  }

  flameAt(out: Vector3) {
    return this.model.light.getWorldPosition(out)
  }

  update(dt: number, p: RunPose) {
    const t = this.t += dt
    this.actor.update(dt, t)
    const { left, right, tail, head, spin, body, lamp, light, glow, scarf, tassel } = this.model
    const run = p.mode === 'run' || this.treadmill > 0
    const kite = p.mode === 'kite'
    const speed = this.treadmill || p.speed
    const { cadence = 3, cadenceUp = 0.16, stride = 0.15, bounce = 0.07, lean = 0.4, arms = 1.05 } = this.motion ?? {}
    const frequency = cadence + cadenceUp * Math.max(0, speed - RUN.speed0)
    const step = this.stride += dt * Math.PI * 2 * frequency * Math.min(1, speed / RUN.speed0)
    // Project the desired foot travel onto the bent leg's reach.
    const legAngle = Math.asin(Math.min(0.98, stride / 0.19))
    const swing = Math.sin(step)
    const bank = p.hop * Math.sin(Math.PI * p.hopK)
    const hit = Math.sin(Math.PI * p.hitK) * (p.hit === 'bonk' ? 1 : 0.55)
    const tuck = Math.sin(Math.PI * (p.roll || p.flip))
    this.shadow.visible = p.mode === 'stand'
    spin.rotation.x = Math.PI * 2 * (p.roll || p.flip)
    // Turn about the middle of the tucked silhouette, keeping the crown off the paving.
    const curl = Math.sin(Math.PI * p.roll)
    spin.scale.setScalar(1 - 0.36 * curl)
    spin.position.y = 0.48 + 0.055 * curl
    if (run) {
      body.position.y += p.air ? 0 : bounce * swing ** 2
      body.rotation.set(lean - hit * 0.43, 0, bank * 0.26)
      head.rotation.set(-lean * 0.72 - 0.025 * Math.cos(2 * step) + hit * 0.28, p.lookBack * 1.41 - bank * 0.32, hit * 0.25)
      right.arm.rotation.set(swing * arms, 0, p.air ? 1.22 : 0.29)
    }
    if (kite) right.arm.rotation.z = Math.PI / 2
    for (const [s, leg] of [[-1, left], [1, right]] as const) {
      const reach = p.air ? s * 0.55 - 0.44 - 0.16 * Math.tanh(p.vy) : s * swing * legAngle
      leg.thigh.rotation.x = kite ? 0.36 + s * 0.26 * Math.sin(t * 5) : run ? reach - 1.24 * tuck : 0
      leg.shin.rotation.x = run ? 0.86 * Math.max(0, s * Math.cos(step)) + tuck : 0
    }
    scarf.rotation.x = (run || kite ? 0.45 : 0.08) + 0.18 * Math.sin(t * (run ? 15 : 4))
    scarf.rotation.y = run ? -0.45 : 0
    tail.rotation.y = 0.14 * Math.sin(t * 4) - (run ? 0.16 : 0)
    tail.rotation.x = (run ? 0.25 + swing * 0.16 : 0.09 * Math.sin(t * 3))
    if (lamp.visible) {
      left.arm.rotation.z = -1.56 - 0.12 * Math.sin(t * 4) - this.actor.armsUp * 0.25
      left.arm.rotation.x = run ? -0.35 + swing * arms * 0.2 : -0.19
    }
    // Hang from the grip, counter-rotating at the wrist even during a cheer.
    lamp.quaternion.copy(left.arm.quaternion).invert()
    lamp.rotateX(run ? 0.61 + 0.17 * Math.sin(step - 0.5) : 0.08 * Math.sin(t * 3))
    lamp.rotateZ(-0.24 + bank * 0.19)
    tassel.rotation.x = 0.28 * Math.sin(t * (run ? 14 : 5))
    glow.material.opacity = p.flame * (0.64 + 0.06 * Math.sin(t * 12))
    light.material.color.setScalar(0.24 + p.flame * (0.79 + 0.05 * Math.sin(t * 12)))
  }
}
