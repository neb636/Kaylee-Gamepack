// The farmyard's QA scenarios (Yard.tsx: the toss, the wok, the hiding), spread into qa.mjs. Node runs this, not Vite.
// Hooks: [data-yard-step] on the stage (intro, toss, sneeze, catch, swirl, press, hide, visit, done), [data-tray],
// [data-wok], [data-hide="basket|wok|bao"], [data-nainai] (away, walk, stand, sat).

export const screens = [
  { name: 'tea-toss', hash: '#/world/china/tea/toss', reset: true, wait: 5200 },
  { name: 'tea-roast', hash: '#/world/china/tea/roast', reset: true, wait: 4500 },
  { name: 'tea-hide', hash: '#/world/china/tea/hide', reset: true, wait: 8500 },
]

const mid = (b, fy = 0.5) => [b.x + b.width / 2, b.y + b.height * fy]
const box = (page, sel) => page.locator(sel).first().boundingBox({ timeout: 1500 }).catch(() => null)
const open = (section, ms) => async (page, base) => {
  await page.goto(`${base}#/world/china/tea/${section}`)
  await page.waitForTimeout(ms)
}
const step = (page) => page.locator('[data-yard-step]').first().getAttribute('data-yard-step', { timeout: 1500 }).catch(() => null)
/** Waits (up to `ms`) for the round to reach one of `steps`. */
async function until(page, steps, ms = 12000) {
  for (let t = 0; t < ms; t += 150) {
    if (steps.includes(await step(page))) return true
    await page.waitForTimeout(150)
  }
  return false
}
/** Flicks the tray up: `rise` of the screen's height in `steps` moves. */
async function flick(page, rise = 0.2, steps = 5) {
  const tray = await box(page, '[data-tray]')
  if (!tray) return
  const [x, y] = mid(tray)
  const h = page.viewportSize().height
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.waitForTimeout(120)
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(x, y - (h * rise * i) / steps)
    await page.waitForTimeout(16)
  }
  await page.mouse.up()
}

export const motion = [
  {
    name: 'tea-toss',
    seconds: 24,
    setup: open('toss', 600),
    act: async (page) => {
      await until(page, ['toss'])
      await page.waitForTimeout(600)
      // A small tap toss, then two real flicks: the leaves fly higher and land wider.
      const tray = await box(page, '[data-tray]')
      if (tray) await page.mouse.click(...mid(tray))
      await page.waitForTimeout(1500)
      await flick(page, 0.1, 8)
      await page.waitForTimeout(2000)
      if ((await step(page)) === 'toss') await flick(page, 0.22, 4)
      // The sneeze: slide the tray under the floating leaves.
      await until(page, ['catch'], 8000)
      const t = await box(page, '[data-tray]')
      if (!t) return
      const w = page.viewportSize().width
      const [x0, y] = mid(t)
      await page.mouse.move(x0, y)
      await page.mouse.down()
      for (let i = 0; i < 70 && (await step(page)) === 'catch'; i++) {
        await page.mouse.move(x0 - w * 0.06 + Math.sin(i / 5) * w * 0.14, y, { steps: 3 })
        await page.waitForTimeout(90)
      }
      await page.mouse.up()
      await page.waitForTimeout(2500)
    },
  },
  {
    name: 'tea-roast',
    seconds: 30,
    setup: open('roast', 600),
    act: async (page) => {
      await until(page, ['swirl'])
      const wok = await box(page, '[data-wok]')
      if (!wok) return
      const [cx, cy] = mid(wok, 0.55)
      const at = (a, k = 1) => [cx + Math.cos(a) * wok.width * 0.3 * k, cy + Math.sin(a) * wok.height * 0.22 * k]
      await page.mouse.move(cx, cy)
      await page.mouse.down()
      // Slow swirls, a rest ("Hot hot hot!"), then a wild one that flings leaves out.
      for (let i = 0; i < 90; i++) {
        await page.mouse.move(...at(i / 7))
        await page.waitForTimeout(28)
      }
      await page.waitForTimeout(1700)
      for (let i = 0; i < 40; i++) {
        await page.mouse.move(...at(i * 1.3, 1.1))
        await page.waitForTimeout(16)
      }
      for (let i = 0; i < 900 && (await step(page)) === 'swirl'; i++) {
        await page.mouse.move(...at(i / 6))
        await page.waitForTimeout(24)
      }
      await page.mouse.up()
      // Press and hold: the leaves squish flat.
      await until(page, ['press'], 3000)
      await page.waitForTimeout(700)
      await page.mouse.move(cx, cy)
      await page.mouse.down()
      await page.waitForTimeout(1700)
      await page.mouse.up()
      await page.waitForTimeout(2500)
    },
  },
  {
    name: 'tea-hide',
    seconds: 26,
    setup: open('hide', 600),
    act: async (page) => {
      await until(page, ['hide'], 15000)
      await page.waitForTimeout(700)
      for (const what of ['basket', 'bao', 'wok']) {
        const b = await box(page, `[data-hide="${what}"]`)
        if (b) await page.mouse.click(...mid(b))
        await page.waitForTimeout(1100)
      }
      // A poke at the hidden basket while Nai Nai walks in: it only wobbles.
      const b = await box(page, '[data-hide="basket"]')
      if (b) await page.mouse.click(...mid(b))
      await page.locator('[data-nainai="sat"]').first().waitFor({ timeout: 20000 }).catch(() => null)
      await page.waitForTimeout(1500)
    },
  },
]
