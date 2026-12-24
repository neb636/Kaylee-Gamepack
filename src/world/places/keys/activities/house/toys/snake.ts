// Noodle's body: a corn snake as one soft tube that follows a line of points, drawn new every frame, with lumps that
// slide along it (the eggs she has swallowed), rainbow bands she earns, and a head with a mouth that opens and a tongue.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DataTexture, Group, LinearFilter, Mesh, MeshToonMaterial, RGBAFormat, SRGBColorSpace, Vector3, Color } from 'three'
import { toyEyes } from '../../../../../engine3d/characters/toyEyes'
import { Blink, setLids } from '../../../../../engine3d/characters/blink'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, sculpt, solid } from '../../../../../engine3d/geo'
import { toonGradient } from '../../../../../engine3d/toon'
import { clamp, smoothstep } from '../../../../../../sdk/math'

const RINGS = 88
const SIDES = 12
const W = 512
const H = 48
const PINK = '#FFA6C6'
const SPOT = '#F0588F'
const BELLY = '#FFF0E4'
/** The bands she earns, one each new day, from the tail up. */
export const BANDS = ['#FFD35E', '#8FE3C8', '#A9D6FF', '#CDBBFF', '#FF9C6E', '#FFF6FB']

/** An egg on its way down: where it is (0 head .. 1 tail) and how fat it still is. */
export interface Bump {
  at: number
  size: number
}

export class Snake {
  readonly root = new Group()
  readonly head = new Group()
  /** 0 shut .. 1 wide open. */
  gape = 0
  /** Her tongue out: counts down. */
  tongueT = 0
  private jaw: Group
  private tongue: Group
  private eyes: Group
  private blink = new Blink()
  private geo = new BufferGeometry()
  private pos = new Float32Array((RINGS + 1) * (SIDES + 1) * 3)
  private nrm = new Float32Array((RINGS + 1) * (SIDES + 1) * 3)
  private tex: DataTexture
  private pix = new Uint8Array(W * H * 4)
  private bands = -1
  private curve = new CatmullRomCurve3([new Vector3(), new Vector3(0, 0, 1)], false, 'centripetal')
  private a = new Vector3()
  private n = new Vector3()
  private b = new Vector3()
  private tan = new Vector3()

  constructor(bag: Bag, name: string) {
    const uv = new Float32Array((RINGS + 1) * (SIDES + 1) * 2)
    const idx: number[] = []
    for (let i = 0; i <= RINGS; i++) for (let j = 0; j <= SIDES; j++) uv.set([i / RINGS, j / SIDES], (i * (SIDES + 1) + j) * 2)
    for (let i = 0; i < RINGS; i++) for (let j = 0; j < SIDES; j++) {
      const p = i * (SIDES + 1) + j, q = p + 1, r = p + SIDES + 1, s = r + 1
      idx.push(p, q, r, q, s, r)
    }
    this.geo.setAttribute('position', new BufferAttribute(this.pos, 3))
    this.geo.setAttribute('normal', new BufferAttribute(this.nrm, 3))
    this.geo.setAttribute('uv', new BufferAttribute(uv, 2))
    this.geo.setIndex(idx)
    bag.add(this.geo)
    this.tex = bag.add(new DataTexture(this.pix, W, H, RGBAFormat))
    this.tex.colorSpace = SRGBColorSpace
    this.tex.magFilter = this.tex.minFilter = LinearFilter
    const body = new Mesh(this.geo, bag.add(new MeshToonMaterial({ map: this.tex, gradientMap: toonGradient() })))
    body.frustumCulled = false
    body.userData.pick = name
    this.root.add(body, this.head)

    // The head faces +z: a rounded wedge, a cream chin on a hinge, two nostrils, rosy cheeks.
    const top = solid(merge([
      sculpt(PINK, 26, (p) => { const f = p.z; p.set(p.x * (0.098 - 0.026 * Math.max(0, f)), p.y * (p.y > 0 ? 0.082 - 0.02 * Math.max(0, f) : 0.028), f * 0.125) }),
    ]), bag)
    this.head.add(top)
    this.eyes = toyEyes(this.head, bag, 'noodle', { R: 0.1, x: 0.046, y: 0.03, size: 0.036, yaw: 0.35 })
    const marks = solid(merge([
      ...[-1, 1].map((s) => P.sphere(0.006, '#C9447A', { at: [s * 0.022, 0.021, 0.117] }, 8)),
      ...[-1, 1].map((s) => P.sphere(0.018, '#FF7FAE', { at: [s * 0.072, 0.002, 0.058], scale: [0.5, 0.75, 1], rot: [0, s * 0.5, 0] }, 12)),
      P.sphere(0.03, SPOT, { at: [0, 0.074, -0.03], scale: [1.1, 0.32, 1.5] }, 14),
    ]), bag, false)
    this.head.add(marks)
    this.jaw = new Group()
    this.jaw.position.set(0, -0.008, -0.05)
    this.jaw.add(solid(merge([
      sculpt(BELLY, 22, (p) => p.set(p.x * 0.088 * (1 - 0.2 * Math.max(0, p.z)), p.y * (p.y < 0 ? 0.05 : 0.008), 0.05 + p.z * 0.115)),
      sculpt('#F2789F', 16, (p) => p.set(p.x * 0.068, 0.009 + p.y * 0.006, 0.055 + p.z * 0.092)),
    ]), bag))
    this.head.add(this.jaw)
    this.tongue = new Group()
    this.tongue.add(solid(merge([P.box(0.014, 0.006, 0.1, '#E8386F', { at: [0, 0, 0.05] }), ...[-1, 1].map((s) => P.box(0.009, 0.006, 0.045, '#E8386F', { at: [s * 0.011, 0, 0.116], rot: [0, s * 0.45, 0] }))]), bag, false))
    this.tongue.position.set(0, 0.004, 0.1)
    this.tongue.scale.z = 0.01
    this.head.add(this.tongue)
    this.head.traverse((o) => (o.userData.pick ??= name))
    this.paint(0)
  }

  /** Her skin: pink, hot pink saddles down the back, a cream belly, and `n` rainbow bands from the tail up. */
  paint(n: number) {
    if (n === this.bands) return
    this.bands = n
    const c = [PINK, SPOT, BELLY, ...BANDS].map((h) => { const k = new Color(h).convertLinearToSRGB(); return [k.r * 255, k.g * 255, k.b * 255] })
    for (let x = 0; x < W; x++) {
      const u = x / W
      for (let y = 0; y < H; y++) {
        // v 0 and 1 meet under her belly; 0.5 is her back.
        const back = Math.abs(y / H - 0.5) * 2
        const along = (u * 21) % 1
        let k = back > 0.74 ? 2 : ((along - 0.5) / 0.33) ** 2 + (back / 0.4) ** 2 < 1 ? 1 : 0
        const band = Math.floor((1 - u) * 21)
        if (back <= 0.74 && band >= 1 && band % 2 === 1 && (band - 1) / 2 < n) k = 3 + (((band - 1) / 2) % BANDS.length)
        this.pix.set([...c[k], 255], (y * W + x) * 4)
      }
    }
    this.tex.needsUpdate = true
  }

  /** Lays her along `pts` (head first, world space), `fat` meters at her thickest, with her head turned to `look`. `round`:
   *  she's wrapped round something standing there, her back outward (`k` 0..1), so her pale belly never shows. */
  lay(pts: Vector3[], fat: number, bumps: Bump[], look: Vector3, dt: number, round?: { at: Vector3; k: number }) {
    this.curve.points = pts
    this.curve.updateArcLengths()
    const n0 = this.n.set(0, 1, 0)
    for (let i = 0; i <= RINGS; i++) {
      const u = i / RINGS
      this.curve.getPointAt(u, this.a)
      this.curve.getTangentAt(u, this.tan)
      // Carry the same "up" down her body, so the skin never twists.
      if (round && round.k > 0) n0.lerp(this.b.set(this.a.x - round.at.x, 0.12, this.a.z - round.at.z).normalize(), round.k * 0.7)
      n0.addScaledVector(this.tan, -n0.dot(this.tan)).normalize()
      if (!Number.isFinite(n0.x) || n0.lengthSq() < 0.5) n0.set(0, 0, 1)
      this.b.crossVectors(this.tan, n0)
      let r = fat * (0.74 + 0.26 * smoothstep(0, 0.2, u)) * (1 - 0.93 * smoothstep(0.62, 1, u) ** 1.2)
      for (const e of bumps) r += fat * 1.15 * e.size * Math.exp(-(((u - e.at) / 0.042) ** 2))
      for (let j = 0; j <= SIDES; j++) {
        const t = (j / SIDES) * Math.PI * 2 + Math.PI
        const cx = Math.cos(t), sx = Math.sin(t)
        const at = (i * (SIDES + 1) + j) * 3
        const nx = n0.x * cx + this.b.x * sx, ny = n0.y * cx + this.b.y * sx, nz = n0.z * cx + this.b.z * sx
        this.nrm[at] = nx
        this.nrm[at + 1] = ny
        this.nrm[at + 2] = nz
        this.pos[at] = this.a.x + nx * r
        this.pos[at + 1] = this.a.y + ny * r
        this.pos[at + 2] = this.a.z + nz * r
      }
    }
    this.geo.attributes.position.needsUpdate = true
    this.geo.attributes.normal.needsUpdate = true
    const k = fat / 0.07
    this.head.position.copy(pts[0])
    this.head.scale.setScalar(k * 1.12)
    this.head.lookAt(look)
    this.jaw.rotation.x = 0.06 + this.gape * 0.75
    this.tongueT = Math.max(0, this.tongueT - dt)
    this.tongue.scale.z = Math.max(0.01, Math.sin(clamp(this.tongueT / 0.5) * Math.PI))
    this.tongue.rotation.x = Math.sin(this.tongueT * 40) * 0.3
    setLids(this.eyes, this.gape > 0.4 ? 1 : this.blink.update(dt))
  }
}
