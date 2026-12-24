// LongText (longtext.jsx). Long content: one line (or `lines`), cut with an ellipsis. When it's cut, a click shows the whole of it in North's tooltip (the
// chat's .tip with DescTip, the one every description uses), under it, and a click anywhere else, Esc or a scroll closes it
// (Seth, Dec 17: "the long content needs truncate and clicking on it brings up a tooltip"; "why is this not the same tooltip": it's
// the tile's description tooltip, placed where that one opens, over the text). Text that fits is plain text: there's
// nothing to click. Inside something you open (a tile, a row) it's only cut, never a tooltip: that thing opens to show it whole
// (Seth, Dec 17: "nor can it have one on a clickable tile on a phone"). Used for a page's or a meeting's title: anything people
// write that can run long and isn't already a way in.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { DescTip } from "./visuals.jsx";
import { MCTX } from "./mmotion.js";
import { keepDates } from "./lib.js";

export function LongText({ as: Tag = "span", text, tip, lines = 1, className = "", style, ...rest }) { // tip: the whole text, when the line adds to it (a title's colon)
  const ref = useRef(null), [cut, setCut] = useState(false), [at, setAt] = useState(null);
  useLayoutEffect(() => { const e = ref.current; if (!e) return;
    // inside something you open (a tile, a row) it's only cut: that thing opens to show it whole, and a tap can't mean two things
    const inMove = !!(e.parentElement && e.parentElement.closest("button, a, [role='button']"));
    const look = () => setCut(!inMove && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1));
    look(); const ro = new ResizeObserver(look); ro.observe(e); return () => ro.disconnect(); }, [text, lines]);
  useEffect(() => { if (!at) return; const shut = () => setAt(null), off = (ev) => { if (!ref.current || !ref.current.contains(ev.target)) shut(); }, key = (ev) => { if (ev.key === "Escape") shut(); };
    addEventListener("pointerdown", off, true); addEventListener("keydown", key); addEventListener("scroll", shut, true); addEventListener("resize", shut);
    return () => { removeEventListener("pointerdown", off, true); removeEventListener("keydown", key); removeEventListener("scroll", shut, true); removeEventListener("resize", shut); }; }, [at]);
  const open = (ev) => { if (!cut) return; ev.stopPropagation(); ev.preventDefault(); if (at) { setAt(null); return; }
    const r = ref.current.getBoundingClientRect(), w = Math.min(300, innerWidth - 32), above = r.top > 150;
    // where a tile's description opens (App.jsx MetricTile, .mtile .mo-tip): over the text, 10px off it, its words on the text's
    // left edge (the tip's 14px padding and its edge, 16 to the left), as wide as its words up to 300; under it only at the screen's top
    setAt({ x: Math.max(16, Math.min(r.left - 16, innerWidth - w - 16)), y: above ? null : r.bottom + 10, b: above ? innerHeight - r.top + 10 : null, w }); };
  const clamp = lines > 1 ? { display: "-webkit-box", WebkitLineClamp: lines, WebkitBoxOrient: "vertical", overflow: "hidden" } : null;
  return (<>
    <Tag ref={ref} className={`lt${lines > 1 ? " is-lines" : ""}${cut ? " is-cut" : ""}${className ? ` ${className}` : ""}`} style={clamp || style ? { ...clamp, ...style } : undefined}
      {...(cut ? { onClick: open, role: "button", tabIndex: 0, "aria-expanded": !!at, title: undefined, onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") open(e); } } : {})} {...rest}>{keepDates(text) /* a date never breaks from its month (lint 46) */}</Tag>
    {createPortal(<AnimatePresence>{at && <motion.div key="lt" className="tip lt-tip" role="tooltip" style={{ left: at.x, top: at.y ?? "auto", bottom: at.b ?? "auto", maxWidth: at.w }}
      initial={{ opacity: 0, y: at.y != null ? -4 : 4, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: at.y != null ? -4 : 4, transition: { duration: 0.12 } }} transition={MCTX.D.tip}>{/* the description tooltip's own motion: rises 4px out of a 3px blur */}
      <DescTip text={tip || text} /></motion.div>}</AnimatePresence>, document.body)}
  </>);
}

// Dots: facts on one line kept apart by dots ("Renews Nov 14 · 30 seats, retention plan"). When the line wraps it breaks between facts, and the
// dot goes with the break: it never hangs at a line's end (Dec 23, the phone walk). Each dot sits in its fact's own left room, so the
// first on a line falls outside the box and is clipped
export const Dots = ({ t }) => { const p = String(t == null ? "" : t).split(" · "); return p.length < 2 ? <>{keepDates(t)}</> : <span className="facts">{p.map((x, i) => <span key={i}>{keepDates(x)}</span>)}</span>; };
