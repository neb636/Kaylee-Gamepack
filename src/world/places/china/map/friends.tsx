// The friends who live on Bao Bao's map of China (ChinaMap.tsx): two camels in the desert, a panda in the bamboo, a
// sheep on the grasslands and a kind dragon in the sea. Drawn by hand in the shelf's look (src/world/shelf/STYLE.md):
// flat tones, no outlines, light from the top left. Each is its own small picture, so it can move without the map
// behind it being drawn again. They are little puppets, not pictures: each has parts on pivots (legs at the hip, a
// neck, arms, a tail, the dragon's humps) that move while it idles and act out what happens when it is poked
// (`go` counts the pokes; ChinaMap moves the whole friend across the map, the parts here do the walking and waving).
import { motion, type TargetAndTransition } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'

const INK = '#2b2330'
const SHADOW = '#4b3a8c'

interface Art {
  style?: CSSProperties
  /** How many times this friend has been poked: each new number plays its reaction once. */
  go?: number
}

/** A part turns and stretches about its own pivot: the origin of the group it sits in. (The origin goes through
 *  motion's originX/originY: it overwrites a plain `transformOrigin` on an SVG part with the part's middle.) */
const PIVOT = { transformBox: 'view-box', originX: 0, originY: 0 } as const

/** One moving part of a friend: `at` is its pivot (a hip, a shoulder, the waterline). `idle` loops for ever; `poke`
 *  plays once each time `go` changes. */
function Part({ at: [x, y], idle, poke, go = 0, children }: { at: readonly [number, number]; idle?: TargetAndTransition; poke?: TargetAndTransition; go?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <motion.g key={go} initial={false} animate={go && poke ? poke : undefined} style={PIVOT}>
        <motion.g animate={idle} style={PIVOT}>
          <g transform={`translate(${-x} ${-y})`}>{children}</g>
        </motion.g>
      </motion.g>
    </g>
  )
}
const loop = (duration: number, delay = 0) => ({ duration, delay, repeat: Infinity, ease: 'easeInOut' }) as const

/** Where a picture's feet are inside its box, in % (so it can be stood on a spot of the map). */
export const FEET = {
  camel: { x: (46 / 96) * 100, y: (72 / 78) * 100, w: 96 },
  panda: { x: 50, y: (60 / 65) * 100, w: 64 },
  sheep: { x: 50, y: (16 / 20) * 100, w: 24 },
  dragon: { x: (124 / 248) * 100, y: (88 / 114) * 100, w: 248 },
} as const

/** How long the camels walk for when the desert is poked (seconds): ChinaMap moves them for as long. */
export const CAMEL_WALK = 1.3
/** A leg swinging from the hip for a walk: `lead` legs step forward first. */
const step = (lead: boolean): TargetAndTransition => {
  const a = lead ? -24 : 24
  return { rotate: [0, a, -a, a, -a, a, -a, 0], transition: { duration: CAMEL_WALK, ease: 'easeInOut' } }
}

/** A two-humped camel with a pink blanket, facing right. She chews and flicks her tail; poked, she walks: her legs
 *  step in pairs, her neck nods and her humps wobble. */
export function Camel({ style, go }: Art) {
  return (
    <svg viewBox="-46 -72 96 78" aria-hidden style={style}>
      <ellipse cx="0" cy="2" rx="32" ry="4.5" fill={SHADOW} opacity="0.14" />
      <Part at={[-13.75, -21]} go={go} poke={step(true)}>
        <rect x="-17" y="-22" width="6.5" height="23" rx="3.2" fill="#c99266" />
      </Part>
      <Part at={[16.25, -21]} go={go} poke={step(false)}>
        <rect x="13" y="-22" width="6.5" height="23" rx="3.2" fill="#c99266" />
      </Part>
      <Part at={[-26, -30]} go={go} idle={{ rotate: [0, 14, -6, 0], transition: { ...loop(2.8), times: [0, 0.2, 0.5, 1] } }} poke={{ rotate: [0, 30, -20, 30, -20, 0], transition: { duration: CAMEL_WALK } }}>
        <path d="M-26 -30Q-33 -24 -31 -14" fill="none" stroke="#c99266" strokeWidth="3.5" strokeLinecap="round" />
      </Part>
      {/* the neck and the head, nodding from the shoulder */}
      <Part at={[18, -20]} go={go} idle={{ rotate: [0, 3.5, 0], transition: loop(3.4) }} poke={{ rotate: [0, 9, -5, 9, -5, 9, -5, 0], transition: { duration: CAMEL_WALK, ease: 'easeInOut' } }}>
        <path d="M14 -24C24 -24 25 -38 25 -52L36 -52C36 -36 34 -16 20 -14Z" fill="#e5b78f" />
        <ellipse cx="33" cy="-55" rx="9.5" ry="7" fill="#e5b78f" />
        <ellipse cx="25.500" cy="-60" rx="2.6" ry="4.2" transform="rotate(-25 25.500 -60)" fill="#c99266" />
        <path d="M28 -61Q31 -66 35 -61.500Q31 -63 28 -61Z" fill="#c99266" />
        <ellipse cx="33" cy="-57" rx="1.8" ry="2.3" fill={INK} />
        <circle cx="33.600" cy="-57.800" r="0.7" fill="#fff" />
        {/* her nose and lip, chewing from side to side */}
        <Part at={[36, -52]} idle={{ x: [0, 1.2, -0.8, 1.2, 0, 0], y: [0, 0.8, 0, 0.8, 0, 0], transition: { ...loop(2.6), times: [0, 0.12, 0.24, 0.36, 0.48, 1] } }}>
          <ellipse cx="40" cy="-52.500" rx="6.5" ry="5" fill="#f3d3b0" />
          <ellipse cx="36" cy="-51.500" rx="2.4" ry="1.5" fill="#ff8fb8" opacity="0.55" />
          <path d="M40 -50.500Q42.500 -49 44.500 -51" fill="none" stroke={INK} strokeWidth="1.1" strokeLinecap="round" />
        </Part>
      </Part>
      {/* the body rides up and down a little on each step; the humps wobble on top of it */}
      <Part at={[-2, -15]} go={go} poke={{ y: [0, -1.6, 0, -1.6, 0, -1.6, 0], transition: { duration: CAMEL_WALK } }}>
        <ellipse cx="-2" cy="-27" rx="26" ry="12.5" fill="#e5b78f" />
        <Part at={[-3, -34]} go={go} poke={{ rotate: [0, -5, 5, -5, 5, -5, 0], transition: { duration: CAMEL_WALK } }}>
          <path d="M-21 -33C-21 -52 -6 -53 -4 -36C-2 -53 14 -52 15 -33Z" fill="#e5b78f" />
          <path d="M-17.500 -43C-15 -51 -8 -51 -6 -43Q-12 -46 -17.500 -43ZM1 -43C3 -51 10 -51 12.500 -43Q7 -46 1 -43Z" fill="#c99266" />
        </Part>
        <path d="M-27 -24Q-2 -9 24 -24Q20 -14 -2 -14.500Q-22 -14 -27 -24Z" fill="#c99266" opacity="0.7" />
        <path d="M-10 -38H6V-22Q-2 -19 -10 -22Z" fill="#ff8fb8" />
        <path d="M-10 -27H6V-23.500Q-2 -20.500 -10 -23.500Z" fill="#ffc83d" />
      </Part>
      <Part at={[-20.5, -21]} go={go} poke={step(false)}>
        <rect x="-24" y="-22" width="7" height="24" rx="3.5" fill="#e5b78f" />
      </Part>
      <Part at={[9.5, -21]} go={go} poke={step(true)}>
        <rect x="6" y="-22" width="7" height="24" rx="3.5" fill="#e5b78f" />
      </Part>
    </svg>
  )
}

/** One munch every few seconds: the bamboo tips in to her mouth, she chews, it tips back out. */
const MUNCH = 3.4
/** A giant panda sitting with a stick of bamboo. She munches it (the stick tips in, her head chews, an ear flicks);
 *  poked, she throws her arm up, waves the bamboo, wiggles her feet and bounces on her bottom. */
export function Panda({ style, go }: Art) {
  return (
    <svg viewBox="-32 -60 64 65" aria-hidden style={style}>
      <ellipse cx="0" cy="1.500" rx="23" ry="3.5" fill={SHADOW} opacity="0.14" />
      <Part at={[0, 2]} go={go} idle={{ scaleY: [1, 1.025, 1], transition: loop(2.6) }} poke={{ scaleY: [1, 0.86, 1.1, 0.94, 1], scaleX: [1, 1.08, 0.95, 1.03, 1], transition: { duration: 0.9, ease: 'easeOut' } }}>
        <ellipse cx="0" cy="-13" rx="19" ry="15" fill="#fff" />
        <path d="M19 -13C19 -4 10 2 0 2C-3 2 -6 1.500 -8 0.500C6 0 14 -8 15 -20C17.500 -18 19 -16 19 -13Z" fill="#e4ddf6" />
      </Part>
      <Part at={[-9, -3]} go={go} poke={{ rotate: [0, 26, -14, 22, 0], transition: { duration: 0.9 } }}>
        <ellipse cx="-13" cy="-3" rx="8.5" ry="6.5" fill="#3a3340" />
        <ellipse cx="-14.500" cy="-2.500" rx="3.2" ry="2.6" fill="#ff8fb8" />
      </Part>
      <Part at={[9, -3]} go={go} poke={{ rotate: [0, -26, 14, -22, 0], transition: { duration: 0.9, delay: 0.08 } }}>
        <ellipse cx="13" cy="-3" rx="8.5" ry="6.5" fill="#3a3340" />
        <ellipse cx="14.500" cy="-2.500" rx="3.2" ry="2.6" fill="#ff8fb8" />
      </Part>
      {/* her free arm: up in the air when she is poked */}
      <Part at={[-12.5, -24.5]} go={go} poke={{ rotate: [0, 128, 104, 128, 104, 0], transition: { duration: 1, times: [0, 0.25, 0.42, 0.6, 0.78, 1] } }}>
        <ellipse cx="-16" cy="-17" rx="5.5" ry="9" transform="rotate(24 -16 -17)" fill="#3a3340" />
      </Part>
      {/* the arm that holds the bamboo, and the bamboo with its leaves */}
      <Part at={[20, -9.5]} go={go} idle={{ rotate: [0, -15, -15, 0, 0], transition: { ...loop(MUNCH), times: [0, 0.14, 0.52, 0.66, 1] } }} poke={{ rotate: [0, 20, -18, 20, -18, 0], transition: { duration: 1 } }}>
        <g transform="translate(5 -7) rotate(-56)">
          <rect x="0" y="-2.300" width="36" height="4.6" rx="2.3" fill="#73cf86" />
          <rect x="0" y="-2.300" width="36" height="1.8" rx="0.9" fill="#aee8b7" />
          <rect x="11" y="-2.700" width="1.8" height="5.4" rx="0.9" fill="#48a96c" />
          <rect x="23" y="-2.700" width="1.8" height="5.4" rx="0.9" fill="#48a96c" />
          <path d="M34 0Q41 -8 50 -5Q43 1 34 0Z" fill="#48a96c" />
          <path d="M33 1Q42 2 46 9Q38 8 33 1Z" fill="#73cf86" />
        </g>
        <ellipse cx="13" cy="-15" rx="5.5" ry="9" transform="rotate(-52 13 -15)" fill="#3a3340" />
      </Part>
      {/* her head: it leans to the bamboo and chews, and tips from side to side when she is poked */}
      <Part at={[0, -19]} go={go} idle={{ rotate: [0, 5, 7, 4, 7, 4, 0, 0], transition: { ...loop(MUNCH), times: [0, 0.14, 0.22, 0.3, 0.38, 0.46, 0.66, 1] } }} poke={{ rotate: [0, -11, 9, -6, 0], y: [0, -3, 0, -1.5, 0], transition: { duration: 0.9, ease: 'easeOut' } }}>
        <Part at={[-11, -40]} idle={{ rotate: [0, 0, -18, 6, 0], transition: { ...loop(4.3), times: [0, 0.78, 0.85, 0.93, 1] } }}>
          <circle cx="-13.500" cy="-45" r="6.5" fill="#3a3340" />
        </Part>
        <circle cx="13.500" cy="-45" r="6.5" fill="#3a3340" />
        <ellipse cx="0" cy="-33" rx="18" ry="15" fill="#fff" />
        <path d="M18 -33C18 -25 10 -18 0 -18C-2 -18 -4 -18.300 -6 -19C6 -20 13 -27 14 -41C16.500 -39 18 -36 18 -33Z" fill="#e4ddf6" />
        <ellipse cx="-7.500" cy="-33" rx="5" ry="6.2" transform="rotate(22 -7.500 -33)" fill="#3a3340" />
        <ellipse cx="7.500" cy="-33" rx="5" ry="6.2" transform="rotate(-22 7.500 -33)" fill="#3a3340" />
        <circle cx="-6.800" cy="-34" r="1.9" fill="#fff" />
        <circle cx="6.800" cy="-34" r="1.9" fill="#fff" />
        <ellipse cx="0" cy="-27.500" rx="2.6" ry="1.9" fill="#3a3340" />
        {/* her mouth, chewing */}
        <Part at={[0, -24.5]} idle={{ scaleY: [1, 1, 1.9, 0.8, 1.9, 0.8, 1.9, 1, 1], transition: { ...loop(MUNCH), times: [0, 0.16, 0.22, 0.28, 0.34, 0.4, 0.46, 0.54, 1] } }}>
          <path d="M-2.500 -24.500Q0 -22.500 2.500 -24.500" fill="none" stroke="#3a3340" strokeWidth="1.2" strokeLinecap="round" />
        </Part>
        <ellipse cx="-13" cy="-27" rx="3" ry="2" fill="#ff8fb8" opacity="0.55" />
        <ellipse cx="13" cy="-27" rx="3" ry="2" fill="#ff8fb8" opacity="0.55" />
      </Part>
    </svg>
  )
}

/** How long the sheep's run across the grass takes (seconds), in three bounds: ChinaMap moves it for as long. */
export const SHEEP_RUN = 1.4
/** A leg kicking out at the top of each bound and coming back under her as she lands. */
const bound = (out: number): TargetAndTransition => ({ rotate: [0, out, 0, out, 0, out, 0], transition: { duration: SHEEP_RUN, ease: 'easeOut' } })

/** A woolly sheep bounding to the right: her legs kick out front and back on each bound, her head bobs and her wool
 *  squashes as she lands. */
export function Sheep({ style }: Art) {
  return (
    <svg viewBox="-12 -16 24 20" aria-hidden style={style}>
      <Part at={[-4.2, -4]} idle={bound(48)}>
        <rect x="-5.500" y="-4" width="2.6" height="5.5" rx="1.3" fill="#3a3340" />
      </Part>
      <Part at={[3.8, -4]} idle={bound(-48)}>
        <rect x="2.500" y="-4" width="2.6" height="5.5" rx="1.3" fill="#3a3340" />
      </Part>
      <Part at={[0, -2]} idle={{ scaleY: [0.86, 1.1, 0.86, 1.1, 0.86, 1.1, 0.86], scaleX: [1.08, 0.96, 1.08, 0.96, 1.08, 0.96, 1.08], transition: { duration: SHEEP_RUN, ease: 'easeOut' } }}>
        <ellipse cx="-0.500" cy="-7.500" rx="8.5" ry="6" fill="#fff" />
        <path d="M8 -7.500C8 -4 4 -1.500 -0.500 -1.500C-2 -1.500 -3.500 -1.800 -4.500 -2.300C1 -2.500 5 -5 5.500 -10.500C7 -9.800 8 -8.800 8 -7.500Z" fill="#e4ddf6" />
        <circle cx="-5" cy="-11.500" r="3.2" fill="#fff" />
        <circle cx="0" cy="-13" r="3.4" fill="#fff" />
        <circle cx="4.500" cy="-11.500" r="3" fill="#fff" />
      </Part>
      <Part at={[5.5, -8.5]} idle={{ rotate: [10, -22, 10, -22, 10, -22, 10], transition: { duration: SHEEP_RUN, ease: 'easeOut' } }}>
        <ellipse cx="8" cy="-9.500" rx="3.4" ry="3.8" fill="#3a3340" />
        <circle cx="8.800" cy="-10.300" r="0.8" fill="#fff" />
      </Part>
    </svg>
  )
}

/** How long the dragon's leap takes (seconds). */
const DRAGON_LEAP = 1.5
/** A hump of the dragon's back rising out of the water and sinking again, one after the other like a wave. */
const swim = (delay: number): TargetAndTransition => ({ scaleY: [1, 1.14, 1, 0.9, 1], transition: loop(3.6, delay) })
const surge = (delay: number, high: number): TargetAndTransition => ({ scaleY: [1, high, 0.7, 1.08, 1], transition: { duration: DRAGON_LEAP * 0.8, delay, ease: 'easeInOut' } })

/** A kind jade dragon swimming in the sea after its pearl: its head, two humps of its back and the tip of its tail.
 *  Its humps rise and sink in turn, its head sways, its whiskers and tail wave and the pearl floats ahead. Poked, it
 *  rears up after the pearl and a wave runs down its back to a flick of its tail. The foam stays on the water. */
export function Dragon({ style, go }: Art) {
  return (
    <svg viewBox="-124 -88 248 114" aria-hidden style={{ overflow: 'visible', ...style }}>
      {/* the tail */}
      <Part at={[90, 8]} go={go} idle={{ rotate: [0, 9, -7, 0], transition: loop(2.4) }} poke={{ rotate: [0, 14, -34, 22, -10, 0], transition: { duration: DRAGON_LEAP * 0.8, delay: 0.42 } }}>
        <path d="M90 6C92 -12 100 -22 108 -32" fill="none" stroke="#5cc6a6" strokeWidth="9" strokeLinecap="round" />
        <path d="M105 -30L119 -46L115 -30L123 -24L107 -24Z" fill="#ff8fb8" />
      </Part>
      {/* the far hump of its back, with its spines */}
      <Part at={[60, 8]} go={go} idle={swim(1.2)} poke={surge(0.3, 1.7)}>
        <g fill="#ff8fb8">
          <circle cx="48" cy="-18" r="4.5" />
          <circle cx="60" cy="-24" r="5" />
          <circle cx="72" cy="-18" r="4.5" />
        </g>
        <path d="M42 8C42 -26 78 -26 78 8" fill="none" stroke="#5cc6a6" strokeWidth="18" />
        <path d="M49 8C49 -15 71 -15 71 8" fill="none" stroke="#fff6cc" strokeWidth="5" />
      </Part>
      {/* the near hump */}
      <Part at={[3, 8]} go={go} idle={swim(0.6)} poke={surge(0.16, 1.45)}>
        <g fill="#ff8fb8">
          <circle cx="-18" cy="-36" r="5" />
          <circle cx="-4" cy="-45" r="5.5" />
          <circle cx="11" cy="-45" r="5.5" />
          <circle cx="24" cy="-36" r="5" />
        </g>
        <path d="M-26 8C-26 -50 32 -50 32 8" fill="none" stroke="#5cc6a6" strokeWidth="22" />
        <path d="M-17.500 8C-17.500 -37 23.500 -37 23.500 8" fill="none" stroke="#fff6cc" strokeWidth="6" />
        <path d="M-33 -6C-30 -36 -12 -47 4 -47" fill="none" stroke="#8fe3c8" strokeWidth="4" strokeLinecap="round" />
      </Part>
      {/* the neck, the mane and the head: swaying from the water, rearing up when it leaps */}
      <Part at={[-60, 10]} go={go} idle={{ rotate: [0, -4, 2, 0], y: [0, -3, 0, 0], transition: loop(3.6) }} poke={{ rotate: [0, 10, -20, 6, 0], y: [0, 6, -30, 4, 0], transition: { duration: DRAGON_LEAP, times: [0, 0.14, 0.45, 0.82, 1], ease: 'easeInOut' } }}>
        <Part at={[-48, -40]} idle={{ rotate: [0, 10, -6, 0], transition: loop(1.9) }}>
          <path d="M-60 -52Q-44 -58 -40 -44Q-48 -46 -50 -38Q-42 -34 -42 -24Q-52 -26 -56 -32Z" fill="#ff8fb8" />
        </Part>
        <path d="M-58 8C-58 -14 -62 -28 -70 -40" fill="none" stroke="#5cc6a6" strokeWidth="20" strokeLinecap="round" />
        <path d="M-66.500 8C-66.500 -12 -69 -24 -76 -34" fill="none" stroke="#fff6cc" strokeWidth="5" strokeLinecap="round" />
        {/* the head nods on the neck */}
        <Part at={[-70, -40]} go={go} idle={{ rotate: [0, 4, -3, 0], transition: loop(2.7) }} poke={{ rotate: [0, -16, 10, 0], transition: { duration: DRAGON_LEAP * 0.8, delay: 0.1 } }}>
          {/* the horns */}
          <path d="M-74 -62C-74 -72 -70 -78 -64 -82C-66 -76 -66 -70 -66 -62ZM-70 -70L-78 -78L-73 -66Z" fill="#ffc83d" />
          <path d="M-88 -64C-90 -73 -88 -80 -84 -85C-84 -78 -82 -72 -80 -65Z" fill="#ffc83d" />
          {/* a round face, a paler nose, whiskers */}
          <ellipse cx="-80" cy="-50" rx="22" ry="17" transform="rotate(-8 -80 -50)" fill="#5cc6a6" />
          <path d="M-66 -62C-58 -56 -56 -46 -60 -38C-64 -34 -72 -32 -80 -33C-70 -38 -64 -48 -66 -62Z" fill="#3e9e78" opacity="0.5" />
          <ellipse cx="-99" cy="-45" rx="13" ry="10.5" fill="#8fe3c8" />
          <Part at={[-104, -39]} idle={{ rotate: [0, 16, -10, 0], transition: loop(2.1) }}>
            <path d="M-104 -39C-116 -36 -119 -26 -112 -19" fill="none" stroke="#ffc83d" strokeWidth="2.4" strokeLinecap="round" />
          </Part>
          <Part at={[-97, -36]} idle={{ rotate: [0, -14, 10, 0], transition: loop(2.1, 0.3) }}>
            <path d="M-97 -36C-103 -28 -100 -20 -93 -17" fill="none" stroke="#ffc83d" strokeWidth="2.4" strokeLinecap="round" />
          </Part>
          <circle cx="-106.500" cy="-49" r="1.3" fill={INK} />
          <circle cx="-102" cy="-51" r="1.3" fill={INK} />
          <path d="M-109 -42Q-101 -36 -91 -39" fill="none" stroke={INK} strokeWidth="1.7" strokeLinecap="round" />
          {/* its eye, blinking */}
          <Part at={[-83, -56]} idle={{ scaleY: [1, 1, 0.1, 1, 1], transition: { ...loop(4.6), times: [0, 0.9, 0.94, 0.98, 1] } }}>
            <ellipse cx="-83" cy="-56" rx="3.4" ry="4.4" fill={INK} />
            <circle cx="-81.800" cy="-57.800" r="1.3" fill="#fff" />
          </Part>
          <ellipse cx="-77" cy="-45" rx="5" ry="3.2" fill="#ff8fb8" opacity="0.6" />
        </Part>
      </Part>
      {/* the pearl it follows: it floats ahead, and pops up out of reach when the dragon leaps for it */}
      <Part at={[-112, -70]} go={go} idle={{ y: [0, -5, 0], x: [0, -2, 0], transition: loop(2.9) }} poke={{ y: [0, -4, -40, -6, 0], x: [0, -2, -10, -2, 0], transition: { duration: DRAGON_LEAP, times: [0, 0.14, 0.45, 0.82, 1], ease: 'easeInOut' } }}>
        <circle cx="-112" cy="-70" r="9" fill="#fff" opacity="0.35" />
        <circle cx="-112" cy="-70" r="5.5" fill="#fff6cc" />
        <circle cx="-113.500" cy="-71.500" r="2" fill="#fff" />
      </Part>
      {/* foam where it leaves the water, breathing in and out with the humps */}
      <Part at={[0, 11]} go={go} idle={{ scaleX: [1, 1.04, 1], transition: loop(3.6) }} poke={{ scaleX: [1, 1.14, 0.96, 1], scaleY: [1, 1.5, 0.9, 1], transition: { duration: DRAGON_LEAP * 0.8 } }}>
        <g fill="#fff">
          <ellipse cx="-60" cy="10" rx="20" ry="5" opacity="0.9" />
          <ellipse cx="3" cy="11" rx="46" ry="6" opacity="0.9" />
          <ellipse cx="60" cy="10" rx="30" ry="5" opacity="0.9" />
          <ellipse cx="91" cy="8" rx="10" ry="3.5" opacity="0.9" />
        </g>
        <g fill="#d5f4f3">
          <ellipse cx="-60" cy="13" rx="14" ry="2.5" />
          <ellipse cx="3" cy="14.500" rx="36" ry="3" />
          <ellipse cx="60" cy="13" rx="22" ry="2.5" />
        </g>
      </Part>
    </svg>
  )
}
