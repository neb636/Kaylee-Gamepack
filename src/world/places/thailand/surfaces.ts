// What Thailand's colors are made of, for the scene polish (engine3d/surface.ts): a part built in one of these colors
// gets a little wood grain, straw or grass texture, in every scene, with no change to the scene itself. Place.tsx sets
// the table while Thailand is open.
//
// To polish another scene: add its wood, thatch and lawn colors here. Leave out a color that is also something else
// (the peach of a face, a plastic playground, a painted board): its parts would get the grain too. The maps' painted
// ground, the tiled floors and Koh Samet's land have their own materials and are not read from here.
import type { Kind, SurfaceTable } from '../../engine3d/surface'

const made = (kind: Kind, colors: string[]) => Object.fromEntries(colors.map((c) => [c, kind]))

export const THAILAND_SURFACES: SurfaceTable = {
  ...made('wood', [
    // Nan's rice farm and the café's deck: planks, posts, the hut, the bamboo fence, tree trunks
    '#C08A5B', '#CF9B6A', '#8C6248', '#B98A64', '#B9A26A', '#9C8752', '#C9B57A', '#E3C27E',
    // The mushroom farm and the salt village
    '#8E6A5C', '#6E5049', '#9C7666', '#84614F', '#967060', '#7E5D50', '#8F786A', '#7E685C', '#C49A72',
    '#A57C64', '#7E5A4C', '#9A7462', '#D9C27A', '#B59C55',
    // The Nan road's landmarks and the Cup
    '#A07A63', '#6E5649', '#86624F', '#7E5E4C', '#5A463C', '#9C6B4E', '#C98A55', '#9C653E', '#D8C77A', '#C9B865', '#E2D48C', '#8E7A3E',
    // The maps' piers, bridges and decks
    '#C99A6E', '#9C7250', '#B98A66',
    // The boat trip: the pier, the village on stilts, the boats, the elephant sanctuary
    '#D59A6E', '#8C6A55', '#B97E55', '#C9875C', '#A86E48', '#B07A4A', '#C99A66', '#7A5236', '#9A6B44', '#B98A5E',
    '#8C6A4C', '#B7865C', '#A97C54', '#B08463', '#D9B86A', '#CDA95C',
    // Koh Samet's deck, jetty and huts
    '#B07D52', '#A87449', '#8A5E3C', '#A97C50',
    // Agong's house: the rosewood furniture
    '#8A4529', '#5E2C1A', '#A85A36', '#4A2A1C', '#C98F62', '#8E5C45',
  ]),
  ...made('straw', [
    // Thatch and straw piles
    '#DDB874', '#C49A58', '#D3AB64', '#EFCB72', '#D9AE52', '#E8C987', '#E9C98F',
  ]),
  ...made('grass', [
    // The rice farm's banks, lips and lawn patches
    '#86CF78', '#7DC873', '#93D586', '#7CC470', '#8FD27F', '#80C977',
    // The salt village, the Cup's race ground, the runway's verge
    '#86BE86', '#6FAE7E', '#9ED9A6', '#A9E3B8',
  ]),
}
