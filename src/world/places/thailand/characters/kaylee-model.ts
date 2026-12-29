// Kaylee, a modelled vinyl toy (docs/3d-models.md, "Kaylee"): smooth pieces from Blender (scripts/kaylee-head.py,
// scripts/kaylee-body.py), each one plain color from this file, so an edge is as sharp as the screen. They hang on the same
// pivots the code-built toys have (body, head at the neck, arms at the shoulders, tail at its root), plus a leg at each
// hip, so every walk, wave and pose in avatar.ts works on her. What she wears is fitted to her shape (model-wear.ts).
//
// She is the only Kaylee there is: Place.tsx waits for her GLBs (kaylee-glb.ts) before any Thailand scene builds.
import { Color, Float32BufferAttribute, Group, Mesh, Quaternion, Skeleton, SkinnedMesh, SRGBColorSpace, Uint16BufferAttribute, Vector3, type Bone, type BufferAttribute, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../engine3d/characters/eyes'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import { expressiveMouth } from '../../../engine3d/characters/mouth'
import { layer, Spring } from '../../../engine3d/characters/talking'
import type { Bag } from '../../../engine3d/dispose'
import { blobShadow } from '../../../engine3d/geo'
import { smoothstep } from '../../../../sdk/math'
import { buildClosetItem } from './closet'
import { FINISHES, type Blush, type Finish } from './finish'
import { kayleeBodyGlb, kayleeHeadGlb } from './kaylee-glb'
import { along, ARM, HOOF, modelWardrobe, onTunic } from './model-wear'
import { pivotsOf, wearBody, wearHead, wearSmile, type HeadPieces, type Row, type Smile, type Worn } from './rebuilt'
import { DEFAULT_PAINT, PAINTS, type PaintColor, type PaintPart } from './style'

/** How far each arm's swing plane turns forward (radians; see swingForward). */
const ARM_TILT = 2.0
/** How much bigger she stands than the 1 m model (Dad, 2026-10-25: she looked small next to the family). Everything
 *  on her (outfits, socks, what she holds) is inside the scaled root, so it grows with her. */
export const KAYLEE_SIZE = 1.25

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

/** Her blush, in meters from the head pivot. */
const BLUSH: Blush = { color: '#F78F97', at: [0.1428, 0.0925, 0.185], turn: 0.62, wide: 0.038, tall: 0.031, core: 0.66, strength: 0.9 }
const MASK: Finish = { ...FINISHES.matte, blush: BLUSH }

/** Every piece of her head: its color, and what it's made of. (The names say what a pot of paint colors:
 *  bandsOf.) */
const HEAD: HeadPieces = {
  face: [FINISHES.matte, { face: LILAC }],
  face_mask: [MASK, { face_mask: CREAM }],
  ear_L: [FINISHES.matte, { ear_L: LILAC }],
  ear_R: [FINISHES.matte, { ear_R: LILAC }],
  ear_in_L: [FINISHES.matte, { ear_in_L: '#F9969B' }],
  ear_in_R: [FINISHES.matte, { ear_in_R: '#F9969B' }],
  hair: [FINISHES.matte, { hair: HAIR }],
  hair_bangs: [FINISHES.matte, { hair_bangs: HAIR }],
  hair_pink: [FINISHES.matte, { hair_pink: PINK }],
  hair_mint: [FINISHES.matte, { hair_mint: MINT }],
  braid_plait: [FINISHES.matte, { braid_plait: PINK }],
  braid_tie: [FINISHES.matte, { braid_tie: PINK }],
  braid_tuft: [FINISHES.matte, { braid_tuft: PINK }],
  horn: [FINISHES.matte, { horn: '#F5AE42' }],
  nose: [FINISHES.matte, { nose: '#F5909A' }],
}

/** Her dress's cloth. (Its own material: the dress is a skin over three bones, bendSleeves, and nothing else she wears is.) */
const DRESS: Finish = { ...FINISHES.dress }

const arm = (s: 'L' | 'R'): Row[] => [[FINISHES.matte, { [`arm_skin${s}`]: LILAC, [`arm_hoof${s}`]: PURPLE }], [FINISHES.dress, { [`arm_cuff${s}`]: DEEP }]]
const leg = (s: 'L' | 'R'): Row[] => [[FINISHES.matte, { [`leg_skin${s}`]: LILAC, [`leg_hoof${s}`]: PURPLE }]]
/** What hangs on each pivot of her body. (Her sleeves are part of the dress, and bend with her arms: bendSleeves.) */
const WORN = {
  body: [
    [DRESS, { body_light: LIGHT, body_deep: DEEP, body_hem: LIGHT, body_collar: LIGHT }],
    [FINISHES.matte, { body_neck: CREAM }],
  ],
  armL: arm('L'),
  armR: arm('R'),
  legL: leg('L'),
  legR: leg('R'),
  tail: [[FINISHES.matte, { tail_swish: HAIR }]],
} satisfies Worn

/** Her eyes (eyes.ts, `doll`). */
export const KAYLEE_EYE: Partial<EyeProps> = { style: 'doll', color: '#683317', pupil: 0.62, tilt: 4, lashes: true, brow: null }

// Meters from the head pivot (three.js axes): the middle of each eye, the eyes' half-height and her head's radius; then
// her smile.
const EYE = { x: 0.117, y: 0.149, size: 0.0409, R: 0.24 }
const SMILE: Smile = { y: 0.116, r: 0.03, arc: 0.85, thick: 0.0032, front: 0.16, color: '#7A3E22' }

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
function bendSleeves(root: Group, body: Group, dress: Mesh<BufferGeometry>, arms: [Group, Group], bag: Bag) {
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
  body.add(skin)
  dress.removeFromParent()
  root.updateMatrixWorld(true)
  // (Any group can be a bone: three only reads where it is.)
  const skeleton = new Skeleton([body, ...arms] as unknown as Bone[])
  skin.bind(skeleton, skin.matrixWorld)
  bag.add(skeleton)
}

// ---------------------------------------------------------------- painting her (the wardrobe's paint pots)
//
// A pot recolors a hue band of the pieces it's for: the dress is the pink band on the body and the arms only, so the pink
// lock and the insides of her ears stay pink; the hair is the brown band on the hair, the tail and the bangs; the fur is
// the lilac band on the face, arms, legs, ears and body. Each point keeps its own lightness and saturation relative to
// the band's, so her stripes and the lighter tips of her hair stay.

interface Band {
  /** Hue center and half-width (degrees). */
  hue: number
  width: number
  /** The band's typical saturation and lightness (a point's own are kept relative to these). */
  s: number
  l: number
  /** Only colors this light (0..1): keeps light colors out of the brown hair. */
  lmin: number
  lmax: number
}
const BANDS: Record<PaintPart, Band> = {
  fur: { hue: 272, width: 30, s: 0.61, l: 0.71, lmin: 0.25, lmax: 0.93 },
  dress: { hue: 322, width: 24, s: 0.84, l: 0.74, lmin: 0.4, lmax: 0.95 },
  hair: { hue: 22, width: 30, s: 0.53, l: 0.28, lmin: 0, lmax: 0.55 },
}
/** Which bands each of her meshes takes (by name). */
function bandsOf(mesh: string): PaintPart[] {
  if (/^(hair|tail|braid)/.test(mesh)) return ['hair']
  if (/^(body|arm)/.test(mesh)) return ['fur', 'dress']
  if (/^(face|leg|ear)/.test(mesh)) return ['fur']
  return []
}

/** Her paint pots: every point of these meshes keeps its own color relative to its part's. */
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

/** Turns an arm's swing plane forward by `tilt` (radians; `s` -1 left, 1 right): a tilted frame around the pivot and the
 *  opposite turn inside it, so the rest pose is unchanged and an arm raised the code-built way (rotation.z, out to the
 *  side) comes up in front instead of into big hair. Returns the inner group (turned like the body): what is on the arm goes there. */
function swingForward(arm: Group, s: -1 | 1, tilt: number): Group {
  const frame = new Group()
  frame.position.copy(arm.position)
  frame.rotation.y = -s * tilt
  arm.parent!.add(frame)
  arm.position.set(0, 0, 0)
  frame.add(arm)
  const inner = new Group()
  inner.rotation.y = s * tilt
  arm.add(inner)
  return inner
}

/** A rig like buildAnimal's. `tried`: the lab's eye props over her own. */
export function buildKayleeRig(bag: Bag, tried: Partial<EyeProps> = {}): Rig {
  const pivots = pivotsOf(kayleeBodyGlb, ['body', 'armL', 'armR', 'tail', 'legL', 'legR'], 1)
  const { body, armL, armR, tail, legL, legR } = pivots
  const { head } = pivotsOf(kayleeHeadGlb, ['head'], 1)
  body.add(head, armL, armR, tail, legL, legR)
  const root = new Group()
  root.add(blobShadow(0.26, bag), body)
  root.scale.setScalar(KAYLEE_SIZE)
  // Her hair is as wide as her reach, so an arm raised the code-built way ends up inside it: each swings in a plane turned
  // forward instead (swingForward), and her pieces and a group at each hoof for what she holds go inside the turn back.
  const arms: [Group, Group] = [swingForward(armL, -1, ARM_TILT), swingForward(armR, 1, ARM_TILT)]
  wearBody({ ...pivots, armL: arms[0], armR: arms[1] }, kayleeBodyGlb, WORN, 1, bag)
  const [handL, handR] = arms.map((inner, i) => {
    const hand = new Group()
    hand.position.set(...along(i ? 1 : -1, HOOF))
    inner.add(hand)
    return hand
  })
  const pieces = wearHead(head, kayleeHeadGlb, HEAD, 1, bag)
  const skin = [pieces.face.geometry, pieces.face_mask.geometry]

  const mesh = (on: Group, name: string) => on.getObjectByName(name) as Mesh<BufferGeometry>
  fadeToTips(mesh(head, 'hair').geometry, (_, y) => 0.85 * smoothstep(0.16, -0.055, y))
  bendSleeves(root, body, mesh(body, 'body_light'), arms, bag)
  // (The flicked tip of her tail, from its own pivot.)
  fadeToTips(mesh(tail, 'tail_swish').geometry, (x, y, z) => 0.85 * smoothstep(0.13, 0.015, Math.hypot(x - 0.24, y + 0.06, z + 0.02)))

  const eyes = new Group()
  const look = eyeProps(withEye(KAYLEE_EYE, tried))
  const [x, y] = [EYE.x * look.spacing, EYE.y + look.y * EYE.R]
  eyes.position.y = y
  const painted = addEyes(eyes, look, skin, { x, y, size: EYE.size, R: EYE.R, yaw: (at) => Math.sign(at) * 0.2 }, bag, 1024)
  // (Drawn before anything else see-through, so a windshield or water in front of her tints her eyes like the rest of her.)
  for (const eye of eyes.children) eye.renderOrder = -0.5
  head.add(eyes)
  if (painted) head.add(painted)
  eyes.userData.eyeBox = { size: EYE.size, x, z: 0.2 }

  const surface = new Mesh(bag.add(mergeGeometries(skin)))
  const { mouth, talk } = wearSmile(head, surface.geometry, SMILE, 1, bag)

  // Each ear flicks with its pink inside (followThrough).
  for (const s of ['L', 'R']) {
    const ear = new Group()
    ear.name = `ear${s}`
    ear.add(mesh(head, `ear_${s}`), mesh(head, `ear_in_${s}`))
    head.add(ear)
  }

  const meshes: Mesh[] = []
  body.traverse((o) => {
    if (o instanceof Mesh && o.geometry.attributes.color) meshes.push(o)
  })
  return {
    species: 'kaylee',
    lipSkin: { surface, lift: 0.004, at: mouth.position.clone() },
    root,
    body,
    head,
    eyes,
    mouth,
    talk,
    open: false,
    lips: expressiveMouth(head, surface, mouth, talk, 0.16, 'child', bag, mouth.position.clone()),
    armL,
    armR,
    tail,
    legL,
    legR,
    mane: null,
    height: KAYLEE_SIZE,
    radius: 0.16 * KAYLEE_SIZE,
    // Her hair reaches 0.34 m behind her neck and her heels 0.03 m behind her feet: lying, she tips up ~27° so both
    // touch, her head on the hair like a pillow.
    lie: { lift: 0.06, tilt: 0.46 },
    phone: null,
    // Her face (model-wear.ts measures it): a sphere of 0.24 around her eyes, the painted smile under them.
    face: { R: 0.24, headY: 0.148, mouth: [0, 0.06, 0.21] },
    wardrobe: modelWardrobe(ARM_TILT),
    closet: (id, b) => buildClosetItem(id, b, ARM_TILT),
    paint: painter(meshes),
    hands: [handL, handR],
    // Round the dress at 0.29 m, where it narrows above the skirt (model-wear.ts's tunic, less its few mm).
    waist: { y: 0.29, z: 0.045, rx: 0.155, rz: 0.14 },
    front: (x, y) => onTunic(x, y) - 0.006,
  }
}

// Aim each hoof at the middle of her chest in the tilted frame used
// for a wave. The rounded ends touch, with space to cradle a hat.
const wai = [-1, 1].map(side => {
  const up = new Vector3(0, 1, 0)
  const rest = new Vector3(...along(side, HOOF)).normalize().applyAxisAngle(up, side * ARM_TILT)
  const to = new Vector3(-side * 0.083, -0.023, 0.164).normalize().applyAxisAngle(up, side * ARM_TILT)
  return new Quaternion().setFromUnitVectors(rest, to)
})

export function waiHands(rig: Rig, progress: number) {
  rig.armL.quaternion.identity().slerp(wai[0], progress)
  rig.armR.quaternion.identity().slerp(wai[1], progress)
}

/** The bead and tuft hang from the end of the plait. Let them carry on
 *  swinging after a turn, then settle. Pivot the ears inside the hair. */
export function followThrough(rig: Rig) {
  const tip = new Group()
  rig.head.add(tip)
  for (const name of ['braid_tie', 'braid_tuft']) tip.add(rig.head.getObjectByName(name)!)
  const plait = layer(tip, new Vector3(-0.238, 0.512, 0.184).sub(rig.head.position))
  const ears = [-1, 1].map(side => layer(rig.head.getObjectByName(side < 0 ? 'earR' : 'earL')!,
    new Vector3(side * 0.145, 0.819, 0).sub(rig.head.position)))
  const forward = new Spring(21, 0.56), across = new Spring(17, 0.54), perk = new Spring(25, 0.48)
  return (dt: number, turn: number, jump: number) => {
    const step = rig.gait?.beat ?? 0
    const spring = perk.to(0.115 * step + 0.29 * jump, dt)
    const sway = across.to(-0.28 * turn - rig.head.rotation.z - 0.2 * step, dt)
    const toss = forward.to(0.18 * step - 0.42 * jump - 0.1 * Math.abs(turn), dt)
    plait.set(toss, 0, sway)
    for (let i = 0; i < 2; i++) {
      const s = i * 2 - 1
      ears[i].set(-0.64 * spring, 0, s * 0.46 * spring + 0.28 * sway)
    }
  }
}
