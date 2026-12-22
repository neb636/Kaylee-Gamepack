// Kaylee's unicorn rebuilt by hand, on trial in the character lab (`#/world/characters/kaylee-rebuilt`; docs/3d-models.md,
// "Kaylee, rebuilt"), the way Dad and Mom were: smooth pieces from Blender (scripts/kaylee-head.py,
// scripts/kaylee-body.py), each one plain color from this file, in place of the Tripo model's painted texture, so an edge
// is as sharp as the screen. Her eyes are the shared ones (eyes.ts), in a style traced off the Tripo Kaylee's.
// The game's Kaylee (model.ts) doesn't use any of this. Every pivot, arm pose, hand and wardrobe fit is still hers.
import { Color, Float32BufferAttribute, Group, Mesh, Skeleton, SkinnedMesh, SRGBColorSpace, Uint16BufferAttribute, type Bone, type BufferAttribute, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../engine3d/characters/eyes'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import { expressiveMouth } from '../../../engine3d/characters/mouth'
import type { Bag } from '../../../engine3d/dispose'
import { smoothstep } from '../../../../sdk/math'
import { FINISHES, type Blush, type Finish } from './finish'
import { glbModel } from './glb'
import { BANDS, bandsOf, buildModelRig } from './model'
import bodyUrl from './models/kaylee-body.glb?url'
import headUrl from './models/kaylee-head.glb?url'
import { ARM } from './model-wear'
import { allReady, wearBody, wearHead, wearSmile, type HeadPieces, type Row, type Smile, type Worn } from './rebuilt'
import { DEFAULT_PAINT, PAINTS, type PaintColor, type PaintPart } from './style'

const LILAC = '#B795F2'
const CREAM = '#FFE6DF'
const HAIR = '#6B3E22'
const TIPS = '#A9703E'
const PINK = '#F987C3'
const MINT = '#93E0BD'
const LIGHT = '#FC9BD2'
const DEEP = '#F57ABD'
const PURPLE = '#8C49B8'

/** Her right shoulder, from her feet (three.js axes): the pivot her arm turns on. */
const SHOULDER = [0.11, 0.4, 0.04]

/** What she's made of: matte, as the Tripo model was. The other toys' satin shine (FINISHES) made her look like plastic;
 *  the light and the soft sheen the scene's own look gives everything are enough. */
const SKIN: Finish = { sheen: 0, wide: 16 }
const HORN: Finish = { sheen: 0, wide: 14 }
const STRANDS: Finish = { sheen: 0, wide: 9 }
const CLOTH: Finish = { ...FINISHES.dress, sheen: 0 }

/** Her blush, in meters from the head pivot. */
const BLUSH: Blush = { color: '#F78F97', at: [0.1428, 0.0925, 0.185], turn: 0.62, wide: 0.038, tall: 0.031, core: 0.66, strength: 0.9 }
const MASK: Finish = { ...SKIN, blush: BLUSH }

/** Every piece of her head: its color, and what it's made of. (The names start like the Tripo model's: the paint pots,
 *  bandsOf, and the wardrobe go by them.) */
const HEAD: HeadPieces = {
  face: [SKIN, { face: LILAC }],
  face_mask: [MASK, { face_mask: CREAM }],
  ear_L: [SKIN, { ear_L: LILAC }],
  ear_R: [SKIN, { ear_R: LILAC }],
  ear_in_L: [SKIN, { ear_in_L: '#F9969B' }],
  ear_in_R: [SKIN, { ear_in_R: '#F9969B' }],
  hair: [STRANDS, { hair: HAIR }],
  hair_bangs: [STRANDS, { hair_bangs: HAIR }],
  hair_pink: [STRANDS, { hair_pink: PINK }],
  hair_mint: [STRANDS, { hair_mint: MINT }],
  braid_plait: [STRANDS, { braid_plait: PINK }],
  braid_tie: [STRANDS, { braid_tie: PINK }],
  braid_tuft: [STRANDS, { braid_tuft: PINK }],
  horn: [HORN, { horn: '#F5AE42' }],
  nose: [HORN, { nose: '#F5909A' }],
}

const arm = (s: 'L' | 'R'): Row[] => [[SKIN, { [`arm_skin${s}`]: LILAC, [`arm_hoof${s}`]: PURPLE }], [CLOTH, { [`arm_cuff${s}`]: DEEP }]]
const leg = (s: 'L' | 'R'): Row[] => [[SKIN, { [`leg_skin${s}`]: LILAC, [`leg_hoof${s}`]: PURPLE }]]
/** What hangs on each pivot of her body. (Her sleeves are part of the dress, and bend with her arms: bendSleeves.) */
const WORN = {
  body: [
    [CLOTH, { body_light: LIGHT, body_deep: DEEP, body_hem: LIGHT, body_collar: LIGHT }],
    [SKIN, { body_neck: CREAM }],
  ],
  armL: arm('L'),
  armR: arm('R'),
  legL: leg('L'),
  legR: leg('R'),
  tail: [[STRANDS, { tail_swish: HAIR }]],
} satisfies Worn

/** Her eyes: drawn like the ones on her Tripo model (eyes.ts, `doll`). */
export const KAYLEE_EYE: Partial<EyeProps> = { style: 'doll', color: '#683317', pupil: 0.62, tilt: 4, lashes: true, brow: null }

// Meters from the head pivot (three.js axes): the middle of each eye, the eyes' half-height and her head's radius; then
// her smile.
const EYE = { x: 0.117, y: 0.149, size: 0.0409, R: 0.24 }
const SMILE: Smile = { y: 0.116, r: 0.03, arc: 0.85, thick: 0.0032, front: 0.16, color: '#7A3E22' }

export const kayleeHeadGlb = glbModel(headUrl, 'kaylee-head.glb', 'kayleeRebuiltReady')
export const kayleeBodyGlb = glbModel(bodyUrl, 'kaylee-body.glb', 'kayleeRebuiltReady')
/** Resolves once her new head and body are loaded. */
export const kayleeRebuiltReady = allReady([kayleeHeadGlb, kayleeBodyGlb])

/** Fades a piece of hair to its lighter tips: `at` says how far along (0 to 1) each point is. */
function fadeToTips(g: BufferGeometry, at: (x: number, y: number, z: number) => number) {
  const { position, color } = g.attributes
  const [root, tip, c] = [new Color(HAIR), new Color(TIPS), new Color()]
  for (let i = 0; i < position.count; i++) {
    c.lerpColors(root, tip, at(position.getX(i), position.getY(i), position.getZ(i)))
    ;(color as BufferAttribute).setXYZ(i, c.r, c.g, c.b)
  }
}

/** How much of her arm's turn a point of the dress takes, 0 to 1: all of it at the cuff, none on her chest and her side.
 *  `x` out from the middle, `y` up, in meters from her feet. */
function sleeveAt(x: number, y: number, z: number) {
  const [dx, dy, dz] = [Math.abs(x) - SHOULDER[0], y - SHOULDER[1], z - SHOULDER[2]]
  const along = dx * Math.sin(ARM) - dy * Math.cos(ARM)
  const off = Math.hypot(dx * Math.cos(ARM) + dy * Math.sin(ARM), dz)
  return smoothstep(-0.022, 0.026, along) * smoothstep(0.05, 0.04, off) * smoothstep(0.086, 0.107, Math.abs(x))
}

/** The dress as a skin over her body and both arms, so a raised arm takes its sleeve along (no seam, no empty sleeve). */
function bendSleeves(rig: Rig, dress: Mesh<BufferGeometry>, arms: [Group, Group], bag: Bag) {
  const { position } = dress.geometry.attributes
  const index = new Uint16Array(position.count * 4)
  const weight = new Float32Array(position.count * 4)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const k = sleeveAt(x, position.getY(i), position.getZ(i))
    index.set([0, x < 0 ? 1 : 2], i * 4)
    weight.set([1 - k, k], i * 4)
  }
  dress.geometry.setAttribute('skinIndex', new Uint16BufferAttribute(index, 4))
  dress.geometry.setAttribute('skinWeight', new Float32BufferAttribute(weight, 4))
  const skin = new SkinnedMesh(dress.geometry, dress.material)
  skin.name = dress.name
  rig.body.add(skin)
  dress.removeFromParent()
  rig.root.updateMatrixWorld(true)
  // (Any group can be a bone: three only reads where it is.)
  const skeleton = new Skeleton([rig.body, ...arms] as unknown as Bone[])
  skin.bind(skeleton, skin.matrixWorld)
  bag.add(skeleton)
}

/** Her paint pots: every point of these meshes keeps its own color relative to its part's, as the Tripo model's texture
 *  did (model.ts's recolor, here once per change instead of in the shader). */
function painter(meshes: Mesh[]) {
  const coats = meshes.flatMap((mesh) => {
    const parts = bandsOf(mesh.name)
    const color = mesh.geometry.attributes.color as BufferAttribute
    return parts.length ? [{ parts, color, own: color.array.slice() as Float32Array }] : []
  })
  const c = new Color()
  const hsl = { h: 0, s: 0, l: 0 }
  return (colors: Record<PaintPart, PaintColor>) => {
    for (const { parts, color, own } of coats) {
      const on = parts.filter((p) => colors[p] !== DEFAULT_PAINT[p])
      const out = color.array as Float32Array
      out.set(own)
      for (let i = 0; on.length && i < own.length; i += 3) {
        c.fromArray(own, i).getHSL(hsl, SRGBColorSpace)
        const part = on.find((p) => {
          const b = BANDS[p]
          const off = Math.abs(hsl.h * 360 - b.hue)
          return Math.min(off, 360 - off) < b.width && hsl.s > 0.2 && hsl.l >= b.lmin && hsl.l <= b.lmax
        })
        if (!part) continue
        const [h, s, l] = PAINTS[colors[part]].hsl
        const b = BANDS[part]
        c.setHSL(h / 360, Math.min(1, (s * hsl.s) / b.s), Math.min(0.97, Math.max(0.03, l + hsl.l - b.l)), SRGBColorSpace).toArray(out, i)
      }
      color.needsUpdate = true
    }
  }
}

/** Kaylee with her rebuilt head and body. `tried`: the lab's eye props over her own. */
export function buildKayleeRebuiltRig(kaylee: GLTF, bag: Bag, tried: Partial<EyeProps> = {}): Rig {
  const rig = buildModelRig(kaylee, bag)
  const { head, body, tail } = rig
  head.clear()
  // (Her arms swing in a tilted frame: the pieces go on the group inside that turns them back, model.ts.)
  const inner = (pivot: Group) => pivot.children[0] as Group
  const arms: [Group, Group] = [inner(rig.armL), inner(rig.armR)]
  const { legL, legR } = rig as Rig & Required<Pick<Rig, 'legL' | 'legR'>>
  const pivots = { body, legL, legR, tail: tail!, armL: arms[0], armR: arms[1] }
  // Off with the Tripo body, and the new one goes on first, where the walk looks for the meshes it bends (legs.ts); the head,
  // the arms and the hands hang on these pivots too.
  const hung = Object.values(pivots).map((pivot) => [pivot, pivot.children.filter((o) => !(o instanceof Mesh))] as const)
  for (const [pivot] of hung) pivot.clear()
  wearBody(pivots, kayleeBodyGlb, WORN, 1, bag)
  for (const [pivot, rest] of hung) if (rest.length) pivot.add(...rest)
  const pieces = wearHead(head, kayleeHeadGlb, HEAD, 1, bag)
  const skin = [pieces.face.geometry, pieces.face_mask.geometry]

  const mesh = (on: Group, name: string) => on.getObjectByName(name) as Mesh<BufferGeometry>
  fadeToTips(mesh(head, 'hair').geometry, (_, y) => 0.85 * smoothstep(0.16, -0.055, y))
  bendSleeves(rig, mesh(body, 'body_light'), arms, bag)
  // (The flicked tip of her tail, from its own pivot.)
  fadeToTips(mesh(tail!, 'tail_swish').geometry, (x, y, z) => 0.85 * smoothstep(0.13, 0.015, Math.hypot(x - 0.24, y + 0.06, z + 0.02)))

  const eyes = new Group()
  const look = eyeProps(withEye(KAYLEE_EYE, tried))
  const [x, y] = [EYE.x * look.spacing, EYE.y + look.y * EYE.R]
  eyes.position.y = y
  const painted = addEyes(eyes, look, skin, { x, y, size: EYE.size, R: EYE.R, yaw: (at) => Math.sign(at) * 0.2 }, bag, 1024)
  head.add(eyes)
  if (painted) head.add(painted)
  eyes.userData.eyeBox = { size: EYE.size, x, z: 0.2 }

  const surface = new Mesh(bag.add(mergeGeometries(skin)))
  const { mouth, talk } = wearSmile(head, surface.geometry, SMILE, 1, bag)

  // What followThrough (model.ts) swings: each ear with its pink inside, and the end of the plait, by the old names.
  for (const s of ['L', 'R']) {
    const ear = new Group()
    ear.add(mesh(head, `ear_${s}`), mesh(head, `ear_in_${s}`))
    ear.name = `ear_${s}`
    head.add(ear)
  }
  mesh(head, 'braid_tuft').name = 'braid'
  mesh(head, 'braid_tie').name = 'braid_134'

  const meshes: Mesh[] = []
  body.traverse((o) => {
    if (o instanceof Mesh && o.geometry.attributes.color) meshes.push(o)
  })
  return {
    ...rig,
    eyes,
    mouth,
    talk,
    lips: expressiveMouth(head, surface, mouth, talk, 0.16, 'child', bag, mouth.position.clone()),
    act: undefined,
    paint: painter(meshes),
  }
}
