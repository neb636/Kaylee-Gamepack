import { expect, test } from '@playwright/test'
import { EMPTY, WALLS, addToBag, clean, paint, readStart } from '../src/world/places/thailand/activities/hub/cove/state'

test('paint rolls by board or by panel and cookies never change the brush', () => {
  const yellow = addToBag(EMPTY, 2)
  const visit = addToBag(addToBag(yellow, 5), 2)
  expect(visit).toEqual({ walls: WALLS, bag: '25', brush: 2 })
  expect(addToBag(visit, 6).brush).toBe(2)
  const wall = paint(WALLS, 1, null, visit.brush)
  expect(wall).toBe('000000222222000000')
  expect(paint(paint(wall, 0, 5, 1), 2, 0, 1)).toBe('000001222222100000')
})

test('a damaged save and a shared link both open with usable supplies', () => {
  expect(clean(null)).toEqual(EMPTY)
  expect(readStart('cove', () => '', null).saved).toEqual(EMPTY)
  expect(clean({ walls: '9'.repeat(18), bag: '66zzz3', brush: 4 })).toEqual({ walls: WALLS, bag: '36', brush: 0 })
  const link = new URLSearchParams('at=paint&pin=shop&bag=423&brush=4')
  const view = readStart('cove-room', k => link.get(k) ?? '', { ...EMPTY, walls: '1'.repeat(18) })
  expect(view).toMatchObject({ at: 'paint', pin: 'shop', saved: { walls: '1'.repeat(18), bag: '234', brush: 4 } })
  const roof = new URLSearchParams('from=roof&near=house&dusk=1')
  expect(readStart('cove-map', k => roof.get(k) ?? '', null)).toMatchObject({ from: 'roof', dusk: true })
  expect(readStart('cove-map', () => 'missing', null).from).toBeUndefined()
  expect(readStart('cove', k => roof.get(k) ?? '', null).from).toBeUndefined()
  expect(EMPTY.walls).toBe(WALLS)
})

test('the cove keeps a painted bike and porch alongside the original walls and supplies', () => {
  const visit = { ...EMPTY, walls: '3'.repeat(18), bag: '25', brush: 2 }
  const kept = { ...visit, cycle: '321', garden: '111121322' }
  expect(readStart('cove', () => '', kept).saved).toEqual(kept)
  expect(addToBag(kept, 6)).toEqual({ ...kept, bag: '256' })
  expect(clean({ ...visit, cycle: '522', garden: '011104341' })).toEqual(visit)
  const params = new URLSearchParams('at=custom&cycle=410&pin=juice')
  expect(readStart('cove-bikes', k => params.get(k) ?? '', kept)).toMatchObject({
    at: 'custom', pin: 'juice', saved: { ...kept, cycle: '410' },
  })
})

// As on the Thailand maps, keep the iPad touch surface and shade fewer pixels in software.
const query = process.env.CI ? '?dpr=0.25&aa=fxaa' : ''

test('the bell and footprints work while another finger steers', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Uses Chromium touch input for two simultaneous fingers')
  test.slow()
  await page.goto('./' + query + '#/world/thailand/hub/cove-bike')
  await page.getByRole('button', { name: /let's play/i }).click()
  const bike = () => page.evaluate(() => window.__thaiCoveQA?.().bike as { mode: string; bell: number })
  await expect.poll(bike, { timeout: 20000 }).toMatchObject({ mode: 'on', bell: -1 })
  const touch = await page.context().newCDPSession(page)
  const { width, height } = page.viewportSize()!
  const steer = { id: 1, x: width * 0.15, y: height * 0.6 }
  const press = async (name: string) => {
    const button = page.getByRole('button', { name, exact: true })
    await button.tap({ trial: true })
    const b = (await button.boundingBox())!
    const other = { id: 2, x: b.x + b.width / 2, y: b.y + b.height / 2 }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [steer] })
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [steer, other] })
  }
  const release = () => touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  // A secondary finger generates no click. The bell has to answer before she lets go.
  await press('Ring the bicycle bell')
  await expect.poll(async () => (await bike()).bell).toBeGreaterThanOrEqual(0)
  await release()
  await press('Hop off')
  await release()
  await expect.poll(bike, { timeout: 15000 }).toMatchObject({ mode: 'parked' })
})

// The world fixture in check-collision-films exercises the whole shop → taxi → paint trip.
// This browser contract is the part that needs real device storage and a fresh page.
test('paint, porch repairs and bike choices survive a fresh visit without the links', async ({ page }) => {
  test.slow()
  const state = () => page.evaluate(() => window.__thaiCoveQA?.())
  const open = async (section: string, params = '') => {
    await page.goto('about:blank')
    await page.goto('./' + query + '#/world/thailand/hub/' + section + params)
    await page.getByRole('button', { name: /let's play/i }).click()
    await expect.poll(state, { timeout: 20000 }).toMatchObject({ mode: 'webgl', section })
  }
  await open('cove-room', '?at=paint&bag=3&brush=3')
  await page.getByRole('button', { name: 'Right wall' }).press('Enter')
  const saved = { walls: '000000111111333333', bag: '3', brush: 3 }
  await expect.poll(state).toMatchObject({ saved, hits: [] })
  const use = (name: string) => page.getByRole('button', { name, exact: true }).press('Enter')
  await open('cove', '?at=repairs')
  expect(await state()).toMatchObject({ saved })
  await use('Hammer')
  await use('Watering can')
  const porch = { ...saved, garden: '100010000' }
  await expect.poll(state).toMatchObject({ saved: porch, hits: [] })
  await open('cove-bikes', '?at=custom')
  await use('Lavender frame')
  await use('Try another basket')
  await use('Change the decoration')
  const visit = { ...porch, cycle: '311' }
  await expect.poll(state).toMatchObject({ saved: visit, hits: [] })
  await use('Done')
  await use('Open map')
  await expect.poll(state).toMatchObject({ section: 'cove-map', set: 'bikes' })
  const map = new URL(page.url()).hash.split('?')[1]
  expect(new URLSearchParams(map).get('from')).toBe('bikes')
  await open('cove-map', '?' + map)
  await use('Close map')
  await expect.poll(state).toMatchObject({ section: 'cove-bikes', set: 'bikes', saved: visit, hits: [] })
  await open('cove')
  expect(await state()).toMatchObject({ saved: visit, hits: [] })
})
