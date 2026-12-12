#!/usr/bin/env node
// The lab inside real DimSum, driven by Playwright the way DimSum's own QA does (its scripts/qa-services.mjs): a
// throwaway DimSum profile (never your ~/.dimsum or your windows) opens this worktree with a tab per lab (and one old
// Lab tab, from before they were apart; .dimsum/extensions/lab/), trusts it, says yes to "Run task?" and "Share on your network?", and checks:
//
// - the `dev` service starts on its own port in this folder (after `deps`), and the lab's tab says "Starting lab…";
// - the + menu offers the four labs; each tab shows its own lab, alone (no web lab bar), and keeps its place when you look
//   at another; the old Lab tab becomes the lab it was left on; a page that leaves its lab offers "Back to the lab";
// - the frame skips the Splash, and audio runs in the frame with no gesture;
// - `lab.here` lands in view.state.path (also on replaceState), a frame reload keeps its place, and so does a restart;
// - "Open on iPad" shares the server and shows a QR of lanUrl + the current path;
// - (M2) the agent is folded and not made yet: the first Ask agent makes it (a child view), fills its prompt and opens it
//   beside the lab, and opening, folding or resizing it never reloads the lab (the frame stays mounted); its terminal pane is tall enough to read
//   a permission prompt; the feel lab's Save writes poles/slide's slide.ts (one line) and HMR keeps the slider; Ask
//   agent fills the agent's draft and the `lab` chip, focuses the prompt, and nothing is sent (no CLI starts). slide.ts
//   is put back afterwards.
// - (M3) the dialogue lab: Edit writes Peru's `soon` line into lines.ts (one line) and marks it "changed since table
//   read"; Plan runs voice.plan and counts it (1 line, about a cent); Record asks for the missing keys in DimSum's own
//   Settings field, and a "no" in DimSum's confirm runs nothing. A fake voice.record (.dimsum/tasks.local.json, free)
//   then shows its progress on the page and in the drawer under the lab, and the drawer's Cancel stops it. Last, the
//   real voice.record records that ONE line with OpenAI (transcription check on, about a cent) and the line plays its
//   Before and After takes. lines.ts, voice-lines.json, the voice map and the clips are put back afterwards. Needs
//   OPENAI_API_KEY and ELEVENLABS_API_KEY in the environment (`set -a; source .env; set +a`); typed into the throwaway
//   profile's Settings field, which is deleted at the end. --only=m3 runs just this part; QA_NO_PAID=1 skips the real
//   recording.
// - (M4) the agent loop, on DimSum's own simulated Claude Code (its scripts/fixtures/claude-hooks-cli.mjs: no model, no
//   network): a Save while the agent waits for permission says "Saves when the agent finishes" and writes slide.ts only
//   once the turn ends (so the turn didn't change it); a turn that ends while another tab is shown marks the lab's tab
//   unseen; a turn that edits files opens the Changes drawer with each file's diff, and Undo turn (DimSum's dialog)
//   puts them back; `dimsum command call lab.capture | lab.here | lab.consoleErrors | lab.show | lab.open` work from that session
//   (another lab's link opens that lab's tab).
//   QA_REAL_AGENT=1 then relaunches with the real Claude Code (haiku, low effort) for ONE prompt: "set slideSteer.slide
//   to 7" and a lab.capture; the knob reloads in the lab, the drawer shows the diff, Undo restores. slide.ts is put back.
//   --only=m4 runs just this part.
// - (M5) the character lab: Save writes qa-output/lab/nick-wave.png; Attach and Ask agent put the studio's PNG on the
//   agent's prompt (Ask with the note and the `lab` chip naming dad-model.ts); Dad's Colors writes one line into
//   dad-colors.json and Recolor runs the real dad.texture (free, local): dad.glb changes, the old Dad stands beside the
//   new one in the same pose, and the drawer shows qa-output/lab/dad-colors.png. Contact sheet runs the real
//   qa.art-pass (a build first); while it builds, the Run menu's verify is off (dist/ clash), then the drawer shows the
//   sheet. The camera lab's Ask agent attaches a capture. dad.glb and dad-colors.json are put back. --only=m5 runs just
//   this part (after M2's checks of the frame).
// - (M6) Open on iPad, this exact view: the lab moves to a feel link with state, and the card's QR carries it (and
//   follows the lab while open). With an open PR for this branch (DimSum's own lookup, `workspace.review`, the same PR
//   `gh` finds), the card offers its preview at that path, and the preview answers; with none, no preview tab. Then
//   This Mac: share, lanUrl + the same path, stop sharing. --only=m6 runs just this part.
// With --second=<folder> (another worktree of this repo), both run side by side on different ports.
//
// --only=m2 runs the tabs, the agent beside the lab and the restart, without M3 to M5.
//
//   node scripts/qa-lab-dimsum.mjs [--dimsum=~/repos/dimsum] [--folder=/path/to/worktree] [--second=/path/to/worktree] [--only=m2|m3|m4|m5|m6]
//
// Needs a built DimSum checkout (`npm run build` there). Screenshots go to qa-output/lab-dimsum/.
import { _electron as electron } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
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
const onlyM2 = arg('only') === 'm2'
const onlyM3 = arg('only') === 'm3'
const onlyM4 = arg('only') === 'm4'
const onlyM5 = arg('only') === 'm5'
const onlyM6 = arg('only') === 'm6'
// DimSum's simulated Claude Code (M4): every launch but the real agent run uses it, so nothing reaches a model.
const fixtureCli = path.join(profile, 'fixture-claude')
const agentLog = path.join(profile, 'agent-fixture.jsonl')
writeFileSync(fixtureCli, `#!/bin/sh\nexec '${process.execPath}' '${path.join(dimsum, 'scripts/fixtures/claude-hooks-cli.mjs')}' "$@"\n`, { mode: 0o755 })
writeFileSync(agentLog, '')
mkdirSync(path.join(profile, 'claude-config'), { recursive: true })
mkdirSync(path.join(profile, 'usage-fixtures'), { recursive: true })
writeFileSync(path.join(profile, 'usage-fixtures', 'claude.json'), JSON.stringify({ status: 401 }))
const hasLan = Object.values(networkInterfaces()).flat().some((i) => i && i.family === 'IPv4' && !i.internal)

/** The labs' tabs, by view id here (`lab.<id>` is each one's view type). */
const LABS = { characters: 'Characters', camera: 'Camera', feel: 'Feel', dialogue: 'Dialogue' }
const workspaces = [
  // (M4) "Other": a second tab, to look away from the Lab while its agent works.
  { id: 'kg', name: path.basename(root), path: root, activeViewId: 'dialogue', views: [...Object.entries(LABS).map(([id, title]) => ({ id, workspaceId: 'kg', type: `lab.${id}`, title, state: {} })), { id: 'old', workspaceId: 'kg', type: 'lab.view', title: 'Lab', state: { path: '/#/world/peru/river?feel=1' } }, { id: 'other', workspaceId: 'kg', type: 'agent', title: 'Other', state: {} }] },
  ...(second ? [{ id: 'kg2', name: path.basename(second), path: second, activeViewId: 'lab2', views: [{ id: 'lab2', workspaceId: 'kg2', type: 'lab.dialogue', title: 'Dialogue', state: { path: '/#/world/dialogue/thailand' } }] }] : []),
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

async function launch({ realAgent = false } = {}) {
  const fixture = realAgent ? {} : { WORKBENCH_CLAUDE_PATH: fixtureCli, CLAUDE_CONFIG_DIR: path.join(profile, 'claude-config'), WORKBENCH_AI_USAGE_FIXTURES: path.join(profile, 'usage-fixtures'), LIFECYCLE_QA_LOG: agentLog }
  const app = await electron.launch({ executablePath, args: [dimsum], cwd: dimsum, env: env(fixture) })
  const page = await app.firstWindow()
  page.setDefaultTimeout(20_000)
  await app.evaluate(({ dialog }) => {
    globalThis.qaDialogs = []
    dialog.showMessageBox = async (...args) => {
      const options = args.length > 1 ? args[1] : args[0]
      globalThis.qaDialogs.push({ title: options.title, message: options.message, detail: options.detail })
      // Recording (M3): the answers the check queued, else Cancel, so nothing paid ever runs by accident.
      if (options.title === 'Run task?' && /^Run Record voice lines/.test(options.message)) return { response: globalThis.qaRecordAnswers?.shift() ?? 1, checkboxChecked: false }
      // Run task? and Share on your network?: yes (0). The trust question: Trust (1).
      if (options.title === 'Run task?' || options.title === 'Share on your network?') return { response: 0, checkboxChecked: false }
      return { response: 1, checkboxChecked: false }
    }
  })
  const shot = async (name) => {
    await page.waitForTimeout(300)
    const take = () => app.evaluate(async ({ BrowserWindow }) => {
      const w = BrowserWindow.getAllWindows()[0]
      const [width, height] = w.getContentSize()
      return (await w.capturePage()).resize({ width, height }).toPNG()
    })
    // Electron now and then fails a capture (UnknownVizError): a missing picture shouldn't end the run.
    const bytes = await take().catch(() => page.waitForTimeout(1000).then(take)).catch((e) => console.log(`  (no ${name}.png: ${e.message.split('\n')[0]})`))
    if (!bytes) return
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

// ── M3: the dialogue lab's Edit, Plan and Record, the cost gate and the drawer ──
const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8' })
async function m3({ app, page, shot, until, devUrl }) {
  const LINES = path.join(root, 'src/world/places/peru/lines.ts')
  const LOCAL = path.join(root, '.dimsum/tasks.local.json')
  const MARK = path.join(out, 'fake-record-ticks')
  const OLD = 'This place opens soon.'
  const NEW = 'This place opens very soon.'
  const KEYS = ['OPENAI_API_KEY', 'ELEVENLABS_API_KEY']
  if (KEYS.some((k) => !process.env[k])) return check('M3: keys in the environment', false, `set ${KEYS.join(' and ')} (source .env)`)
  const clean = git('status', '--porcelain', '--', 'src').trim()
  if (clean) return check('M3: src/ is clean before the recording check', false, clean)
  const original = readFileSync(LINES, 'utf8')
  const definitions = () => page.evaluate((r) => window.workbench.tasks.definitions(r), root)
  const runs = async () => (await page.evaluate(() => window.workbench.tasks.list())).filter((r) => r.taskId === 'voice.record' && r.root === root)
  // The fake recording: free, slow, writes how far it got, shows DimSum's progress (OSC 9;4) and a label (OSC 2).
  const fake = {
    label: 'Record voice lines',
    description: 'QA fake (scripts/qa-lab-dimsum.mjs): counts to 20, records nothing.',
    command: ['node', '-e', "const fs=require('fs');let i=0;const t=setInterval(()=>{i++;fs.writeFileSync(process.argv[1],String(i));process.stdout.write('\\x1b]9;4;1;'+i*5+'\\x07\\x1b]2;Recorded '+i+' of 20\\x07line '+i+' of 20\\n');if(i===20)clearInterval(t)},600)", MARK.replace(root + '/', ''), '${place}'],
    args: { place: { type: 'string', pattern: '[a-z]+' } },
    secrets: KEYS,
    confirm: { reason: 'QA fake: spends nothing.' },
    concurrency: 'queue',
  }
  rmSync(MARK, { force: true })
  writeFileSync(LOCAL, JSON.stringify({ version: 1, tasks: { 'voice.record': fake } }, null, 2))
  try {
    const layered = await until(async () => (await definitions()).tasks.find((t) => t.id === 'voice.record')?.layer === 'local', 'the fake voice.record', 20_000).catch(() => false)
    check('M3: tasks.local.json replaces voice.record (the free fake)', layered)
    const lab = await showLab(page, until, 'dialogue')
    await lab.evaluate(() => { location.hash = '#/world/dialogue/peru/_other' })
    const row = (text) => frameOn(page, devUrl).locator('.dl-row', { hasText: text }).first()
    await row(OLD).waitFor({ timeout: 60_000 })
    await until(async () => (await frameOn(page, devUrl).locator('[data-testid="dl-studio"]').count()) === 1, 'the Plan bar', 20_000).catch(() => {})
    check('M3: a line as heard has no mark', (await row(OLD).locator('.dl-flag.changed').count()) === 0)

    // Edit in place.
    await row(OLD).hover()
    await row(OLD).getByRole('button', { name: `Edit this line: ${OLD}` }).click()
    const box = frameOn(page, devUrl).getByRole('textbox', { name: "The line's new words" })
    await box.fill(NEW)
    await shot('12-dialogue-edit')
    await box.press('Enter')
    const written = await until(async () => readFileSync(LINES, 'utf8') !== original && readFileSync(LINES, 'utf8'), 'lines.ts to change', 15_000).catch(() => '')
    const diff = written ? written.split('\n').filter((l, i) => l !== original.split('\n')[i]).map((l) => l.trim()) : []
    check('M3: Edit writes the line into lines.ts (one line)', diff.length === 1 && diff[0] === `soon: '${NEW}',`, JSON.stringify(diff))
    const mark = await until(async () => (await row(NEW).locator('.dl-flag.changed').textContent().catch(() => '')) || undefined, 'the changed mark', 20_000).catch(() => '')
    check('M3: the edited line shows its new words, "changed since table read"', mark === 'changed since table read', JSON.stringify(mark))

    // Plan: the free voice.plan task against the stale line.
    await frameOn(page, devUrl).getByRole('button', { name: 'Plan', exact: true }).click()
    const plan = await until(async () => (await frameOn(page, devUrl).getByTestId('dl-plan').textContent().catch(() => '')) || undefined, 'the plan', 60_000).catch(() => '')
    check('M3: Plan counts the stale line and its cost (voice.plan)', /^1 line to record in Peru · 1 OpenAI · about \$0\.01$/.test(plan), JSON.stringify(plan))
    const file = path.join(root, 'qa-output/lab/voice-plan-peru.json')
    const planned = existsSync(file) && JSON.parse(readFileSync(file, 'utf8'))
    check('M3: the plan file names the line, why and which run wrote it', planned?.lines?.[0]?.text === NEW && planned.lines[0].why === 'new' && Boolean(planned.run), JSON.stringify(planned?.lines?.[0]))
    await shot('13-dialogue-plan')

    // Record with no keys set: DimSum's own field asks for each, then DimSum's confirm: "no" runs nothing.
    await app.evaluate(() => { globalThis.qaRecordAnswers = [1] })
    const record = () => frameOn(page, devUrl).getByRole('button', { name: 'Record 1 line' })
    await record().click()
    for (const key of KEYS) {
      const dialog = page.getByRole('dialog', { name: `Set ${key}` })
      const asked = await dialog.waitFor({ timeout: 15_000 }).then(() => true, () => false)
      check(`M3: Record asks for ${key} in DimSum's Settings field`, asked)
      if (!asked) break
      if (key === KEYS[0]) await shot('14-secret-field')
      await dialog.getByLabel('Value').fill(process.env[key])
      await dialog.getByRole('button', { name: 'Save' }).click()
      await dialog.waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {})
    }
    // Settings stays open on Secrets: Done closes it.
    await page.locator('.settings-done').click({ timeout: 5000 }).catch(() => page.keyboard.press('Escape'))
    await page.locator('.settings-overlay').waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {})
    const declined = await until(async () => {
      const t = await frameOn(page, devUrl).getByTestId('dl-run').textContent().catch(() => '')
      return t === 'Not recorded: you said no' && t
    }, 'the declined run', 30_000).catch(() => '')
    const no = (await runs()).at(-1)
    check('M3: a "no" in DimSum\'s confirm runs nothing', Boolean(declined) && no?.state === 'cancelled' && no.error === 'Not allowed to run.' && !existsSync(MARK), `${JSON.stringify(declined)} · ${no?.state} ${no?.error}`)
    const asked = (await app.evaluate(() => globalThis.qaDialogs)).filter((d) => /^Run Record voice lines/.test(d.message ?? ''))
    check('M3: the confirm says why and which secrets', asked.length === 1 && asked[0].detail.includes('QA fake: spends nothing.') && asked[0].detail.includes('OPENAI_API_KEY'), asked[0]?.detail?.split('\n').slice(0, 3).join(' / '))

    // Yes: the fake runs; its progress shows on the page and in the drawer; Cancel stops it.
    await app.evaluate(() => { globalThis.qaRecordAnswers = [0] })
    await record().click()
    const going = await until(async () => {
      const t = await frameOn(page, devUrl).getByTestId('dl-run').textContent().catch(() => '')
      return /^Recorded \d+ of 20 \d+%$/.test(t) && t
    }, 'progress on the page', 30_000).catch(() => '')
    check('M3: progress shows on the page (task.progress)', Boolean(going), JSON.stringify(going))
    const drawer = page.locator('section[aria-label="Task output"]')
    const bar = Number(await drawer.getByRole('progressbar').getAttribute('aria-valuenow').catch(() => '0'))
    const output = await until(async () => /line \d+ of 20/.test(await drawer.textContent().catch(() => '')), 'the output in the drawer', 10_000).catch(() => false)
    check('M3: the drawer under the lab shows the run, its progress and output', (await drawer.count()) === 1 && bar > 0 && output, `bar ${bar}%`)
    const frameBox = await page.locator('iframe').first().boundingBox()
    const drawerBox = await drawer.boundingBox()
    check('M3: the drawer sits under the frame (the frame stays mounted)', Boolean(frameBox && drawerBox) && drawerBox.y >= frameBox.y + frameBox.height - 2)
    await shot('15-record-progress')
    await drawer.getByRole('button', { name: 'Cancel' }).click()
    const cancelled = await until(async () => (await runs()).at(-1)?.state === 'cancelled', 'the cancel', 20_000).catch(() => false)
    const ticks = Number(readFileSync(MARK, 'utf8'))
    await page.waitForTimeout(2000)
    const after = Number(readFileSync(MARK, 'utf8'))
    const said = await frameOn(page, devUrl).getByTestId('dl-run').textContent().catch(() => '')
    check('M3: Cancel stops the run (no more ticks) and the page says so', cancelled && ticks === after && ticks < 20 && said === 'Cancelled', `stopped at ${ticks}/20 · ${JSON.stringify(said)}`)
    await shot('16-record-cancelled')

    // "Ask agent to undo it" after a run: git restore only what had no changes before the run. Another free fake adds
    // a clip (new) and changes Peru's voice map, which already had uncommitted changes (an earlier recording, faked
    // here), so the map must not be git-restored. A run lists only files matching its task's `outputs`.
    const CLIP = 'src/world/places/peru/voice/qa-undo-fake.mp3'
    const MAP = 'src/world/places/peru/voice-map.json'
    const mapBefore = readFileSync(path.join(root, MAP), 'utf8')
    writeFileSync(path.join(root, MAP), mapBefore + '\n')
    const undoFake = {
      ...fake,
      description: 'QA fake (qa-undo): a new clip, and the voice map changed again.',
      command: ['node', '-e', "const fs=require('fs');fs.appendFileSync(process.argv[1],'\\n');fs.writeFileSync(process.argv[2],'qa')", MAP, CLIP, '${place}'],
      outputs: ['src/world/places/*/voice/*.mp3', 'src/world/places/*/voice-map.json'],
    }
    writeFileSync(LOCAL, JSON.stringify({ version: 1, tasks: { 'voice.record': undoFake } }, null, 2))
    await until(async () => (await definitions()).tasks.find((t) => t.id === 'voice.record')?.description?.includes('qa-undo'), 'the undo fake', 20_000).catch(() => {})
    const planAgain = async () => {
      await frameOn(page, devUrl).getByRole('button', { name: 'Plan', exact: true }).click()
      // Right: a voice file changed as it counted (the map, just above), so the lab dropped that plan. Then Plan again.
      return until(async () => {
        if (await record().count()) return true
        const again = frameOn(page, devUrl).getByRole('button', { name: 'Plan', exact: true })
        if ((await again.count()) && (await again.isEnabled())) {
          await again.click()
          await page.waitForTimeout(500)
        }
        return false
      }, 'a plan to record', 60_000)
    }
    await app.evaluate(() => { globalThis.qaRecordAnswers = [0] })
    const earlier = (await runs()).length
    // The map's change can reach the lab late and drop the plan as Record is pressed: plan and press again.
    for (let i = 0; i < 5; i++) {
      await planAgain()
      if (await record().click({ timeout: 3000 }).then(() => true, () => false)) break
    }
    const undone = await until(async () => {
      const all = await runs()
      const r = all.length > earlier && all.at(-1)
      return r && ['succeeded', 'failed', 'cancelled'].includes(r.state) && r
    }, 'the undo fake run', 30_000).catch(() => undefined)
    await drawer.getByRole('button', { name: 'Ask agent to undo it' }).click({ timeout: 10_000 }).catch(() => {})
    const ask = await until(async () => {
      const v = await prompt(page).inputValue().catch(() => '')
      return v.includes('Undo the "Record voice lines" run') && v
    }, 'the undo draft', 15_000).catch(() => '')
    const [restore = '', spare = ''] = ask.split("don't `git restore` them")
    check(
      'M3/M4: Ask agent to undo it git-restores the new clip and spares the voice map (changed before the run)',
      undone?.state === 'succeeded' && restore.includes(`- ${CLIP}`) && !restore.includes(MAP) && spare.includes(`- ${MAP}`),
      `${undone?.state} ${JSON.stringify(undone?.changedFiles)} · ${JSON.stringify(ask.slice(0, 400))}`,
    )
    await shot('16b-undo-recording-ask')
    await prompt(page).fill('')
    rmSync(path.join(root, CLIP), { force: true })
    writeFileSync(path.join(root, MAP), mapBefore)
    writeFileSync(LOCAL, JSON.stringify({ version: 1, tasks: { 'voice.record': fake } }, null, 2))
    await planAgain().catch(() => {})

    // The real recording: ONE line, OpenAI, transcription check on.
    unlinkSync(LOCAL)
    const real = await until(async () => (await definitions()).tasks.find((t) => t.id === 'voice.record')?.layer === 'workspace', 'the real voice.record', 20_000).catch(() => false)
    check('M3: without tasks.local.json voice.record is the real one again', real)
    if (real && process.env.QA_NO_PAID === '1') console.log('  (QA_NO_PAID=1: the real recording is skipped)')
    else if (real) {
      await app.evaluate(() => { globalThis.qaRecordAnswers = [0] })
      await record().click()
      const done = await until(async () => {
        const r = (await runs()).at(-1)
        if (r && ['failed', 'cancelled'].includes(r.state)) return r
        return r?.state === 'succeeded' && r
      }, 'the recording', 180_000).catch(() => undefined)
      const changed = done?.changedFiles ?? []
      check('M3: the real voice.record records the one line (one new clip, the map, voice-lines.json)', done?.state === 'succeeded' && changed.filter((f) => f.endsWith('.mp3')).length >= 1, `${done?.state} ${done?.error ?? ''} ${JSON.stringify(changed)}`)
      const ab = await until(async () => (await row(NEW).getByRole('button', { name: 'Before' }).count()) === 1, 'Before and After', 30_000).catch(() => false)
      check('M3: the line plays Before and After', ab)
      if (ab) {
        await row(NEW).getByRole('button', { name: 'Before' }).click()
        const before = await until(async () => (await row(NEW).locator('.dl-chip.on').textContent().catch(() => ''))?.includes('Before'), 'Before to play', 5000).catch(() => false)
        await shot('17-before-after')
        await page.waitForTimeout(2500)
        await row(NEW).getByRole('button', { name: 'After' }).click()
        const afterPlays = await until(async () => (await row(NEW).locator('.dl-chip.on').textContent().catch(() => ''))?.includes('After'), 'After to play', 5000).catch(() => false)
        check('M3: Before plays the old take, After the new one', before && afterPlays)
      }
      const plain = await frameOn(page, devUrl).getByTestId('dl-run').textContent().catch(() => '')
      console.log('  page says:', plain)
    }
  } finally {
    rmSync(LOCAL, { force: true })
    writeFileSync(LINES, original)
    // Put back what the recording changed: tracked files from git, new clips deleted.
    for (const line of git('status', '--porcelain', '--', 'src').split('\n').filter(Boolean)) {
      const file = line.slice(3)
      if (line.startsWith('??')) rmSync(path.join(root, file), { recursive: true, force: true })
      else git('checkout', '--', file)
    }
    const left = git('status', '--porcelain', '--', 'src').trim()
    check('M3: lines.ts, the clips and the maps are put back', !left, left)
  }
}

// ── A tab per lab ──
async function tabsCheck({ app, page, shot, until, replaced }) {
  const SHOWS = { characters: '.cast-lab', camera: '.cam-panel:not(.feel-panel)', feel: '.feel-panel', dialogue: '.dialogue-lab' }
  await page.getByRole('button', { name: 'Create view' }).click()
  const items = page.locator('.view-menu-popover').getByRole('menuitem')
  await items.first().waitFor({ timeout: 10_000 }).catch(() => {})
  const offered = await items.allTextContents()
  check('the + menu offers the four labs, and no "Lab"', Object.values(LABS).every((l) => offered.some((o) => o.startsWith(l))) && !offered.some((o) => /^Lab\b/.test(o)), JSON.stringify(offered))
  await shot('40-plus-menu')
  await page.keyboard.press('Escape')
  for (const [kind, selector] of Object.entries(SHOWS)) {
    const f = await showLab(page, until, kind)
    const ok = await until(async () => (await f.locator(selector).count()) > 0, `${kind}'s lab`, 90_000).catch(() => false)
    const others = (await Promise.all(Object.entries(SHOWS).filter(([k]) => k !== kind).map(([, s]) => f.locator(s).count()))).some(Boolean)
    check(`the ${LABS[kind]} tab shows only its own lab, no web lab bar`, ok && !others && (await f.locator('.lab-bar').count()) === 0, f.url())
    await page.waitForTimeout(2500)
    await shot(`41-tab-${kind}`)
    const runs = page.getByRole('dialog', { name: 'Run' })
    await page.getByRole('button', { name: 'Run…' }).click()
    check(`the ${LABS[kind]} tab's Run menu ${kind === 'characters' ? 'has' : 'has no'} contact sheet`, ((await runs.getByRole('button', { name: /^Contact sheet/ }).count()) === 1) === (kind === 'characters') && (await runs.getByRole('button', { name: /npm run verify/ }).count()) === 1)
    await shot(`42-run-${kind}`)
    await page.keyboard.press('Escape')
    await runs.waitFor({ state: 'detached', timeout: 5000 })
  }
  const dialogue = await showLab(page, until, 'dialogue')
  check('a tab keeps its place while you look at others', new URL(dialogue.url()).hash === replaced.slice(1), dialogue.url())

  // The page leaves its lab (as the game's own Back button would).
  const feel = await showLab(page, until, 'feel')
  await until(async () => labOf((await viewState(page, 'feel'))?.path?.slice(1) ?? '') === 'feel', 'the Feel tab to keep its place', 15_000)
  const kept = (await viewState(page, 'feel')).path
  await feel.evaluate(() => { location.hash = '#/world' })
  const back = page.getByRole('button', { name: 'Back to the lab' })
  const offeredBack = await back.waitFor({ timeout: 15_000 }).then(() => true, () => false)
  await shot('43-outside-the-lab')
  const stays = (await viewState(page, 'feel')).path === kept
  if (offeredBack) await back.click()
  const returned = await until(async () => labOf(new URL((await liveFrame(page)).url()).hash) === 'feel' && (await back.count()) === 0, 'the way back', 15_000).catch(() => false)
  check('a page that leaves its lab: the tab keeps its place and offers "Back to the lab"', offeredBack && stays && returned, JSON.stringify({ offeredBack, stays, returned, kept, at: (await liveFrame(page))?.url() }))

  // Pictures to look at: dark, and a narrow window; nothing in the bar may be cut off.
  const size = (w, h) => app.evaluate(({ BrowserWindow }, [w, h]) => BrowserWindow.getAllWindows()[0].setContentSize(w, h), [w, h])
  const full = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].getContentSize())
  for (const [name, theme, w] of [['dark', 'dark', full[0]], ['narrow', 'light', 1000]]) {
    // Playwright pins the window to a light scheme, whatever DimSum's theme says.
    await page.evaluate((t) => window.workbench.app.setTheme(t), theme)
    await page.emulateMedia({ colorScheme: theme })
    await size(w, full[1])
    const cut = []
    const wrong = []
    for (const kind of Object.keys(LABS)) {
      await showLab(page, until, kind)
      await page.waitForTimeout(1500)
      await page.getByRole('button', { name: 'Run…' }).click()
      await shot(`44-${name}-${kind}`)
      await page.keyboard.press('Escape')
      const bar = await page.getByRole('button', { name: 'Agent', exact: true }).evaluate((b) => { const f = document.querySelector('iframe').getBoundingClientRect(); const r = b.getBoundingClientRect(); return r.width > 0 && r.right <= f.right + 1 })
      if (!bar) cut.push(kind)
      // The kit in DimSum's colors: the bar's title is light on dark, dark on light.
      const ink = await page.locator('.lab-ui.in-dimsum').evaluate((e) => Math.max(...getComputedStyle(e).color.match(/[\d.]+/g).slice(0, 3).map(Number)))
      if (ink > 128 !== (theme === 'dark')) wrong.push(`${kind} ${ink}`)
    }
    check(`${name}: every tab's bar fits, in DimSum's ${theme} colors`, !cut.length && !wrong.length, [...cut, ...wrong].join(', '))
  }
  await page.evaluate(() => window.workbench.app.setTheme('light'))
  await page.emulateMedia({ colorScheme: 'light' })
  await size(...full)

  // A Lab tab from before: it becomes the lab it was left on.
  await showTab(page, 'Lab')
  const old = await until(async () => {
    const v = (await views(page)).find((x) => x.id === 'old')
    const f = await liveFrame(page)
    return v?.title === 'Feel' && f && new URL(f.url()).hash.startsWith('#/world/peru/river') && (await f.locator('.feel-panel').count()) === 1
  }, 'the old Lab tab', 60_000).catch(() => false)
  check('an old Lab tab opens as the lab it was left on (Feel)', old)
  // Closed, so "Feel" names one tab from here on.
  await page.getByRole('tab', { name: 'Feel', exact: true }).last().getByRole('button', { name: /^Close Feel/ }).click()
  await until(async () => !(await views(page)).some((v) => v.id === 'old'), 'the old tab to close', 10_000).catch(() => {})
}

// ── M4: the agent loop (Changes, Undo, queued saves, unseen, the agents' commands) ──
const SLIDE_FILE = path.join(root, 'src/world/places/poles/activities/slide/slide.ts')
const labOf = (hash) => (hash.startsWith('#/world/characters') ? 'characters' : hash.startsWith('#/world/dialogue') ? 'dialogue' : /[?&]cam=/.test(hash) ? 'camera' : /[?&]feel=/.test(hash) ? 'feel' : undefined)
async function showTab(page, title) {
  const tab = page.getByRole('tab', { name: title, exact: true })
  if (await tab.count()) return tab.first().click()
  await page.locator('.tab-overflow').click()
  await page.getByRole('menuitem', { name: title }).first().click()
}
/** The frame of the lab's own tab (shown if it isn't), once the page says it's in that lab. */
async function showLab(page, until, kind) {
  const there = async () => {
    const f = await liveFrame(page)
    return f && labOf(new URL(f.url()).hash) === kind && f
  }
  if ((await page.getByRole('tab', { name: LABS[kind], exact: true }).getAttribute('aria-selected', { timeout: 1000 }).catch(() => null)) !== 'true') await showTab(page, LABS[kind])
  return until(there, `the ${kind} lab in its tab`, 120_000)
}
/** Opens the shown tab's agent, if it's folded. */
async function openAgent(page) {
  if ((await page.locator('.embedded-view').count()) === 0) await page.getByRole('button', { name: 'Agent', exact: true }).click()
  await prompt(page).waitFor({ timeout: 20_000 })
}
// The agent loop (M4) runs in the Feel tab.
const labRow = (page) => page.locator('.session-row').filter({ has: page.locator('.session-title', { hasText: /^Feel$/ }) })
const rowStatus = async (page) => ((await labRow(page).locator('.session-status').textContent({ timeout: 1000 }).catch(() => '')) ?? '').trim()
const rowUnseen = async (page) => (await labRow(page).locator('.status-dot.is-unseen').count()) > 0
const liveFrame = async (page) => frameOn(page, (await serviceIn(page, root))?.url)
const prompt = (page) => page.locator('.embedded-view textarea[aria-label="Prompt"]')
const drawerOf = (page) => page.locator('section[aria-label="Changes in the agent\'s last turn"]')
async function send(page, text) {
  await prompt(page).fill(text)
  // ⌘/Ctrl+Enter, as a person would (a notification in the corner may sit over the Send button).
  await prompt(page).press('ControlOrMeta+Enter')
}
async function pickModel(page, model, effort) {
  const pane = page.locator('.embedded-view')
  const picked = await pane.getByRole('button', { name: /Model/ }).click({ timeout: 5000 }).then(async () => {
    await page.getByRole('option', { name: model }).first().click({ timeout: 10_000 })
    return true
  }, () => false)
  const efforts = picked && effort ? await pane.getByRole('button', { name: /Effort/ }).click({ timeout: 3000 }).then(async () => {
    await page.getByRole('option', { name: effort, exact: true }).click({ timeout: 5000 })
    return true
  }, () => false) : false
  return { picked, efforts }
}
async function openSlide(page, until) {
  const f = await showLab(page, until, 'feel')
  await f.evaluate(() => { location.hash = '#/world/poles/slide/top?feel=1' })
  return until(async () => {
    const g = await liveFrame(page)
    return g && (await g.getByRole('button', { name: 'Slide speed up' }).count()) > 0 && g
  }, 'the slide feel lab', 120_000)
}
const slider = async (page) => (await (await liveFrame(page))?.getByRole('slider', { name: 'Slide speed' }).first().inputValue().catch(() => '')) ?? ''
const changedLines = (a, b) => { const x = a.split('\n'); return b.split('\n').flatMap((l, i) => (l === x[i] ? [] : [l.trim()])) }

async function m4({ page, shot, until }) {
  const original = readFileSync(SLIDE_FILE, 'utf8')
  const strays = ['notes.txt', 'made.txt'].map((f) => path.join(root, f))
  const dirty = git('status', '--porcelain', '--', 'src').trim()
  if (dirty || strays.some((f) => existsSync(f))) return check('M4: src/ is clean and no notes.txt or made.txt', false, dirty)
  try {
    await openSlide(page, until)
    // Ask agent with the agent pane folded away opens it again, with the note in its prompt (M2 left it invisible).
    if (await page.locator('.embedded-view').count()) await page.getByRole('button', { name: 'Agent', exact: true }).click()
    await until(async () => (await page.locator('.embedded-view').count()) === 0, 'the pane to fold', 10_000)
    const folded = await openSlide(page, until)
    await folded.getByRole('button', { name: 'Ask agent' }).click()
    const unfolded = await until(async () => {
      const v = await prompt(page).inputValue().catch(() => '')
      return v.includes('Feel for #/world/poles/slide') && v
    }, 'the pane to open with the draft', 30_000).catch(() => '')
    check('M4: Ask agent with the pane folded opens it, the note in the prompt', Boolean(unfolded), JSON.stringify(unfolded.slice(0, 60)))
    await openSlide(page, until)
    await pickModel(page, 'Haiku')

    // The agent waits for permission: a Save now waits for the turn to end.
    await send(page, 'PERMISSION please')
    const asking = await until(async () => (await rowStatus(page)) === 'Agent needs you', 'the Feel tab to say the agent needs you', 20_000).catch(() => false)
    check('M4: the Feel tab says "Agent needs you" while the agent waits', asking, await rowStatus(page))
    let f = await liveFrame(page)
    await f.getByRole('button', { name: 'Slide speed up' }).first().click()
    await f.locator('.feel-actions .cl-btn.primary').click()
    const said = await until(async () => (await (await liveFrame(page)).locator('.feel-toast').textContent().catch(() => '')) === 'Saves when the agent finishes' && 'Saves when the agent finishes', 'the toast', 5000).catch(async () => (await liveFrame(page)).locator('.feel-toast').textContent({ timeout: 1000 }).catch(() => ''))
    await page.waitForTimeout(1500)
    check('M4: a Save while the agent works waits ("Saves when the agent finishes"), slide.ts untouched', said === 'Saves when the agent finishes' && readFileSync(SLIDE_FILE, 'utf8') === original, JSON.stringify(said))
    await shot('20-m4-save-waits')
    // The person answers in the terminal; the turn ends; the save goes in.
    await page.locator('.embedded-view .xterm-helper-textarea').focus()
    await page.waitForTimeout(150)
    await page.keyboard.press('1')
    const written = await until(async () => readFileSync(SLIDE_FILE, 'utf8') !== original && readFileSync(SLIDE_FILE, 'utf8'), 'the waiting save', 20_000).catch(() => '')
    const diff = written ? changedLines(original, written) : []
    const toast = await until(async () => {
      const t = await (await liveFrame(page))?.locator('.feel-toast').textContent().catch(() => '')
      return /^Saved 1 into slide\.ts$/.test(t ?? '') && t
    }, 'the page to hear lab.saved', 10_000).catch(() => '')
    check('M4: the turn ends, then the waiting save goes in (one line) and the page says so', diff.length === 1 && diff[0].startsWith('slide: { value: 6.6,') && Boolean(toast), `${JSON.stringify(diff)} ${JSON.stringify(toast)}`)
    await page.waitForTimeout(1000)
    check('M4: the turn changed no file (the save went in after it), so no Changes drawer', (await drawerOf(page).count()) === 0 && (await page.getByRole('button', { name: 'Changes', exact: true }).count()) === 0)
    writeFileSync(SLIDE_FILE, original)
    const back = await until(async () => (await slider(page)) === '6.5' && '6.5', 'the slider to follow the file back', 20_000).catch(async () => slider(page))
    check('M4: an untouched knob follows its file (slide.ts put back → 6.5)', back === '6.5', back)

    // A turn that ends while another tab is shown: the Feel tab says so, unseen.
    await send(page, 'QUIET please')
    await showTab(page, 'Other')
    const working = await until(async () => (await rowStatus(page)) === 'Agent working' && 'Agent working', 'the hub to keep the status', 5000).catch(async () => rowStatus(page))
    const finished = await until(async () => /^Agent finished/.test(await rowStatus(page)) && (await rowUnseen(page)) && rowStatus(page), 'the unseen status', 20_000).catch(async () => rowStatus(page))
    check('M4: off screen, the Feel tab says "Agent working", then "Agent finished" marked unseen', working === 'Agent working' && /^Agent finished/.test(finished), `${working} → ${finished}`)
    await shot('21-m4-unseen')
    await showTab(page, 'Feel')
    const seen = await until(async () => !(await rowUnseen(page)) && (await liveFrame(page)) && true, 'Feel to be seen', 60_000).catch(() => false)
    check('M4: showing Feel clears unseen', seen, await rowStatus(page))

    // A turn that edits files: the Changes drawer, a diff, and Undo turn.
    await until(async () => (await prompt(page).count()) === 1, 'the composer back', 30_000)
    // The drawer may still show an earlier turn: wait for this one's.
    const earlierHead = (await drawerOf(page).locator('strong').first().textContent({ timeout: 1000 }).catch(() => '')) ?? ''
    if (earlierHead) console.log('  (the drawer already showed', JSON.stringify(earlierHead), JSON.stringify((await drawerOf(page).textContent().catch(() => '')).slice(0, 200)) + ')')
    await send(page, 'EDIT the notes')
    const head = await until(async () => {
      const t = await drawerOf(page).locator('strong').first().textContent().catch(() => '')
      return t && t !== earlierHead ? t : undefined
    }, 'the Changes drawer', 20_000).catch(() => '')
    check('M4: the turn ends and the drawer shows its changes', /^Turn \d+: 2 files changed$/.test(head), JSON.stringify(head))
    await drawerOf(page).getByRole('button', { name: /notes\.txt/ }).click()
    const shown = await until(async () => {
      const t = await drawerOf(page).locator('pre').first().textContent().catch(() => '')
      return t?.includes('+ edited by the agent') && t
    }, 'the diff of notes.txt', 10_000).catch(() => '')
    check('M4: a file\'s diff shows what the turn added', Boolean(shown), JSON.stringify(shown))
    await shot('22-m4-changes')

    // The agents' commands, run the way the agent would (its channel and token, dimsum on its PATH).
    const launched = readFileSync(agentLog, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((e) => e.type === 'launch').at(-1)
    const dim = (...a) => {
      try {
        return { out: execFileSync('dimsum', a, { encoding: 'utf8', cwd: root, env: { ...process.env, PATH: launched.env.path, DIMSUM_AGENT_CHANNEL: launched.env.channel, DIMSUM_AGENT_TOKEN: launched.env.token } }) }
      } catch (error) {
        return { error: `${error.stderr ?? ''}${error.stdout ?? ''}`.trim() || String(error) }
      }
    }
    const listed = dim('command', 'list')
    check('M4: dimsum command list offers lab.capture, lab.consoleErrors, lab.here, lab.open and lab.show', ['lab.capture', 'lab.consoleErrors', 'lab.here', 'lab.open', 'lab.show'].every((id) => listed.out?.includes(id)), listed.error ?? '')
    const cap = dim('command', 'call', 'lab.capture', '{"name":"m4-fixture"}')
    const capped = cap.out && JSON.parse(cap.out)
    const png = capped?.path && path.join(root, capped.path)
    const isPng = png && existsSync(png) && readFileSync(png).subarray(1, 4).toString() === 'PNG'
    check('M4: lab.capture saves a PNG of the lab and answers its path', capped?.path === 'qa-output/lab/m4-fixture.png' && isPng, cap.out?.trim() ?? cap.error)
    const bad = dim('command', 'call', 'lab.capture', '{"name":"../escape"}')
    check('M4: lab.capture refuses a name that climbs out', Boolean(bad.error) && !existsSync(path.join(root, 'qa-output/escape.png')), bad.error?.split('\n')[0])
    const here = dim('command', 'call', 'lab.here')
    const where = here.out && JSON.parse(here.out)
    check('M4: lab.here says where the lab is, with its link', where?.onScreen === true && where.path?.startsWith('/#/world/poles/slide') && where.link?.startsWith('http://127.0.0.1:'), here.out?.trim() ?? here.error)
    const errs = dim('command', 'call', 'lab.consoleErrors')
    check('M4: lab.consoleErrors answers the frame\'s errors', Array.isArray(errs.out && JSON.parse(errs.out).errors), (errs.out ?? errs.error)?.slice(0, 160))
    const within = dim('command', 'call', 'lab.show', '{"path":"/#/world/peru/river?feel=1"}')
    const went = await until(async () => new URL((await liveFrame(page))?.url() ?? 'http://x/').hash.startsWith('#/world/peru/river'), 'lab.show in place', 15_000).catch(() => false)
    check('M4: lab.show with a link of this lab moves it there', went && within.out?.includes('"lab":"feel"'), within.out?.trim() ?? within.error)
    const tabsBefore = (await views(page)).filter((v) => v.type?.startsWith('lab.')).length
    const show = dim('command', 'call', 'lab.show', '{"path":"/#/world/dialogue/peru"}')
    const moved = await until(async () => new URL((await liveFrame(page))?.url() ?? 'http://x/').hash === '#/world/dialogue/peru', 'lab.show', 15_000).catch(() => false)
    const selected = async (title) => (await page.getByRole('tab', { name: title, exact: true }).getAttribute('aria-selected').catch(() => null)) === 'true'
    check("M4: lab.show with a dialogue link goes to the Dialogue tab (no new one), Feel stays where it was", moved && show.out?.includes('"shown":true') && (await selected('Dialogue')) && (await viewState(page, 'feel'))?.path?.startsWith('/#/world/peru/river') && (await views(page)).filter((v) => v.type?.startsWith('lab.')).length === tabsBefore, show.out?.trim() ?? show.error)
    const opened = dim('command', 'call', 'lab.open', '{"path":"/#/world/poles/slide/top?cam=1"}')
    const cam = await until(async () => (await selected('Camera')) && new URL((await liveFrame(page))?.url() ?? 'http://x/').hash.startsWith('#/world/poles/slide/top?cam=1'), 'lab.open', 60_000).catch(() => false)
    // With --only=m4 that tab hasn't been shown since DimSum started, as after a restart.
    check('M4: lab.open with a camera link shows the Camera tab there (no new one)', cam && (await views(page)).filter((v) => v.type?.startsWith('lab.')).length === tabsBefore, opened.out?.trim() ?? opened.error)
    await showLab(page, until, 'feel')
    await drawerOf(page).waitFor({ timeout: 20_000 }).catch(() => {})

    // Undo turn: DimSum asks, then the files go back (both were new: deleted).
    await drawerOf(page).getByRole('button', { name: 'Undo turn' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Undo turn' }).click({ timeout: 10_000 })
    const undone = await until(async () => strays.every((f) => !existsSync(f)), 'Undo to put the files back', 20_000).catch(() => false)
    const note = await drawerOf(page).getByRole('status').textContent().catch(() => '')
    check('M4: Undo turn asks in DimSum\'s dialog, then the files go back and the drawer says so', undone && /^Undone/.test(note), JSON.stringify(note))
    await shot('23-m4-undone')
  } finally {
    writeFileSync(SLIDE_FILE, original)
    for (const f of strays) rmSync(f, { force: true })
    rmSync(path.join(root, 'qa-output/lab/m4-fixture.png'), { force: true })
  }
}

// ── M5: the character lab and the camera lab ──
const MODELS_DIR = path.join(root, 'src/world/places/thailand/characters/models')
async function m5({ page, shot, until }) {
  const files = ['dad.glb', 'dad-colors.json'].map((f) => path.join(MODELS_DIR, f))
  const originals = files.map((f) => readFileSync(f))
  const pngs = ['nick-wave.png', 'dad-colors.png'].map((f) => path.join(root, 'qa-output/lab', f))
  for (const f of pngs) rmSync(f, { force: true })
  if (!existsSync(path.join(root, 'art/source/models/dad/dad-rig.glb'))) check('M5: art/source/models/dad/dad-rig.glb is here (.worktreeinclude)', false)
  const tiles = () => page.locator('.embedded-view .attachment-tile')
  try {
    const open = async (hash, ready) => {
      await showLab(page, until, labOf(hash))
      const at = async () => {
        const f = await liveFrame(page)
        if (f && new URL(f.url()).hash !== hash) await f.evaluate((h) => { location.hash = h }, hash).catch(() => {})
        return f && (await ready(f)) && f
      }
      return until(at, hash, 120_000)
    }
    let f = await open('#/world/characters/nick?pose=wave', async (fr) => (await fr.getByRole('button', { name: 'Save a PNG' }).count()) === 1 && (await fr.evaluate(() => window.__thaiCastQA?.()?.selected === 'nick')))
    await openAgent(page)
    await page.waitForTimeout(1500)
    const chip = await until(async () => {
      const t = await page.locator('.embedded-view .composer-context-chip').first().getAttribute('title')
      return t?.includes('/#/world/characters/nick') && t
    }, 'the lab chip on the character lab', 15_000).catch(() => '')
    check('M5: the lab chip carries the character link and his source file', chip.includes('src/world/places/thailand/characters/dad-model.ts'), JSON.stringify(chip))

    // Save: a PNG in the worktree.
    await f.getByRole('button', { name: 'Save a PNG' }).click()
    const saved = await until(async () => existsSync(pngs[0]) && readFileSync(pngs[0]).subarray(1, 4).toString() === 'PNG', 'qa-output/lab/nick-wave.png', 15_000).catch(() => false)
    check('M5: Save writes the studio as qa-output/lab/nick-wave.png', saved)
    // Attach, then Ask agent: two pictures on the prompt, the note in its draft.
    const before = await tiles().count()
    await f.getByRole('button', { name: 'Attach a PNG' }).click()
    const attached = await until(async () => (await tiles().count()) === before + 1 && (await tiles().last().getAttribute('title')), 'the attachment', 15_000).catch(() => '')
    check('M5: Attach puts the studio PNG on the agent\'s prompt', /^nick-wave\.png · /.test(attached), JSON.stringify(attached))
    await f.getByRole('button', { name: 'Ask agent' }).click()
    const draft = await until(async () => {
      const v = await prompt(page).inputValue()
      return v.includes('Character lab: Dad (nick), wave') && v
    }, 'the character note', 15_000).catch(() => '')
    const asked = await until(async () => (await tiles().count()) === before + 2 && 'yes', 'the second attachment', 10_000).catch(() => '')
    check('M5: Ask agent puts the note (his files) and the studio PNG on the prompt', draft.includes('model src/world/places/thailand/characters/models/dad.glb') && Boolean(asked), JSON.stringify(draft.slice(0, 160)))
    await shot('30-m5-ask')
    // Clear the prompt for what follows (the drafts and attachments were only to look at).
    await prompt(page).fill('')
    for (let i = await tiles().count(); i > 0; i--) await tiles().first().getByRole('button', { name: /^Remove / }).click({ force: true }).catch(() => {})

    // Dad's Colors: a pink shirt, Save and recolor → dad-colors.json (one line), dad.texture, the old Dad beside.
    f = await liveFrame(page)
    if ((await f.getByRole('button', { name: 'Show the controls' }).count()) === 1) await f.getByRole('button', { name: 'Show the controls' }).click()
    await f.getByRole('radio', { name: 'Design' }).or(f.getByRole('button', { name: 'Design', exact: true })).first().click({ timeout: 5000 }).catch(() => {})
    const shirt = f.getByLabel("Dad's shirt color")
    await shirt.waitFor({ timeout: 20_000 })
    await shirt.fill('#ff9ec8')
    await f.getByRole('button', { name: 'Save and recolor' }).click()
    const colors = await until(async () => {
      const now = readFileSync(files[1], 'utf8')
      return now !== originals[1].toString() && now
    }, 'dad-colors.json', 20_000).catch(() => '')
    check('M5: Colors saves one line into dad-colors.json', JSON.stringify(changedLines(originals[1].toString(), colors)) === '["\\"shirt\\": \\"#FF9EC8\\","]', JSON.stringify(changedLines(originals[1].toString(), colors)))
    const glb = await until(async () => !readFileSync(files[0]).equals(originals[0]) && 'changed', 'dad.texture to rewrite dad.glb', 120_000).catch(() => '')
    check('M5: Recolor runs dad.texture, which rewrites dad.glb', Boolean(glb))
    const both = await until(async () => {
      const fr = await liveFrame(page)
      const q = await fr?.evaluate(() => window.__thaiCastQA?.())
      return q?.before?.includes('nick') && (await fr.locator('.cl-before').count()) === 1 && q
    }, 'the old Dad beside the new one', 90_000).catch(() => undefined)
    check('M5: the new Dad loads beside the old one, same pose', both?.pose === 'wave' && both.selected === 'nick', JSON.stringify(both && { pose: both.pose, before: both.before, lineup: both.lineup }))
    const sheet = await until(async () => (await page.locator('section[aria-label="Task output"] img[alt="qa-output/lab/dad-colors.png"]').count()) === 1 && existsSync(pngs[1]), 'the recolor sheet in the drawer', 30_000).catch(() => false)
    check('M5: the drawer shows qa-output/lab/dad-colors.png (before and now)', sheet)
    await page.waitForTimeout(1500)
    await shot('31-m5-recolor')

    // Contact sheet: qa.art-pass (a build first). While it builds, verify is off in the Run menu.
    f = await liveFrame(page)
    // A narrow frame lays the controls over the toolbar: put them away first.
    for (const side of ['right', 'left']) await f.locator(`.cl-panel.${side}`).getByRole('button', { name: 'Hide panel' }).click({ timeout: 3000 }).catch(() => {})
    await f.getByRole('button', { name: 'Contact sheet' }).click()
    const building = await until(async () => {
      const t = await page.locator('section[aria-label="Task output"]').textContent().catch(() => '')
      return /build|art-pass|Contact/i.test(t ?? '') && t
    }, 'the run in the drawer', 30_000).catch(() => '')
    await page.getByRole('button', { name: 'Run…' }).click()
    const verify = page.getByRole('dialog', { name: 'Run' }).getByRole('button', { name: /npm run verify/ })
    const off = await verify.isDisabled().catch(() => false)
    check('M5: while the contact sheet builds, the Run menu\'s verify is off (dist/ clash)', off && Boolean(building), `${JSON.stringify(await verify.getAttribute('title').catch(() => ''))} · ${JSON.stringify((building || '').slice(0, 80))}`)
    await shot('32-m5-run-menu')
    await page.keyboard.press('Escape')
    const art = await until(async () => (await page.locator('section[aria-label="Task output"] img[alt="qa-output/art-pass/nick.jpg"]').count()) === 1, 'the contact sheet in the drawer', 600_000).catch(() => false)
    check('M5: Contact sheet runs qa.art-pass from the lab and the drawer shows qa-output/art-pass/nick.jpg', art)
    await shot('33-m5-contact-sheet')

    // The camera lab: Ask agent attaches a capture of the lab.
    f = await open('#/world/poles/slide/top?cam=1', async (fr) => (await fr.locator('.cm-actions .cl-btn.primary:not([disabled])').count()) === 1)
    // Its tab has no agent yet: Ask makes one.
    const n = await tiles().count()
    await f.locator('.cm-actions').getByRole('button', { name: 'Ask agent' }).click()
    const cam = await until(async () => {
      const v = await prompt(page).inputValue()
      return v.includes('Camera for #/world/poles/slide/top') && (await tiles().count()) === n + 1 && v
    }, 'the camera note and its capture', 20_000).catch(() => '')
    const capName = await tiles().last().getAttribute('title').catch(() => '')
    check('M5: the camera lab\'s Ask agent puts the note and a capture on the prompt', Boolean(cam) && /^lab-camera/.test(capName ?? ''), JSON.stringify(capName))
    await shot('34-m5-camera-ask')
    await prompt(page).fill('')
    for (let i = await tiles().count(); i > 0; i--) await tiles().first().getByRole('button', { name: /^Remove / }).click({ force: true }).catch(() => {})
  } finally {
    files.forEach((f, i) => writeFileSync(f, originals[i]))
  }
  check('M5: dad.glb and dad-colors.json put back', files.every((f, i) => readFileSync(f).equals(originals[i])))
}

/** The one real agent run (QA_REAL_AGENT=1): Claude Code, haiku, low effort. */
async function m4Real({ page, shot, until }) {
  const original = readFileSync(SLIDE_FILE, 'utf8')
  const capture = path.join(root, 'qa-output/lab/m4-agent.png')
  rmSync(capture, { force: true })
  const started = Date.now()
  try {
    await openSlide(page, until)
    // The last session's turn (the simulated one, before this restart) is gone: the drawer says so and offers no Undo.
    // (The drawer may still be open on it from before the restart.)
    await page.waitForTimeout(1500)
    const stale = page.getByRole('button', { name: 'Changes', exact: true })
    const staleHead = (await drawerOf(page).count()) ? await drawerOf(page).locator('strong').first().textContent() : undefined
    if (staleHead || (await stale.count())) {
      if (!staleHead) await stale.click()
      const note = await drawerOf(page).getByRole('status').textContent({ timeout: 5000 }).catch(() => '')
      check('M4: after a restart the last turn\'s record is gone: the drawer says so, no Undo', /^Undo is gone/.test(note) && (await drawerOf(page).getByRole('button', { name: 'Undo turn' }).count()) === 0, JSON.stringify(note))
      await shot('26-m4-undo-gone')
      await drawerOf(page).getByRole('button', { name: 'Close the changes' }).click()
    }
    await openAgent(page)
    const before = await slider(page)
    const { picked, efforts } = await pickModel(page, /^Haiku/i, 'low')
    console.log(`  real agent: model picked ${picked}, effort low ${efforts}`)
    // "In the source": told only "set slideSteer.slide to 7", haiku set the live knob through lab.show (a feel link with
    // feel.slideSteer.slide=7) and changed no file, a fair reading now that the agent can drive the lab.
    await send(page, 'In the source code, set slideSteer.slide to 7. Then run `dimsum command call lab.capture \'{"name":"m4-agent"}\'` and tell me the path it prints.')
    // Answer its permission questions (edit slide.ts, run dimsum) with Enter: the first choice, Yes.
    let answered = 0
    const done = await until(async () => {
      const status = await rowStatus(page)
      if (status === 'Agent needs you') {
        await page.locator('.embedded-view .xterm-helper-textarea').focus()
        await page.waitForTimeout(300)
        await page.keyboard.press('Enter')
        answered++
        await page.waitForTimeout(1500)
        return false
      }
      // Its own turn in the drawer (a new session: not the one from before the restart), and it's done.
      const head = await drawerOf(page).locator('strong').first().textContent().catch(() => '')
      return /slide\.ts/.test(await drawerOf(page).textContent().catch(() => '')) && head && status !== 'Agent working' && existsSync(capture) && head
    }, 'the real turn', 300_000).catch(() => false)
    await page.waitForTimeout(1000)
    const now = readFileSync(SLIDE_FILE, 'utf8')
    const diff = changedLines(original, now)
    check('M4 real: the agent sets slideSteer.slide to 7 (one line)', diff.length === 1 && /^slide: \{ value: 7,/.test(diff[0]) && now.indexOf('value: 7,') < now.indexOf("knobs('slide'"), `${JSON.stringify(diff)} · ${answered} permission answers · ${Math.round((Date.now() - started) / 1000)} s`)
    const seven = await until(async () => (await slider(page)) === '7' && '7', 'the slider to show 7', 30_000).catch(async () => slider(page))
    check('M4 real: the knob reloads in the lab (no Save, nothing left "changed")', seven === '7' && before === '6.5', `${before} → ${seven}`)
    const ok = existsSync(capture) && statSync(capture).mtimeMs >= started && readFileSync(capture).subarray(1, 4).toString() === 'PNG'
    check('M4 real: dimsum command call lab.capture from that session returns a PNG path', ok, ok ? path.relative(root, capture) : 'no picture')
    const head = await drawerOf(page).locator('strong').first().textContent().catch(() => '')
    await drawerOf(page).getByRole('button', { name: /slide\.ts/ }).click().catch(() => {})
    const shown = await until(async () => {
      const t = await drawerOf(page).locator('pre').first().textContent().catch(() => '')
      return /- .*slide: \{ value: 6\.5/.test(t ?? '') && /\+ .*slide: \{ value: 7,/.test(t ?? '') && t
    }, 'the diff of slide.ts', 10_000).catch(() => '')
    check('M4 real: the drawer shows slide.ts with its diff (6.5 → 7)', done && Boolean(shown), JSON.stringify(head))
    await shot('24-m4-real-changes')
    await drawerOf(page).getByRole('button', { name: 'Undo turn' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Undo turn' }).click({ timeout: 10_000 })
    const restored = await until(async () => readFileSync(SLIDE_FILE, 'utf8') === original, 'Undo to restore slide.ts', 20_000).catch(() => false)
    const back = await until(async () => (await slider(page)) === '6.5' && '6.5', 'the slider back at 6.5', 30_000).catch(async () => slider(page))
    check('M4 real: Undo turn restores slide.ts and the knob goes back to 6.5', restored && back === '6.5', back)
    await shot('25-m4-real-undone')
    const screen = await page.locator('.embedded-view .xterm-rows').textContent().catch(() => '')
    console.log('  the agent said:', (screen.match(/qa-output\/lab\/m4-agent\.png/) ? 'the capture path' : 'no path on screen'))
  } finally {
    writeFileSync(SLIDE_FILE, original)
    const left = git('status', '--porcelain', '--', 'src').trim()
    check('M4 real: src/ is put back', !left, left)
  }
}

// ── M6: Open on iPad, this exact view: on this Mac's network, or the PR's preview ──
async function m6({ page, shot, until }) {
  const devUrl = () => serviceIn(page, root).then((s) => s?.url)
  const lab = async () => frameOn(page, await devUrl())
  const card = page.getByRole('dialog', { name: 'Open on iPad' })
  const linkIn = () => card.locator('code').first().textContent().catch(() => '')
  // The PR `gh` finds for this branch (open or draft): what DimSum's own lookup should find too.
  let pr
  try {
    pr = JSON.parse(execFileSync('gh', ['pr', 'view', '--json', 'number,url,state,isDraft'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }))
  } catch {
    pr = undefined
  }
  if (pr && pr.state !== 'OPEN') pr = undefined
  // The lab goes to a feel link with state in it; view.state.path follows.
  const there = '/#/world/peru/river?feel=1&qa=m6'
  await showLab(page, until, 'feel')
  await (await lab()).evaluate((hash) => { location.hash = hash }, there.slice(1))
  // The feel lab writes the params back in its own order (FeelLab withFeel: the game's first), so match, don't compare.
  const atFeel = (p) => typeof p === 'string' && p.startsWith('/#/world/peru/river') && /[?&]feel=1(&|$)/.test(p) && /[?&]qa=m6(&|$)/.test(p)
  const landed = await until(async () => {
    const p = (await viewState(page, 'feel'))?.path
    return atFeel(p) && p
  }, 'the feel path in view.state', 30_000).catch(() => undefined)
  check('M6: the lab is at a feel link with state (view.state.path)', Boolean(landed), String((await viewState(page, 'feel'))?.path))
  const review = pr
    ? await until(async () => {
      const w = (await page.evaluate(async () => (await window.workbench.persistence.load()).workspaces)).find((x) => x.id === 'kg')
      return w?.review?.number === pr.number && w.review
    }, "DimSum's lookup of this branch's PR", 60_000).catch(() => undefined)
    : undefined
  if (pr) check(`M6: DimSum found this branch's PR (#${pr.number}) like gh does`, Boolean(review), JSON.stringify(review))
  await page.getByRole('button', { name: 'Open on iPad' }).click()
  await card.waitFor({ timeout: 10_000 })
  const shared = (await serviceIn(page, root))?.lan
  if (pr) {
    const owner = new URL(pr.url).pathname.split('/')[1].toLowerCase()
    const repoName = new URL(pr.url).pathname.split('/')[2]
    const base = `https://${owner}.github.io/${repoName}/pr-preview/pr-${pr.number}/`
    const tab = card.getByRole('button', { name: `PR #${pr.number}` })
    if (!shared) check('M6: the PR preview is shown first (no network share needed)', (await tab.getAttribute('aria-pressed').catch(() => null)) === 'true')
    await tab.click().catch(() => {})
    // Where the lab is when the card shows it: by now the game may have moved on to its section and its own state.
    const shown = await until(async () => {
      const p = (await viewState(page, 'feel'))?.path
      return p?.startsWith('/#/world/peru/river') && /[?&]feel=1(&|$)/.test(p) && (await linkIn()) === `${base}${p.slice(1)}` && p
    }, 'the preview link of where the lab is', 15_000).catch(() => undefined)
    const link = await linkIn()
    check('M6: the PR preview link is this exact view', Boolean(shown), link)
    check('M6: a QR code of it', (await card.locator('svg, canvas, img').count()) > 0)
    const note = await card.getByText(/^Not in it yet/).textContent().catch(() => '')
    console.log('  preview note:', note || '(none: everything here is pushed)')
    await shot('m6-1-preview-qr')
    // The QR follows the lab while the card is open.
    const next = '/#/world/peru/river?feel=1&qa=m6b'
    await (await lab()).evaluate((hash) => history.replaceState(null, '', hash), next.slice(1))
    // The game writes its params back in its own order: compare with where the lab says it is.
    const followed = await until(async () => {
      const p = (await viewState(page, 'feel'))?.path
      return p?.includes('qa=m6b') && (await linkIn()) === `${base}${p.slice(1)}`
    }, 'the preview link to follow the lab', 15_000).catch(() => false)
    check('M6: the preview link follows the lab while the card is open', followed, await linkIn())
    const status = await fetch(base).then((r) => r.status, () => 0)
    check('M6: the PR preview answers', status === 200, `${base} → ${status}`)
  } else {
    check('M6: no open PR, so no preview tab', (await card.getByRole('button', { name: /^PR #/ }).count()) === 0)
  }
  const now = (await viewState(page, 'feel'))?.path
  if (hasLan) {
    if (pr) await card.getByRole('button', { name: 'This Mac' }).click()
    if (!(await serviceIn(page, root))?.lan) await card.getByRole('button', { name: 'Share on the network' }).click()
    const lan = await until(async () => {
      const s = await serviceIn(page, root)
      return s?.state === 'ready' && s.lan && s.lanUrl && s
    }, 'the LAN URL', 60_000).catch(() => undefined)
    const link = await until(async () => {
      const t = await linkIn()
      return t?.startsWith('http://') && t
    }, 'the LAN link', 30_000).catch(() => '')
    const path_ = (await viewState(page, 'feel'))?.path ?? now
    check('M6: This Mac: lanUrl + this exact view', Boolean(lan) && link === new URL(path_, lan.lanUrl).href, link)
    await shot('m6-2-lan-qr')
    await card.getByRole('button', { name: 'Stop sharing' }).click()
    await until(async () => (await serviceIn(page, root))?.lan === false && (await serviceIn(page, root))?.state === 'ready', 'sharing to stop', 60_000).catch(() => {})
  } else console.log('  (no LAN interface: skipped sharing)')
  await card.getByRole('button', { name: /Cancel|Done/ }).first().click({ timeout: 5000 }).catch(() => {})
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
  await until(async () => (await frame.locator('.dialogue-lab').count()) === 1, 'the dialogue lab', 60_000).catch(() => {})
  check('the frame shows the lab alone: no web lab bar', (await frame.locator('.dialogue-lab').count()) === 1 && (await frame.locator('.lab-bar').count()) === 0, frame.url())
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
  if (onlyM3) throw Object.assign(new Error('only m3'), { onlyM3: true, dev })
  if (onlyM4) throw Object.assign(new Error('only m4'), { onlyM4: true, dev })
  if (onlyM5) throw Object.assign(new Error('only m5'), { onlyM5: true, dev })
  if (onlyM6) throw Object.assign(new Error('only m6'), { onlyM6: true, dev })

  // #/world/lab/dialogue opens the dialogue lab where it was left; lab.here writes where it landed.
  const landed = await until(async () => {
    const s = await viewState(page, 'dialogue')
    return s?.path && !s.path.startsWith('/#/world/lab') && s.path
  }, 'lab.here in view.state', 30_000).catch(() => undefined)
  check('lab.here → view.state.path', Boolean(landed?.startsWith('/#/world/dialogue')) && !landed.includes('lab=solo'), landed)
  await shot('2-ready')

  const moved = '/#/world/dialogue/thailand'
  await frame.evaluate((hash) => { location.hash = hash }, moved.slice(1))
  await until(async () => (await viewState(page, 'dialogue'))?.path === moved, 'the dialogue path', 15_000).catch(() => {})
  const replaced = '/#/world/dialogue/thailand/trip?from=qa'
  await frame.evaluate((hash) => history.replaceState(null, '', hash), replaced.slice(1))
  const saved = await until(async () => (await viewState(page, 'dialogue'))?.path === replaced && replaced, 'replaceState to reach view.state', 15_000).catch(() => undefined)
  check('replaceState reaches view.state.path', saved === replaced, String((await viewState(page, 'dialogue'))?.path))
  check('the frame src stays where it mounted (no reload from path)', frame.url().startsWith(dev.url) && (await frame.evaluate(() => performance.getEntriesByType('navigation').length)) === 1)

  // A reload in the frame keeps its place (no Splash).
  await frame.evaluate(() => location.reload())
  const reloaded = await until(async () => {
    const f = frameOn(page, dev.url)
    return f && (await f.locator('.dialogue-lab').count()) === 1 && f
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
      return f && (await f.locator('.dialogue-lab').count()) === 1 && new URL(f.url()).hash
    }, 'the frame after sharing restarted the server', 60_000).catch(() => undefined)
    check('sharing restarts the server and the frame comes back in place', back === replaced.slice(1), back)
    await shot('5-ipad-qr')
    await page.getByRole('button', { name: 'Stop sharing' }).click()
    await until(async () => (await serviceIn(page, root))?.lan === false && (await serviceIn(page, root))?.state === 'ready', 'sharing to stop', 60_000).catch(() => {})
  } else console.log('  (no LAN interface: skipped sharing)')
  await page.getByRole('dialog', { name: 'Open on iPad' }).getByRole('button', { name: /Cancel|Done/ }).click({ timeout: 5000 }).catch(() => {})

  // ── M2: the lab's own agent, Save and Ask ──
  const devUrl = (await serviceIn(page, root)).url
  await tabsCheck({ app, page, shot, until, replaced })
  const embedded = page.locator('.embedded-view')

  const SLIDE = path.join(root, 'src/world/places/poles/activities/slide/slide.ts')
  const original = readFileSync(SLIDE, 'utf8')
  try {
    let lab = await showLab(page, until, 'feel')
    const agents = async () => (await views(page)).filter((v) => v.type === 'agent' && v.parentViewId === 'feel')
    check('the agent starts folded, and not made yet', (await embedded.count()) === 0 && (await agents()).length === 0)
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
    await f.evaluate(() => { window.qaSameFrame = true })
    const same = () => frameOn(page, devUrl)?.evaluate(() => window.qaSameFrame === true).catch(() => false)
    await f.getByRole('button', { name: 'Ask agent' }).click()
    const prompt = page.locator('.embedded-view textarea[aria-label="Prompt"]')
    const draft = await until(async () => {
      const v = await prompt.inputValue()
      return v.includes('Feel for #/world/poles/slide') && v
    }, 'the draft', 10_000).catch(() => '')
    check('Ask agent fills the agent’s draft with the feel note', Boolean(draft), JSON.stringify(draft.slice(0, 90)))
    labAgent = await until(async () => (await viewState(page, 'feel'))?.agent, 'the agent in view.state', 10_000).catch(() => undefined)
    const made = await agents()
    check('the first Ask makes the one agent (a child view, id in view.state)', made.length === 1 && made[0].id === labAgent, JSON.stringify(made.map((v) => v.title)))
    check('Ask agent opens the agent without reloading the lab', await same())
    const frameBox = await page.locator('iframe').first().boundingBox()
    const agentBox = await embedded.first().boundingBox().catch(() => null)
    check('the agent shows beside the lab, right of the frame', agentBox && frameBox && agentBox.x >= frameBox.x + frameBox.width - 4, JSON.stringify({ frame: frameBox, agent: agentBox }))
    // Plan A4: the compact embedded view's top pane is where the CLI's terminal goes; a Claude Code permission prompt
    // (the tool, its command, the question and three choices) needs about 12 rows. At the terminal's 12-13 px font a
    // row is about 17 px, a column about 7.5 px.
    const display = await page.locator('.embedded-view .agent-display').first().boundingBox().catch(() => null)
    check('the embedded terminal pane is big enough for a permission prompt (≥ 12 rows, ≥ 50 columns)', Boolean(display) && display.height / 17 >= 12 && display.width / 7.5 >= 50, display && `${Math.round(display.height)}×${Math.round(display.width)} px`)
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

    // The Agent button folds the pane away and back, and its handle sizes it; the lab keeps running.
    const toggle = page.getByRole('button', { name: 'Agent', exact: true })
    await toggle.click()
    const folded = await until(async () => (await embedded.count()) === 0, 'the pane to fold', 10_000).catch(() => false)
    const sameFolded = await same()
    await toggle.click()
    const back = await until(async () => (await prompt.inputValue().catch(() => '')) === draft, 'the pane to come back', 30_000).catch(() => false)
    check('Agent folds the pane and brings it back (same draft), the lab never reloads', folded && back && sameFolded && (await same()), JSON.stringify({ folded, back, sameFolded }))
    const handle = await page.getByRole('separator', { name: 'Resize the agent' }).boundingBox()
    const wide = (await embedded.first().boundingBox()).width
    await page.mouse.move(handle.x + 3, handle.y + 200)
    await page.mouse.down()
    await page.waitForTimeout(200)
    await page.mouse.move(handle.x - 60, handle.y + 200, { steps: 6 })
    await page.mouse.up()
    const wider = await until(async () => {
      const w = (await embedded.first().boundingBox()).width
      return w > wide + 40 && w
    }, 'the pane to widen', 5000).catch(() => 0)
    const kept = await until(async () => { const w = (await viewState(page, 'feel'))?.agentWidth; return w > 440 && w }, 'the width to be kept', 10_000).catch(() => 0)
    check('dragging its handle (over the frame) widens the agent, the lab never reloads', wider > 0 && (await same()) && kept, `${wide} → ${wider}, kept ${kept}`)
  } finally {
    writeFileSync(SLIDE, original)
  }
  if (!onlyM2) {
    await m3({ app, page, shot, until, devUrl })
    await m4({ page, shot, until })
    await m5({ page, shot, until })
  }
  // Back where the restart check expects the dialogue lab.
  await showLab(page, until, 'dialogue')
  await until(async () => {
    const f = await liveFrame(page)
    if (f && new URL(f.url()).hash !== replaced.slice(1)) await f.evaluate((hash) => { location.hash = hash }, replaced.slice(1))
    return (await viewState(page, 'dialogue'))?.path === replaced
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
    const b2 = f2 && (await until(async () => (await f2.locator('.dialogue-lab').count()) === 1, 'the second lab', 60_000).catch(() => false))
    check('second worktree’s lab opens on its own server', Boolean(b2))
    await shot('7-second-worktree')
    check('the first worktree’s server keeps running beside it', (await serviceIn(page, root))?.state === 'ready')
    await page.getByText(path.basename(root), { exact: true }).first().click()
    await page.waitForTimeout(1000)
  }

  check('no errors in the DimSum window', windowErrors.length === 0, windowErrors.join('\n'))
} catch (e) {
  if (!e.onlyM3 && !e.onlyM4 && !e.onlyM5 && !e.onlyM6) throw e
  if (e.onlyM3) await m3({ app, page, shot, until, devUrl: e.dev.url })
  else if (e.onlyM4) await m4({ page, shot, until })
  else if (e.onlyM6) await m6({ page, shot, until })
  else await m5({ page, shot, until })
  check('no errors in the DimSum window', windowErrors.length === 0, windowErrors.join('\n'))
} finally {
  await app.close()
}

// The one real agent run (M4): the same profile, the real Claude Code.
if (process.env.QA_REAL_AGENT === '1') {
  // A fresh agent session for the real CLI (the old one's conversation was the simulated CLI's): the lab makes a new one.
  const state = JSON.parse(readFileSync(path.join(profile, 'workbench-state.json'), 'utf8'))
  for (const w of state.workspaces) {
    const lab = w.views.find((v) => v.id === 'feel')
    if (lab?.state?.agent) w.views = w.views.filter((v) => v.id !== lab.state.agent && v.parentViewId !== 'feel')
    if (lab?.state) Object.assign(lab.state, { agent: undefined, agentOpen: false })
  }
  writeFileSync(path.join(profile, 'workbench-state.json'), JSON.stringify(state))
  ;({ app, page, shot, until } = await launch({ realAgent: true }))
  const errors = []
  page.on('pageerror', (e) => errors.push(e.stack ?? e.message))
  try {
    await until(async () => (await serviceIn(page, root))?.state === 'ready', 'the dev service (real agent run)', 180_000)
    await m4Real({ page, shot, until })
    check('M4 real: no errors in the DimSum window', errors.length === 0, errors.join('\n'))
  } finally {
    await app.close()
  }
}

// A restart: the Lab view opens where it was.
const restart = !onlyM3 && !onlyM4 && !onlyM5 && !onlyM6
if (restart) ({ app, page, shot, until } = await launch())
if (restart) try {
  const dev = await until(async () => {
    const s = await serviceIn(page, root)
    return s?.state === 'ready' && s
  }, 'the dev service after a restart')
  const frame = await until(async () => frameOn(page, dev.url), 'the lab frame after a restart')
  await until(async () => (await frame.locator('.dialogue-lab').count()) === 1, 'the lab after a restart', 60_000).catch(() => {})
  const hash = new URL(frame.url()).hash
  check('a restart opens the lab where it was', hash === '#/world/dialogue/thailand/trip?from=qa', hash)
  await showLab(page, until, 'feel')
  const agent = (await viewState(page, 'feel'))?.agent
  const beside = await until(async () => (await page.locator('.embedded-view').count()) === 1, 'the agent after a restart', 20_000).catch(() => false)
  check('a restart keeps the Feel tab\'s agent session, open beside it', Boolean(agent) && agent === labAgent && beside, agent)
  await shot('6-after-restart')
} finally {
  await app.close()
}

// The profile holds the keys M3 typed in (encrypted): throw it away.
rmSync(profile, { recursive: true, force: true })
const failed = results.filter((r) => !r.ok)
console.log(`\n${results.length - failed.length}/${results.length} passed · profile ${profile} · shots ${path.relative(repo, out)}/`)
process.exit(failed.length ? 1 : 0)
