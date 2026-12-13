// The Great Wall runner's feel numbers (?feel=1 on any run link, the feel lab): how he runs, changes lanes, jumps and
// rolls, how far her finger swipes, how the camera follows, and how much it helps her. Read them every frame. Framing
// (where the camera sits) is the camera lab's (?cam=1), not a knob.
import { knobs } from '../../../../kit/knobs'

const FILE = 'src/world/places/china/activities/wall/feel.ts'
const RUN_SECTIONS = ['leg1', 'leg2', 'kite', 'leg3']

export const RUN = knobs('wallRun', 'Running', FILE, {
  speed0: { value: 11, min: 4, max: 14, step: 0.25, label: 'Starting speed', unit: 'm/s', note: 'how fast he runs at the start of the first leg', main: true },
  speedTop: { value: 14.5, min: 6, max: 18, step: 0.25, label: 'Top speed', unit: 'm/s', note: 'how fast he runs at the end of the last leg', main: true },
  ramp: { value: 1.2, min: 0.2, max: 4, step: 0.1, label: 'Getting going', unit: 'm/s²', note: 'how quickly he gets back up to speed' },
  climb: { value: 0.85, min: 0.5, max: 1, step: 0.01, label: 'On the stairs', unit: '×', note: 'his speed going up steep stairs' },
  bonkSlow: { value: 0.7, min: 0, max: 1, step: 0.05, label: 'After a bonk', unit: '×', note: 'how slow he goes right after running into something' },
  bonkBack: { value: 0.65, min: 0.2, max: 3, step: 0.1, label: 'Back up to speed', unit: 's', note: 'how long he takes to get going again after a bonk' },
}, { sections: RUN_SECTIONS })

export const MOVES = knobs('wallMoves', 'Lanes, jumps and rolls', FILE, {
  laneT: { value: 0.24, min: 0.05, max: 0.4, step: 0.01, label: 'Lane change', unit: 's', note: 'how long he takes to hop across to the next lane', main: true },
  jumpH: { value: 1.25, min: 0.6, max: 2.5, step: 0.05, label: 'Jump height', unit: 'm', note: 'how high a jump goes (the baskets are 0.6 m)', main: true },
  jumpT: { value: 0.74, min: 0.35, max: 1.2, step: 0.01, label: 'Time in the air', unit: 's', note: 'how long a jump lasts, up and down', main: true },
  jump2H: { value: 1.1, min: 0.3, max: 2.5, step: 0.05, label: 'Second jump', unit: 'm', note: 'how much higher a second tap in the air takes him (high enough clears a lantern string)', main: true },
  flipT: { value: 0.5, min: 0.25, max: 1, step: 0.01, label: 'Second-jump flip', unit: 's', note: 'how long the somersault on a second jump takes' },
  fallK: { value: 1.25, min: 1, max: 2.5, step: 0.05, label: 'Falls faster', unit: '×', note: 'how much faster he comes down than he goes up (snappier landings)' },
  rollT: { value: 0.68, min: 0.3, max: 1.2, step: 0.02, label: 'Roll', unit: 's', note: 'how long a somersault keeps him low', main: true },
  dropV: { value: 14, min: 4, max: 30, step: 0.5, label: 'Drop from the air', unit: 'm/s', note: 'how fast a swipe down in the air brings him down' },
  buffer: { value: 0.2, min: 0, max: 0.4, step: 0.01, label: 'Early jump', unit: 's', note: 'a jump asked for this long before he lands still happens' },
  coyote: { value: 0.14, min: 0, max: 0.3, step: 0.01, label: 'Late jump', unit: 's', note: 'he can still jump this long after running off a cart roof' },
  teachSlow: { value: 0.46, min: 0.1, max: 1, step: 0.05, label: 'Slow motion to teach', unit: '×', note: 'how slow time goes the first time a jump or a roll is needed' },
}, { sections: RUN_SECTIONS })

export const KUNGFU = knobs('wallKungFu', 'Kung fu moves', FILE, {
  kickH: { value: 1.5, min: 0.6, max: 2.6, step: 0.05, label: 'Wall kick', unit: 'm', note: 'how high he springs when he kicks off the side wall', main: true },
  kickT: { value: 0.5, min: 0.2, max: 1, step: 0.01, label: 'Wall kick spin', unit: 's', note: 'how long he takes to dart to the side wall, kick off it and cartwheel back' },
  kickOut: { value: 0.7, min: 0.2, max: 1, step: 0.05, label: 'Reach to the wall', unit: 'm', note: 'how far out of his lane he darts to kick the side wall' },
  bounceH: { value: 2.3, min: 1, max: 3.6, step: 0.05, label: 'Drum bounce', unit: 'm', note: 'how high a festival drum throws him (a stack of chests is 1.5 m)', main: true },
  bounceT: { value: 0.56, min: 0.3, max: 1.2, step: 0.01, label: 'Drum twirl', unit: 's', note: 'how long he twirls with his arms out after a drum' },
  chopReach: { value: 0.82, min: 0.3, max: 1, step: 0.01, label: 'Reach for boards', unit: 's', note: 'how early a jump can turn into a flying chop', main: true },
  dash: { value: 1.5, min: 1, max: 2, step: 0.05, label: 'Chop dash', unit: '×', note: 'speed as he drives through the boards' },
  rebound: { value: 1.65, min: 0.6, max: 2.6, step: 0.05, label: 'Chop rebound', unit: 'm', note: 'the arc out of a gate', main: true },
  stompH: { value: 1.4, min: 0.4, max: 2.4, step: 0.05, label: 'Stomp hop', unit: 'm', note: 'how high he springs off a basket or chest' },
  catch: { value: 0.18, min: 0, max: 0.35, step: 0.01, label: 'Catch the edge', unit: 'm', note: 'extra room to land on a drum or stomp a basket', main: true },
}, { sections: RUN_SECTIONS })

export const SWIPE = knobs('wallSwipe', 'Swipes', FILE, {
  dist: { value: 1, min: 0.4, max: 2.5, step: 0.05, label: 'Swipe distance', unit: '×', note: 'how far her finger moves before it counts (1 = 4.5% of the screen)', main: true },
  bias: { value: 0.8, min: 0.4, max: 1.5, step: 0.05, label: 'Sideways wins', note: 'lower = a swipe counts as sideways even when it curves up or down a lot' },
  tapMs: { value: 350, min: 120, max: 700, step: 10, label: 'Tap to jump', unit: 'ms', note: 'a touch shorter than this that didn\'t swipe is a jump' },
  rearm: { value: 1, min: 1, max: 3, step: 1, label: 'Lanes per drag', note: 'how many lanes one long sideways drag can move' },
}, { sections: RUN_SECTIONS })

export const CAM = knobs('wallCam', 'Camera follow', FILE, {
  latFollow: { value: 0.55, min: 0, max: 1, step: 0.05, label: 'Follows his lane', unit: '×', note: 'how much the camera slides with him across the wall' },
  latLag: { value: 0.18, min: 0, max: 0.6, step: 0.01, label: 'Sideways lag', unit: 's' },
  yFollow: { value: 0.43, min: 0, max: 1, step: 0.05, label: 'Follows his jumps', unit: '×' },
  yLag: { value: 0.16, min: 0, max: 0.8, step: 0.01, label: 'Up and down lag', unit: 's' },
  yawLag: { value: 0.35, min: 0.05, max: 1.2, step: 0.01, label: 'Turning lag', unit: 's', note: 'how long the camera takes to turn with the wall in a tower' },
}, { sections: RUN_SECTIONS })

export const HELP = knobs('wallHelp', 'Help', FILE, {
  hitbox: { value: 0.12, min: 0, max: 0.3, step: 0.01, label: 'Forgiving bumps', unit: 'm', note: 'how much smaller than he looks he is when something might hit him', main: true },
  magnet: { value: 0.7, min: 0, max: 2, step: 0.05, label: 'Lanterns come to him', unit: 'm', note: 'a lantern this close (outside his lane too) floats to him', main: true },
  easeHits: { value: 2, min: 1, max: 4, step: 1, label: 'Bumps before it eases', note: 'this many bumps within 10 s and the run gets gentler' },
  easeDensity: { value: 0.25, min: 0, max: 0.6, step: 0.05, label: 'Fewer things when easier', unit: '×', note: 'share of obstacles left out per ease level' },
}, { sections: RUN_SECTIONS })
