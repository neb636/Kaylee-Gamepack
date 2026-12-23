// The Great Barrier Reef's card: the hide-and-seek itself. Shelly the turtle swims up out of the reef, the clownfish
// looks out of her anemone and the shy octopus peeks from her cave, all of them the game's own live puppets and corals
// (src/world/places/australia). shelf-art.mjs opens it on the dev server and takes its picture on a clear background.
// Drawn on the whole picture, 1000 x 1200: the card is the bottom 1000, and what is above it breaks out of the top.
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Anemone, At, Branch, Brain, Bubble, Cave, Fan, Fingers, Polyps, T, Tubes } from '../../src/world/places/australia/activities/reef/Scene'
import { Clownfish, INK, Octopus, Starfish } from '../../src/world/places/australia/puppets/reef'
import { Shelly } from '../../src/world/places/australia/puppets/Shelly'

const PX = 1.28

/** A square box `size` wide with its middle at x, y. */
function Put({ x, y, size, turn = 0, clip, children }: { x: number; y: number; size: number; turn?: number; clip?: boolean; children: ReactNode }) {
  const style: CSSProperties = { position: 'absolute', left: (x - size / 2) * PX, top: (y - size / 2) * PX, width: size * PX, height: size * PX, rotate: `${turn}deg`, overflow: clip ? 'hidden' : 'visible', display: 'grid', placeItems: 'center' }
  return <div style={style}>{children}</div>
}
const Layer = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 1000 1200" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
    {children}
  </svg>
)

/** The outline round every friend here, in picture units: the same thin line whatever size they are drawn. */
const THIN = 2.4

/** A darker, quieter shade of a fill, for the line round it. */
function deeper(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)]
  const [l, d] = [(max + min) / 2, max - min]
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return `hsl(${(h * 60).toFixed(0)} ${(s * 68).toFixed(0)}% ${(l * 62).toFixed(0)}%)`
}

/** The game's friends wear a thick ink line; here it is thin and in each part's own color, like the other cards'
 *  friends. It only repaints the strokes of these copies: faces (eyes, lashes, mouths) keep their ink. */
function SoftLine({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const thin = (el: SVGGraphicsElement) => {
      const m = el.getScreenCTM()!
      return (THIN * PX) / Math.sqrt(Math.abs(m.a * m.d - m.b * m.c))
    }
    const inked = [...ref.current!.querySelectorAll<SVGGraphicsElement>(`[stroke="${INK}"]`)]
    const isPass = (el: Element | null) => el?.tagName === 'g' && el.getAttribute('fill') === INK
    // An ink copy is followed by its shapes in their own colors, in the same order.
    const passes = inked.filter(isPass).map((g) => {
      const parts: { d: string | null; color: string }[] = []
      let twin = g.nextElementSibling
      for (const copy of g.children) {
        const color = deeper(twin!.getAttribute('fill')!)
        parts.push({ d: copy.getAttribute('d'), color })
        copy.setAttribute('stroke', color)
        twin = twin!.nextElementSibling
      }
      g.setAttribute('stroke-width', `${thin(g) * 2}`)
      return { g, parts }
    })
    for (const el of inked.filter((e) => !isPass(e))) {
      const width = Number(el.getAttribute('stroke-width'))
      if (width > 10) {
        // An octopus arm: a fat line under the arm itself.
        const arm = [...el.parentElement!.children].find((e) => e !== el && e.getAttribute('stroke') !== INK && e.getAttribute('d') === el.getAttribute('d'))!
        el.setAttribute('stroke', deeper(arm.getAttribute('stroke')!))
        el.setAttribute('stroke-width', `${Number(arm.getAttribute('stroke-width')) + thin(el) * 2}`)
      } else if (width < 2.5 && el.getAttribute('fill') === 'none') {
        // A crease or a seam (the face's lines are thicker): the color of the part it is clipped to, or lies on.
        const clip = el.closest('[clip-path]')?.getAttribute('clip-path')?.slice(5, -1)
        const d = clip && document.getElementById(clip)?.firstElementChild?.getAttribute('d')
        const on = passes.filter(({ g }) => g.parentElement!.contains(el) && g.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).at(-1)!
        el.setAttribute('stroke', (on.parts.find((part) => part.d === d) ?? on.parts.at(-1)!).color)
        el.setAttribute('stroke-width', `${Math.min(width, thin(el))}`)
      }
    }
  }, [])
  return <div ref={ref} style={{ display: 'contents' }}>{children}</div>
}

const ROCK = 'M-40 960C10 890 90 850 190 850C290 850 350 920 430 985C500 1030 560 1010 620 965C690 915 780 905 870 915C950 925 1010 950 1040 990V1240H-40Z'

function ReefCard() {
  return (
    <SoftLine>
      <Layer>
        <At x={90} y={900} s={1.75}><Fan tone={T.hot} /></At>
        <At x={330} y={960} s={1.35}><Branch tone={T.butter} /></At>
        <At x={945} y={960} s={1.7} flip><Branch tone={T.orange} /></At>
        <At x={600} y={1010} s={1.15}><Tubes tone={T.grape} /></At>
        <clipPath id="card-rock"><path d={ROCK} /></clipPath>
        <path d={ROCK} fill={T.rockLight} />
        <g clipPath="url(#card-rock)">
          <path d={ROCK} fill={T.rock} transform="translate(8 24)" />
          <path d="M-40 1130C200 1080 420 1150 640 1110C800 1080 920 1100 1040 1070V1240H-40Z" fill={T.rockShade} opacity="0.7" />
          <Polyps x={480} y={1070} tone={T.pink} />
          <Polyps x={930} y={1030} tone={T.mint} />
        </g>
      </Layer>

      <Put x={215} y={960} size={330}>
        <Cave layer="back" />
      </Put>
      <Put x={215} y={890} size={330} clip>
        <Octopus height="104%" style={{ position: 'absolute', left: '50%', top: '12%', translate: '-50% 0' }} />
      </Put>
      <Put x={215} y={960} size={330}>
        <Cave layer="front" />
      </Put>

      <Put x={790} y={820} size={430}><Anemone layer="back" style={{ width: '100%', bottom: 0, animation: 'none' }} /></Put>
      <Put x={790} y={780} size={330} turn={-6}><Clownfish /></Put>
      <Put x={790} y={820} size={430}><Anemone layer="front" style={{ width: '100%', bottom: 0, animation: 'none' }} /></Put>

      <Layer>
        <At x={50} y={1230} s={1.3}><Brain r={110} tone={T.mint} /></At>
        <At x={330} y={1225} s={1.25}><Fingers tone={T.butter} /></At>
        <At x={965} y={1225} s={1.2}><Fingers tone={T.orange} /></At>
      </Layer>
      <Put x={620} y={1085} size={220} turn={10}><Starfish /></Put>

      <Put x={490} y={478} size={490} turn={-8}><Shelly pose="swim" height="100%" /></Put>
      {[[820, 400, 84], [890, 500, 48], [780, 300, 40], [170, 470, 64], [232, 380, 36]].map(([x, y, size]) => (
        <Put key={x} x={x} y={y} size={size}><Bubble size={size * PX} /></Put>
      ))}
    </SoftLine>
  )
}

/** Puts the card alone on a clear page; its element is `#card-studio`. */
export function mount() {
  for (const el of [document.documentElement, document.body]) el.style.setProperty('background', 'transparent', 'important')
  document.getElementById('root')!.style.display = 'none'
  const box = document.createElement('div')
  box.id = 'card-studio'
  box.style.cssText = `position:fixed;left:0;top:0;width:${1000 * PX}px;height:${1200 * PX}px;overflow:hidden`
  document.body.append(box)
  createRoot(box).render(<ReefCard />)
}
