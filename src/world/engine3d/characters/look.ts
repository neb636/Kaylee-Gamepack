// What a toy animal looks like: its species, size, colors, clothes and the extras it wears. The chibi rig (animal.ts)
// builds any of them in 3D. Thailand's family are Looks (places/thailand/characters/looks.ts), and so is any country's
// 3D friend. Pure data (no three.js).

/** One character's eyes, like a component's props: `Look.eye` sets any of these, the rest are their animal's
 *  (eyes.ts SPECIES_EYE), then the standard eye's (eyes.ts draws them). Every number but `tilt` is a multiple of the standard (1). `eyeProps()` fills them in and keeps
 *  each inside EYE_RANGE, so a tweak never breaks the drawing: people's eyes differ a little, not into another style. */
export interface EyeProps {
  /** How the eye is drawn: `painted`, the modelled Kaylee's (a big iris pushed toward the nose, white only as an outer
   *  crescent, a thick upper lid line); `round`, a storybook animal's (2026-12-10, from the user's reference pictures: a
   *  big iris tucked under a heavy lid line, white round its sides and a little below, a glossy shaded ball lit from one
   *  side with a big shine and a glint, sunk into a soft socket); `vinyl`, Mom's (2026-12-22, traced off the eyes baked
   *  on her first Tripo model: a tall iris right against the nose's side, a soft brown pupil, one shine toward the nose in
   *  each eye, a thin brown lid and three brown lashes); `doll`, the rebuilt Kaylee's (2026-12-22, traced the same way: a
   *  taller, darker iris under a heavy lid, with three short flicks at its outer end). */
  style: EyeStyle
  /** The iris's color (`#RRGGBB`). */
  color: string
  /** How wide the eye is (1: the standard; more: wider). */
  width: number
  /** How tall the eye is (1: the standard; the width keeps its size). */
  height: number
  /** How big the iris is (1: the standard's). It keeps its shape whatever the eye's width and height (a wider eye
   *  grows it a little, and it shrinks whole to fit); less: more white shows on the outer side. */
  iris: number
  /** Where the iris sits across the eye (0: the standard, its inner edge at the nose's side; 1: in the eye's middle).
   *  More: less cross-eyed, more white shows on the nose's side. */
  irisX: number
  /** How big the pupil is, as a share of the iris. */
  pupil: number
  /** How far the iris sits up (more) or down (less) in the eye, in eye half-heights (0: where each style puts it: the
   *  painted eye's a touch low, the round eye's a touch high, its top under the lid). */
  irisY: number
  /** How far the upper lid comes down over the eye (round eyes only; 0: a round top; more: hooded, calm, sleepy). */
  hood: number
  /** How far the lower lid pushes up in the middle (round eyes only; 0: a round bottom; more: a smile in the eyes). */
  cheek: number
  /** How far the top of the eye leans out, in degrees (8: the standard; 0: level; less: leaning in, a sleepy look). */
  tilt: number
  /** How far apart the eyes sit, times the rig's own spacing. */
  spacing: number
  /** How far up (more) or down (less) the eyes sit on the face, in head radii (0: where the rig puts them). Patches,
   *  masks, glasses and brows built round the eyes move with them. */
  y: number
  /** How big the dark fur patch round each eye is, times its own size (1). Only for animals that grow one round their
   *  round eyes (a panda's): a small eye can keep a big patch. */
  patch: number
  /** The lid's wing and two lash flicks at the outer corner. */
  lashes: boolean
  /** How many lashes sweep out from the outer top of the lid (round eyes only; 3: the standard's three thick ones;
   *  more: a fan of finer ones, like the user's donkey picture). */
  lashCount?: number
  /** How long those lashes are (round eyes only; 1: the standard's). */
  lashLength?: number
  /** How dark and heavy the upper lid line is (round eyes only; 0: the standard's soft brown; 1: near black and half
   *  again as thick, like the user's 2026-12-13 pictures). */
  lidLine?: number
  /** How much of that lid line carries on round the bottom of the eye (round eyes only; 0: the standard's faint lower
   *  line; 1: one outline all the way round). */
  rim?: number
  /** How big the shine is (round, vinyl and doll eyes; 1: the standard's big soft one with a glint; small: one crisp dot, and
   *  the glint fades out). */
  shine?: number
  /** How much the upper lid itself shows (round eyes only; 0: the standard, `hood` just lowers the eye's top edge; 1:
   *  the part of the eyeball the hood covers is drawn as a lid, the face's own color a shade darker with a fine crease
   *  along its top, like the user's hen picture: a big eye with its top covered reads cheerful, not starey). */
  lidShow?: number
  /** How plainly the iris is painted (round eyes only; 0: the standard glossy ball; 1: a toy's flat disc, like the
   *  modelled Dad's: one color with a thin darker edge, a crisp pupil, right up against the nose's side of the eye, and
   *  one shine on the nose's side of each eye). */
  plain?: number
  /** Their eyebrows, painted on the face above each eye and placed from it (they follow `spacing`, `height`, `width`
   *  and `tilt`). Omit to inherit the species default, or pass null to skip painted brows. */
  brow?: Partial<BrowProps> | null
}

/** The ways an eye is drawn (EyeProps.style). */
export type EyeStyle = 'painted' | 'round' | 'vinyl' | 'doll'
export const EYE_STYLES: readonly EyeStyle[] = ['painted', 'round', 'vinyl', 'doll']

/** Eyebrow styles: each a starting shape (eyes.ts BROW_STYLE) that the shape props then bend. `soft`: a thin gentle
 *  arc; `line`: a long fine line with a few hairs (the user's elephant picture); `bold`: thick and dark, pointed at
 *  both ends (the fox picture); `swoop`: a thick round inner end sweeping out to a point (the golden dog picture);
 *  `comma`: a short thick dash (bears, pandas, hens); `dot`: a tiny round dash (the little fox picture); `straight`:
 *  nearly flat; `bushy`: thick and furry (elders). */
export type BrowStyle = 'soft' | 'line' | 'bold' | 'swoop' | 'comma' | 'dot' | 'straight' | 'bushy'

/** One character's eyebrows (EyeProps.brow). Where they sit (`gap`, `slide`, `angle`), how big (`length` and
 *  `thickness`: multiples of the style's own), their shape (`arch`, `peak`, `inner`, `outer`) and how they're painted
 *  (`soft`, `hairs`). Unset shape and paint props are the style's (eyes.ts BROW_STYLE); BROW_RANGE keeps each number
 *  in reach. */
export interface BrowProps {
  style: BrowStyle
  /** `#RRGGBB` (their hair's, usually). */
  color: string
  /** How far above the eye. */
  gap: number
  /** How far along the eye, in eye half-widths: more slides it toward the nose, less toward the ear. */
  slide: number
  /** Degrees: more lifts the outer end (bright, cheeky); less lifts the inner end (kind, worried). */
  angle: number
  /** How long, along the eye. */
  length: number
  /** How thick. */
  thickness: number
  /** How high the curve rises, in eye half-heights (0: a straight bar; less than 0: it sags, a soft sad curve). */
  arch: number
  /** Where along it the curve peaks (0: at the outer end, 1: at the inner end). */
  peak: number
  /** How full the inner end is, by the nose (0: a point; 1: as thick as the middle, a round end). */
  inner: number
  /** How full the outer end is, by the ear (0: a point; 1: a round end). */
  outer: number
  /** How soft the edge is (0: a crisp painted edge; 1: feathered into the fur). */
  soft: number
  /** How furry (0: smooth; 1: frayed into slanted hairs, with hair streaks inside). */
  hairs: number
}

/** Every eyebrow style, for the lab. */
export const BROW_STYLES: readonly BrowStyle[] = ['soft', 'line', 'bold', 'swoop', 'comma', 'dot', 'straight', 'bushy']

/** Every eyebrow number (BrowProps but `style` and `color`). */
export const BROW_NUMBERS = ['gap', 'slide', 'angle', 'length', 'thickness', 'arch', 'peak', 'inner', 'outer', 'soft', 'hairs'] as const satisfies readonly (keyof BrowProps)[]

/** Eye props tried over a look's own (the lab): the brow's props over theirs, or none. */
export function withEye(own: Partial<EyeProps> | undefined, tried: Partial<EyeProps>): Partial<EyeProps> {
  const brow = tried.brow === null ? null : tried.brow ? { ...own?.brow, ...tried.brow } : own?.brow
  return { ...own, ...tried, ...(brow !== undefined ? { brow } : {}) }
}

/** Eye props as a short link code (`color:3F7FD0,width:1.1,lashes:1`), for the character lab's URL. */
export function formatEye(p: Partial<EyeProps>): string {
  const brow = p.brow === null ? [['brow', 'none'] as const] : Object.entries(p.brow ?? {}).map(([k, v]) => [`brow.${k}`, v] as const)
  return [...Object.entries(p).filter(([k]) => k !== 'brow'), ...brow]
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}:${k.endsWith('color') ? String(v).replace('#', '') : typeof v === 'boolean' ? (v ? 1 : 0) : v}`)
    .join(',')
}

/** The props in a link code (formatEye); anything unknown is left out. */
export function parseEye(code: string): Partial<EyeProps> {
  const out: Partial<EyeProps> = {}
  for (const part of code.split(',')) {
    const [k, v = ''] = part.split(':')
    if (k === 'color' && /^[0-9a-f]{6}$/i.test(v)) out.color = `#${v.toUpperCase()}`
    else if (k === 'lashes') out.lashes = v === '1'
    else if (k === 'style' && EYE_STYLES.includes(v as EyeStyle)) out.style = v as EyeStyle
    else if ((k === 'width' || k === 'height' || k === 'iris' || k === 'irisX' || k === 'irisY' || k === 'hood' || k === 'cheek' || k === 'pupil' || k === 'tilt' || k === 'spacing' || k === 'y' || k === 'lashCount' || k === 'lashLength' || k === 'lidLine' || k === 'rim' || k === 'shine' || k === 'lidShow' || k === 'plain' || k === 'patch') && v !== '' && Number.isFinite(Number(v))) out[k] = Number(v)
    else if (k === 'brow' && v === 'none') out.brow = null
    else if (k === 'brow.style' && BROW_STYLES.includes(v as BrowStyle)) out.brow = { ...out.brow, style: v as BrowStyle }
    else if (k === 'brow.color' && /^[0-9a-f]{6}$/i.test(v)) out.brow = { ...out.brow, color: `#${v.toUpperCase()}` }
    else if (k.startsWith('brow.') && (BROW_NUMBERS as readonly string[]).includes(k.slice(5)) && v !== '' && Number.isFinite(Number(v))) out.brow = { ...out.brow, [k.slice(5)]: Number(v) }
  }
  return out
}

export type Species = 'unicorn' | 'panda' | 'tiger' | 'elephant' | 'fox' | 'buffalo' | 'penguin' | 'hornbill' | 'puppy' | 'pony' | 'monkey' | 'tortoise' | 'bear' | 'polarbear' | 'tern' | 'beaver' | 'moose' | 'raccoon' | 'otter' | 'sea-otter' | 'pelican' | 'gecko' | 'hen' | 'dragon'
export type Outfit = 'tee' | 'dress' | 'polo' | 'blouse' | 'shirt'
/** What Kaylee can wear on a trip, from her suitcase (or Mom's spare sun hat if she packed none), or at HarborLand
 *  (the vet's blue scrubs and cap, the cafe's apron and chef's hat, the barber's smock, Muay Thai's boxing gloves and red
 *  headband, the mongkhon): Avatar.wear. */
export type Wearable = 'sunhat' | 'spare-hat' | 'sunglasses' | 'floaties' | 'scrubs' | 'scrub-cap' | 'apron' | 'chef-hat' | 'smock' | 'gloves' | 'mongkhon' | 'ngob'
/** The ones any character can be dressed in (the lab's chips). The rice farm's `ngob` is built by the farm itself and
 *  handed to Avatar.attach, so it isn't here. */
export const WEARABLES: readonly Wearable[] = ['sunhat', 'spare-hat', 'sunglasses', 'floaties', 'scrubs', 'scrub-cap', 'apron', 'chef-hat', 'smock', 'gloves', 'mongkhon']
/** `mailbag`: a postman's satchel on a strap across the chest (Pao, the Nan Mountain Cup). `bun`: a little white bun
 *  of hair on top, with a pink pin (Grandma Taeng). */
/** `eye-ring`: a penguin's face stays dark, with a white ring round each eye (an Adélie). */
/** `lids`: heavy kind old eyelids and smile creases. `pakama`: the checked cloth a farmer
 *  ties round his waist. */
export type Extra = 'lids' | 'pakama' | 'cane' | 'mailbag' | 'bun' | 'glasses' | 'moustache' | 'cap' | 'officer-cap' | 'round-glasses' | 'scarf' | 'bib' | 'pigtails' | 'tuft' | 'phone' | 'eye-ring' | Exclude<Wearable, 'ngob'>

export interface Look {
  species: Species
  /** Meters, to the top of the head (ears and horns stick up past it). Kaylee is 1.0. */
  height: number
  /** How round the body is (1 = the usual chibi build; Mom 1.15, Jum 1.25). */
  chub?: number
  /** Main fur, feathers or skin. */
  fur: string
  /** Muzzle, face, belly, paws: the light color. */
  light: string
  /** The second color: hooves, panda patches, penguin back, beak, a tortoise's shell, a bear's nose and paws, a tiger's stripes, a dragon's crest. */
  dark: string
  /** Inside the ears (a tortoise: the plates on its shell; a penguin: the gold patches beside its face). */
  ear?: string
  /** The head (or the top of it) when it isn't the body's color: an emperor chick's black head over grey fluff, a
   *  tern's black cap, a hen's comb, a dragon's antlers. */
  cap?: string
  /** Unicorn (or pony) mane and tail, in order. */
  mane?: string[]
  /** A sculpted buffalo's horns and hair. A contrasting patch wraps around one eye and colors both ears. */
  calfCoat?: { horns: string; tuft: string; patch?: string }
  /** Hall kid 1's single eye patch by default. A blaze runs from the crown to the white muzzle. */
  puppyMarking?: 'patch' | 'plain' | 'blaze'
  /** A hen's wing and tail colors, from shoulder to flight feathers. Defaults to the body colors. */
  plumage?: [string, string, string]
  /** Unicorn mane length: short (Dad), to the shoulders, or long and flowing (Mom). */
  hair?: 'short' | 'medium' | 'long'
  outfit?: {
    kind: Outfit
    color: string
    shorts?: string
    /** A separate skirt with a contrasting band (Yai Nak's phaa sin or the village fox's flared skirt). */
    skirt?: { color: string; band: string }
    /** A collar of lace roses in this color, trim on the sleeves and hem and a pleated front (Joy's white blouse). */
    lace?: string
    /** Flowers printed all over, in these colors, with green leaves and an open camp collar (Bird's party shirt). */
    print?: string[]
  }
  /** The real person's hair on their animal (from the family's photos), so Kaylee knows who's who: long straight hair
   *  past the shoulders, parted in the middle, with lighter strands (Joy: hair.ts), or short thick hair that sticks up
   *  in spikes (Bird). */
  hairdo?: { style: 'long' | 'spiky'; color: string }
  /** A big smile showing the top teeth. It stretches when they talk. */
  smile?: 'teeth'
  /** A gecko with it is the whole gecko of gecko.ts (from the user's picture; the base for every new gecko: Tuk and
   *  Kae the fire dancers): a snouted head on a slim neck, a jaw that opens to talk, a pear body with a cream belly,
   *  clawed toes and a small curling tail. Its `light` is the jaw, throat and belly, `dark` the claws and body
   *  freckles, `ear` the bright specks on its face and crown (nowhere else). Without it, the old plain gecko.
   *  On a tortoise: the whole build of tortoise.ts (a wide low head on a neck, a tall ringed shell with a rim of edge
   *  plates, a plastron, flippers, pebbly scales), under the rig's own clothes; without it, the plain tortoise
   *  (Grandma Taeng).
   *  A buffalo with it uses the water buffalo calf (buffaloCalf.ts). Its outfit is separate.
   *  Monkeys default to the scooter rider in monkey.ts. China's golden snub-nosed monkeys set this to false.
   *  Pandas default to the wide-cheeked cub in panda.ts. Only Agong sets this to false. */
  sculpted?: boolean
  /** Cream fur across a fox's cheeks and chin. Set false to keep just the small cream muzzle. */
  foxMask?: boolean
  /** Paw color override. On bears, the front paws can differ from the hind feet. */
  paws?: string
  feet?: string
  /** A sculpted fox's ears short and low (the Arctic fox). */
  ears?: 'short'
  extras?: Extra[]
  /** Lashes on the eyes: the lid line's wing and two flicks at the outer corner. */
  lashes?: boolean
  /** Their eyes (eyes.ts, EyeProps): `{ color: '#3F7FD0', width: 1.1, tilt: 4 }`. Unset props
   *  are the standard eye's; each number is kept in EYE_RANGE. Try them in the character lab's Eyes section. */
  eye?: Partial<EyeProps>
  /** A big open happy mouth instead of a small smile. */
  open?: boolean
  /** Female foxes have oval blush (true) or Joy's round cheek puffs. Set false to hide blush on other species. */
  blush?: boolean | 'puff'
}

/** Joy's painted eyes and brows, shared with the village fox and the rest of the cubs. */
export const FOX_EYE = {
  style: 'painted', width: 0.95, height: 0.85, iris: 0.94, irisX: 0.2, tilt: 10, spacing: 0.85,
  brow: { style: 'bold', color: '#744532', gap: 1.6, angle: -7 },
} satisfies Look['eye']

/** What a pot of paint can change on the modelled Kaylee (Rig.paint; her wardrobe, places/thailand/characters/style.ts). */
export type PaintPart = 'dress' | 'hair' | 'fur'
export type PaintColor = 'pink' | 'lilac' | 'mint' | 'sky' | 'butter' | 'peach' | 'brown' | 'cream'

/** Keep the frame, coat and eye defaults on the same panda model. */
export function isPandaCub(look: Look): boolean {
  return look.species === 'panda' && look.sculpted !== false
}

/** The scooter rider's head, eyes and seated pose go together. */
export function isMacaque(look: Look): boolean {
  return look.species === 'monkey' && look.sculpted !== false
}
