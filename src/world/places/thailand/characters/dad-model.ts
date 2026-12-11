// Dad as a modelled vinyl toy (docs/3d-models.md), like Kaylee (model.ts) and Mom (mom-model.ts): a Tripo3D mesh of a
// mint unicorn with short brown hair, a yellow tee and khaki shorts (the user's pick, B), split in Blender into the
// code-built rig's pivots (body, head at the neck, eyes, arms at the shoulders, legs at the hips, tail).
//
// He is the game's Dad (familyRig): Place.tsx waits for the GLB (dadReady) before any Thailand scene builds.
//
// The barber shop works on his real head (`Rig.barber`; games/barber/mane.ts). Tripo's hair is the outside of his head
// painted brown, so with the hair piece off there is a hole. Two more pieces come in the GLB for that, hidden until the
// barber's hair is worn (scripts/dad-barber-head.py builds them in Blender): `head_bald`, his face and a smooth scalp
// as one skin (the scalp colored by its vertices, the face's own mint spread over the top), and `hair_cap`, his hair
// as a finer surface with a `down` shape under the scalp, which the code raises, sinks, puffs and colors patch by patch
// (games/barber/cap.ts). His horn is on a pivot of its own (a snip makes it boing).
//
// His shoulders are ball joints. Tripo made each sleeve part of the shirt and each arm a stiff tube, so a sleeve cut
// off with a flat plane showed two flat caps folding into a wedge at the armpit whenever an arm bent. Each sleeve is
// now a little capsule built in Blender around the top of the arm: its inner end is a ball centered on the shoulder
// pivot, sunk into the shirt, so the line where sleeve meets shirt is the same from every angle. His legs end in a
// dome inside the shorts for the same reason.
//
// The concept picture went to Tripo with no mouth: the smile is drawn here, a row of ink beads laid on his muzzle
// (rays cast at the face mesh), and the open mouth grows with his voice (FaceLife). He blinks with mint lids over his
// eyeballs (squashing the eyeballs themselves would bare the dark sockets behind them).
import { BufferGeometry, Euler, Group, Mesh, Quaternion, Raycaster, Vector3, type Object3D } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Bag } from '../../../engine3d/dispose'
import { blobShadow, P, solid, solidMix, type V3 } from '../../../engine3d/geo'
import { toon } from '../../../engine3d/toon'
import type { Rig } from '../../../engine3d/characters/animal'
import { inkHull, inkPieces, toonPiece } from './model'
import url from './models/dad.glb?url'

/** How tall he stands (meters; the 1 m model's top is his horn tip): the code-built Dad's horn tip (LOOKS.nick at 1.7
 *  reaches 1.87), a touch over Mom's 1.85. */
export const DAD_SIZE = 1.87
/** His ink width before TUNE.outline: Mom's (mom-model.ts), so they match side by side. */
const BODY_INK = 1.8 / 0.75
/** How far his face's ink hull stands off it (model meters; Kaylee's 4 mm). His face piece is his whole head with the
 *  ears, and that gap is drawn as ink: at 4 mm (7.5 mm at his size) his head wore a line twice as heavy as his body's.
 *  He has no sculpted mouth dimples for it to clear (his smile is drawn in code). */
const FACE_LIFT = 0
/** How far the bald head's ink hull stands off it (model meters). It is smoothed like a face's (the extra rounds), and
 *  the 1 mm keeps it under the dips Blender left in his scalp (the sunk hairline ridge, the old sideburns' edges): a hull
 *  on the surface came up through them as black scribbles over his shaved head. 2 mm already thickens the line round
 *  his head. */
const BALD_LIFT = 0.001

const SMILE = '#4A2A22'
const MOUTH = '#7A2745'
const TONGUE = '#FF8FA8'
/** His face's mint around the eyes (the lids that close over them). */
const LID = '#CDDEC8'

// Measured on the model in Blender (model meters, Blender axes: z up, the face toward -y).
/** The head pivot: at the neck (z 0.554), this deep. */
const NECK_Z = 0.554
const NECK_Y = -0.019
/** The front of his muzzle under the nose (Blender -y at x 0): where a ray that misses the face lands. */
const MUZZLE = 0.238
/** His eyeballs: centers (x, z), how far forward the domes come, and their half-size. */
const EYE_X = 0.074
const EYE_Z = 0.698
const EYE_FRONT = 0.205
const EYE_R = 0.057
/** The `eyes` pivot's depth in the head pivot's space (model meters; set in Blender). */
const EYES_PIVOT_Z = 0.1594
/** The smile: the middle of its arc (z, just under the nose), the arc's radius and how far it opens (radians). */
const SMILE_Z = 0.638
const SMILE_R = 0.03
const SMILE_ARC = 0.8
/** His shoulders: the middle of each sleeve's ball (|x|, z, y) and the ball's radius. The shirt was pulled just inside
 *  the ball there (4 mm), and those hidden triangles get no ink. */
const SHOULDER: V3 = [0.1652, 0.4776, 0.0033]
const BALL = 0.0635
/** For the barber (Blender axes: x, y toward the back, z up). His hair's browns on the recolored texture; the hair as
 *  an ellipsoid (its middle and half-sizes, fitted to hair_cap); the middle of his left eyebrow on the face; his horn's
 *  root (the middle of its open rim) and tip. */
export const DAD_HAIR = ['#9A7B68', '#8F7160']
const DOME = { c: [0, -0.024, 0.728], r: [0.185, 0.205, 0.181] }
const BROW = [0.0937, -0.205, 0.763]
const HORN_ROOT = [0, -0.1158, 0.8815]
const HORN_TIP = [0, -0.1707, 1]

let model: GLTF | null = null
let ready: Promise<GLTF> | null = null

/** The loaded model. Thailand's Place and the character lab wait for dadReady() before they build anything. */
export function dadModel(): GLTF {
  if (!model) throw new Error('dad.glb is not loaded yet: wait for dadReady() first')
  return model
}

/** Resolves once he's loaded. If the GLB can't be fetched it rejects, and the next call tries again. */
export function dadReady(): Promise<GLTF> {
  ready ??= new GLTFLoader().loadAsync(url).then(
    (g) => (model = g),
    (e) => {
      ready = null
      throw e
    },
  )
  return ready
}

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
const UNIT = new Vector3(1, 1, 1)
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

/** A point of the model (three.js axes: x, y up, z forward) in the head pivot's space. */
const toHead = (p: Vector3): V3 => [p.x, p.y - NECK_Z, p.z + NECK_Y]

// The bald head's two pieces as one shape for its ink hull, once per model (clones share its geometries).
const skulls = new WeakMap<BufferGeometry, BufferGeometry>()

// The smile's beads, traced once per face mesh (clones share its geometry) and kept for the session.
const traced = new WeakMap<BufferGeometry, V3[]>()
/** The smile as head-local points along a gentle arc under his nose, each on his muzzle and stood 1 mm off it. */
function traceSmile(face: BufferGeometry): V3[] {
  let pts = traced.get(face)
  if (pts) return pts
  const probe = new Mesh(face)
  const ray = new Raycaster()
  const back = new Vector3(0, 0, -1)
  pts = []
  for (let i = 0; i <= 14; i++) {
    const a = -SMILE_ARC + (2 * SMILE_ARC * i) / 14
    const x = SMILE_R * Math.sin(a)
    const y = SMILE_Z - SMILE_R * Math.cos(a)
    ray.set(new Vector3(x, y, 1), back)
    const hit = ray.intersectObject(probe, false)[0]
    pts.push(toHead(hit?.face ? hit.point.clone().addScaledVector(hit.face.normal, 0.001) : new Vector3(x, y, MUZZLE + 0.001)))
  }
  traced.set(face, pts)
  return pts
}

/** A rig like buildAnimal's, from his model.
 *
 *  Like the code-built rig (and Mom's), every pivot sits where it is at full size and only the meshes are scaled up, so
 *  head-local, body-local and leg-local positions are in meters. */
export function buildDadRig(gltf: GLTF, bag: Bag): Rig {
  const S = DAD_SIZE
  const scene = gltf.scene.clone(true)
  const node = (name: string): Group => {
    const n = scene.getObjectByName(name)
    if (!n) throw new Error(`dad.glb has no ${name}`)
    return n as Group
  }
  const meshes: Mesh[] = []
  scene.traverse((o: Object3D) => {
    if (o === scene) return
    o.position.multiplyScalar(S)
    if (o instanceof Mesh) {
      o.scale.multiplyScalar(S)
      meshes.push(o)
    }
  })
  // The ink, piece by piece. No ink on the bit of shirt tucked inside each sleeve's ball; none round his eye sockets
  // (the face's hull drew a heavy black lash over each eye); and none on his brows, which are thin dark shapes already.
  const named = (re: RegExp) => meshes.filter((m) => re.test(m.name))
  inkPieces(named(/^(?!face|brow|head_bald|hair_cap)/), (x, y, z = 0) => Math.hypot(Math.abs(x) - SHOULDER[0], y - SHOULDER[1], z + SHOULDER[2]) < BALL - 0.002, BODY_INK)
  inkPieces(named(/^face/), (x, y, z = 0) => z > 0.1 && Math.hypot(Math.abs(x) - EYE_X, y - EYE_Z) < EYE_R + 0.012, BODY_INK, FACE_LIFT)
  inkPieces(named(/^brow/), () => true, BODY_INK)
  // The barber's pieces, hidden until his strands are worn: the bald head (its face part textured like the face, its
  // scalp colored by its vertices, one ink hull round both) and the hair cap (cap.ts gives it its material and ink).
  const bald = scene.getObjectByName('head_bald')
  const cap = scene.getObjectByName('hair_cap')
  const skins = named(/^head_bald/)
  if (!bald || skins.length !== 2 || !(cap instanceof Mesh)) throw new Error('dad.glb has no head_bald or hair_cap')
  for (const m of skins) {
    if ((m.material as { map?: unknown }).map) toonPiece(m)
    else m.material = toon('#ffffff', true)
  }
  let skull = skulls.get(skins[0].geometry)
  if (!skull) {
    skull = mergeGeometries(skins.map((m) => new BufferGeometry().setAttribute('position', m.geometry.attributes.position).setIndex(m.geometry.index)))
    skulls.set(skins[0].geometry, skull)
  }
  const baldInk = inkHull(skull, true, (x, y, z = 0) => z > 0.1 && Math.hypot(Math.abs(x) - EYE_X, y - EYE_Z) < EYE_R + 0.012, BODY_INK, BALD_LIFT)
  baldInk.scale.setScalar(S)
  bald.add(baldInk)
  bald.visible = false
  cap.visible = false

  const [body, head, eyes, armL, armR, tail, legL, legR] = ['body', 'head', 'eyes', 'armL', 'armR', 'tail', 'legL', 'legR'].map(node)
  const [ownFace, ownHair, hornMesh] = ['face_mesh', 'hair_mesh', 'horn'].map(node)
  // His eyeballs ride in `eyes`, so a silly face (face.ts) that hides them hides his; but a scene squashing `eyes` (a nap,
  // a squint) would bare the dark sockets behind them, so its scale is ignored (he blinks with his lids). The silly
  // faces are drawn where his eyeballs are (`eyeBox`, in the pivot's space).
  for (const name of ['eye_L', 'eye_R']) {
    const ball = node(name)
    ball.position.sub(eyes.position)
    eyes.add(ball)
  }
  eyes.updateMatrix = function (this: Object3D) {
    this.matrix.compose(this.position, this.quaternion, UNIT)
    this.matrixWorldNeedsUpdate = true
  }
  eyes.userData.eyeBox = { size: EYE_R * S, x: EYE_X * S, z: (EYE_FRONT + NECK_Y - EYES_PIVOT_Z) * S }
  // His arms take the code-built rig's poses (poseArm), and each holds things at its hoof (`hands`: a group turned like
  // his body at rest).
  const hands = ([[armL, -1], [armR, 1]] as const).map(([arm, s]) => {
    poseArm(arm, s)
    const hand = new Group()
    hand.position.set(s * HOOF[0] * S, HOOF[1] * S, HOOF[2] * S)
    arm.add(hand)
    return hand
  })

  const root = new Group()
  root.add(blobShadow(0.24 * S, bag), body)

  // What the code draws on his face, in model meters (head-local, three.js axes) inside a group scaled to his size.
  const face = new Group()
  face.scale.setScalar(S)
  head.add(face)
  /** A Blender point (x, z up, y toward the back) in the head pivot's space. */
  const onHead = (x: number, z: number, y: number): V3 => [x, z - NECK_Z, -y + NECK_Y]
  /** A model-meter point at his size. */
  const sc = (p: V3): V3 => [p[0] * S, p[1] * S, p[2] * S]

  // His horn on a pivot at its root, +y along it, so the barber's snip can squash and stretch it along itself. (An
  // inner group undoes the pivot, so the horn's own mesh stays where the model has it.)
  const hornAt = new Vector3(...sc(onHead(HORN_ROOT[0], HORN_ROOT[2], HORN_ROOT[1])))
  const hornUp = new Vector3(...sc(onHead(HORN_TIP[0], HORN_TIP[2], HORN_TIP[1]))).sub(hornAt)
  const hornLong = hornUp.length()
  const horn = new Group()
  horn.position.copy(hornAt)
  horn.quaternion.setFromUnitVectors(yAxis, hornUp.normalize())
  const unhorn = new Group()
  unhorn.quaternion.copy(horn.quaternion).invert()
  unhorn.position.copy(hornAt).negate().applyQuaternion(unhorn.quaternion)
  horn.add(unhorn)
  head.add(horn)
  unhorn.add(hornMesh)

  // The smile: little ink beads along a gentle curve under his nose, each sitting on the muzzle.
  const smile = traceSmile((head.getObjectByName('face_mesh') as Mesh).geometry)
  const mouthAt = smile[7]
  const rel = (p: V3): V3 => [p[0] - mouthAt[0], p[1] - mouthAt[1], p[2] - mouthAt[2]]
  const mouth = new Group()
  const talk = new Group()
  for (const m of [mouth, talk]) m.position.set(...mouthAt)
  mouth.add(solidMix([], smile.map((p) => P.sphere(0.0038, SMILE, { at: rel(p), scale: [1, 1, 0.6] }, 8)), bag, 0))
  talk.add(solidMix([], [P.sphere(0.02, MOUTH, { at: [0, -0.002, -0.002], scale: [1.15, 0.9, 0.35] }), P.sphere(0.011, TONGUE, { at: [0, -0.009, 0.003], scale: [1.3, 0.6, 0.5] })], bag, 0))
  talk.scale.setScalar(0.001)
  talk.visible = false
  face.add(mouth, talk)

  // The lids: a mint cap over each eyeball that grows down from above it as he blinks.
  const lids: Group[] = []
  for (const s of [-1, 1] as const) {
    const lid = new Group()
    lid.position.set(...onHead(s * EYE_X, EYE_Z + EYE_R + 0.004, -EYE_FRONT + 0.03))
    const r = EYE_R + 0.008
    lid.add(solid(P.sphere(r, LID, { at: [0, -(EYE_R + 0.004), 0], scale: [1, 1, 0.62] }), bag, 0))
    // A lash line along the lid's lower edge: a shut eye reads as a sleepy curve, not a blank bump.
    const lash = []
    for (let i = 0; i <= 16; i++) {
      const a = -1.05 + (2.1 * i) / 16
      lash.push(P.sphere(0.0042, SMILE, { at: [0.8 * r * Math.sin(a), -(EYE_R + 0.004) - 0.8 * r * Math.cos(a), 0.62 * 0.6 * r + 0.02], scale: [1, 1, 0.6] }, 8))
    }
    lid.add(solidMix([], lash, bag, 0))
    lid.scale.y = 0.001
    lid.visible = false
    face.add(lid)
    lids.push(lid)
  }

  return {
    root,
    body,
    head,
    eyes,
    mouth,
    talk,
    open: false,
    armL,
    armR,
    tail,
    legL,
    legR,
    hands: [hands[0], hands[1]],
    // (His ears are part of the face mesh: Tripo fused them, so a hat can't tuck them and they don't wiggle.)
    ears: [],
    mane: null,
    height: S,
    radius: 0.2 * S,
    phone: null,
    // His head (head-local): about 0.21 round, its middle 0.16 above the neck (model meters).
    face: { R: 0.21 * S, headY: 0.16 * S, mouth: sc(mouthAt) },
    // Measured on the face mesh (model meters, Blender z up and -y forward as onHead takes them): a hat goes round his
    // head where it is 0.38 wide (z 0.84, behind the horn), the nose tip, and the face between his eyes.
    spots: { crown: sc(onHead(0, 0.84, -0.03)), hat: 0.19 * S, nose: sc(onHead(0, 0.655, -0.246)), eyes: sc(onHead(0, 0.7, -0.218)) },
    barber: {
      own: [ownFace, ownHair],
      bald,
      cap,
      colors: DAD_HAIR,
      dome: { c: sc(onHead(DOME.c[0], DOME.c[2], DOME.c[1])), r: [DOME.r[0] * S, DOME.r[2] * S, DOME.r[1] * S] },
      brows: [sc(onHead(-BROW[0], BROW[2], BROW[1])), sc(onHead(BROW[0], BROW[2], BROW[1]))],
      horn,
      tip: hornLong,
    },
    blink(open: number) {
      const shut = (1 - open) / 0.9
      for (const lid of lids) {
        lid.visible = shut > 0.02
        lid.scale.y = Math.max(0.001, shut)
      }
    },
  }
}
