# Collision rules for every level

Apply these when adding or changing a level, character route, prop, vehicle, camera or film. Review the
space a moving object occupies, including the outside of turns, overhangs and the start and end poses.

## Build the set

- Each 3D world exposes its active `CollisionWorld`. Use `bag.collisions` or the active floor's NavGrid.
  Use a separate index per set or floor. A cut between locations has no travel in between.
- Register solid parts alongside the geometry, before merging or instancing. Use meters, +Y up, a stable
  name, and real dimensions: at a car's or a walker's height, only as wide as what's drawn there. Use `disc` for an upright cylinder, `box` for a yawed box with half extents,
  and `ball` for a sphere. A tree normally needs both trunk and crown. A shop needs the awning too.
  Keep registered shapes immutable. Rebuild dynamic blockers when doors or furniture change.
- Default to all layers. Limit a shape to `WALK`, `DRIVE`, `CAMERA` or `FILM` where the interaction differs.
  For example, the mall's climbing frame excludes floor traffic while the children climb inside.
  Paint, distant scenery outside the playable area and touch effects need no collider.
- Before generating scenery, reserve each route with `corridor` or `protect`. Use the actual road samples,
  or overlapping oriented boxes from the same pose function used in play. Allow for turns, elevation and
  clearance. If any part fails `fits`, move or skip the entire candidate. Register fixed props even on a
  bad placement so verification reports it. Fix the source mark or placement when it fails.

## Move through it

- Check a whole step with `sweep`. Use `blocked` for a single pose. Resolve player input by sliding,
  stopping or bouncing gently. Allow an overlapping start to move out. Route companions around obstacles.
  Use NavGrid for floors and supply a checked segment function to the island Planner.
- Give Driver the active world, hull offsets, radius, height and terrain elevation. Keep authored game rules
  for terrain, water, soft banks, jumps and intentional interactions. For a lane or 2D game, check the
  swept footprint in its own coordinates and test the fast crossing case. Keep Three inside the 3D bundle.
- For authored shots use FilmActor, or send the actual motion to `filmStep` with the actor's height.
  Check rides in world coordinates. For vehicle choreography protect the vehicle envelope as well.
  Keep the shot timing fixed. Never silently steer a cutscene away from its mark.
- Use `?debug=collisions` before the hash to inspect solids (green), protected paths (blue), clearance
  warnings (yellow) and hits (red). Empty maps, tabletop toys and constrained activities can legitimately
  have no world solids. Revisit that decision whenever movement or scenery changes.

## Before opening a PR

1. Review new or renamed section IDs in `scripts/collision-sections.json` against the game's section
   definitions. The inventory covers 2D and 3D, including new levels inside an existing trip.
2. Classify each concrete 3D world in `scripts/collision-policy.mjs`. Add a production start in
   `scripts/collision-levels.mjs` for free travel and driving. For a new movement system, add an executable
   route or movement check. Explain any special interaction or exemption in the PR.
3. Exercise every authored route and seed variant in `scripts/check-collisions.mjs` or the browser playback
   in `scripts/check-collision-films.mjs`. Include a failure case, like returning the original tree to Sai Kaew.
   When changing an existing set, make sure its movement and geometry both participate in the test.
4. Run `npm run verify` for the policy, math, real set builders and normal repository checks.
   `npm run collisions` runs just the geometry and policy checks. `npm run collisions:films` runs the
   Chromium checks used by CI, including both story registries, without needing a GPU.

The checks measure registered shapes and the paths exercised by the fixtures. They cannot infer solidity
from arbitrary meshes, spot every direct transform assignment or certify every possible input. Review
those changes alongside the automated checks.
