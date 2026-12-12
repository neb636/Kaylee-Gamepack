// Faces built outside the chibi rig, from a snowman to a cloud. The same painters and sliders as Look.eye.
// Each builder supplies only where the face is and which pair to wear. The lab reads these same starting props.
import { Group, Mesh, type BufferGeometry } from 'three'
import type { Bag } from '../dispose'
import { addEyes, elephantEye, eyeProps, liftBrow, monkeyEye, ROUND_EYE } from './eyes'
import { withEye, type EyeProps } from './look'

export type EyePatch = Partial<EyeProps>

const elephant = (hide: string) => ({ ...ROUND_EYE.elephant, ...elephantEye(hide) })
const seal = { color: '#3A2B2D', iris: 1.08, irisX: 0.5, pupil: 0.77, irisY: -0.15, cheek: 0.15 }
const goose = { color: '#825126', iris: 0.94, irisX: 0.42, irisY: -0.17, pupil: 0.57 }
const whale = { color: '#263957', iris: 1.01, irisX: 0.48, pupil: 0.68, irisY: -0.18, cheek: 0.14 }

/** Hand-built characters start from the round style. These keys also identify them in the character lab. */
const pairs = {
  mali: { ...elephant('#B9B2BD'), hood: 0.16 },
  khanom: { ...elephant('#C7C0CA'), height: 1.01, pupil: 0.66, cheek: 0.21 },
  lamyai: { ...elephant('#C0B8C3'), tilt: 11, cheek: 0.23 },
  jip: { color: '#975022', pupil: 0.6, irisX: 0.36, irisY: -0.19, cheek: 0.18, tilt: 9, brow: { style: 'bold', color: '#FFF4DB', length: 0.87, thickness: 1.34, arch: 0.13, hairs: 0.4 } },
  // Bay stickers. The crab and mudskipper have eyes on stalks with no forehead for a brow.
  crab: { color: '#47273B', pupil: 0.74, irisX: 0.64, irisY: -0.16, brow: null },
  mudskipper: { color: '#984220', pupil: 0.66, irisX: 0.6, irisY: -0.16, hood: 0.27, brow: null },
  lizard: { color: '#BC741F', pupil: 0.53, irisX: 0.53, irisY: -0.16, hood: 0.33, brow: { style: 'dot', color: '#FFDF86' } },
  needlefish: { color: '#237971', pupil: 0.68, irisX: 0.48, irisY: -0.1, brow: null },
  eagle: { color: '#B25C15', pupil: 0.51, irisX: 0.36, irisY: -0.16, hood: 0.25, brow: { style: 'bold', color: '#62536C', angle: 5, length: 0.76 } },
  kingfisher: { color: '#423457', pupil: 0.71, irisX: 0.37, irisY: -0.15, brow: { style: 'dot', color: '#DDFBFF', gap: 0.85, angle: 7 } },
  macaque: { ...ROUND_EYE.monkey, ...monkeyEye('#B9A28E') },
  cat: { color: '#308378', pupil: 0.63, irisX: 0.36, irisY: -0.17, tilt: 13, cheek: 0.15, brow: { style: 'comma', color: '#995132', angle: -3, hairs: 0.56 } },
  porpoise: { ...whale, brow: { style: 'comma', color: '#626184', angle: -4 } },
  nari: { ...whale, color: '#545284', lashes: true, brow: { style: 'soft', color: '#5E6080', gap: 1.2, angle: -5 } },
  'leopard-seal': { ...seal, cheek: 0.28, brow: { style: 'comma', color: '#454360', angle: 3 } },
  'weddell-seal': { ...seal, hood: 0.26, brow: { style: 'soft', color: '#555367', angle: -4, length: 0.83 } },
  'elephant-seal': { ...seal, hood: 0.34, height: 0.87, brow: { style: 'bushy', color: '#684C3C', angle: -6, length: 0.89 } },
  skua: { color: '#844516', irisX: 0.42, irisY: -0.16, hood: 0.24, brow: { style: 'swoop', color: '#452C28', angle: -4 } },
  'skua-chick': { color: '#452D2A', iris: 1.02, irisX: 0.4, irisY: -0.17, pupil: 0.72, brow: { style: 'dot', color: '#726052', angle: -3 } },
  humpback: { ...whale, brow: { style: 'soft', color: '#243349', angle: -5, thickness: 1.4 } },
  gus: { ...goose, hood: 0.26, brow: { style: 'bold', color: '#857890', angle: 5, arch: 0.16, length: 0.86 } },
  goose: { ...goose, cheek: 0.2, brow: { style: 'comma', color: '#97869A', angle: -2 } },
  lulu: { color: '#CE3749', iris: 1.09, pupil: 0.76, irisX: 0.47, irisY: -0.17, tilt: 8, cheek: 0.16, brow: { style: 'soft', color: '#86B4B5', length: 0.82, angle: -4, soft: 0.48 } },
  'loon-chick': { color: '#503B39', iris: 1.06, pupil: 0.71, irisX: 0.36, irisY: -0.17, cheek: 0.13, brow: { style: 'dot', color: '#715A54', angle: -6 } },
  tuque: { color: '#363550', iris: 1.04, pupil: 0.74, irisX: 0.4, irisY: -0.16, cheek: 0.18, brow: { style: 'comma', color: '#54455A', gap: 0.8, angle: -3 } },
  porcupine: { color: '#613724', pupil: 0.65, irisX: 0.36, irisY: -0.17, hood: 0.37, brow: { style: 'soft', color: '#593323', angle: -7, hairs: 0.7, thickness: 1.6 } },
  peeper: { color: '#9C550F', iris: 1.09, irisX: 0.6, irisY: -0.11, pupil: 0.62, cheek: 0.16, brow: null },
  deer: { color: '#542D22', iris: 1.02, pupil: 0.7, irisX: 0.42, irisY: -0.19, tilt: 12, lashes: true, brow: { style: 'soft', color: '#75442A', gap: 1.25, angle: -6, length: 0.82 } },
  'barred-owl': { color: '#422D24', iris: 1.12, irisX: 0.64, irisY: -0.15, pupil: 0.8, hood: 0.2, brow: { style: 'line', color: '#554031', length: 0.78, thickness: 1.65 } },
  bat: { color: '#5C3440', iris: 1.02, pupil: 0.68, irisX: 0.47, irisY: -0.18, hood: 0.3, brow: { style: 'dot', color: '#382529' } },
  'snowy-owl': { color: '#FFBD26', iris: 1.15, irisX: 0.62, irisY: -0.14, pupil: 0.53, brow: { style: 'bold', color: '#80798F', angle: 4, length: 0.8, hairs: 0.65 } },
  bison: { color: '#A56A28', irisX: 0.46, irisY: -0.2, hood: 0.3, brow: { style: 'bushy', color: '#966952', angle: -3, length: 0.95 } },
  beluga: { ...whale, brow: { style: 'comma', color: '#746E90', angle: -4 } },
  orca: { ...whale, brow: null },
  fengfeng: { color: '#664578', iris: 1.03, pupil: 0.69, irisX: 0.42, irisY: -0.17, tilt: 8, lashes: true, brow: { style: 'comma', color: '#8367AB', angle: -6, gap: 1.25 } },
} satisfies Record<string, EyePatch>

export type ToyFace = keyof typeof pairs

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
  /** Raise one brow for an inquisitive look, in head-local units. */
  raise?: number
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
    .filter((m): m is Mesh => m instanceof Mesh && m.userData.hull === undefined)
    .map((m) => m.geometry)
  const yaw = (x: number) => Math.sign(x) * (o.yaw ?? 0.14)
  // These smaller friends share scenes in flocks. A 256px picture still covers a close-up.
  const brows = addEyes(eyes, props, face, { x, y, size: o.size, R: o.R, yaw }, bag, 256)
  if (brows && o.raise) liftBrow(brows, 1, o.raise)
  head.add(eyes)
  if (brows) head.add(brows)
  return eyes
}
