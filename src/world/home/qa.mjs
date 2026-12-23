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
    // The Christmas look (Dec 23-31): the snow, a tap on the sleigh bells, and down the page.
    name: 'home-christmas',
    seconds: 9,
    setup: async (page, base) => {
      await home(page, base)
      await page.goto(`${base}?theme=christmas#/world`)
      await page.locator('.christmas-bells').waitFor()
      await page.waitForTimeout(900)
    },
    act: async (page) => {
      await page.waitForTimeout(2500)
      await page.locator('.christmas-bells').click()
      await page.waitForTimeout(2200)
      await page.locator('.home-feed').evaluate((el) => el.scrollIntoView({ behavior: 'smooth' }))
      await page.waitForTimeout(3000)
    },
  },
  {
    name: 'home-shuffle',
    seconds: 7,
    setup: home,
    act: async (page) => {
      await page.waitForTimeout(500)
      await page.evaluate(async () => {
        const el = document.querySelector('.home-scroll')
        const send = (type, y) => {
          const touches = y ? [new Touch({ identifier: 1, target: el, clientX: 155, clientY: y })] : []
          el.dispatchEvent(new TouchEvent(type, { touches, cancelable: true, bubbles: true }))
        }
        send('touchstart', 180)
        for (let i = 1; i <= 16; i++) {
          send('touchmove', 180 + i * 7)
          await new Promise((done) => setTimeout(done, 30))
        }
        await new Promise((done) => setTimeout(done, 350))
        send('touchend')
      })
      await page.waitForTimeout(900)
      await page.locator('.home-feed').evaluate((el) => el.scrollIntoView({ behavior: 'smooth' }))
      await page.waitForTimeout(950)
      await page.getByRole('button', { name: 'Shuffle games' }).click()
      await page.waitForTimeout(900)
      await page.locator('[data-row="nan"]').evaluate((el) => el.scrollIntoView({ behavior: 'smooth', block: 'center' }))
      await page.waitForTimeout(1100)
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
      await glide('[data-row="play"] .home-strip', { left: 520 }, 1100)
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
    // A game by its card, then the top-left button until she's home again (one press).
    name: 'home-way-back',
    seconds: 14,
    setup: home,
    act: async (page) => {
      await page.waitForTimeout(500)
      await page.locator('.home-cover').first().click()
      await page.waitForFunction(() => location.hash.includes('/vet'))
      await page.waitForTimeout(3500)
      for (let i = 0; i < 5 && !(await page.getByTestId('home').isVisible()); i++) {
        await page.mouse.click(50, 46)
        await page.waitForTimeout(2600)
      }
      await page.waitForTimeout(600)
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
