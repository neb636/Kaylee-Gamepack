// The home screen's filmed moments (scripts/qa-motion.mjs and scripts/reel.mjs): the rows, one tap into a game, back home
// to find it on the big cover, and the present. Its screenshots are in scripts/qa-screens.mjs.
// Not part of the app: Node runs it, Vite never sees it.

/** The home screen of a device that has played for a while. */
async function home(page, base) {
  const day = 24 * 3600 * 1000
  const at = (score, days) => ({ score, last: Date.now() - days * day })
  const plays = { 'thailand/vet': at(200, 0.1), 'thailand/barber': at(900, 3), 'thailand/island': at(700, 2), 'thailand/street': at(600, 1), 'thailand/boardgames': at(500, 4), 'italy/pizzeria': at(150, 5), 'thailand/wardrobe': at(100, 6) }
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [`kaylee-gamepack:${new URL(base).pathname}:saved:world:plays`, JSON.stringify(plays)])
  await page.goto(`${base}#/world/passport`)
  await page.goto(`${base}#/world`)
  await page.waitForTimeout(900)
}

/** Scrolls something the way a flick settles: `to` is { left } or { top } in px, or { top: '<selector>' }. */
const glide = (page, selector, to, ms) => page.evaluate(([s, to, ms]) => new Promise((done) => {
  const el = document.querySelector(s)
  const key = 'left' in to ? 'scrollLeft' : 'scrollTop'
  const from = el[key]
  const aim = to.left ?? (typeof to.top === 'string' ? document.querySelector(to.top).offsetTop : to.top)
  const by = Math.min(aim, key === 'scrollTop' ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth) - from
  const t0 = performance.now()
  const step = (t) => {
    const k = Math.min(1, (t - t0) / ms)
    el[key] = from + by * (1 - (1 - k) ** 3)
    if (k < 1) requestAnimationFrame(step)
    else done()
  }
  el.style.scrollSnapType = 'none'
  requestAnimationFrame(step)
}), [selector, to, ms])

export const motion = [
  {
    // The banners: the stage changes color with each one that comes to the front, and Sparkle hops.
    name: 'home-stage',
    seconds: 7,
    setup: home,
    act: async (page) => {
      const lefts = await page.evaluate(() => [...document.querySelectorAll('.home-cover')].map((c, _, all) => c.offsetLeft - all[0].offsetLeft))
      await page.waitForTimeout(900)
      for (const left of lefts.slice(1, 5)) {
        await glide(page, '.home-covers .home-strip', { left }, 650)
        await page.waitForTimeout(750)
      }
    },
  },
  {
    // Down the rainbow to the night, and along two of its rows on the way.
    name: 'home-rows',
    seconds: 9,
    setup: home,
    act: async (page) => {
      await page.waitForTimeout(500)
      await glide(page, '.home-scroll', { top: '[data-row="places"]' }, 900)
      await glide(page, '[data-row="places"] .home-strip', { left: 560 }, 900)
      await glide(page, '.home-scroll', { top: '[data-row="play"]' }, 1100)
      await page.waitForTimeout(300)
      await glide(page, '.home-scroll', { top: '[data-row="yummy"]' }, 1100)
      await glide(page, '[data-row="yummy"] .home-strip', { left: 520 }, 900)
      await glide(page, '.home-scroll', { top: 1e6 }, 1500)
      await page.waitForTimeout(700)
    },
  },
  {
    // One tap: the cover grows, Sparkle says its name, and she's in the game.
    name: 'home-one-tap',
    seconds: 5,
    setup: home,
    act: async (page) => {
      await page.waitForTimeout(500)
      await page.locator('.home-cover').nth(2).click()
      await page.waitForTimeout(3500)
    },
  },
  {
    // The present: the games flick past inside it, and one opens.
    name: 'home-surprise',
    seconds: 5,
    setup: home,
    act: async (page) => {
      await page.waitForTimeout(400)
      await page.getByRole('button', { name: 'Surprise' }).click({ force: true })
      await page.waitForTimeout(3800)
    },
  },
]
