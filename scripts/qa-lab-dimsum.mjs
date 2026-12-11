#!/usr/bin/env node
// The lab inside real DimSum, driven by Playwright the way DimSum's own QA does (its scripts/qa-services.mjs): a
// throwaway DimSum profile (never your ~/.dimsum or your windows) opens this worktree with a Lab view
// (.dimsum/extensions/lab/), trusts it, says yes to "Run task?" and "Share on your network?", and checks:
//
// - the `dev` service starts on its own port in this folder (after `deps`), and the Lab tab says "Starting lab…";
// - the frame skips the Splash, the LabBar shows this worktree · branch, and audio runs in the frame with no gesture;
// - `lab.here` lands in view.state.path (also on replaceState), a frame reload keeps its place, and so does a restart;
// - "Open on iPad" shares the server and shows a QR of lanUrl + the current path;
// - (M2) the lab makes its own agent session, a child view shown beside it, whose terminal pane is tall enough to read
//   a permission prompt; the feel lab's Save writes poles/slide's slide.ts (one line) and HMR keeps the slider; Ask
//   agent fills the agent's draft and the `lab` chip, focuses the prompt, and nothing is sent (no CLI starts). slide.ts
//   is put back afterwards.
// With --second=<folder> (another worktree of this repo), both run side by side on different ports.
//
//   node scripts/qa-lab-dimsum.mjs [--dimsum=~/repos/dimsum] [--folder=/path/to/worktree] [--second=/path/to/worktree]
//
// Needs a built DimSum checkout (`npm run build` there). Screenshots go to qa-output/lab-dimsum/.
import { _electron as electron } from '@playwright/test'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir, networkInterfaces, tmpdir } from 'node:os'
import path from 'node:path'

const repo = path.resolve(import.meta.dirname, '..')
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=')
const dimsum = path.resolve((arg('dimsum') ?? '~/repos/dimsum').replace(/^~/, homedir()))
const second = arg('second') && path.resolve(arg('second'))
// The folder DimSum opens: this checkout, or another worktree (--folder=, a fresh one tests `deps`).
const root = arg('folder') ? path.resolve(arg('folder')) : repo
const out = path.join(repo, 'qa-output', 'lab-dimsum')
mkdirSync(out, { recursive: true })
const profile = mkdtempSync(path.join(tmpdir(), 'kaylee-lab-dimsum-'))
const executablePath = createRequire(path.join(dimsum, 'package.json'))('electron')
const hasLan = Object.values(networkInterfaces()).flat().some((i) => i && i.family === 'IPv4' && !i.internal)

const workspaces = [
  { id: 'kg', name: path.basename(root), path: root, activeViewId: 'lab', views: [{ id: 'lab', workspaceId: 'kg', type: 'lab.view', title: 'Lab', state: {} }] },
  ...(second ? [{ id: 'kg2', name: path.basename(second), path: second, activeViewId: 'lab2', views: [{ id: 'lab2', workspaceId: 'kg2', type: 'lab.view', title: 'Lab', state: { path: '/#/world/dialogue/thailand' } }] }] : []),
]
writeFileSync(path.join(profile, 'workbench-state.json'), JSON.stringify({
  workspaces, activeWorkspaceId: 'kg', personas: [], seededInstructionIds: [],
  layout: { leftCollapsed: false, rightCollapsed: false, rightPanel: 'extensions' },
}))

const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? `: ${detail}` : ''}`)
}
const env = (extra = {}) => ({
  ...process.env, WORKBENCH_USER_DATA_DIR: profile, DIMSUM_HOME: path.join(profile, 'dimsum-home'),
  DIMSUM_WORKTREES: path.join(profile, 'worktrees'), WORKBENCH_QA_HIDDEN: process.env.QA_VISIBLE === '1' ? '0' : '1', ...extra,
})

async function launch() {
  const app = await electron.launch({ executablePath, args: [dimsum], cwd: dimsum, env: env() })
  const page = await app.firstWindow()
  page.setDefaultTimeout(20_000)
  await app.evaluate(({ dialog }) => {
    globalThis.qaDialogs = []
    dialog.showMessageBox = async (...args) => {
      const options = args.length > 1 ? args[1] : args[0]
      globalThis.qaDialogs.push({ title: options.title, message: options.message, detail: options.detail })
      // Run task? and Share on your network?: yes (0). The trust question: Trust (1).
      if (options.title === 'Run task?' || options.title === 'Share on your network?') return { response: 0, checkboxChecked: false }
      return { response: 1, checkboxChecked: false }
    }
  })
  const shot = async (name) => {
    await page.waitForTimeout(300)
    const bytes = await app.evaluate(async ({ BrowserWindow }) => {
      const w = BrowserWindow.getAllWindows()[0]
      const [width, height] = w.getContentSize()
      return (await w.capturePage()).resize({ width, height }).toPNG()
    })
    writeFileSync(path.join(out, `${name}.png`), Buffer.from(bytes))
  }
  const until = async (fn, what, ms = 120_000) => {
    const end = Date.now() + ms
    while (Date.now() < end) {
      const v = await fn().catch(() => undefined)
      if (v) return v
      await page.waitForTimeout(250)
    }
    throw new Error(`Timed out waiting for ${what}`)
  }
  return { app, page, shot, until }
}

const services = (page) => page.evaluate(() => window.workbench.services.list())
const serviceIn = async (page, folder) => (await services(page)).find((s) => s.root === folder && s.serviceId === 'dev')
const frameOn = (page, url) => page.frames().find((f) => url && f.url().startsWith(url))
const views = (page) => page.evaluate(async () => (await window.workbench.persistence.load()).workspaces.flatMap((w) => w.views))
const viewState = (page, viewId) => page.evaluate(async (id) => (await window.workbench.persistence.load()).workspaces.flatMap((w) => w.views).find((v) => v.id === id)?.state, viewId)

let { app, page, shot, until } = await launch()
let labAgent
const windowErrors = []
page.on('pageerror', (e) => windowErrors.push(e.stack ?? e.message))
try {
  // The tab's status can come and go quickly on a warm start: watch for it from the first frame.
  await page.evaluate(() => {
    window.qaSawStarting = false
    const look = () => { if (document.body.innerText.includes('Starting lab…')) window.qaSawStarting = true }
    new MutationObserver(look).observe(document.body, { subtree: true, childList: true, characterData: true })
    look()
  })
  // Trust the workspace (the throwaway profile has never seen it); the Lab view then asks for the dev server.
  await page.locator('.extensions-panel').getByRole('button', { name: 'Trust workspace' }).first().click()
  const starting = await until(() => page.evaluate(() => window.qaSawStarting), 'the starting state', 30_000).catch(() => false)
  check('Lab tab shows "Starting lab…" while the server starts', Boolean(starting))
  await shot('1-starting')

  const dev = await until(async () => {
    const s = await serviceIn(page, root)
    if (s?.state === 'failed') throw new Error(s.error)
    return s?.state === 'ready' && s
  }, 'the dev service')
  check('dev service ready on its own port in this folder', /^http:\/\/127\.0\.0\.1:\d+\/$/.test(dev.url), `${dev.url} (${dev.root})`)
  const asked = (await app.evaluate(() => globalThis.qaDialogs)).filter((d) => d.title === 'Run task?').map((d) => d.detail?.split('\n')[0])
  console.log('  approvals asked:', asked)

  const frame = await until(async () => frameOn(page, dev.url), 'the lab frame')
  const badge = await until(async () => (await frame.getByTestId('lab-where').textContent().catch(() => '')) || undefined, 'the worktree badge', 60_000).catch(() => '')
  check('LabBar shows worktree · branch', Boolean(badge), JSON.stringify(badge))
  check('no Splash in the frame', (await frame.getByRole('button', { name: /let's play/i }).count()) === 0)

  // Audio before any gesture: does `allow: autoplay` let a fresh AudioContext run in the frame?
  const audio = await frame.evaluate(async () => {
    const ctx = new AudioContext()
    const before = ctx.state
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    g.gain.value = 0.0001
    o.connect(g).connect(ctx.destination)
    o.start()
    const t0 = ctx.currentTime
    await new Promise((r) => setTimeout(r, 600))
    const result = { state: before, after: ctx.state, advanced: ctx.currentTime - t0 }
    o.stop()
    void ctx.close()
    return result
  })
  check('audio runs in the frame with no gesture (autoplay)', audio.state === 'running' && audio.advanced > 0.3, JSON.stringify(audio))

  // #/world/lab opens the last lab (the character lab the first time); lab.here writes where it landed.
  const landed = await until(async () => {
    const s = await viewState(page, 'lab')
    return s?.path && s.path !== '/#/world/lab' && s.path
  }, 'lab.here in view.state', 30_000).catch(() => undefined)
  check('lab.here → view.state.path', Boolean(landed?.startsWith('/#/world/')), landed)
  const header = await page.getByText(/Characters ·|Dialogue ·|Feel ·|Camera ·/).first().textContent().catch(() => '')
  console.log('  header label:', header)
  await shot('2-ready')

  const moved = '/#/world/dialogue/thailand'
  await frame.evaluate((hash) => { location.hash = hash }, moved.slice(1))
  await until(async () => (await viewState(page, 'lab'))?.path === moved, 'the dialogue path', 15_000).catch(() => {})
  const replaced = '/#/world/dialogue/thailand/trip?from=qa'
  await frame.evaluate((hash) => history.replaceState(null, '', hash), replaced.slice(1))
  const saved = await until(async () => (await viewState(page, 'lab'))?.path === replaced && replaced, 'replaceState to reach view.state', 15_000).catch(() => undefined)
  check('replaceState reaches view.state.path', saved === replaced, String((await viewState(page, 'lab'))?.path))
  check('the frame src stays where it mounted (no reload from path)', frame.url().startsWith(dev.url) && (await frame.evaluate(() => performance.getEntriesByType('navigation').length)) === 1)

  // A reload in the frame keeps its place (no Splash).
  await frame.evaluate(() => location.reload())
  const reloaded = await until(async () => {
    const f = frameOn(page, dev.url)
    return f && (await f.locator('.lab-bar').count()) === 1 && (await f.getByTestId('lab-where').count()) === 1 && f
  }, 'the frame after reload', 60_000).catch(() => undefined)
  check('frame reload keeps the lab and reconnects', Boolean(reloaded) && (await reloaded.getByRole('button', { name: /let's play/i }).count()) === 0, reloaded && new URL(reloaded.url()).hash)
  await shot('3-dialogue')

  // Open on iPad: share, then a QR of lanUrl + where the lab is now.
  await page.getByRole('button', { name: 'Open on iPad' }).click()
  await shot('4-ipad-ask')
  if (hasLan) {
    await page.getByRole('button', { name: 'Share on the network' }).click()
    const lan = await until(async () => {
      const s = await serviceIn(page, root)
      return s?.state === 'ready' && s.lan && s.lanUrl && s
    }, 'the LAN URL', 60_000).catch(() => undefined)
    const link = await page.locator('code').filter({ hasText: /^http:\/\// }).first().textContent().catch(() => '')
    check('Open on iPad: QR of lanUrl + current path', Boolean(lan) && link === new URL(replaced, lan.lanUrl).href, link)
    const reachable = lan && (await fetch(lan.lanUrl).then((r) => r.ok, () => false))
    check('the LAN URL answers', Boolean(reachable), lan?.lanUrl)
    const back = await until(async () => {
      const f = frameOn(page, (await serviceIn(page, root)).url)
      return f && (await f.locator('.lab-bar').count()) === 1 && new URL(f.url()).hash
    }, 'the frame after sharing restarted the server', 60_000).catch(() => undefined)
    check('sharing restarts the server and the frame comes back in place', back === replaced.slice(1), back)
    await shot('5-ipad-qr')
    await page.getByRole('button', { name: 'Stop sharing' }).click()
    await until(async () => (await serviceIn(page, root))?.lan === false && (await serviceIn(page, root))?.state === 'ready', 'sharing to stop', 60_000).catch(() => {})
  } else console.log('  (no LAN interface: skipped sharing)')
  await page.getByRole('dialog', { name: 'Open on iPad' }).getByRole('button', { name: /Cancel|Done/ }).click({ timeout: 5000 }).catch(() => {})

  // ── M2: the lab's own agent, Save and Ask ──
  const devUrl = (await serviceIn(page, root)).url
  const labState = await until(async () => (await viewState(page, 'lab'))?.agent && (await viewState(page, 'lab')), 'the lab agent in view.state', 30_000).catch(() => undefined)
  const agentView = labState && (await views(page)).find((v) => v.id === labState.agent)
  labAgent = labState?.agent
  check('the lab makes its own agent session (a child view, id in view.state)', agentView?.type === 'agent' && agentView.parentViewId === 'lab', JSON.stringify(agentView && { id: agentView.id, type: agentView.type, parent: agentView.parentViewId }))
  const embedded = page.locator('.embedded-view')
  const frameBox = await page.locator('iframe').first().boundingBox()
  const agentBox = await embedded.first().boundingBox().catch(() => null)
  check('the agent shows beside the lab (EmbeddedView, right of the frame)', (await embedded.count()) === 1 && agentBox && frameBox && agentBox.x >= frameBox.x + frameBox.width - 2, JSON.stringify({ frame: frameBox, agent: agentBox }))
  // Plan A4: the compact embedded view's top pane is where the CLI's terminal goes; a Claude Code permission prompt
  // (the tool, its command, the question and three choices) needs about 12 rows.
  const display = await page.locator('.embedded-view .agent-display').first().boundingBox().catch(() => null)
  // At the terminal's 12-13 px font: a row is about 17 px, a column about 7.5 px.
  const rowPx = 17
  const colPx = 7.5
  check('the embedded terminal pane is big enough for a permission prompt (≥ 12 rows, ≥ 50 columns)', Boolean(display) && display.height / rowPx >= 12 && display.width / colPx >= 50, display && `${Math.round(display.height)}×${Math.round(display.width)} px ≈ ${Math.floor(display.height / rowPx)} rows × ${Math.floor(display.width / colPx)} columns`)
  await shot('8-agent-beside')

  const SLIDE = path.join(root, 'src/world/places/poles/activities/slide/slide.ts')
  const original = readFileSync(SLIDE, 'utf8')
  try {
    let lab = frameOn(page, devUrl)
    await lab.evaluate(() => { location.hash = '#/world/poles/slide/top?feel=1' })
    const save = () => frameOn(page, devUrl).getByRole('button', { name: 'Save', exact: true })
    await until(async () => (await save().count()) === 1, 'the feel lab Save button', 120_000)
    lab = frameOn(page, devUrl)
    const up = lab.getByRole('button', { name: 'Slide speed up' }).first()
    await up.waitFor({ timeout: 60_000 })
    await lab.evaluate(() => { window.qaNoReload = true })
    await up.click()
    await shot('9-feel-tuned')
    await save().click()
    const saved = await until(async () => readFileSync(SLIDE, 'utf8') !== original && readFileSync(SLIDE, 'utf8'), 'slide.ts to change', 20_000).catch(() => undefined)
    const before = original.split('\n')
    const diff = saved ? saved.split('\n').flatMap((l, i) => (l === before[i] ? [] : [l.trim()])) : []
    check('Save writes the knob into slide.ts (one line, its own group)', diff.length === 1 && diff[0].startsWith('slide: { value: 6.6,') && saved.indexOf('value: 6.6') < saved.indexOf("knobs('slide'"), JSON.stringify(diff))
    // HMR re-declares the group with 6.6 as its own number: the slider stays at 6.6 and nothing is left "changed".
    const settled = await until(async () => {
      const f = frameOn(page, devUrl)
      return f && (await f.locator('.feel-knob output.moved').count()) === 0 && (await save().isDisabled()) && f
    }, 'the game code to reload with the new number', 30_000).catch(() => undefined)
    const slider = settled && (await settled.getByRole('slider', { name: 'Slide speed' }).first().inputValue().catch(() => ''))
    const hmr = settled && (await settled.evaluate(() => window.qaNoReload === true).catch(() => false))
    const hash = settled && new URL(settled.url()).hash
    check('HMR keeps the slider at the saved number, nothing left to save', slider === '6.6', `slider ${slider}, ${hmr ? 'hot update (no page reload)' : 'full page reload'}`)
    check('the saved knob leaves the address bar', Boolean(hash) && !hash.includes('feel.slideSteer.slide'), hash)
    await shot('10-feel-saved')

    // Ask agent: the note goes to the agent's draft with the lab chip, the cursor in the prompt; nothing is sent.
    const f = settled || frameOn(page, devUrl)
    await f.getByRole('button', { name: 'Ask agent' }).click()
    const prompt = page.locator('.embedded-view textarea[aria-label="Prompt"]')
    const draft = await until(async () => {
      const v = await prompt.inputValue()
      return v.includes('Feel for #/world/poles/slide') && v
    }, 'the draft', 10_000).catch(() => '')
    check('Ask agent fills the agent’s draft with the feel note', Boolean(draft), JSON.stringify(draft.slice(0, 90)))
    const chip = await until(async () => {
      const t = await page.locator('.embedded-view .composer-context-chip').first().textContent()
      return t?.includes('Feel') && t
    }, 'the lab chip', 10_000).catch(() => '')
    const chipText = await page.locator('.embedded-view .composer-context-chip').first().getAttribute('title').catch(() => '')
    check('the lab chip says where the lab is', /Lab · Feel · poles\/slide/.test(chip) && chipText?.includes('/#/world/poles/slide/top'), `${JSON.stringify(chip)} · ${JSON.stringify(chipText)}`)
    // DimSum focuses the prompt on the next animation frame; a hidden QA window may never draw one.
    const focused = await until(async () => (await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === 'Prompt', 'the prompt to take focus', 3000).catch(() => false)
    const why = focused ? 'Prompt' : await page.evaluate(() => new Promise((resolve) => {
      const t = setTimeout(() => resolve({ active: document.activeElement?.tagName, visibility: document.visibilityState, frames: false }), 1000)
      requestAnimationFrame(() => { clearTimeout(t); resolve({ active: document.activeElement?.tagName, visibility: document.visibilityState, frames: true }) })
    }))
    if (!focused && !why.frames) console.log('  (the cursor: the hidden QA window draws no frames, so DimSum’s focus never runs; QA_VISIBLE=1 checks it)', JSON.stringify(why))
    else check('the cursor is in the agent’s prompt', Boolean(focused), JSON.stringify(why))
    await page.waitForTimeout(2500)
    const still = await prompt.inputValue()
    const launched = await page.locator('.embedded-view .terminal-card').count()
    check('nothing is sent: the draft stays and no agent CLI starts', still === draft && launched === 0 && (await page.locator('.embedded-view .session-launcher').count()) === 1)
    await shot('11-ask-agent')

    // The header's Agent button folds the pane away and back; the frame opens again where the lab is.
    const toggle = page.getByRole('button', { name: 'Agent', exact: true })
    const where = new URL(frameOn(page, devUrl).url()).hash
    await toggle.click()
    const folded = await until(async () => (await page.locator('.embedded-view').count()) === 0 && (await frameOn(page, devUrl)?.locator('.feel-panel').count()) === 1, 'the pane to fold', 60_000).catch(() => false)
    const foldedAt = new URL(frameOn(page, devUrl)?.url() ?? 'http://x/').hash
    await toggle.click()
    const back = await until(async () => (await page.locator('.embedded-view textarea[aria-label="Prompt"]').inputValue().catch(() => '')) === draft, 'the pane to come back', 30_000).catch(() => false)
    check('Agent folds the pane and brings it back (same draft), the lab stays in place', folded && back && foldedAt === where, `${where} → ${foldedAt}`)
  } finally {
    writeFileSync(SLIDE, original)
  }
  // Back where the restart check expects the lab.
  // (The frame may be opening again after the pane came back: try until it takes.)
  await until(async () => {
    const f = frameOn(page, devUrl)
    if (f && (await f.locator('.lab-bar').count()) === 1 && new URL(f.url()).hash !== replaced.slice(1)) await f.evaluate((hash) => { location.hash = hash }, replaced.slice(1))
    return (await viewState(page, 'lab'))?.path === replaced
  }, 'the dialogue path again', 60_000).catch(() => {})

  if (second) {
    // Show the second worktree, as the person would: its Lab view mounts and holds its own server.
    await page.locator('.sidebar, nav, aside').getByText(path.basename(second), { exact: true }).first().click()
    await page.locator('.extensions-panel').getByRole('button', { name: 'Trust workspace' }).first().click({ timeout: 5000 }).catch(() => {})
    const other = await until(async () => {
      const s = await serviceIn(page, second)
      if (s?.state === 'failed') throw new Error(s.error)
      return s?.state === 'ready' && s
    }, 'the second worktree’s dev service', 240_000).catch((e) => ({ error: String(e) }))
    check('second worktree runs its own server on its own port', other.port && other.port !== (await serviceIn(page, root)).port, `${other.url ?? other.error} vs ${dev.url}`)
    const f2 = other.url && (await until(async () => frameOn(page, other.url), 'the second frame', 30_000).catch(() => undefined))
    const b2 = f2 && (await until(async () => (await f2.getByTestId('lab-where').textContent().catch(() => '')) || undefined, 'the second badge', 60_000).catch(() => ''))
    check('second worktree’s lab shows its own badge', Boolean(b2) && b2 !== badge, JSON.stringify(b2))
    await shot('7-second-worktree')
    check('the first worktree’s server keeps running beside it', (await serviceIn(page, root))?.state === 'ready')
    await page.getByText(path.basename(root), { exact: true }).first().click()
    await page.waitForTimeout(1000)
  }

  check('no errors in the DimSum window', windowErrors.length === 0, windowErrors.join('\n'))
} finally {
  await app.close()
}

// A restart: the Lab view opens where it was.
;({ app, page, shot, until } = await launch())
try {
  const dev = await until(async () => {
    const s = await serviceIn(page, root)
    return s?.state === 'ready' && s
  }, 'the dev service after a restart')
  const frame = await until(async () => frameOn(page, dev.url), 'the lab frame after a restart')
  await until(async () => (await frame.locator('.lab-bar').count()) === 1, 'the lab bar after a restart', 60_000).catch(() => {})
  const hash = new URL(frame.url()).hash
  check('a restart opens the lab where it was', hash === '#/world/dialogue/thailand/trip?from=qa', hash)
  const agent = (await viewState(page, 'lab'))?.agent
  check('a restart keeps the same agent session beside the lab', Boolean(agent) && agent === labAgent && (await page.locator('.embedded-view').count()) === 1, agent)
  await shot('6-after-restart')
} finally {
  await app.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed · profile ${profile} · shots ${path.relative(repo, out)}/`)
process.exit(failed.length ? 1 : 0)
