# The games' pictures

The home screen (`src/world/home/Home.tsx`, tiles and rows in `src/world/catalog.ts`) is a white page with one bright card per game.
A card is **one color, softly lit and shaded, and the game's own friend cut out on it, taller than the card**, so a head,
a horn or a hat breaks out of the top. The cards are the only color on the page: no borders, no press lips, no scenery behind the friend.
(User feedback, 2026-12-22: the drawn scenes in white frames looked cheesy, photos of the games were tried and taken back,
and an app-store page of characters bursting out of flat cards was the reference.)

```
src/world/shelf/covers/<place>/<card>.webp   # card = the part after "<place>/" in the game's key
src/world/shelf/maps/<place>.webp            # a country's own map, for its wide tile in "Visit a country"
src/world/shelf/tones.ts                     # each card's highlight, main color and shade
src/world/shelf/icons/<place>/<card>.svg     # hand-drawn icons: Italy's map pins, HarborLand's hall and the
                                             # landmarks behind the 2D games' friends
```

**Depth comes from the page, not the file:** the home screen lights each friend from the top left (a thin bright edge,
shade toward the feet, two shadows behind; `.home-lit` and `.home-shade` in `world.css`), cut to the picture's own
transparent shape. Don't paint a rim or a drop shadow into a cover.

### A new game's card

1. **3D game:** pose its cast and one prop in `scripts/shelf-art/covers.ts` (`s.kaylee`, `s.who`, `s.toy`, `s.add`).
   **2D game:** its puppet in front of a piece of its icon, in `scripts/shelf-art/drawn.mjs`
   (the Great Barrier Reef is a scene of its own live puppets, `scripts/shelf-art/reef.tsx`).
   **A place or a thing** (the mall, the mushroom farm, the pizza box: the user's picks, 2026-12-23): an SVG drawn by
   hand in `scripts/shelf-art/stills/`, listed in `drawn.mjs`.
2. `npm run dev -- --port 5199`, then `node scripts/shelf-art.mjs <place>/<card>`; look at `qa-output/shelf/covers.jpg`,
   then at the home screen on a phone and an iPad.
3. Give it a color in `tones.ts`: one its friend stands out on, and not its neighbor's in the row.

**Some friends move now and then** (a blink, a wave, a tipped head, then still again; five cards so far, a trial the user
asked for, 2026-12-23): the cover shot again in layers, one per joint, by `node scripts/shelf-alive.mjs <place>/<card>`.
What moves on a card is in `scripts/shelf-art/alive.ts` (Koko's in `koko-alive.mjs`), what they do in
`src/world/home/moves.ts`, who takes a turn when in `Alive.tsx`. Small and slow, one card at a time. Reshooting one of
these covers with `shelf-art.mjs` means running `shelf-alive.mjs` for it too.

A **country** is a wide 3:2 tile of its own map (user's pick, 2026-12-22), shot from the game: `node scripts/map-shots.mjs
[place]`, again whenever its map changes. A new country gets a line in `MAPS` there and a color in `tones.ts`.

What makes a good one: **one or two characters and the one thing the game is about** (she can't read, so the picture has
to say which game it is), big faces with open eyes, nothing that looks like another game's card. Kaylee isn't on every
card: a row of the same face says nothing. A game without a picture shows its activity's emoji until it has one.

The rest of this page is the style of the hand-drawn icons. Check those with
`node scripts/shelf-sheet.mjs icons [files]` (a contact sheet in `qa-output/shelf/`).

## The look

Flat vector, like a modern travel app's illustrations: big simple rounded shapes, soft and friendly, cute rather than
realistic.

- **No outlines.** No dark contour around shapes. Form comes from **flat tones**: each material has a base, a shade
  and a light (table below). The shade is a clean shape on the side away from the light (the right face of a
  mountain, the lower half of a ball, the inside of a sail); the light is a small shape on the top-left edge.
- **Light from the top-left.** Shades fall right and down. Shades are cool (they lean lavender), never grey or black.
- **Gradients only on big areas**: the sky, water, hills, a tile's background, a glow. Two stops, gentle.
- **Depth by haze:** far layers are lighter, paler and more lavender; near layers are richer.
- **Faces** (animals and friends only): eyes are ink (`#2b2330`) ovals with a white catchlight up and right, pink
  blush ovals (`#ff8fb8`, opacity 0.55), a small smile. Strokes are allowed only for little line details like these:
  mouths, whiskers, steam, rain, birds, sparkle rays (round caps, 2-4 units wide, ink or white).
- **Never**: text, letters or numbers (also no logos or brand names); temples or Buddha images; real people; known
  characters from films, shows or brands; Sparkle (she is a live puppet, `src/sdk/puppet/Sparkle.tsx`).
- **SVG hygiene**: `xmlns`, `viewBox`, a `<title>`, `<defs>` first, layers as commented `<g>`s. No `<text>`, no
  `<script>`, no `<image>` or links to other files, no `filter` (blur and drop shadows are slow on the iPad: use a
  gradient or a soft ellipse instead), no CSS animation (each one repaints the whole picture). Coordinates rounded to
  0.5. Icons stay under about 8 KB.

### Palette: base / shade / light

| Material | base | shade | light |
|---|---|---|---|
| Pink | `#ff8fb8` | `#e7699c` | `#ffc4da` |
| Hot pink | `#ff4f9a` | `#d8367f` | `#ff8fc0` |
| Lavender | `#b9a6f5` | `#937ee0` | `#ddd2ff` |
| Grape | `#8b78e6` | `#6a57c7` | `#b3a5f2` |
| Sky blue | `#8ccfff` | `#5fb0ea` | `#c9e9ff` |
| Turquoise water | `#3fc1cf` | `#1f9cb3` | `#8fe3ea` |
| Mint | `#8fe3c8` | `#5cc6a6` | `#c7f3e4` |
| Leaf green | `#73cf86` | `#48a96c` | `#aee8b7` |
| Pine green | `#3e9e78` | `#2b7a5f` | `#69c19a` |
| Butter | `#fbea9a` | `#ecc95c` | `#fff6cc` |
| Gold | `#ffc83d` | `#eba123` | `#ffe189` |
| Orange | `#ff9c57` | `#e57a35` | `#ffc595` |
| Red | `#ff6b6b` | `#d9485e` | `#ffa3a3` |
| Peach | `#ffc2a8` | `#f09d80` | `#ffe2d4` |
| Sand | `#f5dba8` | `#e3bb7a` | `#fdeecc` |
| Red rock / terracotta | `#e9785a` | `#c65a45` | `#f6a283` |
| Fur / wood brown | `#c99266` | `#a46e4b` | `#e5b78f` |
| Dark brown | `#8a5b3d` | `#6b432e` | `#b17d56` |
| Stone (lavender grey) | `#bcb6d6` | `#9790ba` | `#dedaf0` |
| Cream | `#fff7f0` | `#efdccd` | `#ffffff` |
| White (fur, snow, clouds) | `#ffffff` | `#e4ddf6` | |

Ink `#2b2330` for eyes and noses. Cast and contact shadows: `#4b3a8c` at opacity 0.12-0.18. Mix in your own in-between
tones when a subject needs them (a sunset, a mossy rock), keeping them soft and slightly cool in the shade.

## Icons (one per game)

`viewBox="0 0 120 120"`, square, full bleed. The home screen rounds the corners (about 22%) and adds a white rim, so keep the
subject inside a circle of radius 50 around the centre and nothing important near the corners.

- **One hero subject** a five-year-old who can't read knows at 90 px: big (about 70% of the tile), centred a little
  low (around 60,64). At most one or two small helpers (a banana, a heart, a sparkle). When the place is the point
  (the boat ride, the bay), a simple mini scene works: a horizon, water, one rock, the subject big in front.
- **Background**: one of the tile tints (a two-stop gradient, top to bottom), a soft white glow behind the subject
  (radial gradient), and a soft contact shadow under it. Neighbouring games in a row use different tints.

  | Tint | top | bottom |
  |---|---|---|
  | pink | `#ffe1ee` | `#ffbcd8` |
  | lavender | `#ece6ff` | `#cdbfff` |
  | sky | `#e0f2ff` | `#b3dbff` |
  | mint | `#ddf7ee` | `#a9e8d2` |
  | butter | `#fff5d1` | `#ffe08f` |
  | peach | `#ffe9de` | `#ffc3a8` |

- **Detail**: readable at 90 px, lovely at 400 px. About 15-60 shapes; nothing thinner than 2 units.
- **A face sells it.** She picks by picture, like in Roblox: an animal or a friend looking at her, one action, big. A
  tool or a building only when the game has no face to show (issue #858).
- On a cover the bottom fifth sits under the name: nothing that matters down there.
- Two games must not look alike (the Italian pizzeria and the Thai pizza; the two penguin games; the two races).

Start from this template:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <title>The vet</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ddf7ee"/><stop offset="1" stop-color="#a9e8d2"/></linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.45" r="0.5"><stop offset="0" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="120" height="120" fill="url(#bg)"/>
  <circle cx="60" cy="56" r="50" fill="url(#glow)"/>
  <ellipse cx="60" cy="104" rx="32" ry="5.5" fill="#4b3a8c" opacity="0.14"/>
  <!-- the subject, back to front -->
</svg>
```
