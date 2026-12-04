# Art

**2D art is drawn by hand, never generated** (the user, 2026-12-02: every level redrawn by hand, starting with Peru,
looked far better than the ChatGPT/Codex pictures it replaced). Scenes and props are SVG, drawn in
code or written by a script, in the flat travel-app look of `src/world/shelf/STYLE.md` (no outlines; a base, a shade
and a light tone; light from the top left), with the country's ink line on what she plays with and on the puppets.
Peru is the reference: read its code in `src/world/places/peru/` and the levels below before drawing a new one. The
game shelf's banners and icons have always been drawn this way (user feedback, 2026-10-30).

**Besides characters (next point), the only 2D pictures still generated are stickers and puzzle pictures** (the puzzle book's jigsaws, coloring pages'
line art), where one finished picture is the whole point. For those, follow `art/STYLE.md` (the style prompt, sprites on
pure white, the cut-out pipeline). A sticker for a friend who is a puppet is better as a still of the puppet (Peru,
Egypt and Italy do that), so generate one only when there is no puppet to take it from.

**A 2D puppet may still start from a generated reference picture** of the character, which the SVG puppet is drawn to
match (`docs/characters.md`), and a guest or critter may still be a flat sprite brought to life by `Buddy`. The
reference is never shown in the game. Whether it helps is open (issue #630, an A/B test of puppets drawn with and
without one); until that's settled, keep the step.

**3D is unchanged:** the world and the characters are built from code, and a modelled character starts from a
generated concept picture (`docs/3d-characters.md`).

## The levels drawn by hand so far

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
- **Italy's Olive Grove is drawn by hand too** (user feedback, 2026-12-02: do the same for the olives). Its two
  backdrops are drawn in code for the scene's picture box (`activities/olives/scenes.tsx`: the grove in Puglia with
  its red soil, trulli and dry stone wall, which also backs Spina's story, and the inside of the mill), in the shelf's look with no outlines.
  **The old olive tree is the one generated picture kept** (`assets/olive-tree.webp`; the user preferred it to a
  hand-drawn tree, 2026-12-02): leave it, and don't redraw it unasked. Its combing paths are `BRANCHES` in `tree.ts`.
  What she plays with keeps Italy's brown ink line (`props.tsx`: the rake, the mill's tub and millstone, the jug, the
  bowls, the bruschetta; `assets/tambourine.svg`, which the opera and the hub show too), like the olives, the basket
  and the net. Spina's sticker `assets/sticker-spina.svg` is a still of her puppet. Its little pictures (the suns on
  the bowls, the sparkles, the star on the stamp button) are drawn, not emoji. Apart from the tree, the olive grove
  has no generated picture left: keep it that way.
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
  picture left: keep it that way. Italy's map still uses generated pictures from before. When the map is next
  changed, redraw it by hand like Venice. Italy's coloring pages and puzzles stay generated.
- **Australia's Red Outback is drawn by hand too** (user feedback, 2026-12-02: do it like the Italy levels and make it
  look great). The outback is one scene drawn in code (`activities/outback/Scene.tsx`: the sky and sun, Uluru and the
  far ranges, the red earth, ghost gums, spinifex, termite mounds and paper daisies), in the shelf's look with no
  outlines, lit from the right like Pip; it also backs Pip's story. What she packs is drawn in Pip's own coordinates
  with her ink line (`puppets/PipWear.tsx`), so the picture in the tray is the thing Pip wears. The galah and the
  frill-necked lizard keep the ink line too (`activities/outback/critters.tsx`). Pip's and the kangaroo's stickers
  (`assets/sticker-pip.svg`, `sticker-kangaroo.svg`) are stills of the puppets. The outback has no generated picture
  and no emoji left: keep it that way.
- **Australia's Gum Tree Forest is drawn by hand too** (user feedback, 2026-12-02: redo it like Italy's levels). The
  forest is drawn in code for the screen it is on (`activities/ForestScene.tsx`), in the shelf's look with no
  outlines: the blue hills, the gum trees, the meadow, and the big trunk at the left edge whose branch (`GumBranch`)
  reaches in under Koko wherever she sits. It is drawn twice, by day and by night, and the lullaby fades the night
  picture in (moon, stars) instead of tinting the day one. What she plays with wears Koko's ink line
  (`activities/ForestArt.tsx`: the gum leaf, the pizza, the ice cream, the donut, the butterfly, the notes); none of
  it is emoji. Koko keeps her own face (the user turned down white ear fluff and a pale muzzle, 2026-12-02); her sticker
  `assets/sticker-koko.svg` is a still of the puppet. The forest has no generated picture left: keep it that way.
  Australia's remaining levels, its map, coloring pages and puzzles still use generated pictures.
- **Australia's Great Barrier Reef is drawn by hand too** (user feedback, 2026-12-02: do the reef like Italy's levels
  and remove the cheesy generated pictures). The sea, the sand and the two reefs with their corals are drawn in code
  in the shelf's look with no outlines (`activities/reef/Scene.tsx`), for the box they are in, from the same numbers
  the game places its friends with (`activities/reef/layout.ts`): the anemone is always under the clownfish and the
  cave always round the octopus. Everyone who lives there is a puppet in Australia's dark ink line, like Koko and Pip
  (`puppets/reef.tsx`: the clownfish, the starfish, the octopus, the crab, the puffer fish, the seashell). The
  bubbles and the "found" tick are drawn, not emoji. Shelly the sea turtle is the one generated picture left there
  (`assets/sea-turtle.webp`, also her sticker and her party guest): a puppet of her was tried and the user preferred
  the picture (2026-12-02), so ask before redrawing her. Australia's map, its puzzles and its coloring pages still use
  generated pictures, and so do the levels not named here.
- **Australia's Crocodile River is drawn by hand too** (user feedback, 2026-12-02: redraw it, then warm the sky and
  make Chompy's family cuter, after a picture the user gave). The billabong is one SVG picture in the shelf's look with
  no outlines (`assets/billabong.svg`), and the nest and the water Chompy swims in are drawn in code (`Croc.tsx`).
  Chompy and her hatchlings are one leaf-green family with cream bellies and jaws, big glossy eyes, rosy cheeks and
  pointed back scales (`puppets/Chompy.tsx`; the hatchling `assets/baby-croc.svg` and the egg `assets/croc-egg.svg`
  wear her ink line), so the babies in the nest are the same ones she carries to the water. Her sticker
  `assets/sticker-chompy.svg` is a still of the puppet. Crocodile River has no generated picture left: keep it that way.
- **Australia's hub is drawn by hand too** (user feedback, 2026-12-02: redraw the map and finish the country in this
  style). Pip's map is `assets/scene-australia-map.svg`, written by `scripts/australia-map.mjs` (with a `.webp` copy of the
  same drawing, which is what the hub shows: the SVG was drawn again for every frame the pins bobbed over it): the outline with
  Tasmania and the bigger islands, the tips of the neighbours, the Murray and the Darling and the salt lakes are the
  real ones (Natural Earth, through `scripts/lib/map-draw.mjs`, which Peru's map script shares), and the red centre
  with Uluru, the gum forests, the tropical north with its billabong, the reef, the Opera House's sails, the whale and
  the compass are drawn in that script in the shelf's look. The same run writes `mapLand.ts` (the pins' spots, which
  `meta.ts` reads, the regions' shapes for her taps, where the surprises happen), so change the script and run it again
  rather than editing either file. `AustraliaMap.tsx` answers a tap on a region with its fact and a small surprise.
  The pins are the friends' stickers in a white ring, gold with a drawn tick once stamped. The Opera House at sunset
  behind Pip's hello, the party panel and the party is drawn in code (`activities/party/Scene.tsx`), in a fixed box
  shown like `cover` from the bottom, so the party stands its guests on the promenade from that file's numbers.
  With the levels above, Australia's only generated pictures are Shelly, the puzzles and the coloring pages: keep it
  that way.
- **China's Bamboo Forest is drawn by hand too** (user feedback, 2026-12-03: do it like Australia's levels). The misty
  forest is one scene drawn in code (`activities/bamboo/Scene.tsx`: the pale sky and sun, the rounded peaks and far
  groves in the haze, the lake and its river, the meadow, the tall bamboo at both edges), in the shelf's look with no
  outlines; it also backs Bao Bao's story. What Bao Bao plays with keeps China's brown ink line
  (`activities/bamboo/props.tsx`: the leaf pile, the bamboo bundle, the arrow; the shoots are `Stalk.tsx`), and so do
  the frog and the butterfly (`critters.tsx`). Nothing in it is emoji. Bao Bao's sticker (`assets/baobao.webp`, also
  her picture in the Dumpling House) is still the generated one. The Bamboo Forest has no other generated picture
  left: keep it that way. China's other levels, its map, puzzles and coloring pages still use generated pictures.

## Every 2D scene

- **One camera per scene (this keeps going wrong, so check it every time).** Pick the camera before you draw
  anything, usually straight-on, eye-level side view (like a theater stage, things stand on a ground line). Every
  background, prop, puppet and SVG shown in that scene uses that same camera: no top-down plate, pizza or table in a
  side-view scene, no 3/4 building next to flat side-view props. Look at each piece on its background in a real
  screenshot and redraw any that disagree. A generated puzzle picture says its camera in its prompt ("straight-on
  eye-level side view, no top-down, no 3/4, no perspective tilt").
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

## Generated stickers and puzzle pictures

- Save to `art/source/world/<id>/<name>.png`, run `npm run art -- world`, then
  `node scripts/contact-sheet.mjs src/world/places/<id>/assets` and **look at** `/tmp/contact-sheet.png`.
  Regenerate anything that cut out badly.
- **White patches inside cutouts** (this keeps reaching PR review). The cutout only clears white that touches the
  picture's edge, so white the drawing encloses stays: between legs, inside a handle or ring, between railings. Run
  `node scripts/qa-art.mjs <place>` and open each sheet in `qa-output/art/`. Fix every hole (regenerate with the gap
  filled, name the image `*-hd` so big holes are cleared, or `node scripts/clear-white.mjs <sprite.webp> x,y`), and
  mark sprites whose white is real (eye whites, clouds) with `node scripts/qa-art.mjs --ok <sprite.webp> "eye whites"`.
- Never put text/letters/numbers inside generated images. Render them with HTML text instead (crisp and correct).
