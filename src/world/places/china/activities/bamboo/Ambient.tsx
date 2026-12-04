// Ambient life over the forest: drifting mist and a couple of falling leaves. All decoration (no touches); the things
// she can poke are in Scene.tsx. The mist is a soft gradient, not a blur (a CSS filter over the scene is slow).
import { INK } from '../../puppets/ink'

export function Ambient() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 1 }}>
      <style>{`
        @keyframes bamboo-mist { 0% { transform: translateX(-12vw); opacity: 0 } 15%,85% { opacity: .6 } 100% { transform: translateX(14vw); opacity: 0 } }
        @keyframes bamboo-fall { 0% { transform: translate(0,-12vh) rotate(0deg); opacity: 0 } 10% { opacity: 1 } 50% { transform: translate(-4vw,45vh) rotate(160deg) } 100% { transform: translate(3vw,105vh) rotate(340deg); opacity: .9 } }
      `}</style>
      {[{ top: '36%', w: '50vw', d: 22, delay: 0 }, { top: '50%', w: '62vw', d: 30, delay: -12 }].map((m, i) => (
        <div key={i} style={{ position: 'absolute', top: m.top, left: `${8 + i * 30}%`, width: m.w, height: '15vh', background: 'radial-gradient(closest-side, rgba(255,255,255,0.75), rgba(255,255,255,0))', willChange: 'transform, opacity', animation: `bamboo-mist ${m.d}s linear ${m.delay}s infinite` }} />
      ))}
      {[{ left: '22%', d: 13, delay: 0 }, { left: '70%', d: 17, delay: -7 }].map((l, i) => (
        <svg key={i} width="26" height="34" viewBox="-13 -34 26 34" style={{ position: 'absolute', top: 0, left: l.left, willChange: 'transform', animation: `bamboo-fall ${l.d}s ease-in-out ${l.delay}s infinite` }}>
          <path d="M0 0 C-10 -10 -8 -26 0 -32 C8 -26 10 -10 0 0Z" fill="#B7E39F" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      ))}
    </div>
  )
}
