// Try it before you commit (Seth, Dec 23): a call opens as something you try, not an answer you accept. You switch things on, the
// chart and the gap answer as you do, and each try shows what it costs. North keeps its own pick until you've tried one.
// Three kinds of call, one card: put moves together (path), choose one (sam), how many (hire). Every cost here is sample data, said so
// on the card; the dollar figures are the prototype's own (goals.jsx "outbound" and "hire", chat.jsx ANSWERS.year).
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C, SERIES, prefersReduced } from "./lib.js";
import { Toggle } from "./settings.jsx";
import { M as TM } from "./tryit-motion.js";

const S = { path: { plan: ["out", "exp", "logo"], own: {}, seen: {}, last: null, miss: "" }, sam: { r: null, inb: "holds", seen: { holds: 1 } }, hire: { n: 0, out: false } }, subs = new Set();
const set = (k, p) => { S[k] = { ...S[k], tried: true, done: null, ...p }; subs.forEach((f) => f()); };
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
  save: { l: "Save the 4 quiet renewals", v: 160, who: "Jordan", cost: "Jordan calls four accounts nobody has spoken to in 60 days", re: /renew|churn|retention|quiet|save|at.?risk|brightline/, note: "Same money as new logos, and it doesn’t wait on the HubSpot sync." },
  fup: { l: "Follow up Sam’s lost demos", v: 250, who: "Orin", cost: "Orin sends 11 emails in Sam’s name", re: /lost|follow|demo|no.?show/ },
  pull: { l: "Close January deals early at 10% off", v: 220, who: "Caleb", cost: "January starts $220K behind", re: /discount|early|january|pull|q1|% off|forward|promo/, note: "It’s January’s money. You make this year and start the next one $220K down." },
  hire: { l: "Hire two AEs", v: 0, who: "Heather", cost: "$24K a month, from January", re: /hire|hiring|aes?\b|reps?\b|headcount|recruit/, note: "Adds nothing by Dec 31. A new AE takes 90 days to ramp, so this is next year’s number." } };
const MAX = 5, PICK = ["out", "exp", "logo", "save"];
const moveOf = (s, k) => MOVES[k] || s.own[k];
// two moves can be the same money: with Sam back on Outbound he works his own lost demos
const worth = (s, k, plan = s.plan) => (k === "fup" && plan.includes("out") ? 60 : moveOf(s, k).v);
const total = (s, plan = s.plan) => plan.reduce((a, k) => a + worth(s, k, plan), 0);
const pathSay = (s) => { if (s.miss) return s.miss; const t = LANDS + total(s) - PLAN, m = s.last && s.plan.includes(s.last) ? moveOf(s, s.last) : null;
  const note = (m && s.last === "fup" && s.plan.includes("out") ? "These two overlap. Once Sam’s back he works those demos himself, so the emails add $60K, not $250K." : s.last === "out" && s.plan.includes("fup") ? "These two overlap. Sam works his own lost demos once he’s back, so the emails drop to $60K." : m && m.note) || "";
  const room = t < 0 ? `You miss by ${money(-t)}.` : t < 120 ? `You clear the plan by ${money(t)}, so one slipped deal sinks it.` : `That’s ${money(t)} of room, enough to lose a deal and still make it.`;
  return `${note}${note ? " " : ""}${room}`; };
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

// moving Sam: not which outcome is bigger (that one's obvious) but what it hangs on. Moving him is worth $680K if he gets all of his old
// Outbound pace back; keeping him and sending Orin's follow-ups is worth $250K either way. You say how much he gets back and what inbound does
// without him, and the card shows where the answer flips (Seth, Dec 23: "no shit we would move sam back")
const BACK = 680, STAY = 250, DAY = 7.5;
const INB = [{ k: "holds", l: "Inbound holds without him", slip: 0 }, { k: "bit", l: "Inbound slips a little", slip: 80 }, { k: "third", l: "Inbound loses a third of its held demos", slip: 240 }];
const even = (k) => Math.round(((STAY + INB.find((x) => x.k === k).slip) / BACK) * 100), day = (pc) => `$${((DAY * pc) / 100).toFixed(1)}K a day`;
const samSay = (s) => { const e = even(s.inb), d = s.r - e;
  if (s.r == null) return `He booked ${day(100)} on Outbound before Oct 14, and 14 of his prospects are still open. How much of that do you think he gets back?`;
  if (s.pick) return `I’d guess 60%. The 14 prospects are real, but they’ve been cold for two weeks. That beats ${e}%, not by a lot, so I’d move him for a week and look.`;
  if (Math.abs(d) <= 6) return `Too close to call from here. It turns on ${day(e)}, and a week on Outbound would tell you.`;
  return d > 0 ? `He only has to beat ${e}%, about ${day(e)}. Under that, you’re better off keeping him and sending his follow-ups.` : `At ${s.r}% Orin’s follow-ups bring in more, and nobody has to move. He’d need to get past ${e}%, about ${day(e)}.`; };

const FULL = 20, SEATS = 4;
const demos = (s) => 40 + (s.out ? 20 : 0), each = (s) => (s.n ? Math.min(FULL, demos(s) / s.n) : 0);
const hireSay = (s) => { const e = Math.round(each(s)), left = demos(s) - s.n * FULL;
  if (!s.n) return `There are ${demos(s)} demos a month nobody has time for.`;
  if (left > 0) return `Full from the first week, and ${left} demos a month still go unheld. You can afford one more.`;
  if (left === 0) return s.out ? "What I’d do if Sam moves. Every demo is held and nobody’s waiting for work." : "What I’d do. Every demo is held and nobody’s waiting for work. A third only works if Outbound recovers.";
  return `Everyone gets ${e} demos instead of 20. You’d pay for ${s.n} and get the work of ${demos(s) / FULL}.`; };

const CALLS = {
  path: { move: (s) => (s.plan.length ? "Go with these" : null), pick: { plan: PICK, last: "save", miss: "" }, isPick: (s) => s.plan.length === PICK.length && PICK.every((k) => s.plan.includes(k)),
    done: (s) => { const who = [...new Set(s.plan.map((k) => moveOf(s, k).who))]; return `${and(who)} ${who.length > 1 || who[0] === "You" ? "have" : "has"} it. On Nov 11 I’ll show you where it’s landing, beside the ${lands(total(s))} you saw here.`; } },
  sam: { move: (s) => { if (s.r == null) return null; const d = s.r - even(s.inb); return d < -6 ? "Keep Sam" : d < 15 ? "Try a week" : "Move Sam"; }, pick: { r: 60, inb: "bit", pick: true }, isPick: (s) => !!s.pick,
    done: (s) => { const e = even(s.inb), d = s.r - e; return d < -6 ? "Orin has the follow-ups, and Sam stays where he is. On Nov 11 I’ll show you what they brought." : `Caleb has it. If Sam’s under ${day(e)} ${d < 15 ? "on Nov 4" : "on Nov 11"}, I’ll bring this back to you.`; } },
  hire: { move: (s) => (s.n ? `Hire ${["", "one", "two", "three", "four"][s.n]}` : null), pick: { n: 2, out: false }, isPick: (s) => s.n === 2 + (s.out ? 1 : 0),
    done: (s) => `Heather has it. They start in January, and I’ll show you their demos beside the ${Math.round(each(s))} each you saw here.` } };

// ---- a number that travels to where it's going
function useTween(to) { const [v, setV] = useState(to), r = useRef(to);
  useEffect(() => { if (prefersReduced) { r.current = to; setV(to); return; } const from = r.current, t0 = performance.now(); let raf;
    const f = (t) => { const x = Math.min(1, (t - t0) / (TM.count * 1000)), e = 1 - Math.pow(1 - x, 3); r.current = from + (to - from) * e; setV(r.current); if (x < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [to]);
  return v; }

const Big = ({ v }) => <div className="cc-big try-big"><span>{v}</span></div>;
// what a try costs, under its own name, once it's on
const Cost = ({ on, t }) => <AnimatePresence initial={false}>{on && t && <motion.small initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}><span>{t}</span></motion.small>}</AnimatePresence>;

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

// what else could go in: each opens the chart to it as you point, and what it's worth stays beside the ones you've tried
function Others({ s, on, find = "", onPick, onOut }) { const q = find.trim().toLowerCase(), all = Object.keys(MOVES).filter((k) => !s.plan.includes(k)), hit = q ? all.filter((k) => MOVES[k].l.toLowerCase().includes(q) || MOVES[k].re.test(q)) : all;
  return <motion.div className="try-others" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}><div onPointerLeave={() => on(null)}>
    {hit.map((k) => <button type="button" key={k} onPointerDown={(e) => e.preventDefault()} onPointerEnter={(e) => e.pointerType === "mouse" && on(k)} onClick={(e) => { e.stopPropagation(); on(null); onPick(k); }}><span>{MOVES[k].l}</span>{s.seen[k] && <em>{worth(s, k, [...s.plan, k]) ? `+${money(worth(s, k, [...s.plan, k]))}` : "$0"}</em>}</button>)}
    {onOut && <button type="button" className="is-out" onClick={(e) => { e.stopPropagation(); onOut(); }}><span>Take it out</span></button>}</div></motion.div>; }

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
          <i className="grain" style={{ background: colOf(i) }} /><b>{m.l}</b><em>{w ? `+${money(w)}` : "$0"}</em><span className="try-swap">{phone ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-label={at ? "Keep" : "Swap"}>{at ? <path d="m4 10 4-4 4 4" /> : <path d="M3 5.5h9M9.5 3 12 5.5 9.5 8M13 10.5H4M6.5 8 4 10.5 6.5 13" />}</svg> : at ? "Keep" : "Swap"}</span></div>
        <AnimatePresence initial={false}>{at && <motion.div key="o" className="try-open" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}><p>{m.cost}</p>
          <Others s={s} on={setHov} onPick={(x) => put(s.plan.map((y) => (y === k ? x : y)), x)} onOut={() => put(s.plan.filter((y) => y !== k), null)} /></motion.div>}</AnimatePresence></motion.li>; })}</AnimatePresence>
      <li className="is-add"><form onSubmit={(e) => { e.preventDefault(); add(); }}><input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => { setOpen(null); setInF(true); }} onBlur={() => { setInF(false); setHov(null); }} placeholder="Add a move, or type your own" aria-label="Add a move, or type your own" enterKeyHint="done" />
        {q.trim() && <button type="submit" className="try-swap" onPointerDown={(e) => e.preventDefault()}>Try it</button>}</form>
        <AnimatePresence initial={false}>{inF && <Others key="a" s={s} on={setHov} find={q} onPick={(x) => { setQ(""); document.activeElement && document.activeElement.blur(); full ? tooMany() : put([...s.plan, x], x); }} />}</AnimatePresence></li></ul>
  </>; }

// how much he gets back, 0 to 100%: drag anywhere on it. Filled to what you believe; the full coral bar is where the two choices come out
// even. Past it, move him
function Sam({ s, phone }) {
  const n = phone ? 25 : 50, e = even(s.inb), ei = Math.min(n - 1, Math.round((e / 100) * n)), v = useTween(s.r ?? 0), at = (s.r ?? 0) / 100 * n, d = s.r == null ? null : s.r - e;
  return <>
    <Big v={d == null ? "Your call" : Math.abs(d) <= 6 ? "Too close" : d > 0 ? "Move him" : "Keep him"} />
    <div className="try-ask"><b>How much of his old Outbound pace Sam gets back</b><em>{s.r == null ? "" : `${Math.round(v)}%`}</em></div>
    <div className="try-pull"><div className="try-lb">{Array.from({ length: n }, (_, i) => <i key={i} className={`grain${i === ei ? " is-pace" : i + 0.5 <= at ? " is-on" : ""}${s.r != null && i === Math.max(0, Math.round(at) - 1) ? " is-hand" : ""}`} style={{ "--d": 0 }} />)}</div>
      <input type="range" min="0" max="100" step="1" value={s.r ?? 0} aria-label="How much of his old Outbound pace Sam gets back" onChange={(ev) => set("sam", { r: +ev.target.value, pick: false })} onPointerDown={(ev) => { const b = ev.currentTarget.getBoundingClientRect(); set("sam", { r: Math.max(0, Math.min(100, Math.round(((ev.clientX - b.left) / b.width) * 100))), pick: false }); }} />
      <p><span>None</span><b style={{ left: `${((ei + 0.5) / n) * 100}%` }}>Even at {e}%</b><span>All of it</span></p></div>
    <ul className="try-rows is-one" role="radiogroup" aria-label="What inbound does without him">{INB.map((x) => { const on = s.inb === x.k, go = () => set("sam", { inb: x.k, pick: false, seen: { ...s.seen, [x.k]: 1 } }); return <li key={x.k} role="radio" aria-checked={on} tabIndex={0} className={on ? "is-on" : ""} onKeyDown={(ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); go(); } }} onClick={go}>
      <div><b>{x.l}</b></div><AnimatePresence initial={false}>{(on || s.seen[x.k]) && <motion.em initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: TM.fade }}>needs {even(x.k)}%</motion.em>}</AnimatePresence></li>; })}</ul>
  </>; }

function Hire({ s }) {
  const [hov, setHov] = useState(null), n = hov ?? s.n, e = each(s), v = useTween(e);
  return <>
    <Big v={`${Math.round(v)}`} />
    <div className="try-seats" onPointerLeave={() => setHov(null)}>{Array.from({ length: SEATS }, (_, k) => { const on = k < s.n, soon = !on && k < n, fill = on ? e : soon ? each({ ...s, n }) : 0;
      return <button type="button" key={k} aria-label={`${k + 1} hired`} aria-pressed={on} onPointerEnter={(ev) => ev.pointerType === "mouse" && setHov(k + 1)} onClick={() => { setHov(null); set("hire", { n: s.n === k + 1 ? k : k + 1 }); }}>
        <span className="try-rungs">{Array.from({ length: FULL }, (_, i) => <i key={i} className={`grain${FULL - i <= Math.round(fill) ? on ? " is-on" : " is-soon" : ""}`} style={{ "--d": FULL - i }} />)}</span><em>{on ? `AE ${k + 1}` : "Add"}</em></button>; })}</div>
    <ul className="try-rows">
      <li className="is-set"><div><b>{s.n ? `$${s.n * 12}K a month, from January` : "What it costs a month"}</b></div><em>{s.n ? "" : "$0"}</em></li>
      <li onClick={(ev) => { if (!ev.target.closest(".tg")) set("hire", { out: !s.out }); }}><div><b>Sam moves back to Outbound</b><Cost on={s.out} t="His pipeline brings 20 more demos a month" /></div><Toggle on={s.out} onChange={(x) => set("hire", { out: x })} label="Sam moves back to Outbound" /></li></ul>
  </>; }

const sayOf = (k, s) => k === "path" ? pathSay(s) : k === "sam" ? samSay(s) : hireSay(s);
const VIEW = { path: Path, sam: Sam, hire: Hire };
export function TryIt({ k, phone }) {
  const s = useTry(k), V = VIEW[k], call = CALLS[k], say = s.done ? call.done(s) : s.tried || k !== "hire" ? sayOf(k, s) : "Add someone and see how busy they’d be.";
  return <div className={`try${phone ? " is-phone" : ""}`}><V s={s} phone={phone} />
    <div className="try-say"><AnimatePresence mode="popLayout" initial={false}><motion.p key={say} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade }}>{say}</motion.p></AnimatePresence>
      <AnimatePresence initial={false}>{s.tried && !s.done && !call.isPick(s) && <motion.button key="pick" type="button" className="try-pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade, delay: 0.2 }}
        onClick={() => set(k, k === "sam" ? { ...call.pick, seen: { ...s.seen, bit: 1 } } : k === "hire" ? { n: 2 + (s.out ? 1 : 0) } : call.pick)}>Show North’s pick</motion.button>}</AnimatePresence></div>
  </div>; }
// the one move, in the answer's row on desktop (left, the icons right) and at the card's foot on the phone
export function TryMove({ k, btn = "cc-btn ch-move" }) { const s = useTry(k), l = CALLS[k].move(s);
  return <AnimatePresence mode="popLayout" initial={false}>{s.done ? <motion.button key="undo" type="button" className="try-pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade }} onClick={() => set(k, {})}>Undo</motion.button>
    : l && <motion.button key="go" type="button" className={btn} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: TM.fade }} onClick={() => { S[k] = { ...S[k], done: true }; subs.forEach((f) => f()); }}>{l}</motion.button>}</AnimatePresence>; }
