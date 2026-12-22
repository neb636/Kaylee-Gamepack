import { expect, test, type Page } from '@playwright/test'
import { existsSync, readdirSync } from 'node:fs'

function trackErrors(page: Page) {
  const errors: string[] = []
  // The Theater's YouTube embed (loaded ahead of the tap) reports its own noise; only our errors count.
  page.on('pageerror', (e) => {
    if (!/youtube/i.test(e.message)) errors.push(`pageerror: ${e.message}`)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' && !/youtube/i.test(`${m.text()} ${m.location().url}`)) errors.push(`console: ${m.text()}`)
  })
  return errors
}

/** Opens a link into a country, a game or a book: those start at the splash. */
async function start(page: Page, hash: string) {
  await page.goto(`./${hash}`)
  await page.getByRole('button', { name: /let's play/i }).click()
}

test('the app opens on the games, one tap plays, and back comes home to it', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./')
  // No splash in the way: the first tap is already a game.
  await expect(page.getByRole('button', { name: /let's play/i })).toHaveCount(0)
  const cover = page.locator('.home-cover').first()
  await expect(cover).toBeVisible()
  const name = await cover.getAttribute('aria-label')
  await cover.click()
  await expect(page).toHaveURL(/#\/world\/[^/]+\/[^/]+/)
  // Every game has a picture, so no tile falls back to an emoji.
  await page.evaluate(() => (location.hash = '#/world'))
  await expect(page.getByRole('button', { name: name! }).first()).toBeVisible()
  await expect(page.locator('.home-emoji')).toHaveCount(0)
  // The countries are right above the kinds of play.
  await expect(page.locator('[data-row="places"] + [data-row="dressup"]')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('a game opened from the home screen goes back to it, and she finds it there again', async ({ page }) => {
  // One she played a while ago, so a cover offers it.
  await page.addInitScript(() => localStorage.setItem('kaylee-gamepack:/:saved:world:plays', JSON.stringify({ 'italy/pizzeria': { score: 300, last: Date.now() - 1000 } })))
  await page.goto('./')
  await expect(page.locator('.home-cover').first()).toHaveAttribute('aria-label', 'Pizzeria in Naples')
  await page.locator('.home-cover').first().click()
  await expect(page).toHaveURL(/#\/world\/italy\/pizzeria/)
  await page.getByRole('button', { name: 'Back to the games' }).click()
  await expect(page.getByTestId('home')).toBeVisible()
  // From the globe the same country keeps its own map.
  await page.evaluate(() => (location.hash = '#/world?view=map'))
  // The globe swings round as it appears (about 1.3 s): click once the pin is under the pointer and has stopped, or the
  // click lands on the sea or on another pin.
  await page.waitForFunction(() => {
    const pin = document.querySelector('.globe button[aria-label="Italy"]')
    if (!pin) return false
    const { x, y, width, height } = pin.getBoundingClientRect()
    const w = window as unknown as { __pinAt?: { x: number; y: number } }
    const still = !!w.__pinAt && Math.hypot(w.__pinAt.x - x, w.__pinAt.y - y) < 1
    w.__pinAt = { x, y }
    return still && pin.contains(document.elementFromPoint(x + width / 2, y + height / 2))
  }, null, { polling: 200 })
  await page.getByRole('button', { name: 'Italy', exact: true }).click({ force: true })
  // (Then the balloon flies there: about 2 s, longer on CI's slow drawing.)
  await expect(page.getByRole('button', { name: 'World map' })).toBeVisible({ timeout: 20_000 })
})

test('a Thailand trip opened from the home screen ends there too, stamp and all', async ({ page }) => {
  test.setTimeout(60_000)
  await page.addInitScript(() => localStorage.setItem('kaylee-gamepack:/:saved:world:plays', JSON.stringify({ 'thailand/barber': { score: 300, last: Date.now() - 1000 } })))
  await page.goto('./')
  await page.locator('.home-cover').first().click()
  await expect(page).toHaveURL(/#\/world\/thailand\/mall-trip\/barber/)
  // (A stamp earned while the 3D scene is still loading is lost with it: finish again until the stamp shows.)
  const onward = page.getByRole('button', { name: 'Back to the map' })
  await expect(async () => {
    await page.evaluate(() => window.__kayleeWorld?.finish?.())
    await expect(onward).toBeVisible({ timeout: 5000 })
  }).toPass({ timeout: 40_000 })
  await onward.click({ force: true })
  await expect(page.getByTestId('home')).toBeVisible()
})

test('the home screen has no dock; the globe has it, with country pins and the way back to the games', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./')
  await expect(page.getByTestId('home')).toBeVisible()
  await expect(page.locator('.home-dock')).toHaveCount(0)
  await page.evaluate(() => (location.hash = '#/world?view=map'))
  await expect(page.getByRole('button', { name: 'All the games' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'My passport' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Coloring book' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Australia', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: /tea party/i })).toHaveCount(0)
  await page.getByRole('button', { name: 'All the games' }).click()
  await expect(page.getByTestId('home')).toBeVisible()
  expect(errors).toEqual([])
})

test('first tap plays a generated Sparkle voice clip', async ({ page }) => {
  const errors = trackErrors(page)
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false })
    const observed = window as unknown as { __voiceStarts: number }
    observed.__voiceStarts = 0
    const original = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      observed.__voiceStarts++
      return original.apply(this, args)
    }
  })
  await page.goto('./')
  await page.locator('.home-cover').first().click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { __voiceStarts: number }).__voiceStarts)).toBeGreaterThan(0)
  expect(errors).toEqual([])
})

// Around the World: every folder in src/world/places with a meta.ts + Place.tsx is a country.
const placeIds = readdirSync('src/world/places', { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(`src/world/places/${d.name}/meta.ts`) && existsSync(`src/world/places/${d.name}/Place.tsx`))
  .map((d) => d.name)

test('Around the World: map, passport and coloring book open', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./#/world?view=map')
  await expect(page.getByRole('button', { name: 'My passport' })).toBeVisible()
  await page.getByRole('button', { name: 'africa' }).click({ force: true })
  await page.getByRole('button', { name: 'My passport' }).click({ force: true })
  await expect(page.getByText('My Passport')).toBeVisible()
  await page.goto('./#/world/coloring')
  await page.locator('button[aria-label^="color page"]').first().click()
  await expect(page.getByLabel('coloring page')).toBeVisible()
  // Theater: ticket cards open a poster with a big play button (the video itself isn't played in tests).
  await page.goto('./#/world/theater')
  await page.getByRole('button', { name: /^Watch / }).first().click()
  await expect(page.getByRole('button', { name: 'Play the video' })).toBeVisible()
  await page.getByRole('button', { name: 'All videos' }).click()
  await expect(page.getByRole('button', { name: /^Watch / }).first()).toBeVisible()
  expect(errors).toEqual([])
})

for (const id of placeIds) {
  test(`place "${id}": every activity loads, stamps save, and the finale awards a trophy`, async ({ page }) => {
    // A 3D country opens 8-10 activities here, each a 3D scene in a browser with no GPU.
    test.setTimeout(2 * 60_000)
    const errors = trackErrors(page)
    await start(page, `#/world/${id}`)
    await expect(page.getByRole('button', { name: 'World map' })).toBeVisible()
    // A country with an opening story shows Skip; the 3D ones (Canada, the Poles, Thailand) open on their map, so
    // don't wait for it (with no timeout this click waited out the whole test).
    await page.getByRole('button', { name: 'Skip' }).click({ force: true, timeout: 3000 }).catch(() => {})

    // Open each activity spot (the glowing buttons on the country map) and come back.
    await page.waitForTimeout(800)
    for (const activity of await page.evaluate(() => [...document.querySelectorAll('[class*="world-glow"][aria-label]')].map((b) => b.getAttribute('aria-label')))) {
      if (!activity || activity === 'Party') continue
      await page.getByRole('button', { name: activity }).click({ force: true })
      await expect(page.getByRole('button', { name: 'Back to the map' })).toBeVisible()
      await page.waitForTimeout(800)
      expect(await page.locator('button').count()).toBeGreaterThan(1)
      await page.getByRole('button', { name: 'Back to the map' }).click()
      await page.waitForTimeout(400)
    }

    // The Theater button in the country's top bar (if it has videos) opens its ticket shelf.
    const theater = page.getByRole('button', { name: 'Theater', exact: true })
    if (await theater.count()) {
      await theater.click({ force: true })
      await expect(page.getByRole('button', { name: /^Watch / }).first()).toBeVisible()
      await page.getByRole('button', { name: 'Back to the map' }).click()
      await page.waitForTimeout(400)
    }

    // Collect every stamp through the dev hook; stamps survive a reload.
    await page.evaluate(() => window.__kayleeWorld?.stampAll())
    await page.reload()
    await page.getByRole('button', { name: /let's play/i }).click()
    // The finale's button: "Party" on most maps; on the 3D ones it's named for the place (Canada's Pond Hockey pin,
    // the Poles' last picture, The Longest Night, marked data-finale), so find it by its activity id there.
    const finale = page.locator('button[aria-label="Party"], button[data-anchor="go:party"], button[data-activity="party"], button[data-finale]').first()
    // Canada's pins stay hidden until the 3D scene has compiled its shaders: wait for it to show, not just exist.
    await expect(finale).toBeVisible({ timeout: 20_000 })
    await finale.click({ force: true })
    await expect(page.getByRole('button', { name: 'Back to the map' })).toBeVisible()

    await page.evaluate(() => window.__kaylee?.win())
    await expect(page.getByRole('heading', { name: /you did it!/i })).toBeVisible()
    await expect(page.getByText('KAYLEE', { exact: true })).toHaveCount(0)
    expect(errors).toEqual([])
  })
}

test('Italy ignores retired saved stamps and keeps current activities', async ({ page }) => {
  const errors = trackErrors(page)
  await page.addInitScript(() => {
    localStorage.setItem('kaylee-gamepack:/:world', JSON.stringify({ visited: ['italy'], stamps: { italy: ['retired-activity', 'pizzeria'] } }))
  })
  await start(page, '#/world/italy')
  await expect(page.getByText('1/6', { exact: true })).toBeVisible()
  for (const name of ['Pizzeria in Naples', 'Olive Grove', 'The Colosseum', 'Venice', 'Trevi Fountain', 'Snow on a Volcano']) {
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible()
  }
  expect(await page.locator('button[aria-label]').evaluateAll((buttons) => buttons.filter((b) => b.getAttribute('aria-label')?.includes('Tower')).length)).toBe(0)
  expect(errors).toEqual([])
})

const KEY = 'kaylee-gamepack:/:world'
const saved = (page: Page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}'), KEY)

test('a broken link opens the home screen instead of stopping the app', async ({ page }) => {
  const errors = trackErrors(page)
  await page.goto('./#/world/%')
  await expect(page.getByTestId('home')).toBeVisible()
  expect(errors).toEqual([])
})

test("a finale test link doesn't save stamps to the real passport", async ({ page }) => {
  await start(page, '#/world/australia/party/story?stamps=all')
  await page.waitForTimeout(500)
  expect((await saved(page)).stamps?.australia ?? []).toEqual([])
})

test("a second tab can't erase stamps the first tab saved", async ({ context }) => {
  const a = await context.newPage()
  const b = await context.newPage()
  // Both tabs read the passport before either saves.
  await start(a, '#/world/australia')
  await start(b, '#/world/italy')
  await a.waitForFunction(() => window.__kayleeWorld)
  await b.waitForFunction(() => window.__kayleeWorld)
  await a.evaluate(() => window.__kayleeWorld!.stampAll())
  await b.evaluate(() => window.__kayleeWorld!.stampAll())
  const data = await saved(b)
  expect(data.stamps.australia?.length).toBeGreaterThan(0)
  expect(data.stamps.italy?.length).toBeGreaterThan(0)
})
