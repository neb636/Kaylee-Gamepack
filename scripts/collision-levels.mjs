// Production constructors and starting sections for the collision checks.
export const levels = [
  ['poles/activities/night/fly', 'FlyWorld', { leg: 'north', visited: [] }],
  ['thailand/activities/nan-trip/drive/mountain', 'NanDrive', 'city'],
  ['thailand/activities/nan-trip/cup/race', 'KartRace', { track: 'forest', result: 'win', packed: [], again: false }],
  ['canada/activities/canoe/paddle', 'RedCanoe', { section: 'glide' }],
  ['canada/activities/whales/watch', 'WhaleWatch', { section: 'grey' }],
  ['canada/activities/bike/ride', 'MountainBike', { section: 'green', trail: 'green' }],
  ['thailand/activities/hub/house', 'House', { section: 'downstairs' }],
  ['thailand/activities/hub/house', 'House', { section: 'upstairs' }],
  ['thailand/activities/mall-trip/hall/hall', 'Hall', { socks: 'pink', done: [], from: '', hungry: false }],
  ['thailand/activities/mall-trip/harborland/frame', 'BigFrame', { at: 'out', socks: 'pink' }],
  ['thailand/activities/boat-trip/bay/bay', 'Bay', { section: 'bay', ribbons: ['pink'], packed: [], stops: [], photos: [], album: [], found: [] }],
  ['thailand/activities/boat-trip/race/race', 'Race', { section: 'race', ribbons: ['pink'], packed: [], lap: 1, again: false }],
  ['thailand/activities/samet-trip/island/island', 'SametIsland', { at: 'nadan', flags: [], time: null }],
  ['thailand/activities/samet-trip/jetski/jetski', 'JetSki', { round: 'story' }],
  ['thailand/activities/nan-trip/salt/salt3d', 'SaltHut', { round: 'story' }],
  ['china/activities/wall/world', 'WallWorld', { section: 'story', seed: 7, tower: 0, lanterns: 0, ease: 0 }],
]
