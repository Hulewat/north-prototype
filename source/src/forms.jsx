// A form field: its name lives inside the box. Empty, the name sits where you'd type, at full size, so the box says what
// goes in it; click in (or once it holds something) and the name steps up to the top left, smaller, and what you type sits
// under it. The name never goes away, so a filled field still says what it is. The box goes a shade darker while you're in
// it, never an outline. Something to fix is one short line in alert under the box; the box itself never turns red.
// The step up is the product's field.label timing (motion-spec.js); it moves on focus, not on the first letter, so the
// cursor never blinks on top of the name and the first letter never lands mid-move.
import React, { useId, useRef, useState } from "react";
import { SPEC } from "./motion-spec.js";

const T = SPEC.field[1].label[1]; // { duration, ease }

export function Field({ label, value, onChange, onKeyDown, onFocus, onBlur, multiline = false, rows = 3, error = "", inputRef, autoFocus, name, type = "text" }) {
  const id = useId(), own = useRef(null), ref = inputRef || own, [focus, setFocus] = useState(false);
  const up = focus || String(value ?? "").length > 0, Tag = multiline ? "textarea" : "input";
  return (
    <div className={`ff-w${error ? " is-error" : ""}`}>
      {/* the whole box is where you type: a click anywhere in it puts you in the field */}
      <div className={`ff${up ? " is-up" : ""}${focus ? " is-focus" : ""}${multiline ? " is-multi" : ""}`} style={{ "--ff-d": `${T.duration}s`, "--ff-e": `cubic-bezier(${T.ease.join(", ")})` }}
        onMouseDown={(e) => { if (e.target !== ref.current) { e.preventDefault(); ref.current && ref.current.focus(); } }}>
        <label className="ff-l" htmlFor={id}>{label}</label>
        <Tag id={id} ref={ref} className="ff-i" name={name} type={multiline ? undefined : type} value={value} rows={multiline ? rows : undefined} autoFocus={autoFocus}
          aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-e` : undefined}
          onChange={onChange} onKeyDown={onKeyDown}
          onFocus={(e) => { setFocus(true); onFocus && onFocus(e); }} onBlur={(e) => { setFocus(false); onBlur && onBlur(e); }} />
      </div>
      {error && <p className="ff-e" id={`${id}-e`} role="alert">{error}</p>}
    </div>);
}
