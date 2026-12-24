// The same bicycle is on the stand and waiting outside. Each plinth shows the
// *next* basket or decoration so a child can always see what a swap will do.
import { Group, type Vector3 } from 'three'
import { clamp, damp } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { basket, bicycle, decoration, ENAMEL } from './bicycle'
import { C, FLAT, oval, rod, round, tin, toy, v } from './shapes'
import { sfx } from './sounds'
import type { Targets } from './targets'

export const paints = ENAMEL.map((_, i) => 'enamel-' + i)
export const atStand = (id: string) => paints.includes(id) || ['sample-bike', 'bike-basket', 'ribbon'].includes(id)

export function workshop(bench: Group, bag: Bag, marks: Targets, change: (style: string) => void) {
  const bike = bicycle(bench, bag)
  bike.root.position.set(0, 1.193, -0.197)
  bike.root.scale.setScalar(1.42)
  bike.stand.visible = false
  marks.add('sample-bike', bike.root, [0, 0.468, 0], 0.605)
  toy(bench, bag, [0, 0, 0],
    round(0, 0.938, -0.197, 2.227, 0.147, 0.62, 0.052, C.teal),
    round(0, 1.073, -0.197, 2.08, 0.228, 0.46, 0.062, C.mint),
    ...[-1, 1].map(s => oval(s * 0.623, 1.174, -0.207, 0.395, 0.049, 0.239, C.white)))
  const pots = paints.map((id, i) => {
    const x = 0.693 * (i - 2)
    const g = toy(bench, bag, [x, 0.863, 0.492], tin(i, ENAMEL))
    const rim = toy(bench, bag, [x, 0.866, 0.492], P.torus(0.276, 0.036, C.gold, { rot: FLAT }))
    marks.add(id, g, [0, 0.223, 0], 0.297, 4)
    return { g, rim }
  })
  const samples = ['bike-basket', 'ribbon'].map((id, j) => {
    const x = j ? -1.482 : 1.482
    toy(bench, bag, [x, 0.877, -0.151],
      P.cyl(0.324, 0.352, 0.116, C.teal),
      rod([0, 0, 0], [0, 0.731, 0], 0.074, C.honey),
      P.cyl(0.392, 0.352, 0.132, C.iris, { at: [0, 0.764, 0] }),
      P.torus(0.382, 0.028, C.white, { at: [0, 0.803, 0], rot: FLAT }))
    const g = new Group()
    bench.add(g)
    const items = [0, 1, 2].map(i => {
      const option = toy(g, bag, [0, 0, 0], j ? decoration(i) : basket(i))
      option.scale.setScalar(j ? 2.387 : 1.564)
      return option
    })
    marks.add(id, g, [0, j ? 0 : 0.19, 0], 0.413, 5)
    return { g, items, x }
  })
  let code = '000', held = '', spin = 0, turn = 0, applied = false
  const pos = v()
  function apply(id: string) {
    const p = paints.indexOf(id)
    if (p >= 0) {
      code = p + code.slice(1)
      sfx.paint()
    } else if (id === 'bike-basket') {
      code = code[0] + ((+code[1] + 1) % 3) + code[2]
      sfx.bag()
    } else if (id === 'ribbon') {
      code = code.slice(0, 2) + ((+code[2] + 1) % 3)
      sfx.flutter()
    } else {
      spin = 1
      sfx.bell()
    }
    bike.fit(code)
    bike.ring()
    change(code)
  }
  function drag(id: string, p: Vector3) {
    if (!atStand(id)) return
    held = id
    pos.set(clamp(p.x, -1.771, 1.771), clamp(p.y - 0.169, 0.861, 2.81), 0.809)
    if (id === 'sample-bike') {
      turn = clamp(p.x * 1.82, -2.8, 2.8)
      spin = 1
    } else if (!applied && pos.y > 1.193 && Math.abs(pos.x) < 1.18) {
      applied = true
      apply(id)
    }
  }
  function update(dt: number, t: number) {
    spin = clamp(spin - dt * 0.53)
    if (held !== 'sample-bike') turn *= 1 - damp(dt, 4.32)
    bike.root.rotation.y = 1.247 + turn + 0.164 * Math.sin(1.578 * t)
    bike.roll(dt, t, spin * 3.3, -0.52)
    samples.forEach(({ g, x, items }, j) => {
      const carrying = held === (j ? 'ribbon' : 'bike-basket')
      const sample = (+code[j ? 2 : 1] + (carrying && applied ? 0 : 1)) % 3
      items.forEach((o, i) => { o.visible = i === sample })
      if (carrying) g.position.copy(pos)
      else g.position.set(x, (j ? 2.129 : 1.811) + Math.sin(3.59 * t + j) * 0.073, -0.151)
      g.rotation.y = Math.sin(t * 2.4) * 0.314
      g.rotation.z = j ? Math.sin(t * 3.9) * 0.194 : 0
    })
    pots.forEach(({ g, rim }, i) => {
      rim.visible = i === +code[0]
      const up = paints[i] === held
      if (up) g.position.copy(pos)
      else g.position.lerp(rim.position, damp(dt, 14.6))
      g.rotation.z = up ? 0.59 : 0
    })
  }
  function release() {
    if (held && !applied && held !== 'sample-bike') apply(held)
    held = ''
    applied = false
  }
  return {
    update, drag, tap: apply, release,
    fit(style = '000') { code = style; bike.fit(code) },
    get hint() { return +code[0] ? 'bike-basket' : 'enamel-3' },
  }
}
