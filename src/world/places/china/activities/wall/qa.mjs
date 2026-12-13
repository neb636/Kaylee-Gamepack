// The Great Wall's QA scenarios (scripts/qa-screens.mjs, qa-pacing.mjs and qa-motion.mjs pick them up next to China's
// own qa.mjs): each section's screen, the auto-played run, and the moves (swipes, the arrow keys, the kung fu, a bonk,
// a tower).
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
  // Sparkle's one line as he sets off, then every touch steers him. (The bare link opens with the way-in film, which
  // runs past "talk short" on purpose and holds ⏭ to skip; the film runs below watch it.)
  // Keep the hash stable when the game records its seed, so the pacing watcher sees the canvas.
  { name: 'china great wall', id: 'wall', hash: '#/world/china/wall/leg1?seed=4', reset: true },
]

/** Waits until a film has played to its end (or was skipped). */
const filmDone = (id) => (page) =>
  page.waitForFunction((f) => { const q = window.__chinaWallQA?.(); return q?.films.done.includes(f) || q?.films.skipped.includes(f) }, id, { timeout: 180000 })

/** Holds ⏭ until the film skips. */
async function holdSkip(page) {
  const b = await page.getByRole('button', { name: 'Hold to skip the story' }).boundingBox()
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
  await page.mouse.down()
  await page.waitForTimeout(900)
  await page.mouse.up()
}

/** Tap the actual projected pad. The second route picks the next landing before touching down. */
async function chain(page, early) {
  const targets = early ? [['K', 1, 0, 18], ['T', 0, 1, 15], ['K', 1, 2, 15]] : [['K', 1, 0, 7.4], ['T', 2, 2, 7.4], ['K', 1, 3, 7.4]]
  for (const target of targets) {
    const at = await page.waitForFunction(([kind, lane, count, reach]) => {
      const q = window.__chinaWallQA()
      return q.kungFu.chain === count && q.ahead.find((o) => o.kind === kind && o.lane === lane && o.ds > 3 && o.ds < reach)?.at
    }, target, { timeout: 12000 })
    const { x, y } = await at.jsonValue()
    await page.mouse.click(x, y)
  }
  await page.waitForFunction(() => window.__chinaWallQA().kungFu.best >= 5, null, { timeout: 7000 })
  const q = await page.evaluate(() => window.__chinaWallQA())
  if (q.kungFu.chopped !== 2 || q.counts.bounces !== 3 || q.hits.bonks || q.hits.stumbles) throw new Error('Expected two clean chops and three springs')
  await page.waitForTimeout(900)
}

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
  // Double tap: a jump, then a second one in the air that goes higher with a flip; then once more, tapped late.
  {
    name: 'wall-double-jump',
    seconds: 6,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7`)
      await running(page)
    },
    act: async (page) => {
      await page.waitForTimeout(600)
      for (const gap of [180, 380]) {
        await page.mouse.click(vp.width / 2, vp.height * 0.6)
        await page.waitForTimeout(gap)
        await page.mouse.click(vp.width / 2, vp.height * 0.6)
        await page.waitForTimeout(1600)
      }
      const c = await page.evaluate(() => window.__chinaWallQA().counts)
      if (c.doubles < 2) throw new Error(`expected two double jumps, got ${c.doubles}`)
    },
  },
  // Kung fu. A swipe at the side wall from the outer lane: he kicks off the parapet and cartwheels back.
  {
    name: 'wall-kick',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7`)
      await running(page)
    },
    act: async (page) => {
      await page.waitForTimeout(500)
      await swipe(page, 'R')
      await page.waitForTimeout(450)
      await swipe(page, 'R')
      await page.waitForTimeout(1500)
      const c = await page.evaluate(() => window.__chinaWallQA().counts)
      if (c.kicks < 1) throw new Error(`expected a wall kick, got ${c.kicks}`)
    },
  },
  // The second stretch opens with a row of festival drums right across: no hands, and the first one throws him.
  {
    name: 'wall-drum-bounce',
    seconds: 7,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7&tower=1`)
      await running(page)
    },
    act: (page) => page.waitForFunction(() => window.__chinaWallQA?.().counts.bounces >= 1, null, { timeout: 30000 }).then(() => page.waitForTimeout(1800)),
  },
  // The third stretch opens with boards right across, in slow motion: a tap, and his hand comes down through them.
  {
    name: 'wall-chop',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7&tower=2`)
      await running(page)
    },
    act: async (page) => {
      await page.waitForFunction(() => { const n = window.__chinaWallQA?.().next; return n?.kind === 'K' && n.ds < 6 }, null, { timeout: 30000, polling: 30 })
      await page.mouse.click(vp.width / 2, vp.height * 0.6)
      await page.waitForFunction(() => window.__chinaWallQA().kungFu.chopped >= 1, null, { timeout: 10000 })
      await page.waitForTimeout(2000)
    },
  },
  // The sixth stretch opens with the chests, in slow motion: two taps, and he goes over with room to spare.
  {
    name: 'wall-chests',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg2?seed=7&tower=5`)
      await running(page)
    },
    act: async (page) => {
      await page.waitForFunction(() => { const n = window.__chinaWallQA?.().next; return n?.kind === 'D' && n.ds < 6.5 }, null, { timeout: 30000, polling: 30 })
      await page.mouse.click(vp.width / 2, vp.height * 0.6)
      await page.waitForTimeout(260)
      await page.mouse.click(vp.width / 2, vp.height * 0.6)
      await page.waitForTimeout(2500)
      const q = await page.evaluate(() => window.__chinaWallQA())
      if (q.counts.doubles < 1) throw new Error(`expected a second jump, got ${q.counts.doubles}`)
    },
  },
  // Chop, choose a side in midair, cut back in. Test both the direct and buffered routes.
  ...[false, true].map((early) => ({
    name: early ? 'wall-early' : 'wall-chain',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=7&tower=2`)
      await running(page)
    },
    act: (page) => chain(page, early),
  })),
  {
    name: 'wall-breeze',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/sky?lanterns=80`)
      await page.waitForFunction(() => window.__chinaWallQA?.().mode === 'sky', null, { timeout: 30000 })
    },
    act: async (page) => {
      for (let i = 0; i < 4; i++) {
        await page.mouse.click(vp.width * 0.52, vp.height * 0.46)
        await page.waitForTimeout(1030)
      }
      const sky = await page.evaluate(() => window.__chinaWallQA().sky)
      if (sky.taps !== 4 || !sky.up) throw new Error('Four gusts should send up four groups of lanterns')
    },
  },
  {
    name: 'wall-cloud',
    seconds: 6,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/leg1?seed=4`)
      await running(page)
    },
    act: async (page) => {
      await page.waitForFunction(() => window.__chinaWallQA().chase > 0, null, { timeout: 16000 })
      await page.waitForTimeout(2500)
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
  // The dragon kite: he grabs its string past tower four and flies over the wall through the lanterns.
  {
    name: 'wall-kite',
    seconds: 12,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/kite?seed=7&ease=2`)
      await running(page)
    },
    act: (page) => page.waitForFunction(() => window.__chinaWallQA?.().kite.mode === 'free', null, { timeout: 30000 }).then(() => page.waitForTimeout(1500)),
  },
  // The way-in film, watched to the end: it hands over to the run, Ye Ye's flame in his hand.
  {
    name: 'wall-film-intro',
    seconds: 80,
    setup: (page, base) => page.goto(`${base}#/world/china/wall/story`),
    act: async (page) => {
      await filmDone('intro')(page)
      await page.waitForFunction(() => ['ready', 'run'].includes(window.__chinaWallQA?.().mode), null, { timeout: 5000 })
    },
  },
  // Ye Ye's memory from its link: the shadow-puppet show (no wall, the riders, the rice, the bricks), the real wall and
  // its signal fires, then the paper screen again as the horses skid to a stop at the wall and trot home.
  {
    name: 'wall-film-riders',
    seconds: 60,
    setup: (page, base) => page.goto(`${base}#/world/china/wall/riders`),
    act: async (page) => {
      await page.waitForFunction(() => window.__chinaWallQA?.().shadow.scene === 'stop', null, { timeout: 120000 })
      await filmDone('intro')(page)
    },
  },
  // The story's ending from its link: the fires outrun the riders, the horses skid, look up the wall and trot home.
  {
    name: 'wall-film-horses',
    seconds: 12,
    setup: (page, base) => page.goto(`${base}#/world/china/wall/riders?from=race`),
    act: (page) => page.waitForFunction(() => { const s = window.__chinaWallQA?.().shadow; return s?.scene === 'stop' && s.t > 4.2 }, null, { timeout: 60000 }),
  },
  // Holding ⏭ in the middle of the memory (the shadow-puppet show): the film's finish takes the paper screen away,
  // puts everything right, and the run is ready at once.
  {
    name: 'wall-film-skip',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/story`)
      await page.waitForFunction(() => window.__chinaWallQA?.().film?.beat === 'took', null, { timeout: 90000 })
      await page.waitForTimeout(800)
    },
    act: async (page) => {
      await holdSkip(page)
      await page.waitForFunction(() => { const q = window.__chinaWallQA(); return !q.film && !q.shadow.scene && q.films.skipped.includes('intro') && ['ready', 'run'].includes(q.mode) }, null, { timeout: 5000 })
      await page.waitForTimeout(2500)
    },
  },
  // The ending: the summit film, eight taps to send all her lanterns up (fireworks every third), the party, the stamp.
  {
    name: 'wall-finale',
    seconds: 80,
    setup: (page, base) => page.goto(`${base}#/world/china/wall/summit`),
    act: async (page) => {
      await filmDone('summit')(page)
      await page.waitForFunction(() => window.__chinaWallQA?.().mode === 'sky', null, { timeout: 5000 })
      for (let k = 0; k < 8; k++) {
        await page.mouse.click(vp.width / 2, vp.height * 0.45)
        await page.waitForTimeout(900)
      }
      await page.waitForFunction(() => window.__chinaWallQA?.().sky.up > 0, null, { timeout: 5000 })
      await filmDone('party')(page)
    },
  },
]
