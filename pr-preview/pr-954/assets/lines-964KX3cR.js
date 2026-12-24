var e=`// Every phrase that can be spoken on Christmas Eve. \`node scripts/world-voice-lines.mjs\` turns this into
// voice-lines.json. (This file is also read by Node, so it imports only sdk/device.ts, which imports nothing.) Plain
// strings are Sparkle, the guide: she says what to do. Santa and Pip, the littlest elf (a penguin), talk in their own
// voices (cast.json). Keep lines under ~3 seconds, straight apostrophes only.
import { onDevice } from '../../../sdk/device.ts'

const by = (voice: string) => (text: string) => ({ text, voice })
export const santa = by('santa')
export const pip = by('pip')

export const L = {
  trophyWin: "You did it. You won Santa's Helper trophy.",
  trophyRoom: "Santa's Helper. From Christmas Eve.",
  passport: "This is Santa's Village, on Christmas Eve.",
  facts: {
    snowflake: 'Every snowflake has six arms.',
    antlers: 'Girl reindeer have antlers too.',
    hooves: "A reindeer's feet work like snowshoes.",
    tree: 'People have put lights on trees for hundreds of years.',
  },
  stickers: { santa: 'Reindeer noses warm up the cold air they breathe.' },

  // ---- The ride (activities/ride/), in play order. ----
  ride: {
    // The way in: Santa asks, Sparkle shows. Her hands are busy from the first second.
    hello: santa('Ho ho ho! Will you help me tonight?'),
    hints: {
      lane: onDevice('Slide your finger to catch the presents.', 'Drag left and right to catch the presents.'),
      ice: 'Catch more presents on the ice.',
      fly: onDevice('Slide your finger to fly over the chimneys.', 'Drag left and right to fly over the chimneys.'),
      tree: onDevice('Tap the big tree.', 'Click the big tree.'),
    },
    golden: ['Ten presents make one golden box.', pip('Ten more! Another golden box!')],
    // Coming up to the first arches.
    gate: 'Two magic arches. Pick one.',
    wear: {
      r: pip('A red Santa dress!'),
      s: pip('A snow princess dress!'),
      h: pip('You look just like Santa!'),
      a: pip('Antlers! So cute!'),
      w: pip('Snowflake wings!'),
      c: pip('A cape full of stars!'),
    },
    bump: [pip('Boing! Silly snowman!'), pip('Hee hee! His head popped off!')],
    snowball: pip('Splat! Snow everywhere!'),
    cookie: pip('Whoa! You are SO big!'),
    train: pip('Choo choo! The toy train!'),
    // At the sleigh, and up.
    aboard: santa('Look at all those presents! Hop in!'),
    takeoff: santa('Hold on tight! Up we go!'),
    drive: santa('You steer the sleigh!'),
    houses: [santa('Right down the chimney!'), santa('Ho ho ho! Good shot!'), santa('Merry Christmas down there!')],
    halfway: santa('You are the best helper ever!'),
    arrive: santa('There it is! The big tree!'),
    dark: santa('Oh dear. The tree is all dark.'),
    rings: [pip('Ooh! Pretty!'), pip('More! More!'), pip('It is sparkling!')],
    star: santa('Now for the star!'),
    finale: santa('Merry Christmas, everyone!'),
    pokes: {
      santa: [santa('Ho ho ho! That tickles!'), santa('My tummy is full of cookies!')],
      pip: [pip("I'm Pip, the littlest elf!"), pip('Merry Christmas!')],
      reindeer: 'Girl reindeer have antlers too.',
      snowman: 'It takes three big snowballs to make a snowman.',
      house: 'Knock knock. Someone is home.',
      penguin: 'Penguins love to slide on the ice.',
    },
  },
}
`;export{e as default};