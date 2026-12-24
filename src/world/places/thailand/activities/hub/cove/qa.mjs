// Real finger routes, with the same section links available to everyone. No world jump hooks.
const root = '#/world/thailand/hub/'
const url = stop => root + stop
// The QA handle exists while the GPU is still warming the scene. Wait for the first visible draw.
const ready = page => page.waitForFunction(() => window.__thaiCoveQA?.().stats?.calls > 0, undefined, { timeout: 25000 })
export const screens = [
  ['cove', 'cove'],
  ['cove-bike', 'cove-bike'],
  ['cove-bike-shop', 'cove-bikes'],
  ['cove-custom', 'cove-bikes?at=custom&cycle=321'],
  ['cove-bikes-front', 'cove-lane?near=bikes'],
  ['cove-smoothies', 'cove-juice'],
  ['cove-blend', 'cove-juice?at=blend'],
  ['cove-juice-front', 'cove-lane?near=juice'],
  ['cove-tools', 'cove?at=repairs'],
  ['cove-garden', 'cove?garden=111112312&cycle=321'],
  ['cove-porch', 'cove-porch'],
  ['cove-dance', 'cove-porch?at=dance&look=bow,tutu'],
  ['cove-exercise', 'cove-porch?at=exercise'],
  ['cove-roof', 'cove-roof'],
  ['cove-sunset', 'cove-roof?at=lounge&dusk=1'],
  ['cove-binoculars', 'cove-roof?at=binoculars&dusk=1'],
  ['cove-map-stores', 'cove-map?near=bikes&pin=juice'],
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
  { id: 'cove-bike', name: 'thailand bike path', hash: url('cove-bike?near=home'), reset: true },
  { id: 'cove-custom', name: 'thailand bicycle stand', hash: url('cove-bikes?at=custom'), reset: true },
  { id: 'cove-blend', name: 'thailand fruit bar', hash: url('cove-juice?at=blend'), reset: true },
  { id: 'cove-tools', name: 'thailand porch repairs', hash: url('cove?at=repairs'), reset: true },
  { id: 'cove-dance', name: 'thailand dancing', hash: url('cove-porch?at=dance'), reset: true },
  { id: 'cove-mat', name: 'thailand little weights', hash: url('cove-porch?at=exercise'), reset: true },
  { id: 'cove-roof', name: 'thailand rooftop', hash: url('cove-roof'), reset: true },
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

const place = (page, id) => mark(page, id).waitFor({ state: 'visible', timeout: 6500 })
async function carry(page, from, to) {
  const center = async id => {
    const b = await mark(page, id).boundingBox()
    return [b.x + b.width / 2, b.y + b.height / 2]
  }
  await page.mouse.move(...await center(from))
  const p = await center(to)
  await page.mouse.down()
  await page.mouse.move(...p, { steps: 12 })
  await page.waitForTimeout(221)
  await page.mouse.up()
}

export const motion = [
  shot('day-bells-on-the-bridge', 'cove', 6.6, async page => {
    await tap(page, 'bicycle')
    const bell = page.getByRole('button', { name: 'Ring the bicycle bell' })
    await bell.waitFor({ state: 'visible', timeout: 4900 })
    await page.waitForTimeout(447)
    const { width, height } = page.viewportSize()
    await page.mouse.move(width * 0.42, height * 0.61)
    await page.mouse.down()
    await page.mouse.move(width * 0.063, height * 0.595, { steps: 6 })
    await page.waitForFunction(() => window.__thaiCoveQA().bike.at[0] < -19.81, undefined, { timeout: 6000 })
    await page.mouse.up()
    await bell.click()
    await page.waitForTimeout(1053)
    await press(page, 'Hop off')
    await page.waitForFunction(() => window.__thaiCoveQA().bike.mode === 'parked')
  }),
  shot('day-visit-the-otter', 'cove-lane?near=bikes', 5.1, async page => {
    await tap(page, 'bikes')
    await place(page, 'pump')
    await page.waitForTimeout(656)
    await tap(page, 'pump', 1220)
    await tap(page, 'horn')
  }),
  shot('day-a-basket-and-a-bow', 'cove-bikes', 5.8, async page => {
    await tap(page, 'custom')
    await place(page, 'ribbon')
    await page.waitForTimeout(380)
    await carry(page, 'enamel-3', 'sample-bike')
    await tap(page, 'bike-basket', 687)
    await tap(page, 'bike-basket', 660)
    await carry(page, 'ribbon', 'sample-bike')
    await page.waitForFunction(() => window.__thaiCoveQA().saved.cycle === '321', undefined, { timeout: 1750 })
    await tap(page, 'sample-bike')
  }),
  shot('day-a-ride-for-juice', 'cove-bike?near=shop&cycle=321', 7.8, async page => {
    await press(page, 'Open map')
    await page.waitForTimeout(386)
    await press(page, 'Smoothie shop')
    await page.waitForTimeout(729)
    await press(page, 'Follow the shells')
    await page.waitForFunction(() => {
      const s = window.__thaiCoveQA()
      return s.near === 'juice' && !s.pin && s.riding && !s.bike.following
    }, undefined, { timeout: 9700 })
    await page.waitForTimeout(535)
    await tap(page, 'juice')
    await place(page, 'blend')
  }),
  shot('day-smoothies-with-kae', 'cove-juice', 7.3, async page => {
    await tap(page, 'blend')
    await place(page, 'pitcher')
    await page.waitForTimeout(431)
    await carry(page, 'fruit-0', 'pitcher')
    await tap(page, 'fruit-2', 637)
    await tap(page, 'fruit-1', 634)
    await tap(page, 'whirl', 1253)
    await carry(page, 'pitcher', 'cup')
    await page.waitForFunction(() => window.__thaiCoveQA().smoothie.serves === 1, undefined, { timeout: 3400 })
    await tap(page, 'cup')
  }),
  shot('day-flowers-and-fixes', 'cove?at=repairs', 7.6, async page => {
    for (const [i, tool] of ['hammer', 'driver', 'can'].entries()) {
      await carry(page, tool, 'fix-' + i * 2)
      await page.waitForTimeout(381)
      await tap(page, 'fix-' + (i * 2 + 1), 693)
    }
    await page.waitForFunction(() => window.__thaiCoveQA().saved.garden?.startsWith('111111'), undefined, { timeout: 1700 })
    await press(page, 'Done')
    await page.waitForTimeout(481)
    await tap(page, 'awning', 390)
    await tap(page, 'home-light')
  }),
  shot('day-dance-with-a-crab', 'cove-porch?look=bow,tutu', 7.6, async page => {
    await tap(page, 'radio')
    await place(page, 'tune')
    await page.waitForTimeout(786)
    await drag(page, 'unicorn', [[0.595, 0.5], [0.711, 0.5]])
    await page.waitForTimeout(399)
    await tap(page, 'duck-dance', 1460)
    await tap(page, 'tune', 524)
    await tap(page, 'crab')
    await page.waitForFunction(() => window.__thaiCoveQA().porch.step === 'crab-dance', undefined, { timeout: 1750 })
  }),
  shot('day-jump-and-stretch', 'cove-porch?at=exercise', 5.6, async page => {
    await page.waitForTimeout(986)
    await tap(page, 'jacks', 1609)
    await tap(page, 'rack', 427)
    await drag(page, 'unicorn', [[0.5, 0.42], [0.5, 0.227]])
    await page.waitForFunction(() => window.__thaiCoveQA().porch.step === 'weights', undefined, { timeout: 1750 })
  }),
  shot('day-up-to-the-roof', 'cove-porch', 6.5, async page => {
    await tap(page, 'stairs')
    await place(page, 'binoculars')
    await page.waitForTimeout(684)
    await tap(page, 'lantern')
  }),
  shot('day-dolphin-watching', 'cove-roof?dusk=1', 6.5, async page => {
    await tap(page, 'binoculars')
    await page.waitForFunction(() => window.__thaiCoveQA().at === 'binoculars')
    await page.waitForTimeout(940)
    const { width, height } = page.viewportSize()
    await page.mouse.move(width * 0.61, height * 0.5)
    await page.mouse.down()
    await page.mouse.move(width * 0.32, height * 0.53, { steps: 19 })
    await page.mouse.up()
    await page.waitForTimeout(997)
    await press(page, 'Done')
    await page.waitForTimeout(533)
    await tap(page, 'lounge')
  }),
  shot('errand-smoothie-to-go', 'cove-juice?at=blend', 10.7, async page => {
    await tap(page, 'fruit-1', 354)
    await tap(page, 'fruit-2', 609)
    await tap(page, 'whirl', 1281)
    await tap(page, 'pitcher', 1653)
    await press(page, 'Done')
    await place(page, 'takeaway')
    await page.waitForTimeout(531)
    await tap(page, 'takeaway', 1388)
    await tap(page, 'exit')
  }),
  shot('errand-map-to-the-bike', 'cove-map?pin=juice&near=home', 9.2, async page => {
    await press(page, 'Ride your bike')
    await page.waitForFunction(() => window.__thaiCoveQA().near === 'juice' && !window.__thaiCoveQA().pin, undefined, { timeout: 16000 })
  }),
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
