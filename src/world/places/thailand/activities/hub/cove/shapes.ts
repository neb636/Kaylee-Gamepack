// Little objects that repeat around the cove. In particular a pot or a cookie is the very same shape
// on the shop shelf, in the shopping bag and in the house. All pieces of a static object share a draw.
import { Color, Group, Vector3, type BufferGeometry, type Object3D } from 'three'
import { P, merge, solid, type V3 } from '../../../../../engine3d/geo'
import type { Bag } from '../../../../../engine3d/dispose'
import { stick } from '../../../trip/plants'
import { PAINT } from './state'

export const C = {
  milk: '#FFF7DA', white: '#FFFDFA', brown: '#91533F', honey: '#E9A366', bread: '#F8C984', rose: '#FF6D9E',
  pink: '#F43B7D', pale: '#FFCADD', mango: '#FFAB29', gold: '#FFD343', green: '#69B753', teal: '#138F94',
  mint: '#58D6B1', ocean: '#3DAACD', iris: '#8860D5', plum: '#553961', paleBlue: '#99E9EF', leaf: '#238265',
}
export const FLAT: V3 = [Math.PI / 2, 0, 0]
export const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const rod = (a: V3, b: V3, r: number, c: string, end = r) => stick(v(...a), v(...b), r, end, c, 10)
export const oval = (x: number, y: number, z: number, rx: number, ry: number, rz: number, c: string, angle = 0, seg = 12) =>
  P.sphere(1, c, { at: [x, y, z], scale: [rx, ry, rz], rot: [0, 0, angle] }, seg)
export const round = (x: number, y: number, z: number, w: number, h: number, d: number, r: number, c: string) =>
  P.rbox(w, h, d, r, c, { at: [x, y, z] })
export const plank = (x: number, y: number, z: number, w: number, h: number, d: number, c: string) =>
  P.box(w, h, d, c, { at: [x, y, z] })
export function toy(parent: Object3D, bag: Bag, xyz: V3, ...parts: BufferGeometry[]) {
  const g = solid(merge(parts), bag)
  g.position.set(...xyz)
  parent.add(g)
  return g
}
export function flower(x: number, y: number, z: number, r: number, c: string) {
  const a = [oval(x, y, z + r * 0.19, r * 0.36, r * 0.36, r * 0.28, C.gold)]
  for (let i = 0; i < 5; i++) {
    const t = i * 2 * Math.PI / 5
    a.push(oval(x + Math.sin(t) * r * 0.58, y + Math.cos(t) * r * 0.58, z, r * 0.39, r * 0.53, r * 0.2, c, -t, 9))
  }
  return a
}
export function shell(r = 0.5, shades = [C.rose, C.pale]) {
  const a: BufferGeometry[] = []
  for (let j = -3; j <= 3; j++) {
    const u = j * 0.37
    const f = 1 - Math.abs(j) * 0.048
    a.push(oval(Math.sin(u) * r * f * 0.77, Math.cos(u) * r * f * 0.77 - r * 0.52, -0.015 * Math.abs(j),
      r * 0.31, r * 0.78 * f, r * 0.21, shades[Math.abs(j) % 2], -u))
  }
  a.push(oval(0, -0.55 * r, 0, r * 0.52, r * 0.19, r * 0.25, shades[1]))
  return merge(a)
}
export function cookie(id: number) {
  // Star, jam heart, flower. Cookie dough, a smaller iced face, then sugar pearls.
  const a: BufferGeometry[] = []
  for (const icing of [false, true]) {
    const c = icing ? (id === 5 ? C.rose : id === 6 ? C.paleBlue : C.gold) : C.honey
    const scale = icing ? 0.8 : 1
    const z = icing ? 0.04 : 0
    const points: [number, number][] = []
    for (let i = 0; i < 40; i++) {
      const t = i / 40 * 2 * Math.PI
      const r = scale * (id === 5 ? 0.0138 : 0.178 + (id === 6 ? 0.035 : 0.062) * Math.cos(t * 5))
      points.push(id === 5
        ? [16 * Math.sin(t) ** 3 * r, (13 * Math.cos(t) - 5 * Math.cos(t * 2) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * r]
        : [r * Math.sin(t), r * Math.cos(t)])
    }
    a.push(P.prism(points, icing ? 0.026 : 0.065, c, { at: [0, 0, z] }))
  }
  for (let i = 0; i < 5; i++) {
    const t = i / 5 * Math.PI * 2
    a.push(oval(0.083 * Math.sin(t), 0.083 * Math.cos(t) - 0.01, 0.055, 0.015, 0.016, 0.013, C.white, 0, 7))
  }
  return merge(a)
}

export function tin(id: number, colors = PAINT) {
  const color = colors[id]
  return merge([
    P.cyl(0.245, 0.21, 0.44, C.white, { at: [0, 0.22, 0] }),
    P.cyl(0.248, 0.233, 0.27, color, { at: [0, 0.22, 0] }),
    P.cyl(0.232, 0.231, 0.025, color, { at: [0, 0.45, 0] }),
    P.torus(0.239, 0.022, C.milk, { at: [0, 0.443, 0], rot: FLAT }),
    P.torus(0.247, 0.016, C.brown, { at: [0, 0.33, 0], rot: [0.15, 0, Math.PI] }, Math.PI),
    ...flower(0, 0.215, 0.244, 0.106, C.white),
    oval(-0.075, 0.406, 0.224, 0.038, 0.094, 0.023, color),
  ])
}

export function pot(c: string) {
  const a = [
    P.cyl(0.44, 0.3, 0.58, c, { at: [0, 0.29, 0] }), P.cyl(0.436, 0.432, 0.03, C.brown, { at: [0, 0.58, 0] }),
    P.torus(0.433, 0.063, C.milk, { at: [0, 0.566, 0], rot: FLAT }),
  ]
  for (let i = 0; i < 8; i++) {
    const t = i * 2.4
    a.push(oval(Math.sin(t) * 0.24, 0.86 + i % 3 * 0.06, Math.cos(t) * 0.26, 0.15, 0.43, 0.13,
      [C.green, C.leaf, C.mint][i % 3], -Math.sin(t) * 0.88))
  }
  for (let i = -1; i <= 1; i++) a.push(...flower(i * 0.29, 1.14 + (1 - Math.abs(i)) * 0.25, 0.19, 0.19, i ? C.rose : C.milk))
  return merge(a)
}

/** The boards on the outside match the three walls inside. Repaint just the changed vertices. */
export function siding(bag: Bag, width: number, height: number, z: number, bottom = 0) {
  const panels: Group[] = []
  const boards: BufferGeometry[] = []
  for (let i = 0; i < 3; i++) {
    const g = new Group()
    g.position.set((i - 1) * width / 3, bottom, z)
    const h = height / 6
    const board = merge(Array.from({ length: 6 }, (_, j) => P.box(width / 3 - 0.018, h - 0.012, 0.116, C.milk,
      { at: [0, h * (j + 0.5), 0], rot: [-0.044, 0, 0] })))
    g.add(solid(board, bag))
    panels.push(g)
    boards.push(board)
  }
  let last = ''
  function paint(walls: string) {
    if (walls === last) return
    boards.forEach((board, i) => {
      const a = board.attributes.color
      const n = a.count / 6
      for (let j = 0; j < 6; j++) {
        const at = i * 6 + j
        if (walls[at] === last[at]) continue
        const c = new Color(PAINT[Number(walls[at])]).lerp(new Color(C.white), 0.16 + 0.04 * (j % 2))
        for (let k = j * n; k < (j + 1) * n; k++) a.setXYZ(k, c.r, c.g, c.b)
        a.needsUpdate = true
      }
    })
    last = walls
  }
  return { panels, paint }
}

/** A shop bag: the last purchase peeks out. */
export function parcel(bag: Bag) {
  const root = new Group()
  toy(root, bag, [0, 0, 0],
    round(0, 0.176, 0, 0.4, 0.36, 0.28, 0.036, C.mango),
    ...[-1, 1].map(s => P.torus(0.109, 0.014, C.brown, { at: [0, 0.33, s * 0.102] }, Math.PI)),
    shell(0.12).translate(0, 0.17, 0.145))
  const items = [2, 3, 4, 5, 6].map(id => {
    const g = toy(root, bag, [0, id > 4 ? 0.39 : 0.27, 0], id > 4 ? cookie(id) : tin(id))
    g.scale.setScalar(id > 4 ? 0.77 : 0.53)
    g.rotation.z = -0.21
    return g
  })
  return { root, set(id: number) { items.forEach((g, i) => { g.visible = id === i + 2 }) } }
}
