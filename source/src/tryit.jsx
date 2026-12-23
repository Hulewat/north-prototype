// Try it before you commit (Seth, Dec 23): a call opens as something you try, not an answer you accept. You switch things on, the
// chart and the gap answer as you do, and each try shows what it costs. North keeps its own pick until you've tried one.
// Three kinds of call, one card: put moves together (path), choose one (sam), how many (hire). Every cost here is sample data, said so
// on the card; the dollar figures are the prototype's own (goals.jsx "outbound" and "hire", chat.jsx ANSWERS.year).
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C, SERIES, prefersReduced } from "./lib.js";
import { Toggle } from "./settings.jsx";
import { M as TM } from "./tryit-motion.js";

const S = { path: { on: {} }, sam: { at: "asis", seen: {} }, hire: { n: 0, out: false } }, subs = new Set();
const set = (k, p) => { S[k] = { ...S[k], tried: true, done: null, ...p }; subs.forEach((f) => f()); };
const useTry = (k) => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => S[k]);

export const money = (v) => (v >= 995 ? `$${(v / 1000).toFixed(2)}M` : `$${Math.round(v / 10) * 10}K`);
const and = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

// ---- the three calls
const PATH = [
  { k: "out", l: "Outbound back to pace", v: 680, cost: "Sam leaves inbound, which slips from 128% to 112% of pace", who: "Caleb" },
  { k: "exp", l: "Expansion win rate to 45%", v: 300, cost: "You sponsor the top 10 deals, about 10 hours before Dec 31", who: "Heather" },
  { k: "logo", l: "New logos on pace", v: 160, cost: "Dustin’s HubSpot sync goes ahead of the Portal setups", who: "Dustin" }];
const GAP = 1090, LANDS = 38.94;
const PATH_SAY = {
  "": "Nothing on, and you land $1.09M short.",
  out: "The biggest single move, and inbound has room to give. You’re still $410K short.",
  exp: "It helps, but it’s your time, and it leaves $790K to find.",
  logo: "The smallest one. On its own it holds up Portal for $160K.",
  "out,exp": "Where I’d start. Almost all of the gap, and Portal stays on track. The last $110K is one good week of Outbound.",
  "out,logo": "Close, but Portal waits for the smallest of the three.",
  "exp,logo": "Without Outbound you don’t get near it.",
  "out,exp,logo": "Over, by $50K. That’s one slipped deal, and Portal waits for it." };

const SAM = [
  { k: "asis", l: "Leave things as they are", v: 0, out: 23, inb: 128, cost: "", say: "Outbound finishes the year where it is, and you land $1.09M short." },
  { k: "move", l: "Move Sam back to Outbound", v: 680, out: 100, inb: 112, cost: "Inbound gives up one person and still clears its pace", say: "What I’d do. Inbound gives up 16 points it can spare, and Outbound gets back to pace. Watch inbound’s held demos.", go: "Move Sam", who: "Caleb" },
  { k: "fup", l: "Keep Sam, follow up his lost demos", v: 250, out: 51, inb: 128, cost: "Nobody moves. Orin sends 11 follow-ups in Sam’s name", say: "The quiet option. Nobody moves, but Outbound is still at half its pace in December.", go: "Send them", who: "Orin" }];

const FULL = 20, SEATS = 4;
const demos = (s) => 40 + (s.out ? 20 : 0), each = (s) => (s.n ? Math.min(FULL, demos(s) / s.n) : 0);
const hireSay = (s) => { const e = Math.round(each(s)), left = demos(s) - s.n * FULL;
  if (!s.n) return `There are ${demos(s)} demos a month nobody has time for.`;
  if (left > 0) return `Full from the first week, and ${left} demos a month still go unheld. You can afford one more.`;
  if (left === 0) return s.out ? "What I’d do if Sam moves. Every demo is held and nobody’s waiting for work." : "What I’d do. Every demo is held and nobody’s waiting for work. A third only works if Outbound recovers.";
  return `Everyone gets ${e} demos instead of 20. You’d pay for ${s.n} and get the work of ${demos(s) / FULL}.`; };

const CALLS = {
  path: { move: (s) => { const on = PATH.filter((r) => s.on[r.k]); return on.length ? "Go with these" : null; }, pick: { on: { out: true, exp: true } }, isPick: (s) => !!(s.on.out && s.on.exp && !s.on.logo),
    done: (s) => { const on = PATH.filter((r) => s.on[r.k]); return `${and(on.map((r) => r.who))} ${on.length > 1 ? "have" : "has"} it. On Nov 11 I’ll show you what it brought, beside the ${money(on.reduce((a, r) => a + r.v, 0))} you saw here.`; } },
  sam: { move: (s) => SAM.find((o) => o.k === s.at).go || null, pick: { at: "move" }, isPick: (s) => s.at === "move",
    done: (s) => { const o = SAM.find((x) => x.k === s.at); return `${o.who} has it. On Nov 11 I’ll show you what it brought, beside the ${money(o.v)} you saw here.`; } },
  hire: { move: (s) => (s.n ? `Hire ${["", "one", "two", "three", "four"][s.n]}` : null), pick: { n: 2, out: false }, isPick: (s) => s.n === 2 + (s.out ? 1 : 0),
    done: (s) => `Heather has it. They start in January, and I’ll show you their demos beside the ${Math.round(each(s))} each you saw here.` } };

// ---- a number that travels to where it's going
function useTween(to) { const [v, setV] = useState(to), r = useRef(to);
  useEffect(() => { if (prefersReduced) { r.current = to; setV(to); return; } const from = r.current, t0 = performance.now(); let raf;
    const f = (t) => { const x = Math.min(1, (t - t0) / (TM.count * 1000)), e = 1 - Math.pow(1 - x, 3); r.current = from + (to - from) * e; setV(r.current); if (x < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [to]);
  return v; }

const Big = ({ v, l, good }) => <div className="cc-big try-big"><span>{v}</span><em className={good ? "is-good" : ""}>{l}</em></div>;
// what a try costs, under its own name, once it's on
const Cost = ({ on, t }) => <AnimatePresence initial={false}>{on && t && <motion.small initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}><span>{t}</span></motion.small>}</AnimatePresence>;

// the tick chart (chat.jsx TK): 55 ticks, 9 on a 13.22 pitch, 96 tall. Empty until something fills it; point at a row and its ticks show
// faintly where they'd go
const N = 55, TW = 9, TH = 96, TP = (723 - TW) / (N - 1);
function PathPlot({ s, hov }) {
  const rows = PATH.filter((r) => s.on[r.k] || r.k === hov); let acc = 0;
  const own = Array(N).fill(null); rows.forEach((r) => { const a = Math.round((acc / GAP) * N); acc += r.v; const b = Math.min(N, Math.round((acc / GAP) * N)); for (let i = a; i < b; i++) own[i] = { r, d: i - a }; });
  return <svg className="try-ticks" viewBox={`0 0 723 ${TH}`} role="img" aria-label="How much of the $1.09M gap is closed">
    {own.map((o, i) => { const x = i * TP, lit = o && s.on[o.r.k]; return <g key={i}>
      <rect className="try-tk0" x={x} y="0" width={TW} height={TH} rx="1" />
      <rect className="try-tk" x={x} y="0" width={TW} height={TH} rx="1" fill={o ? SERIES[PATH.indexOf(o.r)] : SERIES[0]} filter="url(#grain)" style={{ transform: `scaleY(${o ? 1 : 0})`, opacity: lit ? 1 : o ? 0.22 : 0, "--d": o ? o.d : 0 }} /></g>; })}
  </svg>; }

function Path({ s }) {
  const [hov, setHov] = useState(null), sum = PATH.reduce((a, r) => a + (s.on[r.k] ? r.v : 0), 0), left = useTween(GAP - sum), over = left < -4;
  return <>
    <Big v={money(Math.abs(left))} l={`${over ? "over" : "short of"} plan · lands at $${(LANDS + (GAP - left) / 1000).toFixed(2)}M`} good={over} />
    <PathPlot s={s} hov={hov} />
    <ul className="try-rows" onPointerLeave={() => setHov(null)}>{PATH.map((r, i) => <li key={r.k} onPointerEnter={(e) => e.pointerType === "mouse" && setHov(r.k)}
      onClick={(e) => { if (!e.target.closest(".tg")) set("path", { on: { ...s.on, [r.k]: !s.on[r.k] } }); }}>
      <i className="grain" style={{ background: SERIES[i] }} /><div><b>{r.l}</b><Cost on={!!s.on[r.k]} t={r.cost} /></div><em>+{money(r.v)}</em>
      <Toggle on={!!s.on[r.k]} onChange={(v) => set("path", { on: { ...s.on, [r.k]: v } })} label={r.l} /></li>)}</ul>
  </>; }

// a lane against its pace: 49 ticks (21 on the phone) run to 140%, and pace is one of them, a full bar in coral (Seth, Dec 23: "a full bar not a weird line")
function Lane({ l, v, phone }) { const n = phone ? 21 : 49, pace = (n * 5) / 7, at = useTween(v);
  return <div className="try-lane"><span>{l}</span><div className="try-lb">{Array.from({ length: n }, (_, i) => <i key={i} className={`grain${i === pace ? " is-pace" : ((i + 0.5) / n) * 140 <= v ? " is-on" : ""}`} style={{ "--d": i }} />)}</div><em>{Math.round(at)}%</em></div>; }
function Sam({ s, phone }) {
  const o = SAM.find((x) => x.k === s.at), left = useTween(GAP - o.v);
  return <>
    <Big v={money(left)} l="short of plan on Dec 31" />
    <div className="try-lanes"><Lane l="Outbound" v={o.out} phone={phone} /><Lane l="Inbound" v={o.inb} phone={phone} /><p><i className="grain" />Pace</p></div>
    <ul className="try-rows is-one" role="radiogroup">{SAM.map((x) => { const on = s.at === x.k, tried = on || s.seen[x.k]; return <li key={x.k} role="radio" aria-checked={on} tabIndex={0} className={on ? "is-on" : ""}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set("sam", { at: x.k, seen: { ...s.seen, [s.at]: 1, [x.k]: 1 } }); } }} onClick={() => set("sam", { at: x.k, seen: { ...s.seen, [s.at]: 1, [x.k]: 1 } })}>
      <div><b>{x.l}</b><Cost on={on} t={x.cost} /></div>
      {/* what it came to stays beside each one you've tried, so the last ones can be compared */}
      <AnimatePresence initial={false}>{tried && <motion.em initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: TM.fade }}>{money(GAP - x.v)} short</motion.em>}</AnimatePresence></li>; })}</ul>
  </>; }

function Hire({ s }) {
  const [hov, setHov] = useState(null), n = hov ?? s.n, e = each(s), v = useTween(e);
  return <>
    <Big v={`${Math.round(v)}`} l={s.n ? "demos a month each · 20 is a full load" : "nobody hired yet"} />
    <div className="try-seats" onPointerLeave={() => setHov(null)}>{Array.from({ length: SEATS }, (_, k) => { const on = k < s.n, soon = !on && k < n, fill = on ? e : soon ? each({ ...s, n }) : 0;
      return <button type="button" key={k} aria-label={`${k + 1} hired`} aria-pressed={on} onPointerEnter={(ev) => ev.pointerType === "mouse" && setHov(k + 1)} onClick={() => { setHov(null); set("hire", { n: s.n === k + 1 ? k : k + 1 }); }}>
        <span className="try-rungs">{Array.from({ length: FULL }, (_, i) => <i key={i} className={`grain${FULL - i <= Math.round(fill) ? on ? " is-on" : " is-soon" : ""}`} style={{ "--d": FULL - i }} />)}</span><em>{on ? `AE ${k + 1}` : "Add"}</em></button>; })}</div>
    <ul className="try-rows">
      <li className="is-set"><div><b>{s.n ? `$${s.n * 12}K a month, from January` : "What it costs a month"}</b></div><em>{s.n ? "" : "$0"}</em></li>
      <li onClick={(ev) => { if (!ev.target.closest(".tg")) set("hire", { out: !s.out }); }}><div><b>Sam moves back to Outbound</b><Cost on={s.out} t="His pipeline brings 20 more demos a month" /></div><Toggle on={s.out} onChange={(x) => set("hire", { out: x })} label="Sam moves back to Outbound" /></li></ul>
  </>; }

const sayOf = (k, s) => k === "path" ? PATH_SAY[PATH.filter((r) => s.on[r.k]).map((r) => r.k).join(",")] : k === "sam" ? SAM.find((o) => o.k === s.at).say : hireSay(s);
const VIEW = { path: Path, sam: Sam, hire: Hire };
export function TryIt({ k, phone }) {
  const s = useTry(k), V = VIEW[k], call = CALLS[k], say = s.done ? call.done(s) : s.tried ? sayOf(k, s) : { path: "Switch one on and see what it does.", sam: "Pick one and see what it does to both.", hire: "Add someone and see how busy they’d be." }[k];
  return <div className={`try${phone ? " is-phone" : ""}`}><V s={s} phone={phone} />
    <div className="try-say"><AnimatePresence mode="popLayout" initial={false}><motion.p key={say} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade }}>{say}</motion.p></AnimatePresence>
      <AnimatePresence initial={false}>{s.tried && !s.done && !call.isPick(s) && <motion.button key="pick" type="button" className="try-pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade, delay: 0.2 }}
        onClick={() => set(k, k === "sam" ? { ...call.pick, seen: { ...s.seen, [s.at]: 1, move: 1 } } : k === "hire" ? { n: 2 + (s.out ? 1 : 0) } : call.pick)}>Show North’s pick</motion.button>}</AnimatePresence></div>
  </div>; }
// the one move, in the answer's row on desktop (left, the icons right) and at the card's foot on the phone
export function TryMove({ k, btn = "cc-btn ch-move" }) { const s = useTry(k), l = CALLS[k].move(s);
  return <AnimatePresence mode="popLayout" initial={false}>{s.done ? <motion.button key="undo" type="button" className="try-pick" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade }} onClick={() => set(k, {})}>Undo</motion.button>
    : l && <motion.button key="go" type="button" className={btn} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: TM.fade }} onClick={() => { S[k] = { ...S[k], done: true }; subs.forEach((f) => f()); }}>{l}</motion.button>}</AnimatePresence>; }
