// The upstairs table. Robot hands use the same controls as a player. Wait for
// contact rather than guessing how long a particular roll takes to settle.
const hub = '#/world/thailand/hub/'
const wait = (page, phase) => page.waitForFunction(p => {
  const t = window.__thaiHouseQA?.().table
  return t && !t.curtain && t.phase === p
}, phase, { timeout: 15000 })
const button = (page, name) => page.getByRole('button', { name, exact: true })
const tool = page => page.locator('.gn-cup')
const end = page => page.locator('.gn-destination')
const deal = 'candy?me=7&them=4&pack=mix~blue2,icecream,green~orange'

async function drag(page, from, to, steps = 16) {
  const a = await from.boundingBox()
  const b = Array.isArray(to) ? null : await to.boundingBox()
  const x = a.x + a.width / 2, y = a.y + a.height / 2
  const dx = b ? b.x + b.width / 2 - x : to[0] * a.width
  const dy = b ? b.y + b.height / 2 - y : to[1] * a.height
  await page.mouse.move(x, y)
  await page.mouse.down()
  for (let i = 1; i <= steps; i++) {
    await page.mouse.move(x + dx*i/steps, y + dy*i/steps)
    await page.waitForTimeout(18)
  }
  await page.mouse.up()
}

async function roll(page) {
  await wait(page,'awaiting')
  await page.waitForTimeout(360)
  await drag(page,tool(page),[-.34,-.31],9)
}

async function land(page) {
  await wait(page,'placing')
  await page.waitForTimeout(420)
  await end(page).click()
}

async function finish(page) {
  await roll(page)
  await land(page)
  await wait(page,'finished')
  await page.waitForTimeout(390)
}

const screen = (section, act) => ({
  name: 'thailand-' + section.replace(/[?=&,;~]/g,'-').slice(0,49),
  hash: hub + section, reset:true, wait:400,
  act: async page => {
    const selector = section.startsWith('upstairs') ? '[data-anchor="game-table"]' : '.gn button'
    await page.locator(selector).first().waitFor({state:'visible'})
    await page.waitForTimeout(780)
    await act?.(page)
  },
})
export const screens = [
  ...['upstairs?at=game-table', 'table', 'table?vs=gan', 'table?players=2&vs=ken&game=chutes', 'colors',
    'colors?vs=gan&piece=lavender', 'unicorn', 'unicorn?vs=gan&me=12&them=14', 'unicorn?vs=ken&me=9&them=9',
    'unicorn?me=1&play=0.5', 'candy', 'candy?vs=ken&me=14&them=17', 'chutes', 'chutes?vs=gan&me=13&them=17',
    'chutes?me=2&play=0.2', 'chutes?me=33&play=31.2'].map(s => screen(s)),
  screen('table?game=hungry'), screen('hungry'), screen('hungry?players=2&vs=gan&feast=2'),
  screen('hungry?feast=3&me=18&them=15&left=0'),
  screen(deal, async page => { await roll(page); await wait(page,'placing'); await page.waitForTimeout(500) }),
  screen('unicorn?me=22&them=20&rolls=6',finish),
  screen('unicorn?me=20&them=23&turn=cousin&rolls=2',page => wait(page,'finished')),
  screen('candy?me=31&them=28&deck=orange2',finish),
  screen('chutes?me=33&them=30&rolls=5',finish),
]

// These are free-play games inside the hub. They don't end with a stamp.
export const pacing = ['table','unicorn','candy','chutes','hungry'].map(id => ({
  name:'Game night, ' + id, id:'game-' + id, hash:hub + id, reset:true, play:false,
}))

const moment = (name, seconds, section, act, phase = 'awaiting') => ({
  name, seconds, act,
  setup: async (page, base) => {
    await page.goto(base + hub + section)
    if (phase) await wait(page, phase)
    else await page.locator('[data-anchor="game-table"]').waitFor({ state:'visible' })
    await page.waitForTimeout(480)
  },
})

async function unbox(page) {
  await wait(page,'picking')
  await page.waitForTimeout(840)
  await button(page,'Gan').click()
  await page.waitForTimeout(820)
  await button(page,'Play').click({force:true}) // this button pulses
  await page.waitForTimeout(1150)
  await button(page,'lavender unicorn').click()
  await wait(page,'awaiting')
  await tool(page).click()
}

async function hop(page) {
  await roll(page)
  await land(page)
}

async function ride(page) {
  await hop(page)
  await wait(page,'ride')
  await page.waitForTimeout(580)
  await end(page).click()
  await wait(page,'awaiting')
}

export const motion = [
  moment('hungry-chomp', 6, 'hungry?vs=gan&feast=2&me=5&them=3', async page => {
    const pink = button(page, 'Pink unicorn')
    for (let i = 0; i < 6; i++) {
      await pink.click()
      await page.waitForTimeout(580)
    }
    await page.waitForFunction(() => window.__thaiHouseQA().table.me > 5)
  }),
  moment('hungry-star', 5, 'hungry?feast=3&me=15&them=16&left=1&stars=1&vs=ken', async page => {
    await button(page, 'Pink unicorn').hover()
    await page.mouse.down()
    await wait(page, 'finished')
    await page.mouse.up()
    await page.waitForTimeout(1400)
    await button(page, 'Play again').click({ force: true })
    await wait(page, 'awaiting')
  }),
  moment('table-sit',12,'upstairs?at=couch',async page => {
    await page.locator('[data-anchor="game-table"]').click({force:true})
    await unbox(page)
  },null),
  moment('table-unbox',5,'table',unbox,'picking'),
  moment('table-kind-loss',5,'unicorn?me=20&them=23&turn=cousin&rolls=2',async page => {
    await wait(page,'finished')
    await page.waitForTimeout(1300)
    await button(page,'Play again').click({force:true})
    await wait(page,'awaiting')
  },'cousin'),
  moment('table-pool-rematch',6,'chutes?me=24&them=36',async page => {
    await page.waitForTimeout(650)
    await button(page,'Play again').click({force:true})
    await wait(page,'ride')
    await page.waitForTimeout(680)
    await end(page).click()
    await page.waitForFunction(() => window.__thaiHouseQA().table.me === 14)
  },'finished'),
  moment('table-roll',7,'unicorn?rolls=5,3',async page => {
    await roll(page)
    await wait(page,'placing')
    await page.waitForTimeout(450)
    await button(page,'Hop to 1').click()
    await page.waitForFunction(() => window.__thaiHouseQA().table.me === 1)
    await page.waitForTimeout(320)
    await drag(page,button(page,'My piece'),end(page),22)
    await page.waitForFunction(() => window.__thaiHouseQA().table.them === 3)
  }),
  moment('table-together',7,'unicorn?players=2&vs=ken&me=9&them=8&rolls=3,6',async page => {
    await hop(page)
    await wait(page,'awaiting')
    await hop(page)
    await page.waitForFunction(() => window.__thaiHouseQA().table.them === 14)
  }),
  moment('table-rest',5,'unicorn?vs=ken&me=7&them=9&rolls=4,3',async page => {
    await roll(page)
    await wait(page,'rest')
    await wait(page,'awaiting')
  }),
  moment('table-castle',5,'unicorn?me=22&them=20&rolls=6',finish),
  moment('candy-forward',6,'candy?me=4&them=8&deck=icecream,green',hop),
  moment('candy-backward',6,'candy?me=20&them=17&deck=gumdrop,blue',hop),
  moment('candy-finish',5,'candy?me=31&them=28&deck=orange2',finish),
  moment('table-candy',6,'candy?me=10&them=8&deck=blue2,green',hop),
  moment('table-swap',6,deal,async page => {
    await roll(page)
    await wait(page,'placing')
    await page.waitForTimeout(900)
    await button(page,'Swap for icecream').click()
    await page.waitForTimeout(420)
    await land(page)
    await page.waitForFunction(() => window.__thaiHouseQA().table.me === 30)
  }),
  moment('chutes-ladder-middle',7,'chutes?me=6&them=4&rolls=2,1',ride),
  moment('chutes-ladder-high',7,'chutes?me=16&them=10&rolls=2,1',ride),
  moment('chutes-slide-low',7,'chutes?me=13&them=10&rolls=2,1',ride),
  moment('chutes-slide-long',7,'chutes?me=33&them=25&rolls=2,1',ride),
  moment('chutes-win',5,'chutes?me=33&them=30&rolls=5',finish),
  moment('table-ladder',7,'chutes?rolls=2,1',async page => {
    await hop(page)
    await wait(page,'ride')
    await page.waitForTimeout(520)
    await drag(page,button(page,'My piece'),end(page),24)
    await page.waitForFunction(() => window.__thaiHouseQA().table.me === 14)
  }),
  moment('table-slide',7,'chutes?me=31&them=25&rolls=2,1',ride),
]
