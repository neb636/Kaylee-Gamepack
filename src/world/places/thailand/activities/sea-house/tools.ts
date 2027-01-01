// The tools and materials of the sea house's jobs, made like the real ones: a paint roller on its bent wire frame, flat
// brushes with a steel collar, tins with a rim, a wire handle and paint run down the side, a claw hammer, nails, and a
// kitchen sponge with a scouring pad. The tool floating by each job is the same one she then holds.
// Steel, wet paint and glass catch the light (`gloss`); wood has its grain (kit.ts).
import { CatmullRomCurve3, Color, CylinderGeometry, Group, LatheGeometry, Mesh, MeshPhongMaterial, SphereGeometry, TubeGeometry, Vector2, Vector3, type BufferGeometry, type ColorRepresentation } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import type { PartOpts } from '../../../../engine3d/geo'
import { PAL, toon } from '../../../../engine3d/toon'
import { K, RAINBOW, WOOD } from './kit'

const { P, bake, merge, solid } = K
type G = BufferGeometry
const STEEL = '#C3CAD6'
const STEEL_DARK = '#8D95A6'
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

let shiny: MeshPhongMaterial | null = null
/** Merged parts that shine: steel, wet paint, glass, glazed plastic. */
export function gloss(parts: G[], bag: Bag): Group {
  const g = solid(merge(parts), bag)
  ;(g.children[0] as Mesh).material = shiny ??= new MeshPhongMaterial({ vertexColors: true, color: new Color(1.3, 1.3, 1.3), shininess: 60, specular: '#9A9AA4' })
  return g
}
/** A shape turned on a lathe round y: [radius, height] up its side. */
const lathe = (pts: [number, number][], c: ColorRepresentation, o?: PartOpts, seg = 24): G => bake(new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), seg), c, o)
/** A bent wire through these points. */
const wire = (pts: [number, number, number][], r: number, c: ColorRepresentation, o?: PartOpts): G =>
  bake(new TubeGeometry(new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'catmullrom', 0.2), pts.length * 6, r, 8), c, o)

// ---------------------------------------------------------------- the roller

export interface Roller {
  root: Group
  /** The part that turns (round its own x). */
  drum: Group
  /** Loads it with a color. */
  wet(color: string): void
}
/** The paint roller: its sleeve along x at the middle, the handle hanging below. `color`: what it's loaded with. */
export function paintRoller(bag: Bag, color: string): Roller {
  const root = new Group()
  // The sleeve: a deep, slightly lumpy nap, softer at its ends.
  const nap = new CylinderGeometry(0.13, 0.13, 0.58, 40, 26)
  const p = nap.attributes.position
  const r = rng(17)
  const lumps = Array.from({ length: 27 * 40 }, () => r())
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
    const d = Math.hypot(x, z)
    if (d < 0.1) continue
    const row = Math.round((y / 0.58 + 0.5) * 26)
    const turn = Math.round(((Math.atan2(z, x) / (Math.PI * 2) + 1) % 1) * 40) % 40
    const end = Math.max(0, Math.abs(y) - 0.255) / 0.035
    const k = (0.13 + (lumps[row * 40 + turn] - 0.5) * 0.009 - end * end * 0.016) / d
    p.setXYZ(i, x * k, y, z * k)
  }
  nap.computeVertexNormals()
  nap.rotateZ(Math.PI / 2)
  const sleeve = new Mesh(bag.add(nap), toon())
  const drum = new Group()
  drum.add(sleeve, gloss([-1, 1].flatMap((s) => [P.cyl(0.092, 0.092, 0.02, '#EDEFF5', { at: [s * 0.293, 0, 0], rot: [0, 0, Math.PI / 2] }, 22), P.cyl(0.03, 0.03, 0.04, STEEL_DARK, { at: [s * 0.3, 0, 0], rot: [0, 0, Math.PI / 2] }, 12), ...[0, 1, 2].map((i) => P.box(0.024, 0.15, 0.016, '#C9CDDA', { at: [s * 0.294, 0, 0], rot: [(i * Math.PI) / 3, 0, 0] }))]), bag))
  const frame = wire([[0.24, 0, 0], [0.36, 0, 0.004], [0.4, -0.03, 0.01], [0.4, -0.1, 0.02], [0.4, -0.2, 0.03], [0.37, -0.235, 0.035], [0.25, -0.25, 0.04], [0.05, -0.265, 0.045], [0.005, -0.295, 0.05], [0, -0.36, 0.055], [0, -0.44, 0.062]], 0.017, STEEL)
  // The handle: a steel collar, a waisted grip and a round end.
  const tilt: PartOpts = { at: [0, -0.4, 0.056], rot: [Math.PI - 0.12, 0, 0] }
  root.add(
    drum,
    gloss([frame, lathe([[0.024, 0], [0.036, 0.004], [0.036, 0.05], [0.03, 0.056]], STEEL, tilt, 18), lathe([[0.034, 0.05], [0.052, 0.062], [0.056, 0.1], [0.045, 0.17], [0.047, 0.25], [0.057, 0.36], [0.055, 0.43], [0.036, 0.468], [0, 0.474]], PAL.hotpink, tilt, 22), ...[0.13, 0.155, 0.18].map((y) => P.torus(0.047, 0.004, '#D93C80', { at: [0, -0.4 - y, 0.056 + y * 0.12], rot: [Math.PI / 2 - 0.12, 0, 0] }))], bag),
  )
  const wet = (c: string) => (sleeve.material = toon(c === 'rainbow' ? '#FFB6DA' : c))
  wet(color)
  return { root, drum, wet }
}

// ---------------------------------------------------------------- the brush

/** A flat paint brush standing on the tips of its bristles (its face toward +z), 0.78 m tall like everything here. */
export function paintBrush(bag: Bag, handle: string, wet: string | null, seed = 3): Group {
  const g = new Group()
  const r = rng(seed)
  const hair: G[] = [P.box(0.25, 0.17, 0.055, '#A97B4E', { at: [0, 0.16, 0] })]
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 17; i++) {
      const u = i / 16 - 0.5
      const h = 0.22 + r() * 0.03 - Math.abs(u) * 0.03
      const at = [u * 0.27, 0.25 - h / 2, (j - 1) * 0.026] as [number, number, number]
      const rot = [(j - 1) * 0.06, 0, u * 0.12] as [number, number, number]
      hair.push(P.cyl(0.012, 0.007, h, ['#D8AE78', '#C6975F', '#E6C493'][Math.floor(r() * 3)], { at, rot }, 5))
      if (wet) hair.push(P.cyl(0.0135, 0.009, h * 0.5, wet, { at: [at[0], 0.25 - h * 0.76, at[2]], rot }, 5))
    }
  g.add(solid(merge(hair), bag))
  g.add(gloss([P.rbox(0.3, 0.12, 0.1, 0.018, STEEL, { at: [0, 0.295, 0] }), ...[0.258, 0.332].map((y) => P.rbox(0.308, 0.014, 0.108, 0.006, '#DDE2EA', { at: [0, y, 0] })), ...[-0.09, 0.09].map((x) => P.sphere(0.011, STEEL_DARK, { at: [x, 0.295, 0.05], scale: [1, 1, 0.5] }, 8)), lathe([[0.145, 0], [0.135, 0.03], [0.075, 0.09], [0.05, 0.15], [0.052, 0.24], [0.066, 0.34], [0.058, 0.4], [0.03, 0.43], [0, 0.435]], handle, { at: [0, 0.35, 0], scale: [1, 1, 0.5] }, 26), P.cyl(0.02, 0.02, 0.075, '#4A3A5E', { at: [0, 0.72, 0], rot: [Math.PI / 2, 0, 0] }, 12)], bag))
  return g
}

// ---------------------------------------------------------------- the tins

/** An open tin of paint, 0.48 m across and 0.38 tall. `n`: which one (each has run down its side its own way). */
export function paintTin(bag: Bag, color: string, n: number): Group {
  const g = new Group()
  const r = rng(31 + n * 7)
  const c = color === 'rainbow' ? RAINBOW[0] : color
  const runs = color === 'rainbow' ? RAINBOW : [c]
  // Steel, thin at the lip, with its paint a little way down.
  const parts: G[] = [
    lathe([[0, 0.004], [0.205, 0.004], [0.226, 0], [0.23, 0.012], [0.222, 0.026], [0.222, 0.338], [0.232, 0.348], [0.238, 0.362], [0.23, 0.376], [0.212, 0.374], [0.204, 0.36], [0.204, 0.28]], STEEL, {}, 32),
    // The paper label, a stripe of the color on it.
    P.cyl(0.2245, 0.2245, 0.25, '#FBF8F2', { at: [0, 0.18, 0] }, 32),
    P.cyl(0.2262, 0.2262, 0.13, c, { at: [0, 0.18, 0] }, 32),
    ...(color === 'rainbow' ? RAINBOW.map((q, i) => P.cyl(0.2275, 0.2275, 0.022, q, { at: [0, 0.234 - i * 0.0215, 0] }, 32)) : []),
  ]
  // (Each rainbow ring lies clear of the last, and all of it under the lip, or they flicker.)
  if (color === 'rainbow') RAINBOW.forEach((q, i) => parts.push(P.cyl(0.205 * (1 - i * 0.16), 0.205 * (1 - i * 0.16), 0.02, q, { at: [0, 0.31 + i * 0.006, 0] }, 28)))
  else parts.push(P.cyl(0.205, 0.205, 0.02, c, { at: [0, 0.32, 0] }, 28))
  // Paint over the lip and down the side.
  for (let i = 0; i < 4; i++) {
    const a = -0.75 + i * 0.5 + (r() - 0.5) * 0.3
    const len = 0.05 + r() * 0.13
    const q = runs[i % runs.length]
    const [s, k] = [Math.sin(a), Math.cos(a)]
    parts.push(P.capsule(0.014 + r() * 0.007, len, q, { at: [s * 0.23, 0.362 - len / 2, k * 0.23], scale: [1, 1, 0.8] }), P.sphere(0.022, q, { at: [s * 0.231, 0.36 - len, k * 0.231], scale: [1, 1.25, 0.8] }, 10), P.sphere(0.036, q, { at: [s * 0.222, 0.373, k * 0.222], scale: [1.2, 0.4, 0.9], rot: [0, a, 0] }, 10))
  }
  // The wire handle, folded down at the back, on its two ears.
  const arc = Array.from({ length: 11 }, (_, i): [number, number, number] => {
    const a = (i / 10) * Math.PI
    return [Math.cos(a) * 0.248, 0.29 - Math.sin(a) * 0.12, -Math.sin(a) * 0.255]
  })
  parts.push(wire(arc, 0.008, STEEL_DARK), ...[-1, 1].map((s) => P.cyl(0.026, 0.026, 0.02, STEEL_DARK, { at: [s * 0.238, 0.29, 0], rot: [0, 0, Math.PI / 2] }, 12)))
  g.add(gloss(parts, bag))
  return g
}

// ---------------------------------------------------------------- the hammer and its nails

/** The claw hammer: the end of its handle at the origin, its head at y = 0.8 with the face toward -x. */
export function hammer(bag: Bag): Group {
  const g = new Group()
  g.add(solid(merge([lathe([[0, 0], [0.05, 0.005], [0.06, 0.04], [0.05, 0.16], [0.042, 0.34], [0.045, 0.56], [0.038, 0.74], [0.036, 0.875]], WOOD.pale, { scale: [1, 1, 0.8] }, 20), P.cyl(0.03, 0.03, 0.012, WOOD.dark, { at: [0, 0.88, 0], scale: [1, 1, 0.5] }, 10)]), bag))
  const claw = (s: number) =>
    wire([[0.03, 0.81, s * 0.022], [0.1, 0.822, s * 0.028], [0.17, 0.81, s * 0.036], [0.225, 0.775, s * 0.044], [0.262, 0.72, s * 0.05]], 0.03, STEEL, { scale: [1, 1, 0.9] })
  g.add(
    gloss(
      [
        // A grip dipped in pink, the way a toolbox keeps its own.
        lathe([[0.0, -0.004], [0.053, 0.0], [0.064, 0.04], [0.054, 0.16], [0.0475, 0.29], [0.043, 0.3]], PAL.hotpink, { scale: [1, 1, 0.84] }, 20),
        P.rbox(0.12, 0.13, 0.115, 0.03, STEEL, { at: [0, 0.8, 0] }),
        // The neck and the face, turned toward -x.
        lathe([[0.05, 0], [0.042, 0.03], [0.046, 0.075], [0.074, 0.105], [0.078, 0.112], [0.078, 0.155], [0.068, 0.168], [0, 0.17]], STEEL, { at: [-0.05, 0.8, 0], rot: [0, 0, Math.PI / 2] }, 24),
        P.cyl(0.069, 0.069, 0.004, '#E9EDF3', { at: [-0.221, 0.8, 0], rot: [0, 0, Math.PI / 2] }, 24),
        claw(-1),
        claw(1),
      ],
      bag,
    ),
  )
  g.scale.setScalar(1.12)
  return g
}
/** A steel nail with a wide flat head, its head just over y = 0. */
export const nail = (bag: Bag): Group => gloss([P.cyl(0.028, 0.026, 0.24, STEEL_DARK, { at: [0, -0.1, 0] }, 10), P.cone(0.026, 0.07, STEEL_DARK, { at: [0, -0.255, 0], rot: [Math.PI, 0, 0] }, 10), lathe([[0, 0], [0.096, 0], [0.108, 0.012], [0.108, 0.034], [0.096, 0.046], [0, 0.05]], STEEL, {}, 24), P.torus(0.07, 0.004, STEEL_DARK, { at: [0, 0.049, 0], rot: [Math.PI / 2, 0, 0] })], bag)

// ---------------------------------------------------------------- the sponge

/** A kitchen sponge, 0.48 m wide, its scouring pad toward the glass (-z), its holes toward her, suds along the bottom. */
export function sponge(bag: Bag): Group {
  const r = rng(77)
  const parts: G[] = [P.rbox(0.48, 0.31, 0.19, 0.035, '#FFD95C', { at: [0, 0, 0.03] }), P.rbox(0.485, 0.315, 0.05, 0.018, '#4FA878', { at: [0, 0, -0.088] })]
  const hole = (x: number, y: number, z: number, scale: [number, number, number], s: number) => parts.push(P.sphere(s, r() < 0.5 ? '#E0AC33' : '#EDBD45', { at: [x, y, z], scale }, 8))
  for (let i = 0; i < 54; i++) hole((r() - 0.5) * 0.42, (r() - 0.5) * 0.25, 0.1245, [1 + r() * 0.5, 0.8, 0.14], 0.007 + r() ** 2 * 0.019)
  for (let i = 0; i < 22; i++) hole((r() - 0.5) * 0.42, 0.1545, -0.03 + r() * 0.13, [1.2, 0.14, 1], 0.007 + r() * 0.011)
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) hole(s * 0.2395, (r() - 0.5) * 0.24, -0.03 + r() * 0.13, [0.14, 1, 1], 0.007 + r() * 0.011)
  // The scouring pad's rough weave.
  for (let i = 0; i < 26; i++) parts.push(P.sphere(0.01 + r() * 0.008, i % 2 ? '#3F9067' : '#63BA8B', { at: [(r() - 0.5) * 0.46, 0.156, -0.108 + r() * 0.04], scale: [1.6, 0.4, 1] }, 6))
  const g = new Group()
  g.add(solid(merge(parts), bag))
  g.add(gloss(Array.from({ length: 13 }, (_, i) => P.sphere(0.022 + r() * 0.034, i % 3 ? '#FFFFFF' : '#E6F8FF', { at: [-0.22 + i * 0.037, -0.155 + (r() - 0.5) * 0.03, 0.07 + (r() - 0.5) * 0.1] }, 12)), bag))
  return g
}

// ---------------------------------------------------------------- the light bulb

/** A pear-shaped bulb hanging from y = 0 down, about 0.3 m tall (plain, for a material of its own). */
export const bulbGlass = (seg = 16) => new LatheGeometry(([[0.0, -0.17], [0.05, -0.162], [0.093, -0.13], [0.112, -0.08], [0.108, -0.03], [0.085, 0.02], [0.058, 0.06], [0.048, 0.095]] as const).map(([x, y]) => new Vector2(x, y)), seg)
/** Its screw cap in a dark socket, over the glass. */
export const bulbCap = (): G[] => [P.cyl(0.05, 0.05, 0.05, STEEL, { at: [0, 0.108, 0] }, 12), ...[0.095, 0.112, 0.129].map((y) => P.torus(0.05, 0.007, STEEL_DARK, { at: [0, y, 0], rot: [Math.PI / 2 + 0.12, 0, 0] })), P.cyl(0.04, 0.062, 0.075, '#4F4659', { at: [0, 0.165, 0] }, 12)]
/** The one that floats by the porch: glowing glass, its filament and its cap. */
export function bigBulb(bag: Bag): Group {
  const g = new Group()
  g.add(gloss([bake(bulbGlass(26), '#FFE08A'), ...bulbCap()], bag))
  const heart = new Mesh(bag.add(new SphereGeometry(0.05, 12, 8)), toon('#FFF8DC'))
  heart.position.set(0, -0.07, 0.07)
  g.add(heart)
  g.scale.setScalar(2.4)
  return g
}
