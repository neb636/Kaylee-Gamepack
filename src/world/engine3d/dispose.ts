import { CollisionWorld } from './collisions'
import type { Directions } from './characters/living/directions'
// Everything one mount of the house creates (geometries, per-mount materials and textures) goes in its bag, and the bag
// is emptied when the house unmounts. Shared materials (toon.ts, glow.ts) live for the whole visit and stay out.
export class Bag {
  collisions = new CollisionWorld()
  /** Everyone built into this scene gets a living face (characters/living/) and acts out these lines: give it with the
   *  bag, before they're built. Koh Samet's scenes do, as the try-out; everywhere else keeps the nine expressions. */
  constructor(readonly living: Directions | null = null) {}
  private items = new Set<{ dispose(): void }>()
  add<T extends { dispose(): void }>(item: T): T {
    this.items.add(item)
    return item
  }
  dispose() {
    for (const item of this.items) item.dispose()
    this.items.clear()
  }
}
