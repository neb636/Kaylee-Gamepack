var e=`// Every phrase that can be spoken in China. \`node scripts/world-voice-lines.mjs\` turns this into voice-lines.json.
// (This file is also read by Node, so it imports only sdk/device.ts, which imports nothing.)
// Plain strings are Sparkle, the guide: she gives the instructions. Friends say their own story and reaction lines in
// their own voices (see cast.json). Mandarin and Shanghainese words are spelled the way they sound, so the voices say
// them right ("Nong how" = 侬好 nóng hǎo); the screen shows the real words on a WordCard (see words.ts).
import { onDevice } from '../../../sdk/device.ts'
const as = (voice: string) => (text: string) => ({ text, voice })
const doudou = as('doudou')
const cheffu = as('cheffu')
const grandpa = as('grandpa')
const bunnies = as('bunnies')
const goose = as('goose')
const lulu = as('lulu')
const baobao = as('baobao')
const houhou = as('houhou')
const nainai = as('nainai')
const hong = as('hong')
const tiger = as('tiger')
const longlong = as('longlong')
const popo = as('popo')
const yeye = as('yeye')
const fengfeng = as('fengfeng')
const COUNT = ['One.', 'Two.', 'Three.', 'Four.', 'Five.', 'Six.']

export const L = {
  name: 'China',
  intro: [\`Nee how.\`, 'Nee how means hello in China.'],
  hubFirst: onDevice('Tap a picture on the map.', 'Click a picture on the map.'),
  hubNext: \`Where should we go next?\`,
  hubParty: onDevice('Tap the dragon parade.', 'Click the dragon parade.'),
  partyLocked: 'Light up the lanterns to start the parade.',
  paradeSoon: 'The dragon parade is coming soon.',
  trophyWin: \`You did it. You won the China Explorer trophy.\`,
  trophyRoom: \`China Explorer. From China.\`,

  dumplings: {
    // Arrival on the Bund, then a walk through the old town.
    arrive: [doudou(\`Nong how!\`), doudou('Chef Fu needs our help!')],
    bridge: onDevice('Tap the zig-zag bridge.', 'Click the zig-zag bridge.'),
    zigzag: 'Zig-zag bridges keep bad luck away.',
    door: onDevice('Tap the dumpling house door.', 'Click the dumpling house door.'),
    aiyo: cheffu('Aiyo! So many hungry customers, and no helper!'),

    // Service 1: Grandpa Turtle's four dumplings. Each step is one finger move.
    order4: grandpa('Just four dumplings, please.'),
    knead: 'Push the dough three times.',
    kneadCount: [cheffu('Ee!'), cheffu('Are!'), cheffu('San!')],
    kneadDone: cheffu('Smooth and shiny! Ee, are, san means one, two, three!'),
    snake: onDevice('Swipe the dough to make a long snake.', 'Drag across the dough to make a long snake.'),
    chop: onDevice('Tap to cut the snake into four pieces.', 'Click to cut the snake into four pieces.'),
    count: COUNT,
    roll: 'Roll the rolling pin back and forth.',
    rolled: cheffu('A perfect round wrapper!'),
    fill: onDevice('Tap the bowl for one spoonful.', 'Click the bowl for one spoonful.'),
    blorp: cheffu('Ho ho ho! Just one spoonful!'),
    pleat: 'Draw a circle around the dumpling to fold it.',
    pleated: cheffu('Beautiful! Real chefs make eighteen folds!'),
    quickHands: cheffu('Watch my quick hands!'),
    pleatMore: 'Fold these dumplings too.',
    counted4: 'One, two, three, four dumplings.',
    steamer: 'Put each dumpling in the basket, on the cabbage leaf.',
    leaf: 'The cabbage leaf keeps them from sticking.',
    lid: onDevice('Tap the lid to close the basket.', 'Click the lid to close the basket.'),
    fire: onDevice('Tap the knob to heat the water.', 'Click the knob to heat the water.'),
    steamFact: 'Hot water makes steam. Steam cooks dumplings.',
    popSteam: 'Pop the steam puffs.',
    lift: onDevice('Tap the lid to peek.', 'Click the lid to peek.'),
    tada: cheffu('Ta-da! Soup dumplings!'),
    serve: "Carry the basket to Grandpa Turtle's table.",
    eatHow: grandpa('Hot soup inside! Nibble, sip, eat.'),
    nibble: onDevice('Tap the dumpling to take a little nibble.', 'Click the dumpling to take a little nibble.'),
    sip: onDevice('Tap again to sip the soup.', 'Click again to sip the soup.'),
    eat: 'Now eat it all up.',
    haochi: grandpa('How chir! Delicious!'),

    // Service 2: the lunch rush.
    rush: cheffu('Aiyo! The lunch rush!'),
    orderBunnies: bunnies('Two pink and two green, please!'),
    orderGoose: goose("I'll have two yellow, please, dear."),
    pickColor: {
      pink: onDevice('Tap the pink dough.', 'Click the pink dough.'),
      green: onDevice('Tap the green dough.', 'Click the green dough.'),
    },
    notThat: {
      pink: 'That one is not pink. Find the pink dough.',
      green: 'That one is not green. Find the green dough.',
    },
    colorName: { cream: 'Cream.', pink: 'Pink.', green: 'Green.', yellow: 'Yellow.' },
    fillFold: 'Now fill it and fold it.',
    gooseMine: cheffu("I'll make Mrs. Goose's dumplings!"),
    stack: 'Stack the baskets on the wok.',
    stackFact: 'Dumpling chefs stack their baskets up high.',
    serveBunnies: 'Take the pink ribbon basket to the Bunny Twins.',
    serveGoose: 'Take the yellow ribbon basket to Mrs. Goose.',
    notMine: [grandpa('Not mine, dear!'), goose('Not mine, dear!'), bunnies('Not ours!')],
    bunniesYum: bunnies('Yay! Pink and green! Thank you!'),
    gooseYum: goose('Splendid! Thank you, dear.'),
    tea: onDevice('Tap the table two times to say thank you for the tea.', 'Click the table two times to say thank you for the tea.'),
    teaFact: 'In China, a tap tap on the table means thank you.',
    teaPour: doudou('More tea?'),

    // Service 3: Bao Bao's big surprise order.
    jingle: 'Ding ding. Someone is here.',
    baobao: [baobao('Five dumplings, please!'), baobao('No, six!')],
    make6: onDevice('Tap the colors to make six dumplings.', 'Click the colors to make six dumplings.'),
    sneak: onDevice('Uh oh. Tap the sneaky monkey.', 'Uh oh. Click the sneaky monkey.'),
    sorry: houhou('Hee hee! Sorry!'),
    six: 'Six dumplings. Now steam them.',
    serveBao: "Take the basket to Bao Bao's table.",
    baoYum: baobao('Mmm! How chir! I love dumplings!'),

    // Between services, and the payoff.
    serviceDone: 'Great cooking. Ready for the next customers?',
    clap: 'Everyone is clapping for you.',
    hat: cheffu(\`Shyeh shyeh, Chef! A chef hat for you!\`),
    lulu: lulu(\`Achoo! Thank you!\`),
    doudouBye: doudou('Take some dumplings to the New Year parade!'),

    // Things she can tap for fun in the dining room.
    dimsum: {
      harGow: 'Har gow. Shrimp dumplings.',
      charSiuBao: 'Char siu bao. A fluffy bun.',
      eggTart: 'An egg tart. Sweet and yummy.',
      sesameBall: 'A sesame ball. Crunchy and chewy.',
      springRoll: 'Spring rolls. Crispy.',
    },
    dimsumCart: 'Dim sum means lots of little dishes to share.',
    tickle: {
      doudou: [doudou('Hee hee! Woof!'), doudou('Shanghai is the biggest city in China!')],
      cheffu: [cheffu('Ho ho ho!'), cheffu('Dumplings make everyone happy!')],
      grandpa: [grandpa('Slow and steady, like me.'), grandpa('Hello, little chef.')],
      bunnies: [bunnies('Hee hee hee!'), bunnies("We're twins!")],
      goose: [goose('Oh, how lovely.'), goose('Honk! Pardon me.')],
      baobao: [baobao('More dumplings, please!'), baobao('Hee hee! I love you!')],
      dumpling: ['Squishy.', 'Hello, little dumpling.'],
    },
  },

  // Bamboo Forest (activities/bamboo) and the Great Wall (activities/wall).
  bamboo: {
    arrive: [baobao('My tummy is rumbling!'), baobao('Pandas eat bamboo all day!')],
    // Round 1: grow one shoot three tall.
    grow3: onDevice('Swipe up. Grow it three tall.', 'Drag up. Grow it three tall.'),
    count: ['One.', 'Two.', 'Three.'],
    threeTall: baobao('Three tall! Wow!'),
    enough: 'Three tall is enough.',
    munch: [baobao('Crunch crunch! Yum!'), baobao('Mmm! More bamboo, please!')],
    // Round 2: make one taller than the other.
    grow2: 'Make this one taller than that one.',
    glowHint: 'Grow the glowing bamboo.',
    same: 'Same height. Grow one more.',
    taller: 'Taller. And that one is shorter.',
    // Round 3: tallest and shortest.
    tallestQ: onDevice('Which one is the tallest? Tap it.', 'Which one is the tallest? Click it.'),
    tallestHint: 'Look for the tallest one.',
    tallestWrong: 'Too short. Find the tallest.',
    tallestYes: 'The tallest bamboo.',
    shortestQ: onDevice('Which one is the shortest? Tap it.', 'Which one is the shortest? Click it.'),
    shortestHint: 'Look for the short one.',
    shortestWrong: 'Too tall. Find the shortest.',
    shortestYes: 'The shortest bamboo.',
    // Payoff.
    climb: 'Bao Bao climbs the tallest bamboo.',
    up: baobao('Up, up, up!'),
    whoa: baobao('Whoa! Wheeee!'),
    leaves: baobao('Soft leaves! Hee hee!'),
    yum: baobao('Yum! Best snack ever!'),
    giggle: [baobao('Hee hee hee!'), baobao('Wheee!')],
  },
  // 🧱 The Great Wall: Light the Towers (activities/wall, 3D). Moon Festival night on the wall; Feng Feng the wind
  // blows every tower's lantern out; Ye Ye the old wall-keeper tells why the wall was built and gives Hou Hou his last
  // flame; she swipes Hou Hou along the wall to light all nine towers. Numbers are said the way they sound.
  wall: {
    // The way-in film (story.ts), in order. The wall from the air, music; then Hou Hou on the wall at golden hour.
    hello: houhou('Nee how! Tonight is the Moon Festival!'),
    towers: houhou('Every tower gets a lantern. So pretty!'),
    // Feng Feng, a puffy little cloud, blows them all out in a wave along the wall.
    whoosh: fengfeng('Whoooosh! Hee hee hee!'),
    uhoh: houhou('Oh no! The lanterns went out!'),
    // Ye Ye steps out of his tower with a lantern on a stick.
    lastFlame: yeye('Don\\'t worry, little one. I still have one flame.'),
    // The memory (storybook look): long ago.
    // A shadow-puppet show (ShadowPlay.tsx): a village, pandas carrying baskets of rice, open hills.
    noWall: yeye('Long ago, there was no wall.'),
    // Riders gallop in over the hills, banners streaming.
    riders: yeye('Riders came from the north on fast horses.'),
    // Each rider scoops up a sack of rice and gallops off with it.
    took: yeye('Gallop, gallop! They took all the rice!'),
    // Bricks stack up right across the screen, then the paper wall melts into the real one.
    built: yeye('So the families built a wall. Brick by brick!'),
    // The real wall from the air.
    long: yeye('Up and down the mountains. It\\'s so long!'),
    // A lookout on a tower's roof.
    watch: yeye('Lookouts watched from every tower.'),
    // He spots them far off and lights the signal fire.
    fire: yeye('Riders? Whoosh! A fire!'),
    chain: yeye('The next tower lit its fire too!'),
    // The shadow screen again: the fires race along the wall, far ahead of the galloping riders.
    horse: yeye('Tower to tower, faster than a horse!'),
    // The riders reach the wall. The horses skid, look up, turn round and trot home.
    stop: yeye('And horses can\\'t climb walls! Hee hee!'),
    // Back to now: Ye Ye hands Hou Hou the lantern.
    ask: yeye('Hou Hou, run with my flame. Light every tower!'),
    help: houhou('I\\'m super fast! Will you help me run?'),
    go: yeye('Jah yo! Go, go, go!'),
    // The run (world.ts). Sparkle: how to play, as he sets off, then only when something new comes.
    swipe: onDevice('Swipe left or right to go around things.', 'Drag left or right, or use the arrow keys.'),
    jump: onDevice('Swipe up to jump.', 'Drag up to jump. Or press the up arrow.'),
    roll: onDevice('Swipe down to roll under.', 'Drag down to roll. Or press the down arrow.'),
    // The kung fu. Sparkle, when the chests and the boards first come up (slow motion):
    double: onDevice('Tap two times to jump extra high.', 'Click two times to jump high.'),
    chop: onDevice('Tap to chop the boards.', 'Click to chop the boards.'),
    // Sparkle as the first blossom drum comes into reach. She can steer to it in the air.
    pad: onDevice('Tap the big drum.', 'Click the big drum.'),
    // Hou Hou, the first time each move happens (then now and then): off a drum, off the side wall, through the boards.
    drum: [houhou('Boing! A bouncy drum!'), houhou('Wheee! So high!')],
    kick: [houhou('Kung fu kick!'), houhou('Off the wall! Hee hee!')],
    hiya: [houhou('Hi-yah!'), houhou('Chop chop! Hi-yah!'), houhou('Kung fu monkey!')],
    stomp: houhou('Stomp! Hee hee!'),
    // Hou Hou counts each tower as it lights, in Chinese, then in English.
    count: [
      houhou('Ee! Tower one!'),
      houhou('Are! Tower two!'),
      houhou('San! Tower three!'),
      houhou('Suh! Tower four!'),
      houhou('Woo! Tower five!'),
      houhou('Lyo! Tower six!'),
      houhou('Chee! Tower seven!'),
      houhou('Bah! Tower eight!'),
      houhou('Jyo! The top tower!'),
    ],
    // Running into something: silly, never sorry.
    bonk: [houhou('Boing! Hee hee!'), houhou('Whoa! Wobbly!'), houhou('Bonk! I\\'m okay!')],
    // Feng Feng catches up behind him after a bump and puffs at the flame.
    puff: [fengfeng('Puff puff! Hee hee!'), fengfeng('Can I blow it out? Whoooo!')],
    flame: houhou('Hold on, little flame!'),
    // The dragon kite tangled on tower four.
    kite: houhou('A dragon kite! Hold on tight!'),
    kiteFact: 'Kites were invented in China, long, long ago.',
    stairs: houhou('So many stairs! Up, up, up!'),
    // The summit film: the whole wall lights up, tower to tower.
    glow: houhou('Look! The whole wall is glowing!'),
    sorry: fengfeng('I just wanted to play. Sorry!'),
    friends: houhou('Play with us! Help us make them fly?'),
    // The sky lanterns: she taps the sky and Feng Feng blows a bunch of her lanterns up.
    sky: onDevice('Tap the sky to send the lanterns up.', 'Click the sky to send the lanterns up.'),
    blow: [fengfeng('Whoooo!'), fengfeng('Up you go!'), fengfeng('Wheee!')],
    fireworks: 'Fireworks were invented in China too.',
    moon: houhou('Look at the big round moon!'),
    // The party at the summit.
    saw: baobao('Hou Hou! We saw it from far away!'),
    mooncakes: doudou('Mooncakes for everyone! How chir!'),
    phew: yeye('Phew! I\\'m slower than a horse!'),
    message: yeye('The message flew along the wall. Happy Moon Festival!'),
    thanks: houhou('Shyeh shyeh for running with me!'),
    // Tap-to-hear extras and pokes. (\`year\` is a fact on China's map.)
    year: yeye('Walking it all takes over a year!'),
    rice: yeye('Builders mixed sticky rice into the mortar!'),
    beard: yeye('Hee hee! My beard tickles!'),
    poke: [houhou('Hee hee!'), houhou('Tickles!')],
    giggle: fengfeng('Hee hee! Whoosh!'),
  },

  // 🧱 The 2D Great Wall (activities/wall/classic): everyone plays it until the 3D runner's flag ships, then it goes.
  wallClassic: {
    oops: houhou('Oops! I knocked bricks off the Great Wall!'),
    long: 'The wall is so long. Slide it to see more.',
    follow: onDevice('Slide the wall, or tap the arrow.', 'Drag the wall, or click the arrow.'),
    follow2: 'Hou Hou ran ahead. Follow him.',
    // The pattern out loud (once per gap); a wrong brick just points at the glowing one.
    pattern: [
      'Red, gold, red, gold... what comes next?',
      'Red, gold, gold, red, gold... what comes next?',
      'Red, gold, jade, red... what comes next?',
    ],
    pattern3b: 'One more. What comes next?',
    hint: 'Try the glowing brick.',
    fixed: [houhou('Yay! Thank you!'), houhou('Hee hee! The wall is getting strong!'), houhou('Hooray! The whole wall is fixed!')],
    beacon: onDevice('Tap the tower to light the signal fire.', 'Click the tower to light the signal fire.'),
    signal: 'Soldiers sent smoke signals tower to tower.',
    signalEnd: 'The message zoomed along the wall.',
    tap: [houhou('Hee hee!'), houhou('Tickles!')],
  },

  // 🍲 Hotpot Night (activities/hotpot), in play order. Chongqing is spelled the way it sounds.
  hotpot: {
    // Hong, on the hillside over the city at night (the story beat).
    arrive: [hong('Nee how! This is Chong-ching!'), hong('Nai Nai is making hotpot tonight!')],
    // Sparkle, when the cable car glows.
    car: onDevice('Tap the cable car.', 'Click the cable car.'),
    // Sparkle, while they ride over the river.
    river: 'The cable car flies over the big river.',
    // Sparkle, when Nai Nai's door glows.
    door: onDevice("Tap Nai Nai's red door.", "Click Nai Nai's red door."),
    // Nai Nai, opening the door.
    welcome: nainai('Come in, come in! Everybody is hungry!'),

    // At the table. Sparkle, when the knob under the pot glows.
    knob: onDevice('Tap the knob to light the fire.', 'Click the knob to light the fire.'),
    // Nai Nai, when the water starts to bubble.
    soup: nainai('Now we make the soup!'),
    // Sparkle, when the plate of chilies glows.
    chili: 'Put the red chilies in the pot.',
    // Hong, when the red side is ready.
    spicy: hong('Eep! So spicy!'),
    // Sparkle, when the plate of mushrooms and dates glows.
    mild: 'Now the mushrooms, for the gentle side.',
    // Nai Nai, when both soups are ready.
    twoSides: nainai('One side spicy, one side gentle!'),

    // The food plates come round. Sparkle, once (and again if she stops for a while).
    drop: 'Put some food in the soup.',
    // Sparkle, the first time something floats up cooked.
    floats: 'It floats. It is cooked.',
    // Sparkle, right after, and again if cooked food waits a long while.
    give: 'Give it to a friend.',
    // Sparkle, the first time she lifts food out (the chopsticks appear in her hand).
    chopFact: 'People in China eat with chopsticks.',
    // What each friend asks for (Bao Bao, Hong, Nai Nai): said when their wish bubble pops up, and when she pokes it.
    // The first plates: one thing each.
    wish1: [baobao('Noodles, please!'), hong('Tofu, please!'), nainai('A mushroom for me!')],
    // Each friend, when their wish comes.
    thanks: [baobao('Shyeh shyeh!'), hong('Shyeh shyeh!'), nainai('Shyeh shyeh!')],
    // Sparkle, after the first thank-you only.
    teach: 'Shyeh shyeh means thank you.',
    // A friend eats something from the red side (the first couple of times; after that just the puff of fire).
    hot: [baobao('Hoo hoo! Spicy! I love it!'), hong('Eep! Tingly lips!'), nainai('Ho ho! Hot, hot, hot!')],
    // A friend eats something from the gentle side that they didn't ask for.
    yum: [baobao('Yum yum!'), hong('Mmm! So good!'), nainai('How chir! Delicious!')],
    // Nai Nai, when the second plates come round. Now a wish says which soup.
    round2: nainai('More food! Who likes it spicy?'),
    wish2: [baobao('A spicy meatball, please!'), hong('Corn, please. Not spicy!'), nainai('Spicy lotus root for me!')],
    // Sparkle, the first time a shrimp cooks.
    shrimp: 'The shrimp turned pink.',
    // Nai Nai, when the last plates come round. Two things each.
    round3: nainai('Last plates! Two things each!'),
    wish3: [baobao('A dumpling and a shrimp!'), hong('Tofu and noodles, please!'), nainai('A mushroom and lotus root!')],

    // Extras, only when she pokes things. The knob again: a big boil, and Nai Nai's glasses steam up.
    bigBubbles: hong('Whoa! Big bubbles!'),
    fog: nainai('Ho ho! I cannot see!'),
    // A friend, poked.
    tap: [baobao('Hee hee!'), hong('Eep!'), nainai('Ho ho ho!')],
    // Sparkle: the pot's rim, a lantern, the jug of plum juice, the dish of peppercorns, the window.
    factPot: 'Everyone shares one pot in the middle.',
    factLantern: 'Red lanterns bring good luck.',
    factJuice: 'Sour plum juice cools a spicy mouth.',
    factPepper: 'Sichuan peppers make your lips tingle.',
    factCity: 'Chong-ching is a city built on mountains.',

    // The payoff. Dinner's done and the plum juice is poured: Sparkle, then everyone lifts a cup.
    finale: onDevice('Plum juice for everyone. Tap a cup to cheer.', 'Plum juice for everyone. Click a cup to cheer.'),
    ganbei: [nainai('Gan bay!'), baobao('Gan bay!'), hong('Gan bay!')],
    cheers: 'Gan bay means cheers.',
    // Nai Nai, last of all.
    end: nainai('Full tummies, happy family!'),
  },
  // ❄️ The Ice Castle (activities/ice): Harbin, where people build a whole city of ice every winter.
  ice: {
    // The tiger, in the story (a tap skips it). Like Dou Dou in Shanghai: hello, where we are, what's special here,
    // and the trouble she can fix.
    arrive: [
      tiger('Nee how! Welcome to Harbin!'),
      tiger("We're way up in the north of China. Brrr! It's so cold, the river turns to ice!"),
      tiger('Every winter, we build a whole city out of ice. The Ice Festival!'),
      tiger("But the festival starts tonight, and my castle isn't done! Will you help me?"),
    ],
    // Sparkle, when the first sled of ice blocks slides in.
    build: 'Stack the ice. Build a castle.',
    // The tiger, when her first block lands.
    first: tiger('Clink! That ice came from the frozen river!'),
    // The tiger, when a block lands on his head instead.
    hat: [tiger('An ice hat! Brrr!'), tiger('Hee hee! Chilly!')],
    // The tiger, the first time a tower is as tall as it can go.
    tall: tiger('So tall! Taller than me!'),
    // The tiger, when the second sled slides in with windows and pointy tops.
    tops: tiger('Ooh, pointy tops!'),
    // The tiger, when the third sled brings more blocks and a star for the top.
    door: tiger('A star for the top!'),
    // Sparkle, when the sun has gone down.
    night: onDevice('The sun went down. Tap the ice to light it up.', 'The sun went down. Click the ice to light it up.'),
    // The tiger, at the first light.
    glow: tiger('Ooh! A light inside the ice!'),
    // Sparkle, once, when the green check pops in.
    ready: onDevice('All done? Tap the green check.', 'All done? Click the green check.'),
    // The festival: every light comes on and fireworks go up.
    wow: tiger('The Ice Festival is open! Wow!'),
    end: tiger('Shyeh shyeh! The best castle in the Ice City!'),
    // Sparkle, when she pokes the ice city far away (an extra: never required listening).
    fact: 'Harbin is called the Ice City.',
    // The tiger, poked.
    tapTiger: [tiger('Rrr, hello!'), tiger('Brrr! Hee hee!'), tiger('Amur tigers have extra fluffy fur for the snow!')],
    // Sparkle, if she hasn't moved a block for a while (at most twice).
    hint: 'Put the ice on the castle.',
    // Sparkle, when she pokes the little train far away.
    train: 'China has super fast trains.',
  },
  // 🍵 The Tea Hill (activities/tea): Hangzhou, where Dragon Well green tea grows. One story, "Nai Nai's birthday
  // tea", in play order: the film, then pick, toss, roast, hide, pour and the tea party.
  tea: {
    // The way-in film (hold ⏭ to skip). Bao Bao, on the tea hill in the morning.
    film: {
      // Bao Bao hops up the path, waving.
      hello: baobao("Nee how! Today is Nai Nai's birthday!"),
      // The page turns to last year (the storybook look). Bao Bao, proud, with a teapot.
      lastYear: baobao('Last year, I made her birthday tea. All by myself!'),
      // Last year: Bao Bao pulls up a fistful of grass.
      grass: baobao('I picked some grass...'),
      // Last year: the grass goes in a rain boot full of water.
      boot: baobao('...and I made it in my rain boot!'),
      // Last year: Nai Nai takes a brave sip from the boot. Her glasses go crooked.
      sip: nainai('Mmm! It is... very special!'),
      // The page turns back to now. Bao Bao, hiding her face in her paws.
      socks: baobao('It tasted like socks!'),
      // Now: Po Po the pangolin pops up from behind a tea bush, basket on her back.
      best: baobao('This year, I want real tea. Po Po grows the best!'),
      // Po Po, holding up her two paws.
      hands: popo('Ho ho! Real tea is made by hand. I will show you!'),
      // Bao Bao, to her. The film ends and the first tips glow.
      ask: baobao('Will you help me?'),
    },

    // Pick. Sparkle, when the first bright tips glow on the bush.
    pick: 'Pull a bright little tip off the bush.',
    // Po Po, when her first tip pops off.
    first: popo('Two leaves and a bud! The very best part!'),
    // Sparkle, right after, while the tip is in her hand.
    basket: 'Now drop it in the basket.',
    // Po Po, the first time she pulls at a big dark leaf (the bush shakes; it stays on).
    bigLeaf: popo('Not the big leaves! Only baby tips!'),
    // Bao Bao, when a tip is dropped on her instead: she eats it.
    bleh: [baobao('Bleh! Not yummy yet!'), baobao('Hee hee! Still bleh!')],
    // Po Po, when a tip lands on her hat.
    hat: popo('Ho ho! A leaf for my hat!'),
    // Po Po, poked: she curls into a ball and rolls along the row.
    roll: [popo('Aiya! Whoa-oa-oa!'), popo('Wheee! Round and round!')],
    // Sparkle, after Po Po's first roll (an extra).
    rollFact: 'Pangolins roll into a ball when they get a surprise.',
    // Po Po, when the first few tips are in. She puts the basket on her back and walks up a row.
    climb: popo('Up the hill! The best tips are up high!'),
    // Po Po, when the basket is full.
    full: popo('A full basket! Good picking!'),
    // Sparkle, if she hasn't picked for a while (at most twice).
    hint: 'Pull a bright green tip.',
    // Sparkle, when she pokes the far hills, and the old stone well (extras).
    factHill: 'This is Hangzhou, home of Dragon Well tea.',
    factWell: 'People say a dragon lives down in this well.',

    // Toss. Po Po, as she tips the basket out onto a round bamboo tray.
    nap: popo('Now the leaves take a nap in the sun!'),
    // Sparkle, when the tray glows.
    toss: onDevice('Flick the tray up. Toss the leaves.', 'Drag the tray up fast.'),
    // Bao Bao, leaning in too close to sniff. The sneeze blows the leaves up in the air.
    achoo: baobao('Ah... ah... achoo!'),
    // Sparkle, while the leaves float down.
    catch: 'Catch them on the tray.',
    // Po Po, when the leaves are spread out and soft.
    spread: popo('All spread out! Sleepy leaves.'),

    // Roast. Po Po, by the big iron wok.
    wok: popo('The hot wok! No spoon, just hands!'),
    // Sparkle, when the wok glows.
    swirl: onDevice('Swirl your finger round the wok.', 'Hold and swirl round the wok.'),
    // Po Po, when her hand stays still on the wok (she flaps her paw; nothing is lost).
    hot: popo('Hot hot hot! Keep moving!'),
    // Bao Bao, sniffing, when the leaves turn deep green.
    smell: baobao('Mmm! It smells so toasty!'),
    // Sparkle, for the last step.
    press: onDevice('Hold it down. Squish them flat.', 'Click and hold. Squish them flat.'),
    // Po Po, holding up one flat leaf.
    flat: popo('Flat and crispy! Dragon Well tea!'),

    // Hide. Po Po, looking down the path.
    coming: popo('Aiya! Nai Nai is coming up the hill!'),
    // Bao Bao, in a panic.
    hide: baobao("Hide! It's a surprise!"),
    // Sparkle, when the basket, the wok and Bao Bao glow.
    hideAll: onDevice('Tap everything to hide it.', 'Click everything to hide it.'),
    // Nai Nai, walking past: Po Po is a round rock on the wok, Bao Bao's bottom sticks out of a bush.
    rock: nainai('Hmm! What a round rock.'),
    bush: nainai('Ho ho! And what a fluffy bush.'),
    // Bao Bao, whispering, when Nai Nai has sat down at the tea table with her back turned.
    phew: baobao("Hee hee! She didn't see me!"),

    // Pour and the tea party. Po Po, with the kettle and a tall glass.
    wake: popo('Hot water wakes the leaves up!'),
    // Sparkle, when the kettle glows.
    pour: onDevice('Hold the kettle to pour.', 'Click and hold the kettle to pour.'),
    // Sparkle, when the leaves stand up and sink in the glass.
    dance: 'Look. The leaves are dancing.',
    // Bao Bao jumps out of the bush. Everyone turns round.
    surprise: baobao('Surprise! Happy birthday, Nai Nai!'),
    // Nai Nai, paws on her cheeks.
    forMe: nainai('Ho ho! For me?'),
    // Sparkle, when the cups are held out.
    cups: 'Pour a cup for everyone.',
    // What each friend asks for when their cup comes up: Hou Hou, Bao Bao, Po Po.
    ask: [houhou('Me first! Fill it up!'), baobao('To the tippy top, please!'), popo('Just a little for me.')],
    // Each friend, with their cup.
    thanks: [houhou('Shyeh shyeh!'), baobao('Yum! Shyeh shyeh!'), popo('Ahh. Just right.')],
    // Hou Hou, when a cup is filled past the top: he slurps the extra.
    slurp: houhou('Sluuurp! Hee hee!'),
    // Sparkle, when Nai Nai's cup is the only one left.
    last: "Now Nai Nai's birthday cup.",
    // Nai Nai takes a sip. A long quiet moment. Then:
    hmm: nainai('Hmm...'),
    bestTea: nainai('The best tea I ever had!'),
    // Bao Bao, flopping over with relief.
    noSocks: baobao('No socks this time!'),
    // Nai Nai taps two fingers on the table.
    tapTap: nainai('Knock, knock! That means thank you.'),
    // Sparkle, when the table glows.
    tapToo: onDevice('Now you. Tap the table two times.', 'Now you. Click the table two times.'),
    // Po Po, curling up and rolling round the table with joy.
    end: popo('Shyeh shyeh, little tea farmer!'),
    // Nai Nai, last of all.
    birthday: nainai('My best birthday ever!'),
  },
  // 🐉 The Dragon Parade finale (activities/parade). Owner: the parade build.
  parade: {
    arrive: longlong(\`I'm Long Long! Let's dance!\`),
    drive: 'Drag Long Long around the lanterns.',
    hint: 'Follow the glowing lanterns.',
    thanks: {
      bamboo: baobao('Shyeh shyeh for the bamboo!'),
      wall: houhou('Shyeh shyeh for lighting the wall!'),
      hotpot: hong('Shyeh shyeh for the hotpot!'),
      ice: tiger('Shyeh shyeh for my ice castle!'),
      tea: popo('Shyeh shyeh for the birthday tea!'),
      dumplings: cheffu('Shyeh shyeh for the dumplings!'),
    },
    lap: longlong(\`Wheee! What a dance!\`),
    drum: onDevice('Tap the drum. Make the dragon dance.', 'Click the drum. Make the dragon dance.'),
    drumMid: longlong('Boom boom! I love it!'),
    drumDone: \`Great drumming.\`,
    sky: onDevice('Tap the sky to make fireworks.', 'Click the sky to make fireworks.'),
    skyFact: 'Fireworks were invented in China.',
    flag: onDevice('Tap the flag to raise it.', 'Click the flag to raise it.'),
    flagFact: "China's flag is red, with one big gold star and four little stars.",
    envelope: onDevice("Bao Bao has a red envelope. Tap to open it.", "Bao Bao has a red envelope. Click to open it."),
    hongbao: 'A red envelope is called a hong bao.',
    greet: baobao(\`Sheen nyen kwy luh! Happy New Year!\`),
  },
  // Real-world videos (meta.videos); spoken when one is offered or picked.
  videos: {
    pandas: "Let's see real baby pandas.",
    wall: 'Want to see the real Great Wall?',
    redPandas: "Let's see real red pandas.",
    dumplings: 'See real soup dumplings.',
    dragonDance: 'Look, a real dragon dance.',
    overview: "Let's see where China is.",
    harbin: 'Wow, a city made of ice.',
    newYear: 'What is Chinese New Year?',
  },

  stickers: {
    bamboo: 'Giant panda sticker. Panda babies are born as tiny as a stick of butter.',
    wall: 'Golden monkey sticker. These monkeys have sky-blue faces.',
    dumplings: 'Pekingese sticker. These puppies from China look like tiny lions.',
    hotpot: 'Red panda sticker. Red pandas stand up tall when they are surprised.',
    ice: 'Tiger sticker. Amur tigers live where it is snowy and cold.',
    tea: 'Pangolin sticker. A pangolin is covered in scales, like a pinecone.',
  },
  facts: {
    hello: 'In China, people say nee how. It means hello.',
    shanghai: 'Shanghai is the biggest city in China. It has a tower with pink balls.',
    dumplings: 'Soup dumplings come from Shanghai. There is soup inside.',
    dimsum: 'Dim sum is lots of little dishes, shared with tea.',
    newYear: 'Chinese New Year has lanterns, dragons and red envelopes.',
    pandas: 'Giant pandas live in the bamboo mountains of China.',
    wall: 'The Great Wall of China is super long.',
    big: 'China is a huge country with snowy places and sunny beaches.',
    thanks: 'Shyeh shyeh means thank you.',
    counting: 'One, two, three in Chinese: ee, are, san.',
    red: 'In China, red is the color of luck and happiness.',
    dragons: 'Chinese dragons are kind. They bring rain and good luck.',
    ox: 'Every year in China has an animal. You were born in the Year of the Ox.',
    chopsticks: 'People in China eat with chopsticks.',
    inventions: 'Paper, kites and fireworks were first made in China.',
    haochi: 'How chir means delicious.',
    flag: "China's flag is red, with one big gold star and four little stars.",
    people: 'More people live in China than almost anywhere in the world.',
  },
  passport: onDevice('This is China. Tap a picture to learn more.', 'This is China. Click a picture to learn more.'),
}
`;export{e as default};