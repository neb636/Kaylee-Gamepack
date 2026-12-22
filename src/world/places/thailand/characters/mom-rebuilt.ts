// Mom rebuilt by hand, on trial in the character lab (`#/world/characters/mom-rebuilt`; docs/3d-models.md, "Dad and Mom,
// rebuilt"), the way Dad was (dad-head.ts): smooth pieces from Blender (scripts/mom-head.py, scripts/mom-body.py), each
// one plain color from this file, in place of the Tripo model's painted texture, so an edge is as sharp as the screen.
// Her eyes are the shared painted ones (eyes.ts), which were drawn after the Tripo Mom's. The game's Mom (mom-model.ts)
// doesn't use any of this. Every pivot, arm pose and hand is still hers.
import { Group } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../engine3d/characters/eyes'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import type { Bag } from '../../../engine3d/dispose'
import { FINISHES, type Blush, type Finish } from './finish'
import { glbModel } from './glb'
import { sculptedBrows } from './model-face'
import { buildMomRig, MOM_SIZE, momGlasses, NECK_Y, NECK_Z } from './mom-model'
import bodyUrl from './models/mom-body.glb?url'
import headUrl from './models/mom-head.glb?url'
import { allReady, blushAt, wearBody, wearHead, wearSmile, type HeadPieces, type Row, type Smile, type Worn } from './rebuilt'

const CREAM = '#FACCA6'
const HAIR = '#6E3818'
const PINK = '#F43C94'
const SEAM = '#D92F80'
const PURPLE = '#A94CA8'

/** Her blush, in model meters from the head pivot. */
const BLUSH: Blush = { color: '#F58A9B', at: [0.121, 0.073, 0.152], turn: 0.72, wide: 0.056, tall: 0.043, core: 0.15, strength: 0.8 }
const FACE: Finish = { ...FINISHES.skin, blush: blushAt(BLUSH, MOM_SIZE) }

/** Every piece of her head: its color, and what it's made of. */
const HEAD: HeadPieces = {
  face: [CREAM, FACE],
  ears: [CREAM, FINISHES.skin],
  ears_in: ['#F5AC80', FINISHES.skin],
  hair: [HAIR, FINISHES.hair],
  nape: [HAIR, FINISHES.hair],
  cheek_curls: [HAIR, FINISHES.hair],
  nape_curls: [HAIR, FINISHES.hair],
  bun: [HAIR, FINISHES.hair],
  bun_band: [HAIR, FINISHES.hair],
  brow_L: [HAIR, FINISHES.hair],
  brow_R: [HAIR, FINISHES.hair],
  horn: ['#F7B51E', FINISHES.horn],
  nose: ['#EC7A8C', FINISHES.horn],
}

const arm = (s: 'L' | 'R'): Row[] => [
  [FINISHES.skin, { [`arm_skin${s}`]: CREAM, [`arm_hoof${s}`]: PURPLE }],
  [FINISHES.dress, { [`sleeve${s}`]: PINK }],
]
const leg = (s: 'L' | 'R'): Row[] => [[FINISHES.skin, { [`leg_skin${s}`]: CREAM, [`leg_hoof${s}`]: PURPLE }]]
/** What hangs on each pivot of her body. */
const WORN = {
  body: [
    [FINISHES.dress, { dress: PINK, waist: SEAM }],
    [FINISHES.skin, { neck: CREAM }],
  ],
  armL: arm('L'),
  armR: arm('R'),
  legL: leg('L'),
  legR: leg('R'),
  tail: [[FINISHES.hair, { tail_swish: HAIR }]],
} satisfies Worn

/** Her eyes: the shared painted ones in her dark brown, with lashes. */
export const MOM_EYE: Partial<EyeProps> = { style: 'painted', color: '#6E3414', lashes: true, brow: null }

// Model meters, from the head pivot (three.js axes): the middle of each eye, the eyes' half-height and her head's radius;
// then her smile.
const EYE = { x: 0.0835, y: 0.131, size: 0.0355, R: 0.21 }
const SMILE: Smile = { y: 0.084, r: 0.032, arc: 0.85, thick: 0.0036, front: 0.15, color: '#5A2A2A' }

export const momHeadGlb = glbModel(headUrl, 'mom-head.glb', 'momRebuiltReady')
export const momBodyGlb = glbModel(bodyUrl, 'mom-body.glb', 'momRebuiltReady')
/** Resolves once her new head and body are loaded. */
export const momRebuiltReady = allReady([momHeadGlb, momBodyGlb])

/** Mom with her rebuilt head and body. `tried`: the lab's eye props over her own. */
export function buildMomRebuiltRig(mom: GLTF, bag: Bag, tried: Partial<EyeProps> = {}): Rig {
  const S = MOM_SIZE
  const rig = buildMomRig(mom, bag)
  const { head } = rig
  head.clear()
  wearBody(rig, momBodyGlb, WORN, S, bag)
  const skin = wearHead(head, momHeadGlb, HEAD, ['face'], S, bag)

  const eyes = new Group()
  const look = eyeProps(withEye(MOM_EYE, tried))
  const [x, y] = [EYE.x * S * look.spacing, (EYE.y + look.y * EYE.R) * S]
  eyes.position.y = y
  const painted = addEyes(eyes, look, skin, { x, y, size: EYE.size * S, R: EYE.R * S, yaw: (at) => Math.sign(at) * 0.12 }, bag, 1024)
  head.add(eyes)
  if (painted) head.add(painted)
  eyes.userData.eyeBox = { ...rig.eyes.userData.eyeBox }

  // Her glasses, traced on the new face (which they take in model meters from her feet).
  const face = bag.add(mergeGeometries(skin)).scale(1 / S, 1 / S, 1 / S).translate(0, NECK_Z, -NECK_Y)
  const glasses = momGlasses(face, bag, 14)
  glasses.name = 'glasses'
  glasses.scale.setScalar(S)
  head.add(glasses)

  const smile = wearSmile(head, skin, SMILE, S, bag)
  return {
    ...rig,
    ...smile,
    eyes,
    ears: ['ears', 'ears_in'].map((n) => head.getObjectByName(n)!),
    act: sculptedBrows(head, 0.031 * S),
  }
}
