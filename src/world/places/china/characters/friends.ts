// The party guests share their looks with the character lab. Bao Bao also wears her puppet's pink bow.
import { Group } from 'three'
import { FilmActor } from '../../../engine3d/characters/actor'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import type { Bag } from '../../../engine3d/dispose'
import { P, solidMix } from '../../../engine3d/geo'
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
    ),
  )
  return g
}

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
  }
  return a
}
