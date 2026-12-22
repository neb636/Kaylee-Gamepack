// Faces built outside the chibi rig, from a snowman to a cloud. The same painters and sliders as Look.eye.
// Each builder supplies only where the face is and which pair to wear. The lab reads these same starting props.
import { Group, Mesh, type BufferGeometry } from 'three'
import type { Bag } from '../dispose'
import { addEyes, elephantEye, eyeProps, MONKEY_EYE, ROUND_EYE } from './eyes'
import { withEye, type EyeProps } from './look'

export type EyePatch = Partial<EyeProps>

const elephant = (hide: string) => ({ ...ROUND_EYE.elephant, ...elephantEye(hide) })
const goose = { color: '#825126', iris: 0.94, irisX: 0.42, irisY: -0.17, pupil: 0.57 }

/** Hand-built characters start from the round style. These keys also identify them in the character lab. The animals
 *  that aren't here (the bay's other stickers, Jip, the seals, skuas and whales, the deer and the bison) keep their own simple
 *  ink eyes, the user's pick (2026-12-12). */
const pairs = {
  macaque: {
    color: '#71391F', iris: 0.9, pupil: 0.61, irisX: 0.32, irisY: -0.12, shine: 0.7, cheek: 0.12,
    brow: { style: 'soft', color: '#744635', length: 0.78, angle: -5, gap: 0.78 },
  },
  houhou: MONKEY_EYE,
  mali: { ...elephant('#B9B2BD'), hood: 0.16 },
  khanom: { ...elephant('#C7C0CA'), height: 1.01, pupil: 0.66, cheek: 0.21 },
  lamyai: { ...elephant('#C0B8C3'), tilt: 11, cheek: 0.23 },
  // The calf's eyes (CALVES.slate), a little sleepier on a grown buffalo.
  buffalo: {
    color: '#67361D', width: 0.93, height: 0.96, tilt: 3, iris: 0.99, irisX: 0, irisY: -0.25, pupil: 0.77, hood: 0.2, cheek: 0.38, shine: 0.59, lidLine: 0.68, lashes: true,
    brow: { style: 'swoop', color: '#281D29', thickness: 0.77, length: 0.89, gap: 2.18, angle: -14, arch: 0.18 },
  },
  gus: { ...goose, hood: 0.26, brow: { style: 'bold', color: '#857890', angle: 5, arch: 0.16, length: 0.86 } },
  goose: { ...goose, cheek: 0.2, brow: { style: 'comma', color: '#97869A', angle: -2 } },
  lulu: { color: '#CE3749', iris: 1.09, pupil: 0.76, irisX: 0.47, irisY: -0.17, tilt: 8, cheek: 0.16, brow: { style: 'soft', color: '#86B4B5', length: 0.82, angle: -4, soft: 0.48 } },
  'loon-chick': { color: '#503B39', iris: 1.06, pupil: 0.71, irisX: 0.36, irisY: -0.17, cheek: 0.13, brow: { style: 'dot', color: '#715A54', angle: -6 } },
  tuque: { color: '#363550', iris: 1.04, pupil: 0.74, irisX: 0.4, irisY: -0.16, cheek: 0.18, brow: { style: 'comma', color: '#54455A', gap: 0.8, angle: -3 } },
  porcupine: { color: '#613724', pupil: 0.65, irisX: 0.36, irisY: -0.17, hood: 0.37, brow: { style: 'soft', color: '#593323', angle: -7, hairs: 0.7, thickness: 1.6 } },
  peeper: { color: '#9C550F', iris: 1.09, irisX: 0.6, irisY: -0.11, pupil: 0.62, cheek: 0.16, brow: null },
  'barred-owl': { color: '#422D24', iris: 1.12, irisX: 0.64, irisY: -0.15, pupil: 0.8, hood: 0.2, brow: { style: 'line', color: '#554031', length: 0.78, thickness: 1.65 } },
  bat: { color: '#5C3440', iris: 1.02, pupil: 0.68, irisX: 0.47, irisY: -0.18, hood: 0.3, brow: { style: 'dot', color: '#382529' } },
  'snowy-owl': { color: '#FFBD26', iris: 1.15, irisX: 0.62, irisY: -0.14, pupil: 0.53, brow: { style: 'bold', color: '#80798F', angle: 4, length: 0.8, hairs: 0.65 } },
  fengfeng: { color: '#664578', iris: 1.03, pupil: 0.69, irisX: 0.42, irisY: -0.17, tilt: 8, lashes: true, brow: { style: 'comma', color: '#8367AB', angle: -6, gap: 1.25 } },
} satisfies Record<string, EyePatch>

export type ToyFace = keyof typeof pairs

export const isToyFace = (id: string): id is ToyFace => id in pairs

export function toyEye(id: ToyFace): EyePatch {
  return { style: 'round', ...pairs[id] }
}

interface Placement {
  R: number
  x: number
  y: number
  size: number
  /** Side-facing eyes turn farther round the head. Radians on the right. */
  yaw?: number
  /** Supply the surface for a separate face (a snowball) or a head with other moving parts. */
  face?: BufferGeometry[]
}

/** Paint directly on the head's solid/solidMix, before adding moving parts. Return the blink group. */
export function toyEyes(head: Group, bag: Bag, id: ToyFace, o: Placement, tried?: EyePatch): Group {
  const props = eyeProps(withEye(toyEye(id), tried ?? {}))
  const x = o.x * props.spacing
  const y = o.y + props.y * o.R
  const eyes = new Group()
  eyes.position.y = y
  const face = o.face ?? head.children.flatMap((g) => g instanceof Group ? g.children : [g])
    .filter((m): m is Mesh => m instanceof Mesh)
    .map((m) => m.geometry)
  const yaw = (x: number) => Math.sign(x) * (o.yaw ?? 0.14)
  // These smaller friends share scenes in flocks. A 256px picture still covers a close-up.
  const brows = addEyes(eyes, props, face, { x, y, size: o.size, R: o.R, yaw }, bag, 256)
  head.add(eyes)
  if (brows) head.add(brows)
  return eyes
}
