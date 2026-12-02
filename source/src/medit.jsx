// North Mobile's text field. Not a <textarea>: iOS Safari puts its AutoFill strip (passwords, cards, location) over the keyboard
// for any form field, whatever autocomplete says. An editable area of plain text (as Claude's own web app uses) doesn't get it,
// so the keyboard comes up clean. It grows with what you write (the bar it sits in caps it and scrolls), Return sends, Shift +
// Return is a new line, pasting brings in plain text only. data-kb tells the app to lift itself with the keyboard (mobile.jsx)
import React, { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { motion } from "motion/react";

export const Editable = forwardRef(function Editable({ value, onChange, onEnter, placeholder, className = "", style, onFocus, onBlur, onKeyDown }, ref) {
  const el = useRef(null);
  useImperativeHandle(ref, () => el.current);
  const read = (e) => { const t = e.innerText.replace(/\n$/, ""); return t.trim() === "" && !t.includes(" ") ? "" : t; };
  // what's on the page follows the value when it changes from outside (cleared after sending, a hint written in)
  useLayoutEffect(() => { const e = el.current; if (!e) return; if (read(e) !== value) { e.textContent = value; if (!value) e.innerHTML = "";
    // written in while you're in the field (a name picked after @): the caret goes to the end, where you'd carry on typing
    if (value && document.activeElement === e) { try { const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch (x) {} } } }, [value]);
  return (
    <div ref={el} className={`ed ${className}`} style={style} contentEditable="plaintext-only" suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={placeholder} data-ph={placeholder} data-kb=""
      enterKeyHint="send" autoCorrect="on" autoCapitalize="sentences" spellCheck inputMode="text" tabIndex={0}
      onInput={(e) => { const t = read(e.currentTarget); if (!t) e.currentTarget.innerHTML = ""; onChange(t); }}
      onKeyDown={(e) => { if (onKeyDown) onKeyDown(e); if (e.defaultPrevented) return; if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); onEnter && onEnter(); } }}
      onPaste={(e) => { e.preventDefault(); const t = e.clipboardData.getData("text/plain"); document.execCommand("insertText", false, t); }}
      onFocus={onFocus} onBlur={onBlur} />);
});
export const MotionEditable = motion.create(Editable);
