// Hou Hou in 3D: the golden snub-nosed monkey from China's 2D puppet (puppets/HouHou.tsx), on the chibi rig
// (engine3d/characters/animal.ts), carrying Ye Ye's lantern. The world hands him a pose every frame (`RunPose`) and he
// eases into it.
//
// GREYBOX: the bare rig's monkey with a bob and swinging arms, so the runner can be played while he is built. The
// `HouHou` class's public surface (root, flame, update, RunPose) is what the world uses; keep it.
import { Group, Mesh, SphereGeometry, Vector3 } from 'three'
import { buildAnimal, type Rig } from '../../../../engine3d/characters/animal'
import type { Bag } from '../../../../engine3d/dispose'
import { toon } from '../../../../engine3d/toon'

/** What he's doing this frame. */
export interface RunPose {
  /** 'run' along the wall, 'stand' (films, the summit), 'kite' hanging from the dragon kite's string. */
  mode: 'run' | 'stand' | 'kite'
  /** Forward speed (m/s): how fast his legs go. */
  speed: number
  /** In the air (a jump or off a cart roof), and how fast he's rising (m/s, negative falling). */
  air: boolean
  vy: number
  /** How far through a roll he is (0 not rolling .. 1 done). */
  roll: number
  /** A lane hop: which way (-1 left, 1 right, 0 none) and how far through (0..1). */
  hop: number
  hopK: number
  /** A bump: what kind and how far through it (0..1). */
  hit: 'none' | 'stumble' | 'bonk'
  hitK: number
  /** How big the lantern's flame is (0 an ember .. 1 full). */
  flame: number
  /** Looking back over his shoulder (0 no .. 1 right round), when Feng Feng is close behind. */
  lookBack: number
}

export const MONKEY_HEIGHT = 0.95

export class HouHou {
  readonly root = new Group()
  readonly rig: Rig
  /** The lantern's flame (where the fire leaps from to light a tower). */
  readonly flame: Mesh
  private t = 0

  constructor(bag: Bag) {
    this.rig = buildAnimal({ species: 'monkey', height: MONKEY_HEIGHT, fur: '#E9A23B', light: '#9FD3F0', dark: '#8A5A2B' }, bag)
    this.root.add(this.rig.root)
    this.flame = new Mesh(bag.add(new SphereGeometry(0.09, 10, 8)), toon('#FFB13B'))
    this.flame.position.set(0.32, 0.55, 0.12)
    this.root.add(this.flame)
  }

  /** The flame's place in the world (for the fireball). */
  flameAt(out = new Vector3()) {
    return this.flame.getWorldPosition(out)
  }

  update(dt: number, p: RunPose) {
    this.t += dt * (p.mode === 'run' ? Math.max(4, p.speed * 1.1) : 2)
    const r = this.rig
    const run = p.mode === 'run' && !p.air && p.roll === 0
    r.body.position.y = run ? Math.abs(Math.sin(this.t)) * 0.06 : 0
    r.armL.rotation.x = run ? Math.sin(this.t) * 0.9 : 0
    r.armR.rotation.x = run ? -Math.sin(this.t) * 0.9 : 0
    r.root.rotation.x = p.roll > 0 ? p.roll * Math.PI * 2 : 0
    r.root.rotation.z = -p.hop * Math.sin(p.hopK * Math.PI) * 0.25
    this.flame.scale.setScalar(0.4 + 0.6 * p.flame)
  }
}
