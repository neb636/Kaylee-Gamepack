// Venice's scenery: the hand-drawn pictures (art.ts) laid out in code, in canal units (y = 0 is the waterline, negative is up).
// One camera for everything: straight-on side view. Nearly everything answers a tap (play-design: "everything reacts"):
// houses wiggle and someone pops up in a window, bell towers bong, laundry flaps, pigeons fly off and come back, the
// winged lion roars. None of it is an answer to anything.
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { sfx } from '../../../../kit/sfx'
import { BRIDGES, clouds, critters, houses, posts, props, skyline, windowFriends } from './art'
import { BOLLARDS, CLOUD_LIST, FEEL, LANE, LION_X, PIGEONS, QUAY_Y, SIDE_CANALS, SKYLINE, type Facade, type House as HouseData } from './canal'
import { vsfx } from './sfx'
import { useTimers } from '../../../../../sdk'

/** Where a window friend pops up on each facade: x center and sill y (shares of the facade's width and height).
 *  `node scripts/venice-art.mjs` prints these. */
const WINDOW: Record<Facade, [number, number]> = {
  butter: [0.19, 0.637],
  coral: [0.259, 0.63],
  lavender: [0.19, 0.652],
  maskshop: [0.19, 0.613],
  mint: [0.19, 0.605],
  peach: [0.16, 0.517],
  pink: [0.19, 0.637],
  sky: [0.33, 0.63],
}

/** A canal house facade. Tap: it wiggles and a friend pops up in a window (a cat, a nonna, a baby pigeon). */
export function House({ house, index }: { house: HouseData; index: number }) {
  const timers = useTimers()
  const [taps, setTaps] = useState(0)
  const [peek, setPeek] = useState(false)
  const friend = windowFriends[(index + taps) % windowFriends.length]
  const [wx, wy] = WINDOW[house.facade]
  const fw = house.w * 0.24
  return (
    <motion.button
      aria-label={house.pink ? 'pink house' : house.facade === 'maskshop' ? 'mask shop' : 'house'}
      animate={taps ? { rotate: [0, -1.2, 0.9, -0.4, 0], y: [0, -8, 0] } : {}}
      transition={{ duration: 0.45 }}
      onClick={() => {
        setTaps((n) => n + 1)
        setPeek(true)
        sfx.pop()
        timers.later(() => setPeek(false), 2200)
      }}
      style={{ position: 'absolute', left: house.x, top: -house.h, width: house.w, height: house.h, padding: 0, border: 'none', background: 'none', transformOrigin: '50% 100%', cursor: 'pointer' }}
    >
      <img src={houses[house.facade]} alt="" draggable={false} style={{ display: 'block', width: '100%', height: '100%' }} />
      <AnimatePresence>
        {peek && (
          <motion.img
            key={taps}
            src={friend.img}
            alt=""
            draggable={false}
            initial={{ y: fw / friend.aspect, opacity: 0 }}
            animate={{ y: 0, opacity: 1, rotate: [0, -6, 6, 0] }}
            exit={{ y: fw / friend.aspect, opacity: 0 }}
            transition={{ type: 'spring', duration: 0.45 }}
            style={{ position: 'absolute', left: house.w * wx - fw / 2, top: house.h * wy - fw / friend.aspect, width: fw, height: fw / friend.aspect, pointerEvents: 'none' }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  )
}

/** Side canals between houses: a strip of water going back between the houses, a little bridge across it, and in one
 *  of them a washing line that flaps when tapped. */
export function SideCanals() {
  const [flap, setFlap] = useState(0)
  return (
    <>
      {SIDE_CANALS.map((c, i) => {
        const bridge = i % 2 ? BRIDGES.mid : BRIDGES.low
        const bw = c.w + 40
        const bh = bw / bridge.aspect
        const lw = c.w + 60
        return (
          <div key={c.x} style={{ position: 'absolute', left: c.x, top: 0, width: c.w }}>
            {/* Far houses along the side canal, and its water going back between the houses. */}
            <img src={skyline.rooftops.img} alt="" draggable={false} style={{ position: 'absolute', left: -8, top: -56 - (c.w + 16) / skyline.rooftops.aspect, width: c.w + 16, height: (c.w + 16) / skyline.rooftops.aspect, pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', left: -8, right: -8, top: -60, height: 66, background: 'linear-gradient(#A9DDF2, #6EC3E6)', pointerEvents: 'none' }} />
            <img src={bridge.img} alt="" draggable={false} style={{ position: 'absolute', left: -20, top: 4 - bh, width: bw, height: bh, pointerEvents: 'none' }} />
            {i === 1 && (
              <motion.button
                aria-label="laundry"
                animate={flap ? { skewX: [0, 8, -6, 4, 0], y: [0, -6, 0] } : {}}
                transition={{ duration: 0.7 }}
                onClick={() => {
                  setFlap((n) => n + 1)
                  sfx.fwip()
                }}
                style={{ position: 'absolute', left: -30, top: -330, width: lw, height: lw / props.laundry.aspect, padding: 0, border: 'none', background: 'none' }}
              >
                <img key={flap} src={props.laundry.img} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block' }} />
              </motion.button>
            )}
          </div>
        )
      })}
    </>
  )
}

/** A striped mooring post (a Venetian "palina") standing in one lane. Its wobble is set by the game loop. */
export function Post({ x, lane, postRef }: { x: number; lane: 'near' | 'front'; postRef: (el: HTMLDivElement | null) => void }) {
  const base = LANE[lane] + 26
  const h = FEEL.postHeight + 26
  return (
    <div ref={postRef} style={{ position: 'absolute', left: x - (h * posts.aspect) / 2, top: base - h, width: h * posts.aspect, height: h, transformOrigin: '50% 100%', pointerEvents: 'none' }}>
      <img src={posts[lane]} alt="" draggable={false} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  )
}

/** The far skyline: drawn pale and a little hazy, so it sits back. Bell towers bong when tapped. */
export function Skyline() {
  const timers = useTimers()
  const [bong, setBong] = useState<number | null>(null)
  return (
    <>
      {SKYLINE.map((s, i) => {
        const k = skyline[s.kind]
        const style = { position: 'absolute', left: s.x, top: -180 - s.h, width: s.h * k.aspect, height: s.h } as const
        if (s.kind !== 'belltower') return <img key={i} src={k.img} alt="" draggable={false} style={{ ...style, pointerEvents: 'none' }} />
        return (
          <motion.img
            key={i}
            src={k.img}
            alt=""
            role="button"
            aria-label="bell tower"
            draggable={false}
            animate={bong === i ? { rotate: [0, 2, -2, 1, 0] } : {}}
            transition={{ duration: 1.2 }}
            onClick={() => {
              vsfx.bong()
              setBong(i)
              timers.later(() => setBong(null), 1300)
            }}
            style={{ ...style, transformOrigin: '50% 100%', cursor: 'pointer' }}
          />
        )
      })}
    </>
  )
}

export function Clouds({ top }: { top: number }) {
  return (
    <>
      {CLOUD_LIST.map((c, i) => {
        const k = clouds[c.kind as 1 | 2]
        return <img key={i} src={k.img} alt="" draggable={false} style={{ position: 'absolute', left: c.x, top: top + c.y, width: c.w, height: c.w / k.aspect, pointerEvents: 'none' }} />
      })}
    </>
  )
}

/** A pigeon on the walkway: tap and it flies off, then comes back. */
function Pigeon({ x }: { x: number }) {
  const timers = useTimers()
  const [flying, setFlying] = useState(false)
  const k = flying ? critters.pigeonFly : critters.pigeon
  const h = 64
  return (
    <motion.button
      aria-label="pigeon"
      animate={flying ? { x: [0, 60, 160], y: [0, -160, -420], opacity: [1, 1, 0] } : { x: 0, y: 0, opacity: 1 }}
      transition={flying ? { duration: 1.1, ease: 'easeIn' } : { type: 'spring', duration: 0.6 }}
      onClick={() => {
        if (flying) return
        setFlying(true)
        sfx.fwip()
        sfx.chirp()
        timers.later(() => setFlying(false), 3200)
      }}
      style={{ position: 'absolute', left: x, top: QUAY_Y + 6 - h, width: h * k.aspect, height: h, padding: 0, border: 'none', background: 'none' }}
    >
      <img src={k.img} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block' }} />
    </motion.button>
  )
}

function Lion() {
  const [roar, setRoar] = useState(0)
  const h = 200
  return (
    <motion.button
      aria-label="winged lion"
      animate={roar ? { scale: [1, 1.12, 0.96, 1], rotate: [0, -3, 2, 0] } : {}}
      transition={{ duration: 0.6 }}
      onClick={() => {
        setRoar((n) => n + 1)
        vsfx.roar()
      }}
      style={{ position: 'absolute', left: LION_X, top: QUAY_Y + 30 - h, width: h * critters.lion.aspect, height: h, padding: 0, border: 'none', background: 'none', transformOrigin: '50% 100%' }}
    >
      <img key={roar} src={critters.lion.img} alt="" draggable={false} style={{ width: '100%', height: '100%', display: 'block' }} />
    </motion.button>
  )
}

/** The stone edge of the walkway nearest to us (pale Istrian stone: a lit top edge, a shaded face, a few joints), its
 *  bollards, pigeons and the winged lion; it moves faster than the canal because it's closer. */
export function Foreground({ width, party }: { width: number; party?: boolean }) {
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: QUAY_Y - 6, width, height: 10, background: '#4B3A8C', opacity: 0.12, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 0, top: QUAY_Y, width, height: 400, background: '#EFDCCD', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 0, top: QUAY_Y, width, height: 9, background: '#FFF7F0', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', left: 0, top: QUAY_Y + 9, width, height: 7, background: '#DCC4B2', pointerEvents: 'none' }} />
      {Array.from({ length: Math.round(width / 150) }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: i * 150 + (i % 2) * 40 + 30, top: QUAY_Y + 16, width: 3, height: 400, background: '#DCC4B2', opacity: 0.7, pointerEvents: 'none' }} />
      ))}
      {BOLLARDS.map((x) => (
        <svg key={x} viewBox="0 0 44 52" style={{ position: 'absolute', left: x - 4, top: QUAY_Y - 38, width: 44, height: 52, pointerEvents: 'none' }}>
          <ellipse cx="22" cy="48" rx="20" ry="4" fill="#4B3A8C" opacity="0.14" />
          <path d="M8 48V20Q8 6 22 6T36 20V48Z" fill="#E9785A" />
          <path d="M22 6Q36 6 36 20V48H24Q28 26 22 6Z" fill="#C65A45" />
          <rect x="5" y="24" width="34" height="7" rx="3.5" fill="#F6A283" />
          <ellipse cx="16" cy="14" rx="3" ry="5" fill="#F6A283" transform="rotate(24 16 14)" />
        </svg>
      ))}
      {/* At the party the friends stand on the walkway, so the lion steps aside. */}
      {!party && <Lion />}
      {PIGEONS.map((x) => (
        <Pigeon key={x} x={x} />
      ))}
    </>
  )
}
