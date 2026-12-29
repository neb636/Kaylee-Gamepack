// The furniture of the sea house, each in five looks (kit.ts LOOKS5: rose, mint, lavender, sunny, sea). Every piece is
// built round its own middle, standing on y = 0 and facing +z. Restyling a piece just builds it again in the next look.
import { Group, Mesh, MeshBasicMaterial, SphereGeometry, type BufferGeometry, type CanvasTexture, PlaneGeometry } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { crown, planted } from '../../../../engine3d/foliage'
import { K, LOOKS5, RAINBOW, WOOD } from './kit'
import type { ItemId } from './layout'
import { SHELLS } from './layout'
import { outline } from './house'

const { P, merge, solid } = K
type G = BufferGeometry

/** What moves in a piece (the fish in the tank, the disco ball, the jelly in the lamp), for the world to animate. */
export interface Piece {
  root: Group
  spin?: Group
  fish?: Group[]
  bob?: Group[]
  glow?: Mesh
}
export interface MakeOpts {
  tv: CanvasTexture
  /** How many treasures are on the shelf. */
  shells: string[]
}

const legs = (w: number, d: number, h: number, c: string, r = 0.045): G[] => [-1, 1].flatMap((x) => [-1, 1].map((z) => P.cyl(r, r * 0.75, h, c, { at: [(x * w) / 2, h / 2, (z * d) / 2] }, 8)))

const build: Record<ItemId, (k: number, bag: Bag, o: MakeOpts) => Piece> = {
  rug(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    const parts: G[] = []
    if (k === 0) parts.push(P.prism(outline('heart', 1.25), 0.03, L.a, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.015, 0] }), P.prism(outline('heart', 0.95), 0.034, L.c, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.017, 0] }), P.prism(outline('heart', 0.6), 0.038, L.b, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.019, 0] }))
    else if (k === 3) parts.push(P.prism(outline('star', 1.35), 0.03, L.b, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.015, 0] }), P.prism(outline('star', 1.05), 0.034, L.a, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.017, 0] }))
    else if (k === 1) RAINBOW.forEach((c, i) => parts.push(P.cyl(1.15 - i * 0.18, 1.15 - i * 0.18, 0.03 + i * 0.003, c, { at: [0, 0.015, 0], scale: [1.05, 1, 0.75] }, 36)))
    else if (k === 2) parts.push(P.prism(outline('flower', 1.2), 0.03, L.a, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.015, 0] }), P.prism(outline('flower', 0.92), 0.034, L.c, { rot: [-Math.PI / 2, 0, 0], at: [0, 0.017, 0] }), P.cyl(0.36, 0.36, 0.045, '#FFE08A', { at: [0, 0.018, 0] }, 24))
    else for (let i = 0; i < 7; i++) parts.push(P.rbox(2.3, 0.03, 0.235, 0.012, i % 2 ? '#FFFFFF' : L.b, { at: [0, 0.018, (i - 3) * 0.23] }))
    g.add(solid(merge(parts), bag, false))
    return { root: g }
  },
  sofa(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    const parts: G[] = [
      P.rbox(1.85, 0.34, 0.86, 0.12, L.a, { at: [0, 0.3, 0] }),
      P.rbox(0.8, 0.2, 0.7, 0.09, L.c, { at: [-0.41, 0.5, 0.06] }),
      P.rbox(0.8, 0.2, 0.7, 0.09, L.c, { at: [0.41, 0.5, 0.06] }),
      P.rbox(0.27, 0.42, 0.88, 0.12, L.b, { at: [-0.86, 0.48, 0] }),
      P.rbox(0.27, 0.42, 0.88, 0.12, L.b, { at: [0.86, 0.48, 0] }),
      ...legs(1.5, 0.6, 0.16, WOOD.post),
    ]
    // A back like a seashell, a cloud, a heart...
    if (k === 0) parts.push(P.prism(outline('heart', 0.72), 0.24, L.a, { at: [0, 0.92, -0.34], scale: [1.3, 0.85, 1] }))
    else if (k === 4) for (let i = 0; i < 5; i++) parts.push(P.capsule(0.19, 0.5, i % 2 ? L.a : L.b, { at: [(i - 2) * 0.33, 0.78 - Math.abs(i - 2) * 0.07, -0.33], rot: [0, 0, -(i - 2) * 0.13] }))
    else if (k === 2) for (const [x, y, r] of [[-0.58, 0.8, 0.3], [0, 0.98, 0.42], [0.58, 0.8, 0.3]] as const) parts.push(P.sphere(r, L.a, { at: [x, y, -0.32], scale: [1.2, 1, 0.5] }, 16))
    else parts.push(P.rbox(1.8, 0.72, 0.24, 0.12, L.a, { at: [0, 0.76, -0.34], rot: [-0.1, 0, 0] }))
    parts.push(P.prism(outline(k === 0 ? 'star' : 'heart', 0.2), 0.12, k === 3 ? '#FF8FB8' : '#FFE08A', { at: [0.52, 0.74, -0.1], rot: [-0.35, -0.2, 0.15] }))
    g.add(solid(merge(parts), bag))
    return { root: g }
  },
  table(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    const top = k === 0 ? P.prism(outline('heart', 0.52), 0.07, L.c, { at: [0, 0.46, -0.04], rot: [-Math.PI / 2, 0, 0] }) : k === 2 ? P.prism(outline('flower', 0.52), 0.07, L.c, { at: [0, 0.46, 0], rot: [-Math.PI / 2, 0, 0] }) : P.cyl(0.47, 0.44, 0.07, k === 3 ? L.a : L.wood, { at: [0, 0.46, 0] }, 28)
    g.add(solid(merge([top, P.cyl(0.07, 0.09, 0.42, L.b, { at: [0, 0.22, 0] }, 12), P.cyl(0.27, 0.3, 0.05, L.b, { at: [0, 0.025, 0] }, 20), P.cyl(0.09, 0.07, 0.16, '#FFFFFF', { at: [0.02, 0.57, 0.02] }, 14), ...[0, 1, 2].flatMap((i) => [P.sphere(0.075, ['#FF7FB3', '#FFC83D', '#FFFFFF'][i], { at: [0.02 + Math.cos(i * 2.1) * 0.08, 0.76 + (i % 2) * 0.05, 0.02 + Math.sin(i * 2.1) * 0.08] }, 10), P.cyl(0.012, 0.012, 0.16, '#5DB85F', { at: [0.02 + Math.cos(i * 2.1) * 0.05, 0.68, 0.02 + Math.sin(i * 2.1) * 0.05] }, 5)])]), bag))
    return { root: g }
  },
  tv(k, bag, o) {
    const L = LOOKS5[k]
    const g = new Group()
    g.rotation.y = 0
    const face = new Group()
    face.rotation.y = 0.62
    face.add(solid(merge([P.rbox(0.95, 0.36, 0.42, 0.06, L.wood, { at: [0, 0.3, 0] }), ...legs(0.75, 0.28, 0.14, WOOD.post), P.sphere(0.035, L.b, { at: [-0.22, 0.32, 0.22] }, 8), P.sphere(0.035, L.b, { at: [0.22, 0.32, 0.22] }, 8), P.rbox(0.98, 0.76, 0.42, 0.14, L.a, { at: [0, 0.88, 0] }), P.rbox(0.72, 0.56, 0.05, 0.1, '#4A3A5E', { at: [-0.07, 0.89, 0.2] }), P.cyl(0.045, 0.045, 0.05, '#FFFFFF', { at: [0.39, 1.0, 0.21], rot: [Math.PI / 2, 0, 0] }, 12), P.cyl(0.045, 0.045, 0.05, '#FFE08A', { at: [0.39, 0.85, 0.21], rot: [Math.PI / 2, 0, 0] }, 12), P.cyl(0.012, 0.012, 0.42, '#8A8A92', { at: [-0.13, 1.44, 0], rot: [0, 0, 0.45] }, 5), P.cyl(0.012, 0.012, 0.42, '#8A8A92', { at: [0.13, 1.44, 0], rot: [0, 0, -0.45] }, 5), P.sphere(0.04, L.b, { at: [-0.22, 1.63, 0] }, 8), P.sphere(0.04, L.b, { at: [0.22, 1.63, 0] }, 8)]), bag))
    const screen = new Mesh(bag.add(new PlaneGeometry(0.63, 0.47)), bag.add(new MeshBasicMaterial({ map: o.tv })))
    screen.position.set(-0.07, 0.89, 0.23)
    face.add(screen)
    g.add(face)
    return { root: g }
  },
  bed(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    const parts: G[] = [
      P.rbox(1.6, 0.26, 2.1, 0.08, L.wood, { at: [0, 0.22, 0] }),
      ...legs(1.36, 1.86, 0.14, WOOD.post, 0.07),
      P.rbox(1.48, 0.24, 2.0, 0.11, '#FFFFFF', { at: [0, 0.42, 0] }),
      P.rbox(1.54, 0.2, 1.32, 0.1, L.a, { at: [0, 0.48, 0.36] }),
      P.rbox(1.55, 0.09, 0.28, 0.045, L.c, { at: [0, 0.57, -0.26] }),
      P.rbox(0.62, 0.17, 0.4, 0.09, L.c, { at: [-0.35, 0.6, -0.7], rot: [0.12, 0, 0] }),
      P.rbox(0.62, 0.17, 0.4, 0.09, L.c, { at: [0.35, 0.6, -0.7], rot: [0.12, 0, 0] }),
      P.rbox(1.6, 0.4, 0.12, 0.06, L.wood, { at: [0, 0.4, 1.03] }),
    ]
    if (k === 0) parts.push(P.prism(outline('heart', 0.85), 0.14, L.b, { at: [0, 1.0, -1.02], scale: [1, 0.85, 1] }))
    else if (k === 2) parts.push(P.prism(outline('star', 0.95), 0.14, '#FFE08A', { at: [0, 1.0, -1.02] }), P.rbox(1.6, 0.6, 0.13, 0.07, L.b, { at: [0, 0.5, -1.04] }))
    else if (k === 4) for (let i = 0; i < 7; i++) parts.push(P.capsule(0.13, 0.75, i % 2 ? '#FFFFFF' : L.b, { at: [(i - 3) * 0.23, 0.85 - Math.abs(i - 3) * 0.08, -1.02], rot: [0, 0, -(i - 3) * 0.1] }))
    else parts.push(P.rbox(1.6, 1.0, 0.14, 0.12, L.b, { at: [0, 0.7, -1.02] }), P.sphere(0.12, L.c, { at: [-0.74, 1.25, -1.02] }, 12), P.sphere(0.12, L.c, { at: [0.74, 1.25, -1.02] }, 12))
    for (let i = 0; i < 9; i++) parts.push(P.sphere(0.05, L.c, { at: [-0.5 + (i % 3) * 0.5, 0.575, 0.0 + Math.floor(i / 3) * 0.36], scale: [1, 0.35, 1] }, 8))
    g.add(solid(merge(parts), bag))
    return { root: g }
  },
  lamp(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    const shade: G = k === 1 ? P.sphere(0.26, L.c, { at: [0, 1.42, 0], scale: [1.1, 0.8, 1.1] }, 18) : k === 4 ? P.cone(0.3, 0.36, L.a, { at: [0, 1.42, 0] }, 18) : P.cyl(0.17, 0.3, 0.34, L.a, { at: [0, 1.42, 0] }, 20)
    const parts = [P.cyl(0.2, 0.23, 0.06, L.b, { at: [0, 0.03, 0] }, 20), P.cyl(0.028, 0.028, 1.25, WOOD.white, { at: [0, 0.65, 0] }, 8), shade]
    for (let i = 0; i < 10; i++) parts.push(P.sphere(0.03, L.c, { at: [Math.cos(i * 0.628) * 0.29, 1.25, Math.sin(i * 0.628) * 0.29] }, 6))
    g.add(solid(merge(parts), bag))
    const glow = new Mesh(bag.add(new SphereGeometry(0.44, 18, 12)), bag.add(new MeshBasicMaterial({ color: '#FFE3A0', transparent: true, opacity: 0.0, depthWrite: false })))
    glow.position.y = 1.36
    g.add(glow)
    return { root: g, glow }
  },
  tank(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    g.add(solid(merge([P.rbox(1.2, 0.5, 0.56, 0.06, L.wood, { at: [0, 0.27, 0] }), P.rbox(0.5, 0.34, 0.03, 0.03, L.a, { at: [-0.28, 0.27, 0.28] }), P.rbox(0.5, 0.34, 0.03, 0.03, L.a, { at: [0.28, 0.27, 0.28] }), P.rbox(1.14, 0.06, 0.52, 0.02, WOOD.white, { at: [0, 0.55, 0] }), P.rbox(1.14, 0.07, 0.52, 0.02, L.b, { at: [0, 1.23, 0] }), P.box(1.08, 0.1, 0.46, '#FFE7B0', { at: [0, 0.63, 0] }), P.capsule(0.05, 0.2, '#FF8FB8', { at: [-0.35, 0.78, -0.08] }), P.capsule(0.05, 0.13, '#FF8FB8', { at: [-0.25, 0.74, -0.08], rot: [0, 0, -0.5] }), P.capsule(0.04, 0.34, '#4FB58A', { at: [0.38, 0.86, -0.1], rot: [0, 0, 0.12] }), P.capsule(0.04, 0.26, '#6FCB92', { at: [0.3, 0.82, -0.12], rot: [0, 0, -0.15] }), P.rbox(0.2, 0.16, 0.16, 0.03, '#C9BFE0', { at: [0.05, 0.74, -0.1] }), P.cone(0.09, 0.12, '#FF8FB8', { at: [0.05, 0.88, -0.1] }, 10)]), bag))
    const water = new Mesh(bag.add(P.box(1.08, 0.58, 0.46, '#8FE0F2', { at: [0, 0.9, 0] })), bag.add(new MeshBasicMaterial({ color: '#7FDDF2', transparent: true, opacity: 0.3, depthWrite: false })))
    water.renderOrder = 3
    g.add(water)
    const fish = Array.from({ length: 4 }, (_, i) => {
      const f = new Group()
      const c = ['#FF8F3D', '#FF6FA5', '#FFD84D', '#9A83EE'][i]
      f.add(solid(merge([P.sphere(0.075, c, { scale: [1.35, 0.95, 0.55] }, 12), P.prism([[0, 0], [-0.1, 0.075], [-0.1, -0.075]], 0.02, c, { at: [-0.07, 0, 0] }), P.sphere(0.016, '#2B2330', { at: [0.06, 0.02, 0.035] }, 6), P.rbox(0.03, 0.11, 0.075, 0.01, '#FFFFFF', { at: [0.01, 0, 0] })]), bag))
      f.position.set(-0.3 + i * 0.2, 0.78 + (i % 3) * 0.13, 0.02)
      g.add(f)
      return f
    })
    return { root: g, fish }
  },
  shelf(k, bag, o) {
    const L = LOOKS5[k]
    const g = new Group()
    const parts: G[] = [P.rbox(1.12, 0.07, 0.42, 0.03, L.wood, { at: [0, 0.12, 0] }), P.rbox(1.12, 0.07, 0.42, 0.03, L.wood, { at: [0, 0.62, 0] }), P.rbox(1.12, 0.07, 0.42, 0.03, L.wood, { at: [0, 1.12, 0] }), P.rbox(0.07, 1.1, 0.42, 0.03, L.a, { at: [-0.54, 0.62, 0] }), P.rbox(0.07, 1.1, 0.42, 0.03, L.a, { at: [0.54, 0.62, 0] }), P.box(1.06, 1.04, 0.03, L.c, { at: [0, 0.62, -0.19] })]
    g.add(solid(merge(parts), bag))
    SHELLS.forEach((s, i) => {
      if (!o.shells.includes(s.kind)) return
      const t = treasure(s.kind, bag)
      t.scale.setScalar(0.72)
      t.position.set(-0.33 + (i % 3) * 0.33, i < 3 ? 0.66 : 0.16, 0.04)
      g.add(t)
    })
    return { root: g }
  },
  plant(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    g.add(solid(merge([P.cyl(0.24, 0.17, 0.34, L.a, { at: [0, 0.17, 0] }, 20), P.torus(0.24, 0.035, L.b, { at: [0, 0.34, 0], rot: [Math.PI / 2, 0, 0] }), P.sphere(0.03, '#2B2330', { at: [-0.07, 0.2, 0.205] }, 6), P.sphere(0.03, '#2B2330', { at: [0.07, 0.2, 0.205] }, 6), P.torus(0.035, 0.01, '#2B2330', { at: [0, 0.16, 0.2], rot: [0, 0, Math.PI] }, Math.PI)]), bag))
    g.add(planted(crown([{ at: [0, 0.35, 0], r: 0.26 }, { at: [0.13, 0.62, 0.04], r: 0.2 }, { at: [-0.13, 0.58, -0.02], r: 0.19 }], 'closeBush', { seed: 9 + k }), [{ at: [0, 0.14, 0], s: 1, c: ['#83D08A', '#6CC27A', '#8AD0A0', '#A5D46A', '#5FBF97'][k] }], bag))
    return { root: g }
  },
  teddy(k, bag) {
    const L = LOOKS5[k]
    const f = ['#D9A273', '#FFF3E6', '#C3B1FF', '#FFD872', '#8FC6F5'][k]
    const g = new Group()
    g.add(solid(merge([P.sphere(0.27, f, { at: [0, 0.28, 0], scale: [1, 1.05, 0.9] }), P.sphere(0.17, '#FFF6EA', { at: [0, 0.27, 0.13], scale: [1, 1.1, 0.7] }), P.sphere(0.23, f, { at: [0, 0.68, 0.02] }), P.sphere(0.08, f, { at: [-0.18, 0.86, 0] }, 12), P.sphere(0.08, f, { at: [0.18, 0.86, 0] }, 12), P.sphere(0.1, '#FFF6EA', { at: [0, 0.63, 0.19], scale: [1.1, 0.8, 0.8] }, 12), P.sphere(0.03, '#2B2330', { at: [0, 0.67, 0.27] }, 8), P.sphere(0.028, '#2B2330', { at: [-0.08, 0.74, 0.215] }, 8), P.sphere(0.028, '#2B2330', { at: [0.08, 0.74, 0.215] }, 8), P.sphere(0.1, f, { at: [-0.22, 0.1, 0.2], scale: [0.9, 0.9, 1.3] }, 12), P.sphere(0.1, f, { at: [0.22, 0.1, 0.2], scale: [0.9, 0.9, 1.3] }, 12), P.capsule(0.075, 0.18, f, { at: [-0.27, 0.36, 0.08], rot: [0.5, 0, -0.6] }), P.capsule(0.075, 0.18, f, { at: [0.27, 0.36, 0.08], rot: [0.5, 0, 0.6] }), P.sphere(0.07, L.b, { at: [-0.09, 0.47, 0.19], scale: [1.3, 0.9, 0.6] }, 10), P.sphere(0.07, L.b, { at: [0.09, 0.47, 0.19], scale: [1.3, 0.9, 0.6] }, 10)]), bag))
    return { root: g }
  },
  slide(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    g.add(solid(merge([P.rbox(0.6, 0.07, 0.42, 0.03, L.c, { at: [0, 1.0, -0.52] }), ...legs(0.5, 0.32, 1.0, L.b, 0.04).map((q) => q.translate(0, 0, -0.52)), ...[0.25, 0.5, 0.75].map((y) => P.cyl(0.03, 0.03, 0.5, '#FFE08A', { at: [0, y, -0.7], rot: [0, 0, Math.PI / 2] }, 8)), ...Array.from({ length: 9 }, (_, i) => {
      const u = i / 8
      const y = 1.0 * (1 - u) ** 1.35 + 0.07
      return P.rbox(0.48, 0.05, 0.2, 0.02, L.a, { at: [0, y, -0.32 + u * 1.05], rot: [Math.min(0.95, 1.05 * (1 - u) + 0.05), 0, 0] })
    }), ...[-0.26, 0.26].flatMap((x) => Array.from({ length: 9 }, (_, i) => {
      const u = i / 8
      return P.sphere(0.06, L.b, { at: [x, 1.0 * (1 - u) ** 1.35 + 0.13, -0.32 + u * 1.05], scale: [0.8, 1, 1.7] }, 8)
    })), P.torus(0.24, 0.035, L.b, { at: [0, 1.05, -0.68] }, Math.PI)]), bag))
    return { root: g }
  },
  gum(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    const balls: G[] = []
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4
      const y = -0.17 + (i / 26) * 0.26
      const r = Math.sqrt(Math.max(0, 0.055 - y * y)) * 0.92
      balls.push(P.sphere(0.055, RAINBOW[i % 6], { at: [Math.cos(a) * r, 1.02 + y, Math.sin(a) * r] }, 8))
    }
    g.add(solid(merge([P.cyl(0.1, 0.22, 0.12, L.b, { at: [0, 0.06, 0] }, 18), P.cyl(0.08, 0.08, 0.4, L.b, { at: [0, 0.3, 0] }, 12), P.cyl(0.2, 0.24, 0.3, L.a, { at: [0, 0.62, 0] }, 18), P.cyl(0.055, 0.055, 0.05, '#FFFFFF', { at: [0, 0.66, 0.22], rot: [Math.PI / 2, 0, 0] }, 12), P.rbox(0.12, 0.09, 0.06, 0.02, '#4A3A5E', { at: [0, 0.54, 0.22] }), P.cyl(0.13, 0.19, 0.1, L.a, { at: [0, 1.29, 0] }, 18), P.sphere(0.05, L.b, { at: [0, 1.36, 0] }, 8), ...balls]), bag))
    const glass = new Mesh(bag.add(new SphereGeometry(0.29, 20, 14)), bag.add(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.22, depthWrite: false })))
    glass.position.y = 1.02
    glass.renderOrder = 3
    g.add(glass)
    return { root: g }
  },
  castle(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    const tw = (x: number, z: number, h: number, r = 0.13) => [P.cyl(r, r * 1.05, h, L.c, { at: [x, h / 2, z] }, 14), P.cone(r * 1.45, 0.26, L.b, { at: [x, h + 0.12, z] }, 14), P.sphere(0.03, '#FFE08A', { at: [x, h + 0.27, z] }, 6)]
    g.add(solid(merge([P.rbox(0.9, 0.06, 0.66, 0.03, '#BFE8A8', { at: [0, 0.03, 0] }), P.rbox(0.56, 0.34, 0.3, 0.03, L.a, { at: [0, 0.22, -0.05] }), ...[-0.2, 0, 0.2].map((x) => P.rbox(0.1, 0.09, 0.32, 0.02, L.a, { at: [x, 0.42, -0.05] })), ...tw(-0.32, 0.1, 0.5), ...tw(0.32, 0.1, 0.5), ...tw(-0.24, -0.18, 0.68), ...tw(0.24, -0.18, 0.78), P.prism([[-0.09, 0], [0.09, 0], [0.09, 0.14], [0, 0.24], [-0.09, 0.14]], 0.05, L.b, { at: [0, 0.05, 0.11] })]), bag))
    return { root: g }
  },
  disco(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    g.add(solid(merge([P.cyl(0.24, 0.27, 0.07, L.b, { at: [0, 0.035, 0] }, 20), P.cyl(0.035, 0.035, 1.5, WOOD.white, { at: [-0.22, 0.78, 0] }, 8), P.cyl(0.03, 0.03, 0.28, WOOD.white, { at: [-0.1, 1.53, 0], rot: [0, 0, Math.PI / 2] }, 8)]), bag))
    const spin = new Group()
    spin.position.set(0.02, 1.24, 0)
    const tiles: G[] = [P.sphere(0.225, L.a, {}, 16)]
    for (let j = 0; j < 7; j++) {
      const a = ((j + 0.5) / 7) * Math.PI
      const n = Math.max(4, Math.round(16 * Math.sin(a)))
      for (let i = 0; i < n; i++) {
        const b = (i / n) * Math.PI * 2
        tiles.push(P.box(0.075, 0.075, 0.02, ['#FFFFFF', L.c, L.a, '#FFF2B0'][(i + j) % 4], { at: [Math.sin(a) * Math.sin(b) * 0.232, Math.cos(a) * 0.232, Math.sin(a) * Math.cos(b) * 0.232], rot: [a - Math.PI / 2, b, 0], order: 'YXZ' }))
      }
    }
    spin.add(solid(merge(tiles), bag))
    g.add(spin)
    return { root: g, spin }
  },
  beanbag(k, bag) {
    const L = LOOKS5[k]
    const g = new Group()
    g.add(solid(merge([P.sphere(0.46, L.a, { at: [0, 0.27, 0], scale: [1, 0.62, 1] }), P.sphere(0.34, L.b, { at: [0, 0.52, -0.2], scale: [1.05, 0.8, 0.7] }), P.sphere(0.26, L.c, { at: [0, 0.47, 0.08], scale: [1.1, 0.35, 1] })]), bag))
    return { root: g }
  },
}

export const makePiece = (id: ItemId, k: number, bag: Bag, o: MakeOpts): Piece => {
  const p = build[id](k % LOOKS5.length, bag, o)
  p.root.userData.pick = `item:${id}`
  return p
}

/** One of the sea's treasures, about 0.4 m across, standing on y = 0. */
export function treasure(kind: string, bag: Bag): Group {
  const g = new Group()
  const parts: G[] = []
  if (kind === 'scallop') {
    for (let i = 0; i < 7; i++) {
      const a = ((i - 3) / 3) * 0.95
      parts.push(P.capsule(0.045, 0.22, i % 2 ? '#FFB3CF' : '#FF8FB8', { at: [Math.sin(a) * 0.15, 0.06 + Math.cos(a) * 0.15, 0], rot: [0, 0, -a] }))
    }
    parts.push(P.rbox(0.16, 0.06, 0.08, 0.02, '#FFD3E3', { at: [0, 0.04, 0] }))
  } else if (kind === 'conch') {
    for (let i = 0; i < 6; i++) parts.push(P.sphere(0.16 - i * 0.024, i % 2 ? '#FFD9B8' : '#FFB98A', { at: [-0.12 + i * 0.07, 0.15 + i * 0.012, 0], scale: [0.7, 1, 1] }, 14))
    parts.push(P.sphere(0.09, '#FF8FA8', { at: [-0.14, 0.12, 0.09], scale: [1, 1.2, 0.6] }, 10))
  } else if (kind === 'starfish') {
    parts.push(P.prism(outline('star', 0.24), 0.07, '#FF9A5C', { at: [0, 0.24, 0] }))
    for (let i = 0; i < 5; i++) for (let k = 1; k < 4; k++) parts.push(P.sphere(0.017, '#FFE3B8', { at: [Math.cos(Math.PI / 2 + i * 1.257) * k * 0.055, 0.24 + Math.sin(Math.PI / 2 + i * 1.257) * k * 0.055, 0.037] }, 6))
    parts.push(P.sphere(0.02, '#2B2330', { at: [-0.04, 0.25, 0.045] }, 6), P.sphere(0.02, '#2B2330', { at: [0.04, 0.25, 0.045] }, 6))
  } else if (kind === 'pearl') {
    parts.push(P.sphere(0.2, '#C39BFF', { at: [0, 0.07, 0.02], scale: [1, 0.35, 0.85] }, 16), P.sphere(0.2, '#B088F5', { at: [0, 0.2, -0.12], scale: [1, 0.85, 0.3], rot: [-0.3, 0, 0] }, 16), P.sphere(0.09, '#FFFDF6', { at: [0, 0.16, 0.04] }, 14))
  } else if (kind === 'crown') {
    parts.push(P.cyl(0.17, 0.15, 0.1, '#FFC83D', { at: [0, 0.07, 0] }, 20))
    for (let i = 0; i < 6; i++) parts.push(P.cone(0.05, 0.17, '#FFC83D', { at: [Math.cos(i * 1.047) * 0.14, 0.19, Math.sin(i * 1.047) * 0.14] }, 8), P.sphere(0.03, ['#FF5FA0', '#5FD3AE', '#7FB6FF'][i % 3], { at: [Math.cos(i * 1.047) * 0.14, 0.29, Math.sin(i * 1.047) * 0.14] }, 8))
  } else {
    parts.push(P.cyl(0.1, 0.1, 0.24, '#8FE3C8', { at: [0, 0.13, 0] }, 14), P.cyl(0.045, 0.1, 0.08, '#8FE3C8', { at: [0, 0.29, 0] }, 14), P.cyl(0.045, 0.045, 0.08, '#8FE3C8', { at: [0, 0.36, 0] }, 12), P.cyl(0.04, 0.04, 0.07, WOOD.post, { at: [0, 0.42, 0] }, 10), P.rbox(0.13, 0.15, 0.03, 0.01, '#FFF6D8', { at: [0, 0.14, 0.095] }), P.prism(outline('heart', 0.045), 0.04, '#FF5FA0', { at: [0, 0.14, 0.1] }))
  }
  g.add(solid(merge(parts), bag))
  return g
}
