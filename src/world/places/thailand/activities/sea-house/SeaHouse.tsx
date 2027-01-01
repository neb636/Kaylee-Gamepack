// The sea house on screen: the 3D world (home.ts) with its tap targets, the paintbrush (decorate), the way out of a
// close-up (top left goes back to the porch, never off the map), the 👆 after a while with nothing touched, and the dark
// of a nap. The house is saved on the iPad as she goes; a pretend house from a link isn't.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { WebGLRenderer } from 'three'
import { burst, HUD_ICONS, useSaved } from '../../../../../sdk'
import { onDevice } from '../../../../../sdk/device'
import { Anchors } from '../../../../engine3d/Anchors'
import { View3D, type RenderMode } from '../../../../engine3d/View3D'
import { HudButton } from '../../../../kit/Hud'
import { updateStickyParam, useSections } from '../../../../kit/sections'
import { useTopLeft } from '../../../../kit/topLeft'
import { BARE, formatLook, LOOK_KEY, type Style } from '../../characters/style'
import { L } from '../../lines'
import { TripGuide, type TripGuideHandle } from '../../trip/legs/Guide'
import { cleanDoor, DOOR_KEY, type DoorPhoto } from '../hub/wardrobe/door'
import type { DrawerId } from '../hub/wardrobe/furniture'
import { pretendFishing } from './fishing'
import { pretendGarden } from './garden'
import { HOME_ANCHORS, NEW_HOME, SeaHome, type HomeSave, type HomeStart, type Mode } from './home'
import { PAINTS } from './kit'
import { JOBS, moveOut, type ItemId, type Job } from './layout'
import { PAINT_NAMES } from './names'
import DEF, { type StartId } from './sections'

const isJob = (id: string): id is Job => (JOBS as readonly string[]).includes(id)
/** What a section needs mended when its link doesn't say. */
const needs = (id: StartId | null): Job[] => (id === null || id === 'arrive' || isJob(id) ? [] : [...JOBS])
const readFixed = (q: string, id: StartId | null): Job[] => (q === 'all' ? [...JOBS] : q === 'none' ? [] : q ? q.split(',').filter(isJob) : needs(id))
const same = (a: Job[], b: Job[]) => a.length === b.length && a.every((j) => b.includes(j))

/** Her house as it was saved. One from before the room grew: its furniture moves out to the new walls with it. */
function movedIn(saved: HomeSave): HomeSave {
  if (saved.room === 2) return { ...NEW_HOME, ...saved }
  const items = Object.fromEntries(Object.entries(saved.items ?? {}).map(([id, [x, z, look]]) => [id, [...moveOut(id as ItemId, x, z), look]]))
  return { ...NEW_HOME, ...saved, items, room: 2 }
}

export function SeaHouse({ onDone }: { onDone(): void }) {
  const [saved, setSaved] = useSaved<HomeSave>('thailand:sea-house', NEW_HOME)
  const { start, param, enter } = useSections(DEF)
  // Hers, unless a link asks for a house in another state: then a pretend one.
  const [open] = useState(() => {
    const mine = movedIn(saved)
    // A link to a job has that job still to do, whatever its list says. (Only painting is done over and over.)
    const fixed = readFixed(param('fixed'), start).filter((j) => j === 'paint' || j !== start)
    const color = PAINTS[PAINT_NAMES.indexOf(param('color') as (typeof PAINT_NAMES)[number])] ?? PAINTS[0]
    const grown = param('garden')
    const fish = param('fish')
    const pretend = start !== null && !(!grown && !fish && param('fixed') !== '' && same(fixed, mine.fixed) && color === mine.color)
    const save: HomeSave = pretend ? { ...NEW_HOME, fixed, color, party: start !== 'lights' && start !== 'party' && !isJob(start) && start !== 'arrive' && fixed.length === JOBS.length, garden: pretendGarden(grown), fishing: pretendFishing(fish) } : mine
    const at = param('at') as HomeStart['at'] | ''
    const mode: Mode = !start || start === 'arrive' || start === 'home' || start === 'swim' ? 'roam' : start
    const fresh = start === null && mine.fixed.length === 0 && !mine.party
    const from: HomeStart = { save, mode, at: at || (start === 'swim' ? 'sea' : start === 'home' ? 'home' : start === 'arrive' || fresh ? 'jetty' : 'porch'), intro: start === 'arrive' || fresh, big: fish === 'big' }
    return { from, pretend }
  })
  const state = useRef<HomeSave>(open.from.save)
  const [mode, setMode] = useState<Mode>(open.from.mode)
  // Her wardrobe: her look and the pictures on its door are the same ones as at Agong's house (hub/Hub.tsx).
  const [, saveLook] = useSaved<Style>(LOOK_KEY, BARE)
  const [savedDoor, saveDoor] = useSaved<DoorPhoto[]>(DOOR_KEY, [])
  const door = useRef<DoorPhoto[] | null>(null)
  door.current ??= cleanDoor(savedDoor)
  const [drawer, setDrawer] = useState<DrawerId | null>(() => (start === 'wardrobe' && param('drawer') ? (param('drawer') as DrawerId) : null))
  const pulled = useRef(drawer)
  const [gl, setGl] = useState<RenderMode>('webgl')
  const [key, setKey] = useState(0)
  const [dark, setDark] = useState(false)
  const world = useRef<SeaHome | null>(null)
  const guide = useRef<TripGuideHandle>(null)
  const hint = useRef<HTMLDivElement>(null)

  const link = (m: Mode, first = false) => {
    const s = state.current
    const id: StartId = m === 'roam' ? (first && start === 'swim' ? 'swim' : s.fixed.length || s.party ? 'home' : 'arrive') : m
    enter(id, { fixed: s.fixed.length === 0 ? 'none' : s.fixed.length === JOBS.length ? 'all' : s.fixed.join(','), color: PAINT_NAMES[Math.max(0, (PAINTS as readonly string[]).indexOf(s.color))], ...(first && { at: open.from.at }), ...(id === 'wardrobe' && pulled.current && { drawer: pulled.current }), ...(first && id === 'garden' && { garden: param('garden') }), ...(first && id === 'fishing' && { fish: param('fish') }) })
  }
  useEffect(() => link(mode, true), [])

  const make = (renderer: WebGLRenderer) => {
    // (Rebuilt after the iPad took the screen away: the house as it is now, and she's on the porch.)
    const from: HomeStart = key ? { save: state.current, mode: 'roam', at: 'porch', intro: false, door: door.current ?? [] } : { ...open.from, door: door.current ?? [], drawer: pulled.current }
    let w: SeaHome | undefined
    w = new SeaHome(
      renderer,
      {
        say: (l, mute?: boolean) => guide.current?.speak(l, mute),
        section: () => {},
        done: () => {},
        save: (patch) => {
          state.current = { ...state.current, ...patch }
          if (!open.pretend) setSaved(state.current)
          // (The link says what color the house is: a reload in the middle of painting is still her own house.)
          if (patch.color) link('paint')
        },
        mode: (m) => {
          setMode(m)
          link(m)
        },
        look: (s) => {
          saveLook(s)
          updateStickyParam('look', formatLook(s))
        },
        photos: (l) => {
          door.current = l
          saveDoor(l)
        },
        drawer: (d) => {
          pulled.current = d
          setDrawer(d)
          if (w?.mode === 'wardrobe') link('wardrobe')
        },
        sleep: setDark,
        over: () => {
          burst()
          onDone()
          w?.go('roam')
        },
      },
      from,
    )
    w.setHintElement(hint.current)
    return w
  }
  const close = mode !== 'roam' && mode !== 'party'
  useTopLeft(close ? { icon: HUD_ICONS.home, label: 'Back to the house', onBack: () => world.current?.go('roam') } : null)

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#CFEFF4', overflow: 'clip' }}>
      <View3D
        key={key}
        name="The sea house"
        qaKey="__thaiSeaHouseQA"
        worldRef={world}
        onMode={setGl}
        make={make}
        anchors={(input, els) => (
          <>
            <Anchors list={HOME_ANCHORS} els={els} {...input} />
            <div ref={hint} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'none', pointerEvents: 'none', zIndex: 24 }}>
              <motion.div animate={{ y: [0, 14, 0], scale: [1, 0.9, 1] }} transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }} style={{ fontSize: 'clamp(48px, 7vw, 72px)', translate: '-30% -10%', filter: 'drop-shadow(0 4px 6px rgba(43,35,48,.35))' }}>
                👆
              </motion.div>
            </div>
          </>
        )}
      />
      {gl === 'lost' && (
        <button
          onClick={() => {
            setGl('webgl')
            setMode('roam')
            setDark(false)
            setKey((k) => k + 1)
          }}
          style={{ position: 'absolute', inset: 0, background: 'rgba(223,244,250,.88)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)', zIndex: 70 }}
        >
          {onDevice('🏠 Tap to wake the house', '🏠 Click to wake the house')}
        </button>
      )}
      <AnimatePresence>
        {gl === 'webgl' && mode === 'roam' && !dark && <HudButton key="brush" role="open" size="sm" slot="top-right" icon="brush" label="Decorate" onClick={() => world.current?.go('decorate')} />}
        {gl === 'webgl' && close && !isJob(mode) && mode !== 'lights' && <HudButton key="done" role="done" slot="bottom-right" icon="check" label="Done" onClick={() => world.current?.go('roam')} />}
      </AnimatePresence>
      {/* A nap: the room goes dark, with a moon and a few stars, and it's morning again. */}
      <AnimatePresence>
        {dark && (
          <motion.div key="night" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} style={{ position: 'absolute', inset: 0, zIndex: 60, background: 'radial-gradient(circle at 70% 25%, #6C6AA8 0, #35305F 45%, #221D44 100%)', display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
            <motion.svg viewBox="0 0 200 120" width="min(70vw, 560px)" aria-hidden initial={{ y: 60 }} animate={{ y: -20 }} transition={{ duration: 3.2 }}>
              <path d="M118 22a40 40 0 1 0 28 62 34 34 0 1 1-28-62Z" fill="#FFF1B8" />
              {[[30, 30], [58, 70], [172, 26], [40, 100], [180, 92], [84, 16]].map(([x, y], i) => (
                <motion.circle key={i} cx={x} cy={y} r={3} fill="#fff" animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 1.4, delay: i * 0.2 }} />
              ))}
            </motion.svg>
          </motion.div>
        )}
      </AnimatePresence>
      {gl === 'webgl' && <TripGuide ref={guide} again={mode !== 'wardrobe' ? undefined : drawer === 'paint' ? L.wardrobe.paint : drawer ? L.wardrobe.drawer : L.wardrobe.open} corner={close ? { width: '130px', height: '120px' } : undefined} />}
    </div>
  )
}
