import { forwardRef } from 'react'
import { setT, usePuppet, type PuppetHandle } from '../../../../../sdk'
import { Sweet } from './Sweets'

export const hats = ['red', 'antlers', 'crown'] as const
export const coats = ['red', 'pink', 'green'] as const
export type Hat = typeof hats[number]
export type Coat = typeof coats[number]
const suit = {
  red: ['#ff354b', '#b4093a', '#ff8272'],
  pink: ['#ff5bb2', '#be287b', '#ffa9dc'],
  green: ['#10bd94', '#096570', '#86ffe0'],
}
const ink = '#69243e'
const cream = '#fff9ec'
const shade = '#decfe2'

function HatArt({ hat, coat }: { hat: Hat; coat: Coat }) {
  const [color, dark, shine] = suit[coat]
  return <>
    {hat === 'crown' ? <>
      <path d="M91 130L71 42L133 74L179 11L225 73L290 42L268 130Z" fill="#ffbe29" stroke="#973f31" strokeWidth="6"/>
      <path d="M98 107L80 53L137 84L179 22L184 48L142 103Z" fill="#fff497" />
      {[71,179,290].map(x => <circle key={x} cx={x} cy={x===179?14:41} r="11" fill="#fff58c" stroke="#e39221" strokeWidth="5"/>)}
      <g transform="translate(145 40) scale(.69)"><Sweet kind={1}/></g>
    </> : <>
      <path d="M78 134Q78 24 177 22Q282 15 318 133L281 152L247 111L249 133Z" fill={dark} stroke={ink} strokeWidth="6"/>
      <path d="M82 109Q94 18 191 25Q257 26 280 71Q240 45 243 105Z" fill={color} />
      <path d="M105 86Q126 35 186 37Q144 46 126 85Z" fill={shine}/>
      <path d="M240 102Q232 79 250 65" stroke={dark} strokeWidth="7" fill="none" />
      <circle cx="309" cy="142" r="32" fill={shade} stroke={ink} strokeWidth="5"/><circle cx="303" cy="136" r="26" fill={cream}/>
      {hat === 'antlers' && [-1,1].map(s => <g key={s} transform={`translate(180 0) scale(${s} 1)`} strokeLinecap="round" fill="none">
        <path d="M77 109Q131 70 113 17M117 58Q144 55 148 32M104 80Q81 68 79 43" stroke="#803631" strokeWidth="25"/>
        <path d="M77 109Q131 70 113 17M117 58Q144 55 148 32M104 80Q81 68 79 43" stroke="#e6883a" strokeWidth="15"/>
        <circle cx="147" cy="49" r="9" fill="#fff280"/>
      </g>)}
    </>}
    <path d="M66 135Q48 101 84 93Q96 81 118 85Q137 72 160 79Q182 70 198 80Q225 76 238 89Q289 85 291 119Q293 153 262 148Q178 121 93 148Q79 156 66 135" fill={shade} stroke={ink} strokeWidth="6"/>
    <path d="M70 126Q55 103 86 96Q98 85 119 89Q137 76 160 83Q182 74 198 84Q225 80 238 93Q279 88 284 116Q283 135 252 124Q184 104 104 127Q83 140 70 126" fill={cream}/>
    <g transform="translate(222 83) rotate(-16)">
      <path d="M19 27Q12 5 -14 2Q-8 28 19 27Q46 36 61 10Q39 5 19 27" fill="#0db38c" stroke="#15615c" strokeWidth="4"/>
      <circle cx="14" cy="25" r="10" fill="#fa2545"/><circle cx="30" cy="23" r="9" fill="#e91b40"/>
      <circle cx="23" cy="34" r="8" fill="#ff6762"/><circle cx="11" cy="22" r="3" fill="white"/>
    </g>
  </>
}

export function OutfitPiece({ index }: { index: number }) {
  if (index < 3) return <svg viewBox="35 -48 317 275"><HatArt hat={hats[index]} coat="red"/></svg>
  const [color, dark, shine] = suit[coats[index-3]]
  return <svg viewBox="0 0 112 110" strokeLinejoin="round">
    <path d="M39 15L19 24L5 62L24 73L32 59L26 94Q56 100 86 94L80 59L88 73L107 62L93 24L73 15Z" fill={color} stroke={dark} strokeWidth="6"/>
    <path d="M27 30L16 57M37 87L42 35" stroke={shine} strokeWidth="6" strokeLinecap="round"/>
    <path d="M56 22V93M27 90Q56 96 85 90M5 61L25 71M87 71L107 61" stroke={cream} strokeWidth="11"/>
    <path d="M33 16Q56 38 79 16" fill="none" stroke={cream} strokeWidth="17" strokeLinecap="round"/>
    <path d="M32 60H80" stroke={ink} strokeWidth="12"/>
    <rect x="46" y="51" width="20" height="18" rx="3" stroke="#ffcb35" strokeWidth="6" fill="none"/>
  </svg>
}

export const Santa = forwardRef<PuppetHandle, { hat: Hat; coat: Coat }>(function Santa({ hat, coat }, ref) {
  const [color, dark, shine] = suit[coat]
  const { svg, part } = usePuppet(ref, {
    // The same jolly baritone who voices Bruno plays Santa.
    voice: 'bruno', eyes: [180, 173], actions: { wave: 1.35, cheer: 1.1, laugh: .82 },
    frame: ({ t, p, action, blink, look, mouth }, a) => {
      const breath = Math.sin(t * 2.9)
      const bounce = Math.sin(p * Math.PI)
      const giggle = action === 'laugh' ? Math.sin(p * Math.PI * 7) * bounce : 0
      const up = action === 'cheer' ? bounce : 0
      const wave = action === 'wave' ? bounce * (65 + 22 * Math.sin(p * Math.PI * 6)) : 0
      setT(a.body, `translate(0 ${-up * 20 + 3 * giggle}) rotate(${breath * 1.2 + giggle * 4} 180 410)`)
      setT(a.head, `translate(0 ${breath * 3 - mouth * 6 - 5 * giggle}) rotate(${look.x * 5 - wave * .07 + 4 * giggle} 180 255)`)
      setT(a.hat, `rotate(${-giggle * 6 + breath} 175 118)`)
      setT(a.eyes, `translate(${look.x * 4} ${173 + look.y * 4}) scale(1 ${.06 + blink * .94}) translate(0 -173)`)
      setT(a.smile, `translate(180 231) scale(1 ${.82 + mouth + up * .45 + giggle * .16})`)
      setT(a.moustache, `translate(0 ${-4 * mouth + 2 * giggle})`)
      setT(a.right, `rotate(${-12 - breath * 4 - wave - up * 82} 254 274)`)
      setT(a.left, `rotate(${breath * 5 + up * 92} 106 274)`)
    },
  })
  const sleeve = <g>
    <path d="M246 239Q287 236 316 313L268 336L229 291Z" fill={color} stroke={ink} strokeWidth="6"/>
    <path d="M272 259Q291 271 298 297" stroke={shine} strokeWidth="9" fill="none"/>
    <path d="M280 311Q282 357 314 362Q350 361 334 325Q331 316 325 313Q336 289 314 292L301 304" fill="#1e686e" stroke={ink} strokeWidth="6"/>
    <path d="M308 322Q316 332 314 349Q333 345 323 325Z" fill="#29ae9c"/>
    <rect x="260" y="302" width="66" height="28" rx="13" fill={cream} stroke={ink} strokeWidth="5" transform="rotate(-26 293 316)"/>
  </g>
  return <svg ref={svg} viewBox="0 0 360 448" overflow="visible" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="180" cy="425" rx="145" ry="19" fill="#392584" opacity=".25"/>
    <g ref={part('body')}>
      {[-1,1].map(s => <g key={s} transform={`translate(180 0) scale(${s} 1)`}>
        <path d="M13 375L75 370L78 392Q119 391 110 420Q104 432 23 425Z" fill="#412444" stroke={ink} strokeWidth="6"/>
        <path d="M70 403Q83 397 94 405" fill="none" stroke="#895671" strokeWidth="6"/>
        <rect x="15" y="381" width="66" height="15" rx="7" fill="#935069"/>
      </g>)}
      <g ref={part('left')}><g transform="translate(360 0) scale(-1 1)">{sleeve}</g></g>
      <g ref={part('right')}>{sleeve}</g>
      <path d="M116 231Q70 267 65 354Q58 399 180 397T295 354Q289 267 244 231" fill={dark} stroke={ink} strokeWidth="7"/>
      <path d="M120 242Q80 298 76 354Q104 382 177 381Q266 379 276 345Q278 277 236 241" fill={color} />
      <path d="M94 344Q93 310 112 284" fill="none" stroke={shine} strokeWidth="11"/>
      <path d="M181 263V388" stroke={cream} strokeWidth="24"/>
      <path d="M64 355Q174 383 295 355Q319 376 289 390Q167 415 67 390Q46 382 64 355" stroke={ink} strokeWidth="6" fill={cream} />
      {[-1,1].map(s => <g key={s} transform={`translate(180 0) scale(${s} 1)`}>
        <path d="M48 370L58 380L69 368L80 377L91 365L102 374" fill="none" stroke={shine} strokeWidth="5"/>
      </g>)}
      <path d="M69 305Q175 332 291 305L297 336Q196 365 64 336Z" fill="#462440" />
      <rect x="153" y="315" width="54" height="37" rx="8" stroke="#fbad28" strokeWidth="11" fill="#653046" />
      <path d="M153 339V318Q153 313 161 313H199" stroke="#fff08c" strokeWidth="6" fill="none"/>
      <g ref={part('head')}>
        <path d="M73 144Q33 144 45 195Q26 231 70 247Q75 278 109 276Q120 307 150 297Q180 327 210 297Q244 307 252 276Q293 280 291 245Q336 224 313 190Q326 150 283 139Z" fill={shade} stroke={ink} strokeWidth="7"/>
        <path d="M64 149Q39 160 53 197Q38 225 82 236Q78 263 116 261Q122 289 152 281Q180 312 207 280Q237 294 247 260Q280 269 282 235Q321 230 304 190Q314 160 283 139" fill={cream}/>
        <ellipse cx="180" cy="168" rx="110" ry="75" fill="#ffac81" stroke="#a0403d" strokeWidth="4"/>
        <ellipse cx="177" cy="154" rx="94" ry="63" fill="#ffd4a1"/>
        <g ref={part('eyes')}>
          {[133,227].map(x => <g key={x} transform={`translate(${x} 173)`}>
            <ellipse rx="20" ry="22" fill="white"/>
            <ellipse rx="17" ry="20" cy="-2" fill="#472039"/>
            <ellipse rx="9" ry="5" cy="9" fill="#9f4c42"/>
            <circle cx="-5" cy="-10" r="6" fill="white"/><circle cx="6" cy="1" r="3" fill="white"/>
          </g>)}
        </g>
        {[-1,1].map(s => <g key={s} transform={`translate(180 0) scale(${s} 1)`}>
          <ellipse cx="76" cy="196" rx="23" ry="14" fill="#ff796b"/>
          <circle cx="71" cy="194" r="3" fill="#ffcf9e"/><circle cx="81" cy="191" r="3" fill="#ffcf9e"/>
          <path d="M26 149Q46 129 68 147" stroke="#bd765e" strokeWidth="15" fill="none"/>
          <path d="M26 146Q46 126 68 144" stroke={cream} strokeWidth="15" fill="none"/>
        </g>)}
        <g ref={part('hat')}><HatArt hat={hat} coat={coat}/></g>
        <g ref={part('smile')}>
          <ellipse rx="26" ry="24" fill="#73263b"/><path d="M-19 13Q0 -1 19 13Q1 34 -19 13" fill="#ff697c"/>
        </g>
        <g ref={part('moustache')}>
          {[-1,1].map(s => <g key={s} transform={`translate(180 0) scale(${s} 1)`}>
            <path d="M-2 209Q19 182 55 206Q77 219 89 201Q92 234 53 239Q22 245 0 224" fill="#fff" stroke="#d09088" strokeWidth="4"/>
          </g>)}
          <ellipse cx="180" cy="199" rx="27" ry="21" fill="#f35952" stroke="#aa3139" strokeWidth="4"/>
          <ellipse cx="177" cy="194" rx="22" ry="15" fill="#ff8062"/><ellipse cx="170" cy="190" rx="8" ry="5" fill="#ffdbc0"/>
        </g>
      </g>
    </g>
  </svg>
})
