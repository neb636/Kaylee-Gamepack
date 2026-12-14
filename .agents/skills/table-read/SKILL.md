---
name: table-read
description: The Hear check-in of the toy loop, and any change to spoken lines. Turn a toy's lines into a table read the user hears in about three minutes (every line in its real voice, in play order) with a script sheet, so no voice is final before they have heard it. Use whenever lines.ts or a cast.json changes, before a toy's Hear check-in, and when the user asks to hear a script.
---

# Table read: the user hears the script before it's final

A line that reads fine can sound wrong. Voices are cheap, so record them as scratch early and let the user hear them in
context. Once they've heard a toy's lines, they're locked: anything new or reworded goes in the next table read.

## 1. Make the lines worth hearing

- Write `lines.ts` in **play order**, with a comment above each line saying when it plays ("Sparkle, when the 👆
  shows"). The table read uses that order and shows those comments as stage directions.
- Record them: push the branch, the PR's `voices` job records and commits the clips, then `git pull`
  (`docs/voices.md`). If that job fails, tell the user in one line: unrecorded lines play silent on her iPad.

## 2. Make it and fix the easy flags

```
node scripts/table-read.mjs --list <place>      # the groups and their sizes
node scripts/table-read.mjs <place> <group>     # e.g. thailand mall.barber, canada bath
node scripts/table-read.mjs --changed           # every group this branch changed, new and reworded marked
```

Fix every flag yourself before the user listens; never ask them about one:
- **not recorded:** record it.
- **long** (over 3 s): shorten it, unless the slowness is the joke.
- **name:** rule 5. **rule 8:** temple or Buddha words; take them out and tell the user.
- **touch only:** a gesture instruction without `onDevice` (rule 2).
- **twice:** the same words in two places; vary them unless it's a repeated hint.

Then read the sheet top to bottom as the story she'll hear: first touch after at most two lines? Does Sparkle nag?
Does each character sound like themselves?

## 3. Put it in front of the user

Add `"tableReads": [["<place>", "<group>"]]` to `review/review.json` and publish the review page (`ship-pr` skill). The
PR preview also adds a script sheet (no audio) for every group a PR changes, so a script change never reaches main
unseen.

Their questions are about taste only, at most three, answerable in a word ("Is 'Close enough!' funny or mean?"). When
they answer, change the lines, re-record, and say what changed on the next review page.
