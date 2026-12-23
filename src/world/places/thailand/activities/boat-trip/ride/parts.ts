// What the lot and the top of the hill are both built from: the open pavilions, benches, rattan lamps and painted
// pictures (set.ts, top.ts).
import { CanvasTexture, Group, Matrix4, Mesh, MeshToonMaterial, PlaneGeometry, SRGBColorSpace, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { toonGradient } from '../../../../../engine3d/toon'

export const PLANK = ['#A87B5A', '#9C7050', '#B38663']
export const CREAM = '#F4EAD2'
export const OSB = '#DDBB84'
export const TIN = '#A9AEB8'
export const TIN_DARK = '#8D929E'
export const FRINGE = ['#B08A58', '#9C7848', '#C29C68']
export const RATTAN = '#E2B878'
export const SLAT = '#9A5A3E'

/** Parts built round the origin, turned to `yaw` and moved. */
export const place = (parts: BufferGeometry[], x: number, y: number, z: number, yaw = 0) =>
  merge(parts).applyMatrix4(new Matrix4().makeRotationY(yaw).setPosition(x, y, z))

/** A flat picture (canvas) facing +z, `w` by `h` meters. Nothing without a page (the collision checks). */
export function picture(bag: Bag, w: number, h: number, px: number, draw: (g: CanvasRenderingContext2D, W: number, H: number) => void) {
  const root = new Group()
  if (typeof document === 'undefined') return root
  const c = document.createElement('canvas')
  c.width = Math.round(w * px)
  c.height = Math.round(h * px)
  draw(c.getContext('2d')!, c.width, c.height)
  const tex = bag.add(new CanvasTexture(c))
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  root.add(new Mesh(bag.add(new PlaneGeometry(w, h)), bag.add(new MeshToonMaterial({ map: tex, gradientMap: toonGradient() }))))
  return root
}

/** An open waiting pavilion, `w` along x and `d` deep, its long open side to +z: a plank deck, cream posts with braces,
 *  a chipboard ceiling under a corrugated roof, and (`fringe`) dry palm leaves hanging from its front edge.
 *  `deck: false` when it stands on somebody else's planks. */
export function pavilion(w: number, d: number, seed: number, { fringe = true, deck = true } = {}): BufferGeometry[] {
  const out: BufferGeometry[] = []
  const n = deck ? Math.round(w / 0.5) : 0
  for (let i = 0; i < n; i++) out.push(P.box(w / n - 0.03, 0.14, d, PLANK[(i * 7 + seed) % 3], { at: [-w / 2 + ((i + 0.5) * w) / n, 0.13, 0] }))
  const bays = Math.max(2, Math.round(w / 4.2))
  const H = 3.15
  for (let i = 0; i <= bays; i++) {
    const x = -w / 2 + 0.15 + (i * (w - 0.3)) / bays
    for (const z of [d / 2 - 0.2, -d / 2 + 0.2]) {
      out.push(P.box(0.17, H, 0.17, CREAM, { at: [x, H / 2 + 0.1, z] }))
      for (const s of [-1, 1]) if (i + s >= 0 && i + s <= bays) out.push(P.box(0.1, 0.95, 0.1, CREAM, { at: [x + s * 0.32, H - 0.27, z], rot: [0, 0, -s * 0.8] }))
    }
    out.push(P.box(0.14, 0.18, d, CREAM, { at: [x, H + 0.05, 0] }))
  }
  // (The front beam is taller: it reaches the ceiling, which slopes with the roof so the tin never cuts through it.)
  out.push(P.box(w, 0.34, 0.15, CREAM, { at: [0, H + 0.21, d / 2 - 0.2] }), P.box(w, 0.2, 0.15, CREAM, { at: [0, H + 0.14, -d / 2 + 0.2] }))
  out.push(P.box(w + 0.5, 0.06, d + 0.6, OSB, { at: [0, H + 0.25, 0], rot: [-0.05, 0, 0] }))
  // The roof: ridges of tin running front to back, a little higher in front.
  const m = Math.round(w / 0.55)
  for (let i = 0; i < m; i++) out.push(P.box((w + 1) / m, i % 2 ? 0.1 : 0.16, d + 1.3, i % 2 ? TIN_DARK : TIN, { at: [-(w + 1) / 2 + ((i + 0.5) * (w + 1)) / m, H + 0.4, 0.1], rot: [-0.05, 0, 0] }))
  // The fringe hanging from its front edge.
  const f = fringe ? Math.round(w / 0.32) : 0
  for (let i = 0; i < f; i++) {
    const k = Math.abs(Math.sin(i * 12.9 + seed))
    out.push(P.cone(0.21, 0.5 + k * 0.3, FRINGE[i % 3], { at: [-(w + 0.8) / 2 + ((i + 0.5) * (w + 0.8)) / f, H + 0.16 - k * 0.08, d / 2 + 0.62], rot: [Math.PI, 0, (k - 0.5) * 0.3], scale: [1, 1, 0.45] }, 5))
  }
  return out
}
export const bench = (x: number, z: number, w: number, yaw = 0) =>
  place([P.rbox(w, 0.09, 0.5, 0.03, PLANK[2], { at: [0, 0.5, 0] }), ...[-1, 1].flatMap((s) => [P.box(0.1, 0.46, 0.44, CREAM, { at: [s * (w / 2 - 0.2), 0.23, 0] })])], x, 0.2, z, yaw)

/** A round rattan lamp on its cord (its top at the origin, so it swings from there). */
export function lamp(bag: Bag) {
  const g = solid(merge([P.cyl(0.015, 0.015, 0.5, '#5E5468', { at: [0, -0.25, 0] }, 5), P.sphere(0.3, RATTAN, { at: [0, -0.74, 0], scale: [1, 0.86, 1] }, 12), P.torus(0.3, 0.03, '#C99550', { at: [0, -0.74, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(0.21, 0.03, '#C99550', { at: [0, -0.58, 0], rot: [Math.PI / 2, 0, 0] }), P.torus(0.21, 0.03, '#C99550', { at: [0, -0.9, 0], rot: [Math.PI / 2, 0, 0] })]), bag)
  return g
}
