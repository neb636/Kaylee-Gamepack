// Bao Bao and Dou Dou in 3D: film actors on their looks (looks.ts), with what the rig has no shape for added on top,
// the way their 2D puppets wear it: Bao Bao's pink bow by her left ear (on screen), Dou Dou's pink bow on her right ear
// and the gold frog buttons down her red vest.
import { Group, Raycaster, Vector3, type Object3D } from 'three'
import { FilmActor } from '../../../engine3d/characters/actor'
import type { Rig } from '../../../engine3d/characters/animal'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import type { Bag } from '../../../engine3d/dispose'
import { P, solid, solidMix } from '../../../engine3d/geo'
import { CHINA_COLORS as C, CHINA_LOOKS } from './looks'

/** A bow: two puffy loops, a round knot and two short tails, `w` m wide, facing +z. */
function bow(bag: Bag, w: number, color: string, dark: string): Group {
  const s = w / 2
  const g = new Group()
  const lobe = (x: number) => P.sphere(0.5 * s, color, { at: [x * 0.5 * s, 0.04 * s, 0], rot: [0, 0, x * 0.32], scale: [1.05, 0.66, 0.42] }, 20)
  const tail = (x: number) => P.capsule(0.09 * s, 0.32 * s, color, { at: [x * 0.16 * s, -0.36 * s, 0.02 * s], rot: [0, 0, x * 0.5] })
  g.add(
    solidMix(
      [lobe(-1), lobe(1), tail(-1), tail(1), P.sphere(0.2 * s, color, { at: [0, 0, 0.08 * s], scale: [1, 1, 0.7] }, 14)],
      [P.sphere(0.2 * s, dark, { at: [-0.6 * s, 0.04 * s, 0.17 * s], scale: [1, 0.55, 0.2] }, 12), P.sphere(0.2 * s, dark, { at: [0.6 * s, 0.04 * s, 0.17 * s], scale: [1, 0.55, 0.2] }, 12)],
      bag,
      2,
    ),
  )
  return g
}

/** Where the front of the body is at height `y` (rig-local, on the middle line). */
function frontAt(rig: Rig, y: number): number {
  rig.root.updateMatrixWorld(true)
  const ray = new Raycaster(rig.root.localToWorld(new Vector3(0, y, 2)), new Vector3(0, 0, -1))
  const torso = rig.body.children[0] as Object3D
  const hit = ray.intersectObject(torso, true)[0]
  return hit ? rig.root.worldToLocal(hit.point.clone()).z : rig.radius
}

/** Bao Bao or Dou Dou as a film actor (voice 'baobao' / 'doudou'), bows and buttons on. Hidden until a film places
 *  her, like every actor. */
export function chinaFriend(id: 'baobao' | 'doudou', bag: Bag, eye?: Partial<EyeProps>): FilmActor {
  const look = CHINA_LOOKS[id]
  const a = new FilmActor(eye ? { ...look, eye: withEye(look.eye, eye) } : look, bag, { voice: id })
  const rig = a.rig
  const { R, headY } = rig.face
  if (id === 'baobao') {
    // Her bow sits up by her left ear (on screen: her right, -x), tipped toward it.
    const b = bow(bag, 0.95 * R, C.pandaBow, C.pandaBowDark)
    b.position.set(-0.58 * R, headY + 0.66 * R, 0.42 * R)
    b.rotation.set(-0.25, -0.35, 0.4)
    rig.head.add(b)
  } else {
    // Her bow on top of her right ear (on screen), tipped out.
    const b = bow(bag, 0.85 * R, C.pupBow, '#F07AA6')
    b.position.set(0.66 * R, headY + 0.62 * R, 0.4 * R)
    b.rotation.set(-0.25, 0.4, -0.4)
    rig.head.add(b)
    // Two gold frog buttons down the front of her vest.
    const H = a.height
    for (const [i, y] of [0.4, 0.33].entries()) {
      const z = frontAt(rig, y * H)
      const f = new Group()
      f.position.set(0.004 * H * i, y * H, z + 0.002)
      const w = 0.07 * H
      f.add(solid(P.torus(0.2 * w, 0.055 * w, C.gold, { at: [-0.22 * w, 0, 0], scale: [1.25, 0.75, 1] }), bag, 1.5))
      f.add(solid(P.torus(0.2 * w, 0.055 * w, C.gold, { at: [0.22 * w, 0, 0], scale: [1.25, 0.75, 1] }), bag, 1.5))
      f.add(solid(P.sphere(0.1 * w, C.gold, {}, 10), bag, 1.5))
      rig.body.add(f)
    }
  }
  return a
}
