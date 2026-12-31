import { expect, test, type Page } from '@playwright/test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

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
  await expect(page.getByRole('link', { name: name! }).first()).toBeVisible()
  await expect(page.locator('.home-emoji')).toHaveCount(0)
  await expect(page.locator('.home-covers + [data-row="places"] + .home-feed')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('shuffle keeps covers and countries fixed, including when Play again is available', async ({ page }) => {
  await page.addInitScript(() => {
    const played = ['thailand/barber', 'thailand/wardrobe', 'thailand/island', 'thailand/vet', 'thailand/boardgames', 'thailand/salt', 'thailand/rice', 'thailand/cafe']
    localStorage.setItem('kaylee-gamepack:/:saved:world:plays', JSON.stringify(Object.fromEntries(played.map((key, i) => [key, { score: 30, last: Date.now() - i * 1000 }]))))
  })
  await page.goto('./')
  await expect(page.locator('.home-covers + [data-row="places"] + .home-feed [data-row="again"]')).toHaveCount(1)
  const fixed = () => page.locator('.home-cover, [data-row="places"] a').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  const rows = () => page.locator('.home-feed [data-row]').evaluateAll((els) => els.map((el) => el.getAttribute('data-row')))
  const pinned = await fixed()
  const before = await rows()
  await page.getByRole('button', { name: 'Shuffle games' }).click()
  expect(await fixed()).toEqual(pinned)
  const after = await rows()
  expect(after).not.toEqual(before)
  expect(after.sort()).toEqual(before.sort())
})

test('only a completed pull from the top refreshes Home', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Uses Chromium touch input to exercise native scrolling and cancellation')
  await page.goto('./')
  const home = page.getByTestId('home')
  await expect(home).toBeVisible()
  const touch = await page.context().newCDPSession(page)
  const pull = async (distance: number, cancel = false) => {
    // Start on a real banner. Dragging it must never open its game.
    const point = (dy: number) => [{ x: 150, y: 210 + dy }]
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(0) })
    for (let i = 1; i <= 5; i++) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(distance * i / 5) })
    }
    await touch.send('Input.dispatchTouchEvent', { type: cancel ? 'touchCancel' : 'touchEnd', touchPoints: [] })
  }
  const order = () => home.locator('.home-feed a').evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  const before = await order()
  await pull(35)
  expect(await order()).toEqual(before)
  await pull(120, true)
  expect(await order()).toEqual(before)
  await home.evaluate((el) => el.scrollTop = 380)
  await pull(120)
  expect(await order()).toEqual(before)
  await home.evaluate((el) => el.scrollTop = 0)
  await pull(120)
  await expect.poll(order).not.toEqual(before)
  await expect(page.locator('.home-grow')).toHaveCount(0)
})

test('every card on the home screen is a link that opens in a new tab', async ({ page, context }) => {
  await page.goto('./')
  const cards = page.locator('.home-cover, .home-tile')
  await expect(cards.first()).toBeVisible()
  const links = await cards.evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''))
  expect(links.filter((href) => !/^#\/world\/[^/]+/.test(href))).toEqual([])
  const opened = context.waitForEvent('page')
  await cards.first().click({ modifiers: ['ControlOrMeta'] })
  const tab = await opened
  await expect(tab).toHaveURL((url) => url.hash === links[0])
  await expect(page.getByTestId('home')).toBeVisible()
})

test('a game opened from the home screen goes back to it, and she finds it there again', async ({ page }) => {
  // One she played a while ago, so a cover offers it.
  await page.addInitScript(() => localStorage.setItem('kaylee-gamepack:/:saved:world:plays', JSON.stringify({ 'italy/pizzeria': { score: 300, last: Date.now() - 1000 } })))
  // (The year-round home: at Christmas the season's own game comes first.)
  await page.goto('./?theme=default')
  await expect(page.locator('.home-cover').first()).toHaveAttribute('aria-label', 'Pizzeria in Naples')
  await page.locator('.home-cover').first().click()
  await expect(page).toHaveURL(/#\/world\/italy\/pizzeria/)
  await page.getByRole('button', { name: 'Back to the games' }).click()
  await expect(page.getByTestId('home')).toBeVisible()
})

test('a Thailand trip opened from the home screen ends there too, stamp and all', async ({ page }) => {
  test.setTimeout(60_000)
  await page.addInitScript(() => localStorage.setItem('kaylee-gamepack:/:saved:world:plays', JSON.stringify({ 'thailand/barber': { score: 300, last: Date.now() - 1000 } })))
  // (The year-round home: at Christmas the season's own game comes first.)
  await page.goto('./?theme=default')
  await page.locator('.home-cover').first().click()
  await expect(page).toHaveURL(/#\/world\/thailand\/mall-trip\/barber/)
  // (A stamp earned while the 3D scene is still loading is lost with it: finish again until the stamp shows.)
  // The stamp's button joins the top bar's: both go home.
  const onward = page.getByRole('button', { name: 'Back to the games' })
  await expect(async () => {
    await page.evaluate(() => window.__kayleeWorld?.finish?.())
    await expect(onward).toHaveCount(2, { timeout: 5000 })
  }).toPass({ timeout: 40_000 })
  await onward.first().click({ force: true })
  await expect(page.getByTestId('home')).toBeVisible()
})

test('at Christmas the home screen leads with the sleigh ride, then what she played last', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('kaylee-gamepack:/:saved:world:plays', JSON.stringify({ 'italy/pizzeria': { score: 300, last: Date.now() - 1000 } })))
  await page.goto('./?theme=christmas')
  await expect(page.locator('.home-cover').nth(0)).toHaveAttribute('aria-label', "Santa's Sleigh Ride")
  await expect(page.locator('.home-cover').nth(1)).toHaveAttribute('aria-label', 'Pizzeria in Naples')
})

test('a game picked on a country\'s map ends on that map', async ({ page }) => {
  await page.goto('./')
  await page.locator('.home-tile[aria-label="Italy"]').click()
  await expect(page).toHaveURL(/#\/world\/italy$/)
  await page.getByRole('button', { name: 'Skip' }).click({ force: true, timeout: 3000 }).catch(() => {})
  await page.getByRole('button', { name: 'Pizzeria in Naples', exact: true }).click({ force: true })
  await expect(page).toHaveURL(/#\/world\/italy\/pizzeria/)
  await page.getByRole('button', { name: 'Back to the map' }).click()
  await expect(page).toHaveURL(/#\/world\/italy$/)
  await page.getByRole('button', { name: 'Back to the games' }).click()
  await expect(page.getByTestId('home')).toBeVisible()
  // What her play data says about it (docs/play-data.md).
  const ended = await page.evaluate(() => window.__kayleeEnds?.filter((e) => e.event === 'world_game_ended'))
  expect(ended).toMatchObject([{ game: 'italy/pizzeria', via: 'map', how: 'top-left' }])
})

test('the puzzles card goes back to the puzzle book, then home', async ({ page }) => {
  await page.goto('./')
  await page.locator('.home-tile[href="#/world/puzzles"]').first().click()
  await page.getByRole('button', { name: 'Outback Kangaroos', exact: true }).click()
  await page.getByRole('button', { name: 'Back to puzzles' }).click()
  await expect(page).toHaveURL(/#\/world\/puzzles$/)
  await page.getByRole('button', { name: 'All the games' }).click()
  await expect(page.getByTestId('home')).toBeVisible()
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
  // One toy with no map (`noMap`) has its own test, below.
  .filter((name) => !readFileSync(`src/world/places/${name}/meta.ts`, 'utf8').includes('noMap: true'))

test("Santa's Sleigh Ride: the bare link plays, its stamp brings the trophy, and the way out is home", async ({ page }) => {
  // As the countries below: a 3D scene in a browser with no GPU. A slow runner needs nearly all of the usual 30 s.
  test.setTimeout(2 * 60_000)
  const errors = trackErrors(page)
  await start(page, '#/world/christmas')
  await expect(page.locator('.world canvas').first()).toBeVisible({ timeout: 30_000 })
  await expect(page).toHaveURL(/#\/world\/christmas\/ride\/lane/)
  await expect(page.getByRole('button', { name: 'Back to the games' })).toBeVisible({ timeout: 30_000 })
  await page.evaluate(() => window.__kayleeWorld?.finish?.())
  await page.getByRole('button', { name: 'On to the trophy' }).click()
  await expect(page.getByRole('heading', { name: /you did it!/i })).toBeVisible({ timeout: 30_000 })
  expect(errors).toEqual([])
})

test('Around the World: passport, coloring book and theater open', async ({ page }) => {
  const errors = trackErrors(page)
  await start(page, '#/world/passport')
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

// Countries with no map yet: Flamingo Key opens straight into her house, and its finale waits for the town.
const mapless = new Set(['keys'])

for (const id of placeIds) {
  test(`place "${id}": every activity loads, stamps save, and the finale awards a trophy`, async ({ page }) => {
    // A 3D country opens 8-10 activities here, each a 3D scene in a browser with no GPU.
    test.setTimeout(2 * 60_000)
    const errors = trackErrors(page)
    await start(page, `#/world/${id}`)
    await expect(page.getByRole('button', { name: 'Back to the games' })).toBeVisible()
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
    if (mapless.has(id)) {
      expect((await saved(page)).stamps?.[id]?.length).toBeGreaterThan(0)
      await page.goto(`./#/world/${id}/party`)
    } else {
      const finale = page.locator('button[aria-label="Party"], button[data-anchor="go:party"], button[data-activity="party"], button[data-finale]').first()
      // Canada's pins stay hidden until the 3D scene has compiled its shaders: wait for it to show, not just exist.
      await expect(finale).toBeVisible({ timeout: 20_000 })
      await finale.click({ force: true })
    }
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
