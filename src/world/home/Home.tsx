// The home screen: what the app opens on. Big covers first (where she left off, what she plays most, something new:
// picks.ts), then a row of games per kind of play. She picks by picture, and one tap plays: the card grows to fill the
// screen while Sparkle says its name and the game loads. No page in between, no map to cross (issues #858 and #864: she
// opened the app, crossed a splash and two maps, and was 40 seconds in before she played).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import posthog, { isPostHogEnabled } from '../../posthog'
import { worldLink } from '../../router'
import { burst, HUD_ICONS, pick, say, sounds, SparklePuppet, useElementSize, useLandscape, useTimers, type PuppetHandle, type SparkleAction } from '../../sdk'
import { HalloweenArt } from '../../shell/seasonal/Halloween'
import { HiKaylee } from '../../shell/Sky'
import { TesterBadge } from '../../shell/TesterBadge'
import { allGames, banner, kindRows, nameLine, shot, type Game, type KindId } from '../cards'
import { Flag } from '../kit/Flag'
import { WORLD_LINES } from '../lines'
import { findPlace, useListed, type PlaceEntry } from '../registry'
import { usePassport } from '../stamps'
import { leaveHome } from './from-home'
import { KindIcon } from './KindIcon'
import { pickCovers, type Cover } from './picks'
import { cameFrom, readPlays } from './plays'

const L = WORLD_LINES.shelf
const TRICKS: SparkleAction[] = ['hop', 'dance', 'wiggle', 'cheer', 'wave']

/** The growing card waits this long for its picture (ms). */
const PICTURE_AT_MOST = 300
/** The card grows for at least this long, and waits for its name no longer than this (ms). */
const GROW = 620
const NAME_AT_MOST = 1500

/** A card on its way to filling the screen. */
interface Opening {
  hash: string
  place: string
  name: string
  art: ReactNode
  /** Where the card was, to grow from. */
  from: DOMRect
}

export function Home({ halloween }: { halloween: boolean }) {
  const passport = usePassport()
  const listed = useListed()
  const games = useMemo(() => allGames(listed), [listed])
  const rows = useMemo(() => kindRows(games), [games])
  // Thailand first: the family's country, and the one she plays.
  const countries = useMemo(() => [...listed].sort((a, b) => Number(b.meta.id === 'thailand') - Number(a.meta.id === 'thailand')), [listed])
  const landscape = useLandscape()
  const scroller = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(scroller)
  // One big cover (two columns, two rows) and as many columns beside it as fill the screen: one upright, two on an iPad
  // on its side, three on a laptop, four or more on a phone on its side or a wide window.
  const columns = !landscape || !height ? 3 : Math.min(8, Math.max(4, Math.round(width / height / 0.36)))
  const count = 1 + 2 * (columns - 2)

  const stamped = (g: Game) => !g.section && (passport.stamps[g.place] ?? []).includes(g.activity)
  // Picked once per visit home, so nothing moves under her finger.
  const [opened] = useState(() => ({ plays: readPlays(), now: Date.now() }))
  const { covers, again } = useMemo(() => pickCovers({ games, stamped, count, ...opened }), [games, passport, count, opened])

  // A row starts with what isn't already on a cover right above it.
  const onCover = new Set(covers.map((c) => c.game.key))
  const freshFirst = (list: Game[]) => [...list.filter((g) => !onCover.has(g.key)), ...list.filter((g) => onCover.has(g.key))]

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
    open({ hash: worldLink(game.place, game.activity, game.section), place: game.place, name: game.name, art: <Art game={game} size="grow" /> }, nameLine(game.key), el)
  }

  const visit = ({ meta }: PlaceEntry, el: Element) =>
    open({ hash: `#/world/${meta.id}`, place: meta.id, name: meta.name, art: <PlaceArt id={meta.id} size="grow" /> }, (L.places as Record<string, string>)[meta.id], el)

  const tile = (from: string) => (g: Game) => <Tile key={g.key} game={g} stamp={stamped(g)} onTap={(el) => play(g, from, el)} />

  return (
    <div className={`screen decorated world-home${halloween ? ' halloween' : ''}`} style={{ padding: 0, overflow: 'hidden' }}>
      <div ref={scroller} className="home-scroll" data-testid="home">
        <div className="home-column">
          <Header halloween={halloween} surprise={<Surprise games={games} onLand={(g, el) => play(g, 'surprise', el)} />} />

          <div className="home-covers" data-count={covers.length} style={{ '--columns': columns } as CSSProperties}>
            {covers.map((c, i) => (
              <CoverCard key={c.game.key} cover={c} big={i === 0} index={i} onTap={(el) => play(c.game, `cover-${c.why}`, el)} />
            ))}
          </div>

          {again.length >= 3 && (
            <Row kind="again" title="Play again">
              {again.map(tile('again'))}
            </Row>
          )}
          <Row kind="places" title="Visit a country">
            {countries.map((entry) => (
              <PlaceTile key={entry.meta.id} entry={entry} stamps={passport.stamps[entry.meta.id]?.length ?? 0} onTap={(el) => visit(entry, el)} />
            ))}
          </Row>
          {rows.map((r) => (
            <Row key={r.id} kind={r.id} title={r.title}>
              {freshFirst(r.games).map(tile(r.id))}
            </Row>
          ))}
        </div>
      </div>

      <div className="home-topfade" />
      <TesterBadge />
      <AnimatePresence>{opening && <Grow key="open" {...opening} onSkip={() => leave(opening)} />}</AnimatePresence>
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
      <HiKaylee plain fontSize="var(--hello)" style={{ flex: 1, minWidth: 0 }} />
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

/** How wide each picture shows, so the browser takes the small or the big file. */
const SIZES = { big: 'min(66vw, 80vh)', cover: 'min(33vw, 40vh)', tile: '180px', grow: '960px' }

/** A game's picture: a photo of it being played, or its emoji on a pastel tile until it has one. The covers load first,
 *  the rows as she gets to them. */
function Art({ game: { shot, emoji }, size }: { game: Pick<Game, 'shot' | 'emoji'>; size: keyof typeof SIZES }) {
  return (
    <span className="home-art">
      {shot ? (
        <img
          key={shot.large}
          // Before src: Safari starts loading as soon as it has one.
          loading={size === 'tile' ? 'lazy' : 'eager'}
          sizes={SIZES[size]}
          srcSet={`${shot.small} 400w, ${shot.large} 960w`}
          src={shot.large}
          // The growing card starts from the small one, which is already here.
          style={size === 'grow' ? { background: `center / cover url("${shot.small}")` } : undefined}
          alt=""
          draggable={false}
          {...(size === 'tile' ? {} : { fetchPriority: 'high' as const })}
        />
      ) : (
        <span className="home-emoji">{emoji}</span>
      )}
    </span>
  )
}

/** A country's picture: its map or its street, the way it looks when she lands. */
function PlaceArt({ id, size }: { id: string; size: 'tile' | 'grow' }) {
  const photo = shot(`${id}/map`)
  const drawn = banner(id)
  return photo || !drawn ? <Art game={{ shot: photo, emoji: '🌍' }} size={size} /> : <Art game={{ shot: { small: drawn, large: drawn }, emoji: '🌍' }} size={size} />
}

/** A country: its photo, its flag and name, and a line that fills with gold, a piece for each stamp. */
function PlaceTile({ entry: { meta }, stamps, onTap }: { entry: PlaceEntry; stamps: number; onTap: (el: Element) => void }) {
  const total = meta.activities.length
  return (
    <motion.button className="home-tile home-place" aria-label={meta.name} whileTap={{ scale: 0.95 }} onClick={(e) => onTap(e.currentTarget.firstElementChild ?? e.currentTarget)}>
      <span className="home-frame">
        <PlaceArt id={meta.id} size="tile" />
        {stamps > 0 && (
          <span className="home-stamps" aria-hidden>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} data-on={i < stamps || undefined} />
            ))}
          </span>
        )}
      </span>
      <span className="home-name">
        <Flag id={meta.flag} width="1.5em" style={{ borderWidth: 1, flexShrink: 0 }} />
        {meta.name}
      </span>
    </motion.button>
  )
}

/** One of the big pictures at the top. The first one wears the play button; something new wears a little sparkle (a gold star
 *  is a stamp she has earned). */
function CoverCard({ cover: { game, why }, big, index, onTap }: { cover: Cover; big: boolean; index: number; onTap: (el: Element) => void }) {
  const flag = findPlace(game.place)?.meta.flag
  return (
    <motion.button
      className={`home-cover${big ? ' home-cover-big' : ''}`}
      data-why={why}
      aria-label={game.name}
      initial={{ opacity: 0, scale: 0.86 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24, delay: index * 0.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={(e) => onTap(e.currentTarget)}
    >
      <Art game={game} size={big ? 'big' : 'cover'} />
      <span className="home-cover-foot">
        {flag && <Flag id={flag} width="1.4em" style={{ borderWidth: 1, flexShrink: 0 }} />}
        <span className="home-cover-name">{game.name}</span>
      </span>
      {why === 'new' && (
        <span className="home-new" aria-hidden>
          <svg viewBox="0 0 24 24" width="100%" height="100%" style={{ display: 'block' }}>
            <path d="M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10z" fill="currentColor" />
          </svg>
        </span>
      )}
      {big && (
        <span className="home-play" aria-hidden>
          {HUD_ICONS.play}
        </span>
      )}
    </motion.button>
  )
}

const StarShape = () => (
  <svg viewBox="0 0 24 24" width="100%" height="100%" style={{ display: 'block' }}>
    <path d="m12 3.6 2.5 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.1 2.8 1-5.8-4.2-4.1 5.8-.8z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
)

/** A kind of play: its picture and name (tap it to hear it), and its games in a strip she swipes. A mouse gets arrows. */
function Row({ kind, title, children }: { kind: KindId; title: string; children: ReactNode }) {
  const strip = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(strip)
  const [more, setMore] = useState({ left: false, right: false })
  const look = () => {
    const el = strip.current
    if (!el) return
    const next = { left: el.scrollLeft > 8, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 8 }
    setMore((m) => (m.left === next.left && m.right === next.right ? m : next))
  }
  useEffect(look, [width, children])
  const slide = (way: 1 | -1) => {
    sounds.pop()
    strip.current?.scrollBy({ left: way * strip.current.clientWidth * 0.8, behavior: 'smooth' })
  }
  return (
    <section className="home-row" data-row={kind}>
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
      <div className="home-strip-box">
        <div ref={strip} className="home-strip" onScroll={look}>
          {children}
        </div>
        {more.left && (
          <button className="home-arrow home-arrow-left hud-flip" aria-label={`${title}: back`} onClick={() => slide(-1)}>
            {HUD_ICONS.play}
          </button>
        )}
        {more.right && (
          <button className="home-arrow home-arrow-right" aria-label={`${title}: more`} onClick={() => slide(1)}>
            {HUD_ICONS.play}
          </button>
        )}
      </div>
    </section>
  )
}

function Tile({ game, stamp, onTap }: { game: Game; stamp: boolean; onTap: (el: Element) => void }) {
  return (
    <motion.button className="home-tile" aria-label={game.name} whileTap={{ scale: 0.92 }} onClick={(e) => onTap(e.currentTarget.firstElementChild ?? e.currentTarget)}>
      <span className="home-frame">
        <Art game={game} size="tile" />
        {stamp && (
          <span aria-hidden className="home-stamp">
            <StarShape />
          </span>
        )}
      </span>
      <span className="home-name">{game.name}</span>
    </motion.button>
  )
}

const Gift = () => (
  <svg viewBox="0 0 24 24" width="52%" height="52%" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4.5 12v7a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5v-7M3 8h18v4H3zM12 8v12.5M12 8c-1-3-2.5-4.5-4.300-4.5a2.200 2.200 0 0 0 0 4.5zM12 8c1-3 2.5-4.5 4.300-4.5a2.200 2.200 0 0 1 0 4.5z" />
  </svg>
)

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
      {shown ? <Art game={shown} size="tile" /> : <Gift />}
    </motion.button>
  )
}

/** The picked card growing from where it was to the middle of the screen, on the lavender every country loads behind.
 *  A tap goes straight in. */
function Grow({ from, name, art, onSkip }: Opening & { onSkip: () => void }) {
  const size = Math.min(innerWidth * 0.78, innerHeight * 0.68, 620)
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
        style={{ width: size, height: size, left: (innerWidth - size) / 2, top: innerHeight * 0.46 - size / 2, '--grow': `${size}px` } as CSSProperties}
        initial={{ x, y, scale: from.width / size }}
        animate={ready ? { x: 0, y: 0, scale: 1 } : undefined}
        transition={{ type: 'spring', stiffness: 210, damping: 22 }}
      >
        {art}
      </motion.span>
      <motion.span className="home-grow-name" initial={{ opacity: 0, y: 20 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.2 }}>
        {name}
      </motion.span>
    </button>
  )
}
