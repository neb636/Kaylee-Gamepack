// The home globe's geometry and its picture: the shared land outlines (land.ts) as shapes on a ball, which way the
// ball is turned, what is under her finger, and the painting itself (a 2D canvas, in one of the looks in looks.ts:
// land painted on or standing up as clay, clouds, one soft shade on the far side). No three.js: this loads at startup.
import { clamp, DEG, TO_DEG, wrapAngle } from '../../sdk/math'
import { LOOKS, paintOf, type Look } from './looks'
import { AFRICA, antarcticaCoast, ARABIA, AUSTRALIA, EURASIA, EUROPE_BOX, GREENLAND, ISLANDS, LAND_COLORS, NORTH_AMERICA, SOUTH_AMERICA, type LandColor, type Pt } from './land'

export type Continent = 'northAmerica' | 'southAmerica' | 'europe' | 'africa' | 'asia' | 'australia' | 'antarctica'

/** Which point of the Earth faces her, in degrees. */
export interface View {
  lon: number
  lat: number
}

/** How far she can tip the globe: enough to peek at Antarctica or look down on the North Pole, never upside down. */
export const TILT = { min: -30, max: 38, home: 16 }
/** Pins float this far above the ground (1 = on it), so they stand out from the globe as it turns. */
export const LIFT = 1.17

// ---- Shapes ----

interface Shape {
  color: LandColor
  continent?: Continent
  /** The outline, close-set points in [lon, lat]. */
  ring: Pt[]
  /** The same points on the unit ball: (cos lat sin lon, sin lat, cos lat cos lon). */
  xyz: Float32Array
  /** [west, south, east, north], for a quick "is it near" test. */
  box: [number, number, number, number]
  /** A cap around a pole: its outline is a loop of longitude, so the flat inside test doesn't apply. */
  polar?: boolean
}

const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

/** Rounded coasts: a curve through the midpoints of the outline (the same one the Poles' globe paints). */
function smoothRing(pts: Pt[], steps = 4): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < pts.length; i++) {
    const a = mid(pts[(i + pts.length - 1) % pts.length], pts[i])
    const c = pts[i]
    const b = mid(pts[i], pts[(i + 1) % pts.length])
    for (let k = 0; k < steps; k++) {
      const t = k / steps
      const u = 1 - t
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]])
    }
  }
  return out
}

/** No edge longer than `max` degrees, so straight edges bend with the ball and the horizon cuts them cleanly. */
function densify(ring: Pt[], max = 3): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i]
    const b = ring[(i + 1) % ring.length]
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / max))
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
  }
  return out
}

/** The part of a ring inside a lon/lat box (Europe out of Eurasia). */
function clipBox(ring: Pt[], { west, east, south, north }: typeof EUROPE_BOX): Pt[] {
  const cut = (pts: Pt[], axis: 0 | 1, at: number, keepAbove: boolean) => {
    const out: Pt[] = []
    const inside = (p: Pt) => (keepAbove ? p[axis] >= at : p[axis] <= at)
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i]
      const b = pts[(i + 1) % pts.length]
      if (inside(a)) out.push(a)
      if (inside(a) !== inside(b)) {
        const t = (at - a[axis]) / (b[axis] - a[axis])
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      }
    }
    return out
  }
  return cut(cut(cut(cut(ring, 0, west, true), 0, east, false), 1, south, true), 1, north, false)
}

function ellipse(lon: number, lat: number, rx: number, ry: number, turn = 0, n = 18): Pt[] {
  const out: Pt[] = []
  const c = Math.cos(turn * DEG)
  const s = Math.sin(turn * DEG)
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2
    const x = rx * Math.cos(a)
    const y = ry * Math.sin(a)
    // The Poles' globe turns these on a canvas (y down), so the turn is mirrored here (latitude goes up).
    out.push([lon + x * c - y * s, lat - (x * s + y * c)])
  }
  return out
}

function shape(ring: Pt[], color: LandColor, continent?: Continent, polar = false): Shape {
  const xyz = new Float32Array(ring.length * 3)
  const box: Shape['box'] = [180, 90, -180, -90]
  ring.forEach(([lon, lat], i) => {
    const cl = Math.cos(lat * DEG)
    xyz[i * 3] = cl * Math.sin(lon * DEG)
    xyz[i * 3 + 1] = Math.sin(lat * DEG)
    xyz[i * 3 + 2] = cl * Math.cos(lon * DEG)
    box[0] = Math.min(box[0], lon)
    box[1] = Math.min(box[1], lat)
    box[2] = Math.max(box[2], lon)
    box[3] = Math.max(box[3], lat)
  })
  return { color, continent, ring, xyz, box, polar }
}

const loop = (lat: (lon: number) => number): Pt[] => Array.from({ length: 120 }, (_, i) => [-180 + i * 3, lat(-180 + i * 3)] as Pt)
const eurasia = densify(smoothRing(EURASIA))
/** Europe: painted over Eurasia's west end in its own color (a look with one land color leaves it out). */
const EUROPE = shape(densify(clipBox(eurasia, EUROPE_BOX)), 'europe', 'europe')
const ISLAND_CONTINENT: Partial<Record<LandColor, Continent>> = { north: 'northAmerica', europe: 'europe', asia: 'asia', africa: 'africa' }

// Painted in this order (Europe over Eurasia, ice last).
const SHAPES: Shape[] = [
  shape(densify(smoothRing(NORTH_AMERICA)), 'north', 'northAmerica'),
  shape(densify(smoothRing(SOUTH_AMERICA)), 'south', 'southAmerica'),
  shape(densify(smoothRing(AFRICA)), 'africa', 'africa'),
  shape(densify(smoothRing(ARABIA)), 'asia', 'asia'),
  shape(eurasia, 'asia', 'asia'),
  EUROPE,
  shape(densify(smoothRing(AUSTRALIA)), 'australia', 'australia'),
  // Tasmania is Australia; New Guinea and New Zealand share its color but not its name.
  ...ISLANDS.map(([lon, lat, rx, ry, color, turn]) => shape(ellipse(lon, lat, rx, ry, turn), color, color === 'australia' ? (lon < 150 && lat < -30 ? 'australia' : undefined) : ISLAND_CONTINENT[color])),
  shape(densify(smoothRing(GREENLAND)), 'ice', 'northAmerica'),
  shape(loop(antarcticaCoast), 'ice', 'antarctica', true),
  // Sea ice over the North Pole, so the top of the globe is white too.
  shape(loop((lon) => 80 + 1.8 * Math.sin(lon * 3 * DEG) + 1.2 * Math.cos(lon * 5 * DEG)), 'ice', undefined, true),
]
const MOST = Math.max(...SHAPES.map((s) => s.ring.length))

/** The lip under each color: the same hue, a little deeper and cooler (shelf/STYLE.md's shades). */
const LAND_SHADE: Record<LandColor, string> = { north: '#5cc6a6', south: '#f09d80', europe: '#a48fe6', asia: '#e7699c', africa: '#ecc95c', australia: '#e89a62', ice: '#d9d3ef' }

function inside({ ring, box }: Shape, lon: number, lat: number) {
  if (lon < box[0] || lon > box[2] || lat < box[1] || lat > box[3]) return false
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

const wrapLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** The continent at a spot, or none (the sea, sea ice, an island with no continent's name). */
export function continentAt(lon: number, lat: number): Continent | undefined {
  lon = wrapLon(lon)
  if (lat < antarcticaCoast(lon)) return 'antarctica'
  for (let i = SHAPES.length - 1; i >= 0; i--) if (!SHAPES[i].polar && inside(SHAPES[i], lon, lat)) return SHAPES[i].continent
  return undefined
}

// ---- Turning the ball ----

/** The view's sines and cosines, worked out once per frame. */
export interface Turn {
  sl: number
  cl: number
  sp: number
  cp: number
}
export const turnOf = (v: View): Turn => ({ sl: Math.sin(v.lon * DEG), cl: Math.cos(v.lon * DEG), sp: Math.sin(v.lat * DEG), cp: Math.cos(v.lat * DEG) })

/** A spot on the Earth, as she sees it: x right, y up, z toward her (behind the globe when negative), each -1..1. */
export function project(lon: number, lat: number, t: Turn): [number, number, number] {
  const c = Math.cos(lat * DEG)
  const a = c * Math.sin(lon * DEG)
  const b = Math.sin(lat * DEG)
  const d = c * Math.cos(lon * DEG)
  const z1 = a * t.sl + d * t.cl
  return [a * t.cl - d * t.sl, b * t.cp - z1 * t.sp, b * t.sp + z1 * t.cp]
}

/** The spot on the Earth under a point of the disc (x right, y up, -1..1), or null off the globe. */
export function unproject(x: number, y: number, t: Turn): Pt | null {
  const r2 = x * x + y * y
  if (r2 >= 1) return null
  const z = Math.sqrt(1 - r2)
  const z1 = z * t.cp - y * t.sp
  const b = clamp(y * t.cp + z * t.sp, -1, 1)
  return [Math.atan2(x * t.cl + z1 * t.sl, -x * t.sl + z1 * t.cl) * TO_DEG, Math.asin(b) * TO_DEG]
}

// ---- The picture ----

// Scratch space for one outline on screen.
const PX = new Float32Array(MOST)
const PY = new Float32Array(MOST)
const ANG = new Float32Array(MOST)
const HID = new Uint8Array(MOST)

/**
 * One land shape as a path on the disc (radius R around 0,0), or null when all of it is round the back.
 * Points behind the globe slide out to its edge, and the outline follows the edge between them, so a continent
 * half over the horizon is cut by the horizon. A shape that covers the spot right behind the globe (Asia, seen from
 * the Pacific) shows as slivers along the edge: each visible stretch closes on itself.
 */
function landPath(s: Shape, t: Turn, R: number, behind: boolean): Path2D | null {
  const n = s.ring.length
  let seen = 0
  for (let i = 0; i < n; i++) {
    const a = s.xyz[i * 3]
    const b = s.xyz[i * 3 + 1]
    const d = s.xyz[i * 3 + 2]
    const z1 = a * t.sl + d * t.cl
    let x = a * t.cl - d * t.sl
    let y = b * t.cp - z1 * t.sp
    if (b * t.sp + z1 * t.cp < 0) {
      const m = Math.hypot(x, y) || 1
      x /= m
      y /= m
      HID[i] = 1
      ANG[i] = Math.atan2(-y, x)
    } else {
      HID[i] = 0
      seen++
    }
    PX[i] = x * R
    PY[i] = -y * R
  }
  if (!seen) return null
  const p = new Path2D()
  if (seen === n) {
    p.moveTo(PX[0], PY[0])
    for (let i = 1; i < n; i++) p.lineTo(PX[i], PY[i])
    p.closePath()
    return p
  }
  const edge = (from: number, to: number) => {
    const turn = wrapAngle(ANG[to] - ANG[from])
    if (Math.abs(turn) > 1e-4) p.arc(0, 0, R, ANG[from], ANG[to], turn < 0)
  }
  let start = 0
  while (!(HID[start] && !HID[(start + 1) % n])) start++
  if (!behind) {
    p.moveTo(PX[start], PY[start])
    for (let k = 1; k < n; k++) {
      const i = (start + k) % n
      const prev = (i + n - 1) % n
      if (HID[i] && HID[prev]) edge(prev, i)
      else p.lineTo(PX[i], PY[i])
    }
    const last = (start + n - 1) % n
    if (HID[last]) edge(last, start)
    p.closePath()
    return p
  }
  let k = 0
  while (k < n) {
    const i = (start + k) % n
    if (HID[i] && !HID[(i + 1) % n]) {
      p.moveTo(PX[i], PY[i])
      let j = i
      do {
        j = (j + 1) % n
        p.lineTo(PX[j], PY[j])
        k++
      } while (!HID[j] && k < n)
      edge(j, i)
      p.closePath()
    } else k++
  }
  return p
}

/** Clouds over the globe: [lon, lat, size (of the radius), drift (degrees a second)]. */
const CLOUDS: [number, number, number, number][] = [
  [-150, 34, 0.26, 1.1],
  [-38, 40, 0.2, 0.8],
  [-18, -26, 0.24, 1.3],
  [72, -24, 0.22, 0.9],
  [158, 18, 0.25, 1.2],
  [-112, -34, 0.19, 0.7],
  [20, 60, 0.17, 1],
]

/** A flat-bottomed cloud of round puffs, `w` wide, centered on x, y (the shell's Cloud, drawn on a canvas). */
function cloud(g: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const u = w / 220
  g.beginPath()
  g.ellipse(x, y + 26 * u, 100 * u, 22 * u, 0, 0, Math.PI * 2)
  g.moveTo(x - 20 * u, y + 12 * u)
  g.arc(x - 52 * u, y + 12 * u, 32 * u, 0, Math.PI * 2)
  g.moveTo(x + 42 * u, y - 6 * u)
  g.arc(x - 2 * u, y - 6 * u, 44 * u, 0, Math.PI * 2)
  g.moveTo(x + 84 * u, y + 10 * u)
  g.arc(x + 50 * u, y + 10 * u, 34 * u, 0, Math.PI * 2)
  g.fill()
}

/** A pin's stalk: from its spot on the ground (sx, sy) to the pin (mx, my), all in the globe's pixels from its center. */
export interface Stalk {
  sx: number
  sy: number
  mx: number
  my: number
  /** How far it faces her: 1 in the middle of the globe, 0 at its edge. */
  z: number
  /** The pin's radius, for its shadow on the ground. */
  r: number
  /** 0..1: growing in as the pin comes up over the edge. */
  show: number
}

const SHADE = '75, 58, 140' // the app's cool shadow (#4b3a8c)

function stalks(g: CanvasRenderingContext2D, list: Stalk[], R: number) {
  g.lineCap = 'round'
  g.strokeStyle = '#fff'
  g.lineWidth = Math.max(3, R * 0.014)
  for (const s of list) {
    // A pin just coming up is too small to need one.
    if (s.show < 0.5) continue
    g.globalAlpha = s.show * 2 - 1
    g.beginPath()
    g.moveTo(s.sx, s.sy)
    g.lineTo(s.mx, s.my)
    g.stroke()
  }
  g.globalAlpha = 1
}


// ---- Clay: grain and puffs ----

let grainTile: HTMLCanvasElement | null = null
/** A small tile of soft speckles, light and dark: tiled over the ball it reads as clay instead of plastic. */
function grain(): HTMLCanvasElement | null {
  if (grainTile || typeof document === 'undefined') return grainTile
  const size = 96
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  if (!g) return null
  let seed = 11
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
  for (let i = 0; i < 900; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgba(255, 255, 255, ${0.4 + rnd() * 0.6})` : `rgba(${SHADE}, ${0.4 + rnd() * 0.6})`
    g.beginPath()
    g.arc(rnd() * size, rnd() * size, 0.4 + rnd() * 0.9, 0, Math.PI * 2)
    g.fill()
  }
  return (grainTile = c)
}

/** One puff's balls: [x, y, radius] in shares of its width. */
const PUFF: [number, number, number][] = [
  [-0.3, 0.06, 0.18],
  [-0.08, -0.08, 0.25],
  [0.2, -0.02, 0.21],
  [0.36, 0.1, 0.14],
  [-0.14, 0.12, 0.17],
  [0.1, 0.13, 0.17],
]

/** A round, shaded cloud `w` wide centered on x, y: lit from the top left like the ball, its belly in shade. */
function puff(g: CanvasRenderingContext2D, x: number, y: number, w: number, top: string, shade: string, alpha: number) {
  const balls = () => {
    g.beginPath()
    for (const [bx, by, br] of PUFF) {
      g.moveTo(x + (bx + br) * w, y + by * w)
      g.arc(x + bx * w, y + by * w, br * w, 0, Math.PI * 2)
    }
  }
  g.globalAlpha = alpha
  g.fillStyle = shade
  balls()
  g.fill()
  const lit = g.createRadialGradient(x - w * 0.16, y - w * 0.24, w * 0.04, x, y, w * 0.48)
  lit.addColorStop(0, '#ffffff')
  lit.addColorStop(0.45, top)
  lit.addColorStop(1, shade)
  g.fillStyle = lit
  g.save()
  g.translate(-w * 0.015, -w * 0.035)
  balls()
  g.fill()
  g.restore()
  g.globalAlpha = 1
}

/** Clouds that float above the ground: [lon, lat, size (of the radius), drift (degrees a second)]. */
const HIGH_CLOUDS: [number, number, number, number][] = [
  [-160, 18, 0.28, 2.2],
  [-115, -20, 0.22, 1.7],
  [-60, 6, 0.26, 1.6],
  [-15, 32, 0.2, 2.4],
  [12, -22, 0.24, 2],
  [60, -4, 0.22, 1.5],
  [100, 28, 0.28, 1.8],
  [150, -24, 0.24, 1.4],
]

/** How far the floating clouds stand off the ground (1 = on it). */
const HIGH = 1.13

// ---- The picture ----

/**
 * Paints the globe with its center at the origin of `g` (translate first) and radius R, in a look (looks.ts): the
 * sea, the land (painted on, or standing up as thick clay), clouds, the ball's light and shade, its halo, and the
 * pins' stalks and ground shadows. `time` is seconds, for the clouds.
 */
export function paintGlobe(g: CanvasRenderingContext2D, R: number, view: View, time: number, pins: Stalk[], look: Look = LOOKS.classic) {
  const t = turnOf(view)
  const full = Math.PI * 2
  const top = 1 + look.depth

  // The sea: a little lighter where the sun is (top left), deeper away from it. A painted ball, not a glass one.
  const sea = g.createRadialGradient(-R * 0.42, -R * 0.48, R * 0.08, -R * 0.1, -R * 0.1, R * 1.25)
  sea.addColorStop(0, look.sea[0])
  sea.addColorStop(0.5, look.sea[1])
  sea.addColorStop(1, look.sea[2])
  g.fillStyle = sea
  g.beginPath()
  g.arc(0, 0, R, 0, full)
  g.fill()

  // Everything on the ball stays inside it (thick land too: its far side would ring the edge in stripes).
  g.save()
  g.beginPath()
  g.arc(0, 0, R, 0, full)
  g.clip()

  const antipode: Pt = [wrapLon(view.lon + 180), -view.lat]
  const paths = SHAPES.map((s) => (s === EUROPE && look.land !== 'pastel' ? null : landPath(s, t, R, !s.polar && inside(s, antipode[0], antipode[1]))))
  const paints = SHAPES.map((s) => paintOf(look, s.color, LAND_COLORS, LAND_SHADE))
  const fillAll = (style: (i: number) => string) =>
    SHAPES.forEach((_, i) => {
      if (!paths[i]) return
      g.fillStyle = style(i)
      g.fill(paths[i])
    })

  // The land's soft shadow on the sea, away from the sun.
  if (look.landShadow) {
    g.save()
    g.translate(R * 0.018, R * 0.03)
    g.scale(1 + look.depth * 0.5, 1 + look.depth * 0.5)
    fillAll(() => `rgba(${SHADE}, ${look.landShadow})`)
    g.restore()
  }

  // The land's side: layers from the ground up to its top, each pushed out from the middle (so it stands up toward
  // the edge) and a little down and right (away from the light). Painted-on land is one layer: the old lip.
  const lip = Math.max(2, R * 0.014)
  const layers = look.depth ? 4 : 1
  for (let k = 0; k < layers; k++) {
    const f = k / layers
    const sc = 1 + look.depth * f
    g.save()
    g.translate(lip * 0.7 * (1 - f), lip * (1 - f))
    g.scale(sc, sc)
    fillAll((i) => paints[i].wall)
    g.restore()
  }
  // Its top, and a light edge where the top meets the side toward the sun.
  g.save()
  g.scale(top, top)
  fillAll((i) => paints[i].top)
  if (look.bevel) {
    const b = Math.max(1.5, R * 0.009)
    g.lineWidth = b * 2
    g.lineJoin = 'round'
    g.strokeStyle = `rgba(255, 255, 255, ${look.bevel})`
    SHAPES.forEach((_, i) => {
      const p = paths[i]
      if (!p) return
      g.save()
      g.clip(p)
      g.translate(b * 0.8, b)
      g.stroke(p)
      g.restore()
    })
  }

  // Where each pin floats, a soft shadow on the ground under it.
  for (const s of pins) {
    if (s.z <= 0.05) continue
    g.fillStyle = `rgba(${SHADE}, ${0.2 * Math.min(1, s.z * 2)})`
    g.beginPath()
    g.ellipse(s.sx + s.r * 0.1, s.sy + s.r * 0.16, s.r * 0.82, s.r * 0.82 * (0.45 + 0.55 * s.z), 0, 0, full)
    g.fill()
  }
  // Off the land's top, then out of the ball's clip.
  g.restore()
  g.restore()

  // Clouds on the ball, each with its shadow on the world below.
  if (look.clouds === 'flat' || look.clouds === 'puffy') {
    g.save()
    g.beginPath()
    g.arc(0, 0, R, 0, full)
    g.clip()
    for (const [lon, lat, size, drift] of CLOUDS) {
      const [x, y, z] = project(lon + time * drift, lat, t)
      if (z < 0.1) continue
      const w = R * size * (0.55 + 0.45 * z)
      const fade = Math.min(1, (z - 0.1) * 3)
      g.fillStyle = `rgba(${SHADE}, ${0.14 * fade})`
      cloud(g, x * R + w * 0.07, -y * R + w * 0.16, w)
      if (look.clouds === 'puffy') {
        puff(g, x * R * 1.06, -y * R * 1.06 - w * 0.02, w * 0.85, look.cloud.top, look.cloud.shade, fade)
        continue
      }
      g.fillStyle = look.cloud.shade
      g.globalAlpha = fade
      cloud(g, x * R * 1.04, -y * R * 1.04 + w * 0.04, w)
      g.fillStyle = look.cloud.top
      cloud(g, x * R * 1.04, -y * R * 1.04, w)
      g.globalAlpha = 1
    }
    g.restore()
  }

  // The ball's own light and shade, over everything painted so far (sea, land, clouds) and nothing else: a soft
  // falloff and one clean crescent of shade. Matte: no shine spot (the user found it too shiny, 2026-11-24).
  g.globalCompositeOperation = 'source-atop'
  const round = g.createRadialGradient(-R * 0.38, -R * 0.44, R * 0.05, 0, 0, R)
  round.addColorStop(0, 'rgba(255, 255, 255, 0.1)')
  round.addColorStop(0.4, 'rgba(255, 255, 255, 0)')
  round.addColorStop(0.72, `rgba(${SHADE}, 0)`)
  round.addColorStop(1, `rgba(${SHADE}, ${0.3 * look.shade})`)
  g.fillStyle = round
  g.fillRect(-R * top, -R * top, R * top * 2, R * top * 2)
  g.fillStyle = `rgba(${SHADE}, ${0.09 * look.shade})`
  g.beginPath()
  g.arc(0, 0, R * top, 0, full)
  g.arc(-R * 0.17, -R * 0.2, R * 1.03, 0, full, true)
  g.fill('evenodd')
  // Clay grain.
  const tile = look.grain ? grain() : null
  const pattern = tile && g.createPattern(tile, 'repeat')
  if (pattern) {
    g.globalAlpha = look.grain
    g.fillStyle = pattern
    g.fillRect(-R * top, -R * top, R * top * 2, R * top * 2)
    g.globalAlpha = 1
  }
  g.globalCompositeOperation = 'source-over'

  // A soft rim.
  g.strokeStyle = `rgba(${look.rim[0]}, ${look.rim[1]})`
  g.lineWidth = Math.max(2, R * 0.012)
  g.beginPath()
  g.arc(0, 0, R - g.lineWidth / 2, 0, full)
  g.stroke()

  // Clouds floating off the ground: the ones round the back go behind the ball (peeking past its edge), the rest in
  // front. Each is [x, y (screen, of R), depth, size].
  const high: [number, number, number, number][] = []
  if (look.clouds === 'wrap') {
    for (const [lon, lat, size, drift] of HIGH_CLOUDS) {
      const [x, y, z] = project(lon + time * drift, lat, t)
      high.push([x * HIGH, -y * HIGH, z, size])
    }
  } else if (look.clouds === 'belt') {
    // A ring tipped toward her, turning on its own: low across the front, high across the back.
    const n = 10
    const tip = 0.16
    for (let i = 0; i < n; i++) {
      const a = (i / n) * full + time * 0.07
      const ring = 1.24 + 0.03 * Math.sin(i * 2.3)
      high.push([Math.cos(a) * ring, (Math.sin(a) * tip + 0.06) * ring, Math.sin(a), 0.25 + (0.06 * ((i * 5) % 3)) / 2])
    }
  }
  high.sort((a, b) => a[2] - b[2])

  // Behind the ball: the halo, the back clouds, the shadow on the floor (painted under what is already there).
  g.globalCompositeOperation = 'destination-over'
  for (let i = high.length - 1; i >= 0; i--) {
    const [x, y, z, size] = high[i]
    if (z >= 0) continue
    // Round the back, only the ones near the edge can be seen at all.
    const w = R * size * (0.75 + 0.25 * (1 + z))
    puff(g, x * R, y * R, w, look.cloud.top, look.cloud.shade, 1)
  }
  if (look.glow[1]) {
    const glow = g.createRadialGradient(0, 0, R * 0.92, 0, 0, R * 1.22)
    glow.addColorStop(0, `rgba(${look.glow[0]}, ${look.glow[1]})`)
    glow.addColorStop(1, `rgba(${look.glow[0]}, 0)`)
    g.fillStyle = glow
    g.beginPath()
    g.arc(0, 0, R * 1.22, 0, full)
    g.fill()
  }
  if (look.floor) {
    const floor = g.createRadialGradient(0, 0, 0, 0, 0, R * 0.8)
    floor.addColorStop(0, `rgba(${SHADE}, 0.3)`)
    floor.addColorStop(1, `rgba(${SHADE}, 0)`)
    g.fillStyle = floor
    g.save()
    g.translate(0, R * 1.2)
    g.scale(1, 0.12)
    g.beginPath()
    g.arc(0, 0, R * 0.8, 0, full)
    g.fill()
    g.restore()
  }
  g.globalCompositeOperation = 'source-over'

  // In front: the clouds on this side, the nearer the bigger. The belt's stay round the globe's sides (they fade as
  // they swing across its face), so the pins in the middle stay clear.
  for (const [x, y, z, size] of high) {
    if (z < 0) continue
    const alpha = look.clouds === 'belt' ? clamp((Math.abs(x) / 1.24 - 0.55) / 0.3, 0, 1) : 1
    if (alpha > 0) puff(g, x * R, y * R, R * size * (0.85 + 0.15 * z), look.cloud.top, look.cloud.shade, alpha)
  }

  stalks(g, pins, R)
}
