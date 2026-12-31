// Hungry Unicorns: four unicorns round a turning cake plate. The rules and the plate's physics, without a page, so the
// spec and the collision check can play whole rounds. The plate is a circle of radius 1 round (0, 0), y toward her;
// Hungry.tsx draws it. Everything on it rides the turning plate, so every treat comes round to every mouth.

export type Seat = 0 | 1 | 2 | 3
export const SEATS = [0, 1, 2, 3] as const
/** The way out from the middle to each seat: hers at the bottom, the cousin she picked across, the other two at the sides. */
export const OUT = [[0, 1], [0, -1], [-1, 0], [1, 0]] as const
/** Where a mouth waits, from the middle, and how far a neck stretches from there: past the middle, not to the far side. */
export const MOUTH = 0.84
export const REACH = 1.02
/** The cake in the middle. Treats roll round it; a stretched neck goes over the top. */
export const CAKE = 0.23
const BITE = 0.15
/** Along the way out a mouth catches what it runs over. */
const GRAZE = 0.09

export const COURSES = 3
export type Kind = 'strawberry' | 'blueberry' | 'macaron' | 'candy' | 'donut' | 'bite' | 'star' | 'bubble'
export const SIZE: Record<Kind, number> = { strawberry: 0.085, blueberry: 0.07, macaron: 0.08, candy: 0.075, donut: 0.115, bite: 0.1, star: 0.12, bubble: 0.095 }
/** What pops out of the cake: berries first, then donuts that take two bites, then a rainbow star. */
const MENU: Partial<Record<Kind, number>>[] = [
  { strawberry: 11, blueberry: 11 },
  { macaron: 12, donut: 6, bubble: 2 },
  { candy: 13, strawberry: 6, donut: 5, bubble: 3, star: 1 },
]
/** Bites in a course (a donut is two; a bubble only tickles). */
export const bites = (course: number) => Object.entries(MENU[course - 1]).reduce((n, [k, v]) => n + (k === 'donut' ? 2 : k === 'bubble' ? 0 : 1) * v, 0)

export interface Treat {
  id: number
  kind: Kind
  x: number
  y: number
  /** Its height above the plate, while it's popping out. */
  z: number
  vx: number
  vy: number
  vz: number
  spin: number
}
export interface Neck {
  mood: 'wait' | 'out' | 'back' | 'chew' | 'hiccup'
  /** Seconds in this mood. */
  t: number
  /** Where the mouth is, and where it's going. */
  x: number
  y: number
  tx: number
  ty: number
  /** Seconds the stretch out takes. */
  dur: number
  /** The bite it's carrying home. */
  got: Kind[]
  /** Seconds of rainbow left (the star): a big mouth that never stops to chew. */
  rainbow: number
  /** Her next tap, kept while the mouth is busy. */
  next: { x: number; y: number } | null
  /** A cousin's wait till the next go. */
  rest: number
}
export type Event =
  | { is: 'pop'; kind: Kind }
  | { is: 'chomp' | 'miss' | 'far' | 'star' | 'hiccup'; seat: Seat }
  | { is: 'eat'; seat: Seat; kind: Kind; x: number; y: number }
  | { is: 'course'; course: number }
  | { is: 'clear' | 'done' }
export interface Feel {
  neck: number
  chew: number
  plate: number
  cousins: number
  help: number
  /** How many bites behind her the front cousin settles. */
  room: number
}
export const FEEL_DEFAULTS: Feel = { neck: 7, chew: 0.34, plate: 0.42, cousins: 1.75, help: 0.32, room: 0 }
/** Bites of room one loss adds (and one win takes away). */
const EASE = 1.5

export interface Plate {
  course: number
  phase: 'playing' | 'clear' | 'done'
  t: number
  scores: [number, number, number, number]
  /** What each has eaten, in order: their tower at the end. */
  eaten: Kind[][]
  treats: Treat[]
  waiting: Kind[]
  necks: Neck[]
  /** Which seats a person plays: hers, and the one across when two share the screen. */
  people: Seat[]
  /** Seconds since anyone here touched the plate: the cousins wait for her. */
  still: number
  /** How far the plate has turned. */
  turn: number
  /** How dreamy the cousins are (ease.ts): more after a loss, less after a win. */
  ease: number
  events: Event[]
  feel: Feel
  random: () => number
  popAt: number
  ids: number
  /** Time not stepped yet. */
  spare: number
}

const hyp = Math.hypot
const rest = (s: Seat) => [OUT[s][0] * MOUTH, OUT[s][1] * MOUTH] as const

/** Every bite there is: the most one unicorn could eat. */
export const FULL = MENU.reduce((n, _, i) => n + bites(i + 1), 0)

/** A tower for a round picked up from a link: that many bites of what was on the menu. */
const tower = (n: number, seat: number) => Array.from({ length: n }, (_, i): Kind => (['strawberry', 'macaron', 'blueberry', 'donut', 'candy'] as const)[(i * 2 + seat) % 5])

export interface Start {
  course?: number
  me?: number
  them?: number
  /** The two at the sides. A link that leaves them out gets a guess a little behind the cousin across. */
  left?: number
  right?: number
  two?: boolean
  ease?: number
  feel?: Feel
  random?: () => number
}
export function setPlate({ course = 1, me = 0, them = 0, left = Math.round(them * 0.8), right = Math.round(them * 0.7), two = false, ease = 0, feel = FEEL_DEFAULTS, random = Math.random }: Start = {}): Plate {
  const scores: Plate['scores'] = [me, them, left, right]
  const p: Plate = {
    course: Math.min(course, COURSES), phase: 'playing', t: 0, scores, eaten: scores.map(tower), treats: [], waiting: [],
    necks: SEATS.map((s) => {
      const [x, y] = rest(s)
      return { mood: 'wait', t: 0, x, y, tx: x, ty: y, dur: 0.1, got: [], rainbow: 0, next: null, rest: 2.2 + s * 0.5 }
    }),
    people: two ? [0, 1] : [0], still: 0, turn: 0, ease, events: [], feel, random, popAt: 0.7, ids: 0, spare: 0,
  }
  if (course > COURSES) p.phase = 'done'
  else fill(p)
  return p
}

function fill(p: Plate) {
  const all: Kind[] = Object.entries(MENU[p.course - 1]).flatMap(([k, n]) => Array.from({ length: n }, () => k as Kind)).filter((k) => k !== 'star')
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(p.random() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  // The star comes when the plate is half empty.
  if (MENU[p.course - 1].star) all.splice(Math.floor(all.length * 0.6), 0, 'star')
  p.waiting = all
  p.events.push({ is: 'course', course: p.course })
}

/** The plate turns the other way for the second course, and quicker for the third. */
const swirl = (p: Plate) => (p.course === 2 ? -1 : 1) * p.feel.plate * (1 + 0.18 * (p.course - 1))

function pop(p: Plate, kind: Kind) {
  const a = p.random() * Math.PI * 2
  const v = 0.62 + p.random() * 0.5
  p.treats.push({ id: p.ids++, kind, x: Math.cos(a) * 0.1, y: Math.sin(a) * 0.1, z: 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 1.3 + p.random() * 0.5, spin: p.random() * 6 })
  p.events.push({ is: 'pop', kind })
}

/** Can this seat's neck get there? */
export const reaches = (s: Seat, x: number, y: number) => {
  const [mx, my] = rest(s)
  return hyp(x - mx, y - my) <= REACH
}

/** A tap at (x, y), or on the unicorn itself: out goes the neck, to the treat nearest the finger. */
export function chomp(p: Plate, seat: Seat, at?: { x: number; y: number }): boolean {
  if (p.phase !== 'playing') return false
  const n = p.necks[seat]
  if (p.people.includes(seat)) p.still = 0
  const [mx, my] = rest(seat)
  const from = at ?? { x: mx * 0.8, y: my * 0.8 }
  if (n.mood === 'out' || n.mood === 'back' || (n.mood === 'chew' && n.t < p.feel.chew) || (n.mood === 'hiccup' && n.t < 0.45)) {
    n.next = from
    return false
  }
  const near = at ? p.feel.help : Infinity
  let best: Treat | undefined
  let least = near
  for (const t of p.treats) {
    const d = hyp(t.x - from.x, t.y - from.y)
    if (d < least && t.z < 0.35 && reaches(seat, t.x, t.y) && (at || t.kind !== 'bubble')) (best = t), (least = d)
  }
  let [x, y] = [from.x, from.y]
  if (best) {
    // Where it will be when the mouth gets there.
    const secs = Math.max(0.09, hyp(best.x - mx, best.y - my) / p.feel.neck)
    ;[x, y] = [best.x + best.vx * secs, best.y + best.vy * secs]
  } else if (!at) [x, y] = [mx * 0.25, my * 0.25]
  aim(p, seat, x, y)
  return true
}

function aim(p: Plate, seat: Seat, x: number, y: number) {
  const n = p.necks[seat]
  const [mx, my] = rest(seat)
  const d = hyp(x - mx, y - my)
  const k = d > REACH ? REACH / d : 1
  if (k < 0.9) p.events.push({ is: 'far', seat })
  Object.assign(n, { mood: 'out', t: 0, tx: mx + (x - mx) * k, ty: my + (y - my) * k, dur: Math.max(0.09, Math.min(d, REACH) / p.feel.neck), got: [], next: null })
  p.events.push({ is: 'chomp', seat })
}

/** A tap on the cake: everything jumps. */
export function jiggle(p: Plate) {
  p.still = 0
  for (const t of p.treats) {
    const r = Math.max(0.1, hyp(t.x, t.y))
    t.vx += (t.x / r) * 0.5
    t.vy += (t.y / r) * 0.5
    t.vz = Math.max(t.vz, 0.75)
  }
}

function eat(p: Plate, seat: Seat, t: Treat) {
  const n = p.necks[seat]
  if (t.kind === 'bubble') {
    p.treats.splice(p.treats.indexOf(t), 1)
    n.got.push('bubble')
    return
  }
  p.scores[seat]++
  n.got.push(t.kind)
  p.eaten[seat].push(t.kind === 'bite' ? 'donut' : t.kind)
  p.events.push({ is: 'eat', seat, kind: t.kind, x: t.x, y: t.y })
  if (t.kind === 'donut') {
    // The other half rolls on.
    t.kind = 'bite'
    const a = p.random() * Math.PI * 2
    t.vx += Math.cos(a) * 0.5
    t.vy += Math.sin(a) * 0.5
    t.vz = 0.7
    return
  }
  p.treats.splice(p.treats.indexOf(t), 1)
  if (t.kind === 'star') {
    n.rainbow = 5
    p.events.push({ is: 'star', seat })
  }
}

/** The far end of a stretch: whatever is by the mouth, or was run over on the way. */
function snap(p: Plate, seat: Seat) {
  const n = p.necks[seat]
  const [mx, my] = rest(seat)
  const big = n.rainbow > 0 ? 2 : 1
  const [dx, dy] = [n.tx - mx, n.ty - my]
  const len = Math.max(0.001, dx * dx + dy * dy)
  for (const t of [...p.treats]) {
    if (t.z > 0.35) continue
    const k = Math.min(1, Math.max(0, ((t.x - mx) * dx + (t.y - my) * dy) / len))
    if (hyp(t.x - n.tx, t.y - n.ty) < BITE * big + SIZE[t.kind] * 0.5 || hyp(t.x - mx - dx * k, t.y - my - dy * k) < GRAZE * big) eat(p, seat, t)
  }
  if (!n.got.length) p.events.push({ is: 'miss', seat })
}

function neck(p: Plate, seat: Seat, dt: number) {
  const n = p.necks[seat]
  const [mx, my] = rest(seat)
  n.t += dt
  n.rainbow = Math.max(0, n.rainbow - dt)
  if (n.mood === 'out') {
    const k = Math.min(1, n.t / n.dur)
    const e = 1 - (1 - k) ** 2
    ;[n.x, n.y] = [mx + (n.tx - mx) * e, my + (n.ty - my) * e]
    if (k === 1) {
      snap(p, seat)
      Object.assign(n, { mood: 'back', t: 0 })
    }
  } else if (n.mood === 'back') {
    // A beat with the mouth shut on it, then home.
    const k = Math.min(1, Math.max(0, n.t - 0.05) / 0.19)
    const e = k * k * (3 - 2 * k)
    ;[n.x, n.y] = [n.tx + (mx - n.tx) * e, n.ty + (my - n.ty) * e]
    if (k === 1) {
      const tickle = n.got.includes('bubble')
      if (tickle) p.events.push({ is: 'hiccup', seat })
      Object.assign(n, { mood: tickle ? 'hiccup' : n.got.length && !n.rainbow ? 'chew' : 'wait', t: 0 })
    }
  } else if ((n.mood === 'chew' && n.t > p.feel.chew + 0.35) || (n.mood === 'hiccup' && n.t > 1.3)) Object.assign(n, { mood: 'wait', t: 0, got: [] })
  const free = n.mood === 'wait' || (n.mood === 'chew' && n.t >= p.feel.chew) || (n.mood === 'hiccup' && n.t >= 0.45)
  if (free && n.next) chomp(p, seat, n.next)
  // A rainbow mouth pulls treats in.
  if (n.rainbow) {
    for (const t of p.treats) {
      const d = hyp(mx - t.x, my - t.y)
      if (d < 0.95 && d > 0.05 && t.kind !== 'bubble') (t.vx += ((mx - t.x) / d) * 2.2 * dt), (t.vy += ((my - t.y) / d) * 2.2 * dt)
    }
  }
}

/** The cousin in front races her for the crown; the other two just enjoy the cake. With two people it's between them. */
const rival = (p: Plate): Seat | null => (p.people.length > 1 ? null : ([1, 2, 3] as const).reduce((a, b) => (p.scores[b] > p.scores[a] ? b : a)))

/**
 * A cousin's go: they look, stretch, and miss about one in three. They slow down while they lead, and while she's away.
 * The one in front wants to be just behind her: the further back, the quicker and surer, so a fast finger still gets a
 * race. Every loss of hers leaves more room, every win a little less.
 */
function cousin(p: Plate, seat: Seat, dt: number) {
  const n = p.necks[seat]
  const lead = p.scores[seat] - p.scores[0]
  const chase = rival(p) === seat ? Math.min(1, Math.max(0, -(lead + p.feel.room + p.ease * EASE) / 3)) : 0
  // In a hurry, the next go comes with the mouth still full, as hers does.
  if (p.still > 5 || !(n.mood === 'wait' || (chase > 0 && n.mood === 'chew' && n.t >= p.feel.chew * (1 - 0.7 * chase)))) return
  n.rest -= dt
  if (n.rest > 0) return
  const tired = Math.max(0, p.ease)
  const pace = Math.min(2.6, Math.max(0.55, 1 + lead * 0.1)) * (1 + 0.3 * Math.min(3, tired)) * (1 - 0.95 * chase)
  n.rest = p.feel.cousins * pace * (0.7 + p.random() * 0.6)
  const [mx, my] = rest(seat)
  const theirs = p.treats.filter((t) => t.z < 0.1 && reaches(seat, t.x, t.y) && !(t.kind === 'star' && p.t < 7)
    // What another mouth is going for is theirs.
    && !p.necks.some((o, i) => i !== seat && o.mood === 'out' && hyp(o.tx - t.x, o.ty - t.y) < 0.25))
  if (!theirs.length) return
  const t = theirs.reduce((a, b) => (hyp(a.x - mx, a.y - my) < hyp(b.x - mx, b.y - my) ? a : b))
  const off = p.random() < (0.32 + 0.06 * Math.min(3, tired)) * (1 - chase) ? 0.3 : 0
  const a = p.random() * Math.PI * 2
  aim(p, seat, t.x + t.vx * 0.12 + Math.cos(a) * off, t.y + t.vy * 0.12 + Math.sin(a) * off)
}

function roll(p: Plate, dt: number) {
  const w = swirl(p)
  p.turn += w * dt
  for (const t of p.treats) {
    if (t.z > 0 || t.vz > 0) {
      t.vz -= 5.5 * dt
      t.z += t.vz * dt
      if (t.z <= 0) (t.z = 0), (t.vz = t.vz < -0.9 ? -t.vz * 0.38 : 0)
    }
    // The plate carries it round; a treat with a lot of roll left keeps it a while. A star never settles.
    const k = 1 - Math.exp(-dt * (t.kind === 'star' ? 0.35 : t.z > 0 ? 0.2 : 1.1))
    t.vx += (-t.y * w - t.vx) * k
    t.vy += (t.x * w - t.vy) * k
    t.x += t.vx * dt
    t.y += t.vy * dt
    t.spin += (t.vx - t.vy) * dt * 1.5
    edge(t, w, dt)
  }
  for (let i = 0; i < p.treats.length; i++) for (let j = i + 1; j < p.treats.length; j++) {
    const [a, b] = [p.treats[i], p.treats[j]]
    const [dx, dy] = [b.x - a.x, b.y - a.y]
    const d = hyp(dx, dy)
    const gap = SIZE[a.kind] + SIZE[b.kind] - d
    if (gap <= 0 || d < 1e-5 || Math.abs(a.z - b.z) > 0.12) continue
    const [nx, ny] = [dx / d, dy / d]
    a.x -= nx * gap * 0.5; a.y -= ny * gap * 0.5
    b.x += nx * gap * 0.5; b.y += ny * gap * 0.5
    const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
    if (v < 0) {
      a.vx += nx * v * 0.9; a.vy += ny * v * 0.9
      b.vx -= nx * v * 0.9; b.vy -= ny * v * 0.9
    }
  }
  for (const t of p.treats) edge(t, w, 0)
}

/** The rim and the cake, both round. */
function edge(t: Treat, w: number, dt: number) {
  const r = hyp(t.x, t.y)
  if (r < 1e-5) return
  const [nx, ny] = [t.x / r, t.y / r]
  const out = t.vx * nx + t.vy * ny
  const rim = 0.97 - SIZE[t.kind]
  if (r > rim) {
    t.x = nx * rim; t.y = ny * rim
    if (out > 0) (t.vx -= nx * out * 1.7), (t.vy -= ny * out * 1.7)
  } else if (t.z < 0.3 && r < CAKE + SIZE[t.kind]) {
    const c = CAKE + SIZE[t.kind]
    t.x = nx * c; t.y = ny * c
    if (out < 0) (t.vx -= nx * out * 1.7), (t.vy -= ny * out * 1.7)
    // Nobody can sit against the cake.
    t.vx += nx * dt * 2; t.vy += ny * dt * 2
  } else if (dt && r < 0.55 && t.kind !== 'star') (t.vx += nx * Math.abs(w) * 0.25 * dt), (t.vy += ny * Math.abs(w) * 0.25 * dt)
}

const STEP = 1 / 120
/** Move everything on by `dt` seconds, in small steps, so a quick treat never jumps the rim. */
export function step(p: Plate, dt: number) {
  p.spare = Math.min(0.1, p.spare + dt)
  while (p.spare >= STEP) {
    p.spare -= STEP
    tick(p, STEP)
  }
}

export function tick(p: Plate, dt: number) {
  p.t += dt
  if (p.phase === 'done') return
  if (p.phase === 'clear') {
    roll(p, dt)
    for (const s of SEATS) neck(p, s, dt)
    if (p.t < 1.5) return
    if (p.course === COURSES) {
      p.phase = 'done'
      p.events.push({ is: 'done' })
      return
    }
    p.course++
    p.phase = 'playing'
    p.t = 0
    p.popAt = 0.5
    fill(p)
    return
  }
  p.still += dt
  p.popAt -= dt
  // Pop them out in a stream, never more than a plateful, so there's always something new to look at.
  if (p.waiting.length && p.popAt <= 0 && p.treats.length < 15) {
    const kind = p.waiting.shift()!
    pop(p, kind)
    p.popAt = p.treats.length < 8 ? 0.11 : 0.5
    if (kind === 'star') p.t = 0
  }
  roll(p, dt)
  for (const s of SEATS) {
    neck(p, s, dt)
    if (!p.people.includes(s)) cousin(p, s, dt)
  }
  if (!p.waiting.length && p.treats.every((t) => t.kind === 'bubble')) {
    p.treats = []
    p.phase = 'clear'
    p.t = 0
    p.events.push({ is: 'clear' })
  }
}

/** Who ate the most. Hers if it's level: everyone at the top gets a crown. */
export const winners = (scores: readonly number[]): Seat[] => SEATS.filter((s) => scores[s] === Math.max(...scores))
