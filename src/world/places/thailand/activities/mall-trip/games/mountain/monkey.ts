// Lopburi macaques watch her from the climbing wall. A tap gets a trick:
//   flip       a backflip on the spot
//   scratch    scratches its head, puzzled
//   swing      round the top rail, upside down and back up
//   raspberry  leaps out beside a hold, blows a raspberry, and leaps back
//   ears       covers its ears (the bell)
//   cheer      both arms up, bouncing
import { Group, Vector3 } from 'three'
import { bell, clamp, span } from '../../../../../../../sdk'
import { P, solid } from '../../../../../../engine3d/geo'
import type { Bag } from '../../../../../../engine3d/dispose'
import { seatedMacaque } from '../../../../characters/macaque'

export type MonkeyTrick = 'flip' | 'scratch' | 'swing' | 'raspberry' | 'ears' | 'cheer'

export class Monkey {
  readonly root: Group
  private monkey: ReturnType<typeof seatedMacaque>
  private tongue: Group
  private trick: { kind: MonkeyTrick; t: number; dur: number; to?: Vector3; from?: Vector3 } | null = null
  private home = new Vector3()
  private face = 0
  private look: Vector3 | null = null
  private phase = Math.random() * 6

  constructor(bag: Bag, pick: string) {
    // The flip turns around the hips, above the ledge.
    this.monkey = seatedMacaque(bag, { height: 0.56, fur: '#A8774F', light: '#F6D9B8', dark: '#7E5434', ear: '#FFB8A8' }, { pivot: 0.135, shadow: false })
    this.root = this.monkey.root
    this.root.userData.pick = pick
    this.tongue = solid(P.sphere(0.03, '#FF7FA0', { scale: [1, 0.5, 1.4] }), bag)
    this.tongue.position.set(...this.monkey.face.mouth)
    this.tongue.scale.setScalar(0.01)
    this.monkey.head.add(this.tongue)
  }

  place(at: [number, number, number] | Vector3, face: number) {
    if (at instanceof Vector3) this.home.copy(at)
    else this.home.set(...at)
    this.face = face
    this.root.position.copy(this.home)
    this.root.rotation.y = face
  }
  get position() {
    return this.root.position
  }
  get busy() {
    return !!this.trick
  }
  lookAt(p: Vector3 | null) {
    this.look = p
  }

  /** A trick (`to`: where to leap for a raspberry). */
  play(kind: MonkeyTrick, to?: Vector3) {
    if (this.trick && this.trick.kind === 'raspberry') return
    const dur = { flip: 0.9, scratch: 1.3, swing: 1.4, raspberry: 2.0, ears: 1.4, cheer: 1.4 }[kind]
    this.trick = { kind, t: 0, dur, to: to?.clone(), from: this.home.clone() }
  }

  update(dt: number, t: number) {
    const { body: b, head, armL, armR, tail, life } = this.monkey
    const tr = this.trick
    life.update(dt)
    // Idle: breathing, the tail swinging, a little sway.
    const breath = Math.sin(t * 2.4 + this.phase)
    b.scale.set(1, 1 + 0.03 * breath, 1)
    b.rotation.set(0, 0, Math.sin(t * 1.1 + this.phase) * 0.05)
    b.position.y = 0.135
    tail.rotation.set(0, 0, Math.sin(t * 1.7 + this.phase) * 0.35)
    armL.scale.y = armR.scale.y = 1
    armL.rotation.set(0, 0, -0.2)
    armR.rotation.set(0, 0, 0.2)
    this.tongue.scale.setScalar(0.01)
    this.root.position.copy(this.home)
    this.root.rotation.set(0, this.face, 0)
    // Watching her: the head turns (a little) toward her.
    let hy = 0
    if (this.look) {
      const dx = this.look.x - this.root.position.x
      const dz = this.look.z - this.root.position.z
      const want = Math.atan2(dx, dz) - this.face
      hy = clamp(Math.atan2(Math.sin(want), Math.cos(want)), -0.8, 0.8)
    }
    head.rotation.set(0, hy, 0)
    if (!tr) return
    tr.t += dt
    const k = clamp(tr.t / tr.dur)
    switch (tr.kind) {
      case 'flip': {
        const air = span(k, 0.15, 0.85)
        b.position.y += bell(air) * 0.45 - 0.06 * bell(span(k, 0, 0.15))
        b.rotation.x = -air * Math.PI * 2
        armL.rotation.z = -1.6 * bell(k)
        armR.rotation.z = 1.6 * bell(k)
        break
      }
      case 'scratch':
        armR.scale.y = 1.45
        armR.rotation.set(0.15, 0, 2.16 + Math.sin(tr.t * 26) * 0.15)
        head.rotation.z = 0.25 * bell(k)
        break
      case 'swing': {
        // Round the rail (it pivots at its hands, up over the rail).
        const a = span(k, 0.05, 0.9) * Math.PI * 2
        this.root.position.y = this.home.y + 0.28 - Math.cos(a) * 0.28
        this.root.position.z = this.home.z + Math.sin(a) * 0.28
        b.rotation.x = -a
        armL.rotation.z = -1.9
        armR.rotation.z = 1.9
        break
      }
      case 'raspberry': {
        // Leap out beside the hold, blow a raspberry, leap back.
        const to = tr.to ?? this.home
        const out = span(k, 0, 0.22)
        const back = span(k, 0.78, 1)
        const p = new Vector3().lerpVectors(this.home, to, out * (1 - back))
        p.y += (bell(out) + bell(back)) * 0.35
        this.root.position.copy(p)
        this.root.rotation.y = 0
        const blow = span(k, 0.28, 0.7)
        this.tongue.scale.setScalar(Math.max(0.01, bell(blow) * 1.2))
        head.rotation.set(0, Math.sin(tr.t * 30) * 0.12 * bell(blow), 0)
        armL.rotation.z = -1.8 * bell(blow)
        armR.rotation.z = 1.8 * bell(blow)
        break
      }
      case 'ears':
        armL.scale.y = armR.scale.y = 1.45
        armL.rotation.set(0.15, 0, -2.16)
        armR.rotation.set(0.15, 0, 2.16)
        head.rotation.z = Math.sin(tr.t * 18) * 0.12
        break
      case 'cheer':
        b.position.y += Math.abs(Math.sin(tr.t * 9)) * 0.12
        armL.rotation.z = -1.6
        armR.rotation.z = 1.6
        break
    }
    if (k >= 1) this.trick = null
  }
}
