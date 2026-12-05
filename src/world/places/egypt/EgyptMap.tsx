// Miu's map of Egypt, drawn by hand (assets/scene-egypt-map.svg and its .webp copy, from scripts/egypt-map.mjs): the
// real outline, the Nile's green ribbon through the sand, the pyramids and the Sphinx at Giza, two oases, the Red Sea
// Hills and the coral off the coast. A cartographic view, used only on the hub. Tapping a part says what it is like
// there, and something small happens: the sun glints on the tallest pyramid, a fish jumps in the Nile, a fennec fox
// pops out of the sand, a dolphin leaps in the Red Sea. Two clouds drift over the sea.
import { motion } from 'motion/react'
import { useState, type CSSProperties, type MouseEvent } from 'react'
import { say, sounds } from '../../../sdk'
import { art } from './art'
import { L } from './lines'
import { DELTA, EGYPT, MAP_H, MAP_W, NEIGHBOURS, NILE, NILE_REACH, PYRAMIDS, PYRAMIDS_REACH, SURPRISES, type Pt } from './mapLand'
import { msfx } from './map/sfx'

/** The map's width over its height. */
export const MAP_RATIO = MAP_W / MAP_H

type Part = 'pyramids' | 'nile' | 'desert' | 'sea'

const inside = (ring: readonly Pt[], x: number, y: number) => {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}
/** How far a point is from an open line. */
const toLine = (line: readonly Pt[], x: number, y: number) => {
  let best = Infinity
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i]
    const [bx, by] = line[i + 1]
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)))
    best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)))
  }
  return best
}

/** Which part of the map a spot is in (map units). The neighbours' sand is desert too. */
export function partAt(x: number, y: number): Part {
  if (!inside(EGYPT, x, y)) return NEIGHBOURS.some((r) => inside(r, x, y)) ? 'desert' : 'sea'
  if (Math.hypot(x - PYRAMIDS[0], y - PYRAMIDS[1]) < PYRAMIDS_REACH) return 'pyramids'
  return inside(DELTA, x, y) || NILE.some((l) => toLine(l, x, y) < NILE_REACH) ? 'nile' : 'desert'
}

/** What Sparkle says about each part (facts she already knows; the sea has a dolphin and no words). */
const SAY = { pyramids: L.facts.pyramids, nile: L.facts.nile, desert: L.facts.weather } as const
const SOUND = { pyramids: msfx.glint, nile: msfx.fish, desert: msfx.fox, sea: msfx.dolphin } as const
const at = ([x, y]: readonly [number, number]) => `translate(${x} ${y})`

export function EgyptMap() {
  const [seen, setSeen] = useState<Record<Part, number>>({ pyramids: 0, nile: 0, desert: 0, sea: 0 })
  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const which = partAt(((e.clientX - box.left) / box.width) * MAP_W, ((e.clientY - box.top) / box.height) * MAP_H)
    sounds.pop()
    SOUND[which]()
    if (which !== 'sea') void say(SAY[which])
    setSeen((s) => ({ ...s, [which]: s[which] + 1 }))
  }
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', boxShadow: 'var(--shadow)', border: '5px solid #fff', background: '#86d0fb' }}>
      {/* The picture on a layer of its own, so the pins bobbing over it never make it draw again. */}
      <img src={art.map} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', willChange: 'transform', pointerEvents: 'none' }} />
      <Cloud drift={5} secs={40} style={{ left: '14%', top: '2%', width: '12%' }} />
      <Cloud drift={-4} secs={48} style={{ left: '82%', top: '1%', width: '10%' }} />
      {/* A little surprise for each part, in the map's own units. */}
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {seen.pyramids > 0 && (
          <g transform={at(SURPRISES.glint)}>
            {/* the sun catches the tip of the tallest pyramid: a big four-point sparkle and two little ones */}
            <motion.g key={seen.pyramids} initial={{ scale: 0, rotate: -30, opacity: 0 }} animate={{ scale: [0, 1.25, 1, 0], rotate: [-30, 0, 20, 45], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.3, times: [0, 0.25, 0.7, 1], ease: 'easeOut' }}>
              <path d="M0 -44Q5 -5 44 0Q5 5 0 44Q-5 5 -44 0Q-5 -5 0 -44Z" fill="#fff" />
              <path d="M0 -22Q3 -3 22 0Q3 3 0 22Q-3 3 -22 0Q-3 -3 0 -22Z" fill="#FFE189" />
            </motion.g>
            <motion.g key={`s${seen.pyramids}`} fill="#fff" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }} transition={{ duration: 0.9, delay: 0.25 }}>
              <path d="M0 -14Q2 -2 14 0Q2 2 0 14Q-2 2 -14 0Q-2 -2 0 -14Z" transform="translate(46 -30)" />
              <path d="M0 -11Q2 -2 11 0Q2 2 0 11Q-2 2 -11 0Q-2 -2 0 -11Z" transform="translate(-42 24)" />
            </motion.g>
          </g>
        )}
        {seen.nile > 0 && (
          <g transform={at(SURPRISES.fish)}>
            {/* a pink Nile fish hopping out of the river and back in */}
            <motion.g key={seen.nile} initial={{ y: 12, rotate: -40, opacity: 0 }} animate={{ y: [12, -46, -46, 12], rotate: [-40, -14, 14, 40], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.3, times: [0, 0.35, 0.6, 1], ease: 'easeInOut' }}>
              <g transform="scale(0.5)">
                <path d="M-38 0L-66 -24Q-58 0 -66 24Z" fill="#E7699C" />
                <ellipse rx="44" ry="27" fill="#FF8FB8" />
                <path d="M-12 -25Q4 -42 22 -22Z" fill="#E7699C" />
                <path d="M-30 6Q-4 22 30 8Q10 28 -14 24Q-26 20 -30 6Z" fill="#FFC4DA" />
                <circle cx="26" cy="-6" r="5.5" fill="#2B2330" />
                <circle cx="27.5" cy="-8" r="2" fill="#fff" />
              </g>
            </motion.g>
            <motion.g key={`s${seen.nile}`} fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 0, 1, 0] }} transition={{ duration: 1.3, times: [0, 0.12, 0.35, 0.7, 0.88, 1] }}>
              <ellipse cy="10" rx="22" ry="6" opacity="0.85" />
              <circle cx="-20" cy="-2" r="4.5" />
              <circle cx="18" cy="-6" r="3.5" />
            </motion.g>
          </g>
        )}
        {seen.desert > 0 && (
          <g transform={at(SURPRISES.fox)}>
            {/* a fennec fox's head, all ears, pops up out of the sand and ducks down again */}
            <motion.g key={seen.desert} initial={{ y: 30, scale: 0.4, opacity: 0 }} animate={{ y: [30, -16, -16, 30], scale: [0.4, 1, 1, 0.4], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, times: [0, 0.25, 0.75, 1], ease: 'easeInOut' }}>
              <g transform="scale(0.85)">
                <path d="M-16 -18Q-52 -44 -44 -84Q-12 -62 -2 -26Z" fill="#EDB678" />
                <path d="M16 -18Q52 -44 44 -84Q12 -62 2 -26Z" fill="#EDB678" />
                <path d="M-18 -26Q-40 -46 -38 -70Q-18 -54 -10 -30Z" fill="#FFB7CF" />
                <path d="M18 -26Q40 -46 38 -70Q18 -54 10 -30Z" fill="#FFB7CF" />
                <path d="M-34 -6Q-34 -34 0 -34Q34 -34 34 -6Q26 18 0 24Q-26 18 -34 -6Z" fill="#F3C68C" />
                <path d="M-16 4Q-12 22 0 24Q12 22 16 4Q0 -4 -16 4Z" fill="#FFF6E6" />
                <ellipse cy="8" rx="5" ry="3.6" fill="#2B2330" />
                <ellipse cx="-15" cy="-8" rx="4" ry="5" fill="#2B2330" />
                <ellipse cx="15" cy="-8" rx="4" ry="5" fill="#2B2330" />
                <circle cx="-13.5" cy="-10" r="1.6" fill="#fff" />
                <circle cx="16.5" cy="-10" r="1.6" fill="#fff" />
                <ellipse cx="-24" cy="4" rx="5" ry="3" fill="#FF8FB8" opacity="0.55" />
                <ellipse cx="24" cy="4" rx="5" ry="3" fill="#FF8FB8" opacity="0.55" />
              </g>
            </motion.g>
            {/* the sand it came out of */}
            <motion.path key={`m${seen.desert}`} d="M-46 30Q-20 8 0 8Q22 8 46 30Q0 22 -46 30Z" fill="#FDECC0" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, times: [0, 0.15, 0.85, 1] }} />
          </g>
        )}
        {seen.sea > 0 && (
          <g transform={at(SURPRISES.dolphin)}>
            {/* a dolphin leaping over the water in an arc, nose first, and a splash where it lands */}
            <motion.g key={seen.sea} initial={{ x: -40, y: 20, rotate: -50, opacity: 0 }} animate={{ x: [-40, 0, 40], y: [20, -44, 20], rotate: [-50, 0, 50], opacity: [0, 1, 0] }} transition={{ duration: 1.3, ease: 'easeInOut', opacity: { duration: 1.3, times: [0, 0.2, 1] } }}>
              <g transform="scale(1.5)">
                <path d="M-26 6Q-22 -16 4 -18Q22 -18 30 -4Q20 -8 12 -4Q4 2 -8 6Q-18 8 -26 6Z" fill="#8FA3EE" />
                <path d="M-4 -17L-2 -29Q8 -24 10 -17Z" fill="#6F82E2" />
                <path d="M-26 6Q-34 0 -36 -8Q-28 -6 -22 -2Z" fill="#6F82E2" />
                <path d="M-12 4Q4 0 14 -6Q20 -9 28 -6Q20 -4 12 0Q2 6 -12 4Z" fill="#DFE6FF" />
                <circle cx="19" cy="-10" r="1.8" fill="#2B2330" />
              </g>
            </motion.g>
            <motion.g key={`s${seen.sea}`} fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 0, 1, 0] }} transition={{ duration: 1.4, times: [0, 0.1, 0.3, 0.7, 0.85, 1] }}>
              <ellipse cx="36" cy="26" rx="30" ry="7" opacity="0.85" />
              <circle cx="14" cy="10" r="5" />
              <circle cx="58" cy="8" r="4" />
            </motion.g>
          </g>
        )}
      </svg>
      {/* Tap a part to hear about it: one sheet over the whole map (under the pins) that works out which she touched. */}
      <button aria-label="Egypt's map" onClick={tap} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: 'none', border: 'none', padding: 0, zIndex: 1 }} />
    </div>
  )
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
