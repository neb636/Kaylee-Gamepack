// Real finger routes, with the same section links available to everyone. No world jump hooks.
const root = '#/world/thailand/hub/'
const url = stop => root + stop
// The QA handle exists while the GPU is still warming the scene. Wait for the first visible draw.
const ready = page => page.waitForFunction(() => window.__thaiCoveQA?.().stats?.calls > 0, undefined, { timeout: 25000 })
export const screens = [
  ['cove', 'cove'],
  ['cove-swing', 'cove?at=hammock'],
  ['cove-room', 'cove-room'],
  ['cove-noodle', 'cove-room?at=noodle&bag=56'],
  ['cove-milk', 'cove-room?at=milk'],
  ['cove-paint', 'cove-room?at=paint&bag=234&brush=3&walls=333333222222444444'],
  ['cove-clothes', 'cove-room?at=dress&look=bow,tutu'],
  ['cove-bed', 'cove-room?at=bed'],
  ['cove-map', 'cove-map?pin=shop'],
  ['cove-map-beach', 'cove-map?pin=beach&near=shop'],
  ['cove-shop', 'cove-shop'],
  ['cove-lane', 'cove-lane?near=shop&pin=home'],
  ['cove-beach', 'cove-beach'],
  ['cove-swim', 'cove-beach?at=swim'],
  ['cove-taxi', 'cove-taxi?near=home&pin=shop'],
].map(([name, stop]) => ({
  name, hash: url(stop), reset: true, wait: 0,
  act: async page => {
    await ready(page)
    await page.waitForTimeout(name === 'cove-taxi' ? 3960 : name === 'cove-bed' ? 2750 : 965)
    if (name === 'cove-paint') {
      const pots = await page.locator('[data-anchor^="pot-"]:visible').evaluateAll(els => els.map(e => {
        const r = e.getBoundingClientRect()
        return { x: r.x, end: r.right, width: e.offsetWidth }
      }))
      if (pots.length !== 5 || pots.some((p, i) => p.width < 64 || (i > 0 && p.x < pots[i - 1].end))) {
        throw Error('Five separate paint targets needed: ' + JSON.stringify(pots))
      }
    }
  },
}))

export const pacing = [
  { id: 'cove', name: 'thailand beach house', hash: url('cove-room'), reset: true },
  { id: 'cove-noodle', name: 'thailand pet Noodle', hash: url('cove-room?at=noodle&bag=56'), reset: true },
  // The pacing watcher matches the full address, including the pickup curb added when the ride starts.
  { id: 'cove-taxi', name: 'thailand beach taxi', hash: url('cove-taxi?near=home&pin=shop'), next: 'cove-lane', reset: true },
  { id: 'cove-shop', name: 'thailand little shop', hash: url('cove-shop'), reset: true },
  { id: 'cove-paint', name: 'thailand beach house paint', hash: url('cove-room?at=paint&bag=234'), reset: true },
  { id: 'cove-beach', name: 'thailand shoreline', hash: url('cove-beach'), reset: true },
  { id: 'cove-swim', name: 'thailand paddling', hash: url('cove-beach?at=swim'), reset: true },
]

const shot = (name, stop, seconds, act) => ({
  name: 'cove-' + name, seconds,
  setup: async (page, base) => {
    await page.goto(base + url(stop))
    await ready(page)
    await page.waitForTimeout(587)
  },
  act,
})
const mark = (page, id) => page.locator('[data-anchor="' + id + '"]')
const press = (page, label) => page.getByRole('button', { name: label, exact: true }).click()
async function tap(page, id, rest = 0) {
  await mark(page, id).click({ force: true, timeout: 3000 })
  if (rest) await page.waitForTimeout(rest)
}
async function drag(page, id, points) {
  const b = await mark(page, id).boundingBox()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  await page.mouse.down()
  const { width, height } = page.viewportSize()
  for (const [x, y] of points) {
    await page.mouse.move(width * x, height * y, { steps: 8 })
    await page.waitForTimeout(180)
  }
  await page.mouse.up()
}

export const motion = [
  shot('come-inside', 'cove', 4.6, async page => {
    await tap(page, 'home')
    await mark(page, 'noodle').waitFor({ state: 'visible', timeout: 4000 })
    await page.waitForTimeout(594)
    await tap(page, 'noodle')
  }),
  shot('a-cookie-for-noodle', 'cove-room?at=noodle&bag=56', 4.8, async page => {
    await drag(page, 'jam', [[0.29, 0.39], [0.64, 0.31], [0.42, 0.43], [0.52, 0.44]])
    await page.waitForFunction(() => window.__thaiCoveQA().fed > 0, undefined, { timeout: 2400 })
    await page.waitForTimeout(1160)
    await tap(page, 'cuddle')
  }),
  shot('pick-a-place', 'cove-map', 2.6, async page => {
    await press(page, 'Little shop')
    await page.waitForTimeout(1140)
    await press(page, 'Call a taxi')
  }),
  shot('a-ride-to-the-shop', 'cove-taxi', 8.8, async page => {
    await page.waitForTimeout(4610)
    await tap(page, 'taxi')
  }),
  shot('fill-the-bag', 'cove-shop', 5, async page => {
    await tap(page, 'buy-3', 1975)
    await tap(page, 'buy-5')
  }),
  shot('paint-your-house', 'cove-room?at=paint&bag=234&brush=3', 4.7, async page => {
    await tap(page, 'wall-0', 641)
    await tap(page, 'pot-2', 321)
    await tap(page, 'wall-1', 620)
    await drag(page, 'pot-4', [[0.81, 0.56], [0.86, 0.29], [0.67, 0.32]])
    await page.waitForTimeout(411)
    await press(page, 'Done')
  }),
  shot('a-dip-in-the-sea', 'cove-beach?look=bow,tutu', 6.7, async page => {
    await page.waitForTimeout(740)
    await tap(page, 'fish-2')
    await page.waitForFunction(() => window.__thaiCoveQA().swimming, undefined, { timeout: 4400 })
    await page.waitForTimeout(808)
    await drag(page, 'paddle', [[0.74, 0.38], [0.78, 0.34]])
  }),
  shot('chocolate-milk', 'cove-room?at=milk', 6.2, async page => {
    await tap(page, 'jug', 1330)
    await tap(page, 'sauce', 1240)
    await tap(page, 'whisk', 1320)
    await tap(page, 'sip')
  }),
  shot('try-it-on', 'cove-room?at=dress', 4.4, async page => {
    await tap(page, 'wear-4', 1371)
    await tap(page, 'wear-0', 1540)
    await tap(page, 'unicorn')
  }),
  shot('sweet-dreams', 'cove-room?at=bed', 6.2, async () => {}),
]
