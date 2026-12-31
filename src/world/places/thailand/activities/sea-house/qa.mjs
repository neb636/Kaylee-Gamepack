// The sea house: the QA scenarios of its verbs (each section already gets a screenshot by itself). Screens: her empty
// old house from the porch, a coffee part-filled, the little island. Filmed: hammering the first plank down, a stripe of
// paint, a cannonball off the board, coffee, and the garden: seeds over the soil, then the watering can.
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
  { name: 'thailand-sea-house-garden-bloom', hash: `${LINK}/garden?garden=bloom`, reset: true, wait: 3500 },
  { name: 'thailand-sea-house-islet', hash: `${LINK}/home?at=islet`, reset: true, wait: 2500 },
]

/** Filmed moments (scripts/qa-motion.mjs). */
export const motion = [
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
