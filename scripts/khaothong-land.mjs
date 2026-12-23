// Writes src/world/places/thailand/activities/boat-trip/ride/land.ts: the real hill under the truck ride up to
// Khaothong Hill (Krabi), at its real size. The road was traced from satellite pictures (it agrees with OpenStreetMap
// way 113143649, then track 713048863); the heights are the mean of two public 30 m surveys (NASA SRTM and ASTER, from
// api.opentopodata.org), smoothed, because both see the treetops as well as the ground.
//   node scripts/khaothong-land.mjs
// It only needs running again to change the box or the road. Never drawn by hand.
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

const OUT = path.resolve(import.meta.dirname, '..', 'src/world/places/thailand/activities/boat-trip/ride/land.ts')
/** Where the hill's road leaves the coast road (the game's 0, 0). East is +x, south is +z. */
const LAT = 8.172434
const LON = 98.748978
/** The road's middle, meters east and south of there: past the parking lot, the bend north, the long curve, the
 *  hairpin, back along the ridge, and round to the left at the top (the same track), south along the cafe's deck with
 *  the bay on the right. */
const ROAD = [
  [0, 0], [28, -3], [56, -6.5], [97, -10.5], [139, -13.5], [180, -16.5], [201, -24], [210, -42], [216, -65.5], [225, -80.5], [239, -85.5],
  [269, -85], [298, -87.5], [328, -101], [357.5, -117], [387, -133.5], [402, -151], [411, -175], [412, -201.5], [408, -228], [402.5, -250],
  [405, -262.5], [416.5, -262], [431.5, -246], [452, -221], [476, -192.5], [499.5, -166], [508.5, -145.5], [507, -116], [499.5, -95], [487.5, -82], [471, -79.5], [456, -74], [444.5, -64],
  [437.5, -50], [431, -32], [424.5, -14], [418, 4],
]
const CELL = 30
const X0 = -210
const Z0 = -450
const NX = 32
const NZ = 22

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
async function heights(set, pts) {
  const out = []
  for (let i = 0; i < pts.length; i += 100) {
    const locations = pts.slice(i, i + 100).map(([x, z]) => `${(LAT - z / 110574).toFixed(6)},${(LON + x / 110190).toFixed(6)}`).join('|')
    const res = await fetch(`https://api.opentopodata.org/v1/${set}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ locations, interpolation: 'bilinear' }) })
    if (!res.ok) throw new Error(`${res.status} from ${set}`)
    out.push(...(await res.json()).results.map((r) => r.elevation ?? 0))
    await sleep(1100)
  }
  return out
}

const grid = Array.from({ length: NX * NZ }, (_, k) => [X0 + (k % NX) * CELL, Z0 + Math.floor(k / NX) * CELL])
const a = await heights('srtm30m', grid)
const b = await heights('aster30m', grid)
let h = a.map((v, i) => (v <= 0.5 ? 0 : (v + b[i]) / 2))
const sea = h.map((v) => v < 1)
// Two passes of a small blur (the sea stays the sea).
for (let pass = 0; pass < 2; pass++) {
  h = h.map((_, k) => {
    const i = k % NX
    const j = Math.floor(k / NX)
    let sum = 0
    let w = 0
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const [ii, jj] = [i + di, j + dj]
      if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue
      const g = (di ? 1 : 2) * (dj ? 1 : 2)
      sum += h[jj * NX + ii] * g
      w += g
    }
    return sum / w
  })
}
h = h.map((v, k) => (sea[k] ? -3 : v))

const at = (x, z) => {
  const u = Math.min(NX - 1.001, Math.max(0, (x - X0) / CELL))
  const v = Math.min(NZ - 1.001, Math.max(0, (z - Z0) / CELL))
  const [i, j] = [Math.floor(u), Math.floor(v)]
  const [fu, fv] = [u - i, v - j]
  const g = (ii, jj) => h[jj * NX + ii]
  return (g(i, j) * (1 - fu) + g(i + 1, j) * fu) * (1 - fv) + (g(i, j + 1) * (1 - fu) + g(i + 1, j + 1) * fu) * fv
}
// The road's own heights: the land's under it, never downhill (the surveys' treetops are not dips in the road), and
// smoothed along the way so the climb is one steady pull, flat where it leaves the coast road and at the turnaround.
const s = [0]
for (let i = 1; i < ROAD.length; i++) s.push(s[i - 1] + Math.hypot(ROAD[i][0] - ROAD[i - 1][0], ROAD[i][1] - ROAD[i - 1][1]))
const total = s.at(-1)
const along = (d) => {
  let i = 1
  while (i < s.length - 1 && s[i] < d) i++
  const w = (d - s[i - 1]) / (s[i] - s[i - 1])
  return at(ROAD[i - 1][0] + (ROAD[i][0] - ROAD[i - 1][0]) * w, ROAD[i - 1][1] + (ROAD[i][1] - ROAD[i - 1][1]) * w)
}
const STEP = 5
const line = Array.from({ length: Math.floor(total / STEP) + 1 }, (_, i) => along(i * STEP))
const low = [...line]
for (let i = low.length - 2; i >= 0; i--) low[i] = Math.min(low[i], low[i + 1])
for (let i = 1; i < line.length; i++) line[i] = Math.max(line[i], line[i - 1])
const mid = line.map((v, i) => (v + low[i]) / 2)
// (The parking lot is one flat terrace: the road leaves it level, along the lot's south side.)
const LOT = 25
const lotY = mid[Math.round(LOT / STEP)]
for (let i = 0; i * STEP < LOT; i++) mid[i] = lotY
// (So is the top, all along the deck.)
const TOP = 95
const topAt = mid.length - 1 - Math.round(TOP / STEP)
for (let i = topAt; i < mid.length; i++) mid[i] = mid[topAt]
const up = s.map((d) => {
  let sum = 0
  let w = 0
  // (Past either end it goes on level, so the smoothing doesn't lift the ends.)
  for (let i = -30; i < mid.length + 30; i++) {
    const g = Math.exp(-(((i * STEP - d) / 24) ** 2) / 2)
    sum += mid[Math.max(0, Math.min(mid.length - 1, i))] * g
    w += g
  }
  return sum / w
})

const rows = Array.from({ length: NZ }, (_, j) => '  ' + h.slice(j * NX, (j + 1) * NX).map((v) => Math.round(v)).join(', ') + ',')
await writeFile(OUT, `// Written by scripts/khaothong-land.mjs: the real hill and road up to Khaothong Hill, Krabi, in meters at real size.
// Heights: NASA SRTM and ASTER GDEM (public). Don't edit by hand.
import type { RoadPoint } from '../../../trip/road/road'

/** The land's heights above the sea on a grid, west to east, rows north to south (-3: the sea). */
export const LAND = { x0: ${X0}, z0: ${Z0}, cell: ${CELL}, nx: ${NX}, nz: ${NZ} }
// prettier-ignore
export const HEIGHTS = [
${rows.join('\n')}
]
/** The road from the coast road to the end of the cafe's deck: east, south, up. */
export const HILL_ROAD: RoadPoint[] = [
${ROAD.map(([x, z], i) => `  [${x}, ${z}, ${up[i].toFixed(1)}],`).join('\n')}
]
`)
console.log(`${Math.round(s.at(-1))} m of road, ${up[0].toFixed(0)} to ${up.at(-1).toFixed(0)} m up`)
for (let i = 1; i < ROAD.length; i++) console.log(Math.round(s[i]), up[i].toFixed(1), (((up[i] - up[i - 1]) / (s[i] - s[i - 1])) * 100).toFixed(0) + '%')
