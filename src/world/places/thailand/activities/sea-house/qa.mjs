// The sea house: the QA scenarios of its verbs (each section already gets a screenshot by itself). Screens: her empty
// old house from the porch, a coffee part-filled, the island. Filmed: walking to the hammock, a stripe of
// paint, a cannonball off the board, coffee, the garden
// (seeds over the soil, then the watering can), and fishing: a snack to a fish, and pulling it in; the whale shark.
// Not part of the app: Node runs it, Vite never sees it.

const LINK = '#/world/thailand/sea-house'
const ready = (page, mode) => page.waitForFunction((m) => window.__thaiSeaHouseQA?.().mode === m, mode, { timeout: 30000 })
const tap = (page, id) => page.locator(`[data-anchor="${id}"]`).click({ force: true })

/** Strokes a finger across the screen, `y` part of the way down. */
async function stroke(page, y) {
  const vp = page.viewportSize()
  await page.mouse.move(vp.width * 0.08, vp.height * y)
  await page.mouse.down()
  await page.mouse.move(vp.width * 0.92, vp.height * y, { steps: 24 })
  await page.mouse.up()
}

/** Screenshots (scripts/qa-screens.mjs). */
export const screens = [
  { name: 'thailand-sea-house-old', hash: `${LINK}/home?at=porch&fixed=none`, reset: true, wait: 2500 },
  { name: 'thailand-sea-house-wardrobe-hats', hash: `${LINK}/wardrobe?drawer=head`, reset: true, wait: 3000 },
  { name: 'thailand-sea-house-garden-bloom', hash: `${LINK}/garden?garden=bloom`, reset: true, wait: 3500 },
  { name: 'thailand-sea-house-fishing-all', hash: `${LINK}/fishing?fish=all`, reset: true, wait: 3500 },
  { name: 'thailand-sea-house-islet', hash: `${LINK}/home?at=islet`, reset: true, wait: 2500 },
]

/** Filmed moments (scripts/qa-motion.mjs). */
export const motion = [
  {
    name: 'thailand-sea-house-beach-walk',
    seconds: 13,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/home?at=islet`)
      await ready(page, 'roam')
      await page.locator('canvas[data-engine]').first().waitFor({ state: 'visible' })
      await page.waitForTimeout(800)
    },
    act: async (page) => {
      // Walk on the sand with real screen taps, then climb into the hammock.
      const { width, height } = page.viewportSize()
      const steps = width < height ? [-23.5, -27, -30.5] : [-23.5, -29.5]
      for (const x of steps) {
        const spot = [x, 3.85]
        const [sx, sy] = await page.evaluate(([x, z]) => {
          const { camera, renderer } = window.__kaylee3d
          const rect = renderer.domElement.getBoundingClientRect()
          const p = camera.position.clone().set(x, 0, z).project(camera)
          return [rect.left + (1 + p.x) * rect.width / 2, rect.top + (1 - p.y) * rect.height / 2]
        }, spot)
        await page.mouse.click(sx, sy)
        await page.waitForFunction(([x, z]) => {
          const at = window.__thaiSeaHouseQA().at
          return Math.hypot(at.x - x, at.z - z) < 0.25
        }, spot, { timeout: 30000 })
        await page.waitForTimeout(650)
      }
      await tap(page, 'hammock')
      await page.waitForFunction(() => window.__thaiSeaHouseQA().pose === 'sit', null, { timeout: 30000 })
    },
  },
  {
    name: 'thailand-sea-house-wardrobe',
    seconds: 15,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/home`)
      await ready(page, 'roam')
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      // Over to it, the doors open, the hats, the crown dragged onto her, wings with a tap, and done.
      await tap(page, 'wardrobe')
      await ready(page, 'wardrobe')
      await page.waitForTimeout(1500)
      await tap(page, 'trip:ward:drawer:head')
      await page.waitForTimeout(1200)
      const from = await page.locator('[data-anchor="trip:ward:thing:crown"]').boundingBox()
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
      await page.mouse.down()
      const her = await page.evaluate(() => window.__thaiSeaHouseQA().her)
      const box = await page.locator('canvas').first().boundingBox()
      await page.mouse.move(box.x + her.x, box.y + her.y, { steps: 24 })
      await page.mouse.up()
      await page.waitForTimeout(1800)
      await tap(page, 'trip:ward:drawer:back')
      await page.waitForTimeout(1000)
      await tap(page, 'trip:ward:thing:fairy')
      await page.waitForTimeout(2200)
      await page.getByRole('button', { name: 'Done', exact: true }).click()
      await ready(page, 'roam')
    },
  },
  {
    name: 'thailand-sea-house-paint',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/paint`)
      await ready(page, 'paint')
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      for (const y of [0.42, 0.5, 0.58, 0.65]) await stroke(page, y)
    },
  },
  {
    name: 'thailand-sea-house-cannonball',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/swim`)
      await ready(page, 'roam')
      await page.waitForTimeout(1500)
      // Up the ladder first: the board is by its top.
      await tap(page, 'ladder')
      await page.waitForFunction(() => window.__thaiSeaHouseQA().floor === 'deck', null, { timeout: 15000 })
      await page.waitForTimeout(800)
    },
    act: async (page) => {
      await tap(page, 'board')
      await page.waitForFunction(() => window.__thaiSeaHouseQA().splashes > 0, null, { timeout: 15000 })
      await page.waitForTimeout(1500)
    },
  },
  {
    name: 'thailand-sea-house-garden',
    seconds: 14,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/garden`)
      await ready(page, 'garden')
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      const at = async (id, dx = 0, dy = 0) => {
        const b = await page.locator(`[data-anchor="${id}"]`).boundingBox()
        return [b.x + b.width / 2 + dx * b.width, b.y + b.height / 2 + dy * b.width]
      }
      // A sack of seeds along each row, then the can the same way (its water falls down and to the left of her finger).
      const spots = {}
      for (const i of [0, 3, 4, 7, 8, 11]) spots[i] = [await at(`plot:${i}`), await at(`plot:${i}`, 0.7, -0.75)]
      for (const [k, [a, b]] of [[0, 3], [4, 7], [8, 11]].entries()) {
        await page.mouse.move(...(await at(`seed:${['tulip', 'strawberry', 'magic'][k]}`)))
        await page.mouse.down()
        await page.mouse.move(...spots[a][0], { steps: 8 })
        await page.mouse.move(...spots[b][0], { steps: 14 })
        await page.mouse.up()
        await page.waitForTimeout(500)
      }
      await page.mouse.move(...(await at('can')))
      await page.mouse.down()
      for (const i of [8, 11, 7, 4, 0, 3]) {
        await page.mouse.move(...spots[i][1], { steps: 20 })
        await page.waitForTimeout(700)
      }
      await page.mouse.up()
    },
  },
  {
    name: 'thailand-sea-house-fishing',
    seconds: 16,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/fishing`)
      await ready(page, 'fishing')
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      const q = () => page.evaluate(() => window.__thaiSeaHouseQA().fishing)
      const box = await page.locator('canvas').first().boundingBox()
      const to = async (p, steps) => page.mouse.move(box.x + p.x, box.y + p.y, { steps })
      // A donut to the clownfish, and then the same finger pulls whoever bites over to her.
      let f = await q()
      await to(f.snacks.donut, 1)
      await page.mouse.down()
      await to(f.pets.clown, 20)
      await page.waitForFunction(() => window.__thaiSeaHouseQA().fishing.phase === 'line', null, { timeout: 15000 })
      f = await q()
      for (let i = 0; i < 10 && (await q()).phase === 'line'; i++) await to({ x: f.edge.x + (i % 2 ? 12 : -12), y: f.edge.y }, 12)
      await page.mouse.up()
      await page.waitForTimeout(4000)
    },
  },
  {
    name: 'thailand-sea-house-big-one',
    seconds: 24,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/fishing?fish=big`)
      await ready(page, 'fishing')
    },
    act: async (page) => {
      const phase = (p) => page.waitForFunction((x) => window.__thaiSeaHouseQA().fishing.phase === x, p, { timeout: 20000 })
      await phase('shadow')
      await page.waitForTimeout(1200)
      await tap(page, 'snack:star')
      await phase('heave')
      const vp = page.viewportSize()
      await page.waitForTimeout(1500)
      await page.mouse.move(vp.width / 2, vp.height * 0.7)
      await page.mouse.down()
      for (let i = 0; i < 12 && (await page.evaluate(() => window.__thaiSeaHouseQA().fishing.phase)) === 'heave'; i++) await page.mouse.move(vp.width / 2, vp.height * (i % 2 ? 0.7 : 0.4), { steps: 12 })
      await page.mouse.up()
      await page.waitForTimeout(8000)
    },
  },
  {
    name: 'thailand-sea-house-coffee',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}${LINK}/coffee`)
      await ready(page, 'coffee')
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      for (const id of ['btn:coffee', 'btn:milk']) {
        const b = await page.locator(`[data-anchor="${id}"]`).boundingBox()
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
        await page.mouse.down()
        await page.waitForTimeout(1400)
        await page.mouse.up()
      }
      await page.waitForTimeout(1500)
    },
  },
]
