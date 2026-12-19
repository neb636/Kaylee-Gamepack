// The labs' UI kit: the pieces every lab shares, used by the web labs (src/world/labs/, thailand/lab/) and by the lab
// tabs in DimSum (.dimsum/extensions/lab/), which bundles this folder. So it imports React and itself only, never the
// game (scripts/bake.test.mjs checks), and its look lives in ui.css behind --lab-* tokens.
export * from './icons'
export * from './controls'
export * from './surfaces'
export * from './layout'
