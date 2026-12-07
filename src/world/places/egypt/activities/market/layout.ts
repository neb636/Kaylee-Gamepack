// Where things stand at Miu's stall, shared by the drawn scene (Scene.tsx) and the play layer (Market.tsx), so the
// customer stands behind the counter the scene draws and Miu sits on its top. Heights are % of the screen's height from
// its bottom (cqh of the full-screen box); sides are % of its width (cqw).
//
// One camera: we stand behind Miu's counter at eye level, looking across it at the market street. The counter's top
// runs from `back` (its far edge) down to `lip` (its front edge); below the lip is the cloth on its front.

export interface MarketLayout {
  /** The counter's far edge: the customer is hidden below it. */
  back: number
  /** The counter's front edge (the top of the cloth on its front). */
  lip: number
  /** Where the far side of the street stands (the houses' and stalls' feet). */
  street: number
  /** The customer, behind the counter on the left: `height` cqh, but no wider than `maxW` cqw allows, with `hide` of
   *  it below the counter's back edge. The hippo and the fennec are short: they stand `hippoHide` hidden, so their smiles show. */
  customer: { left: number; height: number; maxW: number; hide: number; hippoHide: number }
  /** Miu, sitting on the counter on the right (`bottom` cqh, `height` cqh but at most `maxW` cqw tall). */
  miu: { right: number; bottom: number; height: number; maxW: number }
}

export const WIDE: MarketLayout = {
  back: 33,
  lip: 6,
  street: 50,
  customer: { left: 3, height: 54, maxW: 40, hide: 0.33, hippoHide: 0.2 },
  miu: { right: 3, bottom: 23, height: 33, maxW: 26 },
}

export const TALL: MarketLayout = {
  back: 30,
  lip: 5,
  street: 43,
  customer: { left: 2, height: 30, maxW: 48, hide: 0.37, hippoHide: 0.24 },
  miu: { right: 2, bottom: 23, height: 19, maxW: 36 },
}

export const marketLayout = (wide: boolean) => (wide ? WIDE : TALL)

/** The customer's height as CSS, and where their feet are (below the counter's back edge). */
export function customerSpot(lay: MarketLayout, short: boolean) {
  const c = lay.customer
  const height = `min(${c.height}cqh, ${c.maxW}cqw)`
  return { height, bottom: `calc(${lay.back}cqh - ${short ? c.hippoHide : c.hide} * ${height})` }
}
