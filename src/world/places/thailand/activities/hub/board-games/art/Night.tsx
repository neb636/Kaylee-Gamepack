import { memo } from 'react'
import { Shine, Star } from './Toys'

// The string of bulbs stays attached to both sides of the window on rotation.
// Stickers and clouds at the edges leave the printed covers the strongest colour.
export const Night = memo(function Night() {
  return <div className="gn-night" aria-hidden="true">
    <div className="gn-stars">
      {Array.from({ length: 46 }, (_, i) => <i key={i} style={{ left: (i * 37 % 99) + '%', top: (i * 239 % 97) + '%', animationDelay: `-${i * .48}s`, scale: .4 + (i % 4) * .3 }} />)}
    </div>
    <svg className="gn-clouds" viewBox="0 0 1300 450" preserveAspectRatio="none">
      <path d="M0 176Q40 108 134 182Q249 85 370 208Q426 183 465 225Q552 152 639 216Q817 121 930 251Q1000 199 1041 224Q1149 119 1243 161Q1270 120 1300 123V450H0" fill="#dec2ff" opacity=".62"/>
      <path d="M0 239Q103 201 157 284Q222 220 304 312Q371 259 440 304Q583 241 617 343Q738 261 878 320Q985 245 1074 307Q1110 203 1198 253Q1264 170 1300 203V450H0" fill="#ffcfec"/>
      <path d="M0 263Q119 234 129 334Q168 306 217 354Q319 328 360 398L952 399Q975 298 1065 338Q1106 287 1182 315Q1217 236 1300 252V450H0" fill="#fff0e6"/>
    </svg>
    <svg className="gn-lights" viewBox="0 0 1200 160" preserveAspectRatio="none">
      <path d="M-24 14Q200 174 401 -7Q594 98 799 -7Q1000 174 1224 14" stroke="#614795" strokeWidth="5" fill="none" />
    </svg>
    {[0,1].map(side => <div key={side} className="gn-bulbs" style={{ transform: side ? 'scaleX(-1)' : undefined }}>
      {[3,9,15.5,22,28.5,33].map((x,i) => <i key={i} style={{ left: x+'%', top: [43,54,56,48,26,3][i]+'%', animationDelay: -i*.75+'s' }}>
        <b style={{ background: ['#ffe060','#ff90b0','#a5f5ff'][i%3] }}/>
      </i>)}
    </div>)}
  </div>
})

export function Marquee({ colors = false }) {
  return <svg className="gn-sign" aria-hidden="true" viewBox="0 0 620 144" overflow="visible">
    <g textAnchor="middle" fontFamily="Fredoka, sans-serif" letterSpacing="-2" fontWeight="700" strokeLinejoin="round" transform="rotate(-3 310 77)">
      <g fontSize={colors ? 64 : 83}>
        {[['#522875',19,10],['white',18,4],['#81378d',10,4],['#81378d',6,0]].map(([stroke,w,y],i) =>
          <text key={i} fill={i === 3 ? '#fffefa' : '#67278d'} stroke={String(stroke)} strokeWidth={w} paintOrder="stroke" x="310" y={102 + Number(y)}>
            {colors ? 'Pick your unicorn' : <>Game <tspan fill={i===3?'#ffde51':undefined}>Night</tspan></>}
          </text>)}
      </g>
      <Star x={colors ? 24 : 47} y={70} r={24} tilt={-19}/>
      <Star x={colors ? 596 : 579} y={70} r={21} tilt={17}/>
      <Shine x={75} y={28} s={1.15}/><Shine x={548} y={118} s={1.1} />
    </g>
  </svg>
}

export function Seal() {
  return <svg className="gn-seal" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="34" r="29" fill="#344583" opacity=".42"/>
    <circle cx="32" cy="30" r="27" fill="#12bd94" stroke="white" strokeWidth="5"/>
    <path d="M10 29A22 22 0 0 1 54 29Q30 18 10 37" fill="#34dbac"/>
    <path d="M19 31L28 40L45 21" fill="none" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}
