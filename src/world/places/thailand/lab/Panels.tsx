// The character lab's panels around the 3D studio: the cast and scene lists (left), the toolbar over the canvas, the
// design and animation controls (right) and the line bar (bottom). CharacterLab.tsx owns the state; these only draw it
// and call back.
import { shareLab } from '../../../labs/share'
import { askAgent, callLabOrThrow, offers, useLabEvent, useLabHost, useLabSaved } from '../../../labs/bridge/host'
import { DAD_COLORS_FILE, DAD_FAMILIES, LAB_EVENTS, LAB_METHODS, QUEUED_NOTE, isHexColor, isQueued, type DadColors, type DadFamily, type LabTurn, type Queued, type RunResult, type SaveColorsResult } from '../../../labs/bridge/protocol'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { go } from '../../../../router'
import { lineText, stopSpeaking, type Line, useTimers } from '../../../../sdk'
import { WEARABLES, type Look } from '../characters/looks'
import { formatLook, ITEMS, PAINT_COLORS, PAINT_PARTS, PAINTS, paintOf, parseLook, SLOTS, withItem, withPaint, type ShowPose } from '../characters/style'
import type { Pose } from '../characters/types'
import { TUNE } from '../../../engine3d/tune'
import { BROW_DEFAULTS, BROW_RANGE, browProps, EYE_DEFAULTS, EYE_RANGE, eyeProps, lookEye } from '../../../engine3d/characters/eyes'
import { BROW_STYLES, EYE_STYLES, formatEye, parseEye, withEye, type BrowProps, type EyeProps } from '../../../engine3d/characters/look'
import { CAST, castIn, COUNTRIES, GROUPS, linesFor, sourceOf, variantsFor, voiceLabel, type CastEntry, type Variant } from './catalog'
import { POSES, type Action, type Hideable, type Studio, type StudioView } from './studio'
import { Field, Icon, IconButton, Section, Segmented, Select, Slider, Toggle, type IconName } from '../../../labs/ui'

export interface LabApi {
  view: StudioView
  set: (patch: Partial<StudioView>) => void
  select: (id: string) => void
  toggleLineup: (id: string) => void
  step: (dir: 1 | -1) => void
  /** Shows one country's cast (`all`: everyone), and picks its first character if the one on stage is elsewhere. */
  setCountry: (to: StudioView['country']) => void
  entry: CastEntry
  studio: RefObject<Studio | null>
  toast: (text: string) => void
  /** State that outlives a panel built again by a hot update (CharacterLab keeps it): a save or a recolor in flight. */
  kept: Map<string, unknown>
}

/** Like useState, but kept in the lab (`lab.kept`): a hot update of these panels (a model or a file changed) remounts
 *  them, and a save waiting for the agent must still know what to do next. */
function useKept<T>(lab: LabApi, key: string, initial: T): [T, (next: T | ((was: T) => T)) => void] {
  const [, bump] = useState(0)
  const read = () => (lab.kept.has(key) ? (lab.kept.get(key) as T) : initial)
  const set = (next: T | ((was: T) => T)) => {
    lab.kept.set(key, typeof next === 'function' ? (next as (was: T) => T)(read()) : next)
    bump((n) => n + 1)
  }
  return [read(), set]
}

export const BACKDROPS = [
  { id: 'studio', color: '#F2F2F3', label: 'Studio' },
  { id: 'cream', color: '#FFF7F0', label: 'Cream' },
  { id: 'pink', color: '#FFE3EE', label: 'Pink' },
  { id: 'lavender', color: '#ECE6FF', label: 'Lavender' },
  { id: 'sky', color: '#DDF0FF', label: 'Sky' },
  { id: 'night', color: '#2D2A4A', label: 'Night' },
] as const

const POSE_LABEL: Record<Pose, string> = { stand: 'Stand', sit: 'Sit', lie: 'Lie', wai: 'Wai', peek: 'Peek', lookup: 'Look up', bounce: 'Bounce' }
const ALL_POSES: Pose[] = ['stand', 'sit', 'lie', 'wai', 'peek', 'lookup', 'bounce']
/** The wardrobe's show-off poses (each thing's in style.ts), in the order they first come up there. */
const SHOW_POSES = [...new Set(ITEMS.map((i) => i.pose))] as ShowPose[]
const ACTIONS: { id: Action; label: string }[] = [
  { id: 'hop', label: 'Hop' },
  { id: 'wave', label: 'Wave' },
  { id: 'wiggle', label: 'Wiggle' },
  { id: 'cheer', label: 'Cheer' },
  { id: 'heart', label: 'Heart' },
  { id: 'silly', label: 'Silly' },
]

/** The little round swatch for someone in a list: their fur, with a light patch. */
export function Dot({ e, size = 22 }: { e: CastEntry; size?: number }) {
  return <span className="cl-dot" style={{ width: size, height: size, background: e.color }} />
}

// ---------------------------------------------------------------- left: cast and scene

export function LeftPanel({ lab, onClose, onPicked, searchRef }: { lab: LabApi; onClose: () => void; onPicked: () => void; searchRef: RefObject<HTMLInputElement | null> }) {
  const [tab, setTab] = useState<'cast' | 'scene'>('cast')
  const [q, setQ] = useState('')
  const [popover, setPopover] = useState<{ id: string; top: number; left: number } | null>(null)
  const query = q.trim().toLowerCase()
  const country = lab.view.country
  const inCountry = castIn(country)
  const countryName = COUNTRIES.find((c) => c.id === country)!.name
  const shown = inCountry.filter((c) => !query || `${c.name} ${c.who} ${c.id} ${c.look?.species ?? ''}`.toLowerCase().includes(query))
  const current = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    // (Braces: Chrome's scrollIntoView returns a promise, and an effect may only return its cleanup.)
    current.current?.scrollIntoView({ block: 'nearest' })
  }, [lab.view.selected])

  return (
    <aside className="cl-card cl-panel left" aria-label="Cast">
      <div className="cl-head">
        <button className="cl-logo" aria-label="Back to the world map" title="Back to the world map" onClick={() => go.world()}>
          🦄
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="cl-title">{country === 'all' ? 'Characters' : `${countryName} characters`}</div>
          <div className="cl-sub">3D cast · {inCountry.length} characters</div>
        </div>
        <IconButton icon="panel" label="Hide panel" small onClick={onClose} />
      </div>
      <div className="cl-country" style={{ padding: '0 12px 8px' }} data-country={country}>
        <Select
          value={country}
          label={<span style={{ flex: 1, textAlign: 'left' }}>{country === 'all' ? 'All countries' : countryName}</span>}
          icon={<Icon name="users" size={15} />}
          options={COUNTRIES.map((c) => ({ id: c.id, label: `${c.id === 'all' ? 'All countries' : c.name} · ${castIn(c.id).length}` }))}
          onChange={(to) => {
            lab.setCountry(to)
            setTab('cast')
          }}
        />
      </div>
      <div style={{ padding: '0 12px 10px' }}>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { id: 'cast', label: 'Cast' },
            { id: 'scene', label: 'Scene' },
          ]}
        />
      </div>
      <div className="cl-panel-scroll" style={{ padding: '0 6px 8px', borderTop: '1px solid var(--line)' }}>
        {tab === 'cast' ? (
          <>
            {GROUPS.map((g) => {
              const list = shown.filter((c) => c.group === g.id)
              if (!list.length) return null
              return (
                <div key={g.id}>
                  <div className="cl-label">{g.name}</div>
                  {list.map((c) => {
                    const sel = c.id === lab.view.selected
                    const inLineup = lab.view.ids.includes(c.id)
                    const variants = variantsFor(c)
                    return (
                      <div key={c.id} className="cl-row" aria-current={sel} style={{ padding: 0 }}>
                        <button
                          ref={sel ? current : undefined}
                          className="cl-row"
                          style={{ flex: 1, minWidth: 0 }}
                          onClick={() => {
                            lab.select(c.id)
                            onPicked()
                          }}
                          data-cast={c.id}
                        >
                          <Dot e={c} />
                          <span className="cl-row-text">
                            <div className="cl-row-name">{c.name}</div>
                            <div className="cl-row-who">{c.who}</div>
                          </span>
                        </button>
                        <span className={`cl-row-actions${inLineup && lab.view.ids.length > 1 ? ' on' : ''}`} style={{ paddingRight: 6 }}>
                          <IconButton icon={inLineup ? 'eye' : 'eyeOff'} label={inLineup ? 'Remove from the lineup' : 'Add to the lineup'} small pressed={inLineup && lab.view.ids.length > 1} onClick={() => lab.toggleLineup(c.id)} />
                          {variants.length > 0 && (
                            <button
                              className="cl-icon sm"
                              aria-label="Variations"
                              title="Variations"
                              onClick={(e) => {
                                const r = (e.currentTarget.closest('.cl-row') as HTMLElement).getBoundingClientRect()
                                setPopover(popover?.id === c.id ? null : { id: c.id, top: r.top - 8, left: r.right + 10 })
                                if (!sel) lab.select(c.id)
                              }}
                            >
                              <Icon name="sparkles" size={15} />
                            </button>
                          )}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )
            })}
            {!shown.length && <div className="cl-empty">Nobody called “{q}”{country !== 'all' ? ` in ${countryName}` : ''}</div>}
          </>
        ) : (
          <SceneList lab={lab} />
        )}
      </div>
      <label className="cl-search">
        <Icon name="search" size={15} />
        <input
          ref={searchRef}
          value={q}
          placeholder="Search..."
          aria-label="Search the cast"
          onChange={(e) => {
            setQ(e.target.value)
            setTab('cast')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && shown[0]) lab.select(shown[0].id)
            if (e.key === 'Escape') {
              setQ('')
              e.currentTarget.blur()
            }
          }}
        />
        <span className="cl-kbd">⌘ K</span>
      </label>
      {popover && <Variations lab={lab} id={popover.id} at={popover} onClose={() => setPopover(null)} />}
    </aside>
  )
}

function SceneList({ lab }: { lab: LabApi }) {
  const { view, set } = lab
  const rows: { id: Hideable; icon: IconName; name: string; who: string }[] = [
    { id: 'sun', icon: 'sun', name: 'Key light', who: `Sun · ${TUNE.sun.toFixed(2)}` },
    { id: 'ambient', icon: 'bulb', name: 'Ambient light', who: `Fill · ${TUNE.ambient.toFixed(2)}` },
    { id: 'outline', icon: 'pen', name: 'Ink outlines', who: `Width ×${TUNE.outline.toFixed(2)}` },
    { id: 'shadow', icon: 'shadow', name: 'Blob shadows', who: 'Under the feet' },
    { id: 'floor', icon: 'floor', name: 'Floor', who: 'Studio disc' },
  ]
  const flip = (id: Hideable) => set({ hide: view.hide.includes(id) ? view.hide.filter((h) => h !== id) : [...view.hide, id] })
  return (
    <>
      <div className="cl-label">Scene</div>
      <div className="cl-row">
        <span className="cl-row-icon">
          <Icon name="camera" size={15} />
        </span>
        <span className="cl-row-text">
          <div className="cl-row-name">Camera</div>
          <div className="cl-row-who">
            {view.yaw}° · {view.pitch}° up · {view.fov}° lens
          </div>
        </span>
        <span className="cl-row-actions on">
          <IconButton icon="rotate" label="Reset the camera" small onClick={() => lab.set({ yaw: 0, pitch: 8, zoom: 1 })} />
        </span>
      </div>
      {rows.map((r) => {
        const on = !view.hide.includes(r.id)
        return (
          <div key={r.id} className="cl-row">
            <span className="cl-row-icon">
              <Icon name={r.icon} size={15} />
            </span>
            <span className="cl-row-text">
              <div className="cl-row-name" style={{ opacity: on ? 1 : 0.45 }}>
                {r.name}
              </div>
              <div className="cl-row-who">{r.who}</div>
            </span>
            <span className="cl-row-actions on">
              <IconButton icon={on ? 'eye' : 'eyeOff'} label={on ? `Hide ${r.name}` : `Show ${r.name}`} small onClick={() => flip(r.id)} />
            </span>
          </div>
        )
      })}
      <div className="cl-label">Characters on stage</div>
      {view.ids.map((id) => {
        const e = CAST.find((c) => c.id === id)!
        return (
          <div key={id} className="cl-row" aria-current={id === view.selected}>
            <span className="cl-row-icon">
              <Icon name="box" size={15} />
            </span>
            <button className="cl-row-text" style={{ textAlign: 'left' }} onClick={() => lab.select(id)}>
              <div className="cl-row-name">{e.name}</div>
              <div className="cl-row-who">{e.src}</div>
            </button>
            {view.ids.length > 1 && (
              <span className="cl-row-actions on">
                <IconButton icon="x" label={`Remove ${e.name}`} small onClick={() => lab.toggleLineup(id)} />
              </span>
            )}
          </div>
        )
      })}
    </>
  )
}

/** The ✦ popover: portraits of a character's variations (Kaylee's outfits, the kids of a group). */
function Variations({ lab, id, at, onClose }: { lab: LabApi; id: string; at: { top: number; left: number }; onClose: () => void }) {
  const timers = useTimers()
  const entry = CAST.find((c) => c.id === id)!
  const variants = useMemo(() => variantsFor(entry), [entry])
  const [thumbs, setThumbs] = useState<string[] | null>(null)
  useEffect(() => {
    // Built after the popover shows, so the click feels instant.
    const t = timers.later(() => {
      try {
        setThumbs(lab.studio.current?.thumbs(entry, variants) ?? null)
      } catch {
        setThumbs(null)
      }
    }, 30)
    return () => clearTimeout(t)
  }, [entry, variants, lab.studio])
  const isOn = (v: Variant) => (v.entry ? v.entry === lab.view.selected : sameSet(v.wear ?? [], lab.view.wear))
  const index = variants.findIndex(isOn)
  const left = Math.min(at.left, window.innerWidth - 206)
  const top = Math.max(8, Math.min(at.top, window.innerHeight - 380))
  return (
    <div className="cl-card cl-popover" style={{ position: 'fixed', left: Math.max(8, left), top }} role="dialog" aria-label="Variations">
      <div className="cl-section-head" style={{ marginBottom: 10 }}>
        <span>{entry.kind === 'kaylee' ? 'Outfits' : 'Variations'}</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="cl-sub">
            {index + 1 || '–'} of {variants.length}
          </span>
          <IconButton icon="x" label="Close" small onClick={onClose} />
        </span>
      </div>
      <div className="cl-tiles">
        {variants.map((v, i) => (
          <button key={v.label} className="cl-tile" aria-pressed={isOn(v)} onClick={() => (v.entry ? lab.select(v.entry) : lab.set({ wear: v.wear ?? [] }))} aria-label={v.label}>
            {thumbs?.[i] ? <img src={thumbs[i]} alt="" /> : <span className="cl-empty" style={{ padding: 0 }} />}
            <small>{v.label}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x))

// ---------------------------------------------------------------- the toolbar over the canvas

const ZOOMS = [0.5, 0.75, 1, 1.5, 2, 3]

/** Inside DimSum, Export is Save (into the worktree) and Attach (onto the lab agent's prompt), and a contact sheet. */
export interface FramedExport {
  onSave: () => void
  onAttach?: () => void
  onSheet?: () => void
}

export function Toolbar({ lab, onExport, framed }: { lab: LabApi; onExport: () => void; framed?: FramedExport }) {
  const { view, set } = lab
  const cycleShot = () => {
    const order: StudioView['shot'][] = view.ids.length > 1 ? ['body', 'face', 'lineup'] : ['body', 'face']
    set({ shot: order[(order.indexOf(view.shot) + 1) % order.length], zoom: 1 })
  }
  const zoomLabel = `${Math.round(view.zoom * 100)}%`
  return (
    <div className="cl-card cl-toolbar" role="toolbar" aria-label="Studio tools">
      <IconButton icon="pointer" label="Select" tip="Tap to react · drag to orbit" pressed={view.tool === 'select'} onClick={() => set({ tool: 'select' })} />
      <IconButton icon="hand" label="Pan" tip="Drag to pan" pressed={view.tool === 'pan'} onClick={() => set({ tool: 'pan' })} />
      <IconButton icon="face" label="Look at me" tip="Eyes follow the pointer" pressed={view.tool === 'look'} onClick={() => set({ tool: view.tool === 'look' ? 'select' : 'look' })} />
      <IconButton icon="crop" label="Frame" tip={`Frame: ${view.shot === 'body' ? 'full body' : view.shot}`} onClick={cycleShot} />
      <IconButton icon={view.spin ? 'pause' : 'play'} label={view.spin ? 'Stop the turntable' : 'Turntable'} tip="Turntable" pressed={view.spin} onClick={() => set({ spin: !view.spin })} />
      <Select
        value={view.zoom}
        label={zoomLabel}
        onChange={(z) => set({ zoom: z })}
        options={[{ id: 1, label: 'Fit' }, ...ZOOMS.map((z) => ({ id: z, label: `${Math.round(z * 100)}%` }))].filter((o, i, all) => all.findIndex((x) => x.id === o.id) === i)}
      />
      <span className="cl-divider" />
      <IconButton icon="left" label="Previous character" tip="Previous  ←" onClick={() => lab.step(-1)} />
      <IconButton icon="right" label="Next character" tip="Next  →" onClick={() => lab.step(1)} />
      <span className="cl-divider" />
      {framed ? (
        <>
          <button className="cl-btn" onClick={framed.onSave} title="A PNG of the studio into qa-output/lab/">
            Save
          </button>
          {framed.onAttach && (
            <button className="cl-btn" onClick={framed.onAttach} title="The studio's PNG onto the lab agent's prompt">
              Attach
            </button>
          )}
          {framed.onSheet && (
            <button className="cl-btn" onClick={framed.onSheet} title="qa.art-pass: every side, the face (and the lineup), after a build">
              Contact sheet
            </button>
          )}
        </>
      ) : (
        <button className="cl-btn" onClick={onExport}>
          Export
        </button>
      )}
    </div>
  )
}

/** Who's in the lineup (their colors), and Share. */
export function TopRight({ lab, onShare, onAsk, panelHidden, openPanel }: { lab: LabApi; onShare: () => void; onAsk?: () => void; panelHidden: boolean; openPanel: () => void }) {
  const people = lab.view.ids.map((id) => CAST.find((c) => c.id === id)!).slice(0, 5)
  return (
    <div className="cl-topright">
      <div className="cl-stack" aria-label="On stage">
        {people.map((e) => (
          <span key={e.id} style={{ background: e.color, color: e.look && lum(e.color) < 0.45 ? '#fff' : '#2e2233' }} title={e.name}>
            {e.name[0]}
          </span>
        ))}
      </div>
      <button className="cl-btn" onClick={onShare}>
        Share
      </button>
      {onAsk && (
        <button className="cl-btn primary" onClick={onAsk} title="Who's on stage, their files and the studio's picture, into the lab agent's prompt (you press Send)">
          Ask agent
        </button>
      )}
      {panelHidden && <IconButton icon="panelR" label="Show the controls" onClick={openPanel} />}
    </div>
  )
}

function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
}

// ---------------------------------------------------------------- right: design and animation

export function RightPanel({ lab, film, loop, setLoop, onClose }: { lab: LabApi; film: string[]; loop: boolean; setLoop: (on: boolean) => void; onClose: () => void }) {
  const [tab, setTab] = useState<'design' | 'animation'>('animation')
  return (
    <aside className="cl-card cl-panel right" aria-label="Controls">
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 12px 10px' }}>
        <div style={{ flex: 1 }}>
          <Segmented
            value={tab}
            onChange={setTab}
            options={[
              { id: 'design', label: 'Design' },
              { id: 'animation', label: 'Animation' },
            ]}
          />
        </div>
        <IconButton icon="panelR" label="Hide panel" small onClick={onClose} />
      </div>
      <div className="cl-panel-scroll" style={{ borderTop: '1px solid var(--line)' }}>
        {tab === 'animation' ? <AnimationTab lab={lab} film={film} loop={loop} setLoop={setLoop} /> : <DesignTab lab={lab} />}
      </div>
    </aside>
  )
}

function AnimationTab({ lab, film, loop, setLoop }: { lab: LabApi; film: string[]; loop: boolean; setLoop: (on: boolean) => void }) {
  const { view, set, entry } = lab
  const can = POSES[entry.kind]
  const [last, setLast] = useState<Action>('hop')
  const play = (a: Action) => {
    setLast(a)
    lab.studio.current?.act(a)
  }
  const phoneOwner = !!entry.look?.extras?.includes('phone')
  const maned = !!entry.look?.mane
  return (
    <>
      <Section title="Slow motion" aside={<Toggle on={view.slow} onChange={(slow) => set({ slow })} label="Slow motion" />} />
      <Section title="Pose" aside={!can.length ? <span className="cl-sub">Critters don't pose</span> : undefined}>
        {can.length > 0 && (
          <div className="cl-chips">
            {ALL_POSES.filter((p) => entry.kind === 'kaylee' || can.includes(p)).map((p) => (
              <button key={p} className="cl-chip" aria-pressed={view.pose === p || (!can.includes(view.pose) && p === 'stand')} disabled={!can.includes(p)} onClick={() => set({ pose: p })}>
                {POSE_LABEL[p]}
              </button>
            ))}
          </div>
        )}
      </Section>
      <Section title="Actions" aside={<span className="cl-sub">{view.ids.length > 1 ? 'Everyone on stage' : ''}</span>}>
        <div className="cl-chips">
          {ACTIONS.map((a) => (
            <button key={a.id} className="cl-chip" data-action={a.id} onClick={() => play(a.id)} disabled={entry.kind === 'critter' && ['cheer', 'heart', 'silly'].includes(a.id)}>
              {a.label}
            </button>
          ))}
        </div>
      </Section>
      {entry.kind === 'kaylee' && (
        <Section title="Show off" aside={<span className="cl-sub">Her pose when a thing goes on</span>}>
          <div className="cl-chips">
            {SHOW_POSES.map((p) => (
              <button key={p} className="cl-chip" data-show={p} title={ITEMS.filter((i) => i.pose === p).map((i) => i.name).join(', ')} onClick={() => lab.studio.current?.showOff(p)}>
                {p[0].toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </Section>
      )}
      <Section
        title="Loop"
        aside={
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <IconButton icon="play" label={`Play ${last} again`} small fill onClick={() => play(last)} />
            <Toggle
              on={loop}
              onChange={(on) => {
                setLoop(on)
                if (on) play(last)
              }}
              label="Repeat the last action"
            />
          </span>
        }
      >
        <div className="cl-film" aria-label="Filmstrip of the last action">
          {film.length ? film.map((f, i) => <img key={i} src={f} alt="" />) : <span className="cl-film-empty">Play an action to film it</span>}
        </div>
      </Section>
      <Section title="Turntable" aside={<Toggle on={view.spin} onChange={(spin) => set({ spin })} label="Turntable" />}>
        <div style={{ display: 'flex', gap: 8 }}>
          <div style={{ flex: 1 }}>
            <Segmented
              value={view.steps ? 'steps' : 'smooth'}
              onChange={(v) => set({ steps: v === 'steps', spin: true })}
              options={[
                { id: 'smooth', label: 'Smooth' },
                { id: 'steps', label: 'Quarters' },
              ]}
            />
          </div>
          <button className="cl-chip" title="Seconds per turn" onClick={() => set({ spinSecs: view.spinSecs === 4 ? 8 : view.spinSecs === 8 ? 16 : 4, spin: true })}>
            <Icon name="clock" size={14} />
            {view.spinSecs}s
          </button>
        </div>
      </Section>
      {(maned || phoneOwner) && (
        <Section title="Extras">
          {maned && <Slider label="Wind" value={view.wind} min={0} max={1} step={0.05} onChange={(wind) => set({ wind })} />}
          {phoneOwner && (
            <Field label="Holding the phone">
              <Toggle on={view.phone} onChange={(phone) => set({ phone })} label="Holding the phone" />
            </Field>
          )}
        </Section>
      )}
    </>
  )
}

function DesignTab({ lab }: { lab: LabApi }) {
  const { view, set, entry } = lab
  const [, bump] = useState(0)
  const look = entry.look
  const tune = (k: 'ambient' | 'sun' | 'outline', v: number) => {
    TUNE[k] = v
    lab.studio.current?.retune()
    bump((n) => n + 1)
  }
  const copy = (text: string, what: string) => {
    void shareLab(text, what).then(lab.toast, error => lab.toast(String(error)))
  }
  // Inside DimSum, "copy this for an agent" becomes "ask the agent to save it" (the lab agent's prompt; you press Send).
  const framed = useLabHost().status === 'framed'
  const ask = framed && (offers(LAB_METHODS.ask) || offers('composer.setDraft'))
    ? (text: string) => void askAgent(text).then(() => lab.toast('In the agent’s prompt: add to it, then Send'), (error: unknown) => lab.toast(`Couldn’t reach the agent: ${error instanceof Error ? error.message : String(error)}`))
    : undefined
  const source = sourceOf(entry)
  const light = { ambient: TUNE.ambient, sun: TUNE.sun, outline: TUNE.outline }
  return (
    <>
      <Section title={entry.name} aside={<span className="cl-sub">{entry.who}</span>}>
        <div className="cl-kv">
          {look ? (
            <>
              <span>Species</span>
              <span style={{ textTransform: 'capitalize' }}>{look.species}</span>
              <span>Height</span>
              <span>{look.height.toFixed(2)} m</span>
              {look.chub && (
                <>
                  <span>Chub</span>
                  <span>{look.chub}</span>
                </>
              )}
              {look.outfit && (
                <>
                  <span>Outfit</span>
                  <span style={{ textTransform: 'capitalize' }}>{look.outfit.kind}</span>
                </>
              )}
              {!!look.extras?.length && (
                <>
                  <span>Extras</span>
                  <span>{look.extras.join(', ')}</span>
                </>
              )}
            </>
          ) : (
            <>
              <span>Built by</span>
              <span>its own builder</span>
            </>
          )}
          <span>Voice</span>
          <span>{entry.voice ? `${entry.voice} (${voiceLabel(entry) ?? '?'})` : 'none'}</span>
          <span>File</span>
          <button style={{ textAlign: 'left', display: 'flex', gap: 4, alignItems: 'center', overflow: 'hidden' }} onClick={() => copy(source, 'Path')} title={`Copy the path: ${source}`}>
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{source.replace(/^src\/world\/places\//, '')}</span>
            <Icon name="copy" size={13} />
          </button>
        </div>
        {look && <Colors look={look} copy={copy} />}
      </Section>
      {entry.id === 'nick' && framed && offers(LAB_METHODS.saveColors) && <DadColorsPanel lab={lab} />}
      {look && <EyesPanel lab={lab} look={look} copy={copy} ask={ask && ((code) => ask(`Save these eye props into ${entry.name}'s look (${entry.id}) in ${source} (its \`eye\`, merged over what the look has now; Look.eye in engine3d/characters/eyes.ts):\n${code}`))} />}
      {entry.kind === 'kaylee' && (
        <Section title="Wearables" aside={view.wear.length ? <button className="cl-sub" onClick={() => set({ wear: [] })}>Clear</button> : undefined}>
          <div className="cl-chips">
            {WEARABLES.map((w) => (
              <button key={w} className="cl-chip" aria-pressed={view.wear.includes(w)} onClick={() => set({ wear: view.wear.includes(w) ? view.wear.filter((x) => x !== w) : [...view.wear, w] })}>
                {w}
              </button>
            ))}
          </div>
        </Section>
      )}
      {entry.kind === 'kaylee' && <LookPanel look={view.look} set={(look) => set({ look })} />}
      <Section
        title="Light"
        aside={
          ask ? (
            <button className="cl-sub" onClick={() => ask(`Save the character lab's light as the game's: in src/world/engine3d/tune.ts set TUNE ${JSON.stringify(light).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ')} (every 3D scene uses it).`)}>
              Ask agent to save
            </button>
          ) : (
            <button className="cl-sub" onClick={() => copy(JSON.stringify(light), 'Values')}>
              Copy values
            </button>
          )
        }
      >
        <Slider label="Ambient" value={TUNE.ambient} min={0} max={1} step={0.01} onChange={(v) => tune('ambient', v)} />
        <Slider label="Sun" value={TUNE.sun} min={0} max={1} step={0.01} onChange={(v) => tune('sun', v)} />
        <Slider label="Outline" value={TUNE.outline} min={0} max={3} step={0.05} onChange={(v) => tune('outline', v)} />
      </Section>
      <Section title="Backdrop">
        <div className="cl-swatches">
          {BACKDROPS.map((b) => (
            <button key={b.id} className="cl-swatch" aria-pressed={view.bg === b.color} style={{ background: b.color }} onClick={() => set({ bg: b.color })} aria-label={b.label}>
              <small style={b.id === 'night' ? { color: 'rgba(255,255,255,.8)' } : undefined}>{b.label}</small>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Lens">
        <Field label={<LensLabel icon="crop" text="Shot" />}>
          <Segmented
            value={view.shot}
            onChange={(shot) => set({ shot, zoom: 1 })}
            options={[
              { id: 'body', label: 'Body' },
              { id: 'face', label: 'Face' },
              { id: 'lineup', label: 'Lineup', disabled: view.ids.length < 2 },
            ]}
          />
        </Field>
        <Field label={<LensLabel icon="rotate" text="Angle" />}>
          <Segmented
            value={[0, 35, 90, 180].includes(view.yaw) ? view.yaw : -1}
            onChange={(yaw) => set({ yaw, pitch: 8 })}
            options={[
              { id: 0, label: 'Front' },
              { id: 35, label: '¾' },
              { id: 90, label: 'Side' },
              { id: 180, label: 'Back' },
            ]}
          />
        </Field>
        <Field label={<LensLabel icon="lens" text="Lens" />}>
          <Segmented
            value={view.fov}
            onChange={(fov) => set({ fov })}
            options={[
              { id: 50, label: 'Wide' },
              { id: 30, label: 'Normal' },
              { id: 15, label: 'Tele' },
            ]}
          />
        </Field>
      </Section>
    </>
  )
}

/** Iris colors to try in one tap (any other from the picker). */
const EYE_COLORS: [string, string][] = [
  ['Brown', EYE_DEFAULTS.color],
  ['Dark', '#3A2418'],
  ['Hazel', '#8C5A22'],
  ['Green', '#4E8A4A'],
  ['Blue', '#3F7FD0'],
  ['Grey', '#6F7E90'],
]

/** The selected character's eyes as props (Look.eye, eyes.ts): try them here, then copy them into their look (a look
 *  with `eye`, even `eye: {}`, has the painted eyes). */
function EyesPanel({ lab, look, copy, ask }: { lab: LabApi; look: Look; copy: (text: string, what: string) => void; ask?: (code: string) => void }) {
  const { view, set } = lab
  const tried = parseEye(view.eye)
  // Looks without `eye` props still have the old bead eyes: try the painted ones on them first.
  const start = lookEye(look)
  if (!start && !view.eye)
    return (
      <Section title="Eyes" aside={<Toggle on={false} onChange={() => set({ eye: formatEye({ lashes: !!look.lashes }) })} label="Try the new painted eyes" />}>
        <span className="cl-sub">Old bead eyes. Switch on to try the new painted ones.</span>
      </Section>
    )
  const own = withEye(start, tried)
  const p = eyeProps({ lashes: !!look.lashes, ...own }, look.species)
  // The eye every look of their animal gets (eyes.ts EYE_FOR: every bear, dog, elephant, monkey), which lookEye puts
  // back under whatever is pasted; without one, their animal's starting eye for this style (SPECIES_EYE, ROUND_EYE).
  // What to paste is only what differs from that.
  const inherited = lookEye({ ...look, eye: undefined })
  const base = eyeProps({ lashes: !!look.lashes, ...withEye(inherited, { style: p.style }) }, look.species)
  const browBase = browProps(inherited?.brow) ?? BROW_DEFAULTS
  const brow = browProps(own.brow)
  const put = (patch: Partial<EyeProps>) => set({ eye: formatEye({ ...tried, ...patch }) })
  // Another style starts from their animal's eye in it (their own numbers were set for the other one).
  const restyle = (style: EyeProps['style']) => {
    const b = eyeProps({ style }, look.species)
    return { color: b.color, width: b.width, height: b.height, iris: b.iris, irisX: b.irisX, pupil: b.pupil, irisY: b.irisY, hood: b.hood, cheek: b.cheek, tilt: b.tilt, spacing: b.spacing }
  }
  const putBrow = (patch: Partial<BrowProps> | null) => put({ brow: patch && { ...(tried.brow ?? {}), ...patch } })
  // What to paste into their look: only what differs from the standard (lashes stay the look's own field).
  const props: Record<string, unknown> = { ...(p.style !== (inherited?.style ?? EYE_DEFAULTS.style) ? { style: p.style } : {}), ...Object.fromEntries(Object.entries(p).filter(([k, v]) => k !== 'lashes' && k !== 'brow' && k !== 'style' && v !== base[k as keyof EyeProps])) }
  // An inherited eye sets its own lashes, so a change to them goes inside `eye`, not on the look.
  if (inherited && p.lashes !== base.lashes) props.lashes = p.lashes
  if (own.brow === null) props.brow = null
  else if (brow) props.brow = { ...(!inherited?.brow || brow.style !== browBase.style ? { style: brow.style } : {}), ...Object.fromEntries(Object.entries(brow).filter(([k, v]) => k !== 'style' && v !== browBase[k as keyof BrowProps])) }
  const code = `eye: ${JSON.stringify(props).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ').replace(/"/g, "'")}${!inherited && p.lashes !== !!look.lashes ? `, lashes: ${p.lashes}` : ''}`
  const browSlider = (k: keyof typeof BROW_RANGE, label: string, step: number, digits = 2) =>
    brow && <Slider label={label} value={brow[k]} min={BROW_RANGE[k][0]} max={BROW_RANGE[k][1]} step={step} digits={digits} onChange={(v) => putBrow({ [k]: v })} />
  const browColors: [string, string][] = [
    ...(look.hairdo ? [['Hair', look.hairdo.color] as [string, string]] : []),
    ['Brown', BROW_DEFAULTS.color],
    ['Ink', '#2E1A16'],
    ['Fur', look.dark],
    ['White', '#FFFFFF'],
  ].filter(([, c], i, all) => all.findIndex(([, d]) => d.toUpperCase() === c.toUpperCase()) === i) as [string, string][]
  const slider = (k: keyof typeof EYE_RANGE, label: string, step: number, digits = 2) => (
    <Slider label={label} value={p[k]} min={EYE_RANGE[k][0]} max={EYE_RANGE[k][1]} step={step} digits={digits} onChange={(v) => put({ [k]: v })} />
  )
  return (
    <Section
      title="Eyes"
      aside={
        <span style={{ display: 'flex', gap: 10 }}>
          {view.eye && (
            <button className="cl-sub" onClick={() => set({ eye: '' })}>
              Reset
            </button>
          )}
          {ask ? (
            <button className="cl-sub" onClick={() => ask(code)} title={code}>
              Ask agent to save
            </button>
          ) : (
            <button className="cl-sub" onClick={() => copy(code, 'Eye props')} title={code}>
              Copy props
            </button>
          )}
        </span>
      }
    >
      <div className="cl-colors" style={{ marginBottom: 10, alignItems: 'center' }}>
        {EYE_COLORS.map(([name, c]) => (
          <button key={name} className="cl-color" style={{ background: c, boxShadow: p.color.toUpperCase() === c.toUpperCase() ? '0 0 0 2px var(--accent)' : undefined }} title={name} aria-label={`${name} eyes`} onClick={() => put({ color: c })} />
        ))}
        <input type="color" value={p.color} onChange={(e) => put({ color: e.target.value.toUpperCase() })} aria-label="Any eye color" style={{ width: 30, height: 28, border: 0, background: 'none', padding: 0 }} />
      </div>
      <Segmented value={p.style} onChange={(style) => put({ ...restyle(style), style })} options={EYE_STYLES.map((id) => ({ id, label: id === 'painted' ? 'Painted (Kaylee’s)' : 'Round' }))} />
      <div style={{ height: 10 }} />
      {slider('width', 'Width', 0.05)}
      {slider('height', 'Height', 0.05)}
      {slider('iris', 'Iris', 0.03)}
      {slider('irisX', 'Iris to middle', 0.05)}
      {slider('irisY', 'Iris up / down', 0.02)}
      {p.style === 'round' && slider('pupil', 'Pupil', 0.03)}
      {p.style === 'round' && slider('hood', 'Lid down', 0.02)}
      {p.style === 'round' && slider('cheek', 'Smile', 0.02)}
      {slider('tilt', 'Tilt °', 1, 0)}
      {slider('spacing', 'Spacing', 0.02)}
      <Field label="Lashes">
        <Toggle on={p.lashes} onChange={(lashes) => put({ lashes })} label="Lashes" />
      </Field>
      <div className="cl-sub" style={{ margin: '14px 0 8px' }}>
        Brows{own.brow === undefined && brow === null ? ' (the head’s own, if any)' : ''}
      </div>
      {/* (Two rows of three: six don't fit across the panel.) */}
      {[0, 3].map((from) => (
        <div key={from} style={{ marginTop: from ? 6 : 0 }}>
          <Segmented
            value={brow?.style ?? 'none'}
            onChange={(style) => putBrow(style === 'none' ? null : { style })}
            options={[{ id: 'none' as const, label: 'None' }, ...BROW_STYLES.map((id) => ({ id, label: id === 'straight' ? 'Flat' : id[0].toUpperCase() + id.slice(1) }))].slice(from, from + 3)}
          />
        </div>
      ))}
      {brow && (
        <>
          <div className="cl-colors" style={{ margin: '10px 0', alignItems: 'center' }}>
            {browColors.map(([name, c]) => (
              <button key={name} className="cl-color" style={{ background: c, boxShadow: brow.color.toUpperCase() === c.toUpperCase() ? '0 0 0 2px var(--accent)' : undefined }} title={name} aria-label={`${name} brows`} onClick={() => putBrow({ color: c.toUpperCase() })} />
            ))}
            <input type="color" value={brow.color} onChange={(e) => putBrow({ color: e.target.value.toUpperCase() })} aria-label="Any brow color" style={{ width: 30, height: 28, border: 0, background: 'none', padding: 0 }} />
          </div>
          {browSlider('gap', 'Gap', 0.05)}
          {browSlider('thickness', 'Thickness', 0.05)}
          {browSlider('length', 'Length', 0.02)}
          {browSlider('angle', 'Angle °', 1, 0)}
        </>
      )}
    </Section>
  )
}

function LensLabel({ icon, text }: { icon: IconName; text: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--muted)' }}>
      <Icon name={icon} size={14} />
      {text}
    </span>
  )
}

function Colors({ look, copy }: { look: Look; copy: (text: string, what: string) => void }) {
  const list: [string, string][] = [
    ['Fur', look.fur],
    ['Light', look.light],
    ['Dark', look.dark],
    ...(look.ear ? [['Ear', look.ear] as [string, string]] : []),
    ...(look.mane ?? []).map((c, i): [string, string] => [`Mane ${i + 1}`, c]),
    ...(look.hairdo ? [['Hair', look.hairdo.color] as [string, string]] : []),
    ...(look.outfit ? [[`Outfit`, look.outfit.color] as [string, string]] : []),
    ...(look.outfit?.shorts ? [['Shorts', look.outfit.shorts] as [string, string]] : []),
  ]
  return (
    <div className="cl-colors" style={{ marginTop: 12 }}>
      {list.map(([name, c]) => (
        <button key={name} className="cl-color" style={{ background: c }} title={`${name} ${c}`} aria-label={`${name} ${c}`} onClick={() => copy(c, `${name} ${c}`)} />
      ))}
    </div>
  )
}

// ---------------------------------------------------------------- Dad's colors (inside DimSum)

/** The mint his eyelids (dad-model.ts LID) were matched to. */
const PICTURE_MINT = '#D5E6D1'
const FAMILY_LABEL: Record<DadFamily, string> = { mint: 'Mint (fur)', shirt: 'Shirt', lilac: 'Lilac (hooves, tail)', khaki: 'Khaki (shorts)', hair: 'Hair', pink: 'Pink (blush)', cream: 'Cream (muzzle)', horn: 'Horn' }

/** dad-colors.json as it is now, from the dev server (not imported: a save would hot-update these panels). */
async function readDadColors(): Promise<DadColors> {
  const res = await fetch(`${import.meta.env.BASE_URL}${DAD_COLORS_FILE}?t=${Date.now()}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`${DAD_COLORS_FILE}: ${res.status}`)
  const json = (await res.json()) as Record<string, unknown>
  return Object.fromEntries(DAD_FAMILIES.flatMap((k) => (isHexColor(json[k]) ? [[k, json[k].toUpperCase()]] : [])))
}

/**
 * Dad's texture colors (dad-colors.json): pick a family's color, Save writes the file (straight in, or once the agent's
 * turn ends), and Recolor runs `dad.texture` (scripts/dad-texture.mjs): his GLB is rewritten, the studio shows the new
 * Dad beside the old one, and DimSum's drawer shows the texture before and now.
 */
function DadColorsPanel({ lab }: { lab: LabApi }) {
  // The file as the lab last read it; the draft (what the pickers show); what a save is doing.
  const [file, setFile] = useKept<DadColors | null>(lab, 'dad-colors.file', null)
  const [draft, setDraft] = useKept<DadColors>(lab, 'dad-colors.draft', {})
  const [busy, setBusy] = useKept<'' | 'saving' | 'waiting' | 'running'>(lab, 'dad-colors.busy', '')
  const [note, setNote] = useKept(lab, 'dad-colors.note', '')
  const [after, setAfter] = useKept(lab, 'dad-colors.recolor-after', false)
  const recolorAfter = { get current() { return after }, set current(on: boolean) { setAfter(on) } }
  // Read the file again; an untouched draft follows it (your Save, the agent's edit, Undo).
  const reread = () =>
    void readDadColors().then((now) => {
      const was = lab.kept.get('dad-colors.file') as DadColors | null
      const d = lab.kept.get('dad-colors.draft') as DadColors | undefined
      if (!d || !was || DAD_FAMILIES.every((k) => d[k] === was[k])) setDraft(now)
      setFile(now)
    }, (error: unknown) => setNote(`Couldn’t read the colors: ${error instanceof Error ? error.message : String(error)}`))
  useEffect(() => {
    if (!file) reread()
  }, [])
  const mine = (files: string[]) => files.includes(DAD_COLORS_FILE)
  useLabEvent<{ changed: string[]; unknown?: boolean }>(LAB_EVENTS.files, ({ changed, unknown }) => (unknown || mine(changed)) && reread())
  useLabEvent<LabTurn>(LAB_EVENTS.turnFinished, (turn) => mine((turn.changedFiles ?? []).map((f) => f.path)) && reread())
  const from = file ?? {}
  const changed = file ? DAD_FAMILIES.filter((k) => draft[k] !== file[k]) : []

  const recolor = () => {
    setBusy('running')
    setNote('Recoloring… (the drawer below shows it)')
    callLabOrThrow<RunResult>(LAB_METHODS.run, { taskId: 'dad.texture', args: {} }).then(
      (r) => {
        if ('error' in r || 'refused' in r) {
          setBusy('')
          setNote('error' in r ? `Not recolored: ${r.error}` : `Not recolored: missing ${r.missing.join(', ')}`)
        }
      },
      (error: unknown) => {
        setBusy('')
        setNote(`Not recolored: ${error instanceof Error ? error.message : String(error)}`)
      },
    )
  }
  const saved = (r: SaveColorsResult) => {
    if (!r.saved) {
      recolorAfter.current = false
      setBusy('')
      setNote(`Not saved: ${r.message}`)
      return
    }
    lab.toast('Saved into dad-colors.json')
    reread()
    if (recolorAfter.current) {
      recolorAfter.current = false
      recolor()
    } else {
      setBusy('')
      setNote('Saved. Recolor to see him in them.')
    }
  }
  const save = (thenRecolor: boolean) => {
    if (!changed.length) return thenRecolor ? recolor() : undefined
    recolorAfter.current = thenRecolor
    setBusy('saving')
    setNote('')
    const to = Object.fromEntries(changed.map((k) => [k, draft[k]]))
    const was = Object.fromEntries(changed.map((k) => [k, from[k]]))
    callLabOrThrow<SaveColorsResult | Queued>(LAB_METHODS.saveColors, { to, from: was }).then(
      (r) => {
        if (isQueued(r)) {
          setBusy('waiting')
          setNote(`${QUEUED_NOTE}.`)
        } else saved(r)
      },
      (error: unknown) => {
        recolorAfter.current = false
        setBusy('')
        setNote(`Not saved: ${error instanceof Error ? error.message : String(error)}`)
      },
    )
  }
  useLabSaved((n) => {
    if (n.method === LAB_METHODS.saveColors && busy === 'waiting') saved(n.result)
  })
  // The recolor's end (ours, or one the agent ran).
  useLabEvent<{ taskId: string; state: string; error?: string }>(LAB_EVENTS.taskFinished, (run) => {
    if (run.taskId !== 'dad.texture') return
    setBusy('')
    setNote(run.state === 'succeeded' ? 'Recolored: the new Dad stands beside the old one.' : `Not recolored: ${run.error ?? run.state}`)
  })
  if (!file) return null

  return (
    <Section
      title="Colors"
      aside={
        changed.length ? (
          <button className="cl-sub" onClick={() => setDraft(file)} disabled={!!busy}>
            Reset
          </button>
        ) : undefined
      }
    >
      <div className="cl-sub" style={{ marginBottom: 8 }}>
        His texture’s colors (dad-colors.json). Recolor rewrites dad.glb.
      </div>
      <div className="cl-kv" style={{ alignItems: 'center' }}>
        {DAD_FAMILIES.map((k) => (
          <label key={k} style={{ display: 'contents' }}>
            <span style={{ fontWeight: draft[k] !== file[k] ? 700 : undefined }}>{FAMILY_LABEL[k]}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="color"
                value={(draft[k] ?? '#000000').toLowerCase()}
                onChange={(e) => setDraft((d) => ({ ...d, [k]: e.target.value.toUpperCase() }))}
                aria-label={`Dad's ${k} color`}
                disabled={!!busy}
                style={{ width: 36, height: 26, border: 0, background: 'none', padding: 0 }}
              />
              <code style={{ fontSize: 11, color: 'var(--muted)' }}>{draft[k]}</code>
            </span>
          </label>
        ))}
      </div>
      {draft.mint !== PICTURE_MINT && (
        <div className="cl-sub" style={{ marginTop: 8 }}>
          His eyelids are a color in code (dad-model.ts LID), matched by eye to the mint {PICTURE_MINT}: ask the agent to match them to the new one.
        </div>
      )}
      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        <button className="cl-btn" onClick={() => save(false)} disabled={!!busy || !changed.length}>
          {busy === 'saving' ? 'Saving…' : busy === 'waiting' ? 'Waiting…' : 'Save'}
        </button>
        <button className="cl-btn primary" onClick={() => save(true)} disabled={!!busy}>
          {busy === 'running' ? 'Recoloring…' : changed.length ? 'Save and recolor' : 'Recolor'}
        </button>
      </div>
      {note && (
        <div className="cl-sub" role="status" style={{ marginTop: 6 }}>
          {note}
        </div>
      )}
    </Section>
  )
}

// ---------------------------------------------------------------- bottom: say a line

export function LineBar({ lab }: { lab: LabApi }) {
  const { entry } = lab
  const lines = useMemo(() => linesFor(entry), [entry])
  const [text, setText] = useState('')
  useEffect(() => {
    setText('')
  }, [entry.id])
  const q = text.trim().toLowerCase()
  const selected = lines.find((l) => lineText(l) === text)
  const matching = q && !selected ? lines.filter((l) => lineText(l).toLowerCase().includes(q)) : lines
  const chosen: Line | undefined = selected ?? matching[0]
  const voice = voiceLabel(entry)
  const mute = !lines.length
  const play = () => chosen && lab.studio.current?.speak(lineText(chosen))
  const placeholder = entry.kind === 'kaylee' ? "Your unicorn doesn't talk (she giggles)" : !entry.voice ? `${entry.name} has no voice` : mute ? `No lines for ${entry.name} yet` : `Pick a line for ${entry.name} to say...`
  return (
    <div className="cl-card cl-linebar">
      <div className="cl-linebar-text">
        <input
          value={text}
          disabled={mute}
          placeholder={placeholder}
          aria-label="Line to say"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') play()
          }}
        />
      </div>
      <div className="cl-linebar-row">
        <IconButton icon="x" label="Stop talking" onClick={() => stopSpeaking()} disabled={mute} />
        <Select
          value={chosen ? lineText(chosen) : ''}
          up
          icon={<Icon name="volume" size={15} />}
          label={`Lines (${mute ? 0 : matching.length})`}
          onChange={(t) => setText(t)}
          options={matching.map((l) => ({ id: lineText(l), label: <span style={{ whiteSpace: 'normal', minWidth: 220 }}>{lineText(l)}</span> }))}
        />
        <span style={{ flex: 1 }} />
        {voice && <span className="cl-sub" style={{ whiteSpace: 'nowrap' }}>{voice}</span>}
        <button className="cl-send" aria-label="Say it" title="Say it" disabled={!chosen} onClick={play}>
          <Icon name="up" size={17} />
        </button>
      </div>
    </div>
  )
}

/** Kaylee's own look (the wardrobe's things and paint, characters/style.ts): one chip row per drawer, one swatch row
 *  per part she can paint. */
function LookPanel({ look, set }: { look: string; set: (look: string) => void }) {
  const style = parseLook(look)
  return (
    <Section title="Look" aside={look ? <button className="cl-sub" onClick={() => set('')}>Clear</button> : undefined}>
      {SLOTS.map((slot) => (
        <div key={slot} className="cl-chips" style={{ marginBottom: 6 }}>
          <span className="cl-sub" style={{ width: 48, textTransform: 'capitalize' }}>{slot}</span>
          {ITEMS.filter((i) => i.slot === slot).map((i) => {
            const on = style.on[slot] === i.id
            return (
              <button key={i.id} className="cl-chip" aria-pressed={on} onClick={() => set(formatLook(withItem(style, i.id, !on)))}>
                {i.id}
              </button>
            )
          })}
        </div>
      ))}
      {PAINT_PARTS.map((part) => (
        <div key={part} className="cl-chips" style={{ marginBottom: 6 }}>
          <span className="cl-sub" style={{ width: 48, textTransform: 'capitalize' }}>{part}</span>
          {PAINT_COLORS.map((c) => (
            <button key={c} className="cl-chip" aria-pressed={paintOf(style, part) === c} aria-label={`${part} ${c}`} title={PAINTS[c].name} onClick={() => set(formatLook(withPaint(style, part, c)))} style={{ background: PAINTS[c].hex, minWidth: 28, color: 'transparent' }}>
              {c}
            </button>
          ))}
        </div>
      ))}
    </Section>
  )
}
