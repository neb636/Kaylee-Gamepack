// The Trevi level's robot runs (scripts/qa-motion.mjs films them, scripts/reel.mjs cuts them into the reel). The
// robot leads the water the way a child would: a finger on the drop, pulled toward whoever is thirsty, then the goal.
// The level tells it where things are on this screen (window.__trevi, set by Lead.tsx).
const state = (page) => page.evaluate(() => window.__trevi?.())
const open = async (page, base, section) => {
  await page.goto(`${base}#/world/italy/trevi/${section}`)
  await page.waitForTimeout(1800)
}

/** Pull the water toward a point; when a rock or a house is in the way, swing the finger out to one side and round. */
async function leadTo(page, to, near = 60) {
  let last = null
  let stuck = 0
  for (let i = 0; i < 90; i++) {
    const s = await state(page)
    if (!s || s.done) return
    if (Math.hypot(s.head.x - to.x, s.head.y - to.y) < near || s.head.y > to.y + 30) return
    stuck = last && Math.hypot(s.head.x - last.x, s.head.y - last.y) < 2 ? stuck + 1 : 0
    last = s.head
    if (stuck > 2) {
      const side = to.x >= s.head.x ? 1 : -1
      await page.mouse.move(s.head.x + side * 160, s.head.y + 20, { steps: 6 })
      await page.waitForTimeout(260)
      await page.mouse.move(s.head.x + side * 170, s.head.y + 120, { steps: 6 })
      await page.waitForTimeout(200)
      stuck = 0
      continue
    }
    const d = Math.hypot(to.x - s.head.x, to.y - s.head.y)
    const k = Math.min(1, 90 / d)
    await page.mouse.move(s.head.x + (to.x - s.head.x) * k, s.head.y + (to.y - s.head.y) * k, { steps: 4 })
    await page.waitForTimeout(70)
  }
}

async function grab(page) {
  const s = await state(page)
  await page.mouse.move(s.head.x, s.head.y)
  await page.mouse.down()
  await page.waitForTimeout(150)
}

/** Down the hill or through Rome: every thirsty thing that is still below the water, top to bottom, then the goal. */
async function leadDown(page, { stops = Infinity } = {}) {
  await grab(page)
  const s = await state(page)
  const todo = s.things.filter((t) => !t.below).sort((a, b) => a.y - b.y).slice(0, stops)
  // (A thing the water has already passed below is skipped by leadTo.)
  for (const t of todo) await leadTo(page, t)
  if (stops === Infinity) await leadTo(page, s.goal, 30)
  await page.mouse.up()
}

export const motion = [
  {
    name: 'trevi-spring',
    seconds: 9,
    setup: (page, base) => open(page, base, 'spring'),
    act: async (page) => {
      // Three knocks on the rock and the spring pops open; then the first pull, to the nearest thirsty thing.
      const s = await state(page)
      for (let i = 0; i < 3; i++) {
        await page.mouse.click(s.src.x, s.src.y)
        await page.waitForTimeout(650)
      }
      await page.waitForTimeout(900)
      await leadDown(page, { stops: 1 })
      // Water can't climb: pull it back up and it wobbles.
      const now = await state(page)
      await page.mouse.move(now.head.x, now.head.y)
      await page.mouse.down()
      await page.mouse.move(now.head.x + 10, now.head.y - 220, { steps: 10 })
      await page.waitForTimeout(1200)
      await page.mouse.up()
    },
  },
  {
    name: 'trevi-hill',
    seconds: 8,
    setup: (page, base) => open(page, base, 'hill'),
    act: (page) => leadDown(page),
  },
  {
    name: 'trevi-valley',
    seconds: 14,
    setup: (page, base) => open(page, base, 'valley'),
    act: async (page) => {
      // Out over the valley: arches rise under the water. Let go over whoever is below (a waterfall), then on to Rome.
      await grab(page)
      const s = await state(page)
      for (const t of s.things.filter((x) => x.below).sort((a, b) => a.x - b.x)) {
        for (let i = 0; i < 40; i++) {
          const now = await state(page)
          if (now.head.x >= t.x - 8) break
          await page.mouse.move(Math.min(t.x, now.head.x + 60), now.head.y + 14, { steps: 4 })
          await page.waitForTimeout(70)
        }
        await page.mouse.up()
        await page.waitForTimeout(1500)
        await grab(page)
      }
      for (let i = 0; i < 40; i++) {
        const now = await state(page)
        if (now.done) break
        await page.mouse.move(now.head.x + 70, now.head.y + 14, { steps: 4 })
        await page.waitForTimeout(70)
      }
      await page.mouse.up()
    },
  },
  {
    name: 'trevi-rome',
    seconds: 14,
    setup: (page, base) => open(page, base, 'rome'),
    act: async (page) => {
      // One stream down the left for Cesare's bath, then a second from the spring for the lemons, Gino and the fountain.
      const s = await state(page)
      const by = (id) => s.things.find((t) => t.id === id)
      await grab(page)
      await leadTo(page, by('tub'))
      await page.mouse.up()
      await page.waitForTimeout(700)
      await page.mouse.move(s.src.x, s.src.y)
      await page.mouse.down()
      await page.waitForTimeout(150)
      await leadTo(page, by('lemons'))
      await leadTo(page, by('bath'))
      await leadTo(page, s.goal, 30)
      await page.mouse.up()
    },
  },
  {
    name: 'trevi-fountain',
    seconds: 13,
    setup: (page, base) => open(page, base, 'fountain'),
    act: async (page) => {
      // The water arrives; then coins: pick one off the pile and let it go over the basin. A poke at a jet squirts Lupa.
      const { width: w, height: h } = page.viewportSize()
      await page.waitForTimeout(2600)
      const tall = h > w
      const pile = { x: w / 2, y: h - (tall ? 120 : 84) * (Math.min(w, h) / 1000) }
      for (const x of [0.36, 0.62]) {
        await page.mouse.move(pile.x, pile.y)
        await page.mouse.down()
        await page.mouse.move(w * x, h * 0.5, { steps: 14 })
        await page.mouse.up()
        await page.waitForTimeout(1300)
      }
    },
  },
]
