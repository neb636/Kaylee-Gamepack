// An animal that is a whole build of its own (the tiger cub, the panda cub, the pony...) hands the rig its pieces as
// a kit. animal.ts asks the kit for each piece where it would have built the plain one, so a new animal is one file
// with a kit at the bottom and one line in kits.ts. Nothing in buildAnimal changes.
import type { BufferGeometry, Group } from 'three'
import type { Bag } from '../dispose'
import type { V3 } from '../geo'
import type { Frame, Rig } from './animal'
import type { WalkStyle } from './gait'
import type { EyeProps, Look, Outfit } from './look'

type Parts = BufferGeometry[]

/** Baked parts for one pivot: `outlined` ones glow round their edge, `plain` ones are markings lying on them. */
export interface KitParts {
  outlined: Parts
  plain?: Parts
}

export interface KitFace extends KitParts {
  /** Where the mouth is (head-local): the resting mouth and the talking one sit here. */
  mouth: V3
  /** The resting mouth, built round the origin. */
  rest?: Parts
  /** `rig`: the rig's own smile, open mouth or row of teeth (by the look) at `mouth`, in place of `rest`. */
  smile?: 'rig'
  /** The animated mouth (mouth.ts) can be traced on this muzzle when a scene asks for an expression. */
  expressive?: boolean
  /** The surface to trace it on, when something on the head hangs in front of the mouth (an elephant's trunk). */
  mouthOn?: BufferGeometry
  /** Locks that swing on their own pivot at the top of the head. */
  mane?: Parts
  /** The surfaces the eyes are laid on, when not everything on the head (a dragon's whiskers and fins are in the way). */
  eyesOn?: Parts
}

export interface SpeciesKit {
  frame?(look: Look, eye: EyeProps): Frame
  /** The torso, with its legs unless `leg` gives them their own hips. */
  body(look: Look, round: V3): KitParts & { tail?: Parts; tailRoot?: V3 }
  /** One arm, in its shoulder pivot's space (`side` -1 left, 1 right). */
  arm(look: Look, side: number): KitParts
  /** One leg on a hip pivot of its own (body-local `pivot`), so it strides and reaches forward to sit. */
  leg?(look: Look, side: number): KitParts & { pivot: V3 }
  head(look: Look, f: Frame, o: { eye: EyeProps; hatted: boolean }): KitFace
  /** A tail that isn't part of the body's build. */
  tail?(look: Look): { parts: Parts; root: V3 }
  clothes?: {
    /** Tops that follow this round body (roundBody.ts) instead of the rig's straight one. */
    fitted?: readonly Outfit[]
    /** The top and sleeves are meshes of their own, named `<tailored>-top` and `<tailored>-sleeve`, and a shirt's
     *  buttons and pocket follow its taper. */
    tailored?: string
    /** A fitted blouse can bring a collar and cuffs cut for its own neckline and arms. */
    blouse?: {
      trim(H: number, round: V3): Parts
      sleeve(color: string, H: number, side: number): BufferGeometry
    }
    /** A skirt below a dress bodice or separate top. */
    skirt?(color: string, H: number, round: V3, band?: string): Parts
    /** A scarf fitted to the neckline, clear of the muzzle. */
    scarf?(color: string, H: number, round: V3): Parts
    /** Fit the entire garment, including its trim, around the torso and arms. */
    scale?: { top: V3; sleeve: number }
    /** Its own top in place of all the rig's clothes, as a mesh named `<name>-top`. */
    top?: { name: string; build(look: Look, color: string): BufferGeometry }
  }
  /** A high brow: a cap tips back to stay above it. */
  highBrow?: boolean
  /** Glasses on wide cheeks: how far the rims stand off the face and the bridge (head radii), and their lean. */
  glasses?: { out: number; bridge: number; tilt: number }
  /** The slope of the muzzle under the resting mouth and the talking one (radians). */
  mouthTilt?(look: Look): { rest?: number; talk?: number }
  /** How the resting mouth moves with the voice, when it isn't the rig's. */
  voice?(look: Look, o: { mouth: Group; R: number; bag: Bag }): Rig['expression']
  /** A bill in two halves on the mouth, in place of a talking mouth. */
  beak?(look: Look, R: number, bag: Bag): NonNullable<Rig['beak']>
  /** The animated mouth's resting shape (mouth.ts), when not the plain smile. */
  lips?: 'pony'
  /** The wave that goes out to the side, clear of wide cheeks: the arm's pitch, how far it lifts and how much it
   *  flutters (radians), where they aren't the usual. */
  wave?: { pitch?: number; lift?: number; flap?: number }
  armLiftScale?: number
  walkStyle?: WalkStyle
  /** Body radius as a part of the height (before `chub`), when not the rig's 0.16. */
  radius?: number
}
