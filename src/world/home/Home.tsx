// The home screen: what the app opens on. One bright card per game, its friend breaking out of the top. The banners stand on
// a stage that turns to the color of the one she's on, and each kind of play below is its own band of color.
// Wide banners first (where she left off, what she plays most, something new: picks.ts), then the countries (each a
// wide tile of its own map), then a row of games per kind of play. She picks by picture, and one tap plays: the card grows to fill the screen while Sparkle says its name and the
// game loads. No page in between, no map to cross (issues #858 and #864: she
// opened the app, crossed a splash and two maps, and was 40 seconds in before she played).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import posthog, { isPostHogEnabled } from '../../posthog'
import { worldLink } from '../../router'
import { burst, HUD_ICONS, pick, say, sounds, SparklePuppet, useElementSize, useTimers, type PuppetHandle, type SparkleAction } from '../../sdk'
import { HalloweenArt } from '../../shell/seasonal/Halloween'
import { HiKaylee } from '../../shell/Sky'
import { TesterBadge } from '../../shell/TesterBadge'
import { allGames, kindOf, kindRows, mapShot, nameLine, SURPRISE_ART, type Game, type KindId } from '../cards'
import { Flag, type FlagId } from '../kit/Flag'
import { WORLD_LINES } from '../lines'
import { findPlace, useListed, type PlaceEntry } from '../registry'
import { stageOf, toneOf } from '../shelf/tones'
import { usePassport } from '../stamps'
import { leaveHome } from './from-home'
import { bandOf, KindIcon } from './KindIcon'
import { motifOf } from './motifs'
import { pickCovers, type Cover } from './picks'
import { cameFrom, readPlays } from './plays'

const L = WORLD_LINES.shelf
const TRICKS: SparkleAction[] = ['hop', 'dance', 'wiggle', 'cheer', 'wave']

/** The growing card waits this long for its picture (ms). */
const PICTURE_AT_MOST = 300
/** The card grows for at least this long, and waits for its name no longer than this (ms). */
const GROW = 620
const NAME_AT_MOST = 1500

/** The banners at the top: enough to flick through, few enough that each one means something. */
const BANNERS = 6

/** The order of "Visit a country". A country not named here comes after these. */
const COUNTRY_ORDER = ['thailand', 'canada', 'china', 'italy', 'egypt', 'peru', 'australia']
const rank = ({ meta }: PlaceEntry) => (COUNTRY_ORDER.indexOf(meta.id) + 1 || COUNTRY_ORDER.length + 1)

/** A card on its way to filling the screen. */
interface Opening {
  hash: string
  place: string
  name: string
  /** The card that grows (a game's key, or `places/<id>`) and its picture. */
  card: CardArt
  /** Where the card was, to grow from. */
  from: DOMRect
}

export function Home({ halloween }: { halloween: boolean }) {
  const passport = usePassport()
  const listed = useListed()
  const games = useMemo(() => allGames(listed), [listed])
  const rows = useMemo(() => kindRows(games), [games])
  const countries = useMemo(() => [...listed].sort((a, b) => rank(a) - rank(b)), [listed])
  const stamped = (g: Game) => !g.section && (passport.stamps[g.place] ?? []).includes(g.activity)
  // Picked once per visit home, so nothing moves under her finger.
  const [opened] = useState(() => ({ plays: readPlays(), now: Date.now() }))
  const { covers, again } = useMemo(() => pickCovers({ games, stamped, count: BANNERS, ...opened }), [games, passport, opened])

  // A row starts with what isn't already on a banner right above it.
  const onCover = new Set(covers.map((c) => c.game.key))
  const freshFirst = (list: Game[]) => [...list.filter((g) => !onCover.has(g.key)), ...list.filter((g) => onCover.has(g.key))]

  const [turned, setTurned] = useState(0)
  const onStage = Math.min(turned, covers.length - 1)

  const timers = useTimers()
  const [opening, setOpening] = useState<Opening | null>(null)
  const gone = useRef(false)
  const leave = (o: Opening) => {
    if (gone.current) return
    gone.current = true
    leaveHome(o.place)
    location.hash = o.hash
  }

  const open = (o: Omit<Opening, 'from'>, line: string | undefined, el: Element) => {
    if (opening) return
    sounds.whoosh()
    const next = { ...o, from: el.getBoundingClientRect() }
    setOpening(next)
    // The country's code loads while the card grows.
    void findPlace(o.place)
      ?.load()
      .catch(() => {})
    const grown = new Promise<void>((done) => void timers.later(done, GROW))
    const named = Promise.race([line ? say(line) : undefined, new Promise<void>((done) => void timers.later(done, NAME_AT_MOST))])
    void Promise.all([grown, named]).then(() => leave(next))
  }

  const play = (game: Game, from: string, el: Element) => {
    if (opening) return
    cameFrom(from)
    if (isPostHogEnabled) posthog.capture('world_shelf_play', { game: game.key, from })
    open({ hash: worldLink(game.place, game.activity, game.section), place: game.place, name: game.name, card: game }, nameLine(game.key), el)
  }

  const visit = ({ meta }: PlaceEntry, el: Element) => open({ hash: `#/world/${meta.id}`, place: meta.id, name: meta.name, card: placeCard(meta) }, (L.places as Record<string, string>)[meta.id], el)

  const tile = (from: string) => (g: Game) => <Tile key={g.key} card={g} name={g.name} stamp={stamped(g)} onTap={(el) => play(g, from, el)} />

  return (
    <div className={`screen decorated world-home${halloween ? ' halloween' : ''}`} style={{ padding: 0, overflow: 'hidden' }}>
      <div className="home-scroll" data-testid="home">
        <div className="home-column">
          {!halloween && <Stage covers={covers} shown={onStage} />}
          <Header halloween={halloween} surprise={<Surprise games={games} onLand={(g, el) => play(g, 'surprise', el)} />} />

          <Strip className="home-covers" name="Games" onTurn={setTurned}>
            {covers.map((c, i) => (
              <Banner key={c.game.key} cover={c} index={i} onTap={(el) => play(c.game, `cover-${c.why}`, el)} />
            ))}
          </Strip>

          {again.length >= 3 && (
            <Row kind="again" title="Play again">
              {again.map(tile('again'))}
            </Row>
          )}
          <Row kind="places" title="Visit a country">
            {countries.map((entry) => {
              const { meta } = entry
              return <MapTile key={meta.id} meta={meta} stamp={meta.activities.length > 0 && (passport.stamps[meta.id]?.length ?? 0) >= meta.activities.length} onTap={(el) => visit(entry, el)} />
            })}
          </Row>
          {rows.map((r) => (
            <Row key={r.id} kind={r.id} title={r.title}>
              {freshFirst(r.games).map(tile(r.id))}
            </Row>
          ))}
        </div>
      </div>

      <div className="home-topfade" style={halloween || !covers[onStage] ? undefined : stageOf(covers[onStage].game.key)} />
      <TesterBadge />
      <AnimatePresence>{opening && <Grow key="open" {...opening} onSkip={() => leave(opening)} />}</AnimatePresence>
    </div>
  )
}

/** Where the stage's lights twinkle: across and down (%), size (px), and when (s). */
const LIGHTS = [
  [7, 47, 20, 0],
  [29, 9, 14, 1.1],
  [46, 30, 22, 2.2],
  [63, 13, 26, 0.6],
  [79, 34, 15, 1.7],
  [94, 52, 24, 2.7],
]

/** Behind the hello and the banners: a sky in the colors of the banner she's on, fading into the next one's as she swipes. */
function Stage({ covers, shown }: { covers: Cover[]; shown: number }) {
  return (
    <div className="home-stage" aria-hidden>
      {covers.map((c, i) => (
        <span key={c.game.key} className="home-stage-sky" style={{ ...stageOf(c.game.key), opacity: i === shown ? 1 : 0 }} />
      ))}
      <span className="home-stage-rings" />
      {LIGHTS.map(([x, y, size, delay]) => (
        <svg key={x} viewBox="0 0 24 24" className="home-stage-light" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${-delay}s` }}>
          <path d="M12 0c1 9 3 11 12 12-9 1-11 3-12 12-1-9-3-11-12-12 9-1 11-3 12-12z" fill="#fff" />
        </svg>
      ))}
    </div>
  )
}

/** Sparkle, the hello, and the present. */
function Header({ halloween, surprise }: { halloween: boolean; surprise: ReactNode }) {
  const sparkle = useRef<PuppetHandle>(null)
  const timers = useTimers()
  useEffect(() => {
    timers.later(() => void sparkle.current?.play('wave'), 600)
  }, [])
  return (
    <header className="home-head">
      <button
        className="home-sparkle"
        aria-label="Sparkle"
        onClick={() => {
          sounds.sparkle()
          void sparkle.current?.play(pick(TRICKS))
          void say(L.hello)
        }}
      >
        <SparklePuppet ref={sparkle} height="100%" />
      </button>
      <HiKaylee fontSize="var(--hello)" style={{ flex: 1, minWidth: 0, color: '#fff', textShadow: '0 2px 14px rgba(60, 20, 110, 0.35)' }} />
      {halloween && (
        <span className="halloween-map-friends" aria-hidden>
          <span>
            <HalloweenArt kind="pumpkin" />
          </span>
        </span>
      )}
      {surprise}
    </header>
  )
}

/** `map`: a wide card filled by its picture (a country's map), not a friend standing on a color. */
type CardArt = Pick<Game, 'key' | 'art' | 'emoji'> & { map?: boolean }

/** A whole country's card: its own map. */
const placeCard = (meta: PlaceEntry['meta']): CardArt => ({ key: `places/${meta.id}`, art: mapShot(meta.id), emoji: '🌍', map: true })

/** A card's color with the friend standing on it, taller than the card. `now`: the banners load before the rows. */
function Card({ card: { key, art, emoji, map }, now, children }: { card: CardArt; now?: boolean; children?: ReactNode }) {
  return (
    <span className={`home-card${map ? ' home-map' : ''}`} style={{ ...toneOf(key), ...(map ? undefined : motifOf(kindOf(key))) }}>
      <span className="home-pop">
        {art ? <img src={art} alt="" draggable={false} decoding="async" {...(now ? { fetchPriority: 'high' as const } : { loading: 'lazy' as const })} /> : <span className="home-emoji">{emoji}</span>}
      </span>
      {children}
    </span>
  )
}

/** A finger rests this long before a card gives under it (ms), as in Apple's apps: a swipe never makes the cards flinch. */
const PRESS_AFTER = 90

/** Whether a card is pressed. A mouse presses at once; a swipe cancels it. */
function usePressed() {
  const timers = useTimers()
  const [pressed, setPressed] = useState(false)
  const timer = useRef<number>(undefined)
  const release = () => {
    timers.cancel(timer.current)
    setPressed(false)
  }
  return {
    pressed,
    press: {
      onPointerDown: (e: PointerEvent) => {
        timers.cancel(timer.current)
        if (e.pointerType === 'mouse') setPressed(true)
        else timer.current = timers.later(() => setPressed(true), PRESS_AFTER)
      },
      onPointerUp: release,
      onPointerCancel: release,
      onPointerLeave: release,
    },
  }
}
const PRESS_SPRING = { type: 'spring', stiffness: 500, damping: 34 } as const

/** One of the wide banners at the top. Something new wears a sparkle; the first one's play button breathes. */
function Banner({ cover: { game, why }, index, onTap }: { cover: Cover; index: number; onTap: (el: Element) => void }) {
  const flag = findPlace(game.place)?.meta.flag
  const { pressed, press } = usePressed()
  return (
    <motion.button
      className="home-cover"
      data-why={why}
      aria-label={game.name}
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0, scale: pressed ? 0.97 : 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 26, delay: Math.min(index, 2) * 0.07, scale: PRESS_SPRING }}
      {...press}
      onClick={(e) => onTap(e.currentTarget)}
    >
      <Card card={game} now={index < 2}>
        <span className="home-cover-side">
          <span className="home-cover-tags">
            {flag && <Flag id={flag} width="100%" style={{ borderWidth: 0, borderRadius: '18%', boxShadow: 'none' }} />}
            {why === 'new' && (
              <svg viewBox="0 0 24 24" aria-hidden className="home-new">
                <path d="M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10z" fill="currentColor" />
              </svg>
            )}
          </span>
          <span className="home-cover-name">{game.name}</span>
          <span className="home-play" aria-hidden>
            {HUD_ICONS.play}
          </span>
        </span>
      </Card>
    </motion.button>
  )
}

const StarShape = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" style={{ display: 'block' }}>
    <path d="m12 3.6 2.5 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.1 2.8 1-5.8-4.2-4.1 5.8-.8z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

/** Cards in a line she swipes, running off both edges of the screen so she sees there is more. A mouse gets arrows. */
function Strip({ className, name, onTurn, children }: { className: string; name: string; /** Told which card is first in view (the last one at the end). */ onTurn?: (index: number) => void; children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(strip)
  const [more, setMore] = useState({ left: false, right: false })
  const look = () => {
    const el = strip.current
    if (!el) return
    const next = { left: el.scrollLeft > 8, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 }
    setMore((m) => (m.left === next.left && m.right === next.right ? m : next))
    if (onTurn && el.children.length > 1) {
      const [first, second] = el.children as unknown as HTMLElement[]
      onTurn(next.left && !next.right ? el.children.length - 1 : Math.round(el.scrollLeft / (second.offsetLeft - first.offsetLeft)))
    }
  }
  useEffect(look, [width, children])
  // A strip about a screen away loads all its pictures, so a flick never runs into blank cards.
  useEffect(() => {
    const el = strip.current!
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        for (const img of el.querySelectorAll('img')) img.loading = 'eager'
      },
      { root: el.closest('.home-scroll'), rootMargin: '75% 0px' },
    )
    near.observe(el)
    return () => near.disconnect()
  }, [])
  const slide = (way: 1 | -1) => {
    sounds.pop()
    strip.current?.scrollBy({ left: way * strip.current.clientWidth * 0.7, behavior: 'smooth' })
  }
  return (
    <div className={`home-strip-box ${className}`}>
      <div ref={strip} className="home-strip" onScroll={look}>
        {children}
      </div>
      {more.left && (
        <button className="home-arrow home-arrow-left hud-flip" aria-label={`${name}: back`} onClick={() => slide(-1)}>
          {HUD_ICONS.play}
        </button>
      )}
      {more.right && (
        <button className="home-arrow home-arrow-right" aria-label={`${name}: more`} onClick={() => slide(1)}>
          {HUD_ICONS.play}
        </button>
      )}
    </div>
  )
}

/** A kind of play: its picture and name (tap it to hear it), and its games. */
function Row({ kind, title, children }: { kind: KindId; title: string; children: ReactNode }) {
  return (
    <section className="home-row" data-row={kind} style={bandOf(kind)}>
      <motion.button
        className="home-title"
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          sounds.pop()
          void say(L.kinds[kind])
        }}
      >
        <KindIcon kind={kind} />
        <span>{title}</span>
      </motion.button>
      <Strip className="home-games" name={title}>
        {children}
      </Strip>
    </section>
  )
}

/** A card in a row, its name under it, and a gold star once its stamp is hers. */
function Tile({ card, name, stamp, onTap }: { card: CardArt; name: string; stamp: boolean; onTap: (el: Element) => void }) {
  const { pressed, press } = usePressed()
  return (
    <motion.button className="home-tile" aria-label={name} initial={false} animate={{ scale: pressed ? 0.94 : 1 }} transition={PRESS_SPRING} {...press} onClick={(e) => onTap(e.currentTarget.firstElementChild ?? e.currentTarget)}>
      <Card card={card} />
      <span className="home-name">
        <span className="home-name-word">{name}</span>
        {stamp && (
          <span aria-hidden className="home-stamp">
            <StarShape />
          </span>
        )}
      </span>
    </motion.button>
  )
}

/** Flags whose stars are on the left: their round badge shows that half, the others' the middle. */
const STARS_LEFT: FlagId[] = ['china', 'australia']

/** A country: a wide tile of its map, with its flag and name on it. */
function MapTile({ meta, stamp, onTap }: { meta: PlaceEntry['meta']; stamp: boolean; onTap: (el: Element) => void }) {
  const { pressed, press } = usePressed()
  return (
    <motion.button className="home-tile" aria-label={meta.name} initial={false} animate={{ scale: pressed ? 0.96 : 1 }} transition={PRESS_SPRING} {...press} onClick={(e) => onTap(e.currentTarget.firstElementChild ?? e.currentTarget)}>
      <Card card={placeCard(meta)}>
        <span className="home-map-name">
          {meta.flag && (
            <span className="home-map-flag" style={{ justifyContent: STARS_LEFT.includes(meta.flag) ? 'flex-start' : 'center' }}>
              <Flag id={meta.flag} width="200%" style={{ borderWidth: 0, borderRadius: 0, boxShadow: 'none', flexShrink: 0 }} />
            </span>
          )}
          <span className="home-name-word">{meta.name}</span>
          {stamp && (
            <span aria-hidden className="home-stamp">
              <StarShape />
            </span>
          )}
        </span>
      </Card>
    </motion.button>
  )
}

const PRESENT: CardArt = { key: 'surprise', art: SURPRISE_ART, emoji: '🎁' }

/** The present: a tap and the games flick past inside it, slower and slower, each with a rising note, and one opens (most
 *  of the time one she hasn't played). Another tap lands it at once. */
function Surprise({ games, onLand }: { games: Game[]; onLand: (g: Game, el: Element) => void }) {
  const STEPS = 14
  const timers = useTimers()
  const el = useRef<HTMLButtonElement>(null)
  const [shown, setShown] = useState<Game | null>(null)
  const step = useRef(0)
  const target = useRef<Game | null>(null)
  const timer = useRef<number>(undefined)

  const tick = () => {
    step.current++
    if (step.current >= STEPS) {
      setShown(target.current)
      sounds.fanfare()
      burst()
      timer.current = timers.later(() => target.current && el.current && onLand(target.current, el.current), 500)
      return
    }
    setShown(pick(games))
    sounds.note(Math.min(10, Math.floor((step.current / STEPS) * 11)))
    timer.current = timers.later(tick, 70 + step.current * step.current * 1.7)
  }
  return (
    <motion.button
      ref={el}
      className="home-surprise"
      aria-label="Surprise"
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        if (step.current >= STEPS) return
        if (step.current > 0) {
          timers.cancel(timer.current)
          step.current = STEPS - 1
          return tick()
        }
        const plays = readPlays()
        const untried = games.filter((g) => !plays[g.key])
        target.current = pick(untried.length && Math.random() < 0.7 ? untried : games)
        sounds.sparkle()
        void say(L.surprise)
        tick()
      }}
    >
      <Card card={shown ?? PRESENT} now />
    </motion.button>
  )
}

/** The picked card growing from where it was to the middle of the screen, on the lavender every country loads behind.
 *  A tap goes straight in. */
function Grow({ from, name, card, onSkip }: Opening & { onSkip: () => void }) {
  // As tall as `size`; a country's map is half as wide again (3:2).
  const wide = card.map ? 1.5 : 1
  const size = Math.min((innerWidth * (card.map ? 0.88 : 0.78)) / wide, innerHeight * 0.68, card.map ? 560 : 620)
  const x = from.left + from.width / 2 - innerWidth / 2
  const y = from.top + from.height / 2 - innerHeight * 0.46
  // A new picture element is blank for a few frames, even with its file in the cache: the card she tapped stays in view
  // until this one's picture is there.
  const [ready, setReady] = useState(false)
  const box = useRef<HTMLButtonElement>(null)
  const timers = useTimers()
  useEffect(() => {
    const show = () => setReady(true)
    timers.later(show, PICTURE_AT_MOST)
    void Promise.all([...box.current!.querySelectorAll('img')].map((img) => img.decode())).then(show, show)
  }, [timers])
  return (
    <button ref={box} className="home-grow" aria-label="Skip" onClick={onSkip} style={{ opacity: ready ? 1 : 0 }}>
      <motion.span className="home-grow-sky" initial={{ opacity: 0 }} animate={{ opacity: ready ? 1 : 0 }} transition={{ duration: 0.4 }} />
      <motion.span
        className="home-grow-card"
        style={{ width: size * wide, height: size, left: (innerWidth - size * wide) / 2, top: innerHeight * 0.46 - size / 2 }}
        initial={{ x, y, scale: Math.min(from.width, from.height) / size }}
        animate={ready ? { x: 0, y: 0, scale: 1 } : undefined}
        transition={{ type: 'spring', stiffness: 210, damping: 22 }}
      >
        <Card card={card} now />
      </motion.span>
      <motion.span className="home-grow-name" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.2 }}>
        {name}
      </motion.span>
    </button>
  )
}
