// Every activity and every concrete 3D world needs a decision, even a new scene inside an old trip.
// Keep exceptions narrow. A map, board or fixed pose does not need an invented wall.
import { globSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

import { levels } from './collision-levels.mjs'
import { loadWorld } from './world-registry.mjs'

// Cover the actual section registry too. A new level can reuse an existing class or activity.
const places = await loadWorld()
const found = {}
for (const place of places) for (const def of place.defs) {
  found[place.id + '/' + def.activity] = def.sections.map(s => s.id).sort().join(' ')
}
const declared = JSON.parse(readFileSync(new URL('collision-sections.json', import.meta.url), 'utf8'))
assert.deepEqual(found, declared, 'Review every changed section against docs/collisions.md and update collision-sections.json')

const policies = {
  // Live navigation or driving. Mount the actual world in check-collision-films or
  // build every course in check-collisions. Driver requires its world and body.
  navigation: 'BeachHouse House Hall BigFrame SametIsland SeaHome TruckRide',
  driving: 'Bay Race JetSki NanDrive KartRace MountainBike RedCanoe WhaleWatch',
  // Story registries are replayed in full. The wall and hut also have in-game films.
  story: 'canada/StoryStage poles/StoryStage WallWorld SaltHut',
  // Terrain, a lane, a field of play or other actors define the play space.
  constrained: 'RideWorld RinkWorld FloeHop HuddleWorld NarwhalRide PenguinSlide FlyWorld ThroughWorld RaceSlide Golden SkyPodWall',
  // Activity sets with fixed staging, interaction points or movement along a prop.
  staged: 'Airport Arrive Chang CupGround FireShow HideSeek Lunch MushroomFarm PlaneRide RiceFarm SametSpeedboat Snorkel Sunset CarnivalSnowballs FlashlightStatues GoodbyeWorld ChorusWorld HillTerrace',
  // Stationary toys, display scenes and maps. No free travel through scenery.
  stationary: 'BubbleBathWorld CafeStage FittingWorld LittleLand MuayThai PizzaTable Salon Sandcastle TeamCabinWorld VetClinic',
  display: 'BangkokMap CanadaMapWorld KrabiMap NanMap PolesGlobe Studio ThaiMapWorld',
}

const root = 'src/world/places/'
const worlds = []
const live = [...policies.navigation.split(' '), ...policies.driving.split(' ')]
const fixtures = new Set(levels.map(([, name]) => name))
for (const path of globSync('**/*.{ts,tsx}', { cwd: root })) {
  const source = readFileSync(root + path, 'utf8')
  for (const [, name] of source.matchAll(/\bclass\s+(\w+)\s+(?:extends\s+Stage\b|(?:extends\s+\w+\s+)?implements\s+World3D\b)/g)) {
    if (name === 'Stage') continue // the abstract base
    worlds.push(name === 'StoryStage' ? path.split(/[\\/]/)[0] + '/' + name : name)
    if (/new (?:Driver|NavGrid|Planner)\s*\(/.test(source)) assert.ok(live.includes(name), name + ' needs live collision coverage')
    if (live.includes(name)) assert.ok(fixtures.has(name), name + ' needs a collision fixture')
  }
}
assert.deepEqual(worlds.sort(), Object.values(policies).flatMap(names => names.split(' ')).sort(),
  'Classify the new world, register solids and test its routes. See docs/collisions.md')
console.log('Collision policy:', Object.keys(found).length, 'section lists and', worlds.length, '3D worlds')
