---
name: ship-pr
description: Build and publish the review page and open or update the PR for a toy check-in or a fix, so the user judges it in a few minutes on their phone (a reel to watch, a table read to hear, at most three questions) instead of reading a wall of PR text. Use whenever you commit work in this repo and open or update a pull request, and to handle the bot review (Codex or Copilot).
---

# Ship PR: the review page is the PR

The user reviews on their phone in a few minutes. The PR body leads with what Kaylee gets and a reel moving inline;
one tap opens the review page with the table read and their questions. Code notes are folded below. Write to the
user as "you" everywhere (PR, `review.json`, captions, link labels); never "Dad".

## 1. Branches and PRs

- **A toy:** one branch (`<your GitHub login>/<toy>`) and one PR for its whole life. Nothing reaches Kaylee
  before the user merges it at Ship.
- **A fix or a guidance/tooling change:** its own small branch and PR.
- **Every PR opens ready for review, never as a draft:** a draft doesn't trigger the bot review.
- Before pushing a shallow clone's branch, `git fetch origin main` (rebase if needed). Never merge yourself.

## 2. The review page

**Non-gameplay PRs (docs, instructions, settings, tooling): your call.** Skip the page, and its link, when the PR body
says it all. Make one when a big change or refactor is easier to review with better formatting.

For changes affecting audio, complete the listening pass in `docs/qa.md` before publishing. Repeat it after the voices job supplies new clips.

1. Write `review/review.json` (fields at the top of `scripts/review.mjs`):
   - `title`, `checkIn` ("Hear", "Play it", "Ship" or "fix"), `kaylee`: one line on what she gets, in her terms.
   - `questions`: **at most three**, about taste, family or Kaylee, answerable in a word. None is fine.
   - `tableReads`, `reels`, `links` (the one or two section links that matter, from
     `node scripts/pr-links.mjs --pr <n>`; a `?feel=1` link when there are feel knobs), `listens` (`sfx` skill).
   - `scenes`: for a PR that touches 3D rendering, the scenes it changes most. The page then shows **New vs live**: a
     link into the preview and one into the live app per scene, and the frame rates fill in from what the user plays.
     Left out, it picks up to six itself. Never ask the user to add a URL switch or report a number.
     **Play new must run the thing being judged.** It opens the PR's build with no URL switches, so a change behind a
     switch is off there and both buttons play the same game. Pick one:
     - The user is judging the change: make it the default in this PR, so Play new has it.
     - It stays off, or the tests said it isn't worth keeping: `"scenes": false` (no card), and say so in `kaylee`.
     - It's on but should look and feel the same (a refactor): one or two scenes, and `kaylee` says "Nothing should look
       or feel different" and what to watch for.
2. `npm run build && node scripts/review.mjs --reels` (`--chromium` where WebKit isn't installed; film 3D on the Mac,
   `reel` skill). Open `review/index.html` at phone width: does it make sense in ten seconds? With a New vs live card,
   open a Play new link on the preview once it's up and confirm the change is running (what you see, or the QA state).
3. `node scripts/review.mjs --publish` (to the `review-pages` branch, never main), **then** push. The preview copies
   the page to `<preview>/review/` and adds the script sheet of changed lines. Publishing again later updates it in a
   minute or two; a closed PR's page is removed by itself.
4. **See it live before you say it's ready:**
   `curl -so /dev/null -w '%{http_code}' https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-<n>/review/` → `200`.
   Never hand the user a link that 404s.

## 3. The PR body

Open it with the REST API (works in every session; GraphQL doesn't in the cloud):

```
gh api repos/neb636/Kaylee-Gamepack/pulls -f title='<Toy>: <check-in>' -f head='<branch>' -f base=main -F draft=false -F body=@body.md
gh api repos/neb636/Kaylee-Gamepack/issues/<n>/assignees -f 'assignees[]=neb636'
gh api -X PATCH repos/neb636/Kaylee-Gamepack/pulls/<n> -F body=@body.md      # each check-in
gh pr ready <n>    # only if a PR somehow opened as a draft; cloud: gh api -X POST repos/neb636/Kaylee-Gamepack/pulls/<n>/ccr/ready_for_review
```

The preview lives at `https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-<n>/`.

```markdown
**Hear the script.** <What Kaylee gets, one line.>

![The reel](https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-<n>/review/reel/<name>.gif)

**[▶ Open the review page](https://neb636.github.io/Kaylee-Gamepack/pr-preview/pr-<n>/review/)**: the reel, the table
read (3 min), and your questions:
1. <question>

<details><summary>For code readers</summary>

What changed and where, calls you made on your own (and why), `npm run verify`, known small things.
</details>

Next: <one line on what comes next, so the next session can pick it up>
```

A new PR has no preview yet: write the body, then edit in the links. At Ship the top line says what changed since the
user played it; a fix's top line is the before and after. If the voices job failed, say so at the top.

## 4. The bot review (handle it; the user never sees it)

A review bot (Codex or GitHub Copilot, whichever the user has switched on in GitHub) reviews every PR on open and on
each push. Handle both the same way. Right after a push, run `node scripts/watch-review.mjs --pr <n>` (Claude Code:
in the background; Codex CLI: with a timeout of 8+ minutes): it watches for either reviewer. It prints `CLEAN`,
`FINDINGS`, `NOREVIEW`, `TIMEOUT` or `CLOSED`. For each finding, **verify it first** (read the code, reproduce it),
then reply on its thread
(`gh api repos/neb636/Kaylee-Gamepack/pulls/<n>/comments/<id>/replies -f body=...`):

- **Real:** fix it, `npm run verify`, push, reply `Fixed in <sha>: <what changed>`, react 👍
  (`gh api repos/neb636/Kaylee-Gamepack/pulls/comments/<id>/reactions -f content=+1`).
- **Not real:** `Not an issue: <the evidence>`.
- **Too nitpicky** (a hand-edited link that still opens something sensible, a tiny bounded cost whose fix adds code,
  an overstated severity, a style preference): react 👎 and reply `Not worth it: <why>`. Something that doesn't work
  as built (a line that never plays, a crash, a lost save, a leak) is never nitpicky.
- **Needs the user** (art, family, what a toy does): one line on the next review page, not in a thread.

After pushing fixes, run `node scripts/watch-review.mjs --pr <n> --again "<what changed>"` (it asks the same
reviewer again: `@codex review` or a re-requested Copilot review) and watch, until `CLEAN` or a round with nothing
new to push (all `Not an issue` / `Not worth it`). On `TIMEOUT`, ask once more; on `NOREVIEW` or `CLOSED`, stop.
