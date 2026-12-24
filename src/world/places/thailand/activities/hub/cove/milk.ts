// The Baan Chang café glass, at home. Tip either container over it, stir with the spoon and sip with the
// straw. Repeated pours and any order work. A tap completes one gesture for smaller hands.
import { Group } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { P } from '../../../../../engine3d/geo'
import { clamp, smoothstep } from '../../../../../../sdk/math'
import { buildGlass, buildStraw, chocBottle, fillOf, milkJug, NOZZLE, pourInto, spoon, SPOUT } from '../../boat-trip/chang/drink'
import { GLASS } from '../../boat-trip/chang/layout'
import { C, oval, toy } from './shapes'
import { NOOK, USE } from './layout'
import { sfx } from './sounds'
import type { Targets } from './targets'

export function makeMilk(parent: Group, bag: Bag, marks: Targets) {
  const tray = new Group()
  tray.position.set(NOOK.x, 0.864, NOOK.z + 0.19)
  parent.add(tray)
  marks.add('milk', tray, [0, 0.32, 0], 0.67)
  const glass = buildGlass(bag)
  const mug = glass.root
  mug.scale.setScalar(1.48)
  tray.add(mug)
  const straw = buildStraw(bag, 'pink')
  straw.position.set(-0.031, 0.04, 0.003)
  straw.rotation.set(0, Math.PI, 0.16, 'ZXY')
  mug.add(straw)
  marks.add('sip', mug, [-0.021, 0.205, 0], 0.22)
  const stirrer = spoon(bag)
  marks.add('whisk', stirrer, [0, 0.43, 0], 0.104, 4)
  stirrer.position.set(0.056, 0.03, 0)
  mug.add(stirrer)
  const foam = toy(mug, bag, [0, 0.35, 0],
    ...Array.from({ length: 17 }, (_, j) => {
      const x = Math.sin(j * 2.4) * (0.026 + j * 0.004), z = Math.cos(j * 2.4) * (0.026 + j * 0.004)
      return oval(x, 0.01 + 0.045 * (1 - j / 16), z, 0.044, 0.052, 0.043, j % 3 ? C.milk : '#F2C399', 0, 8)
    }))
  const bottles = [milkJug(bag), chocBottle(bag)]
  const tips = [SPOUT, NOZZLE]
  const stream = [C.white, '#693321'].map(c => toy(tray, bag, [0, 0, 0], P.cyl(0.022, 0.029, 1, c)))
  bottles.forEach((g, i) => {
    tray.add(g)
    g.scale.setScalar(i ? 1.78 : 2.08)
    marks.add(i ? 'sauce' : 'jug', g, [0, 0, 0], 0.27)
  })
  const drink = { milk: 0, coffee: 0, choc: 0, stir: 0, ice: 0 }
  let bottle = -1, pouring = 0, release = 0, mixing = 0, sipping = -1, sips = 0, turns = 0
  let tilt = 0, poured = false
  function pour(i: number) {
    if (sipping >= 0) return
    if (bottle !== i) { pouring = 0; tilt = 0; poured = false }
    bottle = i
    release = 0.9
  }
  function stir() {
    if (sipping >= 0) return
    if (mixing < 0.4) sfx.stir()
    mixing = 1.08
  }
  function sip() {
    if (sipping >= 0) return
    if (fillOf(drink) < 0.04) { pour(0); return }
    release = 0
    sipping = 0
    sips++
  }
  function update(dt: number, t: number) {
    if (bottle >= 0) {
      release -= dt
      pouring += dt
      tilt = Math.min(smoothstep(0, 0.32, pouring), smoothstep(-0.32, 0, release))
      if (tilt > 0.86) {
        if (!poured) {
          poured = true
          if (bottle) sfx.squeeze()
          else sfx.pour()
        }
        if (bottle) drink.choc = clamp(drink.choc + dt * 0.63, 0, 0.61)
        else drink.milk = clamp(drink.milk + dt * 1.6)
        drink.stir = Math.max(0, drink.stir - dt * 4)
      }
      if (release < -0.32) { tilt = 0; bottle = -1 }
    }
    bottles.forEach((g, i) => {
      const k = i === bottle ? tilt : 0
      const dir = i ? 1 : -1
      g.rotation.z = k * (i ? 2.46 : -1.07)
      const p = tips[i].clone().multiply(g.scale).applyEuler(g.rotation)
      const h = i ? 0.186 : 0.266
      g.position.set(dir * 0.687 * (1 - k) - p.x * k, h + (0.939 - h - p.y) * k, 0)
      const s = stream[i]
      s.visible = k > 0.86
      if (s.visible) {
        const y = 0.047 + fillOf(drink) * 0.48
        s.scale.y = g.position.y + p.y - y
        s.position.set(g.position.x + p.x, y + s.scale.y / 2, 0)
      }
    })
    if (mixing > 0) {
      mixing -= dt
      drink.stir = clamp(drink.stir + dt * 1.28)
      turns += dt * 14
    }
    const whirl = clamp(mixing * 5)
    stirrer.rotation.z = -0.25 + Math.sin(turns) * 0.27 * whirl
    stirrer.rotation.x = Math.cos(turns) * 0.19 * whirl
    stirrer.position.x = 0.052 - 0.044 * Math.sin(turns) * whirl
    if (sipping >= 0) {
      const before = sipping
      sipping += dt
      if (before < 0.64 && sipping >= 0.64) sfx.sip()
      const h = Math.min(smoothstep(0, 0.65, sipping), 1 - smoothstep(1.26, 1.84, sipping))
      mug.position.set((USE.milk[0] - tray.position.x + 0.163) * h, -0.76 * h + Math.sin(Math.PI * h) * 0.28, (USE.milk[1] - tray.position.z + 0.29) * h)
      mug.scale.setScalar(1.48 - h * 0.42)
      if (sipping > 0.7 && sipping < 1.36) {
        drink.milk = Math.max(0, drink.milk - dt * 2.2)
        drink.choc = Math.max(0, drink.choc - dt * 1.6)
      }
      if (sipping >= 1.84) {
        drink.milk = drink.choc = drink.stir = 0
        sipping = -1
      }
    }
    const froth = drink.milk > 0.12 ? 0.14 + drink.stir * 0.86 : 0
    foam.visible = froth > 0
    foam.scale.setScalar(froth * (1 + 0.04 * Math.cos(t * 8)))
    foam.position.y = GLASS.h * fillOf(drink) * 0.92
    pourInto(glass, drink)
  }
  return { tray, update, pour, sip, stir, get status() { return { ...drink, sips, sipping: sipping >= 0 } } }
}
