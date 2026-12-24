// The beach house on screen: the 3D house (world.ts) with its tap targets, Sparkle in the corner, a "done" button while
// she's using something, and what the house remembers saved on her iPad (save.ts). A link with a state in it (sections.ts)
// plays a pretend house and saves nothing.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { WebGLRenderer } from 'three'
import { go } from '../../../../../router'
import { onDevice, useSaved, type Line } from '../../../../../sdk'
import { Anchors, type AnchorInfo } from '../../../../engine3d/Anchors'
import { View3D, type RenderMode } from '../../../../engine3d/View3D'
import { homeBack } from '../../../../HomeIcons'
import { HudButton } from '../../../../kit/Hud'
import { updateStickyParam, useSections } from '../../../../kit/sections'
import { useTopLeft } from '../../../../kit/topLeft'
import { cleanDoor, DOOR_KEY, type DoorPhoto } from '../../../thailand/activities/hub/wardrobe/door'
import type { DrawerId } from '../../../thailand/activities/hub/wardrobe/furniture'
import { BARE, formatLook, LOOK_KEY, type Style } from '../../../thailand/characters/style'
import { TripGuide, type TripGuideHandle } from '../../../thailand/trip/legs/Guide'
import { L } from '../../lines'
import { FIX_IDS } from './layout'
import { cleanSave, FRESH, SAVE_KEY, type HouseSave } from './save'
import SECTIONS from './sections'
import { BeachHouse } from './world'

const TIMES = { morning: 0, noon: 1, golden: 2, night: 3 } as const
const STATE = ['day', 'fixed', 'paint', 'noodle', 'parcels'] as const

/** She has heard the welcome on this visit to the app. */
let welcomed = false

export function House({ stamped, onDone }: { stamped: boolean; onDone: () => void }) {
  const { start, param, enter } = useSections(SECTIONS)
  const [section] = useState(start ?? 'house')
  // A link with a state: a pretend house, never saved.
  const [pretend] = useState(() => {
    if (![...STATE, 'time' as const].some((k) => param(k))) return null
    const fixed = param('fixed')
    const paint = param('paint') === 'demo' ? 'demo' : ''
    const eggs = Math.max(0, Number(param('noodle')) || 0)
    return { ...structuredClone(FRESH), day: Math.max(1, Number(param('day')) || 1), parcels: Math.max(0, Number(param('parcels')) || 0), eggs, fixed: fixed === 'all' ? [...FIX_IDS] : FIX_IDS.filter((f) => fixed.split(',').includes(f)), paint: { room: paint, bed: paint, front: paint } } satisfies HouseSave
  })
  const [stored, setStored] = useSaved<unknown>(SAVE_KEY, null)
  const live = useRef<HouseSave>(null)
  live.current ??= pretend ?? cleanSave(stored)
  const [, saveLook] = useSaved<Style>(LOOK_KEY, BARE)
  const [savedDoor, saveDoor] = useSaved<DoorPhoto[]>(DOOR_KEY, [])
  const door = useRef(cleanDoor(savedDoor))
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [engine, setEngine] = useState(0)
  const [using, setUsing] = useState<string | null>(null)
  const [asleep, setAsleep] = useState(false)
  const [list, setList] = useState<AnchorInfo[]>([])
  const world = useRef<BeachHouse | null>(null)
  const hint = useRef<HTMLDivElement>(null)
  const guide = useRef<TripGuideHandle>(null)

  // The state a link brought stays in the address bar, so a reload plays the same house.
  const state = () => Object.fromEntries([...STATE, 'time'].map((k) => [k, param(k as (typeof STATE)[number])]).filter(([, v]) => v))
  const speak = (l: Line) => guide.current?.speak(l)

  useEffect(() => {
    enter(section, { ...state(), ...(param('which') ? { which: param('which') } : {}), ...(param('drawer') ? { drawer: param('drawer') } : {}) })
    if (section !== 'house' || welcomed) return
    welcomed = true
    speak(L.house.welcome)
  }, [])

  // One way back: out of the thing she's using first, then home (this island has no map yet). Asleep, nothing wakes her.
  useTopLeft(
    using && !asleep
      ? { icon: '🏖️', label: 'Back to the beach house', onBack: () => world.current?.use(null) }
      : { ...homeBack, label: 'Back to the games', onBack: () => go.world() },
  )

  const cb = useRef({ onDone })
  cb.current = { onDone }
  const make = (renderer: WebGLRenderer) => {
    const w = new BeachHouse(
      renderer,
      {
        saved: live.current!,
        stamped,
        real: !pretend,
        at: section,
        which: param('which') || undefined,
        time: param('time') ? TIMES[param('time') as keyof typeof TIMES] : undefined,
        closet: {
          door: door.current,
          drawer: (param('drawer') || null) as DrawerId | null,
          onLook: (s) => {
            saveLook(s)
            updateStickyParam('look', formatLook(s))
          },
          onPhotos: (l) => {
            door.current = l
            saveDoor(l)
          },
          // (As she opens it, `section` writes the drawer too: this is for the ones she pulls after that.)
          onDrawer: (drawer) => {
            if (world.current?.using === 'wardrobe') enter('wardrobe', { ...state(), ...(drawer ? { drawer } : {}) })
          },
        },
      },
      {
        say: speak,
        section: (id, link) => enter(id as typeof section, { ...state(), ...link }),
        done: () => {},
        using: setUsing,
        keep: (s) => {
          live.current = s
          if (!pretend) setStored(s)
        },
        // (A pretend house gives no real stamp.)
        slept: () => {
          if (!pretend) cb.current.onDone()
        },
        asleep: setAsleep,
      },
    )
    w.setHintElement(hint.current)
    setList(w.anchorList)
    setUsing(w.using)
    // (The picture may have been lost in the middle of her night.)
    setAsleep(false)
    return w
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#BFE9F5', overflow: 'clip' }}>
      <View3D
        key={engine}
        name="Beach house"
        qaKey="__keysHouseQA"
        worldRef={world}
        onMode={setMode}
        make={make}
        anchors={(input, els) => (
          <>
            <Anchors list={list} els={els} {...input} />
            <div ref={hint} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'none', pointerEvents: 'none', zIndex: 20000 }}>
              <motion.div animate={{ y: [0, 14, 0], scale: [1, 0.9, 1] }} transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }} style={{ fontSize: 'clamp(48px, 7vw, 72px)', translate: '-30% -10%', filter: 'drop-shadow(0 4px 6px rgba(43,35,48,.35))' }}>
                👆
              </motion.div>
            </div>
          </>
        )}
      />
      {mode === 'lost' && (
        <button
          onClick={() => {
            setMode('webgl')
            setEngine((n) => n + 1)
          }}
          style={{ position: 'absolute', inset: 0, background: 'rgba(191,233,245,.85)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)', zIndex: 70 }}
        >
          🏖️ {onDevice('Tap to wake the beach house', 'Click to wake the beach house')}
        </button>
      )}
      <AnimatePresence>
        {using && !asleep && mode !== 'lost' && <HudButton key="done" role="done" icon="check" slot="bottom-right" label="All done" onClick={() => world.current?.use(null)} />}
      </AnimatePresence>
      <TripGuide ref={guide} hidden={mode === 'lost'} idle={L.house.welcome} corner={using ? { width: 'var(--btn)', height: 'var(--btn)' } : undefined} />
    </div>
  )
}
