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
      const reverse = ['Arrive', 'Hall', 'BigFrame', 'SaltHut'].includes(name)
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
        if (name === 'BeachHouse') {
          // Every toy's own spot, floor after floor, by the stairs, the ladder and the chute: she gets there, and never
          // stands inside anything on the way. (Riding a link she's between floors, on its own marks.)
          const at = await import('/src/world/places/keys/activities/house/layout.ts')
          const stops = [
            ...['COFFEE', 'TREE', 'BED', 'RADIO'].map(k => [k, 'house', at[k].stand]),
            ...Object.entries(at.WALLS).map(([k, w]) => ['the wall ' + k, 'house', w.stand]),
            ...Object.entries(at.FIXES).map(([k, f]) => ['fixing the ' + k, f.floor, f.stand]),
            ['LIFT', 'ground', at.LIFT.stand],
          ]
          // Everything drawn where she walks is solid, and she goes round a porch post, not through it.
          const nav = id => world.walker.floors.find(f => f.id === id).nav
          for (const [what, floor, x, z] of [...at.POSTS.xs.map(x => ['a porch post', 'house', x, at.POSTS.z]), ['the egg stool', 'house', at.STOOL.x, at.STOOL.z], ...at.BIRDS.map(b => ['a flamingo', 'ground', b.x, b.z]), ...world.land.palms.map(p => p.position).filter(p => p.z > at.GROUND_BOX.z0).map(p => ['a palm', 'ground', p.x, p.z])])
            if (nav(floor).free(x, z)) throw Error('She can walk through ' + what + ' at ' + [x, z])
          const post = at.POSTS.xs[2]
          stops.push(['in front of a post', 'house', [post, 1.5]], ['behind it', 'house', [post, -0.6]])
          const floors = new Set()
          for (const [id, floor, at] of [...stops, ['roof again', 'roof', [5.7, -0.4]], ['down the chute', 'ground', [6.4, 6.6]], ['home', 'house', [-0.6, 0.6]]]) {
            let there = false
            if (!world.walkTo(floor, at, () => { there = true })) throw Error('No way to ' + id)
            for (let i = 0; i < 700 && !there; i++) {
              world.update(0.05)
              const q = world.qa()
              if (q.using) world.use(null)
              const nav = world.walker.floor.nav
              if (!q.riding && !nav.free(q.x, q.z)) throw Error('Inside something at ' + [q.floor, q.x, q.z] + ' on the way to ' + id)
            }
            if (!there) throw Error('Never reached ' + id + ': ' + JSON.stringify([world.qa().floor, world.qa().x, world.qa().z]))
            floors.add(world.qa().floor)
          }
          if (floors.size !== 3) throw Error('Missed a floor: ' + [...floors])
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
