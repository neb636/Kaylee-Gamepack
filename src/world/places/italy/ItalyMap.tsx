// Lupa's map of Italy, drawn by hand (assets/scene-italy-map.svg and its .webp copy, from scripts/italy-map.mjs): the
// real outline with Sicily and Sardinia, the snowy Alps across the top, the Po's farmland, green hills down the boot,
// Venice on its lagoon, the Colosseum, Vesuvius, olive trees and trulli in the heel, and Etna. A cartographic view,
// used only on the hub. Tapping a part does something small there and, now and then, says a fact Sparkle already
// has: a marmot pops out of the Alps' snow, a volcano puffs, pigeons flutter up over Venice, the sun glints on the
// Colosseum, olives drop off a tree, flowers pop up in the grass, a wave rolls in. Tap the boot's toe and it kicks a
// ball. Two clouds drift over.
import { motion } from 'motion/react'
import { useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { say, sounds, type Line } from '../../../sdk'
import { art } from './art'
import { L } from './lines'
import { msfx } from './map/sfx'
import { ALPS, ITALY, MAP_H, MAP_W, NEIGHBOURS, OLIVE_REACH, OLIVE_TREES, PEAKS, REACH, SPOTS, type Pt } from './mapLand'

/** The map's width over its height. */
export const MAP_RATIO = MAP_W / MAP_H

type Part = 'alps' | 'etna' | 'vesuvius' | 'venice' | 'colosseum' | 'olives' | 'toe' | 'land' | 'sea'

const inside = (ring: readonly Pt[], x: number, y: number) => {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}
const near = ([sx, sy]: readonly [number, number], x: number, y: number, reach: number) => Math.hypot(x - sx, y - sy) < reach

const HOTSPOTS = ['etna', 'vesuvius', 'venice', 'colosseum', 'toe'] as const

/**
 * Which part of the map a spot is in (map units); nothing on a neighbour's land, unless it's one of the Alps' peaks.
 * `minReach` is her finger's target in map units (AGENTS.md, rule 4): on a small phone map a drawing's own reach would
 * be a speck, so every hotspot reaches at least that far, and where two then overlap the nearer one wins.
 */
export function partAt(x: number, y: number, minReach = 0): Part | null {
  const hits = HOTSPOTS.map((id) => ({ id, d: Math.hypot(x - SPOTS[id][0], y - SPOTS[id][1]) })).filter(({ id, d }) => d < Math.max(REACH[id], minReach))
  if (hits.length) return hits.reduce((a, b) => (b.d < a.d ? b : a)).id
  if (PEAKS.some(([px, py, r]) => Math.hypot(x - px, y - py) < r)) return 'alps'
  const onItaly = ITALY.some((ring) => inside(ring, x, y))
  if (!onItaly) return NEIGHBOURS.some((ring) => inside(ring, x, y)) ? null : 'sea'
  if (inside(ALPS, x, y)) return 'alps'
  if (OLIVE_TREES.some((t) => near(t, x, y, Math.max(OLIVE_REACH, minReach)))) return 'olives'
  return 'land'
}

/** The fact each part tells (all recorded already as Italy's lines); the sea just plays. */
const SAY: Partial<Record<Part, Line>> = {
  alps: L.facts.weather,
  etna: L.facts.volcano,
  vesuvius: L.facts.volcano,
  venice: L.facts.venice,
  colosseum: L.facts.romans,
  olives: L.facts.olives,
  toe: L.boot,
  land: L.facts.boot,
}
const SOUND: Record<Part, () => void> = {
  alps: msfx.marmot,
  etna: msfx.puff,
  vesuvius: msfx.puff,
  venice: msfx.pigeons,
  colosseum: msfx.glint,
  olives: msfx.olives,
  toe: msfx.kick,
  land: msfx.flowers,
  sea: msfx.wave,
}
/** She hears a part's fact on her first tap there, then on every fourth: the taps in between only play. The toe
 *  says "Kick!" every time: that's the joke. */
const TELLS_EVERY = 4

const at = ([x, y]: readonly [number, number]) => `translate(${x} ${y})`
/** Where the flowers and the wave happen when she wasn't the one tapping (a keyboard can't reach them; a fallback). */
const SURPRISE_LAND: Pt = [560, 300]
const SURPRISE_SEA: Pt = [250, 820]
const FLOWERS = ['#ff8fb8', '#fff', '#ffc83d'] as const

export function ItalyMap() {
  const [seen, setSeen] = useState<Record<Part, number>>({ alps: 0, etna: 0, vesuvius: 0, venice: 0, colosseum: 0, olives: 0, toe: 0, land: 0, sea: 0 })
  /** Where she last tapped each part (map units): the marmot, the olives, the flowers and the wave happen right there,
   *  each at its own tap, so a new tap somewhere else never moves one that is still showing. */
  const [where, setWhere] = useState<Partial<Record<Part, Pt>>>({})
  const taps = useRef<Record<string, number>>({})
  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * MAP_W
    const y = ((e.clientY - box.top) / box.height) * MAP_H
    // Her finger's target, as MapPin's: world.css's --target less 8 px, never under 64 px; half of it is the reach.
    const target = Math.max(64, (parseFloat(getComputedStyle(e.currentTarget).getPropertyValue('--target')) || 72) - 8)
    // A keyboard press has no spot: it kicks the boot.
    const which = e.detail === 0 ? 'toe' : partAt(x, y, ((target / 2) * MAP_W) / box.width)
    if (!which) return
    sounds.pop()
    SOUND[which]()
    const n = taps.current[which] ?? 0
    taps.current[which] = n + 1
    const line = SAY[which]
    if (line && (which === 'toe' || n % TELLS_EVERY === 0)) void say(line)
    if (e.detail > 0) setWhere((w) => ({ ...w, [which]: which === 'olives' ? nearestTree(x, y) : which === 'alps' && !ITALY.some((r) => inside(r, x, y)) ? SPOTS.marmot : [x, y] }))
    setSeen((s) => ({ ...s, [which]: s[which] + 1 }))
  }
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', boxShadow: 'var(--shadow)', border: '5px solid #fff', background: '#92d8fb' }}>
      {/* The picture on a layer of its own, so the pins bobbing over it never make it draw again. Kicked, it wobbles. */}
      <motion.img
        key={seen.toe}
        src={art.map}
        alt=""
        draggable={false}
        initial={false}
        animate={seen.toe ? { rotate: [0, -2.5, 1.5, -0.6, 0] } : {}}
        transition={{ duration: 0.6 }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', willChange: 'transform', pointerEvents: 'none' }}
      />
      <Cloud drift={5} secs={42} style={{ left: '4%', top: '36%', width: '10%' }} />
      <Cloud drift={-4} secs={50} style={{ left: '80%', top: '4%', width: '9%' }} />

      {/* The surprises that come and go, in the map's own units. */}
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {seen.alps > 0 && (
          <g transform={at(where.alps ?? SPOTS.marmot)}>
            {/* a marmot pops up out of a drift of snow, looks about, and ducks down again */}
            <motion.g key={seen.alps} initial={{ y: 26, scale: 0.4, opacity: 0 }} animate={{ y: [26, -10, -10, 26], scale: [0.4, 1, 1, 0.4], opacity: [0, 1, 1, 0], rotate: [0, 0, -8, 8, 0, 0] }} transition={{ duration: 1.7, times: [0, 0.25, 0.75, 1], ease: 'easeInOut' }}>
              <g transform="scale(0.8)">
                <path d="M-30 30Q-34 -10 -18 -30Q0 -44 18 -30Q34 -10 30 30Z" fill="#C99266" />
                <path d="M14 -32Q34 -12 30 30L16 30Q22 -6 8 -36Z" fill="#A46E4B" />
                <path d="M-14 30Q-18 4 0 -4Q18 4 14 30Z" fill="#F5DBA8" />
                <circle cx="-17" cy="-30" r="6" fill="#A46E4B" />
                <circle cx="17" cy="-30" r="6" fill="#A46E4B" />
                <circle cx="-17" cy="-30" r="3" fill="#FFC2A8" />
                <circle cx="17" cy="-30" r="3" fill="#FFC2A8" />
                <ellipse cy="-12" rx="11" ry="8" fill="#E5B78F" />
                <ellipse cy="-16" rx="4.5" ry="3.2" fill="#2B2330" />
                <rect x="-3.2" y="-8" width="6.4" height="6" rx="1.5" fill="#fff" />
                <ellipse cx="-11" cy="-24" rx="3.4" ry="4.2" fill="#2B2330" />
                <ellipse cx="11" cy="-24" rx="3.4" ry="4.2" fill="#2B2330" />
                <circle cx="-9.8" cy="-25.6" r="1.3" fill="#fff" />
                <circle cx="12.2" cy="-25.6" r="1.3" fill="#fff" />
                <ellipse cx="-20" cy="-12" rx="4.5" ry="2.8" fill="#FF8FB8" opacity="0.55" />
                <ellipse cx="20" cy="-12" rx="4.5" ry="2.8" fill="#FF8FB8" opacity="0.55" />
              </g>
            </motion.g>
            {/* the snow it came out of */}
            <motion.path key={`s${seen.alps}`} d="M-40 26Q-18 6 0 6Q20 6 40 26Q0 20 -40 26Z" fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 1.7, times: [0, 0.12, 0.85, 1] }} />
          </g>
        )}
        {(['etna', 'vesuvius'] as const).map(
          (v) =>
            seen[v] > 0 && (
              <g key={v} transform={at(SPOTS[v])}>
                {/* a round puff of smoke rises out of the crater, grows and drifts away */}
                {[0, 1, 2].map((i) => (
                  <motion.circle key={`${seen[v]}-${i}`} r={v === 'etna' ? 16 - i * 2 : 12 - i * 2} fill="#fff" initial={{ cx: 0, cy: 0, scale: 0.3, opacity: 0 }} animate={{ cx: [0, 10 + i * 12], cy: [0, -40 - i * 26], scale: [0.3, 1.4 + i * 0.3], opacity: [0, 1, 0] }} transition={{ duration: 1.5, delay: i * 0.16, ease: 'easeOut' }} />
                ))}
              </g>
            ),
        )}
        {seen.venice > 0 && (
          <g transform={at(SPOTS.venice)}>
            {/* three pigeons flutter up off the roofs and away over the lagoon */}
            {[
              [-14, 0, 90, -70],
              [6, -6, 120, -40],
              [-2, 8, 70, -100],
            ].map(([x0, y0, dx, dy], i) => (
              <motion.g key={`${seen.venice}-${i}`} initial={{ x: x0, y: y0, opacity: 0 }} animate={{ x: x0 + dx, y: y0 + dy, opacity: [0, 1, 1, 0] }} transition={{ duration: 1.4, delay: i * 0.12, ease: 'easeOut' }}>
                <g transform="scale(1.9)">
                  <motion.g animate={{ scaleY: [1, -0.6, 1, -0.6, 1, -0.6, 1] }} transition={{ duration: 1.4, ease: 'linear' }}>
                    <path d="M-13 0Q-7 -8 0 0Q7 -8 13 0" fill="none" stroke="#9790BA" strokeWidth="4" strokeLinecap="round" />
                  </motion.g>
                  <ellipse rx="5" ry="3.6" fill="#BCB6D6" />
                  <circle cx="5" cy="-2" r="2.6" fill="#9790BA" />
                </g>
              </motion.g>
            ))}
          </g>
        )}
        {seen.colosseum > 0 && (
          <g transform={at(SPOTS.colosseum)}>
            {/* the sun catches the top of the wall: a big four-point sparkle and two little ones */}
            <motion.g key={seen.colosseum} initial={{ scale: 0, rotate: -30, opacity: 0 }} animate={{ scale: [0, 1.2, 1, 0], rotate: [-30, 0, 20, 45], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.3, times: [0, 0.25, 0.7, 1], ease: 'easeOut' }}>
              <path d="M0 -36Q4 -4 36 0Q4 4 0 36Q-4 4 -36 0Q-4 -4 0 -36Z" fill="#fff" />
              <path d="M0 -18Q2.5 -2.5 18 0Q2.5 2.5 0 18Q-2.5 2.5 -18 0Q-2.5 -2.5 0 -18Z" fill="#FFE189" />
            </motion.g>
            <motion.g key={`s${seen.colosseum}`} fill="#fff" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }} transition={{ duration: 0.9, delay: 0.25 }}>
              <path d="M0 -12Q2 -2 12 0Q2 2 0 12Q-2 2 -12 0Q-2 -2 0 -12Z" transform="translate(40 18)" />
              <path d="M0 -10Q2 -2 10 0Q2 2 0 10Q-2 2 -10 0Q-2 -2 0 -10Z" transform="translate(-30 26)" />
            </motion.g>
          </g>
        )}
        {seen.olives > 0 && (
          <g transform={at(where.olives ?? OLIVE_TREES[0])}>
            {/* three olives drop out of the tree and bounce on the grass */}
            {[-14, 2, 16].map((dx, i) => (
              <motion.g key={`${seen.olives}-${i}`} initial={{ x: dx, y: -6, opacity: 0 }} animate={{ y: [-6, 34, 20, 34, 28, 34], x: [dx, dx + (i - 1) * 16], opacity: [0, 1, 1, 1, 1, 0] }} transition={{ duration: 1.4, delay: i * 0.14, ease: 'easeIn' }}>
                <ellipse rx="7" ry="8.5" fill="#7C8F4E" />
                <ellipse cx="-2.5" cy="-3" rx="2.2" ry="2.8" fill="#B5D49D" />
              </motion.g>
            ))}
          </g>
        )}
        {seen.land > 0 && (
          <g transform={at(where.land ?? SURPRISE_LAND)}>
            {/* three little flowers spring up out of the grass where she tapped */}
            {[
              [-20, 6],
              [0, -6],
              [20, 6],
            ].map(([dx, dy], i) => (
              <motion.g key={`${seen.land}-${i}`} initial={{ x: dx, y: dy, scale: 0, opacity: 0 }} animate={{ scale: [0, 1.2, 1, 1, 0], opacity: [0, 1, 1, 1, 0] }} transition={{ duration: 1.6, delay: i * 0.1, times: [0, 0.2, 0.3, 0.8, 1] }}>
                <path d="M0 0V12" stroke="#69B582" strokeWidth="3" strokeLinecap="round" />
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle key={a} cy="-6" r="5.5" transform={`rotate(${a})`} fill={FLOWERS[i]} />
                ))}
                <circle r="4" fill={i === 2 ? '#FF8FB8' : '#FFC83D'} />
              </motion.g>
            ))}
          </g>
        )}
        {seen.sea > 0 && (
          <g transform={at(where.sea ?? SURPRISE_SEA)}>
            <motion.g key={seen.sea} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" initial={{ x: 40, y: 30, opacity: 0 }} animate={{ x: [40, -20], y: [30, -10], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, ease: 'easeOut' }}>
              <path d="M-48 0q12 -14 24 0t24 0t24 0t24 0" />
              <path d="M-28 24q10 -11 20 0t20 0t20 0" opacity="0.7" />
            </motion.g>
          </g>
        )}
        {seen.toe > 0 && (
          <g transform={at(SPOTS.toe)}>
            {/* the boot kicks a ball: it flies off the toe over Sicily and bounces away */}
            <motion.g key={seen.toe} initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }} animate={{ x: [0, -70, -140, -190], y: [0, -70, -20, -50], rotate: [0, -200, -400, -540], opacity: [1, 1, 1, 0] }} transition={{ duration: 1.1, ease: 'easeOut' }}>
              <circle r="15" fill="#FF8FB8" />
              <path d="M-15 0A15 15 0 0 1 15 0Z" fill="#FFC4DA" />
              <circle r="5" fill="#fff" />
            </motion.g>
          </g>
        )}
      </svg>
      {/* Tap a part to play with it: one sheet over the whole map (under the pins) that works out which she touched. */}
      <button aria-label="Italy's map" onClick={tap} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: 'none', border: 'none', padding: 0, zIndex: 1 }} />
    </div>
  )
}

/** The olive tree nearest a spot: the olives drop out of it. */
function nearestTree(x: number, y: number): Pt {
  return OLIVE_TREES.reduce((best, t) => (Math.hypot(t[0] - x, t[1] - y) < Math.hypot(best[0] - x, best[1] - y) ? t : best), OLIVE_TREES[0])
}

/** A flat white cloud with a flat bottom, shaded underneath, drifting a little. */
function Cloud({ drift, secs, style }: { drift: number; secs: number; style: CSSProperties }) {
  return (
    <motion.svg viewBox="-56 -44 112 62" aria-hidden animate={{ x: ['0%', `${drift * 10}%`] }} transition={{ duration: secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ position: 'absolute', pointerEvents: 'none', willChange: 'transform', ...style }}>
      <path d="M-44 14a16 16 0 0 1 4 -31a24 24 0 0 1 44 -8a19 19 0 0 1 34 12a14 14 0 0 1 4 27Z" fill="#fff" />
      <path d="M-44 14a16 16 0 0 1 -9 -9q28 8 62 2q22 -4 39 -6a14 14 0 0 1 -6 13Z" fill="#e4ddf6" />
    </motion.svg>
  )
}
