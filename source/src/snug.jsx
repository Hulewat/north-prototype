// A message's bubble is as wide as its words. A box that wraps keeps its full max width in CSS, whatever the lines come to, so a
// message two or more lines long sat with an empty strip on its right (Seth, Dec 22: "why is the line width so pushed over"). The
// lines fill first (shell.html: text-wrap pretty, so none ends on one lone word), then the box takes the widest one. It measures
// again when the words, the room or the fonts change.
import React, { useLayoutEffect, useRef } from "react";
export function Snug({ as: T = "span", words, children, ...rest }) {
  const ref = useRef(null);
  useLayoutEffect(() => { const el = ref.current; if (!el || !el.parentElement) return; let room = -1;
    const fit = () => { el.style.width = ""; const box = el.getBoundingClientRect(), k = box.width / el.offsetWidth || 1, r = document.createRange(); r.selectNodeContents(el);
      const rs = [...r.getClientRects()].filter((x) => x.width > 0); if (!rs.length) return; // k: it may be arriving at 98%
      const words = (Math.max(...rs.map((x) => x.right)) - Math.min(...rs.map((x) => x.left))) / k, cs = getComputedStyle(el), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      if (words + pad < el.offsetWidth - 1) el.style.width = `${Math.ceil(words + pad) + 1}px`; };
    const ro = new ResizeObserver(() => { const w = el.parentElement && el.parentElement.clientWidth; if (w !== room) { room = w; fit(); } }); ro.observe(el.parentElement);
    fit(); let on = true; document.fonts && document.fonts.ready.then(() => on && fit());
    return () => { on = false; ro.disconnect(); }; }, [words]); // words: what it says, so a chat drawing again doesn't measure every message
  return <T ref={ref} {...rest}>{children}</T>;
}
