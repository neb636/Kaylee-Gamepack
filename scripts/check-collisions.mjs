// Use the production builders (including their seeds, bends and height maps) without a renderer.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { Vector3 } from 'three'

globalThis.location = new URL('http://localhost/')
const server = await createServer({
  configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
try {
  const load = p => server.ssrLoadModule('/src/world/' + p + '.ts')
  const { Bag } = await load('engine3d/dispose')
  const { box, CollisionWorld } = await load('engine3d/collisions')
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
  const s = thai + 'activities/samet-trip/island/'
  const { buildIsland, plantShapes, rng, sametGeo } = await load(s + 'scenery')
  const { buildProps } = await load(s + 'props')
  const { at, FRAMES, TAXI_STOPS, bay, BEACH_BAR } = await load(s + 'layout')
  audit('Samet', bag => {
    const { ground, root, blockers, cull, cullable } = buildIsland(bag)
    const { pokes } = buildProps(bag, root, ground, blockers, cullable)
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
    // A generated palm once trapped the family between this bar and the umbrella sets.
    const v = BEACH_BAR.v + BEACH_BAR.depth / 2 + 1.85
    for (let u = BEACH_BAR.u - 4; u <= BEACH_BAR.u + 4; u += 0.1) {
      const p = bay(u, v)
      const y = ground.heightAt(p.x, p.z)
      assert.ok(!world.blocked(p.x, p.z, 0.3, y, y + 1.5), 'Blocked bar walkway at ' + u)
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
  const { buildRoadScene } = await load(thai + 'trip/road/build')
  const nan = thai + 'activities/nan-trip/'
  const { ROAD_IDS, nanRoad, driveClearings } = await load(nan + 'drive/roads')
  const { TRACK_IDS, Track } = await load(nan + 'cup/track')
  for (const id of ROAD_IDS) audit('Nan ' + id, bag => {
    const r = nanRoad(id)
    buildRoadScene(r.road, r.look, bag, driveClearings(r))
  })
  for (const id of TRACK_IDS) audit('Cup ' + id, bag => {
    const r = new Track(id)
    buildRoadScene(r.road, r.def.look, bag)
  })
  const { Course } = await load('places/canada/activities/bike/trail')
  const { buildForest } = await load('places/canada/activities/bike/scenery')
  audit('Canada bike', bag => {
    buildForest(new Course(), () => false, bag)
  })
} finally {
  await server.close()
}
