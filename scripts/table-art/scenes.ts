// Game night's pictures (scripts/table-art.mjs), shot in the home screen's own studio so they belong to the same set:
// the three cousins in loose layers for their puppet (board-games/art/Friends.tsx), and the little scene on each game's box.
import { CatmullRomCurve3, Color, Euler, Matrix4, Mesh, PlaneGeometry, TorusGeometry, TubeGeometry, Vector3, type BufferGeometry, type Material, type Object3D } from 'three'
import { setLids } from '../../src/world/engine3d/characters/blink'
import type { Expression } from '../../src/world/engine3d/characters/expressions'
import { bake, merge, P, sculpt, solid, tint, type PartOpts } from '../../src/world/engine3d/geo'
import { dieParts } from '../../src/world/places/thailand/activities/hub/board-games/pieces'
import { treatParts, unicornBust } from './hungry'
import { ready, shootEach, type Put, type Stage } from '../shelf-art/stage'

export { ready }
type V3 = [number, number, number]

/** A rounder ring than the games' own (these are big pictures). */
const ring = (r: number, tube: number, c: string, o?: PartOpts, arc = Math.PI * 2) => bake(new TorusGeometry(r, tube, 32, 64, arc), c, o, true)
/** A wire bent through these points. */
const wire = (r: number, c: string, pts: V3[]) => bake(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), Math.max(40, pts.length * 4), r, 16), c, {}, true)

// ---- The cousins ----

/** The puppet's drawing is 300 units square and a head is about 62 in radius, its middle in the middle. */
const UNITS = 300
const HEAD = 62
/** Each head's face, in the order they're shot. */
const FACES: [name: string, act: { express?: Expression; mouth?: number; lids?: number }][] = [
  ['rest', {}],
  ['half', { mouth: 0.4 }],
  ['open', { mouth: 0.95 }],
  ['blink', { lids: 0.05 }],
  ['happy', { express: 'delighted' }],
]

const meshes = (o: Object3D) => {
  const all: Mesh[] = []
  o.traverse((m) => void (m instanceof Mesh && all.push(m)))
  return all
}

/** Not drawn, but its shadow still falls on what is. */
const ghostOf = (of: Material) => {
  const m = of.clone()
  m.colorWrite = m.depthWrite = false
  return m
}

export function cousin(who: string): { layers: Record<string, string>; pivots: Record<'neck' | 'shoulder', [number, number]> } {
  const names = ['body', 'arm', ...FACES.map(([name]) => name)]
  let pivots = { neck: [0, 0], shoulder: [0, 0] } as Record<'neck' | 'shoulder', [number, number]>
  const urls = shootEach((s) => {
    s.cam = { yaw: 0, pitch: 4, fov: 16 }
    const m = s.who(who, { secs: 0.1 })
    const { rig } = m
    const still: { of: Object3D; at: Matrix4 }[] = []
    // Looking straight out, with the breath held: the layers must meet.
    const pose = (act: (typeof FACES)[number][1]) => {
      for (let i = 0; i < 120; i++) {
        m.life.express(act.express ?? 'neutral', 1, 0.0001, 0)
        m.life.mouth(act.mouth ?? 0)
        m.update(1 / 60, 0, 0)
      }
      setLids(rig.eyes, act.lids ?? 1)
      // A stressed word tips the chin: the puppet does that.
      for (const o of still) o.at.decompose(o.of.position, o.of.quaternion, o.of.scale)
    }
    // (The neck's own joint is made by the first word.)
    pose({ mouth: 1 })
    pose({})
    for (let o: Object3D | null = rig.head; o && o !== rig.root; o = o.parent) (o.updateMatrix(), still.push({ of: o, at: o.matrix.clone() }))
    s.root.updateMatrixWorld(true)
    const face = rig.head.localToWorld(new Vector3(0, rig.face.headY, 0))
    const R = rig.face.R * rig.head.getWorldScale(new Vector3()).y
    const [head, arm] = [new Set(meshes(rig.head)), new Set(meshes(rig.armR))]
    const own = new Map(meshes(s.root).map((o) => [o, { seen: o.visible, material: o.material }]))
    const only = (keep: (o: Mesh) => boolean, shadowOf?: Set<Mesh>) => {
      for (const [o, was] of own) {
        const ghost = !!shadowOf?.has(o)
        o.visible = was.seen && (keep(o) || ghost)
        o.material = was.material
        if (!ghost) continue
        o.material = ghostOf(was.material as Material)
      }
    }
    return {
      frame: { mid: face, side: (R * UNITS) / HEAD, sun: { left: 3, up: 5 } },
      passes: [
        () => (pose({}), only((o) => !head.has(o) && !arm.has(o), head)),
        () => only((o) => arm.has(o)),
        ...FACES.map(([, act]) => () => (only((o) => head.has(o)), pose(act))),
      ],
      done: (at) => {
        const spot = (o: Object3D) => at(o.getWorldPosition(new Vector3())).map((v) => Math.round(v * UNITS)) as [number, number]
        pivots = { neck: spot(rig.head), shoulder: spot(rig.armR) }
      },
    }
  })
  return { layers: Object.fromEntries(names.map((n, i) => [n, urls[i]])), pivots }
}

// ---- The boxes ----

const INK = '#4A2C3F'
/** A shiny round eye, for a treat with a face. */
const eye = (x: number, y: number, z: number, r: number) => [
  P.sphere(r, INK, { at: [x, y, z], scale: [0.86, 1, 0.5] }, 32),
  P.sphere(r * 0.34, '#FFFFFF', { at: [x - r * 0.26, y + r * 0.36, z + r * 0.42], scale: [1, 1, 0.5] }, 20),
]

/** Two scoops with a face, cream melting over the top, and a cherry. */
function sundae(s: Stage, put: Put) {
  // A lip of ice cream that runs down in soft drips.
  const melt = (color: string, at: V3, r: number, drip: number, n: number, turn: number) => sculpt(color, 96, (p) => {
    const a = Math.atan2(p.x, p.z)
    const wave = 0.5 + 0.5 * Math.sin(a * n + turn)
    if (p.y < 0) p.y *= 0.12 + drip * wave ** 2
  }, { at, scale: [r, r, r] })
  s.add(solid(merge([
    // The waffle cone, with its two ways of lines standing proud.
    P.cone(0.4, 1.02, '#F0B469', { at: [0, -0.51, 0], rot: [Math.PI, 0, 0] }, 64),
    ...[1, -1].flatMap((way) => Array.from({ length: 9 }, (_, i) => {
      const parts = Array.from({ length: 26 }, (_, k) => {
        const t = k / 25
        const a = (i / 9) * Math.PI * 2 + way * t * 2.1
        const r = 0.4 * (1 - t * 0.97)
        return P.sphere(0.021 * (1 - 0.5 * t), '#D8934A', { at: [Math.sin(a) * r, -t * 0.99, Math.cos(a) * r], scale: [1, 1.7, 1] }, 10)
      })
      return merge(parts)
    })),
    melt('#F58FB2', [0, 0.1, 0], 0.5, 0.42, 7, 0.6),
    P.sphere(0.49, '#F58FB2', { at: [0, 0.14, 0], scale: [1, 0.92, 1] }, 64),
    melt('#FFF6E6', [0, 0.47, -0.02], 0.4, 0.5, 6, 1.9),
    P.sphere(0.2, '#FFF6E6', { at: [0.02, 0.8, -0.02], scale: [1.1, 0.7, 1.1] }, 40),
    P.sphere(0.135, '#E0455F', { at: [0.03, 1.0, 0] }, 40),
    P.sphere(0.03, '#FFB9BE', { at: [-0.025, 1.055, 0.1], scale: [1, 1, 0.5] }, 16),
    wire(0.017, '#7C9A5B', [[0.03, 1.1, 0], [0.045, 1.2, 0], [0.11, 1.28, 0]]),
    ...eye(-0.17, 0.12, 0.47, 0.068), ...eye(0.17, 0.12, 0.47, 0.068),
    ...[-1, 1].map((k) => P.sphere(0.055, '#E9658F', { at: [k * 0.285, 0.02, 0.405], rot: [0, k * 0.6, 0], scale: [1.15, 0.65, 0.25] }, 24)),
    ring(0.052, 0.013, INK, { at: [0, 0.075, 0.49], rot: [0, 0, Math.PI] }, Math.PI),
  ]), s.bag), put)
  // Sprinkles, always the same way.
  const colors = ['#F3B94B', '#7CC7B5', '#A48CDD', '#EE7F9E']
  s.add(solid(merge(Array.from({ length: 13 }, (_, i) => {
    const a = i * 2.4
    const up = 0.62 + ((i * 7) % 5) * 0.045
    const [x, y, z] = [Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)]
    return P.capsule(0.014, 0.045, colors[i % 4], { at: [x * 0.405, 0.47 + y * 0.405, z * 0.405 - 0.02], rot: [0.9, a, i], order: 'YXZ' })
  })), s.bag), put)
}

/** The pool's duck in her sunglasses, sitting in a float. */
function duck(s: Stage, put: Put) {
  const Y = '#FFD35C'
  const lens = (x: number) => P.sphere(0.15, '#4B3B66', { at: [x, 0.93, 0.37], rot: [0, x * 1.25, 0], scale: [1.02, 0.8, 0.3] }, 48)
  s.add(solid(merge([
    // The body lifts into a little tail behind.
    sculpt(Y, 80, (p) => {
      const back = Math.max(0, -p.z)
      p.y = p.y * 0.72 + 0.5 * back ** 2.4
      p.x *= 1 - 0.42 * back ** 2
    }, { at: [0, 0.32, -0.08], scale: [0.55, 0.55, 0.68] }),
    P.sphere(0.4, Y, { at: [0, 0.9, 0.05], scale: [1, 0.95, 0.96] }, 64),
    // Her tuft.
    ...[-0.5, 0, 0.5].map((k) => P.sphere(0.075, Y, { at: [k * 0.13, 1.31 - Math.abs(k) * 0.05, 0.03], rot: [0, 0, -k * 1.1], scale: [0.55, 1.35, 0.6] }, 24)),
    ...[-1, 1].map((k) => sculpt('#F6BC3E', 48, (p) => { p.y += 0.3 * Math.max(0, -p.z) ** 2 }, { at: [k * 0.5, 0.42, -0.08], rot: [0, k * 0.12, k * 0.22], scale: [0.11, 0.21, 0.33] })),
    // A soft wide bill, a little open.
    P.sphere(0.16, '#F58A45', { at: [0, 0.79, 0.45], scale: [1.12, 0.42, 0.95] }, 40),
    P.sphere(0.12, '#DB6A35', { at: [0, 0.725, 0.42], scale: [1, 0.4, 0.85] }, 32),
    ...[-1, 1].map((k) => P.sphere(0.06, '#F7A25A', { at: [k * 0.29, 0.77, 0.3], rot: [0, k * 0.75, 0], scale: [1.1, 0.62, 0.25] }, 24)),
    lens(-0.165), lens(0.165),
    wire(0.024, '#4B3B66', [[-0.12, 0.97, 0.425], [0, 0.985, 0.46], [0.12, 0.97, 0.425]]),
    ...[-1, 1].map((k) => wire(0.02, '#4B3B66', [[k * 0.27, 0.965, 0.37], [k * 0.385, 0.97, 0.2], [k * 0.415, 0.97, 0.03]])),
    ...[-0.165, 0.165].map((x) => P.capsule(0.013, 0.05, '#A9C9E6', { at: [x - 0.045, 0.965, 0.42], rot: [0, 0, -0.7] })),
  ]), s.bag), put)
  // The float: coral and cream, a quarter at a time.
  const N = 8
  s.add(solid(merge(Array.from({ length: N }, (_, i) =>
    ring(0.66, 0.2, i % 2 ? '#FFF4E3' : '#F0776C', { at: [0, 0.14, -0.02], rot: [Math.PI / 2, 0, (i / N) * Math.PI * 2] }, (Math.PI * 2) / N + 0.004))), s.bag), put)
}

/** The ground of a scene: a slope that climbs away from us, from `near` to `far`. */
const slope = (x: number, z: number) => -1.12 + 0.3 * (0.8 - z) + 0.07 * Math.sin(x * 1.7 + z * 1.3)
const ground = (near: string, far: string, high = slope, bright?: string): BufferGeometry => {
  const g = new PlaneGeometry(8, 5, 240, 400).rotateX(-Math.PI / 2).translate(0, 0, -0.7)
  const { position: p } = g.attributes
  for (let i = 0; i < p.count; i++) p.setY(i, high(p.getX(i), p.getZ(i)))
  g.computeVertexNormals()
  const [a, b, w, c] = [near, far, bright ?? far, near].map((h) => new Color(h))
  return tint(bake(g, '#FFFFFF', {}, true), (x, _y, z) => {
    c.copy(a).lerp(b, Math.min(1, Math.max(0, (1.2 - z) / 3.6)))
    // Soft light lines on the water.
    return bright ? c.lerp(w, 0.5 * Math.max(0, Math.sin(z * 7 + 0.7 * Math.sin(x * 2.4 + z)) * 4 - 3)) : c
  })
}
/** The way there: it winds from our feet up the slope to `end`. */
const trail = (n: number, start: number, end: number, step: (at: V3, k: number, i: number) => BufferGeometry[]) =>
  Array.from({ length: n }, (_, i) => {
    const k = i / (n - 1)
    const z = 1.05 - 2.9 * k ** 0.85
    const x = start + (end - start) * k - Math.sign(start) * 0.75 * Math.sin(k * Math.PI * 2.1) * (1 - k * 0.55)
    return step([x, slope(x, z), z], k, i)
  }).flat()
const CANDY = ['#FF8DB6', '#FFD36B', '#7FD8C0', '#8CCBF7', '#B9A0F2', '#FFAE73']
const cloud = (x: number, y: number, z: number, k: number, c = '#FFFFFF') =>
  [[0, 0, 0.34], [-0.36, -0.08, 0.24], [0.36, -0.07, 0.26], [0.66, -0.14, 0.16], [-0.62, -0.15, 0.15]].map(([dx, dy, r]) => P.sphere(r * k, c, { at: [x + dx * k, y + dy * k, z], scale: [1.1, 0.9, 0.7] }, 32))
/** A tree like the board's: a soft drop on a stem. */
const tree = (x: number, z: number, k: number, c: string) => [
  P.cyl(0.035 * k, 0.045 * k, 0.3 * k, '#A06A72', { at: [x, slope(x, z) + 0.12 * k, z] }, 20),
  sculpt(c, 48, (p) => { if (p.y > 0) (p.x *= 1 - 0.45 * p.y ** 1.5, p.z *= 1 - 0.45 * p.y ** 1.5) }, { at: [x, slope(x, z) + 0.52 * k, z], scale: [0.27 * k, 0.36 * k, 0.27 * k] }),
]

/** The castle at the end of the race, standing on its own foot. */
const castle = (): BufferGeometry[] => {
  const tower = (x: number, z: number, r: number, h: number, roof: string) => [
    P.cyl(r, r * 1.06, h, '#FFF1E8', { at: [x, h / 2, z] }, 48),
    P.cyl(r * 1.16, r * 1.16, 0.06, '#FFD27A', { at: [x, h, z] }, 48),
    P.cone(r * 1.3, r * 2.5, roof, { at: [x, h + r * 1.25, z] }, 48),
    P.sphere(r * 0.17, '#FFD27A', { at: [x, h + r * 2.55, z] }, 20),
    P.capsule(r * 0.2, r * 0.34, '#8E74CC', { at: [x, h * 0.74, z + r * 0.94], scale: [1, 1, 0.4] }),
  ]
  return [
    P.rbox(0.86, 0.5, 0.4, 0.04, '#FFE3E6', { at: [0, 0.25, 0] }),
    ...[-0.3, -0.1, 0.1, 0.3].map((x) => P.rbox(0.12, 0.12, 0.42, 0.02, '#FFF1E8', { at: [x, 0.54, 0] })),
    P.capsule(0.12, 0.18, '#8E74CC', { at: [0, 0.12, 0.2], scale: [1, 1, 0.3] }),
    ...tower(-0.46, 0.05, 0.17, 0.72, '#A98BEA'), ...tower(0.46, 0.05, 0.17, 0.72, '#A98BEA'), ...tower(0, -0.12, 0.23, 1.02, '#F7739F'),
  ]
}

/** A lollipop, its stick in the ground. */
const lolly = (x: number, z: number, k: number, a: string, b: string, tip = 0) => {
  const y = slope(x, z)
  const top = y + 0.92 * k
  return [
    P.cyl(0.03 * k, 0.03 * k, 0.95 * k, '#FFF8EE', { at: [x + tip * 0.3 * k, y + 0.4 * k, z - 0.02], rot: [0, 0, -tip] }, 20),
    P.cyl(0.33 * k, 0.33 * k, 0.12 * k, a, { at: [x + tip * 0.8 * k, top, z], rot: [Math.PI / 2, 0, 0] }, 64),
    wire(0.032 * k, b, Array.from({ length: 90 }, (_, i): V3 => {
      const r = 0.29 * k * (1 - i / 92)
      return [x + tip * 0.8 * k + Math.cos(i * 0.21) * r, top + Math.sin(i * 0.21) * r, z + 0.055 * k]
    })),
  ]
}
const macaron = (at: V3, k: number, c: string, rot: V3) => {
  const m = new Matrix4().makeRotationFromEuler(new Euler(...rot)).setPosition(...at)
  return merge([
    ...[1, -1].map((s) => sculpt(c, 48, (p) => { if (p.y < 0) p.y *= 0.15 }, { at: [0, s * 0.09 * k, 0], rot: [s < 0 ? Math.PI : 0, 0, 0], scale: [0.3 * k, 0.19 * k, 0.3 * k] })),
    ...[1, -1].map((s) => P.torus(0.275 * k, 0.03 * k, c, { at: [0, s * 0.075 * k, 0], rot: [Math.PI / 2, 0, 0] })),
    P.cyl(0.265 * k, 0.265 * k, 0.14 * k, '#FFF6E6', {}, 48),
  ]).applyMatrix4(m)
}

/** An open slide along `pts`, half a pipe `r` wide, with water running down it. */
const chute = (pts: V3[], r: number, c: string, rim: string): BufferGeometry[] => {
  const path = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'centripetal')
  const frame = (k: number) => {
    const at = path.getPointAt(k)
    const go = path.getTangentAt(k)
    const side = new Vector3(0, 1, 0).cross(go).normalize()
    return { at, side, up: go.clone().cross(side) }
  }
  // A curved sheet across the pipe: the outside, the inside, or the water in it.
  const sheet = (radius: number, wide: number, color: string, inside: boolean) => {
    const g = new PlaneGeometry(1, 1, 24, 140)
    const { position: p } = g.attributes
    for (let i = 0; i < p.count; i++) {
      const a = (p.getX(i) * (inside ? -1 : 1)) * wide
      const { at, side, up } = frame(Math.min(1, Math.max(0, p.getY(i) + 0.5)))
      at.addScaledVector(side, Math.sin(a) * radius).addScaledVector(up, r * 0.6 - Math.cos(a) * radius)
      p.setXYZ(i, at.x, at.y, at.z)
    }
    g.computeVertexNormals()
    return bake(g, color, {}, true)
  }
  const edge = (s: number) => wire(r * 0.13, rim, Array.from({ length: 30 }, (_, i): V3 => {
    const { at, side, up } = frame(i / 29)
    return at.addScaledVector(side, s * r * Math.sin(1.5)).addScaledVector(up, r * 0.6 - Math.cos(1.5) * r).toArray() as V3
  }))
  return [...[true, false].flatMap((inside) => [sheet(r * (inside ? 0.96 : 1.03), 3, c, inside), sheet(r * 0.9, 1.7, '#A5E6F7', inside)]), edge(1), edge(-1)]
}

/** A box is a card 3 wide and 3.4 tall, its middle a little under 0: what's `back` stays inside it, what's `front` may stand out. */
const BOXES: Record<string, { back: (s: Stage) => void; front: (s: Stage) => void }> = {
  // Kaylee dashes down the trail from the castle, after her die.
  unicorn: {
    back: (s) => {
      s.add(solid(merge([
        ground('#7FD0AE', '#C5EBCB'),
        ...trail(9, -0.75, 0.8, ([x, y, z], k, i) => [
          P.cyl(0.29 - 0.12 * k, 0.29 - 0.12 * k, 0.05, '#FFF8EC', { at: [x, y + 0.03, z], rot: [0.28, 0, 0] }, 48),
          P.cyl(0.24 - 0.1 * k, 0.24 - 0.1 * k, 0.06, CANDY[i % 6], { at: [x, y + 0.06, z], rot: [0.28, 0, 0] }, 48),
        ]),
        ...tree(-1.25, -0.5, 1, '#F78FB8'), ...tree(-0.75, -1.5, 0.8, '#B79BF0'), ...tree(1.4, -0.4, 0.95, '#B79BF0'),
      ]), s.bag))
      s.add(solid(merge(castle()), s.bag), { at: [0.86, slope(0.86, -2) - 0.03, -2.05], scale: 1.12, yaw: -8 })
      s.add(solid(merge(['#FF9DBF', '#FFC69A', '#FFE59A', '#A9E6C9', '#A5D8FA', '#C9B4F7'].map((c, i) => ring(1.5 - i * 0.105, 0.056, c, { at: [-0.55, -0.15, -2.9], scale: [1, 1, 0.5] }, Math.PI))), s.bag))
      s.add(solid(merge([...cloud(-1.35, 0.35, -2.4, 0.75), ...cloud(1.25, 1.35, -3, 0.6)]), s.bag))
    },
    front: (s) => {
      s.kaylee({ look: 'bow', at: [-0.34, -0.72, 0.35], yaw: 16, tip: [0, 0, 5], scale: 2.05, run: 3.2, mouth: 0.8, arms: [-0.35, -1.95, -0.35, 1.95], secs: 0.5, wind: 0.6 })
      s.add(solid(merge(dieParts()), s.bag), { at: [0.92, -0.62, 0.9], yaw: 32, tip: [18, 0, -14], scale: 7.6 })
    },
  },
  // A unicorn with a wide open mouth, and all the treats flying in.
  hungry: {
    back: (s) => {
      s.add(solid(merge([
        ground('#FF9CC0', '#FFD6E4'),
        ...cloud(-1.25, 0.9, -3, 0.7), ...cloud(1.3, 0.35, -3, 0.75),
      ]), s.bag))
      const all = treatParts()
      const put = (n: string, at: V3, scale: number, tip: V3) => s.add(solid(merge(all[n]()), s.bag), { at, scale, tip })
      put('macaron', [-1.15, 0.45, -1.3], 1.5, [40, 0, -30]); put('candy', [1.1, 0.95, -1.3], 1.4, [0, 0, 30]); put('blueberry', [-0.7, 1.25, -1.4], 1.4, [30, 0, 20])
    },
    front: (s) => {
      s.add(unicornBust(s, 'pink'), { at: [0, 0.12, 0.1], scale: 1.5, tip: [2, 0, 5] })
      const all = treatParts()
      const put = (n: string, at: V3, scale: number, tip: V3) => s.add(solid(merge(all[n]()), s.bag), { at, scale, tip })
      put('donut', [1.12, -0.3, 1.0], 1.75, [62, 0, -18]); put('strawberry', [-1.12, -0.42, 1.0], 1.75, [38, 40, 10]); put('star', [-1.22, 0.62, 0.5], 1.15, [72, 0, 14])
    },
  },
  // The sundae hops along a trail of candy.
  candy: {
    back: (s) => {
      s.add(solid(merge([
        ground('#F78DAE', '#FFC9D3'),
        ...trail(9, 0.55, -0.45, ([x, y, z], k, i) => [
          P.rbox(0.6 - 0.24 * k, 0.05, 0.6 - 0.24 * k, 0.025, '#FFF8EC', { at: [x, y + 0.03, z], rot: [0.28, 0.2 * Math.sin(i * 2), 0] }),
          P.rbox(0.5 - 0.2 * k, 0.07, 0.5 - 0.2 * k, 0.03, CANDY[(i + 1) % 6], { at: [x, y + 0.06, z], rot: [0.28, 0.2 * Math.sin(i * 2), 0] }),
        ]),
        ...lolly(-1.08, -0.7, 1.25, '#FFF3E6', '#F2628F', -0.12), ...lolly(1.12, -0.9, 1.45, '#FFF3E6', '#8E7BE0', 0.1), ...lolly(-0.5, -1.7, 0.8, '#FFF3E6', '#4FBFA8'),
        // Scoops for hills.
        ...([[-1.5, -2.6, 1, '#FFF3E2'], [0.1, -3, 1.1, '#FFD9A8'], [1.6, -2.7, 0.95, '#BFEBD8']] as const).map(([x, z, r, c]) => P.sphere(r, c, { at: [x, slope(x, z) - 0.5, z] }, 64)),
      ]), s.bag))
    },
    front: (s) => {
      sundae(s, { at: [-0.12, 0.34, 0.4], tip: [0, 0, -7], scale: 1.22 })
      s.add(solid(merge([
        // A swirl of cream to stand in.
        ...Array.from({ length: 11 }, (_, i) => P.sphere(0.17, '#FFF6E6', { at: [-0.27 + Math.sin(i * 0.571) * 0.24, -0.86, 0.4 + Math.cos(i * 0.571) * 0.24], scale: [1, 0.8, 1] }, 32)),
        macaron([-1.02, -0.68, 0.95], 1.0, '#8FDCC6', [0.35, 0, 0.32]), macaron([1.04, -0.7, 0.9], 1.0, '#B9A0F2', [0.4, 0, -0.42]),
      ]), s.bag))
    },
  },
  // The duck lands in the pool from the big slide.
  chutes: {
    back: (s) => {
      const pool = (x: number, z: number) => -0.95 + 0.11 * (0.8 - z) + 0.02 * Math.sin(z * 9 + x * 2)
      s.add(solid(ground('#37AFD0', '#8FDDEB', pool, '#D8F7FC'), s.bag))
      s.add(solid(merge([...cloud(1.1, 0.95, -3, 0.85), ...cloud(-1.3, 0.1, -3, 0.7)]), s.bag))
    },
    front: (s) => {
      const [x, y, z] = [-0.86, 0.74, -1.1]
      s.add(solid(merge([
        ...chute([[x - 0.16, y + 0.15, z], [-0.2, y + 0.06, -1.2], [0.42, 0.66, -1.3], [0.92, 0.38, -1.05], [1.06, 0, -0.6], [0.92, -0.42, -0.1], [0.72, -0.74, 0.35]], 0.33, '#FF86B0', '#F2578F'),
        // The ladder up, its deck and a striped roof.
        ...[-0.22, 0.22].map((k) => P.capsule(0.045, 1.8, '#FFC95C', { at: [x + k, y - 0.88, z + 0.3], rot: [-0.06, 0, 0] })),
        ...Array.from({ length: 6 }, (_, i) => P.capsule(0.03, 0.4, '#FFE09A', { at: [x, y - 0.2 - i * 0.27, z + 0.33], rot: [0, 0, Math.PI / 2] })),
        P.rbox(0.72, 0.09, 0.7, 0.04, '#FFC95C', { at: [x, y - 0.03, z] }),
        ...[-0.3, 0.3].flatMap((a) => [-0.28, 0.28].map((b) => P.cyl(0.03, 0.03, 0.72, '#FFF6E6', { at: [x + a, y + 0.35, z + b] }, 20))),
        tint(P.cone(0.56, 0.42, '#FFFFFF', { at: [x, y + 0.9, z] }, 160), (px, _py, pz) => (Math.floor((Math.atan2(px - x, pz - z) / Math.PI) * 6 + 12) % 2 ? RED : WHITE)),
        P.sphere(0.06, '#FFC95C', { at: [x, y + 1.13, z] }, 24),
      ]), s.bag))
      duck(s, { at: [-0.2, -0.66, 0.6], yaw: 18, tip: [0, 0, 6], scale: 1.04 })
      s.add(solid(merge([
        // Foam round the float, where the slide lands too, and drops still in the air.
        ...Array.from({ length: 26 }, (_, i) => {
          const a = (i / 26) * Math.PI * 2
          return P.sphere(0.1 + 0.035 * Math.sin(i * 2.6), '#F4FDFF', { at: [-0.2 + Math.sin(a) * 1.0, -0.82, 0.5 + Math.cos(a) * 0.72], scale: [1.25, 0.6, 1] }, 24)
        }),
        ...Array.from({ length: 9 }, (_, i) => P.sphere(0.11 + 0.03 * Math.sin(i * 1.9), '#F4FDFF', { at: [0.42 + i * 0.09, -0.84 + 0.07 * Math.sin(i * 1.4), 0.5], scale: [1.1, 0.8, 1] }, 24)),
        ...([[-1.3, -0.3, 0.07], [-1.2, -0.04, 0.05], [-1.02, -0.48, 0.05], [1.3, -0.42, 0.065], [1.34, -0.14, 0.045], [1.16, -0.58, 0.05]] as const).map(([dx, dy, k]) => sculpt('#D6F5FC', 32, (p) => { if (p.y > 0) (p.x *= 1 - 0.75 * p.y, p.z *= 1 - 0.75 * p.y, p.y *= 1.7) }, { at: [dx, dy, 0.7], rot: [0, 0, -dx * 0.4], scale: [k, k, k] })),
      ]), s.bag))
    },
  },
}
const [RED, WHITE] = [new Color('#F0776C'), new Color('#FFF6E6')]
export const boxes = Object.keys(BOXES)
/** The card's two layers, a square `BOX_SIDE` wide round its middle. */
const BOX_SIDE = 4.2
export function box(id: string): { back: string; front: string } {
  const [back, front] = shootEach((s) => {
    s.cam = { yaw: 0, pitch: 9, fov: 20 }
    BOXES[id].back(s)
    const behind = new Set(meshes(s.root))
    BOXES[id].front(s)
    const own = meshes(s.root).map((o) => ({ o, material: o.material }))
    const first = own.filter(({ o }) => !behind.has(o))
    return {
      frame: { mid: new Vector3(0, -0.1, 0), side: BOX_SIDE },
      passes: [
        () => { for (const { o, material } of first) o.material = ghostOf(material as Material) },
        () => {
          for (const { o, material } of first) o.material = material
          for (const o of behind) o.visible = false
        },
      ],
    }
  })
  return { back, front }
}
