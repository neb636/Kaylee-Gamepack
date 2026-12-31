// Everything the home screen shows (home/Home.tsx, through cards.ts), as one tree to edit by hand: the countries, what's
// in them, their tiles and the rows. `kind` says what a thing is for her, never that it has a link: nearly every step of a game has one.
// `tags` say what it's about, as many as fit. LISTS, at the bottom, are the rows: each picks things by tag, by kind or by
// where they are, so one game can be in several rows, and a new game joins its rows by its tags alone.

import type { WORLD_LINES } from './lines'
import { GAME_IDS as TABLE_GAMES } from './places/thailand/activities/hub/board-games/list.ts'
import { PAGES as COVE_PAGES } from './places/thailand/activities/hub/cove/list.ts'

export type Kind =
  /** A whole country: opens its map. */
  | 'country'
  /** Somewhere to go inside a country, with things to do there. */
  | 'place'
  /** Something to win, beat, find or solve. */
  | 'game'
  /** Something to make, cook, care for or dress up. Nobody wins. */
  | 'activity'
  /** She steers or leads something along a way: a boat, a bike, a narwhal, a donkey cart. */
  | 'ride'
  /** One long tale, told in order. One tile, never split up. */
  | 'story'
  /** Outside the countries: puzzles, coloring, videos, the passport. */
  | 'extra'

export type Tag =
  // What she does
  /** Clothes, hair, colors, hats. */
  | 'dressup'
  /** Playgrounds, toys, board games. */
  | 'playtime'
  /** Build, draw, decorate: something is there at the end. */
  | 'making'
  /** Feed, wash, heal or tuck in someone who needs her. */
  | 'care'
  /** Plant it, grow it, pick it. */
  | 'growing'
  /** Speed. */
  | 'fast'
  /** Against somebody. */
  | 'race'
  /** Explore somewhere, or follow a tale. */
  | 'adventure'
  // What's in it
  | 'food'
  | 'water'
  | 'snow'
  /** Stars, lanterns, the dark. */
  | 'night'

/** A picture, from this folder. The same spelling as the keys of cards.ts's `import.meta.glob`, so it looks one up as is. */
export type TilePath = `./shelf/${string}.webp`

export interface CatalogItem {
  id: string
  name: string
  kind: Kind
  /** What it's about, for LISTS. None: it's in no row by tag. */
  tags?: readonly Tag[]
  /** Where it opens, after `#/world/`. */
  link: string
  /** Other sections of its activity that are this same thing, for her plays. (A link with a `?` counts
   *  only that part of its own section, which is shared with things that aren't it: kit/sections.ts `part`.) */
  sections?: readonly string[]
  /** Its key: its spoken name (WORLD_LINES.shelf.games), its color (shelf/tones.ts) and her plays (home/plays.ts) go by it. */
  card?: string
  /** Relative chance in the home feed, e.g. 2 for an extra favorite. Defaults to 1. */
  weight?: number
  /** The square tile in a row. */
  tile?: TilePath
  /** The big tile at the top; it can have a square one too. Only things with one go up there, except the first spot: that
   *  can be whatever she played last, with its square picture if it has no big one. */
  featureTile?: TilePath
  /** A country's wide tile: its own map, 3:2. */
  countryTile?: TilePath
  /** `works`: not finished. None: ready to play. */
  status?: 'works'
  note?: string
  children?: readonly CatalogItem[]
}

export const CATALOG = {
  countries: [
    {
      id: 'thailand', name: 'Thailand', kind: 'country', link: 'thailand', countryTile: './shelf/maps/thailand.webp',
      children: [
        { id: 'pink-shell-cove', name: 'My beach house', kind: 'place', tags: ['playtime', 'care', 'making', 'adventure', 'water'], link: 'thailand/hub/cove', sections: COVE_PAGES.slice(1), card: 'thailand/cove', tile: './shelf/covers/thailand/cove.webp', featureTile: './shelf/covers/thailand/cove.webp', note: 'Pink Shell Cove is a pretend neighborhood. Free play, all one card.' },
        {
          id: 'bangkok', name: 'Bangkok', kind: 'place', link: 'thailand/hub/bangkok', card: 'thailand/bangkok', tile: './shelf/covers/thailand/bangkok.webp',
          children: [
            {
              id: 'agongs-house', name: "Agong's house", kind: 'place', tags: ['playtime'], link: 'thailand/hub/street', sections: ['arrive', 'downstairs', 'family', 'upstairs'], card: 'thailand/street', tile: './shelf/covers/thailand/street.webp',
              children: [
                { id: 'wardrobe', name: 'Wardrobe', kind: 'activity', tags: ['dressup'], link: 'thailand/hub/wardrobe', card: 'thailand/wardrobe', tile: './shelf/covers/thailand/wardrobe.webp', featureTile: './shelf/covers/thailand/wardrobe.webp' },
                { id: 'board-games', name: 'Board games', kind: 'game', tags: ['playtime'], link: 'thailand/hub/table', sections: ['colors', ...TABLE_GAMES], card: 'thailand/boardgames', tile: './shelf/covers/thailand/boardgames.webp', featureTile: './shelf/covers/thailand/boardgames.webp', note: 'One tile: she picks the game and a cousin at the table.' },
              ],
            },
            {
              id: 'mall', name: 'Mall', kind: 'place', link: 'thailand/mall-trip/arrive', card: 'thailand/mall', tile: './shelf/covers/thailand/mall.webp',
              children: [
                {
                  id: 'harborland', name: 'HarborLand', kind: 'place', tags: ['playtime'], link: 'thailand/mall-trip/hall', card: 'thailand/hall', tile: './shelf/covers/thailand/hall.webp',
                  children: [
                    { id: 'vet', name: 'Vet', kind: 'activity', tags: ['care'], link: 'thailand/mall-trip/vet', card: 'thailand/vet', tile: './shelf/covers/thailand/vet.webp', featureTile: './shelf/covers/thailand/vet.webp' },
                    { id: 'barber', name: 'Barber', kind: 'activity', tags: ['dressup'], link: 'thailand/mall-trip/barber', card: 'thailand/barber', tile: './shelf/covers/thailand/barber.webp', featureTile: './shelf/covers/thailand/barber.webp' },
                    { id: 'cafe', name: 'Cafe', kind: 'activity', tags: ['food'], link: 'thailand/mall-trip/cafe', card: 'thailand/cafe', tile: './shelf/covers/thailand/cafe.webp' },
                    { id: 'giant-blocks', name: 'Giant blocks', kind: 'activity', tags: ['making', 'playtime'], link: 'thailand/mall-trip/blocks', card: 'thailand/blocks', tile: './shelf/covers/thailand/blocks.webp' },
                    { id: 'big-frame', name: 'Big frame', kind: 'activity', tags: ['playtime'], link: 'thailand/mall-trip/frame', card: 'thailand/frame', tile: './shelf/covers/thailand/frame.webp' },
                    { id: 'racing-slide', name: 'Racing slide', kind: 'game', tags: ['fast', 'race', 'playtime'], link: 'thailand/mall-trip/race', card: 'thailand/race', tile: './shelf/covers/thailand/race.webp' },
                    { id: 'climbing-wall', name: 'Climbing wall', kind: 'game', tags: ['playtime', 'race'], link: 'thailand/mall-trip/mountain', card: 'thailand/mountain', tile: './shelf/covers/thailand/mountain.webp' },
                    { id: 'muay-thai', name: 'Muay Thai', kind: 'game', tags: ['playtime'], link: 'thailand/mall-trip/boxing', card: 'thailand/boxing', tile: './shelf/covers/thailand/boxing.webp' },
                    { id: 'sky-pod', name: 'Sky pod', kind: 'game', tags: ['playtime'], link: 'thailand/mall-trip/skypod', card: 'thailand/skypod', tile: './shelf/covers/thailand/skypod.webp' },
                  ],
                },
                { id: 'pizza', name: 'The Pizza Company', kind: 'activity', tags: ['food'], link: 'thailand/mall-trip/menu', sections: ['share'], card: 'thailand/pizza', tile: './shelf/covers/thailand/pizza.webp' },
              ],
            },
          ],
        },
        {
          id: 'krabi', name: 'Krabi', kind: 'place', link: 'thailand/boat-trip/map', card: 'thailand/krabi', tile: './shelf/covers/thailand/krabi.webp',
          children: [
            {
              id: 'baan-chang', name: 'Baan Chang', kind: 'place', link: 'thailand/boat-trip/chang', sections: ['sign', 'boardwalk'], card: 'thailand/chang', tile: './shelf/covers/thailand/chang.webp',
              children: [
                { id: 'feed-elephants', name: 'Feed the elephants', kind: 'activity', tags: ['care'], link: 'thailand/boat-trip/feed', sections: ['favorites', 'lamyai', 'splash'], card: 'thailand/feed', tile: './shelf/covers/thailand/feed.webp' },
                { id: 'elephant-cafe', name: 'Elephant cafe', kind: 'activity', tags: ['food'], link: 'thailand/boat-trip/drinks', card: 'thailand/drinks', tile: './shelf/covers/thailand/drinks.webp', note: 'Short: one drink.' },
              ],
            },
            { id: 'pier', name: 'The pier', kind: 'place', link: 'thailand/boat-trip/pier', card: 'thailand/pier', tile: './shelf/covers/thailand/pier.webp' },
            { id: 'boat-trip', name: 'Boat trip', kind: 'ride', tags: ['adventure', 'water'], link: 'thailand/boat-trip/bay', sections: ['village', 'cave', 'hong', 'nail', 'sunset'], card: 'thailand/bay', tile: './shelf/covers/thailand/bay.webp', note: 'The whole bay: the floating village, the cave, the lagoon, Nail Island.' },
            { id: 'boat-race', name: 'Boat race', kind: 'game', tags: ['fast', 'race', 'water'], link: 'thailand/boat-trip/race', sections: ['podium'], card: 'thailand/boatrace', tile: './shelf/covers/thailand/boatrace.webp' },
            {
              id: 'khaothong-hill', name: 'Khaothong Hill', kind: 'place', link: 'thailand/boat-trip/truck', sections: ['summit'], card: 'thailand/truck', tile: './shelf/covers/thailand/truck.webp', note: 'From the parking lot: the truck up, the walk to the restaurant, then the painting.',
              children: [
                { id: 'paint-sunset', name: 'Paint the sunset', kind: 'activity', tags: ['making'], link: 'thailand/boat-trip/hill', sections: ['juices', 'clouds', 'stars'], card: 'thailand/hill', tile: './shelf/covers/thailand/hill.webp' },
              ],
            },
          ],
        },
        {
          id: 'nan', name: 'Nan', kind: 'place', link: 'thailand/nan-trip/map', card: 'thailand/nan', tile: './shelf/covers/thailand/nan.webp',
          children: [
            { id: 'mushroom-farm', name: 'Mushroom farm', kind: 'activity', tags: ['food', 'growing'], link: 'thailand/nan-trip/mushrooms', card: 'thailand/mushrooms', tile: './shelf/covers/thailand/mushrooms.webp' },
            { id: 'rice-farm', name: 'Rice farm', kind: 'activity', tags: ['food', 'growing'], link: 'thailand/nan-trip/rice', card: 'thailand/rice', tile: './shelf/covers/thailand/rice.webp' },
            { id: 'salt-wells', name: 'Salt wells', kind: 'activity', tags: ['food'], link: 'thailand/nan-trip/salt', card: 'thailand/salt', tile: './shelf/covers/thailand/salt.webp' },
            { id: 'number-3-road', name: 'The number 3 road', kind: 'ride', tags: ['fast'], link: 'thailand/nan-trip/drive?road=three&to=lookout', sections: ['drive?road=three', 'three'], card: 'thailand/three', tile: './shelf/covers/thailand/three.webp' },
            { id: 'mountain-cup', name: 'Nan Mountain Cup', kind: 'game', tags: ['fast', 'race'], link: 'thailand/nan-trip/cup', sections: ['race', 'podium', 'cup-win'], card: 'thailand/cup', tile: './shelf/covers/thailand/cup.webp' },
          ],
        },
        { id: 'sea-house', name: 'The Sea House', kind: 'activity', tags: ['making', 'playtime', 'water'], link: 'thailand/sea-house', card: 'thailand/sea-house', tile: './shelf/covers/thailand/sea-house.webp', featureTile: './shelf/covers/thailand/sea-house.webp', note: 'Fix it, have the party, then live there. One tile, and no pin on the Thailand map.' },
        { id: 'koh-samet', name: 'Koh Samet', kind: 'story', tags: ['adventure', 'water'], link: 'thailand/samet-trip', card: 'thailand/island', tile: './shelf/covers/thailand/island.webp', featureTile: './shelf/covers/thailand/island.webp', note: 'The Lost Fireflies: one tile, never split up.' },
      ],
    },
    {
      id: 'canada', name: 'Canada', kind: 'country', link: 'canada', countryTile: './shelf/maps/canada.webp',
      children: [
        { id: 'snowman', name: 'Carnival Snowballs', kind: 'activity', tags: ['dressup', 'making', 'snow'], link: 'canada/snowman', card: 'canada/snowman', tile: './shelf/covers/canada/snowman.webp', featureTile: './shelf/covers/canada/snowman.webp' },
        { id: 'bath', name: "Misty's Bubble Bath", kind: 'activity', tags: ['dressup', 'care'], link: 'canada/bath', card: 'canada/bath', tile: './shelf/covers/canada/bath.webp', featureTile: './shelf/covers/canada/bath.webp' },
        { id: 'whales', name: 'Whale Peek-a-Boo', kind: 'activity', tags: ['adventure', 'water'], link: 'canada/whales', card: 'canada/whales', tile: './shelf/covers/canada/whales.webp' },
        { id: 'campfire', name: 'Campfire Night', kind: 'game', tags: ['adventure', 'night', 'food'], link: 'canada/campfire', card: 'canada/campfire', tile: './shelf/covers/canada/campfire.webp', featureTile: './shelf/covers/canada/campfire.webp' },
        { id: 'bike', name: 'Mountain Bike', kind: 'ride', tags: ['fast'], link: 'canada/bike', card: 'canada/bike', tile: './shelf/covers/canada/bike.webp' },
        { id: 'canoe', name: 'Red Canoe', kind: 'ride', tags: ['adventure', 'water'], link: 'canada/canoe', card: 'canada/canoe', tile: './shelf/covers/canada/canoe.webp' },
      ],
    },
    {
      id: 'poles', name: 'The Poles', kind: 'country', link: 'poles', countryTile: './shelf/maps/poles.webp',
      children: [
        { id: 'coats', name: 'Snow Coats', kind: 'activity', tags: ['dressup', 'snow'], link: 'poles/coats', card: 'poles/coats', tile: './shelf/covers/poles/coats.webp' },
        { id: 'floe', name: 'Ice Floe Hop', kind: 'game', tags: ['adventure', 'snow'], link: 'poles/floe', card: 'poles/floe', tile: './shelf/covers/poles/floe.webp' },
        { id: 'narwhal', name: 'Narwhal Ride', kind: 'ride', tags: ['adventure', 'water', 'snow'], link: 'poles/narwhal', card: 'poles/narwhal', tile: './shelf/covers/poles/narwhal.webp' },
        { id: 'slide', name: 'Penguin Slide', kind: 'ride', tags: ['fast', 'snow'], link: 'poles/slide', card: 'poles/slide', tile: './shelf/covers/poles/slide.webp' },
        { id: 'night', name: 'The Longest Night', kind: 'story', tags: ['adventure', 'night', 'snow'], link: 'poles/night', card: 'poles/night', tile: './shelf/covers/poles/night.webp', note: "The end of the Poles' story, so a tile gives it away." },
        { id: 'emperor-huddle', name: 'Emperor Huddle', kind: 'game', tags: ['care', 'snow'], link: 'poles/huddle', card: 'poles/huddle', tile: './shelf/covers/poles/huddle.webp', status: 'works', note: 'The old last chapter, taken off the trail.' },
      ],
    },
    {
      id: 'china', name: 'China', kind: 'country', link: 'china', countryTile: './shelf/maps/china.webp',
      children: [
        { id: 'dumplings', name: 'Dumpling House', kind: 'activity', tags: ['food'], link: 'china/dumplings', card: 'china/dumplings', tile: './shelf/covers/china/dumplings.webp', featureTile: './shelf/covers/china/dumplings.webp' },
        { id: 'hotpot', name: 'Hotpot Night', kind: 'activity', tags: ['food', 'night'], link: 'china/hotpot', card: 'china/hotpot', tile: './shelf/covers/china/hotpot.webp' },
        { id: 'ice', name: 'The Ice Castle', kind: 'activity', tags: ['making', 'snow', 'night'], link: 'china/ice', card: 'china/ice', tile: './shelf/covers/china/ice.webp' },
        { id: 'bamboo', name: 'Bamboo Forest', kind: 'activity', tags: ['care', 'growing'], link: 'china/bamboo', card: 'china/bamboo', tile: './shelf/covers/china/bamboo.webp', featureTile: './shelf/covers/china/bamboo.webp' },
        { id: 'wall', name: 'The Great Wall', kind: 'game', tags: ['fast', 'adventure', 'night'], link: 'china/wall', card: 'china/wall', tile: './shelf/covers/china/wall.webp' },
      ],
    },
    {
      id: 'italy', name: 'Italy', kind: 'country', link: 'italy', countryTile: './shelf/maps/italy.webp',
      children: [
        { id: 'pizzeria', name: 'Pizzeria in Naples', kind: 'activity', tags: ['food', 'making'], link: 'italy/pizzeria', card: 'italy/pizzeria', tile: './shelf/covers/italy/pizzeria.webp', featureTile: './shelf/covers/italy/pizzeria.webp' },
        { id: 'olives', name: 'Olive Grove', kind: 'activity', tags: ['food', 'growing'], link: 'italy/olives', card: 'italy/olives', tile: './shelf/covers/italy/olives.webp' },
        { id: 'colosseum', name: 'The Colosseum', kind: 'activity', tags: ['adventure'], link: 'italy/colosseum', card: 'italy/colosseum', tile: './shelf/covers/italy/colosseum.webp' },
        { id: 'trevi', name: 'Trevi Fountain', kind: 'game', tags: ['adventure', 'water'], link: 'italy/trevi', card: 'italy/trevi', tile: './shelf/covers/italy/trevi.webp' },
        { id: 'venice', name: 'Venice', kind: 'ride', tags: ['adventure', 'water'], link: 'italy/venice', card: 'italy/venice', tile: './shelf/covers/italy/venice.webp' },
        { id: 'etna', name: 'Snow on a Volcano', kind: 'ride', tags: ['fast', 'snow', 'food'], link: 'italy/etna', card: 'italy/etna', tile: './shelf/covers/italy/etna.webp' },
      ],
    },
    {
      id: 'egypt', name: 'Egypt', kind: 'country', link: 'egypt', countryTile: './shelf/maps/egypt.webp',
      children: [
        { id: 'pyramid', name: 'Pyramid Builders', kind: 'activity', tags: ['making'], link: 'egypt/pyramid', card: 'egypt/pyramid', tile: './shelf/covers/egypt/pyramid.webp' },
        { id: 'sphinx', name: 'Wake the Sphinx', kind: 'activity', tags: ['adventure'], link: 'egypt/sphinx', card: 'egypt/sphinx', tile: './shelf/covers/egypt/sphinx.webp' },
        { id: 'scribe', name: 'Write Like a Pharaoh', kind: 'activity', tags: ['making'], link: 'egypt/scribe', card: 'egypt/scribe', tile: './shelf/covers/egypt/scribe.webp' },
        { id: 'market', name: "Miu's Market", kind: 'activity', tags: ['food'], link: 'egypt/market', card: 'egypt/market', tile: './shelf/covers/egypt/market.webp' },
        { id: 'passage', name: 'Secret Passage', kind: 'game', tags: ['adventure'], link: 'egypt/passage', card: 'egypt/passage', tile: './shelf/covers/egypt/passage.webp' },
        { id: 'nile', name: 'Sail the Nile', kind: 'ride', tags: ['adventure', 'water'], link: 'egypt/nile', card: 'egypt/nile', tile: './shelf/covers/egypt/nile.webp' },
      ],
    },
    {
      id: 'australia', name: 'Australia', kind: 'country', link: 'australia', countryTile: './shelf/maps/australia.webp',
      children: [
        { id: 'outback', name: 'Red Outback', kind: 'activity', tags: ['dressup'], link: 'australia/outback', card: 'australia/outback', tile: './shelf/covers/australia/outback.webp' },
        { id: 'forest', name: 'Gum Tree Forest', kind: 'activity', tags: ['care'], link: 'australia/forest', card: 'australia/forest', tile: './shelf/covers/australia/forest.webp', featureTile: './shelf/covers/australia/forest.webp' },
        { id: 'croc', name: 'Crocodile River', kind: 'activity', tags: ['care', 'water'], link: 'australia/croc', card: 'australia/croc', tile: './shelf/covers/australia/croc.webp' },
        { id: 'stars', name: 'Starry Night', kind: 'activity', tags: ['adventure', 'night'], link: 'australia/stars', card: 'australia/stars', tile: './shelf/covers/australia/stars.webp' },
        { id: 'postcard', name: 'Beach Postcard', kind: 'activity', tags: ['making'], link: 'australia/postcard', card: 'australia/postcard', tile: './shelf/covers/australia/postcard.webp' },
        { id: 'reef', name: 'Great Barrier Reef', kind: 'game', tags: ['adventure', 'water'], link: 'australia/reef', card: 'australia/reef', tile: './shelf/covers/australia/reef.webp' },
      ],
    },
    {
      id: 'peru', name: 'Peru', kind: 'country', link: 'peru', countryTile: './shelf/maps/peru.webp',
      children: [
        { id: 'alpaca', name: "Luna's Fluffy Day", kind: 'activity', tags: ['dressup', 'care'], link: 'peru/alpaca', card: 'peru/alpaca', tile: './shelf/covers/peru/alpaca.webp', featureTile: './shelf/covers/peru/alpaca.webp' },
        { id: 'machu-picchu', name: "Tika's Mountain Terraces", kind: 'activity', tags: ['making', 'growing'], link: 'peru/machu-picchu', card: 'peru/machu-picchu', tile: './shelf/covers/peru/machu-picchu.webp' },
        { id: 'penguins', name: "Pepa's Penguin Cliff", kind: 'game', tags: ['water', 'care'], link: 'peru/penguins', card: 'peru/penguins', tile: './shelf/covers/peru/penguins.webp' },
        { id: 'river', name: 'Swim with Rosa', kind: 'game', tags: ['fast', 'water'], link: 'peru/river', card: 'peru/river', tile: './shelf/covers/peru/river.webp' },
      ],
    },
  ],
  extras: [
    { id: 'santa-ride', name: "Santa's Sleigh Ride", kind: 'ride', tags: ['dressup', 'fast', 'snow', 'night', 'adventure'], link: 'christmas/ride', card: 'christmas/ride', tile: './shelf/covers/christmas/ride.webp', featureTile: './shelf/covers/christmas/ride.webp', note: 'Christmas Eve. Leads the covers all December (home/picks.ts).' },
    { id: 'puzzles', name: 'Puzzles', kind: 'extra', tags: ['playtime'], link: 'puzzles', card: 'extras/puzzles', tile: './shelf/covers/extras/puzzles.webp' },
    { id: 'coloring', name: 'Coloring book', kind: 'extra', tags: ['making'], link: 'coloring', card: 'extras/coloring', tile: './shelf/covers/extras/coloring.webp' },
    { id: 'theater', name: "Sparkle's Theater", kind: 'extra', link: 'theater', card: 'extras/theater', tile: './shelf/covers/extras/theater.webp', note: 'Real videos; needs the internet.' },
    { id: 'passport', name: 'Passport', kind: 'extra', link: 'passport', card: 'extras/passport', tile: './shelf/covers/extras/passport.webp' },
  ],
} as const satisfies { countries: readonly CatalogItem[]; extras: readonly CatalogItem[] }

type IdIn<T> = T extends { id: infer I extends string } ? I | (T extends { children: readonly (infer C)[] } ? IdIn<C> : never) : never
/** Every id in the catalog, so a typo in a list is a type error. */
export type CatalogId = IdIn<(typeof CATALOG)['countries'][number] | (typeof CATALOG)['extras'][number]>

export type KindId = keyof typeof WORLD_LINES.shelf.kinds
/** The home screen makes `again` and `places` itself. */
export type RowId = Exclude<KindId, 'again' | 'places'>

/** A row of tiles. What it asks for must all be true (any one of its `tags`, any one of its `kinds`, inside `in`). */
export interface CatalogList {
  /** Its spoken title (WORLD_LINES.shelf.kinds) and its icon (home/KindIcon.tsx) go by it. */
  id: RowId
  title: string
  tags?: readonly Tag[]
  kinds?: readonly Kind[]
  /** Only things inside this country or place. */
  in?: CatalogId
  /** Playable map pins only. An airport that ends the trip isn't a game. */
  pins?: readonly CatalogId[]
  /** These lead the row, in this order; the rest follow in catalog order. */
  first?: readonly CatalogId[]
}

/** Starting order before the home feed mixes the rows. */
export const LISTS: readonly CatalogList[] = [
  { id: 'dressup', title: 'Dress up', tags: ['dressup'], first: ['wardrobe', 'santa-ride', 'barber', 'bath', 'alpaca'] },
  { id: 'play', title: 'Playtime', tags: ['playtime'], first: ['agongs-house', 'sea-house', 'board-games', 'harborland', 'big-frame'] },
  { id: 'yummy', title: 'Yummy things', tags: ['food'], first: ['pizzeria', 'cafe', 'dumplings', 'elephant-cafe'] },
  { id: 'zoom', title: 'Go fast', tags: ['fast'], first: ['racing-slide', 'santa-ride', 'slide', 'bike', 'boat-race'] },
  { id: 'make', title: 'Make something', tags: ['making'], first: ['sea-house', 'ice', 'giant-blocks', 'pyramid', 'postcard'] },
  { id: 'explore', title: 'Adventures', tags: ['adventure'], first: ['koh-samet', 'campfire', 'boat-trip', 'night'] },
  { id: 'care', title: 'Take care of them', tags: ['care'], first: ['vet', 'bath', 'forest'] },
  { id: 'krabi', title: 'Krabi', in: 'krabi', pins: ['baan-chang', 'pier', 'khaothong-hill'] },
  { id: 'nan', title: 'Nan', in: 'nan', pins: ['mushroom-farm', 'rice-farm', 'salt-wells', 'number-3-road', 'mountain-cup'] },
  { id: 'bangkok', title: 'Bangkok', in: 'bangkok', pins: ['agongs-house', 'mall'] },
  { id: 'harborland', title: 'HarborLand', kinds: ['game', 'activity'], in: 'harborland' },
]

/** The things in a list, in order. Only what's finished and has a square tile to show. */
export function itemsIn(list: CatalogList): CatalogItem[] {
  const found: CatalogItem[] = []
  const walk = (item: CatalogItem, inside: boolean) => {
    const fits = inside && (!list.pins || list.pins.some((id) => id === item.id)) && (!list.tags || list.tags.some((t) => item.tags?.includes(t))) && (!list.kinds || list.kinds.includes(item.kind))
    if (fits && item.tile && !item.status) found.push(item)
    for (const child of item.children ?? []) walk(child, inside || item.id === list.in)
  }
  for (const item of [...CATALOG.countries, ...CATALOG.extras]) walk(item, !list.in)
  const lead = (list.first ?? []).map((id) => found.find((i) => i.id === id)).filter((i) => !!i)
  return [...lead, ...found.filter((i) => !lead.includes(i))]
}
