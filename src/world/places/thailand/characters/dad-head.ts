// Dad rebuilt by hand, on trial in the character lab (`#/world/characters/dad-head`; docs/3d-models.md, "Dad, rebuilt"):
// his head here, his body in dad-body.ts. The game's Dad (dad-model.ts) doesn't use them.
//
// Tripo's Dad is one 1024 px picture wrapped round a rough mesh, so close up every color edge is a row of pixels. Here
// each color is a smooth piece of its own (scripts/dad-head.py traces them from the old head in Blender) with a plain
// color from this file, so an edge is as sharp as the screen. (His blush has no edge: finish.ts fades it out.) The eyes are the shared ones every animal has (eyes.ts).
// Every pivot is still the old Dad's.
import { CatmullRomCurve3, Group, Mesh, Raycaster, SphereGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Rig } from '../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../engine3d/characters/eyes'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import { expressiveMouth } from '../../../engine3d/characters/mouth'
import type { Bag } from '../../../engine3d/dispose'
import { bake, P, solidMix } from '../../../engine3d/geo'
import { canGlow } from '../../../engine3d/glow'
import { dadBodyGlb, wearDadBody } from './dad-body'
import { buildDadRig, DAD_SIZE } from './dad-model'
import { FINISHES, finished, type Blush, type Finish } from './finish'
import { glbModel } from './glb'
import { sculptedBrows } from './model-face'
import url from './models/dad-head.glb?url'

/** His blush, in model meters from the head pivot: strong in the middle, gone well before his nose and ears. */
const BLUSH: Blush = { color: '#FF97A3', at: [0.127, 0.084, 0.175], turn: 0.67, wide: 0.069, tall: 0.048, core: 0.22, strength: 0.92 }
const FACE: Finish = {
  ...FINISHES.skin,
  blush: { ...BLUSH, at: [BLUSH.at[0] * DAD_SIZE, BLUSH.at[1] * DAD_SIZE, BLUSH.at[2] * DAD_SIZE], wide: BLUSH.wide * DAD_SIZE, tall: BLUSH.tall * DAD_SIZE },
}

/** Every piece of his head: its color, and what it's made of. */
const PIECES: Record<string, [color: string, made: Finish]> = {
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

export const dadHeadGlb = glbModel(url, 'dad-head.glb', 'dadHeadReady')
const ready = () => Promise.all([dadHeadGlb.ready(), dadBodyGlb.ready()])
let both: ReturnType<typeof ready> | undefined
/** Resolves once his new head and body are loaded (one promise, so React can wait on it); after a failure the next call
 *  tries again. */
export const dadHeadReady = () => (both ??= ready().catch((e: unknown) => {
  both = undefined
  throw e
}))

/** Dad with his rebuilt head and body. `tried`: the lab's eye props over his own. */
export function buildDadHeadRig(dad: GLTF, bag: Bag, tried: Partial<EyeProps> = {}): Rig {
  const S = DAD_SIZE
  const rig = buildDadRig(dad, bag)
  const { head } = rig
  head.clear()
  wearDadBody(rig, bag)

  const parts = new Map<string, Mesh>()
  dadHeadGlb.get().scene.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const piece = PIECES[o.name]
    if (!piece) throw new Error(`dad-head.glb has a piece with no color: ${o.name}`)
    const geometry = bag.add(bake(o.geometry.clone(), piece[0], { scale: [S, S, S] }, true))
    canGlow(geometry)
    const mesh = new Mesh(geometry, finished(piece[1], null))
    mesh.name = o.name
    parts.set(o.name, mesh)
    head.add(mesh)
  })
  const skin = ['face', 'muzzle'].map((n) => {
    const m = parts.get(n)
    if (!m) throw new Error(`dad-head.glb has no ${n}`)
    return m.geometry
  })

  // His eyes, laid on his face like every animal's.
  const eyes = new Group()
  const look = eyeProps(withEye(DAD_EYE, tried))
  const [x, y] = [EYE.x * S * look.spacing, (EYE.y + look.y * EYE.R) * S]
  eyes.position.y = y
  const painted = addEyes(eyes, look, skin, { x, y, size: EYE.size * S, R: EYE.R * S, yaw: (at) => Math.sign(at) * 0.12 }, bag, 1024)
  head.add(eyes)
  if (painted) head.add(painted)
  eyes.userData.eyeBox = { ...rig.eyes.userData.eyeBox }

  // The smile: one line on his muzzle with round ends.
  const surface = new Mesh(bag.add(mergeGeometries(skin)))
  const line = traceSmile(surface, S)
  const at = line[line.length >> 1].clone()
  for (const p of line) p.sub(at)
  const r = SMILE_AT.thick * S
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

  const brows = sculptedBrows(head, 0.032 * S)
  return {
    ...rig,
    eyes,
    mouth,
    talk,
    // (The barber still works on the old head.)
    barber: undefined,
    muzzle: () => expressiveMouth(head, surface, mouth, talk, 0.144 * S, 'model', bag),
    act: brows,
  }
}

/** The smile's middle line, each point where a ray from in front meets his face. */
function traceSmile(surface: Mesh<BufferGeometry>, S: number): Vector3[] {
  const ray = new Raycaster()
  const back = new Vector3(0, 0, -1)
  const { y, r, arc } = SMILE_AT
  return Array.from({ length: 17 }, (_, i) => {
    const a = arc * (i / 8 - 1)
    ray.set(new Vector3(r * Math.sin(a) * S, (y - r * Math.cos(a)) * S, 2), back)
    const hit = ray.intersectObject(surface, false)[0]
    if (!hit) throw new Error('the smile misses his face')
    return hit.point
  })
}
