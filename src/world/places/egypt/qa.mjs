// Egypt's QA scenarios, picked up by scripts/qa-screens.mjs (screens), qa-pacing.mjs (pacing) and
// qa-motion.mjs (motion). A new activity can keep its own next to its sections.ts (activities/<id>/qa.mjs);
// sections no screen reaches get a plain screenshot anyway. Not part of the app: Node runs it, Vite never sees it.
import { openApp, skip } from '../../../../scripts/qa-lib.mjs'

/** The Nile's farm: wait for the wheel to arrive, then hold a finger on it (the boat sails there and turns it). */
async function nileWheel(page) {
  await page.waitForTimeout(5000)
  const wheel = await page.locator('svg[data-nile="wheel"]').boundingBox()
  if (!wheel) throw new Error('no water wheel found')
  await page.mouse.move(wheel.x + wheel.width / 2, wheel.y + wheel.height * 0.8)
  await page.mouse.down()
  await page.waitForTimeout(2000)
  await page.mouse.up()
}

/** Pyramid Builders: drag a stone from Jamal's sled onto the glowing spot, the way a finger would. */
async function dragStone(page, name) {
  const stone = await page.getByRole('button', { name }).first().boundingBox()
  const slot = await page.locator('[data-dropzone="slot"]').boundingBox()
  if (!stone || !slot) throw new Error(`no ${name} or no glowing spot`)
  await page.mouse.move(stone.x + stone.width / 2, stone.y + stone.height / 2)
  await page.mouse.down()
  await page.mouse.move(slot.x + slot.width / 2, slot.y + slot.height / 2, { steps: 14 })
  await page.waitForTimeout(150)
  await page.mouse.up()
}

/** The light show: drag the first light that is still waiting onto a pyramid (small, white, gold) or the boat's sail. */
async function dragLight(page, spot) {
  const lights = page.getByRole('button', { name: 'light', exact: true })
  let light = null
  for (let i = 0; i < (await lights.count()) && !light; i++) {
    const b = await lights.nth(i).boundingBox()
    if (b && b.height > 20) light = b
  }
  const to = await page.locator(`[data-dropzone="${spot}"]`).boundingBox()
  if (!light || !to) throw new Error(`no light left, or no ${spot} to shine on`)
  await page.mouse.move(light.x + light.width / 2, light.y + light.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 16 })
  await page.waitForTimeout(150)
  await page.mouse.up()
}

/** Screenshots (scripts/qa-screens.mjs): how to get to each screen from a fresh start. */
export const screens = [
  // Egypt: open the exact section instead of replaying earlier rounds.
  { name: 'egypt-intro', hash: '#/world/egypt', reset: true, wait: 300 },
  { name: 'egypt-hub', hash: '#/world/egypt', act: skip },
  { name: 'pyramid-story', hash: '#/world/egypt/pyramid/story', wait: 250 },
  { name: 'pyramid-build', hash: '#/world/egypt/pyramid/row-2', wait: 1200 },
  { name: 'passage-maze', hash: '#/world/egypt/passage/maze-1' },
  { name: 'sphinx-sand', hash: '#/world/egypt/sphinx/face' },
  { name: 'sphinx-rubbed', hash: '#/world/egypt/sphinx/paws' },
  { name: 'nile-sail', hash: '#/world/egypt/nile/sail-1', wait: 2500 },
  { name: 'nile-wheel', hash: '#/world/egypt/nile/farm-1', act: nileWheel },
  { name: 'nile-hippo', hash: '#/world/egypt/nile/sail-2', wait: 4500 },
  { name: 'scribe-stamps', hash: '#/world/egypt/scribe/k' },
  // All five dishes on the counter (they must fit a 375px phone in a row), then three of them in the bowl.
  { name: 'market-dishes', hash: '#/world/egypt/market/koshari', wait: 3500 },
  {
    name: 'market-koshari',
    hash: '#/world/egypt/market/koshari',
    act: async (p) => {
      await p.waitForTimeout(3500)
      for (const f of ['rice', 'lentils', 'pasta']) {
        await p.getByRole('button', { name: f, exact: true }).click({ force: true, timeout: 1500 }).catch(() => {})
        await p.waitForTimeout(600)
      }
    },
  },
  {
    // Two pinches of crispy onions heaped on the koshari, the count above the bowl.
    name: 'market-onions',
    hash: '#/world/egypt/market/onions',
    act: async (p) => {
      await p.waitForTimeout(3500)
      for (let i = 0; i < 2; i++) {
        await p.getByRole('button', { name: 'onions', exact: true }).click({ force: true, timeout: 1500 }).catch(() => {})
        await p.waitForTimeout(1800)
      }
    },
  },
  {
    // Mid-pour: the teapot lifted and tipped, the tea running from its spout into the glass.
    name: 'market-tea',
    hash: '#/world/egypt/market/tea',
    act: async (p) => {
      await p.waitForTimeout(3500)
      const pot = await p.getByRole('button', { name: 'Pour the tea' }).boundingBox()
      if (!pot) return
      await p.mouse.move(pot.x + pot.width / 2, pot.y + pot.height / 2)
      await p.mouse.down()
      await p.waitForTimeout(1300)
    },
  },
  { name: 'egypt-hub-stamps', hash: '#/world/egypt', stampAll: 'egypt' },
  { name: 'light-show', hash: '#/world/egypt/party/wake-1?stamps=all', stampAll: 'egypt' },
  // Three lights on: two pyramids and the felucca's sail in her colors, three friends awake.
  { name: 'light-show-lit', hash: '#/world/egypt/party/wake-4?stamps=all&lights=gold:0,white:1,boat:3', stampAll: 'egypt', wait: 1500 },
  { name: 'light-show-flag', hash: '#/world/egypt/party/flag?stamps=all', stampAll: 'egypt', wait: 1500 },
]

/** Auto-played runs (scripts/qa-pacing.mjs): talk before the first touch, talk per touch, the play strip. */
export const pacing = [
  { name: 'egypt intro + map', id: 'egypt-intro', hash: '#/world/egypt', reset: true, play: false },
  { name: 'pyramid', id: 'pyramid', hash: '#/world/egypt/pyramid' },
  { name: 'passage', id: 'passage', hash: '#/world/egypt/passage' },
  { name: 'sphinx', id: 'sphinx', hash: '#/world/egypt/sphinx' },
  { name: 'nile', id: 'nile', hash: '#/world/egypt/nile' },
  { name: 'scribe', id: 'scribe', hash: '#/world/egypt/scribe' },
  { name: 'market', id: 'market', hash: '#/world/egypt/market' },
  { name: 'light show (finale)', id: 'show', hash: '#/world/egypt/party', stampAll: 'egypt' },
]

/** Filmed moments (scripts/qa-motion.mjs): the core verbs, driven the way a child would. */
export const motion = [
  {
    // The finale's core verb: she drags four lights, one onto each pyramid and one onto the felucca's sail. Each turns
    // its color, glows on the Nile, and wakes a friend.
    name: 'light-show-lights',
    seconds: 12,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/party/wake-1?stamps=all`)
      await page.waitForTimeout(2000)
    },
    act: async (page) => {
      for (const spot of ['gold', 'white', 'boat', 'small']) {
        await dragLight(page, spot)
        await page.waitForTimeout(1900)
      }
    },
  },
  {
    // The payoff: three pulls on the rope raise Egypt's flag, then fireworks over the lit pyramids and everyone dances.
    name: 'light-show-flag',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/party/flag?stamps=all`)
      await page.waitForTimeout(1800)
    },
    act: async (page) => {
      for (let i = 0; i < 3; i++) {
        await page.getByRole('button', { name: 'Pull the rope' }).click({ force: true })
        await page.waitForTimeout(700)
      }
      await page.waitForTimeout(5000)
    },
  },
  {
    // Miu's story at Giza, held on screen: clouds drift, the felucca rocks, the golden capstone twinkles. (An automated
    // browser speaks each line in 30 ms, so the story would be gone at once; this one doesn't say it is automated, and
    // taps "Let's play" first so the voices may play.)
    name: 'egypt-giza-intro',
    seconds: 6,
    setup: async (page, base) => {
      await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }))
      await openApp(page, base)
      await page.goto(`${base}#/world/egypt`)
      await page.waitForTimeout(900)
    },
    act: async () => {},
  },
  {
    // The pyramid builders at Giza: drag the smaller stone (the one Jamal asks for on this row) onto the glowing spot.
    name: 'pyramid-drag',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/pyramid/row-2`)
      await page.waitForTimeout(2500)
    },
    act: async (page) => {
      const stone = await page.locator('[role="button"][aria-label$=" stone"]:not([aria-label="big stone"])').first().boundingBox()
      const slot = await page.locator('[data-dropzone="slot"]').boundingBox()
      if (!stone || !slot) throw new Error('no stone or slot found')
      await page.mouse.move(stone.x + stone.width / 2, stone.y + stone.height / 2)
      await page.mouse.down()
      await page.mouse.move(slot.x + slot.width / 2, slot.y + slot.height / 2, { steps: 24 })
      await page.mouse.up()
    },
  },
  {
    // The map answers a tap on each part: a glint on the tallest pyramid, a fish in the Nile, a fennec fox in the sand, a wave on the Red Sea.
    name: 'egypt-map-taps',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt`)
      await page.waitForTimeout(900)
      await skip(page)
    },
    act: async (page) => {
      const box = await page.getByRole('button', { name: "Egypt's map" }).boundingBox()
      for (const [x, y] of [[0.4, 0.25], [0.55, 0.52], [0.25, 0.85], [0.84, 0.62]]) {
        await page.mouse.click(box.x + box.width * x, box.y + box.height * y)
        await page.waitForTimeout(1900)
      }
    },
  },
  {
    name: 'nile-steer',
    seconds: 4,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/nile/sail-1`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      // A finger on the water: the felucca chases it up, down and across (it leans, bobs and leaves a wake).
      const { width: w, height: h } = page.viewportSize()
      await page.mouse.move(w * 0.6, h * 0.62)
      await page.mouse.down()
      for (const [x, y] of [[0.7, 0.8], [0.5, 0.55], [0.75, 0.6], [0.4, 0.85]]) {
        await page.mouse.move(w * x, h * y, { steps: 12 })
        await page.waitForTimeout(650)
      }
      await page.mouse.up()
    },
  },
  {
    name: 'nile-wheel',
    seconds: 4,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/nile/farm-1`)
      await page.waitForTimeout(500)
    },
    act: nileWheel,
  },
  {
    name: 'passage-walk',
    seconds: 2.5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/passage/maze-1`)
      await page.waitForTimeout(500)
      await page.waitForTimeout(600)
    },
    act: async (page) => {
      // Drag Miu along the first tunnel and round the corner (torchlight follows her).
      const box = await page.locator('svg[viewBox="0 0 160 100"], svg[viewBox="0 0 100 160"]').first().boundingBox()
      if (!box) throw new Error('no maze found')
      const land = box.width > box.height
      const at = (x, y) => (land ? { x: box.x + (x / 160) * box.width, y: box.y + (y / 100) * box.height } : { x: box.x + (y / 100) * box.width, y: box.y + (x / 160) * box.height })
      const a = at(80, 76)
      await page.mouse.move(a.x, a.y)
      await page.mouse.down()
      await page.waitForTimeout(1100)
      const b = at(80, 30)
      await page.mouse.move(b.x, b.y)
      await page.waitForTimeout(1000)
      await page.mouse.up()
    },
  },
  {
    name: 'market-koshari',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/market/koshari`)
      await page.waitForTimeout(3500)
    },
    act: async (page) => {
      // Drag each dish into the bowl in the recipe's order: the layers drop in one by one.
      const bowl = await page.locator('[data-dropzone="bowl"]').boundingBox()
      if (!bowl) throw new Error('no bowl found')
      for (const f of ['rice', 'lentils', 'pasta', 'sauce', 'onions']) {
        const d = await page.getByRole('button', { name: f, exact: true }).boundingBox()
        if (!d) throw new Error(`no ${f} dish found`)
        await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2)
        await page.mouse.down()
        await page.mouse.move(bowl.x + bowl.width / 2, bowl.y + bowl.height * 0.45, { steps: 14 })
        await page.mouse.up()
        await page.waitForTimeout(1100)
      }
    },
  },
  {
    name: 'market-fennec',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/market/onions`)
      await page.waitForTimeout(3500)
    },
    act: async (page) => {
      // The fennec answers a tap with a wiggle (her big ears swing after her), then gets her three pinches of onions.
      await page.getByRole('button', { name: 'Customer' }).click({ force: true })
      await page.waitForTimeout(1200)
      const bowl = await page.locator('[data-dropzone="bowl"]').boundingBox()
      if (!bowl) throw new Error('no bowl found')
      for (let i = 0; i < 3; i++) {
        const d = await page.getByRole('button', { name: 'onions', exact: true }).boundingBox()
        if (!d) throw new Error('no onions found')
        await page.mouse.move(d.x + d.width / 2, d.y + d.height / 2)
        await page.mouse.down()
        await page.mouse.move(bowl.x + bowl.width / 2, bowl.y + bowl.height * 0.45, { steps: 14 })
        await page.mouse.up()
        await page.waitForTimeout(1300)
      }
    },
  },
  {
    name: 'market-taps',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/market/koshari`)
      await page.waitForTimeout(3500)
    },
    act: async (page) => {
      // The stall answers taps: two lanterns swing and glow, the spice cones puff, Miu sniffs, then a wrong dish
      // wiggles and the right one drops in.
      await page.getByRole('button', { name: 'Lantern' }).nth(1).click({ force: true })
      await page.waitForTimeout(600)
      await page.getByRole('button', { name: 'Lantern' }).last().click({ force: true })
      await page.waitForTimeout(600)
      const sp = await page.getByRole('button', { name: 'Spices' }).boundingBox()
      if (sp) for (const x of [0.1, 0.9]) {
        await page.mouse.click(sp.x + sp.width * x, sp.y + sp.height * 0.5)
        await page.waitForTimeout(500)
      }
      for (const f of ['pasta', 'rice']) {
        await page.getByRole('button', { name: f, exact: true }).click({ force: true })
        await page.waitForTimeout(1000)
      }
    },
  },
  {
    name: 'market-pour',
    seconds: 4,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/market/tea`)
      await page.waitForTimeout(3500)
    },
    act: async (page) => {
      // Press and hold the teapot: it lifts and tips, the tea runs into the glass, and she lets go at the gold line.
      const pot = await page.getByRole('button', { name: 'Pour the tea' }).boundingBox()
      if (!pot) throw new Error('no teapot found')
      await page.mouse.move(pot.x + pot.width / 2, pot.y + pot.height / 2)
      await page.mouse.down()
      await page.waitForTimeout(2000)
      await page.mouse.up()
      await page.waitForTimeout(800)
    },
  },
  {
    // Miu's story in the tomb hall, held on screen (an automated browser speaks a line in 30 ms, so this one doesn't
    // say it is automated, and taps "Let's play" first so the voices may play).
    name: 'passage-story',
    seconds: 4,
    setup: async (page, base) => {
      await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }))
      await openApp(page, base)
      await page.goto(`${base}#/world/egypt/passage/story`)
      await page.waitForTimeout(600)
    },
    act: async () => {},
  },
  {
    // A finger held on the scarab: Miu trots round the corner to it, the door's lock fills and its doors swing open.
    name: 'passage-door',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/passage/maze-1`)
      await page.waitForTimeout(1100)
    },
    act: (page) => mazeHold(page, [80, 44], 3500),
  },
  {
    // The second maze: down the fork to the far scarab and on to the dead end, where the sleepy bat swings and peeks.
    name: 'passage-bat',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/passage/maze-2`)
      await page.waitForTimeout(1100)
    },
    act: (page) => mazeHold(page, [144, 80], 4000),
  },
  {
    // The treasure room: a jar wobbles, gold coins hop, the painted boat rocks; then tap the golden box, its lid flips
    // open and Tutu stands up, yawns and waves.
    name: 'passage-treasure',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/passage/treasure`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      for (const name of ['Jar', 'Gold', 'The Nile painting']) {
        const b = await page.getByRole('button', { name, exact: true }).first().boundingBox()
        if (b) await page.mouse.click(b.x + b.width / 2, b.y + b.height * 0.2)
        await page.waitForTimeout(900)
      }
      await page.getByRole('button', { name: 'Golden box' }).click({ force: true })
      await page.waitForTimeout(4000)
    },
  },
  {
    name: 'sphinx-rub',
    seconds: 2.5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/sphinx/face`)
      await page.waitForTimeout(500)
      await page.waitForTimeout(600)
    },
    act: async (page) => {
      const c = await page.getByLabel('Rub the sand away').boundingBox()
      if (!c) throw new Error('no sand found')
      for (let row = 0; row < 5; row++) {
        const y = c.y + c.height * (0.18 + row * 0.08)
        await page.mouse.move(c.x + c.width * 0.22, y)
        await page.mouse.down()
        for (let k = 1; k <= 8; k++) await page.mouse.move(c.x + c.width * (0.22 + k * 0.045), y, { steps: 2 })
        await page.mouse.up()
      }
    },
  },
  {
    // Pyramid Builders' core verb: three big stones dragged off the sled, Jamal hauling a new one in each time.
    name: 'pyramid-build',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/pyramid/row-3`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      for (let i = 0; i < 3; i++) {
        await dragStone(page, 'big stone')
        await page.waitForTimeout(2300)
      }
    },
  },
  {
    // Sizes: the big stone is too big for the middle row (Jamal shakes his head), the smaller one fits.
    name: 'pyramid-small',
    seconds: 4.5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/pyramid/row-2`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      await page.getByRole('button', { name: 'big stone' }).click({ force: true })
      await page.waitForTimeout(1300)
      await dragStone(page, 'mid stone')
    },
  },
  {
    // The payoff: the golden cap goes on and the pyramid shines. Speech plays at its real length here (it skips under
    // webdriver), so the shine stays on screen while Miu talks, as it does for her.
    name: 'pyramid-cap',
    seconds: 6,
    setup: async (page, base) => {
      await page.evaluate(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false, configurable: true }))
      await page.goto(`${base}#/world/egypt/pyramid/capstone`)
      await page.waitForTimeout(1500)
    },
    act: (page) => dragStone(page, 'cap stone'),
  },
  {
    // The building site answers a tap: the tent flaps, the jars wobble, a cloud puffs, a palm drops a date.
    name: 'pyramid-scenery',
    seconds: 4.5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/pyramid/row-3`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      for (const name of ['Tent', 'Water jars', 'Cloud', 'Palm tree']) {
        const b = await page.getByRole('button', { name, exact: true }).last().boundingBox()
        if (!b) throw new Error(`no ${name}`)
        await page.mouse.click(b.x + b.width / 2, b.y + b.height * (name === 'Palm tree' ? 0.2 : 0.5))
        await page.waitForTimeout(1000)
      }
    },
  },
]

/** Hold a finger on a spot in a passage maze (maze units, 160 x 100; the maze is turned in portrait) for `ms`. */
async function mazeHold(page, [x, y], ms) {
  const box = await page.locator('svg[viewBox="0 0 160 100"], svg[viewBox="0 0 100 160"]').first().boundingBox()
  if (!box) throw new Error('no maze found')
  const land = box.width > box.height
  const p = land ? { x: box.x + (x / 160) * box.width, y: box.y + (y / 100) * box.height } : { x: box.x + (y / 100) * box.width, y: box.y + (x / 160) * box.height }
  await page.mouse.move(p.x, p.y)
  await page.mouse.down()
  await page.waitForTimeout(ms)
  await page.mouse.up()
}
