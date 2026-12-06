// Egypt: "Miu's Pyramid Light Show". Six spots on the map in any order; each gives a stamp and a friend for the show.
// Once every stamp is collected, the night-time light show at the pyramids of Giza is the finale.
import { motion } from 'motion/react'
import { createElement, useEffect, useState, type ComponentType, type ReactNode, type Ref } from 'react'
import { Buddy, firstTime, say, sounds, type Line, type PuppetHandle } from '../../../sdk'
import { FitBox } from '../../kit/Chrome'
import { MapPin, PinPicture } from '../../kit/MapPin'
import { useStampFlow, type ActivityProps } from '../../kit/stampFlow'
import { StoryBeat } from '../../kit/StoryBeat'
import type { PlaceProps } from '../../types'
import { LightShow } from './activities/LightShow'
import { Market } from './activities/market/Market'
import { Nile } from './activities/nile/Nile'
import { Passage } from './activities/passage/Passage'
import { Pyramid } from './activities/pyramid/Pyramid'
import { Scribe } from './activities/scribe/Scribe'
import { Sphinx } from './activities/Sphinx'
import pinMarket from '../../shelf/icons/egypt/market.svg'
import pinNile from '../../shelf/icons/egypt/nile.svg'
import pinPassage from '../../shelf/icons/egypt/passage.svg'
import pinPyramid from '../../shelf/icons/egypt/pyramid.svg'
import pinScribe from '../../shelf/icons/egypt/scribe.svg'
import pinSphinx from '../../shelf/icons/egypt/sphinx.svg'
import { art } from './art'
import { EgyptMap, MAP_RATIO } from './EgyptMap'
import { GizaScene } from './GizaScene'
import { L } from './lines'
import { Hippo } from './puppets/Hippo'
import { Ibis } from './puppets/Ibis'
import { Jamal } from './puppets/Jamal'
import { Miu } from './puppets/Miu'
import { Sphinx as SphinxPuppet } from './puppets/Sphinx'
import { Tutu } from './puppets/Tutu'

export type { ActivityProps } from '../../kit/stampFlow'

const ACTIVITIES: Record<string, ComponentType<ActivityProps>> = { pyramid: Pyramid, passage: Passage, sphinx: Sphinx, nile: Nile, scribe: Scribe, market: Market }

export interface Guest {
  img: string
  line: Line
  name: string
  /** The live character at the show (a puppet, or a Buddy for the flat sprites). */
  render: (ref: Ref<PuppetHandle>, height: string) => ReactNode
  /** Width and height of what `render` draws, relative to the height it is given. */
  box: [w: number, h: number]
}
const buddy = (img: string, voice: string) => (ref: Ref<PuppetHandle>, height: string) => createElement(Buddy, { ref, img, voice, height })

/** Each pin's round picture until its stamp is hers: the game's own drawing from the shelf. */
const PIN_IMG: Record<string, string> = { pyramid: pinPyramid, passage: pinPassage, sphinx: pinSphinx, nile: pinNile, scribe: pinScribe, market: pinMarket }

/** Which friend each stamp brings to the light show. */
export const GUESTS: Record<string, Guest> = {
  pyramid: { img: art.jamal, line: L.show.jamal, name: 'Jamal', box: [1.1, 1.1], render: (ref, height) => createElement(Jamal, { ref, height }) },
  passage: { img: art.tutu, line: L.show.tutu, name: 'Tutu', box: [0.75, 1], render: (ref, height) => createElement(Tutu, { ref, height }) },
  sphinx: { img: art.sphinx, line: L.show.sphinx, name: 'The Sphinx', box: [1.5, 1], render: (ref, height) => createElement(SphinxPuppet, { ref, height }) },
  nile: { img: art.hippo, line: L.show.hippo, name: 'Hippo', box: [0.82, 0.9], render: (ref, height) => createElement(Hippo, { ref, height }) },
  scribe: { img: art.ibis, line: L.show.ibis, name: 'Ibis', box: [0.9, 1], render: (ref, height) => createElement(Ibis, { ref, height }) },
  market: { img: art.fennec, line: L.show.fennec, name: 'Fennec', box: [0.85, 0.8], render: buddy(art.fennec, 'fennec') },
}

export default function Place(props: PlaceProps) {
  const { meta, activity, stamps, setProgress, onWin } = props
  const stamp = useStampFlow(props)

  if (activity === 'party') {
    const ready = meta.activities.every((a) => stamps.includes(a.id))
    if (!ready) return <Hub {...props} />
    return <LightShow guests={meta.activities.map((a) => GUESTS[a.id])} setProgress={setProgress} onDone={onWin} />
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

// Miu introduces herself once per visit to the app, not every time she comes back to the map.
let introSeen = false

function Hub({ meta, stamps, openActivity }: PlaceProps) {
  const [intro, setIntro] = useState(stamps.length === 0 && !introSeen)
  const allDone = meta.activities.every((a) => stamps.includes(a.id))

  useEffect(() => {
    // Only when something is new (her first look, a new stamp, the party): coming back with nothing new is quiet.
    if (intro || !firstTime(`egypt:hub:${allDone ? 'party' : stamps.length}`)) return
    void say(allDone ? L.hubParty : stamps.length === 0 ? L.hubFirst : L.hubNext)
  }, [intro, allDone, stamps.length])

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#86d0fb', padding: 'var(--top-clear) 12px calc(var(--safe-bottom) + 12px)', display: 'flex' }}>
      <div className="world-split" style={{ flex: 1, minHeight: 0, gap: 'min(14px, 2vh)', alignItems: 'center' }}>
        <FitBox ratio={MAP_RATIO}>
          <EgyptMap />
          {/* The six places: the game's picture in a gold ring that pulses until its stamp is hers, then the friend it brought. */}
          {meta.activities.map((a, i) => {
            const done = stamps.includes(a.id)
            return (
              <MapPin key={a.id} label={a.name} x={a.pos.x} y={a.pos.y} index={i} done={done} onTap={() => openActivity(a.id)}>
                {done ? <PinPicture src={a.sticker.img} /> : <PinPicture src={PIN_IMG[a.id]} fill />}
              </MapPin>
            )
          })}
        </FitBox>
        <ShowPanel stamps={stamps} total={meta.activities.length} onOpen={() => (allDone ? openActivity('party') : void say(L.partyLocked))} ready={allDone} order={meta.activities.map((a) => a.id)} />
      </div>
      {intro && (
        <StoryBeat
          lines={L.intro}
          friend={<Miu height="100%" />}
          scene={<GizaScene />}
          onDone={() => {
            introSeen = true
            setIntro(false)
          }}
        />
      )}
    </div>
  )
}

/** The pyramids at night: a new friend joins the light show for every stamp she earns. */
function ShowPanel({ stamps, total, ready, onOpen, order }: { stamps: string[]; total: number; ready: boolean; onOpen: () => void; order: string[] }) {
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
        background: `url(${art.bgGizaNight}) 30% 60% / cover`,
        overflow: 'hidden',
        containerType: 'size',
        padding: 0,
      }}
    >
      <div style={{ position: 'absolute', top: 8, left: 8, right: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 4 }}>
          {order.map((id) => (
            <span key={id} style={{ fontSize: 'clamp(18px, 3vmin, 28px)', filter: stamps.includes(id) ? 'none' : 'grayscale(1) opacity(0.4)' }}>
              ⭐
            </span>
          ))}
        </div>
        <div style={{ background: ready ? 'var(--hotpink)' : 'rgba(255,255,255,0.9)', color: ready ? '#fff' : 'var(--ink)', borderRadius: 999, padding: '4px 16px', fontWeight: 700, fontSize: 'clamp(18px, 3vmin, 28px)', boxShadow: 'var(--shadow)' }}>
          {ready ? '✨ Light show!' : `✨ ${stamps.length}/${total}`}
        </div>
      </div>
      {/* Friends on the sand in front of the pyramids. */}
      <div style={{ ['--h' as string]: 'min(90px, 26cqh, 21cqw)', position: 'absolute', left: 4, right: 4, bottom: 'max(5cqh, 3cqw)', display: 'flex', flexWrap: 'wrap-reverse', justifyContent: 'center', alignItems: 'flex-end', columnGap: 2 }}>
        {[{ id: 'miu', img: art.miu, scale: 1 }, ...order.filter((id) => stamps.includes(id)).map((id) => ({ id, img: GUESTS[id].img, scale: 1 }))].map((f, i) => (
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
