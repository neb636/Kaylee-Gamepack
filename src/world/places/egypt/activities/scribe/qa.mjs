// Write Like a Pharaoh's QA scenarios (scripts/qa-screens.mjs, qa-motion.mjs, reel.mjs): her name stamped the way a
// child would (press and HOLD the right stamp, one wrong press first), the things on the table poked, and the gold
// finale. The country's qa.mjs keeps the plain screens. Not part of the app: Node runs it, Vite never sees it.

const NAME = ['basket', 'vulture', 'reeds', 'lion', 'reed', 'reed']

/** Press and hold a stamp until it thunks (the game wants 550 ms). */
async function hold(page, glyph, ms = 750) {
  const s = page.locator(`button[data-glyph="${glyph}"]`).first()
  await s.waitFor({ timeout: 5000 })
  const b = await s.boundingBox()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.6)
  await page.mouse.down()
  await page.waitForTimeout(ms)
  await page.mouse.up()
}

async function pokeAll(page) {
  for (const k of ['lamp', 'pens', 'scrolls', 'pot']) {
    await page.locator(`[data-poke="${k}"]`).click({ force: true }).catch(() => {})
    await page.waitForTimeout(350)
  }
}

export const screens = [
  { name: 'scribe-stamps-later', hash: '#/world/egypt/scribe/l?letters=basket,vulture,reeds' },
  { name: 'scribe-hold', hash: '#/world/egypt/scribe/a?letters=basket', act: async (p) => {
    const s = p.locator('button[data-glyph="vulture"]').first()
    const b = await s.boundingBox()
    await p.mouse.move(b.x + b.width / 2, b.y + b.height * 0.6)
    await p.mouse.down()
    await p.waitForTimeout(300)
  } },
]

export const motion = [
  {
    // The core verb: a wrong stamp wobbles, then each right one is pressed and held until it thunks onto the papyrus.
    name: 'scribe-stamp-name',
    seconds: 12,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/scribe/k`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      const wrong = page.locator('button[data-glyph]:not([data-glyph="basket"])').first()
      const b = await wrong.boundingBox()
      await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.6)
      await page.mouse.down()
      await page.waitForTimeout(150)
      await page.mouse.up()
      await page.waitForTimeout(700)
      for (const g of NAME) {
        await hold(page, g)
        await page.waitForTimeout(800)
      }
    },
  },
  {
    // Everything on the table answers a poke: the lamp flares, the pens rattle, the scrolls hop, the pot rocks; the
    // ibis flaps and Miu purrs.
    name: 'scribe-pokes',
    seconds: 4,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/scribe/y?letters=basket,vulture`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      await pokeAll(page)
      await page.locator('svg[aria-label="The ibis"]').click({ force: true }).catch(() => {})
      await page.waitForTimeout(500)
      await page.locator('svg[aria-label="Miu the kitten"]').click({ force: true }).catch(() => {})
    },
  },
  {
    // The payoff: the last reed thunks, the cartouche turns gold and the signs fill with the scribes' colors.
    name: 'scribe-gold',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/egypt/scribe/e-2?letters=basket,vulture,reeds,lion,reed`)
      await page.waitForTimeout(1500)
    },
    act: (page) => hold(page, 'reed'),
  },
]
