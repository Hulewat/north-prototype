// The hierarchy (DESIGN-RULES "Hierarchy"; Seth, Dec 16-17). A page that's been walked onto the foundation wears html.hz while it's
// open: useHierarchy() in its component. Counted, so a page leaving while the next arrives (turn()) never strips the layer from the
// one arriving. ?h=0 shows any page without it (to compare), ?h=1 turns it on everywhere (to see what a page not yet walked needs:
// lint 26 and 27 read it). Before the first paint, so a page never lands one frame late.
import { useLayoutEffect } from "react";
let held = 0;
const sync = () => { const q = location.search, on = !/[?&]h=0\b/.test(q) && (held > 0 || /[?&]h=1\b/.test(q)); document.documentElement.classList.toggle("hz", on); };
export function useHierarchy(on = true) { useLayoutEffect(() => { if (!on) return; held++; sync(); return () => { held--; sync(); }; }, [on]); }
