// The house is read like a dollhouse. At each toy, get close enough to use the objects themselves.
// On the way to the water tip down just in time to see the shoreline underfoot.
import type { Vector3 } from 'three'
import { clamp, lerp, smoothstep } from '../../../../../../sdk/math'
import type { Shot } from '../../../../../engine3d/camera'
import { BASKET, BED, BRIDGE, HAMMOCK, LANE, ROAD, X, type SetId } from './layout'
import type { Focus } from './state'
import type { Ride } from './ride'
import { CLOSE_Z } from './specialty'
import { WORK_Z } from './repairs'
import { v } from './shapes'

export function frame(set: SetId, p: Vector3, focus: Focus, ride: Ride | undefined, aspect: number, cycling = false, scope = { x: 0, y: 0 }): Shot {
  const shot = (center: Vector3, half: Vector3, pitch: number, yaw = 0): Shot =>
    ({ center, half, pitch, yaw })
  switch (focus) {
    case 'dance': return shot(v(-0.944, 0.751, -0.595), v(1.79, 0.742, 1.127), 23)
    case 'exercise': return shot(v(2.343, 0.704, 0.242), v(1.53, 0.699, 1.257), 22)
    case 'binoculars': return shot(v(scope.x, -0.291 + scope.y, -10.751), v(3.299, 1.763, 1.184), 9)
    case 'lounge': return shot(v(1.642, 1.512, -2.753), v(2.893, 1.576, 2.056), 7)
    case 'custom': return shot(v(0, 1.839, CLOSE_Z), v(1.964, 1.186, 0.648), 16)
    case 'blend': return shot(v(0, 1.975, CLOSE_Z), v(1.964, 1.354, 0.648), 15)
    case 'repairs': return shot(v(X.home, 2.966, WORK_Z), v(2.69, 2.037, 0.72), 10)
    case 'noodle': return shot(v(BASKET[0], 0.679, BASKET[1] + 0.434), v(1.271, 0.851, 0.672), 23)
    case 'milk': return shot(v(3.175, 0.855, -1.585), v(1.456, 1.032, 0.727), 16)
    case 'dress': return shot(v(-1.293, 0.917, -1.864), v(1.483, 1.173, 0.47), 12)
    case 'paint': return shot(v(0, 1.731, -2.492), v(4.662, 2.073, 0.705), aspect < 0.74 ? 23 : 13)
    case 'bed': return shot(v(BED[0], 1.04, BED[1]), v(1.387, 1.059, 1.177), 39, 18)
    case 'hammock': return shot(v(HAMMOCK[0], 1.919, HAMMOCK[1]), v(1.654, 0.828, 0.948), 17, 26)
  }
  if (set === 'roof') return shot(v(0, 1.425, -0.825), v(4.815, 1.604, 3.086), aspect < 0.74 ? 27 : 17)
  if (set === 'porch') return shot(v(0, 1.228, -0.167), v(4.748, 1.574, 2.889), aspect < 0.74 ? 38 : 27)
  if (set !== 'outside') {
    return shot(v(0, 1.245, -0.039), v(4.537, 1.343, 2.885), aspect < 0.74 ? 37 : 25)
  }
  if (ride?.busy) {
    const car = ride.taxi.root.position.x
    const x = ride.phase === 'arrive' ? X[ride.from] : ride.phase === 'alight' ? X[ride.to] : car
    return shot(v(lerp(x, car, 0.291), 1.979, ROAD.z - 0.346), v(3.981, 1.612, 1.016), 12, 6)
  }
  const { x, z } = p
  const garden = clamp(1 - Math.abs(Math.abs(x) - BRIDGE) / 4.5)
  if (cycling) {
    // North stays up. Show both banks on approach and give a short phone enough road ahead.
    const width = aspect < 0.74 ? 3.49 : 4.664
    return shot(v(x, LANE + 0.826, z - 0.793 - garden * 0.38), v(width, 1.22, 2.46), 26 + 8 * garden)
  }
  const sand = 1 - smoothstep(4.307, 9.717, Math.abs(x))
  const bay = sand * (1 - smoothstep(-3.431, 1.051, z))
  const anchor = Math.sign(x) * (Math.abs(x) > BRIDGE ? 29 : 12)
  const nearHome = clamp(1 - Math.abs(x - anchor) / 8)
  const cx = lerp(x, anchor, nearHome * 0.69)
  const cz = lerp(z - 0.69, -0.851, nearHome * 0.73)
  const aim = v(cx, lerp(LANE + 0.97 + 0.474 * nearHome, 0.641, bay), cz)
  const size = v(lerp(4.837, 3.597, bay), lerp(2.219, 1.245, bay), lerp(1.836, 2.802, bay))
  // In a short landscape window the roof pictures are how she recognises
  // her stop. Include the whole sign and leave the bicycle in the foreground.
  const signs = nearHome * smoothstep(1.44, 1.87, aspect)
  aim.y += 0.49 * signs
  size.y += 0.421 * signs
  if (aspect < 0.74) size.x *= 0.867
  return shot(aim, size, lerp(17 + (1 - nearHome) * 7, 29, bay))
}
