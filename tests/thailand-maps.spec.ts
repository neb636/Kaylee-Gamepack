import { expect, test, type Page } from '@playwright/test'

// Thailand's floating 3D maps (the Thailand map, the Bangkok map, the Krabi map, the Nan map): every one turns like the
// Thailand map (a drag swings the board round, trip/sky.ts boardShot) and zooms in with a scroll (a Mac trackpad), no rock on the Krabi map stands half on the
// beach, and on the Bangkok map nothing stands in the river, no pin's tap target covers a toy, and a tap on a pin
// opens its place.
// Read-only state comes from each map's QA hook (no jump hooks: tests open section links).

type MapQA = { mode?: string; yaw?: number; stranded?: string[]; held?: boolean; car?: [number, number]; wet?: string[]; covered?: string[]; towers?: [number, number]; arrived?: string | null; poked?: string[] }

const MAPS = [
  { name: 'the Thailand map', link: 'hub/map', key: '__thaiMapQA' },
  { name: 'the Bangkok map', link: 'hub/bangkok', key: '__thaiBangkokQA' },
  { name: 'the Krabi map', link: 'boat-trip/map', key: '__thaiBoatQA' },
  { name: 'the Nan map', link: 'nan-trip/map', key: '__thaiNanQA' },
] as const

// CI draws these four maps in software. Keep the full viewport and all the touch targets, but shade
// fewer pixels so the camera can finish its move. Visual comparisons use the full resolution.
const query = process.env.CI ? '?dpr=0.5' : ''
test.beforeEach(() => test.slow())

const qa = (page: Page, key: string) => page.evaluate((k) => (window as unknown as Record<string, () => MapQA | undefined>)[k]?.(), key)

async function open(page: Page, link: string, key: string) {
  await page.goto('about:blank')
  await page.goto(`./${query}#/world/thailand/${link}`)
  await page.getByRole('button', { name: /let's play/i }).click()
  await expect.poll(async () => (await qa(page, key))?.mode, { timeout: 20_000 }).toBe('webgl')
  // (The entrance settles first: its camera moves on its own.)
  await page.waitForTimeout(4500)
}

/** A slow drag across the open sky at the side of the board (clear of the pins). */
async function drag(page: Page, dx: number) {
  const { width, height } = page.viewportSize()!
  const x = width * 0.88
  const y = height * 0.3
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) await page.mouse.move(x + (dx * i) / 8, y)
  await page.mouse.up()
}

for (const map of MAPS) {
  test(`${map.name} turns with a drag`, async ({ page }) => {
    await open(page, map.link, map.key)
    const before = (await qa(page, map.key))!.yaw!
    await drag(page, -220)
    await expect.poll(async () => Math.abs((await qa(page, map.key))!.yaw! - before), { timeout: 15_000 }).toBeGreaterThan(20)
  })
}

for (const map of MAPS) {
  test(`${map.name} zooms in with a scroll`, async ({ page }) => {
    await open(page, map.link, map.key)
    const far = () => page.evaluate(() => (window as unknown as { __kaylee3d?: { camera: { position: { y: number } } } }).__kaylee3d?.camera.position.y ?? 0)
    const before = await far()
    const { width, height } = page.viewportSize()!
    await page.mouse.move(width / 2, height / 2)
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0, -120)
    await expect.poll(far, { timeout: 15_000 }).toBeLessThan(before * 0.85)
  })
}

test('no rock on the Krabi map stands half on the beach', async ({ page }) => {
  await open(page, 'boat-trip/map', '__thaiBoatQA')
  expect((await qa(page, '__thaiBoatQA'))!.stranded).toEqual([])
})

test('the Bangkok map: nothing stands in the river, no pin covers a toy, and the skyline is up', async ({ page }) => {
  await open(page, 'hub/bangkok', '__thaiBangkokQA')
  const q = (await qa(page, '__thaiBangkokQA'))!
  expect(q.wet).toEqual([])
  expect(q.covered).toEqual([])
  // (A tower that would stand on a place, a toy or the water is left out: most of them stand.)
  expect(q.towers![0]).toBeGreaterThan(q.towers![1] * 0.6)
})

test('the Bangkok map: a poke answers, and a tap on a pin opens its place', async ({ page }) => {
  await open(page, 'hub/bangkok', '__thaiBangkokQA')
  await page.locator('[data-anchor="spot:asiatique"]').click({ force: true })
  await expect.poll(async () => (await qa(page, '__thaiBangkokQA'))?.poked ?? []).toContain('spot:asiatique')
  await page.locator('[data-anchor="pin:house"]').click({ force: true })
  // Check that the pin answered separately from waiting for the camera to dive into the house.
  expect((await qa(page, '__thaiBangkokQA'))?.arrived).toBe('house')
  await expect(page).toHaveURL(/#\/world\/thailand\/hub\/(arrive|street)/, { timeout: 20_000 })
})

test("a drag on the Nan map's car drives it instead of turning the board", async ({ page }) => {
  await open(page, 'nan-trip/map', '__thaiNanQA')
  const start = (await qa(page, '__thaiNanQA'))!
  const [x, y] = start.car!
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let i = 1; i <= 16; i++) {
    await page.mouse.move(x + 7 * i, y - 3 * i)
    await page.waitForTimeout(30)
  }
  const mid = (await qa(page, '__thaiNanQA'))!
  await page.mouse.up()
  expect(mid.held).toBe(true)
  expect(mid.yaw).toBe(start.yaw)
})
