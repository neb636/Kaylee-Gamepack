// Snow Coats' animals and stage layouts, in the 2D look: straight-on side view, feet on the ground line at y = 0,
// facing right, in local units. The look is flat, like the game shelf: no dark outlines, form from a base, a cool shade
// (right and lower side) and a light. Each animal is a puppet made of three kinds of pieces:
//   - parts (ellipses and polygons): its silhouette for the game. They're never drawn: they give the coat's grid of
//     cells, which says how much of the coat is white, and where the fluff grows.
//   - forms: the drawing itself, back to front, inside the same silhouette. SnowCoats.tsx draws them twice: in the summer
//     coat's tones, and in the winter coat's whites masked by her strokes.
//   - details drawn on top whatever the season: big eyes with highlights (they blink and follow her finger), the nose,
//     a mouth that opens to giggle, blush, the ptarmigan's red comb and beak.
// Pieces hang on the body, the head or the tail, each on its own pivot, so the head can tilt and look round and the
// tail can swish and flop after a hop. Plain TypeScript (no React, no perfect-freehand).

export type Group = 'body' | 'head' | 'tail'
export const GROUPS: readonly Group[] = ['tail', 'body', 'head']

type Geo = { e: [cx: number, cy: number, rx: number, ry: number, rot?: number] } | { p: number[] }
/** A piece of the silhouette: `g` the pivot it hangs on (body by default). */
export type Part = Geo & { g?: Group }

/** The coat's tones. `deep` is for far legs and what sits under something, `mark` for the darker feathers and back,
 *  `tip` for the hare's ear tips and `ear` for inner ears (both the same in every coat). */
export type Tone = 'base' | 'shade' | 'light' | 'deep' | 'belly' | 'bellyShade' | 'mark' | 'markShade' | 'tip' | 'ear'
/** One shape of the drawing: its outline, its tone, and the tones that lie on it (clipped to it). */
export interface Form {
  g?: Group
  d: string
  t: Tone
  on?: [t: Tone, d: string][]
}

/** What's drawn on top of the coat, whatever the season. */
export type Detail = { g?: Group } & (
  | { k: 'eye'; x: number; y: number; r: number; iris?: string }
  | { k: 'nose'; x: number; y: number; r: number; color?: string }
  | { k: 'blush'; x: number; y: number; r: number }
  | { k: 'mouth'; x: number; y: number; w: number }
  | { k: 'ell'; e: [number, number, number, number, number?]; color: string }
  | { k: 'poly'; p: number[]; color: string }
  | { k: 'line'; d: string; w?: number; color?: string }
)

export type CoatId = 'fox' | 'hare' | 'ptarmigan' | 'lemming'
export const COAT_IDS: readonly CoatId[] = ['fox', 'hare', 'ptarmigan', 'lemming']

export interface Shape {
  parts: Part[]
  forms: Form[]
  details: Detail[]
  /** The summer coat's tones (the bear's and the owl's are white all year). */
  tones: Record<Tone, string>
  /** No fluff above this height (the hare's sleek black ear tips). */
  sleek?: number
  /** Where the head and the tail turn. */
  pivots: Partial<Record<Group, [number, number]>>
  /** Bounding box of the parts. */
  box: { x: number; y: number; w: number; h: number }
}

export const PINK_EAR = '#FFB8CC'
export const DARK = '#2B2236'
const BEAK = '#3A2F45'

type Tones = Omit<Record<Tone, string>, 'tip' | 'ear' | 'mark' | 'markShade'> & Partial<Record<Tone, string>>

/** An ellipse as a path. */
const oval = (cx: number, cy: number, rx: number, ry: number, rot = 0) => {
  const a = (rot * Math.PI) / 180
  const [x, y] = [rx * Math.cos(a), rx * Math.sin(a)]
  return `M${(cx - x).toFixed(1)} ${(cy - y).toFixed(1)}A${rx} ${ry} ${rot} 1 1 ${(cx + x).toFixed(1)} ${(cy + y).toFixed(1)}A${rx} ${ry} ${rot} 1 1 ${(cx - x).toFixed(1)} ${(cy - y).toFixed(1)}Z`
}
/** What the white coat's tones are clipped to: the form, and itself again a hair down and to the right, so a shade
 *  covers the summer coat's soft edge on its side. */
export const winterClip = (d: string) =>
  d +
  d.replace(/([MLCQA])([^A-Z]*)/g, (_, c: string, n: string) => {
    const from = c === 'A' ? 5 : 0
    return c + n.trim().split(/[\s,]+/).map((v, i) => (i < from ? v : (+v + ((i - from) % 2 ? 1 : 0.7)).toFixed(1))).join(' ')
  })
/** A plump leg that tapers to a round paw pointing right: its middle, its top, half its width at the top and at the
 *  ankle, how far the paw reaches left and right, and how high it is. A near leg has a shade down its right side; a far
 *  one is all in the deep tone. */
const leg = (x: number, top: number, a: number, b: number, l: number, r: number, h: number, far = false): Form => ({
  d: `M${x - a} ${top}C${x - a} ${top * 0.6} ${x - b} ${-h * 2.2} ${x - b} ${-h}Q${x - l} ${-h * 0.7} ${x - l} ${-h * 0.4}Q${x - l} 0 ${x - l * 0.4} 0L${x + r * 0.5} 0Q${x + r} 0 ${x + r} ${-h * 0.45}Q${x + r} ${-h} ${x + b} ${-h * 1.25}C${x + b} ${-h * 2.4} ${x + a} ${top * 0.6} ${x + a} ${top}A${a} ${a * 0.8} 0 0 0 ${x - a} ${top}Z`,
  t: far ? 'deep' : 'base',
  on: far ? undefined : [['shade', `M${x + a + 2} ${top}C${x + a * 0.6} ${top * 0.7} ${x + b * 0.4} ${-h * 2.4} ${x + b * 0.4} ${-h * 1.1}Q${x + b * 0.7} ${-h * 0.3} ${x - l} ${-h * 0.22}L${x - l} 6L${x + r + 6} 6L${x + r + 6} ${top}Z`]],
})

function shape(parts: Part[], forms: Form[], details: Detail[], tones: Tones, pivots: Shape['pivots'], sleek?: number): Shape {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const pt of parts) {
    if ('e' in pt) {
      const [cx, cy, rx, ry] = pt.e
      const r = Math.max(rx, ry)
      x0 = Math.min(x0, cx - r)
      x1 = Math.max(x1, cx + r)
      y0 = Math.min(y0, cy - r)
      y1 = Math.max(y1, cy + r)
    } else {
      for (let i = 0; i < pt.p.length; i += 2) {
        x0 = Math.min(x0, pt.p[i])
        x1 = Math.max(x1, pt.p[i])
        y0 = Math.min(y0, pt.p[i + 1])
        y1 = Math.max(y1, pt.p[i + 1])
      }
    }
  }
  return { parts, forms, details, tones: { mark: tones.shade, markShade: tones.deep, tip: BEAK, ear: PINK_EAR, ...tones }, sleek, pivots, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 } }
}

const H = 'head' as const
const T = 'tail' as const

export const SHAPES: Record<CoatId | 'bear' | 'owl', Shape> = {
  // The Arctic fox in its late-summer coat: grey-brown back, cream belly, cheeks and muzzle, short round ears (they
  // keep the heat in), a big bushy tail it wraps round itself in the cold. The tail grows out of the rump: its root sits
  // inside the body, on its pivot, so it stays joined however far it swishes.
  fox: shape(
    [
      { e: [-140, -130, 72, 30, 24], g: T },
      { e: [-176, -148, 44, 34, 24], g: T },
      { e: [-62, -28, 13, 28] },
      { e: [-34, -28, 13, 28] },
      { e: [40, -28, 13, 28] },
      { e: [68, -28, 13, 28] },
      { e: [0, -90, 96, 46] },
      { e: [6, -64, 70, 20] },
      { e: [72, -92, 28, 32] },
      { e: [88, -184, 15, 24, -16], g: H },
      { e: [124, -188, 15, 24, 12], g: H },
      { e: [114, -140, 50, 44], g: H },
      { e: [104, -116, 36, 20], g: H },
      { e: [158, -124, 30, 18], g: H },
    ],
    [
      {
        g: T,
        d: 'M-58 -114C-88 -130 -112 -162 -156 -178C-192 -190 -222 -178 -222 -152C-222 -128 -198 -116 -172 -108C-140 -98 -104 -76 -62 -86Z',
        t: 'base',
        on: [
          ['light', 'M-228 -156C-208 -182 -172 -176 -142 -160C-118 -146 -94 -124 -62 -110L-50 -130L-150 -200L-232 -196Z'],
          ['shade', 'M-226 -146C-204 -130 -172 -132 -142 -120C-112 -108 -86 -100 -54 -104L-54 -60L-226 -80Z'],
        ],
      },
      leg(-32, -64, 15, 10, 12, 18, 15, true),
      leg(70, -64, 14, 10, 12, 18, 15, true),
      {
        d: 'M-96 -92C-96 -122 -58 -137 -6 -136C34 -135 70 -136 88 -122C106 -106 104 -78 84 -62C64 -49 32 -44 -4 -44C-60 -44 -96 -60 -96 -92Z',
        t: 'base',
        on: [
          ['light', 'M-100 -96C-82 -122 -48 -127 -6 -126C22 -125 48 -127 72 -124L72 -150L-100 -150Z'],
          ['belly', 'M112 -128C74 -124 62 -108 54 -92C44 -74 14 -70 -20 -70C-48 -70 -70 -66 -86 -58L-86 -30L112 -30Z'],
          ['bellyShade', 'M-90 -50C-40 -58 30 -52 66 -66C86 -76 96 -90 98 -110L120 -110L120 -30L-90 -30Z'],
          ['bellyShade', oval(112, -126, 52, 44)],
        ],
      },
      {
        d: 'M-90 -84C-92 -104 -70 -112 -54 -104C-38 -96 -38 -72 -44 -58C-48 -46 -52 -36 -52 -24Q-44 -20 -44 -9Q-44 0 -53 0L-66 0Q-74 0 -74 -8Q-74 -20 -73 -30C-74 -48 -88 -62 -90 -84Z',
        t: 'base',
        on: [['shade', 'M-46 -100C-44 -74 -54 -62 -59 -44C-63 -30 -61 -14 -76 -6L-76 6L-30 6L-30 -100Z']],
      },
      leg(40, -76, 15, 10, 12, 18, 15),
      {
        g: H,
        d: 'M110 -170C108 -192 116 -212 127 -212C140 -210 144 -188 140 -164Z',
        t: 'shade',
        on: [['ear', 'M117 -168C116 -188 120 -200 127 -200C134 -198 136 -184 133 -164Z']],
      },
      {
        g: H,
        d: 'M72 -160C68 -188 72 -208 82 -208C96 -208 106 -192 108 -170Z',
        t: 'base',
        on: [['ear', 'M81 -164C78 -184 79 -196 84 -196C93 -196 99 -184 101 -168Z']],
      },
      {
        g: H,
        d: 'M64 -140C64 -168 86 -184 114 -184C142 -184 158 -168 164 -145C178 -144 189 -136 189 -125C189 -112 174 -106 157 -104C146 -97 130 -95 112 -95C84 -95 64 -112 64 -140Z',
        t: 'base',
        on: [
          ['light', 'M60 -142C66 -166 86 -174 110 -176C124 -177 136 -180 146 -188L146 -196L60 -196Z'],
          ['belly', 'M58 -122C78 -136 102 -138 122 -126C136 -138 156 -146 174 -142L200 -140L200 -80L58 -80Z'],
          ['bellyShade', 'M58 -116C78 -102 112 -102 136 -106C156 -109 174 -110 194 -124L194 -80L58 -80Z'],
        ],
      },
    ],
    [
      { k: 'blush', x: 118, y: -122, r: 10, g: H },
      { k: 'eye', x: 130, y: -148, r: 11, g: H },
      { k: 'nose', x: 186, y: -127, r: 8, g: H },
      { k: 'mouth', x: 170, y: -113, w: 9, g: H },
    ],
    { base: '#A9835F', shade: '#8A664A', light: '#BF9B76', deep: '#75543D', belly: '#EDD9BB', bellyShade: '#D3B492' },
    { head: [76, -122], tail: [-80, -102] },
  ),
  // The Arctic hare sitting up: grey-brown in summer, long ears with black tips (they stay black in winter too).
  hare: shape(
    [
      { e: [-64, -58, 18, 16], g: T },
      { e: [-6, -9, 50, 10] },
      { e: [-22, -42, 46, 38] },
      { e: [0, -80, 62, 68] },
      { e: [30, -86, 26, 40] },
      { e: [52, -12, 16, 12] },
      { e: [22, -248, 13, 52, -12], g: H },
      { e: [54, -244, 13, 52, 12], g: H },
      { e: [44, -170, 42, 36], g: H },
      { e: [64, -156, 22, 15], g: H },
    ],
    [
      { g: T, d: oval(-64, -58, 18, 16), t: 'belly', on: [['bellyShade', 'M-84 -54C-72 -46 -58 -46 -44 -52L-44 -38L-84 -38Z']] },
      {
        d: 'M2 -147C36 -150 58 -130 62 -98C67 -62 60 -28 38 -14C12 -4 -38 -4 -54 -22C-70 -46 -64 -94 -44 -122C-32 -138 -14 -147 2 -147Z',
        t: 'base',
        on: [
          ['light', 'M-70 -70C-64 -104 -42 -132 -4 -140C14 -143 32 -142 46 -136L46 -160L-70 -160Z'],
          ['belly', 'M22 -152C8 -120 6 -76 26 -44L80 -30L80 -152Z'],
          ['bellyShade', 'M56 -140C58 -104 56 -68 34 -40L30 0L90 0L90 -140Z'],
          ['bellyShade', oval(46, -154, 42, 36)],
          ['shade', oval(-12, -44, 48, 44, -8)],
        ],
      },
      {
        d: 'M30 -66C30 -44 36 -30 37 -16Q36 0 48 0L58 0Q69 0 68 -11Q67 -20 58 -23C60 -38 61 -52 60 -68C54 -82 34 -80 30 -66Z',
        t: 'base',
        on: [['shade', 'M56 -84C54 -54 48 -36 48 -20Q46 -7 34 -5L34 6L76 6L76 -84Z']],
      },
      {
        d: 'M-66 -40C-66 -66 -46 -80 -24 -80C2 -80 22 -64 22 -40C22 -20 6 -6 -20 -5C-48 -4 -66 -16 -66 -40Z',
        t: 'base',
        on: [
          ['light', 'M-70 -40C-64 -62 -46 -72 -24 -73C-10 -74 2 -72 14 -62L14 -90L-70 -90Z'],
          ['shade', 'M-70 -26C-40 -14 0 -18 26 -44L30 4L-70 4Z'],
        ],
      },
      { d: 'M-46 -18C-22 -22 14 -21 34 -16Q46 -12 44 -5Q42 0 34 0L-44 0Q-57 0 -56 -9Q-55 -16 -46 -18Z', t: 'base', on: [['shade', 'M-60 -7C-30 -4 10 -5 50 -10L50 4L-60 4Z']] },
      {
        g: H,
        d: 'M32 -186C36 -232 46 -276 58 -291C66 -299 75 -294 74 -280C73 -256 67 -222 60 -186Z',
        t: 'shade',
        on: [
          ['ear', 'M43 -196C45 -232 53 -264 62 -272C68 -258 62 -222 54 -196Z'],
          ['tip', 'M30 -268C44 -274 62 -274 82 -266L82 -310L30 -310Z'],
        ],
      },
      {
        g: H,
        d: 'M18 -186C11 -222 3 -258 3 -284C3 -299 13 -303 20 -295C32 -277 42 -234 44 -188Z',
        t: 'base',
        on: [
          ['ear', 'M25 -196C18 -226 12 -256 14 -276C24 -266 33 -232 36 -196Z'],
          ['tip', 'M-4 -270C10 -278 28 -278 40 -272L40 -310L-4 -310Z'],
        ],
      },
      {
        g: H,
        d: 'M2 -170C2 -192 20 -206 44 -206C66 -206 82 -193 86 -174C91 -162 88 -147 76 -141C62 -134 36 -132 20 -141C8 -147 2 -158 2 -170Z',
        t: 'base',
        on: [
          ['light', 'M-2 -168C4 -190 22 -198 44 -199C56 -199 66 -198 76 -192L76 -220L-2 -220Z'],
          ['shade', 'M-2 -160C12 -146 30 -142 50 -142L50 -124L-2 -124Z'],
          ['belly', 'M38 -152C42 -168 60 -172 74 -168L100 -176L100 -120L44 -120C38 -130 36 -142 38 -152Z'],
          ['bellyShade', 'M30 -143C48 -141 74 -142 96 -158L96 -120L30 -120Z'],
        ],
      },
    ],
    [
      { k: 'blush', x: 56, y: -156, r: 9, g: H },
      { k: 'eye', x: 64, y: -178, r: 10, g: H },
      { k: 'nose', x: 85, y: -163, r: 6, color: '#E77A9A', g: H },
      { k: 'mouth', x: 78, y: -151, w: 7, g: H },
    ],
    { base: '#A98F6E', shade: '#8B7155', light: '#C0A886', deep: '#75604A', belly: '#EADFCD', bellyShade: '#CDBBA2' },
    { head: [36, -138], tail: [-52, -60] },
    -262,
  ),
  // The rock ptarmigan: a plump round ground bird, mottled brown in summer, all white in winter (even its feathery
  // feet), with a little red comb over its eye.
  ptarmigan: shape(
    [
      { p: [-44, -94, -96, -124, -116, -104, -112, -78, -44, -58], g: T },
      { e: [-14, -12, 14, 12] },
      { e: [20, -12, 14, 12] },
      { e: [0, -62, 64, 48] },
      { e: [14, -40, 40, 18] },
      { e: [-8, -70, 42, 26, -12] },
      { e: [-22, -82, 6, 4] },
      { e: [2, -60, 6, 4] },
      { e: [-30, -58, 5, 3] },
      { e: [30, -88, 5, 3] },
      { e: [54, -114, 30, 28], g: H },
    ],
    [
      {
        g: T,
        d: 'M-36 -98C-58 -106 -80 -120 -96 -124C-108 -126 -120 -112 -118 -100C-118 -88 -112 -78 -100 -76C-80 -70 -58 -62 -36 -56Z',
        t: 'mark',
        on: [
          ['base', 'M-36 -106C-60 -112 -80 -126 -100 -130L-124 -112C-100 -104 -70 -94 -36 -84Z'],
          ['markShade', 'M-124 -84C-96 -78 -66 -72 -36 -66L-36 -46L-124 -60Z'],
        ],
      },
      leg(20, -28, 13, 11, 13, 16, 12, true),
      {
        d: 'M-62 -72C-54 -98 -26 -111 4 -111C30 -112 52 -112 64 -94C74 -72 66 -40 42 -25C18 -11 -22 -11 -42 -28C-58 -40 -66 -56 -62 -72Z',
        t: 'base',
        on: [
          ['light', 'M-66 -76C-50 -98 -24 -104 6 -104C18 -104 26 -104 32 -102L32 -124L-66 -124Z'],
          ['belly', 'M72 -84C54 -76 44 -60 20 -52C-4 -45 -30 -44 -52 -40L-52 0L80 0Z'],
          ['bellyShade', 'M-56 -34C-20 -26 34 -26 62 -62L84 -62L84 0L-56 0Z'],
          ['shade', oval(54, -104, 32, 29)],
        ],
      },
      leg(-12, -24, 13, 11, 13, 16, 12),
      {
        d: 'M32 -74C30 -96 -4 -100 -28 -86C-44 -76 -56 -66 -70 -62C-54 -48 -22 -44 4 -50C24 -55 34 -62 32 -74Z',
        t: 'mark',
        on: [
          ['shade', 'M36 -78C28 -98 -6 -100 -30 -86C-12 -92 14 -90 24 -80Z'],
          ['markShade', 'M-74 -64C-46 -54 -6 -54 36 -74L36 -40L-74 -40Z'],
          ['belly', oval(-18, -78, 6, 3.6, -14)],
          ['belly', oval(6, -76, 6, 3.6, -6)],
          ['belly', oval(-34, -66, 5.5, 3.4, -10)],
          ['belly', oval(-8, -64, 6, 3.6, -8)],
          ['belly', oval(16, -65, 5, 3.2, -10)],
        ],
      },
      {
        g: H,
        d: oval(54, -114, 30, 28),
        t: 'base',
        on: [
          ['light', 'M20 -112C26 -130 42 -136 60 -136L60 -150L20 -150Z'],
          ['shade', 'M20 -104C36 -92 64 -92 90 -114L90 -80L20 -80Z'],
        ],
      },
    ],
    [
      { k: 'ell', e: [60, -137, 11, 5, -8], color: '#FF5C6C', g: H },
      { k: 'poly', p: [80, -124, 99, -114, 80, -105], color: BEAK, g: H },
      { k: 'blush', x: 56, y: -104, r: 7, g: H },
      { k: 'eye', x: 64, y: -121, r: 8, g: H },
    ],
    { base: '#A27B5C', shade: '#855F46', light: '#B9936F', deep: '#6B4E38', belly: '#E3CEB0', bellyShade: '#C7A985', mark: '#7A583F', markShade: '#624430' },
    { head: [38, -96], tail: [-48, -76] },
  ),
  // The collared lemming: a chubby round little rodent with a big head, a small round ear, a pale cheek and belly,
  // a darker back in summer, tiny paws and a stub of a tail. All white in winter.
  lemming: shape(
    [
      { e: [-76, -30, 13, 8], g: T },
      { e: [-36, -6, 18, 8] },
      { e: [40, -6, 16, 8] },
      { e: [-6, -50, 74, 48] },
      { e: [-10, -62, 62, 35] },
      { e: [2, -24, 50, 17] },
      { e: [38, -98, 13, 12], g: H },
      { e: [56, -58, 42, 38], g: H },
      { e: [72, -44, 22, 16], g: H },
    ],
    [
      { g: T, d: oval(-76, -30, 13, 8), t: 'deep' },
      {
        d: 'M-80 -48C-80 -82 -46 -99 -6 -99C34 -99 68 -84 68 -48C68 -18 40 -3 -6 -3C-52 -3 -80 -16 -80 -48Z',
        t: 'base',
        on: [
          ['mark', 'M-84 -56C-60 -40 -20 -46 20 -44L70 -44L70 -110L-84 -110Z'],
          ['light', 'M-90 -58C-72 -80 -42 -90 -2 -91C22 -91 42 -90 60 -86L60 -110L-90 -110Z'],
          ['belly', 'M-62 -14C-40 -32 10 -36 60 -34L60 6L-62 6Z'],
          ['bellyShade', 'M-70 -10C-30 -14 20 -12 70 -26L70 6L-70 6Z'],
          ['markShade', oval(50, -54, 46, 42)],
        ],
      },
      { d: 'M-50 -11Q-34 -17 -22 -11Q-14 0 -26 0L-46 0Q-58 -2 -50 -11Z', t: 'deep' },
      { d: 'M28 -11Q42 -17 54 -11Q62 0 50 0L32 0Q20 -2 28 -11Z', t: 'deep' },
      {
        g: H,
        d: 'M14 -58C14 -82 32 -96 56 -96C80 -96 97 -82 99 -62C101 -38 84 -20 56 -20C30 -20 14 -36 14 -58Z',
        t: 'base',
        on: [
          ['light', 'M10 -62C18 -84 34 -90 56 -90L56 -110L10 -110Z'],
          ['belly', 'M44 -40C48 -58 70 -56 84 -58L110 -60L110 -10L50 -10C44 -20 42 -32 44 -40Z'],
          ['shade', 'M10 -50C18 -36 32 -29 50 -27L50 -10L10 -10Z'],
          ['bellyShade', 'M40 -28C62 -26 86 -30 104 -50L104 -10L40 -10Z'],
        ],
      },
      { g: H, d: oval(38, -98, 13, 12), t: 'shade', on: [['ear', oval(37, -99, 8, 7.4)]] },
    ],
    [
      { k: 'blush', x: 60, y: -42, r: 8, g: H },
      { k: 'eye', x: 72, y: -64, r: 10, g: H },
      { k: 'nose', x: 96, y: -54, r: 5, color: '#E77A9A', g: H },
      { k: 'mouth', x: 89, y: -43, w: 5, g: H },
      { k: 'line', d: 'M94 -49 L120 -57 M94 -46 L122 -46 M93 -43 L118 -36', w: 2.2, g: H },
    ],
    { base: '#9C7A5C', shade: '#806046', light: '#98775B', deep: '#6E5140', belly: '#E3CDB0', bellyShade: '#C6A988', mark: '#7F5F48', markShade: '#684B38' },
    { head: [40, -50], tail: [-68, -32] },
  ),
  // The polar bear (Mama Bear's look, characters/looks.ts): white all year, never painted. He walks right, his head
  // on its own pivot so he can sniff down and look round. A soft shadow under his chin sets the head off the neck.
  bear: shape(
    [
      { e: [-158, -172, 16, 14], g: T },
      { e: [-112, -52, 30, 52] },
      { e: [-64, -52, 30, 52] },
      { e: [62, -52, 30, 52] },
      { e: [108, -52, 30, 52] },
      { e: [-108, -150, 58, 62] },
      { e: [0, -138, 150, 78] },
      { e: [132, -158, 48, 50] },
      { e: [150, -210, 15, 13], g: H },
      { e: [186, -214, 15, 13], g: H },
      { e: [180, -168, 58, 48], g: H },
      { e: [228, -152, 36, 24], g: H },
    ],
    [
      { g: T, d: oval(-158, -172, 16, 14), t: 'shade' },
      leg(-64, -90, 32, 25, 27, 33, 24, true),
      leg(106, -90, 30, 25, 27, 33, 24, true),
      {
        d: 'M-166 -150C-166 -194 -138 -212 -96 -213C-60 -216 -30 -218 6 -216C56 -214 98 -210 130 -206C164 -200 182 -182 180 -152C176 -118 152 -94 112 -76C66 -60 -60 -58 -118 -74C-150 -86 -166 -112 -166 -150Z',
        t: 'base',
        on: [
          ['shade', 'M-172 -128C-130 -96 -60 -88 10 -90C70 -92 120 -100 150 -134L200 -134L200 -40L-172 -40Z'],
          ['deep', 'M-90 -70C-30 -78 40 -78 90 -76L90 -40L-90 -40Z'],
          ['shade', oval(172, -156, 60, 50)],
        ],
      },
      {
        d: 'M-164 -132C-164 -170 -128 -182 -98 -168C-70 -154 -70 -112 -78 -84C-84 -62 -86 -44 -86 -30Q-76 -26 -76 -13Q-76 0 -90 0L-126 0Q-140 0 -140 -12Q-140 -26 -138 -42C-138 -72 -164 -96 -164 -132Z',
        t: 'base',
        on: [['shade', 'M-68 -148C-72 -108 -94 -90 -100 -58C-104 -34 -100 -14 -142 -7L-142 6L-60 6L-60 -148Z']],
      },
      leg(62, -112, 34, 26, 28, 34, 24),
      { g: H, d: oval(187, -213, 15, 13), t: 'shade', on: [['ear', oval(186, -211, 8, 7)]] },
      { g: H, d: oval(150, -209, 15, 13), t: 'base', on: [['ear', oval(151, -207, 8, 7)]] },
      {
        g: H,
        d: 'M122 -168C122 -198 146 -216 180 -216C210 -216 230 -200 237 -176C254 -174 265 -164 265 -152C265 -136 248 -128 226 -128C212 -122 198 -120 180 -120C148 -120 122 -138 122 -168Z',
        t: 'base',
        on: [
          ['shade', 'M118 -156C134 -134 168 -130 204 -130L250 -126L250 -110L118 -110Z'],
        ],
      },
      { g: H, d: oval(229, -152, 36, 24), t: 'belly', on: [['bellyShade', 'M190 -140C214 -132 246 -134 270 -156L270 -120L190 -120Z']] },
    ],
    [
      { k: 'blush', x: 200, y: -152, r: 12, g: H },
      { k: 'eye', x: 198, y: -180, r: 10, g: H },
      { k: 'nose', x: 258, y: -158, r: 11, g: H },
      { k: 'mouth', x: 240, y: -138, w: 10, g: H },
    ],
    { base: '#FFFBF4', shade: '#D9DAF0', light: '#FFFFFF', deep: '#C0C3E3', belly: '#FFF1DE', bellyShade: '#EBD6CB' },
    { head: [130, -160], tail: [-150, -162] },
  ),
  // The snowy owl, front on, on its rock: white all year, a few dark flecks, big yellow eyes.
  owl: shape(
    [
      { e: [-14, -4, 14, 8] },
      { e: [14, -4, 14, 8] },
      { e: [-44, -80, 18, 52, 12] },
      { e: [44, -80, 18, 52, -12] },
      { e: [0, -78, 50, 72] },
      { e: [0, -152, 46, 40], g: H },
    ],
    [
      { d: oval(-15, -5, 14, 9), t: 'base' },
      { d: oval(15, -5, 14, 9), t: 'base' },
      {
        d: 'M0 -150C32 -150 52 -116 52 -76C52 -34 32 -6 0 -6C-32 -6 -52 -34 -52 -76C-52 -116 -32 -150 0 -150Z',
        t: 'base',
        on: [
          ['shade', 'M60 -120C50 -60 20 -28 -44 -26L-44 10L60 10Z'],
          ['shade', oval(0, -140, 48, 40)],
        ],
      },
      { d: 'M-46 -122C-34 -112 -28 -86 -32 -62C-36 -44 -44 -34 -54 -26C-66 -48 -66 -100 -46 -122Z', t: 'base', on: [['shade', 'M-30 -96C-40 -76 -44 -56 -62 -40L-62 -16L-20 -16L-20 -96Z']] },
      { d: 'M46 -122C34 -112 28 -86 32 -62C36 -44 44 -34 54 -26C66 -48 66 -100 46 -122Z', t: 'shade', on: [['deep', 'M66 -92C58 -70 50 -56 32 -60L50 -16L74 -16Z']] },
      {
        g: H,
        d: oval(0, -152, 46, 40),
        t: 'base',
        on: [
          ['shade', 'M-50 -134C-20 -118 30 -120 50 -160L56 -100L-50 -100Z'],
          ['light', 'M0 -134C-10 -122 -36 -128 -38 -152C-38 -174 -12 -180 0 -164C12 -180 38 -174 38 -152C36 -128 10 -122 0 -134Z'],
        ],
      },
    ],
    [
      ...[-24, -2, 20].map((x, i): Detail => ({ k: 'line', d: `M${x - 8} ${-64 + i * 8} l 8 8 l 8 -8`, w: 3.5, color: '#A9A6CE' })),
      ...[-12, 12].map((x): Detail => ({ k: 'line', d: `M${x - 7} -30 l 7 7 l 7 -7`, w: 3.5, color: '#A9A6CE' })),
      { k: 'eye', x: -18, y: -158, r: 11, iris: '#FFD84D', g: H },
      { k: 'eye', x: 18, y: -158, r: 11, iris: '#FFD84D', g: H },
      { k: 'poly', p: [-7, -146, 7, -146, 0, -130], color: BEAK, g: H },
      { k: 'blush', x: -30, y: -138, r: 8, g: H },
      { k: 'blush', x: 30, y: -138, r: 8, g: H },
    ],
    { base: '#FBFAFF', shade: '#DCDAF0', light: '#FFFFFF', deep: '#C5C4E3', belly: '#FBFAFF', bellyShade: '#DCDAF0' },
    { head: [0, -118] },
  ),
}

/** Snow Coats' sounds per animal: what a tap or a giggle sounds like (a frequency for the kit's tone). */
export const VOICE: Record<CoatId, { f: number; to: number; type: OscillatorType }> = {
  fox: { f: 900, to: 1400, type: 'triangle' },
  hare: { f: 1300, to: 1900, type: 'sine' },
  ptarmigan: { f: 520, to: 380, type: 'square' },
  lemming: { f: 2200, to: 2900, type: 'sine' },
}

function inEllipse(x: number, y: number, [cx, cy, rx, ry, rot = 0]: [number, number, number, number, number?]) {
  const a = (-rot * Math.PI) / 180
  const dx = x - cx
  const dy = y - cy
  const u = dx * Math.cos(a) - dy * Math.sin(a)
  const v = dx * Math.sin(a) + dy * Math.cos(a)
  return (u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1
}

function inPoly(x: number, y: number, p: number[]) {
  let inside = false
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i]
    const yi = p[i + 1]
    const xj = p[j]
    const yj = p[j + 1]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

const inPart = (pt: Part, x: number, y: number) => ('e' in pt ? inEllipse(x, y, pt.e) : inPoly(x, y, pt.p))
export const inShape = (s: Shape, x: number, y: number) => s.parts.some((pt) => inPart(pt, x, y))
/** Whether the ground side of an edge point is open: its fluff is in the shade. */
export const underside = (s: Shape, x: number, y: number) => {
  let down = 0
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    if (!inShape(s, x + 16 * Math.cos(a), y + 16 * Math.sin(a))) down += Math.sin(a)
  }
  return down > 1.2
}
/** Which pivot the topmost part at (x, y) hangs on. */
const groupAt = (s: Shape, x: number, y: number): Group => {
  for (let i = s.parts.length - 1; i >= 0; i--) if (inPart(s.parts[i], x, y)) return s.parts[i].g ?? 'body'
  return 'body'
}

/** The coat as a grid of cells (1 = white). */
export interface CoatGrid {
  /** Cell size, local units. */
  cell: number
  x0: number
  y0: number
  cols: number
  rows: number
  /** Index of each cell inside the shape, or -1. */
  index: Int32Array
  /** Centers of the inside cells. */
  xs: Float32Array
  ys: Float32Array
  /** The edge cells' indexes (where the fluff grows), and the pivot each hangs on. */
  edge: number[]
  edgeGroup: Group[]
}

export function coatGrid(s: Shape, cell = 8): CoatGrid {
  const { x, y, w, h } = s.box
  const cols = Math.ceil(w / cell) + 1
  const rows = Math.ceil(h / cell) + 1
  const index = new Int32Array(cols * rows).fill(-1)
  const xs: number[] = []
  const ys: number[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x + (c + 0.5) * cell
      const cy = y + (r + 0.5) * cell
      if (!inShape(s, cx, cy)) continue
      index[r * cols + c] = xs.length
      xs.push(cx)
      ys.push(cy)
    }
  }
  // Edge cells (an outside neighbour), thinned out to one every ~3 cells along the edge.
  const edge: number[] = []
  const at = (c: number, r: number) => (c < 0 || r < 0 || c >= cols || r >= rows ? -1 : index[r * cols + c])
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = at(c, r)
      if (i < 0) continue
      if (at(c - 1, r) >= 0 && at(c + 1, r) >= 0 && at(c, r - 1) >= 0 && at(c, r + 1) >= 0) continue
      // Not on the feet (fluff on the ground line looks like a snowbank).
      if (ys[i] > -10) continue
      if (edge.some((e) => Math.hypot(xs[e] - xs[i], ys[e] - ys[i]) < cell * 3)) continue
      edge.push(i)
    }
  }
  return { cell, x0: x, y0: y, cols, rows, index, xs: Float32Array.from(xs), ys: Float32Array.from(ys), edge, edgeGroup: edge.map((i) => groupAt(s, xs[i], ys[i])) }
}

/** The stage: one for wide screens, one for tall, in stage units. Nothing that matters leaves it. */
export interface StageDef {
  w: number
  h: number
  /** The ground line (the horizon of the snowy tundra). */
  ground: number
  /** The fox in the first section. */
  fox: Spot
  /** Where each animal stands for hide and seek and the summer. */
  spots: Record<CoatId, Spot>
  owl: Spot
  /** The bear walks along here. */
  bear: { y: number; s: number }
  sun: [number, number]
}
export interface Spot {
  x: number
  y: number
  s: number
}

export const WIDE: StageDef = {
  w: 1600,
  h: 1000,
  ground: 600,
  fox: { x: 820, y: 810, s: 2 },
  spots: {
    fox: { x: 400, y: 740, s: 1.1 },
    hare: { x: 1180, y: 730, s: 1.05 },
    ptarmigan: { x: 780, y: 850, s: 1.1 },
    lemming: { x: 1360, y: 860, s: 1.1 },
  },
  owl: { x: 1470, y: 650, s: 0.95 },
  bear: { y: 650, s: 0.95 },
  sun: [1320, 210],
}

export const TALL: StageDef = {
  w: 1000,
  h: 1500,
  ground: 900,
  fox: { x: 520, y: 1150, s: 1.85 },
  spots: {
    fox: { x: 300, y: 1080, s: 0.95 },
    hare: { x: 760, y: 1070, s: 0.95 },
    ptarmigan: { x: 280, y: 1250, s: 1.05 },
    lemming: { x: 720, y: 1265, s: 1.05 },
  },
  owl: { x: 870, y: 960, s: 0.8 },
  bear: { y: 960, s: 0.8 },
  sun: [760, 380],
}
