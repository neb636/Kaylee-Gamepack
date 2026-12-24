var e=`// Every phrase that can be spoken on Flamingo Key. \`node scripts/world-voice-lines.mjs\` turns this into voice-lines.json.
// (This file is also read by Node, so it imports only sdk/device.ts, which imports nothing.) Plain strings are Sparkle,
// the guide; Skipper the pelican brings the mail and has a voice of his own (cast.json). Noodle the snake and the manatee
// don't talk. Keep lines under ~3 seconds; no name in any of them.
import { onDevice } from '../../../sdk/device.ts'

const skipper = (text: string) => ({ text, voice: 'skipper' })

export const L = {
  trophyWin: 'You did it. You won the Island Explorer trophy.',
  trophyRoom: 'Island Explorer. From Flamingo Key.',
  passport: 'This is Flamingo Key, a tiny island in the warm sea.',
  // The passport's and the stamp screen's tap-to-hear facts.
  facts: {
    snakes: 'Snakes swallow their food whole. They never chew.',
    manatees: 'Manatees come up for air, just like you.',
    pelicans: 'Pelicans dive into the sea to catch fish.',
    stilts: 'Houses by the sea stand on stilts, so big waves can go under.',
  },
  sticker: 'You slept in your own beach house.',
  soon: 'The town is still being built. Come back soon.',

  house: {
    // The first time she walks in; then it's hers.
    welcome: 'Your own beach house. Play with anything.',
    // Noodle the snake: \`ride\` once she's had two eggs.
    noodle: {
      open: 'Noodle is hungry. Drag her an egg.',
      ride: 'Drag Noodle up onto your shoulders.',
    },
    // The walls: \`print\` after a few strokes.
    paint: {
      open: 'Pick a color, then paint the wall.',
      print: onDevice('Tap the wall to print a heart.', 'Click the wall to print a heart.'),
    },
    // Bedtime: \`morning\` as she wakes on a new day, \`evening\` once, when the sun gets low.
    sleep: {
      open: 'Pull the blanket all the way up.',
      morning: 'Good morning. A brand new day.',
      evening: 'Sleepy? Your bed looks cozy.',
    },
    // Coffee: \`foam\` when the cup is nearly full, \`drink\` when there's foam on it.
    coffee: { open: 'Hold the pot over the cup, and pour.', foam: 'Now make it foamy.', drink: 'Drag the cup up for a sip.' },
    // The three broken things, as she touches each one.
    fix: {
      step: 'Drag the step back.',
      rail: 'Drag the railing back up.',
      roof: 'Drag the tin over the hole.',
    },
    // The porch radio: \`next\` after a good long dance.
    radio: { open: 'Drag your unicorn to dance.', next: onDevice('Tap the radio for a new song.', 'Click the radio for a new song.') },
    // The manatee: when he pops up, and when she climbs on.
    swim: {
      hello: onDevice('A manatee. Rub his tummy.', 'Click and wiggle on his tummy.'),
      ride: 'Climb on. Drag to steer.',
    },
    // The coconut bar on the beach.
    lift: { open: 'Pull the bar up, up, up.' },
    // Two dolphins leap while she's at the spyglass on the roof.
    dolphins: 'Look, dolphins.',
    // What's in the parcel, as it pops open (a new one every morning).
    parcel: {
      paint: 'A brand new paint color.',
      egg: 'A rainbow egg for Noodle.',
      song: 'A new song for the radio.',
      melon: 'A watermelon to lift.',
      ducks: 'Rubber ducks. So many ducks.',
      bubbles: 'Bubbles. Pop them all.',
    },
  },
  // Skipper the pelican, who brings the mail in his bill.
  skipper: {
    // As he drops the parcel (one of these, at random).
    mail: [skipper('Mail call! This one is for you!'), skipper('Special delivery, neighbor!'), skipper('I carried this one in my beak!')],
    // When she taps him.
    hello: [skipper('Ahoy, neighbor!'), skipper('Nice wind for flying!'), skipper('Fish for breakfast. And lunch!')],
    // Sitting on her bar as she lifts it.
    lifted: skipper('Whoa! Higher!'),
  },
}
`;export{e as default};