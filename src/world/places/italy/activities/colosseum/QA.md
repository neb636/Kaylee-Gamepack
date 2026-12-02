# Colosseum visual QA

## 2026-12-01: redrawn by hand

Every generated picture is gone (`docs/art.md`): the stands and tunnels are `scenes/ArenaScene.tsx`, Gino and the
tortoise are puppets, the horn and Cesare's sticker are SVG, and the emoji are drawn icons. Checked in Chromium with
touch input: the story, the ropes, the doors, the finale and the payoff at 1180×820; the story, ropes and finale at
820×1180; the ropes and finale at 844×390; the ropes at 390×844. The robot runs `colosseum-ropes`, `colosseum-doors`
and `colosseum-wave` (`qa.mjs`) play the three verbs. Not yet looked at in WebKit or on a real iPad.
