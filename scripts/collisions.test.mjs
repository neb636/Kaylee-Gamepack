import assert from 'node:assert/strict'
import test from 'node:test'
import { Sphere, Vector3 } from 'three'
import { CollisionWorld, WALK, DRIVE, FILM, CAMERA, disc, box, ball, contact, crosses } from '../src/world/engine3d/collisions.ts'

test('a fast step cannot skip a narrow rotated wall, even across negative cells', () => {
  const w = new CollisionWorld()
  const wall = box('wall', -7, -2, 3, 0.02, 0, 2, Math.PI / 4)
  w.add(wall)
  assert.equal(w.sweep({ x: -12, z: -7 }, { x: -2, z: 3 }, 0.2, 0, 1, WALK), wall)
  assert.ok(w.blocked(-6, -3, 0.1))
  assert.ok(!w.blocked(-6, -1, 0.1))
  assert.ok(!new CollisionWorld().blocked(-7, -2, 1))
  assert.ok(crosses(-1, -1, 1, 1, 0.02, 0.02))
  assert.ok(!crosses(1, -3, 1, 3, 1, 1))
})

test('rounded corners, exact tangencies and escaping a blocked start', () => {
  const w = new CollisionWorld()
  const wall = box('shop', 0, 0, 1, 1, 0, 3)
  w.add(wall)
  const step = (a, b) => w.sweep({ x: a, z: 0 }, { x: b, z: 0 }, 0.5, 0, 1, WALK, true)
  assert.equal(step(1.4, 1.6), null)
  assert.equal(step(1.4, -5), wall)
  assert.equal(w.sweep({ x: 1.4, z: 1.4 }, { x: 2, z: 2 }, 0.5, 0, 1, WALK), null)
  assert.equal(w.sweep({ x: -4, z: 1.5 }, { x: 4, z: 1.5 }, 0.5, 0, 1, WALK), null)
  assert.equal(contact(wall, 0, 0, 0.5, 0, 1).depth, 1.5)
})

test('a low roof catches a tall vehicle while a walker passes underneath', () => {
  const w = new CollisionWorld()
  w.add(ball('crown', new Sphere(new Vector3(0, 3, 0), 1), DRIVE | CAMERA))
  assert.ok(!w.blocked(0, 0, 1, 0, 1.5, DRIVE))
  assert.ok(!w.blocked(0, 0, 1, 0, 3, WALK))
  assert.ok(w.blocked(0, 0, 1, 0, 3, DRIVE))
  assert.ok(!w.blocked(0.9, 0, 0.1, 0, 2.1, DRIVE))
})

test('reserving before or after scenery detects overlaps and distinguishes the safety margin', () => {
  for (const first of [true, false]) {
    const w = new CollisionWorld()
    const reserve = () => w.protect('taxi', box('truck', 0, 0, 1, 2, 0, 3).box, 0.3)
    if (first) reserve()
    const near = box('eave', 1.3, 0, 0.1, 1, 2, 3)
    w.add(near)
    w.add(disc('post', 0, 1, 0.2))
    if (!first) reserve()
    assert.ok(!w.fits(near))
    assert.equal(w.warnings.size, 1)
    assert.equal(w.hits.size, 1)
    assert.throws(() => w.assertClear(), /taxi hits post/)
    w.clearSolids()
    w.assertClear()
    assert.ok(!w.fits(near))
  }
})

test('a film checks between ticks and respects scene layers', () => {
  const w = new CollisionWorld()
  w.add(disc('rock', 0, 0, 0.1, 0, 1, FILM))
  w.filmStep('hop', new Vector3(-2, 2, 0), new Vector3(2, 2, 0), 1)
  w.assertClear()
  w.filmStep('glide', new Vector3(-2, 0, 0), new Vector3(2, 0, 0), 1)
  assert.throws(() => w.assertClear(), /glide hits rock/)
})

test('a tall post with room beside an upright path clears even the margin', () => {
  const w = new CollisionWorld()
  w.protect('walkway', box('lane', 0, 0, 0.5, 3, 0, 1.5).box, 0.25, WALK)
  assert.ok(w.fits(disc('post', 1.26, 0, 0.5, 0, 4)))
  assert.ok(!w.fits(disc('post', 1.24, 0, 0.5, 0, 4)))
})
