// The water buffalo on all fours, everywhere in Nan: the rice farm's wallow, the valley road, the cup's rice steps and
// the map's paddies. It has the calf's face (engine3d/characters/buffaloCalf.ts), grown up: a heavy barrel of a body,
// wide ridged horns, a rope collar with a wooden bell, and rice straw to chew.
//
// Faces +z with its feet on the ground at the origin. At size 1 its back is 1.65 m up. The scene turns `head` (x: down
// to graze, up to look), swings `legs` and rolls `body`. `update` keeps it alive in between.
// `detail` thins the mesh out for one that never comes close.
import { CatmullRomCurve3, CubicBezierCurve3, Group, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { smoothstep } from '../../../../sdk/math'
import { Blink, setLids } from '../../../engine3d/characters/blink'
import { calfEar, calfHead } from '../../../engine3d/characters/buffaloCalf'
import { skin } from '../../../engine3d/characters/otter'
import { toyEyes, type EyePatch } from '../../../engine3d/characters/toyEyes'
import type { Bag } from '../../../engine3d/dispose'
import { bake, blobShadow, merge, P, sculpt, solid, type V3 } from '../../../engine3d/geo'
import { CALVES } from './looks'

const COAT = { ...CALVES.slate, height: 1, fur: '#6B677F', dark: '#3A3345' }
const HORN = '#F3DEC1'
const ROPE = '#E9A94F'
const BELL = '#B9743F'
const STRAW = '#F3CF6B'
/** The head's radius. */
const R = 0.47
const NECK = new Vector3(0, 1.3, 0.74)
/** The skull's middle, from the neck's pivot. */
const SKULL = new Vector3(0, 0.27, 0.56)

/** Around so many points at full detail, fewer on one that stands far off. */
const fine = (n: number, detail: number) => Math.max(8, Math.round(n * detail))
const bell = (x: number) => Math.exp(-x * x)

/** The barrel: high at the withers and the hips, a dip between them, a full belly. */
function barrel(detail: number) {
  const rings: Vector3[][] = []
  const rows = fine(40, detail), n = 2 * fine(24, detail)
  for (let i = 1; i < rows; i++) {
    const u = -Math.cos((Math.PI * i) / rows)
    const end = (1 - Math.abs(u) ** 2.7) ** 0.47
    const z = 1.05 * u - 0.04
    const top = 0.5 + 0.045 * bell((u - 0.5) / 0.3) + 0.03 * bell((u + 0.58) / 0.26)
    const under = 0.55 + 0.06 * bell((u + 0.05) / 0.45)
    const wide = 0.57 + 0.06 * bell((u + 0.05) / 0.4)
    const ring: Vector3[] = []
    for (let j = 0; j < n; j++) {
      const a = (2 * Math.PI * j) / n
      // A little square low down, so the thighs sink into its sides.
      const square = Math.sin(a) < 0 ? 0.82 : 0.95
      const x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** square, y = Math.sin(a)
      const w = wide * (1 - 0.07 * y)
      ring.push(new Vector3(end * w * x, 1.13 + end * (y > 0 ? top : under) * y, z))
    }
    rings.push(ring)
  }
  return skin(rings, () => COAT.fur)
}

/** One leg from its hip (the pivot) to its two toes, all one skin: the thigh's ball turns inside the barrel. */
function leg(hind: boolean, detail: number) {
  const down = 0.79
  const limb = sculpt(COAT.fur, fine(28, detail), (p) => {
    const t = (1 - p.y) / 2
    const ball = Math.sqrt(Math.max(0, 1 - p.y * p.y))
    const thick = 0.145 + (hind ? 0.1 : 0.085) * (1 - smoothstep(0, 0.52, t)) + 0.018 * bell((t - 0.6) / 0.1)
    const k = (thick * ball ** 0.45) / Math.max(1e-3, ball)
    const back = hind ? -0.06 * bell((t - 0.62) / 0.2) : 0.02 * bell((t - 0.55) / 0.2)
    p.set(p.x * k * 0.94, 0.17 - (down + 0.09) * t, p.z * k * 1.06 + back)
  })
  const toes = [-1, 1].map((s) => sculpt(COAT.dark, fine(20, detail), (p) => {
    const w = 1 - 0.24 * p.y
    p.set(s * 0.066 + 0.092 * p.x * w, Math.max(0, 0.075 + 0.105 * p.y) - down, 0.035 + 0.172 * p.z * w - 0.02 * p.y)
  }))
  return merge([limb, ...toes])
}

/** A wide crescent out of the crown, a little down, round and back up to a blunt tip, ringed near the root. */
function horn(s: number, detail: number) {
  const arc = new CubicBezierCurve3(new Vector3(0.5, 0.6, -0.04), new Vector3(1.5, 0.3, -0.12), new Vector3(1.98, 1.02, -0.3), new Vector3(1.2, 1.66, -0.34))
  const at = new Vector3(), along = new Vector3(), side = new Vector3(), out = new Vector3()
  const fore = new Vector3(0, 0, 1)
  return sculpt(HORN, fine(48, detail), (p) => {
    const t = Math.acos(Math.min(1, Math.max(-1, -p.y))) / Math.PI
    arc.getPoint(t, at)
    arc.getTangent(t, along)
    side.crossVectors(along, fore).normalize()
    out.crossVectors(side, along)
    const ring = t > 0.12 && t < 0.72 ? Math.max(0, Math.cos(18 * Math.PI * (t - 0.2))) ** 3 : 0
    const k = ((0.25 * (1 - t) ** 0.72 + 0.045) * (1 - 0.07 * ring)) / Math.max(0.1, Math.hypot(p.x, p.z))
    // (Mirrored in the ball too, or the other horn comes out inside out.)
    const x = s * p.x, z = p.z
    p.copy(at).addScaledVector(side, k * x).addScaledVector(out, 0.86 * k * z)
    p.x *= s
  }).scale(R, R, R)
}

/** The neck, its foot a ball round the pivot so it turns inside the shoulders, and the collar and bell on it. */
function neck() {
  const at = (t: number) => new Vector3(0, SKULL.y * t, SKULL.z * t)
  const dir = SKULL.clone().normalize()
  const up = new Vector3(0, dir.z, -dir.y)
  const right = new Vector3(1, 0, 0)
  const round = (c: Vector3, w: number, h: number, a: number) => c.clone().addScaledVector(right, w * Math.cos(a)).addScaledVector(up, h * Math.sin(a))
  const wide = (t: number) => 0.4 - 0.06 * smoothstep(0, 1, t)
  const rings: Vector3[][] = []
  for (let i = 1; i <= 22; i++) {
    const t = -0.62 + (1.62 * i) / 22
    const k = t < 0 ? Math.sqrt(Math.max(0.01, 1 - (t / 0.62) ** 2)) : 1
    rings.push(Array.from({ length: 36 }, (_, j) => round(at(t), wide(t) * k, (wide(t) + 0.02) * k, (2 * Math.PI * j) / 36)))
  }
  const T = 0.36
  const loop = new CatmullRomCurve3(Array.from({ length: 24 }, (_, j) => {
    const a = (2 * Math.PI * j) / 24
    return round(at(T - 0.1 * Math.sin(a)), wide(T) + 0.012, wide(T) + 0.03, a)
  }), true)
  const low = round(at(T + 0.1), wide(T) + 0.012, wide(T) + 0.03, -Math.PI / 2)
  const hang = (y: number, z = 0): V3 => [0, low.y + y, low.z + z]
  return [
    skin(rings, () => COAT.fur),
    bake(new TubeGeometry(loop, 64, 0.034, 10, true), ROPE, {}, true),
    sculpt(BELL, 26, (p) => {
      p.x *= 1 - 0.24 * p.y
      p.z *= 1 - 0.24 * p.y
      p.y = Math.max(-0.72, p.y)
    }, { at: hang(-0.1, 0.03), scale: [0.1, 0.12, 0.085] }),
    P.sphere(0.034, '#6B4128', { at: hang(-0.2, 0.03) }, 14),
  ]
}

function tailParts() {
  const curl = new CatmullRomCurve3([[0, 0.05, 0.12], [0, 0.02, -0.06], [0, -0.2, -0.14], [0, -0.5, -0.12], [0, -0.66, -0.15]].map((p) => new Vector3(...(p as V3))))
  const parts: BufferGeometry[] = [bake(new TubeGeometry(curl, 28, 0.036, 12), COAT.fur, {}, true)]
  parts.push(sculpt(COAT.dark, 22, (p) => {
    const t = (1 - p.y) / 2
    const w = 0.082 * (1 - 0.5 * t) * (1 + 0.08 * Math.cos(7 * Math.atan2(p.z, p.x)))
    p.set(w * p.x, -0.6 - 0.3 * t, -0.15 + w * p.z - 0.05 * t * t)
  }))
  return parts
}

export type WaterBuffalo = ReturnType<typeof buildWaterBuffalo>

export function buildWaterBuffalo(bag: Bag, { size = 1, detail = 1, eye }: { size?: number; detail?: number; eye?: EyePatch } = {}) {
  const root = new Group()
  const body = new Group()
  body.scale.setScalar(size)
  body.add(solid(barrel(detail), bag))
  root.add(body, blobShadow(1.4 * size, bag))

  const legs = ([[-0.28, 0.58], [0.28, -0.66], [0.28, 0.58], [-0.28, -0.66]] as const).map(([x, z]) => {
    const l = new Group()
    l.position.set(x, 0.79, z)
    l.add(solid(leg(z < 0, detail), bag))
    body.add(l)
    return l
  })

  const tail = new Group()
  tail.position.set(0, 1.4, -1.02)
  tail.add(solid(merge(tailParts()), bag))
  body.add(tail)

  const head = new Group()
  head.position.copy(NECK)
  head.add(solid(merge(neck()), bag))
  const skull = new Group()
  skull.position.copy(SKULL)
  // (Its face stays up a little, so it shows while it grazes.)
  skull.rotation.x = -0.16
  head.add(skull)
  body.add(head)
  const face = calfHead(COAT, { R, headY: 0 }, { bare: true, detail })
  skull.add(solid(merge([...face.head, horn(-1, detail), horn(1, detail)]), bag))
  const eyes = toyEyes(skull, bag, 'buffalo', { R, x: 0.48 * R, y: 0.045 * R, size: 0.2 * R }, eye)

  // Each ear turns at its root, under the horn.
  const ears = [-1, 1].map((s) => {
    const g = new Group()
    const root: V3 = [s * 0.8 * R, -0.03 * R, 0.06 * R]
    g.position.set(...root)
    g.add(solid(calfEar(COAT, s, detail).scale(R, R, R).translate(-root[0], -root[1], -root[2]), bag))
    skull.add(g)
    return g
  })

  // The smile, with a stalk of rice straw in its corner.
  const mouth = new Group()
  mouth.position.set(...face.mouth)
  const stalk = new Group()
  stalk.position.set(0.27 * R, 0.05 * R, -0.03 * R)
  stalk.rotation.set(0.5, 0, -0.95)
  stalk.add(solid(merge([
    P.cyl(0.009, 0.011, 0.36, STRAW, { at: [0, 0.15, 0] }, 8),
    ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.022, STRAW, { at: [(i % 2 ? 1 : -1) * 0.014, 0.27 + i * 0.026, 0], scale: [0.7, 1.35, 0.7] }, 10)),
  ]), bag))
  mouth.add(solid(merge(face.smile), bag, false), stalk)
  skull.add(mouth)

  const blink = new Blink()
  // Each one flicks and chews in its own time.
  const own = Math.random() * 20
  const flick = (t: number) => {
    const k = t % 4.3
    return k < 0.7 ? Math.sin(k * 27) * (1 - k / 0.7) : 0
  }
  return {
    root, body, head, tail, legs,
    /** Blinks, ear flicks, chewing and a slow swish of the tail. */
    update(dt: number, t: number) {
      const at = t + own
      setLids(eyes, blink.update(dt))
      ears[0].rotation.z = flick(at) * 0.26
      ears[1].rotation.z = flick(at + 1.7) * 0.26
      // It chews a while, then stops to think.
      const chew = smoothstep(-0.2, 0.3, Math.sin(at * 0.6))
      mouth.position.x = face.mouth[0] + Math.sin(at * 6) * 0.014 * chew
      stalk.rotation.x = 0.5 + Math.sin(at * 6 + 0.8) * 0.2 * chew
      tail.rotation.z = Math.sin(at * 2.1) * 0.24 + Math.sin(at * 0.7) * 0.12
    },
  }
}
