// The Great Wall's QA scenarios (scripts/qa-screens.mjs, qa-pacing.mjs and qa-motion.mjs pick them up next to China's
// own qa.mjs): each section's screen, the auto-played run, and the moves (swipes, the arrow keys, a bonk, a tower).
// Not part of the app: Node runs it, Vite never sees it. The game answers on window.__chinaWallQA() (world.ts `qa`).
import { vp } from '../../../../../../scripts/qa-lib.mjs'

/** Waits until the run is under way (past the ready moment). */
const running = (page) => page.waitForFunction(() => window.__chinaWallQA?.().mode === 'run', null, { timeout: 20000 })

/** A quick drag from the middle of the screen: 'L', 'R', 'U', 'D', or several without lifting ('LRL'). */
async function swipe(page, dirs) {
  const d = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }
  let x = vp.width / 2
  let y = vp.height * 0.6
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (const c of dirs)
    for (let i = 0; i < 6; i++) {
      x += d[c][0] * 12
      y += d[c][1] * 12
      await page.mouse.move(x, y)
      await page.waitForTimeout(16)
    }
  await page.mouse.up()
}

export const screens = [
  // Each run section from its link (the same obstacles every time: seed 7).
  ...['leg1', 'leg2', 'kite', 'leg3'].map((to) => ({ name: `wall-${to}`, hash: `#/world/china/wall/${to}?seed=7`, reset: true, wait: 4500 })),
]

export const pacing = [
  // Sparkle's one line as he sets off, then every touch steers him.
  { name: 'china great wall', id: 'wall', hash: '#/world/china/wall', reset: true },
]

export const motion = [
  // Zig-zagging without lifting: left, right, right, left in one drag, then a tap to jump.
  {
    name: 'wall-swipe-leg1',
    seconds: 6,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7`)
      await running(page)
    },
    act: async (page) => {
      await swipe(page, 'L')
      await page.waitForTimeout(500)
      await swipe(page, 'RRL')
      await page.waitForTimeout(700)
      await page.mouse.click(vp.width / 2, vp.height * 0.6)
      await page.waitForTimeout(1500)
    },
  },
  // Up to jump, down in the air for the fast drop into a roll, then the arrow keys.
  {
    name: 'wall-jump-roll',
    seconds: 7,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg2?seed=7`)
      await running(page)
    },
    act: async (page) => {
      await swipe(page, 'U')
      await page.waitForTimeout(250)
      await swipe(page, 'D')
      await page.waitForTimeout(1200)
      for (const k of ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']) {
        await page.keyboard.press(k)
        await page.waitForTimeout(700)
      }
    },
  },
  // No hands: he runs into things, bonks (silly, never sorry), and the wall quietly eases off.
  {
    name: 'wall-bonk',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7`)
      await running(page)
    },
    act: (page) => page.waitForTimeout(8000),
  },
  // Running into the third tower: its lantern lights and he shouts its number.
  {
    name: 'wall-tower-light',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7&tower=2&ease=2`)
      await running(page)
    },
    act: (page) => page.waitForFunction(() => window.__chinaWallQA?.().towersLit >= 3, null, { timeout: 40000 }).then(() => page.waitForTimeout(2500)),
  },
]
