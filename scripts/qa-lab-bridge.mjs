#!/usr/bin/env node
// Checks the lab's DimSum page bridge (src/world/labs/bridge/) without DimSum: a fixture parent page on another origin
// speaks protocol 1 (hello → port → initialize) and frames the lab, as DimSum's LocalPreview does.
//
//   node scripts/qa-lab-bridge.mjs            # WebKit and Chromium
//   node scripts/qa-lab-bridge.mjs --webkit   # one of them
//
// Framed: the worktree·branch badge shows, `lab.here` fires (also on history.replaceState, which fires no hashchange),
// and the lab opens without the Splash. The feel lab shows Save and Ask agent: Save sends `lab.saveKnobs` with the
// changed knob (file, group, key, from → to), Ask fills the agent's draft (`composer.setDraft`, appended) and focuses
// it, and never sends. The dialogue lab (M3) marks lines changed since the table read (`lab.baseLines`), edits a line in
// place (`lab.saveLine`), offers Ask agent for an onDevice line, Plans (`lab.plan`) and Records (`lab.run`, never
// `tasks.run`), follows the run's `task.*` events, and then plays the take from before beside the new one. The agent loop
// (M4): a Save while the agent works answers `{ queued: true }` and the feel lab says "Saves when the agent finishes"
// until `lab.saved` comes; Ask goes through `lab.ask` (with where the lab is); `lab.navigate` moves the lab in place and
// refuses another origin; and a faked `agent.turn.finished` naming a lines.ts makes the dialogue lab load it again.
// Plain (a normal tab, like Pages or the iPad): no bridge, no DimSum UI, Copy still works, the feel lab keeps "Copy for
// agent" and has no Save, the dialogue lab has no Edit, Plan or Record, and kid routes still start at the Splash.
// Screenshots go to qa-output/lab-bridge/.
import { chromium, webkit } from '@playwright/test'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync } from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { assertCanLaunchBrowser, root } from './qa-lib.mjs'

const out = path.join(root, 'qa-output', 'lab-bridge')
mkdirSync(out, { recursive: true })
const only = process.argv.includes('--webkit') ? ['webkit'] : process.argv.includes('--chromium') ? ['chromium'] : ['webkit', 'chromium']
const LAB = '/#/world/dialogue/thailand'
// A 2D game with knobs, so the feel lab has something to save in a headless browser.
const FEEL = '/#/world/peru/river?feel=1'
const WORKSPACE = { name: 'wb-lab-test', branch: 'lab/bridge-check', worktree: true }
// The dialogue lab's loose Peru lines: `soon` is a plain Sparkle line, `hub` an onDevice one.
const DIALOGUE = '/#/world/dialogue/peru/_other'
const SOON = 'This place opens soon.'
// Main's lines.ts as the fixture's `lab.baseLines` gives it: `soon` said something else when the table read heard it.
const BASE = readFileSync(path.join(root, 'src/world/places/peru/lines.ts'), 'utf8').replace(`soon: '${SOON}'`, "soon: 'Coming soon.'")

const freePort = () =>
  new Promise((resolve) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => resolve(port))
    })
  })

async function waitFor(url, ms = 60000) {
  const end = Date.now() + ms
  while (Date.now() < end) {
    try {
      if ((await fetch(url)).ok) return
    } catch {
      /* not yet */
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`${url} never answered`)
}

// The parent page: DimSum's half of protocol 1, offering what the lab extension does: `lab.here`, `lab.saveKnobs` (it
// answers that every edit was saved) and the composer's `setDraft` and `focus` (M2); `lab.saveLine`, `lab.baseLines`,
// `lab.plan` (one line to record) and `lab.run` (a run whose events `window.emit` sends) (M3).
const fixture = (src) => `<!doctype html><meta charset="utf-8"><title>DimSum fixture</title>
<style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%}</style>
<iframe id="lab" src="${src}" sandbox="allow-scripts allow-same-origin allow-forms" allow="autoplay; fullscreen; clipboard-write"></iframe>
<script>
  window.heres = []; window.hellos = 0; window.calls = []; window.saves = []; window.drafts = []; window.lines = []; window.runs = []; window.subscribed = []; window.asks = [];
  window.emit = () => {};
  // M4: the agent is working (saves wait), and the extension's calls into the page.
  window.agentWorking = false; window.callPage = () => Promise.reject(new Error('not connected')); window.notifyPage = () => {};
  const frame = document.getElementById('lab');
  addEventListener('message', (event) => {
    const d = event.data;
    if (event.source !== frame.contentWindow || d?.dimsum !== 'local-preview.hello' || d.protocol !== 1) return;
    window.hellos++;
    const { port1, port2 } = new MessageChannel();
    let ready = false;
    const waiting = new Map();
    let next = 0;
    window.callPage = (method, params) => new Promise((resolve, reject) => {
      const id = 'x' + ++next;
      waiting.set(id, { resolve, reject });
      port1.postMessage({ jsonrpc: '2.0', id, method, params });
    });
    window.notifyPage = (method, params) => port1.postMessage({ jsonrpc: '2.0', method, params });
    port1.onmessage = ({ data }) => {
      if (data?.jsonrpc === '2.0' && data.method === undefined && waiting.has(data.id)) {
        const w = waiting.get(data.id); waiting.delete(data.id);
        return data.error ? w.reject(new Error(data.error.message)) : w.resolve(data.result);
      }
      if (data?.jsonrpc !== '2.0' || data.id === undefined) return;
      window.calls.push(data.method);
      const reply = (result) => port1.postMessage({ jsonrpc: '2.0', id: data.id, result });
      const error = (code, message) => port1.postMessage({ jsonrpc: '2.0', id: data.id, error: { code, message } });
      if (data.method === 'initialize') {
        ready = true;
        let seq = 0;
        window.emit = (name, data) => port1.postMessage({ jsonrpc: '2.0', method: 'event', params: { name, seq: ++seq, data } });
        // An M3 extension (no lab.ask) unless the page asks for ?m4.
        const m4 = new URL(location.href).searchParams.has('m4');
        return reply({ protocol: 1, methods: ['lab.here', 'lab.saveKnobs', 'lab.saveLine', 'lab.saveCast', 'lab.baseLines', 'lab.plan', 'lab.run', ...(m4 ? ['lab.ask'] : []), 'clipboard.writeText', 'notify', 'composer.setDraft', 'composer.focus'],
          events: ['service.state', 'task.started', 'task.progress', 'task.finished', ...(m4 ? ['agent.turn.finished'] : []), 'files.changed:src/**/lines.ts'],
          context: { app: 'dimsum', workspace: ${JSON.stringify(WORKSPACE)}, theme: 'light', extension: { lab: 1 } } });
      }
      if (!ready) return error(-32002, 'initialize first');
      if (data.method === 'lab.here') { window.heres.push(data.params); return reply({ ok: true }); }
      if (data.method === 'lab.saveKnobs') { window.saves.push(data.params); return reply(window.agentWorking ? { queued: true } : { saved: data.params.edits, refused: [] }); }
      if (data.method === 'lab.ask') { window.asks.push(data.params); return reply({ ok: true }); }
      if (data.method === 'composer.setDraft') { window.drafts.push(data.params); return reply(null); }
      if (data.method === 'composer.focus') return reply(null);
      if (data.method === 'lab.saveCast') { (window.casts ??= []).push(data.params); return reply(window.agentWorking ? { queued: true } : { saved: true, changed: true }); }
      if (data.method === 'lab.saveLine') { window.lines.push(data.params); return reply(window.agentWorking ? { queued: true } : { saved: true, changed: true }); }
      if (data.method === 'lab.baseLines') return reply({ text: data.params.place === 'peru' ? ${JSON.stringify(BASE)} : null });
      if (data.method === 'lab.plan') return reply({ runId: 'plan-1', plan: { run: 'plan-1', only: [data.params.place], count: 1, openai: 1, elevenlabs: 0, seconds: 2, usd: 0.0006, elevenCredits: 0, transcribe: true, renamed: 0, removed: 0,
        lines: [{ folder: 'src/world/places/peru', voice: 'sparkle', provider: 'openai', text: ${JSON.stringify(SOON)}, file: 'src/world/places/peru/voice/x.mp3', why: 'settings', was: 'src/world/places/peru/voice/x.mp3' }] } });
      if (data.method === 'lab.run') { window.runs.push(data.params); return reply({ runId: 'run-1', state: 'awaiting-approval' }); }
      if (data.method === 'events.subscribe') { window.subscribed.push(...data.params.names); return reply({ names: data.params.names }); }
      if (data.method === 'events.unsubscribe') return reply(null);
      error(-32601, 'not offered: ' + data.method);
    };
    event.source.postMessage({ dimsum: 'local-preview.connect', protocol: 1 }, '*', [port2]);
  });
</script>`

const results = []
const check = (browser, name, ok, detail = '') => {
  results.push({ browser, name, ok })
  console.log(`${ok ? '✓' : '✗'} [${browser}] ${name}${detail ? `: ${detail}` : ''}`)
}

const vitePort = await freePort()
const vite = spawn(path.join(root, 'node_modules/.bin/vite'), ['--host', '127.0.0.1', '--port', String(vitePort), '--strictPort'], {
  cwd: root,
  stdio: ['ignore', 'ignore', 'inherit'],
})
const game = `http://127.0.0.1:${vitePort}`
// The fixture on `localhost`, the game on `127.0.0.1`: two origins, like DimSum's window and its frame.
const parentPort = await freePort()
const parent = createServer((req, res) => {
  const src = new URL(req.url, 'http://x').searchParams.get('src') ?? LAB
  res.writeHead(200, { 'content-type': 'text/html' }).end(fixture(game + src))
}).listen(parentPort, '127.0.0.1')

try {
  await waitFor(`${game}/`)
  assertCanLaunchBrowser()
  for (const name of only) {
    const browser = await (name === 'webkit' ? webkit : chromium).launch()
    try {
      await runFramed(browser, name)
      await runFeelFramed(browser, name)
      await runDialogueFramed(browser, name)
      await runAgentLoopFramed(browser, name)
      await runPlain(browser, name)
    } finally {
      await browser.close()
    }
  }
} finally {
  vite.kill()
  parent.close()
}

async function runFramed(browser, name) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  if (process.env.DEBUG_BRIDGE) page.on('console', (m) => console.log(`  [${name} console] ${m.text()}`))
  await page.goto(`http://localhost:${parentPort}/?src=${encodeURIComponent(LAB)}`)
  const frame = page.frameLocator('#lab')
  const badge = frame.getByTestId('lab-where')
  await badge.waitFor({ timeout: 30000 }).catch(() => {})
  const text = (await badge.textContent().catch(() => '')) ?? ''
  if (process.env.DEBUG_BRIDGE) console.log('  debug', await page.evaluate(() => ({ hellos: window.hellos, calls: window.calls, heres: window.heres })))
  check(name, 'framed: worktree·branch badge', text.includes(WORKSPACE.name) && text.includes(WORKSPACE.branch), JSON.stringify(text))
  check(name, 'framed: no Splash on a lab link', (await frame.getByRole('button', { name: /let's play/i }).count()) === 0 && (await frame.locator('.lab-bar').count()) === 1)

  await page.waitForFunction(() => window.heres.length > 0, null, { timeout: 5000 }).catch(() => {})
  const first = await page.evaluate(() => window.heres[0])
  check(name, 'framed: lab.here on connect', first?.path === LAB && first?.tab === 'dialogue', JSON.stringify(first))

  // The labs write their state with replaceState, which fires no hashchange.
  const moved = '/#/world/dialogue/thailand/trip?from=qa'
  const f = page.frame({ url: (u) => u.port === String(vitePort) })
  await f.evaluate((hash) => history.replaceState(null, '', hash), moved.slice(1))
  await page.waitForFunction((p) => window.heres.some((h) => h.path === p), moved, { timeout: 5000 }).catch(() => {})
  const last = await page.evaluate(() => window.heres.at(-1))
  check(name, 'framed: lab.here on replaceState', last?.path === moved && last?.label === 'Dialogue · thailand/trip', JSON.stringify(last))

  // A burst of writes sends one lab.here once the address settles.
  const before = await page.evaluate(() => window.heres.length)
  await f.evaluate(() => {
    for (let i = 0; i < 20; i++) history.replaceState(null, '', `#/world/dialogue/thailand/trip?step=${i}`)
  })
  await page.waitForTimeout(800)
  const burst = await page.evaluate((n) => window.heres.slice(n), before)
  check(name, 'framed: debounced (20 writes → 1 lab.here)', burst.length === 1 && burst[0].path.endsWith('step=19'), `${burst.length} sent`)

  // A reload in the frame (what Vite does on some changes) keeps its place and says hello again.
  const hellos = await page.evaluate(() => window.hellos)
  await f.evaluate(() => location.reload())
  await page.waitForFunction((n) => window.hellos > n, hellos, { timeout: 15000 }).catch(() => {})
  await badge.waitFor({ timeout: 15000 }).catch(() => {})
  check(name, 'framed: reload keeps the lab (no Splash) and reconnects', (await frame.locator('.lab-bar').count()) === 1 && (await page.evaluate(() => window.hellos)) > hellos)

  const audio = await page.frame({ url: (u) => u.port === String(vitePort) }).evaluate(() => new AudioContext().state).catch((e) => String(e))
  console.log(`  [${name}] a new AudioContext in the frame before any gesture: ${audio} (headless; DimSum's frame is the real test)`)
  await page.screenshot({ path: path.join(out, `${name}-framed.png`) })
  check(name, 'framed: no page errors', errors.length === 0, errors.join(' | '))
  await context.close()
}

async function runFeelFramed(browser, name) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(`http://localhost:${parentPort}/?src=${encodeURIComponent(FEEL)}`)
  const frame = page.frameLocator('#lab')
  await frame.getByTestId('lab-where').waitFor({ timeout: 30000 }).catch(() => {})
  const save = frame.getByRole('button', { name: 'Save', exact: true })
  const ask = frame.getByRole('button', { name: 'Ask agent' })
  await save.waitFor({ timeout: 30000 }).catch(() => {})
  check(name, 'feel framed: Save and Ask agent instead of Copy for agent', (await save.count()) === 1 && (await ask.count()) === 1 && (await frame.getByRole('button', { name: 'Copy for agent' }).count()) === 0)
  check(name, 'feel framed: Save waits for a change', await save.isDisabled().catch(() => false))

  // Nudge the first knob up one step, then Save.
  const up = frame.locator('.feel-knob').first().getByRole('button', { name: / up$/ })
  await up.waitFor({ timeout: 30000 }).catch(() => {})
  await up.click()
  await save.click()
  await page.waitForFunction(() => window.saves.length > 0, null, { timeout: 5000 }).catch(() => {})
  const sent = await page.evaluate(() => window.saves[0]?.edits)
  const e = sent?.[0]
  check(name, 'feel framed: Save sends lab.saveKnobs with the changed knob', sent?.length === 1 && e.file === 'src/world/places/peru/activities/river/world.ts' && /^river/.test(e.group) && e.to > e.from, JSON.stringify(sent))
  const toast = await frame.locator('.feel-toast').textContent({ timeout: 3000 }).catch(() => '')
  check(name, 'feel framed: says where it saved', /Saved 1 into world\.ts/.test(toast), JSON.stringify(toast))

  await ask.click()
  await page.waitForFunction(() => window.drafts.length > 0, null, { timeout: 5000 }).catch(() => {})
  const calls = await page.evaluate(() => window.calls)
  const draft = await page.evaluate(() => window.drafts[0])
  check(name, 'feel framed: Ask agent appends the note to the draft and focuses it', draft?.mode === 'append' && /^Feel for #\/world\/peru\/river/.test(draft.text) && calls.at(-1) === 'composer.focus', JSON.stringify(draft)?.slice(0, 120))
  check(name, 'feel framed: the page never sends (no composer.send)', !calls.some((c) => /send/.test(c)))
  await page.screenshot({ path: path.join(out, `${name}-feel-framed.png`) })
  check(name, 'feel framed: no page errors', errors.length === 0, errors.join(' | '))
  await context.close()
}

async function runDialogueFramed(browser, name) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(`http://localhost:${parentPort}/?src=${encodeURIComponent(DIALOGUE)}`)
  const frame = page.frameLocator('#lab')
  await frame.getByTestId('lab-where').waitFor({ timeout: 30000 }).catch(() => {})
  const soon = frame.locator('.dl-row', { hasText: SOON })
  await soon.waitFor({ timeout: 30000 }).catch(() => {})
  const flag = await soon.locator('.dl-flag.changed').textContent({ timeout: 10000 }).catch(() => '')
  const was = await soon.locator('.dl-flag.changed').getAttribute('title').catch(() => '')
  check(name, 'dialogue framed: a line reworded since the table read is marked, with the words heard', flag === 'changed since table read' && was.includes('Coming soon.'), `${JSON.stringify(flag)} ${JSON.stringify(was)}`)
  const unchanged = await frame.locator('.dl-row', { hasText: 'This is Peru' }).first().locator('.dl-flag.changed').count().catch(() => -1)
  check(name, 'dialogue framed: lines as heard are not marked', unchanged === 0)

  // Edit in place: the pencil, new words, Enter.
  await soon.hover()
  await soon.getByRole('button', { name: `Edit this line: ${SOON}` }).click({ timeout: 5000 }).catch(() => {})
  const box = frame.getByRole('textbox', { name: "The line's new words" })
  await box.fill('This place opens very soon.').catch(() => {})
  await page.screenshot({ path: path.join(out, `${name}-dialogue-edit.png`) })
  await box.press('Enter').catch(() => {})
  await page.waitForFunction(() => window.lines.length > 0, null, { timeout: 5000 }).catch(() => {})
  const saved = await page.evaluate(() => window.lines[0])
  check(name, 'dialogue framed: Edit sends lab.saveLine (place, key, from, to)', JSON.stringify(saved) === JSON.stringify({ place: 'peru', key: 'soon', from: SOON, to: 'This place opens very soon.' }), JSON.stringify(saved))
  // A Sparkle line with a "!" never leaves the page.
  await soon.hover()
  await soon.getByRole('button', { name: `Edit this line: ${SOON}` }).click({ timeout: 5000 }).catch(() => {})
  await box.fill('Soon!').catch(() => {})
  await box.press('Enter').catch(() => {})
  const bang = await frame.getByRole('alert').textContent({ timeout: 3000 }).catch(() => '')
  check(name, "dialogue framed: Sparkle's '!' is refused on the page", /over-excited/.test(bang) && (await page.evaluate(() => window.lines.length)) === 1, JSON.stringify(bang))
  await box.press('Escape').catch(() => {})

  // An onDevice line can't be written by the lab: Ask agent instead of Edit.
  const hub = frame.locator('.dl-row', { hasText: /a picture to explore Peru/ }).first()
  check(name, 'dialogue framed: an onDevice line offers Ask agent, not Edit', (await hub.getByRole('button', { name: /^Ask the agent to change this line/ }).count()) === 1 && (await hub.getByRole('button', { name: /^Edit this line/ }).count()) === 0)

  // Plan, then Record: lab.run (never tasks.run), and the run's events.
  await frame.getByRole('button', { name: 'Plan', exact: true }).click({ timeout: 10000 }).catch(() => {})
  const plan = await frame.getByTestId('dl-plan').textContent({ timeout: 5000 }).catch(() => '')
  check(name, 'dialogue framed: Plan shows the count and the cost', /^1 line to record in Peru · 1 OpenAI · about \$0\.01$/.test(plan), JSON.stringify(plan))
  await frame.getByRole('button', { name: 'Record 1 line' }).click({ timeout: 5000 }).catch(() => {})
  await page.waitForFunction(() => window.runs.length > 0, null, { timeout: 5000 }).catch(() => {})
  const run = await page.evaluate(() => window.runs[0])
  const calls = await page.evaluate(() => window.calls)
  check(name, 'dialogue framed: Record asks lab.run for voice.record (the page has no tasks.run)', JSON.stringify(run) === JSON.stringify({ taskId: 'voice.record', args: { place: 'peru' } }) && !calls.includes('tasks.run'), JSON.stringify(run))
  const status = () => frame.getByTestId('dl-run').textContent({ timeout: 3000 }).catch(() => '')
  const asking = await status()
  const r = { id: 'run-1', taskId: 'voice.record', args: { place: 'peru' } }
  await page.evaluate((x) => window.emit('task.progress', { ...x, state: 'running', progress: { value: 0.5, state: 'normal', label: 'Recorded 1 of 2' } }), r)
  await page.waitForTimeout(300)
  const halfway = await status()
  await page.evaluate((x) => window.emit('task.finished', { ...x, state: 'succeeded', changedFiles: ['src/world/places/peru/voice/x.mp3'] }), r)
  await page.waitForTimeout(500)
  const done = await status()
  check(name, 'dialogue framed: the run follows its events (confirm → progress → done)', /Confirm in DimSum|Checking/.test(asking) && halfway === 'Recorded 1 of 2 50%' && /^Recorded/.test(done), `${JSON.stringify(asking)} → ${JSON.stringify(halfway)} → ${JSON.stringify(done)}`)
  const subscribed = await page.evaluate(() => window.subscribed)
  check(name, 'dialogue framed: hears task.* and files.changed', ['task.progress', 'task.finished', 'files.changed'].every((e) => subscribed.includes(e)), subscribed.join(', '))
  // The take from before the recording was kept: Before and After on that line.
  const before = soon.getByRole('button', { name: 'Before' })
  const ab = await before.waitFor({ timeout: 5000 }).then(() => true, () => false)
  check(name, 'dialogue framed: Before and After on the re-recorded line', ab && (await soon.getByRole('button', { name: 'After' }).count()) === 1, done)
  if (ab) await before.click()
  await page.screenshot({ path: path.join(out, `${name}-dialogue-framed.png`) })
  check(name, 'dialogue framed: no page errors', errors.length === 0, errors.join(' | '))
  await context.close()
}

// M4: the agent loop from the page's side.
async function runAgentLoopFramed(browser, name) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const fetched = []
  page.on('request', (r) => fetched.push(r.url()))
  await page.goto(`http://localhost:${parentPort}/?m4&src=${encodeURIComponent(FEEL)}`)
  const frame = page.frameLocator('#lab')
  await frame.getByTestId('lab-where').waitFor({ timeout: 30000 }).catch(() => {})
  const save = frame.locator('.feel-actions .cl-btn.primary')
  await save.waitFor({ timeout: 30000 }).catch(() => {})

  // The agent is working: Save waits.
  await page.evaluate(() => { window.agentWorking = true })
  const up = frame.locator('.feel-knob').first().getByRole('button', { name: / up$/ })
  await up.waitFor({ timeout: 30000 }).catch(() => {})
  await up.click()
  await save.click()
  await page.waitForFunction(() => window.saves.length > 0, null, { timeout: 5000 }).catch(() => {})
  const toast = await frame.locator('.feel-toast').textContent({ timeout: 3000 }).catch(() => '')
  const label = await save.textContent().catch(() => '')
  check(name, 'M4 framed: a Save while the agent works says "Saves when the agent finishes" and waits', toast === 'Saves when the agent finishes' && label === 'Waiting…' && (await save.isDisabled()), `${JSON.stringify(toast)} · ${JSON.stringify(label)}`)
  await page.screenshot({ path: path.join(out, `${name}-m4-queued.png`) })
  // The turn ends; the extension writes it and tells the page.
  const edits = await page.evaluate(() => window.saves[0].edits)
  await page.evaluate((e) => window.notifyPage('lab.saved', { method: 'lab.saveKnobs', result: { saved: e, refused: [] } }), edits)
  const done = await frame.locator('.feel-toast', { hasText: /^Saved 1 into world\.ts$/ }).textContent({ timeout: 3000 }).catch(() => '')
  check(name, 'M4 framed: lab.saved after the turn says where it saved, and Save is back', Boolean(done) && (await save.textContent()) === 'Save', JSON.stringify(done))

  // Ask agent goes through lab.ask, with where the lab is; the page itself never touches the composer.
  await frame.getByRole('button', { name: 'Ask agent' }).click()
  await page.waitForFunction(() => window.asks.length > 0, null, { timeout: 5000 }).catch(() => {})
  const ask = await page.evaluate(() => window.asks[0])
  const calls = await page.evaluate(() => window.calls)
  check(name, 'M4 framed: Ask agent sends lab.ask with the note and where the lab is (no composer.setDraft)', /^Feel for #\/world\/peru\/river/.test(ask?.text ?? '') && ask?.here?.path?.startsWith('/#/world/peru/river') && ask.here.tab === 'feel' && !calls.includes('composer.setDraft'), JSON.stringify(ask)?.slice(0, 160))

  // lab.show → lab.navigate: in place (no new hello), and nothing off this origin.
  const hellos = await page.evaluate(() => window.hellos)
  const shown = await page.evaluate((p) => window.callPage('lab.navigate', { path: p }), DIALOGUE)
  const f = () => page.frame({ url: (u) => u.port === String(vitePort) })
  await page.waitForFunction((p) => window.heres.some((h) => h.path === p), DIALOGUE, { timeout: 10000 }).catch(() => {})
  check(name, 'M4 framed: lab.navigate opens the link in place (no reload)', shown?.ok === true && new URL(f().url()).hash === DIALOGUE.slice(1) && (await page.evaluate(() => window.hellos)) === hellos, `${JSON.stringify(shown)} ${new URL(f().url()).hash}`)
  const refused = await page.evaluate(() => Promise.all(['//evil.example/#/world', 'https://evil.example/', '/#/world\u0000'].map((p) => window.callPage('lab.navigate', { path: p }))))
  check(name, 'M4 framed: lab.navigate refuses another origin', refused.every((r) => r?.ok === false) && new URL(f().url()).hash === DIALOGUE.slice(1), JSON.stringify(refused))

  // A turn ends that changed Peru's lines.ts: the dialogue lab loads it again (at a fresh ?t= URL).
  const soon = frame.locator('.dl-row', { hasText: SOON })
  await soon.waitFor({ timeout: 30000 }).catch(() => {})
  await page.waitForFunction(() => window.subscribed.includes('agent.turn.finished'), null, { timeout: 5000 }).catch(() => {})
  const fresh = () => fetched.filter((u) => /\/places\/peru\/lines\.ts\?(?:import&)?(?:raw&)?t=\d+/.test(u)).length
  // A plan made before the turn counted the old words.
  await frame.getByRole('button', { name: 'Plan', exact: true }).click({ timeout: 5000 }).catch(() => {})
  const planned = await frame.getByTestId('dl-plan').waitFor({ timeout: 5000 }).then(() => true, () => false)
  const before = fresh()
  await page.evaluate(() => window.emit('agent.turn.finished', { id: 'turn-1', index: 1, outcome: 'completed', changedFiles: [{ path: 'src/world/places/peru/lines.ts', kind: 'modified' }] }))
  await page.waitForTimeout(1500)
  check(name, 'M4 framed: agent.turn.finished with a lines.ts loads that script again', fresh() > before && (await soon.count()) > 0, `${before} → ${fresh()} fresh loads`)
  check(name, 'M4 framed: ...and drops the plan made before it (Plan again)', planned && (await frame.getByTestId('dl-plan').count()) === 0 && (await frame.getByRole('button', { name: 'Plan', exact: true }).count()) === 1)
  const other = fresh()
  await page.evaluate(() => window.emit('agent.turn.finished', { id: 'turn-2', index: 2, outcome: 'completed', changedFiles: [{ path: 'README.md', kind: 'modified' }] }))
  await page.waitForTimeout(800)
  check(name, 'M4 framed: a turn that changed nothing of the lab reloads nothing', fresh() === other)

  // An Edit while the agent works waits; refused after the turn, it says why and Save comes back. Cancel lets it go.
  const box = frame.getByRole('textbox', { name: "The line's new words" })
  const editSoon = async (words) => {
    await soon.hover()
    await soon.getByRole('button', { name: `Edit this line: ${SOON}` }).click({ timeout: 5000 }).catch(() => {})
    await box.fill(words).catch(() => {})
    await box.press('Enter').catch(() => {})
  }
  const lineSave = frame.locator('.dl-edit-row .cl-btn.primary')
  await editSoon('This place opens very soon.')
  await frame.locator('.dl-edit-row', { hasText: 'Saves when the agent finishes.' }).waitFor({ timeout: 5000 }).catch(() => {})
  const waits = await frame.locator('.dl-edit-row').textContent({ timeout: 3000 }).catch(() => '')
  check(name, 'M4 framed: an Edit while the agent works waits ("Saves when the agent finishes."), its words locked', waits.includes('Saves when the agent finishes.') && (await lineSave.textContent()) === 'Waiting…' && (await lineSave.isDisabled()) && (await box.isDisabled()), JSON.stringify(waits))
  const sent = await page.evaluate(() => window.lines.at(-1))
  await page.evaluate((params) => window.notifyPage('lab.saved', { method: 'lab.saveLine', params, result: { saved: false, reason: 'failed', message: 'Disk full' } }), sent)
  const why = await frame.locator('.dl-edit-row [role="alert"]').textContent({ timeout: 3000 }).catch(() => '')
  check(name, 'M4 framed: refused after the turn, it says why and Save comes back (the words stay)', why === 'Disk full' && (await lineSave.textContent()) === 'Save' && !(await lineSave.isDisabled()) && (await box.inputValue()) === 'This place opens very soon.', JSON.stringify(why))
  // Saved after the turn: the editor closes (only on its own save's answer, not on the line changing meanwhile).
  await box.press('Enter').catch(() => {})
  await page.waitForFunction(() => window.lines.length >= 2, null, { timeout: 5000 }).catch(() => {})
  const again = await page.evaluate(() => window.lines.at(-1))
  await page.evaluate((params) => window.notifyPage('lab.saved', { method: 'lab.saveLine', params: { ...params, to: 'Something else.' }, result: { saved: true, changed: true } }), again)
  await page.waitForTimeout(300)
  const stillOpen = (await box.count()) === 1
  await page.evaluate((params) => window.notifyPage('lab.saved', { method: 'lab.saveLine', params, result: { saved: true, changed: true } }), again)
  const closed = await box.waitFor({ state: 'detached', timeout: 3000 }).then(() => true, () => false)
  check(name, 'M4 framed: the waiting Edit closes when its own save goes in (another save of that line leaves it open)', stillOpen && closed)
  await editSoon('This place opens very very soon.')
  await frame.getByRole('button', { name: 'Cancel', exact: true }).click({ timeout: 3000 }).catch(() => {})
  await soon.hover()
  await soon.getByRole('button', { name: `Edit this line: ${SOON}` }).click({ timeout: 5000 }).catch(() => {})
  await box.fill('Again.').catch(() => {})
  check(name, 'M4 framed: Cancel while it waits closes the editor; opened again, Save works', (await lineSave.textContent()) === 'Save' && !(await lineSave.isDisabled()))
  await box.press('Escape').catch(() => {})

  // A character's levers while the agent works: Waiting…, then a refusal says why and Save levers comes back.
  await page.evaluate(() => window.callPage('lab.navigate', { path: '/#/world/dialogue/peru/@pepa' }))
  await frame.getByRole('button', { name: 'Edit levers' }).click({ timeout: 15000 }).catch(() => {})
  await frame.getByRole('spinbutton', { name: /Pitch/ }).fill('1.5').catch(() => {})
  const saveLevers = frame.locator('.dl-levers .cl-btn.primary')
  await saveLevers.click({ timeout: 5000 }).catch(() => {})
  await frame.locator('.dl-levers .dl-edit-row', { hasText: 'Saves when the agent finishes.' }).waitFor({ timeout: 5000 }).catch(() => {})
  const leverWait = await frame.locator('.dl-levers .dl-edit-row').textContent({ timeout: 3000 }).catch(() => '')
  check(name, 'M4 framed: Save levers while the agent works waits', leverWait.includes('Saves when the agent finishes.') && (await saveLevers.textContent()) === 'Waiting…', JSON.stringify(leverWait))
  const cast = await page.evaluate(() => window.casts?.at(-1))
  await page.evaluate((params) => window.notifyPage('lab.saved', { method: 'lab.saveCast', params, result: { saved: false, reason: 'changed', message: 'pitch changed since you opened it' } }), cast)
  const leverWhy = await frame.locator('.dl-levers [role="alert"]').textContent({ timeout: 3000 }).catch(() => '')
  check(name, 'M4 framed: refused after the turn, the levers say why and Save levers comes back', leverWhy === 'pitch changed since you opened it' && (await saveLevers.textContent()) === 'Save levers', JSON.stringify(leverWhy))
  await page.screenshot({ path: path.join(out, `${name}-m4-turn.png`) })
  check(name, 'M4 framed: no page errors', errors.length === 0, errors.join(' | '))
  await context.close()
}

async function runPlain(browser, name) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  if (name === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: game })
  const page = await context.newPage()
  page.on('dialog', (d) => void d.accept())
  const start = Date.now()
  await page.goto(game + LAB)
  await page.locator('.lab-bar').waitFor({ timeout: 30000 })
  check(name, 'plain: lab opens without the Splash', (await page.getByRole('button', { name: /let's play/i }).count()) === 0)
  await page.waitForTimeout(Math.max(0, 700 - (Date.now() - start)))
  check(name, 'plain: no DimSum badge after 300 ms', (await page.getByTestId('lab-where').count()) === 0 && (await page.locator('.lab-bar.framed').count()) === 0)
  const copy = page.locator('.dl-copy').first()
  await copy.click({ timeout: 10000 })
  const toast = await page.getByText(/copied|Copy the text from the dialog/i).first().textContent({ timeout: 5000 }).catch(() => '')
  check(name, 'plain: Copy still works', Boolean(toast), JSON.stringify(toast))
  check(name, 'plain: the dialogue lab has no Edit, Plan or Record', (await page.getByRole('button', { name: /^Edit this line/ }).count()) === 0 && (await page.getByTestId('dl-studio').count()) === 0 && (await page.locator('.dl-flag.changed').count()) === 0)
  await page.screenshot({ path: path.join(out, `${name}-plain.png`) })

  const feel = await context.newPage()
  await feel.goto(game + FEEL)
  await feel.locator('.feel-panel').waitFor({ timeout: 30000 }).catch(() => {})
  await feel.waitForTimeout(700)
  check(name, 'plain: the feel lab keeps Copy for agent, no Save or Ask', (await feel.getByRole('button', { name: 'Copy for agent' }).count()) === 1 && (await feel.getByRole('button', { name: 'Save', exact: true }).count()) === 0 && (await feel.getByRole('button', { name: 'Ask agent' }).count()) === 0)

  const kid = await context.newPage()
  await kid.goto(`${game}/#/world`)
  const splash = await kid.getByRole('button', { name: /let's play/i }).waitFor({ timeout: 15000 }).then(() => true, () => false)
  check(name, 'plain: kid route still starts at the Splash', splash)
  await context.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed`)
process.exit(failed.length ? 1 : 0)
