import { useRef, useState, type PointerEvent } from 'react'
import { motion } from 'motion/react'
import type { WebGLRenderer } from 'three'
import { HudGlyph, useSaved } from '../../../../../../sdk'
import { Anchors } from '../../../../../engine3d/Anchors'
import { View3D, type RenderMode } from '../../../../../engine3d/View3D'
import { useTopLeft } from '../../../../../kit/topLeft'
import { HudButton } from '../../../../../kit/Hud'
import cover from '../../../../../shelf/covers/thailand/cove.webp'
import { updateStickyParam, useSections } from '../../../../../kit/sections'
import { TripGuide, type TripGuideHandle } from '../../../trip/legs/Guide'
import { BARE, LOOK_KEY, formatLook, type Style } from '../../../characters/style'
import { L } from '../../../lines'
import HUB_SECTIONS from '../sections'
import type { CovePage } from './list'
import { COVE_KEY, EMPTY, WALLS, readStart } from './state'
import { ANCHORS } from './targets'
import { CoveWorld, type View } from './world'
import { BellPicture, CoveTrips, Footprints, PictureMap } from './PictureMap'

// A second finger on the bell or footprints gets pointer events but no click
// while her first finger is steering. Keep ordinary taps and keyboard clicks.
function ridingControl(press: () => void) {
  return {
    onClick: press,
    onPointerDown(e: PointerEvent<HTMLButtonElement>) {
      if (e.pointerType !== 'touch' || e.isPrimary) return
      e.preventDefault()
      press()
    },
  }
}

export default function Cove({ start }: { start: CovePage }) {
  const { param, enter } = useSections(HUB_SECTIONS)
  const [save, remember] = useSaved(COVE_KEY, EMPTY)
  const [, saveLook] = useSaved<Style>(LOOK_KEY, BARE)
  const world = useRef<CoveWorld | null>(null)
  const guide = useRef<TripGuideHandle>(null)
  const hint = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [key, setKey] = useState(0)
  const [initial] = useState(() => readStart(start, param, save))
  const [view, setView] = useState<View>()
  const map = view?.section === 'cove-map', taxi = view?.section === 'cove-taxi'
  const close = view?.at && view.at !== 'swim'
  const inside = view && view.set !== 'outside'
  const riding = view?.riding && !map && !taxi
  const label = riding ? 'Get off the bike' : map ? 'Close map' : taxi ? 'Finish ride' : close ? 'Back to playing' : 'Go outside'
  useTopLeft(riding || map || taxi || close || inside ? {
    icon: <HudGlyph icon="back" size="58%" style={{ color: 'var(--lavender-dark)' }} />,
    label: view?.set === 'roof' && !close && !map && !taxi ? 'Walk downstairs' : label, onBack: () => world.current?.back(),
  } : null)

  const make = (renderer: WebGLRenderer) => {
    const game = new CoveWorld(renderer, view ?? initial, {
      section() {}, done() {},
      say: line => guide.current?.speak(line),
      save: remember,
      look(style) {
        saveLook(style)
        updateStickyParam('look', formatLook(style))
      },
      view(state) {
        setView(state)
        const { section, saved, pin, near, at } = state
        enter(section, {
          near: mapSection(section) || section === 'cove-lane' || section === 'cove-bike' ? near : '',
          pin, from: state.from, at: mapSection(section) ? '' : at,
          bag: saved.bag, walls: saved.walls === WALLS ? '' : saved.walls,
          cycle: saved.cycle ?? '', garden: saved.garden ?? '', dusk: (section === 'cove-roof' || state.from === 'roof') && state.dusk ? '1' : '',
          brush: saved.brush ? String(saved.brush) : '',
        })
      },
    })
    game.setHintElement(hint.current)
    return game
  }

  return (
    <div className="cove-play" style={{ position: 'absolute', inset: 0, background: '#93E6EF', overflow: 'clip' }}>
      {/* View3D reveals the opaque canvas only after its first real frame. Keep her shelf picture in view until then. */}
      <img src={cover} alt="" draggable={false} style={{
        position: 'absolute', inset: 0, margin: 'auto', width: 'min(44vmin, 280px)',
        borderRadius: '20%', filter: 'drop-shadow(0 8px 12px #21798640)', pointerEvents: 'none',
      }} />
      <View3D key={key} name="Pink Shell Cove" qaKey="__thaiCoveQA" make={make} worldRef={world} onMode={setMode}
        anchors={(input, els) => (
          <>
            <Anchors list={ANCHORS} els={els} {...input} />
            <div ref={hint} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'none', pointerEvents: 'none', zIndex: 20000 }}>
              <motion.div animate={{ y: [0, 13, 0] }} transition={{ repeat: Infinity, duration: 1.1 }}
                style={{ fontSize: 'clamp(46px, 7vw, 68px)', translate: '-30% -10%', filter: 'drop-shadow(0 4px 6px rgba(43,35,48,.32))' }}>👆</motion.div>
            </div>
          </>
        )} />
      {view?.at === 'binoculars' && <div className="cove-lenses" aria-hidden />}
      {mode === 'lost' ? (
        <HudButton role="again" icon="again" label="Wake up the cove" slot="bottom-center" onClick={() => {
          setMode('webgl')
          setKey(n => n + 1)
        }} />
      ) : map ? (
        <PictureMap riding={view.riding} here={view.near} pin={view.pin} choose={stop => world.current?.choose(stop)}
          bicycle={() => world.current?.findBike()} go={ride => world.current?.travel(ride)} />
      ) : taxi ? (
        <HudButton role="skip" icon="skip" slot="bottom-right" label="Skip ride" onClick={() => world.current?.skip()} />
      ) : close ? (
        <HudButton role="done" icon="check" slot="bottom-right" label="Done" onClick={() => world.current?.back()} />
      ) : (
        <HudButton role="open" size="sm" slot="top-right" label="Open map" onClick={() => world.current?.openMap()}>
          <CoveTrips />
        </HudButton>
      )}
      {riding && <div className="cove-bike-controls">
        <HudButton role="done" label="Hop off" {...ridingControl(() => world.current?.dismount())}><Footprints/></HudButton>
        <HudButton role="open" label="Ring the bicycle bell" pop={false} {...ridingControl(() => world.current?.ring())}><BellPicture/></HudButton>
      </div>}
      <TripGuide ref={guide} idle={L.cove.hello} highCaption={!!close}
        speakerName={taxi ? undefined : view?.set === 'shop' ? 'Shopkeeper' : view?.set === 'bikes' ? 'Bike mechanic' : undefined} corner={riding ? { width: 'calc(2.4 * var(--target))', height: 'var(--target)' } : map
        ? { width: 'calc(2.4 * var(--target) + 14vw)', height: 'calc(1.25 * var(--target) + 18px)' }
        : { width: 'var(--target)', height: 'var(--target)' }} />
    </div>
  )
}

const mapSection = (section: CovePage) => section === 'cove-map' || section === 'cove-taxi'
