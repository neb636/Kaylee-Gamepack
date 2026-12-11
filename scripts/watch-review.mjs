// Waits for the bot review of a PR's latest commit, prints what it found, and exits. Works with whichever reviewer
// the repo has switched on in GitHub (Codex or Copilot, or both), so switching reviewers needs no change here or in
// the guidance: it watches for both and reports the first one that finishes on the head commit.
// Silent while waiting, so it costs no context until it prints. Claude Code runs it in the background (Monitor or
// run_in_background); the Codex CLI runs it as an ordinary command and waits (give it an 8-minute timeout).
//   node scripts/watch-review.mjs --pr 182 [--again "what changed"] [--timeout 420] [--interval 20]
// --again asks the bot that reviewed this PR before to review again (Codex: an `@codex review: ...` comment;
// Copilot: a re-requested review), then watches.
// Output lines (each one wakes the session): FINDINGS (then one block per open inline comment), CLEAN, NOREVIEW,
// TIMEOUT, CLOSED.
// Codex keeps one summary comment with a machine-readable state (status + commit_sha). Copilot submits an ordinary
// PR review on a commit (reviewer copilot-pull-request-reviewer[bot], inline comments by "Copilot"). Either way the
// inline findings are ordinary PR review comments. Typical review time: 1-2 minutes after a push.
import { execFileSync } from 'node:child_process'

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`)
  return i > 0 ? process.argv[i + 1] : fallback
}
const pr = arg('pr')
if (!pr) {
  console.error('usage: watch-review.mjs --pr <number> [--again "what changed"] [--timeout 420] [--interval 20]')
  process.exit(2)
}
const again = arg('again')
const timeoutS = Number(arg('timeout', 420))
const intervalS = Number(arg('interval', 20))

const run = (...args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const gh = (...args) => JSON.parse(run(...args) || 'null')
const api = (path) => gh('api', '--paginate', '--slurp', path).flat()
// The bots' exact logins (a person whose name contains "codex" or "copilot" isn't a reviewer bot)
const CODEX = new Set(['chatgpt-codex-connector[bot]', 'chatgpt-codex-connector'])
const COPILOT = new Set(['copilot-pull-request-reviewer[bot]', 'copilot-pull-request-reviewer', 'Copilot'])
const isCodex = (c) => CODEX.has(c.user?.login ?? c.login)
const isCopilot = (c) => COPILOT.has(c.user?.login ?? c.login)
const isBot = (c) => isCodex(c) || isCopilot(c)

const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000))

const isCodexSummary = (c) => isCodex(c) && c.body.includes('codex-pull-request-review-summary')

// With --again, a review only counts if it's newer than the ones already there (the head may not have moved)
let seenCopilotReviews = new Set()
let seenCodexSummary = null
if (again) {
  // Ask whichever bot has reviewed this PR before (a Codex setup notice doesn't count); if neither has yet, ask both
  const reviews = api(`repos/{owner}/{repo}/pulls/${pr}/reviews`)
  const summary = api(`repos/{owner}/{repo}/issues/${pr}/comments`).find(isCodexSummary)
  seenCopilotReviews = new Set(reviews.filter(isCopilot).map((r) => r.id))
  seenCodexSummary = summary?.updated_at ?? null
  const usedCodex = Boolean(summary) || reviews.some(isCodex)
  const usedCopilot = seenCopilotReviews.size > 0
  if (usedCodex || !usedCopilot) run('pr', 'comment', pr, '--body', `@codex review: ${again}`)
  if (usedCopilot || !usedCodex) {
    try {
      run('pr', 'edit', pr, '--add-reviewer', '@copilot')
    } catch {
      // Copilot isn't available on this repo; Codex was asked above
    }
  }
}

const started = Date.now()

const openThreads = (all) => {
  // Findings can sit on an earlier commit's thread after a follow-up push, so look at every bot thread that nobody
  // has replied to yet, not only the ones on the current commit.
  const answered = new Set(all.filter((c) => !isBot(c) && c.in_reply_to_id).map((c) => c.in_reply_to_id))
  return all.filter((c) => isBot(c) && !c.in_reply_to_id && !answered.has(c.id))
}

const printFindings = (who, head, open, hint) => {
  const short = head.headRefOid.slice(0, 7)
  console.log(
    `FINDINGS ${who} reviewed ${short} on PR #${pr} and reports findings: ${open.length} unanswered comment(s).` +
      (open.length ? '' : ` None found as inline threads; ${hint}`),
  )
  for (const c of open) {
    const where = c.commit_id === head.headRefOid ? '' : ` [earlier commit ${c.commit_id.slice(0, 7)}]`
    const by = isCopilot(c) ? 'Copilot' : 'Codex'
    console.log(
      `--- ${c.path}:${c.line ?? c.original_line}${where} (${by}, comment id ${c.id})\n` +
        c.body.replace(/<[^>]+>/g, '').trim(),
    )
  }
}

while (true) {
  try {
    const head = gh('pr', 'view', pr, '--json', 'headRefOid,state')
    if (head.state !== 'OPEN') {
      console.log(`CLOSED PR #${pr} is ${head.state}; stopped watching.`)
      break
    }
    const short = head.headRefOid.slice(0, 7)
    const issueComments = api(`repos/{owner}/{repo}/issues/${pr}/comments`)

    // Codex
    const summary = issueComments.find(isCodexSummary)
    const refused = issueComments.find((c) => isCodex(c) && c.body.includes('To use Codex here'))
    const state = summary && JSON.parse(summary.body.match(/codex-review-state:v1 (\{.*?\}) -->/s)?.[1] ?? 'null')
    const codex = state?.code_review
    const codexFresh = !seenCodexSummary || summary.updated_at !== seenCodexSummary
    if (codex?.status === 'completed' && codex.commit_sha === head.headRefOid && codexFresh) {
      if (!codex.has_any_findings) {
        console.log(`CLEAN Codex reviewed ${short} on PR #${pr}: no findings.`)
        break
      }
      const open = openThreads(api(`repos/{owner}/{repo}/pulls/${pr}/comments`))
      printFindings('Codex', head, open, 'read the Codex summary comment on the PR.')
      break
    }

    // Copilot
    // A Copilot "review" can be only a notice that it didn't review (out of quota): that's no review, not CLEAN.
    const copilotReviews = api(`repos/{owner}/{repo}/pulls/${pr}/reviews`).filter(
      (r) => isCopilot(r) && r.commit_id === head.headRefOid && r.state !== 'PENDING' && !seenCopilotReviews.has(r.id),
    )
    const declinedCopilot = (r) => /unable to review/i.test(r.body ?? '')
    const copilotReview = copilotReviews.filter((r) => !declinedCopilot(r)).at(-1)
    const copilotDeclined = copilotReviews.find(declinedCopilot)
    if (copilotDeclined && !copilotReview && !summary && (Date.now() - started) / 1000 > Math.min(180, timeoutS)) {
      console.log(`NOREVIEW Copilot declined to review PR #${pr}: "${copilotDeclined.body.replace(/\s+/g, ' ').slice(0, 160)}"`)
      break
    }
    if (copilotReview) {
      const all = api(`repos/{owner}/{repo}/pulls/${pr}/comments`)
      const open = openThreads(all)
      if (!open.length) {
        console.log(`CLEAN Copilot reviewed ${short} on PR #${pr}: no open comments.`)
        break
      }
      printFindings('Copilot', head, open, 'read the Copilot review on the PR.')
      break
    }

    if (refused && !summary) {
      // Codex answered with a setup notice instead of reviewing. Copilot may still be coming (it can take a minute
      // to show up as a requested reviewer), so give it a grace period before stopping.
      const requested = gh('api', `repos/{owner}/{repo}/pulls/${pr}/requested_reviewers`)
      const copilotPending = requested?.users?.some(isCopilot)
      if (!copilotPending && (Date.now() - started) / 1000 > Math.min(180, timeoutS)) {
        console.log(`NOREVIEW Codex declined to review PR #${pr}: "${refused.body.replace(/\s+/g, ' ').slice(0, 160)}"`)
        break
      }
    }
  } catch (e) {
    // transient gh/network errors: keep trying until the timeout
  }
  if ((Date.now() - started) / 1000 > timeoutS) {
    console.log(`TIMEOUT No finished review of PR #${pr} after ${timeoutS}s; stopped watching.`)
    break
  }
  await sleep(intervalS)
}
