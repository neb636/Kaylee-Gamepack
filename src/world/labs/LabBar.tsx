// The labs' shared top bar: one strip across every lab (characters, camera, feel, dialogue) with a tab for each, so the
// four feel like one place instead of four links. On a phone the tabs fill the bar, each a picture over its name. Each tab keeps your place: camera and feel open on the scene you're
// on (the game keeps running: World.tsx keeps its element), dialogue opens that game's script, characters the last one
// you looked at. #/world/lab opens the lab you used last, #/world/lab/<tab> that one. In DimSum each lab is a tab of its
// own, so there (`?lab=solo`) this draws nothing: it only remembers where you are and connects to DimSum. For you, not
// for Kaylee.
import { useEffect } from 'react'
import { go, worldLink } from '../../router'
import { isFeelParam } from '../kit/knobs'
import { isTableSection } from '../places/thailand/activities/hub/board-games/list'
import { firstScene, sceneHere } from './ScenePicker'
import { useLabHost } from './bridge/host'
import { LAB_TABS, isSolo } from './bridge/protocol'
import { Icon, type IconName } from './ui'
import './lab.css'

export type LabTab = 'characters' | 'camera' | 'feel' | 'dialogue'

const TABS: { id: LabTab; icon: IconName; label: string; tip: string }[] = [
  { id: 'characters', icon: 'characters', label: 'Characters', tip: 'Every 3D character on a turntable' },
  { id: 'camera', icon: 'shot', label: 'Camera', tip: 'Find the best camera for a scene' },
  { id: 'feel', icon: 'knobs', label: 'Feel', tip: 'Tune how a game feels while you play it' },
  { id: 'dialogue', icon: 'dialogue', label: 'Dialogue', tip: "Read a game's script and hear it" },
]

/** The countries built in 3D: the camera lab only has a camera to move there. */
const THREE_D = ['thailand', 'canada', 'poles']

interface Scene {
  place: string
  activity: string
  section?: string
  /** The game's state when you left it (round=2, hair=pink...). */
  params?: Record<string, string>
}
interface Memory {
  tab?: LabTab
  scene?: Scene
  character?: string
  dialogue?: { place: string; group?: string }
}

// Where you were in each lab, kept in this browser (the labs work without it).
const KEY = 'kaylee.labs'
function recall(): Memory {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') as Memory
  } catch {
    return {}
  }
}
function remember(patch: Memory) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...recall(), ...patch }))
  } catch {
    /* private mode: nothing to keep */
  }
}

/** The lab params (?cam=1, cam.*, ?feel=1, feel.*) and the game's own state stay apart: switching labs keeps the
 *  game's state and drops the other lab's. */
const gameState = (params: Record<string, string>) =>
  Object.fromEntries(Object.entries(params).filter(([k]) => k !== 'cam' && !k.startsWith('cam.') && !isFeelParam(k)))

/** The scene on screen right now (its live section, not just the link's), if a game is open. A bare country link
 *  (#/world/canada) is its Home base. */
function sceneNow(place?: string, activity?: string): Scene | undefined {
  if (!place) return undefined
  const here = sceneHere(place)
  const a = here.activity ?? activity
  return a ? { place, activity: a, section: here.section } : undefined
}

/** The game's state as the address bar has it now: a game writes its sections' state there as she plays
 *  (replaceState), so the route's params can be the link it was opened from. */
const liveParams = () => Object.fromEntries(new URLSearchParams(location.hash.split('?')[1] ?? ''))

/** Games whose script blocks aren't named after the game (lines.ts keys): the boat trip speaks `trip` on the way, `bay`
 *  and `race` in Phang Nga Bay and `chang` at Baan Chang; Home base's game table and its board games speak `games`. */
const SCRIPTS: Record<string, (section?: string) => string> = {
  'thailand/boat-trip': (s = '') =>
    ['invite'].includes(s)
      ? 'trip.ask'
      : ['pack', 'goodbye', 'airport'].includes(s)
        ? `trip.${s}`
        : ['takeoff', 'fly', 'land'].includes(s)
          ? 'trip.plane'
          : ['race', 'podium'].includes(s)
            ? 'race'
            : ['chang', 'sign', 'drinks', 'boardwalk', 'feed', 'favorites', 'lamyai', 'splash'].includes(s)
              ? 'chang'
              : s === 'home'
                ? 'home'
                : s
                  ? 'bay'
                  : 'trip',
  'thailand/hub': (s = '') =>
    isTableSection(s) ? 'games' : ['map', 'bangkok', 'wardrobe', 'family'].includes(s) ? s : 'house',
}

/** The scene's block in lines.ts: the table above, else a guess (`mall-trip` / `barber` → `mall.barber`; the dialogue
 *  lab falls back to `mall`, then to a block named like the section, then to the country's first). */
/** Keep the game on screen (its live section and state), for the way back from another tab or #/world/lab. */
function saveScene(place?: string, activity?: string) {
  const s = sceneNow(place, activity)
  if (s) remember({ scene: { ...s, params: gameState(liveParams()) } })
}

const groupFor = (s: Scene) => {
  const mapped = SCRIPTS[`${s.place}/${s.activity}`]
  if (mapped) return mapped(s.section)
  const base = s.activity.replace(/-trip$/, '')
  return s.section ? `${base}.${s.section}` : base
}

export function labLink(tab: LabTab, here: { place?: string; activity?: string }, active?: LabTab): string {
  const mem = recall()
  const onGame = active === 'camera' || active === 'feel'
  const scene = onGame ? sceneNow(here.place, here.activity) : undefined
  const state = onGame ? gameState(liveParams()) : {}
  const sceneLink = (s: Scene, params: Record<string, string>) => worldLink(s.place, s.activity, s.section, params)
  switch (tab) {
    case 'characters':
      return `#/world/characters${mem.character ? `/${encodeURIComponent(mem.character)}` : ''}`
    case 'camera': {
      if (scene && THREE_D.includes(scene.place)) return sceneLink(scene, { ...state, cam: '1' })
      const last = mem.scene && THREE_D.includes(mem.scene.place) ? mem.scene : undefined
      const s: Scene | undefined =
        last ??
        (() => {
          const f = firstScene('thailand')
          return f ? { place: 'thailand', ...f } : undefined
        })()
      return s ? sceneLink(s, { ...s.params, cam: '1' }) : '#/world?feel=1'
    }
    case 'feel': {
      if (scene) return sceneLink(scene, { ...state, feel: '1' })
      return mem.scene ? sceneLink(mem.scene, { ...mem.scene.params, feel: '1' }) : '#/world?feel=1'
    }
    case 'dialogue': {
      if (scene) return `#/world/dialogue/${encodeURIComponent(scene.place)}/${encodeURIComponent(groupFor(scene))}`
      const d = mem.dialogue ?? (mem.scene ? { place: mem.scene.place, group: groupFor(mem.scene) } : undefined)
      return d ? `#/world/dialogue/${encodeURIComponent(d.place)}${d.group ? `/${encodeURIComponent(d.group)}` : ''}` : '#/world/dialogue'
    }
  }
}

export function LabBar({ active, place, activity, section }: { active: LabTab; place?: string; activity?: string; section?: string }) {
  // Keep where you are, so the other tabs (and #/world/lab next time) come back to it.
  useEffect(() => {
    if (active === 'characters') remember({ tab: active, ...(activity ? { character: activity } : {}) })
    else if (active === 'dialogue')
      remember({
        tab: active,
        ...(activity ? { dialogue: { place: activity, group: section } } : {}),
      })
    else {
      remember({ tab: active })
      saveScene(place, activity)
    }
  }, [active, place, activity, section])

  const here = { place, activity }
  // Inside DimSum the bar says which worktree and branch this lab is (each worktree runs its own dev server).
  const host = useLabHost()
  const ws = host.status === 'framed' ? host.context.workspace : undefined
  if (isSolo()) return null
  return (
    <header className={ws ? 'lab-bar framed' : 'lab-bar'}>
      <button
        className="lab-home"
        aria-label="Back to the home screen"
        title="Back to the home screen"
        onClick={() => {
          if (active === 'camera' || active === 'feel') saveScene(place, activity)
          go.world()
        }}
      >
        <Icon name="globe" size={18} />
      </button>
      <strong className="lab-name">Lab</strong>
      <nav className="lab-tabs" role="tablist" aria-label="Labs">
        {TABS.map((t) => (
          <a
            key={t.id}
            role="tab"
            aria-selected={t.id === active}
            className="lab-tab"
            title={t.tip}
            href={labLink(t.id, here, active)}
            onClick={(e) => {
              // Re-reads the live section at the moment of the tap (the href was built at the last render).
              e.preventDefault()
              if (t.id === active) return
              // Leaving a game: keep the section she's in now (it moves on by replaceState, which re-renders nothing here),
              // so coming back to camera or feel opens where you left.
              if (active === 'camera' || active === 'feel') saveScene(place, activity)
              location.hash = labLink(t.id, here, active)
            }}
          >
            <Icon name={t.icon} size={18} />
            <span className="lab-tab-label">{t.label}</span>
          </a>
        ))}
      </nav>
      {ws && (
        <span className="lab-where" data-testid="lab-where" title={`DimSum: ${ws.worktree ? 'worktree' : 'checkout'} ${ws.name}${ws.branch ? ` on ${ws.branch}` : ''}`}>
          {/* A worktree named after its branch (wb/session-1 → wb-session-1) shows the branch alone. */}
          {ws.branch && ws.branch.replace(/[/\\]/g, '-') === ws.name ? (
            ws.branch
          ) : (
            <>
              {ws.name}
              {ws.branch ? <span className="lab-where-branch"> · {ws.branch}</span> : null}
            </>
          )}
        </span>
      )}
    </header>
  )
}

/** #/world/lab: the lab you used last (the character lab the first time); #/world/lab/<tab>: that one, where you left it. */
export function LabStart({ tab: asked }: { tab?: string }) {
  useEffect(() => {
    const tab = LAB_TABS.find((t) => t === asked) ?? recall().tab ?? 'characters'
    location.replace(labLink(tab, {}))
  }, [asked])
  return null
}
