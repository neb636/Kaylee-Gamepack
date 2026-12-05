// Nai Nai, the grandma giant panda who hosts Hotpot Night in Chongqing (reference: assets/nainai.webp, never shown in
// the game). She is Bao Bao's rig in a grandma's clothes, so she breathes, blinks, watches her finger, talks with her
// own voice and has every one of Bao Bao's actions. Her clothes are drawn here as Bao Bao's `wear`: a silver bun with a
// pink flower, round gold glasses, a mint dress with a frog-button collar and a lavender apron with a scalloped hem.
//
//   <NaiNai ref={nai} height="40vh" />     await nai.current?.play('cheer')
//   <NaiNai foggy />                       her glasses are steamed up (the hotpot's big boil)
//   <NaiNai hat="on" />                    her pink sun hat (the Tea Hill), worn over her bun: "up" waits above her head
//                                          unseen, "away" flies off it; changing it animates
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { BaoBao, BAOBAO_ACTIONS } from './BaoBao'
import { INK, inkPass, line } from './ink'

export const NAINAI_ACTIONS: Record<string, number> = { wave: BAOBAO_ACTIONS.wave, cheer: BAOBAO_ACTIONS.cheer, hop: BAOBAO_ACTIONS.hop, nod: BAOBAO_ACTIONS.nod, shake: BAOBAO_ACTIONS.shake, wiggle: BAOBAO_ACTIONS.wiggle, munch: BAOBAO_ACTIONS.munch, sneeze: BAOBAO_ACTIONS.sneeze }

const HAIR = '#F7F2EE'
const HAIR_SHADE = '#E2D8D2'
const MINT = '#8FE3C8'
const MINT_SHADE = '#72D0B3'
const MINT_DARK = '#3F9C7E'
const LAV = '#D9CCFF'
const LAV_SHADE = '#C4B2F7'
const LAV_FLOWER = '#F6F2FF'
const BUTTER = '#FBEA9A'
const PINK = '#FF8FB8'
const PINK_LIGHT = '#FFC4D2'
const GOLD = '#FFC83D'
const RIM = '#E2A93B'
const JADE = '#7CCBA2'
const FOG = '#F1EEEA'
const FOG_SHADE = '#E2DCD6'

// Her hair: swept up from her forehead into a round bun on top.
const HAIR_CAP = 'M116 114 C106 90 122 62 150 54 C166 44 184 40 200 42 C216 40 234 44 250 54 C278 62 294 90 284 114 C278 120 266 104 250 100 C234 90 216 88 200 94 C184 88 166 90 150 100 C134 104 122 120 116 114Z'
const BUN = 'M200 -6 C228 -6 244 12 244 32 C244 54 226 64 200 64 C174 64 156 54 156 32 C156 12 172 -6 200 -6Z'
// The mint dress over her shoulders, chest and lap; it tucks in at the sides so her feet show.
const DRESS = 'M156 288 C120 290 92 302 86 332 C80 362 94 386 120 398 C126 432 152 474 200 474 C248 474 274 432 280 398 C306 386 320 362 314 332 C308 302 280 290 244 288Z'
const DRESS_SHADE = 'M86 336 C82 362 96 386 120 398 C126 432 152 474 200 474 C248 474 274 432 280 398 C304 386 318 362 314 336 C306 360 288 374 266 380 C262 418 240 454 200 456 C160 454 138 418 134 380 C112 374 94 360 86 336Z'
const COLLAR = 'M160 292 C176 286 224 286 240 292 C244 306 242 318 236 326 C214 331 186 331 164 326 C158 318 156 306 160 292Z'
// The apron: a bib on two straps, a waistband and a skirt with a scalloped hem.
const BIB = 'M164 332 L236 332 C238 348 240 360 242 374 L158 374 C160 360 162 348 164 332Z M165 334 L154 300 L164 298 L174 334Z M226 334 L236 298 L246 300 L235 334Z'
const SKIRT_HEM = (() => {
  let d = 'M150 380 L250 380 C264 404 274 428 280 452'
  for (let x = 280; x > 130; x -= 25) d += ` Q${x - 12.5} 472 ${x - 25} 452`
  return `${d} C126 428 136 404 150 380Z`
})()
const SKIRT_SHADE = (() => {
  let d = 'M128 440 C160 446 240 446 278 440 L280 452'
  for (let x = 280; x > 130; x -= 25) d += ` Q${x - 12.5} 472 ${x - 25} 452`
  return `${d}Z`
})()
const WAIST = 'M150 368 L250 368 C253 374 253 382 250 388 L150 388 C147 382 147 374 150 368Z'
// A short puffed sleeve, in the arm's own units (shoulder at 0,0; the paw pads start at y≈43).
const SLEEVE = 'M-31 2 C-33 -30 33 -30 31 2 C31 16 30 28 29 36 C14 42 -14 42 -29 36 C-30 28 -31 16 -31 2Z'
const CUFF = 'M-29 30 C-14 36 14 36 29 30 C29 33 29 35 29 36 C14 42 -14 42 -29 36 C-29 35 -29 33 -29 30Z'

/** A little five-petal flower centered at x,y: `pass` draws the ink copy. */
const flower = (x: number, y: number, r: number, petal: string, middle: string, pass = false) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} fill={pass ? undefined : petal} cx={Math.sin((a * Math.PI) / 180) * r} cy={-Math.cos((a * Math.PI) / 180) * r} r={r * 0.78} />
    ))}
    <circle fill={pass ? undefined : middle} r={r * 0.62} />
  </g>
)

const APRON_FLOWERS: [number, number][] = [[184, 346], [218, 358], [148, 418], [198, 404], [250, 420], [176, 446], [226, 446]]

const head = (
  <g>
    <g {...inkPass()}>
      <path d={BUN} />
      <path d={HAIR_CAP} />
    </g>
    <path fill={HAIR} d={BUN} />
    <path fill={HAIR_SHADE} d="M158 42 C166 58 182 64 200 64 C218 64 234 58 242 42 C230 52 216 56 200 56 C184 56 170 52 158 42Z" />
    <path {...line(3.2)} d="M172 18 C184 4 216 4 228 18 M226 44 C236 38 240 28 236 20" />
    <path fill={HAIR} d={HAIR_CAP} />
    <path {...line(3.2)} d="M132 100 C130 82 142 68 160 62 M168 94 C170 80 178 70 190 64 M268 100 C270 82 258 68 240 62 M232 94 C230 80 222 70 210 64" />
    {/* A pink flower tucked in at the left of her bun, with two jade leaves. */}
    <g transform="translate(160 44) rotate(-14)">
      <g {...inkPass()}>
        <path d="M6 10 C22 6 34 12 38 22 C26 26 14 22 6 10Z M-6 12 C-10 28 -4 38 6 42 C10 30 6 20 -6 12Z" />
        {flower(0, 0, 13, INK, INK, true)}
      </g>
      <path fill={JADE} d="M6 10 C22 6 34 12 38 22 C26 26 14 22 6 10Z M-6 12 C-10 28 -4 38 6 42 C10 30 6 20 -6 12Z" />
      {flower(0, 0, 13, PINK, GOLD)}
      <circle fill={PINK_LIGHT} cx="-6" cy="-12" r="4" />
      <circle fill="#fff" opacity="0.7" cx="-3" cy="-3" r="2.6" />
    </g>
  </g>
)

/** Round gold glasses, steamed up when `foggy` (the lenses fade to a soft white with a shine). Drawn in her face, so
 *  they follow her eyes; wide enough that her eyes, lashes and happy arcs all sit inside the lenses. */
const LENS_R = 37
const LENS_Y = 198
const RIMS = `M${146 - LENS_R} ${LENS_Y} a${LENS_R} ${LENS_R} 0 1 0 ${LENS_R * 2} 0 a${LENS_R} ${LENS_R} 0 1 0 ${-LENS_R * 2} 0 M${254 - LENS_R} ${LENS_Y} a${LENS_R} ${LENS_R} 0 1 0 ${LENS_R * 2} 0 a${LENS_R} ${LENS_R} 0 1 0 ${-LENS_R * 2} 0 M183 191 Q200 180 217 191 M109 190 L92 186 M291 190 L308 186`
const glasses = (foggy: boolean) => (
  <g>
    <g style={{ opacity: foggy ? 1 : 0, transition: 'opacity 0.4s' }}>
      {[146, 254].map((x) => (
        <g key={x}>
          <circle fill={FOG} cx={x} cy={LENS_Y} r={LENS_R} />
          <path fill={FOG_SHADE} d={`M${x - 33} ${LENS_Y + 14} C${x - 22} ${LENS_Y + 26} ${x + 22} ${LENS_Y + 26} ${x + 33} ${LENS_Y + 14} C${x + 26} ${LENS_Y + 32} ${x - 26} ${LENS_Y + 32} ${x - 33} ${LENS_Y + 14}Z`} />
          <path {...line(6, '#fff')} d={`M${x - 20} ${LENS_Y - 4} L${x - 4} ${LENS_Y - 20} M${x - 14} ${LENS_Y + 8} L${x + 8} ${LENS_Y - 14}`} />
        </g>
      ))}
    </g>
    <path {...line(10, INK)} d={RIMS} />
    <path {...line(4.5, RIM)} d={RIMS} />
  </g>
)

// Her sun hat (the Tea Hill): a soft pink garden hat with a round crown and a floppy brim, nothing like Po Po's straw
// cone. Drawn in her head's units, so it sits on her and moves with her head: the crown covers the bun and the flower,
// the brim rests on her forehead just above her glasses.
const HAT_BRIM = 'M50 104 C84 78 136 70 200 70 C264 70 316 78 350 104 C360 116 352 128 336 130 C254 142 146 142 64 130 C48 128 40 116 50 104Z'
const HAT_CROWN = 'M118 92 C110 30 150 -18 200 -18 C250 -18 290 30 282 92 C246 106 154 106 118 92Z'
const HAT_SPOT: Record<'on' | 'up' | 'away', string> = { on: 'rotate(-4deg)', up: 'translate(0px, -150px) rotate(10deg)', away: 'translate(190px, -330px) rotate(140deg)' }
const sunHat = (at: 'on' | 'up' | 'away') => (
  <g style={{ transformBox: 'fill-box', transformOrigin: '50% 80%', transform: HAT_SPOT[at], opacity: at === 'on' ? 1 : 0, transition: 'transform 0.6s ease-out, opacity 0.6s ease-out' }}>
    <g {...inkPass()}>
      <path d={HAT_BRIM} />
      <path d={HAT_CROWN} />
    </g>
    <path fill="#FFC4DA" d={HAT_BRIM} />
    <path fill="#FF9FC4" d="M48 110 C140 124 260 124 352 110 C358 120 350 128 336 130 C254 142 146 142 64 130 C50 128 42 120 48 110Z" />
    <path fill="#FFD3E4" d={HAT_CROWN} />
    <path fill="#FFE6EF" d="M150 14 C162 0 178 -8 192 -10 C170 4 160 30 156 56 C146 44 144 28 150 14Z" />
    <path fill="#B9A6F5" d="M118 74 C154 88 246 88 282 74 L282 92 C246 106 154 106 118 92Z" />
    <path {...line(3)} d="M118 74 C154 88 246 88 282 74" />
    <g transform="translate(250 84) rotate(-8)">
      <g {...inkPass()}>{flower(0, 0, 12, INK, INK, true)}</g>
      {flower(0, 0, 12, PINK, GOLD)}
      <circle fill="#fff" opacity="0.7" cx="-3" cy="-3" r="2.4" />
    </g>
  </g>
)

const body = (
  <g>
    <g {...inkPass()}>
      <path d={DRESS} />
      <path d={COLLAR} />
    </g>
    <path fill={MINT} d={DRESS} />
    <path fill={MINT_SHADE} d={DRESS_SHADE} />
    <path fill={MINT} d={COLLAR} />
    <path {...line(3, MINT_DARK)} d="M166 319 C186 324 214 324 234 319" />
    {/* The frog button on her collar: two loops and a knot. */}
    <g transform="translate(216 316)">
      <path {...line(3.2, MINT_DARK)} d="M-12 0 C-12 -6 -4 -6 -2 0 C-4 6 -12 6 -12 0Z M12 0 C12 -6 4 -6 2 0 C4 6 12 6 12 0Z" />
      <circle fill={MINT_DARK} r="3.4" />
    </g>
    <g {...inkPass()}>
      <path d={BIB} />
      <path d={SKIRT_HEM} />
      <path d={WAIST} />
    </g>
    <path fill={LAV} d={BIB} />
    <path fill={LAV} d={SKIRT_HEM} />
    <path fill={LAV_SHADE} d={SKIRT_SHADE} />
    {APRON_FLOWERS.map(([x, y]) => (
      <g key={`${x},${y}`}>{flower(x, y, 6.5, LAV_FLOWER, BUTTER)}</g>
    ))}
    <path fill={LAV_SHADE} d={WAIST} />
    <path {...line(3)} d="M150 368 L250 368 M150 388 L250 388" />
  </g>
)

const sleeve = (
  <g>
    <g {...inkPass()}>
      <path d={SLEEVE} />
    </g>
    <path fill={MINT} d={SLEEVE} />
    <path fill={MINT_SHADE} d={CUFF} />
    <path {...line(3)} d="M-29 30 C-14 36 14 36 29 30" />
  </g>
)

/** Nai Nai the grandma panda. Actions: wave, cheer, hop, nod, shake, wiggle, munch, sneeze. Voice: nainai. */
export const NaiNai = forwardRef<PuppetHandle, { height?: string; style?: CSSProperties; onTap?: () => void; foggy?: boolean; hat?: 'on' | 'up' | 'away' }>(function NaiNai({ height, style, onTap, foggy = false, hat }, ref) {
  const top = hat ? (
    <g>
      {head}
      {sunHat(hat)}
    </g>
  ) : (
    head
  )
  return <BaoBao ref={ref} height={height} style={style} onTap={onTap} voice="nainai" name="Nai Nai" plain wear={{ head: top, body, arm: sleeve, face: glasses(foggy) }} />
})
