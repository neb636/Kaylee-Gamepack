// The dialogue lab: read every spoken line and hear it in the real voices. For you, not for Kaylee.
//
//   #/world/dialogue/<place>/<group>        a scene: one mini-game's script in play order, with its cast (SceneView)
//   #/world/dialogue/<place>/@<speaker>     a character: how their voice is made and every line they say (CharacterView)
//   #/world/dialogue/voices/<provider:voice> the voice catalog: every voice to pick from, saying one sentence (VoiceCatalog)
//
// The left column browses both ways, Scenes or Characters (Browser); on a narrow screen it slides over the page.
import { useEffect, useMemo, useRef, useState } from 'react'
import { go } from '../../../router'
import { useTimers } from '../../../sdk/timers'
import { Icon } from '../ui'
import { shareLab } from '../share'
import { Browser, type Mode } from './Browser'
import { CharacterView } from './CharacterView'
import { SceneView } from './SceneView'
import { VoiceCatalog } from './VoiceCatalog'
import { usePlayer } from './parts'
import { charactersOf, EVERYWHERE, humanize, loadAllScripts, loadScript, reloadScript, scriptPlaces, type Character, type Script } from './script'
import { useStudio } from './studio'
import '../lab.css'

export default function DialogueLab({ place = 'thailand', group: section }: { place?: string; group?: string }) {
  const places = useMemo(scriptPlaces, [])
  const [scripts, setScripts] = useState(() => new Map<string, Script>())
  const [everyone, setEveryone] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [drawer, setDrawer] = useState(false)
  const timers = useTimers()
  const player = usePlayer()

  const catalog = place === 'voices'
  const who = !catalog && section?.startsWith('@') ? section.slice(1) : undefined
  const group = who || catalog ? undefined : section
  const kind: Mode = catalog ? 'voices' : who ? 'characters' : 'scenes'
  const [mode, setMode] = useState<Mode>(kind)
  useEffect(() => setMode(kind), [kind])
  // The country the scenes and characters were last on (the catalog isn't one).
  const [lastPlace, setLastPlace] = useState(catalog ? 'thailand' : place)
  useEffect(() => void (!catalog && setLastPlace(place)), [catalog, place])

  // This country first (the page shows at once), then every other one (the browser's counts, the characters).
  useEffect(() => {
    let live = true
    const add = (list: Script[]) => live && setScripts((m) => new Map([...m, ...list.map((s) => [s.place, s] as const)]))
    if (!catalog)
      loadScript(place).then(
        (s) => add([s]),
        (e) => live && setError(String(e)),
      )
    loadAllScripts().then((all) => {
      add(all)
      if (live) setEveryone(true)
    }, () => {})
    return () => {
      live = false
    }
  }, [place, catalog])
  const characters = useMemo(() => (everyone ? charactersOf(places.map((p) => scripts.get(p.id)!).filter(Boolean)) : null), [everyone, scripts, places])

  // Inside DimSum: Edit, levers, Plan and Record (studio.ts). A saved line or lever, or anyone's change to a lines.ts or a
  // cast.json, loads that place's script again.
  const loaded = useRef<string[]>([])
  loaded.current = [...scripts.keys()]
  const refresh = (p: string) =>
    void reloadScript(p).then(
      (s) => setScripts((m) => new Map([...m, [p, s] as const])),
      (e) => setError(String(e)),
    )
  const studio = useStudio(refresh, () => loaded.current)

  // Stop talking when the page changes or the lab closes.
  useEffect(() => player.stop, [place, section]) // eslint-disable-line react-hooks/exhaustive-deps

  const script = scripts.get(place)
  // The game asked for (the lab bar guesses `mall.barber` from a scene), else its game (`mall`), else a game named like
  // the section (`hub.map` → `map`), else the first one.
  const pick = (id?: string) => script?.groups.find((g) => g.id === id)
  const current = script && !who ? (pick(group) ?? pick(group?.split('.')[0]) ?? pick(group?.split('.').pop()) ?? script.groups[0]) : undefined
  const speaker = who ? script?.speakers[who] : undefined
  const home = speaker?.global ? EVERYWHERE : place
  const character = who && characters?.find((c) => c.home === home && c.speaker.id === who)

  const placeName = (id: string) => (places.find((p) => p.id === id)?.name ?? humanize(id)).replace(/^\S+\s+(?=\S)/u, '')
  const copy = async (text: string, label: string) => {
    const msg = await shareLab(text, label)
    setToast(msg)
    timers.later(() => setToast(null), 1800)
  }

  const openScene = (p: string, g: string) => {
    setDrawer(false)
    go.world('dialogue', p, g)
  }
  // A global character (Sparkle) keeps the country you're in; a country's own opens in that country.
  const openCharacter = (c: Character) => {
    setDrawer(false)
    go.world('dialogue', c.home === EVERYWHERE ? lastPlace : c.home, `@${c.speaker.id}`)
  }
  const openVoice = (key: string) => {
    setDrawer(false)
    go.world('dialogue', 'voices', key)
  }
  const setDevice = (d: string) => {
    const [page, query = ''] = location.hash.split('?')
    const q = new URLSearchParams(query)
    q.set('device', d)
    // device.ts reads a ?device= before the # first, so drop that one or the switch would do nothing.
    const search = new URLSearchParams(location.search)
    search.delete('device')
    history.replaceState(null, '', `${location.pathname}${search.size ? `?${search}` : ''}${page}?${q}`)
    location.reload()
  }

  const browse = (
    <button className="dl-browse" onClick={() => setDrawer(true)} aria-label="Browse scenes and characters">
      <Icon name="panel" size={16} />
    </button>
  )

  return (
    <div className={`dialogue-lab${drawer ? ' drawer' : ''}`}>
      <Browser
        mode={mode}
        setMode={setMode}
        places={places}
        scripts={scripts}
        characters={characters}
        place={lastPlace}
        group={current?.id}
        character={who && `${home}/${who}`}
        onScene={openScene}
        onCharacter={openCharacter}
        voice={catalog ? section : undefined}
        onVoice={openVoice}
        onDevice={setDevice}
      />
      {drawer && <button className="dl-scrim" aria-label="Close" onClick={() => setDrawer(false)} />}

      <main className="dl-page">
        {error && <div className="cl-card dl-note">{error}</div>}
        {catalog && <VoiceCatalog selected={section} characters={characters} onCharacter={openCharacter} onCopy={copy} browse={browse} />}
        {!catalog && !script && !error && <div className="dl-note cl-sub">Loading the script…</div>}
        {script && current && (
          <SceneView
            script={script}
            group={current}
            placeName={placeName(place)}
            player={player}
            onCharacter={(id) => go.world('dialogue', place, `@${id}`)}
            onCopy={copy}
            browse={browse}
            studio={studio}
            toast={(t) => {
              setToast(t)
              timers.later(() => setToast(null), 2400)
            }}
          />
        )}
        {script && who && !speaker && <div className="cl-card dl-note">No one called “{who}” speaks in {placeName(place)}.</div>}
        {script && speaker && !character && <div className="dl-note cl-sub">Gathering their lines from every country…</div>}
        {character && (
          <CharacterView
            character={character}
            scripts={scripts}
            placeName={placeName}
            player={player}
            onScene={openScene}
            onVoice={openVoice}
            onCopy={copy}
            browse={browse}
            studio={studio}
            toast={(t) => {
              setToast(t)
              timers.later(() => setToast(null), 2400)
            }}
          />
        )}
      </main>
      {toast && <div className="dl-toast cl-card">{toast}</div>}
    </div>
  )
}
