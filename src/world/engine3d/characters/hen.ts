// A hen for the shared chibi rig (2026-12-15, from the user's reference picture of a fluffy white chicken): a big soft
// gumdrop of a head with shaggy cheeks, a rubbery red comb of fat fingers, a short golden beak laughing open over two
// red wattles, a round fluffy body on chunky orange feet, wings that end in fat feather fingers, and a sweep of dark
// teal tail plumes curling out behind. The beak is two halves on the rig's `beak` hinge, so it talks.
//
// Body coordinates are in heights H (body-local, feet at 0), head coordinates in head radii R from the head's middle,
// wing coordinates in H from the shoulder pivot (the wing hangs down -y).
import { Color, Matrix4, Vector3, type BufferGeometry } from 'three'
import { P, sculpt, type V3 } from '../geo'
import { painted } from './fox'
import { sheet } from './hornbill'
import type { Frame } from './animal'
import type { Look } from './look'

const COMB = '#EF5560'
const COMB_DEEP = '#D93A4E'
const BLUSH = '#FFADBA'
const MOUTH = '#8E2438'
const TONGUE = '#F4687E'
/** The tail, top plume to bottom: teal, deep teal, ink blue, wine. */
const PLUMES = ['#2F8F92', '#22747C', '#1D5566', '#243C56', '#7A2B45']

const mix = (a: string, b: string, k: number) => '#' + new Color(a).lerp(new Color(b), k).getHexString()
const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** A fixed scatter (the same hen every time), -1 to 1. */
const jitter = (i: number) => ((Math.sin(i * 127.1 + 11.7) * 43758.5453) % 1)

/** The hen's proportions on the rig (animal.ts frameOf): half of her is head. */
export const HEN = {
  R: 0.285,
  headY: 0.195,
  eyeX: 0.5,
  eyeY: 0.04,
  eyeSize: 0.255,
  shoulder: [0.196, 0.4, 0.035] as V3,
  /** Where the tail swings from. */
  tail: [0, 0.25, -0.17] as V3,
  /** Half the body's width, for lying down. */
  radius: 0.22,
}

// ---- Shapes ----

/** How wide the head is at height `y` (-1 to 1): a little narrow at the crown, full at the cheeks. */
const headWide = (y: number) => 1.1 + 0.1 * Math.exp(-(((y + 0.42) / 0.42) ** 2)) - 0.07 * smooth(0.2, 1, y)
/** A point of a unit ball pushed into the head's shape (head radii). */
function skull(p: Vector3) {
  const w = headWide(p.y)
  return p.set(p.x * w, p.y * (p.y < 0 ? 0.9 : 1), p.z * (0.98 + 0.04 * Math.exp(-(((p.y + 0.4) / 0.4) ** 2))))
}
/** How far forward the face is at (x, y), head radii. */
export function henFront(x: number, y: number) {
  const v = Math.max(-0.99, Math.min(0.99, y / (y < 0 ? 0.9 : 1)))
  const u = x / headWide(v)
  return Math.sqrt(Math.max(0, 1 - v * v - u * u)) * (0.98 + 0.04 * Math.exp(-(((v + 0.4) / 0.4) ** 2)))
}

const BODY = { y: 0.3, rx: 0.218, ry: 0.222, rz: 0.2 }
/** A point of a unit ball pushed into the body's shape (in H): a low, round pear, the rump out behind. */
function pear(p: Vector3, chub: number) {
  const w = (1 - 0.13 * p.y) * chub
  const back = Math.max(0, -p.z)
  return p.set(p.x * w * BODY.rx, BODY.y + p.y * BODY.ry, (p.z * w - 0.16 * back * (0.4 - p.y * 0.5)) * BODY.rz)
}

const UP = new Vector3(0, 1, 0)
const m = new Matrix4()
const right = new Vector3()
const out = new Vector3()

/** A tuft of feathers lying on a skin: a soft lock that grows out of `at` (its root is sunk in, so it has no edge
 *  there), runs along `dir` with its flat side facing `face`, and curls up off the skin at its tip by `lift` of its
 *  length. Most of its light is the skin's own (`melt`), so a coat of them reads as fluff and not as scales. */
function tuft(color: string, at: Vector3, dir: Vector3, face: Vector3, len: number, wide: number, lift: number, seg = 8, melt = 0.7) {
  const tip = mix(color, '#FFFFFF', 0.35)
  const ts: number[] = []
  const g = painted(color, seg, (p) => {
    const t = Math.max(0, Math.min(1, (p.y + 1) / 2))
    ts.push(t)
    const w = Math.sin(Math.PI * Math.min(1, 0.3 + t * 0.7)) ** 0.8
    const round = Math.max(1e-3, Math.sqrt(Math.max(0, 1 - p.y * p.y)))
    p.set((p.x / round) * wide * w, t * len, (p.z / round) * wide * 0.4 * w + lift * len * t * t)
  }, (_, i) => mix(color, tip, smooth(0.4, 1, ts[i])), {})
  const y = dir.clone().normalize()
  right.crossVectors(y, face).normalize()
  out.crossVectors(right, y).normalize()
  g.applyMatrix4(m.makeBasis(right, y, out).setPosition(at))
  const nrm = g.attributes.normal
  const n = new Vector3()
  for (let i = 0; i < nrm.count; i++) {
    n.fromBufferAttribute(nrm, i).lerp(out, melt).normalize()
    nrm.setXYZ(i, n.x, n.y, n.z)
  }
  return g
}

/** Tufts on a shape: `on` gives the skin's point for a unit ball's. `lat` runs -90 (the bottom) to 90, `turn` from the
 *  front round to her left, both in degrees; each runs down the skin. */
function coat(on: (p: Vector3) => Vector3, color: string, spots: readonly (readonly [turn: number, lat: number, len: number, wide: number, lift: number])[], melt?: number) {
  const at = (turn: number, lat: number) => {
    const a = (turn * Math.PI) / 180
    const b = (lat * Math.PI) / 180
    return on(new Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)))
  }
  return spots.map(([turn, lat, len, wide, lift]) => {
    const p = at(turn, lat)
    const down = at(turn, lat - 4).sub(at(turn, lat + 4)).normalize()
    const side = at(turn + 4, lat).sub(at(turn - 4, lat)).normalize()
    const face = new Vector3().crossVectors(side, down).negate().normalize()
    return tuft(color, p.addScaledVector(face, -wide * 0.42), down, face, len, wide, lift, 8, melt)
  })
}

/** A row of tufts all the way round (or `from` to `to` degrees), a little uneven. */
function row(n: number, from: number, to: number, lat: number, len: number, wide: number, lift: number, seed: number) {
  return Array.from({ length: n }, (_, i) => {
    const j = jitter(i + seed * 31)
    const k = jitter(i * 3 + seed * 17 + 5)
    return [from + ((to - from) * (i + 0.5)) / n + j * ((to - from) / n) * 0.22, lat + k * 6, len * (1 + 0.16 * j), wide * (1 + 0.1 * k), lift] as const
  })
}

// ---- The body ----

/** The round fluffy body, its skirts of feathers, and the orange legs and feet. */
export function henBody(look: Look) {
  const H = look.height
  const c = look.chub ?? 1
  const leg = look.ear ?? '#F28C35'
  const shade = mix(look.fur, '#E2BF9C', 0.28)
  const on = (p: Vector3) => pear(p, c).multiplyScalar(H)
  const main: BufferGeometry[] = [sculpt(look.fur, 48, on)]
  // Skirts of feathers round the bottom (the lowest one in shadow), and loose ones up the sides and the back.
  main.push(...coat(on, shade, row(22, -180, 180, -50, 0.09 * H, 0.032 * H, 0.1, 1)))
  main.push(...coat(on, look.fur, row(24, -172, 188, -36, 0.1 * H, 0.032 * H, 0.2, 2)))
  main.push(...coat(on, look.fur, row(24, -180, 180, -16, 0.095 * H, 0.03 * H, 0.2, 3), 0.8))
  main.push(...coat(on, look.fur, row(16, 58, 302, 8, 0.1 * H, 0.032 * H, 0.2, 8), 0.8))
  main.push(...coat(on, look.fur, row(7, -46, 46, 22, 0.085 * H, 0.03 * H, 0.16, 10), 0.8))

  for (const s of [-1, 1]) {
    const x = s * 0.088 * H * c
    const z = 0.012 * H
    main.push(P.cyl(0.033 * H, 0.028 * H, 0.1 * H, leg, { at: [x, 0.082 * H, z] }, 24))
    main.push(P.sphere(0.042 * H, leg, { at: [x, 0.034 * H, z], scale: [1, 0.8, 1] }, 24))
    // Three fat toes, round at the ends, and a little one behind.
    for (const a of [-0.62, 0, 0.62]) {
      const turn = a + s * 0.16
      main.push(sculpt(leg, 28, (p) => {
        const t = (p.z + 1) / 2
        const r = 0.82 + 0.24 * smooth(0.3, 0.9, t)
        p.set(p.x * 0.032 * r * H, (p.y * 0.029 * r + 0.028) * H, (p.z * 0.052 + 0.048) * H)
      }, { at: [x, 0, z], rot: [0, turn, 0] }))
    }
    main.push(P.sphere(0.026 * H, leg, { at: [x - s * 0.006 * H, 0.025 * H, z - 0.045 * H], scale: [0.9, 0.9, 1.3] }, 20))
  }
  return { main }
}

// ---- A wing ----

/** A wing on its shoulder pivot (`s` -1 the left, 1 the right): a fluffy mitten, its fat feather fingers at the end. */
export function henWing(look: Look, s: number) {
  const H = look.height
  const shade = mix(look.fur, '#E2BF9C', 0.2)
  const parts: BufferGeometry[] = []
  // (Built hanging straight down, then leaned out from the body and a little forward.)
  const lean = new Matrix4().makeRotationZ(s * 0.4).multiply(new Matrix4().makeRotationX(-0.16)).multiply(new Matrix4().makeRotationY(-s * 0.55))
  const put = (g: BufferGeometry) => parts.push(g.applyMatrix4(lean))
  const on = (p: Vector3) => {
    const t = (1 - p.y) / 2
    const r = 0.8 + 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.1))
    return p.set(p.x * 0.055 * r * H, (-0.085 + p.y * 0.115) * H, p.z * 0.078 * r * H)
  }
  put(sculpt(look.fur, 36, on))
  // The fingers: four fat rounded feathers, fanned front to back, the front one a thumb.
  for (const [i, a] of [0.66, 0.26, -0.14, -0.54].entries()) {
    const long = (i === 0 ? 0.05 : 0.07 - Math.abs(i - 1.5) * 0.006) * H
    put(sculpt(i % 2 ? look.fur : shade, 22, (p) => {
      const t = (1 - p.y) / 2
      const r = 0.82 + 0.26 * smooth(0.1, 0.7, t)
      p.set(p.x * 0.022 * r * H, p.y * long, p.z * 0.031 * r * H)
    }, { at: [s * (0.004 + 0.003 * i) * H, -0.142 * H - Math.cos(a) * long * 0.8, Math.sin(a) * 0.115 * H], rot: [-a, 0, 0] }))
  }
  // Short feathers shingled down the outside.
  const face = s > 0 ? 90 : 270
  for (const g of coat(on, look.fur, [[face - 42, -8, 0.07 * H, 0.032 * H, 0.16], [face, -14, 0.075 * H, 0.034 * H, 0.16], [face + 42, -8, 0.07 * H, 0.032 * H, 0.16], [face - 24, 26, 0.07 * H, 0.034 * H, 0.12], [face + 24, 26, 0.07 * H, 0.034 * H, 0.12]])) put(g)
  return parts
}

// ---- The tail ----

/** A sweep of plumes out of the rump: up and back, over, and down to soft points, fanned toward her right so they show
 *  beside her from the front. */
export function henTail(look: Look, root: V3) {
  const H = look.height
  const parts: BufferGeometry[] = []
  // How far round from straight back (+: to her right), how high it arches, how long, how thick, its color.
  const plumes: [number, number, number, number, number][] = [
    [0.8, 1.3, 0.62, 0.056, 0],
    [0.36, 1.42, 0.56, 0.054, 0],
    [1.16, 1.06, 0.62, 0.056, 1],
    [0.66, 1.0, 0.57, 0.056, 1],
    [-0.06, 1.14, 0.48, 0.05, 1],
    [1.3, 0.72, 0.56, 0.053, 2],
    [0.9, 0.64, 0.52, 0.052, 3],
    [0.36, 0.64, 0.46, 0.05, 2],
    [1.26, 0.34, 0.46, 0.047, 4],
    [0.72, 0.28, 0.42, 0.047, 4],
  ]
  const at = new Vector3()
  const ahead = new Vector3()
  const across = new Vector3()
  const over = new Vector3()
  for (const [turn, rise, len, thick, c] of plumes) {
    const away = new Vector3(-Math.sin(turn), 0, -Math.cos(turn))
    across.crossVectors(away, UP).normalize()
    /** Its middle line: it leaves at `rise` radians up and bends steadily over. */
    const bend = 2.3
    const path = (t: number, v: Vector3) => {
      const a = rise - bend * t
      const k = len / bend
      return v.copy(away).multiplyScalar(k * (Math.sin(rise) - Math.sin(a))).addScaledVector(UP, k * (Math.cos(a) - Math.cos(rise)))
    }
    const deep = mix(PLUMES[c], '#1A2238', 0.45)
    const along: number[] = []
    parts.push(painted(PLUMES[c], 26, (p) => {
      const t = Math.max(0, Math.min(1, (p.y + 1) / 2))
      path(t, at)
      const a = rise - bend * t
      ahead.copy(away).multiplyScalar(Math.cos(a)).addScaledVector(UP, Math.sin(a))
      over.crossVectors(across, ahead).normalize()
      const round = Math.max(1e-3, Math.sqrt(Math.max(0, 1 - p.y * p.y)))
      const r = thick * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.72))) * Math.min(1, (1 - t) * 3.2) ** 0.6 * Math.min(1, t * 9 + 0.2)
      along.push(t)
      const x = (p.x / round) * r * 0.72
      const z = (p.z / round) * r
      p.copy(at).addScaledVector(across, x).addScaledVector(over, z)
    }, (_, i) => mix(PLUMES[c], deep, smooth(0.35, 0, along[i]) * 0.8), { at: root, scale: [H, H, H] }))
  }
  return parts
}

// ---- The head ----

/** The comb's fingers, front to back: how far round from straight up (+: forward), how long, how fat, how far they
 *  flop to the side (so they never line up into one stack, from any side). */
const FINGERS: readonly [lean: number, long: number, fat: number, flop: number][] = [
  [1.0, 0.5, 0.215, 0.1],
  [0.46, 0.68, 0.215, -0.3],
  [-0.06, 0.88, 0.225, 0.14],
  [-0.58, 0.7, 0.2, -0.25],
  [-1.1, 0.56, 0.17, 0.26],
]

/** How far the beak's halves stand open at rest and swing with the voice (radians: top, bottom). */
export const HEN_BEAK = {
  open: { rest: [0.1, 0.52] as [number, number], talk: [0.12, 0.26] as [number, number] },
  shut: { rest: [0, 0.03] as [number, number], talk: [0.2, 0.5] as [number, number] },
}

/** The head: skull, shaggy cheeks and nape, comb, blush, and the beak in two halves on its hinge with the wattles
 *  hanging under the lower one. */
export function henHead(look: Look, { R, headY }: Frame) {
  const at = (x: number, y: number, z: number): V3 => [R * x, headY + R * y, R * z]
  const shade = mix(look.fur, '#E2BF9C', 0.22)
  const on = (p: Vector3) => {
    skull(p).multiplyScalar(R)
    p.y += headY
    return p
  }
  const main: BufferGeometry[] = [sculpt(look.fur, 48, on)]
  const plain: BufferGeometry[] = []

  // Shaggy cheeks: long tufts at the sides, shorter under the chin, longest at the nape; a paler row over a shaded one.
  const long = (turn: number) => 0.55 + 0.45 * smooth(30, 75, Math.abs(((turn + 540) % 360) - 180))
  const ruff = (n: number, lat: number, len: number, lift: number, seed: number, clear: number) =>
    row(n, -180, 180, lat, len * R, 0.115 * R, lift, seed).filter(([turn]) => Math.abs(turn) > clear).map(([turn, l, k, w, f]) => [turn, l, k * long(turn), w, f] as const)
  main.push(...coat(on, shade, ruff(34, -44, 0.4, 0.2, 4, 24)))
  main.push(...coat(on, look.fur, ruff(34, -30, 0.44, 0.3, 5, 50)))
  main.push(...coat(on, look.fur, ruff(30, -14, 0.44, 0.34, 6, 70)))
  main.push(...coat(on, look.fur, ruff(28, 4, 0.4, 0.26, 7, 84), 0.8))
  main.push(...coat(on, look.fur, ruff(28, 23, 0.34, 0.18, 9, 94), 0.86))

  // ---- The comb: fat rubbery fingers fanned front to back, turned a little so the fan shows from the front ----
  const turn = new Matrix4().makeTranslation(0, headY, 0).multiply(new Matrix4().makeRotationZ(-0.07)).multiply(new Matrix4().makeRotationY(0.92))
  const comb = (g: BufferGeometry) => main.push(g.applyMatrix4(turn))
  for (const [lean, tall, fat, flop] of FINGERS) {
    const tall2 = tall * 0.5
    comb(painted(COMB, 32, (p) => {
      const t = (p.y + 1) / 2
      const r = fat * (0.74 + 0.34 * smooth(0.15, 0.8, t))
      // (Blunt at the end, like a fingertip.)
      const k = Math.max(1e-3, Math.sqrt(Math.max(0, 1 - p.y * p.y)))
      const blunt = (1 - Math.abs(p.y) ** 3.2) ** 0.5 / k
      p.set(p.x * blunt * r * 0.92 * R, (p.y * tall2 + tall2) * R, p.z * blunt * r * R)
    }, (p) => mix(COMB_DEEP, COMB, smooth(0.05, 0.5, p.y / (tall * R))), { at: [-flop * 0.12 * R, (0.8 - 0.1 * Math.abs(lean)) * R, Math.sin(lean) * 0.34 * R], rot: [lean, 0, flop] }))
  }
  comb(P.sphere(R, COMB_DEEP, { at: [0, 0.86 * R, 0], scale: [0.24, 0.32, 0.52] }, 32))

  // ---- Round pink cheeks, fading out into the feathers ----
  if (look.blush !== false) for (const s of [-1, 1]) {
    const g = sheet(BLUSH, 8, 40, true, (i, j, p) => {
      const a = -(j / 40) * Math.PI * 2
      const r = (i / 8) * 0.225
      const x = s * 0.74 + Math.cos(a) * r * 0.82
      const y = -0.42 + Math.sin(a) * r
      p.set(x * R, headY + y * R, (henFront(x, y) + 0.012) * R)
    })
    const c = new Color()
    for (let i = 0; i <= 8; i++) for (let j = 0; j < 40; j++) {
      c.set(mix(BLUSH, look.fur, smooth(0.55, 1, i / 8) * 0.9))
      g.attributes.color.setXYZ(i * 40 + j, c.r, c.g, c.b)
    }
    plain.push(g)
  }

  // ---- The beak ----
  const gold = look.dark
  const lit = mix(gold, '#FFE9A0', 0.45)
  const edge = mix(gold, '#E0761E', 0.5)
  const HINGE: V3 = [0, -0.2, 0.82]
  const hinge = at(...HINGE)
  const LONG = 0.52
  /** Half its width `t` of the way to the tip. */
  const wide = (t: number) => 0.31 * Math.max(0, 1 - t ** 2.1) ** 0.62
  /** A half of the beak from a ball, hinge-local: `y` gives its height for a point of the section. */
  const half = (reach: number, k: number, y: (t: number, c: number, s: number) => number, tint: (t: number, s: number) => string) => {
    const ts: number[] = []
    const ss: number[] = []
    return painted(gold, 40, (p) => {
      const t = (p.z + 1) / 2
      const rho = Math.hypot(p.x, p.y)
      const c = rho > 1e-5 ? p.x / rho : 0
      const s = rho > 1e-5 ? p.y / rho : 0
      ts.push(t)
      ss.push(s)
      p.set(wide(t) * k * c, y(t, c, s), t * reach)
    }, (_, i) => tint(ts[i], ss[i]), { at: hinge, scale: [R, R, R] })
  }
  const q = (t: number) => Math.max(0, 1 - t ** 2.6) ** 0.6
  /** The smile: the beak's edge lifts toward the corners, and the tip dips. */
  const lip = (t: number, c: number) => 0.05 * c * c - 0.08 * t ** 2
  const top = half(LONG, 1, (t, c, s) => lip(t, c) + (s > 0 ? 0.25 * q(t) * s * (1 - 0.15 * t) : 0.05 * q(t) * s), (t, s) => (s < -0.1 ? edge : mix(gold, lit, smooth(0.2, 0.95, s) * (1 - 0.6 * t))))
  const roof = half(LONG * 0.84, 0.8, (t, c, s) => lip(t, c) - 0.02 + 0.045 * s, () => MOUTH)
  const low = half(LONG * 0.84, 0.93, (t, c, s) => lip(t, c) * 0.35 - 0.02 + (s < 0 ? 0.15 * q(t) * s : 0.025 * s), (_, s) => (s > 0 ? edge : gold))
  const floor = half(LONG * 0.72, 0.8, (t, c, s) => lip(t, c) * 0.35 - 0.003 + 0.03 * s, () => MOUTH)
  const tongue = P.sphere(R, TONGUE, { at: at(HINGE[0], HINGE[1] + 0.015, HINGE[2] + 0.15), scale: [0.125, 0.04, 0.16] }, 24)
  // The throat, behind the open halves.
  const throat = P.sphere(R, MOUTH, { at: at(0, HINGE[1] - 0.05, HINGE[2] + 0.02), scale: [0.22, 0.14, 0.13] }, 28)

  // Two wattles under it, hung on the lower half (drawn where they hang when the beak rests).
  const swing = look.open ? HEN_BEAK.open : HEN_BEAK.shut
  const back = new Matrix4().makeTranslation(...hinge).multiply(new Matrix4().makeRotationX(-swing.rest[1])).multiply(new Matrix4().makeTranslation(-hinge[0], -hinge[1], -hinge[2]))
  const wattles = [-1, 1].map((s) => sculpt(COMB_DEEP, 28, (p) => {
    const t = (1 - p.y) / 2
    const r = 0.72 + 0.42 * smooth(0, 0.75, t)
    p.set(p.x * 0.115 * r, p.y * 0.19, p.z * 0.1 * r)
  }, { at: at(s * 0.085, -0.62, 0.94), rot: [0.14, 0, s * 0.16], scale: [R, R, R] }).applyMatrix4(back))

  return { main, plain, beakTop: [top], beakTopPlain: [roof], jaw: [low, ...wattles], jawPlain: [floor, throat, tongue], jawAt: hinge, swing, mouth: at(0, HINGE[1] - 0.1, HINGE[2] + 0.3) }
}
