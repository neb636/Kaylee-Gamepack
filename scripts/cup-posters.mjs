// The three race posters at Nan's race ground (cup/posters.ts): each a photo of its own track, shot in the game with her
// pink kart in the middle of the track's trick. Run it again when a track's look changes.
//   npm run dev -- --port 5199
// (Start it fresh: after a hot reload the script can't reach the race.)
//   node scripts/cup-posters.mjs [forest steps cloud] [--base=http://localhost:5199/]
// (The game imports the posters, so keep the old files there until the new ones are saved.)
// Saves nan-trip/cup/posters/<track>.webp and a contact sheet, qa-output/cup-posters.jpg. Half a minute for all.
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'
import sharp from 'sharp'

const CUP = 'src/world/places/thailand/activities/nan-trip/cup'
const OUT = `${CUP}/posters`
const ROAD = 'src/world/places/thailand/trip/road'
const SIZE = 640
/** The posters show the tracks in the Nan look (the drives' forest, rice and far ridges, trip/road/build.ts), like the
 *  race ground they hang in. A track that turns `jungle` on itself needs nothing here. */
const LOOKS = {
  forest: { jungle: true, middle: 'solid' },
  steps: { jungle: true, middle: 'dashed', terraces: undefined },
  cloud: { jungle: true, middle: 'solid' },
}
/** The drives' skies (drive/mountain.ts AIR): overhead, the haze at the horizon, how far it reaches, how cloudy. */
const SKIES = {
  grey: { top: '#83A9CC', fog: '#CCDCE2', near: 100, far: 480, cloudy: 0.6 },
  above: { top: '#6FB6F0', fog: '#E6F5FF', near: 220, far: 760, cloudy: 0.3 },
  inside: { top: '#D9E4F0', fog: '#EEF0F8', near: 14, far: 120, cloudy: 0.5 },
}
/** Where everyone is and where the camera stands. `f`: her place along the race (0 start .. 1 finish), `lat`: meters left
 *  of the road's middle, `air`: meters off the ground, `turn`/`nose`/`lean`: her kart's extra turn, pitch and roll (radians).
 *  `splash`: water off both sides of her kart. `sky`: one of SKIES. `rivals`: the same, `ahead` in meters from her. `cam` and `look`: meters along the road from her, left of its middle,
 *  and up from the road under her. */
const SHOTS = {
  // Boing off the big mushroom, Moon the tiger coming up behind it.
  forest: { sky: 'grey', f: 0.7915, lat: 0, air: 2.3, nose: -0.16, cam: [8.4, -5.4, 1.8], look: [-0.9, 0.3, 1.75], fov: 39, rivals: { moon: { ahead: -6, lat: 0.9 } } },
  // Splash through the waterfall's stream with the rice behind, Grandma Taeng after her.
  steps: { sky: 'grey', f: 0.89, lat: 0, splash: true, cam: [6.6, -3.6, 3.2], look: [-1.6, 1.5, 1], fov: 38, rivals: { taeng: { ahead: -5.5, lat: 2.6 } } },
  // Out of the white along the line of lanterns, Pao the hornbill beside her.
  cloud: { sky: 'inside', f: 0.55, lat: -0.5, cam: [7, -2.8, 1.9], look: [-2, 0.4, 1.6], fov: 35, rivals: { pao: { ahead: -5.5, lat: 2.6 } } },
}

const only = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const opt = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const base = opt('base') ?? 'http://localhost:5199/'
/** `--try=shots.json`: other framings, each `{ name, track, ... }`, to the contact sheet only. */
const tries = opt('try') && JSON.parse(readFileSync(opt('try'), 'utf8'))
const jobs = tries ?? Object.entries(SHOTS).filter(([id]) => !only.length || only.includes(id)).map(([id, shot]) => ({ name: id, track: id, ...shot }))

mkdirSync(OUT, { recursive: true })
mkdirSync('qa-output', { recursive: true })
const browser = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] })
const context = await browser.newContext({ viewport: { width: 768, height: 768 }, deviceScaleFactor: 2 })

/** In the page: holds the race still, everyone where the shot wants them. The world's own loop keeps drawing it. */
function pose({ shot, air }) {
  const race = window.__posterRace
  const { road } = race.track
  const s = race.track.at(shot.f)
  const ground = road.sampleAt(s).y
  const spot = ([along, lat, up]) => {
    const p = road.spotAt(s + along, lat)
    return [p.x, ground + up, p.z]
  }
  const nearest = (at) => road.samples.reduce((best, p, i) => (Math.abs(p.s - at) < Math.abs(road.samples[best].s - at) ? i : best), 0)
  const place = (r, at, lat, { air = 0, turn = 0, nose = 0, lean = 0 }) => {
    const p = road.spotAt(at, lat)
    r.d.place(p.x, p.z, p.heading + turn)
    r.d.y = air
    // (`where` only looks near the last place: start it from here.)
    r.i = nearest(at)
    race.where(r)
    r.y = race.groundAt(r)
    race.poseKart(r, 0, 0)
    r.v.body.rotation.x = nose - (air ? 0 : Math.atan(road.sampleAt(at).grade))
    r.v.body.rotation.z += lean
  }
  const [her, ...rivals] = race.racers
  const camera = race.rig.camera
  camera.far = 1500
  if (!race.posterSky) {
    race.posterSky = window.__posterFar.buildSky(race.bag)
    race.scene.add(race.posterSky.mesh)
  }
  race.update = (dt) => {
    race.time += dt
    place(her, s, shot.lat, shot)
    for (const r of rivals) {
      const at = shot.rivals[r.id]
      r.v.root.visible = !!at
      if (at) place(r, s + at.ahead, at.lat, at)
      r.rider?.update(dt, race.time, 0, 1)
    }
    race.kaylee.setWind(1)
    race.kaylee.lookAt(...spot(shot.eyes ?? shot.cam))
    race.kaylee.update(dt, race.time)
    race.coins.update(dt)
    race.pads.update(race.time)
    race.updateTricks(dt, race.time)
    race.petals?.update(dt)
    // Water flying up from both sides of her kart.
    if (shot.splash)
      for (const side of [-1, 1, -1, 1]) {
        const p = road.spotAt(s + 0.8 - Math.random() * 1.6, shot.lat + side)
        const out = side * (1.5 + Math.random() * 2.5)
        const q = road.sampleAt(s)
        race.splash.emit(p.x, her.y + 0.2, p.z, q.lx * out, 3 + Math.random() * 3, q.lz * out, 0.8, 0.1 + Math.random() * 0.14, Math.random() < 0.6 ? 0 : 1)
      }
    race.splash.update(dt)
    race.lights.follow(her.d.x, her.y, her.d.z)
    race.shade(dt)
    camera.fov = shot.fov
    camera.position.set(...spot(shot.cam))
    camera.lookAt(...spot(shot.look))
    camera.updateProjectionMatrix()
    race.posterSky.mesh.position.copy(camera.position)
    race.fog.color.set(air.fog)
    race.fog.near = air.near
    race.fog.far = air.far
    race.posterSky.set(race.scene.background.clone().set(air.top), race.fog.color, air.cloudy)
    if (race.sea) race.sea.visible = shot.sea ?? race.sea.visible
  }
}

const pngs = new Map(jobs.map((j) => [j.name, null]))
/** Loads one track's race, then takes all its shots. */
async function shoot(track) {
  const page = await context.newPage()
  page.on('pageerror', (e) => console.log(`${track}: page error:`, e.message))
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  // The race hands itself over on its first frame.
  await page.evaluate(async ({ cup, road, track, look }) => {
    const { TRACK_DEFS } = await import(`${cup}/track.ts`)
    Object.assign(TRACK_DEFS[track].look, look)
    window.__posterFar = await import(`${road}/far.ts`)
    const { KartRace } = await import(`${cup}/race.ts`)
    const { update } = KartRace.prototype
    KartRace.prototype.update = function (dt) {
      window.__posterRace = this
      update.call(this, dt)
    }
  }, { cup: `/${CUP}`, road: `/${ROAD}`, track, look: LOOKS[track] })
  await page.evaluate((t) => (location.hash = `#/world/thailand/nan-trip/race?track=${t}`), track)
  const play = page.getByRole('button', { name: /let's play/i })
  const ready = page.waitForFunction(() => window.__posterRace, null, { timeout: 25_000 })
  await Promise.race([ready, play.click({ timeout: 25_000 }).catch(() => {})])
  await ready
  await page.addStyleTag({ content: 'body * { visibility: hidden !important } canvas { visibility: visible !important }' })
  for (const shot of jobs.filter((j) => j.track === track)) {
    await page.evaluate(pose, { shot, air: SKIES[shot.sky] })
    // Petals fall, the haze and the light settle.
    await page.waitForTimeout(shot.settle ?? 1500)
    pngs.set(shot.name, await page.screenshot())
  }
  await page.close()
}
// One at a time: each needs the graphics chip to itself.
for (const track of new Set(jobs.map((j) => j.track))) await shoot(track)
await browser.close()

if (!tries) for (const [name, png] of pngs) await sharp(png).resize(SIZE, SIZE).webp({ quality: 86, effort: 5 }).toFile(`${OUT}/${name}.webp`)
const cells = await Promise.all([...pngs.values()].map(async (png, i) => ({ input: await sharp(png).resize(500, 500).png().toBuffer(), left: (i % 3) * 510, top: Math.floor(i / 3) * 510 })))
await sharp({ create: { width: 3 * 510, height: Math.ceil(cells.length / 3) * 510, channels: 3, background: '#fff' } }).composite(cells).jpeg({ quality: 88 }).toFile('qa-output/cup-posters.jpg')
console.log(`${[...pngs.keys()].join(', ')}: ${tries ? '' : `saved to ${OUT}, `}sheet: qa-output/cup-posters.jpg`)
