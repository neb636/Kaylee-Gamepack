// Australia's QA scenarios, picked up by scripts/qa-screens.mjs (screens), qa-pacing.mjs (pacing) and
// qa-motion.mjs (motion). A new activity can keep its own next to its sections.ts (activities/<id>/qa.mjs);
// sections no screen reaches get a plain screenshot anyway. Not part of the app: Node runs it, Vite never sees it.
import { skip, vp } from '../../../../scripts/qa-lib.mjs'

/** Screenshots (scripts/qa-screens.mjs): how to get to each screen from a fresh start. */
export const screens = [
  { name: 'australia-intro', hash: '#/world/australia', reset: true, wait: 300 },
  { name: 'australia-hub', hash: '#/world/australia', act: skip },
  { name: 'outback-story', hash: '#/world/australia/outback/story', wait: 250 },
  {
    name: 'outback-pack', hash: '#/world/australia/outback/pack',
    act: async (p) => { await p.getByRole('button', { name: 'hat' }).click({ force: true }); await p.waitForTimeout(400) },
  },
  {
    name: 'outback-hop', hash: '#/world/australia/outback/water',
    act: async (p) => { await p.getByRole('button', { name: 'Hop' }).click({ force: true }); await p.waitForTimeout(700) },
  },
  { name: 'outback-mama', hash: '#/world/australia/outback/mama', wait: 2800 },
  { name: 'forest-feed', hash: '#/world/australia/forest/feed-2' },
  { name: 'forest-feed-four', hash: '#/world/australia/forest/feed-4' },
  { name: 'forest-sleep', hash: '#/world/australia/forest/sleep' },
  { name: 'reef-find', hash: '#/world/australia/reef/turtle' },
  { name: 'reef-octopus', hash: '#/world/australia/reef/octopus' },
  { name: 'stars-sky', hash: '#/world/australia/stars/sky' },
  { name: 'stars-flag', hash: '#/world/australia/stars/flag', wait: 4500 },
  { name: 'stars-quiz', hash: '#/world/australia/stars/quiz' },
  { name: 'croc-story', hash: '#/world/australia/croc/story', wait: 250 },
  { name: 'croc-hatch', hash: '#/world/australia/croc/hatch' },
  {
    name: 'croc-ride', hash: '#/world/australia/croc/ride',
    act: async (p) => { await p.getByRole('button', { name: 'baby crocodile' }).first().click({ force: true }); await p.waitForTimeout(700) },
  },
  { name: 'croc-swim', hash: '#/world/australia/croc/swim', wait: 700 },
  { name: 'croc-snap', hash: '#/world/australia/croc/snap', wait: 1800 },
  {
    name: 'postcard-color', hash: '#/world/australia/postcard/color',
    act: async (p) => {
      await p.waitForTimeout(600)
      const c = p.getByLabel('coloring page')
      const box = await c.boundingBox()
      // Sky, sun, sea, sand, the kangaroo, the palm tree and the ball, each in its own color (the nth in the paint box).
      const paint = [[3, 0.6, 0.08], [6, 0.16, 0.2], [4, 0.06, 0.6], [4, 0.7, 0.6], [6, 0.06, 0.8], [6, 0.8, 0.93], [7, 0.47, 0.55], [7, 0.42, 0.25], [5, 0.9, 0.2], [5, 0.78, 0.2], [9, 0.93, 0.5], [1, 0.71, 0.78], [2, 0.1, 0.78]]
      if (box) for (const [color, fx, fy] of paint) {
        await p.getByRole('button', { name: /^color / }).nth(color).click({ force: true })
        await c.click({ force: true, position: { x: box.width * fx, y: box.height * fy } })
        await p.waitForTimeout(120)
      }
      await p.waitForTimeout(500)
    },
  },
  { name: 'postcard-send', hash: '#/world/australia/postcard/send', wait: 250 },
  {
    name: 'stamp-earned', hash: '#/world/australia/stars/quiz',
    act: async (p) => {
      await p.getByRole('button', { name: 'australia flag' }).click({ force: true })
      await p.waitForTimeout(2000)
    },
  },
  { name: 'australia-hub-stamps', hash: '#/world/australia', stampAll: true },
  { name: 'theater-australia', hash: '#/world/australia/theater', wait: 1200 },
  {
    name: 'video-break',
    hash: '#/world/australia/forest/feed-2',
    act: async (p) => {
      await p.evaluate(() => window.__kayleeWorld?.finish?.())
      await p.waitForTimeout(1200)
      await p.getByRole('button', { name: 'Back to the map' }).first().click()
      await p.waitForTimeout(1400)
    },
  },
  { name: 'party', hash: '#/world/australia/party/pat?stamps=all&danced=mama,koko,shelly,kooky,chompy' },
  {
    name: 'win-ceremony',
    hash: '#/world/australia',
    stampAll: true,
    act: async (p) => {
      await p.evaluate(() => window.__kaylee?.win())
      await p.waitForTimeout(1500)
    },
  },
]

/** Auto-played runs (scripts/qa-pacing.mjs): talk before the first touch, talk per touch, the play strip. */
export const pacing = [
  { name: 'australia intro + map', id: 'intro', hash: '#/world/australia', reset: true, play: false },
  { name: 'outback', id: 'outback', hash: '#/world/australia/outback' },
  { name: 'forest', id: 'forest', hash: '#/world/australia/forest' },
  { name: 'reef', id: 'reef', hash: '#/world/australia/reef' },
  { name: 'stars', id: 'stars', hash: '#/world/australia/stars' },
  { name: 'croc', id: 'croc', hash: '#/world/australia/croc' },
  { name: 'postcard', id: 'postcard', hash: '#/world/australia/postcard' },
  { name: 'party (finale)', id: 'party', hash: '#/world/australia/party', stampAll: true },
]

/** Filmed moments (scripts/qa-motion.mjs): the core verbs, driven the way a child would. */
export const motion = [
  {
    // Shared shell ceremony, kept here to film text and trophy changes against the same country.
    name: 'australia-trophy-ceremony',
    seconds: 4,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia`)
      await page.waitForFunction(() => typeof window.__kaylee?.win === 'function')
    },
    act: async (page) => { await page.evaluate(() => window.__kaylee.win()) },
  },
  {
    // The map answers a tap on each region: a kangaroo hops, a koala peeks, the billabong splashes, a fish jumps, a wave rolls in.
    name: 'map-taps',
    seconds: 10,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia`)
      await page.waitForTimeout(900)
      await skip(page)
    },
    act: async (page) => {
      const box = await page.getByRole('button', { name: "Australia's map" }).boundingBox()
      for (const [x, y] of [[0.36, 0.6], [0.775, 0.44], [0.6, 0.22], [0.83, 0.33], [0.1, 0.72]]) {
        await page.mouse.click(box.x + box.width * x, box.y + box.height * y)
        await page.waitForTimeout(1900)
      }
    },
  },
  {
    // Starry Night: poke Kooky (he laughs) and the moon, then find the five stars of the Southern Cross.
    name: 'stars-sky',
    seconds: 11,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/stars/sky`)
      await page.waitForTimeout(900)
    },
    act: async (page) => {
      await page.getByRole('button', { name: /kooky/i }).click({ force: true })
      await page.waitForTimeout(1700)
      await page.locator('[data-poke="moon"]').click({ force: true })
      await page.waitForTimeout(900)
      const stars = page.getByRole('button', { name: 'star' })
      for (let i = 0; i < 5; i++) {
        await stars.nth(i).click({ force: true })
        await page.waitForTimeout(1100)
      }
    },
  },
  {
    // The stars fly onto the flag, then she puts the big seven-point star in its place and Kooky cheers.
    name: 'stars-flag',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/stars/flag`)
    },
    act: async (page) => {
      await page.waitForTimeout(4200)
      const slot = await page.locator('svg[viewBox="0 0 10080 5040"]').first().boundingBox()
      const from = await page.locator('svg.world-glow').boundingBox()
      if (!from || !slot) return
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
      await page.mouse.down()
      await page.mouse.move(slot.x + slot.width * 0.25, slot.y + slot.height * 0.75, { steps: 14 })
      await page.mouse.up()
    },
  },
  {
    name: 'outback-hop',
    seconds: 1.3,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/outback/water`)
      await page.waitForTimeout(600)
    },
    act: async (page) => {
      const hop = page.getByRole('button', { name: /hop/i }).first()
      if (await hop.isVisible().catch(() => false)) await hop.click({ force: true })
      else await page.mouse.click(vp.width / 2, vp.height * 0.7)
    },
  },
  {
    // Dressing Pip for the sun: the hat, the heart sunglasses, the bottle.
    name: 'outback-dress',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/outback/pack`)
      await page.waitForTimeout(1200)
    },
    act: async (page) => {
      for (const id of ['mittens', 'hat', 'glasses', 'water']) {
        await page.getByRole('button', { name: id }).click({ force: true })
        await page.waitForTimeout(1900)
      }
    },
  },
  {
    // Everything in the outback answers a poke: the galah, the gum tree, the spinifex, a cloud, the sun.
    name: 'outback-pokes',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/outback/pack`)
      await page.waitForTimeout(1200)
    },
    act: async (page) => {
      for (const sel of ['[data-poke="galah"]', '[data-poke="gum"] >> nth=1', '[data-poke="galah"]', '[data-poke="tuft"] >> nth=5', '[data-poke="daisies"] >> nth=1', '[data-poke="cloud"] >> nth=0', '[data-poke="sun"]', '[data-poke="mound"] >> nth=1']) {
        const box = await page.locator(sel).boundingBox()
        if (!box) throw new Error(`nothing to poke: ${sel}`)
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
        await page.waitForTimeout(900)
      }
    },
  },
  {
    // Three hops into the water hole: the splash ring, then Mama hops in.
    name: 'outback-waterhole',
    seconds: 11,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/outback/water`)
      await page.waitForTimeout(1200)
    },
    act: async (page) => {
      for (let i = 0; i < 3; i++) {
        await page.mouse.click(vp.width / 2, vp.height * 0.7)
        await page.waitForTimeout(2200)
      }
    },
  },
  {
    name: 'forest-feed',
    seconds: 3,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/forest/feed-2`)
      await page.waitForTimeout(600)
    },
    act: async (page) => {
      const leaf = page.getByRole('button', { name: /leaf/i }).first()
      const koko = page.locator('[data-dropzone="koko"], [aria-label*="Koko"]').first()
      const from = await leaf.boundingBox().catch(() => null)
      const to = await koko.boundingBox().catch(() => null)
      if (!from) throw new Error('no gum leaf button found')
      if (to) {
        // Slow drag so the koala has time to watch the leaf and open wide.
        await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
        await page.mouse.down()
        for (let i = 1; i <= 12; i++) {
          await page.mouse.move(from.x + from.width / 2 + ((to.x + to.width / 2 - from.x - from.width / 2) * i) / 12, from.y + from.height / 2 + ((to.y + to.height * 0.45 - from.y - from.height / 2) * i) / 12)
          await page.waitForTimeout(40)
        }
        await page.mouse.up()
      } else await leaf.click({ force: true })
    },
  },
  {
    name: 'forest-lullaby',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/forest/sleep`)
      await page.getByRole('button', { name: 'music note' }).first().waitFor({ timeout: 8000 })
    },
    act: async (page) => {
      // Each note she sings brings the night on: the moon and stars come out and Koko nods off.
      for (let i = 0; i < 3; i++) {
        await page.getByRole('button', { name: 'music note' }).first().click({ force: true })
        await page.waitForTimeout(1500)
      }
    },
  },
  {
    name: 'croc-ride',
    seconds: 3,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/croc/ride`)
      await page.waitForTimeout(600)
    },
    act: async (page) => {
      const baby = page.getByRole('button', { name: 'baby crocodile' }).first()
      const chompy = page.locator('[data-dropzone="chompy"]').first()
      const from = await baby.boundingBox().catch(() => null)
      const to = await chompy.boundingBox().catch(() => null)
      if (!from || !to) throw new Error('no baby crocodile or Chompy found')
      // Slow drag toward her snout (the right end) so her jaw has time to open wide.
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
      await page.mouse.down()
      for (let i = 1; i <= 14; i++) {
        await page.mouse.move(from.x + from.width / 2 + ((to.x + to.width * 0.8 - from.x - from.width / 2) * i) / 14, from.y + from.height / 2 + ((to.y + to.height * 0.45 - from.y - from.height / 2) * i) / 14)
        await page.waitForTimeout(45)
      }
      await page.mouse.up()
    },
  },
  {
    // The whole hide-and-seek: a poke at the wrong friends first, then each find in order (the octopus hides last).
    name: 'reef-find-them-all',
    seconds: 30,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/australia/reef/turtle`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      const tap = async (name, wait) => {
        await page.getByRole('button', { name, exact: true }).click({ force: true })
        await page.waitForTimeout(wait)
      }
      await tap('puffer', 2600)
      await tap('turtle', 4200)
      await tap('crab', 2600)
      await tap('clownfish', 3800)
      await tap('shell', 2600)
      await tap('starfish', 3800)
      await tap('octopus', 3000)
    },
  },
]
