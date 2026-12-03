!function(){try{var e="undefined"!=typeof window?window:"undefined"!=typeof global?global:"undefined"!=typeof globalThis?globalThis:"undefined"!=typeof self?self:{};e._posthogReleaseId=e._posthogReleaseId||"01a23953-6897-0000-27be-ddad8aed32ad";var n=(new e.Error).stack;n&&(e._posthogChunkIds=e._posthogChunkIds||{},e._posthogChunkIds[n]="51740691-ed9b-5b81-87ae-c649a1d50f6d")}catch(e){}}();
var e=`// Every phrase that can be spoken in Italy. \`node scripts/world-voice-lines.mjs\` turns this into voice-lines.json.
// (This file is also read by Node, so it imports only sdk/device.ts, which imports nothing.)
// Plain strings are Sparkle, the guide: she gives the instructions. Friends say their own story and reaction lines in
// their own voices (see cast.json). Italian words are written the real way (the voices speak with an Italian accent),
// and a WordCard shows the word and what it means (see WordCard.tsx).
import { onDevice } from '../../../sdk/device.ts'
const as = (voice: string) => (text: string) => ({ text, voice })
const lupa = as('lupa')
const bruno = as('bruno')
const bufala = as('bufala')
const gino = as('gino')
const cesare = as('cesare')
const queen = as('queen')
const raffaele = as('raffaele')
const spina = as('spina')
const civetta = as('civetta')
const tortoise = as('tortoise')
const nino = as('nino')
const marina = as('marina')
const pina = as('pina')
const COUNT = ['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'Six!', 'Seven!', 'Eight!']

export const L = {
  name: 'Italy',
  trophyWin: \`You did it! You won the Italy Explorer trophy!\`,
  trophyRoom: \`Italy Explorer! From Italy.\`,
  intro: [lupa(\`Ciao! I'm Lupa!\`), lupa('Help me get ready to sing at the opera?')],
  hubNext: \`Where should we go next?\`,
  soon: 'This spot opens soon!',
  boot: 'Italy is shaped like a boot! Kick!',
  bandSoon: 'Lupa\\'s opera night is coming soon!',
  bandNeed: 'Help friends to fill up Lupa\\'s band!',
  tickle: {
    lupa: [lupa('Awooo!'), lupa('Hee hee! Ciao!'), lupa('I love to sing!')],
    bruno: [bruno('Ho ho ho!'), bruno('Pizza time!'), bruno('That tickles!')],
    bufala: [bufala('Hello, dear!')],
    gino: [gino('Coo coo! Ciao!')],
    cesare: [cesare('I am the emperor.'), cesare('Purrr... hello.'), cesare('Ahem. Bow, please.')],
    civetta: [civetta('Hoo hoo!'), civetta('Let\\'s find out!'), civetta('I love science!')],
    tortoise: [tortoise('Hellooo...')],
    nino: [nino('Hee-haw!'), nino('Hee hee! That tickles!'), nino('I love lemons!')],
    marina: [marina('Hi hi!')],
    pina: [pina('Oink oink!')],
    spina: [spina('Hee hee! Prickly!'), spina('Ciao ciao!'), spina('Olives! Yum!')],
    queen: [queen('What a lovely kitchen!')],
    raffaele: [raffaele('For the Queen!')],
  },

  pizza: {
    // Arrival in Naples.
    arrive: [lupa('Welcome to Naples! Pizza was born here!'), lupa('Zio Bruno needs a helper chef!')],
    hello: bruno(\`Benvenuta, Chef!\`),
    storyIntro: bruno('Let me tell you the story of the most famous pizza!'),

    // Service 1: the storybook, 1889.
    story1: 'Long ago, a queen named Margherita came to Naples.',
    story2: raffaele('For the Queen, I will make a special pizza!'),
    queenHello: queen('Hello! I would love a pizza, please.'),
    toss: onDevice('Flick the dough up to spin it!', 'Drag the dough up fast to spin it!'),
    tossMore: onDevice('Again! Flick it up!', 'Again! Drag it up fast!'),
    tossed: bruno('Bellissimo! A big round pizza!'),
    tossedOld: raffaele('Bellissimo! A big round pizza!'),
    sauce: 'Swirl the ladle to spread the sauce!',
    sauced: bruno('Perfetto! Red tomato sauce!'),
    saucedOld: raffaele('Perfetto! Red tomato sauce!'),
    tomatoFact: 'Tomatoes love the hot, sunny weather in Italy!',
    cheese3: 'Put three pieces of white mozzarella on the pizza!',
    basil3: 'Now three green basil leaves!',
    flagColors: raffaele('Red, white and green, like the flag of Italy!'),
    oven: 'Slide the pizza into the oven!',
    ovenFact: 'This oven is super hot! Pizza bakes in ninety seconds!',
    turn: onDevice('Tap the pizza to turn it!', 'Click the pizza to turn it!'),
    turnMore: 'Turn it again!',
    takeOut: 'It is golden! Pull the pizza out!',
    serve: onDevice('Tap the pizza to give it to the Queen!', 'Click the pizza to give it to the Queen!'),
    queenYum: queen('Buonissima! Red, white and green!'),
    named: bruno('So we call it pizza Margherita!'),

    // Service 2: the lunch rush.
    rush: bruno('Mamma mia! Customers!'),
    bufalaHello: bufala('Fresh mozzarella, from my family\\'s milk!'),
    bufalaFact: 'Mozzarella is made from milk. Some comes from buffalo!',
    bufalaOrder: bufala('Five olives on mine, please!'),
    start: onDevice('Tap the order to start!', 'Click the order to start!'),
    cheeseRain: bruno('Mozzarella!'),
    olives5: 'Put five olives on the pizza!',
    count: COUNT,
    tooMany: 'Oops, too many! Drag one off the pizza.',
    orderDone: 'That\\'s the order!',
    cutHalf: 'Cut it in half! Drag across the pizza.',
    halves: 'Two halves!',
    cutAgain: 'Drag all the way across the pizza!',
    bufalaCut: bufala('One half for me, one for my baby!'),
    serveIt: onDevice('Tap the pizza to serve it!', 'Click the pizza to serve it!'),
    bufalaYum: bufala('Buonissima! Grazie!'),
    ginoHello: gino('Ciao! Half mushrooms, half olives, please!'),
    quickHands: bruno('I made this one for you. Watch!'),
    halfMush: 'Mushrooms go on this half!',
    halfOlive: 'Olives go on that half!',
    halfBoth: 'Put mushrooms on one half and olives on the other!',
    cutQuarter: 'Cut it into four slices! Two cuts!',
    otherWay: 'Now cut the other way!',
    quarters: 'Four slices!',
    ginoCut: gino('Four slices, for me and my friends!'),
    ginoYum: gino('Delizioso! Grazie mille!'),
    prego: 'When someone says grazie, you say prego!',

    // Service 3: her own pizza.
    own: bruno(\`Now make a pizza just for YOU, Chef!\`),
    pickSauce: 'Red sauce or pink sauce?',
    redSauce: 'Red tomato sauce!',
    pinkSauce: 'Pink beet sauce! Yum!',
    decorate: 'Put on anything you like!',
    cesareSneak: cesare('Mmm... mozzarella...'),
    cesareTap: onDevice('Uh oh! Tap the sneaky cat!', 'Uh oh! Click the sneaky cat!'),
    cesareSorry: cesare('Oh. Sorry. Here you go.'),
    doneButton: onDevice('Tap the check when you like it!', 'Click the check when you like it!'),
    cutOwn: 'Cut it any way you like!',
    lupaYum: lupa(\`Buonissima!\`),

    // Toppings say their names when she picks them up.
    toppings: {
      mozzarella: 'Mozzarella!',
      basil: 'Basil!',
      olive: 'Olive!',
      mushroom: 'Mushroom!',
      pepper: 'Peperoni! In Italy, that means peppers!',
      tomato: 'Tomato!',
    },

    serviceDone: \`Great job, Chef!\`,
    // Payoff.
    clap: bruno('Everybody loves your pizza!'),
    spin: bruno('Now watch me spin!'),
    hat: bruno(\`Grazie, Chef! A chef hat for you!\`),
    mandolin: bruno('And my mandolin, for Lupa\\'s band!'),
    band: lupa('Yay! Our first friend for the band!'),
  },

  // 🫒 The Olive Grove (activities/olives). Every spoken line of the activity goes in here.
  olives: {
    arrive: [spina(\`Ciao! The olives are ready!\`), spina('Help me pick them for olive oil!')],

    // Comb the branches.
    comb: 'Drag the rake along the glowing branch!',
    combNext: 'Now comb this branch!',
    combLast: 'One more branch!',
    combHint: 'Slide the rake all the way to the end!',
    bonk: spina('Eek! They stuck on my quills!'),
    bonkAgain: spina('Oops! Again!'),
    tapSpina: onDevice('Tap Spina to shake them off!', 'Click Spina to shake them off!'),
    shook: spina('Hee hee! Into the basket!'),
    branchDone: ['Olives in the net!', \`Great combing!\`, 'The net is full!'],
    sun: 'Olive trees love hot, dry summers!',
    toBasket: spina('Into the basket! Grazie!'),

    // Green to black.
    ripenIntro: onDevice('This olive is green. Tap the sun!', 'This olive is green. Click the sun!'),
    purple: onDevice('Purple! Tap the sun again!', 'Purple! Click the sun again!'),
    black: 'Black! Now it is ripe!',
    sortIntro: 'Green, then purple, then black!',
    hintGreen: 'Green goes in the one sun bowl!',
    hintPurple: 'Purple goes in the two sun bowl!',
    hintBlack: 'Black goes in the three sun bowl!',
    sortDone: \`Green, purple, black! Well done!\`,
    tryOne: spina('Mmm! Let me try one!'),
    bitter: spina('Bleh! Bitter!'),
    bitterWhy: ['Fresh olives are too bitter!', 'They have to soak first.'],

    // The olive mill.
    mill: spina('Welcome to the frantoio, the olive mill!'),
    millDrop: 'Drop ten olives in the big funnel!',
    millHint: 'Drop an olive in the funnel!',
    count: ['One!', 'Two!', 'Three!', 'Four!', 'Five!', 'Six!', 'Seven!', 'Eight!', 'Nine!', 'Ten!'],
    lots: 'It takes lots of olives to make oil!',
    roll: 'Here comes the big stone wheel!',
    squish: spina('Squish, squish, squish!'),
    oil: 'Look! Golden olive oil!',

    // Pour to the line.
    pourFull: onDevice('Hold the jug to pour! Fill it all the way!', 'Click and hold the jug to pour! Fill it all the way!'),
    full: 'Full! All the way to the top!',
    pourHalf: 'Now fill it halfway!',
    more: 'A little more, to the line!',
    tooMuch: spina('Hee hee! Just a taste!'),
    half: 'Halfway full!',
    everything: 'Olive oil goes on almost everything in Italy!',

    // Payoff.
    bruschetta: spina('Bruschetta for everyone!'),
    yum: spina('Crunch! Buonissima!'),
    tambourine: spina("And my tambourine, for Lupa's band!"),
    tapTambourine: onDevice('Tap the tambourine!', 'Click the tambourine!'),
    pizzica: spina("Let's dance the pizzica!"),
    band: lupa('Yay! A tambourine for the band!'),
  },

  // ⛲ The Trevi Fountain (activities/trevi). Every spoken line of the activity goes in here.
  trevi: {
    // Story: the fountain has no water.
    dry: lupa('Oh no! It\\'s dry!'),
    where: lupa('Where did the water go?'),
    // 1. The hill: knock the rock off the spring, then lead the water down.
    hear: lupa('Shh! I hear water!'),
    tapRocks: onDevice('Tap the rocks!', 'Click the rocks!'),
    found: lupa('Acqua! You found water!'),
    grab: onDevice('Put your finger on the water drop and pull!', 'Click and hold the water drop, then pull!'),
    downhill: 'Water only flows downhill!',
    girl1: 'Long ago, a girl helped the Romans find water.',
    girl2: \`Today, that girl is YOU!\`,
    // 2. The valley: lead the water across and the arches rise under it.
    bridge: 'Build a water bridge to Rome!',
    across: 'Pull the water across to Rome!',
    fits: [lupa('It fits!'), lupa('Perfetto!'), lupa(\`Brava!\`)],
    letGo: 'Let go! Make a waterfall!',
    wheee: lupa('A waterfall! Wheee!'),
    toRome: lupa('The water is going to Rome!'),
    aqueduct: 'The Romans called a water bridge an aqueduct!',
    // 3. Rome: water for the friends, then the fountain's pipe.
    thirsty: 'Rome is thirsty! Bring everyone water!',
    tub: cesare('Ahh! A bath fit for an emperor!'),
    bath: gino('Splish, splash! Grazie!'),
    // 4. The fountain fills up.
    full: lupa('Bellissima! The fountain is full!'),
    romans: 'The Romans built this water bridge!',
    longAgo: 'That was 2,000 years ago!',
    still: 'And it still fills the fountain today!',
    // 5. Toss coins.
    coins: 'Toss a coin in the fountain!',
    one: 'One!',
    two: 'Two!',
    comeBack: \`Now you will come back to Rome one day!\`,
    tickles: lupa('Hee hee! That tickles!'),
    lupaTurn: lupa('My turn!'),
    wish: lupa('I wish I could sing!'),
    star: 'A wishing star!',
    starWaits: 'It waits for Lupa\\'s big night.',
    help: 'Coins from the fountain help people who need it.',
  },

  // 🏛️ The Colosseum (activities/colosseum). Every spoken line of the activity goes in here.
  colosseum: {
    arrive: [cesare('I am Cesare, Emperor of the Colosseum!'), cesare('Tonight: a surprise show!')],
    // 1. The sun-shade.
    hot: cesare('But it is so hot!'),
    hotFact: 'Rome is hot and sunny in summer!',
    pull: 'Pull the rope down to make shade!',
    pullNext: 'Pull the next rope!',
    pullLast: 'One more rope!',
    pullHint: 'Drag the rope handle all the way down!',
    shade: [cesare('Ahh, shade!'), cesare('Ahh, much better!'), cesare('Ahh! Grazie!')],
    sailors: 'Long ago, sailors pulled the shade ropes!',
    // 2. Roman numeral trapdoors.
    under: 'Under the floor are secret tunnels and elevators!',
    lines: 'Romans wrote numbers with lines!',
    call: [cesare('Door one!'), cesare('Door two!'), cesare('Door three!'), cesare('Door four!'), cesare('Door five!')],
    tapDoor: onDevice('Tap the door with the right number!', 'Click the door with the right number!'),
    countLines: ['One line. One!', 'One, two lines. Two!', 'One, two, three lines. Three!'],
    four: 'Four is one line, then a V!',
    five: 'Five looks like a V!',
    lever: 'Pull the lever down!',
    leverHint: 'Drag the lever all the way down!',
    up: 'Up goes the elevator!',
    pop: {
      spina: spina('Ta-da! Olive juggling!'),
      gino: gino('Ta-da! The spinning pigeon!'),
      tortoise: tortoise('Ta... daaa...'),
      bruno: bruno('Ta-da! Pizza spin!'),
      lupa: lupa('Ta-da! Awoooo!'),
    },
    slowBow: 'A very, very slow bow!',
    round2: cesare('Now the big doors: four and five!'),
    youAreFive: \`V is five! Just like you!\`,
    // 3. Grand finale: every door opens, the crowd does a wave.
    allDoors: cesare('Everybody, up!'),
    wave: onDevice('Swipe across the crowd to make a wave!', 'Drag across the crowd to make a wave!'),
    waveAgain: 'Again! Make a wave!',
    bravo: cesare('Bravissimi! What a show!'),
    old: 'The Colosseum is almost 2,000 years old!',
    // Payoff.
    bow: cesare(\`Grazie. I bow to you.\`),
    horn: cesare("My Roman horn, for Lupa's band!"),
    tapHorn: onDevice('Tap the horn!', 'Click the horn!'),
    band: lupa('Yay! A horn for the band!'),
  },

  // 🛶 Venice: Gino's Water Taxi. Gino tells the story; Sparkle only speaks when something new happens (or she's stuck).
  venice: {
    arrive: [gino(\`Ciao! In Venice, the streets are water!\`)],
    grab: gino('Grab my gondola!'),
    pickBoat: 'Pick a boat!',
    boat: {
      gondola: gino('A real gondola! Bellissima!'),
      swan: gino('A swan boat! So fancy!'),
      bathtub: gino('A bathtub? Ha ha! Splish splash!'),
      pizza: gino('A pizza boat! Delizioso!'),
    },
    stuck: 'Pull the boat!',
    wheee: gino('Wheee!'),
    boing: gino('Boing! Mamma mia!'),
    dizzy: gino("Ooh, I'm dizzy!"),
    tickle: gino('Coo coo! That tickles!'),
    firstFriend: 'Look! A friend is waving!',
    twoFriends: 'Two friends! Who goes first?',
    driveClose: 'Drive close to the door!',
    left: "It's to the LEFT!",
    right: "It's to the RIGHT!",
    // Each friend's destination, in their own voice. Colors match the house facades.
    dest: {
      lupa: { pink: lupa('To the pink house, please!'), butter: lupa('To the yellow house, please!'), sky: lupa('To the blue house, please!'), mint: lupa('To the green house, please!'), coral: lupa('To the red house, please!'), lavender: lupa('To the purple house, please!'), peach: lupa('To the orange house, please!') },
      spina: { pink: spina('To the pink house, please!'), butter: spina('To the yellow house, please!'), sky: spina('To the blue house, please!'), mint: spina('To the green house, please!'), coral: spina('To the red house, please!'), lavender: spina('To the purple house, please!'), peach: spina('To the orange house, please!') },
      cesare: { pink: cesare('To the pink house, please!'), butter: cesare('To the yellow house, please!'), sky: cesare('To the blue house, please!'), mint: cesare('To the green house, please!'), coral: cesare('To the red house, please!'), lavender: cesare('To the purple house, please!'), peach: cesare('To the orange house, please!') },
      civetta: { pink: civetta('To the pink house, please!'), butter: civetta('To the yellow house, please!'), sky: civetta('To the blue house, please!'), mint: civetta('To the green house, please!'), coral: civetta('To the red house, please!'), lavender: civetta('To the purple house, please!'), peach: civetta('To the orange house, please!') },
    },
    otherWay: { lupa: lupa('Other way! Hee hee!'), spina: spina('Other way! Hee hee!'), cesare: cesare('Other way, please.'), civetta: civetta('Hoo! Other way!') },
    thanks: { lupa: lupa(\`Grazie!\`), spina: spina(\`Grazie!\`), cesare: cesare(\`Grazie.\`), civetta: civetta(\`Grazie!\`) },
    hello: { lupa: lupa('Ciao! Can I ride?'), spina: spina('Ciao! Me too!'), cesare: cesare('A ride, please.'), civetta: civetta('Hoo! A ride?') },
    lantern: 'A lantern for the canal!',
    maskTrip: gino('Now take me to the mask shop!'),
    maskArrive: gino("The mask shop! Let's make a mask for Carnevale!"),
    maskPaint: 'Paint one side. Watch the other side!',
    maskGems: 'Now add sparkly gems!',
    maskDone: 'What a beautiful mask!',
    maskOoh: 'Ooh! So pretty!',
    maskCheck: onDevice('Tap the check when you love it!', 'Click the check when you love it!'),
    night: 'Look! The canal is all lit up!',
    fireworks: gino('Fireworks for Carnevale!'),
    accordion: gino("My accordion, for Lupa's band!"),
    ambulance: 'Even ambulances are boats in Venice!',
  },

  // 🌋 Snow on a Volcano (activities/etna). Nino tells the story; Sparkle only speaks when something new happens (or she's stuck).
  etna: {
    arrive: [nino("Ciao! It's sooo hot!"), nino("Let's get snow from Etna!")],
    pull: 'Pull Nino up the mountain to get snow!',
    pullDown: 'Pull Nino down to the beach!',
    // Things on the way up (all of them are pokeables: none of them is an answer).
    hot: nino("Phew! It's so hot!"),
    pick: onDevice('Tap a lemon to pick it!', 'Click a lemon to pick it!'),
    lemon: 'Lemon!',
    orange: 'Orange!',
    citrus: 'Sicily grows lemons and oranges!',
    prickly: nino('Ouch! Prickly!'),
    cooler: nino('Ahh! Cooler up here!'),
    bonk: nino('Ow! A chestnut!'),
    splash: nino('Splish splash!'),
    cold: nino("Brrr! I'm cold!"),
    colder: 'The higher we go, the colder it gets!',
    scarf: onDevice('Tap the scarf for Nino!', 'Click the scarf for Nino!'),
    cozy: nino('Ahh, cozy! Grazie!'),
    snow: 'Snow! Bump Nino into the snow!',
    again: 'Bump it again!',
    count: ['One!', 'Two!', 'Three!', 'Four!', 'Five!'],
    full: 'The cart is full of snow!',
    down: 'Now zoom down to the beach!',
    achoo: nino('Ah-choo!'),
    volcano: 'Etna is a volcano! It puffs smoke!',
    tallest: 'Etna is the tallest volcano in Europe!',
    wheee: nino('Wheeeee!'),
    warmer: nino('Hot again! Bye bye, scarf!'),
    lower: 'Lower down, it gets warmer!',
    // The granita stand on the beach.
    yay: lupa('Snow! Yay!'),
    granita: "Let's make granita!",
    tapSnow: onDevice('Tap the snow to fill the cup!', 'Click the snow to fill the cup!'),
    tapCup: onDevice('Tap a cup!', 'Click a cup!'),
    order: { lupa: lupa('One scoop, please!'), marina: marina('Two scoops, please!'), pina: pina('Three scoops, please!') },
    more: { lupa: lupa('Ha ha! A snow mountain!'), marina: marina('Wow! So big!'), pina: pina('Oink! So much snow!') },
    squeeze: onDevice('Squeeze a lemon or an orange!', 'Click and hold a lemon or an orange!'),
    hold: onDevice('Press and hold the fruit!', 'Click and hold the fruit!'),
    eat: { lupa: lupa('Brrr! Brain freeze! Hee hee!'), marina: marina('Mmm! So cold!'), pina: pina('Mmm! Yummy and cold!') },
    hotFriend: { lupa: lupa('So hot! Snow, please!'), marina: marina('Hot, hot, hot!'), pina: pina("Oink! I'm so hot!") },
    history: 'Long ago, donkeys carried snow down to make granita!',
    piano: nino("And my piano, for Lupa's band!"),
    tapPiano: onDevice('Tap the piano!', 'Click the piano!'),
    pianoFact: 'The piano was invented in Italy!',
    band: lupa('Yay! A piano for the band!'),
  },

  stickers: {
    pizzeria: 'Brown bear sticker! Bears live in the mountains of Italy!',
    olives: 'Porcupine sticker! Crested porcupines live in Italy!',
    colosseum: 'Cat sticker! Lots of cats live in the old ruins of Rome!',
    trevi: 'Wolf sticker! The story says a kind mama wolf took care of the twins who built Rome!',
    venice: 'Pigeon sticker! Lots of pigeons live in Venice!',
    etna: 'Donkey sticker! Little donkeys live in Sicily!',
  },
  videos: {
    olives: "Let's see how olive oil is made!",
    trevi: "Let's toss a coin in the real Trevi Fountain!",
    aqueduct: 'Look! A real Roman water bridge!',
    colosseum: "Let's see the real Colosseum in Rome!",
    pizza: "Let's watch a real pizza maker in Naples!",
    venice: "Let's ride a real gondola in Venice!",
    etna: "Look! The real Mount Etna is puffing!",
    frecce: 'Watch the planes paint the flag in the sky!',
    italy: "Let's fly all over Italy!",
  },
  facts: {
    venice: 'Venice is a city on the water! It has more than four hundred bridges, and the buses and ambulances are boats!',
    hello: 'In Italy, people say ciao! It means hello and goodbye!',
    thanks: 'Grazie means thank you!',
    count: 'One, two, three in Italian: uno, due, tre!',
    boot: 'Italy is shaped like a boot, kicking a ball!',
    weather: 'Italy has hot, sunny summers, and snowy mountains up north!',
    pizza: 'Pizza comes from Naples, in Italy!',
    margherita: 'Pizza Margherita is red, white and green, like Italy\\'s flag!',
    romans: 'Long ago, the Romans built roads, arenas and water bridges!',
    volcano: 'Italy has volcanoes! Etna is the tallest one in Europe!',
    granita: 'Granita is icy lemon snow from Sicily!',
    flag: 'Italy\\'s flag has three stripes: green, white and red!',
    olives: 'Some olive trees in Italy are more than a thousand years old!',
    numbers: 'Romans wrote five like this: V!',
    wolf: 'The story says a kind mama wolf took care of the twins who built Rome!',
    morning: 'Buongiorno means good morning!',
    music: 'The piano and the violin were first made in Italy!',
    gelato: 'Gelato is Italian ice cream! Yum!',
    pantheon: 'The Pantheon in Rome has a big hole in its roof. When it rains, rain falls inside!',
  },
  passport: onDevice('This is Italy! Tap a picture to learn more.', 'This is Italy! Click a picture to learn more.'),
  // 🎭 Opera Night at the Arena (the finale, activities/opera/). Sparkle gives the instructions; the friends react.
  opera: {
    story: [lupa('So many people... I\\'m too shy to sing!')],
    candles: onDevice('Put your finger on the wand and swing it! Lead the band!', 'Click and hold, then swing the wand! Lead the band!'),
    forte: 'Big swings: forte! Loud!',
    piano: 'Little swings: piano. Soft!',
    owl: 'Shh! The baby owl is sleepy. Little swings: piano, soft.',
    dance: 'Everyone wants to dance! Big swings: forte, loud!',
    solo: onDevice('Hold the wand on a friend for a solo!', 'Keep the wand on a friend for a solo!'),
    star: onDevice('The wishing star! Tap it!', 'The wishing star! Click it!'),
    brave: lupa('Oh! I feel brave now!'),
    lupa: 'Lupa is singing! Swing bigger and she gets braver!',
    high: 'Lift the wand up high!',
    roses: 'Brava! Brava, Lupa! Catch the roses!',
    sky: 'Sweep the wand across the sky!',
    picnic: onDevice('Picnic time! Tap Lupa for a hug!', 'Picnic time! Click Lupa for a hug!'),
    bye: lupa('Grazie! Ciao for now!'),
    hints: {
      candles: 'Swing the wand!',
      owl: 'Little, soft swings.',
      dance: 'Big, big swings!',
      solo: onDevice('Hold the wand still on a friend, or tap one!', 'Keep the wand still on a friend, or click one!'),
      lupa: 'Swing the wand for Lupa!',
      high: 'Up, up, up!',
      sky: 'Swing the wand across the sky!',
    },
    /** Each friend's first solo. */
    solos: {
      bruno: bruno('Ho ho! My mandolino!'),
      spina: spina('Shake, shake, shake!'),
      cesare: cesare('Behold! The emperor\\'s horn!'),
      gino: gino('Coo! Accordion time!'),
      nino: nino('Hee-haw! Piano, piano!'),
    },
  },
}
`;export{e as default};
//# chunkId=51740691-ed9b-5b81-87ae-c649a1d50f6d