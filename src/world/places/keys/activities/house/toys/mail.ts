// Skipper, the brown pelican who brings the mail. He sits on his post by the porch, says hello when she taps him, dives
// for a fish now and then, joins in when there's music, and flies in with the parcel each morning (parcel.ts).
import { Vector3 } from 'three'
import { FilmActor } from '../../../../../engine3d/characters/actor'
import type { Look } from '../../../../../engine3d/characters/look'
import { L } from '../../../lines'
import type { Host, Toy } from '../host'
import { FLOOR, LIFT, PERCH } from '../layout'
import { houseSfx as sfx } from '../sounds'

export const SKIPPER: Look = { species: 'pelican', height: 1.05, fur: '#B99C8B', light: '#FFF6E2', dark: '#F2A15F', ear: '#FF9A52', extras: ['officer-cap', 'mailbag'], open: true }

export class Mail implements Toy {
  readonly id = 'mail'
  readonly anchors = [{ id: 'skipper', label: 'Skipper the pelican', kind: 'thing' as const }]
  readonly bird: FilmActor
  readonly roots
  private said = 0
  private dive = 24
  /** On the lifting bar, or flying in with the mail: not on his post. */
  busy = false
  private diving = false

  constructor(private h: Host) {
    this.bird = new FilmActor(SKIPPER, h.bag, { voice: 'skipper' })
    this.bird.root.userData.pick = 'skipper'
    h.scene.add(this.bird.root)
    this.roots = [this.bird.root]
    this.perch()
  }
  perch() {
    this.busy = this.diving = false
    this.bird.flying = false
    this.bird.place(PERCH.x, PERCH.y, PERCH.z, -28)
  }
  /** Back to his post from wherever he is. */
  goHome(dur = 1.8) {
    this.busy = true
    this.bird.release()
    this.bird.flyTo(PERCH.x, PERCH.y, PERCH.z, dur, -28, 1.2, true)
    this.h.after(dur + 0.05, () => this.perch())
  }
  anchorAt() {
    if (this.h.using || this.busy) return null
    return { at: this.bird.at(0.6), r: 0.42 }
  }
  tap(id: string | null) {
    const { h } = this
    if (id !== 'skipper' || h.using) return false
    if (this.busy) return true
    this.bird.hop()
    this.bird.wave()
    const lines = L.skipper.hello
    h.say(lines[this.said++ % lines.length])
    return true
  }
  /** The music's beat `n`: a hop, a flap. */
  dance(n: number) {
    if (this.busy) return
    if (n % 4 === 3) this.bird.wave()
    else if (n % 2 === 0) this.bird.hop()
  }
  update(dt: number, t: number) {
    const { h, bird } = this
    if (!this.busy && !h.using) {
      this.dive -= dt
      if (this.dive < 0) this.fish()
    }
    const p = h.her.position
    if (!this.busy) bird.headTurn = Math.max(-0.8, Math.min(0.8, Math.atan2(p.x - PERCH.x, p.z - PERCH.z + 3) + 0.5))
    bird.update(dt, t)
  }
  /** Up, round, and splash into the sea; back up with a wet head. */
  private fish() {
    const { h, bird } = this
    this.dive = 40 + Math.random() * 30
    this.busy = this.diving = true
    const at = new Vector3(PERCH.x + 3.2, 0, PERCH.z + 5)
    bird.flyTo(at.x, 3.6, at.z, 1.4, null, 0.6)
    h.after(1.45, () => bird.flyTo(at.x, -0.2, at.z + 0.6, 0.45, null, 0))
    h.after(1.95, () => {
      h.spray.burst(at.x, 0.05, at.z + 0.6, 26, 2, 3.4, 0.16)
      if (h.floor !== 'roof') sfx.splash(0.6)
      h.once(L.facts.pelicans)
    })
    h.after(2.5, () => this.goHome())
  }
  /** Onto the bar she lifts. */
  sitAt(x: number, y: number, z: number) {
    this.busy = true
    this.bird.flyTo(x, y, z, 1.1, 0, 0.8, true)
  }
  qa() {
    return { busy: this.busy, x: +this.bird.pos.x.toFixed(1), y: +this.bird.pos.y.toFixed(1), diving: this.diving, near: [LIFT.x, FLOOR] }
  }
}
