// Up on the roof, and the small things around the house that answer a tap: the spyglass (she sits and looks out to sea,
// and the camera swings round to see it too), the painted chute, the shell she can listen to, the wind chime, the palm
// that drops a coconut.
import { Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three'
import { bell } from '../../../../../../sdk'
import type { Shot } from '../../../../../engine3d/camera'
import { P, solid } from '../../../../../engine3d/geo'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { groundAt, LADDER, RIDGE, roofAt, ROOF, SLIDE, SPYGLASS } from '../layout'
import { houseSfx as sfx } from '../sounds'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

export class Roof implements Toy {
  readonly id = 'spyglass'
  readonly anchors = [
    { id: 'spyglass', label: 'Look out to sea', kind: 'thing' as const },
    { id: 'chute', label: 'Slide down the roof', kind: 'thing' as const },
    { id: 'ladder', label: 'Climb the ladder', kind: 'thing' as const },
    { id: 'shell', label: 'Seashell', kind: 'thing' as const },
    { id: 'chime', label: 'Wind chime', kind: 'thing' as const },
    { id: 'palm', label: 'Palm tree', kind: 'thing' as const },
  ]
  private ring = 0
  private palmT = 1
  private nut: Group
  private nutT = -1
  private shellT = 1
  private pan = 0
  private bulbs: MeshBasicMaterial[] = []
  private from = 0

  constructor(private h: Host) {
    this.nut = solid(P.sphere(0.17, '#8A6444', {}, 16), h.bag)
    this.nut.visible = false
    h.scene.add(this.nut)
    // The string lights: pastel by day, glowing at night.
    const geo = h.bag.add(new SphereGeometry(0.05, 12, 8))
    const cols = ['#FF9CC4', '#FFE08A', '#A9EBD6', '#A9D6FF', '#CDBBFF']
    this.bulbs = cols.map((c) => h.bag.add(new MeshBasicMaterial({ color: c })))
    h.shell.bulbs.forEach((at, i) => {
      const m = new Mesh(geo, this.bulbs[i % 5])
      m.position.set(...at)
      h.shell.porchFront.add(m)
    })
  }
  open() {
    const { h } = this
    if (h.floor !== 'roof') h.place('roof', [SPYGLASS[0], SPYGLASS[1] + 0.35], 0)
    h.her.faceToward(SPYGLASS[0], 20)
    this.pan = 0
    this.from = 0
    h.once(L.facts.stilts)
  }
  shot(): Shot {
    // Behind her, over the ridge, out to the water and the far keys; a finger turns the view.
    return { center: V(SPYGLASS[0] - 0.1, RIDGE + 0.85, SPYGLASS[1] + 0.6), half: this.h.tall ? V(1, 1.3, 0.3) : V(1.6, 0.85, 0.3), yaw: 180 + this.pan, pitch: 9, minDist: 3 }
  }
  down(x: number) {
    this.from = x
  }
  move(x: number) {
    this.pan = Math.max(-42, Math.min(42, this.pan - (x - this.from) * 0.14))
    this.from = x
  }
  anchorAt(id: string) {
    const { h } = this
    if (h.using) return null
    const roof = h.floor === 'roof'
    if (id === 'spyglass') return roof ? { at: V(SPYGLASS[0], RIDGE + 0.5, SPYGLASS[1]), r: 0.4 } : null
    if (id === 'chute') return roof ? { at: V(SLIDE.x, roofAt(-0.8), -0.8), r: 0.5, glow: h.time % 9 < 3 } : null
    if (id === 'ladder') return h.floor === 'ground' ? null : roof ? { at: V(LADDER.x, ROOF.eave + 0.2, 0.7), r: 0.35 } : { at: V(LADDER.x, ROOF.eave - 1.3, 1), r: 0.45 }
    if (id === 'shell') return h.floor === 'ground' ? { at: h.land.shell.position.clone().add(V(0, 0.08, 0)), r: 0.3 } : null
    if (id === 'chime') return h.floor === 'house' ? { at: h.shell.chime.position.clone().add(V(0, -0.2, 0)), r: 0.25 } : null
    if (id === 'palm') return h.floor === 'ground' ? { at: h.land.palms[0].position.clone().add(V(0.1, 1.5, 0.1)), r: 0.4 } : null
    return null
  }
  tap(id: string | null) {
    const { h } = this
    if (h.using === 'spyglass') {
      sfx.plink()
      return true
    }
    switch (id) {
      case 'spyglass':
        return h.walkTo('roof', [SPYGLASS[0], SPYGLASS[1] + 0.35], () => h.use('spyglass'))
      case 'chime':
        this.ring = 1
        sfx.shells()
        return true
      case 'shell':
        this.shellT = 0
        sfx.ocean()
        return true
      case 'palm':
        this.palmT = 0
        sfx.fwip()
        if (this.nutT < 0) this.nutT = 0
        return true
      case 'kaylee':
      case 'family:kaylee':
        h.her.react('hop')
        sfx.giggle()
        return true
    }
    return false
  }
  update(dt: number, t: number) {
    const { h } = this
    this.ring = Math.max(0, this.ring - dt * 0.4)
    h.shell.chime.rotation.z = Math.sin(t * 1.7) * 0.04 + Math.sin(t * 11) * 0.3 * this.ring
    this.palmT = Math.min(1, this.palmT + dt / 1.1)
    const palm = h.land.palms[0]
    palm.rotation.z = Math.sin(t * 0.8) * 0.012 + Math.sin(this.palmT * 26) * 0.06 * (1 - this.palmT)
    this.shellT = Math.min(1, this.shellT + dt / 0.6)
    h.land.shell.scale.setScalar(1 + bell(this.shellT) * 0.3)
    if (this.nutT >= 0) {
      this.nutT += dt
      const k = Math.min(1, this.nutT / 0.75)
      const p = palm.position
      const [x, z] = [p.x + 1.2, p.z + 0.65]
      const g = groundAt(x, z) + 0.15
      this.nut.visible = this.nutT < 4
      this.nut.position.set(x + Math.max(0, this.nutT - 0.75) * 0.4 * Math.max(0, 1.6 - this.nutT), k < 1 ? 4.9 - (4.9 - g) * k * k : g + Math.max(0, bell(Math.min(1, (this.nutT - 0.75) / 0.5))) * 0.4, z)
      this.nut.rotation.z = -this.nutT * 3
      if (this.nutT >= 0.75 && this.nutT - dt < 0.75) sfx.nut()
      if (this.nutT > 4) this.nutT = -1
    }
    // The lights: bright at night, and in time with the radio.
    const beat = h.using === 'radio' ? 0.35 + 0.65 * Math.abs(Math.sin(t * 5.4)) : 0
    const lit = Math.max(h.dark, beat)
    const cols = ['#FF9CC4', '#FFE08A', '#A9EBD6', '#A9D6FF', '#CDBBFF']
    this.bulbs.forEach((m, i) => m.color.set(cols[i]).multiplyScalar(0.92 + lit * (0.5 + (beat && i % 2 ? 0.3 : 0))))
  }
  /** Sitting by the spyglass, one hoof on it. */
  pose() {
    const { h } = this
    if (h.using !== 'spyglass') return
    h.her.rig.armR.rotation.set(0, 0, 1.5)
  }
  qa() {
    return { pan: Math.round(this.pan) }
  }
}
