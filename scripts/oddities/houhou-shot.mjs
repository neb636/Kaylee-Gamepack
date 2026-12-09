// One-off: screenshot Hou Hou in the character lab from a few angles.
//   npm run build && node scripts/oddities/houhou-shot.mjs
import { chromium } from 'playwright'
import { openApp, serve } from '../qa-lib.mjs'

const views = [
  ['front', '#/world/characters/houhou'],
  ['angle', '#/world/characters/houhou?yaw=35'],
  ['side', '#/world/characters/houhou?yaw=80'],
  ['back', '#/world/characters/houhou?yaw=160'],
  ['yeye', '#/world/characters/yeye'],
]

const { base, stop } = await serve(4181)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 2 })
page.on('pageerror', (e) => console.log('PAGEERROR', e.message))
for (const [name, hash] of views) {
  await page.goto(`${base}${hash}`)
  await openApp(page, base)
  await page.goto(`${base}${hash}`)
  await page.waitForTimeout(3500)
  await page.screenshot({ path: `qa-output/houhou-${name}.png` })
  console.log('shot', name)
}
await browser.close()
await stop()
