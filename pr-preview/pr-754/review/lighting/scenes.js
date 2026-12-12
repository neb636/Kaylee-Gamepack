// On Pages the comparison lives two folders inside the PR build. Locally it owns the root.
export const base = new URL('.', import.meta.url).pathname.endsWith('/review/lighting/') ? '../../' : '/pr-preview/thai/'
export const scenes = [
  ['map', 'Thailand map', 'hub/map', 'Turn the map'],
  ['city', 'Bangkok', 'hub/bangkok', 'Turn the city'],
  ['hall', 'Mall hall', 'mall-trip/hall', 'Walk across the hall'],
  ['barber', 'Barber', 'mall-trip/barber', 'Grow and cut hair'],
  ['boat', 'Boat trip', 'boat-trip/bay', 'Steer across the bay'],
  ['rice', 'Rice farm', 'nan-trip/rice?round=plant', 'Plant rice'],
  ['farm', 'Mushrooms', 'nan-trip/mushrooms', 'Mist the rack'],
  ['start', 'Upstairs', 'boat-trip', 'Open the trip', 'boat'],
  ['krabi', 'Krabi map', 'boat-trip/map', 'Turn the map', 'boat'],
  ['crop', 'Harvest', 'nan-trip/rice?round=harvest', 'Cut rice', 'rice'],
  ['pick', 'Picking', 'nan-trip/mushrooms?round=2', 'Pick mushrooms', 'farm'],
]
export const link = (id, look) => base + '?study=' + look + '#/world/thailand/' + scenes.find((s) => s[0] === id)[2]
