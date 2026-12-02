// The Olive Grove's QA scenarios (scripts/qa-screens.mjs and qa-motion.mjs pick them up next to Italy's own qa.mjs;
// its story and first screen, and its pacing run, are still in ../../qa.mjs). Not part of the app: Node runs it, Vite
// never sees it. Every scene opens from its section link, and the robots play it the way she does: comb a bough with
// the rake, tap the sun and sort the olives, fill the funnel, hold the jug, tap the tambourine.
const link = (section) => `#/world/italy/olives/${section}`
const open = (section, wait = 1500) => async (page, base) => {
  await page.goto(`${base}${link(section)}`)
  await page.waitForTimeout(wait)
}

// The boughs, in the tree's own box (tree.tsx `BRANCHES`, 1000 x 843), trunk outward.
const BRANCHES = [
  [[430, 510], [340, 466], [262, 440], [190, 413], [132, 372], [84, 322]],
  [[592, 350], [566, 262], [516, 200], [452, 156], [382, 122]],
]

/** Drag the rake along bough `n`. The combing surface reaches 4% past the tree's box on three sides and stops 30%
 *  above its foot (Grove.tsx), which gives the tree's box back. */
async function comb(page, n) {
  const b = await page.locator('[aria-label="branch"]').boundingBox()
  if (!b) throw new Error('no branch to comb')
  const w = b.width / 1.08
  const h = b.height / 0.74
  const at = ([x, y]) => [b.x + 0.04 * w + (x / 1000) * w, b.y + 0.04 * h + (y / 843) * h]
  const pts = BRANCHES[n].map(at)
  await page.mouse.move(...pts[0])
  await page.mouse.down()
  for (const p of pts.slice(1)) await page.mouse.move(...p, { steps: 9 })
  await page.waitForTimeout(150)
  await page.mouse.up()
}

async function sunTwice(page) {
  for (let i = 0; i < 2; i++) {
    await page.locator('[aria-label="Sun"]').click({ force: true })
    await page.waitForTimeout(1500)
  }
}

async function dragTo(page, from, to) {
  const a = await page.locator(from).boundingBox()
  const b = await page.locator(to).boundingBox()
  if (!a || !b) throw new Error(`nothing to drag: ${from} -> ${to}`)
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height * 0.3, { steps: 14 })
  await page.mouse.up()
  await page.waitForTimeout(700)
}

async function hold(page, selector, ms) {
  const b = await page.locator(selector).boundingBox()
  if (!b) throw new Error(`nothing to hold: ${selector}`)
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(ms)
  await page.mouse.up()
}

/** Screenshots (scripts/qa-screens.mjs): the moments a section link alone doesn't show. */
export const screens = [
  { name: 'olives-ripen', hash: link('ripen'), reset: true, wait: 1500 },
  { name: 'olives-sort', hash: link('ripen'), reset: true, wait: 1500, act: async (p) => { await sunTwice(p); await p.waitForTimeout(2500) } },
  { name: 'olives-mill', hash: link('mill'), reset: true, wait: 2500 },
  { name: 'olives-pour', hash: link('pour'), reset: true, wait: 1500, act: async (p) => { await hold(p, '[aria-label="Jug"]', 1800) } },
  { name: 'olives-payoff', hash: link('payoff'), reset: true, wait: 9000 },
]

/** Filmed moments (scripts/qa-motion.mjs, and the reel). */
export const motion = [
  {
    name: 'olives-comb',
    seconds: 13,
    setup: open('grove', 1800),
    act: async (page) => {
      await comb(page, 0)
      // Two olives stuck on Spina's quills: she shakes them into the basket when tapped.
      await page.waitForTimeout(3200)
      await page.locator('[aria-label="Spina"]').click({ force: true })
      await page.waitForTimeout(3600)
      await comb(page, 1)
    },
  },
  {
    name: 'olives-sort',
    seconds: 11,
    setup: open('ripen'),
    act: async (page) => {
      await sunTwice(page)
      await page.waitForTimeout(1600)
      for (const [c, i] of [['green', 0], ['black', 2], ['purple', 1]]) await dragTo(page, `[aria-label="${c} olive"]`, `[data-target="bowl-${i}"]`)
    },
  },
  {
    name: 'olives-mill',
    seconds: 14,
    setup: open('mill', 2200),
    act: async (page) => {
      for (let i = 0; i < 10; i++) {
        await page.locator('[aria-label="Basket of olives"]').click({ force: true })
        await page.waitForTimeout(520)
      }
    },
  },
  {
    name: 'olives-pour',
    seconds: 12,
    setup: open('pour'),
    act: async (page) => {
      await hold(page, '[aria-label="Jug"]', 3600)
      await page.waitForTimeout(2600)
      await hold(page, '[aria-label="Jug"]', 2100)
    },
  },
  {
    name: 'olives-payoff',
    seconds: 13,
    setup: open('payoff', 800),
    act: async (page) => {
      await page.locator('[aria-label="Tambourine"]').click({ timeout: 12000 })
    },
  },
]
