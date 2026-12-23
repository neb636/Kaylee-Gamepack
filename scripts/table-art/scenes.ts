// Game night's pictures (scripts/table-art.mjs), shot in the home screen's own studio so they belong to the same set:
// the three cousins in loose layers for their puppet (board-games/art/Friends.tsx), and the friend on each game's box.
import { Matrix4, Mesh, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector3, type Material, type Object3D } from 'three'
import { setLids } from '../../src/world/engine3d/characters/blink'
import type { Expression } from '../../src/world/engine3d/characters/expressions'
import { bake, merge, P, sculpt, solid, type PartOpts } from '../../src/world/engine3d/geo'
import { dieParts } from '../../src/world/places/thailand/activities/hub/board-games/pieces'
import { ready, shoot, shootEach, type Stage } from '../shelf-art/stage'

export { ready }
type V3 = [number, number, number]

/** A rounder ring than the games' own (these are big pictures). */
const ring = (r: number, tube: number, c: string, o?: PartOpts, arc = Math.PI * 2) => bake(new TorusGeometry(r, tube, 32, 64, arc), c, o, true)
/** A wire bent through these points. */
const wire = (r: number, c: string, pts: V3[]) => bake(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p))), 40, r, 16), c, {}, true)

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
        // Not drawn, but its shadow still falls on what is.
        const m = (was.material as Material).clone()
        m.colorWrite = m.depthWrite = false
        o.material = m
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
function sundae(s: Stage) {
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
  ]), s.bag), { tip: [0, 0, -7] })
  // Sprinkles, always the same way.
  const colors = ['#F3B94B', '#7CC7B5', '#A48CDD', '#EE7F9E']
  s.add(solid(merge(Array.from({ length: 13 }, (_, i) => {
    const a = i * 2.4
    const up = 0.62 + ((i * 7) % 5) * 0.045
    const [x, y, z] = [Math.sin(a) * Math.cos(up), Math.sin(up), Math.cos(a) * Math.cos(up)]
    return P.capsule(0.014, 0.045, colors[i % 4], { at: [x * 0.405, 0.47 + y * 0.405, z * 0.405 - 0.02], rot: [0.9, a, i], order: 'YXZ' })
  })), s.bag), { tip: [0, 0, -7] })
  s.cam = { yaw: 0, pitch: 6, fov: 20 }
}

/** The pool's duck in her sunglasses, sitting in a float. */
function duck(s: Stage) {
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
  ]), s.bag))
  // The float: coral and cream, a quarter at a time.
  const N = 8
  s.add(solid(merge(Array.from({ length: N }, (_, i) =>
    ring(0.66, 0.2, i % 2 ? '#FFF4E3' : '#F0776C', { rot: [Math.PI / 2, 0, (i / N) * Math.PI * 2] }, (Math.PI * 2) / N + 0.004))), s.bag), { at: [0, 0.14, -0.02] })
  s.cam = { yaw: -20, pitch: 12, fov: 20 }
}

const BOXES: Record<string, (s: Stage) => void> = {
  unicorn: (s) => {
    s.add(solid(merge(dieParts()), s.bag), { at: [0, 0.2, 0], yaw: 30, scale: 5.7 })
    s.kaylee({ look: 'bow', pose: 'sit', at: [0.01, 0.4, 0.04], yaw: 6, mouth: 0.65, gesture: 'cheer' })
    s.cam.pitch = 9
  },
  candy: sundae,
  chutes: duck,
}
export const boxes = Object.keys(BOXES)
export const box = (id: string) => shoot(BOXES[id])
