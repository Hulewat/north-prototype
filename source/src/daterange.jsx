// A date filter, the conventional way: presets on the left (Today, Last 7 days …), a month calendar on the right. Click a day,
// then another, for a range; click the month's name for the whole month; the arrows go to any month. Opens like the other
// filter dropdowns (drops from under the button, 4px corners). The prototype's today is Tue, Oct 27, 2026 (October is live)
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C } from "./lib.js";

export const DR_TODAY = new Date(2026, 9, 27);
const D = (y, m, d) => new Date(y, m, d);
const add = (d, n) => D(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const T = DR_TODAY, Y = T.getFullYear(), M0 = T.getMonth(), Q0 = Math.floor(M0 / 3) * 3;
export const DR_PRESETS = [
  ["today", "Today", T, T], ["yesterday", "Yesterday", add(T, -1), add(T, -1)],
  ["7", "Last 7 days", add(T, -6), T], ["30", "Last 30 days", add(T, -29), T], ["90", "Last 90 days", add(T, -89), T],
  ["month", "This month", D(Y, M0, 1), T], ["lmonth", "Last month", D(Y, M0 - 1, 1), D(Y, M0, 0)],
  ["quarter", "This quarter", D(Y, Q0, 1), T], ["lquarter", "Last quarter", D(Y, Q0 - 3, 1), D(Y, Q0, 0)],
  ["ytd", "Year to date", D(Y, 0, 1), T], ["12m", "Last 12 months", D(Y - 1, M0, T.getDate() + 1), T],
];
export const drPreset = (k) => { const p = DR_PRESETS.find((x) => x[0] === k); return { k, a: p[2], b: p[3] }; };
const fmt = (d, yr) => `${MON[d.getMonth()]} ${d.getDate()}${yr ? `, ${d.getFullYear()}` : ""}`;
export function drLabel(v) {
  const p = DR_PRESETS.find((x) => x[0] === v.k); if (p) return p[1];
  const { a, b } = v;
  if (a.getDate() === 1 && (same(b, D(a.getFullYear(), a.getMonth() + 1, 0)) || (same(b, T) && a.getMonth() === M0 && a.getFullYear() === Y)) && a.getMonth() === b.getMonth()) return `${MONTH[a.getMonth()]} ${a.getFullYear()}`;
  if (same(a, b)) return fmt(a, a.getFullYear() !== Y);
  const yr = a.getFullYear() !== b.getFullYear() || a.getFullYear() !== Y;
  if (!yr && a.getMonth() === b.getMonth()) return `${fmt(a)} – ${b.getDate()}`; // same month: "Sep 3 – 19"
  return `${fmt(a, yr && a.getFullYear() !== b.getFullYear())} – ${fmt(b, yr)}`;
}

const Chev = ({ d }) => <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d < 0 ? "M7.5 2.5 4 6l3.5 3.5" : "M4.5 2.5 8 6l-3.5 3.5"} /></svg>;

export function DateRange({ value, onPick }) {
  const [o, setO] = useState(false), ref = useRef(null), [bw, setBw] = useState(110);
  const [view, setView] = useState(() => D(value.b.getFullYear(), value.b.getMonth(), 1));
  const [start, setStart] = useState(null), [hov, setHov] = useState(null); // a range in progress: its first day, and the day under the pointer
  useEffect(() => { if (!o) return; setView(D(value.b.getFullYear(), value.b.getMonth(), 1)); setStart(null); setHov(null);
    const f = (e) => { if (!ref.current?.contains(e.target)) setO(false); };
    const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); setO(false); } };
    window.addEventListener("pointerdown", f); window.addEventListener("keydown", k, true);
    return () => { window.removeEventListener("pointerdown", f); window.removeEventListener("keydown", k, true); }; }, [o]);
  const pick = (v) => { onPick(v); setTimeout(() => setO(false), 160); };
  const day = (d) => { if (!start) { setStart(d); return; } const [a, b] = d < start ? [d, start] : [start, d]; setStart(null); pick({ k: "custom", a, b }); };
  const month = () => { const a = view, end = D(a.getFullYear(), a.getMonth() + 1, 0); pick({ k: "custom", a, b: end > T ? T : end }); };
  // the range shown: the one being drawn (first day to the pointer), else the current value
  const [ra, rb] = start ? (hov && hov < start ? [hov, start] : [start, hov || start]) : [value.a, value.b];
  const first = view.getDay(), n = D(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => D(view.getFullYear(), view.getMonth(), i + 1))];
  const canNext = D(view.getFullYear(), view.getMonth() + 1, 1) <= T;
  return (
    <div className="am-dd dr" ref={ref}>
      <button type="button" className={`am-dd-b fpick${o ? " is-open" : ""}`} aria-haspopup="dialog" aria-expanded={o} onClick={(e) => { setBw(e.currentTarget.offsetWidth); setO((v) => !v); }}>
        <b>{drLabel(value)}</b>
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke={C.navy} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 3 4 5.5 6.5 3" /></svg>
      </button>
      <AnimatePresence>{o && <motion.div className="am-dd-m is-below dr-m" role="dialog" aria-label="Date range" style={{ "--bw": `${bw}px` }} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
        <div className="dr-pre">{DR_PRESETS.map(([k, l, a, b]) => <button key={k} type="button" className={value.k === k ? "is-on" : ""} onClick={() => pick({ k, a, b })}>{l}</button>)}</div>
        <div className="dr-cal" onPointerLeave={() => setHov(null)}>
          <div className="dr-head">
            <button type="button" className="dr-nav" aria-label="Previous month" onClick={() => setView(D(view.getFullYear(), view.getMonth() - 1, 1))}><Chev d={-1} /></button>
            <button type="button" className="dr-mon" title="Pick the whole month" onClick={month}>{MONTH[view.getMonth()]} {view.getFullYear()}</button>
            <button type="button" className="dr-nav" aria-label="Next month" disabled={!canNext} onClick={() => setView(D(view.getFullYear(), view.getMonth() + 1, 1))}><Chev d={1} /></button>
          </div>
          <div className="dr-grid">
            {["S", "M", "T", "W", "T", "F", "S"].map((w, i) => <span key={i} className="dr-w">{w}</span>)}
            {cells.map((d, i) => { if (!d) return <span key={`e${i}`} />;
              const off = d > T, end = same(d, ra) || same(d, rb), mid = d > ra && d < rb;
              return <button key={i} type="button" disabled={off} className={`dr-d${end ? " is-end" : ""}${mid ? " is-mid" : ""}${same(d, T) ? " is-today" : ""}${same(d, ra) && !same(ra, rb) ? " is-a" : ""}${same(d, rb) && !same(ra, rb) ? " is-b" : ""}`}
                onPointerEnter={() => start && setHov(d)} onClick={() => day(d)}>{d.getDate()}</button>; })}
          </div>
        </div>
      </motion.div>}</AnimatePresence>
    </div>);
}
