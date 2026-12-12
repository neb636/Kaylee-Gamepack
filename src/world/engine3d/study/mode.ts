// Only on the requested routes in a PR preview build. No saved preference.
export function stage() {
  const path = location.hash.split('?')[0].split('#/world/thailand/')[1]
  switch (path) {
    case 'hub/map':
      return 'map'
    case 'hub/bangkok':
      return 'city'
    case 'mall-trip/barber':
      return 'barber'
    case 'mall-trip/hall':
      return 'hall'
    case 'nan-trip/rice':
      return 'rice'
    case 'nan-trip/mushrooms':
      return 'farm'
    case 'boat-trip/map':
      return 'krabi'
    case 'boat-trip':
    case 'boat-trip/invite':
    case 'boat-trip/pack':
    case 'boat-trip/goodbye':
      return 'home'
    case 'boat-trip/pier':
    case 'boat-trip/bay':
    case 'boat-trip/village':
    case 'boat-trip/cave':
    case 'boat-trip/hong':
    case 'boat-trip/nail':
    case 'boat-trip/sunset':
      return 'bay'
    default:
      return null
  }
}

export type Stage = NonNullable<ReturnType<typeof stage>>
const request =
  import.meta.env.VITE_OFFLINE_PREVIEW === true && typeof location !== 'undefined' && stage()
    ? new URLSearchParams(location.search).get('study')
    : null
export const preview = request === 'sun' || request === 'moon' || request === 'soft' || request === 'ink' ? request : null
export const lighting = preview === 'sun' || preview === 'moon'
