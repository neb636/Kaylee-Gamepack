// Dad's ears, hair and tail, and a whole new Dad that isn't in the game.
//
// A new Dad was built here from the ground up (2026-12-02) in the soft vinyl-toy look of the game's Kaylee and Mom: a
// few big smooth shapes, colors that blend into each other on the surface, a thin ink line, nothing fiddly. The user
// liked its ears and hair but not its face, so the game's Dad is the code-built unicorn (animal.ts, LOOKS.nick)
// wearing this file's ears, hair and tail (`wearDadHair`). The whole new Dad (`buildDad`) is only in the character
// lab, as `nick-new`.
//
// The hair is two pieces, for the barber (mall-trip/games/barber): a close crop that hugs his head and always stays,
// and the fuller hair over it (`Rig.hair`), which gives way to the barber's strands. Cut every strand off and he has
// a buzz cut, not a bald green head.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, Group, Mesh, Vector3 } from 'three'
import { clamp, smoothstep } from '../../../../sdk'
import type { Bag } from '../../../engine3d/dispose'
import type { Rig } from '../../../engine3d/characters/animal'
import { blobShadow, merge, P, placeMatrix, solid, solidMix, type PartOpts, type V3 } from '../../../engine3d/geo'
import { outlineMaterial } from '../../../engine3d/outline'

/** His height (to the top of his head), and the code-built toys' proportions that the scenes count on. */
export const DAD_HEIGHT = 1.7
const H = DAD_HEIGHT
const R = 0.24 * H
const HEAD_Y = 0.92 * R
const NECK = 0.52 * H
const SHOULDER: V3 = [0.155 * H, 0.47 * H, 0]
/** His ink line, in CSS pixels (thin, like Kaylee's and Mom's). */
const PX = 2
/** How much nearer the camera his hair's ink is drawn (meters). */
const HAIR_INK_BIAS = 0.012

/** His browns, dark to light (the barber's strands and the hair that falls use them too). */
export const DAD_HAIR = ['#6B4328', '#7F5231', '#99683F']
const C = {
  fur: '#A9EBD6',
  cream: '#FFF7E8',
  blush: '#FFA6BE',
  hoof: '#9274DC',
  shirt: '#FBE78A',
  collar: '#FFF2AE',
  shorts: '#6283C9',
  horn: '#F5A52F',
  hornLight: '#FFCC55',
  earIn: '#FFB3C7',
  nose: '#F593AF',
  ink: '#3A2A2C',
  iris: '#4F93DC',
  irisDark: '#3A74BD',
  pupil: '#1E2A47',
  mouth: '#7A2745',
  tongue: '#FF8FA8',
}
const col = (hex: string) => new Color(hex)

// ---------------------------------------------------------------- shapes

/** A smooth skin over rings of points (each ring the same count, going the same way round), closed where a ring
 *  shrinks to a point. Every corner is shared, so it shades without a seam. `paint` colors each point. */
function skin(rings: Vector3[][], paint: (i: number, j: number, p: Vector3) => Color, o?: PartOpts): BufferGeometry {
  const n = rings[0].length
  const pos = new Float32Array(rings.length * n * 3)
  const rgb = new Float32Array(rings.length * n * 3)
  rings.forEach((ring, i) =>
    ring.forEach((p, j) => {
      pos.set([p.x, p.y, p.z], (i * n + j) * 3)
      const c = paint(i, j, p)
      rgb.set([c.r, c.g, c.b], (i * n + j) * 3)
    }),
  )
  const index: number[] = []
  for (let i = 0; i + 1 < rings.length; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j, b = i * n + ((j + 1) % n), c = (i + 1) * n + j, d = (i + 1) * n + ((j + 1) % n)
      index.push(a, c, b, b, c, d)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setIndex(index)
  g.computeVertexNormals()
  // Facing out? (Rings can go either way round.) Each point's normal should point away from its ring's middle.
  const nrm = g.attributes.normal
  const mid = new Vector3()
  const v = new Vector3()
  let out = 0
  rings.forEach((ring, i) => {
    mid.set(0, 0, 0)
    for (const p of ring) mid.add(p)
    mid.divideScalar(n)
    ring.forEach((p, j) => (out += v.fromBufferAttribute(nrm, i * n + j).dot(p.clone().sub(mid))))
  })
  if (out < 0) {
    for (let k = 0; k < index.length; k += 3) [index[k + 1], index[k + 2]] = [index[k + 2], index[k + 1]]
    g.setIndex(index)
    g.computeVertexNormals()
  }
  g.setAttribute('color', new BufferAttribute(rgb, 3))
  if (o) g.applyMatrix4(placeMatrix(o))
  return g
}

/** A ball pushed into shape: `f` says where each direction `u` of a unit ball ends up, `paint` its color there. */
function ball(seg: number, f: (u: Vector3) => Vector3, paint: (u: Vector3, p: Vector3) => Color, o?: PartOpts) {
  const rows = Math.round(seg * 0.6)
  const units: Vector3[][] = []
  for (let i = 0; i <= rows; i++) {
    const lat = (i / rows) * Math.PI
    units.push(Array.from({ length: seg }, (_, j) => new Vector3(Math.sin(lat) * Math.sin((j / seg) * Math.PI * 2), Math.cos(lat), Math.sin(lat) * Math.cos((j / seg) * Math.PI * 2))))
  }
  return skin(units.map((ring) => ring.map((u) => f(u.clone()))), (i, j, p) => paint(units[i][j], p), o)
}

/** A shape turned on a lathe round the y axis: `profile` is [radius, y] from one closed end to the other (rounded
 *  through its points), `sz` flattens it front to back. `paint` colors it by height. */
function turned(profile: [number, number][], paint: (y: number) => Color, o?: PartOpts, sz = 1, seg = 36) {
  const curve = new CatmullRomCurve3(profile.map(([r, y]) => new Vector3(r, y, 0)), false, 'centripetal')
  const pts = curve.getPoints(profile.length * 5)
  const rings = pts.map((p) => {
    const r = Math.max(0, p.x)
    return Array.from({ length: seg }, (_, j) => new Vector3(Math.sin((j / seg) * Math.PI * 2) * r, p.y, Math.cos((j / seg) * Math.PI * 2) * r * sz))
  })
  return skin(rings, (i) => paint(pts[i].y), o)
}

/** A round tube along a path, `radius(t)` thick (0 at an end closes it). */
function tube(path: Vector3[], radius: (t: number) => number, paint: (t: number) => Color, seg = 40, round = 16) {
  const curve = new CatmullRomCurve3(path)
  const frames = curve.computeFrenetFrames(seg, false)
  const rings: Vector3[][] = []
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg)
    const r = radius(i / seg)
    rings.push(Array.from({ length: round }, (_, j) => {
      const a = (j / round) * Math.PI * 2
      return c.clone().addScaledVector(frames.normals[i], Math.cos(a) * r).addScaledVector(frames.binormals[i], Math.sin(a) * r)
    }))
  }
  return skin(rings, (i) => paint(i / seg))
}

// ---------------------------------------------------------------- the head's shape

/** His head is a ball with fuller cheeks and a slightly flatter chin: where the direction `u` of a unit ball lands
 *  (head-local), `grow` times as far from the head's middle. */
function headAt(u: Vector3, grow = 1, round = false): Vector3 {
  // (The code-built Dad's head is a plain ball: his hair and ears fit that too.)
  if (round) return new Vector3(u.x * R * grow, HEAD_Y + u.y * R * grow, u.z * R * grow)
  const wide = 1 + 0.1 * smoothstep(0.35, -0.45, u.y)
  const flat = 1 - 0.06 * smoothstep(0.1, -0.6, u.y)
  return new Vector3(u.x * R * wide * grow, HEAD_Y + u.y * R * flat * grow, u.z * R * 0.98 * grow)
}
/** The point of his face at (x, y) from the head's middle (in head radii), `lift` head radii off the surface, and
 *  the way the surface faces there. */
function onFace(x: number, y: number, lift = 0) {
  let uy = y
  for (let k = 0; k < 3; k++) uy = y / (1 - 0.06 * smoothstep(0.1, -0.6, uy))
  const ux = x / (1 + 0.1 * smoothstep(0.35, -0.45, uy))
  const u = new Vector3(ux, uy, Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)))
  return { at: headAt(u, 1 + lift), out: u }
}
const v3 = (p: Vector3): V3 => [p.x, p.y, p.z]

/** How far up his hair starts, going round his head from the front (`a` = 0) to the back (π), as the height of the
 *  hairline on a unit ball: high on the forehead, higher still at the temples (his real hairline), down in front of
 *  the ears, low at the nape. */
const HAIRLINE: [number, number][] = [[0, 0.55], [0.45, 0.57], [0.8, 0.64], [1.05, 0.5], [1.28, 0.24], [1.52, 0.0], [1.9, -0.14], [2.4, -0.3], [Math.PI, -0.34]]
function hairline(a: number) {
  const x = Math.abs(a)
  const K = HAIRLINE
  let k = 0
  while (k + 2 < K.length && x > K[k + 1][0]) k++
  // A smooth curve through the keys (each key's slope is the slope between its neighbors; level at both ends, where
  // the two sides of his head meet).
  const slope = (i: number) => (i <= 0 || i >= K.length - 1 ? 0 : (K[i + 1][1] - K[i - 1][1]) / (K[i + 1][0] - K[i - 1][0]))
  const w = K[k + 1][0] - K[k][0]
  const t = clamp((x - K[k][0]) / w)
  return (2 * t ** 3 - 3 * t ** 2 + 1) * K[k][1] + (t ** 3 - 2 * t ** 2 + t) * w * slope(k) + (-2 * t ** 3 + 3 * t ** 2) * K[k + 1][1] + (t ** 3 - t ** 2) * w * slope(k + 1)
}
/** The locks of his fringe: 1 in the dip between two locks, 0 on a lock (five round his head, a little off-center
 *  like a side parting). */
const dip = (a: number) => 0.5 + 0.5 * Math.cos(a * 5 + 0.6)

/** A layer of hair over his head: `thick` head radii deep at each direction (`a` round his head, `k` 0 at the crown
 *  .. 1 at the hairline), with a rounded lip at the hairline. One row of the mesh runs along the hairline, so its
 *  edge is a clean line. `locks`: the fringe ends in a few big soft locks (how far they hang, on a unit ball). */
function hairLayer(thick: (u: Vector3, a: number, k: number) => number, locks: number, paint: (u: Vector3, a: number, k: number) => Color, round = false) {
  const ROUND = 96
  const ROWS = 56
  /** The last rows tuck in under the hair's edge and close inside his head. */
  const TUCK = 3
  const rings: Vector3[][] = []
  const info: { u: Vector3; a: number; k: number }[][] = []
  for (let i = 0; i <= ROWS + TUCK; i++) {
    const ring: Vector3[] = []
    const row: { u: Vector3; a: number; k: number }[] = []
    for (let j = 0; j < ROUND; j++) {
      const a = (j / ROUND) * Math.PI * 2 - Math.PI
      const line = hairline(a) + locks * (dip(a) - 0.5) * 2 * smoothstep(1.4, 0.8, Math.abs(a))
      const k = Math.min(1, i / ROWS)
      // Rows are spread evenly from the crown down to this direction's hairline.
      const top = Math.acos(line)
      const lat = top * k
      const u = new Vector3(Math.sin(lat) * Math.sin(a), Math.cos(lat), Math.sin(lat) * Math.cos(a))
      // Full depth, with a rounded lip at the edge (it takes the ink line); then in under it.
      const rim = Math.sqrt(1 - clamp((k - 0.93) / 0.07) ** 2)
      const grow = i <= ROWS ? 1.004 + thick(u, a, k) * rim : 1 - 0.12 * (i - ROWS) / TUCK
      const p = headAt(u, grow, round)
      ring.push(i === ROWS + TUCK ? new Vector3(0, 0.5 * R, 0) : p.setY(p.y - HEAD_Y))
      row.push({ u, a, k })
    }
    rings.push(ring)
    info.push(row)
  }
  return skin(rings, (i, j) => paint(info[i][j].u, info[i][j].a, info[i][j].k))
}

// ---------------------------------------------------------------- his ears and hair (both Dads wear them)

/** Ears like Kaylee's and Mom's: a rounded leaf, pink inside, standing out of his hair (head-local). */
function earParts() {
  const fur = col(C.fur)
  const earIn = col(C.earIn)
  return [-1, 1].map((s) =>
    ball(
      28,
      (u) => {
        const taper = 1 - 0.36 * smoothstep(-0.4, 1, u.y)
        return new Vector3(u.x * 0.3 * R * taper, u.y * 0.4 * R, u.z * 0.1 * R * (0.6 + 0.4 * taper))
      },
      (u) => fur.clone().lerp(earIn, u.z > 0 ? smoothstep(1, 0.72, Math.hypot(u.x / 0.62, (u.y + 0.12) / 0.74)) : 0),
      { at: [s * 0.7 * R, HEAD_Y + 0.84 * R, -0.04 * R], rot: [-0.08, s * 0.3, -s * 0.55] },
    ),
  )
}

/** His hair: the close crop that stays, and the fuller hair over it (each a group to put on the head pivot). `round`:
 *  for a head that is a plain ball. */
function hairPieces(bag: Bag, px: number, round = false) {
  const [hairDark, hairMid, hairLight] = DAD_HAIR.map(col)
  const crop = solid(hairLayer(() => 0.02, 0.02, () => hairDark.clone(), round), bag, px)
  crop.position.y = HEAD_Y
  const quiff = new Vector3(0.14, 0.7, 0.7).normalize()
  /** Shallow grooves between a few big locks: at the fringe, fading out toward the crown and round the back. */
  const groove = (a: number, k: number) => Math.pow(dip(a), 6) * smoothstep(0.25, 0.75, k) * smoothstep(2.2, 1.1, Math.abs(a))
  const full = hairLayer(
    // Short and tight at the sides and back, fuller on top, fullest over the forehead (a short quiff).
    (u, a, k) => (0.06 + 0.06 * smoothstep(0, 0.75, u.y) + 0.08 * Math.exp(-u.distanceToSquared(quiff) / 0.28)) * (1 - 0.32 * groove(a, k)),
    0.07,
    (u, a, k) => {
      const c = hairMid.clone().lerp(hairLight, 0.7 * Math.exp(-u.distanceToSquared(quiff) / 0.5))
      c.lerp(hairDark, 0.5 * smoothstep(0.3, -0.3, u.y))
      return c.lerp(hairDark, 0.3 * groove(a, k))
    },
    round,
  )
  const hair = solid(full, bag, px)
  // Its ink is drawn a little nearer the camera, so the fringe keeps its line where it lies on his forehead.
  hair.traverse((o) => {
    if (o instanceof Mesh && o.userData.hull !== undefined) {
      o.material = outlineMaterial(px, undefined, HAIR_INK_BIAS)
      o.userData.hullBias = HAIR_INK_BIAS
    }
  })
  hair.position.y = HEAD_Y
  return { crop, hair }
}

/** His tail: his hair's brown, hanging down with a curl at the end, on its pivot at the tail's root (body-local). */
function tailPiece(bag: Bag, px: number) {
  const hairMid = col(DAD_HAIR[1])
  const hairLight = col(DAD_HAIR[2])
  const path = [[0, 0.01, 0.03], [0, 0, -0.05], [0, -0.045, -0.1], [0, -0.105, -0.105], [0.008, -0.15, -0.13], [0.035, -0.165, -0.16], [0.06, -0.143, -0.155], [0.056, -0.12, -0.14]].map(([x, y, z]) => new Vector3(x * H, y * H, z * H))
  const geo = tube(path, (t) => H * (0.011 + 0.032 * Math.sin(clamp(t * 1.25) * Math.PI) ** 0.8) * Math.min(1, t * 12, (1 - t) * 9), (t) => hairMid.clone().lerp(hairLight, smoothstep(0.5, 1, t)))
  const tail = new Group()
  tail.position.set(0, 0.29 * H, -0.15 * H)
  tail.add(solid(geo, bag, px))
  return tail
}

/** The code-built Dad (animal.ts, `LOOKS.nick` with `toyHair`: built without ears, hair cap, locks or tail) gets these ears,
 *  this hair and the tail that goes with it. The game's Dad since 2026-12-02: the user liked the new ears and hair but not the new face. */
export function wearDadHair(rig: Rig, bag: Bag) {
  const px = 3
  const { crop, hair } = hairPieces(bag, px, true)
  rig.head.add(solid(merge(earParts()), bag, px), crop, hair)
  rig.hair = hair
  rig.hairColors = DAD_HAIR
  rig.tail = tailPiece(bag, px)
  rig.body.add(rig.tail)
}

// ---------------------------------------------------------------- the whole new Dad (the lab's `nick-new`)

export function buildDad(bag: Bag): Rig {
  const fur = col(C.fur)
  const hoof = col(C.hoof)
  const hairMid = col(DAD_HAIR[1])

  // ---- Head: mint, with a cream muzzle and pink cheeks painted in ----
  const cheeks = [-1, 1].map((s) => new Vector3(s * 0.66, -0.3, 0.69).normalize())
  const cream = col(C.cream)
  const blush = col(C.blush)
  const head = ball(
    88,
    (u) => headAt(u),
    (u) => {
      const c = fur.clone()
      if (u.z > 0) c.lerp(cream, smoothstep(1.06, 0.78, Math.hypot(u.x / 0.56, (u.y + 0.36) / 0.34)))
      for (const d of cheeks) c.lerp(blush, 0.9 * smoothstep(0.21, 0.09, u.distanceTo(d)))
      return c
    },
  )
  const ears = earParts()
  // A small pink nose on the muzzle.
  const noseAt = onFace(0, -0.2, 0.015)
  const nose = ball(
    16,
    (u) => new Vector3(u.x * 0.085 * R * (1 - 0.35 * smoothstep(0.2, -1, u.y)), u.y * 0.058 * R, u.z * 0.05 * R),
    () => col(C.nose),
    { at: v3(noseAt.at), rot: [0.2, 0, 0] },
  )

  // ---- Eyes: big and blue, each a dark rim with the white, the iris, the pupil and two shines stacked on it ----
  const EYE = { x: 0.41, y: 0.03, size: 0.27 * R }
  const eyes: BufferGeometry[] = []
  const shut: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    const E = EYE.size
    const disc = (r: number, c: string, x: number, y: number, z: number, wide = 1) => P.cyl(r, r, 0.006 * E, c, { at: [x, y, z], rot: [Math.PI / 2, 0, 0], scale: [wide, 1, 1] }, 28)
    const parts = [
      P.sphere(E, C.ink, { scale: [0.86, 1, 0.14] }, 28),
      disc(0.87 * E, '#FFFFFF', 0, -0.06 * E, 0.145 * E, 0.87),
      disc(0.74 * E, C.irisDark, 0, -0.09 * E, 0.155 * E),
      disc(0.65 * E, C.iris, 0, -0.12 * E, 0.165 * E),
      disc(0.38 * E, C.pupil, 0, -0.09 * E, 0.175 * E),
      disc(0.2 * E, '#FFFFFF', -0.22 * E, 0.22 * E, 0.185 * E),
      disc(0.09 * E, '#FFFFFF', 0.24 * E, -0.34 * E, 0.185 * E),
    ]
    const p = onFace(s * EYE.x, EYE.y, -0.012)
    const m = placeMatrix({ at: [p.at.x, p.at.y - (HEAD_Y + EYE.y * R), p.at.z], rot: [-0.04, s * 0.3, 0], order: 'YXZ' })
    for (const g of parts) eyes.push(g.applyMatrix4(m))
    // Shut (a blink, a nap on the plane): one soft dark curve, like a smile.
    const LID = { r: 0.75 * E, half: 0.85, tube: 0.075 * E }
    shut.push(
      ...[
        P.torus(LID.r, LID.tube, C.ink, { at: [0, LID.r * 0.55, 0.1 * E], rot: [0, 0, -Math.PI / 2 - LID.half] }, LID.half * 2),
        ...[-1, 1].map((e) => P.sphere(LID.tube, C.ink, { at: [e * LID.r * Math.sin(LID.half), LID.r * (0.55 - Math.cos(LID.half)), 0.1 * E] }, 8)),
      ].map((g) => g.applyMatrix4(m)),
    )
  }

  // ---- Brows: light brown, short and soft ----
  const browAt = [-1, 1].map((s) => onFace(s * 0.41, 0.42, 0.012))
  const brows = browAt.map((b, i) => {
    const s = i ? 1 : -1
    return ball(16, (u) => new Vector3(u.x * 0.14 * R, u.y * 0.04 * R, u.z * 0.03 * R), () => hairMid.clone(), { at: v3(b.at), rot: [-0.4, s * 0.36, -s * 0.14], order: 'YXZ' })
  })

  // ---- Mouth: a small smile at rest, an open mouth that grows with his voice ----
  const mouthAt = v3(onFace(0, -0.36, 0.012).at)
  const SMILE = { r: 0.15 * R, half: 0.8, tube: 0.016 * R }
  const smile = [
    P.torus(SMILE.r, SMILE.tube, C.ink, { at: [0, SMILE.r, 0], rot: [0, 0, -Math.PI / 2 - SMILE.half] }, SMILE.half * 2),
    ...[-1, 1].map((s) => P.sphere(SMILE.tube, C.ink, { at: [s * SMILE.r * Math.sin(SMILE.half), SMILE.r * (1 - Math.cos(SMILE.half)), 0] }, 8)),
  ]

  // ---- Horn: gold, short and fat with one soft twist, on its own pivot ----
  const hornLight = col(C.hornLight)
  const HORN = { len: 0.64 * R, r: 0.21 * R, rings: 40, round: 32, turns: 2.6 }
  const swirl = (t: number, j: number) => 0.5 + 0.5 * Math.sin((j / HORN.round) * Math.PI * 2 - t * Math.PI * 2 * HORN.turns)
  const hornRings: Vector3[][] = []
  for (let i = 0; i <= HORN.rings; i++) {
    const t = i / HORN.rings
    hornRings.push(Array.from({ length: HORN.round }, (_, j) => {
      const r = i === 0 ? 0 : HORN.r * Math.pow(1 - t, 0.75) * (0.76 + 0.28 * swirl(t, j) ** 0.6)
      const a = (j / HORN.round) * Math.PI * 2
      return new Vector3(Math.sin(a) * r, (t - 0.1) * HORN.len, Math.cos(a) * r)
    }))
  }
  const horn = solid(skin(hornRings, (i, j) => col(C.horn).lerp(hornLight, swirl(i / HORN.rings, j))), bag, PX)
  // (It stands on his hair, along the line the code-built unicorns' horns take, its tip where theirs is: the ball
  // pit's ball lands on it.)
  horn.position.set(0, HEAD_Y + 0.98 * R, 0.215 * R)
  horn.rotation.x = 0.28

  // ---- Hair: the close crop that stays, and the fuller hair over it ----
  const { crop, hair } = hairPieces(bag, PX)

  // ---- Body: a yellow polo over blue shorts, short legs, lavender hooves ----
  const h = (pts: [number, number][]): [number, number][] => pts.map(([r, y]) => [r * H, y * H])
  const shirt = col(C.shirt)
  const shorts = col(C.shorts)
  const SZ = 0.86
  const torso: BufferGeometry[] = [
    turned(h([[0, 0.24], [0.13, 0.242], [0.17, 0.251], [0.181, 0.29], [0.176, 0.34], [0.158, 0.42], [0.138, 0.47], [0.095, 0.505], [0, 0.517]]), () => shirt.clone(), undefined, SZ, 44),
    turned(h([[0, 0.14], [0.09, 0.145], [0.15, 0.175], [0.16, 0.215], [0.152, 0.26], [0, 0.27]]), () => shorts.clone(), undefined, 0.84),
  ]
  // Each leg (the leg of his shorts, a short shin and a hoof) is on its own hip pivot, so it swings forward when he
  // sits.
  const HIP: V3 = [0.078 * H, 0.21 * H, 0]
  const leg = () => [
    turned(h([[0, 0.1], [0.062, 0.102], [0.081, 0.108], [0.08, 0.14], [0.072, 0.2], [0.05, 0.235], [0, 0.245]]), () => shorts.clone(), { at: [0, -HIP[1], 0] }, 1, 28),
    turned(h([[0, 0], [0.05, 0.002], [0.064, 0.013], [0.062, 0.036], [0.053, 0.058], [0.05, 0.08], [0.05, 0.13], [0, 0.135]]), (y) => hoof.clone().lerp(fur, smoothstep(0.052 * H, 0.06 * H, y)), { at: [0, -HIP[1], 0] }, 1, 28),
  ]
  // The polo's collar: a soft band round his neck, and two buttons.
  torso.push(turned(h([[0, 0.492], [0.08, 0.493], [0.116, 0.497], [0.118, 0.508], [0.1, 0.52], [0, 0.522]]), () => col(C.collar), undefined, SZ))
  const buttons = [[0.435, 0.134], [0.385, 0.146]].map(([y, z]) => P.sphere(0.011 * H, '#FFFFFF', { at: [0, y * H, z * H], scale: [1, 1, 0.5] }, 10))

  // ---- Arms: each hangs a little out from its shoulder, a short yellow sleeve at the top, a hoof at the end ----
  const arm = (s: number) => {
    const o: PartOpts = { at: [s * 0.005 * H, 0, 0], rot: [0, 0, s * 0.5] }
    return [
      turned(h([[0, -0.205], [0.04, -0.2], [0.057, -0.18], [0.055, -0.15], [0.047, -0.125], [0.046, -0.06], [0.05, 0], [0.035, 0.035], [0, 0.045]]), (y) => hoof.clone().lerp(fur, smoothstep(-0.128 * H, -0.12 * H, y)), o, 1, 28),
      turned(h([[0, -0.068], [0.05, -0.07], [0.069, -0.078], [0.068, -0.05], [0.063, 0], [0.045, 0.04], [0, 0.052]]), () => shirt.clone(), o, 1, 28),
    ]
  }

  // ---- Tail: his hair's brown, hanging down with a curl at the end ----

  // ---- The rig ----
  const root = new Group()
  const body = new Group()
  const headPivot = new Group()
  headPivot.position.y = NECK
  const armL = new Group()
  const armR = new Group()
  armL.position.set(-SHOULDER[0], SHOULDER[1], SHOULDER[2])
  armR.position.set(...SHOULDER)
  armL.add(solid(merge(arm(-1)), bag, PX))
  armR.add(solid(merge(arm(1)), bag, PX))
  const legL = new Group()
  const legR = new Group()
  legL.position.set(-HIP[0], HIP[1], HIP[2])
  legR.position.set(...HIP)
  legL.add(solid(merge(leg()), bag, PX))
  legR.add(solid(merge(leg()), bag, PX))
  const tail = tailPiece(bag, PX)
  root.add(blobShadow(0.2 * H * 1.3, bag), body)
  body.add(solidMix(torso, buttons, bag, PX), headPivot, armL, armR, legL, legR, tail)

  const eyeGroup = new Group()
  eyeGroup.position.y = HEAD_Y + EYE.y * R
  const eyesOpen = solidMix([], eyes, bag, 0)
  const eyesShut = solidMix([], shut, bag, 0)
  eyeGroup.add(eyesOpen, eyesShut)
  // Scenes and the blink shut his eyes by squashing this group flat. Squashed, the stacked colors would show as a
  // blue stripe: below half open the shut curves take over (unsquashed again, so they keep their shape).
  const place = eyeGroup.updateMatrix.bind(eyeGroup)
  eyeGroup.updateMatrix = () => {
    const closed = eyeGroup.scale.y < 0.5
    eyesOpen.visible = !closed
    eyesShut.visible = closed
    eyesShut.scale.y = closed ? 1 / Math.max(0.05, eyeGroup.scale.y) : 1
    place()
  }
  const browGroup = solidMix([], brows, bag, 0)
  const mouth = new Group()
  const talk = new Group()
  for (const g of [mouth, talk]) g.position.set(...mouthAt)
  mouth.add(solidMix([], smile, bag, 0))
  talk.add(solidMix([], [P.sphere(0.16 * R, C.mouth, { scale: [1.1, 0.9, 0.3] }), P.sphere(0.085 * R, C.tongue, { at: [0, -0.055 * R, 0.025 * R], scale: [1.3, 0.6, 0.5] })], bag, 0))
  talk.scale.setScalar(0.001)
  talk.visible = false
  headPivot.add(solidMix([head, ...ears], [nose], bag, PX), crop, hair, horn, eyeGroup, browGroup, mouth, talk)

  return {
    root,
    body,
    head: headPivot,
    eyes: eyeGroup,
    mouth,
    talk,
    open: false,
    armL,
    armR,
    legL,
    legR,
    tail,
    // (No `mane`: the wind would tip his short hair back like a lid.)
    mane: null,
    height: H,
    radius: 0.16 * H,
    phone: null,
    face: { R, headY: HEAD_Y, mouth: mouthAt },
    hair,
    hairColors: DAD_HAIR,
    brows: browGroup,
    horn,
  }
}
