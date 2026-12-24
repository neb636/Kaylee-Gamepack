// Fixing up her house: a stair that fell off, a loose piece of railing, a hole in the tin roof. She drags the piece back
// over its gap, it snaps in, the hammer goes bang bang bang, and it's fixed for good. Until then the gap is part of the
// fun: the empty stair makes her wobble.
import { Group, Vector3, type BufferGeometry, type Object3D } from 'three'
import { damp } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { L } from '../../../lines'
import { RAIL_GAP, stepPart, TRIM } from '../build/shell'
import type { Host, Toy } from '../host'
import { FIX_IDS, FIXES, LOOSE_STEP, ROOF, type FixId } from '../layout'
import { houseSfx as sfx } from '../sounds'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const NEAR = 0.42

export class Fix implements Toy {
  readonly id = 'fix'
  readonly anchors = FIX_IDS.map((f) => ({ id: `fix:${f}`, label: { step: 'Fix the stairs', rail: 'Fix the railing', roof: 'Fix the roof' }[f], kind: 'thing' as const }))
  readonly roots: Object3D[] = []
  private piece = new Map<FixId, Group>()
  private ghost = new Map<FixId, Object3D>()
  private now: FixId = 'step'
  private held = false
  private off = new Vector3()
  private bang = -1
  private hammer: Group

  constructor(private h: Host) {
    const { bag, scene } = h
    const tilt = Math.atan(ROOF.slope)
    const w = RAIL_GAP[1] - RAIL_GAP[0]
    const rail: BufferGeometry[] = [P.rbox(w, 0.09, 0.12, 0.03, '#FFE3EE', { at: [0, 0.4, 0] }), P.box(w, 0.06, 0.06, TRIM, { at: [0, -0.26, 0] })]
    for (let i = 1; i < 7; i++) rail.push(P.box(0.045, 0.72, 0.045, TRIM, { at: [-w / 2 + (w * i) / 7, 0.06, 0] }))
    // A pink heart in the middle of the railing: her own touch.
    rail.push(...[-1, 1].map((s) => P.sphere(0.09, '#FF7FB4', { at: [s * 0.065, 0.12, 0.03], scale: [1, 1, 0.4] }, 16)), P.cone(0.135, 0.19, '#FF7FB4', { at: [0, 0.0, 0.03], rot: [Math.PI, 0, 0], scale: [1, 1, 0.35] }, 20))
    const shapes: Record<FixId, BufferGeometry[]> = {
      step: [stepPart([0, 0, 0]), ...[-0.5, 0.5].map((x) => P.sphere(0.028, '#FFC83D', { at: [x, 0.048, 0], scale: [1, 0.5, 1] }, 10))],
      rail,
      roof: [P.rbox(0.86, 0.05, 0.72, 0.02, '#FFC4DA', { rot: [tilt, 0, 0] }), ...[-0.24, 0, 0.24].map((x) => P.box(0.05, 0.05, 0.7, '#FF9CC4', { at: [x, 0.03, 0], rot: [tilt, 0, 0] }))],
    }
    for (const id of FIX_IDS) {
      const g = solid(merge(shapes[id]), bag)
      g.userData.pick = `fix:${id}`
      scene.add(g)
      this.piece.set(id, g)
      this.roots.push(g)
      if (h.saved.fixed.includes(id)) g.position.set(...FIXES[id].at)
      else this.fallen(id)
    }
    // The hole in the roof: dark boards showing through.
    const [x, y, z] = FIXES.roof.at
    const hole = solid(merge([P.box(0.7, 0.03, 0.56, '#A77F6B', { at: [x, y - 0.02, z], rot: [tilt, 0, 0] }), P.box(0.7, 0.032, 0.05, '#7C5B52', { at: [x, y - 0.018, z], rot: [tilt, 0, 0] })]), bag, false)
    scene.add(hole)
    this.ghost.set('roof', hole)
    this.hammer = solid(merge([P.capsule(0.03, 0.34, '#FFB37A', { at: [0, 0.2, 0] }), P.rbox(0.26, 0.12, 0.12, 0.03, '#B79CF6', { at: [0, 0.42, 0] })]), bag)
    this.hammer.visible = false
    scene.add(this.hammer)
  }
  private fallen(id: FixId) {
    const g = this.piece.get(id)!
    g.position.set(...FIXES[id].fallen)
    g.rotation.set(id === 'rail' ? -Math.PI / 2 + 0.12 : 0, id === 'step' ? 0.5 : id === 'rail' ? 0.25 : 0.3, id === 'step' ? -0.18 : 0)
    if (id === 'step') g.position.y = this.h.land.groundY(g.position.x, g.position.z) + 0.12
  }

  pick(id: FixId) {
    this.now = id
  }
  get link() {
    return { which: this.now }
  }
  /** The first thing still broken (a link without one). */
  get next(): FixId | null {
    return FIX_IDS.find((f) => !this.h.saved.fixed.includes(f)) ?? null
  }
  /** She steps on stair `i` going up or down: the gap wobbles her. */
  stepped(i: number) {
    if (i !== LOOSE_STEP || this.h.saved.fixed.includes('step')) return
    sfx.creak()
    this.h.her.react('wiggle')
  }

  stand() {
    return { floor: FIXES[this.now].floor, at: FIXES[this.now].stand }
  }
  open() {
    const { h } = this
    h.once(L.house.fix[this.now])
    const at = FIXES[this.now].at
    h.her.faceToward(at[0], at[2])
  }
  close() {
    this.held = false
    this.bang = -1
    this.hammer.visible = false
    if (!this.h.saved.fixed.includes(this.now)) this.fallen(this.now)
  }
  shot(): Shot {
    const f = FIXES[this.now]
    const c = V((f.at[0] * 1.3 + f.fallen[0]) / 2.3, (f.at[1] + f.fallen[1]) / 2 + 0.35, (f.at[2] + f.fallen[2]) / 2)
    return { center: c, half: this.h.tall ? V(1.6, 1.5, 0.8) : V(2.1, 1.05, 0.8), yaw: 6, pitch: this.now === 'roof' ? 24 : 18, minDist: 4 }
  }
  anchorAt(id: string) {
    const { h } = this
    const f = id.slice(4) as FixId
    if (h.using || h.saved.fixed.includes(f)) return null
    if (f === 'roof' ? h.floor !== 'roof' : h.floor === 'roof') return null
    return { at: this.piece.get(f)!.position.clone().add(V(0, 0.1, 0)), r: 0.4 }
  }
  tap(id: string | null) {
    const { h } = this
    if (h.using === 'fix') return true
    if (!id?.startsWith('fix:')) return false
    const f = id.slice(4) as FixId
    if (h.saved.fixed.includes(f)) {
      sfx.plink()
      return false
    }
    this.now = f
    return h.walkTo(FIXES[f].floor, FIXES[f].stand, () => h.use('fix'))
  }

  down(x: number, y: number) {
    if (this.bang >= 0) return
    const g = this.piece.get(this.now)!
    const s = this.h.onScreen(g.position)
    if (!s || Math.hypot(s.x - x, s.y - y) > 130) return
    this.held = true
    this.off.copy(g.position).sub(this.point(x, y))
    sfx.pop()
  }
  /** Where the finger is, in the plane the piece moves in: from where it fell to where it goes. */
  private point(x: number, y: number) {
    const f = FIXES[this.now]
    const p = this.h.onPlane(x, y, V(f.at[0], f.at[1], f.at[2] + 0.12))
    return p
  }
  move(x: number, y: number) {
    if (!this.held) return
    const g = this.piece.get(this.now)!
    const at = FIXES[this.now].at
    this.off.multiplyScalar(0.9)
    g.position.copy(this.point(x, y).add(this.off))
    g.rotation.set(g.rotation.x * 0.8, g.rotation.y * 0.8, g.rotation.z * 0.8)
    if (g.position.distanceTo(V(...at)) < NEAR) this.snap()
  }
  up() {
    if (!this.held) return
    this.held = false
    sfx.clonk()
  }
  private snap() {
    const { h } = this
    this.held = false
    this.bang = 0
    const g = this.piece.get(this.now)!
    g.position.set(...FIXES[this.now].at)
    g.rotation.set(0, 0, 0)
    sfx.latch()
    h.keep({ fixed: [...h.saved.fixed, this.now] })
    this.hammer.visible = true
    h.her.showOff('cheer')
    for (let i = 0; i < 3; i++) h.after(0.3 + i * 0.36, () => {
      sfx.hammer()
      const [x, y, z] = FIXES[this.now].at
      h.sparkle.burst(x + (i - 1) * 0.35, y + 0.1, z + 0.15, 12, 1.1, 1.8, 0.05)
    })
    h.after(1.6, () => {
      sfx.chime()
      const [x, y, z] = FIXES[this.now].at
      h.sparkle.burst(x, y + 0.2, z + 0.1, 40, 2, 2.4, 0.06)
      if (this.now === 'roof') h.once(L.facts.stilts)
    })
    h.after(2.2, () => h.using === 'fix' && h.use(null))
  }
  hintAt() {
    return this.piece.get(this.now)!.position.clone()
  }
  update(dt: number, t: number) {
    void t
    // Up on the roof's front: hidden with it (looking into the house from high up).
    this.piece.get('roof')!.visible = this.ghost.get('roof')!.visible = this.h.shell.roofFront.visible
    if (this.bang < 0) return
    this.bang += dt
    const [x, y, z] = FIXES[this.now].at
    const n = Math.min(2, Math.floor((this.bang - 0.12) / 0.36))
    const k = ((this.bang - 0.12) / 0.36) % 1
    this.hammer.position.lerp(V(x + (n - 1) * 0.35 + 0.2, y + 0.1, z + 0.2), damp(dt, 20))
    this.hammer.rotation.z = 0.2 - Math.sin(Math.min(1, k * 1.9) * Math.PI) * 0.9 + 0.8
    if (this.bang > 1.4) this.hammer.visible = false
  }
  qa() {
    const f = FIXES[this.now]
    return { now: this.now, fixed: this.h.saved.fixed, piece: this.h.onScreen(this.piece.get(this.now)!.position), goal: this.h.onScreen(V(f.at[0], f.at[1], f.at[2] + 0.12)) }
  }
}
