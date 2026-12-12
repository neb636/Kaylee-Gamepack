// The voice catalog (#/world/dialogue/voices/<provider>:<voice>): every OpenAI voice and every voice in your ElevenLabs
// collection saying the same baseline sentence with no acting direction, who already uses each one, and its cast.json
// entry to copy. scripts/voice-catalog.mjs records the clips (public/voice-catalog/, never on her iPad).
import { useEffect, useRef, useState } from 'react'
import { ELEVEN_MODEL, PROVIDER_NAME, type Provider } from '../../../sdk/voice-request'
import { Card, Icon, IconButton } from '../ui'
import catalog from './voice-catalog.json'
import { LeverTable } from './LeverTable'
import type { Character } from './script'
import { Avatar, seconds } from './parts'

export interface CatalogVoice {
  provider: Provider
  voice: string
  name: string
  description?: string
  kind?: string
  labels?: Record<string, string>
  /** ElevenLabs' own sample of the voice (their server). */
  preview?: string
  model?: string
  file?: string
  ms?: number
  error?: string
}
export const VOICES = catalog.voices as CatalogVoice[]
export const voiceKey = (v: { provider?: Provider; voice: string }) => `${v.provider ?? 'openai'}:${v.voice}`
const clipUrl = (file: string) => `${import.meta.env.BASE_URL}voice-catalog/${file}`

/** One audio element for the page: a voice's clip, or a run of them read through. */
function useClips() {
  const [playing, setPlaying] = useState<string | null>(null)
  const audio = useRef<HTMLAudioElement | null>(null)
  const run = useRef(0)
  // Finishes the clip playing now: pausing fires no event, so whoever awaits it (Play all) would wait forever.
  const settle = useRef<(() => void) | null>(null)
  const halt = () => {
    audio.current?.pause()
    settle.current?.()
    settle.current = null
  }
  const stop = () => {
    run.current++
    halt()
    setPlaying(null)
  }
  useEffect(() => stop, [])
  const playUrl = (id: string, url: string, mine = ++run.current) =>
    new Promise<void>((resolve) => {
      halt()
      const a = new Audio(url)
      audio.current = a
      setPlaying(id)
      const done = () => {
        if (settle.current === done) settle.current = null
        if (run.current === mine) setPlaying(null)
        resolve()
      }
      settle.current = done
      a.onended = done
      a.onerror = done
      a.play().catch(done)
    })
  const toggle = (id: string, url: string) => (playing === id ? stop() : void playUrl(id, url))
  const playAll = async (list: CatalogVoice[], onEach: (v: CatalogVoice) => void) => {
    const mine = ++run.current
    for (const v of list) {
      if (run.current !== mine) return
      if (!v.file) continue
      onEach(v)
      await playUrl(voiceKey(v), clipUrl(v.file), mine)
    }
  }
  return { playing, toggle, playAll, stop }
}

export function VoiceCatalog({
  selected,
  characters,
  onCharacter,
  onCopy,
  browse,
}: {
  selected?: string
  characters: Character[] | null
  onCharacter: (c: Character) => void
  onCopy: (text: string, label: string) => void
  browse: React.ReactNode
}) {
  const clips = useClips()
  const [all, setAll] = useState(false)
  const rows = useRef(new Map<string, HTMLElement>())
  const usedBy = (v: CatalogVoice) => (characters ?? []).filter((c) => voiceKey(c.speaker.config) === voiceKey(v))

  useEffect(() => {
    if (selected) rows.current.get(selected)?.scrollIntoView({ block: 'center' })
  }, [selected])

  const playAll = async (list: CatalogVoice[]) => {
    if (all) {
      clips.stop()
      setAll(false)
      return
    }
    setAll(true)
    await clips.playAll(list, (v) => rows.current.get(voiceKey(v))?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }))
    setAll(false)
  }

  // A cast.json entry with this voice: paste it under "speakers" and add the character's direction.
  const castEntry = (v: CatalogVoice) =>
    JSON.stringify(
      v.provider === 'elevenlabs'
        ? { name: '', provider: 'elevenlabs', voice: v.voice, model: v.model ?? ELEVEN_MODEL, instructions: v.description ?? '' }
        : { voice: v.voice, pitch: 0, instructions: 'You are ...' },
      null,
      2,
    )

  const groups: { provider: Provider; title: string; note: string }[] = [
    { provider: 'openai', title: 'OpenAI', note: 'gpt-4o-mini-tts, no instructions. In the game the character’s direction shapes how a voice sounds.' },
    { provider: 'elevenlabs', title: 'ElevenLabs: your collection', note: 'eleven_v3 with each voice’s saved settings. The voice is the acting: no direction is sent.' },
  ]

  return (
    <>
      <Card as="section" className="dl-head">
        <div className="dl-head-top">
          {browse}
          <div className="dl-title">
            <span className="dl-crumb">Every voice, one sentence</span>
            <h2>Voice catalog</h2>
          </div>
          <span className="dl-spacer" />
          <button className="dl-play" onClick={() => void playAll(VOICES)}>
            <Icon name={all ? 'pause' : 'play'} size={15} fill />
            {all ? 'Stop' : 'Play all'}
          </button>
        </div>
        <p className="dl-game">
          Each voice says <q>{catalog.sample}</q>
        </p>
      </Card>

      {groups.map((g) => {
        const list = VOICES.filter((v) => v.provider === g.provider)
        return (
          <Card as="section" key={g.provider} className="dl-voices">
            <div className="dl-voices-head">
              <h3 className="dl-card-title">
                {g.title} · {list.length}
              </h3>
              <span className="cl-sub">{g.note}</span>
            </div>
            {list.map((v) => {
              const key = voiceKey(v)
              const users = usedBy(v)
              const labels = Object.entries(v.labels ?? {}).filter(([, x]) => x)
              return (
                <div key={key} className="dl-vrow" aria-current={selected === key} ref={(el) => void (el ? rows.current.set(key, el) : rows.current.delete(key))}>
                  <button
                    className={`dl-vplay${clips.playing === key ? ' on' : ''}`}
                    onClick={() => v.file && clips.toggle(key, clipUrl(v.file))}
                    disabled={!v.file}
                    aria-label={`Play ${v.name}`}
                  >
                    <Icon name={clips.playing === key ? 'pause' : 'play'} size={16} fill />
                  </button>
                  <div className="dl-vbody">
                    <div className="dl-vname">
                      <b>{v.name}</b>
                      {v.kind && <span className="dl-setting">{v.kind}</span>}
                      {v.model && <span className="dl-setting">{v.model}</span>}
                      {v.ms ? <span className="cl-sub">{seconds(v.ms)}</span> : null}
                    </div>
                    {v.description && <p className="dl-vdesc">{v.description}</p>}
                    {v.error && <p className="dl-flag dl-vdesc">{v.error}</p>}
                    {(labels.length > 0 || users.length > 0) && (
                      <div className="dl-vtags">
                        {labels.map(([k, x]) => (
                          <span key={k} className="dl-tag">
                            {x.replace(/_/g, ' ')}
                          </span>
                        ))}
                        {users.map((c) => (
                          <button key={`${c.home}/${c.speaker.id}`} className="dl-chip small" onClick={() => onCharacter(c)} title={`${c.speaker.name} uses this voice`}>
                            <Avatar id={c.speaker.id} speaker={c.speaker} size={18} />
                            <span className="dl-chip-name">{c.speaker.name}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="dl-vtools">
                    {v.preview && (
                      <button className={`dl-copy small${clips.playing === `${key}:own` ? ' on' : ''}`} onClick={() => clips.toggle(`${key}:own`, v.preview!)} title="ElevenLabs' own sample of this voice">
                        <Icon name={clips.playing === `${key}:own` ? 'pause' : 'volume'} size={13} />
                        Their sample
                      </button>
                    )}
                    {v.provider === 'elevenlabs' && <IconButton icon="copy" label="Copy the voice id" tip="Copy the voice id" small onClick={() => onCopy(v.voice, 'Voice id')} />}
                    <button className="dl-copy small" disabled={!!v.error} onClick={() => onCopy(castEntry(v), `${PROVIDER_NAME[v.provider]} cast entry`)} title="Copy a cast.json entry with this voice, to give a character">
                      <Icon name="copy" size={13} />
                      cast.json
                    </button>
                  </div>
                </div>
              )
            })}
            <details className="dl-levers-more">
              <summary>Every lever for {g.title.split(':')[0]} voices</summary>
              <LeverTable provider={g.provider} />
            </details>
          </Card>
        )
      })}
    </>
  )
}
