// Hou Hou's body, built once: a golden snub-nosed monkey boy, chibi (head about half his height), with a flame of
// golden fur on top, a heart-shaped peach face with big glossy amber eyes, round pink-lined ears, a cream tummy, peach
// hands and feet with fur cuffs, a long tail that curls up to a cream tip, and a red festival scarf. What moves every
// frame (arms, legs, tail: one bending skin each) is in shapes.ts `Tube`; houhou.ts poses it all.
//
// Everything is in meters, the rig facing +z with his feet at the origin (the engine's convention), and every part on
// the pivot the film actor (engine3d/characters/actor.ts) turns: body, head, eyes, mouth, arms and tail.
import { AdditiveBlending, Color, Group, Mesh, MeshBasicMaterial, MeshToonMaterial, PlaneGeometry, Quaternion, Vector3, type BufferGeometry, type Texture } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { P, blobShadow, merge, sculpt, solidMix, type V3 } from '../../../../../engine3d/geo'
import { radialAlpha, softTexture } from '../../../../../engine3d/softTexture'
import { toonGradient } from '../../../../../engine3d/toon'
import type { Rig } from '../../../../../engine3d/characters/animal'
import { blade, decal, furry, loop2, oval, Tube, type Project, type V2 } from './shapes'

// ---- The palette ----------------------------------------------------------------------------------------------------

export const COL = {
  gold: '#FFA62B',
  goldDeep: '#E97F17',
  goldLight: '#FFC74A',
  tip: '#FFE7A1',
  cream: '#FFF1D6',
  /** The bare face round his eyes: sky blue, like a real golden snub-nosed monkey's (the stamp's fact says so). */
  face: '#A8DBF5',
  muzzle: '#FFE7D9',
  skin: '#FFCDB6',
  pink: '#FF9DAE',
  nose: '#F27C93',
  ink: '#4A2618',
  iris: '#9A5A22',
  amber: '#E3A548',
  pupil: '#1C1210',
  brow: '#D9781F',
  mouth: '#7A2B2E',
  tongue: '#FF8A9B',
  red: '#E8483F',
  redDeep: '#C2302E',
  lanternGold: '#F6C445',
  bamboo: '#C9A15A',
}

// ---- Proportions ----------------------------------------------------------------------------------------------------

/** The head's radius and where its middle sits above the neck; the neck above his feet. */
export const HEAD_R = 0.26
export const HEAD_Y = 0.21
export const NECK_Y = 0.5
/** How tall he stands to the top of his head (the crest goes higher). */
export const HEIGHT = NECK_Y + HEAD_Y + HEAD_R * 0.95
/** Shoulders and hips (body-local, +x his left as we look at him... the rig's right arm). */
export const SHOULDER: V3 = [0.15, 0.44, 0.0]
export const HIP: V3 = [0.08, 0.16, 0.0]
export const ARM = { upper: 0.11, fore: 0.105, r0: 0.045, r1: 0.038 }
export const LEG = { thigh: 0.066, shin: 0.06, r0: 0.06, r1: 0.052 }
export const TAIL_ROOT: V3 = [0, 0.2, -0.14]
/** His middle: flips, rolls and tips turn him about this height. */
export const SPIN_Y = 0.42
const TORSO = { y: 0.31, rx: 0.182, ry: 0.19, rz: 0.168 }

// ---- The head's surface ---------------------------------------------------------------------------------------------

const MUZZLE_DIR = new Vector3(0, -0.4, 0.92).normalize()
/** How far the head's surface is from its middle along the unit direction `d` (meters): a ball a little wider than
 *  tall, fuller in the cheeks, with a soft snout under the eyes. */
export function headR(d: Vector3) {
  const a = 1.1 * (1 + 0.07 * Math.max(0, -d.y))
  const b = 0.95
  const c = 0.97
  const r = 1 / Math.sqrt((d.x / a) ** 2 + (d.y / b) ** 2 + (d.z / c) ** 2)
  const ang = Math.acos(Math.min(1, d.dot(MUZZLE_DIR)))
  const snout = 0.1 * Math.exp(-(ang * ang) / (2 * 0.3 * 0.3))
  return (r + snout) * HEAD_R
}
const dTmp = new Vector3()
/** A face decal's drawing ([u, v] on the unit ball seen from the front) to the head's surface. */
const onHead: Project = (u, v, out, n) => {
  dTmp.set(u, v, Math.sqrt(Math.max(0.03, 1 - u * u - v * v))).normalize()
  out.copy(dTmp).multiplyScalar(headR(dTmp))
  n.copy(dTmp)
}

/** The torso's surface the same way (body-local, around the torso's middle). */
function torsoR(d: Vector3) {
  const low = Math.max(0, -d.y)
  const high = Math.max(0, d.y)
  const a = TORSO.rx * (1 + 0.14 * low - 0.16 * high)
  const c = TORSO.rz * (1 + 0.1 * low - 0.08 * high)
  return 1 / Math.sqrt((d.x / a) ** 2 + (d.y / TORSO.ry) ** 2 + (d.z / c) ** 2)
}
const onTorso: Project = (u, v, out, n) => {
  dTmp.set(u, v, Math.sqrt(Math.max(0.03, 1 - u * u - v * v))).normalize()
  out.copy(dTmp).multiplyScalar(torsoR(dTmp))
  out.y += TORSO.y
  n.copy(dTmp)
}

const mix = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), Math.max(0, Math.min(1, k))).getHexString()

/** Paints a sculpted fur shape: deeper gold low and at the back, lighter on top toward the front (lit fur). */
function furShade(g: BufferGeometry, center: Vector3, scale: number, base = COL.gold) {
  const pos = g.attributes.position
  const col = g.attributes.color
  const p = new Vector3()
  const cc = new Color()
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i).sub(center).divideScalar(scale)
    const k = 0.5 + 0.5 * (p.y * 0.6 + p.z * 0.4)
    cc.set(k < 0.5 ? mix(COL.goldDeep, base, k * 2) : mix(base, COL.goldLight, (k - 0.5) * 1.2))
    col.setXYZ(i, cc.r, cc.g, cc.b)
  }
  col.needsUpdate = true
}

/** A thin stroke along a curve (a brow, a smile): its outline as a loop. */
function stroke(pts: V2[], w0: number, w1: number = w0): V2[] {
  const left: V2[] = []
  const right: V2[] = []
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(n - 1, i + 1)]
    let tx = b[0] - a[0]
    let ty = b[1] - a[1]
    const l = Math.hypot(tx, ty) || 1
    tx /= l
    ty /= l
    const t = i / (n - 1)
    // Round-ended: thickest in the middle.
    const w = (w0 + (w1 - w0) * t) * Math.sqrt(Math.max(0.08, Math.sin(Math.PI * t)))
    left.push([pts[i][0] - ty * w, pts[i][1] + tx * w])
    right.push([pts[i][0] + ty * w, pts[i][1] - tx * w])
  }
  return [...left, ...right.reverse()]
}
const curve = (a: V2, b: V2, d: V2, n = 16): V2[] =>
  Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    const u = 1 - t
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], u * u * a[1] + 2 * u * t * b[1] + t * t * d[1]] as V2
  })
const centroid = (pts: V2[]): V2 => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length]

const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
const R = HEAD_R

// ---- The head -------------------------------------------------------------------------------------------------------

export interface Head {
  /** The head pivot (at the neck), with everything on it. */
  root: Group
  eyes: Group
  mouth: Group
  talk: Group
  brows: Group
  /** Each brow on its own pivot (the rig's left, then right). */
  browPair: [Group, Group]
  /** The laughing eyes (hidden unless he laughs). */
  happy: Group
  ears: [Group, Group]
  /** The fur flame on top: it lags behind when he hops and lands. */
  crest: Group
}

/** A lock of hair-fur from `root` (a direction from the head's middle) flowing over the head toward `to`, lying on it
 *  at first and lifting off toward the tip by `lift` (of the head's radius), its flat side down on the head. */
function lock(root: Vector3, to: Vector3, lift: number, w: number, bag: Bag, curl = 0) {
  const a = root.clone().normalize()
  const b = to.clone().normalize()
  const pts: Vector3[] = []
  const n = 5
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1)
    const d = a.clone().lerp(b, f).normalize()
    const r = headR(d) * (0.97 + lift * Math.pow(f, 1.6))
    const p = d.multiplyScalar(r)
    // The last bit flicks up (or curls back over) at the tip.
    if (i === n - 1) p.y += curl * R
    pts.push(p)
  }
  return blade(pts, w * R, w * 0.34 * R, COL.gold, COL.goldLight, bag, a, 12, 0.6)
}

/** The fur on top: a soft golden pompadour of a few big locks. The middle one rises from the point of fur between his
 *  eyes, arcs up and back and flicks up at the tip; the ones beside it lie lower; the outer ones frame the tops of his
 *  ears; one at the crown fluffs out the back. */
function crestLocks(bag: Bag) {
  const out: BufferGeometry[] = []
  out.push(lock(v(0, 0.68, 0.74), v(0, 1, -0.3), 0.5, 0.62, bag, 0.16))
  for (const s of [-1, 1]) {
    out.push(lock(v(0.3 * s, 0.7, 0.66), v(0.42 * s, 0.9, -0.34), 0.3, 0.56, bag, 0.07))
    out.push(lock(v(0.56 * s, 0.62, 0.55), v(0.8 * s, 0.62, -0.3), 0.12, 0.5, bag, 0.02))
  }
  // The crown's fur lies back down the back of his head in long locks (the run's camera sees these all the way).
  out.push(lock(v(0, 0.97, 0.05), v(0, 0.2, -0.98), 0.16, 0.6, bag, 0))
  for (const s of [-1, 1]) out.push(lock(v(0.3 * s, 0.9, 0.0), v(0.5 * s, 0.12, -0.86), 0.13, 0.54, bag, 0))
  return out
}

/** Little tufts where his cheeks meet his ears: a touch of fluff framing the face, not a ruff. */
function cheekTufts(bag: Bag) {
  const out: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    for (const [y, len] of [[-0.32, 0.8], [-0.5, 0.6]] as const) {
      const a = v(0.86 * s, y, 0.22).normalize()
      const b = v(1.0 * s, y - 0.22 * len, 0.02).normalize()
      const pts = [a, a.clone().lerp(b, 0.5).normalize(), b].map((d, i) => d.multiplyScalar(headR(d) * (0.98 + 0.12 * len * i)))
      out.push(blade(pts, 0.22 * R, 0.08 * R, COL.gold, COL.goldLight, bag, a, 8, 0.6))
    }
  }
  return out
}

/** The heart-shaped bare face: two round lobes over the eyes with a point of fur between them, wide cheeks, a soft chin. */
const MASK: V2[] = loop2(
  [
    [0, 0.26],
    [0.16, 0.44],
    [0.38, 0.5],
    [0.6, 0.36],
    [0.72, 0.04],
    [0.64, -0.34],
    [0.38, -0.6],
    [0, -0.68],
    [-0.38, -0.6],
    [-0.64, -0.34],
    [-0.72, 0.04],
    [-0.6, 0.36],
    [-0.38, 0.5],
    [-0.16, 0.44],
  ],
  140,
)

export const EYE = { x: 0.31, y: 0.03, rx: 0.19, ry: 0.225 }

function face() {
  const skin: BufferGeometry[] = []
  const mid: V2 = [0, -0.08]
  // The fur reaches into the face along the top in little points.
  const mask = furry(MASK, mid, 34, 0.05, (f) => (f < 0.16 || f > 0.84 ? 1 : f < 0.24 || f > 0.76 ? 0.4 : 0))
  skin.push(decal(onHead, mid, mask, 0.0025, COL.face, { rings: 10, face: 0.7 }))
  // The snout: cream, from under his eyes down round his mouth to the chin.
  const snout = loop2([[0, -0.165], [0.2, -0.2], [0.36, -0.32], [0.36, -0.48], [0.2, -0.6], [0, -0.63], [-0.2, -0.6], [-0.36, -0.48], [-0.36, -0.32], [-0.2, -0.2]], 96)
  skin.push(decal(onHead, [0, -0.4], snout, 0.0038, COL.muzzle, { rings: 6, face: 0.7 }))
  // The nose: a soft upside-down heart with a shine.
  const nose = loop2([[0, -0.255], [0.05, -0.2], [0.065, -0.165], [0.03, -0.15], [0, -0.165], [-0.03, -0.15], [-0.065, -0.165], [-0.05, -0.2]], 48)
  skin.push(decal(onHead, [0, -0.185], nose, 0.006, COL.nose, { dome: 0.005, rings: 5 }))
  skin.push(decal(onHead, [-0.02, -0.17], oval(-0.02, -0.17, 0.018, 0.011, 16), 0.0115, '#FFD0DA', { rings: 2 }))
  // The line down from his nose to his smile (a monkey's).
  skin.push(decal(onHead, [0, -0.31], stroke(curve([0, -0.255], [0, -0.32], [0, -0.385], 8), 0.007), 0.006, COL.ink, { rings: 2 }))
  return skin
}

/** The smile: a small curve with the corners turned up. */
const smile = () => decal(onHead, [0, -0.38], stroke(curve([-0.13, -0.35], [0, -0.46], [0.13, -0.35], 20), 0.015), 0.0065, COL.ink, { rings: 2 })

/** The eyes: big and glossy (domed), a dark rim, warm brown irises going amber at the bottom, a pupil and two shines. */
function eyes() {
  const parts: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const cx = EYE.x * s
    const cy = EYE.y
    parts.push(
      decal(onHead, [cx, cy], oval(cx, cy, EYE.rx, EYE.ry, 64), 0.004, (k, _i, _u, vv) => (k > 0.86 ? COL.ink : mix(COL.iris, COL.amber, (cy - vv) / EYE.ry - 0.05)), { dome: 0.007, rings: 9 }),
    )
    parts.push(decal(onHead, [cx, cy - 0.01], oval(cx, cy - 0.01, EYE.rx * 0.5, EYE.ry * 0.52, 40), 0.0115, COL.pupil, { dome: 0.0025, rings: 4 }))
    // The shines sit to the same side on both eyes (one light).
    parts.push(decal(onHead, [cx - 0.055, cy + 0.075], oval(cx - 0.055, cy + 0.075, 0.052, 0.062, 28, 0.4), 0.0152, '#FFFFFF', { rings: 3 }))
    parts.push(decal(onHead, [cx + 0.065, cy - 0.08], oval(cx + 0.065, cy - 0.08, 0.024, 0.024, 16), 0.0145, '#FFFFFF', { rings: 2 }))
  }
  return parts
}

/** A brow on its own pivot (at its middle, on the face), so it can tilt: inner end up when he's sad. */
function brow(s: number, bag: Bag) {
  const pts = curve([0.19 * s, 0.375], [0.3 * s, 0.43], [0.43 * s, 0.37], 16)
  const mid = centroid(pts)
  const at = new Vector3()
  onHead(mid[0], mid[1], at, new Vector3())
  const g = new Group()
  g.position.copy(at)
  g.add(solidMix([], [decal(onHead, mid, stroke(pts, 0.02, 0.015), 0.0045, COL.brow, { rings: 2 }).translate(-at.x, -at.y, -at.z)], bag, 0))
  return g
}

/** Happy eyes: two little upturned arcs, shown instead of his eyes when he laughs. */
function happyEyes() {
  const out: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const pts = curve([(EYE.x - 0.13) * s, EYE.y - 0.04], [EYE.x * s, EYE.y + 0.1], [(EYE.x + 0.13) * s, EYE.y - 0.04], 18)
    out.push(decal(onHead, [EYE.x * s, EYE.y + 0.03], stroke(pts, 0.03), 0.006, COL.ink, { rings: 2 }))
  }
  return out
}

/** An ear: a round puffy disc, pink inside, turned to face a little forward. */
function ear(s: number, bag: Bag) {
  const g = new Group()
  const ER = 0.115
  const T = 0.4
  const disc = sculpt(COL.gold, 40, (p) => p.set(p.x * ER, p.y * ER * 1.02, p.z * ER * T))
  furShade(disc, v(0, 0, 0), ER)
  const onEar: Project = (u, vv, out, n) => {
    const rho2 = u * u + vv * vv
    out.set(u * ER, vv * ER, ER * T * Math.sqrt(Math.max(0.02, 1 - rho2)))
    n.set(u * 0.5, vv * 0.5, 1).normalize()
  }
  const inner = decal(onEar, [0.04 * s, -0.04], oval(0.04 * s, -0.04, 0.62, 0.64, 48), 0.0015, (k) => mix(COL.pink, COL.skin, k * 0.7), { rings: 6 })
  g.add(solidMix([disc], [inner], bag, 3))
  return g
}

export function buildHead(bag: Bag): Head {
  const root = new Group()
  const skull = new Group()
  skull.position.y = HEAD_Y
  root.add(skull)
  const ball = sculpt(COL.gold, 72, (p) => p.multiplyScalar(headR(p)))
  furShade(ball, v(0, 0, 0), R)
  const crest = new Group()
  // The crest pivots at the crown, so its lag bends it from its roots.
  crest.position.set(0, R * 0.8, 0)
  const locks = merge(crestLocks(bag)).translate(0, -R * 0.8, 0)
  crest.add(solidMix([locks], [], bag, 3))
  skull.add(crest)
  skull.add(solidMix([ball, ...cheekTufts(bag)], face(), bag, 3))

  const eyeGroup = new Group()
  eyeGroup.position.set(0, EYE.y * R, 0)
  const eyeParts = merge(eyes())
  eyeParts.translate(0, -EYE.y * R, 0)
  eyeGroup.add(solidMix([], [eyeParts], bag, 0))
  skull.add(eyeGroup)

  const browGroup = new Group()
  const browPair: [Group, Group] = [brow(-1, bag), brow(1, bag)]
  browGroup.add(...browPair)
  skull.add(browGroup)
  const happy = solidMix([], [merge(happyEyes())], bag, 0)
  happy.visible = false
  skull.add(happy)

  // The resting smile on its own pivot (the film actor squashes it into a frown or an O); the talking mouth is its own
  // shape, shown while his voice plays.
  const mouthAt = new Vector3()
  const nTmp = new Vector3()
  onHead(0, -0.4, mouthAt, nTmp)
  const mouth = new Group()
  mouth.position.copy(mouthAt)
  const smileGeo = smile().translate(-mouthAt.x, -mouthAt.y, -mouthAt.z)
  mouth.add(solidMix([], [smileGeo], bag, 0))
  skull.add(mouth)
  const talk = new Group()
  talk.position.copy(mouthAt)
  const open = loop2([[-0.12, -0.355], [0, -0.37], [0.12, -0.355], [0.1, -0.43], [0, -0.49], [-0.1, -0.43]], 48)
  const talkGeo = decal(onHead, [0, -0.41], open, 0.008, (_k, _i, _u, vv) => (vv < -0.445 ? COL.tongue : COL.mouth), { rings: 5 })
  talkGeo.translate(-mouthAt.x, -mouthAt.y, -mouthAt.z)
  talk.add(solidMix([], [talkGeo], bag, 0))
  talk.visible = false
  skull.add(talk)

  const ears: [Group, Group] = [ear(-1, bag), ear(1, bag)]
  for (const [i, s] of [-1, 1].entries()) {
    const d = v(s, 0.1, 0.0).normalize()
    const e = ears[i]
    e.position.copy(d).multiplyScalar(headR(d) * 0.96)
    e.rotation.set(0, s * 0.75, s * -0.15)
    skull.add(e)
  }
  return { root, eyes: eyeGroup, mouth, talk, brows: browGroup, browPair, happy, ears, crest }
}

// ---- The body -------------------------------------------------------------------------------------------------------

/** The torso (a soft pear), its cream tummy with a furry edge at the top, and the red scarf with its knot and ends. */
export function buildTorso(bag: Bag, scarf: boolean) {
  const center = v(0, TORSO.y, 0)
  const ball = sculpt(COL.gold, 56, (p) => {
    const d = p.clone().normalize()
    p.copy(d).multiplyScalar(torsoR(d)).add(center)
  })
  furShade(ball, center, TORSO.ry)
  const tummyMid: V2 = [0, -0.16]
  const tummy = furry(oval(0, -0.16, 0.56, 0.66, 120), tummyMid, 26, 0.06, (f) => (f > 0.06 && f < 0.44 ? 1 : 0))
  const belly = decal(onTorso, tummyMid, tummy, 0.002, (k) => mix(COL.cream, COL.tip, k * 0.5), { rings: 8 })
  const lined: BufferGeometry[] = [ball, ...bodyTufts(bag)]
  if (scarf) lined.push(...scarfParts(bag))
  return solidMix(lined, [belly], bag, 3)
}

/** A little fur at his hips (over where his legs join) and the backs of his shoulders: his body's outline reads furry
 *  too, from behind most of all (the run's camera). */
function bodyTufts(bag: Bag) {
  const out: BufferGeometry[] = []
  const at = (u: number, vv: number, back: boolean) => {
    const d = v(u, vv, (back ? -1 : 1) * Math.sqrt(Math.max(0.05, 1 - u * u - vv * vv))).normalize()
    return d.multiplyScalar(torsoR(d)).add(v(0, TORSO.y, 0))
  }
  const tuft = (u: number, vv: number, back: boolean, dx: number, dy: number, w: number) => {
    const a = at(u, vv, back)
    const n = a.clone().sub(v(0, TORSO.y, 0)).normalize()
    const b = a.clone().add(v(dx, dy, 0)).addScaledVector(n, 0.02)
    const m = a.clone().lerp(b, 0.5).addScaledVector(n, 0.008)
    out.push(blade([a.addScaledVector(n, -0.006), m, b], w, w * 0.35, COL.gold, COL.goldLight, bag, n, 7, 0.7))
  }
  for (const s of [-1, 1]) {
    // Hips: three, pointing down and out.
    tuft(0.8 * s, -0.5, false, 0.03 * s, -0.05, 0.045)
    tuft(0.86 * s, -0.42, true, 0.035 * s, -0.05, 0.045)
    tuft(0.55 * s, -0.7, true, 0.02 * s, -0.055, 0.04)
    // The backs of the shoulders.
    tuft(0.78 * s, 0.45, true, 0.03 * s, -0.035, 0.04)
  }
  return out
}

function scarfParts(bag: Bag) {
  const parts: BufferGeometry[] = []
  const y = NECK_Y - 0.035
  // The band round his neck, tilting down at the front like a real knotted scarf.
  parts.push(P.torus(0.118, 0.03, COL.red, { at: [0, y, 0.0], rot: [Math.PI / 2 + 0.22, 0, 0], scale: [1.05, 1, 1] }))
  // The knot at the front, a little to one side, and its two ends fluttering down.
  parts.push(P.sphere(0.034, COL.redDeep, { at: [0.05, y - 0.04, 0.125], scale: [1, 0.85, 0.8] }, 16))
  parts.push(blade([v(0.05, y - 0.05, 0.13), v(0.07, y - 0.1, 0.15), v(0.1, y - 0.15, 0.14)], 0.06, 0.016, COL.red, COL.lanternGold, bag, v(0, 0, 1), 8))
  parts.push(blade([v(0.04, y - 0.05, 0.13), v(0.02, y - 0.1, 0.16), v(0.0, y - 0.16, 0.155)], 0.055, 0.016, COL.red, COL.lanternGold, bag, v(0, 0, 1), 8))
  return parts
}

/** A hand: a peach mitten (palm, three plump fingers curled a little, a thumb) under a cuff of golden fur. Hand-local:
 *  the wrist at the origin, the fingers toward -y, the palm facing +x (inward for the right hand). */
export function buildHand(bag: Bag, s: number, fist = false) {
  const parts: BufferGeometry[] = []
  parts.push(P.sphere(0.038, COL.skin, { at: [0, -0.045, 0], scale: [0.78, 1, 1.05] }, 20))
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * 0.02
    parts.push(P.capsule(0.014, fist ? 0.01 : 0.018, COL.skin, { at: [fist ? 0.012 * -s : 0.008 * -s, fist ? -0.078 : -0.082, z], rot: [0, 0, fist ? 0.9 * -s : 0.35 * -s] }))
  }
  parts.push(P.capsule(0.0135, 0.018, COL.skin, { at: [0.022 * -s, -0.05, 0.035], rot: [0.6, 0, 0.5 * -s] }))
  const cuff: BufferGeometry[] = []
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    const cx = Math.cos(a)
    const cz = Math.sin(a)
    cuff.push(blade([v(cx * 0.03, 0.01, cz * 0.03), v(cx * 0.045, -0.02, cz * 0.045), v(cx * 0.044, -0.04, cz * 0.044)], 0.036, 0.012, COL.gold, COL.goldLight, bag, v(cx, 0, cz), 6))
  }
  return solidMix([merge(parts), merge(cuff)], [], bag, 3)
}

/** A foot: a long peach sole with four round toes and a thumb-toe at the inside (a monkey's foot), its heel at the
 *  origin, toes toward +z. */
export function buildFoot(bag: Bag, s: number) {
  const parts: BufferGeometry[] = []
  parts.push(P.sphere(0.05, COL.skin, { at: [0, 0.018, 0.035], scale: [0.95, 0.55, 1.35] }, 22))
  for (let i = 0; i < 3; i++) parts.push(P.sphere(0.019, COL.skin, { at: [(i - 1) * 0.027 + 0.006 * s, 0.014, 0.098 - Math.abs(i - 1) * 0.008] }, 14))
  parts.push(P.sphere(0.021, COL.skin, { at: [-0.045 * s, 0.016, 0.075], scale: [1, 0.9, 1.2] }, 14))
  return solidMix([merge(parts)], [], bag, 3)
}

// ---- The lantern ----------------------------------------------------------------------------------------------------

export interface LanternParts {
  /** The whole thing in his hand: the bamboo stick, the cord and the lantern. */
  root: Group
  /** The cord's top, at the stick's tip: the swing turns this. */
  swing: Group
  /** The lantern's middle (where the flame is). */
  flame: Group
  /** Its glow: 0 dark .. 1 bright. */
  glow(k: number, flicker: number): void
}

let haloTex: Texture | null = null
const STICK = 0.34
const CORD = 0.09

/** A round red silk lantern with gold caps and a red tassel, hanging on a short cord from the tip of a bamboo stick he
 *  holds. It glows from inside: the silk lights up warm and a soft halo blooms round it. Stick-local: the grip at the
 *  origin, the stick along +y. */
export function buildLantern(bag: Bag): LanternParts {
  const root = new Group()
  const stick = merge([
    P.cyl(0.011, 0.012, STICK, COL.bamboo, { at: [0, STICK / 2 - 0.03, 0] }, 10),
    P.cyl(0.0135, 0.0135, 0.012, '#A9803E', { at: [0, 0.1, 0] }, 10),
    P.cyl(0.0135, 0.0135, 0.012, '#A9803E', { at: [0, 0.22, 0] }, 10),
    P.sphere(0.016, COL.lanternGold, { at: [0, STICK - 0.03, 0] }, 12),
  ])
  root.add(solidMix([stick], [], bag, 2.5))
  const swing = new Group()
  swing.position.set(0, STICK - 0.03, 0)
  root.add(swing)
  const cord = P.cyl(0.004, 0.004, CORD, COL.redDeep, { at: [0, -CORD / 2, 0] }, 6)
  swing.add(solidMix([], [cord], bag, 0))
  const flame = new Group()
  const LR = 0.085
  flame.position.set(0, -CORD - LR * 0.82, 0)
  swing.add(flame)
  // The silk: a squashed ball in eight soft panels (each bulging between its ribs).
  const silk = sculpt(COL.red, 48, (p) => {
    const a = Math.atan2(p.z, p.x)
    const rib = 1 - 0.07 * Math.pow(Math.abs(Math.cos(a * 4)), 6)
    p.set(p.x * LR * rib, p.y * LR * 0.82, p.z * LR * rib)
  })
  const silkMat = bag.add(new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), emissive: new Color('#FF6A3A'), emissiveIntensity: 0.5 }))
  const silkMesh = new Mesh(bag.add(silk), silkMat)
  const trim = solidMix(
    [
      merge([
        P.cyl(0.042, 0.05, 0.022, COL.lanternGold, { at: [0, LR * 0.82, 0] }, 20),
        P.cyl(0.05, 0.042, 0.022, COL.lanternGold, { at: [0, -LR * 0.82, 0] }, 20),
        P.sphere(0.012, COL.lanternGold, { at: [0, -LR * 0.82 - 0.022, 0] }, 10),
      ]),
      merge([
        P.cone(0.022, 0.07, COL.red, { at: [0, -LR * 0.82 - 0.065, 0], rot: [Math.PI, 0, 0] }, 12),
      ]),
    ],
    [],
    bag,
    2.5,
  )
  const silkHull = solidMix([silk.clone()], [], bag, 2.5)
  // (Only the hull of that copy: the silk mesh itself has the glowing material.)
  silkHull.children[0].visible = false
  flame.add(silkMesh, silkHull, trim)
  // The halo: a soft additive disc that always faces the camera.
  haloTex ??= softTexture(64, 64, [255, 190, 110], (x, y) => radialAlpha(Math.hypot(x - 32, y - 32), 32, [[0, 0.42], [0.3, 0.16], [1, 0]]))
  const halo = new Mesh(bag.add(new PlaneGeometry(0.3, 0.3)), bag.add(new MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: AdditiveBlending })))
  halo.renderOrder = 3
  halo.raycast = () => {}
  halo.onBeforeRender = (_r, _s, cam) => halo.quaternion.copy(cam.quaternion).premultiply(halo.parent!.getWorldQuaternion(qTmp).invert())
  flame.add(halo)
  const base = new Color('#FF6A3A')
  return {
    root,
    swing,
    flame,
    glow(k, flicker) {
      silkMat.emissiveIntensity = 0.12 + 0.62 * k * flicker
      silkMat.emissive.copy(base)
      ;(halo.material as MeshBasicMaterial).opacity = Math.min(1, 0.15 + 0.85 * k) * (0.85 + 0.15 * flicker)
      halo.scale.setScalar(0.75 + 0.35 * k)
    },
  }
}
const qTmp = new Quaternion()

// ---- The rig --------------------------------------------------------------------------------------------------------

export interface Body {
  rig: Rig
  head: Head
  /** Inside rig.root: the whole body spins and tips on this (a flip, a roll), about his middle. */
  spin: Group
  shadow: Mesh
  arms: [Tube, Tube]
  legs: [Tube, Tube]
  tail: Tube
  hands: [Group, Group]
  feet: [Group, Group]
  lantern: LanternParts
}

/** Builds all of him on the film actor's pivots. Index 0 is the rig's left arm (-x), which holds the lantern; 1 the
 *  right (+x), the one that waves. */
export function buildBody(bag: Bag, opts: { scarf?: boolean } = {}): Body {
  const root = new Group()
  // His own shadow on the ground (the run has its own, which follows him up when he jumps).
  const shadow = blobShadow(0.3, bag)
  root.add(shadow)
  const spin = new Group()
  spin.position.y = SPIN_Y
  root.add(spin)
  const lift = new Group()
  lift.position.y = -SPIN_Y
  spin.add(lift)
  const body = new Group()
  lift.add(body)
  body.add(buildTorso(bag, opts.scarf ?? true))

  const head = buildHead(bag)
  head.root.position.y = NECK_Y
  body.add(head.root)

  const limbColor = (t: number) => mix(COL.gold, COL.goldDeep, 0.25 - t * 0.25)
  const arm = (s: number) => {
    const g = new Group()
    g.position.set(SHOULDER[0] * s, SHOULDER[1], SHOULDER[2])
    const tube = new Tube(10, 14, limbColor, bag, 3)
    g.add(tube.mesh)
    body.add(g)
    return { g, tube }
  }
  const aL = arm(-1)
  const aR = arm(1)
  const leg = (s: number) => {
    const g = new Group()
    g.position.set(HIP[0] * s, HIP[1], HIP[2])
    const tube = new Tube(9, 14, limbColor, bag, 3)
    g.add(tube.mesh)
    body.add(g)
    return { g, tube }
  }
  const lL = leg(-1)
  const lR = leg(1)
  const tailG = new Group()
  tailG.position.set(...TAIL_ROOT)
  // The tail's fur, the last bit a fluffy cream tip.
  const tail = new Tube(26, 12, (t) => (t > 0.86 ? mix(COL.goldLight, COL.cream, (t - 0.86) * 9) : mix(COL.gold, COL.goldDeep, 0.2 - t * 0.2)), bag, 3)
  tailG.add(tail.mesh)
  body.add(tailG)

  const hands: [Group, Group] = [new Group(), new Group()]
  hands[0].add(buildHand(bag, -1, true))
  hands[1].add(buildHand(bag, 1))
  aL.g.add(hands[0])
  aR.g.add(hands[1])
  const feet: [Group, Group] = [new Group(), new Group()]
  feet[0].add(buildFoot(bag, -1))
  feet[1].add(buildFoot(bag, 1))
  lL.g.add(feet[0])
  lR.g.add(feet[1])

  const lantern = buildLantern(bag)
  hands[0].add(lantern.root)

  const mouthAt = head.mouth.position
  const rig: Rig = {
    root,
    body,
    head: head.root,
    eyes: head.eyes,
    mouth: head.mouth,
    talk: head.talk,
    open: false,
    armL: aL.g,
    armR: aR.g,
    tail: tailG,
    mane: null,
    height: HEIGHT,
    radius: TORSO.rx,
    phone: null,
    face: { R, headY: HEAD_Y, mouth: [mouthAt.x, mouthAt.y + HEAD_Y, mouthAt.z] },
  }
  return { rig, head, spin, shadow, arms: [aL.tube, aR.tube], legs: [lL.tube, lR.tube], tail, hands, feet, lantern }
}
