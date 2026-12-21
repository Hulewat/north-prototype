// Buttons down one list are one width, the widest one's (DESIGN-RULES "Buttons in a list"; Seth, Dec 20: "can we have the buttons
// be the same width. and just set the rule"). A list measures its own: each row's move at its natural width, then all of them take
// the widest, so the column of moves reads as one edge and one size whatever each says. It measures again when its rows change.
import { useLayoutEffect } from "react";
export function useEqualWidth(ref, sel = ".rt-b") {
  useLayoutEffect(() => { const el = ref.current; if (!el) return; let raf = 0, busy = false;
    const fit = () => { busy = true; const bs = [...el.querySelectorAll(sel)].filter((b) => b.offsetParent !== null);
      bs.forEach((b) => (b.style.minWidth = "")); const w = Math.max(0, ...bs.map((b) => b.getBoundingClientRect().width));
      if (bs.length > 1) bs.forEach((b) => (b.style.minWidth = `${Math.ceil(w)}px`)); busy = false; };
    const later = () => { if (busy) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
    fit(); const mo = new MutationObserver(later); mo.observe(el, { childList: true, subtree: true, characterData: true });
    addEventListener("resize", later); document.fonts && document.fonts.ready.then(later);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); removeEventListener("resize", later); }; }, []);
}
