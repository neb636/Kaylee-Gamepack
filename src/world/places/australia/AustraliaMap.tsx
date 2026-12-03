// Pip's map of Australia, drawn by hand (assets/scene-australia-map.svg and its .webp copy, from scripts/australia-map.mjs): the real
// outline with Tasmania, the red centre with Uluru, the gum forests down the east coast, the tropical north with its
// billabong and the Great Barrier Reef off Queensland. A cartographic view, used only on the hub. Tapping a region
// says what it is like there, and something small happens: a kangaroo hops across the red centre, a koala peeks out of
// the gum trees, a splash in the billabong, a fish jumps on the reef, a wave rolls in. Two clouds drift over the sea.
import { motion } from 'motion/react'
import { useState, type CSSProperties, type MouseEvent } from 'react'
import { say, sounds } from '../../../sdk'
import { art } from './art'
import { L } from './lines'
import { EAST_SIDE, MAINLAND, MAP_H, MAP_W, NORTH_SIDE, REEF, REEF_REACH, SURPRISES, TASMANIA, type Pt } from './mapLand'
import { msfx } from './map/sfx'

/** The map's width over its height. */
export const MAP_RATIO = MAP_W / MAP_H

type Region = 'desert' | 'forest' | 'north' | 'reef' | 'sea'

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

/** Which part of Australia a spot on the map is in (map units). */
export function regionAt(x: number, y: number): Region {
  if (inside(MAINLAND, x, y) || inside(TASMANIA, x, y)) return inside(EAST_SIDE, x, y) ? 'forest' : inside(NORTH_SIDE, x, y) ? 'north' : 'desert'
  return toLine(REEF, x, y) < REEF_REACH ? 'reef' : 'sea'
}

const SAY = { desert: L.facts.weather, forest: L.facts.animals, north: L.facts.crocs, reef: L.facts.reef, sea: L.facts.continent } as const
const SOUND = { desert: msfx.hop, forest: msfx.peek, north: msfx.plop, reef: msfx.fish, sea: msfx.wave } as const
const at = ([x, y]: readonly [number, number]) => `translate(${x} ${y})`

export function AustraliaMap() {
  const [seen, setSeen] = useState<Record<Region, number>>({ desert: 0, forest: 0, north: 0, reef: 0, sea: 0 })
  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const which = regionAt(((e.clientX - box.left) / box.width) * MAP_W, ((e.clientY - box.top) / box.height) * MAP_H)
    sounds.pop()
    SOUND[which]()
    void say(SAY[which])
    setSeen((s) => ({ ...s, [which]: s[which] + 1 }))
  }
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', boxShadow: 'var(--shadow)', border: '5px solid #fff', background: '#86d0fb' }}>
      {/* The picture on a layer of its own, so the pins bobbing over it never make it draw again. */}
      <img src={art.map} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', willChange: 'transform', pointerEvents: 'none' }} />
      <Cloud drift={5} secs={38} style={{ left: '3%', top: '22%', width: '13%' }} />
      <Cloud drift={-4} secs={46} style={{ left: '82%', top: '86%', width: '11%' }} />
      {/* A little surprise for each region, in the map's own units. */}
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {seen.desert > 0 && (
          <g transform={at(SURPRISES.hop)}>
            {/* a kangaroo bounding across the red earth: three hops, each landing in a puff of dust */}
            <motion.g key={seen.desert} initial={{ x: -90, opacity: 0 }} animate={{ x: [-90, 90], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.5, ease: 'linear', opacity: { duration: 1.5, times: [0, 0.1, 0.85, 1] } }}>
              <motion.g initial={{ y: 0 }} animate={{ y: [0, -34, 0, -34, 0, -34, 0] }} transition={{ duration: 1.5, ease: 'easeOut' }}>
                <g transform="scale(0.62)">
                  <path d="M-34 6C-58 10 -76 2 -88 -14C-70 -8 -54 -8 -40 -14Z" fill="#D99A5E" />
                  <path d="M-42 -4C-44 -30 -22 -48 4 -46C22 -45 32 -34 34 -18C36 0 22 14 0 16C-22 18 -40 12 -42 -4Z" fill="#EBB078" />
                  <path d="M-8 14L-22 34H6L12 12Z" fill="#D99A5E" />
                  <path d="M18 -40C20 -58 30 -68 42 -66C52 -64 56 -54 52 -44C48 -36 38 -32 28 -34Z" fill="#EBB078" />
                  <path d="M34 -64L32 -86L42 -68ZM44 -64L50 -84L52 -62Z" fill="#D99A5E" />
                  <path d="M22 -20L38 -12L24 -10Z" fill="#D99A5E" />
                  <circle cx="45" cy="-52" r="3.4" fill="#3A2A33" />
                  <ellipse cx="2" cy="-6" rx="14" ry="12" fill="#FBE3C4" />
                </g>
              </motion.g>
            </motion.g>
          </g>
        )}
        {seen.forest > 0 && (
          <g transform={at(SURPRISES.peek)}>
            {/* a koala's head pops up over the tree tops and ducks down again */}
            <motion.g key={seen.forest} initial={{ y: 26, scale: 0.4, opacity: 0 }} animate={{ y: [26, -18, -18, 26], scale: [0.4, 1, 1, 0.4], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, times: [0, 0.25, 0.75, 1], ease: 'easeInOut' }}>
              <g transform="scale(0.8)">
                <circle cx="-30" cy="-22" r="18" fill="#A9A7C4" />
                <circle cx="30" cy="-22" r="18" fill="#A9A7C4" />
                <circle cx="-30" cy="-22" r="10" fill="#FFB7CF" />
                <circle cx="30" cy="-22" r="10" fill="#FFB7CF" />
                <ellipse cy="0" rx="32" ry="28" fill="#BDBBD4" />
                <ellipse cy="6" rx="9" ry="12" fill="#3A2A33" />
                <circle cx="-14" cy="-4" r="4.5" fill="#3A2A33" />
                <circle cx="14" cy="-4" r="4.5" fill="#3A2A33" />
                <circle cx="-15.500" cy="-5.500" r="1.6" fill="#fff" />
                <circle cx="12.500" cy="-5.500" r="1.6" fill="#fff" />
              </g>
            </motion.g>
          </g>
        )}
        {seen.north > 0 && (
          <g transform={at(SURPRISES.splash)}>
            <motion.g key={seen.north} fill="none" stroke="#fff" strokeWidth="5" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 1.5], opacity: [0, 1, 0] }} transition={{ duration: 1.1, ease: 'easeOut' }}>
              <ellipse rx="26" ry="13" />
              <ellipse rx="14" ry="7" />
            </motion.g>
            <motion.g key={`d${seen.north}`} fill="#fff" initial={{ y: 0, opacity: 0 }} animate={{ y: [0, -30, 0], opacity: [0, 1, 0] }} transition={{ duration: 0.8 }}>
              <circle cx="-12" cy="-6" r="5" />
              <circle cx="10" cy="-12" r="4" />
              <circle cx="0" cy="-20" r="3.5" />
            </motion.g>
          </g>
        )}
        {seen.reef > 0 && (
          <g transform={at(SURPRISES.fish)}>
            {/* a clownfish hopping out of the sea and back in */}
            <motion.g key={seen.reef} initial={{ y: 16, rotate: -40, opacity: 0 }} animate={{ y: [16, -40, -40, 16], rotate: [-40, -14, 14, 40], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.4, times: [0, 0.35, 0.6, 1], ease: 'easeInOut' }}>
              <g transform="scale(0.5)">
                <path d="M-40 0L-66 -22Q-60 0 -66 22Z" fill="#FF9C57" />
                <ellipse rx="44" ry="28" fill="#FF9C57" />
                <path d="M-14 -26Q-22 0 -14 26H-2Q-10 0 -2 -26ZM16 -24Q10 0 16 24H26Q20 0 26 -22Z" fill="#fff" />
                <circle cx="30" cy="-6" r="5.5" fill="#3A2A33" />
                <circle cx="31.500" cy="-8" r="2" fill="#fff" />
              </g>
            </motion.g>
            <motion.g key={`s${seen.reef}`} fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 0, 1, 0] }} transition={{ duration: 1.4, times: [0, 0.12, 0.35, 0.7, 0.88, 1] }}>
              <ellipse cy="14" rx="28" ry="7" opacity="0.85" />
              <circle cx="-24" cy="-2" r="5" />
              <circle cx="22" cy="-6" r="4" />
            </motion.g>
          </g>
        )}
        {seen.sea > 0 && (
          <g transform={at(SURPRISES.wave)}>
            <motion.g key={seen.sea} fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" initial={{ x: -60, y: 40, opacity: 0 }} animate={{ x: [-60, 30], y: [40, -14], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.6, ease: 'easeOut' }}>
              <path d="M-52 0q13 -15 26 0t26 0t26 0t26 0" />
              <path d="M-30 26q11 -12 22 0t22 0t22 0" opacity="0.7" />
            </motion.g>
          </g>
        )}
      </svg>
      {/* Tap a region to hear about it: one sheet over the whole map (under the pins) that works out which she touched. */}
      <button aria-label="Australia's map" onClick={tap} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: 'none', border: 'none', padding: 0, zIndex: 1 }} />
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
