// Run the actual stages at fixed time steps, with canvas and DOM but no GPU, sound or network.
import { levels } from './collision-levels.mjs'
import { chromium } from '@playwright/test'
import { createServer } from 'node:http'
import { createServer as vite } from 'vite'
const app = await vite({ configFile: false, appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null } })
const server = createServer((req, res) => {
  if (req.url !== '/') return app.middlewares(req, res)
  res.setHeader('Content-Type', 'text/html')
  res.end('<!doctype html><body></body>')
})
let browser
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const origin = 'http://127.0.0.1:' + server.address().port
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  const page = await browser.newPage()
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    return url.origin === origin && !url.pathname.startsWith('/audio/') ? route.continue() : route.abort()
  })
  await page.goto(origin)
  page.on('console', msg => { if (msg.type() === 'log') console.log(msg.text()) })
  // Mount production worlds too. This catches an empty index, an inactive floor, or a
  // different Bag passed into a builder, which a test of the builder alone cannot see.
  await page.evaluate(async () => {
    const dir = '/src/world/places/thailand/characters/'
    await Promise.all(['kaylee-glb', 'mom-glb', 'dad-glb'].map(async (file, i) => {
      const module = await import(dir + file + '.ts')
      await module[['kayleeReady', 'momReady', 'dadReady'][i]]()
    }))
  })
  for (const level of levels) {
    await page.evaluate(async ([path, name, start]) => {
      const { [name]: World } = await import('/src/world/places/' + path + '.ts')
      const renderer = { info: { render: {} } }
      const events = new Proxy({}, { get: () => () => {} })
      const reverse = ['Arrive', 'Hall', 'BigFrame', 'SaltHut', 'SeaHome'].includes(name)
      const world = reverse ? new World(renderer, events, start) : new World(renderer, start, events)
      try {
        world.setSize(820, 1180, 80)
        const film = start.round === 'story' || start.section === 'story'
        for (let i = 0; i < (film ? 3000 : name === 'Hall' ? 600 : 5); i++) {
          world.update(0.05)
          if (world.collisions.hits.size) world.collisions.assertClear()
          if (film && i > 20 && world.films && !world.films.on) break
        }
        if (name === 'TruckRide') {
          // Starting on the summit must hand over to the player, with no countdown to the patio.
          const step = n => { for (let i = 0; i < n; i++) world.update(0.05) }
          const start = world.qa().walk
          step(160)
          const idle = world.qa().walk
          if (!world.roam()?.walk || idle.moving || idle.entering || idle.x !== start.x || idle.z !== start.z)
            throw Error('No free walk at the summit')
          world.roamStick(0, 1)
          step(12)
          world.roamStick(0, 0)
          step(5)
          if (world.qa().walk.x < start.x + 0.5) throw Error('Thumbstick did not move up the deck')
          world.tap(0, 0, 'restaurant')
          step(1)
          if (!world.qa().walk.moving || world.qa().walk.entering) throw Error('Missed the walk to the restaurant')
          let lane = false
          for (let i = 0; i < 500 && !world.qa().walk.entering; i++) {
            step(1)
            lane ||= world.qa().walk.z < 3.75
          }
          if (!lane) throw Error('Missed the lane on the way to the restaurant')
          // Everyone is down on the path by now, not floating at the deck's height. (The last of the four is still on the
          // stairs, easing down a tread: let that step finish.)
          if (!world.qa().walk.entering) throw Error('Missed the mat at the restaurant')
          step(20)
          const up = world.qa().walk.up
          if (up.some(y => Math.abs(y) > 0.06)) throw Error('Off the ground at the restaurant: ' + up)
          if (!world.qa().walk.entering || world.roam()?.walk) throw Error('Missed the mat at the restaurant')
          world.collisions.assertClear()
        }
        if (name === 'SeaHome') {
          // Through the front door, onto every piece of furniture and up again, back out, along the porch and the
          // jetty, down the ladder, up it again, off the diving board and home: she must never end up stuck or inside a wall.
          const go = (what, want, id) => {
            if (id) world.tap(0, 0, id)
            for (let i = 0; i < 500; i++) {
              world.update(0.05)
              world.collisions.assertClear()
              if (want(world.qa())) return
            }
            throw Error('Sea house: ' + what + ' ' + JSON.stringify(world.qa()))
          }
          go('in at the door', q => q.inside && q.at.z < 1.2, 'door')
          for (const item of ['bed', 'sofa', 'bed']) go('onto the ' + item, q => q.pose !== 'stand' && q.at.y > 0.3, 'item:' + item)
          // Her wardrobe: off the bed and over to its rug, the doors open, a drawer out, something on, and closed again.
          const { WARDROBE_BODY } = await import('/src/world/places/thailand/activities/sea-house/layout.ts')
          for (const x of [WARDROBE_BODY[0] + 0.1, WARDROBE_BODY[1] - 0.1]) if (world.nav.free(x, WARDROBE_BODY[3] - 0.1)) throw Error('Sea house: walk through the wardrobe')
          go('to her wardrobe', q => q.mode === 'wardrobe' && q.pose === 'stand', 'wardrobe')
          go('the hats', q => q.closet.drawer === 'head', 'trip:ward:drawer:head')
          world.tap(0, 0, 'trip:ward:thing:crown')
          for (let i = 0; i < 60; i++) world.update(0.05)
          if (world.k.myLook.on.head !== 'crown') throw Error('Sea house: the crown is not on')
          world.go('roam')
          go('the wardrobe closes', q => q.mode === 'roam' && !q.closet.wardrobe)
          // Walled off by her own furniture she still gets there, and out again.
          const loose = world.nav.path
          world.nav.path = () => null
          world.go('wardrobe')
          go('the wardrobe behind furniture', q => q.mode === 'wardrobe')
          world.go('roam')
          go('out from behind it', q => Math.hypot(q.at.x, q.at.z - 1.35) < 0.3)
          world.nav.path = loose
          // Furniture left where the wardrobe is now steps aside onto free floor, and nothing else moves.
          const home = { items: world.s.items }
          for (const at of [{ bed: [4.59, -3.4, 0], lamp: [3.05, -4.14, 0] }, { bed: [2.75, -3.4, 2] }, { sofa: [3.0, -3.9, 1], tv: [2.6, -3.1, 0] }]) {
            world.s.items = { ...at }
            world.makeWay()
            for (const id of world.pieces.keys()) {
              const [x, z, look] = world.placeOf(id)
              if (!world.fits(id, x, z)) throw Error(`Sea house: the ${id} is in the way at ${x}, ${z}`)
              if (at[id] && look !== at[id][2]) throw Error(`Sea house: the ${id} lost its look`)
              if (at[id] && ['bed', 'lamp'].includes(id) && x < 1.85) throw Error(`Sea house: the ${id} left the bedroom`)
            }
          }
          world.s.items = home.items
          for (const id of world.pieces.keys()) world.make(id)
          world.furnish()
          go('up and out at the door', q => !q.inside && q.at.z > 2.8, 'door')
          // All of the island. One push left from the jetty must carry her right across to the beach.
          const { ARCH, BALL, GARDEN_AT, ISLET, isletOut, ISLET_FLOORS, JETTY, LANDING, POND, SANDCASTLE, SEA_Y, START, STOOLS, TRAILS } = await import('/src/world/places/thailand/activities/sea-house/layout.ts')
          const nav = world.nav
          world.walker.goTo('deck', START)
          go('to the jetty', q => Math.hypot(q.at.x - START[0], q.at.z - START[1]) < 0.05)
          for (let i = 0; i < 30; i++) world.update(0.05)
          world.roamStick(-1, 0)
          go('straight across the island', q => q.at.x < STOOLS[0][0] && Math.abs(q.at.z - LANDING[1]) < 0.5)
          world.roamStick(0, 0)
          world.update(0.05)
          go('the hammock', q => q.pose === 'sit', 'hammock')

          // The arch posts must still block her, with a clear lane through the middle.
          if (ARCH.posts.some(p => nav.free(...p))) throw Error('Sea house: walk through a flower arch post')
          // Sweep the centre and both edges of the marked paths to catch tight spots.
          for (const trail of TRAILS) for (let i = 1; i < trail.length; i++) {
            const [a, b] = [trail[i - 1], trail[i]]
            const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
            for (const d of [-0.4, 0, 0.4]) {
              const offset = ([x, z]) => [x - Math.sin(angle) * d, z + Math.cos(angle) * d]
              if (!nav.clear(offset(a), offset(b))) throw Error(`Sea house: narrow trail at ${a} to ${b}`)
            }
          }
          // A disconnected pocket can capture a shoreline tap, even if every landmark has a route.
          const seen = new Set()
          const todo = [nav.cellOf(...LANDING)]
          while (todo.length) {
            const [c, r] = todo.pop()
            const key = r * nav.cols + c
            if (!nav.freeCell(c, r) || seen.has(key)) continue
            seen.add(key)
            todo.push([c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1])
          }
          for (let r = 0; r < nav.rows; r++) for (let c = 0; c < nav.cols; c++) {
            const [x, z] = nav.center(c, r)
            if (x < JETTY[0] && nav.freeCell(c, r) && !seen.has(r * nav.cols + c)) throw Error(`Sea house: unreachable sand at ${x}, ${z}`)
          }
          for (const [what, to] of Object.entries({ arch: [ARCH.x, ARCH.z], bed: GARDEN_AT, front: [ISLET.x, ISLET.z + ISLET.rz * 0.84], ball: [BALL[0] + 0.7, BALL[1]], castle: [SANDCASTLE[0], SANDCASTLE[1] - 0.9], stools: [STOOLS[0][0] + 0.7, STOOLS[0][1]], palms: [ISLET.x, 0.9] })) {
            const way = world.nav.path([0, 4], to)
            if (!way?.length || Math.hypot(way.at(-1)[0] - to[0], way.at(-1)[1] - to[1]) > 0.3) throw Error('Sea house: no way to the ' + what)
          }
          for (const [a, b, c, d] of ISLET_FLOORS) for (const [x, z] of [[a, c], [a, d], [b, c], [b, d]]) if (isletOut(x, z) > 0.98) throw Error(`Sea house: she would walk off the sand at ${x}, ${z}`)
          const { bedAt } = await import('/src/world/places/thailand/activities/sea-house/scenery.ts')
          if (bedAt(POND[0], POND[2]) > SEA_Y - 1) throw Error('Sea house: sand in the fishing pond')
          for (const [x, z] of [LANDING, GARDEN_AT, BALL, SANDCASTLE, ...STOOLS, ...ISLET_FLOORS.flatMap(([a, b, c, d]) => [[a, c], [a, d], [b, c], [b, d]])]) if (Math.abs(bedAt(x, z)) > 0.1) throw Error(`Sea house: the sand isn't level with her feet at ${x}, ${z}: ${bedAt(x, z).toFixed(2)}`)
          // The garden: in under the arch to the back of the bed, seeds in every hole, water till they're all in bloom (she
          // walks along behind the bed after the can), something pulled out, and off again.
          go('to the garden', q => q.mode === 'garden', 'garden')
          for (let i = 0; i < 12; i++) world.tap(0, 0, 'seed:' + ['tulip', 'carrot', 'melon', 'magic'][i % 4])
          for (let i = 0; i < 12; i++) go('watering plant ' + i, q => q.garden.bloomed > i, 'plot:' + i)
          if (!world.qa().garden.full) throw Error('Sea house: twelve in bloom and no rainbow')
          for (const plot of [1, 2]) go('pulling plant ' + plot, q => !q.garden.plots[plot], 'plot:' + plot)
          for (let i = 0; i < 60; i++) world.update(0.05)
          world.go('roam')
          world.collisions.assertClear()
          // Fishing: along the jetty to its edge, a snack at a time till five are in the pool, then the big one: Dad and Mom
          // run over to hold on behind her, she hauls, and they go back to their bench.
          go('to the fishing spot', q => q.mode === 'fishing' && q.pose === 'sit', 'fishing')
          const folk = [world.mom, world.dad]
          const fishing = (what, want) => {
            for (let i = 0; i < 2400; i++) {
              const { phase, bait } = world.qa().fishing
              if ((phase === 'fish' || phase === 'shadow') && !bait) world.tap(0, 0, 'snack:' + ['strawberry', 'donut', 'shrimp', 'star'][i % 4])
              if ((phase === 'line' || phase === 'heave') && i % 8 === 0) world.tap(0, 0, null)
              world.update(0.05)
              world.collisions.assertClear()
              for (const g of folk) if (g.pos.y < 0.1 && g.walking && world.collisions.blocked(g.pos.x, g.pos.z, 0.02)) throw Error(`Sea house: ${g.m.root.name || 'a parent'} through something at ${g.pos.x}, ${g.pos.z}`)
              if (want(world.qa().fishing)) return
            }
            throw Error('Sea house: fishing, ' + what + ' ' + JSON.stringify(world.qa().fishing))
          }
          fishing('five in the pool', q => q.phase === 'bye')
          fishing('the big one on her line', q => q.phase === 'heave')
          fishing('its leap', q => q.phase === 'leap')
          if (folk.some(g => g.pos.z < 4.5)) throw Error('Sea house: Dad and Mom never got to her')
          fishing('the golden fish', q => q.cup && q.phase === 'fish')
          for (let i = 0; i < 160; i++) world.update(0.05)
          if (folk.some(g => g.pos.z > 3.2)) throw Error('Sea house: Dad and Mom never got back to their bench')
          world.go('roam')
          world.collisions.assertClear()
          go('down the ladder', q => q.floor === 'sea', 'ladder')
          go('up the ladder', q => q.floor === 'deck', 'ladder')
          go('off the board', q => q.floor === 'sea', 'board')
          go('up again', q => q.floor === 'deck', 'ladder')
          go('home', q => q.inside && q.at.z < 1.2, 'door')
          // Every job, opened from round the side by the shower: she's never walked through the house to it.
          for (const job of ['deck', 'roof', 'paint', 'windows', 'lights']) {
            go('to the shower', q => q.at.x > 6.5 && q.at.z < -1.8, 'shower')
            for (let i = 0; i < 60; i++) world.update(0.05)
            world.go(job)
            for (let i = 0; i < 160; i++) {
              world.update(0.05)
              const { x, y, z } = world.qa().at
              if (y < 1 && world.collisions.blocked(x, z, 0.1)) throw Error(`Sea house: through a wall to the ${job} at ${x}, ${z}`)
            }
            world.go('roam')
            world.collisions.assertClear()
          }
          go('home again', q => q.inside && q.at.z < 1.2, 'door')
          // Off on a coffee, then a job: the coffee wears off, and she stays where the job put her.
          world.zoom = 8
          for (let i = 0; i < 20; i++) world.update(0.05)
          world.go('roof')
          for (let i = 0; i < 100; i++) {
            world.update(0.05)
            const { x, y } = world.qa().at
            if (Math.abs(x - 3) > 0.3 || y < 1.5) throw Error('Sea house: wandered off the scaffold ' + JSON.stringify(world.qa().at))
          }
          world.go('roam')
          // Off to garden or fish with a coffee in her hand: it goes back to the machine first.
          for (const m of ['garden', 'fishing']) {
            world.carry = world.kitchen.mug
            world.k.rig.armR.attach(world.carry)
            world.go(m, true)
            if (world.qa().carrying || world.kitchen.mug.parent !== world.kitchen.machine) throw Error('Sea house: still holding the coffee at the ' + m)
            world.go('roam')
          }
          go('home once more', q => q.inside && q.at.z < 1.2, 'door')
          // From the fridge to the coffee machine, but out again on the way: it doesn't open after all.
          for (const [from, to] of [['fridge', 'coffee'], ['coffee', 'fridge']]) {
            world.go(from, true)
            world.go(to)
            world.update(0.05)
            world.go('roam')
            for (let i = 0; i < 80; i++) world.update(0.05)
            if (world.qa().mode !== 'roam') throw Error(`Sea house: the ${to} opened after she left`)
          }
          // In and out of the painting, over and over: nothing piles up.
          const things = () => {
            let n = 0
            const count = (bag) => { for (const item of bag.items) item.items ? count(item) : n++ }
            count(world.bag)
            return n
          }
          const had = things()
          for (let i = 0; i < 5; i++) {
            world.go('paint')
            world.update(0.05)
            world.go('roam')
          }
          if (things() > had) throw Error(`Sea house: painting left ${things() - had} things behind`)
          go('home for the slide', q => q.inside && q.at.z < 1.2, 'door')
          // The slide, wherever decorating lets it stand: down it and off, never through a wall or the kitchen's divider.
          // Her furniture from before the room grew (an old save) moves out with the walls: all of it fits, none overlaps.
          const { moveOut } = await import('/src/world/places/thailand/activities/sea-house/layout.ts')
          const old = { sofa: [0.2, -3.0], table: [-1.9, -0.1], tv: [-4.2, 0.35], bed: [3.75, -2.45], lamp: [2.55, -3.2], tank: [4.05, 0.85], shelf: [2.35, -1.0], plant: [4.45, -0.6], teddy: [-0.7, -1.6], slide: [-3.2, -1.35], gum: [-4.35, -1.5], castle: [2.3, 1.15], disco: [0.5, -0.9], beanbag: [-2.6, 1.25] }
          const kept = { items: world.s.items, pieces: world.pieces }
          for (const mix of [Object.keys(old), ['bed', 'tank', 'slide', 'tv'], []]) {
            world.s.items = Object.fromEntries(mix.map((id) => [id, [...moveOut(id, ...old[id]), 0]]))
            world.pieces = new Map(Object.keys(old).map((id) => [id, null]))
            // (Her wardrobe came later still: what stood in its place steps aside.)
            world.makeWay()
            for (const id of Object.keys(old)) if (!world.fits(id, ...world.placeOf(id).slice(0, 2))) throw Error('Sea house: the ' + id + ' from the old room does not fit at ' + world.placeOf(id))
          }
          world.s.items = kept.items
          world.pieces = kept.pieces
          world.s.items = { ...world.s.items, slide: [-3.85, -1.87, 0] }
          world.make('slide')
          let spots = 0
          for (let x = -5.3; x < 5.5; x += 0.45) for (let z = -3.8; z < 1.8; z += 0.35) {
            if (!world.fits('slide', x, z)) continue
            spots++
            world.s.items.slide = [x, z, 0]
            world.furnish()
            const [a, b, c, d] = [x, z + 0.75, x, z + 1.15]
            if (world.collisions.blocked(a, b, 0.07) || world.collisions.blocked(c, d, 0.2)) throw Error(`Sea house: the slide at ${x}, ${z} ends in something`)
          }
          if (spots < 8) throw Error('Sea house: nowhere to put the slide')
          for (const [x, z] of [[-3.85, -1.87], [2.9, 0.1], [2.9, 0.33]]) {
            if (!world.fits('slide', x, z)) continue
            world.s.items.slide = [x, z, 0]
            world.furnish()
            go('to the slide', q => q.at.y > 0.9, 'item:slide')
            for (let i = 0; i < 40; i++) {
              world.update(0.05)
              if (!world.qa().inside) throw Error('Sea house: the slide went through the wall')
            }
            world.collisions.assertClear()
          }
          // Coffee for Dad: he races round the porch, past the bench, the ladder and the radio's barrel.
          go('to the coffee machine', q => q.mode === 'coffee' && q.at.z < -2, 'coffee')
          for (let i = 0; i < 40; i++) world.update(0.05) // (the camera gets there)
          const button = world.qa().btnAt
          world.pointerDown(button.x, button.y)
          go('a full glass', q => q.glass >= 1)
          world.pointerUp()
          go('with the glass', q => q.carrying, 'glass')
          go('out with the coffee', q => !q.inside && q.at.z > 2.8, 'door')
          go('to Dad', q => q.dadZoom >= 1, 'family:nick')
          let laps = 0
          go('the zoomies', q => {
            if (q.dadZoom < 1) return true
            if (++laps > 2 && world.collisions.blocked(q.dad.x, q.dad.z, 0.28)) throw Error('Dad ran into something at ' + JSON.stringify(q.dad))
            return false
          })
        }
        if (name === 'SametIsland') {
          const { walkways, reach } = world.qa()
          if (walkways.gaps || Object.values(reach).includes(null)) throw Error(JSON.stringify({ walkways, reach }))
        }
        if (film && world.films?.on) throw Error('Film did not finish in ' + name)
        const c = world.collisions
        if (['WallWorld', 'SaltHut', 'Hall'].includes(name) && !c.filmSteps) throw Error('Missing scripted movement in ' + name)
        console.log(name, c.solids.length, 'solids,', c.filmSteps, 'steps')
        if (name === 'Arrive' && c.routes.length < 4) throw Error('The car and the three hops need their paths kept clear')
        c.assertClear()
        if (!c.solids.length) throw Error('No solids for ' + name)
      } finally {
        world.dispose()
      }
    }, level)
  }
  // Keep a finger on the glass, then on the counter. Neither the camera turn
  // nor the held input should send the family back into the kiosk.
  await page.evaluate(async () => {
    const { SametIsland } = await import('/src/world/places/thailand/activities/samet-trip/island/island.ts')
    const events = new Proxy({}, { get: () => () => {} })
    const island = new SametIsland({ info: { render: {} } }, { at: 'saikaew', counter: true, flags: [], time: null }, events)
    try {
      island.setSize(390, 700, 65)
      const steps = n => { for (let i = 0; i < n; i++) island.update(0.05) }
      steps(40)
      island.pointerDown(195, 660)
      steps(20)
      island.pointerUp()
      const away = island.qa()
      island.pointerDown(195, 290, 'juice')
      steps(100)
      island.pointerUp()
      const q = island.qa()
      const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
      if (distance(away, q) < 1 || q.cafe.order !== 'juice' || q.cafe.served !== 1) throw Error('Missed juice order from the sand')
      island.pointerDown(195, 260)
      for (let i = 0; i < 12; i++) {
        steps(5)
        const end = island.qa()
        if (end.cafe.served !== 1 || distance(q, end) > 0.1 || ['nick', 'ji'].some(id => distance(q.family[id], end.family[id]) > 0.1))
          throw Error('Pacing against the café')
      }
      island.pointerUp()
    } finally {
      island.dispose()
    }
  })
  for (const country of ['canada', 'poles']) {
    await page.evaluate(async country => {
      const root = '/src/world/places/' + country + '/story/'
      const { StoryStage } = await import(root + 'stage.ts')
      const { FILMS } = await import(root + (country === 'canada' ? 'films/index.ts' : 'films.ts'))
      const renderer = { info: { render: {} } }
      const worlds = new Set()
      for (const film of Object.values(FILMS)) {
        let done = false
        const stage = new StoryStage(renderer, film, { line() {}, film() {}, done() { done = true } })
        try {
          stage.setSize(820, 1180, 80)
          for (let frame = 0; !done && frame < 6000; frame++) {
            worlds.add(stage.collisions)
            stage.update(1 / 20)
            worlds.add(stage.collisions)
            if (stage.collisions.hits.size) stage.collisions.assertClear()
          }
          if (!done) throw Error('film did not finish')
        } catch (error) {
          throw Error(country + '/' + film.id + ' ' + error)
        } finally {
          stage.dispose()
        }
      }
      for (const w of worlds) w.assertClear()
      const steps = [...worlds].reduce((n, w) => n + w.filmSteps, 0)
      if (!steps || ![...worlds].some(w => w.solids.length)) throw Error('Missing film coverage for ' + country)
      console.log(country, Object.keys(FILMS).length, 'films,', steps, 'movement steps')
    }, country)
  }
} finally {
  await browser?.close()
  server.close()
  await app.close()
}
