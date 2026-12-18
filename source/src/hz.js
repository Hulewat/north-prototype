// The hierarchy (DESIGN-RULES "Hierarchy"; Seth, Dec 16-17). A page that's been walked onto the foundation wears html.hz while it's
// open: useHierarchy() in its component. Counted, so a page leaving while the next arrives (turn()) never strips the layer from the
// one arriving. ?h=0 shows any page without it (to compare), ?h=1 turns it on everywhere (to see what a page not yet walked needs:
// lint 26 and 27 read it). Before the first paint, so a page never lands one frame late.
import { useLayoutEffect, useSyncExternalStore } from "react";
import { C } from "./lib.js";
let held = 0, layer = false; const subs = new Set();
const sync = () => { const q = location.search, on = !/[?&]h=0\b/.test(q) && (held > 0 || /[?&]h=1\b/.test(q)); document.documentElement.classList.toggle("hz", on); if (on !== layer) { layer = on; subs.forEach((f) => f()); } };
// for a part that sets a word's colour inline (a tile's figure animates it): is the page it's on wearing the layer?
export const useLayerOn = () => useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => layer, () => false);
// a colour by role: on a page that wears the layer, navy that only says "on pace" is a word (graphite); status colours stay
export const roleOf = (c, on) => (on && String(c || C.navy).toLowerCase() === C.navy.toLowerCase() ? C.graphite : c || C.navy);
// a page drawn inline (the Dashboard, in App.jsx) wears it by mounting this inside itself: on as it comes in, off as it goes
export function Hz({ on = true }) { useHierarchy(on); return null; }
// leaving settles after this commit (a microtask, still before the paint): a walked page replacing another (the Dashboard to Company
// Health) keeps the layer on, never off and on again in one commit, which re-drew the arriving page mid-turn (north-turns: Company
// Health started moving 0.9s late at 2560)
export function useHierarchy(on = true) { useLayoutEffect(() => { if (!on) return; held++; sync(); return () => { held--; queueMicrotask(sync); }; }, [on]); }
