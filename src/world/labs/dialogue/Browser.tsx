// The dialogue lab's left column: browse by Scenes (each country, its mini-games), by Characters (everyone with a
// cast.json voice, grouped by country, Sparkle first) or by Voices (the catalog: every voice there is to pick from),
// with a search over all three. On a narrow screen it slides over.
import { useEffect, useMemo, useRef, useState } from 'react'
import { DEVICE } from '../../../sdk/device'
import { providerOf } from '../../../sdk/voice-request'
import { Icon, Segmented } from '../ui'
import { EVERYWHERE, type Character, type Script } from './script'
import { Avatar, ProviderBadge, voiceLabel } from './parts'
import { VOICES, voiceKey } from './VoiceCatalog'

export type Mode = 'scenes' | 'characters' | 'voices'

export function Browser({
  mode,
  setMode,
  places,
  scripts,
  characters,
  place,
  group,
  character,
  onScene,
  onCharacter,
  onVoice,
  voice,
  onDevice,
}: {
  mode: Mode
  setMode: (m: Mode) => void
  places: { id: string; name: string }[]
  scripts: Map<string, Script>
  characters: Character[] | null
  place: string
  group?: string
  /** The open character: `home/id`. */
  character?: string
  onScene: (place: string, group: string) => void
  onCharacter: (c: Character) => void
  /** The catalog's open voice (`openai:coral`) and how to open one. */
  voice?: string
  onVoice: (key: string) => void
  onDevice: (d: string) => void
}) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const q = query.trim().toLowerCase()
  const isOpen = (id: string) => open[id] ?? (id === place || id === EVERYWHERE || !!q)
  const toggle = (id: string) => setOpen((o) => ({ ...o, [id]: !isOpen(id) }))

  const byHome = useMemo(() => {
    const m = new Map<string, Character[]>()
    for (const c of characters ?? []) {
      const s = c.speaker
      if (q && ![s.name, s.id, s.voice, voiceLabel(s), providerOf(s.config)].some((t) => t.toLowerCase().includes(q))) continue
      m.set(c.home, [...(m.get(c.home) ?? []), c])
    }
    return m
  }, [characters, q])

  // Keep what's open in view (Nan › Salt sits far down Thailand's list).
  const tree = useRef<HTMLElement>(null)
  const ready = mode === 'scenes' ? scripts.has(place) : mode === 'voices' || !!characters
  useEffect(() => {
    tree.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [mode, place, group, character, voice, ready])

  const homes = [{ id: EVERYWHERE, name: '✨ Everywhere' }, ...places]
  return (
    <aside className="cl-card dl-browser">
      <div className="dl-browser-head">
        <Segmented
          value={mode}
          options={[
            { id: 'scenes', label: 'Scenes' },
            { id: 'characters', label: 'Characters' },
            { id: 'voices', label: 'Voices' },
          ]}
          onChange={setMode}
        />
        <label className="dl-search">
          <Icon name="search" size={14} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={mode === 'scenes' ? 'Find a game' : mode === 'voices' ? 'Find a voice (Thai, child…)' : 'Find a character or voice'} />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Clear">
              <Icon name="x" size={12} />
            </button>
          )}
        </label>
      </div>

      <nav className="dl-tree" ref={tree}>
        {mode === 'scenes' &&
          places.map((p) => {
            const s = scripts.get(p.id)
            const groups = (s?.groups ?? []).filter((g) => !q || g.label.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))
            if (q && s && !groups.length) return null
            return (
              <div key={p.id} className="dl-branch">
                <button className="dl-place" aria-expanded={isOpen(p.id)} onClick={() => toggle(p.id)}>
                  <Icon name="chevron" size={13} />
                  <span>{p.name}</span>
                  <span className="cl-sub">{s ? s.lines.length : ''}</span>
                </button>
                {isOpen(p.id) &&
                  (s ? (
                    groups.map((g) => (
                      <button key={g.id} className={`dl-leaf${g.id.includes('.') ? ' sub' : ''}`} aria-current={p.id === place && g.id === group} onClick={() => onScene(p.id, g.id)}>
                        <span className="cm-ellipsis">{g.label.split(' › ').pop()}</span>
                        <span className="cl-sub">{g.count}</span>
                      </button>
                    ))
                  ) : (
                    <span className="dl-leaf cl-sub">Loading…</span>
                  ))}
              </div>
            )
          })}

        {mode === 'characters' &&
          (!characters ? (
            <span className="dl-leaf cl-sub">Loading every cast…</span>
          ) : (
            homes.map((h) => {
              const list = byHome.get(h.id)
              if (!list?.length) return null
              return (
                <div key={h.id} className="dl-branch">
                  <button className="dl-place" aria-expanded={isOpen(h.id)} onClick={() => toggle(h.id)}>
                    <Icon name="chevron" size={13} />
                    <span>{h.name}</span>
                    <span className="cl-sub">{list.length}</span>
                  </button>
                  {isOpen(h.id) &&
                    list.map((c) => (
                      <button key={c.speaker.id} className={`dl-person${c.lines.length ? '' : ' quiet'}`} aria-current={character === `${c.home}/${c.speaker.id}`} onClick={() => onCharacter(c)}>
                        <Avatar id={c.speaker.id} speaker={c.speaker} size={24} />
                        <span className="dl-person-name">
                          <span className="cm-ellipsis">{c.speaker.name}</span>
                          <span className="dl-voice cm-ellipsis">{providerOf(c.speaker.config) === 'elevenlabs' ? <ProviderBadge speaker={c.speaker} small /> : voiceLabel(c.speaker)}</span>
                        </span>
                        <span className="cl-sub">{c.lines.length}</span>
                      </button>
                    ))}
                </div>
              )
            })
          ))}
        {mode === 'voices' &&
          (['openai', 'elevenlabs'] as const).map((p) => {
            const list = VOICES.filter((v) => v.provider === p && (!q || [v.name, v.voice, v.description ?? '', ...Object.values(v.labels ?? {})].some((t) => t.toLowerCase().includes(q))))
            if (!list.length) return null
            const users = (k: string) => (characters ?? []).filter((c) => voiceKey(c.speaker.config) === k).length
            return (
              <div key={p} className="dl-branch">
                <span className="dl-place">
                  <span>{p === 'openai' ? 'OpenAI' : 'ElevenLabs'}</span>
                  <span className="cl-sub">{list.length}</span>
                </span>
                {list.map((v) => {
                  const k = voiceKey(v)
                  const n = users(k)
                  return (
                    <button key={k} className="dl-leaf" aria-current={voice === k} onClick={() => onVoice(k)} title={v.description}>
                      <span className="cm-ellipsis">{v.name}</span>
                      <span className="cl-sub">{n ? `${n} cast` : ''}</span>
                    </button>
                  )
                })}
              </div>
            )
          })}
      </nav>

      <div className="dl-browser-foot">
        <span className="cl-sub">Words for</span>
        <Segmented
          value={DEVICE}
          options={[
            { id: 'touch', label: 'iPad' },
            { id: 'mouse', label: 'Mac' },
          ]}
          onChange={(d) => d !== DEVICE && onDevice(d)}
        />
      </div>
    </aside>
  )
}
