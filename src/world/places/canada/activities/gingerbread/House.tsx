import { memo } from 'react'
import { frost, Sweet, type Icing } from './Sweets'

// Front elevation, 600 × 540. The same cookie edge bounds the icing and the candy.
export const cookie = 'M62 230L300 40L538 230V479Q538 500 513 500H87Q62 500 62 479Z'
const eaves = 'M40 248L300 39L560 248'
const frosting = 'M36 238L284 33Q300 21 316 33L564 238Q583 256 565 269Q555 276 545 272V296Q543 313 529 302Q522 294 522 275Q512 287 501 280Q493 274 494 263Q473 274 465 251Q454 261 443 250Q439 246 438 238Q418 246 411 225Q386 238 381 218Q359 228 352 206Q334 216 321 198Q300 217 279 198Q265 216 248 206Q241 228 219 218Q214 238 189 225Q182 246 162 238Q154 259 138 250Q133 279 113 265V286Q111 302 100 296Q91 295 91 275Q79 288 63 274Q42 286 29 266Q20 252 36 238Z'
// The colored roof slopes frame a smaller biscuit gable.
const gable = 'M129 271L300 110L471 271Z'
const ink = '#823834'
const bulbs = ['#ff376c', '#ffd22f', '#2ee6c0', '#ff83d4', '#91bfff']
function Jelly({ x, y, i }: { x: number; y: number; i: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M-16 0Q-16 -27 0 -27Q16 -27 16 0Q12 10 -12 6Z" fill={bulbs[i % 5]} stroke={ink} strokeWidth="3"/>
    <path d="M-14 -3Q2 3 15 -11L15 0Q10 8 -14 3" fill="#6a1854" opacity=".22"/>
    <path d="M-8 -10Q-8 -18 -2 -19" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none"/>
  </g>
}
function Window({ lit }: { lit: boolean }) {
  return <g>
    <rect x="-60" y="312" width="120" height="132" rx="50" fill="#ad462b" />
    <rect x="-52" y="310" width="104" height="125" rx="44" fill={lit ? '#fffca6' : 'url(#gb-pane)'} stroke="#fff3d9" strokeWidth="12" />
    <path d="M-38 353Q-36 332 -19 329M-37 384V395" stroke="#fff" opacity=".56" fill="none" strokeWidth="8"/>
    <path d="M-48 366H48M0 309V434" stroke="#a54136" strokeWidth="11"/>
    <path d="M-48 363H48M-2 310V433" stroke="#ffbf75" strokeWidth="5"/>
    <path d="M-61 423H60Q69 425 63 444H-63Q-72 425 -61 423" fill="#8c3534" />
    <path d="M-61 420Q-40 410 -22 417Q10 406 26 417Q67 411 68 425Q70 440 41 434Q28 454 12 435H-28Q-43 444 -57 432Q-78 434 -61 420" fill="#fffcef"/>
    {lit && <ellipse cx="0" cy="370" rx="130" ry="134" fill="url(#gb-glow)" />}
  </g>
}
function Cane({ x }: { x: number }) {
  return <g transform={`translate(${x} 267)`}>
    <rect x="-17" width="34" height="229" rx="13" fill="#fff6e8" stroke={ink} strokeWidth="5"/>
    {[0,1,2,3,4].map(i => <path key={i} d={`M-16 ${i*43+20}l32 -17v22l-32 17Z`} fill="#fa2853"/>)}
    <path d="M-9 4V215" stroke="#fff" opacity=".42" strokeWidth="6"/>
    <path d="M11 4V219" stroke="#7e1e42" opacity=".24" strokeWidth="9"/>
  </g>
}
function Wreath() {
  return <g transform="translate(300 362)">
    <circle r="30" stroke="#086264" strokeWidth="17" fill="none" />
    {Array.from({length: 12}, (_, i) => <g key={i} transform={`rotate(${i*30})`}>
      <ellipse cx="0" cy="28" rx="12" ry="9" fill={i%2 ? '#0f997a':'#36c181'}/>
      {i%3 === 0 && <circle cx="-5" cy="30" r="5" fill="#ffd348"/>}
    </g>)}
    <path d="M0 -30L-13 -4L-18 -13L-28 -11L-10 -35H10L29 -12L18 -14L14 -4Z" fill="#d01240"/>
    <path d="M1 -33Q-32 -62 -34 -38T0 -28Q34 -12 34 -37T1 -33" fill="#ff3159" stroke="#a7273f" strokeWidth="3"/>
    <circle cy="-33" r="9" fill="#ffd52b"/>
  </g>
}

export const House = memo(function House({ icing, lit }: { icing: Icing; lit: boolean }) {
  const [light, base, edge] = frost[icing]
  return <svg viewBox="0 0 600 540" width="100%" height="100%" aria-hidden strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <linearGradient id="gb-biscuit" x2=".2" y2="1">
        <stop stopColor="#ffbf76"/><stop offset=".72" stopColor="#e98845"/><stop offset="1" stopColor="#c96435"/>
      </linearGradient>
      <linearGradient id="gb-pane" x2=".3" y2="1">
        <stop stopColor="#ff7838"/><stop offset=".64" stopColor="#ffbf4f"/><stop offset="1" stopColor="#fff19a"/>
      </linearGradient>
      <radialGradient id="gb-glow">
        <stop stopColor="#fff7a0" stopOpacity=".92"/><stop offset="1" stopColor="#ffae32" stopOpacity="0"/>
      </radialGradient>
      <pattern id="gb-crumbs" width="63" height="59" patternUnits="userSpaceOnUse">
        {[[8,12,3],[44,25,2],[26,45,3],[14,29,1],[59,49,1.5]].map(([x,y,r]) => <g key={x}><circle cx={x} cy={y+2} r={r} fill="#ffe8a9"/><circle cx={x} cy={y} r={r} fill="#a94a29"/></g>)}
      </pattern>
    </defs>
    <ellipse cx="300" cy="501" rx="291" ry="34" fill="#5756a8" opacity=".32"/>
    <ellipse cx="300" cy="492" rx="286" ry="29" fill="#fffaff" />
    {/* A chocolate chimney with a dollop of cream. */}
    <path d="M426 167V57H493V206" fill="#ab4c38" stroke={ink} strokeWidth="6" />
    <path d="M445 63V174M429 100H490M429 133H490" fill="none" stroke="#e78753" strokeWidth="5" />
    <rect x="410" y="42" width="100" height="38" rx="10" fill="#d66539" stroke={ink} strokeWidth="5"/>
    <path d="M407 58Q401 34 429 33Q442 14 472 29Q512 24 514 53Q517 70 493 64V77Q484 95 474 76V61Q454 74 440 60Q415 69 407 58" fill="#fffdf1" stroke="#deb1b7" strokeWidth="3"/>
    <path d={cookie} fill="url(#gb-biscuit)" stroke={ink} strokeWidth="8"/>
    <path d={cookie} fill="url(#gb-crumbs)" opacity=".34"/>
    <path d="M80 270Q124 317 164 272Q206 318 250 270Q300 310 350 270Q394 318 436 272Q476 317 520 270" fill="none" stroke="#be562b" strokeWidth="12"/>
    <path d="M80 266Q124 313 164 268Q206 314 250 266Q300 306 350 266Q394 314 436 268Q476 313 520 266" fill="none" stroke="#fff5da" strokeWidth="10"/>
    <Cane x={73}/><Cane x={527}/>
    <g transform="translate(158 0)"><Window lit={lit}/></g>
    <g transform="translate(442 0)"><Window lit={lit}/></g>
    <path d="M231 493V368A69 69 0 0 1 369 368V493Z" fill="#862d35" stroke="#fff6da" strokeWidth="14"/>
    <path d="M243 492V369A57 57 0 0 1 357 369V492Z" fill={lit ? '#ffcf48':'#cf304c'} />
    <path d="M259 341V488M286 317V488M314 317V488M341 341V488" fill="none" stroke="#a6153f" opacity=".38" strokeWidth="6"/>
    <circle cx="333" cy="420" r="12" fill="#ffbf34" stroke="#8f3037" strokeWidth="5"/><circle cx="330" cy="417" r="4" fill="white"/>
    <Wreath/>
    <rect x="219" y="484" width="162" height="24" rx="12" fill="#994334"/>
    <rect x="217" y="481" width="166" height="14" rx="7" fill="#fff6dd"/>
    {[0,1,2,3].map(i => <g key={i}>
      <Jelly x={74+i*36} y={484} i={i}/><Jelly x={526-i*36} y={484} i={4-i}/>
    </g>)}
    {/* Piped roof with a pale rim, translucent ridges and a chocolate underside. */}
    <path d={frosting} fill={ink} stroke={ink} strokeWidth="12" transform="translate(0 7)"/>
    <path d={frosting} fill={base} stroke="#fffae8" strokeWidth="7"/>
    <path d={eaves} fill="none" stroke={edge} strokeWidth="23" transform="translate(0 20)" opacity=".4"/>
    <path d={eaves} fill="none" stroke={light} strokeWidth="20"/>
    <path d={eaves} fill="none" stroke="#fffcee" strokeWidth="11" transform="translate(0 -9)"/>
    <path d={gable} fill="url(#gb-biscuit)" />
    <path d={gable} fill="url(#gb-crumbs)" opacity=".3"/>
    <path d="M119 269L300 104L481 269" fill="none" stroke="#9e432e" strokeWidth="25" />
    <path d="M115 260L300 96L485 260" fill="none" stroke="#fff1cd" strokeWidth="21" />
    <path d="M115 255L300 91L485 255" fill="none" stroke="#fff" strokeWidth="10" />
    {[-1,1].map(side => <g key={side}>
      <g transform={`translate(${263+side*205} 182) scale(.74)`}><Sweet kind={0}/></g>
      {Array.from({length: 5}, (_,i) => {
        const x=300+side*(42+30*i), y=94+25*i
        return <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="11" fill={bulbs[(i+(side+1))%5]} stroke={edge} strokeWidth="3"/>
          {lit && <circle r="45" fill="url(#gb-glow)" />}
          <circle cx="-3" cy="-3" r={lit ? 7:3.5} fill="#fff"/>
        </g>
      })}
    </g>)}
    <circle cx="300" cy="212" r="54" fill="#bc5633"/>
    <circle cx="300" cy="207" r="46" fill="#6d2934" stroke="#fff3ce" strokeWidth="9"/>
    <g transform="translate(250 159)"><Sweet kind={1}/></g>
    {lit && <circle cx="300" cy="202" r="85" fill="url(#gb-glow)" opacity=".64" />}
    <g transform="translate(247 0) scale(1.06)"><Sweet kind={2}/></g>
    {lit && <circle cx="300" cy="56" r="115" fill="url(#gb-glow)"/>}
  </svg>
})
