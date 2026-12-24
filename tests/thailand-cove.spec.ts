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
  expect(EMPTY.walls).toBe(WALLS)
})

test('the shopping bag goes home by taxi and the wall survives a fresh visit', async ({ page }) => {
  test.slow()
  // Like the Thailand maps, keep every touch at full iPad size. Only the software renderer in CI
  // draws fewer pixels as the camera moves through the shop, the whole coastline and the house.
  const query = process.env.CI ? '?dpr=0.25&aa=fxaa' : ''
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const state = () => page.evaluate(() => window.__thaiCoveQA?.())
  const open = async (section: string) => {
    await page.goto('about:blank')
    await page.goto('./' + query + '#/world/thailand/hub/' + section)
    await page.getByRole('button', { name: /let's play/i }).click()
    await expect.poll(state, { timeout: 20000 }).toMatchObject({ mode: 'webgl', section })
  }
  await open('cove-shop')
  await button('Take Lilac').tap()
  await expect.poll(state, { timeout: 15000 }).toMatchObject({ carrying: 3 })
  await button('Open map').tap()
  await button('Beach house').tap()
  await button('Call a taxi').tap()
  await button('Skip ride').tap()
  await expect.poll(state).toMatchObject({ near: 'home', pin: 'home', carrying: 3, set: 'outside' })
  await button('Beach house door').tap()
  await expect.poll(state, { timeout: 20000 }).toMatchObject({ set: 'room', carrying: 0 })
  await button('Paint the walls').tap()
  await expect.poll(state, { timeout: 15000 }).toMatchObject({ at: 'paint' })
  await button('Right wall').tap()
  const saved = { walls: '000000111111333333', bag: '3', brush: 3 }
  await expect.poll(state).toMatchObject({ saved, hits: [] })
  await open('cove')
  expect(await state()).toMatchObject({ saved })
})
