# First pass on iPad performance

Start with the pauses that interrupt play. Test each change independently on the same iPad before changing defaults. The first two tests target freezes. The third targets steering.

## 1. Avoid switching edge smoothing mid-play

Seven of 16 pauses over 250 ms ended within a second after a switch from MSAA to FXAA. There were 32 switches. In launch `54rj1n` the Great Wall switched at 25.7 s and leg 1 stalled for 754 ms ending at 26.5 s. Krabi Pier switched at 154.1 s and stalled for 740 ms ending at 154.8 s. Update and render together took just 5 and 4 ms respectively.

[View3D](../src/world/engine3d/View3D.tsx) switches after sustained slowdown. [softPass](../src/world/engine3d/softPass.ts) and [lookPass](../src/world/engine3d/lookPass.ts) rebuild the render target on the next draw. That work could contribute, but the slowdown comes first.

**Test** the usual adaptive smoothing against starting with `aa=fxaa`, both at `dpr=1.75`. Play from the Wall story into leg 1 and enter the pier from the same approach each time. Count pauses over 100 and 250 ms across the whole route, including the first draw. Check the wall outline and pier rails in motion. Track startup separately (the pier took 4.18 s to get ready). Only start these views on FXAA if pauses repeatedly fall without shifting the wait to startup or visibly degrading edges.

## 2. Keep portrait work out of the first table tap

At Agong’s game table (`3avdx9`, 77.3–77.4 s), a 1,074 ms pause included 1,032 ms in update and 18 ms in render. Two more frames took 123 and 106 ms. The [table update](../src/world/places/thailand/activities/hub/board-games/plugin.ts) fills missing [faces and pieces](../src/world/places/thailand/activities/hub/board-games/faces.ts) one per frame, current outfit first. [snapPhoto](../src/world/engine3d/photo.ts) draws, copies the canvas and encodes a JPEG synchronously. Two new programs also appeared during the worst frame.

**Test** a fresh house visit with normal portraits and with the existing fallback icons alone. Time model setup, draw, copy and encoding separately. If portraits dominate, pre-render the fixed cousins and pieces and defer the outfit photo until the picker responds. Check first tap, reopen and a wardrobe change. Keep only if the picker responds promptly, faces stay current and no comparable pause moves into play. Investigate the 902 ms street pause separately if it recurs (773 ms in render).

## 3. Draw fewer pixels on Nan’s mountain road

In `3avdx9`, six drive windows with FXAA, no quality changes and touch samples give this comparison. Times are window ends in seconds.

| Pixel ratio | Windows | Pooled frame time | Touch to GPU p95 by window | GPU p95 by window |
| --- | --- | ---: | ---: | ---: |
| 1.75 | 513.4, 646.7, 656.8, 662.8 | 19.6 ms | 45–50 ms | 23–25 ms |
| 1.5 | 478, 533.4 | 16.7 ms | 28–34 ms | 19–20 ms |

The 2.9 ms gap (15%) may reflect the route. The lower setting submitted about 15% fewer triangles on average. Touch samples measure queued work through GPU completion, before display.

**Test** identical steering from the same starting point with FXAA held and `dpr=1.75` versus `dpr=1.5` (about 26% fewer pixels). Match triangle counts and include first steer and the busiest bend. Try a drive-only starting cap in View3D if frame time falls by at least 5% beyond repeat variation, touch latency improves and road edges stay clear. Preserve lower device ratios, manual overrides and further adaptive drops.

## How to compare

Use real Safari at the same viewport (typically 1180 × 734). Alternate baseline and candidate, then reverse order. Record cold loads separately from repeat visits. Keep instrumentation identical on both builds. Main lacks the capture’s deep profiler, so add temporary frame and quality markers for these comparisons. Keep the first second and report individual runs, missed touches and worst frames. Stop on noise or a tradeoff. Confirm any winning default with New vs live on the iPad.

Source is the frozen Dec 17, 2026 PR #831 iPad capture, six launches on one configuration, 101,446 intervals. The relevant rendering and photo paths match main at `0697352f7`. Match `events.ndjson` and `stalls.ndjson` by revision, launch and scene using rounded interval ends. Use `slow.ndjson` for examples, `loads.ndjson` for startup and `ticks.ndjson` for the road. Pool elapsed time as the sum of frames divided by fps per window, then divide by total frames. These observations establish priorities. Device comparisons are pending.
