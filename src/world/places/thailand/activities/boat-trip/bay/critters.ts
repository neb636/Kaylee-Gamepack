// The bay's animals as toy models in the house's look (geo.ts parts, flat toon colors, big shiny eyes that
// blink): Kaylee's nine stickers (needlefish, sea eagle, macaque, the village cat, fiddler crab, mudskipper, monitor
// lizard, kingfisher, finless porpoise) and the little rock crab that scuttles out of a notch. Each builder returns the
// pieces its owner moves (a claw that waves, wings that flap, a tail that swishes); the owner does the acting.
import { Blink, setLids } from '../../../../../engine3d/characters/blink'
import { toyEyes, type EyePatch } from '../../../../../engine3d/characters/toyEyes'
import { InkLids } from '../../../../../engine3d/characters/inkLids'
import { CatmullRomCurve3, Color, Group, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { bake, blobShadow, merge, P, sculpt, solid, tint, type V3 } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'

const INK = '#2E2233'
const WHITE = '#FFFFFF'
const BLUSH = '#FF9DB8'

/** The nine stickers to find, in album order (the `found` param uses these ids). */
export const CRITTERS = ['needlefish', 'eagle', 'macaque', 'cat', 'crab', 'mudskipper', 'lizard', 'kingfisher', 'porpoise'] as const
export type CritterId = (typeof CRITTERS)[number]
/** The trip album's stickers: the bay's nine, then Baan Chang's baby elephant (Khanom, chang/). */
export const STICKERS = [...CRITTERS, 'elephant'] as const
export type StickerId = (typeof STICKERS)[number]

// Half-extents in model space. Keep the small markings cheap and merge them with their parent.
function oval(c: string, at: V3, scale: V3, rot: V3 = [0, 0, 0], segments = 12) {
  return P.sphere(1, c, { at, scale, rot }, segments)
}

function stroke(c: string, r: number, points: V3[], steps = 3) {
  const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  return bake(new TubeGeometry(path, points.length * steps, r, 6), c, {}, true)
}

// A full forehead and a narrow tail stock in one continuous surface.
function swimmer(c: string, at: V3, scale: V3) {
  return sculpt(c, 24, (p) => {
    const girth = 0.84 + 0.65 * p.z
    p.x *= girth
    p.y *= girth
  }, { at, scale })
}

const sides = [-1, 1]

/** Shallow ink ovals laid along the cheek, with one small catchlight.
 *  Tilt each pair to follow the face while keeping the blink in model coordinates. */
function eyes(bag: Bag, [x, y, z]: V3, r: number, yaw: number, pitch: number) {
  const parts = sides.map((side) => {
    const eye = merge([
      oval(INK, [0, 0, 0], [0.91, 1, 0.34], undefined, 16),
      oval(WHITE, [0.24, 0.32, 0.306], [0.223, 0.223, 0.066], undefined, 10),
    ])
    return eye.scale(r, r, r).rotateX(-pitch).rotateY(side * yaw).translate(side * x, y, z)
  })
  const root = solid(merge(parts), bag, false)
  const blink = new InkLids(r, x, y)
  blink.cover(root, bag)
  return { root, blink }
}

export interface Crab {
  root: Group
  claw: Group
  blink: InkLids
}

/** A fiddler crab: a round shell, one huge claw (it waves it) and one tiny one, eyes on stalks. `big` = fiddler. */
export function buildCrab(bag: Bag, shell = '#FF7F6E', big = true): Crab {
  const root = new Group()
  const cream = '#FFE4B1'
  const parts = [
    oval(shell, [0, 0.151, 0], [0.243, 0.143, 0.19], undefined, 20),
    oval('#FFC293', [0, 0.102, 0.078], [0.192, 0.087, 0.12]),
    stroke(INK, 0.007, [[-0.038, 0.16, 0.188], [0, 0.141, 0.198], [0.038, 0.16, 0.188]]),
  ]
  for (const s of sides) {
    for (let i = -1; i <= 1; i++) {
      const z = i * 0.104
      const x = s * (0.365 - Math.abs(i) * 0.045)
      parts.push(stroke(shell, 0.022, [[s * 0.16, 0.106, z], [x * 0.86, 0.11, z * 1.25], [x, 0.014, z * 1.55]]))
    }
    parts.push(
      oval(shell, [s * 0.082, 0.284, 0.06], [0.03, 0.088, 0.031], [0, 0, -s * 0.15]),
      oval(shell, [s * 0.09, 0.342, 0.064], [0.057, 0.059, 0.05]),
      oval(BLUSH, [s * 0.123, 0.175, 0.16], [0.038, 0.019, 0.012], [0, s * 0.46, 0]),
      oval(cream, [s * 0.153, 0.236, 0.076], [0.022, 0.013, 0.02]),
    )
  }
  root.add(solid(merge(parts), bag), blobShadow(0.3, bag))
  const pincer = (side: number, large: boolean) => {
    const g = new Group()
    g.position.set(side * 0.194, 0.155, 0.118)
    g.rotation.y = side < 0 ? Math.PI : 0
    const color = large ? '#FFAB49' : shell
    g.add(solid(merge([
      stroke(shell, 0.038, [[0, 0, 0], [0.096, 0.008, 0], [0.15, 0.099, 0]]),
      oval(color, [0.164, 0.126, 0], [0.111, 0.095, 0.078]),
      oval(color, [0.224, 0.206, 0], [0.049, 0.097, 0.055], [0, 0, 0.24]),
      oval(large ? cream : color, [0.104, 0.203, 0], [0.043, 0.079, 0.048], [0, 0, 0.47]),
    ]), bag))
    if (!large) g.scale.setScalar(0.55)
    root.add(g)
    return g
  }
  pincer(-1, false)
  const claw = pincer(1, big)
  const e = eyes(bag, [0.09, 0.342, 0.111], 0.034, 0.08, 0.04)
  root.add(e.root)
  return { root, claw, blink: e.blink }
}

export interface Fish {
  root: Group
  blink: InkLids
}

/** A mudskipper: a long grey-brown fish with spots, big eyes up on top, fins it walks on. */
export function buildMudskipper(bag: Bag): Fish {
  const root = new Group()
  const c = '#867196'
  const parts = [
    oval(c, [0, 0.174, 0.164], [0.15, 0.096, 0.106], undefined, 18),
    swimmer(c, [0, 0.14, -0.04], [0.146, 0.123, 0.325]),
    oval('#FFE0BD', [0, 0.096, 0.15], [0.124, 0.085, 0.149]),
    oval('#68588A', [0, 0.146, -0.345], [0.019, 0.073, 0.11], [0.28, 0, 0]),
    stroke(INK, 0.006, [[-0.058, 0.144, 0.265], [0, 0.127, 0.293], [0.058, 0.144, 0.265]]),
  ]
  for (let i = 0; i < 4; i++) {
    parts.push(oval(i % 2 ? '#4597C1' : '#64D5DE', [0, 0.25 - i * 0.022, 0.02 - i * 0.053], [0.018, 0.119 - i * 0.014, 0.047], [-0.49, 0, 0]))
  }
  for (const s of sides) {
    parts.push(
      oval(c, [s * 0.066, 0.215, 0.176], [0.079, 0.078, 0.084]),
      oval(BLUSH, [s * 0.11, 0.157, 0.218], [0.029, 0.015, 0.014], [0, s * 0.72, 0]),
      oval('#A390BB', [s * 0.143, 0.075, 0.082], [0.083, 0.047, 0.058], [0, 0, -s * 0.6]),
    )
    for (let i = 0; i < 3; i++) {
      parts.push(
        oval('#B7A4CA', [s * (0.181 + i * 0.024), 0.026, 0.13 - i * 0.044], [0.051, 0.025, 0.036], [0, -s * 0.37, 0]),
        oval('#88EBE5', [s * (0.134 - i * 0.018), 0.166, 0.034 - i * 0.064], [0.013, 0.017, 0.018]),
      )
    }
  }
  const e = eyes(bag, [0.069, 0.226, 0.257], 0.034, 0.08, 0.15)
  root.add(solid(merge(parts), bag), e.root, blobShadow(0.25, bag))
  return { root, blink: e.blink }
}

export interface Lizard {
  root: Group
  head: Group
  tongue: Group
  tail: Group
  blink: InkLids
}

/** A water monitor: long and low, dark with butter-yellow spots, a long tail it swims with, a pink forked tongue. */
export function buildLizard(bag: Bag): Lizard {
  const root = new Group()
  const c = '#496479'
  const spot = '#FFD674'
  const parts = [
    oval(c, [0, 0.185, -0.045], [0.257, 0.183, 0.656], undefined, 22),
    oval(c, [0, 0.25, 0.535], [0.148, 0.143, 0.317], [-0.26, 0, 0]),
    oval('#FAD799', [0, 0.168, 0.58], [0.128, 0.088, 0.28], [-0.27, 0, 0]),
  ]
  for (const s of sides) {
    for (const z of [-0.33, 0.32]) {
      const knee = z - Math.sign(z) * 0.09
      parts.push(
        stroke(c, 0.062, [[s * 0.14, 0.178, z], [s * 0.326, 0.133, knee], [s * 0.315, 0.056, z + 0.075]]),
        oval(c, [s * 0.32, 0.048, z + 0.096], [0.083, 0.045, 0.086]),
      )
      for (let i = -1; i <= 1; i++) {
        parts.push(oval(c, [s * (0.34 + i * 0.053), 0.025, z + 0.16], [0.023, 0.023, 0.069], [0, s * (0.24 + i * 0.43), 0], 8))
      }
    }
    for (let i = -2; i <= 2; i++) {
      const r = Math.sqrt(1 - (i * 0.27) ** 2)
      parts.push(oval(spot, [s * 0.148 * r, 0.185 + 0.145 * r, i * 0.176 - 0.045], [0.051, 0.018, 0.044], [-i * 0.11, 0, -s * 0.47]))
    }
  }
  root.add(solid(merge(parts), bag))
  const head = new Group()
  head.position.set(0, 0.3, 0.7)
  head.add(solid(merge([
    oval(c, [0, 0.048, 0.116], [0.205, 0.174, 0.223], undefined, 20),
    oval('#FFE6B6', [0, -0.043, 0.234], [0.164, 0.091, 0.196]),
    oval(c, [0, 0.014, 0.258], [0.171, 0.085, 0.181], undefined, 18),
    ...sides.flatMap((s) => [
      oval(INK, [s * 0.056, 0.059, 0.398], [0.014, 0.011, 0.016]),
      oval(spot, [s * 0.17, 0.081, 0.006], [0.028, 0.034, 0.038]),
      oval(BLUSH, [s * 0.163, 0.033, 0.236], [0.015, 0.021, 0.038], [0, -s * 0.5, 0]),
    ]),
  ]), bag))
  const e = eyes(bag, [0.121, 0.114, 0.272], 0.042, 0.73, 0.47)
  head.add(e.root)
  const tongue = new Group()
  tongue.position.set(0, -0.022, 0.417)
  tongue.add(solid(merge([
    P.box(0.024, 0.012, 0.16, PAL.hotpink, { at: [0, 0, 0.08] }),
    ...sides.map((s) => P.box(0.014, 0.012, 0.07, PAL.hotpink, { at: [s * 0.019, 0, 0.18], rot: [0, s * 0.5, 0] })),
  ]), bag))
  tongue.scale.z = 0.01
  head.add(tongue)
  root.add(head)
  const tail = new Group()
  tail.position.set(0, 0.16, -0.51)
  tail.add(solid(sculpt(c, 24, (p) => {
    const t = (1 - p.z) / 2
    p.set(p.x * 0.2 * (1 - t) + 0.23 * t * t, p.y * 0.15 * (1 - t) - 0.13 * t, 0.2 - 1.41 * t)
  }), bag))
  root.add(tail)
  return { root, head, tongue, tail, blink: e.blink }
}

export interface Bird {
  root: Group
  wingL: Group
  wingR: Group
  blink: InkLids
}

/** A white-bellied sea eagle (big, white head and belly, grey wings) or a kingfisher (tiny, bright blue, orange tummy).
 *  Built facing +z, wings out along x; flapping turns them about z. */
export function buildBird(bag: Bag, kind: 'eagle' | 'kingfisher'): Bird {
  const root = new Group()
  const eagle = kind === 'eagle'
  const s = eagle ? 1 : 0.32
  const back = eagle ? '#78859F' : '#108ED2'
  const tips = eagle ? '#424560' : '#224399'
  const trim = eagle ? '#ABB6C7' : '#43E3ED'
  const belly = eagle ? '#FFF9E9' : '#FF963A'
  const beak = eagle ? '#FFAE27' : PAL.ink
  // Scale the finished meshes, leaving the owner's root scale and flap pivots independent.
  const plumage = (parts: BufferGeometry[]) => solid(merge(parts).scale(s, s, s), bag)
  const parts = [
    oval(belly, [0, 0, -0.01], [0.279, 0.277, 0.477], undefined, 18),
    oval(back, [0, 0.11, -0.117], [0.268, 0.214, 0.414]),
    oval(eagle ? WHITE : back, [0, 0.229, 0.319], [0.294, 0.28, 0.282], undefined, 20),
    oval(WHITE, [0, 0.104, 0.445], [0.23, 0.148, 0.16]),
    P.cone(0.095, eagle ? 0.2 : 0.42, beak, { at: [0, 0.194, eagle ? 0.647 : 0.746], rot: [1.67, 0, 0], scale: [1, 1, 0.76] }, 12),
  ]
  if (eagle) parts.push(oval(beak, [0, 0.166, 0.68], [0.061, 0.092, 0.059], [-0.39, 0, 0]))
  for (let i = -1; i <= 1; i++) {
    parts.push(oval(eagle ? WHITE : tips, [i * 0.099, 0.04, -0.498], [0.084, 0.042, 0.244], [0.17, -i * 0.24, 0]))
    if (!eagle) parts.push(oval(trim, [i * 0.084, 0.458, 0.253], [0.052, 0.044, 0.164], [0.38, 0, 0]))
  }
  for (const side of sides) {
    parts.push(oval(eagle ? BLUSH : belly, [side * 0.205, 0.19, 0.504], [0.063, 0.032, 0.023], [0, side * 0.77, 0]))
    if (!eagle) parts.push(oval(tips, [side * 0.228, 0.292, 0.39], [0.067, 0.064, 0.167], [0, -side * 0.43, 0]))
  }
  const e = eyes(bag, [0.137 * s, 0.291 * s, 0.556 * s], 0.051 * s, 0.48, 0.23)
  root.add(plumage(parts), e.root)
  const wing = (side: number) => {
    const g = new Group()
    g.position.set(side * 0.18 * s, 0.08 * s, 0)
    const feathers = [
      oval(back, [side * 0.373, 0.073, 0], [0.476, 0.112, 0.256], [0, 0, side * 0.2]),
      oval(trim, [side * 0.369, 0.126, 0.086], [0.38, 0.077, 0.154], [0, 0, side * 0.22]),
    ]
    for (let i = 0; i < 5; i++) {
      feathers.push(oval(i < 2 ? back : tips, [side * (0.274 + 0.139 * i), 0.01 + i * 0.036, -0.212 + 0.058 * i],
        [0.096, 0.057, 0.283], [0.27 - i * 0.12, -side * (0.23 + i * 0.236), 0]))
    }
    g.add(plumage(feathers))
    root.add(g)
    return g
  }
  return { root, wingL: wing(-1), wingR: wing(1), blink: e.blink }
}

export interface Monkey {
  root: Group
  body: Group
  armL: Group
  armR: Group
  blink: { update(dt: number): void }
}

/** A long-tailed macaque sitting on a ledge: grey-brown fur, a pink face, round ears, a long curly tail. */
export function buildMacaque(bag: Bag, eye?: EyePatch): Monkey {
  const root = new Group()
  const body = new Group()
  root.add(body)
  const fur = '#95705D'
  const cap = '#674437'
  const cream = '#FFE1BC'
  const skin = '#FFB69F'
  // Sweep the crown and whiskers to soft points, keeping their roots buried in the coat.
  const tuft = (color: string, at: V3, scale: V3, roll: number) =>
    sculpt(color, 16, (p) => {
      p.x *= 1 - 0.55 * p.y
      p.z *= 1 - 0.55 * p.y
      p.z -= 0.32 * p.y * p.y
    }, { at, scale, rot: [0, 0, roll] })

  const skull = sculpt(fur, 32, (p) => { p.x *= 1 - 0.12 * p.y }, {
    at: [0, 0.614, 0], scale: [0.282, 0.259, 0.234],
  })
  const coat = new Color(fur)
  const crown = new Color(cap)
  const shade = new Color()
  tint(skull, (_, y) => shade.lerpColors(coat, crown, Math.min(1, Math.max(0, (y - 0.634) / 0.124))))

  const parts = [
    oval(fur, [0, 0.24, -0.018], [0.192, 0.234, 0.186], undefined, 22),
    oval(cream, [0, 0.24, 0.094], [0.146, 0.184, 0.099], undefined, 22),
    skull,
    tuft(cap, [0.009, 0.863, 0.078], [0.069, 0.084, 0.079], -0.72),
    tuft(cap, [-0.074, 0.849, 0.059], [0.048, 0.065, 0.06], -0.32),
    oval(cream, [0, 0.547, 0.101], [0.268, 0.183, 0.147], undefined, 32),
    // One continuous peach mask, dipping between the brows.
    sculpt('#FFCCAE', 44, (p) => {
      p.y -= 0.19 * Math.max(0, p.y) ** 3 * Math.exp(-16 * p.x * p.x)
      p.z *= 1 - 0.12 * p.y
    }, { at: [0, 0.586, 0.177], scale: [0.223, 0.193, 0.114] }),
    oval(skin, [0, 0.503, 0.249], [0.115, 0.083, 0.072], undefined, 28),
    stroke('#602F35', 0.006, [[-0.05, 0.497, 0.314], [-0.028, 0.481, 0.317], [0, 0.476, 0.318], [0.028, 0.481, 0.317], [0.05, 0.497, 0.314]]),
    stroke(fur, 0.032, [[0, 0.12, -0.12], [-0.26, 0.05, -0.16], [-0.41, 0.135, -0.12], [-0.444, 0.293, -0.065], [-0.379, 0.354, -0.04], [-0.318, 0.319, -0.04], [-0.318, 0.258, -0.04]], 7),
    P.sphere(0.032, fur, { at: [-0.318, 0.258, -0.04] }),
  ]
  for (const s of sides) {
    parts.push(
      oval(cap, [s * 0.271, 0.624, -0.014], [0.086, 0.094, 0.057], undefined, 22),
      oval('#ED907D', [s * 0.284, 0.624, 0.015], [0.055, 0.065, 0.036], undefined, 20),
      oval(skin, [s * 0.272, 0.604, 0.039], [0.032, 0.034, 0.017]),
      tuft(cream, [s * 0.23, 0.54, 0.104], [0.055, 0.088, 0.067], -s * 1.78),
      tuft(cream, [s * 0.204, 0.483, 0.1], [0.054, 0.087, 0.062], -s * 2.16),
      oval('#824441', [s * 0.02, 0.53, 0.317], [0.011, 0.007, 0.006], [0, 0, -s * 0.32]),
      P.sphere(0.006, '#602F35', { at: [s * 0.05, 0.497, 0.314] }, 10),
      oval('#FA8F8E', [s * 0.153, 0.542, 0.26], [0.037, 0.017, 0.009], [0, s * 0.49, 0], 18),
      oval(fur, [s * 0.151, 0.11, 0.04], [0.102, 0.11, 0.139], undefined, 18),
      oval(skin, [s * 0.121, 0.072, 0.18], [0.078, 0.072, 0.096], [0, -s * 0.23, 0], 20),
    )
    for (let i = -1; i <= 1; i++) {
      parts.push(oval(skin, [s * (0.116 + i * 0.036), 0.112 - i * 0.006, 0.248 - i * i * 0.009], [0.021, 0.023, 0.022]))
    }
  }
  body.add(solid(merge(parts), bag))
  const pair = toyEyes(body, bag, 'macaque', { R: 0.282, x: 0.099, y: 0.617, size: 0.061, yaw: 0.26 }, eye)
  const clock = new Blink()
  const blink = { update: (dt: number) => setLids(pair, clock.update(dt)) }
  const arm = (side: number) => {
    const g = new Group()
    g.position.set(side * 0.179, 0.37, 0.042)
    g.add(solid(merge([
      oval(fur, [side * 0.012, -0.084, 0.05], [0.066, 0.143, 0.065], [-0.5, 0, side * 0.11]),
      oval(skin, [side * 0.007, -0.175, 0.124], [0.059, 0.056, 0.06], undefined, 18),
      oval(skin, [-side * 0.036, -0.165, 0.156], [0.025, 0.029, 0.026]),
    ]), bag))
    body.add(g)
    return g
  }
  root.add(blobShadow(0.3, bag))
  return { root, body, armL: arm(-1), armR: arm(1), blink }
}

export interface Cat {
  root: Group
  head: Group
  tail: Group
  blink: InkLids
}

/** The village cat: a round ginger-and-cream cat sitting on the bow of a fishing boat. */
export function buildCat(bag: Bag): Cat {
  const root = new Group()
  const fur = '#FFA54F'
  const stripe = '#D96232'
  const light = '#FFF3D9'
  const torso = [
    oval(fur, [0, 0.179, -0.035], [0.18, 0.185, 0.19], undefined, 18),
    oval(light, [0, 0.194, 0.096], [0.11, 0.156, 0.091]),
  ]
  const head = new Group()
  head.position.set(0, 0.426, 0.06)
  const parts = [
    oval(fur, [0, 0, 0], [0.224, 0.193, 0.182], undefined, 22),
    oval(light, [0, -0.081, 0.098], [0.171, 0.102, 0.083]),
    oval('#A8454D', [0, -0.042, 0.206], [0.024, 0.016, 0.014]),
    oval(stripe, [0, 0.145, 0.111], [0.019, 0.065, 0.014], [-0.91, 0, 0]),
  ]
  for (const s of sides) {
    torso.push(
      oval(fur, [s * 0.078, 0.131, 0.146], [0.052, 0.129, 0.053], [-0.24, 0, 0]),
      oval(light, [s * 0.078, 0.045, 0.178], [0.065, 0.045, 0.073]),
      oval(fur, [s * 0.135, 0.093, -0.016], [0.077, 0.094, 0.125]),
    )
    parts.push(
      P.cone(0.1, 0.199, fur, { at: [s * 0.137, 0.166, 0], rot: [0, 0, -s * 0.34], scale: [1, 1, 0.74] }, 16),
      P.cone(0.058, 0.13, '#FF978C', { at: [s * 0.143, 0.167, 0.041], rot: [0, 0, -s * 0.34], scale: [1, 1, 0.48] }),
      oval(stripe, [s * 0.055, 0.15, 0.1], [0.016, 0.054, 0.013], [-0.93, 0, -s * 0.32]),
      oval(light, [s * 0.041, -0.065, 0.159], [0.065, 0.046, 0.045]),
      oval(BLUSH, [s * 0.149, -0.045, 0.131], [0.036, 0.018, 0.012], [0, s * 0.73, 0]),
      stroke(INK, 0.005, [[0, -0.052, 0.2], [s * 0.025, -0.074, 0.204], [s * 0.052, -0.064, 0.204]]),
    )
    for (const dy of [-0.027, 0.012]) {
      parts.push(stroke('#784234', 0.004, [[s * 0.122, -0.069 + dy, 0.15], [s * 0.237, -0.068 + 2 * dy, 0.145]]))
    }
  }
  const e = eyes(bag, [0.088, 0.019, 0.164], 0.034, 0.34, 0.1)
  head.add(solid(merge(parts), bag), e.root)
  const tail = new Group()
  tail.position.set(0, 0.08, -0.17)
  tail.add(solid(merge([
    stroke(fur, 0.044, [[0, 0, 0], [0.2, -0.023, -0.04], [0.292, 0.048, -0.067], [0.277, 0.169, -0.072]]),
    oval(stripe, [0.293, 0.082, -0.069], [0.046, 0.036, 0.046]),
    oval(light, [0.275, 0.174, -0.073], [0.045, 0.059, 0.045], [0, 0, 0.28]),
  ]), bag))
  root.add(solid(merge(torso), bag), head, tail)
  return { root, head, tail, blink: e.blink }
}

/** A needlefish: thin, long, silver-green, a long pointy beak. */
export function buildNeedlefish(bag: Bag): Fish {
  const root = new Group()
  const jade = '#199E97'
  const parts = [
    swimmer('#78DECC', [0, 0, -0.012], [0.086, 0.086, 0.411]),
    swimmer(jade, [0, 0.039, -0.02], [0.074, 0.059, 0.398]),
    swimmer('#E1FFF0', [0, -0.036, 0.016], [0.077, 0.056, 0.391]),
    P.cone(0.034, 0.325, jade, { at: [0, 0.001, 0.525], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.68] }, 12),
    P.cone(0.024, 0.327, '#FFBD53', { at: [0, -0.014, 0.529], rot: [1.53, 0, 0], scale: [1, 1, 0.58] }, 12),
    oval(jade, [0, 0.048, -0.222], [0.012, 0.077, 0.033], [-0.76, 0, 0]),
  ]
  for (const s of sides) {
    parts.push(
      oval(jade, [0, s * 0.045, -0.433], [0.018, 0.041, 0.104], [s * 0.72, 0, 0]),
      oval('#FFBC49', [s * 0.102, -0.017, 0.123], [0.039, 0.016, 0.102], [0, -s * 0.51, 0]),
      oval(BLUSH, [s * 0.071, -0.012, 0.25], [0.009, 0.012, 0.023], [0, -s * 0.25, 0]),
    )
  }
  const e = eyes(bag, [0.067, 0.025, 0.305], 0.024, 1.25, 0.34)
  root.add(solid(merge(parts), bag), e.root)
  return { root, blink: e.blink }
}

/** A finless porpoise: round grey head, a smiley mouth, no fin on its back. */
export function buildPorpoise(bag: Bag): Fish {
  const root = new Group()
  const c = '#839BCC'
  const parts = [
    swimmer(c, [0, 0, -0.211], [0.456, 0.431, 1.066]),
    swimmer('#E1F2FF', [0, -0.157, -0.09], [0.39, 0.302, 0.941]),
    stroke(INK, 0.014, [[-0.162, -0.046, 0.812], [-0.085, -0.086, 0.835], [0, -0.103, 0.845], [0.085, -0.086, 0.835], [0.162, -0.046, 0.812]]),
    oval('#556A9C', [0, 0.422, 0.294], [0.064, 0.014, 0.03]),
  ]
  for (const s of sides) {
    parts.push(
      oval('#6885BC', [s * 0.469, -0.172, 0.135], [0.316, 0.079, 0.135], [0, s * 0.57, -s * 0.46], 16),
      oval(c, [s * 0.214, 0.016, -1.233], [0.297, 0.056, 0.138], [0, s * 0.414, s * 0.184], 16),
      oval(BLUSH, [s * 0.299, -0.032, 0.718], [0.07, 0.036, 0.022], [0, s * 0.812, 0]),
    )
  }
  const e = eyes(bag, [0.226, 0.095, 0.771], 0.057, 0.58, 0.25)
  root.add(solid(merge(parts), bag), e.root)
  return { root, blink: e.blink }
}
