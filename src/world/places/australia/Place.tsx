// Australia: "Pip's G'day Party". Six spots on the map in any order; each gives a stamp and a party guest.
// Once every stamp is collected, the sunset party at the Sydney Opera House is the finale.
import { motion } from 'motion/react'
import { createElement, useEffect, useState, type ComponentType, type ReactNode, type Ref } from 'react'
import { Buddy, firstTime, HudGlyph, say, sounds, type Line, type PuppetHandle } from '../../../sdk'
import { FitBox } from '../../kit/Chrome'
import { useStampFlow, type ActivityProps } from '../../kit/stampFlow'
import { StoryBeat } from '../../kit/StoryBeat'
import type { PlaceProps } from '../../types'
import { Croc, EGGS as CROC_BABIES } from './activities/Croc'
import { Forest } from './activities/Forest'
import { Outback } from './activities/Outback'
import { Party } from './activities/Party'
import { OperaScene } from './activities/party/Scene'
import { Postcard } from './activities/Postcard'
import { Reef } from './activities/Reef'
import { StarryFlag } from './activities/StarryFlag'
import { art } from './art'
import { AustraliaMap, MAP_RATIO } from './AustraliaMap'
import { L } from './lines'
import { Chompy } from './puppets/Chompy'
import { Koko } from './puppets/Koko'
import { Mama } from './puppets/Mama'
import { Pip } from './puppets/Pip'

export type { ActivityProps } from '../../kit/stampFlow'

const ACTIVITIES: Record<string, ComponentType<ActivityProps>> = { outback: Outback, forest: Forest, reef: Reef, stars: StarryFlag, croc: Croc, postcard: Postcard }

export interface Guest {
  img: string
  line: Line
  name: string
  /** The live character at the party (a puppet, or a Buddy for the flat sprites). */
  render: (ref: Ref<PuppetHandle>, height: string) => ReactNode
  /** Size of what `render` draws, relative to the height it is given: width and height (so the party can stand
   *  everyone on the promenade without overlapping). */
  box: [w: number, h: number]
  /** Low, wide friends stand in the front row at the party, upright ones behind them. */
  row: 'front' | 'back'
}
const buddy = (img: string, voice: string) => (ref: Ref<PuppetHandle>, height: string) => createElement(Buddy, { ref, img, voice, height })

/** Which guest each stamp brings to the party. */
export const GUESTS: Record<string, Guest> = {
  outback: { img: art.mama, line: L.party.mama, name: 'Mama Kangaroo', row: 'back', box: [0.87, 1.3], render: (ref, height) => createElement(Mama, { ref, height: `calc(${height} * 1.3)` }) },
  forest: { img: art.stickerKoko, line: L.party.koko, name: 'Koko', row: 'back', box: [1.02, 1], render: (ref, height) => createElement(Koko, { ref, height }) },
  reef: { img: art.turtle, line: L.party.shelly, name: 'Shelly', row: 'front', box: [1.38, 1], render: buddy(art.turtle, 'shelly') },
  stars: { img: art.kookaburra, line: L.party.kooky, name: 'Kooky', row: 'back', box: [0.96, 1], render: buddy(art.kookaburra, 'kooky') },
  croc: { img: art.croc, line: L.party.chompy, name: 'Chompy', row: 'front', box: [1.44, 0.8], render: (ref, height) => createElement(Chompy, { ref, height: `calc(${height} * 0.8)`, babies: CROC_BABIES }) },
  postcard: { img: art.platypus, line: L.party.pat, name: 'Pat', row: 'front', box: [1.15, 1], render: buddy(art.platypus, 'pat') },
}

export default function Place(props: PlaceProps) {
  const { meta, activity, stamps, setProgress, onWin } = props
  const stamp = useStampFlow(props)

  if (activity === 'party') {
    const ready = meta.activities.every((a) => stamps.includes(a.id))
    if (!ready) return <Hub {...props} />
    return <Party guests={meta.activities.map((a) => GUESTS[a.id])} setProgress={setProgress} onDone={onWin} />
  }

  const Activity = activity ? ACTIVITIES[activity] : undefined
  const info = meta.activities.find((a) => a.id === activity)
  if (Activity && info)
    return (
      <>
        <Activity key={activity} setProgress={setProgress} onDone={stamp.finishFor(info)} />
        {stamp.overlay}
      </>
    )
  return <Hub {...props} />
}

// Pip introduces herself once per visit to the app, not every time she comes back to the map.
let introSeen = false

function Hub({ meta, stamps, openActivity }: PlaceProps) {
  const [intro, setIntro] = useState(stamps.length === 0 && !introSeen)
  const allDone = meta.activities.every((a) => stamps.includes(a.id))

  useEffect(() => {
    // Only when something is new (her first look, a new stamp, the party): coming back with nothing new is quiet.
    if (intro || !firstTime(`australia:hub:${allDone ? 'party' : stamps.length}`)) return
    void say(allDone ? L.hubParty : stamps.length === 0 ? L.hubFirst : L.hubNext)
  }, [intro, allDone, stamps.length])

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#86CDF9', padding: 'var(--top-clear) 12px calc(var(--safe-bottom) + 12px)', display: 'flex' }}>
      <div className="world-split" style={{ flex: 1, minHeight: 0, gap: 'min(14px, 2vh)', alignItems: 'center' }}>
        <FitBox ratio={MAP_RATIO}>
          <AustraliaMap />
          {/* The six places, each a friend's picture in a white ring; the ring turns gold and wears a tick once its stamp is hers. */}
          {meta.activities.map((a, i) => {
            const done = stamps.includes(a.id)
            return (
              <motion.button
                key={a.id}
                aria-label={a.name}
                initial={{ scale: 0 }}
                animate={{ scale: 1, y: done ? 0 : [0, -6, 0] }}
                transition={{ scale: { delay: i * 0.06, type: 'spring' }, y: { repeat: Infinity, duration: 1.4, delay: i * 0.2 } }}
                whileTap={{ scale: 0.85 }}
                className={done ? undefined : 'world-glow'}
                onClick={() => {
                  sounds.pop()
                  openActivity(a.id)
                }}
                style={{
                  position: 'absolute',
                  left: `${a.pos.x}%`,
                  top: `${a.pos.y}%`,
                  translate: '-50% -50%',
                  // At least 64 px on a phone, 88 px once the map is iPad-sized (13cqw takes over from there).
                  width: 'clamp(64px, 12cqw, 118px)',
                  aspectRatio: '1',
                  borderRadius: '50%',
                  padding: 0,
                  background: '#fff',
                  border: `5px solid ${done ? 'var(--gold)' : '#fff'}`,
                  boxShadow: '0 6px 0 rgba(75, 58, 140, 0.22)',
                  display: 'grid',
                  placeItems: 'center',
                  willChange: 'transform',
                  zIndex: 3,
                }}
              >
                <img src={a.sticker.img} alt="" draggable={false} style={{ position: 'absolute', inset: '9%', width: '82%', height: '82%', objectFit: 'contain' }} />
                {done && (
                  <span style={{ position: 'absolute', right: '-10%', top: '-10%', width: '40%', aspectRatio: '1', borderRadius: '50%', background: '#5cc6a6', border: '3px solid #fff', color: '#fff', display: 'grid', placeItems: 'center' }}>
                    <HudGlyph icon="check" size="74%" />
                  </span>
                )}
              </motion.button>
            )
          })}
        </FitBox>
        <PartyPanel stamps={stamps} total={meta.activities.length} onOpen={() => (allDone ? openActivity('party') : void say(L.partyLocked))} ready={allDone} order={meta.activities.map((a) => a.id)} />
      </div>
      {intro && (
        <StoryBeat
          lines={L.intro}
          friend={<Pip height="100%" />}
          scene={<OperaScene life={false} />}
          onDone={() => {
            introSeen = true
            setIntro(false)
          }}
        />
      )}
    </div>
  )
}

/** The Opera House party fills up with a new friend for every stamp she earns. */
function PartyPanel({ stamps, total, ready, onOpen, order }: { stamps: string[]; total: number; ready: boolean; onOpen: () => void; order: string[] }) {
  return (
    <motion.button
      aria-label="Party"
      whileTap={{ scale: 0.95 }}
      animate={ready ? { scale: [1, 1.04, 1] } : {}}
      transition={{ repeat: Infinity, duration: 1.2 }}
      onClick={() => {
        sounds.pop()
        onOpen()
      }}
      className={`party-panel${ready ? ' world-glow' : ''}`}
      style={{
        position: 'relative',
        flexShrink: 0,
        borderRadius: 28,
        border: `5px solid ${ready ? 'var(--gold)' : '#fff'}`,
        boxShadow: 'var(--shadow)',
        background: '#DFA9D3',
        overflow: 'hidden',
        containerType: 'size',
        padding: 0,
      }}
    >
      <OperaScene life={false} />
      <div style={{ position: 'absolute', top: 8, left: 8, right: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
          {order.map((id) => (
            <svg key={id} viewBox="-12 -12 24 24" aria-hidden style={{ width: 'clamp(18px, 3vmin, 28px)', height: 'clamp(18px, 3vmin, 28px)' }}>
              <path d="M0 -10L2.900 -3.600L9.800 -3L4.600 1.600L6.100 8.400L0 4.900L-6.100 8.400L-4.600 1.600L-9.800 -3L-2.900 -3.600Z" fill={stamps.includes(id) ? '#FFC83D' : '#fff'} stroke={stamps.includes(id) ? '#FFC83D' : '#fff'} strokeWidth="3" strokeLinejoin="round" opacity={stamps.includes(id) ? 1 : 0.55} />
            </svg>
          ))}
        </div>
        <div style={{ background: ready ? 'var(--hotpink)' : 'rgba(255,255,255,0.9)', color: ready ? '#fff' : 'var(--ink)', borderRadius: 999, padding: '4px 16px', fontWeight: 700, fontSize: 'clamp(18px, 3vmin, 28px)', boxShadow: 'var(--shadow)' }}>
          {ready ? 'Party!' : `${stamps.length}/${total}`}
        </div>
      </div>
      {/* Feet on the promenade: the picture is anchored to the bottom, and the tiles are its bottom ~15%. If the friends
          need a second row, it stands just behind the first (overlapping, not floating up by the railing). */}
      <div style={{ ['--h' as string]: 'min(90px, 26cqh, 21cqw)', position: 'absolute', left: 4, right: 4, bottom: 'max(6cqh, 4cqw)', display: 'flex', flexWrap: 'wrap-reverse', justifyContent: 'center', alignItems: 'flex-end', columnGap: 2 }}>
        {[{ id: 'pip', img: art.pip, scale: 1.2 }, ...order.filter((id) => stamps.includes(id)).map((id) => ({ id, img: GUESTS[id].img, scale: 1 }))].map((f, i) => (
          <motion.img
            key={f.id}
            src={f.img}
            alt=""
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            style={{ height: `calc(var(--h) * ${f.scale})`, marginTop: 'calc(var(--h) * -0.6)', position: 'relative', zIndex: 10 - i, transformOrigin: '50% 100%' }}
          />
        ))}
      </div>
    </motion.button>
  )
}
