#!/usr/bin/env node
// Checks the lab's DimSum page bridge (src/world/labs/bridge/) without DimSum: a fixture parent page on another origin
// speaks protocol 1 (hello → port → initialize) and frames the lab, as DimSum's LocalPreview does.
//
//   node scripts/qa-lab-bridge.mjs            # WebKit and Chromium
//   node scripts/qa-lab-bridge.mjs --webkit   # one of them
//
// Framed: the worktree·branch badge shows, `lab.here` fires (also on history.replaceState, which fires no hashchange),
// and the lab opens without the Splash. Plain (a normal tab, like Pages or the iPad): no bridge, no DimSum UI, Copy
// still works, and kid routes still start at the Splash. Screenshots go to qa-output/lab-bridge/.
import { chromium, webkit } from '@playwright/test'
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync } from 'node:fs'
import net from 'node:net'
import path from 'node:path'
import { assertCanLaunchBrowser, root } from './qa-lib.mjs'

const out = path.join(root, 'qa-output', 'lab-bridge')
mkdirSync(out, { recursive: true })
const only = process.argv.includes('--webkit') ? ['webkit'] : process.argv.includes('--chromium') ? ['chromium'] : ['webkit', 'chromium']
const LAB = '/#/world/dialogue/thailand'
const WORKSPACE = { name: 'wb-lab-test', branch: 'lab/bridge-check', worktree: true }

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

// The parent page: DimSum's half of protocol 1, with only `lab.here` offered, as the lab extension does in M1.
const fixture = (src) => `<!doctype html><meta charset="utf-8"><title>DimSum fixture</title>
<style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%}</style>
<iframe id="lab" src="${src}" sandbox="allow-scripts allow-same-origin allow-forms" allow="autoplay; fullscreen; clipboard-write"></iframe>
<script>
  window.heres = []; window.hellos = 0; window.calls = [];
  const frame = document.getElementById('lab');
  addEventListener('message', (event) => {
    const d = event.data;
    if (event.source !== frame.contentWindow || d?.dimsum !== 'local-preview.hello' || d.protocol !== 1) return;
    window.hellos++;
    const { port1, port2 } = new MessageChannel();
    let ready = false;
    port1.onmessage = ({ data }) => {
      if (data?.jsonrpc !== '2.0' || data.id === undefined) return;
      window.calls.push(data.method);
      const reply = (result) => port1.postMessage({ jsonrpc: '2.0', id: data.id, result });
      const error = (code, message) => port1.postMessage({ jsonrpc: '2.0', id: data.id, error: { code, message } });
      if (data.method === 'initialize') {
        ready = true;
        return reply({ protocol: 1, methods: ['lab.here', 'clipboard.writeText', 'notify'], events: ['service.state'],
          context: { app: 'dimsum', workspace: ${JSON.stringify(WORKSPACE)}, theme: 'light', extension: { lab: 1 } } });
      }
      if (!ready) return error(-32002, 'initialize first');
      if (data.method === 'lab.here') { window.heres.push(data.params); return reply({ ok: true }); }
      if (data.method === 'events.subscribe' || data.method === 'events.unsubscribe') return reply(null);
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
  await page.screenshot({ path: path.join(out, `${name}-plain.png`) })

  const kid = await context.newPage()
  await kid.goto(`${game}/#/world`)
  const splash = await kid.getByRole('button', { name: /let's play/i }).waitFor({ timeout: 15000 }).then(() => true, () => false)
  check(name, 'plain: kid route still starts at the Splash', splash)
  await context.close()
}

const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed`)
process.exit(failed.length ? 1 : 0)
