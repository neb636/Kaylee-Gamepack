# Characters that feel alive

Friends act out what happens and talk in their own voices; never just slide or bob a flat picture around.

## Sparkle

`src/sdk/puppet/Sparkle.tsx` is the one Sparkle. Use `SparklePuppet` and its awaitable actions (`wave`, `cheer`,
`hop`, `nod`, `think`, `dance`, `wiggle`); the square `Mascot` adapter is for the shell, passport and trophy
(`#/world/puppets/mascot`). Never copy her SVG or use an old pose image as a live character.

- Keep her pink body, cream muzzle, striped horn, large dark eyes and pink/lavender hair.
- Ears rotate at pivots inside the skull; mane, crown, horn, forelock and ears belong to the head transform; hair
  springs are clamped so overlaps stay hidden. Mane and tail are continuous silhouettes, not stacks of wedges.
- Mouth clip ids are unique per instance, so several Sparkles can talk at once.
- Changing her: `npm run build`, `npm run preview -- --port 4185 --strictPort`, then
  `node scripts/qa-sparkle.mjs --export-reference` (screens at every size, filmstrips of every action, and it
  refreshes the reference PNGs in `art/source/mascot/` and `src/assets/mascot/`). `tests/sparkle.spec.ts` runs in CI.

## 2D: puppets

A puppet is layered SVG whose parts (ears, eyes, mouth, arms, tail) are separate `<g>` groups that `usePuppet` moves
every frame:
- **Idle life** comes free: breathing, blinks, eyes that follow her finger (`f.look`), a mouth that opens with the
  character's voice (`f.mouth`).
- **Actions** (`ref.current.play('hop')`, awaitable): anticipation, squash and stretch, follow-through (ears and tails
  on `spring()`s), settle.
- **Reactions to her hands:** `reach` + `f.near` opens a mouth as she drags food close; a tap gets a giggle.

Draw it in SVG in the country's look (`docs/art.md`), matching a reference picture if there is one. Then screenshot it
next to the reference, fix what looks worse, and filmstrip each action. Puppets to learn the rig from (how parts,
springs and actions are built, not how good a puppet has to be): `Sparkle.tsx`, Australia's `puppets/` (Pip, Koko),
Peru's `puppets/`. A new puppet should look better than these beside them: anatomy, silhouette, expression. Try them at `#/world/puppets`. A sticker of a puppet friend is a still of the
puppet. For a critter, `<Buddy img voice>` brings a flat sprite to life (breathing, jumps, a bounce with its voice).

## 3D: the chibi rig

`engine3d/characters/animal.ts` builds the chibi rig from any `Look` (body, head, arms, tail on their own pivots), and
`characters/face.ts` blinks, looks at her and opens the mouth with the voice. Every 3D country uses it. Ease into each
pose (lean, settle); never jump between poses in one frame.

- **Standard bodies** use the village fox's tapered coat, continuous arms and hip-pivoted legs in
  `roundCoat.ts`. The head and tail stay with the species. The buffalo and moose use Fisher's split hooves,
  elephants have pale toenails, and the other paws keep their coat colours. Use `bellyPatch` or `coatRadius`
  for markings, and `roundClothes` for separate tops and sleeves. The penguins and Arctic tern keep their
  own gait and use `seaBird.ts` for the breast, wings and webbed feet. When a scene supplies its own legs
  (Maple's pedals, Hou Hou's run), hide the standing pair at the hip pivots.
- Thailand's family are described in `places/thailand/characters/looks.ts`. **Kaylee, Mom and Dad are modelled** vinyl toys
  split into the same rig (`docs/3d-models.md`); the rest are code-built, some with sculpted heads (`fox.ts`,
  `buffalo.ts`, `hair.ts`). The pelican and the hornbill are whole builds of their own (`pelican.ts`, `hornbill.ts`,
  2026-12-13, from the user's pictures): body, wings, tail and clothes cut to fit, so the generic outfit code skips
  them (a hornbill wears a fitted top in `outfit.color`; the pelican a polo and shorts), and their bills open on the
  rig's `beak` hinge when they talk, resting a little open on a look with `open: true`. A gecko with `sculpted`
  (`gecko.ts`, 2026-12-13, from the user's picture) is a whole build too: a bare body colored from the look, a jaw on
  the same hinge, and any `outfit` cut to fit it. Its body is slim (the user's note: fire show performers are
  skinny, not round). **It is the base for every new gecko** (2026-12-14): set
  `sculpted: true`, give it colors (`ear` is the specks, which are on the face and crown only) and dress it. Tuk
  (blue, orange specks) and Kae (mint, pink specks) are both it; the two green drivers (the scooter and the
  speedboat) are still the plain one. **It talks with its whole self** (`talking.ts`, 2026-12-14, after the user called
  a jaw that only swung "unanimated and primitive"): the jaw opens on a spring into a hollow mouth (pink deepening
  to the throat, a tongue on its own pivot) and changes shape with the sound (`speechTone`: wide on "ee", narrow and
  forward on "oo"); the head tips back and nods on syllables, the brows and eyes lift, the hands take a new gesture
  each phrase, the body leans and the tail swishes. It turns groups of its own round the rig's pivots, so it adds to
  a scene's pose and never fights it; `rig.speech.calm` (0..1) keeps it small for a sad line. Its clothes are cloth,
  not paint: the tee hangs straight from the shoulders to an open hem (up over the tail at the back), sleeves and
  shorts are open tubes with the limb inside (`hemmed`). Robots skip audio, so to film a mouth set
  `window.__kayleeMouth = (voice) => [level, tone]` (`sdk/speech.ts`).
  A tortoise look with `sculpted: true` is built whole in `tortoise.ts`. The Great Wall's tortoise and Grandma
  Taeng both use the sculpted rig. It has a bare body that wears
  the rig's own outfits with the shell outside them, colored by the look (`fur`, `light`, `dark`, `ear`), with its own
  `eye` props on the look.
- **Hens** use the bare rig in `hen.ts`. Set `species: 'hen'` and choose `fur` (down), `light` (neck feathers),
  `dark` (bill), `ear` (feet) and optionally `cap` (comb) and `plumage` (three wing and tail colors). The bill
  moves with speech and rests in a smile with `open: true`. An optional `outfit.color` adds a separate sleeveless
  top called `hen-top`. Pa Kai (`nan-trip/salt/story.ts`) wears no top and sets her own eyes and brows.
- **Black, brown and sun bears** use the taxi driver's shape by default (`species: 'bear'`, `bear.ts`).
  This includes Misty, a cream-white black bear. Polar bears and pandas have their own models.
  Choose `fur` for the coat and forelock, `light` for the muzzle, `dark` for the nose and paws and
  `ear` for the inner ears. Override `paws` and `feet` for different front and hind paw colors.
  The bear has high brows and a closed smile unless you set `open: true`.
  Its `cap` is cut to its skull (the kit's `cap`), with the ears out through the sides and the bill over the brows.
  Leave out `outfit` for the bare bear. Compare `#/world/characters/taxi-driver-base` with
  `#/world/characters/taxi-driver` to see the same rig with its shirt, sleeves and shorts.
- **All foxes** use Village kid 2's rounded head and small cream muzzle, with Joy's painted eyes and brows.
  Set `species: 'fox'`, height and coat colors. Only Joy sets `foxMask: false` to keep orange fur across
  her cheeks and chin. She keeps her open smile (`smile: 'teeth'`), lashes, long hair and round pink cheeks
  (`blush: 'puff'`). Other female foxes use `blush: true` for small ovals. Gan wears a cap and Ken wears round glasses.
  The Arctic fox has `ears: 'short'` and matching `paws`.
- **Every buffalo outside the family** is the long-muzzled water buffalo calf (`buffaloCalf.ts`). Only Uncle Bird and
  BB keep the original head (`buffalo.ts`). For a new one, spread `CALVES.slate` (Fisher, HarborLand's Staff 1),
  `CALVES.pied` (white with a brown eye patch and ears: Village kid 1, the mushroom farmer) or `CALVES.cream`
  (warm ivory with dark horns: Lung Kwai) from Thailand's `characters/looks.ts` into a look. Set `height`, optionally
  `chub`, `open: true` for the wide grin, and the outfit. For another coat, `calfCoat` sets the horns,
  tuft and optional patch separately from the hooves (`dark`). The shirt and sleeves are separate meshes.
  The tee, shirt, polo, blouse, `apron`, `cap` and `sunhat` are fitted to it, and its forelock tucks away under a hat.
  Omit `outfit` to see the whole coat, as in `#/world/characters/fisher-base`. The bay adds the hat.
- **A buffalo on all fours** (Nan's farm, road, cup and map) is `buildWaterBuffalo` in
  `thailand/characters/waterBuffalo.ts`: an animal's head on
  purpose. **Only characters who stand on two legs get a person's face** (whites, brows, blush, a smile; the user,
  2026-12-21). Pass a lower `detail` when it stands far off.
- **The tiger cub** (`tiger.ts`) is Moon, the Pizza Company server and HarborLand's racer in yellow.
  Spread `TIGER` from Thailand's `characters/looks.ts` into a look and set its height. The bare coat has
  a cream bib, striped limbs and a curled tail. The shirt, cap and dress fit over it. The shared eyes use
  `ROUND_EYE.tiger` and the brows take the stripe color from `dark`.
- **Dou Dou is a baby dragon in 3D** (`dragon.ts`). Set `species: 'dragon'` and choose the skin (`fur`),
  chin and belly (`light`), crest and tail fins (`dark`), antlers (`cap`) and ear webs (`ear`). Rows of scales
  follow the head, body and limbs. The little smile opens with her voice, below the curled whiskers.
  At the Great Wall she carries the mooncakes in both paws. The 2D Shanghai and parade puppet stays a puppy.
- **Every 3D puppy** uses Hall kid 1's floppy ears, rounded cheeks, paws and curled tail
  (`puppy.ts`). Set `species: 'puppy'` or spread a coat from Thailand's `characters/looks.ts`
  and add a height, for example `{ ...PUPPIES.cream, height: 1 }`. Add clothes and accessories per character.
  - `PUPPIES.patch` is Hall kid 1. The default patch over one eye matches the ears.
  - `PUPPIES.cream` gives Tofu and the barber's customer peach ears and a plain cream face.
  - `PUPPIES.blaze` gives the vet patient and the Nan spectator a tan coat and white blaze, with Hall kid 1's brown eyes.
  - `puppyMarking` controls the face paint only. The three coats share the same rig and grin.
- **Scooter rider 1 is the default 3D monkey** (`monkey.ts`). Set `species: 'monkey'` and choose a height,
  `fur` for the coat, `light` for the heart-shaped face, belly and paws, `ear` for the cupped ears and `dark` for
  the nostrils and smile. Add an `outfit` or use the bare coat and curled tail. Use `open: true` for a grin.
  The road, climbing wall, Railay map and Koh Samet use `seatedMacaque` in `thailand/characters/macaque.ts`.
  The bay macaque keeps its own seated model in `boat-trip/bay/critters.ts`, including in the boat race.
  Spread `GOLDEN_MONKEY` for China’s golden snub-nosed monkeys to keep their original proportions.
- **Curly is the default 3D panda** (`panda.ts`). Set `species: 'panda'` on a look for the
  wide cheeks, brown eyes, cupped ears, shoulder band and paws on hip pivots. Use `fur` for the coat, `light` for
  the muzzle, belly and tail, `dark` for the patches and limbs, and `ear` for the inner ears. Leave out `outfit` to
  see the bare cub. Curly’s tee and the Nan spectator’s buttoned shirt use a separate top with sleeves on the arm pivots.
  Only Agong sets `sculpted: false` to keep the original panda head on the standard body.
- **Every pony uses the vet’s foal** in `pony.ts`. Set `species: 'pony'`, height and colors (`fur` for the coat,
  `light` for the blaze and bib, `dark` for hooves, `ear` and `mane`). The legs pivot at the hips. Omit `outfit` for
  the bare foal. Tops and sleeves are separate meshes, and the mane tucks under hats. Set `open: true` for a grin
  that moves with the voice. The clinic fits its mud, ear targets, cheek glow and bow in `vet/patient.ts`.
- **The otter is a whole build too** (`otter.ts`, 2026-12-13, from the user's reference otter): a round head on a
  thick neck with a cream mask and fine white whiskers, a pear body with a cream chest and tummy, arms ending in mitten paws, bare
  feet and a sweeping tail. Ollie shares this build with a short swimming tail. The base coat uses the
  Look's (`fur`, `light` the mask and tummy, `dark` the nose, `paws` the mittens and feet, `ear`). Its tee, polo,
  blouse, shirt, dress and shorts are cut to it there (a `print` shirt has no flowers yet), and so are its `cap`, its sun
  hats (`sunhat`, `spare-hat`: worn low and tipped back, the brows and ears showing), its `round-glasses`, the combed
  hair of a `bun`, and `outfit.skirt` (a phaa sin with a hem band, otter only). Its mouth is always the closed smile
  (`open` is ignored), its wave goes out clear of the
  cheeks (`Rig.wave`), and `otterRide(rig, k, t)` lifts the tail and reaches the paws forward on a jet ski.
  In an outfit its neck and sleeves are ball joints on their own pivots (`ballNeck`, `otterArm`), so no head tilt or
  raised arm opens the top.
- **A new animal that is a whole build of its own is a kit** (`characters/kit.ts`, 2026-12-17). Write its pieces in
  one file (`frame`, `body`, `arm`, `leg`, `head`, and what is special about it: fitted clothes, the slope of its
  muzzle, how its mouth moves with the voice, a wave clear of wide cheeks), export them as a `SpeciesKit` at the
  bottom and add one line to `kitFor` in `characters/kits.ts`. Don't add a species flag to `buildAnimal`: it asks the
  kit for each piece. The tiger, dragon, panda cub, puppy, buffalo calf, pony and hen are kits; `kits.ts` is also the
  one place that says what `sculpted` picks. The older whole builds (otter, pelican, hornbill, gecko, tortoise) are
  still wired into `buildAnimal` by hand: leave them unless one of them needs work.
- **Changed anything in `engine3d/characters/`? Prove nobody moved**: `node scripts/qa-rig-snapshot.mjs
  --write=before.json` on the code as it was, `--compare=before.json` after. It builds everyone in the lab plus each
  kind of animal in every outfit, hat and mouth (about 3,200), and lists who differs and where. `--only=tiger` is
  quick. The modelled Kaylee, Mom and Dad aren't covered (they are GLBs).
- **The character lab** `#/world/characters/<id>` (`thailand/lab/`) holds every 3D character from every country.
  **Cast** is a wall of portraits (the studio shoots them, `lab/portraits.ts`): search, the country chips, and
  **Filters** by scene, species, who they are (family, friends, crowd, wildlife), how they're made (rig, model,
  toy), voice and what they wear, grouped by scene, species or A–Z. Any one option in a group matches, and every
  group has to match; it is all in the link (`?country=thailand&species=fox,panda&voice=talks`). **Line up** stands
  several side by side. The controls are five tabs: **Move** (actions in slow motion, poses, footwork, turntable),
  **Face** (the nine expressions), **Look** (outfits, variations, eyes, Dad's colors), **Voice** (every line they
  say) and **Studio** (backdrop, camera, light). On a phone or an upright iPad the tabs are a sheet under the stage
  (`labs/ui/layout.tsx`): drag its grip up or down. Drag turns them, two fingers zoom and move, shift-drag moves.
  A new Look goes in `lab/catalog.ts` with its `species`; a hand-built toy (an elephant, a goose, a snowman) gets a
  wrapper in `lab/toys.ts`; a new thing to filter by is one entry in `lab/facets.ts`. Inside DimSum
  (+ → Characters), Export is Save and Attach, Ask agent sends who's on stage with a picture, Contact sheet runs
  `qa.art-pass`, eyes and light have "Ask agent to save", and a changed Kaylee, Mom or Dad GLB loads again beside the
  one before (`lab/models.ts`).
- **New characters should look better than the ones already in the lab**, not match them: put a new one in a lineup
  with the best of the existing cast and fix what looks weaker. Polish within the look (`docs/3d.md`: toon bands):
  silhouette, proportions, shapes, where the bands fall, color.
- **Walking.** In the character lab open
  `#/world/characters/kaylee?pace=walk&yaw=58&look=sneakers&slow=1`. Switch between Still, Walk and Run,
  then wave or try a face while moving. The lab uses the game's `stride(rig, dt, speed, options)` in
  `engine3d/characters/gait.ts`. Pass actual horizontal distance per second. Pass zero at rest and when
  carried, seated or sliding. `turn` banks the body, `arms: 0` keeps hands free for a prop, and `jump`
  tucks the legs through an arc. The game owns the path and root. Use `rig.gait?.contact` once after the
  update for footprints or sounds (−1 left, +1 right, zero between steps).
  For a new merged animal wrap each leg's pieces in `const finish = beginLeg(side, main, plain)` and
  `finish()`, including claws, socks and cuffs. Call `bindLegs(torso, main, plain)` after `solidMix`.
  The knee bends in the existing mesh. Check the sole from the side at contact, toe-off and full lift.
- **Expressions.** Open `#/world/characters/patient-puppy?expression=worried&shot=face&zoom=1.35`
  on the **Face** tab, adjust strength, play the sequence or download the labelled sheet. A story cue such as
  `member.life.express('curious', 0.7, x, y)` holds until the next one. Release with `express('neutral')`.
  For a gesture, call `life.gesture('wink', strength)` just on the frames of that gesture, before the usual
  update. A story cue takes priority. Look at moving objects with `life.watch(x, y)` each frame, from
  −1 to 1 (right and up when facing us). The eyes lead the head, brows and mouth. Speech keeps playing
  through the expression. See `expressions.ts`, `mouth.ts` and the `expressions` skill.
- **Living faces (Koh Samet's try-out).** `engine3d/characters/living/` replaces the nine held expressions with acting:
  27 feelings, each a short performance (a gasp that turns into a laugh, a yawn, a sob with tears), on springs so one
  runs into the next. The skin itself moves (cheeks bunch, brows wrinkle, ears droop), lips are drawn fresh each frame,
  and everyone breathes, listens, looks at whoever is talking and catches their feeling.
  - Turn it on for a scene: `new Bag(ACTING)`, before anyone is built, and pass the bag to `new FaceLife(rig, voice, bag)`.
    A bag without directions keeps today's faces; `node scripts/qa-rig-snapshot.mjs --compare` shows nobody else moved.
  - `ACTING` is the place's stage directions (`samet-trip/acting.ts`): per spoken line, what the speaker feels and how the
    others react, with the second each change starts: `[line, { me: ['surprise', 0.7, 'laugh'], kaylee: [0.4, 'joy'] }]`.
    A new line needs an entry, or it is said with an everyday face.
  - Without a line: `life.feel('proud')` plays one, `life.join('yum')` only if nothing directed is playing,
    `life.keep('focus')` every frame she's busy. `express` and `gesture` still work and map to the nearest feeling.
  - The feelings are in `emotions.ts`; where a kind of animal's cheeks, corners and ears are is in `plans.ts` (a new
    species gets a computed plan: look at it in the lab, then write its own). Hear and see them on the lab's **Face** tab:
    `#/world/characters/fire-dancer-1?feeling=relief&shot=face`.
- **Mouths: a scene never touches `rig.mouth`, `rig.talk` or `rig.beak`.** There are five kinds of mouth (a talking
  mouth, an open grin, a beak, the animated lips, the gecko's whole self) and `FaceLife` knows which one a character
  has. Before the character's update, each frame it holds: `life.mouth(open)` opens it by hand, 0..1, in place of the
  voice (a song with no speech level, a snore, a tongue out, or 0 to keep it shut while someone else uses their
  voice); `life.shape(width, height)` squashes the resting mouth (a pucker, a wide "bleh") and lets go by itself, and
  goes with a `gesture`, which is what a mouth drawn by the animated lips shows; `life.speaking` reads how open the
  voice has it (a beard that wags). A hand-built toy with its own mouth mesh (the snowman, the crab) still moves its own.
- **Blinking.** `FaceLife` runs the blink clock. On a separate pair from `toyEyes`, keep a `Blink` per
  face and call `setLids(eyes, blink.update(dt))`. `aperture(eyes)` reads the current opening for a glint
  or a squint. Leave the eye group's scale alone. The eyelids and lash line travel over the curved
  surface in `lids.ts`. Tiny ink eyes use `InkLids` to close on a curve.
- **Eyes and brows: use `engine3d/characters/eyes.ts` for every new character.** Never build eyes or brows per
  character. Set them on the look: `eye: { style, color, width, height, iris, irisX, pupil, irisY, hood, cheek, tilt, spacing, y, lashes, brow }` (`EyeProps` in
  `look.ts`, `eye: {}` inherits the species default). The styles are `vinyl` (only Mom's: traced off the eyes baked on her first model; soft brown
  pupil, one shine toward the nose, thin brown lid and lashes), `doll` (only Kaylee's: a tall dark iris under a heavy lid, three short lashes), `painted` (the standard, iris toward
  the nose, white as an outer crescent, heavy lid line) and `round` (a storybook animal's, from the user's reference
  pictures: a big iris tucked under a heavy lid line, white round its sides and a little below, never above it (white
  all round read bug-eyed), a glossy ball lit from one side for both eyes, with the lid's shadow, a glowing iris, a big
  shine and a glint (at 80% white), sunk in a soft socket; `pupil`, `hood` (the lid down: calm, sleepy) and `cheek` (the lower
  lid pushed up: a smile in the eyes) are for it, and so are the levers added on 2026-12-13 for the user's pictures:
  `lidLine` (the lid line near black and heavier), `rim` (that line all the way round), `shine` (small: one crisp dot,
  no glint), `lidShow` (the hooded part drawn as a lid in the face's color), `lashCount` and `lashLength` (a fan of
  finer lashes), and `patch` (a panda's eye patch, bigger or smaller than its eye); all default to the old look). Round eyes start from their animal's `ROUND_EYE` (`eyes.ts`), so `eye: { style: 'round' }` is enough;
  a panda's patches and a monkey's mask grow round them. `y` moves both eyes up or down the face a little (patches,
  glasses and brows follow). Brows: `brow: { style, color, gap, slide, angle, length, thickness, arch, peak, inner, outer, soft, hairs }`.
  The style is a starting shape (`BROW_STYLE` in `eyes.ts`): `soft` (a thin arc), `line` (long and fine, a few hairs),
  `bold` (thick, pointed both ends), `swoop` (a round inner end sweeping out to a point), `comma` (a short thick dash),
  `dot` (a tiny round dash), `straight`, `bushy`. Then bend it: `arch` and `peak` (how high the curve is and where),
  `inner` and `outer` (each end from a point to a round end), `soft` (a feathered edge) and `hairs` (frayed, furry);
  set only what differs from the style. Leave `brow` unset to inherit the species brows, or set it to `null` for none.
  Every number is clamped to `EYE_RANGE` / `BROW_RANGE`. Each species has a starting style and brows in `EYE_FOR`,
  with the shape in `ROUND_EYE` or `SPECIES_EYE`. A new rig character gets them automatically. When a lab tweak
  suits every member of that species, move it there.
  - For a new hand-built head, put its starting props in `pairs` in `engine3d/characters/toyEyes.ts`. Call `toyEyes`
    after adding the head's solids and before attaching moving parts. It returns the group to blink. Pass the lab's
    eye overrides through the real builder. The lab's Face camera uses the eye positions even on a long-necked bird.
    See `docs/3d-models.md` for the three unicorns. **These keep their own simple ink eyes** (the user's
    pick, 2026-12-12): the bay's stickers except the macaque, Jip, Nari, the seals, skuas and humpback of Penguin Slide, and Canada's
    deer, bison, beluga and orca. Don't move them to `toyEyes`.
  - **Buffalo default to Uncle Bird's eyes, or BB's on a look with `lashes`** (2026-12-12, the user's pick): painted,
    with `BUFFALO_EYE` and `BUFFALO_LASH_EYE` in `eyes.ts`. The three calf coats set their own round eyes.
  - **Every bear (and polar bear) has the bears' eyes, with no `eye` of its own** (tuned on Moon; 2026-12-13, matched
    to the user's brown bear cub picture): round, close together, a golden amber iris by the nose, a dark outline all
    round, one crisp shine, short thick furry brows; lashes only on a look with `lashes`; pale bears get a fainter outline. `lookEye` in `eyes.ts` adds
    them; the shape is `ROUND_EYE.bear`, the brows `BEAR_BROW`, and the iris and brow colors come from the bear's fur
    (`bearEye`). The taxi driver's higher brows and centered irises apply to all non-polar bears. Its own `eye` props go over the bears' eyes, so only set what differs. To give another animal one eye for every look, add it to `EYE_FOR`.
  - **Every puppy** inherits Hall kid 1's large round eyes (`ROUND_EYE.puppy`) and short comma brows
    (`DOG_BROW`). A coat can override just `eye.color` or `eye.brow.color` and keep the same expression.
  - **Every elephant has the elephants' eyes the same way** (2026-12-11, the user's pick, tuned on the vet's elephant
    patient): round, dark brown iris looking a little down, a touch of cheek, no lashes, fine `line` brows set high
    (2026-12-12, from the user's elephant picture). The shape
    is `ROUND_EYE.elephant`, the brows `ELEPHANT_BROW`, the brow color from the fur (`elephantEye`). Baan Chang's
    hand-built elephants (`chang/elephant.ts`) use the same starting props with small individual adjustments.
  - **All 3D monkeys** share `MONKEY_EYE` in `eyes.ts`, including Hou Hou and the bay macaque through
    `toyEyes.ts`. Keep the round brown eyes free of brows and lashes, and the blushed cheeks free of speckles.
    New monkey looks inherit the preset automatically.
  - **Every moose has Monty's eyes, every pelican the captain's and every hornbill Aunt Sri's, with no `eye` of their
    own** (2026-12-13, the user's numbers from the lab): `ROUND_EYE.moose`, `.pelican` and `.hornbill`, the brows in
    `EYE_FOR`.
  - **Matched to the user's pictures on 2026-12-13, one animal each, and shared by every look of that animal with no
    `eye` of its own:** the pony (the vet’s foal eye shape, green by default, with fine brows tinted from the mane
    and three short lashes on a look with `lashes`), the original panda (a small button eye that is nearly all iris in a big patch, no brows,
    `PANDA_EYE`), the hen (big white eyeballs, a small iris looking in to the beak under a shown lid, fine lashes), the
    otter (amber-brown, long `bold` brows), the gecko (wide apart, amber, a fold of skin for a brow in the skin's own
    color, `geckoEye`) and the tortoise (wide open, red-brown, a heavy dark lid line, thin high brows). Looks that
    set `style: 'painted'` themselves (Taeng, Yai Nak, Agong) keep their own eyes and take only the brows.
  - **Every raccoon has the raccoons' eyes the same way** (2026-12-11, matched to the user's two reference raccoons):
    round and big, a near-black brown iris that is mostly pupil, looking a little down, white round its sides, no lashes,
    no painted brows (the head's white brow fur is the brow). The shape and color are `ROUND_EYE.raccoon`, the rest
    `RACCOON_EYE`; painted eyes lie straight on the mask (no cream ring), which wraps a little higher round them
    (`raccoon.ts`).
  - The user tunes eyes in the character lab and sends a link like `#/world/characters/<id>?eye=height:0.85,brow.gap:1.6`:
    copy those values into the look as they are.
  - If a head replaces the rig's face geometry after the eyes are added, call `retraceEyes` so both eyes and brows
    sit flush again. Use `liftBrow` to raise a brow along the skin and `measureEyes` to fit glasses or eye glints.
  - If a new character or design needs something the props can't do (a new brow style, a wider range, a new eye
    shape), extend `eyes.ts` rather than working around it, but only when you must. When you do, say what you added
    and why in your end-of-session summary and on the review page, so the user knows the shared eyes changed.
- What made code-built heads read as less primitive: 36+ segments on anything round, markings flush on the surface
  instead of stuck-on balls, color edges that follow a row of the mesh.
- Check a character from the front, three-quarter, side and back, in every pose, in the lineup, then in the real
  scenes: `node scripts/qa-mom.mjs --who=<id>`.
