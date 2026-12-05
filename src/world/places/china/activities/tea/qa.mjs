// The Tea Hill's QA scenarios (scripts/qa-screens.mjs, qa-pacing.mjs, qa-motion.mjs). Node runs this, not Vite.
// The farmyard's and the party's runs are in files of their own (qa-yard.mjs, qa-party.mjs).
import * as yard from './qa-yard.mjs'
import * as party from './qa-party.mjs'

export const screens = [
  ...yard.screens,
  ...party.screens,
  { name: 'tea-story', hash: '#/world/china/tea/story', reset: true, wait: 1500 },
  { name: 'tea-story-memory', hash: '#/world/china/tea/story', reset: true, wait: 13000 },
  { name: 'tea-pick', hash: '#/world/china/tea/pick', reset: true, wait: 1800 },
  { name: 'tea-climb', hash: '#/world/china/tea/climb', reset: true, wait: 2500 },
  { name: 'tea-mist', hash: '#/world/china/tea/mist', reset: true, wait: 2500 },
]

export const pacing = [{ name: 'china tea hill', id: 'tea', hash: '#/world/china/tea', reset: true }]

const mid = (b, fy = 0.5) => [b.x + b.width / 2, b.y + b.height * fy]
/** A finger moving from one point to another in an arc. */
async function swipe(page, [x, y], [tx, ty], { steps = 14, lift = 40, hold = 150 } = {}) {
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(x + ((tx - x) * i) / steps, y + ((ty - y) * i) / steps - Math.sin((i / steps) * Math.PI) * lift)
    await page.waitForTimeout(30)
  }
  await page.waitForTimeout(hold)
  await page.mouse.up()
}
/** Pulls the nth tip off its bush and carries it to whatever `to` finds (the basket, a friend), or lets go up in the air. */
async function pick(page, n, to, fy = 0.4) {
  const tip = await page.locator('[data-tip]').nth(n).boundingBox({ timeout: 1500 }).catch(() => null)
  if (!tip) return
  const from = mid(tip, 0.7)
  // The tug first: straight up, slowly, so the stretch shows.
  await page.mouse.move(...from)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) {
    await page.mouse.move(from[0], from[1] - i * 9)
    await page.waitForTimeout(40)
  }
  const box = to && (await page.locator(to).first().boundingBox({ timeout: 1500 }).catch(() => null))
  const [tx, ty] = box ? mid(box, fy) : [from[0] + 60, from[1] - 120]
  const [x, y] = [from[0], from[1] - 72]
  for (let i = 1; i <= 14; i++) {
    await page.mouse.move(x + ((tx - x) * i) / 14, y + ((ty - y) * i) / 14 - Math.sin((i / 14) * Math.PI) * 30)
    await page.waitForTimeout(28)
  }
  await page.waitForTimeout(120)
  await page.mouse.up()
  await page.waitForTimeout(900)
}
const open = (section, ms = 2600) => async (page, base) => {
  await page.goto(`${base}#/world/china/tea/${section}`)
  await page.waitForTimeout(ms)
}

export const motion = [
  ...yard.motion,
  ...party.motion,
  {
    // The way-in film, watched to the end: last year's tea in a rain boot, then Po Po pops up.
    name: 'tea-film',
    seconds: 40,
    setup: open('story', 300),
    act: async (page) => {
      await page.waitForTimeout(38000)
    },
  },
  {
    // The core verb: pull a tip until it snaps, carry it to the basket. One goes to Bao Bao (she eats it), one is let
    // go in the air (it flutters down and a tap sends it in), a big old leaf shakes its bush, and Po Po is poked.
    name: 'tea-pick',
    seconds: 34,
    setup: open('pick'),
    act: async (page) => {
      await pick(page, 0, '[data-basket]')
      await pick(page, 3, '[data-basket]')
      await pick(page, 1, '[aria-label="Bao Bao"]')
      await page.waitForTimeout(1800)
      await pick(page, 2, null)
      await page.getByRole('button', { name: 'A tea tip on the path' }).first().click({ force: true }).catch(() => {})
      await page.waitForTimeout(900)
      await page.getByRole('button', { name: 'A big old leaf' }).nth(2).click({ force: true }).catch(() => {})
      await page.waitForTimeout(2600)
      await page.locator('[aria-label="Po Po"]').click({ force: true }).catch(() => {})
      await page.waitForTimeout(3200)
      await pick(page, 0, '[data-basket]')
      // The fourth tip: Po Po swings the basket onto her back.
      await page.waitForTimeout(3500)
    },
  },
  {
    // Richer: the basket rides on Po Po's back as she wanders along the row.
    name: 'tea-climb',
    seconds: 22,
    setup: open('climb', 3000),
    act: async (page) => {
      for (let i = 0; i < 5; i++) await pick(page, i % 3, '[aria-label="Po Po"]', 0.45)
      await page.waitForTimeout(2500)
    },
  },
  {
    // Richer again: the mist is rubbed off the bushes, then the last tips fill the basket.
    name: 'tea-mist',
    seconds: 30,
    setup: open('mist', 3200),
    act: async (page) => {
      for (let n = 0; n < 12; n++) {
        const puff = await page.locator('[data-mist]').first().boundingBox({ timeout: 600 }).catch(() => null)
        if (!puff) break
        const [x, y] = mid(puff)
        await swipe(page, [x - puff.width * 0.35, y], [x + puff.width * 0.35, y + 10], { lift: 14, hold: 40 })
        await swipe(page, [x + puff.width * 0.35, y + 10], [x - puff.width * 0.3, y - 10], { lift: -14, hold: 40 })
        await page.waitForTimeout(250)
      }
      for (let i = 0; i < 6; i++) await pick(page, i % 3, '[aria-label="Po Po"]', 0.45)
      await page.waitForTimeout(4000)
    },
  },
]
