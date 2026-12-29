// Mom: a cream unicorn with a brown bun, round glasses and a pink dress, made of smooth pieces of one plain color each
// (scripts/mom-head.py and mom-body.py; docs/3d-models.md, "Mom"), so an edge between two colors is as sharp as the
// screen. She is the game's Mom (familyRig): Place.tsx waits for her GLBs (momReady, mom-glb.ts) before any Thailand scene
// builds.
//
// This file is her rig: the pivots (body, head at the neck, arms at the shoulders, legs at the hips, tail), her colors, and
// how her arms take the poses. Her eyes are the shared ones (eyes.ts), in the style traced off her first model. The glasses are traced on her face: each rim
// and the bridge follow the face's own surface a few millimetres off it (rays cast at the face), so they sit on her from
// every side instead of floating as flat rings.
import { CatmullRomCurve3, Euler, Group, Mesh, Quaternion, Raycaster, TubeGeometry, Vector3, type BufferGeometry, type Object3D } from 'three'
import type { Rig } from '../../../engine3d/characters/animal'
import { addEyes, eyeProps } from '../../../engine3d/characters/eyes'
import { withEye, type EyeProps } from '../../../engine3d/characters/look'
import type { Bag } from '../../../engine3d/dispose'
import { bake, blobShadow, merge, solid, type V3 } from '../../../engine3d/geo'
import { FINISHES, type Blush, type Finish } from './finish'
import { sculptedBrows } from './model-face'
import { momBodyGlb, momHeadGlb } from './mom-glb'
import { blushAt, pieceOf, pivotsOf, wearBody, wearHead, wearSmile, type HeadPieces, type Row, type Smile, type Worn } from './rebuilt'

/** How tall she stands (meters; the 1 m model's top is her horn tip). 1.85 puts her horn tip just under Dad's (1.87,
 *  dad-body.ts); at 1.55 she was barely taller than Kaylee (1.25). */
const MOM_SIZE = 1.85

const CREAM = '#FACCA6'
const HAIR = '#6E3818'
const PINK = '#F43C94'
const PURPLE = '#A94CA8'
/** Her glasses: round frames in reddish brown. */
const FRAME = '#8B3A2A'

/** Her blush, in model meters from the head pivot. */
const BLUSH: Blush = { color: '#F58A9B', at: [0.121, 0.073, 0.152], turn: 0.72, wide: 0.056, tall: 0.043, core: 0.15, strength: 0.8 }
const FACE: Finish = { ...FINISHES.matte, blush: blushAt(BLUSH, MOM_SIZE) }

/** The meshes of her head: what each is made of, and its pieces with their colors. */
const HEAD: HeadPieces = {
  face: [FACE, { face: CREAM }],
  // (The highlight goes round their backs, not round the peach inside.)
  ears: [FINISHES.matte, { ears: CREAM, ears_in: '#F5AC80' }, 'ears'],
  hair: [FINISHES.matte, { hair: HAIR, nape: HAIR, nape_curls: HAIR, bun: HAIR, bun_band: HAIR }],
  brow_L: [FINISHES.matte, { brow_L: HAIR }, null],
  brow_R: [FINISHES.matte, { brow_R: HAIR }, null],
  horn: [FINISHES.matte, { horn: '#F7B51E' }],
  nose: [FINISHES.matte, { nose: '#EC7A8C' }, null],
}

// (Her sleeves are part of the dress.)
const arm = (s: 'L' | 'R'): Row[] => [[FINISHES.matte, { [`arm_skin${s}`]: CREAM, [`arm_hoof${s}`]: PURPLE }]]
const leg = (s: 'L' | 'R'): Row[] => [[FINISHES.matte, { [`leg_skin${s}`]: CREAM, [`leg_hoof${s}`]: PURPLE }]]
/** What hangs on each pivot of her body. */
const WORN: Worn = {
  body: [
    [FINISHES.dress, { dress: PINK, bodice: PINK, collar: PINK }],
    [FINISHES.matte, { neck: CREAM }],
  ],
  armL: arm('L'),
  armR: arm('R'),
  legL: leg('L'),
  legR: leg('R'),
  tail: [[FINISHES.matte, { tail_swish: HAIR }]],
}

/** Her eyes: drawn like the ones baked on her first model (eyes.ts, `vinyl`), in the same brown, with lashes. */
export const MOM_EYE: Partial<EyeProps> = { style: 'vinyl', color: '#72300F', pupil: 0.57, tilt: 7, lashes: true, brow: null }

// Model meters, from the head pivot (three.js axes): the middle of each eye, the eyes' half-height and her head's radius;
// her smile; where a hat goes round her head (0.4 wide there, under the bun), and how round it is.
const EYE = { x: 0.0867, y: 0.131, size: 0.0355, R: 0.21 }
const SMILE: Smile = { y: 0.084, r: 0.032, arc: 0.85, thick: 0.0036, front: 0.15, color: '#5A2A2A' }
const HAT = { at: [0, 0.26, 0.0184], r: 0.2 }
/** The glasses: the middle of each rim, its half-width and half-height, how far off the face it stands, and the wire's
 *  thickness. */
const RIM = { x: 0.077, y: 0.129, rx: 0.057, ry: 0.057, lift: 0.007, wire: 0.0042 }

/** The middle of her right hoof from the shoulder pivot (model meters, three.js axes; the left is mirrored): her arms
 *  hang 47° out. */
const HOOF: V3 = [0.137, -0.125, 0.011]
/** How far each arm's swing plane turns forward (like Kaylee's swingForward, kaylee-model.ts): her hair is about as wide as her reach. */
const ARM_TILT = 2.0

const qTurn = new Quaternion()
const qPose = new Quaternion()
const qOut = new Quaternion()
const eIn = new Euler()
/** How far a reach forward brings an arm in toward her middle (radians, at a reach of 1 radian or more). */
const IN_REACH = 0.6
const yAxis = new Vector3(0, 1, 0)
/** Her arms in the code-built rig's poses. A code-built arm hangs at the side: `rotation.x` swings it forward (a reach,
 *  a phone held up) and `rotation.z` raises it out to the side (a wave, a stretch). Her hair is as wide as her reach,
 *  so an arm raised out to the side would go up inside it: the more an arm is raised out to the side (rather than
 *  forward), the more its swing plane turns forward by up to `tilt`, so a wave comes up in front of her. A pure reach
 *  forward stays forward (Kaylee's swingForward turns every pose, so a reach went back into her body). The rest pose
 *  is unchanged. `s` is -1 for the left arm, 1 for the right. */
function reachForward(arm: Object3D, s: -1 | 1, tilt: number) {
  arm.updateMatrix = function (this: Object3D) {
    const { x, z } = this.rotation
    const out = Math.max(0, s * z)
    const fwd = Math.max(0, -x)
    const k = out < 1e-4 ? 0 : tilt * (out / (out + fwd)) * Math.min(1, out / 0.5)
    // (Into a quaternion of its own: writing the arm's `quaternion` would rewrite its `rotation`.)
    // Her arms hang 47° out (a code-built arm hangs at her side), so a reach forward also brings the hoof in toward her
    // middle, or a clap or a phone held in both hands would stay wide apart.
    eIn.copy(this.rotation)
    eIn.z -= s * IN_REACH * Math.min(1, fwd)
    qPose.setFromEuler(eIn)
    qOut.setFromAxisAngle(yAxis, -s * k).multiply(qPose)
    qOut.multiply(qTurn.setFromAxisAngle(yAxis, s * k))
    this.matrix.compose(this.position, qOut, this.scale)
    this.matrixWorldNeedsUpdate = true
  }
}

// The glasses' wire, traced on her face once and kept for the session (`from`: the GLB's face it was traced on).
let traced: { from: BufferGeometry; lines: V3[][] } | undefined
/** The glasses as head-local polylines (two closed rims, then the bridge), each point on her face pushed `lift` out
 *  along the face's normal there. */
function traceGlasses(face: BufferGeometry): V3[][] {
  if (traced?.from === face) return traced.lines
  const probe = new Mesh(face)
  const ray = new Raycaster()
  const down = new Vector3(0, 0, -1)
  const onFace = (x: number, y: number, lift: number): V3 => {
    ray.set(new Vector3(x, y, 1), down)
    const hit = ray.intersectObject(probe, false)[0]
    if (!hit?.face) throw new Error("her glasses miss her face")
    return hit.point.clone().addScaledVector(hit.face.normal, lift).toArray()
  }
  const rims = ([-1, 1] as const).map((s) => {
    const pts: V3[] = []
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2
      pts.push(onFace(s * RIM.x + RIM.rx * Math.cos(a), RIM.y + RIM.ry * Math.sin(a), RIM.lift))
    }
    // The depth along the rim, kept to its gentle trend (the first two harmonics round the circle: the face's tilt and
    // its curve), so nothing on her face can kink the ring; then stood out just far enough that no point sits
    // nearer the face than half the lift.
    const z = pts.map((p) => p[2])
    const smooth = z.map(() => z.reduce((s, v) => s + v, 0) / 48)
    for (let h = 1; h <= 2; h++) {
      let c = 0
      let d = 0
      z.forEach((v, i) => {
        c += v * Math.cos((h * i * Math.PI * 2) / 48)
        d += v * Math.sin((h * i * Math.PI * 2) / 48)
      })
      smooth.forEach((_, i) => (smooth[i] += (2 / 48) * (c * Math.cos((h * i * Math.PI * 2) / 48) + d * Math.sin((h * i * Math.PI * 2) / 48))))
    }
    const out = Math.max(0, ...z.map((v, i) => v - RIM.lift / 2 - smooth[i]))
    pts.forEach((p, i) => (p[2] = smooth[i] + out))
    return pts
  })
  // The bridge: from one rim's inner edge to the other's, over the top of her nose in a little arch.
  const inner = RIM.x - RIM.rx
  const bridge: V3[] = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    bridge.push(onFace(-inner + 2 * inner * t, RIM.y + 0.004 + 0.008 * Math.sin(Math.PI * t), RIM.lift + 0.002))
  }
  const lines = [...rims, bridge]
  traced = { from: face, lines }
  return lines
}

/** Her glasses, the traced rims and bridge as one thin wire, in model meters from the head pivot. `face`: her face in the
 *  GLB, in the same meters. */
function momGlasses(face: BufferGeometry, bag: Bag): Group {
  const wires = traceGlasses(face).map((pts, i) => {
    const closed = i < 2
    const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), closed)
    return bake(new TubeGeometry(curve, closed ? 72 : 16, RIM.wire, 10, closed), FRAME)
  })
  return solid(merge(wires), bag)
}

/** A rig like buildAnimal's. Like the code-built rig (and Dad's), every pivot sits where it is at full size and only the
 *  meshes are scaled up, so head-local, body-local and leg-local positions are in meters. `tried`: the lab's eye props
 *  over her own. */
export function buildMomRig(bag: Bag, tried: Partial<EyeProps> = {}): Rig {
  const S = MOM_SIZE
  const { body, armL, armR, tail, legL, legR } = pivotsOf(momBodyGlb, ['body', 'armL', 'armR', 'tail', 'legL', 'legR'], S)
  const { head } = pivotsOf(momHeadGlb, ['head'], S)
  body.add(head, armL, armR, tail, legL, legR)
  wearBody({ body, armL, armR, tail, legL, legR }, momBodyGlb, WORN, S, bag)
  const parts = wearHead(head, momHeadGlb, HEAD, S, bag)
  // Her arms take the code-built rig's poses (reachForward), and each holds things at its hoof (`hands`: a group turned
  // like her body at rest).
  const hand = (at: Group, s: -1 | 1) => {
    reachForward(at, s, ARM_TILT)
    const g = new Group()
    g.position.set(s * HOOF[0] * S, HOOF[1] * S, HOOF[2] * S)
    at.add(g)
    return g
  }
  const hands: [Group, Group] = [hand(armL, -1), hand(armR, 1)]
  const root = new Group()
  root.add(blobShadow(0.24 * S, bag), body)

  const ray = new Raycaster()
  /** Where a ray from in front meets her face. */
  const onFace = (x: number, y: number) => {
    ray.set(new Vector3(x, y, 2), new Vector3(0, 0, -1))
    const hit = ray.intersectObject(parts.face, false)[0]
    if (!hit) throw new Error('that ray misses her face')
    return hit.point
  }

  const eyes = new Group()
  const look = eyeProps(withEye(MOM_EYE, tried))
  const [x, y] = [EYE.x * S * look.spacing, (EYE.y + look.y * EYE.R) * S]
  eyes.position.y = y
  const painted = addEyes(eyes, look, [parts.face.geometry], { x, y, size: EYE.size * S, R: EYE.R * S, yaw: (at) => Math.sign(at) * 0.12 }, bag, 1024)
  // (Drawn before anything else see-through, so a windshield or water in front of her tints her eyes like the rest of her.)
  for (const eye of eyes.children) eye.renderOrder = -0.5
  head.add(eyes)
  if (painted) {
    // The lab, trying a brow style: painted brows instead of her own.
    head.add(painted)
    parts.brow_L.visible = parts.brow_R.visible = false
  }
  eyes.userData.eyeBox = { size: EYE.size * S * look.height, x, z: onFace(x, y).z + 0.07 * EYE.R * S }

  const glasses = momGlasses(pieceOf(momHeadGlb, 'face'), bag)
  glasses.name = 'glasses'
  glasses.scale.setScalar(S)
  head.add(glasses)

  const smile = wearSmile(head, parts.face.geometry, SMILE, S, bag)
  const nose = parts.nose.geometry
  nose.computeBoundingBox()
  const tip = nose.boundingBox!.getCenter(new Vector3()).setZ(nose.boundingBox!.max.z)
  return {
    species: 'mom',
    lipSkin: { surface: parts.face, lift: 0.0016 * S },
    root,
    body,
    head,
    eyes,
    ...smile,
    open: false,
    armL,
    armR,
    tail,
    legL,
    legR,
    hands,
    ears: [parts.ears],
    mane: null,
    height: S,
    radius: 0.2 * S,
    phone: null,
    // Her head (head-local): about 0.23 round, its middle 0.15 above the neck (model meters).
    face: { R: 0.23 * S, headY: 0.15 * S, mouth: smile.mouth.position.toArray() },
    spots: { crown: [HAT.at[0] * S, HAT.at[1] * S, HAT.at[2] * S], hat: HAT.r * S, nose: tip.toArray(), eyes: onFace(0, 0.127 * S).toArray() },
    act: sculptedBrows(head, 0.031 * S),
  }
}
