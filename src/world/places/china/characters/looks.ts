// China's friends in 3D, on the chibi rig (engine3d/characters/animal.ts).
// Hou Hou, Ye Ye and Bao Bao share their puppet colors. The film and the lab use a baby dragon for Dou Dou.
// Shanghai and the 2D parade still use her original puppy puppet.
//
// A Look is the rig's part. What the rig has no shape for is added on top in code: Hou Hou (all of him,
// activities/wall/monkey/), Ye Ye's face (the sky-blue mask, the snub nose), his lantern and his beard
// (activities/wall/parts.ts, yeye.ts), and Bao Bao's bow (characters/friends.ts).
// Feng Feng, the wind, is a cloud the rig has no shape for at all (activities/wall/gust.ts).
import type { Look } from '../../../engine3d/characters/look'

/** Colors for the Great Wall cast. */
export const CHINA_COLORS = {
  // Hou Hou (puppets/HouHou.tsx).
  monkeyFur: '#FDA033',
  monkeyShade: '#EF8A22',
  monkeyCream: '#FFE8C4',
  monkeySky: '#A6D9F7',
  monkeySkyShade: '#8CC8EE',
  monkeyBrown: '#6B2E12',
  monkeyBlush: '#FF9FA0',
  // Ye Ye: the same monkey, old: paler, greyer gold, a paler face, a white beard and brows.
  oldFur: '#E8BC7C',
  oldShade: '#D5A564',
  oldCream: '#FFF2DE',
  oldSky: '#B4DAF0',
  oldSkyShade: '#9CCBE6',
  beard: '#FBF8F2',
  beardShade: '#E9E3EF',
  cane: '#9A6B45',
  // The lantern Ye Ye hands to Hou Hou (the same red and gold as the lanterns on the wall, activities/wall/lanterns.ts).
  lanternRed: '#FF4A4A',
  lanternGold: '#FFC93C',
  stick: '#B98652',
  // Bao Bao (puppets/BaoBao.tsx).
  pandaDark: '#45261A',
  pandaSoft: '#63392A',
  pandaCream: '#FDF1DC',
  pandaFluff: '#FFFAF0',
  pandaBow: '#FFA3B8',
  pandaBowDark: '#F27F9C',
  ink: '#2E2233',
} as const

/** The Great Wall cast keeps its own snub-nosed faces and original rig proportions. */
export const GOLDEN_MONKEY = { species: 'monkey', sculpted: false } as const

const C = CHINA_COLORS

export type ChinaFriend = 'houhou' | 'yeye' | 'baobao' | 'doudou'

export const CHINA_LOOKS: Record<ChinaFriend, Look> = {
  /** Hou Hou: a cheeky little golden monkey boy, cream hands, feet and tummy. houhou.ts gives him his sky-blue face, snub
   *  nose, small golden ruff and tuft, smooth running legs, a long whippy tail and Ye Ye's lantern. */
  houhou: { ...GOLDEN_MONKEY, height: 0.92, fur: C.monkeyFur, light: C.monkeyCream, dark: C.monkeyBrown, ear: C.monkeyCream, eye: { brow: { style: 'bold', color: C.monkeyBrown, gap: 1.65, angle: 3, length: 0.99, thickness: 1.22, arch: 0.31, inner: 0.64 } } },
  /** Ye Ye: Hou Hou's great-grandpa, the wall-keeper: the same monkey, old and pale gold, a cane in one hand (the rig's
   *  own, in his left), a little stooped. yeye.ts gives him his face, the long white beard, bushy brows and the lantern. */
  yeye: { ...GOLDEN_MONKEY, height: 1.0, chub: 1.06, fur: C.oldFur, light: C.oldCream, dark: C.monkeyBrown, ear: C.oldCream, extras: ['cane'], eye: { brow: { style: 'bushy', color: C.beard, thickness: 2.05, gap: 1.62, angle: -5, length: 1.31, arch: 0.36, peak: 0.42, hairs: 1, soft: 0.4 } } },
  /** Bao Bao: a round baby panda girl with a big happy open mouth and lashes; friends.ts ties her pink bow on. */
  baobao: { species: 'panda', height: 0.8, chub: 1.22, fur: C.pandaCream, light: C.pandaFluff, dark: C.pandaDark, ear: C.pandaSoft, lashes: true, open: true },
  /** Dou Dou, the baby dragon who brings the mooncakes. */
  doudou: { species: 'dragon', height: 0.8, chub: 1.1, fur: '#57B8AC', light: '#FFE1AE', dark: '#FF956A', ear: '#FF8876', cap: '#DDA371' },
}

/** The Great Wall tortoise in the character lab. */
export const WALL_TORTOISE: Look = { species: 'tortoise', sculpted: true, height: 0.55, chub: 1.18, fur: '#9CCB78', light: '#F6EDC6', dark: '#8E5A34', ear: '#DDA25E', lashes: true }

/** Their voices (cast.json). */
export const CHINA_VOICES: Record<ChinaFriend, string> = { houhou: 'houhou', yeye: 'yeye', baobao: 'baobao', doudou: 'doudou' }
