// The sea is at the top, the house on the left, the shop on the right, just like the walk.
// The glowing shell is her pin. The little unicorn stands where she is now.
import { useLandscape } from '../../../../../../sdk'
import { motion } from 'motion/react'
import { HudButton } from '../../../../../kit/Hud'
import { STOPS, type Stop } from './list'
import './map.css'

const wide = { bikes: [11, 51], home: [30.5, 47], beach: [50, 27], shop: [69.5, 47], juice: [89, 51] }
const tall = { bikes: [19, 59], home: [25, 33], beach: [50, 15], shop: [75, 33], juice: [81, 59] }
const names = { home: 'Beach house', beach: 'Beach', shop: 'Little shop', bikes: 'Bike shop', juice: 'Smoothie shop' }
const cream = '#fff9e1', pink = '#ff538e', purple = '#613963'

function Shell() {
  return <g stroke="#cc427d" strokeWidth="2" strokeLinejoin="round" fill="#ff8bb3">
    <path d="M-9 11Q-32-2-20-10Q-17-19-9-15Q-4-24 3-19Q10-20 13-13Q23-14 23-5Q29 1 9 12Z" />
    <path d="M-6 8-16-8M-2 6-6-13M3 6 6-13M7 8 16-7" fill="none" stroke="#ffe6e9" strokeWidth="3" strokeLinecap="round"/>
    <ellipse cy="11" rx="10" ry="4" />
  </g>
}

function Pin() {
  return <>
    <path d="M0 35Q-29 8-29-3A29 27 0 1 1 29-3Q29 8 0 35Z" stroke={pink} strokeWidth="5" fill={cream} />
    <Shell/>
  </>
}

/** The shell pin and pink taxi mean a trip within the cove. The shell's folded map leaves for Thailand. */
export function CoveTrips() {
  return <>
    <TaxiPicture />
    <svg viewBox="-34 -34 68 76" aria-hidden style={{ position: 'absolute', width: '49%', right: '-12%', top: '-19%' }}>
      <Pin />
    </svg>
  </>
}

export function BikePicture() {
  return <svg viewBox="0 0 108 90" width="85%" height="85%" aria-hidden>
    <g stroke={purple} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill={cream}>
      <circle cx="25" cy="60" r="19"/><circle cx="82" cy="60" r="19"/>
      <path d="M34 30 25 60H52L70 38M32 27H43M82 60 66 19H56" fill="none"/>
      <path d="M36 32 52 60 70 38" stroke={pink} fill="none"/>
      <path d="M74 20H96L91 36H79Z" fill="#ffba33" strokeWidth="4"/>
    </g>
    <path d="M84 20Q66 7 79 7L84 11Q93 1 95 10Q95 15 84 20" fill={pink}/>
  </svg>
}

export function BellPicture() {
  return <svg viewBox="0 0 80 80" width="86%" height="86%" aria-hidden>
    <g stroke={purple} strokeWidth="4.6" strokeLinejoin="round" strokeLinecap="round">
      <circle cx="40" cy="59" r="9" fill="#ff9a4a"/>
      <path fill="#ffd44e" d="M12 54Q21 47 21 34A19 19 0 0 1 59 34Q59 47 68 54Z"/>
      <path fill="none" d="M10 38Q5 27 13 20M70 38Q75 27 67 20"/>
      <path fill="none" stroke={cream} d="M30 32Q31 25 39 24"/>
    </g>
  </svg>
}

function Place({ stop }: { stop: Stop }) {
  const shop = stop === 'shop' || stop === 'bikes' || stop === 'juice'
  return <svg viewBox="0 0 160 160" width="100%" height="100%" aria-hidden>
    <ellipse cx="80" cy="138" rx="66" ry="9" fill="#954f4b" opacity=".2"/>
    {stop === 'bikes' ? <>
      <circle cx="80" cy="80" r="67" fill="#baacf8" stroke={cream} strokeWidth="7"/>
      <g transform="translate(8 18) scale(1.06)"><BikePicture/></g>
    </> : stop === 'juice' ? <>
      <path d="M36 46H126L112 139H50Z" fill="#f75c91" stroke={cream} strokeWidth="7" strokeLinejoin="round"/>
      <path d="M88 45 99 18 127 9" fill="none" stroke="#259777" strokeWidth="10" strokeLinecap="round"/>
      <rect x="29" y="42" width="105" height="17" rx="8" fill="#ffca3a" stroke={cream} strokeWidth="6"/>
      <circle cx="46" cy="41" r="23" fill="#ffab20" stroke={cream} strokeWidth="6"/>
      <path d="M46 19V62M25 41H67M31 25 62 57M31 58 62 26" stroke={cream} strokeWidth="3"/>
      <path d="M75 109Q54 78 79 82T106 88Q101 123 84 119" fill="#fe414d" stroke={cream} strokeWidth="5"/>
      <path d="M82 87 68 72 82 76 89 65 92 76 108 73 94 89Z" fill="#22b576"/>
    </> : stop === 'beach' ? <>
      <path d="M10 109Q6 61 68 70Q96 33 138 69Q170 117 116 130Q40 151 10 109" fill="#ffe491" stroke={cream} strokeWidth="6"/>
      <path d="M137 92Q97 89 98 121L130 110" fill="#eabb62" />
      <path d="M42 122L69 45" stroke={cream} strokeWidth="11" strokeLinecap="round"/>
      <path d="M42 122L69 45" stroke="#b1694a" strokeWidth="6" strokeLinecap="round"/>
      <g transform="translate(70 47) rotate(15)">
        <path d="M-60 13Q-55-27 0-28Q56-27 60 13Q50 36 32 19Q18 37 0 21Q-19 38-32 19Q-47 36-60 13Z" fill={pink} stroke={cream} strokeWidth="6"/>
        <path d="M0-28Q-36-24-32 19Q-15 35 0 21Q-3-14 0-28Z M0-28Q30-20 32 19Q51 35 60 13Q47-26 0-28" fill={cream}/>
        <circle cy="-27" r="6" fill="#ffb12b"/>
      </g>
      <g transform="translate(104 101) rotate(-15)">
        <ellipse rx="31" ry="21" stroke="#e64680" strokeWidth="19" fill="none" cy="6"/>
        <ellipse rx="31" ry="21" stroke={cream} strokeWidth="19" fill="none"/>
        <ellipse rx="31" ry="21" stroke="#ff7c9f" strokeWidth="20" strokeDasharray="20.6" fill="none"/>
      </g>
    </> : <>
      <path d="M21 51H139V131H21Z" fill={shop ? '#ffca5c' : '#f885a3'} stroke={cream} strokeWidth="7" strokeLinejoin="round" />
      {[64,77,90,103,116].map(y => <path key={y} d={'M22 ' + y + 'h116'} stroke={cream} strokeWidth="2" opacity=".48"/>)}
      <rect x="61" y="72" width="38" height="60" rx="5" fill={shop ? '#c64f7f' : '#158f99'} stroke={cream} strokeWidth="5"/>
      <circle cx="80" cy="90" r="10" fill="#8fe5f4" stroke={cream} strokeWidth="3"/>
      <circle cx="90" cy="111" r="4" fill="#ffcf3d"/>
      {[29,108].map(x => <g key={x}>
        <rect x={x} y="74" width="23" height="27" rx="3" fill="#5f8acf" stroke={cream} strokeWidth="4"/>
        <path d={'M' + (x - 2) + ' 101h27l-3 11h-21Z'} fill="#24b987"/>
        {[0,1,2].map(i => <circle key={i} cx={x + 2 + i * 9} cy={102 - i % 2 * 4} r="5" fill={i % 2 ? '#ff9d20' : pink}/>)}
      </g>)}
      {shop ? <>
        <rect x="13" y="32" width="134" height="27" rx="10" fill="#389791" stroke={cream} strokeWidth="5" />
        {Array.from({ length: 7 }, (_, i) => <path key={i} d={'M' + (10 + i * 20) + ' 43h20v21a10 10 0 0 1-20 0Z'} fill={i % 2 ? cream : pink}/>)}
        <path d="M80 48C36 24 64 0 80 18C99 0 125 24 80 48" fill={pink} stroke={cream} strokeWidth="5"/>
      </> : <>
        <path d="M9 61 80 9 151 61Z" fill="#119b9d" stroke={cream} strokeWidth="7" strokeLinejoin="round"/>
        <g transform="translate(80 44) scale(.85)"><Shell /></g>
      </>}
      <path d="M12 133H148M56 140H104" stroke={cream} strokeLinecap="round" strokeWidth="8"/>
    </>}
  </svg>
}

function TaxiPicture() {
  return <svg width="88%" height="88%" viewBox="0 0 116 88" aria-hidden>
    <g stroke={purple} strokeWidth="4.5" strokeLinejoin="round">
      <path d="M13 58V18H65V58M34 18V54M63 30H87L101 48H107V67H63" fill="#8be7eb" />
      <rect x="6" y="14" width="64" height="11" rx="5" fill="#ffcf27" />
      <path d="M7 46H101Q110 46 110 55V68H7Z" fill="#ff76a3"/>
      <path d="M8 55H107" stroke={cream} strokeWidth="5"/>
      {[28,88].map(x => <circle key={x} cx={x} cy="68" r="10" fill={cream} strokeWidth="8"/>)}
    </g>
    <path d="M75 42V32H85L94 42" fill="#fff"/>
    <circle cx="104" cy="55" r="5" fill="#ffdf52"/>
  </svg>
}
export function Footprints() {
  return <svg width="79%" height="79%" viewBox="0 0 80 80" aria-hidden>
    {[-1,1].map(s => <g key={s} transform={'translate(' + (40 + 14 * s) + ' ' + (37 + 12 * s) + ') rotate(30)'}>
      <rect x="-10" y="-19" width="20" height="26" rx="10" fill={purple}/>
      <rect x="-8" y="10" width="16" height="11" rx="5" fill={purple}/>
    </g>)}
  </svg>
}
function Here() {
  return <svg viewBox="-32 -36 64 70" aria-hidden width="100%" height="100%">
    <circle r="28" fill="#9961c9" stroke={cream} strokeWidth="5" />
    <path d="M-21 2Q-27-29-12-13L0-9 12-13Q27-29 21 2A21 18 0 1 1-21 2Z" fill="#dfbcff"/>
    <path d="M-7-10 0-33 7-10" fill="#ffe25a" stroke="#fffbe4" strokeWidth="3" strokeLinejoin="round"/>
    <ellipse cy="11" rx="12" ry="7" fill="#ffeafa"/>
    {[-1,1].map(s => <g key={s} fill={purple}>
      <ellipse cx={s * 10} rx="3.5" ry="4.4"/>
      <circle cx={s * 5} cy="11" r="1.8"/>
    </g>)}
  </svg>
}

function Palm({ x, y }: { x: number; y: number }) {
  return <g transform={'translate(' + x + ' ' + y + ')'}>
    <path d="M0 36Q3 21-7 0" stroke="#ad734d" strokeWidth="7" strokeLinecap="round" fill="none"/>
    {[-1,1].map(s => <g transform={'scale(' + s + ' 1)'} key={s}>
      <path d="M-6 0Q20-32 46 6Q21-5-6 0Z" fill="#14926e"/>
      <path d="M0 0Q31-9 28 24Q21 7 0 0M-6 0Q7-37 29-28Q15-22-6 0Z" fill="#59b84c"/>
    </g>)}
    <circle r="6" fill="#ffab29"/><circle cx="8" cy="4" r="6" fill="#ffd346"/>
  </g>
}

export function PictureMap({ here, pin, choose, go, riding, bicycle }: {
  riding: boolean
  bicycle: () => void
  here: Stop; pin?: Stop; choose: (s: Stop) => void; go: (taxi: boolean) => void
}) {
  const landscape = useLandscape()
  const locations = landscape ? wide : tall
  const point = (s: Stop) => locations[s].map((p, i) => p * (i ? 6 : 10)).join(' ')
  const hub = '500 366'
  const legs = { home: 'Q362 373 ', beach: 'Q471 268 ', shop: 'Q638 373 ', bikes: 'Q120 413 ', juice: 'Q880 413 ' }
  const outward = (s: Stop) => legs[s] + point(s)
  const inward = (s: Stop) => 'M' + point(s) + legs[s] + hub
  const path = inward('bikes') + outward('juice')
  const adjacent = landscape ? 'Q204 396 ' : 'Q132 256 '
  const opposite = landscape ? 'Q796 396 ' : 'Q868 256 '
  const direct = pin && [pin, here].every(p => p === 'bikes' || p === 'home') ? adjacent
    : pin && [pin, here].every(p => p === 'juice' || p === 'shop') ? opposite : null
  const route = !pin || pin === here ? '' : direct ? 'M' + point(here) + direct + point(pin) : inward(here) + outward(pin)
  return <div className="cove-map" role="group" aria-label="Pink Shell Cove">
    <svg className="cove-atlas" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="cove-sea" x2="0" y2="1">
          <stop stopColor="#39bbd6"/><stop offset=".8" stopColor="#94f5da"/>
        </linearGradient>
      </defs>
      <rect width="1000" height="600" fill="url(#cove-sea)" />
      {Array.from({ length: 19 }, (_, i) => <path key={i} d={'M' + ((i * 719 + 49) % 971) + ' ' + (27 + i * 53 % 153) + 'q14 10 28 0t28 0'} fill="none" stroke="#f8fff6" opacity=".74" strokeWidth="6" strokeLinecap="round"/>)}
      <path d="M-50 180Q224 118 373 235T701 208Q894 102 1050 200V630H-50" fill="#ffe4a1" stroke="#f5ffef" strokeWidth="16"/>
      <path d="M-50 268Q86 181 257 254T672 310Q901 146 1050 274V640H-50" fill="#afe483"/>
      <path d="M-50 471Q245 440 551 489T1050 443V630H-50" fill="#8ad888"/>
      <path d={'M' + point('bikes') + adjacent + point('home') + 'M' + point('shop') + opposite + point('juice')} stroke="#fff4bc" strokeWidth="41" fill="none"/>
      <path d={inward('home') + outward('shop')} stroke="#fff4bc" strokeWidth="43" fill="none"/>
      <path d={inward('beach')} stroke="#fff4bc" strokeWidth="45" strokeLinecap="round" fill="none"/>
      <path d={path} stroke="#fff6d7" fill="none" strokeWidth="73"/>
      <path d={path} stroke="#ae93aa" fill="none" strokeWidth="52"/>
      <path d={path} stroke="#fff6d7" fill="none" strokeWidth="6" strokeDasharray="22 20"/>
      {[[33,293],[117,190],[324,289],[362,229],[665,248],[866,187],[965,275],[223,468],[802,508],[922,455],[319,539]].map(([x,y]) => <Palm key={x} x={x} y={y}/>)}
      {route && <motion.path key={route} d={route} fill="none" stroke={pink} strokeLinecap="round" strokeWidth="22"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.58 }}/>}
    </svg>
    {STOPS.map(s => <div key={s} className="cove-place" style={{ left: locations[s][0] + '%', top: locations[s][1] + '%' }}>
      <HudButton role={pin === s ? 'go' : 'leave'} aria-pressed={s === pin} label={names[s]} onClick={() => choose(s)}>
        <Place stop={s}/>
      </HudButton>
      {pin === s && <motion.svg className="cove-pin" viewBox="-32 -32 64 72" aria-hidden animate={{y:[0,-7,0]}} transition={{repeat: Infinity, duration:1.3}}>
        <Pin />
      </motion.svg>}
    </div>)}
    <div className="cove-here" style={{ left: locations[here][0] + '%', top: locations[here][1] + '%' }}><Here/></div>
    {(pin || !riding) && <div className="cove-go">
      {pin && <HudButton role="done" label="Follow the shells" onClick={() => go(false)}>{riding ? <BikePicture/> : <Footprints />}</HudButton>}
      {!riding && <HudButton role="open" label="Ride your bike" onClick={bicycle}><BikePicture/></HudButton>}
      {pin && pin !== here && <HudButton role="open" size="lg" label="Call a taxi" onClick={() => go(true)}><TaxiPicture /></HudButton>}
    </div>}
  </div>
}
