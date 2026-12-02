// Italy's QA scenarios, picked up by scripts/qa-screens.mjs (screens), qa-pacing.mjs (pacing) and
// qa-motion.mjs (motion). A new activity can keep its own next to its sections.ts (activities/<id>/qa.mjs);
// sections no screen reaches get a plain screenshot anyway. Not part of the app: Node runs it, Vite never sees it.
import { skip, vp } from '../../../../scripts/qa-lib.mjs'

/** Screenshots (scripts/qa-screens.mjs): how to get to each screen from a fresh start. */
export const screens = [
  { name: 'italy-intro', hash: '#/world/italy', reset: true, wait: 300 },
  { name: 'italy-hub', hash: '#/world/italy', act: skip },
  { name: 'pizzeria-story', hash: '#/world/italy/pizzeria', reset: true, wait: 400 },
  { name: 'pizzeria-play', hash: '#/world/italy/pizzeria', reset: true, act: async (p) => { await skip(p); await p.waitForTimeout(1800) } },
  { name: 'olives-story', hash: '#/world/italy/olives', reset: true, wait: 400 },
  { name: 'olives-play', hash: '#/world/italy/olives', reset: true, act: async (p) => { await skip(p); await p.waitForTimeout(1800) } },
  { name: 'trevi-story', hash: '#/world/italy/trevi', reset: true, wait: 400 },
  { name: 'trevi-play', hash: '#/world/italy/trevi', reset: true, act: async (p) => { await skip(p); await p.waitForTimeout(1800) } },
  { name: 'colosseum-story', hash: '#/world/italy/colosseum', reset: true, wait: 400 },
  { name: 'colosseum-play', hash: '#/world/italy/colosseum', reset: true, act: async (p) => { await skip(p); await p.waitForTimeout(1800) } },
  { name: 'venice-story', hash: '#/world/italy/venice', reset: true, wait: 400 },
  { name: 'venice-pick', hash: '#/world/italy/venice', reset: true, act: async (p) => { await skip(p); await p.waitForTimeout(900) } },
  // Venice moments, opened by section link (#/world/sections): driving, a friend riding with the LEFT/RIGHT "go this
  // way" bubble, Gino's trip to the mask shop, the mirror mask, the night finale.
  ...['cruise', 'ride-1', 'trip', 'mask', 'finale'].map((to) => ({
    name: `venice-${to}`,
    hash: `#/world/italy/venice/${to}`,
    reset: true,
    wait: to === 'trip' ? 6000 : to === 'finale' ? 2500 : 1500,
  })),
  { name: 'etna-story', hash: '#/world/italy/etna', reset: true, wait: 400 },
  { name: 'etna-play', hash: '#/world/italy/etna', reset: true, act: async (p) => { await skip(p); await p.waitForTimeout(1800) } },
  // Etna moments, opened by section link: the lemon grove, the chestnut forest and stream, the cold (snow falling, the
  // scarf on its trail post), the snow drifts, the full cart going down, the granita stand and the piano payoff.
  ...['grove', 'forest', 'cold', 'snow', 'full', 'granita', 'payoff'].map((to) => ({
    name: `etna-${to}`,
    hash: `#/world/italy/etna/${to}`,
    reset: true,
    wait: to === 'payoff' ? 2500 : 1500,
  })),
  { name: 'italy-hub-stamps', hash: '#/world/italy', stampAll: 'italy' },
  { name: 'italy-opera', hash: '#/world/italy/party', stampAll: 'italy', act: async (p) => { await skip(p); await p.waitForTimeout(2500) } },
  // Opera moments, opened by section link: the owl, the solos, the wishing star, Lupa's high note, the jets' sky and
  // the picnic.
  ...['owl', 'solo', 'star', 'high', 'sky', 'picnic'].map((to) => ({
    name: `opera-${to}`,
    hash: `#/world/italy/party/${to}?stamps=all`,
    wait: to === 'star' ? 2600 : 1200,
  })),
  // The Pizzeria's later pizzas, straight from a link instead of three pizzas of play.
  ...['bufala?at=toppings', 'gino?at=cut', 'own?at=sauce&sauce=pink', 'own?at=oven', 'payoff'].map((to) => ({
    name: `pizzeria-${to.replace(/[?&=]+/g, '-')}`,
    hash: `#/world/italy/pizzeria/${to}`,
    reset: true,
    wait: 1500,
  })),
]

/** Auto-played runs (scripts/qa-pacing.mjs): talk before the first touch, talk per touch, the play strip. */
export const pacing = [
  { name: 'italy intro + map', id: 'italy', hash: '#/world/italy', reset: true, play: false },
  { name: 'italy pizzeria', id: 'pizzeria', hash: '#/world/italy/pizzeria', reset: true },
  { name: 'italy olive grove', id: 'olives', hash: '#/world/italy/olives', reset: true },
  { name: 'italy trevi fountain', id: 'trevi', hash: '#/world/italy/trevi', reset: true },
  { name: 'italy colosseum', id: 'colosseum', hash: '#/world/italy/colosseum', reset: true },
  { name: 'italy venice', id: 'venice', hash: '#/world/italy/venice', reset: true },
  { name: 'italy snow on a volcano', id: 'etna', hash: '#/world/italy/etna', reset: true },
  { name: 'italy opera (finale)', id: 'opera', hash: '#/world/italy/party', stampAll: 'italy' },
]

/** Filmed moments (scripts/qa-motion.mjs): the core verbs, driven the way a child would. */
export const motion = []

// Venice greybox: grab the gondola, pull it right (wake, tilt, the canal scrolls), then back left (the happy spin).
const veniceDrive = (name, seconds, moves) => ({
  name,
  seconds,
  setup: async (page, base) => {
    await page.goto(`${base}#/world/italy/venice/cruise`)
    await page.waitForTimeout(1400)
  },
  act: async (page) => {
    const b = await page.locator('[aria-label="gondola"]').boundingBox()
    if (!b) throw new Error('no gondola found')
    // The gondola element is its waterline anchor; grab just above it, on the hull.
    const x = b.x
    const y = b.y - 30
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (const [dx, dy, ms] of moves) {
      const steps = Math.max(2, Math.round(ms / 40))
      await page.mouse.move(x + dx * vp.width, y + dy * vp.height, { steps })
      await page.waitForTimeout(ms)
    }
    await page.mouse.up()
  },
})
motion.push(
  veniceDrive('venice-drive', 3.2, [[0.3, 0, 1200], [0.3, -0.1, 600], [-0.35, -0.1, 900]]),
  veniceDrive('venice-coast', 2.4, [[0.35, 0, 450]]),
)

// Snow on a Volcano: grab Nino and lead him up the trail (trot, the cart rattles after him), then back the other way
// (he hops round and the cart swings round behind him); and in the cold, with snow falling.
const etnaDrive = (name, seconds, jump, moves) => ({
  name,
  seconds,
  setup: async (page, base) => {
    await page.goto(`${base}#/world/italy/etna/${jump}`)
    await page.waitForTimeout(1500)
  },
  act: async (page) => {
    const b = await page.locator('[aria-label="Nino"]').boundingBox()
    if (!b) throw new Error('no Nino found')
    // The Nino element is his hooves' anchor; grab him by the body.
    const x = b.x
    const y = b.y - 60
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (const [dx, dy, ms] of moves) {
      const steps = Math.max(2, Math.round(ms / 40))
      await page.mouse.move(x + dx * vp.width, y + dy * vp.height, { steps })
      await page.waitForTimeout(ms)
    }
    await page.mouse.up()
  },
})
motion.push(
  etnaDrive('etna-trot', 3.2, 'grove', [[0.3, 0, 1200], [-0.3, 0, 1200]]),
  etnaDrive('etna-cold', 3.2, 'cold', [[0.25, 0, 900]]),
)

// The opera: swing the conductor's wand (big swings bounce the band high, little ones sway), then stop (freeze).
const operaSwing = (name, seconds, size, ms) => ({
  name,
  seconds,
  setup: async (page, base) => {
    await page.goto(`${base}#/world/italy/party/candles?stamps=all`)
    await page.waitForTimeout(600)
    await skip(page)
    await page.waitForTimeout(400)
  },
  act: async (page) => {
    const x = vp.width * 0.5
    const y = vp.height * 0.4
    await page.mouse.move(x, y)
    await page.mouse.down()
    for (let i = 0; i < 6; i++) {
      await page.mouse.move(x + (i % 2 ? -1 : 1) * size * vp.width, y + 10, { steps: 8 })
      await page.waitForTimeout(ms)
    }
    await page.mouse.up()
  },
})
motion.push(operaSwing('opera-forte', 3.4, 0.35, 280), operaSwing('opera-piano', 3.4, 0.05, 280))

// The Pizzeria: each station's verb from its own link, played the way a child would (dough, sauce, toppings, the
// oven, the cutter), then the Queen's pizza turning into the flag and Cesare sneaking the mozzarella.
const pizzeria = (name, seconds, to, act) => ({
  name,
  seconds,
  setup: async (page, base) => {
    await page.goto(`${base}#/world/italy/pizzeria/${to}`)
    await page.waitForTimeout(1500)
  },
  act,
})
const pizzaTopping = async (page, kind, x, y) => {
  const from = await page.getByRole('img', { name: `${kind} in the tray`, exact: true }).boundingBox()
  const to = await page.locator('[data-target="surface"]').boundingBox()
  if (!from || !to) throw new Error(`no ${kind} or no pizza found`)
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width * x, to.y + to.height * y, { steps: 14 })
  await page.waitForTimeout(120)
  await page.mouse.up()
  await page.waitForTimeout(380)
}
// The oven's buttons pulse, so tap where they are instead of waiting for them to hold still.
const pizzaOvenTap = async (page, name) => {
  const button = page.getByRole('button', { name, exact: true })
  await button.waitFor({ timeout: 6000 })
  await page.waitForTimeout(350)
  const b = await button.boundingBox()
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  // The button shrinks away before the next one pops in: wait, or the next tap would find the one that is leaving.
  await button.waitFor({ state: 'detached', timeout: 3000 })
}
motion.push(
  pizzeria('pizzeria-dough', 5, 'queen?at=dough', async (page) => {
    for (let i = 0; i < 3; i++) {
      await page.getByRole('button', { name: 'dough', exact: true }).tap()
      await page.waitForTimeout(1250)
    }
  }),
  pizzeria('pizzeria-sauce', 6, 'bufala?at=sauce', async (page) => {
    const b = await page.getByRole('button', { name: 'pizza to spread sauce on', exact: true }).boundingBox()
    if (!b) throw new Error('no pizza to spread sauce on')
    const at = (i, n) => {
      const a = (i / n) * Math.PI * 2 * 4.5
      const r = 0.34 * (1 - (i / n) * 0.92)
      return [b.x + b.width * (0.5 + Math.cos(a) * r), b.y + b.height * (0.5 + Math.sin(a) * r)]
    }
    await page.mouse.move(...at(0, 110))
    await page.mouse.down()
    for (let i = 1; i <= 110; i++) {
      await page.mouse.move(...at(i, 110))
      await page.waitForTimeout(28)
    }
    await page.mouse.up()
  }),
  pizzeria('pizzeria-toppings', 7, 'bufala?at=toppings', async (page) => {
    for (const [x, y] of [[0.34, 0.36], [0.66, 0.36], [0.5, 0.56], [0.34, 0.72], [0.66, 0.72]]) await pizzaTopping(page, 'olive', x, y)
  }),
  pizzeria('pizzeria-oven', 13, 'bufala?at=oven', async (page) => {
    await page.waitForTimeout(600)
    await page.getByRole('img', { name: 'pizza on the peel', exact: true }).tap()
    for (let i = 0; i < 3; i++) await pizzaOvenTap(page, 'Turn the pizza')
    await pizzaOvenTap(page, 'Take the pizza out')
  }),
  pizzeria('pizzeria-cut', 6, 'bufala?at=cut', async (page) => {
    const b = await page.getByRole('button', { name: 'pizza to cut', exact: true }).boundingBox()
    if (!b) throw new Error('no pizza to cut')
    await page.waitForTimeout(500)
    await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.06)
    await page.mouse.down()
    await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.94, { steps: 22 })
    await page.mouse.up()
    const serve = page.getByRole('button', { name: 'Serve the pizza', exact: true })
    await serve.waitFor({ timeout: 4000 })
    await page.waitForTimeout(1000)
    await serve.tap()
  }),
  pizzeria('pizzeria-flag', 6, 'queen?at=serve', async (page) => {
    await page.waitForTimeout(900)
    await page.getByRole('button', { name: 'Serve the pizza', exact: true }).tap()
  }),
  pizzeria('pizzeria-sneaky-cat', 9, 'own?at=toppings', async (page) => {
    await pizzaTopping(page, 'basil', 0.38, 0.42)
    await pizzaTopping(page, 'tomato', 0.62, 0.4)
    await pizzaTopping(page, 'mushroom', 0.5, 0.66)
    const cat = page.getByRole('button', { name: 'Cesare the cat', exact: true })
    await cat.waitFor({ timeout: 4000 })
    await page.waitForTimeout(1300)
    await cat.tap()
  }),
)

// The Colosseum: its three verbs from their own links. Pull the three ropes (the shade unrolls, the crowd sighs),
// tap each door Cesare calls and pull its lever (a friend rides up and does a trick), then swipe a stadium wave.
const colosseum = (name, seconds, to, act) => ({
  name,
  seconds,
  setup: async (page, base) => {
    await page.goto(`${base}#/world/italy/colosseum/${to}`)
    await page.waitForTimeout(1500)
  },
  act,
})
const dragDown = async (page, box, dy) => {
  const x = box.x + box.width / 2
  const y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x, y + dy, { steps: 12 })
  await page.waitForTimeout(120)
  await page.mouse.up()
}
motion.push(
  colosseum('colosseum-ropes', 9, 'shade', async (page) => {
    for (let i = 0; i < 3; i++) {
      const b = await page.getByRole('button', { name: 'Rope', exact: true }).nth(i).boundingBox()
      if (!b) throw new Error(`no rope ${i + 1}`)
      await dragDown(page, b, vp.height * 0.22)
      await page.waitForTimeout(1900)
    }
  }),
  colosseum('colosseum-doors', 12, 'doors-1', async (page) => {
    // Cesare calls II, then I, then III.
    for (const door of ['II', 'I', 'III']) {
      await page.getByRole('button', { name: `Door ${door}`, exact: true }).click({ timeout: 15000 })
      await page.waitForTimeout(600)
      const b = await page.getByRole('button', { name: 'Lever', exact: true }).boundingBox()
      if (!b) throw new Error(`no lever at door ${door}`)
      await dragDown(page, b, vp.height * 0.16)
      await page.waitForTimeout(2600)
    }
  }),
  colosseum('colosseum-wave', 6, 'finale', async (page) => {
    const b = await page.getByRole('button', { name: 'The crowd', exact: true }).boundingBox({ timeout: 15000 })
    if (!b) throw new Error('no crowd to wave')
    for (const dir of [1, -1]) {
      const y = b.y + b.height * 0.36
      await page.mouse.move(b.x + b.width * (0.5 - dir * 0.25), y)
      await page.mouse.down()
      await page.mouse.move(b.x + b.width * (0.5 + dir * 0.25), y, { steps: 14 })
      await page.mouse.up()
      await page.waitForTimeout(2200)
    }
  }),
)

// ---- The Trevi Fountain: find the spring, build the arches, turn the water on, toss the coins.
const trevi = (name, seconds, to, act) => ({
  name,
  seconds,
  setup: async (page, base) => {
    await page.goto(`${base}#/world/italy/trevi/${to}`)
    await page.waitForTimeout(1500)
  },
  act,
})
const treviTap = async (page, name, wait = 700, role = 'button') => {
  const el = page.getByRole(role, { name, exact: true }).first()
  await el.waitFor({ timeout: 6000 })
  const b = await el.boundingBox()
  if (!b) throw new Error(`no "${name}" to tap`)
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2)
  await page.waitForTimeout(wait)
}
motion.push(
  trevi('trevi-spring', 7, 'spring', async (page) => {
    for (let i = 0; i < 3; i++) await treviTap(page, 'The hill', 1100)
  }),
  trevi('trevi-arches', 9, 'arches-1', async (page) => {
    // Tap an arch, then the gap it fits: the gaps left are in order, and so are these arches.
    for (const kind of ['s', 't', 'm']) {
      await treviTap(page, `Arch ${kind}`, 500, 'img')
      await treviTap(page, 'Gap', 1300)
    }
  }),
  trevi('trevi-water', 9, 'water-on', async (page) => {
    await treviTap(page, 'Turn on the water')
  }),
  trevi('trevi-fountain', 9, 'fountain', async (page) => {
    // The first tap shows her the flick; the next one tosses the coin.
    await treviTap(page, 'Coin', 600)
    await treviTap(page, 'Coin', 2600)
    await treviTap(page, 'Coin', 600)
  }),
)
