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

// The world fixture in check-collision-films exercises the whole shop → taxi → paint trip.
// This browser contract is the part that needs real device storage and a fresh page.
test('paint from a section link survives a fresh visit without the link', async ({ page }) => {
  test.slow()
  // As on the Thailand maps, keep the iPad touch surface and shade fewer pixels in software.
  const query = process.env.CI ? '?dpr=0.25&aa=fxaa' : ''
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
  await open('cove')
  expect(await state()).toMatchObject({ saved })
})
