// 🧱 The Great Wall: Light the Towers (China's one 3D game; world.ts is the world). Ye Ye tells why the wall was built
// (the way-in film; his memory is a shadow-puppet show, ShadowPlay.tsx), Feng Feng blows the lanterns out, and Hou Hou runs the wall with the last flame while she swipes
// him round drums, over baskets, under banners and up the hay carts, kicking off the side wall, bouncing drum to drum
// and chopping through boards, lighting the towers one by one up to the summit.
// Sparkle in the corner (kit/Guide.tsx) says how to swipe as he sets off and when a new move is needed; Hou Hou counts
// the towers. The address bar follows him from leg to leg (sections.ts). At the summit: the whole wall glows, her
// lanterns fly up, and the stamp (onDone).
import { useEffect, useRef, useState } from 'react'
import type { WebGLRenderer } from 'three'
import { say, speakingVoice, type Line } from '../../../../../sdk'
import type { FilmState } from '../../../../engine3d/film'
import { FilmOverlay, type Speaker } from '../../../../engine3d/FilmOverlay'
import { Guide, type GuideHandle } from '../../../../kit/Guide'
import { useSections } from '../../../../kit/sections'
import { SteerWheel } from '../../../../engine3d/SteerWheel'
import { View3D, type RenderMode } from '../../../../engine3d/View3D'
import { L } from '../../lines'
import type { ActivityProps } from '../../Place'
import WALL_SECTIONS, { type WallSection } from './sections'
import { ShadowPlay } from './ShadowPlay'
import { WallWorld, type WallEvents, type WallStart } from './world'

const W = L.wall
/** Who's talking in a film (the chip beside the words). */
const SPEAKERS: Record<string, Speaker> = {
  houhou: { name: 'Hou Hou', icon: '🐒', color: '#FFC46B' },
  yeye: { name: 'Ye Ye', icon: '🏮', color: '#FFB3A7' },
  fengfeng: { name: 'Feng Feng', icon: '💨', color: '#C9C2F5' },
  baobao: { name: 'Bao Bao', icon: '🐼', color: '#FF8FB8' },
  doudou: { name: 'Dou Dou', icon: '🐲', color: '#95E6C6' },
}
/** Hou Hou's lines about what just happened: at most this often (s), and never over someone talking. */
const GAP_S = 5

export function GreatWall({ onDone, setProgress }: ActivityProps) {
  const { start, param, enter } = useSections(WALL_SECTIONS)
  const [run, setRun] = useState<WallStart & { n: number }>(() => ({
    // (A visit from the map starts with the way-in film; a section link can jump straight into the run.)
    section: (start ?? 'story') as WallSection,
    tower: Math.max(0, Math.min(8, Math.floor(+param('tower')) || 0)),
    lanterns: Math.max(0, Math.floor(+param('lanterns')) || 0),
    // (Picked here when the link has none, so the first section link can carry it.)
    seed: Math.max(0, Math.floor(+param('seed')) || 0) || Math.floor(Math.random() * 1e6) + 1,
    ease: Math.max(0, Math.min(2, Math.floor(+param('ease')) || 0)),
    from: param('from'),
    n: 0,
  }))
  const [section, setSection] = useState<WallSection>(run.section)
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [film, setFilm] = useState<FilmState | null>(null)
  const [filmLine, setFilmLine] = useState<Line | null>(null)
  const worldRef = useRef<WallWorld | null>(null)
  const wheelRef = useRef<HTMLDivElement>(null)
  const guide = useRef<GuideHandle>(null)
  const last = useRef(-Infinity)
  const bonks = useRef(0)
  const moves = useRef({ bounce: 0, kick: 0, chop: 0, stomp: 0 })
  const now = useRef({ tower: run.tower, lanterns: run.lanterns })

  useEffect(() => {
    enter(run.section, run.section === 'story' ? {} : run.section === 'riders' ? { from: run.from ?? 'noWall' } : { tower: String(run.tower), lanterns: String(run.lanterns), seed: String(run.seed), ease: String(run.ease) })
    setProgress(run.tower, 9)
  }, [run])

  /** Hou Hou says something about what just happened, now and then. */
  const houSays = (line: Line) => {
    const t = performance.now() / 1000
    if (t - last.current < GAP_S || speakingVoice()) return
    last.current = t
    void say(line)
  }

  const events = useRef<WallEvents>({
    section: (s, tower, lanterns) => {
      now.current = { tower, lanterns }
      setSection(s)
      const w = worldRef.current
      enter(s, { tower: String(tower), lanterns: String(lanterns), seed: String(w?.seed ?? run.seed), ease: String(w?.easing ?? 0) })
    },
    lit: (i) => {
      setProgress(i, 9)
      last.current = performance.now() / 1000
      void say(W.count[i - 1])
    },
    lanterns: (n) => {
      now.current.lanterns = n
    },
    film: (st) => setFilm(st),
    filmLine: (l) => setFilmLine(l),
    moment: (m) => {
      const g = guide.current
      if (m === 'go') g?.speak(W.swipe)
      else if (m === 'kite') houSays(W.kite)
      else if (m === 'sky') g?.speak(W.sky)
      else if (m === 'firework') g?.once('wall:fireworks', W.fireworks)
      else if (m === 'teach-pad') g?.once('wall:pad', W.pad)
      else if (m === 'teach-jump') g?.once('wall:jump', W.jump)
      else if (m === 'teach-roll') g?.once('wall:roll', W.roll)
      else if (m === 'teach-double') g?.once('wall:double', W.double)
      else if (m === 'teach-chop') g?.once('wall:chop', W.chop)
      // His kung fu: he calls out the first of each move, then every third (and never over someone).
      else if (m === 'bounce' || m === 'kick' || m === 'chop' || m === 'stomp') {
        const n = moves.current[m]++
        if (n % 3 === 0) {
          const k = Math.floor(n / 3)
          houSays(m === 'bounce' ? W.drum[k % W.drum.length] : m === 'kick' ? W.kick[k % W.kick.length] : m === 'chop' ? W.hiya[k % W.hiya.length] : W.stomp)
        }
      }
      else if (m === 'bonk') houSays(W.bonk[bonks.current++ % W.bonk.length])
      else if (m === 'stairs') houSays(W.stairs)
    },
    done: () => {
      setProgress(9, 9)
      onDone()
    },
  })

  const make = (renderer: WebGLRenderer) => {
    const w = new WallWorld(renderer, run, events.current)
    w.setWheelElement(wheelRef.current)
    return w
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#F6D9B8', overflow: 'clip' }}>
      <View3D
        key={run.n}
        name="The Great Wall"
        tabletStart={{ fxaa: true }}
        qaKey="__chinaWallQA"
        worldRef={worldRef}
        onMode={setMode}
        make={make}
        anchors={() => <SteerWheel ref={wheelRef} />}
      />
      {mode === 'lost' && (
        <button
          onClick={() => {
            setMode('webgl')
            setRun((r) => ({ ...r, section, tower: now.current.tower, lanterns: now.current.lanterns, n: r.n + 1 }))
          }}
          style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'rgba(246,217,184,.9)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)' }}
        >
          🏮 Wake the wall
        </button>
      )}
      {/* Ye Ye's memory is a shadow-puppet show on a paper screen over the world (story.ts says which scene). */}
      {mode === 'webgl' && film && <ShadowPlay now={() => worldRef.current?.shadowPlay} />}
      {mode === 'webgl' && <FilmOverlay state={film} line={filmLine} speaker={(v) => SPEAKERS[v]} onSkip={() => worldRef.current?.skipFilm()} />}
      {!film && <Guide ref={guide} hint={section === 'leg1' || section === 'leg2' || section === 'kite' || section === 'leg3' ? W.swipe : section === 'sky' ? W.sky : null} />}
    </div>
  )
}
