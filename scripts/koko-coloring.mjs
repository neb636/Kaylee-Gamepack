// Koko's page in the coloring book. Run with node scripts/koko-coloring.mjs after changing her outline.
// Keep the puppet's curves and big, closed areas for the paint bucket. Skip shading and fine tufts.
import sharp from 'sharp'
import { ARM, BIB, BLOSSOM, BODY, EAR, FOOT, HEAD, INNER_EAR, NOSE } from '../src/world/places/australia/puppets/kokoShapes.ts'

const pair = (drawing) => `${drawing}<g transform="translate(500 0) scale(-1 1)">${drawing}</g>`
const eye = (x) => `<g transform="translate(${x} 177)">
  <ellipse rx="26" ry="28" fill="#251e2e"/>
  <circle cx="-8" cy="-10" r="9" stroke="none"/>
  <circle cx="10" cy="5" r="4" stroke="none"/>
</g>`

const drawing = `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 768 512">
  <rect width="768" height="512" fill="white"/>
  <g stroke="#251e2e" fill="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
    <!-- Sunshine over the treetops -->
    <g transform="translate(75 83) scale(.87)">
      <circle r="43"/>
      <path d="M-23-6Q-18-15-12-6M12-6Q18-15 23-6M-8 10Q0 21 8 10" fill="none"/>
      ${Array.from({ length: 10 }, (_, i) => `<path d="M0-56V-69" transform="rotate(${i * 36})"/>`).join('')}
    </g>
    <path d="M-5 301C12 248 70 252 87 283C104 221 181 225 205 296Q226 270 261 287L521 285Q568 232 603 267C605 226 651 207 684 248Q735 208 775 240V518H-5Z"/>
    <path d="M-5 393Q46 367 70 399Q107 331 161 382Q205 342 237 344L489 364Q528 333 565 382Q601 312 653 358Q726 304 779 355V520H-5Z"/>

    <!-- A fork of the gum tree, with long leaves hanging above the branch -->
    <path d="M700-6C680 106 650 276 600 381Q564 433 477 433L112 425Q88 428 100 447Q116 460 167 462L501 481Q544 482 542 520H665Q656 474 681 402Q751 215 761-6Z"/>
    <path d="M694 29Q668 49 648 51" fill="none" stroke-width="10"/>
    <path d="M665 43Q643-3 566 13Q607 49 665 43ZM646 51Q594 49 586 126Q633 102 646 51ZM646 51Q688 110 622 178Q615 90 646 51Z"/>
    <path d="M667 265Q670 248 678 231M641 417Q635 432 633 462M172 440L206 441" fill="none"/>

    <!-- Koko -->
    <g transform="translate(126 5) scale(.925)">
      <path d="${BODY}"/>
      <path d="${BIB}"/>
      ${pair(`<g transform="translate(144 427) rotate(-21)">
        <path d="${FOOT}"/>
        <path d="M-24 16C-23 4-11-7 0-7C11-7 23 4 24 16Q24 32 0 28Q-24 32-24 16Z"/>
        <circle cx="-23" cy="-15" r="7"/><circle cy="-26" r="8"/><circle cx="23" cy="-15" r="7"/>
      </g>
      <g transform="translate(158 303) rotate(-6)">
        <path d="${ARM}"/>
        <path d="M47 85Q39 82 39 73M64 76Q54 76 54 66" fill="none"/>
      </g>
      <path d="${EAR}"/><path d="${INNER_EAR}"/>`)}
      <path d="${HEAD}"/>
      ${pair(`<path d="M154 133Q165 122 178 126M154 165L143 158M159 156L151 145" fill="none"/>
        <ellipse cx="141" cy="217" rx="25" ry="14"/>`)}
      ${eye(179)}${eye(321)}
      <path d="${NOSE}"/>
      <path d="M229 184Q233 169 246 168" fill="none"/>
      <path d="M226 241Q250 249 274 241C270 274 230 274 226 241Z"/>
      <g transform="translate(347 78) rotate(12)">
        <path d="M0 2Q-25-15 0-57Q27-26 0 2ZM0 3Q14-32 59-29Q47 6 0 3Z"/>
        <path d="${BLOSSOM}"/><circle r="12"/>
      </g>
    </g>

    <!-- Blossom in the foreground -->
    <g transform="translate(84 352)">
      <path d="M0 164V12M0 122Q-55 125-73 63Q-16 69 0 122ZM0 144Q23 107 79 131Q45 169 0 144Z"/>
      <path d="${BLOSSOM}" transform="scale(1.6)" stroke-width="3"/>
      <circle r="19"/>
    </g>
  </g>
</svg>`
await sharp(Buffer.from(drawing)).webp({ lossless: true }).toFile('src/world/places/australia/assets/bg-color-koala.webp')
