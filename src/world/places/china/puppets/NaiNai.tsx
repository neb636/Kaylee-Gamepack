// Nai Nai, the grandma giant panda who hosts Hotpot Night in Chongqing (reference: assets/nainai.webp, never shown in
// the game). She is Bao Bao's rig in a grandma's clothes, so she breathes, blinks, watches her finger, talks with her
// own voice and has every one of Bao Bao's actions. Her clothes are drawn here as Bao Bao's `wear`, in the same flat look
// (no outlines, light from the top left): a silver bun with a pink flower, round gold glasses, a mint dress with a
// frog-button collar and a lavender apron with a scalloped hem.
//
//   <NaiNai ref={nai} height="40vh" />     await nai.current?.play('cheer')
//   <NaiNai foggy />                       her glasses are steamed up (the hotpot's big boil)
//   <NaiNai hat="on" />                    her pink sun hat (the Tea Hill), worn over her bun: "up" waits above her head
//                                          unseen, "away" flies off it; changing it animates
import { forwardRef, type CSSProperties } from 'react'
import type { PuppetHandle } from '../../../../sdk'
import { BaoBao, BAOBAO_ACTIONS } from './BaoBao'
import { line } from './ink'

export const NAINAI_ACTIONS: Record<string, number> = { wave: BAOBAO_ACTIONS.wave, cheer: BAOBAO_ACTIONS.cheer, hop: BAOBAO_ACTIONS.hop, nod: BAOBAO_ACTIONS.nod, shake: BAOBAO_ACTIONS.shake, wiggle: BAOBAO_ACTIONS.wiggle, munch: BAOBAO_ACTIONS.munch, sneeze: BAOBAO_ACTIONS.sneeze }

/** Silver hair with a lavender cast, so it stands off her cream forehead and a cream page. */
const HAIR = '#F0ECF5'
const HAIR_LIGHT = '#FCFAFF'
const HAIR_SHADE = '#D2C9E0'
const HAIR_DEEP = '#B4A9C9'
/** The shadow her hair and hat cast on her cream forehead. */
const BROW_SHADE = '#F1CFBA'
const MINT = '#8FE3C8'
const MINT_LIGHT = '#B9F2DF'
/** The underside of a sleeve; her dress behind the sleeves is a step deeper, so a raised arm still reads. */
const MINT_SOFT = '#79D6BB'
const MINT_SHADE = '#62C5AA'
const MINT_DEEP = '#4DB097'
const MINT_DARK = '#358A73'
const LAV = '#D9CCFF'
const LAV_LIGHT = '#EBE3FF'
const LAV_SHADE = '#BDA9F4'
const LAV_DEEP = '#A38DE3'
const LAV_FLOWER = '#F8F5FF'
const LAV_FLOWER_SHADE = '#EFE9FF'
const BUTTER = '#FBE47E'
const PINK = '#FF8FB8'
const PINK_LIGHT = '#FFC4D2'
const PINK_SHADE = '#F57AA6'
const GOLD = '#FFC83D'
const RIM = '#F0B840'
const RIM_LIGHT = '#FFE59A'
const RIM_SHADE = '#C4862B'
const JADE = '#7CCBA2'
const JADE_SHADE = '#57AD86'
const FOG = '#F3F0F5'
const FOG_SHADE = '#DCD5E6'
const FUR_SHADE = '#371C14'

// Her hair: swept up from her forehead into a round bun on top.
const HAIR_CAP = 'M115 116 C104 90 120 62 150 52 C166 44 184 40 200 42 C216 40 234 44 250 52 C280 62 296 90 285 116 C278 121 266 105 250 101 C234 91 216 89 200 95 C184 89 166 91 150 101 C134 105 122 121 115 116Z'
const HAIR_CAP_SHADE = 'M262 57 C284 70 294 94 285 116 C278 121 266 105 250 101 C234 91 216 89 200 95 C184 89 166 91 150 101 C134 105 122 121 115 116 C113 112 112 107 111 103 C122 104 132 92 148 88 C166 80 184 79 200 85 C216 79 234 80 250 90 C262 94 270 98 274 92 C278 82 272 68 262 57Z'
const BUN = 'M200 -7 C228 -7 245 11 245 32 C245 54 227 65 200 65 C173 65 155 54 155 32 C155 11 172 -7 200 -7Z'
const BUN_SHADE = 'M226 0 C238 7 245 19 245 32 C245 54 227 65 200 65 C178 65 162 58 157 44 C168 52 182 54 196 53 C220 51 234 40 234 22 C234 14 231 6 226 0Z'
// The mint dress over her neck, shoulders, chest and lap; it tucks in at the sides so her feet show. Its neck goes up
// behind her chin, so nothing dark shows there when her head comes up for a sneeze.
const DRESS = 'M200 264 C234 264 258 272 268 285 C298 291 314 308 318 332 C324 364 308 388 282 400 C284 452 262 476 200 476 C138 476 116 452 118 400 C92 388 76 364 82 332 C86 308 102 291 132 285 C142 272 166 264 200 264Z'
/** The bright front of it, between the apron's straps. */
const CHEST = 'M157 286 L243 286 L230 340 L170 340Z'
const DRESS_SHADE = 'M316 324 L318 332 C324 364 308 388 282 400 C284 452 262 476 200 476 C138 476 116 452 118 400 C138 440 164 460 200 460 C250 456 256 420 258 388 C290 380 312 358 316 324Z'
/** Her chin's shadow on the collar. */
const NECK_SHADE = 'M200 264 C234 264 258 272 268 285 L272 294 C240 311 160 311 128 294 L132 285 C142 272 166 264 200 264Z'
// The apron: a bib on two straps, a waistband and a skirt with a scalloped hem.
const STRAPS = 'M164 340 L150 288 L163 284 L176 340Z M224 340 L237 284 L250 288 L236 340Z'
const STRAPS_SHADE = 'M153.5 301 L150 288 L163 284 L167 303 C162 303 158 302 153.5 301Z M233 303 L237 284 L250 288 L246.5 301 C242 302 238 303 233 303Z'
const BIB = 'M170 332 L230 332 Q236 332 237 338 C238 350 240 362 242 376 L158 376 C160 362 162 350 163 338 Q164 332 170 332Z'
const scallops = () => {
  let d = ''
  for (let x = 280; x > 130; x -= 25) d += ` Q${x - 12.5} 474 ${x - 25} 452`
  return d
}
const SKIRT_HEM = `M150 380 L250 380 C264 404 274 428 280 452${scallops()} C126 428 136 404 150 380Z`
const SKIRT_SHADE = `M243 380 L250 380 C264 404 274 428 280 452${scallops()} L131 448 C170 458 230 460 256 446 C264 428 254 400 243 380Z`
const WAIST = 'M152 366 L248 366 Q254 366 254 377 Q254 389 248 389 L152 389 Q146 389 146 377 Q146 366 152 366Z'
// A short puffed sleeve, in the arm's own units (shoulder at 0,0; the paw pads start at y≈43). Local -x is the
// underside when she hugs, on both arms.
const SLEEVE = 'M-32 2 C-34 -32 34 -32 32 2 C32 14 33 24 30 35 C28 41 14 43 0 43 C-14 43 -28 41 -30 35 C-33 24 -32 14 -32 2Z'
const SLEEVE_SHADE = 'M-30 -9 C-32 -5 -32 -2 -32 2 C-32 14 -33 24 -30 35 L-6 36 C-18 26 -26 10 -30 -9Z'
const CUFF = 'M-31 27 C-15 34 15 34 31 27 Q33 28 32 33 Q31 39 28 40 C14 45 -14 45 -28 40 Q-31 39 -32 33 Q-33 28 -31 27Z'
const CUFF_SHADE = 'M-31 27 C-26 29 -20 31 -14 31.5 C-14 36 -12 40 -7 43.4 C-15 43 -22 42 -28 40 Q-31 39 -32 33 Q-33 28 -31 27Z'

/** A little five-petal flower centered at x,y; the petals at its lower right take the `shade` tone. */
const flower = (x: number, y: number, r: number, petal: string, middle: string, shade: string) => (
  <g transform={`translate(${x} ${y})`}>
    {[144, 72, 216, 288, 0].map((a) => (
      <circle key={a} fill={a === 144 || a === 72 ? shade : petal} cx={Math.sin((a * Math.PI) / 180) * r} cy={-Math.cos((a * Math.PI) / 180) * r} r={r * 0.78} />
    ))}
    <circle fill={middle} r={r * 0.62} />
  </g>
)

const APRON_FLOWERS: [number, number][] = [[182, 350], [218, 354], [152, 416], [198, 408], [240, 420], [176, 439], [218, 441]]

const head = (
  <g>
    <path fill={BROW_SHADE} d="M118 90 L114 112 C112 124 116 128 122 126 C134 122 138 113 152 109 C168 99 184 97 200 103 C216 97 232 99 248 109 C262 113 266 122 278 126 C284 128 288 124 287 112 L282 90Z" />
    <path fill={HAIR} d={BUN} />
    <path fill={HAIR_SHADE} d={BUN_SHADE} />
    <path fill={HAIR_LIGHT} d="M172 24 C174 8 188 0 203 2 C210 3 209 9 203 10 C191 11 184 17 181 27 C179 33 171 31 172 24Z" />
    <path {...line(3, HAIR_DEEP)} d="M192 26 C200 15 217 18 217 30 C217 40 205 44 196 39" />
    <path fill={HAIR} d={HAIR_CAP} />
    <path fill={HAIR_SHADE} d={HAIR_CAP_SHADE} />
    <path fill={HAIR_LIGHT} d="M128 86 C132 73 143 64 156 61 C163 60 163 65 158 68 C148 73 141 79 138 88 C136 94 126 93 128 86Z M211 54 C222 52 234 55 242 61 C247 65 242 69 237 66 C229 62 221 60 212 61 C206 61 205 55 211 54Z" />
    <path {...line(3, HAIR_DEEP)} d="M170 92 C171 79 178 69 189 63 M268 101 C270 84 260 71 245 64 M231 92 C229 79 222 69 211 64 M134 101 C133 90 138 82 146 75" />
    {/* A pink flower tucked in at the left of her bun, with two jade leaves. */}
    <g transform="translate(160 44) rotate(-14)">
      <path fill={JADE} d="M6 10 C22 6 34 12 38 22 C26 26 14 22 6 10Z M-6 12 C-10 28 -4 38 6 42 C10 30 6 20 -6 12Z" />
      <path fill={JADE_SHADE} d="M6 10 C16 14 28 18 38 22 C26 26 14 22 6 10Z M-6 12 C-1 22 4 32 6 42 C10 30 6 20 -6 12Z" />
      {flower(0, 0, 14, PINK, GOLD, PINK_SHADE)}
      <ellipse fill={PINK_LIGHT} cx="-4" cy="-17" rx="5" ry="3.6" transform="rotate(-20 -4 -17)" />
      <ellipse fill={PINK_LIGHT} cx="-17" cy="-7" rx="3.4" ry="4.4" transform="rotate(20 -17 -7)" />
      <circle fill="#fff" opacity="0.7" cx="-2.5" cy="-3" r="2.6" />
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
          <path fill={FOG_SHADE} d={`M${x + 24} ${LENS_Y - 28} A${LENS_R} ${LENS_R} 0 1 1 ${x - 34} ${LENS_Y + 14} C${x - 20} ${LENS_Y + 32} ${x + 36} ${LENS_Y + 22} ${x + 24} ${LENS_Y - 28}Z`} />
          <path {...line(6, '#fff')} d={`M${x - 20} ${LENS_Y - 4} L${x - 4} ${LENS_Y - 20} M${x - 14} ${LENS_Y + 8} L${x + 8} ${LENS_Y - 14}`} />
        </g>
      ))}
    </g>
    <path {...line(6.5, RIM_SHADE)} d={RIMS} transform="translate(0.8 1.8)" />
    <path {...line(5.5, RIM)} d={RIMS} />
    {/* A glint along the top left of each rim. */}
    <path {...line(2.4, RIM_LIGHT)} d={[146, 254].map((x) => `M${x - 34} ${LENS_Y - 14} A${LENS_R} ${LENS_R} 0 0 1 ${x - 8} ${LENS_Y - 36}`).join(' ')} />
  </g>
)

// Her sun hat (the Tea Hill): a soft pink garden hat with a round crown and a floppy brim, nothing like Po Po's straw
// cone. Drawn in her head's units, so it sits on her and moves with her head: the crown covers the bun and the flower,
// the brim rests on her forehead just above her glasses.
const HAT = '#FFC4DA'
const HAT_LIGHT = '#FFE3ED'
const HAT_SHADE = '#F79BC0'
const HAT_BRIM = 'M50 104 C84 78 136 70 200 70 C264 70 316 78 350 104 C360 116 352 128 336 130 C254 142 146 142 64 130 C48 128 40 116 50 104Z'
const HAT_CROWN = 'M118 92 C110 30 150 -18 200 -18 C250 -18 290 30 282 92 C246 106 154 106 118 92Z'
const HAT_SPOT: Record<'on' | 'up' | 'away', string> = { on: 'rotate(-4deg)', up: 'translate(0px, -150px) rotate(10deg)', away: 'translate(190px, -330px) rotate(140deg)' }
const sunHat = (at: 'on' | 'up' | 'away') => (
  <g>
    {/* Its shadow stays on her forehead, and fades when the hat leaves. */}
    <path fill={BROW_SHADE} d="M90 124 L308 108 C316 116 322 124 325 133 C262 148 140 156 72 146Z" style={{ opacity: at === 'on' ? 1 : 0, transition: 'opacity 0.3s ease-out' }} />
    <g style={{ transformBox: 'fill-box', transformOrigin: '50% 80%', transform: HAT_SPOT[at], opacity: at === 'on' ? 1 : 0, transition: 'transform 0.6s ease-out, opacity 0.6s ease-out' }}>
      <path fill={HAT} d={HAT_BRIM} />
      <path fill={HAT_SHADE} d="M46 112 C140 128 270 126 340 98 C344 100 347 102 350 104 C360 116 352 128 336 130 C254 142 146 142 64 130 C50 128 42 120 46 112Z" />
      <path fill={HAT_LIGHT} d="M66 104 C80 94 96 88 110 86 C117 86 117 92 111 94 C98 97 86 101 75 108 C68 112 60 109 66 104Z" />
      {/* The crown's shadow on the brim. */}
      <path fill={HAT_SHADE} d="M118 88 C154 104 246 104 282 78 C296 82 304 88 300 94 C262 113 160 113 118 92Z" />
      <path fill={HAT} d={HAT_CROWN} />
      <path fill={HAT_SHADE} d="M244 -5 C274 14 288 50 282 92 C258 101 214 104 178 101 C232 100 266 76 266 38 C266 22 258 6 244 -5Z" />
      <path fill={HAT_LIGHT} d="M140 28 C148 8 166 -5 186 -8 C194 -8 195 -1 188 1 C172 6 160 16 153 33 C149 42 137 38 140 28Z" />
      <path fill="#B9A6F5" d="M117 72 C154 88 246 88 283 72 C284 79 283 86 282 92 C246 106 154 106 118 92 C117 86 116 79 117 72Z" />
      <path fill="#9C86E2" d="M261 79.5 C270 77.5 277 75 283 72 C284 79 283 86 282 92 C264 99 236 102.5 208 102.5 C236 100 254 92 261 79.5Z" />
      <g transform="translate(250 84) rotate(-8)">
        {flower(0, 0, 13, '#F56A9F', GOLD, '#DB4E85')}
        <ellipse fill={PINK_LIGHT} cx="-4" cy="-16" rx="4.6" ry="3.4" transform="rotate(-20 -4 -16)" />
        <circle fill="#fff" opacity="0.7" cx="-2.5" cy="-3" r="2.4" />
      </g>
    </g>
  </g>
)

const body = (
  <g>
    <path fill={MINT_SHADE} d={DRESS} />
    <path fill={MINT_DEEP} d={DRESS_SHADE} />
    <path fill={MINT} d={CHEST} />
    <path fill={MINT_DEEP} d={NECK_SHADE} />
    <path {...line(3, MINT_DEEP)} d="M172 321 C188 325 212 325 228 321" />
    {/* The frog button on her collar: two loops and a knot. */}
    <g transform="translate(211 318)">
      <path {...line(3.2, MINT_DARK)} d="M-12 0 C-12 -6 -4 -6 -2 0 C-4 6 -12 6 -12 0Z M12 0 C12 -6 4 -6 2 0 C4 6 12 6 12 0Z" />
      <circle fill={MINT_DARK} r="3.4" />
    </g>
    <path fill={LAV} d={STRAPS} />
    <path fill={LAV_DEEP} d={STRAPS_SHADE} />
    <path fill={LAV} d={BIB} />
    <path fill={LAV_LIGHT} d="M172 332 L230 332 Q236 332 237 338 L163 338 Q164 332 172 332Z" />
    <path fill={LAV} d={SKIRT_HEM} />
    <path fill={LAV_SHADE} d={SKIRT_SHADE} />
    {/* Gathers falling from the waistband. */}
    <path fill={LAV_SHADE} d="M150 384 L250 384 L252 392 C220 397 180 397 148 392Z M170 390 L177 390 C175 400 170 408 164 414 C166 405 169 398 170 390Z M222 390 L229 390 C230 398 233 405 236 412 C229 406 224 399 222 390Z" />
    {APRON_FLOWERS.map(([x, y]) => (
      <g key={`${x},${y}`}>{flower(x, y, 6.5, LAV_FLOWER, BUTTER, LAV_FLOWER_SHADE)}</g>
    ))}
    <path fill={LAV_SHADE} d={WAIST} />
    <path fill={LAV_DEEP} d="M146 380 C180 386 226 386 248 366 Q254 366 254 377 Q254 389 248 389 L152 389 Q147 389 146 380Z" />
  </g>
)

const sleeve = (
  <g>
    {/* The cuff's shadow on her fur. */}
    <path fill={FUR_SHADE} d="M-24 36 L24 36 L23 46 C10 52 -10 52 -23 46Z" />
    <path fill={MINT} d={SLEEVE} />
    <path fill={MINT_SOFT} d={SLEEVE_SHADE} />
    <path fill={MINT_LIGHT} d="M10 -15 C20 -12 24 -4 23 6 C22 12 16 11 16 5 C16 -1 13 -5 7 -8 C2 -11 4 -17 10 -15Z" />
    <path fill={MINT_SHADE} d={CUFF} />
    <path fill={MINT_DEEP} d={CUFF_SHADE} />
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
