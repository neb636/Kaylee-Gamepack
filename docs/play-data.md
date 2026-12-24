# Her play data

The game is built for one child. What she does with it on her own decides what gets built, fixed or retired: her
favorites shape the next ideas (she loved the haircut game, so the snowman became a decorating game), a section she
keeps leaving is the next fix, and a toy untouched for three weeks comes off her map (the code stays). Nobody records
her: no names, no pictures. This page is the whole of what we learn from her play.

Only the main site sends play (`src/posthog.ts`: `VITE_POSTHOG_ENABLED=true` is set only by `deploy.yml`). PR previews
send performance reports and nothing else (`=perf`, `preview.yml`); local builds send nothing. Read it with the PostHog MCP.

## Who is who

| Who | How it's tagged | What it sends |
|---|---|---|
| **Her** (the target audience) | `target_audience: true` on every event, and one identified person, `target-audience`, for all her devices | everything |
| **The user** (a tester) | `?tester=1` once per browser (`?tester=0` undoes it), before the `#` or after it (`…/#/world?tester=1`); `tester: true` on its events | errors (`$exception`), performance reports (`perf_report`) and logs only |
| Anyone else on the public site | nothing | everything, untagged: leave it out |

- **Her iPad** was found in the data on 2026-11-21: an 820×1180 screen that reports itself as "Mac OS X / Safari"
  (iPads do), in Bangkok while she was there. Its two anonymous ids are listed in `src/posthog.ts`
  (`TARGET_AUDIENCE_IDS`): the iPad tags itself on its next launch. Before that, its events aren't tagged. Find them by
  `distinct_id`:
  - `01a17bf5-be61-78c6-96d3-10f54e01ffb3`: Safari, 2026-10-27 to 2026-11-12
  - `01a1d15e-e84c-7f57-9643-727cd59f29e5`: the Home Screen app, since 2026-11-12
- **A tester's browser goes quiet**: it sends no play at all, only errors and performance. Each
  browser keeps its own tag: Safari and Chrome each need `?tester=1` once. A Home Screen app has no address bar and
  its own storage, so the link can't reach it: find its anonymous id (`standalone: true` on `app_storage`, the screen
  size) and add it to `TESTER_IDS` in `src/posthog.ts`, which tags it on its next launch (`?tester=0` lasts one launch).
- **A new device of hers** (or the iPad after iOS cleared its storage): open `…/Kaylee-Gamepack/?target_audience=1`
  on it once, inside the Home Screen app if it's one (that app's storage is separate from Safari's). If it can't be
  reached, find its anonymous id the same way (screen size, place, lots of `world_section_*`, no `tester`) and add
  it to `TARGET_AUDIENCE_IDS`.

## The events

| Event | Properties | From |
|---|---|---|
| `world_section_entered` / `world_section_left` | `place`, `activity`, `section`; `part` where a section holds several things to play (the Nan drive: `road=three`); on leave `seconds`, `taps`, `hints`, `why` (`next`, `away`, `hidden`) | `src/world/diary.ts` |
| `world_activity_started` / `world_activity_completed` | `place_id`, `activity_id` (+ `stamp_count` on complete) | `src/world/PlaceFrame.tsx` |
| `world_place_opened`, `world_trophy_won` | `place_id` | `PlaceFrame.tsx` |
| `world_shelf_play` | `game`, `from`: `cover-last`, `cover-loved`, `cover-new` (the big banners), a row (`animals`, `again`, ...) or `surprise`. (Before the home screen of 2026-12-21: `favorite`) | `src/world/home/Home.tsx` |
| `world_first_play` | `game`, `seconds` from opening the app, `via` (the same values, or `map` for a country's map or a link); once per launch | `src/world/home/plays.ts` |
| `world_game_ended` | `game`, `via` (`card`, `map`: a country's or a trip's map, a door or a pin, `link`), `how` (`finished`, `top-left`, `put down`: the screen went dark or she switched apps, `left`: another way out), `seconds` played; `resumed` when she had put it down and came back | `src/world/ends.ts` |
| `world_end_choice` | `game`, `choice` (`again`, `next`, `home`, `map`, `video`), `seconds` since the game ended. A video she plays is one, then where she goes after it | `src/world/ends.ts` |
| `world_next_play` | `game`, `after` (the game before), `via`, `seconds` since that one ended (**the target: under 15**) | `src/world/ends.ts` |
| `perf_report` | one per visit to a 3D scene, from every device and PR previews (Frame rates, below) | `src/perf-log.ts` |
| `perf_profile_*` | only with `?profile=1`: every 10 s of a long test on a real device (The deep profile, below) | `src/world/engine3d/profile.ts` |
| `game_restarted`, `chunk_reload` | | `src/shell/WinCeremony.tsx`, `src/chunk-recovery.ts` |
| `app_storage` | `usage_mb`, `quota_mb`, `persisted`, `standalone`, `offline_ready`, `cache_count` (once a day) | `src/storage-report.ts` |
| `offline_save_failed` | `error` (`QuotaExceededError` = out of space), `build`, `usage_mb`, `quota_mb` (once per build) | `src/offline/sw.js` → `register.ts` |
| `$pageview`, `$autocapture`, `$rageclick`, `$exception` | PostHog's own | posthog-js |

`hints` is a soft sign she was stuck: most hints come after a while with nothing touched, but a few are scripted (one
plays right after she boards the boat), so compare a section with itself over weeks. A `$rageclick` in a game is often
just fast play.

**Where a game ends.** A game is a home screen card that isn't a place (a map, the hall and the house aren't games). It's
`finished` at its stamp or its own end card; the wardrobe and the Big Frame have none, so there `top-left` is the normal
way out. A `put down` she came back to is followed by a second event with `resumed`: leave the resumed ones out when you
count plays. Time with the screen dark never counts toward `world_next_play`. Puzzles and coloring aren't measured. In
tests and QA the last events are in `window.__kayleeEnds`. A new game with its own end card calls `ends.finished()` when
it shows and `ends.again()` on its 🔁 (one that ends in a stamp gets this from `useStampFlow`).

## Frame rates

Every visit of 5 s or more to a 3D scene sends one `perf_report`: from her iPad, testers and PR previews alike, with
nothing to switch on. `src/world/engine3d/perfReport.ts` measures, `src/perf-log.ts` sends. 2D games aren't measured.

| Question | Properties |
|---|---|
| Which play? | `run` (one launch), `build` (`main`, `pr-767`), `commit`, `link` (opens the same scene), `review` (on `main`: the PR it was compared with), `overrides` (the link's switches: `fps=30 dpr=2`) |
| Where? | `place`, `activity`, `section`, `seconds`, `run_minute` (minutes since the app opened: a warm device is slower) |
| What device? | `device` (`ipad`, `iphone`, `mac`, `other`), `screen`, `standalone`, `refresh_hz` (30 = Low Power Mode) |
| Was it smooth? | `verdict`, `fps`, `fps_low` (the slowest single second), `frame_p95_ms`, `slow_pct` (frames over 25 ms), `hitches` (over 100 ms), `worst_ms`; `freezes` (over 50 ms, **the only count with the first second in it**) |
| Did it lag? | `gpu_ms`, `gpu_p95_ms` (from asking for a frame to the GPU finishing it), `touch_ms`, `touch_p95_ms` (from her finger to that), `touch_worst_ms` (the longest frame with a finger down or just lifted) |
| Did it get worse? | `quality_drops`, `dpr_start`, `dpr_end`; `fps_first` and `fps_last` (30 s each, visits over 90 s) |
| Why? | `update_ms`, `render_ms` (our JavaScript; low with a low `fps` = the GPU), `calls`, `tris_k`, `ready_ms` (building the scene), `start_worst_ms` (the longest frame of its first second), `ended` (`gpu_lost` = iOS took the GPU back) |

- `verdict`: `smooth` is 55+ fps, under 5% slow frames, no quality drop and `gpu_ms` under 33; `rough` is under 45 fps or 15%+ slow frames;
  otherwise `ok`. It's empty when the numbers say nothing about the build: Low Power Mode, or a link with `fps=`, `dpr=`...
- **Read `quality_drops` with `fps`.** A slow device gets a lower resolution, so a regression can hold 60 fps and look blurrier.
  A scene opens at the level it settled on last time (`quality.ts`), so read `dpr_start` too: a low one with no drops is a
  device that already gave up some of the picture.
- **The same `fps` can feel different.** `fps` counts the frames we asked for; the GPU can be behind, and then the world
  trails her finger. `gpu_ms` and `touch_ms` (`src/world/engine3d/gpuWatch.ts`) are medians of a few frames a second.
  Compare them between builds on one device, not with a target: the screen adds time no browser reports, and a phone
  slows its GPU down when there's little to draw.
  **Only PR previews, the live site opened from a review page, and testers have the "Did it lag?" numbers** (`timesLag` in
  `src/posthog.ts`): asking the GPU is a little extra work, so her iPad never does it.
- `calls` and `tris_k` include shadows since 2026-12-13.
- **"It freezes" and 60 fps can both be true.** Read `freezes` and `start_worst_ms`: the opening frame froze for 80-400 ms on
  most visits (2026-12-13) while `hitches` said 0.
- The first second, idle time (the 30 fps cap), pauses and hidden time aren't counted.
- **A PR against the live app:** its review page has a "New vs live" card when it touches 3D rendering
  (`scripts/review-scenes.mjs`). **Play new** and **Play live** open the same scene in each, and the card fills in from
  this phone's storage, which previews, review pages and the live site share. A Home Screen app has its own storage, so its
  plays reach PostHog but not the card. Play live carries `?review=<pr>`: that tab sends what a tester's does.
  Before you compare the two, check the change was on in Play new (`ship-pr` skill): behind a URL switch it's off, and
  the numbers only say the PR broke nothing.

```sql
SELECT properties.build AS build, properties.place AS place, properties.activity AS activity, properties.section AS section,
       properties.device AS device, round(median(toFloat(properties.fps)), 1) AS fps,
       round(median(toFloat(properties.gpu_ms))) AS gpu_ms, round(median(toFloat(properties.touch_ms))) AS touch_ms,
       round(avg(toFloat(properties.slow_pct)), 1) AS slow_pct, sum(toInt(properties.quality_drops)) AS drops, count() AS visits
FROM events
WHERE timestamp >= now() - INTERVAL 14 DAY AND event = 'perf_report' AND properties.verdict IS NOT NULL
  AND properties.build IN ('main', 'pr-767')
GROUP BY build, place, activity, section, device
ORDER BY place, activity, section, device, build
```

## The deep profile

For a long test on a real device (the user's 20 minutes through every 3D level on a slow iPad), `?profile=1` sends
everything, every 10 seconds. A review page with `"profile": { "minutes": 20 }` in its `review.json` has a card that starts
it and lists every 3D level with its sections, ticked off as they're played (`scripts/review-profile.mjs`). The tab keeps it
on through section links (`?profile=0` turns it off). It works wherever performance is sent (PR previews and the live site),
never on a local build: a laptop's numbers aren't an iPad's. Its `perf_report`s say `overrides: profile=1`.

| Event | What's in it |
|---|---|
| `perf_profile_device` | once per launch: `gpu` and `gpu_vendor` (WebGL's name for the chip), `max_texture`, `cores`, `window`, `user_agent`, `nav_type` (`reload` after iOS threw the tab away to free memory) |
| `perf_profile_tick` | every 10 s in a 3D scene, or when the scene changes or the page hides (`why`). Frame times: `fps`, `frame_p50_ms` … `frame_p99_ms`, `frame_max_ms`, a histogram (`frames_le17`, `_le25`, `_le33`, `_le50`, `_le100`, `_le250`, `frames_gt250`), `slow_pct`, `idle_frames` (resting at the 30 fps cap). Why: `update_ms`/`render_ms` (+ `_max_ms`), `js_pct` (share of the frame that was our JavaScript), `calls`/`tris_k` (+ max, shadows in), `dpr`, `msaa`, `canvas`, `pixels_m`, `compiles` (shaders compiled mid-play), `gpu_ms`/`gpu_p95_ms`/`gpu_max_ms`, `touch_ms`/`touch_p95_ms`, `finger_pct`. Over time: `textures`, `geometries`, `programs` alive on the shared renderer (still growing after many scenes = a leak), `quality_changes`. `slowest`: the six slowest frames over 33 ms, each with `ms`, `upd`, `rnd`, `calls`, `tris_k`, `compiles`, `finger` and `note_after` (the world's own line as that frame ended) |
| `perf_profile_load` | each 3D scene's build: `make_ms` (making the world), `compile_ms` (its shaders), `prime_ms` (the first drawing out of sight), `ready_ms` (all of it), `programs`, `textures`, `geometries` |
| `perf_profile_event` | `kind`: `quality` (`what`: `msaa→fxaa` or `dpr 1.75→1.5`), `resize`, `gpu_lost`, `page` (`hidden`/`visible`) |

All of them carry `run`, `build`, `commit`, `device`, `profile_s` (seconds since the profile began), `run_minute` and the
scene (`place`, `activity`, `section`, `view`). Reading one test, slowest scenes first:

```sql
SELECT properties.place AS place, properties.activity AS activity, properties.section AS section,
       count() AS ticks, round(median(toFloat(properties.fps)), 1) AS fps,
       max(toInt(properties.frame_p99_ms)) AS p99_ms, round(avg(toFloat(properties.slow_pct)), 1) AS slow_pct,
       round(median(toFloat(properties.gpu_ms))) AS gpu_ms, round(avg(toFloat(properties.js_pct))) AS js_pct,
       max(toInt(properties.calls_max)) AS calls, max(toInt(properties.tris_max_k)) AS tris_k, sum(toInt(properties.compiles)) AS compiles
FROM events
WHERE timestamp >= now() - INTERVAL 2 DAY AND event = 'perf_profile_tick' AND properties.run = '<run>' AND properties.frames > 0
GROUP BY place, activity, section
ORDER BY fps
```

Over the whole run (does it heat up, leak or lose quality?): `profile_s`, `fps`, `dpr`, `msaa`, `textures`, `geometries`
and `heap_mb` (Chrome only) by tick, in order. `fps` falling at the same scene later in the run is the iPad warming up.

## Offline play

She often plays with no connection. Offline, every event goes into an outbox in localStorage (`src/analytics-outbox.ts`,
up to 2,000 events / 1.5 MB, oldest dropped first). It's sent to PostHog's `/batch/` when the iPad comes back online,
the app opens, or it comes back to the front. Each event keeps its own `uuid` (a resend never double-counts) and the
time it happened, and carries `$replayed_offline: true`. An event leaves the outbox only once PostHog answers with
its JSON, so a hotel wifi login page doesn't lose it. When timing between events matters (a session's length), it's
still right: the times are the real ones.

## Storage on her iPad

The offline copy of the game is the whole build, about 120 MB (2026-11-21). During an update a second copy downloads before the old
one is deleted (`src/offline/sw.js`), so for a few minutes it can take up to twice that. It isn't guaranteed. Since
iPadOS 17 a site's quota is up to about 60% of the disk, but when the iPad runs short, WebKit clears whole sites, least
recently used first, unless the site is in persistent mode (`navigator.storage.persist()`, asked for in
`src/offline/register.ts`; WebKit grants it by heuristics such as "it's a Home Screen app"). Clearing takes her
PostHog id and her stamps with it. `app_storage.persisted` says whether her iPad granted it. A page can't read the
iPad's free space; `offline_save_failed` is the real "out of space" signal.

## Feature flags

Unfinished work can merge to main behind a PostHog feature flag, so the live site doesn't show it yet (`src/flags.ts`).

- **Off by default.** On the live site a flag is on only when PostHog said so during this launch: off while offline, off until the flags have loaded and off if loading them failed. Her
  iPad, often offline, never sees something half-built.
- **On in previews.** Builds without PostHog (PR previews, local builds) show every flag as on, so a preview shows
  the work it's for. Only the main deploy has PostHog.
- **On for testers.** Each flag is released to the person property `tester = true`. Testers send no play, so a
  `?tester=1` browser sends `tester: true` with its flags request instead (`posthog.ts`, `setPersonPropertiesForFlags`).
- **A place behind a flag:** `featureFlag` in its `meta.ts` keeps it off the home screen until the
  flag is on. Its links still work, and `?all=1` shows it anywhere.
- **Adding one:** create it in PostHog (key in kebab case, one release condition: person `tester` exactly `true`,
  100%), add the key to `FLAGS`, check it with `useFlag()`. **Shipping it:** delete the check and the `FLAGS`
  entry, then delete the flag in PostHog.

No flags are in use right now.

## The home screen's covers

What she has played is also kept on the device (`world:plays` in localStorage, `src/world/home/plays.ts`): seconds per
game, halved every two weeks, and when she last did. It picks the covers (`picks.ts`) and is never sent.

The home screen is working if `world_first_play.seconds` is well under the 40 it took through the globe (December 2026,
issue #864), she plays more than one game a visit, and countries she never opened from the globe show up:

```sql
SELECT toStartOfWeek(timestamp) AS week, properties.via AS via, round(median(toFloat(properties.seconds))) AS seconds, count() AS launches
FROM events
WHERE timestamp >= now() - INTERVAL 60 DAY AND event = 'world_first_play' AND properties.target_audience = true
GROUP BY week, via
ORDER BY week, launches DESC
```

What happens after a game: games per launch, and the seconds between them.

```sql
SELECT toStartOfWeek(timestamp) AS week, countIf(event = 'world_game_ended' AND properties.resumed IS NULL) AS games,
       round(games / uniq(properties.$session_id), 1) AS games_per_launch,
       round(medianIf(toFloat(properties.seconds), event = 'world_next_play')) AS seconds_to_next
FROM events
WHERE timestamp >= now() - INTERVAL 60 DAY AND event IN ('world_game_ended', 'world_next_play') AND properties.target_audience = true
GROUP BY week
ORDER BY week
```

## Asking it

Every query needs a time range. Hers:

```sql
SELECT properties.place AS place, properties.activity AS activity,
       round(sum(toFloat(properties.seconds)) / 60, 1) AS minutes, sum(toInt(properties.taps)) AS taps, count() AS visits
FROM events
WHERE timestamp >= now() - INTERVAL 7 DAY
  AND event = 'world_section_left'
  AND (properties.target_audience = true
       OR distinct_id IN ('01a17bf5-be61-78c6-96d3-10f54e01ffb3', '01a1d15e-e84c-7f57-9643-727cd59f29e5'))
GROUP BY place, activity
ORDER BY minutes DESC
```

- **Favorites:** time, taps and replays (`world_activity_started` per activity, against `world_activity_completed`).
- **Where she quits:** `world_section_left` with `why = 'away'` or `'hidden'`, by section; the last section before she
  left an activity without its stamp.
- **Stuck:** sections with the most `hints` per minute.
- **Never opened:** activities in the countries' `meta.ts` with no `world_activity_started` in three weeks.

Read it with care: it's one child, a week is small, and a bad day is not a pattern. Say what it shows in a few lines,
with section links, when it shapes a pitch, a fix or something to retire.

## Setup (done once)

- Repository variables `VITE_POSTHOG_KEY` (the public project token) and `VITE_POSTHOG_HOST`
  (`https://us.i.posthog.com`); never a personal API key there.
- For readable stack traces: the secret `POSTHOG_API_KEY` (a personal key with *Error tracking: write*) and the
  variable `POSTHOG_PROJECT_ID`. The main deploy then uploads source maps to PostHog and leaves them off the site; it
  warns when either is missing.
- Error tracking catches uncaught errors, unhandled rejections, `console.error` and React root errors. A caught error
  that's silently ignored needs `posthog.captureException(error)`.
- `node scripts/qa-posthog.mjs` checks exception stacks, React capture and `$rageclick` with all PostHog traffic
  intercepted (CI runs it).
