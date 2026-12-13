/** The smallest her finger's target may be, in px (AGENTS.md, rule 4): 64 on a phone, 88 on an iPad or a Mac. Pass the
 *  play area's size when you have it; otherwise it's the window's. */
export const tapMin = (w = window.innerWidth, h = window.innerHeight) => (Math.min(w, h) < 500 ? 64 : 88)
