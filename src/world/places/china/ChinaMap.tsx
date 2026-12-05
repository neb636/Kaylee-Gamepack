// Bao Bao's map of China, drawn by hand (assets/scene-china-map.svg and its .webp copy, from scripts/china-map.mjs):
// the real outline with Hainan, the sandy deserts of the north-west, the snowy roof of the world, the grasslands,
// the snowy pine forests of the north-east, the green east with the Yellow River and the Yangtze, and the Great Wall
// along its real line. A cartographic view, used only on the hub. Friends live on it (map/friends.tsx): two camels
// in the desert, a panda in the bamboo, a dragon swimming in the sea. Tapping a world does something small there and,
// now and then, says a fact: the camels trot, the panda hops, a sheep jumps, the wall's towers light up, Everest
// glints, snow falls, a firework goes up where she tapped, the dragon leaps. Three clouds drift over.
import { motion } from 'motion/react'
import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { say, sounds, type Line } from '../../../sdk'
import { art } from './art'
import { L } from './lines'
import { Camel, Dragon, FEET, Panda, Sheep } from './map/friends'
import { msfx } from './map/sfx'
import { DESERT, HAINAN, MAINLAND, MAP_H, MAP_W, NEIGHBOURS, NORTH_EAST, PANDA_REACH, PLATEAU, SPOTS, STEPPE, TOWERS, WALL, WALL_REACH, type Pt } from './mapLand'

/** The map's width over its height. */
export const MAP_RATIO = MAP_W / MAP_H

type World = 'mountains' | 'desert' | 'grass' | 'snow' | 'fields' | 'wall' | 'panda' | 'sea'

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

/** Which of China's worlds a spot on the map is in (map units); nothing on a neighbour's land. */
export function worldAt(x: number, y: number): World | null {
  if (!inside(MAINLAND, x, y) && !inside(HAINAN, x, y)) return NEIGHBOURS.some((ring) => inside(ring, x, y)) ? null : 'sea'
  if (Math.hypot(x - SPOTS.panda[0], y - (SPOTS.panda[1] - 24)) < PANDA_REACH) return 'panda'
  if (toLine(WALL, x, y) < WALL_REACH) return 'wall'
  if (inside(PLATEAU, x, y)) return 'mountains'
  if (inside(DESERT, x, y)) return 'desert'
  if (inside(NORTH_EAST, x, y)) return 'snow'
  if (inside(STEPPE, x, y)) return 'grass'
  return 'fields'
}

/** The fact each world tells (all recorded already as China's facts); the desert and the grasslands just play. */
const SAY: Partial<Record<World, Line>> = { mountains: L.facts.big, snow: L.facts.big, fields: L.facts.inventions, wall: L.facts.wall, panda: L.facts.pandas, sea: L.facts.dragons }
const SOUND: Record<World, () => void> = { mountains: sounds.sparkle, desert: msfx.camel, grass: msfx.sheep, snow: msfx.snow, fields: msfx.firework, wall: msfx.wall, panda: msfx.panda, sea: msfx.dragon }
/** She hears a world's fact on her first tap there, then on every fourth: the taps in between only play. */
const TELLS_EVERY = 4

const FIREWORKS = ['#ff4f9a', '#ffc83d', '#8b78e6', '#ff6b6b', '#3fc1cf'] as const
const at = ([x, y]: readonly [number, number]) => `translate(${x} ${y})`

/** A friend standing on a spot of the map: `wide` is its width in map units. */
function OnMap({ spot, feet, wide, flip = false, children }: { spot: readonly [number, number]; feet: { x: number; y: number }; wide: number; flip?: boolean; children: ReactNode }) {
  return (
    <div style={{ position: 'absolute', left: `${(spot[0] / MAP_W) * 100}%`, top: `${(spot[1] / MAP_H) * 100}%`, width: `${(wide / MAP_W) * 100}%`, translate: `${-feet.x}% ${-feet.y}%`, scale: flip ? '-1 1' : undefined, pointerEvents: 'none' }}>
      {children}
    </div>
  )
}
const whole: CSSProperties = { display: 'block', width: '100%', height: 'auto' }

export function ChinaMap() {
  const [seen, setSeen] = useState<Record<World, number>>({ mountains: 0, desert: 0, grass: 0, snow: 0, fields: 0, wall: 0, panda: 0, sea: 0 })
  /** Where she last tapped the snow and the fields (map units): the flurry and the firework happen right there. */
  const [where, setWhere] = useState<{ snow: Pt; fields: Pt }>({ snow: SPOTS.snow, fields: SPOTS.firework })
  const taps = useRef<Record<string, number>>({})
  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * MAP_W
    const y = ((e.clientY - box.top) / box.height) * MAP_H
    // A keyboard press has no spot: it goes to the fields.
    const which = e.detail === 0 ? 'fields' : worldAt(x, y)
    if (!which) return
    sounds.pop()
    SOUND[which]()
    const n = taps.current[which] ?? 0
    taps.current[which] = n + 1
    const line = SAY[which]
    if (line && n % TELLS_EVERY === 0) void say(line)
    if (e.detail > 0 && (which === 'snow' || which === 'fields')) setWhere((w) => ({ ...w, [which]: [x, y] }))
    setSeen((s) => ({ ...s, [which]: s[which] + 1 }))
  }
  return (
    <div style={{ position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', boxShadow: 'var(--shadow)', border: '5px solid #fff', background: '#8fdbe6' }}>
      {/* The picture on a layer of its own, so the pins bobbing over it never make it draw again. */}
      <img src={art.map} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', willChange: 'transform', pointerEvents: 'none' }} />

      {/* The camels: a mother and her calf, who trot a few steps when the desert is tapped. */}
      <OnMap spot={SPOTS.camels} feet={FEET.camel} wide={FEET.camel.w * 1.05}>
        <motion.div key={seen.desert} initial={false} animate={seen.desert ? { x: ['0%', '26%', '26%', '0%'], y: ['0%', '-7%', '0%', '-7%', '0%', '-7%', '0%'] } : undefined} transition={{ duration: 1.5, x: { duration: 1.5, times: [0, 0.45, 0.6, 1], ease: 'easeInOut' } }} style={{ willChange: 'transform' }}>
          <Camel style={whole} />
        </motion.div>
      </OnMap>
      <OnMap spot={[SPOTS.camels[0] - 62, SPOTS.camels[1] + 12]} feet={FEET.camel} wide={FEET.camel.w * 0.62}>
        <motion.div key={seen.desert} initial={false} animate={seen.desert ? { x: ['0%', '40%', '40%', '0%'], y: ['0%', '-16%', '0%', '-16%', '0%', '-16%', '0%'] } : undefined} transition={{ duration: 1.5, delay: 0.12, x: { duration: 1.5, delay: 0.12, times: [0, 0.45, 0.6, 1], ease: 'easeInOut' } }} style={{ willChange: 'transform' }}>
          <Camel style={whole} />
        </motion.div>
      </OnMap>

      {/* The panda in the bamboo, rocking as she eats; she hops when she is tapped. */}
      <OnMap spot={SPOTS.panda} feet={FEET.panda} wide={FEET.panda.w * 1.2}>
        <motion.div key={seen.panda} initial={false} animate={seen.panda ? { y: ['0%', '-24%', '0%', '-12%', '0%'], rotate: [0, -8, 8, -4, 0] } : undefined} transition={{ duration: 0.9, ease: 'easeOut' }} style={{ transformOrigin: '50% 100%', willChange: 'transform' }}>
          <motion.div animate={{ rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }} style={{ transformOrigin: '50% 100%', willChange: 'transform' }}>
            <Panda style={whole} />
          </motion.div>
        </motion.div>
      </OnMap>

      {/* A sheep that jumps out of the flock when the grasslands are tapped. */}
      {seen.grass > 0 && (
        <OnMap spot={SPOTS.sheep} feet={FEET.sheep} wide={FEET.sheep.w * 1.5}>
          <motion.div key={seen.grass} initial={{ x: '-160%', opacity: 0 }} animate={{ x: ['-160%', '160%'], y: ['0%', '-90%', '0%', '-90%', '0%', '-90%', '0%'], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.4, ease: 'linear', y: { duration: 1.4, ease: 'easeOut' }, opacity: { duration: 1.4, times: [0, 0.12, 0.85, 1] } }} style={{ willChange: 'transform' }}>
            <Sheep style={whole} />
          </motion.div>
        </OnMap>
      )}

      {/* The dragon in the sea, bobbing along; it leaps when the sea is tapped. */}
      <OnMap spot={SPOTS.dragon} feet={FEET.dragon} wide={FEET.dragon.w * 1.12}>
        <motion.div key={seen.sea} initial={false} animate={seen.sea ? { y: ['0%', '-30%', '6%', '0%'], rotate: [0, -7, 4, 0] } : undefined} transition={{ duration: 1.3, times: [0, 0.4, 0.8, 1], ease: 'easeInOut' }} style={{ willChange: 'transform' }}>
          <motion.div animate={{ y: ['0%', '-4%', '0%'], rotate: [-1.2, 1.2, -1.2] }} transition={{ repeat: Infinity, duration: 3.6, ease: 'easeInOut' }} style={{ willChange: 'transform' }}>
            <Dragon style={whole} />
          </motion.div>
        </motion.div>
      </OnMap>

      <Cloud drift={5} secs={40} style={{ left: '3%', top: '63%', width: '10%' }} />
      <Cloud drift={-4} secs={48} style={{ left: '50%', top: '5%', width: '9%' }} />
      <Cloud drift={-3} secs={44} style={{ left: '90%', top: '52%', width: '8%' }} />

      {/* The surprises that come and go, in the map's own units. */}
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {seen.mountains > 0 && (
          <g transform={at(SPOTS.everest)}>
            <motion.g key={seen.mountains} initial={{ scale: 0, rotate: 0 }} animate={{ scale: [0, 1.5, 0], rotate: 90 }} transition={{ duration: 0.9 }}>
              <path d="M0 -40L9 -9L40 0L9 9L0 40L-9 9L-40 0L-9 -9Z" fill="#ffc83d" />
              <path d="M0 -18L4 -4L18 0L4 4L0 18L-4 4L-18 0L-4 -4Z" fill="#fff6cc" />
            </motion.g>
          </g>
        )}
        {seen.wall > 0 &&
          TOWERS.map((tower, i) => (
            <g key={`${seen.wall}-${i}`} transform={at(tower)}>
              {/* each tower's lantern glows in turn, west to east */}
              <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.25, 1, 0], opacity: [0, 1, 1, 0] }} transition={{ duration: 1, delay: i * 0.13, times: [0, 0.25, 0.7, 1] }}>
                <circle r="19" fill="#ffe189" opacity="0.55" />
                <circle r="10" fill="#ffc83d" />
                <circle cx="-3" cy="-3" r="3.5" fill="#fff6cc" />
              </motion.g>
            </g>
          ))}
        {seen.snow > 0 && (
          <g transform={at(where.snow)}>
            {/* a flurry: flakes drifting down around her finger */}
            {[-52, -30, -10, 12, 34, 54, -40, 24].map((dx, i) => (
              <motion.g key={`${seen.snow}-${i}`} initial={{ x: dx, y: -70 - (i % 3) * 14, opacity: 0 }} animate={{ x: dx + (i % 2 ? 12 : -12), y: 26 + (i % 4) * 8, opacity: [0, 1, 1, 0], rotate: 180 }} transition={{ duration: 1.3, delay: (i % 4) * 0.09, ease: 'easeIn' }}>
                <path d="M0 -8V8M-7 -4L7 4M-7 4L7 -4" fill="none" stroke="#fff" strokeWidth={i % 3 ? 3 : 3.8} strokeLinecap="round" />
              </motion.g>
            ))}
          </g>
        )}
        {seen.fields > 0 && (
          <g transform={at(where.fields)}>
            {/* a little firework: it climbs from her finger and opens */}
            <motion.g key={`r${seen.fields}`} initial={{ y: 0, opacity: 1 }} animate={{ y: -74, opacity: [1, 1, 0] }} transition={{ duration: 0.42, ease: 'easeOut' }}>
              <circle r="5" fill="#fff6cc" />
            </motion.g>
            <g transform="translate(0 -74)">
              {Array.from({ length: 10 }, (_, i) => {
                const turn = (i * 36 * Math.PI) / 180
                const color = FIREWORKS[(seen.fields + (i % 2)) % FIREWORKS.length]
                return (
                  <motion.g key={`${seen.fields}-${i}`} initial={{ x: 0, y: 0, scale: 0.3, opacity: 0 }} animate={{ x: Math.cos(turn) * 56, y: Math.sin(turn) * 56 + 14, scale: [0.3, 1.2, 0.5], opacity: [0, 1, 1, 0] }} transition={{ duration: 0.95, delay: 0.38, ease: 'easeOut' }}>
                    <circle r={i % 2 ? 6 : 8} fill={color} />
                  </motion.g>
                )
              })}
              <motion.g key={`f${seen.fields}`} initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.4, 0.2], opacity: [0, 1, 0] }} transition={{ duration: 0.6, delay: 0.38 }}>
                <path d="M0 -26L6 -6L26 0L6 6L0 26L-6 6L-26 0L-6 -6Z" fill="#fff" />
              </motion.g>
            </g>
          </g>
        )}
        {seen.sea > 0 && (
          <g transform={at(SPOTS.dragon)}>
            <motion.g key={seen.sea} fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0, 0, 1, 0], y: [0, -26, -26, 0, -20, 0] }} transition={{ duration: 1.3, times: [0, 0.12, 0.35, 0.62, 0.8, 1] }}>
              <circle cx="-96" cy="-2" r="6" />
              <circle cx="-64" cy="-12" r="5" />
              <circle cx="-22" cy="-8" r="4.5" />
              <circle cx="38" cy="-10" r="5" />
              <circle cx="84" cy="-4" r="4.5" />
            </motion.g>
          </g>
        )}
      </svg>
      {/* Tap a world to play with it: one sheet over the whole map (under the pins) that works out which she touched. */}
      <button aria-label="China's map" onClick={tap} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: 'none', border: 'none', padding: 0, zIndex: 1 }} />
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
