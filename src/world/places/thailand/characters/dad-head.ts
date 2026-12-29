// Dad's head (dad-model.ts; docs/3d-models.md, "Dad"): smooth pieces from scripts/dad-head.py, each one plain color, so no
// edge is ever a row of pixels. (His blush has no edge: finish.ts fades it out.) The eyes are the shared ones every animal
// has (eyes.ts), and the smile is a line laid on his muzzle.
//
// The barber works on this same head (`Rig.barber`; games/barber/mane.ts). His hair is a shell on his skull, and the skin
// goes on under it: `scalp`, hidden until the barber's hair is worn. The hair comes with a `down` shape under the scalp,
// so games/barber/cap.ts can sink, puff and color it patch by patch. His horn is on a pivot of its own (a snip makes it
// boing).
import { Box3, CatmullRomCurve3, Group, Mesh, Raycaster, SphereGeometry, TubeGeometry, Vector3, type BufferAttribute, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../engine3d/characters/eyes'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import { expressiveMouth } from '../../../engine3d/characters/mouth'
import type { Bag } from '../../../engine3d/dispose'
import { bake, P, solidMix, type V3 } from '../../../engine3d/geo'
import { canGlow } from '../../../engine3d/glow'
import { DAD_SIZE } from './dad-body'
import { dadHeadGlb } from './dad-glb'
import { FINISHES, finished, TOY_GLOW_BIAS, type Blush, type Finish } from './finish'
import { sculptedBrows } from './model-face'
import colors from './models/dad-colors.json'

/** His blush, in model meters from the head pivot: strong in the middle, gone well before his nose and ears. */
const BLUSH: Blush = { color: '#FF97A3', at: [0.127, 0.084, 0.175], turn: 0.67, wide: 0.069, tall: 0.048, core: 0.22, strength: 0.92 }
const FACE: Finish = {
  ...FINISHES.matte,
  blush: { ...BLUSH, at: [BLUSH.at[0] * DAD_SIZE, BLUSH.at[1] * DAD_SIZE, BLUSH.at[2] * DAD_SIZE], wide: BLUSH.wide * DAD_SIZE, tall: BLUSH.tall * DAD_SIZE },
}

// (His main colors are in dad-colors.json, which the character lab's Colors writes.)
const { mint: MINT, cream: CREAM, pink: PINK, hair: HAIR, horn: HORN } = colors
const BROWS = '#6E4A39'
/** His hair's two browns, for the barber's strands. */
export const DAD_HAIR = [HAIR, '#895A41']

/** The meshes of his head: what each is made of, and its pieces with their colors. */
const PIECES = {
  face: [FACE, { face: MINT, muzzle: CREAM }],
  scalp: [FACE, { scalp: MINT }],
  ears: [FINISHES.matte, { ears: MINT, ears_in: PINK }],
  hair: [FINISHES.matte, { hair: HAIR }],
  brow_L: [FINISHES.matte, { brow_L: BROWS }],
  brow_R: [FINISHES.matte, { brow_R: BROWS }],
  horn: [FINISHES.matte, { horn: HORN }],
  nose: [FINISHES.matte, { nose: '#FF8792' }],
  nostrils: [FINISHES.matte, { nostrils: '#7A3340' }],
} satisfies Record<string, [made: Finish, pieces: Record<string, string>]>
type Piece = keyof typeof PIECES
/** What lights up when the mouse is over him: his outline, not the lines inside his face. */
const GLOWS: Piece[] = ['face', 'ears', 'hair', 'horn']
const SMILE = '#4A2A22'
const MOUTH = '#7A2745'
const TONGUE = '#FF8FA8'

/** His own eyes, measured on the Tripo Dad's: wide, a flat slate-blue iris right up by the nose with the white all on the
 *  outside, a small crisp pupil, one shine on the nose's side of each, a dark lid line, no lashes. */
export const DAD_EYE: Partial<EyeProps> = {
  style: 'round', plain: 1, color: '#566A8A', width: 1.02, height: 0.83, iris: 1.03, irisX: 0, irisY: -0.22, pupil: 0.52,
  spacing: 1.12, hood: 0, cheek: 0, tilt: 7, lidLine: 0.8, rim: 0, shine: 0.9, lashes: false, brow: null,
}

// Model meters, from the head pivot (three.js axes): the middle of each eye, the eyes' half-height, his head's radius,
// and the smile (the middle of its arc, the arc's radius, how far round it goes, and how thick the line is).
const EYE = { x: 0.0755, y: 0.143, size: 0.0355, R: 0.21 }
const SMILE_AT = { y: 0.084, r: 0.03, arc: 0.8, thick: 0.0036 }
/** Measured by scripts/dad-head.py (it prints them), the same way: his hair as an ellipsoid, his horn's root and tip, and
 *  where a hat goes round his head (his head at z 0.84, behind the horn, his fringe under the cap). */
const DOME = { c: [0, 0.1714, 0.0081], r: [0.1889, 0.1859, 0.2067] }
const HORN_AT = { root: [0, 0.3275, 0.0968], tip: [0, 0.446, 0.1517] }
const HAT = { at: [0, 0.286, 0.011], r: 0.19 }

/** The parts of his rig that are on his head. */
type Head = Pick<Rig, 'eyes' | 'mouth' | 'talk' | 'face' | 'spots' | 'barber' | 'muzzle' | 'act' | 'species' | 'lipSkin'>

/** Builds his head on its pivot. `tried`: the lab's eye props over his own. */
export function wearDadHead(head: Group, bag: Bag, tried: Partial<EyeProps> = {}): Head {
  const S = DAD_SIZE
  const sc = ([x, y, z]: number[]): V3 => [x * S, y * S, z * S]
  const glb = new Map<string, BufferGeometry>()
  dadHeadGlb.get().scene.traverse((o) => {
    if (o instanceof Mesh) glb.set(o.name, o.geometry)
  })
  const shape = (name: string) => {
    const g = glb.get(name)
    if (!g) throw new Error(`dad-head.glb has no ${name}`)
    return g
  }
  const baked = (name: string, color: string) => {
    const g = shape(name).clone()
    // (Only the barber's copy of his hair moves.)
    g.morphAttributes = {}
    return bake(g, color, { scale: [S, S, S] }, true)
  }
  const parts = {} as Record<Piece, Mesh<BufferGeometry>>
  for (const [name, [made, pieces]] of Object.entries(PIECES) as [Piece, [Finish, Record<string, string>]][]) {
    const mesh = new Mesh(bag.add(mergeGeometries(Object.entries(pieces).map(([piece, color]) => baked(piece, color)))), finished(made))
    mesh.name = name
    // (The ears' line goes round their backs, not round the pink inside.)
    if (GLOWS.includes(name)) canGlow(mesh.geometry, { bias: TOY_GLOW_BIAS, ...(name === 'ears' && { count: shape('ears').index!.count }) })
    parts[name] = mesh
    head.add(mesh)
  }
  const surface = parts.face
  const skin = [surface.geometry]
  /** Where a ray from in front meets his face. */
  const ray = new Raycaster()
  const onFace = (x: number, y: number) => {
    ray.set(new Vector3(x, y, 2), new Vector3(0, 0, -1))
    const hit = ray.intersectObject(surface, false)[0]
    if (!hit) throw new Error('that ray misses his face')
    return hit.point
  }

  // His eyes, laid on his face like every animal's.
  const eyes = new Group()
  const look = eyeProps(withEye(DAD_EYE, tried))
  const [x, y] = [EYE.x * S * look.spacing, (EYE.y + look.y * EYE.R) * S]
  eyes.position.y = y
  const painted = addEyes(eyes, look, skin, { x, y, size: EYE.size * S, R: EYE.R * S, yaw: (at) => Math.sign(at) * 0.12 }, bag, 1024)
  head.add(eyes)
  if (painted) {
    // The lab, trying a brow style: painted brows instead of his own.
    head.add(painted)
    parts.brow_L.visible = parts.brow_R.visible = false
  }
  eyes.userData.eyeBox = { size: EYE.size * S * look.height, x, z: onFace(x, y).z + 0.07 * EYE.R * S }

  // The smile: one line on his muzzle with round ends.
  const { y: middle, r: bend, arc, thick } = SMILE_AT
  const line = Array.from({ length: 17 }, (_, i) => {
    const a = arc * (i / 8 - 1)
    return onFace(bend * Math.sin(a) * S, (middle - bend * Math.cos(a)) * S)
  })
  const at = line[line.length >> 1].clone()
  for (const p of line) p.sub(at)
  const r = thick * S
  const tube = bake(new TubeGeometry(new CatmullRomCurve3(line), 40, r, 12), SMILE, {}, true)
  const ends = [line[0], line[line.length - 1]].map((p) => bake(new SphereGeometry(r, 14, 10), SMILE, { at: [p.x, p.y, p.z] }, true))
  const mouth = new Group()
  const talk = new Group()
  for (const m of [mouth, talk]) m.position.copy(at)
  mouth.add(solidMix([], [tube, ...ends], bag))
  talk.add(solidMix([], [
    P.sphere(0.02 * S, MOUTH, { at: [0, -0.002 * S, -0.002 * S], scale: [1.15, 0.9, 0.35] }, 28),
    P.sphere(0.011 * S, TONGUE, { at: [0, -0.009 * S, 0.003 * S], scale: [1.3, 0.6, 0.5] }, 24),
  ], bag))
  talk.scale.setScalar(0.001)
  talk.visible = false
  head.add(mouth, talk)

  // His horn on a pivot at its root, +y along it, so the barber's snip can squash and stretch it along itself. (An inner
  // group undoes the pivot, so the horn's own mesh stays where the model has it.)
  const root = new Vector3(...sc(HORN_AT.root))
  const up = new Vector3(...sc(HORN_AT.tip)).sub(root)
  const tip = up.length()
  const horn = new Group()
  horn.position.copy(root)
  horn.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), up.normalize())
  const unhorn = new Group()
  unhorn.quaternion.copy(horn.quaternion).invert()
  unhorn.position.copy(root).negate().applyQuaternion(unhorn.quaternion)
  horn.add(unhorn)
  unhorn.add(parts.horn)
  head.add(horn)

  // For the barber, hidden until his hair is worn: the scalp under it, and a copy of it that can move.
  const cap = new Mesh(shape('hair'), finished(FINISHES.matte))
  cap.scale.setScalar(S)
  cap.visible = parts.scalp.visible = false
  head.add(cap)

  const box = new Box3()
  const middleOf = (m: Mesh): V3 => box.setFromBufferAttribute(m.geometry.attributes.position as BufferAttribute).getCenter(new Vector3()).toArray()
  const browsAt: [V3, V3] = [middleOf(parts.brow_L), middleOf(parts.brow_R)]
  const nose = middleOf(parts.nose)
  nose[2] = box.max.z
  const brows = sculptedBrows(head, 0.032 * S)
  return {
    species: 'dad',
    lipSkin: { surface, lift: 0.0016 * S },
    eyes,
    mouth,
    talk,
    // His head (head-local): about 0.21 round, its middle 0.16 above the neck (model meters).
    face: { R: EYE.R * S, headY: 0.16 * S, mouth: at.toArray() },
    spots: { crown: sc(HAT.at), hat: HAT.r * S, nose, eyes: onFace(0, EYE.y * S).toArray() },
    barber: { own: [parts.hair], bald: parts.scalp, cap, colors: DAD_HAIR, dome: { c: sc(DOME.c), r: sc(DOME.r) }, brows: browsAt, horn, tip },
    muzzle: () => expressiveMouth(head, surface, mouth, talk, 0.144 * S, 'model', bag),
    act: brows,
  }
}
