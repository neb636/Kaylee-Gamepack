// Giza, drawn by hand in the Nile's look (no generated pictures): the three pyramids on the desert's edge, a camel
// caravan on the plateau, the green palm bank and the Nile with a felucca, and the warm sand in front where the friends
// stand. Egypt's story opens here and the pyramid builders work here. Scenery has flat tones and no outlines: a base, a
// shade and a light tone, light from the top left, far things paler.
//
// The scene is drawn for the screen it is on, never stretched or cropped: its short side is 1000 units and the long
// side is whatever the screen makes it, so it lays itself out from W and H. The sky and the land are two drawings with
// the drifting clouds between them; the felucca and the twinkle on the Great Pyramid are small layers of their own.
import { motion } from 'motion/react'
import { createContext, memo, useContext, useId, useMemo, useRef, type CSSProperties, type ReactNode } from 'react'
import { useElementSize } from '../../../sdk'

const fx = (n: number) => +n.toFixed(1)

/** The scene's tones by day (the Nile's and the Sphinx desert's). */
const DAY = {
  isNight: false,
  sky: '#8FCDF7',
  skyLow: '#BDE3FB',
  haze: '#FFEFD9',
  farDune: '#FBEBC8',
  farDune2: '#F8E2B4',
  stone: '#F7D79C',
  stoneShade: '#E6B877',
  stoneFar: '#F9DEAB',
  stoneFarShade: '#EAC084',
  course: '#ECC788',
  courseShade: '#D4A462',
  casing: '#FFF3DC',
  casingShade: '#F3D9A8',
  gold: '#FFD766',
  goldShade: '#F2B84B',
  plateau: '#F6DCA8',
  plateauShade: '#EDCB92',
  camel: '#E9BC8A',
  camelShade: '#D49F6E',
  pink: '#FF8FB8',
  pinkLight: '#FFC4DA',
  pinkShade: '#E7699C',
  green: '#9BDFA3',
  greenShade: '#7BD08E',
  leaf: '#73CF86',
  leafLight: '#8FDDA0',
  leafShade: '#5FBE7B',
  leafDark: '#48A96C',
  pine: '#3E9E78',
  trunk: '#C99266',
  trunkShade: '#A46E4B',
  date: '#E57A35',
  dateLight: '#FF9C57',
  mud: '#FFF3DC',
  mudShade: '#EBCFA2',
  door: '#C99266',
  water: '#63C6E4',
  waterTop: '#8FE0EC',
  waterDeep: '#47AEDB',
  waterLight: '#E9F8FF',
  pad: '#5CC6A6',
  padLight: '#8FE3C8',
  wet: '#E3BD86',
  sand: '#F6D7A0',
  sandLight: '#FBE5BA',
  sandShade: '#EFCB8E',
  pebble: '#E2B57E',
  clay: '#F7A98C',
  clayShade: '#E88D74',
  clayLight: '#FFC7B0',
  cream: '#FFF1D6',
  lilac: '#C9B8F6',
  edge: '#FFF1D2',
  farLeaf: '#8ED3A6',
  farLeafLight: '#A9E0BB',
  farLeafDark: '#70BF8E',
  farTrunk: '#D3A47C',
  farKnot: '#B98A5E',
  window: '#A46E4B',
  streak: '#FFFFFF',
  sail: '#FFF7F0',
  sailShade: '#EFDCCD',
  bloom: '#FFE189',
  petalLine: '#FFE2EE',
}
type Tones = typeof DAY

/** The same place at night, for the light show: moonlit lavender stone, indigo sand, a deep blue Nile, and warm
 *  lamplight in the village's doors and windows. */
const NIGHT: Tones = {
  isNight: true,
  sky: '#2B2768',
  skyLow: '#483A8C',
  haze: '#9166B4',
  farDune: '#5E4E9A',
  farDune2: '#554590',
  stone: '#A797CE',
  stoneShade: '#7E6DAC',
  stoneFar: '#9888C2',
  stoneFarShade: '#7767A4',
  course: '#9080BA',
  courseShade: '#6C5C98',
  casing: '#DDD4F4',
  casingShade: '#B3A6D8',
  gold: '#FFD766',
  goldShade: '#E0AC4C',
  plateau: '#6B5AA2',
  plateauShade: '#57488C',
  camel: '#8A79B6',
  camelShade: '#6E5E9C',
  pink: '#D07DB4',
  pinkLight: '#E6A9D0',
  pinkShade: '#A85C9A',
  green: '#3F6C8C',
  greenShade: '#355B80',
  leaf: '#3F838A',
  leafLight: '#58A09C',
  leafShade: '#346E7E',
  leafDark: '#2B5A70',
  pine: '#26506C',
  trunk: '#7C6090',
  trunkShade: '#5F4878',
  date: '#B8628E',
  dateLight: '#D886A6',
  mud: '#B7A8DA',
  mudShade: '#8E7EB8',
  door: '#FFD98A',
  water: '#3A4EA0',
  waterTop: '#5467B6',
  waterDeep: '#2B3986',
  waterLight: '#AEBBEE',
  pad: '#2F7C88',
  padLight: '#52A0A2',
  wet: '#4C3D86',
  sand: '#5A4A96',
  sandLight: '#6B5BA8',
  sandShade: '#4A3B84',
  pebble: '#43357C',
  clay: '#A4729E',
  clayShade: '#82588C',
  clayLight: '#C698B8',
  cream: '#DDD4F4',
  lilac: '#A694E6',
  edge: '#E6DEFF',
  farLeaf: '#3C7488',
  farLeafLight: '#4E8C96',
  farLeafDark: '#31627A',
  farTrunk: '#75609A',
  farKnot: '#5F4878',
  window: '#FFD98A',
  streak: '#C4CEFF',
  sail: '#DCD3F4',
  sailShade: '#B5A9DA',
  bloom: '#FFE189',
  petalLine: '#F3D3E8',
}

const TonesContext = createContext<Tones>(DAY)
const useC = () => useContext(TonesContext)

/** Two colors mixed: `t` of the way from `a` to `b` (both `#RRGGBB`). */
const mix = (a: string, b: string, t: number) => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`

interface Box {
  W: number
  H: number
}

/** Where everything goes on a screen of W x H units (the short side is 1000). At night (the light show) the horizon on
 *  a wide screen is a little lower, so the pyramids' tips are clear of the spoken prompt, and the moon hangs to its left. */
function layout({ W, H }: Box, night = false) {
  const wide = W >= H
  const hz = H * (wide ? (night ? 0.54 : 0.46) : 0.45)
  const riverTop = hz + H * (wide ? 0.085 : 0.075)
  const riverBottom = riverTop + H * (wide ? 0.075 : 0.065)
  return {
    wide,
    hz,
    riverTop,
    riverBottom,
    /** The pyramids: where the group's middle stands, and how big. */
    px: W * (wide ? 0.6 : 0.47),
    // (three decimals: the drawings and the layers laid over them must use the very same number)
    ps: +(wide ? Math.min(1.08, W / 1380) : Math.min(0.82, W / 1220)).toFixed(3),
    sun: night ? { x: W * (wide ? 0.115 : 0.24), y: H * (wide ? 0.3 : 0.2), r: wide ? 56 : 62 } : { x: W * (wide ? 0.3 : 0.24), y: H * (wide ? 0.2 : 0.16), r: wide ? 56 : 62 },
    felucca: { x: W * (wide ? 0.17 : 0.2), y: riverTop + (riverBottom - riverTop) * 0.62, s: wide ? 1 : 0.9 },
    /** The big date palm framing the right edge: its foot, the crown's size and how tall the trunk is (in crown units).
     *  On a tall screen it grows up behind the friends so its crown is above them. */
    palm: wide ? { x: W - 70, y: H * 0.96, s: Math.min(1.15, H / 880), trunk: 440, lean: -0.22 } : { x: W - 30, y: H * 0.9, s: 0.8, trunk: (H * 0.48) / 0.8, lean: -0.1 },
  }
}

/** A smooth wavy line from x0 to x1 around height y, closed down to `bottom`. */
function wave(x0: number, x1: number, y: number, amp: number, n: number, seed: number, bottom: number) {
  const pts = Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y + amp * Math.sin(i * 1.9 + seed * 2.7) * (0.6 + 0.4 * Math.cos(i * 0.7 + seed))])
  let d = `M${fx(x0)} ${fx(bottom)}L${fx(pts[0][0])} ${fx(pts[0][1])}`
  for (let i = 1; i < n; i++) {
    const [mx, my] = [(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]
    d += `Q${fx(pts[i][0])} ${fx(pts[i][1])} ${fx(mx)} ${fx(my)}`
  }
  d += `L${fx(pts[n][0])} ${fx(pts[n][1])}L${fx(x1)} ${fx(bottom)}Z`
  return d
}

/** A pyramid standing on (cx, y): a lit face on the left, a shaded face on the right, and faint rows of stones.
 *  `cap` is Khafre's smooth white tip; `gold` a golden capstone. */
function Pyramid({ cx, y, base, h, far, cap, gold }: { cx: number; y: number; base: number; h: number; far?: boolean; cap?: boolean; gold?: boolean }) {
  const C = useC()
  const ax = cx
  const ay = y - h
  const left = cx - base / 2
  const right = cx + base / 2
  const ridge = cx + base * 0.14
  // a point `t` of the way down from the tip, on the left edge, the ridge and the right edge
  const onLeft = (t: number) => [ax + (left - ax) * t, ay + h * t]
  const onRidge = (t: number) => [ax + (ridge - ax) * t, ay + h * t]
  const onRight = (t: number) => [ax + (right - ax) * t, ay + h * t]
  const rows = far ? 4 : 7
  const lit = far ? C.stoneFar : C.stone
  const shade = far ? C.stoneFarShade : C.stoneShade
  const capT = 0.2
  const goldT = 0.1
  return (
    <g>
      <path d={`M${fx(ax)} ${fx(ay)}L${fx(ridge)} ${fx(y)}L${fx(left)} ${fx(y)}Z`} fill={lit} />
      <path d={`M${fx(ax)} ${fx(ay)}L${fx(right)} ${fx(y)}L${fx(ridge)} ${fx(y)}Z`} fill={shade} />
      {/* rows of stones: a little gap now and then, so they read as blocks and not stripes */}
      {Array.from({ length: rows }, (_, i) => {
        const t = (i + 1) / (rows + 1)
        if (cap && t < capT + 0.04) return null
        const [lx, ly] = onLeft(t)
        const [rx] = onRidge(t)
        const [sx] = onRight(t)
        const gap = (lx + rx) / 2 + ((i * 37) % 23) - 11
        return (
          <g key={i} strokeLinecap="round" strokeWidth={far ? 2.4 : 3.2} fill="none" opacity={far ? 0.5 : 0.62}>
            <path d={`M${fx(lx + 6)} ${fx(ly)}H${fx(gap - 5)}M${fx(gap + 5)} ${fx(ly)}H${fx(rx - 3)}`} stroke={C.course} />
            <path d={`M${fx(rx + 4)} ${fx(ly)}H${fx(sx - 6)}`} stroke={C.courseShade} />
          </g>
        )
      })}
      {/* a soft light edge down the lit face's left side */}
      <path d={`M${fx(ax - 1)} ${fx(ay + 6)}L${fx(left + 8)} ${fx(y - 2)}`} stroke={C.edge} strokeWidth={far ? 3 : 4.5} strokeLinecap="round" opacity="0.7" />
      {cap && (
        <>
          <path d={`M${fx(ax)} ${fx(ay)}L${fx(onRidge(capT)[0])} ${fx(onRidge(capT)[1])}L${fx(onLeft(capT)[0])} ${fx(onLeft(capT)[1])}Z`} fill={C.casing} />
          <path d={`M${fx(ax)} ${fx(ay)}L${fx(onRight(capT)[0])} ${fx(onRight(capT)[1])}L${fx(onRidge(capT)[0])} ${fx(onRidge(capT)[1])}Z`} fill={C.casingShade} />
        </>
      )}
      {gold && (
        <>
          <path d={`M${fx(ax)} ${fx(ay)}L${fx(onRidge(goldT)[0])} ${fx(onRidge(goldT)[1])}L${fx(onLeft(goldT)[0])} ${fx(onLeft(goldT)[1])}Z`} fill={C.gold} />
          <path d={`M${fx(ax)} ${fx(ay)}L${fx(onRight(goldT)[0])} ${fx(onRight(goldT)[1])}L${fx(onRidge(goldT)[0])} ${fx(onRidge(goldT)[1])}Z`} fill={C.goldShade} />
        </>
      )}
    </g>
  )
}

/** The pyramids of Giza around (0, 0) on the horizon: Menkaure small on the left with its little queens' pyramids,
 *  Khafre in the middle with its white tip, and the Great Pyramid in front with a golden capstone. */
const GIZA = {
  small: { cx: -320, y: 0, base: 210, h: 140, far: true },
  white: { cx: -50, y: -6, base: 400, h: 268, cap: true },
  gold: { cx: 210, y: 4, base: 430, h: 300, gold: true },
}
type PyramidId = keyof typeof GIZA
const PYRAMIDS = Object.keys(GIZA) as PyramidId[]
/** The box all the pyramids fit in (their own units): a layer that holds one of them is this big. */
const GIZA_BOX = { x: -540, y: -330, w: 1050, h: 370 }
/** The pyramid that stands in front of each one and hides part of it. */
const IN_FRONT: Record<PyramidId, PyramidId | null> = { small: 'white', white: 'gold', gold: null }

function GizaPyramids() {
  return (
    <g>
      <Pyramid cx={-470} y={2} base={62} h={42} far />
      <Pyramid cx={-418} y={2} base={74} h={50} far />
      {PYRAMIDS.map((id) => (
        <Pyramid key={id} {...GIZA[id]} />
      ))}
    </g>
  )
}

/** The sand drifted against the pyramids' feet, and their shadows. */
function GizaSand() {
  const C = useC()
  return (
    <g>
      <path d="M-520 6C-430-4-360 0-280 2C-180-6-60-10 40 0C140 6 300 2 470 4L470 30H-520Z" fill={C.plateau} />
      {/* their shadows, cast to the right (the sun and the moon are on the left) */}
      <g fill={C.plateauShade} opacity="0.7">
        <path d="M-215 1L-160 6L-290 6Z" />
        <path d="M150-2L230 6L6 6Z" />
        <path d="M425 5L500 12L270 12Z" />
      </g>
    </g>
  )
}

/** One pyramid in the light of a colored lamp: the same drawing in that color's tones, cut away where a nearer
 *  pyramid stands in front of it. It fills a layer the size of GIZA_BOX. */
function LitPyramid({ id, color }: { id: PyramidId; color: string }) {
  const C = useC()
  const clip = useId().replace(/[^a-zA-Z0-9]/g, '')
  const tones = useMemo<Tones>(() => {
    const lit = mix(color, '#FFFFFF', 0.3)
    const shade = mix(color, '#2B2768', 0.25)
    return { ...C, stone: lit, stoneFar: lit, stoneShade: shade, stoneFarShade: shade, course: mix(color, '#FFFFFF', 0.58), courseShade: mix(color, '#2B2768', 0.45), casing: mix(color, '#FFFFFF', 0.8), casingShade: mix(color, '#FFFFFF', 0.5), edge: '#FFFFFF' }
  }, [C, color])
  const b = GIZA_BOX
  const f = IN_FRONT[id] ? GIZA[IN_FRONT[id]] : null
  return (
    <svg viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} style={{ display: 'block', width: '100%', height: '100%' }}>
      <defs>
        <clipPath id={clip}>
          <path clipRule="evenodd" d={`M${b.x} ${b.y}h${b.w}v${b.h}h${-b.w}Z${f ? `M${f.cx} ${f.y - f.h}L${f.cx + f.base / 2} ${f.y}L${f.cx - f.base / 2} ${f.y}Z` : ''}`} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <TonesContext.Provider value={tones}>
          <Pyramid {...GIZA[id]} />
        </TonesContext.Provider>
      </g>
    </svg>
  )
}

/** A camel walking right, its feet on (0, 0): one hump, a pink saddle blanket with gold tassels. */
function Camel({ x, y, s }: { x: number; y: number; s: number }) {
  const C = useC()
  return (
    <g transform={`translate(${fx(x)} ${fx(y)}) scale(${s})`}>
      {/* the far legs, in shade */}
      <path d="M-27-38V-1M21-38V-1" stroke={C.camelShade} strokeWidth="6" strokeLinecap="round" />
      <path d="M-44-44C-48-40-50-30-48-22" stroke={C.camelShade} strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M-42-42C-44-56-32-64-22-63C-14-80 6-80 10-62C18-60 26-54 28-44C29-38 22-34 14-34H-34C-41-34-43-38-42-42Z" fill={C.camel} />
      <path d="M-42-42C-43-38-41-34-34-34H14C22-34 29-38 28-44C16-40-20-38-42-42Z" fill={C.camelShade} />
      {/* the neck and head */}
      <path d="M20-50C30-48 34-58 37-66C40-72 46-74 52-72C58-70 60-66 58-62L50-60C46-56 42-44 28-38Z" fill={C.camel} />
      <ellipse cx="54" cy="-68" rx="3" ry="2.2" fill={C.camelShade} />
      {/* the near legs */}
      <path d="M-35-38V-1M13-38V-1" stroke={C.camel} strokeWidth="6.5" strokeLinecap="round" />
      {/* the blanket over the hump */}
      <path d="M-24-58C-18-76 2-76 8-58L10-46H-26Z" fill={C.pink} />
      <path d="M-26-46H10L9-42H-25Z" fill={C.pinkShade} />
      {[-22, -14, -6, 2, 9].map((tx) => (
        <circle key={tx} cx={tx} cy="-40" r="2.4" fill={C.gold} />
      ))}
    </g>
  )
}

/** A flat date palm, its foot at (x, y). `tone` 0 is near (bright), 1 far (soft). */
function BankPalm({ x, y, s, lean = 0, tone = 0 }: { x: number; y: number; s: number; lean?: number; tone?: 0 | 1 }) {
  const C = useC()
  const leaf = tone ? C.farLeaf : C.leaf
  const light = tone ? C.farLeafLight : C.leafLight
  const dark = tone ? C.farLeafDark : C.leafShade
  const trunk = tone ? C.farTrunk : C.trunk
  const frond = (a: number, len: number, color: string) => <path d={`M0 0C${len * 0.3} ${-len * 0.34} ${len * 0.76} ${-len * 0.3} ${len} ${len * 0.12}C${len * 0.7} ${-len * 0.08} ${len * 0.34} ${-len * 0.06} 0 0Z`} fill={color} transform={`rotate(${a})`} />
  return (
    <g transform={`translate(${fx(x)} ${fx(y)}) scale(${s})`}>
      <path d={`M-4 0C-3-30 ${lean * 0.5 - 2}-60 ${lean - 2}-92L${lean + 4}-92C${lean * 0.5 + 4}-60 3-30 4 0Z`} fill={trunk} />
      <g transform={`translate(${lean + 1} -92)`}>
        {frond(-160, 40, dark)}
        {frond(-20, 40, dark)}
        {frond(-128, 36, leaf)}
        {frond(-52, 36, leaf)}
        {frond(-92, 28, light)}
        <circle r="4" fill={tone ? C.farKnot : C.trunkShade} />
      </g>
    </g>
  )
}

/** A little mud-brick house with a dome, standing on (x, y). */
function MudHouse({ x, y, w, h, dome }: { x: number; y: number; w: number; h: number; dome?: boolean }) {
  const C = useC()
  return (
    <g>
      {dome && <path d={`M${fx(x + w * 0.18)} ${fx(y - h)}A${fx(w * 0.32)} ${fx(w * 0.34)} 0 0 1 ${fx(x + w * 0.82)} ${fx(y - h)}Z`} fill={C.mud} />}
      {dome && <path d={`M${fx(x + w * 0.5)} ${fx(y - h - w * 0.34)}A${fx(w * 0.32)} ${fx(w * 0.34)} 0 0 1 ${fx(x + w * 0.82)} ${fx(y - h)}H${fx(x + w * 0.6)}Z`} fill={C.mudShade} />}
      <rect x={fx(x)} y={fx(y - h)} width={fx(w)} height={fx(h)} rx="3" fill={C.mud} />
      <rect x={fx(x + w * 0.66)} y={fx(y - h)} width={fx(w * 0.34)} height={fx(h)} fill={C.mudShade} />
      <path d={`M${fx(x + w * 0.16)} ${fx(y)}V${fx(y - h * 0.42)}A${fx(w * 0.11)} ${fx(w * 0.11)} 0 0 1 ${fx(x + w * 0.38)} ${fx(y - h * 0.42)}V${fx(y)}Z`} fill={C.door} />
      <rect x={fx(x + w * 0.72)} y={fx(y - h * 0.74)} width={fx(w * 0.16)} height={fx(h * 0.2)} rx="2" fill={C.window} opacity={C.isNight ? 1 : 0.75} />
    </g>
  )
}

/** A pink lotus on its pad, floating at (x, y). */
function LotusPad({ x, y, s, flower = true }: { x: number; y: number; s: number; flower?: boolean }) {
  const C = useC()
  return (
    <g transform={`translate(${fx(x)} ${fx(y)}) scale(${s})`}>
      <path d="M0-10C30-10 46-5 46 2C46 9 30 14 0 14C-30 14-46 9-46 2C-46-5-30-10 0-10Z" fill={C.pad} />
      <path d="M0 2L32 11C20 14 10 14 0 14Z" fill={C.water} opacity="0.7" />
      <path d="M-34-2C-24-7-12-8 0-8" stroke={C.padLight} strokeWidth="4" strokeLinecap="round" fill="none" />
      {flower && (
        <g transform="translate(-4 0)">
          <path d="M0 0C-18-6-24-22-20-30C-10-26-4-14 0 0Z" fill={C.pinkLight} />
          <path d="M0 0C18-6 24-22 20-30C10-26 4-14 0 0Z" fill={C.pinkShade} />
          <path d="M0 0C-10-12-10-30 0-40C10-30 10-12 0 0Z" fill={C.pink} />
          <path d="M0-4C-4-12-4-26 0-34" stroke={C.petalLine} strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="0" cy="-2" rx="8" ry="3" fill={C.gold} />
        </g>
      )}
    </g>
  )
}

/** Papyrus standing in the shallows, its foot at (x, y). */
function Papyrus({ x, y, s, flip }: { x: number; y: number; s: number; flip?: boolean }) {
  const C = useC()
  const stalk = (sx: number, h: number, lean: number, c: string, head: string) => (
    <g transform={`translate(${sx} 0)`}>
      <path d={`M0 0Q${lean * 0.3} ${-h * 0.5} ${lean} ${-h}`} stroke={c} strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* the umbrella of fine rays on top, each with a little tuft at its tip */}
      <g transform={`translate(${lean} ${-h})`}>
        {[-78, -56, -34, -12, 12, 34, 56, 78].map((r) => (
          <g key={r} transform={`rotate(${r})`}>
            <path d="M0 0L0-30" stroke={head} strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="0" cy="-32" rx="4" ry="6" fill={head} />
          </g>
        ))}
        <circle r="6" fill={c} />
      </g>
    </g>
  )
  return (
    <g transform={`translate(${fx(x)} ${fx(y)}) scale(${flip ? -s : s} ${s})`}>
      {stalk(-26, 110, -18, C.pine, C.leafDark)}
      {stalk(22, 124, 14, C.pine, C.leafShade)}
      {stalk(-6, 150, -6, C.leafDark, C.leaf)}
      {stalk(10, 92, 4, C.leafShade, C.leafLight)}
      <path d="M-44 0C-20-12 26-12 46 0Z" fill={C.leafDark} />
    </g>
  )
}

/** Two clay water jars on the sand, their feet at (x, y). */
function Jars({ x, y, s }: { x: number; y: number; s: number }) {
  const C = useC()
  const jar = (jx: number, k: number) => (
    <g transform={`translate(${jx} 0) scale(${k})`}>
      <ellipse cx="4" cy="2" rx="46" ry="9" fill={C.sandShade} />
      <path d="M-14-128H14C14-118 12-112 18-104C40-92 48-70 46-46C44-18 26 0 0 0C-26 0-44-18-46-46C-48-70-40-92-18-104C-12-112-14-118-14-128Z" fill={C.clay} />
      <path d="M14-128C14-118 12-112 18-104C40-92 48-70 46-46C44-18 26 0 0 0C18-12 26-40 24-66C22-88 14-100 8-108C6-114 6-122 6-128Z" fill={C.clayShade} />
      <path d="M-34-80C-30-92-22-98-14-100" stroke={C.clayLight} strokeWidth="7" strokeLinecap="round" fill="none" />
      <rect x="-20" y="-136" width="40" height="12" rx="6" fill={C.clayLight} />
      {/* a cream band with a row of little lotus buds */}
      <path d="M-44-62C-20-54 20-54 44-62L45-48C20-40-20-40-45-48Z" fill={C.cream} />
      {[-26, -9, 9, 26].map((bx) => (
        <path key={bx} d={`M${bx} -46C${bx - 5} -50 ${bx - 4} -56 ${bx} -59C${bx + 4} -56 ${bx + 5} -50 ${bx} -46Z`} fill={bx > 10 ? C.lilac : C.pink} />
      ))}
    </g>
  )
  return (
    <g transform={`translate(${fx(x)} ${fx(y)}) scale(${s})`}>
      {jar(0, 1)}
      {jar(74, 0.72)}
    </g>
  )
}

/** A feathery date palm frond pointing along +x from (0, 0), turned by `a` degrees: a midrib that arches up and droops,
 *  with leaflets hanging off both sides, shorter toward the tip. */
function Frond({ a, len, color, rib }: { a: number; len: number; color: string; rib: string }) {
  const [cx, cy, ex, ey] = [len * 0.45, -len * 0.34, len, len * 0.16]
  const pt = (t: number) => [2 * (1 - t) * t * cx + t * t * ex, 2 * (1 - t) * t * cy + t * t * ey]
  const dir = (t: number) => Math.atan2(2 * (1 - t) * cy + 2 * t * (ey - cy), 2 * (1 - t) * cx + 2 * t * (ex - cx))
  const leaflets: string[] = []
  for (let i = 1; i <= 8; i++) {
    const t = i / 9
    const [px, py] = pt(t)
    const d = dir(t)
    const l = len * 0.26 * (1 - t * 0.6)
    for (const turn of [0.8, -0.6]) {
      const q = d + turn
      const [tx, ty] = [px + Math.cos(q) * l, py + Math.sin(q) * l]
      const n = l * 0.3
      const [nx, ny] = [-Math.sin(q) * n, Math.cos(q) * n]
      const [mx, my] = [(px + tx) / 2, (py + ty) / 2]
      leaflets.push(`M${fx(px)} ${fx(py)}Q${fx(mx + nx)} ${fx(my + ny)} ${fx(tx)} ${fx(ty)}Q${fx(mx - nx)} ${fx(my - ny)} ${fx(px)} ${fx(py)}Z`)
    }
  }
  return (
    <g transform={`rotate(${a})`}>
      <path d={`M0 0C${fx(len * 0.3)} ${fx(-len * 0.4)} ${fx(len * 0.76)} ${fx(-len * 0.32)} ${fx(ex)} ${fx(ey)}C${fx(len * 0.7)} ${fx(-len * 0.06)} ${fx(len * 0.34)} ${fx(-len * 0.02)} 0 0Z`} fill={color} />
      <path d={leaflets.join('')} fill={color} />
      <path d={`M0 0Q${fx(cx)} ${fx(cy)} ${fx(ex)} ${fx(ey)}`} stroke={rib} strokeWidth={len * 0.035} strokeLinecap="round" fill="none" />
    </g>
  )
}

/** The big date palm in front, its foot at (x, y), leaning in from the right edge with a bunch of dates. `trunk` is
 *  how tall it is and `lean` how far its crown leans left (a share of the trunk), both before scaling by `s`. */
function BigPalm({ x, y, s, trunk, lean }: { x: number; y: number; s: number; trunk: number; lean: number }) {
  const C = useC()
  const T = trunk
  const dx = lean * T
  const top: [number, number] = [dx - 2, -T]
  return (
    <g transform={`translate(${fx(x)} ${fx(y)}) scale(${fx(s)})`}>
      <ellipse cx="-10" cy="4" rx="90" ry="14" fill={C.sandShade} />
      <path d={`M-26 0C-28 ${fx(-T * 0.32)} ${fx(dx * 0.5 - 22)} ${fx(-T * 0.68)} ${fx(top[0] - 12)} ${fx(-T)}L${fx(top[0] + 12)} ${fx(-T - 4)}C${fx(dx * 0.5 + 6)} ${fx(-T * 0.7)} -6 ${fx(-T * 0.34)} 2 0Z`} fill={C.trunk} />
      <path d={`M-11 0C-14 ${fx(-T * 0.32)} ${fx(dx * 0.5 - 8)} ${fx(-T * 0.68)} ${fx(top[0] + 1)} ${fx(-T - 2)}L${fx(top[0] + 12)} ${fx(-T - 4)}C${fx(dx * 0.5 + 6)} ${fx(-T * 0.7)} -6 ${fx(-T * 0.34)} 2 0Z`} fill={C.trunkShade} />
      {/* the rings on the trunk */}
      {Array.from({ length: Math.round(T / 48) }, (_, i) => {
        const t = (i + 0.6) / (Math.round(T / 48) + 1)
        const cx = -12 + (dx + 10) * t ** 1.6
        const cy = -T * t
        return <path key={i} d={`M${fx(cx - 14)} ${fx(cy + 3)}L${fx(cx + 12)} ${fx(cy - 2)}`} stroke={C.trunkShade} strokeWidth="5" strokeLinecap="round" />
      })}
      <g transform={`translate(${fx(top[0])} ${fx(top[1])})`}>
        <Frond a={-172} len={220} color={C.pine} rib={C.leafDark} />
        <Frond a={-6} len={230} color={C.pine} rib={C.leafDark} />
        <Frond a={146} len={170} color={C.leafDark} rib={C.pine} />
        <Frond a={34} len={176} color={C.leafDark} rib={C.pine} />
        <Frond a={-140} len={200} color={C.leafShade} rib={C.leafDark} />
        <Frond a={-38} len={210} color={C.leafShade} rib={C.leafDark} />
        <Frond a={170} len={186} color={C.leaf} rib={C.leafShade} />
        <Frond a={10} len={196} color={C.leaf} rib={C.leafShade} />
        <Frond a={-108} len={170} color={C.leaf} rib={C.leafShade} />
        <Frond a={-74} len={176} color={C.leafLight} rib={C.leaf} />
        {/* a bunch of dates */}
        <g fill={C.date}>
          {[[-22, 22], [-8, 30], [8, 24], [20, 32], [-14, 42], [4, 44], [18, 46]].map(([ex, ey], i) => (
            <ellipse key={i} cx={ex} cy={ey} rx="9" ry="12" />
          ))}
        </g>
        <g fill={C.dateLight}>
          {[[-18, 18], [10, 20], [-10, 38]].map(([ex, ey], i) => (
            <ellipse key={i} cx={ex} cy={ey} rx="6" ry="8" />
          ))}
        </g>
        <circle r="16" fill={C.trunkShade} />
      </g>
    </g>
  )
}

/** The sky: a soft blue that warms toward the horizon, and the happy sun. */
const Sky = memo(function Sky({ W, H }: Box) {
  const C = useC()
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { hz, sun } = layout({ W, H }, C.isNight)
  return (
    <svg viewBox={`0 0 ${fx(W)} ${fx(H)}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block' }}>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={fx(hz)}>
          <stop offset="0" stopColor={C.sky} />
          <stop offset="0.58" stopColor={C.skyLow} />
          <stop offset="1" stopColor={C.haze} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.35" stopColor="#FFF6CC" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={fx(W)} height={fx(H)} fill={`url(#${id}-sky)`} />
      <g transform={`translate(${fx(sun.x)} ${fx(sun.y)}) scale(${sun.r / 24})`}>
        <circle r="62" fill={`url(#${id}-glow)`} />
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d="M0-37L-3.5-28H3.5Z" fill="#FFD766" transform={`rotate(${i * 36})`} />
        ))}
        <circle r="24" fill="#FFE189" />
        <path d="M-17-6A24 24 0 0 1 8-22.6" stroke="#FFF6CC" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M-11-1q4-4.5 8 0M4-1q4-4.5 8 0" stroke="#B5762F" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <path d="M-6 7q6.5 6 13 0" stroke="#B5762F" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        <ellipse cx="-13.5" cy="6" rx="4" ry="2.6" fill="#FF9DB0" opacity="0.75" />
        <ellipse cx="14.5" cy="6" rx="4" ry="2.6" fill="#FF9DB0" opacity="0.75" />
      </g>
    </svg>
  )
})

/** The night sky: deep indigo that glows violet toward the horizon, a sprinkle of stars and a sleepy crescent moon
 *  where the sun stands by day. */
const NightSky = memo(function NightSky({ W, H }: Box) {
  const C = useC()
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { hz, sun } = layout({ W, H }, C.isNight)
  const r = (i: number, n: number) => {
    const v = Math.sin((i + 1) * 12.9898 * n + 7.3) * 43758.5453
    return v - Math.floor(v)
  }
  const m = sun.r / 24
  const clearOfMoon = (x: number, y: number) => Math.hypot(x - sun.x, y - sun.y) > 52 * m
  const stars = Array.from({ length: Math.round((W * hz) / 8000) }, (_, i) => ({ x: W * r(i, 1), y: (hz - 24) * r(i, 2) ** 1.25, s: 1.5 + r(i, 3) * 2.4, o: 0.45 + r(i, 4) * 0.55, c: ['#FFF6CC', '#FFF6CC', '#FFD9EC', '#CFE0FF'][i % 4] })).filter((p) => clearOfMoon(p.x, p.y))
  const big = Array.from({ length: Math.round(W / 130) }, (_, i) => ({ x: W * ((i + 0.2 + r(i, 5) * 0.6) / Math.round(W / 130)), y: (hz - 60) * (0.06 + r(i, 6) * 0.8), s: 7 + r(i, 7) * 6 })).filter((p) => clearOfMoon(p.x, p.y))
  return (
    <svg viewBox={`0 0 ${fx(W)} ${fx(H)}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block' }}>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={fx(hz)}>
          <stop offset="0" stopColor={C.sky} />
          <stop offset="0.6" stopColor={C.skyLow} />
          <stop offset="1" stopColor={C.haze} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.3" stopColor="#FFF2B8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFF2B8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={fx(W)} height={fx(H)} fill={`url(#${id}-sky)`} />
      {stars.map((p, i) => (
        <circle key={i} cx={fx(p.x)} cy={fx(p.y)} r={fx(p.s)} fill={p.c} opacity={fx(p.o)} />
      ))}
      {big.map((p, i) => (
        <path key={i} d="M0-1L.2-.2L1 0L.2.2L0 1L-.2.2L-1 0L-.2-.2Z" fill="#FFF6CC" transform={`translate(${fx(p.x)} ${fx(p.y)}) scale(${fx(p.s)})`} />
      ))}
      <g transform={`translate(${fx(sun.x)} ${fx(sun.y)}) scale(${fx(m)})`}>
        <circle r="74" fill={`url(#${id}-glow)`} />
        <g transform="rotate(-22)">
          <path d="M7.9-24.8A26 26 0 1 0 19.4 17.4A22 22 0 1 1 7.9-24.8Z" fill="#FFE189" />
          <path d="M-2-24A26 26 0 0 0-24.6-8" stroke="#FFF6CC" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* fast asleep, smiling */}
          <path d="M-21.5-4q3 2.6 6 0M-19.5 5q3 2.8 5.5 0.6" stroke="#B5762F" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      </g>
    </svg>
  )
})

/** The land is three drawings, far to near, so the lights of the show can shine between them: the far dunes and the
 *  pyramids; then the plateau, the green bank and the Nile; then the lotus pads and the sand in front. */
const Far = memo(function Far({ W, H }: Box) {
  const C = useC()
  const { hz, px, ps, wide } = layout({ W, H }, C.isNight)
  return (
    <svg viewBox={`0 0 ${fx(W)} ${fx(H)}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block' }}>
      {/* Far away: pale dunes, then the pyramids and the plateau they stand on. */}
      <path d={wave(-20, W + 20, hz - 34, 14, wide ? 7 : 5, 1, hz + 10)} fill={C.farDune} />
      <path d={wave(-20, W + 20, hz - 10, 8, wide ? 9 : 6, 2, hz + 10)} fill={C.farDune2} />
      <g transform={`translate(${px} ${hz}) scale(${ps})`}>
        <GizaPyramids />
      </g>
    </svg>
  )
})

const Mid = memo(function Mid({ W, H }: Box) {
  const C = useC()
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { hz, riverTop, riverBottom, px, ps, wide, sun } = layout({ W, H }, C.isNight)
  const bank = riverTop - 2
  const streaks: [number, number, number][] = [[0.06, 0.25, 70], [0.3, 0.15, 50], [0.47, 0.55, 90], [0.66, 0.3, 60], [0.86, 0.6, 80], [0.38, 0.8, 60], [0.74, 0.82, 100], [0.14, 0.7, 50], [0.95, 0.2, 40]]
  // the palms and houses along the far bank: [x as a share of W, size, lean, far]
  const palms: [number, number, number, 0 | 1][] = wide
    ? [[0.025, 1.15, -6, 0], [0.33, 0.8, -6, 1], [0.5, 0.85, -4, 1], [0.68, 0.95, 6, 0], [0.715, 0.75, -8, 1], [0.9, 0.9, -6, 1]]
    : [[0.03, 1, -6, 0], [0.3, 0.8, 6, 1], [0.7, 0.85, 6, 0], [0.75, 0.7, -8, 1]]
  const village = W * (wide ? 0.74 : 0.54)
  return (
    <svg viewBox={`0 0 ${fx(W)} ${fx(H)}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block' }}>
      <defs>
        <linearGradient id={`${id}-river`} gradientUnits="userSpaceOnUse" x1="0" y1={fx(riverTop)} x2="0" y2={fx(riverBottom)}>
          <stop offset="0" stopColor={C.waterTop} />
          <stop offset="0.4" stopColor={C.water} />
          <stop offset="1" stopColor={C.waterDeep} />
        </linearGradient>
      </defs>

      <g transform={`translate(${px} ${hz}) scale(${ps})`}>
        <GizaSand />
      </g>
      <path d={wave(-20, W + 20, hz + 4, 5, wide ? 10 : 6, 3, riverTop)} fill={C.plateau} />
      {/* A caravan on the plateau, walking toward the pyramids. */}
      {[0, 1, 2].map((i) => (
        <Camel key={i} x={W * (wide ? 0.1 : 0.07) + i * 64 * ps} y={hz + 16} s={0.56 * ps * (1 - i * 0.06)} />
      ))}

      {/* The green bank on the river's far side: fields, palms and a little village. */}
      <path d={wave(-20, W + 20, hz + 34, 6, wide ? 11 : 7, 4, riverTop + 4)} fill={C.green} />
      <path d={wave(-20, W + 20, hz + 52, 4, wide ? 12 : 7, 5, riverTop + 4)} fill={C.greenShade} />
      <MudHouse x={W * (wide ? 0.74 : 0.54)} y={hz + 50} w={50} h={34} dome />
      <MudHouse x={W * (wide ? 0.74 : 0.54) + 54} y={hz + 52} w={38} h={26} />
      {palms.map(([x, s, lean, tone], i) => (
        <BankPalm key={i} x={W * x} y={hz + 56 - tone * 6} s={s * ps * (wide ? 1 : 1.1)} lean={lean} tone={tone} />
      ))}
      {/* flowers in the fields */}
      {[0.09, 0.22, 0.41, 0.58, 0.77, 0.93].map((x, i) => (
        <g key={x}>
          <circle cx={fx(W * x)} cy={fx(hz + 62 + (i % 2) * 6)} r="5" fill={C.pinkLight} />
          <circle cx={fx(W * x)} cy={fx(hz + 62 + (i % 2) * 6)} r="2" fill={C.bloom} />
        </g>
      ))}

      {/* The Nile. */}
      <rect x="-20" y={fx(bank)} width={fx(W + 40)} height={fx(riverBottom - bank + 30)} fill={`url(#${id}-river)`} />
      <rect x="-20" y={fx(bank)} width={fx(W + 40)} height="5" fill={C.waterLight} opacity="0.85" />
      {streaks.map(([x, y, len], i) => (
        <rect key={i} x={fx(W * x)} y={fx(riverTop + 10 + (riverBottom - riverTop - 22) * y)} width={len * (0.6 + y * 0.6)} height="5" rx="2.5" fill={C.streak} opacity={(C.isNight ? 0.2 : 0.42) + (i % 3) * 0.1} />
      ))}
      {C.isNight && (
        <>
          {/* the moon's path on the water, and the lamplight from the village */}
          {[[0, 78], [1, 56], [2, 66], [3, 38]].map(([n, w]) => (
            <rect key={n} x={fx(sun.x - w / 2 + (n % 2) * 8)} y={fx(riverTop + 8 + n * ((riverBottom - riverTop - 18) / 4))} width={w} height="5" rx="2.5" fill="#FFF2B8" opacity={0.6 - n * 0.1} />
          ))}
          {[[8, 30], [26, 20]].map(([dx, w], n) => (
            <rect key={n} x={fx(village + dx)} y={fx(riverTop + 10 + n * 12)} width={w} height="4" rx="2" fill={C.door} opacity="0.55" />
          ))}
        </>
      )}
    </svg>
  )
})

const Front = memo(function Front({ W, H, site }: Box & { site: boolean }) {
  const C = useC()
  const { riverBottom, wide, palm } = layout({ W, H }, C.isNight)
  // the near sand's dune swells and ripples, spread over the whole width
  const ripples = Array.from({ length: wide ? 9 : 8 }, (_, i) => {
    const r = (n: number) => {
      const v = Math.sin((i + 1) * 12.9898 * n + 4.1) * 43758.5453
      return v - Math.floor(v)
    }
    return { x: W * (0.04 + (i / (wide ? 9 : 8)) * 0.9 + r(1) * 0.05), y: riverBottom + (H - riverBottom) * (0.2 + r(2) * 0.68), w: 60 + r(3) * 70 }
  })
  return (
    <svg viewBox={`0 0 ${fx(W)} ${fx(H)}`} width="100%" height="100%" style={{ position: 'absolute', inset: 0, display: 'block' }}>
      {/* lotus pads, off to the sides where the friends don't stand in front of them */}
      <LotusPad x={W * (wide ? 0.27 : 0.4)} y={riverBottom - 16} s={0.75} />
      <LotusPad x={W * (wide ? 0.305 : 0.45)} y={riverBottom - 8} s={0.55} flower={false} />
      <LotusPad x={W * (wide ? 0.77 : 0.9)} y={riverBottom - 14} s={0.7} />

      {/* The near bank: warm sand where the friends stand. */}
      <path d={wave(-20, W + 20, riverBottom + 2, 6, wide ? 8 : 5, 6, H + 10)} fill={C.wet} />
      <path d={wave(-20, W + 20, riverBottom + 14, 8, wide ? 7 : 5, 7, H + 10)} fill={C.sand} />
      {/* a broad soft swell of lighter sand on the left, and a shaded hollow on the right */}
      <path d={`M-20 ${fx(H + 10)}V${fx(riverBottom + (H - riverBottom) * 0.28)}C${fx(W * 0.18)} ${fx(riverBottom + (H - riverBottom) * 0.14)} ${fx(W * 0.42)} ${fx(riverBottom + (H - riverBottom) * 0.3)} ${fx(W * 0.56)} ${fx(H + 10)}Z`} fill={C.sandLight} opacity="0.75" />
      <path d={`M${fx(W * 0.7)} ${fx(H + 10)}C${fx(W * 0.78)} ${fx(riverBottom + (H - riverBottom) * 0.5)} ${fx(W * 0.92)} ${fx(riverBottom + (H - riverBottom) * 0.42)} ${fx(W + 20)} ${fx(riverBottom + (H - riverBottom) * 0.45)}V${fx(H + 10)}Z`} fill={C.sandShade} opacity="0.45" />
      {ripples.map((r, i) => (
        <path key={i} d={`M${fx(r.x)} ${fx(r.y)}q${fx(r.w / 2)} -9 ${fx(r.w)} 0`} stroke={C.sandShade} strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
      ))}
      {[[0.12, 0.62, 9], [0.15, 0.66, 6], [0.58, 0.9, 8], [0.84, 0.32, 7], [0.33, 0.44, 6], [0.62, 0.38, 5]].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={fx(W * x)} cy={fx(riverBottom + (H - riverBottom) * y)} rx={r * 1.5} ry={r} fill={C.pebble} />
          <ellipse cx={fx(W * x - r * 0.4)} cy={fx(riverBottom + (H - riverBottom) * y - r * 0.35)} rx={r * 0.6} ry={r * 0.35} fill={C.sandLight} />
        </g>
      ))}

      {/* Framing the left: papyrus at the water's edge and two clay jars on the sand (not on the building site). */}
      <Papyrus x={W * (wide ? 0.035 : 0.06)} y={riverBottom + 18} s={wide ? 1.05 : 0.9} />
      {!site && <Jars x={W * (wide ? 0.09 : 0.11)} y={H * (wide ? 0.95 : 0.93)} s={wide ? Math.min(1.05, H / 900) : Math.min(0.85, H / 1600)} />}
      {/* Framing the right: papyrus, and by day the big date palm leaning in. */}
      <Papyrus x={W * (wide ? 0.82 : 0.7)} y={riverBottom + 14} s={wide ? 0.8 : 0.7} flip />
      {/* (by night the big palm is away: that edge is where the show's lights wait) */}
      {!C.isNight && <BigPalm {...palm} />}
    </svg>
  )
})

/** A puffy cloud (the Nile's). It fills its box. */
function Cloud() {
  return (
    <svg viewBox="0 0 120 60" style={{ display: 'block', width: '100%', height: '100%' }}>
      <path d="M18 52C4 52 2 36 16 33C14 20 32 12 42 22C48 6 76 6 80 24C92 16 108 26 102 38C116 40 114 52 102 52Z" fill="#fff" opacity="0.95" />
      <path d="M18 52C8 52 4 44 9 38C22 46 84 48 110 42C112 47 109 52 102 52Z" fill="#E4DDF6" opacity="0.8" />
      <path d="M30 26C34 20 40 18 46 21" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** The felucca on the Nile: a pink hull and a big cream sail with pink stripes, about 160 units tall. */
function Felucca() {
  const C = useC()
  const fade = { transition: 'fill 0.6s' }
  return (
    <svg viewBox="-80 -170 170 190" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}>
      <ellipse cx="2" cy="8" rx="78" ry="7" fill={C.streak} opacity={C.isNight ? 0.25 : 0.45} />
      <path d="M8-160C-34-130-62-80-72-24C-40-18-10-18 12-22Z" fill={C.sail} style={fade} />
      <path d="M8-160C0-110 4-60 12-22C0-20-14-19-26-19C-22-70-10-120 8-160Z" fill={C.sailShade} style={fade} />
      <path d="M-22-126C-10-122 0-121 6-122" stroke={C.pink} strokeWidth="9" fill="none" />
      <path d="M-50-74C-30-68-8-66 8-67" stroke={C.pinkLight} strokeWidth="9" fill="none" />
      <path d="M6-164L9-164L14-4L10-4Z" fill={C.trunkShade} />
      <path d="M-78-22C-40-14-6-14 26-26" stroke={C.trunk} strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M-74-8C-40 2 40 2 82-18C76 6 50 16 4 16C-40 16-66 8-74-8Z" fill={C.pink} />
      <path d="M-70 2C-40 12 40 10 78-8C68 10 44 16 4 16C-38 16-62 10-70 2Z" fill={C.pinkShade} />
      <path d="M-72-6C-40 4 40 4 80-15" stroke="#FFF7F0" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="62" cy="-6" rx="5" ry="3.4" fill={C.gold} />
      {/* at night: a little lantern on the stern */}
      {C.isNight && (
        <>
          <path d="M-66-8V-30" stroke={C.trunkShade} strokeWidth="3" strokeLinecap="round" />
          <circle cx="-66" cy="-36" r="17" fill="#FFE189" opacity="0.3" />
          <rect x="-71" y="-43" width="10" height="13" rx="4" fill="#FFE189" />
          <rect x="-72" y="-45" width="12" height="4" rx="2" fill={C.goldShade} />
        </>
      )}
    </svg>
  )
}

const layer: CSSProperties = { position: 'absolute', pointerEvents: 'none' }

/** A spot in the scene (in units) as CSS, for the small moving layers. */
const at = (b: Box, x: number, y: number, w: number, h: number): CSSProperties => ({ ...layer, left: `${(x / b.W) * 100}%`, top: `${(y / b.H) * 100}%`, width: `${(w / b.W) * 100}%`, height: `${(h / b.H) * 100}%` })

/** What a light of the show can color: the three pyramids and the felucca's sail. */
export const SHOW_SPOTS = ['small', 'white', 'gold', 'boat'] as const
export type ShowSpot = (typeof SHOW_SPOTS)[number]
export type ShowLights = Partial<Record<ShowSpot, string>>

/** The middle of each thing a light can color, in pixels, on a scene of this size. */
export function showSpots(width: number, height: number): Record<ShowSpot, { x: number; y: number }> {
  const u = Math.min(width, height) / 1000 || 1
  const L = layout({ W: width / u, H: height / u }, true)
  const pyramid = (p: { cx: number; y: number; h: number }) => ({ x: (L.px + p.cx * L.ps) * u, y: (L.hz + (p.y - p.h * 0.42) * L.ps) * u })
  return { small: pyramid(GIZA.small), white: pyramid(GIZA.white), gold: pyramid(GIZA.gold), boat: { x: (L.felucca.x - 28 * L.felucca.s) * u, y: (L.felucca.y - 84 * L.felucca.s) * u } }
}

/** Fills its parent: Giza, with the friends' ground at the bottom (StoryBeat's or Stage's `scene`). `site` leaves the
 *  jars out of the front corner, for the pyramid builders' camel to stand there. `night` is the same place under the
 *  moon; `lit` (the light show) gives a pyramid or the felucca's sail the color of the light shining on it. */
export function GizaScene({ site = false, night = false, lit }: { site?: boolean; night?: boolean; lit?: ShowLights }) {
  const C = night ? NIGHT : DAY
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const u = Math.min(width, height) / 1000
  const box = u > 0 ? { W: width / u, H: height / u } : null
  return (
    <div ref={ref} aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', background: C.sand }}>
      <TonesContext.Provider value={C}>{box && <GizaLayers box={box} site={site} lit={lit} />}</TonesContext.Provider>
    </div>
  )
}

/** Twinkling stars: where (a share of the width, a share of the sky's height), how big, and how long between twinkles. */
const TWINKLES: [number, number, number, number][] = [[0.07, 0.55, 30, 1.9], [0.16, 0.14, 38, 2.6], [0.43, 0.38, 26, 3.1], [0.62, 0.1, 34, 2.2], [0.8, 0.16, 28, 3.4], [0.93, 0.36, 24, 2.8]]

function GizaLayers({ box, site, lit }: { box: Box; site: boolean; lit?: ShowLights }) {
  const C = useC()
  const { W, H } = box
  const L = layout(box, C.isNight)
  const k = L.ps
  const tip = { x: L.px + GIZA.gold.cx * k, y: L.hz + (4 - GIZA.gold.h) * k }
  const clouds = L.wide
    ? [
        { x: W * 0.46, y: H * 0.1, w: 190, drift: 3, secs: 40 },
        { x: W * 0.84, y: H * 0.17, w: 130, drift: -3, secs: 48 },
        { x: W * 0.04, y: H * 0.3, w: 110, drift: 2.5, secs: 34 },
      ]
    : [
        { x: W * 0.5, y: H * 0.07, w: 200, drift: 4, secs: 40 },
        { x: W * 0.06, y: H * 0.24, w: 150, drift: 3, secs: 46 },
        { x: W * 0.68, y: H * 0.27, w: 120, drift: -3, secs: 34 },
      ]
  const f = L.felucca
  const whole: CSSProperties = { ...layer, inset: 0, willChange: 'transform' }
  const lights = PYRAMIDS.filter((id) => lit?.[id]).map((id) => ({ id, color: lit![id]!, ...GIZA[id] }))
  const gizaBox = at(box, L.px + GIZA_BOX.x * k, L.hz + GIZA_BOX.y * k, GIZA_BOX.w * k, GIZA_BOX.h * k)
  const river = L.riverBottom - L.riverTop
  const boatTones = useMemo<Tones>(() => (lit?.boat ? { ...C, sail: mix(lit.boat, '#FFFFFF', 0.35), sailShade: mix(lit.boat, '#2B2768', 0.12) } : C), [C, lit?.boat])
  return (
    <>
      <div style={whole}>{C.isNight ? <NightSky W={W} H={H} /> : <Sky W={W} H={H} />}</div>
      {C.isNight ? (
        <>
          {TWINKLES.map(([x, y, w, rest], i) => (
            <motion.div key={i} animate={{ scale: [0, 1, 0], rotate: [0, 45] }} transition={{ duration: 1.8, delay: i * 0.5, repeat: Infinity, repeatDelay: rest, ease: 'easeInOut' }} style={{ ...at(box, W * x - w / 2, L.hz * y - w / 2, w, w), willChange: 'transform' }}>
              <Twinkle />
            </motion.div>
          ))}
          {/* now and then, a shooting star */}
          <motion.div animate={{ x: ['0%', '-240%'], y: ['0%', '170%'], opacity: [0, 1, 1, 0] }} transition={{ duration: 1.1, delay: 3, repeat: Infinity, repeatDelay: 8, ease: 'easeIn' }} style={{ ...at(box, W * (L.wide ? 0.56 : 0.8), L.hz * 0.04, 110, 78), willChange: 'transform' }}>
            <ShootingStar />
          </motion.div>
        </>
      ) : (
        clouds.map((c, i) => (
          <motion.div key={i} animate={{ x: [`${-c.drift}vw`, `${c.drift}vw`] }} transition={{ duration: c.secs, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ ...at(box, c.x, c.y, c.w, c.w / 2), willChange: 'transform' }}>
            <Cloud />
          </motion.div>
        ))
      )}
      {lit ? (
        <>
          {/* A glow in the sky behind each lit pyramid, the pyramid in its color, and its shimmer on the Nile: each a
              small layer of its own that fades in, between the three drawings of the land. */}
          {lights.map((p) => (
            <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} style={{ ...at(box, L.px + (p.cx - p.base * 0.8) * k, L.hz + (p.y - p.h * 0.5 - p.base * 0.8) * k, p.base * 1.6 * k, p.base * 1.6 * k), background: `radial-gradient(closest-side, ${p.color}AA, ${p.color}00)`, transition: 'background 0.6s', willChange: 'opacity' }} />
          ))}
          <div style={whole}>
            <Far W={W} H={H} />
          </div>
          {lights.map((p) => (
            <motion.div key={p.id} data-lit={p.id} data-color={p.color} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} style={{ ...gizaBox, willChange: 'opacity' }}>
              <LitPyramid id={p.id} color={p.color} />
            </motion.div>
          ))}
          <div style={whole}>
            <Mid W={W} H={H} />
          </div>
          {lights.map((p) => (
            <motion.div key={p.id} initial={{ opacity: 0 }} animate={{ opacity: 1, scaleX: [0.86, 1.08] }} transition={{ opacity: { duration: 0.8 }, scaleX: { duration: 1.7, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' } }} style={{ ...at(box, L.px + p.cx * k - p.base * 0.16 * k, L.riverTop + 7, p.base * 0.32 * k, river - 14), willChange: 'transform, opacity' }}>
              <Shimmer color={mix(p.color, '#FFFFFF', 0.3)} />
            </motion.div>
          ))}
          <div style={whole}>
            <Front W={W} H={H} site={site} />
          </div>
        </>
      ) : (
        <div style={whole}>
          <Far W={W} H={H} />
          <Mid W={W} H={H} />
          <Front W={W} H={H} site={site} />
        </div>
      )}
      {/* the felucca rocks on the water */}
      <motion.div animate={{ y: ['-1.5%', '1.5%'], rotate: [-1.5, 1.5] }} transition={{ duration: 2.6, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ ...at(box, f.x - 80 * f.s, f.y - 170 * f.s, 170 * f.s, 190 * f.s), transformOrigin: '50% 90%', willChange: 'transform' }}>
        {lit?.boat && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} style={{ position: 'absolute', left: '-18%', top: '-8%', width: '100%', aspectRatio: '1', background: `radial-gradient(closest-side, ${lit.boat}AA, ${lit.boat}00)`, transition: 'background 0.6s' }} />}
        <TonesContext.Provider value={boatTones}>
          <Felucca />
        </TonesContext.Provider>
      </motion.div>
      {/* the golden capstone catches the sun (or the moon) */}
      <motion.div animate={{ scale: [0, 1, 0], rotate: [0, 45] }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }} style={{ ...at(box, tip.x - 28 * k, tip.y - 28 * k, 56 * k, 56 * k), willChange: 'transform' }}>
        <Twinkle />
      </motion.div>
    </>
  )
}

/** A lit pyramid's color on the Nile: a few soft bars of light. It fills its box. */
function Shimmer({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 120 60" preserveAspectRatio="none" style={{ display: 'block', width: '100%', height: '100%' }}>
      {[[14, 3, 92], [32, 17, 62], [22, 31, 74], [42, 45, 40]].map(([x, y, w]) => (
        <rect key={y} x={x} y={y} width={w} height="8" rx="4" fill={color} opacity={0.85 - y * 0.008} style={{ transition: 'fill 0.6s' }} />
      ))}
    </svg>
  )
}

/** A shooting star falling to the lower left: a bright head and a tail that fades. It fills its box. */
function ShootingStar() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg viewBox="0 0 110 78" style={{ display: 'block', width: '100%', height: '100%' }}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="8" y1="70" x2="104" y2="6">
          <stop offset="0" stopColor="#FFFBE8" />
          <stop offset="1" stopColor="#FFFBE8" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M8 70L104 6" stroke={`url(#${id})`} strokeWidth="5" strokeLinecap="round" />
      <circle cx="8" cy="70" r="6" fill="#FFFBE8" />
    </svg>
  )
}

function Twinkle(): ReactNode {
  return (
    <svg viewBox="0 0 40 40" style={{ display: 'block', width: '100%', height: '100%' }}>
      <path d="M20 0L23.5 16.5L40 20L23.5 23.5L20 40L16.5 23.5L0 20L16.5 16.5Z" fill="#FFFBE8" />
      <circle cx="20" cy="20" r="4" fill="#fff" />
    </svg>
  )
}
