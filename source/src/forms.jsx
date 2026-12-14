// A form field: its name lives inside the box. Empty, the name sits where you'd type, at full size, so the box says what
// goes in it; click in (or once it holds something) and the name steps up to the top left, smaller, and what you type sits
// under it. The name never goes away, so a filled field still says what it is. The box has a hairline edge in every state and
// goes a shade darker while you're in it. Something to fix is one short line in alert under the box; the box never turns red.
// What you type wraps and the box grows down with it, a line at a time (up to eight, then it scrolls), so a longer answer is
// read whole instead of running off sideways. Enter still sends a one-line field; a multiline one takes new lines.
// The step up is the product's field.label timing (motion-spec.js); it moves on focus, not on the first letter, so the
// cursor never blinks on top of the name and the first letter never lands mid-move. Growing uses the same timing.
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { SPEC } from "./motion-spec.js";

const T = SPEC.field[1].label[1]; // { duration, ease }
const LINE = 20, PAD = 32; // shell.html .ff-i: 20px lines, 24 above and 8 below

export function Field({ label, value, onChange, onKeyDown, onFocus, onBlur, multiline = false, rows = 3, error = "", inputRef, autoFocus, name, type = "text" }) {
  const id = useId(), own = useRef(null), ref = inputRef || own, [focus, setFocus] = useState(false);
  const up = focus || String(value ?? "").length > 0, area = multiline || type === "text"; // an email or a number stays one line
  // the box takes the height of what's in it: measured at no height, then eased from where it was to where it needs to be
  const fit = () => { const t = ref.current; if (!t || t.tagName !== "TEXTAREA") return; const was = t.style.height;
    t.style.transition = "none"; t.style.height = "0px"; const h = t.scrollHeight; t.style.height = was; void t.offsetHeight; t.style.transition = ""; t.style.height = h + "px"; };
  useLayoutEffect(fit, [value]);
  useEffect(() => { const t = ref.current; if (!t || !window.ResizeObserver) return; let w = t.clientWidth;
    const ro = new ResizeObserver(() => { if (t.clientWidth !== w) { w = t.clientWidth; fit(); } }); ro.observe(t); return () => ro.disconnect(); }, []); // narrower, it re-wraps
  const Tag = area ? "textarea" : "input";
  return (
    <div className={`ff-w${error ? " is-error" : ""}`}>
      {/* the whole box is where you type: a click anywhere in it puts you in the field */}
      <div className={`ff${up ? " is-up" : ""}${focus ? " is-focus" : ""}${multiline ? " is-multi" : ""}`} style={{ "--ff-d": `${T.duration}s`, "--ff-e": `cubic-bezier(${T.ease.join(", ")})` }}
        onMouseDown={(e) => { if (e.target !== ref.current) { e.preventDefault(); ref.current && ref.current.focus(); } }}>
        <label className="ff-l" htmlFor={id}>{label}</label>
        <Tag id={id} ref={ref} className="ff-i" name={name} type={area ? undefined : type} value={value} rows={area ? 1 : undefined} autoFocus={autoFocus}
          style={multiline ? { minHeight: rows * LINE + PAD } : undefined}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined}
          onChange={(e) => { if (area && !multiline && /\n/.test(e.target.value)) e.target.value = e.target.value.replace(/\s*\n+\s*/g, " "); onChange && onChange(e); }} /* a pasted list stays one line */
          onKeyDown={(e) => { if (area && !multiline && e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) e.preventDefault(); onKeyDown && onKeyDown(e); }}
          onFocus={(e) => { setFocus(true); onFocus && onFocus(e); }} onBlur={(e) => { setFocus(false); onBlur && onBlur(e); }} />
      </div>
      {error && <p className="ff-e" id={`${id}-e`} role="alert">{error}</p>}
    </div>);
}
