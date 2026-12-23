// Use the production builders (including their seeds, bends and height maps) without a renderer.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { Box3, Vector3 } from 'three'

globalThis.location = new URL('http://localhost/')
const server = await createServer({
  configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const load = p => server.ssrLoadModule('/src/world/' + p + '.ts')
  const { Bag } = await load('engine3d/dispose')
  const { box, CollisionWorld, disc, WALK } = await load('engine3d/collisions')
  const { Driver } = await load('engine3d/drive')
  const { NavGrid } = await load('engine3d/nav')
  const grid = new NavGrid(-4, -4, 4, 4)
  grid.carve(-4, 4, -4, 4)
  grid.block(-0.1, 0.1, -1, 1)
  grid.commit()
  const from = [-2, 0], to = [2, 0]
  assert.ok(!grid.clear(from, to))
  const path = grid.path(from, to)
  assert.ok(path && path.length > 1)
  path.forEach((p, i) => assert.ok(grid.clear(i ? path[i - 1] : from, p)))
  grid.setDynamic([[-0.1, 0.1, -4, 4]])
  assert.equal(grid.path(from, to), null)
  grid.setDynamic([])
  assert.ok(grid.path(from, to))
  const w = new CollisionWorld()
  w.add(box('rail', 0, 2, 1, 0.01, 0, 1))
  const driver = new Driver({}, w, { r: 0.4, at: [-1, 1] })
  driver.place(0, 0, 0)
  driver.vz = 9
  driver.advance(0.5, 0)
  assert.ok(driver.z < 0.61 && driver.vz < 0)
  driver.advance(0.1, 0)
  assert.ok(driver.z < 0)

  driver.place(0, 0, 0)
  driver.vx = 0.5
  driver.vz = 9
  driver.advance(0.1, 0)
  assert.ok(driver.x > 0 && driver.z < 0, 'slide along the rail')
  const post = new CollisionWorld()
  post.add(box('post', 0, 0.5, 0.01, 0.01, 0, 1))
  const boat = new Driver({}, post, { r: 0.25, at: [-1, 1] })
  boat.place(-1, 0, 0)
  boat.vx = 10
  boat.advance(0.2, 0)
  assert.ok(boat.x < 0, 'the side of the boat must not pass through a thin post')

  function audit(name, build) {
    const bag = new Bag()
    try {
      const check = build(bag)
      const c = bag.collisions
      assert.ok(c.solids.length && c.routes.length, 'Missing solids or protected route in ' + name)
      c.assertClear()
      console.log(name, c.solids.length, 'solids,', c.routes.length, 'volumes,', c.warnings.size, 'near misses')
      check?.()
    } finally {
      bag.dispose()
    }
  }
  const thai = 'places/thailand/'
  // Upstairs table. The level is printed, so a lifted counter can cross every
  // other counter and decoration. Its base must fit at both ends and on a ride.
  {
    const table = thai + 'activities/hub/board-games/'
    const { foot, hitStop, reflect, ridePoint, rideProgress, spot, stride, tokenWidth, W, H } = await load(table + 'layout')
    const { FINISH } = await load(table + 'rules/round')
    const { CHUTES, LADDERS } = await load(table + 'rules/chutes')
    const fits = ({ x, y }, w) => x >= .4*w && x <= W - .4*w && y >= .71*w && y <= H - .23*w
    for (const [id, end] of Object.entries(FINISH)) {
      const w = tokenWidth[id]
      for (let n = 0; n <= end; n++) {
        assert.ok(fits(spot(id, n), w), id + ' ' + n)
        const left = foot(id,n,0,true), right = foot(id,n,1,true)
        assert.ok(fits(left,.76*w) && fits(right,.76*w) && right.x - left.x > .75*w, id + ' sharing ' + n)
        if (n) assert.equal(hitStop(id,[n],spot(id,n-1),spot(id,n),stride[id]*.68),n)
      }
      // Flick across the first three lights in one frame, then miss them all.
      const a = spot(id,1), b = spot(id,3)
      assert.equal(hitStop(id,[1,2,3],{x:0,y:a.y},{x:b.x + stride[id],y:b.y},stride[id]*.68),3)
      assert.equal(hitStop(id,[1,2,3],{x:0,y:30},{x:W,y:30},stride[id]*.68),undefined)
    }
    for (const [kind, pairs] of [['ladder', LADDERS], ['chute', CHUTES]]) {
      for (const [from, to] of Object.entries(pairs)) {
        const ride = {kind,from:Number(from),to}
        for (let i = 0; i <= 100; i++) {
          const p = ridePoint(ride,i/100)
          assert.ok(fits(p, tokenWidth.chutes), kind + ' ' + from + ' → ' + to)
          assert.ok(Math.abs(rideProgress(ride,p)-i/100) < .07)
        }
      }
    }
    assert.ok(Math.abs(reflect(.45,.36)-.27) < 1e-8)
    for (let x = -8; x <= 8; x += .01) assert.ok(Math.abs(reflect(x,.36)) <= .360001)
    // The unicorns reach over the bowl. Only the mouths catch sweets.
    const { Feast, rim, radius } = await load(table + 'hungry/feast')
    const bowl = new Feast({}, true, { speed: 250, width: 63, stroke: .36, wait: 1 }, () => .22)
    bowl.press(0, true)
    bowl.press(1, true)
    let caught = 0
    for (let i = 0; i < 1200 && bowl.phase !== 'finished'; i++) {
      bowl.step(.05, e => { if (e.kind === 'catch') caught++ })
      for (const sweet of bowl.sweets) {
        assert.ok(Math.hypot((sweet.x - 500)/(rim.x - radius), (sweet.y - 300)/(rim.y - radius)) <= 1.00001)
      }
    }
    assert.equal(caught, 30)
    assert.equal(bowl.phase, 'finished')
    console.log('Game table: three tracks, shared spots, flicks, rides, die rebounds and the candy bowl')
  }
  const s = thai + 'activities/samet-trip/island/'
  const { buildIsland, plantShapes, rng, sametGeo } = await load(s + 'scenery')
  const { buildProps } = await load(s + 'props')
  const { Taxi } = await load(s + 'taxi')
  const { at, FRAMES, TAXI_STOPS, spotStart, BEACH_BAR, TICKET_BOOTH, SNORKEL_HUT } = await load(s + 'layout')
  audit('Samet', bag => {
    const { ground, root, blockers, cull, cullable } = buildIsland(bag)
    const { pokes, cafe } = buildProps(bag, root, ground, blockers, cullable)
    // Interactive trees always use their original single model, even across a camera cut.
    for (const tree of ['palm:0', 'samet:0']) assert.equal(pokes.get(tree).g.children.length, 1, tree)
    // Cross both detail boundaries, leave the draw radius and cut back as a film or photo does.
    const bush = cullable.find(t => t.g.parent === pokes.get('bush:0').g)
    const shop = cullable.find(t => !t.mid && t.far)
    assert.ok(bush?.mid && bush.far && shop)
    const triangles = group => {
      let count = 0
      group.traverse(o => {
        if (o.isMesh) count += (o.geometry.index ?? o.geometry.attributes.position).count / 3
      })
      return count
    }
    assert.ok(triangles(bush.g) > triangles(bush.mid) && triangles(bush.mid) > triangles(bush.far))
    assert.ok(triangles(shop.g) > triangles(shop.far))
    cull(shop.x + 52, shop.z, 95, shop)
    assert.ok(shop.g.visible && !shop.far.visible, 'Keep the subject detailed in a long shot')
    for (const [distance, plantLevel, shopLevel] of [[0, 'g', 'g'], [24, 'mid', 'g'], [52, 'far', 'far'], [120], [1, 'g', 'g']]) {
      for (const [tile, active] of [[bush, plantLevel], [shop, shopLevel]]) {
        cull(tile.x + distance, tile.z, 95)
        for (const key of ['g', 'mid', 'far'])
          if (tile[key]) assert.equal(tile[key].visible, key === active, key + ' at ' + distance)
      }
    }
    const world = bag.collisions
    const routes = new Set(world.routes.map(r => r.name))
    for (const stop of TAXI_STOPS) for (const shot of ['parked', 'leaving', 'arriving'])
      assert.ok(routes.has(stop.id + ' ' + shot))
    // The former palm in front of the snorkel stand must fail placement even with a new seed.
    const old = at(FRAMES.wongduan, 11.61, -9.5)
    assert.ok(!world.fits(disc('palm', old.x, old.z, 0.38, 0, 6)))
    for (const [id, shop] of [['saikaew', BEACH_BAR], ['nadan', TICKET_BOOTH], ['wongduan', SNORKEL_HUT]]) {
      const f = FRAMES[id]
      const start = spotStart(id, true)
      const y = ground.heightAt(start.x, start.z)
      assert.ok(!world.blocked(start.x, start.z, 0.38, y, y + 1.6), id + ' counter start')
      const v = shop.v + shop.depth / 2 + 2.2
      const end = side => at(f, shop.u + side * (shop.width / 2 + 1.5), v)
      assert.equal(world.sweep(end(-1), end(1), 0.3, y, y + 1.5, WALK), null, id + ' counter walkway')
      if (id === 'saikaew') assert.equal(world.sweep(start, cafe.mat, 0.3, y, y + 1.5, WALK), null)
    }
    // The driver's whole face must fit in the opening between the door and the cab roof.
    const taxi = new Taxi(bag)
    taxi.root.updateMatrixWorld(true)
    for (const part of [taxi.driver.eyes, taxi.driver.mouth]) {
      const bounds = new Box3().setFromObject(part, true)
      assert.ok(bounds.min.y > 1.13 && bounds.max.y < 1.96, 'Sun bear behind the door or roof')
    }
    // Follow the window-side paw through the wave in cab coordinates. It starts
    // and ends touching the wheel, above the door wherever it reaches outside.
    const { armL, head, face, height } = taxi.driver
    const rim = new Vector3(1.51, 1.21, 0.44 + 0.188)
    const point = new Vector3()
    taxi.waveHello()
    for (let frame = 0; frame <= 84; frame++) {
      if (frame) taxi.update(1 / 60)
      taxi.root.updateMatrixWorld(true)
      const cab = taxi.st.body.matrixWorld.clone().invert()
      const cheek = head.localToWorld(new Vector3(0, face.headY, 0)).applyMatrix4(cab)
      let grip = Infinity
      armL.traverse(part => {
        if (!part.isMesh) return
        const vertices = part.geometry.attributes.position
        for (let i = 0; i < vertices.count; i++) {
          point.fromBufferAttribute(vertices, i)
          if (point.length() < 0.13 * height) continue // shoulder and sleeve
          point.applyMatrix4(part.matrixWorld).applyMatrix4(cab)
          assert.ok(point.z < 0.84 || point.y > 1.13, 'Waving paw through the door')
          assert.ok(point.distanceTo(cheek) > face.R, 'Waving paw through the cheek')
          grip = Math.min(grip, point.distanceTo(rim))
        }
      })
      if (frame === 0 || frame === 84) assert.ok(grip < 0.024, 'Paw off the steering wheel')
      if (frame === 42) assert.ok(grip > 0.15, 'Paw never left the wheel')
    }
    assert.equal(world.warnings.size, 0)
    return () => {
      // The original interactive tree on Sai Kaew. Reintroducing it must fail both ways.
      const { x, z } = at(FRAMES.saikaew, -10, -13.5)
      const parts = sametGeo(rng(4242), 0, 0, 0, 1.3)
      const shapes = plantShapes(parts, new Vector3(x, Math.max(0, ground.heightAt(x, z)), z))
      assert.ok(shapes.some(shape => !world.fits(shape)))
      for (const shape of shapes) world.add(shape)
      assert.throws(() => world.assertClear(), /saikaew (leaving|arriving) hits/)
      for (const g of parts) g.dispose()
    }
  })
  const { Traffic } = await load(thai + 'trip/road/traffic')
  const { buildRoadScene } = await load(thai + 'trip/road/build')
  const nan = thai + 'activities/nan-trip/'
  const { ROAD_IDS, nanRoad, driveClearings } = await load(nan + 'drive/roads')
  const { buildRaceground } = await load(nan + 'drive/raceground')
  const { TRACK_IDS, Track } = await load(nan + 'cup/track')
  const { buildGroundSet } = await load(nan + 'cup/groundSet')
  audit('Nan race ground', bag => {
    buildGroundSet(bag)
  })
  for (const id of ROAD_IDS) audit('Nan ' + id, bag => {
    const r = nanRoad(id)
    const { field } = buildRoadScene(r.road, r.look, bag, driveClearings(r))
    if (id === 'city') buildRaceground(r.road, field, bag)
    // Start a convoy on the actual road, including an extra with an identical timing
    // mark. Each must pass once, steer out and back under power, and clear the set.
    const movers = ['songthaew', 'scooter', 'car', 'tuktuk'].map((kind, i) =>
      ({ kind, speed: 6, when: 60, from: r.road.length - 140 + Math.max(0, i - 1) * 55 }))
    const traffic = new Traffic(r.road, field, { movers, buffalo: [], chickens: [], monkeys: [] }, bag, 4)
    const her = { s: 4, lat: 0, speed: 16 }
    const ev = { toot() {} }
    const cars = [...traffic.movers].sort((a, b) => a.s - b.s)
    for (const m of cars) assert.ok(m.root.visible && m.s > m.plan.from && m.lat === -2)
    for (let frame = 1; frame < 30 * 200 && cars.some(m => m.state === 'go'); frame++) {
      const before = cars.map(m => m.root.position.clone())
      her.s = Math.min(r.road.length, her.s + her.speed / 30)
      traffic.update(1 / 30, frame / 30, her, ev)
      for (const [i, m] of cars.entries()) {
        if (m.state !== 'go') continue
        const step = m.root.position.clone().sub(before[i])
        assert.ok(step.length() > 0 && step.length() < 0.3, id + ' ' + m.plan.kind + ' stuck or jumped at ' + m.s)
        const facing = new Vector3(0, 0, 1).applyQuaternion(m.root.quaternion)
        assert.ok(facing.dot(step.normalize()) > 0.98, id + ' sliding at ' + m.s)
        assert.ok(m.lat >= -3.4 && m.lat <= -2)
        if (i && cars[i - 1].state === 'go') assert.ok(m.s - cars[i - 1].s > 7)
      }
    }
    assert.equal(traffic.counts.yields, cars.length)
    for (const m of cars) assert.ok(m.passed && m.lat === -2 && m.state === 'gone')
    traffic.dispose()
    // A banana's or bamboo's leaves arch over the car: at its height only the stems are solid, never an invisible wall.
    // And no plant is solid where the Pajero can't get to it.
    for (const q of bag.collisions.solids) {
      if (q.id === 'banana') assert.ok(q.reach < 1, 'Banana solid past its stem: ' + q.reach)
      if (q.id === 'bamboo') assert.ok(q.reach < 2, 'Bamboo solid past its canes: ' + q.reach)
      if (/^(banana|bamboo|near|near2|shrub|canopy)$/.test(q.id))
        assert.ok(r.road.locate(q.x, q.z).d - q.reach < r.road.half + 8, q.id + ' is solid out of reach')
    }
  })
  for (const id of TRACK_IDS) audit('Cup ' + id, bag => {
    const r = new Track(id)
    buildRoadScene(r.road, r.def.look, bag)
  })
  const { Course } = await load('places/canada/activities/bike/trail')
  const { buildForest } = await load('places/canada/activities/bike/scenery')
  const { Bear } = await load('places/canada/activities/bike/critters')
  audit('Canada bike', bag => {
    buildForest(new Course(), () => false, bag)
    // The blueberry picker stays off the trail. Her heels roll on the ground through the whole wave.
    const bear = new Bear(bag)
    const bounds = new Box3()
    bear.poke()
    for (let frame = 0; frame <= 181; frame++) {
      if (frame) bear.update(1 / 60, frame / 60)
      bear.root.updateMatrixWorld(true)
      bounds.setFromObject(bear.rig.body, true) // exclude the fixed blob shadow
      assert.ok(Math.abs(bounds.min.y) < 0.011, 'Trail bear lost ground contact at frame ' + frame)
      if (frame === 90) assert.ok(bounds.max.y > 1.8, 'Trail bear should stand up to wave')
      if (frame === 181) assert.ok(bounds.max.y < 1.8, 'Trail bear should sit again')
    }
  })
} finally {
  await server.close()
}
