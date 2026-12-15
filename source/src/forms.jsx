// A form field: its name lives inside the box. Empty, the name sits where you'd type, at full size, so the box says what
// goes in it; click in (or once it holds something) and the name steps up to the top left, smaller, and what you type sits
// under it. The name never goes away, so a filled field still says what it is. The box has a hairline edge in every state and
// goes a shade darker while you're in it. The box never turns red.
// What you type wraps and the box grows down with it, a line at a time (up to eight, then it scrolls), so a longer answer is
// read whole instead of running off sideways. Enter still sends a one-line field; a multiline one takes new lines.
// The step up is the product's field.label timing (motion-spec.js); it moves on focus, not on the first letter, so the
// cursor never blinks on top of the name and the first letter never lands mid-move. Growing uses the same timing.
//
// Kinds (North · Form field in Figma, Dec 14): one field, set up for what goes in it, never a new component.
//   email    lowercase, no spaces. After the @ the company domain is a Tab away; a slip in a common domain is fixed the same way
//   phone    formats as you type, from anything pasted. Starts at +1; type + (or paste a code) and it becomes that country;
//            tap the code to pick one. Says how many digits are missing
//   amount   the $ in front, commas as you type, figures that line up; 40k and 1.2m expand
//   percent  the % right against the number
//   select   a chevron; open, the field becomes the top of North's menu and the options grow down out of it. A long list
//            narrows as you type
// A line under a field always leads to the fix: when North can make it, the line is the fix ("Use heather@gmail.com", a tap
// or Tab); when only you can, it says what to do ("Add one more digit."). Grey describes the field; the answer is North's
// dark grey (--ink, #545454), the grey of a menu's other options. No icons: the name already says what goes in (an envelope beside
// "Email" says it twice, and at the size it needs it reads as a toy; Seth, Dec 14)
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { SPEC } from "./motion-spec.js";

const T = SPEC.field[1].label[1], MO = SPEC.menu[1].open[1]; // { duration, ease }
const LINE = 20, PAD = 32; // shell.html .ff-i: 20px lines, 24 above and 8 below

const Chev = () => <svg className="ff-ch" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 7.75L10 12.75L15 7.75" /></svg>;
const Tick = () => <svg className="ff-tk" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 8.3L7 10.7L11.5 5.5" /></svg>;

// ---- phone: the country codes people at Fello reach most, the US and Canada first
export const COUNTRIES = [["United States", "1"], ["Canada", "1"], ["United Kingdom", "44"], ["Australia", "61"], ["Ireland", "353"], ["Germany", "49"], ["France", "33"], ["Spain", "34"],
  ["Netherlands", "31"], ["Mexico", "52"], ["Brazil", "55"], ["India", "91"], ["Japan", "81"], ["Singapore", "65"], ["United Arab Emirates", "971"]];
const CODES = [...new Set(COUNTRIES.map((c) => c[1]))].sort((a, b) => b.length - a.length);
const digits = (s) => String(s || "").replace(/\D/g, "");
const usFmt = (d) => (d.length < 4 ? d : d.length < 7 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 10)}`);
const group4 = (d) => { const out = []; for (let i = d.length; i > 0; i -= 4) out.unshift(d.slice(Math.max(0, i - 4), i)); return out.join(" "); }; // 20 7946 0958
// a stored number is "+<code> <number as that country writes it>"; anything typed or pasted comes back that way
export function fmtPhone(raw, code = "1") {
  const s = String(raw || "").trim();
  if (s.startsWith("+")) { const d = digits(s), c = CODES.find((x) => d.startsWith(x)); if (!c) return d ? "+" + d : "+"; const rest = d.slice(c.length); return `+${c} ${c === "1" ? usFmt(rest.slice(0, 10)) : group4(rest.slice(0, 13))}`; }
  let d = digits(s); if (!d) return "";
  if (code === "1") { if (d.length === 11 && d[0] === "1") d = d.slice(1); return `+1 ${usFmt(d.slice(0, 10))}`; }
  return `+${code} ${group4(d.slice(0, 13))}`;
}
// "+44 20 7946 0958" → code 44 and the rest; "+4" (a code still being typed) has no code yet and shows as typed
const splitPhone = (v) => { const s = String(v || ""); if (!s) return { code: "1", rest: "" }; const m = /^\+(\d*)(\s?)(.*)$/.exec(s); if (!m) return { code: "1", rest: s };
  if (m[2] && CODES.includes(m[1])) return { code: m[1], rest: m[3] }; return { code: null, rest: s }; };

// ---- amount: commas as you type; 40k and 1.2m expand
const commas = (i) => i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
export function fmtAmount(raw) {
  const s = String(raw || "").toLowerCase().replace(/[$,\s]/g, ""), m = /^(\d*\.?\d*)([km])$/.exec(s);
  if (m && m[1] && m[1] !== ".") { const n = parseFloat(m[1]) * (m[2] === "k" ? 1e3 : 1e6), w = Math.floor(n), c = Math.round((n - w) * 100); return commas(String(w)) + (c ? "." + String(c).padStart(2, "0") : ""); }
  const t = s.replace(/[^\d.]/g, ""), [i, ...r] = t.split("."), int = (i || "").replace(/^0+(?=\d)/, "");
  return t.includes(".") ? `${commas(int || "0")}.${r.join("").slice(0, 2)}` : commas(int);
}
const fmtPercent = (raw) => { const t = String(raw || "").replace(/[^\d.]/g, ""), [i, ...r] = t.split("."); return t.includes(".") ? `${(i || "0").slice(0, 3)}.${r.join("").slice(0, 2)}` : (i || "").slice(0, 3); };

// ---- email: the company domain a Tab away, and a slip in a common one caught
const DOMAINS = ["gmail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com", "aol.com"];
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
export function emailFix(v, domain) {
  const m = /^([^@\s]+)@([^@\s]*)$/.exec(v || ""); if (!m) return null; const [, local, dom] = m;
  if (domain && dom !== domain && domain.startsWith(dom)) return `${local}@${domain}`; // finishing your company's domain
  if (!dom.includes(".")) return null; const all = domain ? [domain, ...DOMAINS] : DOMAINS; if (all.includes(dom)) return null;
  let best = null, bd = 3; all.forEach((x) => { const k = lev(dom, x); if (k < bd) { bd = k; best = x; } }); return best ? `${local}@${best}` : null;
}
const emailHelp = (v) => (!v ? "" : !v.includes("@") ? "Add the @ and what comes after it." : !/@[^@\s]+\.[^@\s]{2,}$/.test(v) ? "Add the end of the address, like .com." : "");

// North's menu, grown out of the field: the field is its top, the options drop below a hairline. One tick for what's
// chosen, a quiet figure on the right. Arrows move, Enter takes, Esc closes
function FieldMenu({ options, value, onPick, act, setAct, fh, none }) {
  // a long list opens on what's chosen (a time list opens on 7:00 AM, not 5:00), and the arrow keys keep the active one in view
  const box = useRef(null), nth = (i) => box.current && box.current.querySelectorAll(".ff-o")[i];
  useLayoutEffect(() => { const l = box.current, on = l && l.querySelector(".ff-o.is-on"); if (!on || l.scrollHeight <= l.clientHeight) return; const lr = l.getBoundingClientRect(), r = on.getBoundingClientRect(); l.scrollTop += r.top - lr.top - (l.clientHeight - r.height) / 2; }, []);
  useEffect(() => { const l = box.current, a = nth(act); if (!a) return; const lr = l.getBoundingClientRect(), r = a.getBoundingClientRect();
    if (r.top < lr.top) l.scrollTop -= lr.top - r.top + 4; else if (r.bottom > lr.bottom) l.scrollTop += r.bottom - lr.bottom + 4; }, [act]);
  return (
    <div className="ff-m" role="listbox" style={{ "--fh": `${fh}px`, "--mo-d": `${MO.duration}s`, "--mo-e": `cubic-bezier(${MO.ease.join(", ")})` }}>
      <div className="ff-m-l" ref={box}>
        {options.length ? options.map((o, i) => (
          <button key={o.v + i} type="button" role="option" aria-selected={o.v === value} className={`ff-o${o.v === value ? " is-on" : ""}${i === act ? " is-act" : ""}`}
            onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setAct(i)} onClick={() => onPick(o)}>
            <span className="ff-tk-s">{o.v === value && <Tick />}</span><b>{o.label}</b>{o.em && <em>{o.em}</em>}</button>))
          : <span className="ff-none">{none || "Nothing matches. Try a name or a code."}</span>}
      </div>
    </div>);
}

export function Field({ label, value, onChange, onKeyDown, onFocus, onBlur, multiline = false, rows = 3, error = "", inputRef, autoFocus, name, type = "text",
  kind = "text", domain, options = [], hint, focused, opened, query, extra, none }) {
  const id = useId(), own = useRef(null), ref = inputRef || own, wrap = useRef(null), box = useRef(null);
  const mir = useRef(null), [fitW, setFitW] = useState(0), [focus, setFocus] = useState(false), [open, setOpen] = useState(!!opened), [q, setQ] = useState(query || ""), [act, setAct] = useState(-1), [fh, setFh] = useState(52), [pick, setPick] = useState(null);
  const v = String(value ?? ""), row = kind === "phone" || kind === "amount" || kind === "percent", sel = kind === "select", area = !row && !sel && (multiline || type === "text" || kind === "email");
  const ph = kind === "phone" ? splitPhone(v) : null, isFocus = focus || !!focused || open, up = isFocus || v.length > 0;
  const fire = (val) => onChange && onChange({ target: { value: val } });
  // the box takes the height of what's in it: measured at no height, then eased from where it was to where it needs to be
  const fit = () => { const t = ref.current; if (!t || t.tagName !== "TEXTAREA") return; const was = t.style.height;
    t.style.transition = "none"; t.style.height = "0px"; const h = t.scrollHeight; t.style.height = was; void t.offsetHeight; t.style.transition = ""; t.style.height = h + "px"; };
  useLayoutEffect(fit, [v]);
  useEffect(() => { const t = ref.current; if (!t || !window.ResizeObserver) return; let w = t.clientWidth;
    const ro = new ResizeObserver(() => { if (t.clientWidth !== w) { w = t.clientWidth; fit(); } }); ro.observe(t); return () => ro.disconnect(); }, []); // narrower, it re-wraps
  // a menu closes on a click anywhere else, and on Esc
  const menuOn = open && (sel || pick === "code");
  useEffect(() => { const b = box.current; if (!b || !window.ResizeObserver) return; const ro = new ResizeObserver(() => { if (b.offsetHeight) setFh(b.offsetHeight); }); ro.observe(b); return () => ro.disconnect(); }, []);
  useEffect(() => { if (!menuOn) return;
    const off = (e) => { if (wrap.current && !wrap.current.contains(e.target)) { setOpen(false); setPick(null); } };
    window.addEventListener("pointerdown", off); return () => window.removeEventListener("pointerdown", off); }, [menuOn]);
  // what the menu lists: a select's options, or the phone's countries; a long list narrows as you type, by name or by code
  const all = sel ? options : pick === "code" ? COUNTRIES.map(([n, c]) => ({ v: n, label: n, em: "+" + c, code: c })) : [];
  const search = sel && options.length > 7, qq = q.trim().toLowerCase().replace(/^\+/, "");
  const found = search && qq ? all.filter((o) => o.label.toLowerCase().split(/\s+/).some((w) => w.startsWith(qq)) || o.label.toLowerCase().startsWith(qq) || String(o.em || "").replace("+", "").startsWith(qq)) : all;
  // what you typed, when it's an answer of its own the list doesn't hold (a time between its steps: 7:10), first
  const ex = sel && extra && qq ? extra(q) : null, list = ex && !found.some((o) => o.v === ex.v) ? [ex, ...found] : found;
  const cur = sel ? options.find((o) => o.v === v) : null, country = ph && ph.code ? (COUNTRIES.find(([n, c]) => c === ph.code && n === pick) || COUNTRIES.find(([, c]) => c === ph.code))[0] : null;
  const take = (o) => { if (pick === "code") { fire(fmtPhone(ph.rest, o.code)); setPick(null); setOpen(false); ref.current && ref.current.focus(); return; } fire(o.v); setOpen(false); setQ(""); setAct(-1); };
  // what goes under the field: your error, then what North can fix (a tap or Tab), then what only you can, then a hint
  const fix = kind === "email" ? emailFix(v, domain) : null;
  const own2 = !isFocus && !error ? (kind === "email" && !fix ? emailHelp(v) : kind === "phone" && ph && ph.code === "1" && digits(ph.rest).length && digits(ph.rest).length < 10 ? `Add ${10 - digits(ph.rest).length === 1 ? "one more digit" : `${10 - digits(ph.rest).length} more digits`}.` : "") : "";
  const err = error || own2;
  // what you type, shaped for its kind
  const change = (e) => { let x = e.target.value;
    if (kind === "email") x = x.toLowerCase().replace(/\s+/g, "");
    else if (kind === "amount") x = fmtAmount(x);
    else if (kind === "percent") x = fmtPercent(x);
    else if (kind === "phone") { const was = digits(ph.rest); if (x.trim().startsWith("+")) x = fmtPhone(x); else { let d = digits(x); if (d === was && x.length < ph.rest.length) d = d.slice(0, -1); /* a bracket or dash rubbed out takes its digit with it */ x = d ? fmtPhone(d, ph.code || "1") : ph.code && ph.code !== "1" ? `+${ph.code} ` : ""; } }
    else if (area && !multiline && /\n/.test(x)) x = x.replace(/\s*\n+\s*/g, " "); // a pasted list stays one line
    fire(x); };
  const key = (e) => {
    if (fix && e.key === "Tab" && !e.shiftKey) { e.preventDefault(); fire(fix); return; }
    if (menuOn) { if (e.key === "ArrowDown") { e.preventDefault(); setAct((a) => Math.min(list.length - 1, a + 1)); return; } if (e.key === "ArrowUp") { e.preventDefault(); setAct((a) => Math.max(0, a - 1)); return; }
      if (e.key === "Enter") { e.preventDefault(); const o = list[Math.max(0, act)]; if (o) take(o); return; } if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); setPick(null); return; } }
    else if (sel && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) { e.preventDefault(); setOpen(true); setAct(Math.max(0, options.findIndex((o) => o.v === v))); return; }
    if (kind === "phone" && e.key === "Backspace" && !e.target.value && ph.code && ph.code !== "1") { e.preventDefault(); fire(""); return; } // back to +1
    if (area && !multiline && e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) e.preventDefault();
    onKeyDown && onKeyDown(e); };
  const fo = (e) => { setFocus(true); onFocus && onFocus(e); }, bl = (e) => { setFocus(false); onBlur && onBlur(e); };
  useLayoutEffect(() => { const t = ref.current; if (search && menuOn && t && t.tagName === "INPUT" && t.ownerDocument.activeElement !== t) t.focus({ preventScroll: true }); }, [search, menuOn]); // a long list's typing box takes the keys the moment it opens: the box you clicked was swapped for it, and the focus with it
  const shown = kind === "phone" ? ph.rest : v;
  useLayoutEffect(() => { if (kind === "percent" && mir.current) setFitW(Math.ceil(mir.current.getBoundingClientRect().width) + 1); }, [shown, kind]);
  useEffect(() => { const m = mir.current; if (!m || !window.ResizeObserver) return; const ro = new ResizeObserver(() => { const w = m.getBoundingClientRect().width; if (w) setFitW(Math.ceil(w) + 1); }); ro.observe(m); return () => ro.disconnect(); }, [kind]); // a field first shown later (folded away, it measures 0)
  const common = { id, ref, name, value: shown, autoFocus, onChange: change, onKeyDown: key, onFocus: fo, onBlur: bl, "aria-invalid": err ? true : undefined, "aria-describedby": err ? `${id}-e` : undefined };
  const wcls = `ff-w kind-${kind}${menuOn ? " is-open" : ""}${err ? " is-error" : ""}`;
  const cls = `ff${up ? " is-up" : ""}${isFocus ? " is-focus" : ""}${multiline ? " is-multi" : ""}${sel ? " has-chev is-sel" : ""}`;
  return (
    <div className={wcls} ref={wrap}>
      {/* the whole box is where you type: a click anywhere in it puts you in the field (a select opens its menu) */}
      <div ref={box} className={cls} style={{ "--ff-d": `${T.duration}s`, "--ff-e": `cubic-bezier(${T.ease.join(", ")})` }}
        onMouseDown={(e) => { if (sel) { e.preventDefault(); ref.current && ref.current.focus(); if (!search || !open) { setOpen((o) => !o); setAct(Math.max(0, options.findIndex((o) => o.v === v))); } return; }
          if (e.target !== ref.current && !e.target.closest(".ff-pre.is-btn")) { e.preventDefault(); ref.current && ref.current.focus(); } }}>
        <label className="ff-l" htmlFor={id}>{label}</label>
        {area ? <textarea {...common} className="ff-i" rows={1} style={multiline ? { minHeight: rows * LINE + PAD } : undefined} />
          : row ? <div className="ff-row">
              {kind === "phone" && ph.code && <button type="button" className="ff-pre is-btn" aria-label={`Country: ${country}, +${ph.code}. Change it`} tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()} onClick={() => { const on = !(open && pick === "code"); setPick(on ? "code" : null); setOpen(on); setAct(COUNTRIES.findIndex(([n]) => n === country)); }}>+{ph.code}</button>}
              {kind === "amount" && <span className="ff-pre">$</span>}
              <input {...common} className={`ff-n${kind === "percent" ? " is-fit" : ""}`} inputMode={kind === "phone" ? "tel" : "decimal"} autoComplete={kind === "phone" ? "tel" : "off"}
                style={kind === "percent" ? { width: fitW ? `${fitW}px` : `${Math.max(1, shown.length)}ch` } : undefined} />
              {kind === "percent" && <><span className="ff-suf">%</span><span ref={mir} className="ff-mir" aria-hidden="true">{shown || "0"}</span></>}
            </div>
          : sel ? (search && menuOn ? <input {...common} value={q} className="ff-i ff-q" onChange={(e) => { setQ(e.target.value); setAct(0); }} aria-autocomplete="list" role="combobox" aria-expanded />
              : <div {...{ id, ref, tabIndex: 0, onKeyDown: key, onFocus: fo, onBlur: bl }} className="ff-i ff-sel" role="combobox" aria-expanded={menuOn} aria-haspopup="listbox">{cur ? cur.label : ""}</div>)
          : <input {...common} className="ff-i" type={type} autoComplete={kind === "email" ? "email" : undefined} />}
        {sel && <Chev />}
      </div>
      {menuOn && <FieldMenu options={list} value={pick === "code" ? country : v} onPick={take} act={act} setAct={setAct} fh={fh} none={none} />}
      {err ? <p className="ff-e" id={`${id}-e`} role="alert">{err}</p>
        : fix ? <button type="button" className="ff-s" onMouseDown={(e) => e.preventDefault()} onClick={() => fire(fix)}>Use {fix}</button>
        : hint ? <p className="ff-h">{hint}</p> : null}
    </div>);
}
