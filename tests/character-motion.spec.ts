import { test, expect } from '@playwright/test'
import { BoxGeometry, Group, Mesh, Vector3 } from 'three'
import type { Rig } from '../src/world/engine3d/characters/animal'
import { aperture, bindLids, blinkAt, setLids } from '../src/world/engine3d/characters/blink'
import { stride } from '../src/world/engine3d/characters/gait'
import { beginLeg, bindLegs } from '../src/world/engine3d/characters/legs'
import { merge } from '../src/world/engine3d/geo'

test('lids close, stay together and reopen without moving or flattening the eyes', () => {
  const eyes = new Group()
  const neighbour = new Group()
  eyes.scale.set(1, 1.3, 0.8)
  const poses: number[] = []
  bindLids(eyes, (k) => poses.push(k))
  bindLids(neighbour, () => { throw new Error('A blink should belong to one face') })
  for (const t of [0, 0.036, 0.08, 0.11, 0.17, 0.25]) setLids(eyes, blinkAt(t))
  expect(poses).toHaveLength(4) // An unchanged pose needs no second update.
  expect(poses[0]).toBeCloseTo(0.55)
  expect(poses[1]).toBeCloseTo(0.1)
  expect(poses[2]).toBeGreaterThan(poses[1])
  expect(poses[3]).toBe(1)
  expect(eyes.scale.toArray()).toEqual([1, 1.3, 0.8])
  expect(aperture(neighbour)).toBe(1)
})

// Exercise both the split model hips and the animals whose legs are
// merged into the body. Track actual sole vertices in world space.
function walker(split: boolean) {
  const rig: Rig = {
    root: new Group(), body: new Group(), head: new Group(), armL: new Group(), armR: new Group(),
    eyes: new Group(), mouth: new Group(), talk: new Group(), open: false, tail: null, mane: null, phone: null,
    height: 1, radius: 0.2, face: { R: 0.2, headY: 0.1, mouth: [0, 0, 0] },
  }
  const { root, body } = rig
  const torso = new Group()
  root.add(body)
  body.add(torso, rig.head, rig.armL, rig.armR)
  const pieces = [new BoxGeometry(0.3, 0.2, 0.3).translate(0, 0.27, 0)]
  const feet = [-1, 1].map(side => {
    const x = side * 0.085
    const leg = new BoxGeometry(0.075, 0.19, 0.065, 1, 6, 1)
    const sole = Array.from(leg.attributes.position.array).findIndex((y, i) => i % 3 === 1 && y < -0.094)
    let index = Math.floor(sole / 3)
    let mesh: Mesh
    if (split) {
      const hip = new Group()
      if (side < 0) rig.legL = hip
      else rig.legR = hip
      body.add(hip)
      hip.position.set(x, 0.19, 0)
      mesh = new Mesh(leg.translate(0, -0.095, 0))
      hip.add(mesh)
    } else {
      for (const g of pieces) index += g.attributes.position.count
      const finish = beginLeg(side, pieces)
      pieces.push(leg.translate(x, 0.095, 0))
      finish()
    }
    return () => {
      const m = mesh ?? torso.children[0] as Mesh
      return new Vector3().fromBufferAttribute(m.geometry.attributes.position, index).applyMatrix4(m.matrixWorld)
    }
  })
  torso.add(new Mesh(merge(pieces)))
  if (!split) bindLegs(torso, pieces, [])
  root.updateMatrixWorld()
  return { rig, feet }
}

for (const split of [false, true]) {
  test((split ? 'model legs' : 'merged legs') + ' plant, lift, and come back under the hips', () => {
    const { rig, feet } = walker(split)
    const dt = 1 / 120
    const rest = feet.map(read => read())
    for (const speed of [0.8, 2.1]) {
      const contacts: number[] = []
      const previous = feet.map(read => read())
      const planted = [0, 0], highest = [0, 0]
      let slip = 0
      for (let i = 0; i < 240; i++) {
        rig.root.position.z += speed * dt
        stride(rig, dt, speed)
        rig.root.updateMatrixWorld()
        if (rig.gait?.contact) contacts.push(rig.gait.contact)
        feet.forEach((read, j) => {
          const p = read()
          if (i > 60 && Math.abs(p.y) < 1e-5 && Math.abs(previous[j].y) < 1e-5) {
            slip = Math.max(slip, Math.abs(p.z - previous[j].z))
            planted[j]++
          }
          highest[j] = Math.max(highest[j], p.y)
          previous[j] = p
        })
      }
      expect(contacts.length).toBeGreaterThanOrEqual(5)
      expect(contacts.slice(1).every((side, i) => side === -contacts[i])).toBe(true)
      expect(Math.min(...planted)).toBeGreaterThan(8)
      expect(Math.min(...highest)).toBeGreaterThan(0.035)
      expect(slip).toBeLessThan(0.0001)
      for (let i = 0; i < 90; i++) stride(rig, dt, 0)
      expect(rig.gait?.contact).toBe(0)
      rig.root.position.z = 0
      rig.root.updateMatrixWorld()
      feet.forEach((read, j) => expect(read().distanceTo(rest[j])).toBeLessThan(1e-6))
    }
  })
}
