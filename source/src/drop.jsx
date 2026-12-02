// A filter's dropdown (ARR movement, Company Health): the button shows the value; the menu drops from under it and grows out
// of its footprint the way Work's Create does. The chosen option is all navy (name and figure); the rest are dark grey, at one weight. Never a fill: grey fill is hover's
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C } from "./lib.js";

const CHECK = <svg className="dd-ck" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={C.navy} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6.3 5 8.7l4.5-5.2" /></svg>;
// team size: the accounts' team size (agents on the brokerage team), the same options on every page that filters by it
// team size: the product's own buckets (agents on the brokerage team), the same options on every page that filters by it
export const TEAM_SIZES = [["any", "Any team size"], ["ind", "Individual Agent"], ["small", "Small Team (2–5)"], ["medium", "Medium Team (6–10)"], ["large", "Large Team (11–20)"], ["mega", "Mega Team (21+)"], ["none", "No size recorded"]];
// Felix: the product's split (paid or not)
export const FELIX = [["all", "All Felix accounts"], ["paid", "Felix paid"], ["unpaid", "Felix not paid"]];
// ARR movement's accounts, as the product lists them: the segments, then the team sizes, one flat list. Its data is by segment,
// so a team size reads its segment's (Ind & Small = individual and small teams, Medium+ = medium and up; confirm with Fello)
export const ACCOUNTS = [["all", "All accounts"], ["mid", "Medium+"], ["small", "Ind & Small"], ["small-ind", "Individual Agent"], ["small-small", "Small Team (2–5)"], ["mid-medium", "Medium Team (6–10)"], ["mid-large", "Large Team (11–20)"], ["mid-mega", "Mega Team (21+)"]];
// contacts: the product's buckets for how many contacts an account has
export const CONTACTS = [["any", "Any contacts"], ["u500", "Under 500 contacts"], ["500", "500–2K contacts"], ["2k", "2K–5K contacts"], ["5k", "5K–10K contacts"], ["10k", "10K–20K contacts"], ["20k", "20K–50K contacts"], ["50k", "50K+ contacts"]];
export const segOf = (k) => k.split("-")[0]; // a team size reads its segment's data
// when: conventional periods, newest first
export const WHEN = [["week", "This week"], ["month", "This month"], ["lmonth", "Last month"], ["quarter", "This quarter"], ["lquarter", "Last quarter"], ["ytd", "Year to date"]];

export function Drop({ value, options, onPick, label, pick }) {
  const [o, setO] = useState(false), ref = useRef(null), [bs, setBs] = useState({ w: 90, h: 28 });
  useEffect(() => { if (!o) return;
    const f = (e) => { if (!ref.current?.contains(e.target)) setO(false); };
    const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); setO(false); } };
    window.addEventListener("pointerdown", f); window.addEventListener("keydown", k, true);
    return () => { window.removeEventListener("pointerdown", f); window.removeEventListener("keydown", k, true); }; }, [o]);
  const cur = options.find((x) => x[0] === value) || options[0];
  let sep = 0;
  return (
    <div className="am-dd" ref={ref}>
      <button type="button" className={`am-dd-b${label || pick ? " fpick" : ""}${o ? " is-open" : ""}`} aria-haspopup="listbox" aria-expanded={o} onClick={(e) => { setBs({ w: e.currentTarget.offsetWidth, h: e.currentTarget.offsetHeight }); setO((v) => !v); }}>
        {label ? <><span>{label}</span><b>{cur[1]}</b></> : pick ? <b>{cur[1]}</b> : <span>{cur[1]}</span>}
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke={label || pick ? C.navy : "currentColor"} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 3 4 5.5 6.5 3" /></svg>
      </button>
      <AnimatePresence>{o && <motion.div className={`am-dd-m${label || pick ? " is-below" : ""}`} role="listbox" style={{ "--bw": `${bs.w}px`, "--bh": `${bs.h}px` }} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
        {options.map(([k, l, n, sub]) => k === "-" ? <i key={`sep${sep++}`} className="dd-sep" role="separator" /> : <button key={k} type="button" role="option" aria-selected={k === value} className={`${k === value ? "is-on" : ""}${sub ? " is-sub" : ""}`} onClick={() => { onPick(k); setO(false); }}><span className="dd-l">{l}</span>{n && <em>{n}</em>}</button>)}
      </motion.div>}</AnimatePresence>
    </div>);
}
