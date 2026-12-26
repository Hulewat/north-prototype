// GrowField: a field you write a sentence in (a comment, a note, an answer, what to change). It's one line until you need more, then it grows
// down as you type; it never runs off sideways (Seth, Dec 23: "typing inside add more it should expand height"). Enter sends (its form, or
// what onKeyDown does), Shift+Enter doesn't break a line: what's written here is one note. What sits beside it (a face, Send) stays
// on its last line ("plus sign and add should stay on the bottom when it grows"): the row it's in lines up at its foot.
// A name, a search and a number are one line: those stay an input. The chat bars have their own (App.jsx, chat.jsx, medit.jsx)
import React, { forwardRef, useLayoutEffect, useRef } from "react";

// LetterField: a message or an email you're about to send. All of it shows, always: it's as tall as its words (never under `rows`), and Enter breaks a line.
// Six boxes were a fixed three or four lines, so the note to the whole team ended mid-line at "from today" (overnight, Dec 26)
export function LetterField({ rows = 3, value, ...rest }) {
  const ref = useRef(null), fit = () => { const t = ref.current; if (!t) return; t.style.height = "auto"; t.style.height = `${t.scrollHeight + t.offsetHeight - t.clientHeight}px`; };
  useLayoutEffect(fit, [value]);
  useLayoutEffect(() => { const t = ref.current; let w = t.offsetWidth; const ro = new ResizeObserver(() => { if (t.offsetWidth !== w) { w = t.offsetWidth; fit(); } }); ro.observe(t); return () => ro.disconnect(); }, []);
  return <textarea ref={ref} rows={rows} value={value} {...rest} style={{ overflow: "hidden", ...rest.style }} />;
}

export const GrowField = forwardRef(function GrowField({ value, onChange, onKeyDown, className = "", ...rest }, out) {
  const ref = useRef(null), set = (el) => { ref.current = el; if (typeof out === "function") out(el); else if (out) out.current = el; };
  useLayoutEffect(() => { const t = ref.current; if (!t) return; t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; }, [value]);
  return <textarea ref={set} rows={1} className={`grow ${className}`.trim()} value={value} {...rest}
    onChange={(e) => { if (/\n/.test(e.target.value)) e.target.value = e.target.value.replace(/\s*\n\s*/g, " "); onChange(e); }}
    onKeyDown={(e) => { if (onKeyDown) onKeyDown(e); if (e.key === "Enter" && !e.nativeEvent.isComposing && !e.defaultPrevented) { e.preventDefault(); const f = e.currentTarget.form; if (f) f.requestSubmit(); } }} />;
});
