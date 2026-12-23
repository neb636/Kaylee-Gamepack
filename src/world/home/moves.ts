// What the friends on the home screen's cards do when one comes to life: small, slow and over in two or three seconds,
// like a portrait on a wall that thinks nobody is looking. Each card's parts and looks are in shelf/alive/parts.json
// (scripts/shelf-alive.mjs). Degrees turn clockwise.

/** A part moving through these transforms, from rest and back to it. */
interface Move {
  part: string
  at: number
  ms: number
  through: string[]
}
/** The eyes on a part showing one of its looks for a while. */
interface Look {
  part: string
  look: string
  at: number
  ms: number
}
export type Act = (Move | Look)[]

const turn = (part: string, at: number, ms: number, ...degrees: number[]): Move => ({ part, at, ms, through: degrees.map((d) => `rotate(${d}deg)`) })
const look = (part: string, name: string, at: number, ms: number): Look => ({ part, look: name, at, ms })
const blink = (part: string, at: number): Look[] => [look(part, 'half', at, 45), look(part, 'shut', at + 45, 85), look(part, 'half', at + 130, 70)]
/** The flame leaning and stretching. */
const flicker = (at: number, ms: number): Move => ({ part: 'flame', at, ms, through: ['skewX(3deg) scaleY(1.07)', 'skewX(-4deg) scaleY(0.95)', 'skewX(2deg) scale(0.97, 1.1)', 'skewX(-3deg) scaleY(1.02)', 'skewX(3deg) scaleY(1.08)', 'skewX(-1deg) scaleY(0.97)'] })

export const MOVES: Record<string, Act[]> = {
  'thailand/wardrobe': [
    [...blink('head', 0), ...blink('head', 420), turn('earL', 500, 420, 9, -3)],
    // Showing off her crown. (Her head only tips to the left: the other way, a hidden wing peeps out under her hair.)
    [turn('head', 0, 2600, -4, -4, -1, -3.5), ...blink('head', 750), look('head', 'happy', 1250, 800), turn('tail', 900, 1500, -9, 6, -5)],
    [look('head', 'aside', 0, 1200), turn('head', 150, 1500, -2.5, -2.5), turn('earR', 300, 500, -10, 4), ...blink('head', 1200)],
  ],
  'thailand/vet': [
    // She looks over at the puppy and waves; he tips his head at her.
    [look('head', 'aside', 0, 1500), turn('head', 100, 2000, 3, 3), turn('arm', 300, 1300, -22, 4, -22, 4), look('pup', 'aside', 700, 1100), turn('pup', 900, 1700, -6, -6), look('pup', 'happy', 1800, 650), ...blink('head', 1500)],
    [...blink('pup', 0), turn('pup', 250, 1300, 6, 6), ...blink('pup', 1100)],
    [...blink('head', 0), ...blink('pup', 550)],
  ],
  'china/bamboo': [
    [turn('arm', 0, 1900, 13, -7, 13, -7, 8), turn('head', 100, 1900, -3.5, -3.5, -2), look('head', 'happy', 600, 850)],
    [...blink('head', 0), turn('head', 300, 1500, 3, 3), ...blink('head', 1300)],
    [look('head', 'aside', 0, 1100), turn('arm', 250, 900, 8, -4), ...blink('head', 1100)],
  ],
  'canada/campfire': [
    // Down goes the marshmallow for a moment longer, and yum.
    [turn('stick', 0, 2600, 5, 5, 4, 5), look('head', 'aside', 100, 1500), turn('head', 200, 2300, 4, 4, 2), flicker(0, 2600), look('head', 'happy', 1700, 750)],
    [flicker(0, 1700), ...blink('head', 300), turn('tail', 200, 1500, 9, -4, 8)],
    [turn('tail', 0, 1100, 10, -5), ...blink('head', 500), flicker(200, 1500)],
  ],
  'australia/forest': [
    // An ear hears something, then the other.
    [turn('earR', 0, 480, 9, -4, 5), look('head', 'aside', 500, 1000), turn('head', 450, 1500, -2.5, -2.5), turn('earL', 1100, 480, -9, 4, -5), ...blink('head', 1500)],
    // Nearly asleep, and up again.
    [look('head', 'half', 0, 500), look('head', 'shut', 500, 1000), look('head', 'half', 1500, 160), turn('head', 150, 1900, 2.5, 3, 3, -1.5), turn('earL', 1700, 420, -8, 4), turn('earR', 1700, 420, 8, -4)],
    [...blink('head', 0), turn('earL', 200, 420, -8, 3)],
  ],
}
