// The tea party's QA scenarios (imported by qa.mjs). Node runs this, not Vite.
// The robot pours the way she does: press the pot and keep holding; let go when the glass or cup has tea in it.
export const screens = [
  { name: 'tea-pour', hash: '#/world/china/tea/pour', reset: true, wait: 3500 },
  { name: 'tea-party', hash: '#/world/china/tea/party', reset: true, wait: 2500 },
]

const open = (section, ms) => async (page, base) => {
  await page.goto(`${base}#/world/china/tea/${section}`)
  await page.waitForTimeout(ms)
}
const mid = (b, fy = 0.5) => [b.x + b.width / 2, b.y + b.height * fy]
const box = (page, sel) => page.locator(sel).first().boundingBox({ timeout: 1500 }).catch(() => null)
const step = (page) => page.locator('[data-party-step]').first().getAttribute('data-party-step', { timeout: 1500 }).catch(() => null)
const cup = (page) => page.locator('[data-party-step]').first().getAttribute('data-party-cup', { timeout: 1500 }).catch(() => null)
/** Waits (up to `max` ms) until the party is at one of `steps`. */
async function until(page, steps, max = 20000) {
  for (let t = 0; t < max; t += 250) {
    if (steps.includes(await step(page))) return true
    await page.waitForTimeout(250)
  }
  return false
}
/** Presses the pot, carries it over `sel` if given, and holds for `ms` (or until the step changes). */
async function pour(page, ms, sel) {
  const pot = await box(page, '[data-pot]')
  if (!pot) return
  const was = await step(page)
  const [x, y] = mid(pot)
  await page.mouse.move(x, y)
  await page.mouse.down()
  if (sel) {
    const to = await box(page, sel)
    if (to) {
      // The spout is on the pot's left, so the pot hangs to the right of the cup.
      const tx = to.x + to.width / 2 + pot.width * 0.55
      for (let i = 1; i <= 10; i++) {
        await page.mouse.move(x + ((tx - x) * i) / 10, y - 20)
        await page.waitForTimeout(30)
      }
    }
  }
  for (let t = 0; t < ms; t += 200) {
    await page.waitForTimeout(200)
    if ((await step(page)) !== was) break
  }
  await page.mouse.up()
}
/** Waits until a friend has asked and the pot can be picked up again (cup `n` is out). */
async function cupOut(page, n, max = 14000) {
  for (let t = 0; t < max; t += 250) {
    if ((await cup(page)) === String(n) && (await box(page, `[data-vessel="c${n}"]`))) break
    await page.waitForTimeout(250)
  }
  await page.waitForTimeout(2600)
}
async function tapOn(page, sel, fy = 0.5) {
  const b = await box(page, sel)
  if (b) await page.mouse.click(...mid(b, fy))
}

export const motion = [
  {
    name: 'tea-pour',
    seconds: 62,
    setup: open('pour', 4200),
    act: async (page) => {
      // A short pour first (letting go stops it), then the rest; tap the glass and the scenery while the leaves dance.
      await pour(page, 1200)
      await page.waitForTimeout(700)
      await tapOn(page, '[data-vessel="glass"]')
      await page.waitForTimeout(500)
      await pour(page, 6000)
      await page.waitForTimeout(1500)
      await tapOn(page, '[data-vessel="glass"]')
      await page.waitForTimeout(900)
      await tapOn(page, '[data-vessel="glass"]')
      await page.waitForTimeout(700)
      await tapOn(page, '[data-poke="lantern"]', 0.6)
      await page.waitForTimeout(700)
      await tapOn(page, '[data-poke="branch"]', 0.4)
      await until(page, ['cups'], 22000)
      // Hou Hou's sliding cup; Bao Bao's mug, poured until it runs over (Hou Hou slurps); Po Po's, a blink.
      await cupOut(page, 0)
      await pour(page, 1500, '[data-vessel="c0"]')
      await cupOut(page, 1)
      await pour(page, 5200, '[data-vessel="c1"]')
      await cupOut(page, 2, 20000)
      await pour(page, 500, '[data-vessel="c2"]')
      await until(page, ['last'], 12000)
      await page.waitForTimeout(800)
    },
  },
  {
    name: 'tea-party',
    seconds: 40,
    setup: open('party', 3000),
    act: async (page) => {
      await tapOn(page, '[data-vessel="c3"]')
      await page.waitForTimeout(900)
      await pour(page, 1500, '[data-vessel="c3"]')
      await until(page, ['tap'], 30000)
      await page.waitForTimeout(1200)
      await tapOn(page, '[data-tea-table]')
      await page.waitForTimeout(600)
      await tapOn(page, '[data-tea-table]')
      await page.waitForTimeout(9000)
    },
  },
]
