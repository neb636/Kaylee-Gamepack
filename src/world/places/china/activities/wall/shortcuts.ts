// An experiment: the Great Wall drawn with nothing simplified far off. Every wall sector in full with its steps,
// merlons and ink line out to the haze, and every tree on every slope a full 3D tree instead of a crown picture past
// 125 m. `?lod=1` brings the far-off shortcuts back (simple far sectors, crowns), to compare on the same build.
// (Things past the haze, and behind the camera, are still left out: they can't be seen.)
import { flag } from '../../../../engine3d/flags'

/** True with `?lod=1`: far sectors drawn simply and far trees as crowns (fade.ts, crowns.ts). */
export const SHORTCUTS = flag('lod') === '1'
