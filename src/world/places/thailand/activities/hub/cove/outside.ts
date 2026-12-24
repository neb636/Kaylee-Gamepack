import { Color, Group } from 'three'
import { clamp, damp } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { buildSky } from '../../../../../engine3d/far'
import { repairs } from './repairs'
import { bicycle } from './bicycle'
import { tideGardens } from './paths'
import { Ride } from './ride'
import { beach } from './beach'
import { building, swing } from './buildings'
import type { Targets } from './targets'
import { sfx } from './sounds'
import { FEEL } from './feel'
import { LIMIT } from './layout'

export function outside(root: Group, bag: Bag, marks: Targets) {
  const sky = buildSky(bag)
  sky.mesh.scale.setScalar(0.117)
  sky.set(new Color('#53B5F5'), new Color('#CCF6FF'))
  const water = beach(root, bag, marks)
  water.coast.add(sky.mesh)
  const home = building(root, bag, marks, 'home')
  const yard = repairs(root, home.root, bag, marks)
  const shop = building(root, bag, marks, 'shop')
  const juice = building(root, bag, marks, 'juice')
  const bikes = building(root, bag, marks, 'bikes')
  const gardens = tideGardens(root, bag, marks)
  const bike = bicycle(root, bag)
  marks.add('bicycle', bike.root, [0, 0.519, 0], 0.731, 5)
  const hammock = swing(root, bag, marks)
  const ride = new Ride(root, bag, marks)
  let sway = 0, shake = 0, pokeAt = '', lastSplash = -1
  function splash(x: number, z: number, t: number) {
    if (t - lastSplash < 0.23) return
    lastSplash = t
    water.spray.burst(x, water.seaY(x, z, t) + 0.096, z, 26, 1.7, 2.21, 0.095)
    sfx.splash()
  }
  function rock() { sway = 1; sfx.sway() }
  return {
    sky, water, home, shop, juice, bikes, gardens, bike, yard, ride, hammock, splash, rock,
    poke(id: string, t: number) {
      if (water.poke(id, t) || gardens.poke(id, t)) return true
      if (id === 'shell' || id.endsWith('-sign') || id.endsWith('-light') || id.endsWith('-pot')) {
        shake = 1
        pokeAt = id
        if (id.endsWith('-pot')) sfx.rustle()
        else sfx.plop()
        return true
      }
      return false
    },
    update(dt: number, t: number, x: number, z: number, swimming: boolean, speed: number, swinging: boolean) {
      yard.update(dt, t)
      gardens.update(dt, t, x, z)
      water.sea.waves.height = FEEL.wave
      water.update(dt, t, x, z, swimming, speed)
      if (swimming && z < -8 - LIMIT + 0.4 && t - lastSplash > 1.3 && speed > 0.09) {
        water.rope.bump(x, z)
        splash(x, z, t)
      }
      if (speed > 0.3) {
        // The ball and crab are soft toys. They jump away from her hooves.
        const ball = water.ball.position, crab = water.crabby.root.position
        if (Math.hypot(x - ball.x, z - ball.z) < 0.612 && ball.y < 0.68) water.poke('ball', t)
        if (Math.hypot(x - crab.x, z - crab.z) < 0.531 && crab.y < 0.24) water.poke('crab', t)
      }
      shake = clamp(shake - dt * 1.19)
      for (const house of [home, shop, bikes, juice]) {
        const flutter = (g: Group) => g.userData.pick === pokeAt ? Math.sin(shake * Math.PI * 4) * shake : 0
        house.flowers.rotation.z = 0.254 * flutter(house.flowers)
        house.badge.rotation.z = 0.449 * flutter(house.badge)
        house.lamp.position.y = Math.cos(t * 2.63) * 0.027 + 0.133 * flutter(house.lamp)
      }
      sway += ((swinging ? 0.45 : 0.08) - sway) * damp(dt, 0.778)
      hammock.rotation.z = Math.sin(t * 2.63) * FEEL.swing * sway
    },
  }
}
