import { memo } from 'react'

const STARS = [[6, 30], [17, 12], [27, 47], [38, 22], [62, 30], [73, 10], [84, 44], [94, 24], [11, 62], [90, 66]]
const BULBS = [[3, 43], [9, 54], [15.5, 56], [22, 48], [28.5, 26], [33, 3]]

// A warm evening at the window: two far hills and a string of lamps, all quieter than the boxes on the shelf.
// The string stays attached to both sides of the window on rotation.
export const Night = memo(function Night() {
  return <div className="gn-night" aria-hidden="true">
    <div className="gn-stars">
      {STARS.map(([x, y], i) => <i key={x} style={{ left: x + '%', top: y + '%', animationDelay: `-${i * 1.7}s` }}/>)}
    </div>
    <svg className="gn-hills" viewBox="0 0 1300 645" preserveAspectRatio="none">
      <path d="M0 214C170 96 330 128 470 216C620 118 800 104 960 208C1080 138 1200 132 1300 178V645H0" fill="#d99aa6" opacity=".5"/>
      <path d="M0 318C190 214 390 236 560 316C760 236 980 212 1300 302V645H0" fill="#f0b9a4" opacity=".7"/>
    </svg>
    <svg className="gn-lights" viewBox="0 0 1200 160" preserveAspectRatio="none">
      <path d="M-24 14Q200 174 401 -7Q594 98 799 -7Q1000 174 1224 14" stroke="#5a4672" strokeWidth="3" fill="none"/>
    </svg>
    {[0, 1].map(side => <div key={side} className="gn-bulbs" style={{ transform: side ? 'scaleX(-1)' : undefined }}>
      {BULBS.map(([x, y], i) => <i key={x} style={{ left: x + '%', top: y + '%', animationDelay: -i * .9 + 's' }}/>)}
    </div>)}
  </div>
})

export function Marquee({ colors = false }) {
  return <div className="gn-sign" aria-hidden="true">{colors ? 'Pick your unicorn' : 'Game Night'}</div>
}

export function Seal() {
  return <svg className="gn-seal" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r="28" fill="#4fae90" stroke="#fffaf3" strokeWidth="5"/>
    <path d="M20 33L28.5 41.5L44 24" fill="none" stroke="#fffaf3" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}
