// North Mobile's motion fundamentals: desktop's own (App.jsx SPEC.open), so the phone moves like the desktop does.
//  · A thing that opens is the same thing growing: its box grows from where it sat, and its name and number are the same
//    words getting bigger and moving into place (real font sizes, never a scale, so nothing stretches).
//  · What's new arrives after a beat, row by row, each rising 6px out of a 3px blur.
//  · Closing is the opening backwards, a little quicker: the new things go first, all at once, then it folds back into place
//    and the tile it came from is simply there again.
import { T } from "./mtune.js";
export const EASE_OPEN = [0.32, 0.72, 0, 1];
export const tOpen = () => ({ duration: T.open, ease: EASE_OPEN });
export const tClose = () => ({ duration: T.close, ease: EASE_OPEN });
export const tContent = () => ({ duration: 0.3, ease: [0.22, 1, 0.36, 1] });
export const ITEM = { hidden: { opacity: 0, y: 10, filter: "blur(3px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } };
export const LIST = () => ({ hidden: {}, show: { transition: { delayChildren: T.contentDelay, staggerChildren: T.stagger } }, gone: { opacity: 0, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } } }); // leaving: together, quick but seen (0.1 read as a pop on a page of text)
// where a tile or card sits, and where its name and number sit inside it, in the phone's own coordinates
// (in its own pixels: a phone drawn smaller, as the phone stage does on a short screen, still opens from the right place)
const typeOf = (el, box, k) => { if (!el) return null; const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
  return { t: (r.top - box.top) / k, l: (r.left - box.left) / k, fs: parseFloat(cs.fontSize), lh: cs.lineHeight, color: cs.color }; };
export function measure(el, labSel, valSel) {
  const o = el && el.closest(".mx"); if (!el || !o) return null;
  const r = el.getBoundingClientRect(), b = o.getBoundingClientRect(), k = (o.offsetWidth && b.width / o.offsetWidth) || 1;
  return { t: (r.top - b.top) / k, l: (r.left - b.left) / k, w: r.width / k, h: r.height / k, W: b.width / k, H: b.height / k,
    lab: typeOf(labSel && el.querySelector(labSel), r, k), val: typeOf(valSel && el.querySelector(valSel), r, k), html: el.innerHTML, cls: el.className };
}
// what desktop's charts read from their motion context (tooltips, piano-key ticks), so they can be drawn on the phone
import { bezier } from "./lib.js";
export const MCTX = { E: bezier([0.16, 1, 0.3, 1]), spread: 0.55, D: { tip: { type: "spring", visualDuration: 0.35, bounce: 0.1 }, tipFollow: { type: "spring", visualDuration: 0.22, bounce: 0 }, keys: { lift: 23, spread: 7, stiffness: 450, damping: 22 } } };
