// Dad: a mint unicorn with short brown hair, a yellow tee and khaki shorts, made of smooth pieces of one plain color each
// (docs/3d-models.md, "Dad"), so an edge between two colors is as sharp as the screen. This file is his rig: the pivots
// (body, head at the neck, arms at the shoulders, legs at the hips, tail) and how his arms take the poses. His head is in
// dad-head.ts, his clothes and limbs in dad-body.ts, his GLBs in dad-glb.ts.
//
// He is the game's Dad (familyRig): Place.tsx waits for the GLBs (dadReady) before any Thailand scene builds. The barber
// works on this same head (`Rig.barber`, dad-head.ts).
//
// His shoulders are ball joints: a sleeve's inner end is a ball centered on the shoulder pivot, sunk into the tee, so the
// line where sleeve meets tee is the same at every angle. His legs end in a dome inside the shorts for the same reason.
import { Euler, Group, Quaternion, Vector3, type Object3D } from 'three'
import type { Rig } from '../../../engine3d/characters/animal'
import type { EyeProps } from '../../../engine3d/characters/look'
import type { Bag } from '../../../engine3d/dispose'
import { blobShadow, type V3 } from '../../../engine3d/geo'
import { DAD_SIZE, wearDadBody } from './dad-body'
import { dadBodyGlb, dadHeadGlb } from './dad-glb'
import { wearDadHead } from './dad-head'

/** The middle of his right hoof from the shoulder pivot (model meters, three.js axes; the left is mirrored). */
const HOOF: V3 = [0.075, -0.112, 0.009]
/** How far out his arms hang at rest (radians from straight down; set in Blender, Tripo's A-pose was 47°). */
const REST = 0.593
/** How far each arm's swing plane turns forward when it is raised out to the side: his head and ears are wider than
 *  his shoulders, so a wave comes up in front of them. */
const ARM_TILT = 1.1
/** How far a reach forward brings an arm in toward his middle (radians, at a reach of 1 radian or more): most of the
 *  way his arms hang out, so a clap or a phone held in both hooves meets in front of him. */
const IN_REACH = 0.45
/** A code-built arm hangs straight down, so raising it by π points it straight up. His start `REST` out: the raise is
 *  scaled so π still ends straight up instead of over the top of his head. */
const RAISE = (Math.PI - REST) / Math.PI

const qTurn = new Quaternion()
const qPose = new Quaternion()
const qOut = new Quaternion()
const eIn = new Euler()
const yAxis = new Vector3(0, 1, 0)
/** His arms in the code-built rig's poses, like Mom's reachForward (mom-model.ts): `rotation.x` swings an arm forward
 *  and `rotation.z` raises it out to the side. The more a pose raises an arm out to the side (rather than forward), the
 *  more its swing plane turns forward (up to ARM_TILT); a reach forward comes in toward his middle; and a raise is
 *  scaled for arms that already hang out (RAISE). The rest pose is unchanged. `s` is -1 for the left arm, 1 for the
 *  right. */
function poseArm(arm: Object3D, s: -1 | 1) {
  arm.updateMatrix = function (this: Object3D) {
    const { x, z } = this.rotation
    const out = Math.max(0, s * z)
    const fwd = Math.max(0, -x)
    const k = out < 1e-4 ? 0 : ARM_TILT * (out / (out + fwd)) * Math.min(1, out / 0.5)
    // (Into a quaternion of its own: writing the arm's `quaternion` would rewrite its `rotation`.)
    eIn.copy(this.rotation)
    eIn.z = s * (out * RAISE + Math.min(0, s * z)) - s * IN_REACH * Math.min(1, fwd)
    qPose.setFromEuler(eIn)
    qOut.setFromAxisAngle(yAxis, -s * k).multiply(qPose)
    qOut.multiply(qTurn.setFromAxisAngle(yAxis, s * k))
    this.matrix.compose(this.position, qOut, this.scale)
    this.matrixWorldNeedsUpdate = true
  }
}

/** A rig like buildAnimal's. Like the code-built rig (and Mom's), every pivot sits where it is at full size and only the
 *  meshes are scaled up, so head-local, body-local and leg-local positions are in meters. `tried`: the lab's eye props
 *  over his own. */
export function buildDadRig(bag: Bag, tried?: Partial<EyeProps>): Rig {
  const S = DAD_SIZE
  const pivot = (name: string, from = dadBodyGlb): Group => {
    const at = from.get().scene.getObjectByName(name)
    if (!at) throw new Error(`${name} is missing from Dad's GLBs`)
    const g = new Group()
    g.name = name
    g.position.copy(at.position).multiplyScalar(S)
    return g
  }
  const [body, armL, armR, tail, legL, legR] = ['body', 'armL', 'armR', 'tail', 'legL', 'legR'].map((n) => pivot(n))
  const head = pivot('head', dadHeadGlb)
  body.add(head, armL, armR, tail, legL, legR)
  wearDadBody({ body, armL, armR, tail, legL, legR }, bag)
  // His arms take the code-built rig's poses (poseArm), and each holds things at its hoof (`hands`: a group turned like
  // his body at rest).
  const hand = (arm: Group, s: -1 | 1) => {
    poseArm(arm, s)
    const g = new Group()
    g.position.set(s * HOOF[0] * S, HOOF[1] * S, HOOF[2] * S)
    arm.add(g)
    return g
  }
  const root = new Group()
  root.add(blobShadow(0.24 * S, bag), body)
  return {
    root,
    body,
    head,
    armL,
    armR,
    tail,
    legL,
    legR,
    hands: [hand(armL, -1), hand(armR, 1)],
    open: false,
    // (His ears stay up: a hat goes between them.)
    ears: [],
    mane: null,
    height: S,
    radius: 0.2 * S,
    phone: null,
    ...wearDadHead(head, bag, tried),
  }
}
