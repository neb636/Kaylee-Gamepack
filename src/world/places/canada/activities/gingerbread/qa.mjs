// Film with scripts/reel.mjs christmas gingerbread-santa. Use the real tray and the
// house's bounds so the same gestures work on a phone or an upright iPad.
import assert from 'node:assert/strict'

const route = '#/world/canada/gingerbread/'
const tray = (page, index) => page.locator('.gb-tray button').nth(index)
const button = (page, name) => page.getByRole('button', { name, exact: true })

async function section(page, id) {
  await page.waitForFunction(
    ([hash, id]) => location.hash.split('?')[0] === hash && window.__kayleeSection?.id === id,
    [route + id, id],
    { timeout: 4000 },
  )
}

async function setup(page, base) {
  await page.goto(base + route + 'decorate')
  await tray(page, 4).waitFor({ timeout: 20000 })
  await section(page, 'decorate')
  await page.waitForTimeout(750)
}

// Press the centre even if the button is pulsing. A real overlay can still
// intercept the press and fail the robot.
async function tap(page, target, rest = 350) {
  await target.waitFor({ timeout: 4000 })
  const b = await target.boundingBox()
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { delay: 90 })
  await page.waitForTimeout(rest)
}

async function decorate(page) {
  const house = await page.locator('.gb-house').boundingBox()
  const move = (x, y, steps = 1) => page.mouse.move(house.x + x * house.width, house.y + y * house.height, { steps })
  // Two peppermint buttons, one on either side of the gable.
  for (const x of [0.31, 0.69]) {
    const mint = await tray(page, 0).boundingBox()
    await page.mouse.move(mint.x + mint.width / 2, mint.y + mint.height / 2)
    await page.mouse.down()
    await move(x, 0.42, 18)
    await page.waitForTimeout(130)
    await page.mouse.up()
    await page.waitForTimeout(300)
  }
  assert.equal(await page.locator('.gb-piece').count(), 2, 'Both dragged mints should stick')
  await tap(page, tray(page, 1))
  await tap(page, tray(page, 2))
  await tap(page, tray(page, 3))
  await tap(page, tray(page, 4))
  assert.equal(new URLSearchParams(new URL(page.url()).hash.split('?')[1]).get('icing'), 'mint', 'The link follows the icing color')
  // Pipe a scalloped ribbon under the roof.
  await move(0.25, 0.51)
  await page.mouse.down()
  for (let i = 1; i <= 30; i++) await move(0.25 + i / 60, 0.51 + 0.055 * Math.abs(Math.sin(i * Math.PI / 10)))
  await page.mouse.up()
  await page.waitForTimeout(500)
}

async function dress(page) {
  await tap(page, button(page, 'Dress Santa'), 700)
  await section(page, 'dress')
  await tap(page, tray(page, 1), 550)
  await tap(page, tray(page, 4), 550)
  await tap(page, tray(page, 2), 700)
  const choice = new URLSearchParams(new URL(page.url()).hash.split('?')[1])
  assert.equal(choice.get('hat'), 'crown', 'The dress link should already include her crown')
  assert.equal(choice.get('coat'), 'pink', 'The dress link should already include the coat')
  await tap(page, button(page, 'Light up the house'))
  await section(page, 'lights')
  const outfit = new URLSearchParams(new URL(page.url()).hash.split('?')[1])
  assert.equal(outfit.get('hat'), 'crown', 'Santa should keep the crown for the reveal')
  assert.equal(outfit.get('coat'), 'pink', 'Santa should keep his pink coat for the reveal')
  await button(page, 'Decorate again').waitFor({ timeout: 5000 })
}

export const screens = [
  { name: 'gingerbread-decorate', hash: route + 'decorate', reset: true, wait: 1200 },
  { name: 'gingerbread-iced', hash: route + 'decorate', reset: true, act: decorate },
  { name: 'gingerbread-dress', hash: route + 'dress', reset: true, wait: 1200 },
  { name: 'gingerbread-lights', hash: route + 'lights', reset: true, wait: 3200 },
]

export const pacing = [{ name: 'Canada gingerbread', id: 'gingerbread', hash: route + 'decorate', reset: true, next: 'lights' }]

export const motion = [
  {
    name: 'gingerbread-santa',
    seconds: 14,
    setup,
    act: async (page) => {
      await decorate(page)
      await dress(page)
    },
  },
  {
    name: 'gingerbread-taps',
    seconds: 11,
    setup,
    act: async (page) => {
      await tap(page, tray(page, 0))
      assert.equal(await page.locator('.gb-piece').count(), 1, 'A tap should place a mint')
      await tap(page, button(page, 'Undo'))
      assert.equal(await page.locator('.gb-piece').count(), 0, 'Undo should take it off')
      await tap(page, tray(page, 2))
      await tap(page, tray(page, 1))
      await dress(page)
      await page.waitForTimeout(1500)
      await tap(page, button(page, 'Decorate again'))
      await section(page, 'decorate')
      await tray(page, 4).waitFor({ timeout: 4000 })
    },
  },
]
