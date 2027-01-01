// Shared helpers for the QA scripts (qa-screens, qa-motion, qa-pacing). Run `npm run build` first: they serve dist/.
// WebKit is the default because Kaylee's iPad runs Safari; pass --chromium to compare.
import { chromium, webkit } from '@playwright/test'
import { spawn } from 'node:child_process'
import { globSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { loadWorld, worldLink } from './world-registry.mjs'

export const root = path.resolve(import.meta.dirname, '..')
export const out = path.join(root, 'qa-output')
export const args = process.argv.slice(2)
export const flag = (name) => args.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=')
export const browserName = args.includes('--chromium') ? 'chromium' : 'webkit'
const browserType = browserName === 'chromium' ? chromium : webkit

export const VIEWPORTS = [
  { name: 'ipad-portrait', width: 820, height: 1180 },
  { name: 'ipad-landscape', width: 1180, height: 820 },
  { name: 'ipadpro-portrait', width: 1024, height: 1366 },
  { name: 'ipadpro-landscape', width: 1366, height: 1024 },
  { name: 'iphone-portrait', width: 390, height: 844 },
  { name: 'iphone-landscape', width: 844, height: 390 },
  { name: 'iphonemax-portrait', width: 430, height: 932 },
  { name: 'desktop', width: 1440, height: 900, desktop: true },
  { name: 'laptop', width: 1280, height: 720, desktop: true },
]

const SLOTS = 2
const lockDir = (slot) => path.join(tmpdir(), `kaylee-gamepack-qa-${slot}.lock`)
const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return e.code === 'EPERM'
  }
}

const readInfo = (dir) => {
  try {
    return JSON.parse(readFileSync(path.join(dir, 'info'), 'utf8'))
  } catch {
    return null
  }
}

/**
 * Takes over a slot whose owner (deadPid) is gone. Renaming is atomic, so of several waiters only one wins; the
 * winner checks what it moved really was the dead lock (a delayed waiter may have grabbed a fresh one) and puts it back if not.
 */
function reclaim(dir, deadPid) {
  const moved = `${dir}.${process.pid}.stale`
  try {
    renameSync(dir, moved)
  } catch {
    return // someone else reclaimed it first
  }
  if (readInfo(moved)?.pid !== deadPid) {
    try {
      renameSync(moved, dir)
      return
    } catch {
      /* the slot was re-taken meanwhile; fall through and drop our copy */
    }
  }
  rmSync(moved, { recursive: true, force: true })
}

/**
 * At most SLOTS QA runs at a time on this machine, across every worktree and agent: WebKit is CPU-heavy, so more
 * parallel runs time each other out. Waits for a free slot; a slot left by a dead process is taken over.
 * Returns { slot, release }; the slot number offsets the port so two runs of the same script don't clash.
 */
async function acquireSlot() {
  let told = false
  for (;;) {
    let holder = null
    for (let slot = 0; slot < SLOTS; slot++) {
      const dir = lockDir(slot)
      try {
        mkdirSync(dir)
        writeFileSync(path.join(dir, 'info'), JSON.stringify({ pid: process.pid, cwd: root, script: path.basename(process.argv[1] ?? '') }))
        let released = false
        const release = () => {
          if (released) return
          released = true
          process.removeListener('exit', release)
          // Only remove our own lock: a successor may already hold this slot.
          if (readInfo(dir)?.pid === process.pid) rmSync(dir, { recursive: true, force: true })
        }
        process.on('exit', release)
        for (const sig of ['SIGINT', 'SIGTERM']) process.once(sig, () => process.exit(1))
        return { slot, release }
      } catch (e) {
        if (e.code !== 'EEXIST') throw e
      }
      holder = readInfo(dir)
      if (!holder) continue // its owner is still writing the info
      if (!alive(holder.pid)) {
        reclaim(dir, holder.pid)
        slot-- // try this slot again
      }
    }
    if (!told) console.log(`QA is busy (${SLOTS} runs at once${holder ? `, e.g. ${holder.script} in ${holder.cwd}` : ''}); waiting for a free slot...`)
    told = true
    await new Promise((r) => setTimeout(r, 2000))
  }
}

/** Takes a QA slot, then serves dist/ with vite preview; returns { base, stop } (stop also frees the slot). */
export async function serve(basePort) {
  const { slot, release } = await acquireSlot()
  // A port someone else's preview server already holds (another checkout's leftover) makes ours exit at once, while
  // theirs answers the fetch: the run would screenshot their build. So the page must be our own dist/index.html, and
  // if our server quits, the next port.
  const ours = readFileSync(path.join(root, 'dist/index.html'), 'utf8')
  for (let tries = 0; tries < 8; tries++) {
    const port = basePort + slot * 100 + tries * 7
    const server = spawn('npx', ['vite', 'preview', '--port', String(port), '--strictPort'], { cwd: root, stdio: 'ignore' })
    let exited = false
    server.on('exit', () => (exited = true))
    const stop = () => {
      server.kill()
      release()
    }
    const base = `http://localhost:${port}/`
    for (let i = 0; i < 80 && !exited; i++) {
      await new Promise((r) => setTimeout(r, 250))
      try {
        const res = await fetch(base)
        if (res.ok && (await res.text()) === ours && !exited) return { base, stop }
      } catch {
        /* not up yet */
      }
    }
    server.kill()
    if (!exited) {
      release()
      throw new Error(`Server did not start at ${base}`)
    }
    console.log(`Port ${port} is taken by another server; trying the next one.`)
  }
  release()
  throw new Error(`No free port near ${basePort + slot * 100}`)
}

/**
 * Codex's macOS sandbox (seatbelt) blocks the window server, so WebKit and Chromium abort on launch and macOS
 * pops a "Playwright quit unexpectedly" dialog. Stop before spawning the browser and say how to rerun it.
 */
export function assertCanLaunchBrowser() {
  if (process.env.CODEX_SANDBOX !== 'seatbelt') return
  // Throw (not exit) so callers' finally blocks still stop the preview server they started.
  throw new Error(
    "Browsers can't start inside Codex's sandbox. Rerun this as one plain command with no redirect, pipe, heredoc or\n" +
      "`;` (for example `node scripts/reel.mjs ...`) so the `node` allow rule in .codex/rules runs it outside the\n" +
      'sandbox, or request escalated permissions for it.',
  )
}

export const launch = () => {
  assertCanLaunchBrowser()
  return browserType.launch()
}

/** A touch-screen context like the real device (Chromium and WebKit both support isMobile); desktops get a mouse. */
export function device(browser, vp, extra = {}) {
  const touch = !vp.desktop
  return browser.newContext({ viewport: { width: vp.width, height: vp.height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 2, ...extra })
}

/** Open the app on its home screen and tap Sparkle (the first tap unlocks audio on the iPad). */
export async function openApp(page, base) {
  await page.goto(base)
  await page.getByRole('button', { name: 'Sparkle', exact: true }).click({ timeout: 5000 }).catch(() => {})
}

/** Tap the full-screen story overlay (StoryBeat) away if it is showing, or hold a ride's ⏭ (kit/SkipButton; not a film's). */
export async function skip(page) {
  const b = page.getByRole('button', { name: 'Skip', exact: true })
  const ride = page.locator('button[aria-label="Hold to skip"]:not([data-film] *)')
  if (await b.isVisible().catch(() => false)) await b.click({ force: true }).catch(() => {})
  else if (await ride.isVisible().catch(() => false)) await ride.click({ force: true, delay: 900 }).catch(() => {})
  await page.waitForTimeout(700)
}

export const pad = (n) => String(n).padStart(2, '0')

/** 12 frames ([{ t, buf }], evenly picked) in a 4x3 grid, each stamped with its time in seconds, saved as a PNG. */
export async function filmstrip(frames, file) {
  const picks = Array.from({ length: 12 }, (_, i) => frames[Math.round((i * (frames.length - 1)) / 11)])
  const w = 320
  const meta = await sharp(picks[0].buf).metadata()
  const h = Math.round((meta.height / meta.width) * w)
  const tiles = await Promise.all(
    picks.map(async ({ t, buf }) => {
      const label = Buffer.from(`<svg width="${w}" height="${h}"><rect x="4" y="4" width="62" height="24" rx="8" fill="rgba(0,0,0,.55)"/><text x="12" y="22" font-family="sans-serif" font-size="16" fill="#fff">${t.toFixed(2)}s</text></svg>`)
      return sharp(buf).resize(w, h).composite([{ input: label }]).png().toBuffer()
    }),
  )
  await sharp({ create: { width: 4 * w + 12, height: 3 * h + 8, channels: 3, background: '#fff' } })
    .composite(tiles.map((input, i) => ({ input, left: (i % 4) * (w + 4), top: Math.floor(i / 4) * (h + 4) })))
    .png()
    .toFile(file)
}

// ---- Scenarios: each country's (and activity's) own qa.mjs, so adding an activity never edits these scripts.

/** The viewport the running script films or plays at (qa-motion and qa-pacing set it before loading scenarios). */
export const vp = { name: '', width: 0, height: 0 }

// Kaylee's boat trip photo on Agong's wall, as if she had finished a trip (a drawn stand-in: pink sky, the nail, three
// friends), for the photo wall's screens. Runs in the page (`seed: seedWall`).
export function seedWall() {
  const c = document.createElement('canvas')
  c.width = 320
  c.height = 240
  const g = c.getContext('2d')
  const sky = g.createLinearGradient(0, 0, 0, 240)
  sky.addColorStop(0, '#A98FE8')
  sky.addColorStop(0.6, '#FF9DC0')
  sky.addColorStop(1, '#5FC7B4')
  g.fillStyle = sky
  g.fillRect(0, 0, 320, 240)
  g.fillStyle = '#8A7FA8'
  g.fillRect(150, 60, 26, 130)
  g.fillStyle = '#FF8FB8'
  for (const x of [90, 220, 250]) {
    g.beginPath()
    g.arc(x, 180, 22, 0, 7)
    g.fill()
  }
  localStorage.setItem('kaylee-gamepack:/:saved:thailand-photo-wall', JSON.stringify([{ trip: 'boat-trip', src: c.toDataURL('image/jpeg', 0.8), at: '2026-10-20' }]))
}

/** Tap a 3D scene's DOM tap target (engine3d/Anchors.tsx) by its id. */
export const tapAnchor = (page, id) => page.locator(`[data-anchor="${id}"]`).click({ force: true }).catch(() => {})

/** `n` points in a loose circle around [0, y] (fractions of a target's radius), for strokes and sweeps. */
export const around = (n, y) => Array.from({ length: n }, (_, i) => [Math.cos(i * 0.5) * 0.9, y + Math.sin(i * 0.5) * 0.4])

/**
 * The `screens`, `pacing` or `motion` lists of every src/world/places/<id>/qa.mjs and every activity's own qa.mjs, in
 * folder order (and the home screen's, src/world/home/). Each is an array of the same shape the script's own
 * central list uses.
 */
export async function loadScenarios(kind) {
  const files = globSync(['src/world/home/qa.mjs', 'src/world/places/**/qa.mjs'], { cwd: root }).sort()
  const all = []
  for (const f of files) all.push(...((await import(pathToFileURL(path.join(root, f)).href))[kind] ?? []))
  return all
}

/** The path part of a #/world link (`#/world/italy/venice/cruise?x=1` -> `#/world/italy/venice/cruise`). */
const pagePart = (hash) => hash.split('?')[0]

/**
 * Activities (and hubs and finales) no scenario reaches yet, each with its section links, so a new activity is
 * screenshotted and auto-played before anyone writes it a qa.mjs. `covered` is the list of hashes already in use.
 */
export async function uncovered(covered) {
  const pages = covered.map(pagePart)
  const out = []
  for (const p of await loadWorld()) {
    for (const a of p.activities) {
      const at = `#/world/${p.id}/${a.id}`
      if (!a.sections || pages.some((h) => h === at || h.startsWith(`${at}/`))) continue
      const extra = a.kind === 'finale' ? { stamps: 'all' } : {}
      out.push({ place: p.id, activity: a.id, kind: a.kind, hash: worldLink(p.id, a.id, undefined, extra), sections: a.sections.sections.map((s) => ({ id: s.id, hash: worldLink(p.id, a.id, s.id, extra) })) })
    }
  }
  return out
}
