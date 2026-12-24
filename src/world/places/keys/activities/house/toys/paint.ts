// Painting her house: three walls (the big room, over her bed, and the bath house's front). Pots of paint stand in front
// of each one; a pot loads the roller, and the roller follows her finger, laying down wide wet strokes that blend with
// what's under them. A quick tap prints a heart instead. Every stroke stays, saved as a small picture per wall.
import { DataTexture, Group, LinearFilter, Mesh, MeshToonMaterial, PlaneGeometry, RGBAFormat, SRGBColorSpace, Vector3, type Object3D } from 'three'
import { damp, onDevice } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { toonGradient } from '../../../../../engine3d/toon'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { FLOOR, WALL_IDS, WALLS, type WallId } from '../layout'
import { houseSfx as sfx } from '../sounds'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
/** Her paints. The last two come in parcels. */
export const PAINTS = [
  { id: 'pink', hex: '#FF7FB4' }, { id: 'lavender', hex: '#B79CF6' }, { id: 'sky', hex: '#74C4FA' }, { id: 'sunny', hex: '#FFD64F' }, { id: 'cream', hex: '#FFF6EA' },
  { id: 'mint', hex: '#62D9B4' }, { id: 'coral', hex: '#FF9166' },
]
/** Paints she has from the start, and the parcels that bring one more each. */
export const PAINT_PARCELS = [1, 5]
export const paintsAt = (parcels: number) => PAINTS.length - 2 + PAINT_PARCELS.filter((n) => parcels >= n).length

/** Points of the wall per meter. */
const RES = 40
const BARE = { room: [255, 236, 214], bed: [255, 240, 224], front: [255, 206, 223] } as const
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
/** The boards: this many meters each, a thin shadow line under every one. */
const BOARD = 0.205

class Wall {
  readonly w: number
  readonly h: number
  readonly mesh: Mesh
  readonly pots = new Group()
  /** Her paint, before the boards' shadow lines. */
  private px: Float32Array
  private out: Uint8Array
  private tex: DataTexture
  /** How much of it has any paint (0..1). */
  covered = 0
  private wet: Uint8Array

  constructor(readonly id: WallId, host: Host) {
    const d = WALLS[id]
    this.w = Math.round(d.w * RES)
    this.h = Math.round(d.h * RES)
    this.px = new Float32Array(this.w * this.h * 3)
    this.wet = new Uint8Array(this.w * this.h)
    this.out = new Uint8Array(this.w * this.h * 4)
    const { bag } = host
    this.tex = bag.add(new DataTexture(this.out, this.w, this.h, RGBAFormat))
    this.tex.colorSpace = SRGBColorSpace
    this.tex.magFilter = this.tex.minFilter = LinearFilter
    this.mesh = new Mesh(bag.add(new PlaneGeometry(d.w, d.h)), bag.add(new MeshToonMaterial({ map: this.tex, gradientMap: toonGradient() })))
    this.mesh.position.set(d.x, d.y + d.h / 2, d.z)
    this.mesh.userData.pick = `paint:${id}`
    host.scene.add(this.mesh, this.pots)
    this.bare()
    this.load(host.saved.paint[id])
  }
  private bare() {
    for (let i = 0; i < this.w * this.h; i++) this.px.set(BARE[this.id], i * 3)
    this.wet.fill(0)
    this.show(0, 0, this.w, this.h)
  }
  /** Saved paint back on the wall. A picture that won't open leaves it bare. */
  load(url: string) {
    if (!url) return
    if (url === 'demo') return this.demo()
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas')
      c.width = this.w
      c.height = this.h
      const g = c.getContext('2d')
      if (!g) return
      g.drawImage(img, 0, 0, this.w, this.h)
      const d = g.getImageData(0, 0, this.w, this.h).data
      for (let i = 0; i < this.w * this.h; i++) {
        if (d[i * 4 + 3] < 128) continue
        this.px.set([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]], i * 3)
        this.wet[i] = 1
      }
      this.count()
      this.show(0, 0, this.w, this.h)
    }
    img.src = url
  }
  /** A link's ready-painted wall: wide stripes and a few hearts. */
  private demo() {
    const c = PAINTS.map((p) => rgb(p.hex))
    for (let i = 0; i < 5; i++) this.roll(0.04, (i + 0.5) / 5, 0.62 + 0.09 * (i % 3), (i + 0.5) / 5 + 0.03, c[[1, 2, 0, 3, 5][i]])
    for (const [u, v, i] of [[0.86, 0.7, 0], [0.82, 0.28, 2], [0.94, 0.45, 3]]) this.heart(u, v, c[i])
    this.count()
  }
  /** A picture of her paint (bare boards see-through). */
  picture() {
    const c = document.createElement('canvas')
    c.width = this.w
    c.height = this.h
    const g = c.getContext('2d')
    if (!g) return ''
    const d = g.createImageData(this.w, this.h)
    for (let i = 0; i < this.w * this.h; i++) if (this.wet[i]) d.data.set([this.px[i * 3], this.px[i * 3 + 1], this.px[i * 3 + 2], 255], i * 4)
    g.putImageData(d, 0, 0)
    return c.toDataURL('image/png')
  }
  private count() {
    let n = 0
    for (const w of this.wet) n += w
    this.covered = n / this.wet.length
  }
  /** Lays `k` of a color on one point. Two colors meet brighter than a plain average, so mixes never go muddy. */
  private dab(x: number, y: number, c: number[], k: number) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return
    const i = y * this.w + x
    const j = i * 3
    if (!this.wet[i]) k = Math.max(k, 0.9)
    const m = [0, 1, 2].map((n) => this.px[j + n] + (c[n] - this.px[j + n]) * k)
    const mid = (m[0] + m[1] + m[2]) / 3
    const want = Math.max(Math.max(...c) - Math.min(...c), 1)
    const have = Math.max(Math.max(...m) - Math.min(...m), 8)
    const lift = Math.min(1.12, 1 + 0.12 * Math.max(0, 1 - have / want))
    for (let n = 0; n < 3; n++) this.px[j + n] = Math.min(255, Math.max(0, mid + (m[n] - mid) * lift))
    this.wet[i] = 1
  }
  /** The roller from one point to the next (0..1 across and up): `half` its half width in meters. */
  roll(u0: number, v0: number, u1: number, v1: number, c: number[]) {
    const [ax, ay, bx, by] = [u0 * this.w, v0 * this.h, u1 * this.w, v1 * this.h]
    const hw = 0.17 * RES
    const hh = 0.11 * RES
    const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2))
    let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9]
    for (let s = 1; s <= steps; s++) {
      const x = ax + ((bx - ax) * s) / steps
      const y = ay + ((by - ay) * s) / steps
      for (let j = Math.floor(y - hh); j <= y + hh; j++)
        for (let i = Math.floor(x - hw); i <= x + hw; i++) {
          const edge = Math.min(1, (hw - Math.abs(i - x)) / 2.5)
          if (edge > 0) this.dab(i, j, c, 0.34 * edge)
        }
      x0 = Math.min(x0, x - hw)
      x1 = Math.max(x1, x + hw)
      y0 = Math.min(y0, y - hh)
      y1 = Math.max(y1, y + hh)
    }
    this.show(x0 - 1, y0 - 1, x1 + 2, y1 + 2)
  }
  /** A heart, printed. */
  heart(u: number, v: number, c: number[]) {
    const [cx, cy] = [u * this.w, v * this.h]
    const r = 0.17 * RES
    for (let j = Math.floor(-r * 1.3); j <= r * 1.3; j++)
      for (let i = Math.floor(-r * 1.3); i <= r * 1.3; i++) {
        const [x, y] = [(i / r) * 1.15, (j / r) * 1.15 + 0.12]
        if ((x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0) this.dab(Math.round(cx + i), Math.round(cy + j), c, 1)
      }
    this.show(cx - r * 1.4, cy - r * 1.4, cx + r * 1.4, cy + r * 1.4)
  }
  /** Draws a box of it, with the boards' shadow lines on top. */
  private show(x0: number, y0: number, x1: number, y1: number) {
    const board = BOARD * RES
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, y1); y++) {
      const s = y % board
      const k = s < 1 ? 0.86 : s > board - 1.2 ? 1.03 : 1
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, x1); x++) {
        const i = y * this.w + x
        for (let n = 0; n < 3; n++) this.out[i * 4 + n] = Math.min(255, this.px[i * 3 + n] * k)
        this.out[i * 4 + 3] = 255
      }
    }
    this.tex.needsUpdate = true
  }
  /** Where a ray meets it (0..1 across and up), however far outside. */
  at(o: Vector3, d: Vector3): [number, number] {
    const def = WALLS[this.id]
    const t = (def.z - o.z) / d.z
    return [(o.x + d.x * t - def.x) / def.w + 0.5, (o.y + d.y * t - def.y) / def.h]
  }
  save() {
    this.count()
    return this.picture()
  }
}

export class Paint implements Toy {
  readonly id = 'paint'
  readonly anchors = WALL_IDS.map((w) => ({ id: `paint:${w}`, label: w === 'front' ? 'Paint the front of the house' : w === 'bed' ? 'Paint over the bed' : 'Paint the wall', kind: 'thing' as const }))
  readonly roots: Object3D[] = []
  private walls: Wall[]
  private wall: Wall
  /** The front of the house is painted from the porch. */
  get outside() {
    return this.wall.id === 'front'
  }
  private color = 0
  private roller = new Group()
  private paintOn!: Mesh[]
  private at = new Vector3()
  private last: [number, number] | null = null
  private downAt: { x: number; y: number; t: number; pot: number } | null = null
  private sound = 0
  private strokes = 0
  private potN = 0

  constructor(private h: Host) {
    this.walls = WALL_IDS.map((id) => new Wall(id, h))
    this.wall = this.walls[0]
    this.roots.push(...this.walls.map((w) => w.mesh))
    // The roller: a fat sleeve on a pink handle. Its sleeve takes the paint's color.
    this.paintOn = PAINTS.map((p) => {
      const m = solid(P.cyl(0.075, 0.075, 0.34, p.hex, { rot: [0, 0, Math.PI / 2] }, 20), h.bag).children[0] as Mesh
      m.visible = false
      this.roller.add(m)
      return m
    })
    this.roller.add(solid(merge([P.cyl(0.03, 0.03, 0.42, '#FFFDF8', { rot: [0, 0, Math.PI / 2] }, 12), P.capsule(0.016, 0.2, '#C3C7CD', { at: [0.21, -0.09, 0.03] }), P.capsule(0.016, 0.2, '#C3C7CD', { at: [0.1, -0.19, 0.03], rot: [0, 0, Math.PI / 2] }), P.capsule(0.034, 0.24, '#FF8FB8', { at: [0, -0.34, 0.03] })]), h.bag))
    this.roller.visible = false
    h.scene.add(this.roller)
    this.stock()
  }

  /** The pots on their plank in front of each wall. */
  stock() {
    const n = paintsAt(this.h.saved.parcels)
    if (n === this.potN) return
    this.potN = n
    for (const w of this.walls) {
      w.pots.clear()
      const d = WALLS[w.id]
      for (let i = 0; i < n; i++) {
        const p = PAINTS[i]
        const g = solid(merge([P.cyl(0.13, 0.115, 0.2, '#F3F0F8', { at: [0, 0.1, 0] }, 22), P.cyl(0.132, 0.126, 0.07, p.hex, { at: [0, 0.1, 0] }, 22), P.cyl(0.118, 0.118, 0.02, p.hex, { at: [0, 0.2, 0] }, 22), P.torus(0.128, 0.014, '#FFFDF8', { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0] }), P.capsule(0.017, 0.05, p.hex, { at: [0.05, 0.15, 0.115] })]), this.h.bag)
        g.position.copy(this.potAt(w, i, n))
        if (w.id === 'bed') g.scale.setScalar(0.72)
        g.userData.pick = `paint:${w.id}`
        w.pots.add(g)
      }
      if (w.id !== 'bed') w.pots.add(solid(P.rbox(d.w - 0.06, 0.05, 0.3, 0.02, '#F2D2B2', { at: [d.x, FLOOR + 0.03, d.z + 0.2] }), this.h.bag))
      else w.pots.add(solid(P.rbox(d.w, 0.05, 0.2, 0.02, '#FFFDF8', { at: [d.x, d.y - 0.06, d.z + 0.08] }), this.h.bag))
    }
  }
  private potAt(w: Wall, i: number, n: number) {
    const d = WALLS[w.id]
    const x = d.x + ((i + 0.5) / n - 0.5) * (d.w - 0.1)
    return w.id === 'bed' ? V(x, d.y - 0.035, d.z + 0.09) : V(x, FLOOR + 0.055, d.z + 0.2)
  }

  /** Starts at this wall (a link, or the wall she tapped). */
  pick(w: WallId) {
    this.wall = this.walls.find((x) => x.id === w)!
  }
  get link() {
    return { which: this.wall.id }
  }
  stand(which?: string) {
    return { floor: 'house' as const, at: WALLS[(which as WallId) ?? this.wall.id].stand }
  }
  open() {
    const { h } = this
    const s = WALLS[this.wall.id].stand
    h.her.faceToward(WALLS[this.wall.id].x, WALLS[this.wall.id].z)
    if (Math.hypot(h.her.position.x - s[0], h.her.position.z - s[1]) > 0.5) h.walkTo('house', s, () => h.her.faceToward(WALLS[this.wall.id].x, -9))
    this.roller.visible = true
    this.load(this.color)
    const d = WALLS[this.wall.id]
    this.at.set(d.x, d.y + d.h * 0.45, d.z + 0.1)
    this.roller.position.copy(this.at)
    h.once(L.house.paint.open)
    this.strokes = 0
  }
  close() {
    this.finish()
    this.h.her.lookAway()
    this.roller.visible = false
  }
  private load(i: number) {
    this.color = i
    this.paintOn.forEach((m, n) => (m.visible = n === i))
  }

  shot(): Shot {
    const d = WALLS[this.wall.id]
    const low = this.wall.id === 'bed' ? d.y - 0.2 : FLOOR
    const top = d.y + d.h
    return { center: V(d.x + (this.wall.id === 'room' ? 0.2 : -0.2), (low + top) / 2, d.z), half: V(d.w / 2 + 0.3, (top - low) / 2 + 0.08, 0.1), yaw: 0, pitch: 3, minDist: 2.5 }
  }
  anchorAt(id: string) {
    const w = this.walls.find((x) => `paint:${x.id}` === id)!
    if (this.h.using || this.h.floor !== 'house') return null
    const d = WALLS[w.id]
    return { at: V(d.x + (0), d.y + d.h * 0.6, d.z), r: 0.42, prio: 1 }
  }
  tap(id: string | null) {
    const { h } = this
    if (h.using === 'paint') return true
    const w = id?.startsWith('paint:') ? (id.slice(6) as WallId) : null
    if (!w) return false
    this.pick(w)
    return h.walkTo('house', WALLS[w].stand, () => h.use('paint'))
  }

  down(x: number, y: number) {
    const w = this.wall
    let pot = -1
    let best = 60
    for (let i = 0; i < this.potN; i++) {
      const s = this.h.onScreen(this.potAt(w, i, this.potN).add(V(0, 0.1, 0)))
      const d = s ? Math.hypot(s.x - x, s.y - y) : 1e9
      if (d < best) [pot, best] = [i, d]
    }
    const uv = this.uv(x, y)
    // On the wall it's always the wall, even right above a pot.
    if (uv[1] > 0.01 && w.id !== 'bed') pot = -1
    this.downAt = { x, y, t: this.h.time, pot }
    if (pot >= 0) {
      this.load(pot)
      const p = this.potAt(w, pot, this.potN)
      this.at.set(p.x, p.y + 0.3, p.z + 0.1)
      sfx.dip(pot)
      this.h.sparkle.burst(p.x, p.y + 0.25, p.z + 0.1, 8, 0.7, 1.2, 0.04)
      this.last = null
      return
    }
    this.last = uv
    this.follow(uv)
  }
  private uv(x: number, y: number) {
    const r = this.h.ray(x, y)
    return this.wall.at(r.origin, r.direction)
  }
  private follow([u, v]: [number, number]) {
    const d = WALLS[this.wall.id]
    this.at.set(d.x + (Math.min(1.03, Math.max(-0.03, u)) - 0.5) * d.w, d.y + Math.min(1.03, Math.max(-0.02, v)) * d.h, d.z + 0.1)
  }
  move(x: number, y: number) {
    const from = this.downAt
    if (!from) return
    const uv = this.uv(x, y)
    if (from.pot >= 0) {
      // Straight from the pot up onto the wall: it paints from there.
      if (uv[1] < 0.02) return
      from.pot = -1
      this.last = uv
    }
    if (Math.hypot(x - from.x, y - from.y) < 9 && this.h.time - from.t < 0.3) return
    this.follow(uv)
    if (this.last) this.wall.roll(...this.last, ...uv, rgb(PAINTS[this.color].hex))
    this.last = uv
    this.strokes++
    if (this.h.time - this.sound > 0.11) {
      this.sound = this.h.time
      sfx.roll()
    }
  }
  up() {
    const from = this.downAt
    this.downAt = null
    if (!from || from.pot >= 0) return
    if (this.strokes === 0 || (this.last && this.h.time - from.t < 0.3)) {
      const [u, v] = this.uv(from.x, from.y)
      if (u > 0 && u < 1 && v > 0 && v < 1) {
        this.wall.heart(u, v, rgb(PAINTS[this.color].hex))
        sfx.print()
        this.h.sparkle.burst(this.at.x, this.at.y, this.at.z + 0.05, 10, 0.8, 1, 0.045)
      }
    }
    this.last = null
    this.finish()
  }
  /** A stroke is over: it's saved, and she hears about hearts once the wall is well on its way. */
  private finish() {
    if (!this.h.using && !this.strokes) return
    const url = this.wall.save()
    if (url === this.h.saved.paint[this.wall.id]) return
    this.h.keep({ paint: { ...this.h.saved.paint, [this.wall.id]: url } })
    if (this.wall.covered > 0.3) this.h.once(L.house.paint.print)
  }

  hintAt() {
    const p = this.potAt(this.wall, 1, this.potN)
    return p.add(V(0, 0.1, 0.1))
  }
  update(dt: number) {
    if (!this.roller.visible) return
    this.roller.position.lerp(this.at, damp(dt, 24))
    // Rolling: the sleeve turns with how far it has gone up and down.
    this.paintOn[this.color].rotation.x = this.roller.position.y * -12
    this.h.her.lookAt(this.roller.position.x, this.roller.position.y, this.roller.position.z)
  }
  qa() {
    return { wall: this.wall.id, color: PAINTS[this.color].id, covered: Object.fromEntries(this.walls.map((w) => [w.id, +w.covered.toFixed(2)])), pots: this.potN, device: onDevice('touch', 'mouse') }
  }
}
