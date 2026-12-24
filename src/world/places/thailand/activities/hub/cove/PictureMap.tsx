// The sea is at the top, the house on the left, the shop on the right, just like the walk.
// The glowing shell is her pin. The little unicorn stands where she is now.
import { motion } from 'motion/react'
import { HudButton } from '../../../../../kit/Hud'
import { STOPS, type Stop } from './list'
import './map.css'

const locations = { home: [18, 52], beach: [50, 29], shop: [82, 52] }
const names = { home: 'Beach house', beach: 'Beach', shop: 'Little shop' }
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

function Place({ stop }: { stop: Stop }) {
  const shop = stop === 'shop'
  return <svg viewBox="0 0 160 160" width="100%" height="100%" aria-hidden>
    <ellipse cx="80" cy="138" rx="66" ry="9" fill="#954f4b" opacity=".2"/>
    {stop === 'beach' ? <>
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
function Footprints() {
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

export function PictureMap({ here, pin, choose, go }: {
  here: Stop; pin?: Stop; choose: (s: Stop) => void; go: (taxi: boolean) => void
}) {
  // Each leg joins the same junction. Draw it in travel order, even when starting at the water.
  const hub = '500 390'
  const legs = {
    home: { end: '180 374', curve: 'Q330 368 ' },
    beach: { end: '500 174', curve: 'Q458 272 ' },
    shop: { end: '820 396', curve: 'Q661 412 ' },
  }
  const outward = (stop: Stop) => legs[stop].curve + legs[stop].end
  const inward = (stop: Stop) => 'M' + legs[stop].end + legs[stop].curve + hub
  const path = 'M-40 380L180 374' + legs.home.curve + hub + outward('shop') + 'L1040 380'
  const route = pin && pin !== here ? inward(here) + outward(pin) : ''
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
    <div className="cove-here" style={{ left: locations[here][0] + '%' }}><Here/></div>
    {pin && <div className="cove-go">
      <HudButton role="done" label="Follow the shells" onClick={() => go(false)}><Footprints /></HudButton>
      {pin !== here && <HudButton role="open" size="lg" label="Call a taxi" onClick={() => go(true)}><TaxiPicture /></HudButton>}
    </div>}
  </div>
}
