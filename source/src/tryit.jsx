// Try it before you commit (Seth, Dec 23): a call opens as something you try, not an answer you accept. You switch things on, the
// chart and the gap answer as you do, and each try shows what it costs. North keeps its own pick until you've tried one.
// Three kinds of call, one card: put moves together (path), choose one (sam), how many (hire). Every cost here is sample data, said so
// on the card; the dollar figures are the prototype's own (goals.jsx "outbound" and "hire", chat.jsx ANSWERS.year).
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C, SERIES, prefersReduced } from "./lib.js";
import { NorthLogo } from "./marks.jsx";
import { Toggle } from "./settings.jsx";
import { Seg2 } from "./meetings.jsx";
import { M as TM } from "./tryit-motion.js";

const S = { path: { plan: ["out", "exp", "logo"], own: {}, seen: {}, last: null, miss: "" }, sam: { d: 7.5, inb: "holds" }, hire: { n: 3, out: false } }, subs = new Set();
const set = (k, p) => { S[k] = { ...S[k], tried: true, done: null, ...(k === "sam" ? { pick: false } : {}), ...p }; subs.forEach((f) => f()); };
const useTry = (k) => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => S[k]);

export const money = (v) => (v >= 995 ? `$${(v / 1000).toFixed(2)}M` : `$${Math.round(v / 10) * 10}K`);
const and = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

// ---- the three calls
// getting to $40M: the plan as it stands, and what else you could put in it. Swap one, take one out, or type your own. The point is what
// you wouldn't guess: hiring adds nothing this year, two moves can be the same money, a discount borrows from January.
const LANDS = 38940, PLAN = 40030, lands = (t) => `$${((LANDS + t) / 1000).toFixed(2)}M`;
const MOVES = {
  out: { l: "Outbound back to pace", v: 680, who: "Caleb", cost: "Sam leaves inbound, which slips from 128% to 112% of pace", re: /outbound|sam\b/ },
  exp: { l: "Expansion win rate to 45%", v: 300, who: "Heather", cost: "You sponsor the top 10 deals, about 10 hours before Dec 31", re: /expansion|upsell|sponsor|win rate/ },
  logo: { l: "New logos on pace", v: 160, who: "Dustin", cost: "Waits on Dustin’s HubSpot sync, which goes ahead of the Portal setups", re: /logo|new business|hubspot/ },
  save: { l: "Save the 4 quiet renewals", v: 160, who: "Jordan", cost: "Jordan calls four accounts nobody has spoken to in 60 days", re: /renew|churn|retention|quiet|save|at.?risk|brightline/, note: "Saving those 4 renewals is the same money as new logos, and it doesn’t wait on the HubSpot sync." },
  fup: { l: "Follow up Sam’s lost demos", v: 250, who: "Orin", cost: "Orin sends 11 emails in Sam’s name", re: /lost|follow|demo|no.?show/ },
  pull: { l: "Close January deals early at 10% off", v: 220, who: "Caleb", cost: "January starts $220K behind", re: /discount|early|january|pull|q1|% off|forward|promo/, note: "Closing January’s deals early is January’s money. You make this year and start the next one $220K down." },
  hire: { l: "Hire two AEs", v: 0, who: "Heather", cost: "$24K a month, from January", re: /hire|hiring|aes?\b|reps?\b|headcount|recruit/, note: "Hiring adds nothing by Dec 31. A new AE takes 90 days to ramp, so this is next year’s number." } };
const MAX = 5, PICK = ["out", "exp", "logo", "save"];
const moveOf = (s, k) => MOVES[k] || s.own[k];
// two moves can be the same money: with Sam back on Outbound he works his own lost demos
const worth = (s, k, plan = s.plan) => (k === "fup" && plan.includes("out") ? 60 : moveOf(s, k).v);
const total = (s, plan = s.plan) => plan.reduce((a, k) => a + worth(s, k, plan), 0);
const pathSay = (s) => { if (s.miss) return s.miss; const m = s.last && s.plan.includes(s.last) ? moveOf(s, s.last) : null;
  const note = (m && s.last === "fup" && s.plan.includes("out") ? "Two of these overlap. Once Sam’s back he works those demos himself, so the emails add $60K, not $250K." : s.last === "out" && s.plan.includes("fup") ? "Two of these overlap. Sam works his own lost demos once he’s back, so the emails drop to $60K." : m && m.note) || "";
  return note; };
// what you type: a move North knows, or one it can size from your own numbers. When it can't, it says what it needs, never a made-up number
const num = (x, u) => parseFloat(x.replace(/,/g, "")) * (/m/i.test(u || "") ? 1000 : /k/i.test(u || "") ? 1 : 0.001);
function sizeUp(q) { const t = q.toLowerCase(), own = (v, cost, note) => ({ own: { l: q.charAt(0).toUpperCase() + q.slice(1).replace(/[.!?]+$/, ""), v: Math.round(v), who: "You", cost, note } });
  let m = t.match(/(\d+)\s*(?:more |new |big |extra )*(?:deals?|accounts?|customers?|logos?|brokerages?)[^$\d]*\$?\s*([\d.,]+)\s*(k|m)?/); if (m) { const v = +m[1] * num(m[2], m[3] || "k"); return own(v, "Nobody owns this yet", `${m[1]} at that size is ${money(v)}. They aren’t in the pipeline yet, so somebody has to find them.`); }
  m = t.match(/(\d+(?:\.\d+)?)\s*%/); if (m && /pric|rais|increase/.test(t)) { const v = 612 * (+m[1] / 100); return own(v, "29 renewals get a higher price", `Only the $612K that renews before Dec 31 would pay it, so ${m[1]}% is ${money(v)}.`); }
  if (/pric/.test(t)) return { miss: "By how much? Only the $612K that renews before Dec 31 would pay a new price." };
  if (/cut|layoff|lay off|save money|costs?\b|budget|spend less/.test(t)) return own(0, "Costs go down, revenue stays put", "Cutting costs helps margin. It doesn’t move ARR.");
  const k = Object.keys(MOVES).find((x) => MOVES[x].re.test(t)); if (k) return { k };
  m = t.match(/\$\s*([\d.,]+)\s*(k|m)?/); if (m) { const v = num(m[1], m[2]); return own(v, "Nobody owns this yet", `I’ve taken your ${money(v)} as given. I can’t see anything behind it yet.`); }
  return { miss: "I can’t size that yet. How many deals would it bring, at about how much each?" }; }

// moving Sam: not which outcome is bigger (that's obvious) but what it hangs on: what he books a day once he's back. The plan counts on his old
// $7.5K. You say what you think, and what inbound does without him; the two choices sit side by side in dollars, against what Outbound needs
const DAY = 7.5, BACK = 680, STAY = 250, SLIP = { holds: 0, bit: 80, third: 240 }, SCALE = 800;
const moveV = (s) => Math.max(0, (BACK * s.d) / DAY - SLIP[s.inb]), evenDay = (s) => (DAY * (STAY + SLIP[s.inb])) / BACK, perDay = (v) => `$${v.toFixed(1)}K`;
const samSay = (s) => { if (s.pick) return "I’d guess $4.5K. His 14 prospects are still open, but they’ve been cold for two weeks. Move him for a week and look.";
  if (!s.tried) return "The plan counts on Sam booking his old $7.5K a day from day one. Drag it to what you think he’ll really do.";
  return moveV(s) > STAY ? `Moving him wins as long as he books more than ${perDay(evenDay(s))} a day.` : `Keeping him wins until he books more than ${perDay(evenDay(s))} a day.`; };

// hiring: 40 demos a month have nobody to hold them, and an AE holds 20. It opens on what Heather asked for
const FULL = 20, MOST = 4, need = (s) => 40 + (s.out ? 20 : 0), held = (s) => Math.min(need(s), s.n * FULL);
const hireSay = (s) => { const idle = s.n - Math.ceil(need(s) / FULL), left = need(s) - held(s);
  if (idle > 0) return idle === 1 ? `The ${["first", "second", "third", "fourth"][s.n - 1]} AE would have no demos to hold. That’s $12K a month for an empty calendar.` : `Two of them would have no demos to hold. That’s $24K a month for empty calendars.`;
  if (left > 0) return `${left} demos a month still go to nobody.`;
  return s.out ? "This only works if Sam really moves back. Without him, the third has no demos to hold." : ""; };

const CALLS = {
  path: { move: (s) => (s.plan.length ? "Go with these" : null), pick: { plan: PICK, last: "save", miss: "" }, isPick: (s) => s.plan.length === PICK.length && PICK.every((k) => s.plan.includes(k)),
    done: (s) => { const who = [...new Set(s.plan.map((k) => moveOf(s, k).who))]; return `${and(who)} ${who.length > 1 || who[0] === "You" ? "have" : "has"} it. On Nov 11 I’ll show you where it’s landing, beside the ${lands(total(s))} you saw here.`; } },
  sam: { move: (s) => { const d = moveV(s) - STAY; return d <= 0 ? "Keep Sam" : d <= 120 ? "Try a week" : "Move Sam"; }, pick: { d: 4.5, inb: "bit", pick: true }, isPick: (s) => !!s.pick,
    done: (s) => { const d = moveV(s) - STAY; return d <= 0 ? "Orin has the follow-ups, and Sam stays on inbound. On Nov 11 I’ll show you what they brought." : `Caleb has it. If Sam’s booking under ${perDay(evenDay(s))} a day on ${d <= 120 ? "Nov 4" : "Nov 11"}, I’ll bring this back to you.`; } },
  hire: { move: (s) => (s.n ? `Hire ${["", "one", "two", "three", "four"][s.n]}` : null), pick: { n: 2, out: false }, isPick: (s) => s.n * FULL === need(s),
    done: (s) => `Heather has it. They start in January, and I’ll show you how many demos each one really holds.` } };

// ---- a number that travels to where it's going
function useTween(to) { const [v, setV] = useState(to), r = useRef(to);
  useEffect(() => { if (prefersReduced) { r.current = to; setV(to); return; } const from = r.current, t0 = performance.now(); let raf;
    const f = (t) => { const x = Math.min(1, (t - t0) / (TM.count * 1000)), e = 1 - Math.pow(1 - x, 3); r.current = from + (to - from) * e; setV(r.current); if (x < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [to]);
  return v; }

const Big = ({ v }) => <div className="cc-big try-big"><span>{v}</span></div>;

// where the year lands: $38.5M to $41M, a tick each $49K (the phone draws half as many). What October's rate already brings, then each
// move's stretch, and the plan as one full bar in coral. Point at a move and its stretch shows faintly before you take it
const LO = 38500, HI = 41000, TH = 96;
function PathPlot({ s, plan, phone }) {
  const N = phone ? 26 : 51, P = 723 / N, TW = P * 0.69, step = (HI - LO) / N, pi = Math.floor((PLAN - LO) / step);
  const own = Array(N).fill(-2); let acc = LANDS; const mid = (i) => LO + (i + 0.5) * step;
  for (let i = 0; i < N; i++) if (mid(i) <= LANDS) own[i] = -1;
  plan.forEach((k, r) => { const to = acc + worth(s, k, plan); for (let i = 0; i < N; i++) if (mid(i) > acc && mid(i) <= to) own[i] = r; acc = to; });
  if (acc > PLAN && own[pi + 1] === -2) own[pi + 1] = plan.length - 1;
  const x = pi * P + TW / 2, trying = plan !== s.plan;
  return <div className="try-land"><svg className="try-ticks" viewBox={`0 0 723 ${TH}`} preserveAspectRatio="none" role="img" aria-label={`Lands at ${lands(total(s, plan))} against the $40.03M plan`}>
    {own.map((o, i) => <g key={i}><rect className="try-tk0" x={i * P} y="0" width={TW} height={TH} rx="1" />
      <rect className="try-tk" x={i * P} y="0" width={TW} height={TH} rx="1" fill={i === pi ? C.coral : o < 0 ? C.navy : colOf(o)} filter="url(#grain)" style={{ transform: `scaleY(${i === pi || o > -2 ? 1 : 0})`, opacity: trying && i !== pi && o >= 0 && !s.plan.includes(plan[o]) ? 0.4 : 1, "--d": Math.abs(i - pi) }} /></g>)}
  </svg><p><span>$38.5M</span><b style={{ left: `${(x / 723) * 100}%` }}>$40.03M plan</b><span>$41M</span></p></div>; }
const COLS = [SERIES[1], SERIES[2], SERIES[3], C.purpleT, C.marketing] /* five at most, five colours: one never means two moves */, colOf = (r) => COLS[r % COLS.length];

// the row opens to buttons, each with what it would bring in this one's place, then Remove (Seth, Dec 23: "make it feel like buttons")
function Others({ s, k, on, onPick, onOut }) { const hit = Object.keys(MOVES).filter((x) => !s.plan.includes(x));
  return <div className="try-others" onPointerLeave={() => on(null)}>
    {hit.map((x) => { const w = worth(s, x, s.plan.map((y) => (y === k ? x : y))); return <button type="button" className="try-b is-out" key={x} onPointerEnter={(e) => e.pointerType === "mouse" && on(x)} onClick={() => { on(null); onPick(x); }}>{MOVES[x].l}<em>{w ? `+${money(w)}` : "$0"}</em></button>; })}
    <button type="button" className="try-b is-out" onPointerEnter={() => on(null)} onClick={onOut}>Remove</button></div>; }

// adding, as the meeting card adds someone (asks.jsx): a plus and its words, and what you can add opens under it
const PLUS = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M7 2.5v9M2.5 7h9" /></svg>;
function AddRow({ label, open, setOpen, onAdd, children }) {
  return <li className={`is-add${open ? " is-open" : ""}`}><button type="button" className="try-r try-add" aria-expanded={children ? !!open : undefined} onClick={() => (onAdd ? onAdd() : setOpen(!open))}><i>{PLUS}</i><b>{label}</b></button>
    <AnimatePresence initial={false}>{open && children && <motion.div key="a" className="try-open" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}>{children}</motion.div>}</AnimatePresence></li>; }

function Path({ s, phone }) {
  const [open, setOpen] = useState(null), [hov, setHov] = useState(null), [q, setQ] = useState(""), [inF, setInF] = useState(false);
  const plan = hov ? open ? s.plan.map((k) => (k === open ? hov : k)) : [...s.plan, hov] : s.plan, now = useTween(total(s, plan));
  const put = (next, last, more) => { setOpen(null); setHov(null); set("path", { plan: next, last, miss: "", seen: { ...s.seen, ...Object.fromEntries([...s.plan, ...next].map((k) => [k, 1])) }, ...more }); show(); };
  // after a change the number and the chart are what you want to see: if they've scrolled off, they come back
  const root = useRef(null), show = () => setTimeout(() => { const e = root.current && root.current.parentElement, top = e && e.getBoundingClientRect().top; if (e && top < 72) e.scrollIntoView({ block: "start", behavior: "smooth" }); }, 340);
  const full = s.plan.length >= MAX, tooMany = () => set("path", { miss: "Five is already a lot to run in nine weeks. Swap one instead." });
  const add = () => { const t = q.trim(); if (!t) return; if (full) { tooMany(); return; } const r = sizeUp(t); if (r.miss) { set("path", { miss: r.miss }); return; }
    const k = r.k || `own${Date.now()}`; setQ(""); document.activeElement && document.activeElement.blur(); if (s.plan.includes(k)) { set("path", { miss: `${MOVES[k].l} is already in.` }); return; } put([...s.plan, k], k, r.own ? { own: { ...s.own, [k]: r.own } } : {}); };
  return <>
    <i ref={root} hidden /><Big v={lands(now)} />
    <PathPlot s={s} plan={plan} phone={phone} />
    <ul className="try-rows is-plan"><AnimatePresence initial={false}>{s.plan.map((k, i) => { const m = moveOf(s, k), w = worth(s, k), at = open === k;
      return <motion.li key={k} className={at ? "is-open" : ""} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}>
        <div className="try-r" role="button" tabIndex={0} aria-expanded={at} onClick={() => { setHov(null); setOpen(at ? null : k); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(at ? null : k); } }}>
          <i className="grain" style={{ background: colOf(i) }} /><b>{m.l}</b><em>{w ? `+${money(w)}` : "$0"}</em><span className="try-swap">{phone ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-label={at ? "Cancel" : "Swap"}>{at ? <path d="m4 4 8 8M12 4l-8 8" /> : <path d="M3 5.5h9M9.5 3 12 5.5 9.5 8M13 10.5H4M6.5 8 4 10.5 6.5 13" />}</svg> : at ? "Cancel" : "Swap"}</span></div>
        <AnimatePresence initial={false}>{at && <motion.div key="o" className="try-open" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}><Others s={s} k={k} on={setHov} onPick={(x) => put(s.plan.map((y) => (y === k ? x : y)), x)} onOut={() => put(s.plan.filter((y) => y !== k), null)} /></motion.div>}</AnimatePresence></motion.li>; })}</AnimatePresence>
      {/* a move of your own is typed right in the row, nothing to open; what North already knows is behind Swap (Seth, Dec 23: "add a move should just be text box") */}
      <li className="is-add"><form className="try-r is-own" onSubmit={(e) => { e.preventDefault(); add(); }} onClick={(e) => e.currentTarget.querySelector("input").focus()}><i>{PLUS}</i>
        <input data-kb="" value={q} onChange={(e) => setQ(e.target.value)} onFocus={(e) => { setOpen(null); setHov(null); setInF(true); const t = e.currentTarget; phone && setTimeout(() => t.isConnected && t.scrollIntoView({ block: "center", behavior: "smooth" }), 420); }} onBlur={() => setInF(false)} placeholder={inF ? "3 deals at $50K" : "Add a move"} aria-label="Add a move" enterKeyHint="done" autoComplete="off" />
        {q.trim() && <button type="submit" className="try-swap" onPointerDown={(e) => e.preventDefault()}>Add</button>}</form></li></ul>
  </>; }

// two choices side by side in dollars: the same scale, and what Outbound needs to be back on pace as one full bar in coral
function Vs({ l, v, win, phone }) { const n = phone ? 24 : 48, at = useTween(v), gi = Math.round((BACK / SCALE) * n) - 1;
  return <div className={`try-vs${win ? " is-win" : ""}`}><p><b>{l}</b><em>{money(at)}</em></p><div className="try-lb">{Array.from({ length: n }, (_, i) => <i key={i} className={`grain${i === gi ? " is-pace" : ((i + 0.5) / n) * SCALE <= v ? " is-on" : ""}`} style={{ "--d": i }} />)}</div></div>; }
function Sam({ s, phone }) {
  const v = moveV(s), n = phone ? 25 : 50, on = Math.round((s.d / DAY) * n);
  return <>
    <div className="try-two"><Vs l="Move Sam to Outbound" v={v} win={v > STAY} phone={phone} /><Vs l="Keep Sam on inbound" v={STAY} win={v <= STAY} phone={phone} /><p className="try-key"><i className="grain" />Outbound back on pace, $680K</p></div>
    <div className="try-ask"><b>What Sam books a day on Outbound</b><em>{perDay(s.d)}</em></div>
    <div className="try-pull"><div className="try-lb">{Array.from({ length: n }, (_, i) => <i key={i} className={`grain${i < on ? " is-on" : ""}${i === Math.max(0, on - 1) ? " is-hand" : ""}`} style={{ "--d": 0 }} />)}</div>
      <input type="range" min="0" max="7.5" step="0.1" value={s.d} aria-label="What Sam books a day on Outbound" onChange={(e) => set("sam", { d: +e.target.value, pick: false })} />
      <p><span>$0</span><span>$7.5K before Oct 14</span></p></div>
    <div className="try-ask is-row"><b>Inbound without him</b><Seg2 v={s.inb} set={(x) => set("sam", { inb: x, pick: false })} opts={[["holds", "Holds"], ["bit", "Slips"], ["third", "Drops a third"]]} label="Inbound without him" /></div>
  </>; }

// demos a month, 2 to a tick (4 on the phone): each AE's 20, faint where there's nobody to meet, and the demos there are as one full bar in coral
function Hire({ s, phone }) {
  const [hov, setHov] = useState(false), N = phone ? 20 : 40, per = 80 / N, n = hov ? Math.min(MOST, s.n + 1) : s.n, gi = need(s) / per - 1, P = 723 / N, TW = P * 0.69, h = useTween(held(s));
  return <>
    <Big v={`${Math.round(h)} of ${need(s)}`} />
    <div className="try-land"><svg className="try-ticks" viewBox={`0 0 723 ${TH}`} preserveAspectRatio="none" role="img" aria-label={`${held(s)} of ${need(s)} demos held a month`}>{Array.from({ length: N }, (_, i) => { const a = Math.floor((i * per) / FULL), on = a < n;
      return <g key={i}><rect className="try-tk0" x={i * P} y="0" width={TW} height={TH} rx="1" /><rect className="try-tk" x={i * P} y="0" width={TW} height={TH} rx="1" fill={i === gi ? C.coral : colOf(a)} filter="url(#grain)" style={{ transform: `scaleY(${i === gi || on ? 1 : 0})`, opacity: i !== gi && (a >= s.n || i > gi) ? 0.25 : 1, "--d": i % (N / 4) }} /></g>; })}</svg>
      <p><span>0</span><b style={{ left: `${((gi * P + TW / 2) / 723) * 100}%` }}>{need(s)} demos to hold</b><span>80</span></p></div>
    <ul className="try-rows is-plan"><AnimatePresence initial={false}>{Array.from({ length: s.n }, (_, a) => { const x = Math.max(0, Math.min(FULL, need(s) - a * FULL)); return <motion.li key={a} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}>
        <div className="try-r" role="button" tabIndex={0} onClick={() => set("hire", { n: s.n - 1 })} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set("hire", { n: s.n - 1 }); } }}><i className="grain" style={{ background: colOf(a), opacity: x ? 1 : 0.35 }} /><b>AE {a + 1}</b><em>{x ? `${x} demos` : "No demos"}</em><span className="try-swap">Remove</span></div></motion.li>; })}</AnimatePresence>
      {s.n < MOST && <AddRow key="add" label="Add an AE" onAdd={() => { setHov(false); set("hire", { n: s.n + 1 }); }} />}
      <li><div className="try-r" onClick={(e) => { if (!e.target.closest(".tg")) set("hire", { out: !s.out }); }}><b>Sam moves back to Outbound</b><em>+20 demos</em><Toggle on={s.out} onChange={(x) => set("hire", { out: x })} label="Sam moves back to Outbound" /></div></li>
      <li><div className="try-r is-still"><b>Cost, from January</b><em>${s.n * 12}K a month</em></div></li></ul>
  </>; }

const sayOf = (k, s) => k === "path" ? pathSay(s) : k === "sam" ? samSay(s) : hireSay(s);
const VIEW = { path: Path, sam: Sam, hire: Hire };
export function TryIt({ k, phone }) { const s = useTry(k), V = VIEW[k];
  return <div className={`try${phone ? " is-phone" : ""}`}><V s={s} phone={phone} /></div>; }
// what North says back, under the buttons with its mark: it's about the whole plan, not one row, and the buttons never move for it
// (Seth, Dec 23: "maybe its under the buttons and has a north icon next to it"). It opens its own room, and comes clear of the chat bar
export function TrySay({ k, phone }) { const s = useTry(k), say = s.done ? CALLS[k].done(s) : sayOf(k, s), ref = useRef(null), first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return; } if (!say) return;
    const t = setTimeout(() => { const e = ref.current, r = e && e.getBoundingClientRect(); if (r && r.bottom > window.innerHeight - 170) e.scrollIntoView({ block: "end", behavior: prefersReduced ? "auto" : "smooth" }); }, TM.open.duration * 1000 + 20); return () => clearTimeout(t); }, [say]);
  return <AnimatePresence initial={false}>{say && <motion.div key="say" ref={ref} className={`try-say${phone ? " is-phone" : ""}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}>
    <div><NorthLogo size={20} /><AnimatePresence mode="popLayout" initial={false}><motion.p key={say} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade }}>{say}</motion.p></AnimatePresence></div></motion.div>}</AnimatePresence>; }
// the moves, in the answer's row on desktop (left, the icons right) and at the card's foot on the phone: the call, and North's own pick beside it
// as the outlined button, there from the start (Seth, Dec 23)
export function TryMove({ k, phone }) { const s = useTry(k), l = CALLS[k].move(s), fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: TM.out } }, transition: { duration: TM.fade } };
  return <span className={`try-moves${phone ? " is-phone" : ""}`}><AnimatePresence mode="popLayout" initial={false}>{s.done ? <motion.button key="undo" type="button" className="try-b is-out" {...fade} onClick={() => set(k, {})}>Undo</motion.button>
    : [l && <motion.button key="go" type="button" className="cc-btn try-b" {...fade} onClick={() => { S[k] = { ...S[k], done: true }; subs.forEach((f) => f()); }}>{l}</motion.button>,
      // North's pick, then back to yours: the two flip, so you can compare them, and the button never goes away under you
      CALLS[k].isPick(s) ? s.mine && <motion.button key="mine" type="button" className="try-b is-out" {...fade} onClick={() => set(k, { ...s.mine, mine: null })}>Back to mine</motion.button>
        : <motion.button key="pick" type="button" className="try-b is-out" {...fade} onClick={() => { const { mine, tried, done, ...now } = s; set(k, { ...CALLS[k].pick, mine: now }); }}>North’s pick</motion.button>]}</AnimatePresence></span>; }
