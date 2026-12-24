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
  const { box, CollisionWorld, disc, WALK, DRIVE, CAMERA, FILM } = await load('engine3d/collisions')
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
  {
    // Pink Shell Cove. Reach the actual marks, not the nearest walkable point on the wrong side of a rail.
    const { floor, USE, EXIT, CURB, X, LAND, GOODS, shopX, ROAD, HAMMOCK, BED, BASKET,
      FIRST_STEP, ARCH, PORCH_EXIT, DOWN, SEAT, BRIDGE, BIKE_START, BIKE_RADIUS, parkAt } =
      await load(thai + 'activities/hub/cove/layout')
    const shore = floor('outside'), room = floor('room'), shop = floor('shop')
    for (const [nav, points] of [
      [shore, [...Object.values(LAND), ...Object.values(X).map(x => [x, CURB]), USE.repairs, ARCH, USE.hammock, BIKE_START, [0, -12], [-5, -19.5], [5, -19.5]]],
      [room, [EXIT, [0, -0.49], USE.noodle, USE.bed, USE.dress, USE.milk, USE.paint, PORCH_EXIT]],
      [floor('bikes'), [EXIT, [0, -0.49], USE.custom, [3, 1.369]]],
      [floor('juice'), [EXIT, [0, -0.49], USE.blend, [3, 1.369]]],
      [floor('porch'), [FIRST_STEP, PORCH_EXIT, USE.dance, USE.exercise]],
      [floor('roof'), [DOWN, USE.binoculars, USE.lounge]],
      [floor('outside', true), [BIKE_START, ...Object.keys(X).map(parkAt), [-BRIDGE, -5.87], [BRIDGE, -5.87], [0, -5.13]]],
      [shop, [EXIT, [0, -0.49], ...GOODS.map(i => [shopX(i), -0.314])]],
    ]) {
      for (const a of points) {
        assert(nav.free(...a), 'Blocked Cove mark ' + a)
        for (const b of points) {
          const path = nav.path(a, b)
          assert.deepEqual(path?.at(-1), b, 'Unreachable Cove mark ' + a + ' to ' + b)
          path.forEach((p, i) => assert(nav.clear(i ? path[i - 1] : a, p)))
        }
      }
      nav.collisions.assertClear()
    }
    assert(!room.free(...BED) && !room.free(...BASKET) && !shore.free(...HAMMOCK))
    assert(!shore.free(0, -21) && !shore.free(0, ROAD.z))
    assert(!shore.clear(LAND.home, LAND.shop), 'The rail must send her down the steps')
    assert(!floor('porch').free(-3.72, -0.31) && !floor('roof').free(...SEAT))
    for (const id of ['roof', 'porch']) assert(!floor(id).clear([0, 1], [0, 3.21]), 'Fence at ' + id)
    const { CyclePath } = await load(thai + 'activities/hub/cove/cycle-path')
    const walk = floor('outside')
    const ride = new CyclePath(walk)
    // Both bridges and both complete circuits. Take the kickstand down and back up at each stop.
    for (const goal of [parkAt('bikes'), [-23.2, -5.78], [-17.86, -5.78], parkAt('home'),
      [0, -5.63], parkAt('shop'), [17.86, -5.78], [23.2, -5.78], parkAt('juice'), parkAt('home')]) {
      assert(ride.go(goal), 'No bicycle path to ' + goal)
      for (let i = 0; i < 390 && ride.following; i++) ride.step(0.05)
      assert.deepEqual(ride.at, goal)
      ride.park()
      assert(!walk.free(...goal), 'The parked bike must have a footprint')
      assert(walk.free(...ride.foot()), 'No landing beside the bike at ' + goal)
      assert.deepEqual(walk.path(ride.foot(), LAND.home)?.at(-1), LAND.home)
      ride.unpark()
    }
    // Aim on the far side of the parasol, where the palm trunks leave
    // narrow gaps. The bike must reach the marker without crossing the canopy.
    for (const tap of [[5.91, -5.55], [5.91, -3.17]]) {
      const target = ride.go(tap)
      assert(target, 'A tap behind the parasol had no route')
      for (let i = 0; i < 150 && ride.following; i++) ride.step(0.05)
      assert.deepEqual(ride.at, target)
    }
    for (const tap of [[-16.07, -1.25], [-10.75, -2.65]]) assert(shore.path(LAND.home, tap))
    // Steer straight down both banks, including the narrow line that used to
    // run into the rail on the return from the pinwheel. Keep the posts solid.
    for (const x of [-BRIDGE, BRIDGE]) for (const side of [-1, 1]) {
      ride.park(x + side * 2.08, -2.86, true)
      for (let i = 0; i < 16; i++) ride.step(0.05, [0, 1])
      assert(ride.z > 1.25, 'Caught a pedal on the bridge rail at ' + ride.at)
      for (let i = 0; i < 16; i++) ride.step(0.05, [-side, 0])
      assert((ride.x - x) * side < -1.65, 'Could not take the bridge from the bank at ' + ride.at)
    }
    // At the far rail, honour the kickstand's *future* footprint before she hops.
    // The destination cell as well as the precise point must be clear afterwards.
    for (const yaw of [-1, 1]) {
      ride.yaw = yaw
      ride.park(-23.21, -6.39, true)
      const landing = ride.foot()
      ride.block()
      assert(walk.free(...landing), 'Her feet landed on the kickstand')
      assert.deepEqual(ride.foot(), landing)
      assert.deepEqual(walk.path(landing, LAND.bikes)?.at(-1), LAND.bikes)
      ride.unpark()
    }
    ride.park(...parkAt('home'))
    ride.unpark()
    // A brand new solid, after a tap has planned the entire route, still stops a fast turn.
    assert(ride.go(parkAt('juice')))
    walk.collisions.add(disc('closed path', -8, 1.52, 0.287, 0, 1.561))
    for (let i = 0; i < 19; i++) ride.step(0.147)
    assert(ride.x > -9.23 && ride.x <= -8 - BIKE_RADIUS - 0.287, 'The wheels passed through a new solid')
    for (let i = 0; i < 60; i++) ride.step(0.1, [0, 1])
    assert(ride.z < 2.95, 'A bike left the path for the taxi lane')
    const palm = disc('palm by the mirror', 2, ROAD.z + 1.2, 0.2, 0, 4)
    assert(!shore.collisions.fits(palm))
    shore.collisions.add(palm)
    assert.throws(() => shore.collisions.assertClear(), /cove taxi hits palm/)
  }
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
    console.log('Game table: three tracks, shared spots, flicks, rides and die rebounds')
    // Hungry Unicorns: the treats' own round world. The rim and the cake are solid, however hard the plate is shaken;
    // a stretched neck reaches over the cake and other treats on purpose, and never past its reach.
    const { CAKE, chomp, COURSES, jiggle, MOUTH, OUT, REACH, SEATS, setPlate, SIZE, step } = await load(table + 'rules/hungry')
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let course = 1; course <= COURSES; course++) {
      const p = setPlate({ course, random, two: true })
      for (let i = 0; i < 60 * 40 && p.course === course && p.phase === 'playing'; i++) {
        if (i % 90 === 0) jiggle(p)
        if (i % 200 === 5) for (const t of p.treats) (t.vx *= 12, t.vy *= 12) // far quicker than anything in play
        if (i > 1200) chomp(p, 0, { x: random() * 2 - 1, y: random() * 2 - 1 })
        step(p, i % 7 ? 1 / 60 : 0.05)
        for (const t of p.treats) {
          const r = Math.hypot(t.x, t.y)
          assert.ok(r <= 1 - SIZE[t.kind], t.kind + ' over the rim')
          assert.ok(t.z >= 0.3 || r >= CAKE + SIZE[t.kind] - 0.05, t.kind + ' in the cake ' + r)
        }
        for (const s of SEATS) assert.ok(Math.hypot(p.necks[s].x - OUT[s][0] * MOUTH, p.necks[s].y - OUT[s][1] * MOUTH) <= REACH + 1e-6)
      }
    }
    console.log('Hungry Unicorns: three courses inside the rim and round the cake, shaken and flicked')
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
  const { trackSolids } = await load(nan + 'cup/scenery')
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
    // The buffalo grazes beside the road wherever the roll puts it (15 m either way), clear of the road and the scenery,
    // and stays put as she goes by. It's solid, so the Pajero can't drive through it on the grass.
    const c = bag.collisions
    for (const mark of r.traffic.buffalo) for (let d = -15; d <= 15; d += 1.5) {
      const scenery = [...c.solids]
      const herd = new Traffic(r.road, field, { movers: [], buffalo: [mark + d], chickens: [], monkeys: [] }, bag, 4)
      const solid = c.solids.at(-1), [b] = herd.buffalo
      assert.equal(solid.id, 'buffalo')
      assert.ok(c.fits(solid), 'the buffalo is on the road at ' + (mark + d))
      for (const q of scenery) if (q.id !== 'buffalo')
        assert.ok(Math.hypot(q.x - solid.x, q.z - solid.z) > 1.5 + (q.kind === 'box' ? 0 : q.reach) || q.bottom >= solid.top, 'the buffalo stands in the ' + q.id)
      const { x, z } = b.root.position
      let moos = 0
      for (let s = mark - 60; s < mark + 60; s += 0.5) herd.update(1 / 30, s, { s, lat: 2, speed: 15 }, { moo: () => moos++ })
      assert.ok(b.root.position.x === x && b.root.position.z === z && moos === 1, 'the buffalo wandered off')
      const [near, off] = [r.road.spotAt(mark + d - 6, r.road.half + 3.6), r.road.spotAt(mark + d + 6, r.road.half + 3.6)]
      assert.equal(c.sweep(near, off, 1.05, b.y, b.y + 2.15, DRIVE)?.id, 'buffalo')
      herd.dispose()
    }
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
    const { field } = buildRoadScene(r.road, r.def.look, bag, r.clearings())
    trackSolids(r, field, bag)
  })
  const hill = thai + 'activities/boat-trip/ride/'
  const { CHASE, CLIMB, DECK, DOOR, DOWN, DOWN_LANE, exitRoad, floorAt, HALF, hillLook, hillRoad, LANE, LOT_Y, ON_DECK, PARKED, JOY_FROM, STOP_LAT, topOf, viewOf, WAIT, WELCOME, WHO } = await load(hill + 'layout')
  const { DeckWalk, atDoor } = await load(hill + 'walk')
  const { buildRideSet } = await load(hill + 'set')
  const { buildHillTruck, DOORWAY, TRUCK } = await load(hill + 'truck')
  audit('Khaothong Hill truck', bag => {
    // The truck stays on the road's own corridor, and drives out of the lot along the reserved way.
    for (const lat of [LANE, DOWN_LANE, STOP_LAT]) assert.ok(Math.abs(lat) + TRUCK.half <= HALF, 'the truck hangs off the road')
    assert.ok(LANE - DOWN_LANE > TRUCK.half * 2 + 0.5, 'the two trucks touch as they pass')
    const road = hillRoad()
    const { field } = buildRoadScene(road, hillLook(road), bag, viewOf(road))
    buildRideSet(road, field, bag)
    const { path, joins } = exitRoad(road)
    assert.ok(path.half >= TRUCK.half)
    const on = road.sampleAt(joins), off = path.sampleAt(path.length)
    assert.ok(Math.hypot(off.x - on.x, off.z - on.z) < HALF && off.tx * on.tx + off.tz * on.tz > 0.98, 'the way out joins the road')
    // The whole body along the way out and up the road, bend by bend, against the parked cars, the shelter and the trees.
    const c = bag.collisions
    const run = (r, from, to, lats) => {
      for (const lat of lats) for (let s = from; s < to; s++) {
        const a = r.spotAt(s, lat), b = r.spotAt(s + 1, lat)
        for (const at of [-1.7, -0.6, 0.6, 1.6]) {
          const p = q => ({ x: q.x + Math.sin(q.heading) * at, z: q.z + Math.cos(q.heading) * at })
          const hit = c.sweep(p(a), p(b), TRUCK.half, a.y + 0.05, a.y + TRUCK.top, DRIVE)
          assert.ok(!hit, 'the truck hits the ' + hit?.id + ' at ' + s + ' m, ' + lat + ' m across')
        }
      }
    }
    run(path, 2, path.length - 1, [0])
    run(road, joins, topOf(road).stop - 1, [DOWN_LANE, STOP_LAT, LANE])
    // The film's cameras: the chase, anywhere between its two ends all the way along its piece of the road, and the one
    // waiting at the top (clear of the truck where it stops).
    const { chase } = CLIMB
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const [back, lat, up] = ['back', 'lat', 'up'].map(q => CHASE.from[q] + (CHASE.to[q] - CHASE.from[q]) * k)
      for (let s = chase.from; s < chase.from + chase.speed * chase.dur; s++) {
        const a = road.spotAt(s - back, lat), b = road.spotAt(s + 1 - back, lat)
        const hit = c.sweep(a, b, 0.3, a.y + up - 0.3, a.y + up + 0.3, CAMERA)
        assert.ok(!hit, 'the chase camera hits the ' + hit?.id + ' at ' + s + ' m')
      }
    }
    const end = topOf(road), [w0, w1] = [WELCOME.from, WELCOME.to].map(p => end.at(p.x, p.z))
    const post = c.sweep(w0, w1, 0.3, end.y + WELCOME.from.up - 0.3, end.y + WELCOME.to.up + 0.3, CAMERA)
    assert.ok(!post, 'the camera at the top is in the ' + post?.id)
    assert.ok(WELCOME.to.x > TRUCK.front + 2, 'the truck stops on the camera')
    // Everyone hops in and out through the doorway, clear of the panels beside it (truck space: +z forward, +x left).
    const { seats } = buildHillTruck(bag, '4', 2)
    for (const id of WHO) {
      const seat = [seats[id].position.x, seats[id].position.z], door = [DOORWAY.at[0], DOORWAY.at[2]]
      const wait = [WAIT[id][1] - PARKED[1], PARKED[0] - WAIT[id][0]], down = [DOWN[id][1] - STOP_LAT, DOWN[id][0]]
      for (const [way, from, to] of [['in', wait, door], ['to the seat', door, seat], ['out of the seat', seat, door], ['down', door, down]])
        for (let k = 0; k <= 1; k += 0.02) {
          const x = from[0] + (to[0] - from[0]) * k, z = from[1] + (to[1] - from[1]) * k
          const gap = Math.hypot(Math.max(0, DOORWAY.half - Math.abs(x)), Math.max(0, Math.abs(z - DOORWAY.z) - 0.05))
          assert.ok(gap >= 0.3, id + ' hops through the panel by the doorway, ' + way)
        }
    }
    // Aunt Joy jumps out from beside the shelter to her place behind the truck.
    {
      const [a, b] = [JOY_FROM, WAIT.joy].map(([x, z]) => ({ x, z }))
      const hit = c.sweep(a, b, 0.4, LOT_Y + 0.05, LOT_Y + 1.9, FILM)
      assert.ok(!hit, 'joy jumps through the ' + hit?.id)
    }
    // Then up onto the deck at the top, clear of its rail and the pavilion.
    const { stop, y } = topOf(road)
    for (const id of WHO) {
      const [a, b] = [DOWN[id], ON_DECK[id]].map(([ds, lat]) => road.spotAt(stop + ds, lat))
      const hit = c.sweep(a, b, 0.4, y + 0.25, y + 1.9, FILM)
      assert.ok(!hit, id + ' hops into the ' + hit?.id)
      assert.ok(-ON_DECK[id][1] > DECK.z0 + 0.3 && -ON_DECK[id][1] < DECK.z1 - 0.8, id + ' lands off the deck')
    }
    const deck = new DeckWalk(end, c)
    const spot = (x, z) => ({ x, z })
    // [from, to, may they walk it straight, what it proves]
    for (const [from, to, open, what] of [
      [spot(3, 7), spot(3, 11), false, 'off the deck, through its rail'],
      [spot(-1, 7), spot(-1, 1), true, 'off the deck by the slabs'],
      [spot(5, 7), spot(5, 2), false, 'through the bed of staked trees'],
      [spot(3, 0), spot(24, 0), true, 'along the lane'],
      [spot(5.6, -1), spot(5.6, -7), false, 'into the bank'],
      [spot(26, -1), spot(31, -1), false, 'through the sign'],
      [spot(26.9, 1), DOOR, true, 'over the landing, down the stairs and out on the terrace'],
      [spot(26.9, 6), spot(31, 6), false, 'through the landing rail'],
      [spot(26.9, 10), spot(23, 10), false, 'off the stairs into the hall'],
      [spot(26.9, 14), spot(21, 14), false, 'into the hall from the foot of the stairs'],
      [spot(26.9, 18), spot(26.9, 25), false, 'off the terrace, through its rail'],
    ]) assert.equal(deck.clear(from, to), open, what)
    // The restaurant is DOWN the stairs, a step she can take at a time.
    assert.ok(floorAt(DOOR.x, DOOR.z) < floorAt(3, 0) - 2 && floorAt(3, 12) === null)
    for (let z = 3; z < DOOR.z; z += 0.1) assert.ok(Math.abs(floorAt(26.9, z + 0.1) - floorAt(26.9, z)) < 0.4, 'a step too tall at ' + z)
    for (const id of WHO) {
      const [ds, lat] = ON_DECK[id]
      const p = road.spotAt(stop + ds, lat)
      let from = end.local(p.x, p.z)
      assert.ok(!atDoor(from))
      const follow = (steps, goal) => {
        assert.ok(steps?.length, id + ' cannot reach ' + goal)
        for (const step of steps) {
          const to = end.local(step.x, step.z)
          assert.ok(deck.clear(from, to), id + ' cut through the furniture')
          from = to
        }
      }
      follow(deck.pathIn(from), 'the restaurant')
      assert.ok(atDoor(from), id + ' missed the terrace')
      for (const goal of [spot(23, 18.5), spot(32.5, 17), spot(26.9, 6), spot(24, 1), spot(5, -2), spot(7, 7.5), spot(-5, 0), DOOR]) follow(deck.path(from, goal), JSON.stringify(goal))
      assert.ok(atDoor(from), id + ' missed the terrace on the way back')
    }
    let climb = 0, tight = 0
    for (const p of road.samples) { climb = Math.max(climb, p.grade); tight = Math.max(tight, Math.abs(road.bendAhead(p.s, 4)) / 4) }
    console.log('  ', road.length, 'm, steepest', climb.toFixed(2), ', tightest radius', (1 / tight).toFixed(1), 'm')
    assert.ok(1 / tight > HALF + 1.5, 'the road folds over itself in the hairpin')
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

  // Santa's Sleigh Ride: everywhere she can steer on the lane, everywhere the sleigh can fly, and its turn round the tree.
  {
    const RIDE = 'places/christmas/activities/ride/'
    const { buildSet, air, circlePath } = await load(RIDE + 'scenery')
    const { glowMaterials } = await load(RIDE + 'props')
    const { base, cx, FLY, FLY_RANGE, GATES, HER_R, partWay, RANGE, SLEIGH, SPILL, spillAt, TREE_S, VILLAGE } = await load(RIDE + 'course')
    audit("Santa's Sleigh Ride", bag => {
      buildSet(bag, glowMaterials(bag))
      return () => {
        const c = bag.collisions
        // Down the whole lane from every place across it, still steering at the post she'd hit (partWay is the game's own).
        const pass = (part, start) => {
          for (let s = 0, lat = start; s < SLEIGH - 4; s += 0.25) {
            const next = part ? partWay(s + 0.25, start, lat) : start
            const hit = c.sweep({ x: cx(s) + lat, z: -s }, { x: cx(s + 0.25) + next, z: -s - 0.25 }, HER_R, base(s) + 0.1, base(s) + 1.6, WALK)
            if (hit) return `${hit.id} at ${s} from ${start.toFixed(1)}`
            lat = next
          }
        }
        for (let start = -RANGE; start <= RANGE + 0.001; start += 0.1) assert.equal(pass(true, start), undefined)
        assert.match(pass(false, 0.45) ?? '', /arch post/, 'the arch posts are solid')
        assert.ok(GATES.length === 3)
        for (const side of [-1, 0, 1]) {
          // The sleigh and, 7 m ahead of it, the first reindeer.
          for (let s = SLEIGH; s < FLY.to; s += 3) {
            const at = d => ({ x: cx(s + d) + side * FLY_RANGE * Math.min(1, (s - SLEIGH) / 20), z: -s - d })
            for (const d of [0, 7]) assert.equal(c.sweep(at(d), at(d + 3), 1.1, air(s + d) + 0.05, air(s + d) + 2.2, DRIVE)?.id, undefined, `flight at ${s}`)
          }
        }
        // The start: Santa comes over the houses with the presents tumbling off, and on up the lane out of sight.
        for (let t = 0; t < SPILL.gone; t += 0.1) for (const ahead of [0, 3.5, 5.6]) {
          const d = ahead / spillAt(t).v
          const [p, q] = [spillAt(t + d), spillAt(t + d + 0.1)]
          assert.equal(c.sweep({ x: cx(p.s) + p.lat, z: -p.s }, { x: cx(q.s) + q.lat, z: -q.s }, 1.2, Math.min(p.y, q.y) - 0.2, Math.max(p.y, q.y) + 2.2, FILM)?.id, undefined, `the presents fall off at ${t.toFixed(1)}`)
        }
        // The village keeps its distance: no two cottages into each other.
        VILLAGE.forEach((a, i) => VILLAGE.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.s - b.s, cx(a.s) + a.lat - cx(b.s) - b.lat) > 8, `cottages at ${a.s.toFixed(0)} and ${b.s.toFixed(0)}`)))
        const turn = circlePath().getSpacedPoints(160)
        turn.slice(1).forEach((p, i) => assert.equal(c.sweep(turn[i], p, 1.2, p.y - 0.2, p.y + 2.2, FILM)?.id, undefined, `turn at ${i}`))
        assert.ok(c.blocked(cx(TREE_S), -TREE_S, 0.5, 0, 2, DRIVE), 'the big tree is solid')
      }
    })
  }
} finally {
  await server.close()
}
