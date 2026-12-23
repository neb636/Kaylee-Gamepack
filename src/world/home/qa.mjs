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

export const motion = [
  {
    // Along the stage: each game's friend comes to the front and the light turns to its color.
    name: 'home-stage',
    seconds: 7,
    setup: home,
    act: async (page) => {
      for (let i = 1; i <= 5; i++) {
        await page.waitForTimeout(500)
        await page.evaluate((i) => {
          const strip = document.querySelector('.home-covers .home-strip')
          strip.scrollTo({ left: strip.children[i].offsetLeft - strip.children[0].offsetLeft, behavior: 'smooth' })
        }, i)
        await page.waitForTimeout(600)
      }
    },
  },
  {
    // Down the rows and along one of them, then back up.
    name: 'home-rows',
    seconds: 7,
    setup: home,
    act: async (page) => {
      const glide = (selector, to, ms) => page.evaluate(([s, to, ms]) => new Promise((done) => {
        const el = document.querySelector(s)
        const key = 'left' in to ? 'scrollLeft' : 'scrollTop'
        const from = el[key]
        const by = (to.left ?? to.top) - from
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
      await page.waitForTimeout(500)
      await glide('.home-scroll', { top: 330 }, 800)
      await glide('[data-row="places"] .home-strip', { left: 560 }, 1000)
      await glide('.home-scroll', { top: 1000 }, 900)
      await glide('[data-row="animals"] .home-strip', { left: 520 }, 1100)
      await page.waitForTimeout(300)
      await glide('.home-scroll', { top: 1700 }, 1000)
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
