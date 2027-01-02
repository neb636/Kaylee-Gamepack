// ICONSIAM by the river, built from code for the glimpse in arrive.ts (Dad's reference photo: the river front at dusk).
// Flat toy shapes in the toon look, from the bottom up:
// - the ground floor: a tall glass hall in the middle (warm light, an escalator and two trees inside), two shops either
//   side with their goods in the window (dresses, toys, ice cream, bags), and the big wooden roof on its columns that
//   reaches out over the doors;
// - three folded glass tiers (the panels zig-zag in and out like folded baisri), each narrower and further back, white
//   slabs with little points along their edges, gold horns at their ends and a planted terrace;
// - the sign: ICONSIAM in big white 3D letters (each letter its own mesh, so they can pop in one by one) on a white
//   ledge, in front of a dark band so they read from far away;
// - the crown: the gold pointed arch on top, with its silver folds and the glass triangle inside.
// And the drop-off in front (buildDropOff): the road with its markings, Thai painted kerbs (red and white; yellow and
// white where a car may stop to let people out), a zebra crossing, a turning circle by the river, lamps, hedges, palms.
// The city round it all is riverside.ts.
import { Color, ExtrudeGeometry, Group, Mesh, MeshBasicMaterial, Path, Shape, Vector2, type BufferGeometry } from 'three'
import { box as boxSolid, disc } from '../../../../engine3d/collisions'
import type { Bag } from '../../../../engine3d/dispose'
import { crown, LEAF_STYLES, planted, type Spot } from '../../../../engine3d/foliage'
import { bake, merge, P, solid, tint } from '../../../../engine3d/geo'
import { surfaces } from '../../../../engine3d/surface'
import { PAL } from '../../../../engine3d/toon'
import { areca, blossoms, bush } from '../../trip/road/greens'
import { RIVER } from './riverside'

/** Where the parts are (meters): the ground floor's glass front, the sign's letters, the crown's tip. */
export const ICON = {
  frontZ: -5.2,
  /** The letters stand on the top tier's ledge. */
  sign: { y: 9.5, z: -7.25, h: 1.25 },
  crown: { y: 11.6, z: -8.4, h: 5.2 },
}

const WHITE = '#FFFFFF'
const GLASS_LIT = '#CDEBFB'
const GLASS_SHADE = '#A3D8F8'
const GLASS_CORE = '#A9D2EC'
const WARM = '#FFE6BF'
const WOOD = '#E8B583'
const DARK = '#4A3F66'
const SILVER = '#E4E0F0'
const GRASS = '#9EDB9A'
/** The wood and the grass have a little grain; everything else stays smooth. */
const S = surfaces({ [WOOD]: ['wood'], [GRASS]: ['grass', '#98D28F'] })

// ---------------------------------------------------------------- the letters

/** Letter strokes, as a share of the letters' height. */
const ST = 0.2
/** How far the letters stand above the ledge, on the dark band (meters). */
const LIFT = 0.28
const TRACK = 0.26
const quad = (pts: [number, number][]) => new Shape(pts.map(([x, y]) => new Vector2(x, y)))
const rect = (x: number, y: number, w: number, h: number) => quad([[x, y], [x + w, y], [x + w, y + h], [x, y + h]])

/** A ring cut open between angles a1 and a0 (the C). */
function band(cx: number, cy: number, R: number, r: number, a0: number, a1: number) {
  const s = new Shape()
  s.absarc(cx, cy, R, a0, a1, false)
  s.absarc(cx, cy, r, a1, a0, true)
  s.closePath()
  return s
}

/** The S as one outline: the top bowl's outside round to the middle stroke, on along the bottom bowl's inside, back
 *  round its outside, and the top bowl's inside to the start. Sampled into points (no doubled points where the arcs
 *  meet, which would make the bevel spike), both ends cut at angle `a` past the horizontal. */
function sGlyph(w: number) {
  const R = (1 + ST) / 4
  const r = R - ST
  const ox = w / 2
  const ix = ox - ST * 1.05
  const a = 0.38
  const pts: [number, number][] = []
  const arc = (cy: number, rx: number, ry: number, a0: number, a1: number) => {
    const n = 28
    for (let i = 0; i <= n; i++) {
      const t = a0 + ((a1 - a0) * i) / n
      const p: [number, number] = [ox + Math.cos(t) * rx, cy + Math.sin(t) * ry]
      const last = pts[pts.length - 1]
      if (!last || Math.hypot(p[0] - last[0], p[1] - last[1]) > 1e-4) pts.push(p)
    }
  }
  arc(1 - R, ox, R, a, Math.PI * 1.5)
  arc(R, ix, r, Math.PI / 2, -Math.PI + a)
  arc(R, ox, R, -Math.PI + a, Math.PI / 2)
  arc(1 - R, ix, r, Math.PI * 1.5, a)
  return [quad(pts)]
}

/** ICONSIAM's letters, one unit tall, each starting at x = 0, with their widths. Strokes overlap where they meet. */
function glyph(ch: string): { w: number; shapes: Shape[] } {
  const d = ST * 1.22
  switch (ch) {
    case 'I':
      return { w: ST, shapes: [rect(0, 0, ST, 1)] }
    case 'C':
      return { w: 0.88, shapes: [band(0.5, 0.5, 0.5, 0.5 - ST, 0.72, Math.PI * 2 - 0.72)] }
    case 'O': {
      const o = new Shape()
      o.absarc(0.5, 0.5, 0.5, 0, Math.PI * 2, false)
      const hole = new Path()
      hole.absarc(0.5, 0.5, 0.5 - ST, 0, Math.PI * 2, true)
      o.holes.push(hole)
      return { w: 1, shapes: [o] }
    }
    case 'N': {
      const w = 0.84
      return { w, shapes: [rect(0, 0, ST, 1), rect(w - ST, 0, ST, 1), quad([[0, 1], [d, 1], [w, 0], [w - d, 0]])] }
    }
    case 'S':
      return { w: 0.7, shapes: sGlyph(0.7) }
    case 'A': {
      const w = 0.94
      return {
        w,
        shapes: [
          quad([[0, 0], [d, 0], [w / 2 + d / 2, 1], [w / 2 - d / 2, 1]]),
          quad([[w - d, 0], [w, 0], [w / 2 + d / 2, 1], [w / 2 - d / 2, 1]]),
          rect(w * 0.2, 0.22, w * 0.6, ST * 0.85),
        ],
      }
    }
    case 'M': {
      const w = 1.04
      return {
        w,
        shapes: [
          rect(0, 0, ST, 1),
          rect(w - ST, 0, ST, 1),
          quad([[0, 1], [d, 1], [w / 2 + d / 2, 0.26], [w / 2 - d / 2, 0.26]]),
          quad([[w - d, 1], [w, 1], [w / 2 + d / 2, 0.26], [w / 2 - d / 2, 0.26]]),
        ],
      }
    }
  }
  throw new Error(`no glyph for ${ch}`)
}

/** The sign's letters, each a group whose origin is at the middle of its foot (so it pops up from the ledge). */
function buildLetters(bag: Bag): Group[] {
  const text = 'ICONSIAM'
  const { h } = ICON.sign
  const glyphs = [...text].map(glyph)
  const total = glyphs.reduce((s, g) => s + g.w, 0) + TRACK * (glyphs.length - 1)
  let x = -total / 2
  return glyphs.map((g) => {
    const geo = new ExtrudeGeometry(g.shapes, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 2, curveSegments: 18 })
    geo.translate(-g.w / 2, 0, 0)
    const letter = solid(merge([bake(geo, WHITE, { scale: [h, h, 1] })]), bag)
    letter.position.set((x + g.w / 2) * h, ICON.sign.y + LIFT, ICON.sign.z)
    x += g.w + TRACK
    return letter
  })
}

// ---------------------------------------------------------------- the building

/** A pointed arch (the crown's outline): wide at the foot, bulging a little, then curving in to a point. */
function arch(hw: number, h: number, y0 = 0) {
  const s = new Shape()
  s.moveTo(-hw, y0)
  s.bezierCurveTo(-hw * 1.1, y0 + h * 0.45, -hw * 0.38, y0 + h * 0.78, 0, y0 + h)
  s.bezierCurveTo(hw * 0.38, y0 + h * 0.78, hw * 1.1, y0 + h * 0.45, hw, y0)
  s.closePath()
  return s
}

/** The crown: a deep gold shell with a recessed silver face, its folds and the glass triangle. */
function crownParts(): BufferGeometry[] {
  const { y, z, h } = ICON.crown
  const hw = 2.7
  const depth = 2.2
  // The gold shell, open in front where the silver face sits back inside it.
  const shell = arch(hw, h)
  const hole = new Path()
  const ih = h - 0.75
  const ihw = hw - 0.5
  hole.moveTo(-ihw, 0.3)
  hole.bezierCurveTo(-ihw * 1.1, 0.3 + ih * 0.45, -ihw * 0.38, 0.3 + ih * 0.78, 0, 0.3 + ih)
  hole.bezierCurveTo(ihw * 0.38, 0.3 + ih * 0.78, ihw * 1.1, 0.3 + ih * 0.45, ihw, 0.3)
  hole.closePath()
  shell.holes.push(hole)
  const gold = bake(new ExtrudeGeometry(shell, { depth: 0.7, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 2, curveSegments: 20 }), PAL.gold, { at: [0, y, z + depth / 2 - 0.7] })
  const back = bake(new ExtrudeGeometry(arch(hw, h), { depth: depth - 0.7, bevelEnabled: false, curveSegments: 20 }), '#F2B230', { at: [0, y, z - depth / 2] })
  // The silver face inside: folded facets running up to the tip, the glass triangle in the middle.
  const fz = z + depth / 2 - 0.62
  const tri = (pts: [number, number][], c: string, dz: number) => P.prism(pts, 0.06, c, { at: [0, y, fz + dz] })
  const tip = 0.3 + ih
  return [
    gold,
    back,
    bake(new ExtrudeGeometry(arch(ihw + 0.05, ih + 0.05, 0.28), { depth: 0.1, bevelEnabled: false, curveSegments: 20 }), SILVER, { at: [0, y, fz - 0.12] }),
    tri([[-ihw, 0.3], [-ihw * 0.45, 0.3], [0, tip - 0.1]], '#F6F4FB', 0),
    tri([[ihw, 0.3], [ihw * 0.45, 0.3], [0, tip - 0.1]], '#CFC9E2', 0),
    tri([[-ihw * 0.45, 0.3], [ihw * 0.45, 0.3], [0, tip - 0.35]], WHITE, 0.03),
    tri([[-ihw * 0.32, 0.3], [ihw * 0.32, 0.3], [0, tip - 0.85]], '#8CC6EA', 0.07),
    // Its panes: a slim white frame down the middle and across.
    P.box(0.08, ih - 1.0, 0.08, WHITE, { at: [0, y + 0.3 + (ih - 1.0) / 2, fz + 0.12] }),
    ...[0.9, 1.8, 2.6].map((up) => P.box(ihw * 0.64 * (1 - up / (tip - 1.15)), 0.07, 0.08, WHITE, { at: [0, y + 0.3 + up, fz + 0.12] })),
    // A gold sill along the crown's foot.
    P.box(hw * 2 + 0.3, 0.22, depth + 0.2, PAL.gold, { at: [0, y + 0.08, z] }),
  ]
}

/** One folded glass tier: panels zig-zagging in and out across the front, a core behind, a white slab on top with
 *  little points along its edge, a planted terrace and gold horns at both ends. The glass comes apart from the rest
 *  (it takes no cast shadows: at the sun's low angle across the folds they only speckle). */
function tierParts(hw: number, y0: number, y1: number, front: number, peaks: string | null): { frame: BufferGeometry[]; glass: BufferGeometry[] } {
  const frame: BufferGeometry[] = []
  const glass: BufferGeometry[] = []
  const h = y1 - y0
  const n = Math.max(2, Math.round((hw * 2) / 1.45) & ~1)
  const pw = (hw * 2) / n
  const fold = 0.55
  const zAt = (i: number) => front - (i % 2 ? fold : 0)
  const sky = new Color(WHITE)
  for (let i = 0; i < n; i++) {
    const x0 = -hw + i * pw
    const z0 = zAt(i)
    const z1 = zAt(i + 1)
    const len = Math.hypot(pw, z1 - z0)
    const at = (y: number, out = 0): [number, number, number] => [x0 + pw / 2, y, (z0 + z1) / 2 + out]
    const rot: [number, number, number] = [0, Math.atan2(z0 - z1, pw), 0]
    // Glass that catches the sky: paler toward its top.
    const base = new Color(z1 < z0 ? GLASS_LIT : GLASS_SHADE)
    glass.push(tint(P.box(len, h, 0.05, WHITE, { at: at(y0 + h / 2), rot }), (_x, y) => base.clone().lerp(sky, 0.55 * ((y - y0) / h))))
    // A slim rail across at the top third, and the lights on behind a window here and there (on the sunny folds only:
    // in the shade a warm pane turns brown).
    glass.push(P.box(len, 0.05, 0.07, WHITE, { at: at(y0 + h * 0.66, 0.02), rot }))
    if (z1 < z0 && (i * 5 + Math.round(y0)) % 7 < 3) glass.push(P.box(len * 0.8, h * 0.54, 0.05, '#FFEFC2', { at: at(y0 + h * 0.34, 0.02), rot }))
  }
  for (let i = 0; i <= n; i++) glass.push(P.box(0.07, h, 0.07, i % 2 ? WHITE : '#FFE3A0', { at: [-hw + i * pw, y0 + h / 2, zAt(i) + 0.02] }))
  // The core behind the glass (so nothing shows through), back to the far side, with a floor line down its sides.
  const back = -20
  const deep = front - fold - 0.08 - back
  glass.push(P.box(hw * 2 - 0.1, h, deep, GLASS_CORE, { at: [0, y0 + h / 2, front - fold - 0.08 - deep / 2] }))
  for (let z = front - fold - 1.4; z > back; z -= 1.45) glass.push(P.box(hw * 2, h, 0.07, WHITE, { at: [0, y0 + h / 2, z] }))
  glass.push(P.box(hw * 2 - 0.02, 0.06, deep, WHITE, { at: [0, y0 + h * 0.66, front - fold - 0.08 - deep / 2] }))
  // The slab on top, reaching out a little, with a thin gold line under its edge.
  frame.push(P.box(hw * 2 + 0.5, 0.24, front + 0.45 - back, WHITE, { at: [0, y1 + 0.12, (front + 0.45 + back) / 2] }))
  frame.push(P.box(hw * 2 + 0.4, 0.06, 0.1, PAL.gold, { at: [0, y1 - 0.02, front + 0.38] }))
  if (peaks) {
    for (let i = 0; i <= n; i += 2) frame.push(P.prism([[-0.32, 0], [0.32, 0], [0, 0.34]], 0.1, peaks, { at: [-hw + i * pw, y1 + 0.22, front + 0.38] }))
    // The terrace's planting: low round greens in a white trough, a pink one now and then.
    frame.push(P.box(hw * 2 - 1.2, 0.2, 0.42, '#EFEAF6', { at: [0, y1 + 0.33, front - 0.02] }))
    for (let x = -hw + 1, i = 0; x <= hw - 1; x += 0.62, i++) frame.push(P.sphere(0.27, i % 6 === 3 ? PAL.pink : ['#7CC27A', '#8FCF85', '#6DB574'][i % 3], { at: [x, y1 + 0.5, front - 0.02], scale: [1.15, 0.8, 0.9] }, 8))
  }
  // Gold horns curling up at both ends, like the tips of a Thai roof.
  for (const s of [-1, 1]) frame.push(P.cone(0.11, 0.7, PAL.gold, { at: [s * (hw + 0.38), y1 + 0.42, front + 0.3], rot: [0, 0, -s * 0.55] }, 10))
  return { frame, glass }
}

/** What each shop has in its window, on a plinth `z` back from the glass, centered on x. */
const GOODS: ((x: number, z: number) => BufferGeometry[])[] = [
  // Dresses on their stands.
  (x, z) => [-1.1, 0, 1.1].flatMap((dx, i) => [
    P.cyl(0.03, 0.03, 0.8, WHITE, { at: [x + dx, 0.75, z] }, 6),
    P.cone(0.42, 0.95, [PAL.hotpink, PAL.lavenderDark, '#FF9A4D'][i], { at: [x + dx, 1.32, z] }, 14),
    P.sphere(0.2, [PAL.hotpink, PAL.lavenderDark, '#FF9A4D'][i], { at: [x + dx, 1.78, z], scale: [1, 1, 0.7] }, 10),
  ]),
  // Toys: a big teddy, blocks, a ball.
  (x, z) => [
    P.sphere(0.46, '#D9A06B', { at: [x, 0.95, z] }, 14), P.sphere(0.36, '#D9A06B', { at: [x, 1.62, z] }, 14), P.sphere(0.15, '#FFE9CF', { at: [x, 1.55, z + 0.3], scale: [1.1, 0.8, 0.7] }, 10),
    ...[-1, 1].flatMap((s) => [P.sphere(0.14, '#C58B57', { at: [x + s * 0.27, 1.93, z] }, 10), P.sphere(0.17, '#D9A06B', { at: [x + s * 0.44, 1.05, z + 0.14] }, 10), P.sphere(0.04, PAL.ink, { at: [x + s * 0.13, 1.7, z + 0.33] }, 6)]),
    P.rbox(0.44, 0.44, 0.44, 0.06, PAL.mint, { at: [x - 1.15, 0.66, z] }), P.rbox(0.44, 0.44, 0.44, 0.06, PAL.gold, { at: [x - 1.1, 1.1, z], rot: [0, 0.4, 0] }),
    P.sphere(0.34, PAL.hotpink, { at: [x + 1.15, 0.78, z] }, 14), P.torus(0.33, 0.05, WHITE, { at: [x + 1.15, 0.78, z], rot: [1.2, 0.3, 0] }),
  ],
  // A giant ice cream.
  (x, z) => [
    P.cone(0.42, 1.1, '#E2A869', { at: [x, 1.0, z], rot: [Math.PI, 0, 0] }, 14), P.sphere(0.45, PAL.pink, { at: [x, 1.66, z] }, 14), P.sphere(0.37, WHITE, { at: [x, 2.08, z] }, 14), P.sphere(0.12, '#F0445A', { at: [x, 2.5, z] }, 10),
    ...[-1.2, 1.2].flatMap((dx, i) => [P.cyl(0.24, 0.16, 0.5, WHITE, { at: [x + dx, 0.72, z] }, 12), P.sphere(0.28, [PAL.mint, PAL.butter][i], { at: [x + dx, 1.08, z] }, 12)]),
  ],
  // Bags on steps.
  (x, z) => [[-1.15, 0.3], [0, 0.75], [1.15, 0.3]].flatMap(([dx, up], i) => [
    P.box(0.9, up, 0.5, '#FFF6EA', { at: [x + dx, 0.45 + up / 2, z] }),
    P.rbox(0.66, 0.5, 0.26, 0.08, ['#FF9A4D', PAL.hotpink, '#5FBFA0'][i], { at: [x + dx, 0.72 + up, z] }), P.torus(0.19, 0.035, PAL.gold, { at: [x + dx, 0.96 + up, z] }, Math.PI),
  ]),
]

/** The ground floor: the tall glass hall in the middle (warm inside, an escalator, two trees), two shops either side,
 *  the big wooden roof on its columns. `panes`: the clear glass, drawn see-through. */
function groundParts(): { parts: BufferGeometry[]; panes: BufferGeometry[] } {
  const z = ICON.frontZ
  const out: BufferGeometry[] = []
  const panes: BufferGeometry[] = []
  const H = 3.4
  // The hall: an open frame of slim white mullions over a warm room (reads as glass with the lights on).
  out.push(P.box(10, H, 0.12, WARM, { at: [0, H / 2, z - 2.4] }))
  out.push(P.box(10, 0.04, 2.4, '#F4DEC0', { at: [0, 0.02, z - 1.2] }))
  for (let i = 0; i <= 10; i++) if (Math.abs(i - 5) > 1) out.push(P.box(0.06, H, 0.08, WHITE, { at: [-5 + i, H / 2, z] }))
  out.push(P.box(10, 0.08, 0.1, WHITE, { at: [0, 2.75, z] }))
  for (const x of [-3.7, 3.7]) out.push(P.cyl(0.28, 0.22, 0.4, WHITE, { at: [x, 0.2, z - 1.2] }, 12), P.cyl(0.07, 0.09, 1.3, '#B88760', { at: [x, 0.95, z - 1.2] }, 8), P.sphere(0.65, '#7AD69E', { at: [x, 1.95, z - 1.2], scale: [1, 0.85, 1] }, 12))
  // Inside: the upper floor's edge, the escalator up to it, and a cluster of round lamps.
  out.push(P.box(10, 0.16, 0.7, WHITE, { at: [0, 2.35, z - 2.0] }), P.box(10, 0.05, 0.06, PAL.gold, { at: [0, 2.75, z - 1.68] }))
  for (const s of [-1, 1]) out.push(P.box(3.0, 0.16, 0.5, s < 0 ? '#C9C3D8' : '#DAD5E6', { at: [s * 1.9, 1.2, z - 1.9], rot: [0, 0, -s * 0.82] }), P.box(3.0, 0.07, 0.56, PAL.hotpink, { at: [s * 1.9 , 1.5, z - 1.9], rot: [0, 0, -s * 0.82] }))
  for (const [x, y, r] of [[0, 2.5, 0.24], [-0.42, 2.75, 0.17], [0.42, 2.78, 0.17], [0.1, 3.05, 0.14]]) out.push(P.sphere(r, '#FFF3B8', { at: [x, y, z - 1.0] }, 12))
  // The way in: a gold frame round the two open doors, a pink mat out to the kerb.
  for (const s of [-1, 1]) {
    out.push(P.box(0.14, 2.75, 0.18, PAL.gold, { at: [s * 1.5, 1.375, z + 0.04] }), P.box(0.06, 2.6, 0.07, WHITE, { at: [s * 0.95, 1.35, z + 0.1] }))
    panes.push(P.box(0.55, 2.6, 0.03, WHITE, { at: [s * 1.22, 1.35, z + 0.1] }), P.box(3.4, H, 0.03, WHITE, { at: [s * 3.3, H / 2, z] }))
  }
  out.push(P.box(3.14, 0.16, 0.18, PAL.gold, { at: [0, 2.78, z + 0.04] }))
  // The shops either side, two each: a pastel room, its goods on a plinth, a striped awning over the glass.
  const rooms = ['#FFE0EC', '#DDF4EA', '#E3F1FF', '#FFF0CE']
  const stripes = [PAL.hotpink, '#5FC4A4', '#FF8FB8', PAL.lavenderDark]
  for (const [i, cx] of [-11, -7, 7, 11].entries()) {
    out.push(P.box(4, H, 0.12, rooms[i], { at: [cx, H / 2, z - 1.4] }))
    out.push(P.box(3.7, 0.45, 0.9, '#FFFFFF', { at: [cx, 0.22, z - 0.85] }), ...GOODS[i](cx, z - 0.85))
    for (const dx of [-2, 0, 2]) out.push(P.box(dx ? 0.16 : 0.05, H - 0.3, 0.1, WHITE, { at: [cx + dx, (H - 0.3) / 2 + 0.3, z - 0.3] }))
    out.push(P.box(4, 0.3, 0.3, '#EFEAF6', { at: [cx, 0.15, z - 0.3] }))
    panes.push(P.box(3.9, 2.4, 0.03, WHITE, { at: [cx, 1.5, z - 0.3] }))
    for (let k = 0; k < 8; k++) {
      const x = cx - 1.75 + k * 0.5
      const c = k % 2 ? WHITE : stripes[i]
      out.push(P.box(0.5, 0.06, 0.95, c, { at: [x, 2.86, z + 0.12], rot: [0.42, 0, 0] }), P.cyl(0.25, 0.25, 0.05, c, { at: [x, 2.67, z + 0.55], rot: [Math.PI / 2, 0, 0] }, 12))
    }
  }
  // The sides of the shops, back to the core.
  for (const s of [-1, 1]) out.push(P.box(0.2, H, 14, '#EFEAF6', { at: [s * 13, H / 2, z - 7.4] }))
  out.push(P.box(26, H, 0.2, '#EFEAF6', { at: [0, H / 2, z - 14] }))
  // The big wooden roof reaching out over the doors (white on top, planks underneath and along its edge), on four white
  // columns with gold collars, round lamps hanging under it.
  const roof = z + 1.0
  for (let i = 0; i < 6; i++) out.push(S.P.box(15, 0.4, 0.74, WOOD, { at: [0, H + 0.2, roof - 1.9 + i * 0.76] }))
  out.push(P.box(15.2, 0.14, 4.8, WHITE, { at: [0, H + 0.47, roof] }), P.box(15.24, 0.06, 0.06, PAL.gold, { at: [0, H + 0.38, roof + 2.38] }))
  for (const x of COLUMNS) out.push(
    P.cyl(0.17, 0.19, H, WHITE, { at: [x, H / 2, COLUMN_Z] }, 16), P.cyl(0.3, 0.32, 0.26, '#EFEAF6', { at: [x, 0.13, COLUMN_Z] }, 16),
    P.cyl(0.24, 0.18, 0.2, PAL.gold, { at: [x, H - 0.1, COLUMN_Z] }, 16),
  )
  for (let x = -5.4; x <= 5.5; x += 1.8) out.push(P.cyl(0.015, 0.015, 0.4, WHITE, { at: [x, H - 0.2, COLUMN_Z - 0.6] }, 5), P.sphere(0.17, '#FFF3B8', { at: [x, H - 0.48, COLUMN_Z - 0.6] }, 12))
  return { parts: out, panes }
}
/** The wooden roof's columns. */
const COLUMNS = [-7, -3.4, 3.4, 7]
const COLUMN_Z = ICON.frontZ + 2.9

export interface Iconsiam {
  root: Group
  /** I, C, O, N, S, I, A, M: pop them in one by one. */
  letters: Group[]
}

export function buildIconsiam(bag: Bag): Iconsiam {
  const root = new Group()
  const z = ICON.frontZ
  const { y: sy, z: sz, h: sh } = ICON.sign
  const tiers = [
    tierParts(13, 3.4, 5.6, z - 0.7, WHITE),
    tierParts(11.2, 5.84, 7.6, z - 1.4, WHITE),
    tierParts(9.2, 7.84, sy - 0.24, z - 2.1, null),
  ]
  const ground = groundParts()
  const glass = solid(merge(tiers.flatMap((t) => t.glass)), bag)
  glass.children[0].userData.receiveShadow = false
  root.add(glass)
  const clear = bag.add(new MeshBasicMaterial({ color: '#DDF3FF', transparent: true, opacity: 0.2, depthWrite: false }))
  root.add(new Mesh(bag.add(merge(ground.panes)), clear))
  root.add(S.solid(S.merge([
    ...ground.parts,
    ...tiers.flatMap((t) => t.frame),
    // The sign's level: a dark band (the letters show white against it), the ledge they stand on, the roof above it
    // with gold points along its edge and gold horns.
    P.box(14, sh + 0.7, 0.2, DARK, { at: [0, sy + (sh + 0.7) / 2 - 0.1, sz - 0.75] }),
    P.box(14, sh + 0.7, 12, GLASS_CORE, { at: [0, sy + (sh + 0.7) / 2 - 0.1, sz - 6.9] }),
    P.box(14, 0.07, 0.5, PAL.gold, { at: [0, sy + 0.035, sz - 0.4] }),
    P.box(14.6, 0.26, 12.6, WHITE, { at: [0, sy + sh + 0.72, sz - 5.9] }),
    ...Array.from({ length: 10 }, (_, i) => P.prism([[-0.34, 0], [0.34, 0], [0, 0.4]], 0.1, PAL.gold, { at: [-6.75 + i * 1.5, sy + sh + 0.85, sz + 0.3] })),
    ...[-1, 1].map((s) => P.cone(0.13, 0.85, PAL.gold, { at: [s * 7.6, sy + sh + 1.05, sz + 0.3], rot: [0, 0, -s * 0.6] }, 10)),
    ...crownParts(),
  ]), bag))
  // Warm little lights under the roof's edge and along the tiers.
  const dots: BufferGeometry[] = []
  for (let x = -7; x <= 7.01; x += 1) dots.push(P.sphere(0.07, PAL.butter, { at: [x, 3.36, z + 3.1] }, 6))
  for (const [hw, y, f] of [[12.6, 3.38, z - 0.25], [10.8, 5.6, z - 0.95], [8.8, 7.6, z - 1.65]] as const) for (let x = -hw; x <= hw + 0.01; x += 1.2) dots.push(P.sphere(0.06, '#FFF3B8', { at: [x, y, f] }, 6))
  root.add(solid(merge(dots), bag))
  const letters = buildLetters(bag)
  for (const l of letters) root.add(l)
  // What stands in the way at the front (the car stops short of it, the family hops out in front of the doors).
  const solids = bag.collisions
  solids.add(boxSolid('mall', 0, z - 7.4, 13.1, 7.4, 0, 12))
  solids.add(boxSolid('mall roof', 0, z + 1, 7.6, 2.4, 3.4, 4))
  for (const x of COLUMNS) solids.add(disc('column', x, COLUMN_Z, 0.32, 0, 3.4))
  return { root, letters }
}

// ---------------------------------------------------------------- the drop-off

const ASPHALT = '#B4AECB'
const PAVING = '#FFF7F0'
const PAINT = '#FFFFFF'
const KERB_RED = '#E8434F'

/** The road (near kerb at z -0.6, the car's lane at z 1.3), the plaza up to the glass, the river walk. */
export function buildDropOff(bag: Bag): Group {
  const root = new Group()
  const X0 = -84
  const X1 = 11
  const turn = { x: X1, z: 4.0, r: 4.4 }
  const far = 8.6
  // The road and the turning circle at its end by the river: flat.
  const asphalt = [
    P.box(X1 - X0, 0.1, far + 0.4, ASPHALT, { at: [(X0 + X1) / 2, -0.05, (far - 0.4) / 2] }),
    // (A hair above the river walk's paving, which runs in under it: level, the two flicker.)
    P.cyl(turn.r, turn.r, 0.1, ASPHALT, { at: [turn.x, -0.044, turn.z] }, 40),
  ]
  const ground: BufferGeometry[] = [
    // The island in the turning circle.
    P.cyl(1.5, 1.5, 0.2, '#8FD49A', { at: [turn.x + 0.6, 0.1, turn.z] }, 24),
    // The plaza in front of the glass, the river walk, the far pavement and the grass beyond.
    P.box(X1 + 4.2 - X0, 0.1, 9, PAVING, { at: [(X0 + X1 + 4.2) / 2, -0.04, -5.2] }),
    P.box(3.2, 0.1, 100, PAVING, { at: [RIVER.x - 1.9, -0.05, 5] }),
    P.box(X1 - X0, 0.1, 2.0, PAVING, { at: [(X0 + X1) / 2, -0.04, far + 1.2] }),
    S.P.box(X1 + 2.4 - X0, 0.1, 50, GRASS, { at: [(X0 + X1 + 2.4) / 2, -0.06, far + 27] }),
    // The way in: a pink mat with gold edges, from the doors to the kerb.
    P.box(3, 0.02, 4.1, '#FFC4DA', { at: [0, 0.015, -2.95] }),
    ...[-1, 1].map((s) => P.box(0.1, 0.024, 4.1, PAL.gold, { at: [s * 1.5, 0.016, -2.95] })),
  ]
  // The paving's joints: big square slabs, a rose stripe along the shops.
  for (let x = -60; x < X1 + 4; x += 1.5) ground.push(P.box(0.05, 0.012, 4.4, '#EBDDE6', { at: [x, 0.012, -3.0] }))
  for (const z of [-3.9, -2.4]) for (const [a, b] of [[-60, -1.6], [1.6, X1 + 4]]) ground.push(P.box(b - a, 0.012, 0.05, '#EBDDE6', { at: [(a + b) / 2, 0.012, z] }))
  ground.push(P.box(X1 + 60, 0.014, 0.35, '#F7CFDD', { at: [(X1 - 60) / 2, 0.012, -1.15] }))
  // Thai kerbs: painted blocks, red and white, but yellow and white along the drop-off where a car may stop.
  const kerb = (x: number, z: number, along: 'x' | 'z', i: number, drop: boolean) =>
    P.box(along === 'x' ? 1 : 0.4, 0.18, along === 'x' ? 0.4 : 1, i % 2 ? WHITE : drop ? PAL.gold : KERB_RED, { at: [x, 0.09, z] })
  for (let x = X0; x < X1; x++) ground.push(kerb(x + 0.5, -0.6, 'x', x, x >= -6 && x < 6), kerb(x + 0.5, far + 0.2, 'x', x, false))
  for (let i = 0; i < 26; i++) {
    // Round the turning circle's far side, and round its island.
    const a = -Math.PI / 2 + (i / 25) * Math.PI
    const r = turn.r + 0.2
    // (Neighbors overlap on the bend, so the white ones stand a centimeter proud all round.)
    const up = (i % 2) * 0.01
    ground.push(P.box(0.4 + up * 2, 0.18 + up, 0.62, i % 2 ? WHITE : KERB_RED, { at: [turn.x + Math.cos(a) * r, 0.09 + up / 2, turn.z + Math.sin(a) * r], rot: [0, -a, 0] }))
    const b = (i / 26) * Math.PI * 2
    ground.push(P.box(0.25 + up * 2, 0.24 + up, 0.42, i % 2 ? WHITE : KERB_RED, { at: [turn.x + 0.6 + Math.cos(b) * 1.55, 0.12 + up / 2, turn.z + Math.sin(b) * 1.55], rot: [0, -b, 0] }))
  }
  // Hedges in beds along the plaza, leafy with pink bougainvillea; the doors and the columns clear.
  const solids = bag.collisions
  const greens = ['#6DBE6C', '#7FCB78', '#5FB068']
  const hedge: Spot[] = []
  const pinks: Spot[] = []
  for (const [a, b] of [[-14, -8.2], [8.2, 11.4]]) {
    ground.push(P.rbox(b - a, 0.34, 1.3, 0.1, '#EFEAF6', { at: [(a + b) / 2, 0.17, -3.1] }))
    solids.add(boxSolid('hedge', (a + b) / 2, -3.1, (b - a) / 2, 0.65, 0, 1.1))
    for (let x = a + 0.55, i = 0; x < b - 0.3; x += 0.86, i++) {
      const spot: Spot = { at: [x, 0.22, -3.1 - (i % 2) * 0.12], s: [0.5, 0.48, 0.5], turn: i * 1.7, c: greens[i % 3] }
      hedge.push(spot)
      if (i % 2) pinks.push({ ...spot, s: [0.52, 0.5, 0.52], c: PAL.pink })
    }
  }
  // Round planters between the columns, either side of the doors.
  for (const x of [-5.2, 5.2]) {
    ground.push(P.cyl(0.62, 0.48, 0.5, WHITE, { at: [x, 0.25, -2.5] }, 20), P.torus(0.6, 0.05, PAL.gold, { at: [x, 0.48, -2.5], rot: [Math.PI / 2, 0, 0] }))
    solids.add(disc('planter', x, -2.5, 0.75, 0, 1.4))
    const spot: Spot = { at: [x, 0.36, -2.5], s: 0.54, turn: x, c: greens[1] }
    hedge.push(spot)
    pinks.push({ ...spot, s: 0.56, c: PAL.hotpink })
  }
  // The little park across the road: a low hedge along its edge with flowers in it, trees on the grass (low and well
  // apart: the camera looks over them), a winding path.
  for (let x = -40, i = 0; x < X1; x += 1.3, i++) {
    const spot: Spot = { at: [x, -0.1, far + 2.7], s: [0.62, 0.42, 0.5], turn: i * 2.3, c: greens[i % 3] }
    hedge.push(spot)
    if (i % 3 === 1) pinks.push({ ...spot, s: [0.64, 0.44, 0.52], c: i % 2 ? PAL.hotpink : PAL.pink })
  }
  for (let i = 0; i < 26; i++) ground.push(P.cyl(0.62, 0.62, 0.03, i % 2 ? PAVING : '#F7E6EA', { at: [-22 + i * 1.32, 0.0, far + 6.6 + Math.sin(i * 0.5) * 1.1], scale: [1, 1, 0.8] }, 12))
  for (const [x, z, k] of [[-9, 13.6, 0.8], [-3.6, 13.2, 0.6], [4.2, 13.4, 0.7], [9.6, 13.8, 0.85], [0.6, 18.4, 0.8], [6.8, 19.4, 0.7]]) {
    const spot: Spot = { at: [x, -0.1, z], s: k, turn: x * 3, c: greens[Math.abs(Math.round(x)) % 3] }
    hedge.push(spot)
    pinks.push({ ...spot, s: k * 1.03, c: k > 0.7 ? '#FFE08A' : PAL.hotpink })
  }
  const petals = blossoms()
  root.add(planted(bush(33), hedge, bag), planted(petals, pinks, bag, { shade: false }))
  // Palms along the river and the plaza, one on the turning circle's island.
  const palms = [[13.4, -2.8, 0.8], [turn.x + 0.6, turn.z, 0.66], [14.2, 9.6, 0.7], [14.4, -12, 0.84], [14.4, -22, 0.8], [14.4, -32, 0.86]]
  root.add(planted(areca(), palms.map(([x, z, s], i): Spot => ({ at: [x, 0, z], s, turn: i * 1.7, c: ['#7CC36A', '#6DB763', '#8ACB72'][i % 3] })), bag))
  // A round bed at each palm's foot.
  root.add(planted(crown([{ at: [0, 0.1, 0], r: 0.62, s: [1, 0.55, 1] }], LEAF_STYLES.bush, { seed: 4 }), palms.map(([x, z], i): Spot => ({ at: [x, 0.1, z], s: 1, turn: i, c: greens[i % 3] })), bag, { shade: false }))
  for (const [x, z] of palms) solids.add(disc('palm', x, z, 0.6, 0, 5))
  // Street lamps on the plaza: a white pole, an arm over the road, a warm lamp.
  for (const x of [-52, -42, -32, -22, -9.4, 9.4]) {
    const z = -1.1
    solids.add(disc('lamp', x, z, 0.2, 0, 4.4))
    ground.push(
      P.cyl(0.07, 0.1, 4.4, WHITE, { at: [x, 2.2, z] }, 10),
      P.cyl(0.16, 0.2, 0.25, '#D8D2E6', { at: [x, 0.12, z] }, 10),
      P.box(0.07, 0.07, 0.9, WHITE, { at: [x, 4.35, z + 0.42] }),
      P.rbox(0.28, 0.16, 0.42, 0.05, PAL.butter, { at: [x, 4.26, z + 0.86] }),
    )
  }
  // The railing along the river walk.
  const rail = RIVER.x - 0.3
  for (let z = RIVER.far; z < 30; z += 1.6) ground.push(P.box(0.07, 0.8, 0.07, WHITE, { at: [rail, 0.4, z] }))
  for (const y of [0.45, 0.82]) ground.push(P.box(0.08, 0.06, 30 - RIVER.far, y > 0.6 ? PAL.gold : WHITE, { at: [rail, y, (30 + RIVER.far) / 2] }))
  solids.add(boxSolid('river rail', rail, (30 + RIVER.far) / 2, 0.1, (30 - RIVER.far) / 2, 0, 0.9))
  root.add(S.solid(S.merge(ground), bag))

  // The paint: edge lines, the drop-off bay's short dashes, the lane line, the zebra crossing with its
  // stop line, and arrows pointing the way the cars go.
  const y = 0.006
  const paint: BufferGeometry[] = [
    ...asphalt,
    P.box(X1 - X0, 0.01, 0.12, PAINT, { at: [(X0 + X1) / 2, y, -0.2] }),
    P.box(X1 - X0, 0.01, 0.12, PAINT, { at: [(X0 + X1) / 2, y, far - 0.2] }),
  ]
  for (let x = X0; x < X1 - 1; x += 2) paint.push(P.box(1, 0.01, 0.12, PAINT, { at: [x + 0.5, y, 2.75] }))
  for (let x = X0; x < X1 - 3; x += 6) paint.push(P.box(3, 0.01, 0.12, PAINT, { at: [x + 1.5, y, 5.65] }))
  const zebra = 8.2
  for (let z = -0.05; z < far - 0.3; z += 0.9) paint.push(P.box(2.4, 0.012, 0.46, PAINT, { at: [zebra, y + 0.001, z + 0.23] }))
  paint.push(P.box(0.3, 0.01, far - 0.2, PAINT, { at: [zebra - 1.8, y, (far - 0.4) / 2] }))
  const arrow: [number, number][] = [[-1.1, -0.12], [0.3, -0.12], [0.3, -0.38], [1.1, 0], [0.3, 0.38], [0.3, 0.12], [-1.1, 0.12]]
  for (const [x, z] of [[-10, 1.3], [-15, 4.2], [-15, 7.1]]) paint.push(P.prism(arrow, 0.01, PAINT, { at: [x, y + 0.002, z], rot: [-Math.PI / 2, 0, 0] }))
  root.add(solid(merge(paint), bag))
  return root
}
