// Santa's Sleigh Ride's QA scenarios (scripts/qa-screens.mjs and qa-motion.mjs pick them up). Not part of the app: Node
// runs it, Vite never sees it. Every section also gets a plain screenshot from its link.
import { vp } from '../../../../../../scripts/qa-lib.mjs'

const qa = (page) => page.evaluate(() => window.__christmasQA())
const ready = (page) => page.waitForFunction(() => window.__christmasQA?.().mode, null, { timeout: 30000 })

/** Steers the way a child would, for `ms`: a finger low in the middle, pushed toward the next present or chimney. */
async function chase(page, ms) {
  const x = vp.width / 2
  const y = vp.height * 0.72
  await page.mouse.move(x, y)
  await page.mouse.down()
  const until = Date.now() + ms
  while (Date.now() < until) {
    const s = await qa(page)
    const push = s.want == null ? 0 : Math.max(-1, Math.min(1, (s.want - s.lat) * 0.7))
    await page.mouse.move(x + push * 110, y, { steps: 3 })
    await page.waitForTimeout(200)
  }
  await page.mouse.up()
}

const run = (name, to, seconds, act) => ({
  name: `christmas-ride-${name}`,
  seconds,
  setup: async (page, base) => {
    await page.goto(`${base}#/world/christmas/ride/${to}`)
    await ready(page)
  },
  act,
})

export const motion = [
  // The core verb: presents tumble off Santa's sleigh, then stack up on her head; the first arches change her clothes.
  run('lane', 'lane', 16, (page) => chase(page, 15500)),
  // The river: the snowmen, the cookie that makes her huge, the sleigh waiting.
  run('ice', 'ice?gifts=24&wear=rh', 14, (page) => chase(page, 13500)),
  // Over the chimneys: every house lights up as its present goes down.
  run('fly', 'fly?gifts=45&wear=rhw', 14, (page) => chase(page, 13500)),
  // The payoff: five taps light the big tree, the star goes up, everyone cheers.
  run('tree', 'tree?wear=rhw', 12, async (page) => {
    for (let i = 0; i < 5; i++) {
      await page.mouse.click(vp.width / 2, vp.height * 0.35)
      await page.waitForTimeout(1300)
    }
    await page.waitForTimeout(5000)
  }),
]
