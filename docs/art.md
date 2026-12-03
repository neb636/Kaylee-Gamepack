# Art

Follow `art/STYLE.md` exactly (style prompt, sprites on pure white, backgrounds named `scene*`/`cover*`/`bg*`).
Generate with Codex (the command is in `docs/building.md`, A country's folder). The game shelf is the exception: its banners and icons are SVG drawn by hand in the flat
travel-app look of `src/world/shelf/STYLE.md`, never generated (user feedback, 2026-10-30). In 3D, the world and the characters are built from code; generated pictures are for 2D
screens, stickers and character references.
- **The Poles' stickers are drawn by hand too** (user feedback, 2026-11-24: the generated ones looked cheesy): round SVG
  badges in the shelf's look, `src/world/places/poles/assets/sticker-*.svg`. They are the pictures on the globe's trail,
  the stamp screen and the passport. Check them with `node scripts/shelf-sheet.mjs icons <files>`.
- **Egypt's Nile is drawn by hand too** (user feedback, 2026-11-24: the generated felucca, lotus, hippo and palms looked
  tacky): its river layers, boat, flowers and water wheel are SVG in `src/world/places/egypt/activities/nile/`, the
  lotus is `egypt/Lotus.tsx`, and the hippo is a puppet (`puppets/Hippo.tsx`; her sticker `assets/hippo.svg` is a still
  of it). Scenery has soft flat tones and no outlines; what she plays with has the puppets' ink line.
  Miu and Jamal are redrawn in that same look (user feedback, 2026-11-24: next to the new Nile they looked dated): the
  hippo's 6-unit ink line (`inkStyle(INK, 6, 0.75)`), round shapes, a base, a shade and a cream tone, plain dark eyes
  with two highlights, no lashes, brows or fussy fur lines. Their stickers (`assets/miu.svg`, `assets/jamal.svg`) are
  stills of the puppets too. A new Egypt character follows them.
- **Egypt's Sphinx is drawn by hand too** (user feedback, 2026-11-24: the generated desert behind him looked tacky).
  The desert is drawn in code (`activities/SphinxDesert.tsx`: the Nile's sky, sun, clouds and palms, the pyramids and
  flat dunes with no outlines); the sand heap is painted in the same tones with one ink line along its top, and its
  foot is the ground's own color (`GROUND`) so it grows out of the desert. The Sphinx puppet has the hippo's 6-unit
  line, his sticker `assets/sphinx.svg` is a still of the puppet, and the old pot is `egypt/Pot.tsx`.
- **Peru's Machu Picchu level is drawn by hand as well** (user feedback, 2026-11-24: the generated pictures looked
  cheesy and the drawn llama looked bad). The view behind (`bg-machu-picchu*.svg`), the critters, the crops and Tika's
  sticker are SVG files in the shelf's look (no dark outlines; a base, a shade and a light tone); the walls, the
  terraces and the opening picture are drawn in code (`activities/terraces/Scene.tsx`, `Opening.tsx`); Tika and her
  friends are one puppet in four coats (`puppets/Tika.tsx`). New art for that level follows the same look.
- **Luna's Fluffy Day is drawn by hand too** (user feedback, 2026-11-24: the generated pictures looked tacky and
  lame next to the redrawn Peru levels). The meadow is drawn in code (`activities/fluffy/Meadow.tsx`: it also backs
  Peru's opening story and Luna's balloon page), the wall, the clouds and the satchel in `activities/fluffy/Scene.tsx`;
  the tools, the basket, the pond, the cactus and the things stuck in Luna's fleece are SVG files in the shelf's look.
  Luna, Paco and Abuela Killa (`puppets/Alpaca.tsx`) wear Tika's head, face and ears in their own colors, with flat
  woolly puffs and no ink outline; Luna's sticker `assets/sticker-luna.svg` is a still of the puppet.
- **Peru's penguin coast is drawn by hand too** (user feedback, 2026-11-24: the generated pictures looked tacky and
  the drawn characters needed to look better). The far shore, the cliff with its burrow and Lobo's rock are drawn in
  code from the level's own layout numbers (`activities/penguins/Coast.tsx`, which also has the opening picture); the
  boat, the tern, the kelp, the jellyfish, the crab and the pelican are in `activities/penguins/Critters.tsx`; Pepa,
  the divers, the chicks and Lobo are puppets in the same look (`puppets/Penguin.tsx`, `Chick.tsx`, `Lobo.tsx`), and
  Pepa's sticker `assets/sticker-pepa.svg` is a still of her puppet. What stands under the water is drawn in its own
  cool tones and the sea's tint goes over it; what should stay bright there (sea stars, the anemone) is drawn in
  front of the tint.
- **Peru's hub is drawn by hand too, so all of Peru is** (user feedback, 2026-11-24: do the map, the pins and
  whatever else was left). Luna's map is `assets/scene-peru-map.svg`, written by `scripts/peru-map.mjs`: the outline,
  the neighbours, the rivers and Lake Titicaca are the real ones (Natural Earth), and the three worlds, the peaks, the
  trees, the dunes, the whale and the compass are drawn in that script in the shelf's look. The same run writes
  `mapLand.ts` (the pins' spots, the worlds' shapes for her taps, where the surprises happen), so change the script
  and run it again rather than editing either file. The pins are round pictures in a white ring (the friends'
  stickers and `assets/pin-machu-picchu.svg`), gold with a drawn tick once stamped; the side card, the journal and
  the balloon (`BalloonPicture`, the home screen's balloon with nobody in it) have no ink outlines and no emoji.
  The globe's pin and the shelf's pictures show Luna and Tika in their puppets' colors. Peru has no generated
  picture left: keep it that way.
- **Italy's pizzeria is drawn by hand too** (user feedback, 2026-12-01: the generated pictures looked cheesy next to
  the hand-drawn levels). Its scenes are drawn in code for the screen they are on, in the shelf's look
  (`activities/pizzeria/scenes/`: the bay and Vesuvius in `Bay.tsx`, which also backs Italy's own story; the front
  room and its counter; the 1889 street; the oven; the worktop). What she plays with keeps Italy's brown ink line:
  the pizza (`pizza.tsx`), the toppings, the peel, the wheel and the mandolin (`assets/topping-*.svg`, `peel.svg`,
  `pizza-wheel.svg`, `mandolin.svg`), the ladle and the sauce bowls (`tools.tsx`). The guests are puppets, not flat
  pictures: Queen Margherita, Signora Bufala and Raffaele share one rig (`puppets/guest.tsx`), and Gino and Cesare
  are their own puppets from Venice and the Colosseum. Bruno's sticker `assets/sticker-bruno.svg` is a still of his
  puppet. The little pictures on its buttons and station bar are drawn (`icons.tsx`), not emoji. The pizzeria has no
  generated picture left: keep it that way.
- **Italy's Colosseum is drawn by hand too** (user feedback, 2026-12-01: redo it like the pizzeria). The stands, the
  sky, the pink marble wall and the tunnels under the floor are one scene drawn in code from the arena's own layout
  (`activities/colosseum/scenes/ArenaScene.tsx`), in the shelf's look, so the benches are always where the crowd
  sits; it also backs Cesare's story. What she plays with keeps Italy's brown ink line (the ropes, the doors and
  plaques, the lever, the shade, and the horn `assets/roman-horn.svg`). Every friend on the elevators is a puppet:
  Gino uses his Venice puppet and the tortoise has one of her own on the guests' rig (`puppets/Tortoise.tsx`).
  Cesare's sticker `assets/sticker-cesare.svg` is a still of his puppet. Its little pictures are drawn
  (`activities/colosseum/icons.tsx`), not emoji. The Colosseum has no generated picture left: keep it that way.
- **Italy's Snow on a Volcano (Etna) is drawn by hand too** (user feedback, 2026-12-01: redo it like the pizzeria and
  remove the cheesy generated pictures). The ground, the sea and the sun are drawn in code (`activities/etna/Scenery.tsx`,
  `Etna.tsx`), and the beach behind the granita stand in `Granita.tsx`. Everything standing on the trail is an SVG
  picture (`assets/etna-*.svg`, listed in `activities/etna/art.ts`): the far volcano, the clouds, the trees, the
  prickly pear, the lava rocks, the umbrella and the stand (two pictures, its back and its front, with the friends
  between them) in the shelf's look with no outlines; the fruit, the snow drifts, the crab and the gull keep Italy's
  brown ink line, like the cart and the scarf. Marina the seal and Pina the piglet are puppets on the guests' rig
  (`puppets/Marina.tsx`, `Pina.tsx`), and Nino's sticker `assets/sticker-nino.svg` is a still of his puppet. Etna has
  no generated picture left: keep it that way.
- **Italy's Trevi Fountain is drawn by hand too, and it is a new game** (user feedback, 2026-12-02: a redraw of the
  old level was still lame and looked bad, so it was rebuilt). Its four scenes are drawn in code for the screen they
  are on (`activities/trevi/scenes/`: the hill, the valley and Rome; `FountainScene.tsx`: the fountain, which also
  backs the level's story), in the shelf's look with no outlines, laid out from the same numbers the game uses
  (`geo.ts`), so the water always meets what is drawn. The sheep, the duck, the frogs and the coins keep Italy's brown
  ink line (`scenes/critters.tsx`); Cesare and Gino are their own puppets. Ripples and pops are transforms, never
  animated SVG sizes (WebKit logs an error for those). Trevi has no generated picture left: keep it that way.
- **Italy's Venice is drawn by hand too** (user feedback, 2026-12-02: replace the cheesy generated pictures like the
  other Italy levels). Its 34 pictures are SVG files written by `node scripts/venice-art.mjs`
  (`assets/venice-*.svg`, listed in `activities/venice/art.ts`): change the drawing in the script and run it again
  rather than editing a file. The eight houses are one drawing in eight coats, in the canal's own units, so each
  door is where the game thinks it is; the script prints the aspects and where each house's window friend pops up.
  The houses, the bridges, the far city, the clouds and the washing line are in the shelf's look with no outlines
  (the far city is drawn pale, so it needs no CSS filter); the boats, the posts, the passing boats, the ducks, the
  pigeons, the winged lion, the window friends and the lantern keep Italy's brown ink line. The walkway, its
  bollards and the water are drawn in code (`Scenery.tsx`, `Venice.tsx`). The friends waiting off screen show as
  their own puppets, and Gino's sticker `assets/sticker-gino.svg` is a still of his puppet. Venice has no generated
  picture left: keep it that way. Italy's olive grove still uses generated pictures, and so do the country's map,
  its coloring pages and its puzzles.
- **Australia's Red Outback is drawn by hand too** (user feedback, 2026-12-02: do it like the Italy levels and make it
  look great). The outback is one scene drawn in code (`activities/outback/Scene.tsx`: the sky and sun, Uluru and the
  far ranges, the red earth, ghost gums, spinifex, termite mounds and paper daisies), in the shelf's look with no
  outlines, lit from the right like Pip; it also backs Pip's story. What she packs is drawn in Pip's own coordinates
  with her ink line (`puppets/PipWear.tsx`), so the picture in the tray is the thing Pip wears. The galah and the
  frill-necked lizard keep the ink line too (`activities/outback/critters.tsx`). Pip's and the kangaroo's stickers
  (`assets/sticker-pip.svg`, `sticker-kangaroo.svg`) are stills of the puppets. The outback has no generated picture
  and no emoji left: keep it that way. Australia's other levels, its map, coloring pages and puzzles still use
  generated pictures.
- **Australia's Gum Tree Forest is drawn by hand too** (user feedback, 2026-12-02: redo it like Italy's levels). The
  forest is drawn in code for the screen it is on (`activities/ForestScene.tsx`), in the shelf's look with no
  outlines: the blue hills, the gum trees, the meadow, and the big trunk at the left edge whose branch (`GumBranch`)
  reaches in under Koko wherever she sits. It is drawn twice, by day and by night, and the lullaby fades the night
  picture in (moon, stars) instead of tinting the day one. What she plays with wears Koko's ink line
  (`activities/ForestArt.tsx`: the gum leaf, the pizza, the ice cream, the donut, the butterfly, the notes); none of
  it is emoji. Koko keeps her own face (the user turned down white ear fluff and a pale muzzle, 2026-12-02); her sticker
  `assets/sticker-koko.svg` is a still of the puppet. The forest has no generated picture left: keep it that way.
  Australia's other levels (apart from the outback) still use generated pictures.
- **No CSS `filter` over a scene that things move on.** The 1889 story's sepia page is a second copy of the drawing
  with the tint worked into its colours, which fades out when the colours come in (`scenes/sepia.tsx`). A `sepia()`
  filter on the drawn street cost about eight frames a second (4x CPU slowdown) as soon as the Queen moved in front.
- **Hand-drawn scenes must not be redrawn every frame** (the user noticed Peru got slower after its redraw,
  2026-11-29). A big SVG costs far more to draw than the picture it replaced, so keep moving things off it:
  the scaled stage box gets `willChange: 'transform'` (Peru's three stages do); anything that loops forever
  (a cloud, a bob, a sway, a pulse) gets `willChange: 'transform'` or `'opacity'` so it is its own layer; and a part
  that sways inside a picture (kelp stalks, tentacles, a flag) is its own small `<svg>` moved as a whole
  (`penguins/Critters.tsx`), never a `motion.g` inside a big drawing. Check before and after with
  Chrome's frame rate at 4x CPU slowdown.
- Save to `art/source/world/<id>/<name>.png`, run `npm run art -- world`, then
  `node scripts/contact-sheet.mjs src/world/places/<id>/assets` and **look at** `/tmp/contact-sheet.png`.
  Regenerate anything that cut out badly.
- **White patches inside cutouts** (this keeps reaching PR review). The cutout only clears white that touches the
  picture's edge, so white the drawing encloses stays: between legs, inside a handle or ring, between railings. Run
  `node scripts/qa-art.mjs <place>` and open each sheet in `qa-output/art/`. Fix every hole (regenerate with the gap
  filled, name the image `*-hd` so big holes are cleared, or `node scripts/clear-white.mjs <sprite.webp> x,y`), and
  mark sprites whose white is real (eye whites, clouds) with `node scripts/qa-art.mjs --ok <sprite.webp> "eye whites"`.
- Never put text/letters/numbers inside generated images. Render them with HTML text instead (crisp and correct).
- **One camera per scene (this keeps going wrong, so check it every time).** Pick the camera before you generate
  anything, usually straight-on, eye-level side view (like a theater stage, things stand on a ground line). Every
  background, prop, sprite, puppet and SVG shown in that scene uses that same camera: no top-down plate, pizza or table
  in a side-view scene, no 3/4 building next to flat side-view props. Write the camera into every image prompt
  ("straight-on eye-level side view, no top-down, no 3/4, no perspective tilt"), then look at each sprite composited on
  its background (`node scripts/contact-sheet.mjs` and a real screenshot) and regenerate any that disagree.
