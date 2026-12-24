// Hungry Unicorns' pieces (board-games/Hungry.tsx), shot from the seat's own camera so they lie together on the
// table: four plush unicorns with loose heads (they stretch across the plate), their neck's beads, the treats and the plate.
// scripts/table-art.mjs packs them into art/hungry/*.webp with their places in sprites.json.
import { CatmullRomCurve3, Color, CylinderGeometry, Group, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bake, merge, P, sculpt, solid, tint, type PartOpts } from '../../src/world/engine3d/geo'
import { shootEach, type Stage } from '../shelf-art/stage'

type V3 = [number, number, number]
/** The game's camera: how steeply it looks down (rules/hungry.ts has the same number). */
export const PITCH = 56
const INK = '#4A2C3F'
const GOLD = '#FFC94F'

export const COATS = {
  pink: { coat: '#FFE3EC', muzzle: '#FFF6F4', hoof: '#F2689A', mane: ['#F2689A', '#FFB0CF', '#B79BF0'], cheek: '#FF9DBB' },
  lavender: { coat: '#C9B4F7', muzzle: '#F3EBFF', hoof: '#7E5CC9', mane: ['#7E5CC9', '#E79BE0', '#8CCBF7'], cheek: '#F29BCB' },
  mint: { coat: '#A5E8D2', muzzle: '#F0FFF8', hoof: '#2BA392', mane: ['#2BA392', '#7FD9F2', '#FFE08A'], cheek: '#FFA9A9' },
  sunny: { coat: '#FFE08F', muzzle: '#FFF9E6', hoof: '#F08A3C', mane: ['#F08A3C', '#FFC24B', '#FF8DA6'], cheek: '#FFA08A' },
} as const
export type Coat = keyof typeof COATS

const ring = (r: number, tube: number, c: string, o?: PartOpts, arc = Math.PI * 2) => bake(new TorusGeometry(r, tube, 24, 72, arc), c, o, true)
const wire = (r: number, c: string, pts: V3[]) => bake(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 40, r, 14), c, {}, true)

export type Face = 'rest' | 'open' | 'yum'

/** A big shiny eye on the side of the face, looking out along the muzzle. */
const eye = (side: number, face: Face): BufferGeometry[] => {
  const at: V3 = [side * 0.275, 0.17, 0.345]
  if (face === 'yum') return [wire(0.028, INK, [[side * 0.38, 0.15, 0.315], [side * 0.335, 0.235, 0.375], [side * 0.25, 0.25, 0.425], [side * 0.175, 0.16, 0.44]])]
  const turn: V3 = [-0.12, side * 0.55, 0]
  return [
    P.sphere(0.125, INK, { at, rot: turn, scale: [0.82, 1.08, 0.5] }, 40),
    P.sphere(0.046, '#FFFFFF', { at: [at[0] - 0.012, at[1] + 0.055, at[2] + 0.052], scale: [1, 1.1, 0.6] }, 20),
    P.sphere(0.022, '#FFFFFF', { at: [at[0] + 0.03, at[1] - 0.04, at[2] + 0.055], scale: [1, 1, 0.6] }, 14),
    ...[0, 1].map((i) => P.capsule(0.013, 0.06, INK, { at: [at[0] + side * (0.105 + i * 0.012), at[1] + 0.09 - i * 0.06, at[2] - 0.03], rot: [0, 0, -side * (0.9 + i * 0.35)] })),
  ]
}

function head(s: Stage, name: Coat, face: Face): Group {
  const c = COATS[name]
  const open = face === 'open'
  const g = new Group()
  const top = solid(merge([
    sculpt(c.coat, 80, (p) => { p.z *= 1 + 0.06 * p.y }, { at: [0, 0.12, -0.06], scale: [0.47, 0.45, 0.47] }),
    // The muzzle: wide and soft, made for eating.
    P.sphere(1, c.muzzle, { at: [0, -0.02, 0.37], scale: [0.37, 0.235, 0.35] }, 64),
    ...[-1, 1].map((k) => P.sphere(0.03, c.cheek, { at: [k * 0.12, 0.085, 0.665], scale: [1, 0.8, 0.6] }, 16)),
    ...[-1, 1].map((k) => P.sphere(0.085, c.cheek, { at: [k * 0.375, 0.0, 0.3], rot: [0, k * 0.95, 0], scale: [1.1, 0.7, 0.28] }, 24)),
    ...eye(-1, face), ...eye(1, face),
    // Ears, pricked and turned out a little.
    ...[-1, 1].flatMap((k) => [
      sculpt(c.coat, 40, (p) => { if (p.y > 0) (p.x *= 1 - 0.6 * p.y, p.z *= 1 - 0.5 * p.y) }, { at: [k * 0.33, 0.58, -0.1], rot: [0.05, k * 0.3, -k * 0.38], scale: [0.125, 0.23, 0.08] }),
      sculpt(c.cheek, 32, (p) => { if (p.y > 0) p.x *= 1 - 0.6 * p.y }, { at: [k * 0.335, 0.575, -0.055], rot: [0.05, k * 0.3, -k * 0.38], scale: [0.075, 0.165, 0.06] }),
    ]),
    // The horn: gold rings that climb to a point.
    ...Array.from({ length: 7 }, (_, i) => P.sphere(0.088 * (1 - i * 0.115), i % 2 ? '#FFDF86' : GOLD, { at: [0, 0.6 + i * 0.066, 0.17 + i * 0.026], rot: [0.35, 0, 0.22], scale: [1, 0.62, 1] }, 28)),
    // The mane: locks swept off the brow to one side, then long curls down the back of the head.
    ...([[-0.17, 0.44, 0.27, 0.1, 1.85, 0.95, 0], [-0.05, 0.47, 0.31, 0.085, 1.7, 0.7, 1], [0.13, 0.48, 0.25, 0.1, 1.7, -0.85, 0], [0.24, 0.42, 0.18, 0.085, 1.6, -0.6, 2]] as const)
      .map(([x, y, z, r, long, lean, i]) => sculpt(c.mane[i], 36, (p) => { p.x += 0.35 * p.y * p.y }, { at: [x, y, z], rot: [0.75, 0, lean], scale: [r, r * long, r] })),
    ...([[0, 0.58, 0.02, 0.19, 0, 1], [-0.13, 0.54, -0.13, 0.17, 0.5, 2], [0.14, 0.54, -0.14, 0.17, -0.5, 0], [0, 0.5, -0.27, 0.2, 0.2, 0], [-0.16, 0.36, -0.36, 0.16, 0.45, 1], [0.16, 0.35, -0.38, 0.16, -0.45, 1], [0.02, 0.26, -0.47, 0.18, -0.2, 2], [-0.12, 0.09, -0.49, 0.15, 0.3, 0], [0.13, 0.08, -0.49, 0.15, -0.3, 0], [0, -0.06, -0.52, 0.13, 0.1, 1]] as const)
      .map(([x, y, z, r, lean, i]) => P.sphere(r, c.mane[i], { at: [x, y, z], rot: [0.5, 0, lean], scale: [0.88, 1.18, 0.92] }, 36)),
    // Inside the mouth, seen when it opens.
    ...(open ? [
      P.sphere(1, '#B9375F', { at: [0, -0.1, 0.33], scale: [0.31, 0.15, 0.3] }, 40),
      ...[-0.055, 0.055].map((x) => P.rbox(0.1, 0.1, 0.05, 0.022, '#FFFFFF', { at: [x, -0.22, 0.61], rot: [0.12, 0, 0] })),
    ] : []),
  ]), s.bag)
  const jaw = solid(merge([
    P.sphere(1, c.muzzle, { at: [0, -0.06, 0.34], scale: [0.32, 0.15, 0.35] }, 56),
    ...(open ? [
      P.sphere(1, '#B9375F', { at: [0, 0.0, 0.34], scale: [0.27, 0.115, 0.3] }, 48),
      P.sphere(1, '#FF8FA8', { at: [0, 0.055, 0.4], scale: [0.17, 0.08, 0.22] }, 40),
    ] : []),
  ]), s.bag)
  jaw.position.set(0, -0.13, 0)
  if (open) {
    jaw.position.set(0, -0.12, 0.05)
    jaw.rotation.x = 0.62
    top.rotation.x = -0.42
  }
  g.add(top, jaw)
  return g
}

function body(s: Stage, name: Coat) {
  const c = COATS[name]
  return solid(merge([
    // Sitting down, front hooves up on the rim.
    sculpt(c.coat, 80, (p) => { if (p.y < 0) p.y *= 0.75; p.x *= 1 + 0.12 * (1 - p.y) * 0.5 }, { at: [0, 0, -0.12], scale: [0.5, 0.52, 0.5] }),
    P.sphere(1, c.muzzle, { at: [0, -0.06, 0.16], scale: [0.34, 0.36, 0.27] }, 48),
    ...[-1, 1].flatMap((k) => [
      P.capsule(0.12, 0.2, c.coat, { at: [k * 0.36, -0.06, 0.3], rot: [1.25, 0, -k * 0.12] }),
      P.sphere(0.145, c.hoof, { at: [k * 0.385, -0.03, 0.51], scale: [1, 0.82, 1] }, 36),
      // Back feet out to the sides.
      P.sphere(0.17, c.hoof, { at: [k * 0.56, -0.29, 0.05], scale: [1, 0.72, 1.1] }, 36),
    ]),
    // The tail curls up behind.
    ...Array.from({ length: 9 }, (_, i) => P.sphere(0.15 - 0.009 * i, c.mane[i % 3], { at: [0.1 + 0.26 * Math.sin(i * 0.42), -0.2 + i * 0.085, -0.62 - 0.17 * Math.sin(i * 0.38)] }, 32)),
    ring(0.27, 0.055, GOLD, { at: [0, 0.4, -0.02], rot: [Math.PI / 2 - 0.25, 0, 0] }),
  ]), s.bag)
}

/** Everything in a coat, seen from three sides (the right-hand seat is the left's mirror): `front` looks at us, `back` is
 *  hers, `side` faces right, `peek` is hers glancing round at us. */
const VIEWS = { front: 0, side: 90, back: 180, peek: 52 } as const
export const HEAD = 2.5
export function unicorn(name: Coat): { name: string; url: string; side: number }[] {
  const out: { name: string; url: string; side: number }[] = []
  for (const [view, yaw] of Object.entries(VIEWS)) {
    const shots = ['rest', 'open', 'yum', 'body'].filter((k) => view !== 'peek' || (k !== 'open' && k !== 'body'))
    const urls = shootEach((s) => {
      s.cam = { yaw: 0, pitch: PITCH, fov: 6 }
      const parts = shots.map((k) => s.add(k === 'body' ? body(s, name) : head(s, name, k as Face), { yaw, tip: k === 'body' ? [0, 0, 0] : view === 'peek' ? [-16, 0, 8] : [view === 'front' ? -14 : 0, 0, 0] }))
      return { frame: { mid: new Vector3(), side: HEAD, sun: { left: 5, up: 6 } }, passes: shots.map((_, i) => () => parts.forEach((p, j) => (p.visible = i === j))) }
    })
    shots.forEach((k, i) => out.push({ name: `${name}-${view}-${k}`, url: urls[i], side: HEAD }))
  }
  const c = COATS[name]
  const urls = shootEach((s) => {
    s.cam = { yaw: 0, pitch: PITCH, fov: 6 }
    const balls = [c.coat, c.mane[0], c.mane[1]].map((k) => s.add(solid(P.sphere(0.27, k, {}, 48), s.bag)))
    return { frame: { mid: new Vector3(), side: 0.7, sun: { left: 5, up: 6 } }, passes: balls.map((_, i) => () => balls.forEach((b, j) => (b.visible = i === j))) }
  })
  urls.forEach((url, i) => out.push({ name: `${name}-neck-${i}`, url, side: 0.7 }))
  return out
}

const SPRINKLES = ['#FFFFFF', '#8CCBF7', '#FFE08A', '#9FE3C4', '#B79BF0']
const donut = (half: boolean): BufferGeometry[] => {
  const arc = half ? Math.PI * 1.12 : Math.PI * 2
  const from = half ? -0.2 : 0
  const flat: V3 = [Math.PI / 2, 0, from]
  const end = (a: number): V3 => [Math.cos(a + from) * 0.19, 0.0, Math.sin(a + from) * 0.19]
  return [
    ring(0.19, 0.115, '#E9A867', { rot: flat }, arc),
    ring(0.19, 0.109, '#FF7FAE', { at: [0, 0.03, 0], rot: flat }, arc),
    ...(half ? [0, arc].flatMap((a) => [P.sphere(0.112, '#FFE2B8', { at: end(a), scale: [1, 0.96, 1] }, 24)]) : []),
    ...Array.from({ length: half ? 9 : 16 }, (_, i) => {
      const a = from + 0.25 + (i / (half ? 9 : 16)) * (arc - (half ? 0.4 : 0))
      const r = 0.19 + (i % 3 - 1) * 0.05
      return P.capsule(0.013, 0.035, SPRINKLES[i % 5], { at: [Math.cos(a) * r, 0.03 + Math.sqrt(0.109 ** 2 - (r - 0.19) ** 2), Math.sin(a) * r], rot: [Math.PI / 2, 0, i * 1.7] })
    }),
  ]
}

const paint = new Color()
const TREATS: Record<string, () => BufferGeometry[]> = {
  strawberry: () => [
    sculpt('#F2405F', 64, (p) => { if (p.z > 0) (p.x *= 1 - 0.42 * p.z, p.y *= 1 - 0.3 * p.z) }, { at: [0, 0, 0.02], scale: [0.2, 0.17, 0.24] }),
    ...Array.from({ length: 20 }, (_, i) => {
      const z = -0.55 + (i % 5) * 0.27
      const a = -0.2 + (Math.floor(i / 5) + (i % 2) * 0.5) * 0.95
      const r = Math.sqrt(1 - z * z) * (z > 0 ? 1 - 0.38 * z : 1)
      return P.sphere(0.013, '#FFE08A', { at: [Math.cos(a) * r * 0.193, Math.sin(a) * r * 0.166, 0.02 + z * 0.235], scale: [0.8, 0.8, 1.2] }, 10)
    }),
    ...Array.from({ length: 6 }, (_, i) => P.sphere(0.075, '#54B36B', { at: [Math.cos(i * 1.047) * 0.09, 0.05 + Math.sin(i * 1.047) * 0.08, -0.215], rot: [0, 0, i * 1.047], scale: [1.1, 0.45, 0.35] }, 16)),
    P.capsule(0.018, 0.06, '#3F9457', { at: [0, 0.06, -0.27], rot: [1.3, 0, 0] }),
  ],
  blueberry: () => [
    P.sphere(0.17, '#5B74E0', { scale: [1, 0.92, 1] }, 48),
    ...Array.from({ length: 6 }, (_, i) => P.cone(0.035, 0.06, '#3F52B5', { at: [Math.cos(i * 1.047) * 0.055, 0.15, 0.03 + Math.sin(i * 1.047) * 0.055], rot: [Math.sin(i * 1.047) * 0.9, 0, -Math.cos(i * 1.047) * 0.9] }, 12)),
  ],
  macaron: () => [
    ...[1, -1].map((k) => sculpt('#8FE0C4', 48, (p) => { if (p.y < 0) p.y *= 0.15 }, { at: [0, k * 0.045, 0], rot: [k < 0 ? Math.PI : 0, 0, 0], scale: [0.2, 0.115, 0.2] })),
    ...[1, -1].map((k) => ring(0.182, 0.021, '#7AD1B3', { at: [0, k * 0.043, 0], rot: [Math.PI / 2, 0, 0] })),
    P.cyl(0.176, 0.176, 0.08, '#FFF6E6', {}, 48),
  ],
  candy: () => [
    tint(P.sphere(0.16, '#FFFFFF', {}, 120), (x, y, z) => paint.set(Math.sin(Math.atan2(y, z) * 4 + x * 16) > 0.1 ? '#FF7A45' : '#FFF3D6')),
    ...[-1, 1].flatMap((k) => [
      ...Array.from({ length: 5 }, (_, i) => P.sphere(0.075, i % 2 ? '#FFC24B' : '#FFD98A', { at: [k * 0.235, Math.sin((i - 2) * 0.5) * 0.09, Math.cos((i - 2) * 0.5) * 0.03], rot: [0, 0, k * (i - 2) * 0.35], scale: [1.05, 0.42, 0.5] }, 20)),
    ]),
  ],
  donut: () => donut(false),
  bite: () => donut(true),
  star: () => {
    const g = sculpt('#FFD23F', 160, (p) => {
      const a = Math.atan2(p.z, p.x) + Math.PI / 2
      const r = Math.hypot(p.x, p.z)
      const k = 0.76 + 0.2 * Math.cos(5 * a) + 0.04 * Math.cos(10 * a)
      p.x *= k + (1 - r) * 0.1
      p.z *= k + (1 - r) * 0.1
    }, { scale: [0.34, 0.15, 0.34] })
    return [
      g,
      ...[-1, 1].flatMap((k) => [P.sphere(0.03, INK, { at: [k * 0.085, 0.14, 0.03], scale: [1.2, 0.8, 1.6] }, 16), P.sphere(0.028, '#FF8F9E', { at: [k * 0.155, 0.125, 0.09], scale: [1.2, 0.5, 0.8] }, 14)]),
      wire(0.013, INK, [[-0.05, 0.15, 0.085], [0, 0.148, 0.12], [0.05, 0.15, 0.085]]),
    ]
  },
}
export const treatParts = () => TREATS
/** For the lid: head up, mouth wide open. */
export function unicornBust(s: Stage, name: Coat) {
  const g = new Group()
  const h = head(s, name, 'open')
  const b = body(s, name)
  b.position.set(0, -0.62, -0.3)
  h.rotation.x = 0.12
  g.add(h, b)
  return g
}
export function treats(): { name: string; url: string; side: number }[] {
  const names = Object.keys(TREATS)
  const urls = shootEach((s) => {
    s.cam = { yaw: 0, pitch: PITCH, fov: 6 }
    const all = names.map((n) => s.add(solid(merge(TREATS[n]()), s.bag), { yaw: n === 'strawberry' ? 35 : n === 'candy' ? 25 : 0, tip: n === 'star' ? [14, 0, 0] : n === 'macaron' ? [18, 0, -14] : [0, 0, 0] }))
    return { frame: { mid: new Vector3(), side: 0.8, sun: { left: 5, up: 6 } }, passes: all.map((_, i) => () => all.forEach((o, j) => (o.visible = i === j))) }
  })
  return names.map((name, i) => ({ name, url: urls[i], side: 0.8 }))
}

/** The plate's outside: a scalloped cake plate with a gold line, its middle left for the turning cloth. */
export const PLATE = 6.2
export const RADIUS = 2.24
export function plate(): { name: string; url: string; side: number }[] {
  const scallops = 28
  const [cream, rose, a] = [new Color('#FFF8F0'), new Color('#FFB3CE'), new Color()]
  const [base, dome] = [
    (s: Stage) => {
      s.add(solid(merge([
        P.cyl(RADIUS + 0.12, RADIUS + 0.12, 0.06, '#FFD0E0', { at: [0, -0.1, 0] }, 120),
        bake(new CylinderGeometry(RADIUS + 0.06, RADIUS + 0.02, 0.2, 140, 1, true).scale(-1, 1, 1), '#FFC2D8', { at: [0, 0, 0] }, true),
        ...Array.from({ length: scallops }, (_, i) => {
          const t = (i / scallops) * Math.PI * 2
          return P.sphere(0.27, i % 2 ? '#FF9CC0' : '#FFF8F0', { at: [Math.cos(t) * (RADIUS + 0.2), -0.03, Math.sin(t) * (RADIUS + 0.2)], scale: [1, 0.55, 1] }, 32)
        }),
        ring(RADIUS + 0.07, 0.085, '#FFFDF6', { at: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] }),
        ring(RADIUS + 0.07, 0.03, GOLD, { at: [0, 0.165, 0], rot: [Math.PI / 2, 0, 0] }),
      ]), s.bag))
    },
    (s: Stage) => {
      // The cupcake in the middle that pops the treats out.
      s.add(solid(merge([
        tint(P.cyl(0.4, 0.3, 0.34, '#FFFFFF', { at: [0, 0.06, 0] }, 160), (x, _y, z) => a.copy(Math.floor((Math.atan2(x, z) / Math.PI) * 14 + 28) % 2 ? cream : rose)),
        ...([[0.42, 0.27, 0.19, '#FFF3F7'], [0.31, 0.44, 0.165, '#FFD9E8'], [0.2, 0.59, 0.14, '#FFF3F7'], [0.09, 0.71, 0.11, '#FFD9E8']] as const).flatMap(([r, y, t, c]) =>
          Array.from({ length: 14 }, (_, i) => P.sphere(t, c, { at: [Math.cos(i * 0.449) * r * 0.8, y, Math.sin(i * 0.449) * r * 0.8], scale: [1, 0.78, 1] }, 24))),
        ...Array.from({ length: 16 }, (_, i) => P.capsule(0.018, 0.05, SPRINKLES[1 + (i % 4)], { at: [Math.cos(i * 2.4) * (0.44 - i * 0.017), 0.38 + i * 0.022, Math.sin(i * 2.4) * (0.44 - i * 0.017)], rot: [i, 0, i * 1.3] })),
        P.sphere(0.13, '#F2405F', { at: [0, 0.86, 0] }, 40),
        P.sphere(0.03, '#FFC2CC', { at: [-0.05, 0.92, 0.09] }, 14),
        wire(0.014, '#5E9A55', [[0, 0.96, 0], [0.03, 1.06, 0], [0.09, 1.12, 0]]),
      ]), s.bag))
    },
  ]
  const one = (make: (s: Stage) => void, side: number, pitch = PITCH) => shootEach((s) => {
    s.cam = { yaw: 0, pitch, fov: 6 }
    make(s)
    return { frame: { mid: new Vector3(), side, sun: { left: 5, up: 6 } } }
  })[0]
  return [{ name: 'dish', url: one(base, PLATE), side: PLATE }, { name: 'cake', url: one(dome, 2.6), side: 2.6 }]
}
