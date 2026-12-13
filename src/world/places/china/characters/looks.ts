// China's friends in 3D, on the chibi rig (engine3d/characters/animal.ts), the same animals as their 2D puppets
// (puppets/): Hou Hou the golden snub-nosed monkey, his great-grandpa Ye Ye who keeps the Great Wall, Bao Bao the baby
// giant panda and Dou Dou the Pekingese puppy (the party at the Wall's summit). Pure data (no three.js), so the
// puppets, the Great Wall (activities/wall/), its films and the character lab (#/world/characters?country=china) read
// the same colors.
//
// A Look is the rig's part. What the rig has no shape for is added on top in code: Hou Hou's and Ye Ye's faces (the
// sky-blue mask, the snub nose, the golden cheek ruff), legs that really run, the lantern, Ye Ye's beard
// (activities/wall/houhou.ts, yeye.ts), and the girls' bows and Dou Dou's gold frog buttons (characters/friends.ts).
// Feng Feng, the wind, is a cloud the rig has no shape for at all (activities/wall/gust.ts).
import type { Look } from '../../../engine3d/characters/look'

/** The colors the 3D looks and the 2D puppets share, so a friend is the same animal in both. */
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
  // Dou Dou (puppets/DouDou.tsx).
  pupFur: '#F3B676',
  pupShade: '#E39A58',
  pupCream: '#FCE3C8',
  pupNose: '#4A2E26',
  vest: '#D9473F',
  gold: '#F4C04A',
  pupBow: '#FF9CC0',
  ink: '#2E2233',
} as const

const C = CHINA_COLORS

export type ChinaFriend = 'houhou' | 'yeye' | 'baobao' | 'doudou'

export const CHINA_LOOKS: Record<ChinaFriend, Look> = {
  /** Hou Hou: a cheeky little golden monkey boy, cream hands, feet and tummy. houhou.ts gives him his sky-blue face, snub
   *  nose, small golden ruff and tuft, smooth running legs, a long whippy tail and Ye Ye's lantern. */
  houhou: { species: 'monkey', height: 0.92, fur: C.monkeyFur, light: C.monkeyCream, dark: C.monkeyBrown, ear: C.monkeyCream, eye: { brow: { style: 'bold', color: C.monkeyBrown, gap: 1.65, angle: 3, length: 0.99, thickness: 1.22, arch: 0.31, inner: 0.64 } } },
  /** Ye Ye: Hou Hou's great-grandpa, the wall-keeper: the same monkey, old and pale gold, a cane in one hand (the rig's
   *  own, in his left), a little stooped. yeye.ts gives him his face, the long white beard, bushy brows and the lantern. */
  yeye: { species: 'monkey', height: 1.0, chub: 1.06, fur: C.oldFur, light: C.oldCream, dark: C.monkeyBrown, ear: C.oldCream, extras: ['cane'], eye: { brow: { style: 'bushy', color: C.beard, thickness: 2.05, gap: 1.62, angle: -5, length: 1.31, arch: 0.36, peak: 0.42, hairs: 1, soft: 0.4 } } },
  /** Bao Bao: a round baby panda girl with a big happy open mouth and lashes; friends.ts ties her pink bow on. */
  baobao: { species: 'panda', height: 0.8, chub: 1.22, fur: C.pandaCream, light: C.pandaFluff, dark: C.pandaDark, ear: C.pandaSoft, lashes: true, open: true },
  /** Dou Dou: a fluffy golden Pekingese girl in her red vest, long floppy ears a shade darker, a big happy open mouth;
   *  friends.ts adds the vest's gold frog buttons and the pink bow on her ear. */
  doudou: { species: 'puppy', height: 0.8, chub: 1.12, fur: C.pupFur, light: C.pupCream, dark: C.pupNose, ear: C.pupShade, outfit: { kind: 'tee', color: C.vest }, lashes: true, open: true },
}

/** The tortoise in Ye Ye's memory (the Great Wall's story film): a little green tortoise who'd need a year to walk the
 *  whole wall. Pure data, so the film (activities/wall/story.ts) and the character lab build the same one. The sculpted build
 *  (tortoise.ts, 2026-12-13, from the user's picture), with its own eyes: big, wide apart, orange-amber, a light lid over
 *  the top and three short lashes, no brows (the species' eyes were tuned on the old round head). The numbers are the
 *  user's, tuned in the lab (2026-12-13, `?eye=` link on wall-tortoise). */
export const WALL_TORTOISE: Look = { species: 'tortoise', sculpted: true, height: 0.55, chub: 1.18, fur: '#9CCB78', light: '#F6EDC6', dark: '#8E5A34', ear: '#DDA25E', lashes: true, eye: { style: 'round', color: '#D9781E', width: 1.05, height: 0.885, iris: 0.9, irisX: 0, pupil: 0.67, irisY: -0.16, hood: 0.1, cheek: 0.08, tilt: 9, spacing: 0.91, y: 0.03, lashCount: 3, lashLength: 0.7, lidLine: 0.5, rim: 0.1, shine: 0.55, lidShow: 0.15, brow: null } }

/** Their voices (cast.json). */
export const CHINA_VOICES: Record<ChinaFriend, string> = { houhou: 'houhou', yeye: 'yeye', baobao: 'baobao', doudou: 'doudou' }
