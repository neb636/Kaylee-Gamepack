// China's QA scenarios, picked up by scripts/qa-screens.mjs (screens), qa-pacing.mjs (pacing) and
// qa-motion.mjs (motion). A new activity can keep its own next to its sections.ts (activities/<id>/qa.mjs);
// sections no screen reaches get a plain screenshot anyway. Not part of the app: Node runs it, Vite never sees it.
import { skip } from '../../../../scripts/qa-lib.mjs'

/** Screenshots (scripts/qa-screens.mjs): how to get to each screen from a fresh start. */
export const screens = [
  { name: 'china-intro', hash: '#/world/china', reset: true, wait: 300 },
  { name: 'china-hub', hash: '#/world/china', act: skip },
  // China: open the exact section instead of replaying earlier rounds.
  { name: 'dumplings-arrive', hash: '#/world/china/dumplings/arrive', reset: true, wait: 400 },
  { name: 'dumplings-oldtown', hash: '#/world/china/dumplings/walk', reset: true },
  { name: 'dumplings-kitchen', hash: '#/world/china/dumplings/k1', reset: true, wait: 2200 },
  { name: 'dumplings-kitchen3', hash: '#/world/china/dumplings/k3?at=make&baskets=baobao:pink-green-yellow', reset: true, wait: 1500 },
  { name: 'dumplings-dining2', hash: '#/world/china/dumplings/d2', reset: true, wait: 1500 },
  { name: 'dumplings-steam', hash: '#/world/china/dumplings/k1?at=cook', reset: true, wait: 1500 },
  { name: 'dumplings-dining1', hash: '#/world/china/dumplings/d1', reset: true, wait: 1500 },
  { name: 'dumplings-break', hash: '#/world/china/dumplings/break1', reset: true, wait: 1500 },
  { name: 'dumplings-payoff', hash: '#/world/china/dumplings/payoff', reset: true, wait: 5000 },
  { name: 'bamboo-story', hash: '#/world/china/bamboo/story', reset: true, wait: 400 },
  { name: 'bamboo-round1', hash: '#/world/china/bamboo/r1', reset: true },
  {
    name: 'bamboo-grown',
    hash: '#/world/china/bamboo/r1',
    reset: true,
    act: async (p) => {
      await p.getByRole('button', { name: 'bamboo shoot' }).click({ force: true }).catch(() => {})
      await p.waitForTimeout(900)
      await p.getByRole('button', { name: 'bamboo shoot' }).click({ force: true }).catch(() => {})
      await p.waitForTimeout(900)
    },
  },
  { name: 'bamboo-munch', hash: '#/world/china/bamboo/break1', reset: true, wait: 750 },
  { name: 'bamboo-tallest', hash: '#/world/china/bamboo/r3a', reset: true },
  {
    // The scenery answers a poke: the frog hops, the river ripples, the tall bamboo sways.
    name: 'bamboo-pokes',
    hash: '#/world/china/bamboo/r1',
    reset: true,
    act: async (p) => {
      for (const what of ['grove', 'frog']) await p.locator(`[data-poke="${what}"]`).first().click({ timeout: 2000 }).catch(() => {})
      await p.waitForTimeout(250)
    },
  },
  { name: 'bamboo-leaves', hash: '#/world/china/bamboo/payoff', reset: true, wait: 9000 },
  { name: 'wall-story', hash: '#/world/china/wall/story', reset: true, wait: 400 },
  { name: 'wall-gap1', hash: '#/world/china/wall/brick', reset: true },
  {
    name: 'wall-gap1-wrong',
    hash: '#/world/china/wall/brick',
    reset: true,
    act: async (p) => {
      await p.waitForTimeout(1500)
      await p.getByRole('button', { name: 'gold brick' }).click({ force: true }).catch(() => {})
      await p.waitForTimeout(700)
    },
  },
  { name: 'hotpot-story', hash: '#/world/china/hotpot/story', reset: true, wait: 400 },
  { name: 'hotpot-city', hash: '#/world/china/hotpot/city', reset: true, wait: 1800 },
  { name: 'hotpot-door', hash: '#/world/china/hotpot/door', reset: true, wait: 1800 },
  { name: 'hotpot-fire', hash: '#/world/china/hotpot/fire', reset: true, wait: 1800 },
  { name: 'hotpot-soup', hash: '#/world/china/hotpot/soup', reset: true, wait: 1800 },
  {
    // The first plates, with noodles and tofu in the soup (one of them cooked) and the three wishes up.
    name: 'hotpot-r1',
    hash: '#/world/china/hotpot/r1',
    reset: true,
    act: async (p) => {
      await p.waitForTimeout(2500)
      for (const food of ['noodles', 'tofu', 'corn']) await p.getByRole('button', { name: food, exact: true }).click({ force: true }).catch(() => {})
      await p.waitForTimeout(3000)
    },
  },
  { name: 'hotpot-r2', hash: '#/world/china/hotpot/r2', reset: true, wait: 2800 },
  { name: 'hotpot-r3', hash: '#/world/china/hotpot/r3', reset: true, wait: 2800 },
  { name: 'hotpot-finale', hash: '#/world/china/hotpot/finale', reset: true, wait: 3200 },
  { name: 'ice-story', hash: '#/world/china/ice/story', reset: true, wait: 400 },
  { name: 'ice-build', hash: '#/world/china/ice/build', reset: true, wait: 1800 },
  { name: 'ice-tops', hash: '#/world/china/ice/tops', reset: true, wait: 1800 },
  { name: 'ice-door', hash: '#/world/china/ice/door', reset: true, wait: 1800 },
  {
    // Night, with a few blocks lit and the green check showing.
    name: 'ice-night',
    hash: '#/world/china/ice/night',
    reset: true,
    act: async (p) => {
      await p.waitForTimeout(1500)
      const blocks = p.getByRole('button', { name: /in the castle$/ })
      for (const i of [1, 4, 6, 8, 8]) await blocks.nth(i).click({ force: true }).catch(() => {})
      await p.waitForTimeout(1200)
    },
  },
  { name: 'ice-party', hash: '#/world/china/ice/party', reset: true, wait: 3200 },
  { name: 'china-parade', hash: '#/world/china/party/drive?stamps=all', stampAll: 'china', wait: 2500 },
  { name: 'china-hub-done', hash: '#/world/china', stampAll: 'china', act: skip },
]

/** Auto-played runs (scripts/qa-pacing.mjs): talk before the first touch, talk per touch, the play strip. */
export const pacing = [
  { name: 'china intro + map', id: 'china', hash: '#/world/china', reset: true, play: false },
  { name: 'china dumpling house', id: 'dumplings', hash: '#/world/china/dumplings', reset: true },
  { name: 'china great wall', id: 'wall', hash: '#/world/china/wall', reset: true },
  { name: 'china bamboo forest', id: 'bamboo', hash: '#/world/china/bamboo', reset: true },
  { name: 'china hotpot night', id: 'hotpot', hash: '#/world/china/hotpot', reset: true },
  { name: 'china ice castle', id: 'ice', hash: '#/world/china/ice', reset: true },
  { name: 'china dragon parade (finale)', id: 'parade', hash: '#/world/china/party', stampAll: 'china' },
]

/** Drags whatever `from` finds to a point, in an arc, the way a finger does. */
async function hotpotDrag(page, from, toX, toY) {
  const b = await from.first().boundingBox()
  if (!b) return
  const x = b.x + b.width / 2
  const y = b.y + b.height * 0.55
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let i = 1; i <= 14; i++) {
    await page.mouse.move(x + ((toX - x) * i) / 14, y + ((toY - y) * i) / 14 - Math.sin((i / 14) * Math.PI) * 40)
    await page.waitForTimeout(28)
  }
  await page.waitForTimeout(200)
  await page.mouse.up()
  await page.waitForTimeout(700)
}

/** Filmed moments (scripts/qa-motion.mjs): the core verbs, driven the way a child would. */
export const motion = [
  {
    // The Dumpling House: the walk through the old town (the zig-zag bridge, then the door and Chef Fu).
    name: 'dumplings-oldtown',
    seconds: 11,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/dumplings/walk`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      await page.waitForTimeout(1200)
      await page.getByRole('button', { name: 'zig-zag bridge' }).click({ force: true })
      await page.waitForTimeout(4200)
      await page.getByRole('button', { name: 'dumpling house door' }).click({ force: true })
    },
  },
  {
    // Chef Fu's kitchen: push the dough, stretch it into a snake, chop it, roll one flat.
    name: 'dumplings-kitchen',
    seconds: 16,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/dumplings/k1`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      const tap = async (name, n, gap) => {
        for (let i = 0; i < n; i++) {
          await page.getByRole('button', { name, exact: true }).first().click({ force: true }).catch(() => {})
          await page.waitForTimeout(gap)
        }
      }
      await tap('dough', 3, 750)
      await page.waitForTimeout(900)
      // the snake: one long drag
      const d = await page.getByRole('button', { name: 'dough', exact: true }).first().boundingBox()
      if (d) {
        const [x, y] = [d.x + d.width / 2, d.y + d.height / 2]
        await page.mouse.move(x, y)
        await page.mouse.down()
        for (let i = 1; i <= 18; i++) {
          await page.mouse.move(x + i * 22, y)
          await page.waitForTimeout(30)
        }
        await page.mouse.up()
      }
      await page.waitForTimeout(900)
      await tap('dough snake', 3, 650)
      await page.waitForTimeout(2400)
      await tap('rolling pin', 4, 800)
    },
  },
  {
    // Steaming: light the stove, pop the steam puffs, lift the lid.
    name: 'dumplings-steam',
    seconds: 14,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/dumplings/k1?at=cook`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      await page.waitForTimeout(800)
      await page.getByRole('button', { name: 'Stove knob' }).click({ force: true })
      for (let i = 0; i < 7; i++) {
        await page.waitForTimeout(950)
        await page.getByRole('button', { name: 'steam puff' }).first().click({ force: true, timeout: 800 }).catch(() => {})
      }
      await page.waitForTimeout(700)
      await page.getByRole('button', { name: 'steamer lid' }).click({ force: true }).catch(() => {})
    },
  },
  {
    // The dining room: carry both baskets to their tables, then the thank-you tap for the tea.
    name: 'dumplings-dining',
    seconds: 14,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/dumplings/d2`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      const carry = async (seat) => {
        const from = await page.getByLabel('steamer basket').first().boundingBox({ timeout: 3000 }).catch(() => null)
        const to = await page.getByRole('button', { name: seat }).boundingBox({ timeout: 3000 }).catch(() => null)
        if (!from || !to) return
        const [x, y] = [from.x + from.width / 2, from.y + from.height / 2]
        const [tx, ty] = [to.x + to.width / 2, to.y + to.height * 1.15]
        await page.mouse.move(x, y)
        await page.mouse.down()
        for (let i = 1; i <= 16; i++) {
          await page.mouse.move(x + ((tx - x) * i) / 16, y + ((ty - y) * i) / 16)
          await page.waitForTimeout(30)
        }
        await page.mouse.up()
        await page.waitForTimeout(1900)
      }
      await page.waitForTimeout(600)
      await carry('bunnies')
      await carry('goose')
      await page.waitForTimeout(1500)
      for (let i = 0; i < 2; i++) {
        await page.getByRole('button', { name: 'center table' }).click({ force: true }).catch(() => {})
        await page.waitForTimeout(500)
      }
    },
  },
  {
    // The payoff: everyone claps, the chef hat, Lulu calls, and the dim sum cart (tap a dish).
    name: 'dumplings-payoff',
    seconds: 10,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/dumplings/payoff`)
      await page.waitForTimeout(1500)
    },
    act: async (page) => {
      await page.waitForTimeout(3600)
      for (const dish of ['harGow', 'eggTart', 'sesameBall']) {
        await page.getByRole('button', { name: dish }).click({ force: true }).catch(() => {})
        await page.waitForTimeout(900)
      }
    },
  },
  {
    // The Dragon Parade's core verb: a poke at a lantern and a blossom tree, then Long Long dragged once round the
    // loop of lanterns with every friend behind him.
    name: 'parade-drive',
    seconds: 15,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/party/drive?stamps=all`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      for (const poke of ['lantern', 'blossom']) {
        await page.locator(`[data-poke="${poke}"]`).nth(1).click({ force: true }).catch(() => {})
        await page.waitForTimeout(700)
      }
      // The loop, from the parade's own layout (Parade.tsx, makeGeo): he starts at the bottom of it.
      const { width: W, height: H } = page.viewportSize()
      const wide = W > H
      const short = wide && H < 560
      const head = Math.max(64, Math.min(170, Math.min(W * (wide ? 0.13 : 0.2), H * 0.26)))
      const plazaTop = Math.max((short ? 78 : 186) + 10, H * (short ? 0.42 : wide ? 0.46 : 0.42))
      const ymin = plazaTop + head * 0.6
      const ymax = H - 12 - head * 0.55
      const [cx, cy, rx, ry] = [W / 2, (ymin + ymax) / 2, Math.max(60, W / 2 - head * 0.85), Math.max(30, (ymax - ymin) / 2)]
      await page.mouse.move(cx, cy + ry)
      await page.mouse.down()
      for (let i = 1; i <= 90; i++) {
        const a = Math.PI / 2 - (i / 90) * Math.PI * 2.05
        await page.mouse.move(cx + rx * Math.cos(a), cy + ry * Math.sin(a))
        await page.waitForTimeout(90)
      }
      await page.mouse.up()
    },
  },
  {
    // The show: the drum and the gong (the dance wave), fireworks where she taps, the flag, the red envelope.
    name: 'parade-show',
    seconds: 30,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/party/drum?stamps=all`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      for (let i = 0; i < 8; i++) {
        await page.getByRole('button', { name: i % 3 === 2 ? 'Gong' : 'Drum' }).click({ force: true }).catch(() => {})
        await page.waitForTimeout(650)
      }
      await page.waitForTimeout(1800)
      const { width: W, height: H } = page.viewportSize()
      for (const [x, y] of [[0.3, 0.3], [0.62, 0.36], [0.45, 0.48], [0.76, 0.3], [0.2, 0.42]]) {
        await page.mouse.click(W * x, Math.max(200, H * y))
        await page.waitForTimeout(750)
      }
      await page.waitForTimeout(2600)
      await page.getByRole('button', { name: 'Raise the flag' }).click({ force: true }).catch(() => {})
      await page.waitForTimeout(4200)
      await page.getByRole('button', { name: 'Open the red envelope' }).click({ force: true }).catch(() => {})
    },
  },
  {
    // The arrival: the cable car over the river, then Nai Nai's door.
    name: 'hotpot-arrive',
    seconds: 18,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/hotpot/city`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      await page.getByRole('button', { name: /cable car/i }).first().click({ force: true })
      await page.waitForTimeout(8500)
      await page.getByRole('button', { name: "Nai Nai's red door" }).click({ force: true })
    },
  },
  {
    // Making the soups: light the fire, a chili into the red side, one on the wrong side (it hops over), the mushrooms.
    name: 'hotpot-soup',
    seconds: 20,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/hotpot/fire`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      await page.getByRole('button', { name: 'the knob' }).click({ force: true })
      await page.waitForTimeout(3200)
      const soup = await page.getByRole('button', { name: 'the soup' }).boundingBox()
      const left = [soup.x + soup.width * 0.25, soup.y + soup.height * 0.5]
      const right = [soup.x + soup.width * 0.75, soup.y + soup.height * 0.5]
      await hotpotDrag(page, page.getByRole('button', { name: 'chilies' }), ...left)
      await hotpotDrag(page, page.getByRole('button', { name: 'chilies' }), ...right)
      await hotpotDrag(page, page.getByRole('button', { name: 'chilies' }), ...left)
      await page.waitForTimeout(1200)
      for (let i = 0; i < 3; i++) await hotpotDrag(page, page.getByRole('button', { name: 'mushrooms' }), ...right)
    },
  },
  {
    // The core verb: noodles into the red soup, they float up, the chopsticks carry them to Bao Bao (a puff of fire);
    // then tofu for Hong and a mushroom for Nai Nai from the gentle side.
    name: 'hotpot-cook',
    seconds: 26,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/hotpot/r1`)
      await page.waitForTimeout(3200)
    },
    act: async (page) => {
      const soup = await page.getByRole('button', { name: 'the soup' }).boundingBox()
      const left = [soup.x + soup.width * 0.25, soup.y + soup.height * 0.5]
      const right = [soup.x + soup.width * 0.75, soup.y + soup.height * 0.5]
      const to = async (who) => {
        const b = await page.getByRole('button', { name: who, exact: true }).boundingBox()
        return [b.x + b.width / 2, b.y + b.height * 0.5]
      }
      await hotpotDrag(page, page.getByRole('button', { name: 'noodles', exact: true }), ...left)
      await hotpotDrag(page, page.getByRole('button', { name: 'tofu', exact: true }), ...right)
      await hotpotDrag(page, page.getByRole('button', { name: 'mushroom', exact: true }), ...right)
      await page.waitForTimeout(2600)
      await hotpotDrag(page, page.getByRole('button', { name: 'noodles in the soup, cooked' }), ...(await to('Bao Bao')))
      await page.waitForTimeout(2600)
      await hotpotDrag(page, page.getByRole('button', { name: 'tofu in the soup, cooked' }), ...(await to('Hong')))
      await page.waitForTimeout(2600)
      await hotpotDrag(page, page.getByRole('button', { name: 'mushroom in the soup, cooked' }), ...(await to('Nai Nai')))
    },
  },
  {
    // Odd play: raw corn held out to Hong hops into the pot, the knob makes a big boil and fogs Nai Nai's glasses,
    // a lantern and the jug get a poke.
    name: 'hotpot-silly',
    seconds: 12,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/hotpot/r2`)
      await page.waitForTimeout(3200)
    },
    act: async (page) => {
      const hong = await page.getByRole('button', { name: 'Hong', exact: true }).boundingBox()
      await hotpotDrag(page, page.getByRole('button', { name: 'corn', exact: true }), hong.x + hong.width / 2, hong.y + hong.height * 0.5)
      await page.waitForTimeout(900)
      await page.getByRole('button', { name: 'the knob' }).click({ force: true })
      await page.waitForTimeout(2600)
      await page.getByRole('button', { name: 'a lantern' }).first().click({ force: true })
      await page.waitForTimeout(700)
      await page.getByRole('button', { name: 'the plum juice' }).click({ force: true })
    },
  },
  {
    // The payoff: a cup each, "Gan bay!".
    name: 'hotpot-toast',
    seconds: 14,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/hotpot/finale`)
      await page.waitForTimeout(3000)
    },
    act: async (page) => {
      for (const who of ['Nai Nai', 'Bao Bao', 'Hong']) {
        await page.getByRole('button', { name: `${who}'s cup` }).click({ force: true })
        await page.waitForTimeout(900)
      }
    },
  },
  {
    // The hub's map answers a tap on each world: the camels trot, the dragon leaps, Everest glints, a firework goes up
    // where she tapped, the wall's towers light up, snow falls, a sheep jumps, the panda hops.
    name: 'china-map-taps',
    seconds: 15,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china`)
      await page.waitForTimeout(900)
      await skip(page)
    },
    act: async (page) => {
      const box = await page.getByRole('button', { name: "China's map" }).boundingBox()
      for (const [x, y] of [[0.19, 0.41], [0.9, 0.8], [0.24, 0.6], [0.67, 0.53], [0.47, 0.42], [0.76, 0.1], [0.69, 0.27], [0.535, 0.53]]) {
        await page.mouse.click(box.x + box.width * x, box.y + box.height * y)
        await page.waitForTimeout(1700)
      }
    },
  },
  {
    // The core verb: drag three blocks off the sled onto the castle (one lands on the tiger first), then tap one.
    name: 'ice-stack',
    seconds: 9,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/ice/build`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      const drag = async (toX, toY) => {
        const b = await page.getByRole('button', { name: 'ice block', exact: true }).first().boundingBox()
        const x = b.x + b.width / 2
        const y = b.y + b.height / 2
        await page.mouse.move(x, y)
        await page.mouse.down()
        for (let i = 1; i <= 12; i++) {
          await page.mouse.move(x + ((toX - x) * i) / 12, y + ((toY - y) * i) / 12 - Math.sin((i / 12) * Math.PI) * 60)
          await page.waitForTimeout(25)
        }
        await page.mouse.up()
        await page.waitForTimeout(700)
      }
      const vp = page.viewportSize()
      const tiger = await page.getByRole('button', { name: 'the tiger' }).boundingBox()
      await drag(vp.width * 0.5, vp.height * 0.5)
      await drag(vp.width * 0.5, vp.height * 0.4)
      await drag(tiger.x + tiger.width / 2, tiger.y + tiger.height * 0.4)
      await page.waitForTimeout(1500)
      const next = page.getByRole('button', { name: 'ice block', exact: true }).first()
      await next.click({ force: true })
      await page.waitForTimeout(500)
      await next.click({ force: true })
    },
  },
  {
    // She changes her mind: the top piece of a tower comes off again and goes on another tower.
    name: 'ice-move',
    seconds: 8,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/ice/door`)
      await page.waitForTimeout(2200)
    },
    act: async (page) => {
      const tops = page.locator('[data-top]')
      // The top of the second tower (a pointy top), then the window under it, go onto the two empty towers.
      const last = await tops.nth(4).boundingBox()
      for (const over of [1.5, 2.5]) {
        const a = await tops.nth(1).boundingBox()
        const b = { x: last.x + over * last.width - last.width / 2, y: last.y, width: last.width, height: last.height }
        const [x, y, toX, toY] = [a.x + a.width / 2, a.y + a.height / 2, b.x + b.width / 2, b.y - b.height]
        await page.mouse.move(x, y)
        await page.mouse.down()
        for (let i = 1; i <= 14; i++) {
          await page.mouse.move(x + ((toX - x) * i) / 14, y + ((toY - y) * i) / 14 - Math.sin((i / 14) * Math.PI) * 50)
          await page.waitForTimeout(30)
        }
        await page.waitForTimeout(350)
        await page.mouse.up()
        await page.waitForTimeout(900)
      }
    },
  },
  {
    // Night: light five pieces, then the green check starts the festival.
    name: 'ice-lights',
    seconds: 16,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/ice/night`)
      await page.waitForTimeout(3000)
    },
    act: async (page) => {
      const blocks = page.getByRole('button', { name: /in the castle$/ })
      for (const i of [1, 3, 5, 5, 7, 9, 2]) {
        await blocks.nth(i).click({ force: true }).catch(() => {})
        await page.waitForTimeout(450)
      }
      await page.waitForTimeout(600)
      await page.getByRole('button', { name: 'The castle is ready' }).click({ force: true })
    },
  },
  {
    name: 'ice-pokes',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/ice/build`)
      await page.waitForTimeout(1800)
    },
    act: async (page) => {
      for (const what of ['moon', 'city', 'wheel', 'pine', 'snowman', 'river']) {
        const at = await page.evaluate((what) => {
          for (const el of document.querySelectorAll(`[data-poke="${what}"]`)) {
            const b = el.getBoundingClientRect()
            for (let i = 1; i < 8; i++)
              for (let j = 1; j < 8; j++) {
                const x = b.left + (b.width * i) / 8
                const y = b.top + (b.height * j) / 8
                if (el.contains(document.elementFromPoint(x, y))) return [x, y]
              }
          }
          return null
        }, what)
        if (!at) throw new Error(`nothing to poke: ${what}`)
        await page.mouse.click(...at)
        await page.waitForTimeout(650)
      }
    },
  },
  {
    name: 'bamboo-grow',
    seconds: 2.2,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/bamboo/r1`)
      await page.waitForTimeout(1400)
    },
    act: async (page) => {
      // A real swipe up on the sprout, then a tap.
      const b = await page.getByRole('button', { name: 'bamboo shoot' }).first().boundingBox()
      const x = b.x + b.width / 2
      const y = b.y + b.height * 0.7
      await page.mouse.move(x, y)
      await page.mouse.down()
      for (let i = 1; i <= 6; i++) {
        await page.mouse.move(x, y - i * 14)
        await page.waitForTimeout(30)
      }
      await page.mouse.up()
      await page.waitForTimeout(900)
      await page.getByRole('button', { name: 'bamboo shoot' }).first().click({ force: true })
    },
  },
  {
    name: 'bamboo-payoff',
    seconds: 12,
    setup: async (page, base) => {
      // The last round (tap the shortest): bamboo 3 is the short one.
      await page.goto(`${base}#/world/china/bamboo/r3b`)
      await page.waitForTimeout(3500)
    },
    act: (page) => page.getByRole('button', { name: 'bamboo 3' }).click({ force: true }),
  },
  {
    name: 'bamboo-pokes',
    seconds: 5,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/bamboo/r1`)
      await page.waitForTimeout(1400)
    },
    act: async (page) => {
      // Poke the forest: the frog, the river, the tall bamboo at the edge, a clump of blossoms, the butterfly.
      for (const what of ['frog', 'river', 'grove', 'blossoms', 'butterfly']) {
        // A spot where it really is the top thing under the finger (Bao Bao and the shoots stand in front of some).
        const at = await page.evaluate((what) => {
          for (const el of document.querySelectorAll(`[data-poke="${what}"]`)) {
            const b = el.getBoundingClientRect()
            for (let i = 1; i < 8; i++)
              for (let j = 1; j < 8; j++) {
                const x = b.left + (b.width * i) / 8
                const y = b.top + (b.height * j) / 8
                if (el.contains(document.elementFromPoint(x, y))) return [x, y]
              }
          }
          return null
        }, what)
        if (!at) throw new Error(`nothing to poke: ${what}`)
        await page.mouse.click(...at)
        await page.waitForTimeout(800)
      }
    },
  },
  {
    name: 'wall-brick-snap',
    seconds: 1.6,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/brick`)
      await page.waitForTimeout(3000)
    },
    act: async (page) => {
      // Drag the red brick into the first hole.
      const bb = await page.getByRole('button', { name: 'red brick' }).first().boundingBox()
      const hb = await page.locator('[data-target="hole"]').boundingBox()
      const from = { x: bb.x + bb.width / 2, y: bb.y + bb.height / 2 }
      const to = { x: hb.x + hb.width / 2, y: hb.y + hb.height / 2 }
      await page.mouse.move(from.x, from.y)
      await page.mouse.down()
      await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 6 })
      await page.mouse.move(to.x, to.y, { steps: 6 })
      await page.mouse.up()
    },
  },
  {
    name: 'wall-beacon',
    seconds: 12,
    setup: async (page, base) => {
      await page.goto(`${base}#/world/china/wall/beacon`)
      await page.waitForTimeout(4500)
    },
    act: (page) => page.getByRole('button', { name: 'beacon tower' }).click({ force: true }),
  },
]
