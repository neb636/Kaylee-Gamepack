// The character lab's inspector: what you can do with whoever is on the turntable, a tab each.
//   Move    poses, footwork, actions (with a filmstrip), slow motion, the turntable
//   Face    Koh Samet's living feelings, the nine expressions (ExpressionSheet.tsx) and eyes that follow the pointer
//   Look    who they are, their variations, colors, eyes (Eyes.tsx), and Kaylee's wardrobe
//   Voice   every line they say, in their own voice
//   Studio  the backdrop, the light, the lens and what the studio shows
// CharacterLab.tsx owns the state; these only draw it and call back.
import { useEffect, useMemo, useState } from 'react'
import { lineText, stopSpeaking, useTimers } from '../../../../sdk'
import { DAD_EYE } from '../characters/dad-head'
import { KAYLEE_EYE } from '../characters/kaylee-model'
import { MOM_EYE } from '../characters/mom-model'
import { WEARABLES, type Look } from '../characters/looks'
import { formatLook, ITEMS, PAINT_COLORS, PAINT_PARTS, PAINTS, paintOf, parseLook, SLOTS, withItem, withPaint, type ShowPose } from '../characters/style'
import type { Pose } from '../characters/types'
import { lookEye } from '../../../engine3d/characters/eyes'
import { toyEye } from '../../../engine3d/characters/toyEyes'
import { TUNE } from '../../../engine3d/tune'
import { offers, useLabHost } from '../../../labs/bridge/host'
import { DAD_FAMILIES, LAB_METHODS, type DadFamily } from '../../../labs/bridge/protocol'
import { Button, Chip, Field, Icon, IconButton, SearchField, Section, Segmented, Slider, Toggle, type IconName } from '../../../labs/ui'
import { BACKDROPS, type LabApi } from './api'
import { countryOf, GROUPS, linesFor, livingHere, sourceOf, variantsFor, voiceLabel, type Variant } from './catalog'
import { editedColors, useDadColors } from './dadColors'
import { EyesPanel } from './Eyes'
import { ExpressionSheet } from './ExpressionSheet'
import { FEELINGS } from '../../../engine3d/characters/living/emotions'
import { speciesName } from './facets'
import { POSES, type Action, type Hideable } from './studio'

export type InspectorTab = 'move' | 'face' | 'look' | 'voice' | 'studio'
export const INSPECTOR_TABS: { id: InspectorTab; label: string; icon: IconName }[] = [
  { id: 'move', label: 'Move', icon: 'move' },
  { id: 'face', label: 'Face', icon: 'smile' },
  { id: 'look', label: 'Look', icon: 'shirt' },
  { id: 'voice', label: 'Voice', icon: 'volume' },
  { id: 'studio', label: 'Studio', icon: 'sun' },
]

export function Inspector({ lab, tab, film, loop, setLoop }: { lab: LabApi; tab: InspectorTab; film: string[]; loop: boolean; setLoop: (on: boolean) => void }) {
  if (tab === 'face') return <FaceTab lab={lab} />
  if (tab === 'look') return <LookTab lab={lab} />
  if (tab === 'voice') return <VoiceTab key={lab.entry.id} lab={lab} />
  if (tab === 'studio') return <StudioTab lab={lab} />
  return <MoveTab lab={lab} film={film} loop={loop} setLoop={setLoop} />
}

// ---------------------------------------------------------------- Move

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

function MoveTab({ lab, film, loop, setLoop }: { lab: LabApi; film: string[]; loop: boolean; setLoop: (on: boolean) => void }) {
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
      <Section title="Actions" aside={<span className="cl-sub">{view.ids.length > 1 ? 'Everyone on stage' : 'Tap them to say hi'}</span>}>
        <div className="cl-chips">
          {ACTIONS.map((a) => (
            <Chip key={a.id} data-action={a.id} onClick={() => play(a.id)} disabled={entry.kind === 'critter' && ['cheer', 'heart', 'silly'].includes(a.id)}>
              {a.label}
            </Chip>
          ))}
        </div>
        <div className="cl-film" aria-label="Filmstrip of the last action">
          {film.length ? film.map((f, i) => <img key={i} src={f} alt="" />) : <span className="cl-film-empty">Play an action to film it</span>}
        </div>
        <Field label="Repeat">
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
        </Field>
        <Field label="Slow motion">
          <Toggle on={view.slow} onChange={(slow) => set({ slow })} label="Slow motion" />
        </Field>
      </Section>
      <Section title="Pose" aside={!can.length ? <span className="cl-sub">Critters don’t pose</span> : undefined}>
        {can.length > 0 && (
          <div className="cl-chips">
            {ALL_POSES.filter((p) => entry.kind === 'kaylee' || can.includes(p)).map((p) => (
              <Chip key={p} aria-pressed={view.pose === p || (!can.includes(view.pose) && p === 'stand')} disabled={!can.includes(p)} onClick={() => set({ pose: p, pace: 'still' })}>
                {POSE_LABEL[p]}
              </Chip>
            ))}
          </div>
        )}
      </Section>
      {can.length > 0 && (
        <Section title="Footwork">
          <Segmented
            value={view.pace}
            onChange={(pace) => set({ pace, pose: 'stand' })}
            options={[
              { id: 'still', label: 'Still' },
              { id: 'walk', label: 'Walk' },
              { id: 'run', label: 'Run' },
            ]}
          />
        </Section>
      )}
      {entry.kind === 'kaylee' && (
        <Section title="Show off" aside={<span className="cl-sub">Her pose when a thing goes on</span>}>
          <div className="cl-chips">
            {SHOW_POSES.map((p) => (
              <Chip key={p} data-show={p} title={ITEMS.filter((i) => i.pose === p).map((i) => i.name).join(', ')} onClick={() => lab.studio.current?.showOff(p)}>
                {p[0].toUpperCase() + p.slice(1)}
              </Chip>
            ))}
          </div>
        </Section>
      )}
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
          <Chip title="Seconds per turn" onClick={() => set({ spinSecs: view.spinSecs === 4 ? 8 : view.spinSecs === 8 ? 16 : 4, spin: true })}>
            <Icon name="clock" size={14} />
            {view.spinSecs}s
          </Chip>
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

// ---------------------------------------------------------------- Face

function FaceTab({ lab }: { lab: LabApi }) {
  const { view, set, entry } = lab
  return (
    <>
      {livingHere(entry) && (
        <Section title="Living face" aside={<span className="cl-sub">Koh Samet</span>}>
          <div className="cl-chips">
            {FEELINGS.map((f) => (
              <Chip key={f} aria-pressed={view.feeling === f} onClick={() => set({ feeling: view.feeling === f ? null : f, expression: 'neutral', ...(view.shot === 'body' ? { shot: 'face' as const, zoom: 1.35 } : {}) })}>
                {f}
              </Chip>
            ))}
          </div>
          <div className="cl-sub">Each one plays from start to end, then again. Tap it off for the everyday face.</div>
        </Section>
      )}
      <ExpressionSheet key={entry.id} lab={lab} />
      {entry.kind !== 'critter' && (
        <Section title="Eyes">
          <Field label="Follow the pointer">
            <Toggle on={view.tool === 'look'} onChange={(on) => set({ tool: on ? 'look' : 'select' })} label="Eyes follow the pointer" />
          </Field>
          <div className="cl-sub">Move over the stage and they look at it. Their shape and color are in Look.</div>
        </Section>
      )}
    </>
  )
}

// ---------------------------------------------------------------- Look

/** Dad's, Mom's and Kaylee's own eyes, and the name and file to save them under. */
const MODEL_EYES: Record<string, { eye: typeof DAD_EYE; name: string; file: string }> = {
  nick: { eye: DAD_EYE, name: 'DAD_EYE', file: 'src/world/places/thailand/characters/dad-head.ts' },
  ji: { eye: MOM_EYE, name: 'MOM_EYE', file: 'src/world/places/thailand/characters/mom-model.ts' },
  kaylee: { eye: KAYLEE_EYE, name: 'KAYLEE_EYE', file: 'src/world/places/thailand/characters/kaylee-model.ts' },
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x))

function LookTab({ lab }: { lab: LabApi }) {
  const { view, set, entry } = lab
  const look = entry.look
  const start = look ? lookEye(look) : entry.toyFace ? toyEye(entry.toyFace) : MODEL_EYES[entry.id]?.eye
  const eyeSource = entry.toyFace ? 'src/world/engine3d/characters/toyEyes.ts' : entry.toy ? 'src/world/places/china/characters/looks.ts' : MODEL_EYES[entry.id]?.file ?? sourceOf(entry)
  const framed = useLabHost().status === 'framed'
  const source = sourceOf(entry)
  const scene = GROUPS.find((g) => g.id === entry.group)!.name
  return (
    <>
      <Section
        title={
          // The name copies who this is and where they live, ready to paste into a prompt.
          <button
            className="cl-path cl-name"
            onClick={() => lab.copy(`${entry.name} (${entry.id}, ${speciesName(entry.species).toLowerCase()}, ${scene}): ${entry.who}. ${source}`, 'Character')}
            title={`Copy ${entry.name} for a prompt`}
            aria-label={`Copy ${entry.name} for a prompt`}
          >
            <span>{entry.name}</span>
            <Icon name="copy" size={13} />
          </button>
        }
        aside={<span className="cl-sub">{speciesName(entry.species)}</span>}
      >
        <div className="cl-who">{entry.who}</div>
        <div className="cl-kv">
          <span>Scene</span>
          <span>{scene}</span>
          {look ? (
            <>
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
              <span>{entry.kind === 'critter' ? 'its own builder' : 'a 3D model'}</span>
            </>
          )}
          <span>Voice</span>
          <span>{entry.voice ? `${entry.voice} (${voiceLabel(entry) ?? '?'})` : 'none'}</span>
          <span>File</span>
          <button className="cl-path" onClick={() => lab.copy(source, 'Path')} title={`Copy the path: ${source}`}>
            <span>{source.replace(/^src\/world\/places\//, '')}</span>
            <Icon name="copy" size={13} />
          </button>
        </div>
        {look && <Colors look={look} copy={lab.copy} />}
      </Section>
      <Variations lab={lab} />
      {entry.id === 'nick' && framed && offers(LAB_METHODS.saveColors) && <DadColorsPanel lab={lab} />}
      {/* (Keyed: a change still held back when another character is picked is dropped, not given to them.) */}
      {start && <EyesPanel key={entry.id} lab={lab} start={start} ask={lab.ask && ((code) => lab.ask!(`Save these eye props for ${entry.name} (${entry.id}) in ${eyeSource}. ${entry.toyFace ? 'Update its entry in pairs.' : MODEL_EYES[entry.id] ? `Replace ${MODEL_EYES[entry.id].name}, keeping its style.` : 'Replace its Look.eye overrides.'}\n${code}`))} />}
      {entry.kind === 'kaylee' && (
        <Section title="Wearables" aside={view.wear.length ? <button className="cl-sub" onClick={() => set({ wear: [] })}>Clear</button> : undefined}>
          <div className="cl-chips">
            {WEARABLES.map((w) => (
              <Chip key={w} aria-pressed={view.wear.includes(w)} onClick={() => set({ wear: view.wear.includes(w) ? view.wear.filter((x) => x !== w) : [...view.wear, w] })}>
                {w}
              </Chip>
            ))}
          </div>
        </Section>
      )}
      {entry.kind === 'kaylee' && <LookPanel look={view.look} set={(look) => set({ look })} />}
    </>
  )
}

/** Portraits of a character's variations: Kaylee's outfits, the kids of a group, a fox in summer and in winter. */
function Variations({ lab }: { lab: LabApi }) {
  const timers = useTimers()
  const { entry, view } = lab
  const variants = useMemo(() => variantsFor(entry), [entry])
  const [thumbs, setThumbs] = useState<string[] | null>(null)
  // The set they belong to (the same pictures for each of its members).
  const set = entry.kind === 'kaylee' ? 'outfits' : (entry.set ?? '')
  useEffect(() => {
    if (!variants.length) return
    setThumbs(null)
    // Shot after the tab shows, so the tap feels instant; the studio may still be loading on a direct link.
    let tries = 0
    let id = 0
    const shoot = () => {
      const studio = lab.studio.current
      if (!studio) {
        if (tries++ < 40) id = timers.later(shoot, 150)
        return
      }
      try {
        setThumbs(studio.thumbs(entry, variants))
      } catch {
        setThumbs(null)
      }
    }
    id = timers.later(shoot, 30)
    return () => timers.cancel(id)
    // (`set`, not `entry`: stepping through a group keeps its pictures.)
  }, [set, view.bg, lab.studio]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!variants.length) return null
  const isOn = (v: Variant) => (v.entry ? v.entry === view.selected : sameSet(v.wear ?? [], view.wear))
  const index = variants.findIndex(isOn)
  return (
    <Section
      title={entry.kind === 'kaylee' ? 'Outfits' : 'Variations'}
      aside={
        <span className="cl-sub">
          {index + 1 || '–'} of {variants.length}
        </span>
      }
    >
      <div className="cl-tiles" role="group" aria-label={entry.kind === 'kaylee' ? 'Outfits' : 'Variations'}>
        {variants.map((v, i) => (
          <button key={v.label} className="cl-tile" aria-pressed={isOn(v)} onClick={() => (v.entry ? lab.select(v.entry) : lab.set({ wear: v.wear ?? [] }))} aria-label={v.label}>
            {thumbs?.[i] ? <img src={thumbs[i]} alt="" /> : null}
            <small>{v.label}</small>
          </button>
        ))}
      </div>
    </Section>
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

const FAMILY_LABEL: Record<DadFamily, string> = { mint: 'Fur', shirt: 'Shirt', lilac: 'Hooves', khaki: 'Shorts', hair: 'Hair', pink: 'Ear pink', cream: 'Muzzle', horn: 'Horn' }

/**
 * Dad's main colors (dad-colors.json, which his code reads): pick one and Save writes the file (straight in, or once the
 * agent's turn ends); the studio then builds him again in it. The state lives in the lab's store.
 */
function DadColorsPanel({ lab }: { lab: LabApi }) {
  const store = lab.dadColors
  const s = useDadColors(store)
  useEffect(() => {
    if (!store.get().file) void store.reread()
  }, [store])
  const { file, draft, busy, note } = s
  if (!file) return null
  const edited = editedColors(s)
  return (
    <Section
      title="Colors"
      aside={
        edited.length ? (
          <button className="cl-sub" onClick={() => store.reset()} disabled={!!busy}>
            Reset
          </button>
        ) : undefined
      }
    >
      <div className="cl-sub" style={{ marginBottom: 8 }}>
        His main colors (dad-colors.json).
      </div>
      <div className="cl-kv" style={{ alignItems: 'center' }}>
        {DAD_FAMILIES.map((k) => (
          <label key={k} style={{ display: 'contents' }}>
            <span style={{ fontWeight: edited.includes(k) ? 700 : undefined }}>{FAMILY_LABEL[k]}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <input
                type="color"
                value={(draft[k] ?? '#000000').toLowerCase()}
                onChange={(e) => store.pick(k, e.target.value)}
                aria-label={`Dad's ${k} color`}
                disabled={!!busy}
                style={{ width: 36, height: 26, border: 0, background: 'none', padding: 0 }}
              />
              <code style={{ fontSize: 11, color: 'var(--muted)' }}>{draft[k]}</code>
            </span>
          </label>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
        <Button primary onClick={() => store.save()} disabled={!!busy || !edited.length}>
          {busy === 'saving' ? 'Saving…' : busy === 'waiting' ? 'Waiting…' : 'Save'}
        </Button>
      </div>
      {note && (
        <div className="cl-sub" role="status" style={{ marginTop: 6 }}>
          {note}
        </div>
      )}
    </Section>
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
              <Chip key={i.id} aria-pressed={on} onClick={() => set(formatLook(withItem(style, i.id, !on)))}>
                {i.id}
              </Chip>
            )
          })}
        </div>
      ))}
      {PAINT_PARTS.map((part) => (
        <div key={part} className="cl-chips" style={{ marginBottom: 6 }}>
          <span className="cl-sub" style={{ width: 48, textTransform: 'capitalize' }}>{part}</span>
          {PAINT_COLORS.map((c) => (
            <Chip key={c} aria-pressed={paintOf(style, part) === c} aria-label={`${part} ${c}`} title={PAINTS[c].name} onClick={() => set(formatLook(withPaint(style, part, c)))} style={{ background: PAINTS[c].hex, minWidth: 28, color: 'transparent' }}>
              {c}
            </Chip>
          ))}
        </div>
      ))}
    </Section>
  )
}

// ---------------------------------------------------------------- Voice

function VoiceTab({ lab }: { lab: LabApi }) {
  const { entry } = lab
  const lines = useMemo(() => linesFor(entry), [entry])
  const [q, setQ] = useState('')
  const [said, setSaid] = useState<string | null>(null)
  const voice = voiceLabel(entry)
  const find = q.trim().toLowerCase()
  const shown = find ? lines.filter((l) => lineText(l).toLowerCase().includes(find)) : lines
  const say = (text: string) => {
    setSaid(text)
    lab.studio.current?.speak(text)
  }
  if (!lines.length)
    return (
      <Section title="Voice">
        <div className="cl-quiet">
          <Icon name="volume" size={22} />
          <strong>{entry.kind === 'kaylee' ? 'Your unicorn doesn’t talk' : !entry.voice ? `${entry.name} has no voice` : `No lines for ${entry.name} yet`}</strong>
          <span className="cl-sub">{entry.kind === 'kaylee' ? 'She giggles and cheers: try the actions in Move.' : !entry.voice ? 'Characters with lines have a speaker in their country’s cast.json.' : 'Their speaker is in cast.json; lines.ts has nothing for them to say.'}</span>
        </div>
      </Section>
    )
  return (
    <>
      <Section
        title={`${lines.length} ${lines.length === 1 ? 'line' : 'lines'}`}
        aside={
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {voice && <span className="cl-sub">{voice}</span>}
            <IconButton icon="stop" label="Stop talking" small fill onClick={() => stopSpeaking()} />
          </span>
        }
      >
        {lines.length > 6 && (
          <SearchField className="cl-find" value={q} onChange={setQ} placeholder="Find a line" aria-label="Find a line">
            {q && (
              <button type="button" aria-label="Clear" onClick={() => setQ('')}>
                <Icon name="x" size={13} />
              </button>
            )}
          </SearchField>
        )}
        <div className="cl-lines">
          {shown.map((l) => {
            const text = lineText(l)
            return (
              <button key={text} className="cl-line" aria-pressed={said === text} onClick={() => say(text)}>
                <Icon name="play" size={13} fill />
                <span>{text}</span>
              </button>
            )
          })}
          {!shown.length && <div className="cl-sub">No line with “{q.trim()}”.</div>}
        </div>
      </Section>
      {entry.voice && (
        <Section title="In the dialogue lab">
          <div className="cl-sub" style={{ marginBottom: 8 }}>
            How their voice is made, and every line in the scenes it belongs to.
          </div>
          <Button onClick={() => (location.hash = `#/world/dialogue/${countryOf(entry)}/@${encodeURIComponent(entry.voice!)}`)}>
            <Icon name="dialogue" size={15} /> Open {entry.name}’s voice
          </Button>
        </Section>
      )}
    </>
  )
}

// ---------------------------------------------------------------- Studio

function StudioTab({ lab }: { lab: LabApi }) {
  const { view, set } = lab
  const [, bump] = useState(0)
  const tune = (k: 'ambient' | 'sun', v: number) => {
    TUNE[k] = v
    lab.studio.current?.retune()
    bump((n) => n + 1)
  }
  const light = { ambient: TUNE.ambient, sun: TUNE.sun }
  const shows: { id: Hideable; name: string }[] = [
    { id: 'floor', name: 'Floor' },
    { id: 'shadow', name: 'Blob shadows' },
    { id: 'sun', name: 'Key light' },
    { id: 'ambient', name: 'Fill light' },
  ]
  const flip = (id: Hideable) => set({ hide: view.hide.includes(id) ? view.hide.filter((h) => h !== id) : [...view.hide, id] })
  return (
    <>
      <Section title="Backdrop">
        <div className="cl-swatches">
          {BACKDROPS.map((b) => (
            <button key={b.id} className="cl-swatch" aria-pressed={view.bg === b.color} style={{ background: b.color }} onClick={() => set({ bg: b.color })} aria-label={b.label}>
              <small style={b.id === 'night' ? { color: 'rgba(255,255,255,.8)' } : undefined}>{b.label}</small>
            </button>
          ))}
        </div>
      </Section>
      <Section
        title="Camera"
        aside={
          <button className="cl-sub" onClick={lab.recenter}>
            Reset
          </button>
        }
      >
        <Field label="Shot">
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
        <Field label="Angle">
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
        <Field label="Lens">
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
        <div className="cl-sub cl-readout">
          {view.yaw}° round · {view.pitch}° up · {Math.round(view.zoom * 100)}% · {view.fov}° lens
        </div>
      </Section>
      <Section
        title="Light"
        aside={
          lab.ask ? (
            <button className="cl-sub" onClick={() => lab.ask!(`Save the character lab's light as the game's: in src/world/engine3d/tune.ts set TUNE ${JSON.stringify(light).replace(/"/g, '').replace(/,/g, ', ').replace(/:/g, ': ')} (every 3D scene uses it).`)}>
              Ask agent to save
            </button>
          ) : (
            <button className="cl-sub" onClick={() => lab.copy(JSON.stringify(light), 'Values')}>
              Copy values
            </button>
          )
        }
      >
        <Slider label="Ambient" value={TUNE.ambient} min={0} max={1} step={0.01} onChange={(v) => tune('ambient', v)} />
        <Slider label="Sun" value={TUNE.sun} min={0} max={1} step={0.01} onChange={(v) => tune('sun', v)} />
      </Section>
      <Section title="Show">
        {shows.map((s) => (
          <Field key={s.id} label={s.name}>
            <Toggle on={!view.hide.includes(s.id)} onChange={() => flip(s.id)} label={s.name} />
          </Field>
        ))}
      </Section>
    </>
  )
}
