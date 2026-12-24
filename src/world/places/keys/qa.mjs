// Flamingo Key's QA scenarios, picked up by scripts/qa-screens.mjs (screens), qa-pacing.mjs (pacing) and qa-motion.mjs
// (motion). Every toy at her beach house is played by a robot finger that must get what she'd get out of it, or the run
// says so; two more reload the page to see what the house remembers. The house answers on window.__keysHouseQA()
// (activities/house/world.ts `qa`). Not part of the app: Node runs it, Vite never sees it.

const HOUSE = '#/world/keys/house'
const qa = (page) => page.evaluate(() => window.__keysHouseQA?.() ?? null)
const toy = async (page, id) => (await qa(page)).toys[id]
const up = (page) => page.waitForFunction(() => window.__keysHouseQA?.().stats.tris > 0, null, { timeout: 40000 })
const ready = async (page, base, hash, ms = 1200) => {
  await page.goto(`${base}${HOUSE}/${hash}`)
  await up(page)
  await page.waitForTimeout(ms)
}
const must = (ok, what) => {
  if (!ok) throw new Error(what)
}
/** The finger goes down on the first point and along the rest, `ms` for each stretch. It stays down. */
async function drag(page, pts, ms = 500) {
  await page.mouse.move(pts[0].x, pts[0].y)
  await page.mouse.down()
  const n = Math.max(5, Math.round(ms / 40))
  for (let i = 1; i < pts.length; i++) for (let k = 1; k <= n; k++) {
    await page.mouse.move(pts[i - 1].x + ((pts[i].x - pts[i - 1].x) * k) / n, pts[i - 1].y + ((pts[i].y - pts[i - 1].y) * k) / n)
    await page.waitForTimeout(16)
  }
}
const above = (p, dy = 60, dx = 0) => ({ x: p.x + dx, y: p.y - dy })

const robots = {
  async noodle(page) {
    const t = await toy(page, 'noodle')
    await drag(page, [t.egg, t.nose])
    await page.mouse.up()
    await page.waitForFunction((n) => window.__keysHouseQA().toys.noodle.eggs > n, t.eggs, { timeout: 6000 })
    await page.waitForFunction(() => !window.__keysHouseQA().toys.noodle.bumps, null, { timeout: 12000 })
    const u = await toy(page, 'noodle')
    await drag(page, [u.nose, u.her], 600)
    await page.mouse.up()
    await page.waitForTimeout(1200)
    must((await toy(page, 'noodle')).riding, 'Noodle never climbed on')
  },
  async paint(page) {
    const { width: w, height: h } = page.viewportSize()
    for (const y of [0.42, 0.47, 0.52]) {
      await drag(page, [{ x: w * 0.3, y: h * y }, { x: w * 0.7, y: h * y }], 500)
      await page.mouse.up()
    }
    await page.waitForTimeout(500)
    must(Object.values((await toy(page, 'paint')).covered).some((c) => c > 0.03), 'no paint on the wall')
  },
  async sleep(page) {
    const { day } = await qa(page)
    const t = await toy(page, 'sleep')
    await drag(page, [t.edge, { x: t.chin.x, y: t.chin.y }], 700)
    await page.mouse.up()
    await page.waitForFunction((d) => window.__keysHouseQA().day > d, day, { timeout: 30000 })
  },
  async coffee(page) {
    let t = await toy(page, 'coffee')
    await drag(page, [t.at.pot, above(t.over)], 300)
    await page.waitForFunction(() => window.__keysHouseQA().toys.coffee.full > 0.7, null, { timeout: 9000 })
    await page.mouse.up()
    await page.waitForTimeout(500)
    t = await toy(page, 'coffee')
    await drag(page, [t.at.milk, above(t.over, 60, 20)], 300)
    await page.waitForTimeout(1800)
    await page.mouse.up()
    await page.waitForTimeout(500)
    t = await toy(page, 'coffee')
    await drag(page, [t.at.cup, t.mouth], 400)
    await page.waitForFunction(() => window.__keysHouseQA().toys.coffee.mustache, null, { timeout: 9000 })
    await page.mouse.up()
  },
  async fix(page) {
    const t = await toy(page, 'fix')
    await drag(page, [t.piece, t.goal], 700)
    await page.mouse.up()
    await page.waitForTimeout(1500)
    must((await qa(page)).fixed.includes(t.now), `the ${t.now} is still broken`)
  },
  async lift(page) {
    const t = await toy(page, 'lift')
    await drag(page, [t.bar, above(t.top, 40)], 800)
    await page.waitForTimeout(500)
    await page.mouse.up()
    must((await toy(page, 'lift')).lifts > 0, 'the bar never got up')
  },
  async swim(page) {
    for (let i = 0; i < 9; i++) {
      const t = await toy(page, 'swim')
      if (t.state !== 'rub') break
      await drag(page, [{ x: t.at.x - 70, y: t.at.y }, { x: t.at.x + 70, y: t.at.y }, { x: t.at.x - 70, y: t.at.y + 20 }], 300)
      await page.mouse.up()
    }
    await page.waitForTimeout(1200)
    const { width: w, height: h } = page.viewportSize()
    await drag(page, [{ x: w * 0.7, y: h * 0.6 }, { x: w * 0.8, y: h * 0.5 }], 300)
    await page.waitForTimeout(4500)
    await page.mouse.up()
    must((await toy(page, 'swim')).state === 'ride', 'no ride on the manatee')
  },
  async radio(page) {
    const { her } = await toy(page, 'radio')
    await drag(page, [her, above(her, 0, 90), above(her, 0, -90), above(her, 120), above(her, 0, 90), above(her, 0, -90)], 400)
    await page.mouse.up()
    const t = await toy(page, 'radio')
    must(t.danced > 0.5 && t.beats > 0, 'no dancing')
  },
}

const day = (hash) => `${HOUSE}/${hash}`
export const screens = [
  { name: 'keys-house', hash: day('house'), reset: true, wait: 3500 },
  { name: 'keys-house-later', hash: day('house?day=6&parcels=4&fixed=all&paint=demo&noodle=9'), reset: true, wait: 3500 },
  { name: 'keys-house-night', hash: day('house?time=night'), reset: true, wait: 3500 },
  { name: 'keys-beach', hash: day('beach?fixed=all&paint=demo'), reset: true, wait: 3500 },
  { name: 'keys-roof', hash: day('roof?time=golden'), reset: true, wait: 3500 },
  { name: 'keys-spyglass', hash: day('spyglass'), reset: true, wait: 3500 },
  { name: 'keys-noodle', hash: day('noodle'), reset: true, wait: 3500 },
  { name: 'keys-paint', hash: day('paint?which=room&paint=demo'), reset: true, wait: 3500 },
  { name: 'keys-paint-bed', hash: day('paint?which=bed'), reset: true, wait: 3500 },
  { name: 'keys-paint-front', hash: day('paint?which=front'), reset: true, wait: 3500 },
  { name: 'keys-wardrobe', hash: day('wardrobe?drawer=head'), reset: true, wait: 3500 },
  { name: 'keys-swim', hash: day('swim'), reset: true, wait: 3500 },
  { name: 'keys-sleep', hash: day('sleep'), reset: true, wait: 3500 },
  { name: 'keys-coffee', hash: day('coffee'), reset: true, wait: 3500 },
  { name: 'keys-fix-step', hash: day('fix?which=step'), reset: true, wait: 3500 },
  { name: 'keys-fix-rail', hash: day('fix?which=rail'), reset: true, wait: 3500 },
  { name: 'keys-fix-roof', hash: day('fix?which=roof'), reset: true, wait: 3500 },
  { name: 'keys-radio', hash: day('radio'), reset: true, wait: 3500 },
  { name: 'keys-lift', hash: day('lift'), reset: true, wait: 3500 },
  { name: 'keys-soon', hash: '#/world/keys/party/soon', reset: true, wait: 1200 },
]

export const pacing = [
  // Free play with no end to reach: the auto-player roams, and the numbers that matter are the talk and the idle time.
  { name: 'keys beach house', id: 'keys-house', hash: day('house'), reset: true },
]

const play = (id, seconds, hash = id, name = id) => ({ name: `keys-${name}`, seconds, setup: (page, base) => ready(page, base, hash), act: robots[id] })
/** Her real house (no state in the link), as this device has it stored. */
const mine = async (page, base) => {
  await page.goto(`${base}#/world/passport`)
  await page.waitForTimeout(400)
  await ready(page, base, 'house')
}
const store = (page, f, arg) => page.evaluate(f, arg)

export const motion = [
  play('noodle', 16),
  play('paint', 6),
  play('sleep', 24),
  play('coffee', 14),
  play('fix', 5, 'fix?which=step', 'fix-step'),
  play('fix', 5, 'fix?which=rail', 'fix-rail'),
  play('fix', 5, 'fix?which=roof', 'fix-roof'),
  play('lift', 5),
  play('swim', 16),
  play('radio', 8),
  // The same toys with a mouse on the Mac (its own words: click, drag).
  play('paint', 6, 'paint?device=mouse', 'mouse-paint'),
  play('noodle', 16, 'noodle?device=mouse', 'mouse-noodle'),
  {
    // Down the chute: off the roof into the sea.
    name: 'keys-chute',
    seconds: 6,
    setup: (page, base) => ready(page, base, 'roof'),
    act: async (page) => {
      await page.locator('[data-anchor="chute"]').click({ force: true })
      await page.waitForFunction(() => window.__keysHouseQA().floor === 'ground' && window.__keysHouseQA().swimming, null, { timeout: 9000 })
    },
  },
  {
    // What she made is still there after closing the app: paint, a fixed step, Noodle's egg.
    name: 'keys-remembers',
    seconds: 40,
    setup: async (page, base) => {
      await store(page, () => localStorage.clear())
      await ready(page, base, 'paint')
    },
    act: async (page) => {
      const base = page.url().split('#')[0]
      await robots.paint(page)
      await ready(page, base, 'fix')
      await robots.fix(page)
      await page.waitForTimeout(900)
      const before = await qa(page)
      await page.reload()
      await page.getByRole('button', { name: /play/i }).first().click({ timeout: 9000 }).catch(() => {})
      await mine(page, base)
      const after = await qa(page)
      must(after.fixed.includes('step'), 'forgot the fixed step')
      must(after.toys.paint.covered.room > 0.03 && Math.abs(after.toys.paint.covered.room - before.toys.paint.covered.room) < 0.05, `forgot the paint (${JSON.stringify([before.toys.paint.covered, after.toys.paint.covered])})`)
    },
  },
  {
    // Whatever is stored, the house opens: rubbish, an older shape, half a record, a paint picture that won't load.
    name: 'keys-broken-save',
    seconds: 45,
    setup: (page, base) => ready(page, base, 'house'),
    act: async (page) => {
      const base = page.url().split('#')[0]
      const key = await store(page, () => Object.keys(localStorage).find((k) => k.endsWith('keys-house')) ?? null)
      must(key, 'nothing is stored for the house')
      for (const raw of ['{nope', '7', '{"v":0,"day":9}', '{"v":1,"day":"x","paint":{"room":"data:image/png;base64,AAAA"},"fixed":["step","moon",4],"parcels":-3}']) {
        await page.goto(`${base}#/world/passport`)
        await store(page, ([k, v]) => localStorage.setItem(k, v), [key, raw])
        await page.reload()
        await page.getByRole('button', { name: /play/i }).first().click({ timeout: 9000 }).catch(() => {})
        await ready(page, base, 'house', 400)
        const q = await qa(page)
        must(q.day === 1 && q.fixed.every((f) => ['step', 'rail', 'roof'].includes(f)), `a broken save got in: ${raw} -> ${JSON.stringify([q.day, q.fixed])}`)
      }
    },
  },
]
