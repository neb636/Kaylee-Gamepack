// What the gates give her, fitted to the modelled Kaylee's measured shape like her wardrobe's own things (thailand/
// characters/closet): the red Santa dress or the ice-blue snow gown, a Santa hat or antlers with holly, snowflake
// wings or a starry cape. They ride on her rig's own groups, over her saved look, and pop on with a bounce.
import { Group, LatheGeometry, DoubleSide, Mesh, MeshToonMaterial, SphereGeometry, Vector2, type BufferGeometry } from 'three'
import { clamp } from '../../../../../sdk'
import type { Bag } from '../../../../engine3d/dispose'
import { bake, merge, P, solid } from '../../../../engine3d/geo'
import { toonGradient } from '../../../../engine3d/toon'
import type { Avatar } from '../../../thailand/characters/avatar'
import { group, onArm, onTunic, shell, sleeve, ZC } from '../../../thailand/characters/model-wear'
import { withItem, SLOTS, ITEMS } from '../../../thailand/characters/style'
import type { WearId } from './course'
import { C, star } from './props'

type Parts = BufferGeometry[]
/** How far her arms swing forward in their own frame (kaylee-model.ts ARM_TILT). */
const ARM_TILT = 2
const SLOT: Record<WearId, 'outfit' | 'head' | 'back'> = { r: 'outfit', s: 'outfit', h: 'head', a: 'head', w: 'back', c: 'back' }
export const slotOf = (id: WearId) => SLOT[id]

const ringOf = (y: number, rx: number, rz: number, r: number, n: number, c: string): Parts =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    return P.sphere(r, c, { at: [Math.sin(a) * rx, y, ZC + Math.cos(a) * rz], scale: [1.15, 1, 1.15] }, 9)
  })

/** A six-armed snowflake, flat on z. */
export function flake(r: number, c: string, thick = 0.12): Parts {
  const out: Parts = [P.sphere(r * 0.16, c, { scale: [1, 1, 0.5] }, 10)]
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    out.push(P.capsule(r * thick * 0.5, r * 0.85, c, { at: [Math.sin(a) * r * 0.5, Math.cos(a) * r * 0.5, 0], rot: [0, 0, -a] }))
    for (const s of [-1, 1]) out.push(P.capsule(r * thick * 0.42, r * 0.24, c, { at: [Math.sin(a) * r * 0.7 + Math.sin(a + s * 0.9) * r * 0.13, Math.cos(a) * r * 0.7 + Math.cos(a + s * 0.9) * r * 0.13, 0], rot: [0, 0, -(a + s * 0.9)] }))
  }
  return out
}

function dress(id: 'r' | 's', bag: Bag) {
  const red = id === 'r'
  const [cloth, trim, band] = red ? [C.red, '#FFFFFF', C.ink] : ['#8FD4FF', '#FFFFFF', '#E9F6FF']
  const hem = red ? 0.13 : 0.02
  const rings: [number, number, number][] = red
    ? [[hem, 0, 0], [hem, 0.265, 0.245], [0.18, 0.228, 0.208], [0.24, 0.176, 0.158], [0.29, 0.15, 0.134]]
    : [[hem, 0, 0], [hem, 0.29, 0.27], [0.09, 0.27, 0.25], [0.17, 0.225, 0.205], [0.23, 0.178, 0.16], [0.28, 0.152, 0.137]]
  const body: Parts = [shell([...rings, [0.32, 0.132, 0.119], [0.4, 0.122, 0.1], [0.45, 0.116, 0.077], [0.468, 0.074, 0.049], [0.474, 0, 0]], cloth)]
  const plain: Parts = []
  body.push(...ringOf(hem + 0.02, red ? 0.258 : 0.284, red ? 0.238 : 0.264, 0.036, 24, trim), ...ringOf(0.452, 0.098, 0.068, 0.026, 14, trim))
  body.push(P.torus(0.15, 0.016, band, { at: [0, 0.295, ZC], rot: [Math.PI / 2, 0, 0], scale: [1, 0.9, 1.3] }))
  if (red) {
    plain.push(P.rbox(0.06, 0.05, 0.016, 0.008, C.gold, { at: [0, 0.295, onTunic(0, 0.295) + 0.024] }), P.rbox(0.032, 0.024, 0.02, 0.005, C.ink, { at: [0, 0.295, onTunic(0, 0.295) + 0.025] }))
    for (const y of [0.41, 0.365]) body.push(P.sphere(0.02, trim, { at: [0, y, onTunic(0, y) + 0.008] }, 10))
    for (const s of [-1, 1]) body.push(P.sphere(0.052, C.green, { at: [s * 0.055, 0.3, ZC - 0.145], rot: [0, 0, s * 0.35], scale: [1.25, 0.72, 0.5] }, 12))
  } else {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2
      for (const g of flake(0.045, '#FFFFFF', 0.2)) {
        g.rotateX(-0.42)
        g.translate(0, 0.125, 0.262)
        g.rotateY(a)
        g.translate(0, 0, ZC - 0.018)
        plain.push(g)
      }
    }
    for (const g of flake(0.04, '#FFFFFF', 0.22)) plain.push(g.translate(0, 0.39, onTunic(0, 0.39) + 0.014))
  }
  const arms = ([-1, 1] as const).map((s) => {
    const cuff = red ? [P.torus(0.047, 0.02, trim, { at: [s * 0.085, -0.08, 0], rot: [Math.PI / 2, 0, 0], order: 'XYZ' })] : [P.sphere(0.062, cloth, { at: [s * 0.022, -0.012, 0], scale: [1, 0.9, 1] }, 16)]
    return onArm(group([sleeve(s, cloth), ...cuff], [], bag), s, ARM_TILT)!
  })
  return { body: group(body, plain, bag)!, arms }
}

/** A Santa hat tipped behind her horn, its pompom hanging at the side. */
function santaHat(bag: Bag) {
  const main: Parts = [bake(new SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), C.red, { at: [0, 0.32, -0.05], rot: [-0.1, 0, 0], scale: [0.285, 0.19, 0.3] })]
  const n = 22
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    main.push(P.sphere(0.052, '#FFFFFF', { at: [Math.sin(a) * 0.292, 0.32 + Math.cos(a) * 0.035, -0.05 + Math.cos(a) * 0.305], scale: [1.1, 1, 1.1] }, 10))
  }
  // It flops over to her left: a tail of red that thins toward the pompom.
  const pts: [number, number, number, number][] = [[0.06, 0.46, -0.12, 0.13], [0.15, 0.47, -0.15, 0.11], [0.24, 0.43, -0.17, 0.09], [0.31, 0.36, -0.18, 0.07], [0.35, 0.29, -0.18, 0.055]]
  for (const [x, y, z, r] of pts) main.push(P.sphere(r, C.red, { at: [x, y, z] }, 16))
  main.push(P.sphere(0.075, '#FFFFFF', { at: [0.37, 0.2, -0.18] }, 14))
  return solid(merge(main), bag)
}
function antlers(bag: Bag) {
  const main: Parts = [P.torus(0.305, 0.016, C.red, { at: [0, 0.17, -0.07], rot: [0, 0, 0.32] }, Math.PI - 0.64)]
  for (const s of [-1, 1]) {
    const c = '#C98A5E'
    const [x, y, z] = [s * 0.13, 0.45, -0.09]
    main.push(
      P.capsule(0.027, 0.17, c, { at: [x + s * 0.045, y + 0.08, z], rot: [0, 0, -s * 0.42] }), P.capsule(0.023, 0.1, c, { at: [x + s * 0.125, y + 0.12, z], rot: [0, 0, -s * 1.1] }),
      P.capsule(0.021, 0.08, c, { at: [x + s * 0.035, y + 0.17, z], rot: [0, 0, s * 0.35] }), P.capsule(0.021, 0.07, c, { at: [x + s * 0.17, y + 0.185, z], rot: [0, 0, -s * 0.1] }),
      P.sphere(0.05, C.green, { at: [x, y - 0.0, z + 0.05], scale: [1.5, 0.6, 0.5], rot: [0, 0, s * 0.6] }, 10), P.sphere(0.05, C.green, { at: [x - s * 0.02, y + 0.01, z + 0.05], scale: [1.5, 0.6, 0.5], rot: [0, 0, -s * 0.5] }, 10),
      ...[0, 1, 2].map((i) => P.sphere(0.021, C.red, { at: [x + (i - 1) * 0.026, y + (i % 2) * 0.026, z + 0.085] }, 10)),
    )
  }
  return solid(merge(main), bag)
}
/** Two big snowflakes of ice and the feathers of frost behind them. */
function wings(bag: Bag) {
  const main: Parts = []
  for (const s of [-1, 1]) for (const [x, y, r, tip] of [[0.36, 0.52, 0.27, 0.5], [0.3, 0.2, 0.18, -0.4]] as const) {
    for (const g of [P.sphere(r * 0.92, '#6FBCFF', { scale: [1.12, 0.8, 0.05] }, 20), ...flake(r * 0.98, '#FFFFFF', 0.13), ...Array.from({ length: 6 }, (_, i) => P.sphere(r * 0.085, i % 2 ? '#FFB8DC' : '#C9B8FF', { at: [Math.cos(i * 1.05 + 0.5) * r * 0.62, Math.sin(i * 1.05 + 0.5) * r * 0.5, 0], scale: [1, 1, 1.3] }, 8))]) {
      g.rotateZ(s * tip)
      g.rotateY(-s * 0.35)
      g.translate(s * x, y, -0.2)
      main.push(g)
    }
  }
  return solid(merge(main), bag)
}
function cape(bag: Bag) {
  const g = new Group()
  const geo = new LatheGeometry([[0.36, -0.42], [0.35, -0.3], [0.29, -0.1], [0.2, 0.06], [0.12, 0.13]].map(([x, y]) => new Vector2(x, y)), 26, Math.PI * 0.55, Math.PI * 0.9)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const fold = 1 + 0.07 * Math.sin(Math.atan2(pos.getX(i), pos.getZ(i)) * 11) * (0.3 - pos.getY(i))
    pos.setXYZ(i, pos.getX(i) * fold, pos.getY(i), pos.getZ(i) * fold)
  }
  geo.computeVertexNormals()
  g.add(new Mesh(bag.add(geo), bag.add(new MeshToonMaterial({ color: '#8A4FD8', side: DoubleSide, gradientMap: toonGradient() }))))
  const bits: Parts = []
  for (let i = 0; i < 15; i++) {
    const a = Math.PI * (0.62 + 0.76 * ((i * 0.381966) % 1))
    const k = (i + 0.5) / 15
    const [r, y] = [0.24 + 0.14 * k, 0.03 - 0.4 * k]
    const p = P.prism(star(i % 3 ? 0.026 : 0.042), 0.012, C.gold, {})
    p.rotateY(a)
    p.translate(Math.sin(a) * r, y, Math.cos(a) * r)
    bits.push(p)
  }
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI * (0.55 + 0.9 * (i / 16))
    bits.push(P.sphere(0.045, '#FFFFFF', { at: [Math.sin(a) * 0.37, -0.42, Math.cos(a) * 0.37] }, 9))
    bits.push(P.sphere(0.034, '#FFFFFF', { at: [Math.sin(a) * 0.125, 0.13, Math.cos(a) * 0.125] }, 9))
  }
  g.add(solid(merge(bits), bag, false))
  const holder = new Group()
  g.position.set(0, 0.36, 0.03)
  holder.add(g)
  return holder
}

export class Costume {
  private on: Partial<Record<'outfit' | 'head' | 'back', { id: WearId; groups: Group[]; t: number }>> = {}
  constructor(private her: Avatar, private bag: Bag, wear: string) {
    for (const id of wear) if (id in SLOT) this.put(id as WearId, false)
  }
  get code() {
    return (['outfit', 'head', 'back'] as const).map((s) => this.on[s]?.id ?? '').join('')
  }
  /** Puts one thing on (over what her own look had there); `pop`: it springs out of nothing. */
  put(id: WearId, pop = true) {
    const slot = SLOT[id]
    this.on[slot]?.groups.forEach((g) => g.removeFromParent())
    let look = this.her.myLook
    for (const item of ITEMS) if (item.slot === slot && SLOTS.includes(slot)) look = withItem(look, item.id, false)
    this.her.setLook(look)
    const { rig } = this.her
    const groups: Group[] = []
    if (id === 'r' || id === 's') {
      const d = dress(id, this.bag)
      rig.body.add(d.body)
      rig.armL.add(d.arms[0])
      rig.armR.add(d.arms[1])
      groups.push(d.body, ...d.arms)
    } else {
      const g = id === 'h' ? santaHat(this.bag) : id === 'a' ? antlers(this.bag) : id === 'w' ? wings(this.bag) : cape(this.bag)
      ;(slot === 'head' ? rig.head : rig.body).add(g)
      groups.push(g)
    }
    this.on[slot] = { id, groups, t: pop ? 0 : 1 }
    if (pop) groups.forEach((g) => g.scale.setScalar(0.01))
  }
  update(dt: number, t: number, run: number) {
    for (const w of Object.values(this.on)) {
      if (!w) continue
      if (w.t < 1) {
        w.t = clamp(w.t + dt / 0.7)
        const k = 1 - Math.exp(-5.5 * w.t) * Math.cos(w.t * 13)
        w.groups.forEach((g) => g.scale.setScalar(w.t >= 1 ? 1 : Math.max(0.01, k)))
      }
      if (w.id === 'w') w.groups[0].scale.x = Math.max(0.01, w.groups[0].scale.y) * (1 - 0.13 * (0.5 + 0.5 * Math.sin(t * (6 + run * 8))))
      if (w.id === 'c') w.groups[0].children[0].rotation.x = 0.12 + run * (0.42 + 0.09 * Math.sin(t * 9)) + 0.02 * Math.sin(t * 2)
    }
  }
}
/** One of them on its own, for the middle of its arch. */
export function showpiece(id: WearId, bag: Bag): Group {
  const g = new Group()
  const inner = id === 'r' || id === 's' ? (() => { const d = dress(id, bag); return d.body })() : id === 'h' ? santaHat(bag) : id === 'a' ? antlers(bag) : id === 'w' ? wings(bag) : cape(bag)
  const [y, k] = { r: [0.3, 2.5], s: [0.26, 2.3], h: [0.36, 2], a: [0.42, 2.1], w: [0.36, 1.6], c: [0.2, 1.9] }[id]
  inner.position.y -= y
  const face = new Group()
  face.add(inner)
  // (The cape is all back: turn it to show its stars.)
  face.rotation.y = id === 'c' ? Math.PI : 0
  g.add(face)
  g.scale.setScalar(k)
  return g
}
