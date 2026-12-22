// Dad rebuilt by hand, on trial in the character lab (`#/world/characters/dad-head`; docs/3d-models.md, "Dad and Mom, rebuilt"):
// his head here, his body in dad-body.ts. The game's Dad (dad-model.ts) doesn't use them.
//
// Tripo's Dad is one 1024 px picture wrapped round a rough mesh, so close up every color edge is a row of pixels. Here
// each color is a smooth piece of its own (scripts/dad-head.py traces them from the old head in Blender) with a plain
// color from this file, so an edge is as sharp as the screen. (His blush has no edge: finish.ts fades it out.) The eyes are the shared ones every animal has (eyes.ts).
// Every pivot is still the old Dad's.
import { Group } from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../engine3d/characters/eyes'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import type { Bag } from '../../../engine3d/dispose'
import { DAD_WORN, dadBodyGlb } from './dad-body'
import { buildDadRig, DAD_SIZE } from './dad-model'
import { FINISHES, type Blush, type Finish } from './finish'
import { glbModel } from './glb'
import { sculptedBrows } from './model-face'
import url from './models/dad-head.glb?url'
import { allReady, blushAt, wearBody, wearHead, wearSmile, type HeadPieces, type Smile } from './rebuilt'

/** His blush, in model meters from the head pivot: strong in the middle, gone well before his nose and ears. */
const BLUSH: Blush = { color: '#FF97A3', at: [0.127, 0.084, 0.175], turn: 0.67, wide: 0.069, tall: 0.048, core: 0.22, strength: 0.92 }
const FACE: Finish = { ...FINISHES.skin, blush: blushAt(BLUSH, DAD_SIZE) }

/** Every piece of his head: its color, and what it's made of. */
const PIECES: HeadPieces = {
  face: ['#C6EDCF', FACE],
  muzzle: ['#FBEBE0', FACE],
  ears: ['#C6EDCF', FINISHES.skin],
  ears_in: ['#FF929A', FINISHES.skin],
  hair: ['#94644A', FINISHES.hair],
  brow_L: ['#6E4A39', FINISHES.hair],
  brow_R: ['#6E4A39', FINISHES.hair],
  horn: ['#FFC224', FINISHES.horn],
  nose: ['#FF8792', FINISHES.horn],
  nostrils: ['#7A3340', FINISHES.hair],
}

/** His own eyes, measured on the Tripo Dad's: wide, a flat slate-blue iris right up by the nose with the white all on the
 *  outside, a small crisp pupil, one shine on the nose's side of each, a dark lid line, no lashes. */
export const DAD_EYE: Partial<EyeProps> = {
  style: 'round', plain: 1, color: '#566A8A', width: 1.02, height: 0.83, iris: 1.03, irisX: 0, irisY: -0.22, pupil: 0.52,
  spacing: 1.12, hood: 0, cheek: 0, tilt: 7, lidLine: 0.8, rim: 0, shine: 0.9, lashes: false, brow: null,
}

// Model meters, from the head pivot (three.js axes): the middle of each eye, the eyes' half-height and his head's radius;
// then his smile.
const EYE = { x: 0.0755, y: 0.143, size: 0.0355, R: 0.21 }
const SMILE: Smile = { y: 0.084, r: 0.03, arc: 0.8, thick: 0.0036, front: 0.144, color: '#4A2A22' }

export const dadHeadGlb = glbModel(url, 'dad-head.glb', 'dadHeadReady')
/** Resolves once his new head and body are loaded. */
export const dadHeadReady = allReady([dadHeadGlb, dadBodyGlb])

/** Dad with his rebuilt head and body. `tried`: the lab's eye props over his own. */
export function buildDadHeadRig(dad: GLTF, bag: Bag, tried: Partial<EyeProps> = {}): Rig {
  const S = DAD_SIZE
  const rig = buildDadRig(dad, bag)
  const { head } = rig
  head.clear()
  wearBody(rig, dadBodyGlb, DAD_WORN, S, bag)
  const skin = wearHead(head, dadHeadGlb, PIECES, ['face', 'muzzle'], S, bag)

  // His eyes, laid on his face like every animal's.
  const eyes = new Group()
  const look = eyeProps(withEye(DAD_EYE, tried))
  const [x, y] = [EYE.x * S * look.spacing, (EYE.y + look.y * EYE.R) * S]
  eyes.position.y = y
  const painted = addEyes(eyes, look, skin, { x, y, size: EYE.size * S, R: EYE.R * S, yaw: (at) => Math.sign(at) * 0.12 }, bag, 1024)
  head.add(eyes)
  if (painted) head.add(painted)
  eyes.userData.eyeBox = { ...rig.eyes.userData.eyeBox }

  const smile = wearSmile(head, skin, SMILE, S, bag)
  const brows = sculptedBrows(head, 0.032 * S)
  return {
    ...rig,
    ...smile,
    eyes,
    // (The barber still works on the old head.)
    barber: undefined,
    act: brows,
  }
}
