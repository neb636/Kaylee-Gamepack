// The two shots of a ride are separate paths. Never sweep across a page turn.
import { Euler, Matrix3, Matrix4, Vector3 } from 'three'
import { OBB } from 'three/addons/math/OBB.js'
import type { CollisionWorld } from '../../../../../engine3d/collisions'
import { SONGTHAEW_BOUNDS } from '../../../trip/vehicles/songthaew'
import { TAXI_STOPS, taxiRoad } from './layout'
import { pointAt, route, type Route } from './route'

type Ground = (x: number, z: number) => number
export const rideLength = (road: Route) => Math.min(26, road.len * 0.9)

export function taxiPose(road: Route, s: number, dir: 1 | -1, height: Ground) {
  const p = pointAt(road, s)
  // At the very end keep the approaching tangent. atan2(0,0) used to snap the taxi round.
  const q = pointAt(road, s + dir * 1.5)
  const end = q.x === p.x && q.z === p.z
  const a = end ? pointAt(road, s - dir * 0.01) : p
  const dx = q.x - a.x, dz = q.z - a.z
  const pitch = Math.atan2(height(q.x, q.z) - height(a.x, a.z), Math.hypot(dx, dz))
  return { ...p, y: height(p.x, p.z), yaw: Math.atan2(dx, dz) - Math.PI / 2, pitch }
}

export function parkedPose(i: number, height: Ground) {
  const { x, z } = TAXI_STOPS[i].at
  return { x, z, y: height(x, z), yaw: -Math.PI / 2, pitch: Math.atan2(height(x, z + 2) - height(x, z - 2), 4) }
}

export function reserveTaxi(world: CollisionWorld, height: Ground) {
  const reserve = (name: string, p: ReturnType<typeof taxiPose>, pad: number) => {
    const rotation = new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromEuler(new Euler(0, p.yaw, p.pitch)))
    for (const { center, size } of SONGTHAEW_BOUNDS) {
      const c = new Vector3(...center).applyMatrix3(rotation).add(new Vector3(p.x, p.y, p.z))
      world.protect(name, new OBB(c, new Vector3(...size).multiplyScalar(0.5).addScalar(pad), rotation), 0.3)
    }
  }
  TAXI_STOPS.forEach(({ id }, i) => {
    reserve(id + ' parked', parkedPose(i, height), 0)
    const road = route(taxiRoad(i))
    const len = rideLength(road)
    for (const dir of [1, -1] as const) {
      const name = id + (dir === 1 ? ' leaving' : ' arriving')
      const pose = (s: number) => taxiPose(road, s, dir, height)
      // Overlap consecutive volumes, allowing for pitch and the outside corner's arc, too.
      let a = pose(0)
      const n = Math.ceil(len / 0.2)
      for (let k = 1; k <= n; k++) {
        const b = pose(len * k / n)
        const turn = Math.abs(Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw))) + Math.abs(b.pitch - a.pitch)
        const pad = (Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) + 4 * turn) / 2
        reserve(name, pose(len * (k - 0.5) / n), pad)
        a = b
      }
    }
  })
}
