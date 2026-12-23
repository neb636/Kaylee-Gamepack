import { useState } from 'react'
import { motion } from 'motion/react'
import { burst, sounds } from '../../../../../sdk'
import { clip } from '../../../../kit/clips'
import { url } from '../../sfx'
import { Sweet } from './Sweets'

const taDa = clip(url('campfire-star'), sounds.sparkle)

// Wrapped when she arrives. Peek out for the fourth sweet, join the party on
// the eighth. A curious finger can unwrap the little visitor early.
export function Present({ count, lit }: { count: number; lit: boolean }) {
  const [turn, setTurn] = useState(0)
  const open = lit || turn > 0 || count >= 8
  const peek = count >= 4 && !open
  return <button className="gb-present" aria-label="Open Santa's present" onClick={e => {
    const r = e.currentTarget.getBoundingClientRect()
    burst((r.left+r.width/2)/innerWidth, (r.bottom-r.height*.6)/innerHeight)
    taDa()
    setTurn(t => t+1)
  }}>
    <svg viewBox="0 0 200 260" overflow="visible" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="99" cy="243" rx="94" ry="15" fill="#5b5baa" opacity=".26"/>
      <rect x="28" y="150" width="144" height="62" rx="10" fill="#841443" />
      <clipPath id="gb-box"><rect x="-30" y="-50" width="260" height="260"/></clipPath>
      <g key={turn} clipPath="url(#gb-box)">
        <motion.g initial={{ y: 150 }} animate={{ y: open ? 0 : peek ? 50 : 150, rotate: open ? [0,-6,6,0] : 0 }}
          transition={{ y: {type:'spring', damping:12}, rotate:{duration:1.6, repeat: Infinity} }}>
          <path d="M68 107Q11 72 6 99T53 145L48 179H148L143 145Q200 122 191 98Q185 77 130 106" fill="#d97536" stroke="#81353a" strokeWidth="6"/>
          <path d="M29 87Q37 99 22 103Q36 108 28 121M166 90Q160 100 172 103Q159 110 170 121" fill="none" stroke="white" strokeWidth="6"/>
          <circle cx="98" cy="65" r="58" fill="#f69946" stroke="#81353a" strokeWidth="6"/>
          <path d="M60 37Q73 45 77 28Q97 42 111 25Q118 42 135 37" stroke="white" strokeWidth="7" fill="none"/>
          {[74,122].map(x => <g key={x}>
            <ellipse cx={x} cy="65" rx="9" ry="11" fill="#522032" className="gb-blink"/>
            <circle cx={x-2} cy="60" r="3" fill="white" className="gb-blink"/>
            <ellipse cx={x+(x<98?-9:9)} cy="83" rx="10" ry="6" fill="#ff5863"/>
          </g>)}
          <path d="M84 83Q98 103 112 83" stroke="#722636" strokeWidth="6" fill="none"/>
          <g transform="translate(73 102) scale(.5)"><Sweet kind={(turn+1)%4}/></g>
        </motion.g>
      </g>
      <rect x="26" y="153" width="148" height="92" rx="12" stroke="#7a1743" strokeWidth="6" fill="#f83364"/>
      <path d="M30 169H170V182H30" fill="#b7104c"/>
      <path d="M87 155H113V242H87" fill="#ffca33"/>
      <path d="M35 229H163" stroke="#ff7299" strokeWidth="7"/>
      <motion.g animate={{ rotate: open ? 20 : peek ? -13 : 0, x: open ? 26 : 0, y: open ? 53 : peek ? -88 : 0 }} transition={{ type:'spring', damping:12 }}>
        <path d="M100 151C-17 122 61 49 100 141C148 45 213 124 100 151" stroke="#993443" strokeWidth="21" fill="none"/>
        <path d="M100 151C-17 122 61 49 100 141C148 45 213 124 100 151" stroke="#ffcb34" strokeWidth="13" fill="none"/>
        <rect x="16" y="139" width="168" height="35" rx="9" stroke="#7a1743" strokeWidth="6" fill="#ff547e"/>
        <rect x="81" y="134" width="38" height="41" rx="6" fill="#ffe16b"/>
      </motion.g>
    </svg>
  </button>
}
