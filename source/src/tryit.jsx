// Try it before you commit (Seth, Dec 23): a call opens as something you try, not an answer you accept. You switch things on, the
// chart and the gap answer as you do, and each try shows what it costs. North keeps its own pick until you've tried one.
// Three kinds of call, one card: put moves together (path), choose one (sam), how many (hire). Every cost here is sample data, said so
// on the card; the dollar figures are the prototype's own (goals.jsx "outbound" and "hire", chat.jsx ANSWERS.year).
import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C, SERIES, prefersReduced } from "./lib.js";
import { NorthLogo } from "./marks.jsx";
import { TipBody } from "./visuals.jsx";
import { Seg2 } from "./meetings.jsx";
import { M as TM } from "./tryit-motion.js";

const S = { path: { plan: ["out", "exp", "logo"], own: {}, seen: {}, last: null, miss: "" }, sam: { d: 7.5 }, hire: { n: 3 }, later: { plan: [], own: {}, seen: {}, last: null, miss: "", went: {}, cut: {}, open: null } }, subs = new Set();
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
  pull: { l: "Close January early at 10% off", v: 220, who: "Caleb", cost: "January starts $220K behind", re: /discount|early|january|pull|q1|% off|forward|promo/, note: "Closing January’s deals early is January’s money. You make this year and start the next one $220K down." },
  hire: { l: "Hire two AEs", v: 0, who: "Heather", cost: "$24K a month, from January", re: /hire|hiring|aes?\b|reps?\b|headcount|recruit/, note: "Hiring adds nothing by Dec 31. A new AE takes 90 days to ramp, so this is next year’s number." } };
const MAX = 5, PICK = ["out", "exp", "logo", "save"];
const moveOf = (s, k) => MOVES[k] || s.own[k];
// two moves can be the same money: with Sam back on Outbound he works his own lost demos
const worth = (s, k, plan = s.plan) => (s.went && k in s.went ? s.went[k] /* two weeks on: what it's on track for */ : k === "fup" && plan.includes("out") && !(s.cut && s.cut.out) ? 60 : moveOf(s, k).v);
const total = (s, plan = s.plan) => plan.reduce((a, k) => a + worth(s, k, plan), 0);
const pathSay = (s) => { if (s.miss) return s.miss; if (s.went) return laterSay(s); const m = s.last && s.plan.includes(s.last) ? moveOf(s, s.last) : null;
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

// ---- two weeks on (Seth, Dec 24: "lets do it"): the plan you went with comes back as the same card, each move beside what you picked it for.
// The one that's furthest behind is the only one that asks for anything: swap it, and what it already has open still closes. Then the plan can be
// put right with what's left, or not. What each move is on track for is sample data; the picks are the ones made on the card
const ON = { out: 240, exp: 280, logo: 160, save: 160, fup: 190, pull: 220, hire: 0 }, onTrack = (s, k) => (k in ON ? ON[k] : Math.round((moveOf(s, k).v * 0.5) / 10) * 10);
const OPEN = { out: "Outbound deals already open", exp: "Expansion deals already open", logo: "New logos already open", save: "Renewals already saved", fup: "Replies Orin already has", pull: "Deals already pulled in" };
const SHORT = { out: "Outbound", exp: "expansion", logo: "new logos", save: "the renewals", fup: "the follow-ups", pull: "January’s deals" }, short = (s, k) => SHORT[k] || moveOf(s, k).l, Up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const AFTER = { out: "Sam goes back to Inbound, and Caleb still closes the $240K that’s open." };
const isWent = (s, k) => !!s.went && k in s.went, lags = (s, k) => isWent(s, k) && !s.cut[k] && s.went[k] < moveOf(s, k).v * 0.8;
const behindOf = (s) => Object.keys(s.went).filter((k) => lags(s, k)).sort((a, b) => moveOf(s, b).v - s.went[b] - (moveOf(s, a).v - s.went[a]))[0] || null;
const changed = (s) => s.plan.some((k) => !isWent(s, k)) || Object.keys(s.cut).length > 0;
// what closes the rest: the biggest moves not in it yet, never January's money (it's next year's)
const fillFor = (s, b) => { const base = Object.keys(s.went), cut = b ? { [b]: 1 } : {}, out = [...base], t = { ...s, cut }; for (const k of ["fup", "save", "logo", "exp"]) { if (LANDS + total(t, out) >= PLAN || out.length >= MAX) break; if (!out.includes(k)) out.push(k); } return { plan: out, cut }; };
export const startLater = () => { const p = S.path; S.later = { plan: [...p.plan], own: p.own, seen: {}, last: null, miss: "", went: Object.fromEntries(p.plan.map((k) => [k, onTrack(p, k)])), cut: {}, open: null }; subs.forEach((f) => f()); };
export const wentWith = () => !!(S.path.done && S.path.plan.length);
const N2 = ["None", "One", "Two", "Three", "Four", "Five"], low = (t) => t.charAt(0).toLowerCase() + t.slice(1);
export const laterText = () => { const s = S.later, ks = Object.keys(s.went), b = behindOf(s), bad = ks.filter((k) => lags(s, k)), gap = PLAN - LANDS - total(s, ks), end = gap > 5 ? `the year lands ${money(gap)} short of plan` : "the year still lands on plan";
  if (!b) return `It’s Nov 11, and ${ks.length === 1 ? "the move you went with is" : "all the moves you went with are"} holding, so ${end}.`;
  return `It’s Nov 11. ${ks.length === bad.length ? "" : `${N2[ks.length - bad.length]} of your ${low(N2[ks.length])} moves ${ks.length - bad.length === 1 ? "is" : "are"} holding. `}${Up(short(s, b))} isn’t: it’s on track for ${money(s.went[b])} of the ${money(moveOf(s, b).v)}, so ${end}.`; };
const laterSay = (s) => { if (!changed(s)) return ""; const gap = PLAN - LANDS - total(s), c = Object.keys(s.cut)[0], first = s.last && s.last !== c && MOVES[s.last] && MOVES[s.last].note && s.last === "pull" ? MOVES.pull.note : c ? AFTER[c] || "" : "";
  return `${first}${first ? " " : ""}${gap > 5 ? `You’re ${money(gap)} short of plan now.` : "That puts you back on plan."}`; };

// moving Sam: he books this much a day on Outbound, so here's Outbound before and after, and Inbound before and after, each against its own
// target (Seth, Dec 23). Outbound's figures and the $440K by Dec 31 at $7.5K a day are the product's (chat.jsx "outbound" and its reply);
// what Inbound loses without him is sample data: nothing in the product says it yet
const DAY = 7.5, OUT = { now: 130.2, goal: 573.8 }, INB = { now: 1314, goal: 1030, less: 160 }, gain = (d) => (440 * d) / DAY, EVEN = (DAY * INB.less) / 440, perDay = (v) => `$${v.toFixed(1)}K`;
const cash = (k) => (k >= 1000 ? `$${(k / 1000).toFixed(2)}M` : `$${Math.round(k)}K`), pctOf = (t, add = 0) => ((t.now + add) / t.goal) * 100;
const samSay = (s) => { const g = cash(gain(s.d));
  if (s.pick) return "I’d guess $4.5K, since his 14 prospects have been cold for two weeks. It’s still worth it: Inbound stays over its target.";
  if (s.d <= EVEN) return `Under ${perDay(EVEN)} a day, Inbound loses more than Outbound gains. Leave him where he is.`;
  return pctOf(OUT, gain(s.d)) > 98 ? "At his old $7.5K a day, Outbound catches up by Dec 31 and Inbound still beats its target." : `Outbound gains ${g} and Inbound loses $160K, so it’s still worth moving him.`; };

// hiring: demos are what's scarce, not people to run them (Seth, Dec 23: "if we get 60 demos booked we will find someone to run them"; the
// hiring sync says the same, files.jsx tx-hire-3: the third AE waits on Outbound). There are 40 a month for new AEs, and each needs 20
const FULL = 20, HAVE = 40;
const hireSay = (s) => (s.n === 1 ? "One takes 20. Your current team keeps running the other 20." : s.n === 2 ? "Two are fully booked, for $12K a month less than the three Heather asked for." : "There aren’t enough demos for a third. Hold that one until Outbound recovers.");

const CALLS = {
  path: { move: (s) => (s.plan.length ? "Go with these" : null), pick: { plan: PICK, last: "save", miss: "" }, isPick: (s) => s.plan.length === PICK.length && PICK.every((k) => s.plan.includes(k)),
    done: (s) => { const who = [...new Set(s.plan.map((k) => moveOf(s, k).who))]; return `${and(who)} ${who.length > 1 || who[0] === "You" ? "have" : "has"} it. On Nov 11 I’ll show you where it’s landing, beside the ${lands(total(s))} you saw here.`; } },
  later: { move: (s) => (changed(s) ? "Go with these" : behindOf(s) ? `Swap ${short(s, behindOf(s))}` : null), step: (s) => { if (changed(s)) return false; set("later", { open: s.open ? null : behindOf(s) }); return true; }, // the first press opens the swap; nothing's decided yet
    get pick() { return { ...fillFor(S.later, behindOf({ ...S.later, cut: {} })), last: null, miss: "", open: null }; }, isPick: (s) => { const f = fillFor(s, behindOf({ ...s, cut: {} })); return changed(s) && f.plan.length === s.plan.length && f.plan.every((k) => s.plan.includes(k)) && Object.keys(f.cut).every((k) => s.cut[k]); },
    done: (s) => { const who = [...new Set(s.plan.filter((k) => !isWent(s, k)).map((k) => moveOf(s, k).who))]; return `${who.length ? `${and(who)} ${who.length > 1 || who[0] === "You" ? "have" : "has"} it. ` : ""}On Nov 25 I’ll show you where it’s landing, beside the ${lands(total(s))} you saw here.`; } },
  sam: { move: (s) => (s.d <= EVEN ? "Keep Sam" : "Move Sam"), pick: { d: 4.5, pick: true }, isPick: (s) => s.d === 4.5,
    done: (s) => (s.d <= EVEN ? "Sam stays on Inbound. On Nov 11 I’ll show you where both teams are." : `Caleb has it. If Sam’s booking under ${perDay(EVEN)} a day on Nov 11, I’ll bring this back to you.`) },
  hire: { move: (s) => (s.n ? `Hire ${["", "one", "two", "three", "four"][s.n]}` : null), pick: { n: 2 }, isPick: (s) => s.n === 2,
    done: (s) => `Heather has it. They start in January, and I’ll show you how many demos each one really runs.` } };

// ---- a number that travels to where it's going
function useTween(to) { const [v, setV] = useState(to), r = useRef(to);
  useEffect(() => { if (prefersReduced) { r.current = to; setV(to); return; } const from = r.current, t0 = performance.now(); let raf;
    const f = (t) => { const x = Math.min(1, (t - t0) / (TM.count * 1000)), e = 1 - Math.pow(1 - x, 3); r.current = from + (to - from) * e; setV(r.current); if (x < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, [to]);
  return v; }

// the chart answers the pointer, as every chart does: point at a bar and its part's name and figure come up in the product's tooltip while the
// rest steps back to 45%. Each tick carries its part (data-k); on the phone your finger reads it
function Read({ tips, className, phone, children }) {
  const ref = useRef(null), [h, setH] = useState(null), tip = h && tips[h.k];
  const at = (e) => { const box = ref.current.getBoundingClientRect(), xs = [...ref.current.querySelectorAll("[data-k]")]; let best = null, d = 1e9;
    xs.forEach((x) => { const r = x.getBoundingClientRect(), c = Math.abs(r.left + r.width / 2 - e.clientX); if (r.width > 0.5 && c < d) { d = c; best = x; } }); const k = best && best.dataset.k; if (!k || !tips[k]) { setH(null); return; }
    const mine = xs.filter((x) => x.dataset.k === k).map((x) => x.getBoundingClientRect()), l = Math.min(...mine.map((r) => r.left)), rt = Math.max(...mine.map((r) => r.right)); setH({ k, x: Math.max(74, Math.min(box.width - 74, (l + rt) / 2 - box.left)), p: Math.round(Math.max(0, Math.min(1, ((l + rt) / 2 - box.left) / box.width)) * 100) }); };
  useEffect(() => { ref.current && ref.current.querySelectorAll("[data-k]").forEach((x) => x.classList.toggle("is-off", !!tip && x.dataset.k !== h.k)); });
  // on a phone your finger does what the pointer does: slide along the bars and it reads each part. It stays when you lift, until you tap that part again, tap elsewhere or scroll (as mchat.jsx useScrub)
  const fin = useRef(null);
  useEffect(() => { if (!h || !h.kept) return; const off = (e) => ref.current && !ref.current.contains(e.target) && setH(null), sc = () => setH(null); addEventListener("pointerdown", off, true); addEventListener("scroll", sc, true); return () => { removeEventListener("pointerdown", off, true); removeEventListener("scroll", sc, true); }; }, [h && h.kept]);
  return <div ref={ref} className={`try-read ${className || ""}${phone && tip ? " is-read" : ""}`} onPointerMove={(e) => { if (e.pointerType === "mouse") at(e); else if (fin.current) { fin.current.moved = fin.current.moved || Math.abs(e.clientX - fin.current.x) > 6; at(e); } }} onPointerLeave={(e) => e.pointerType === "mouse" && setH(null)}
    onPointerDown={(e) => { if (e.pointerType === "mouse") return; e.currentTarget.setPointerCapture(e.pointerId); fin.current = { x: e.clientX, was: h && h.kept ? h.k : null }; at(e); }}
    onPointerUp={(e) => { const f = fin.current; fin.current = null; if (f) setH((n) => (!n || (!f.moved && f.was === n.k) ? null : { ...n, kept: true })); }} onPointerCancel={() => { fin.current = null; setH(null); }}>{children}
    {/* the phone says it on the caption's own line under the bars, as its ARR chart does: a box would sit on the number it explains */}{phone && <AnimatePresence initial={false}>{tip && <motion.span key="r" className="try-now" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: TM.out }} style={{ left: `${h.p}%`, x: `-${h.p}%` }}>{tip[0]} {tip[1]}</motion.span>}</AnimatePresence>}
    <AnimatePresence>{tip && !phone && <motion.div key="t" className="tip tip-level try-tip" role="tooltip" initial={{ opacity: 0, scale: 0.96, left: h.x }} animate={{ opacity: 1, scale: 1, left: h.x }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: 0.18, left: { type: "spring", visualDuration: 0.2, bounce: 0 } }} style={{ x: "-50%", transformOrigin: "50% 100%" }}><TipBody id={h.k} eyebrow={tip[0]} title={tip[1]} act={false} /></motion.div>}</AnimatePresence></div>; }

const Big = ({ v }) => <div className="cc-big try-big"><span>{v}</span></div>;

// where the year lands: $38.5M to $41M, a tick each $49K (the phone draws half as many). What October's rate already brings, then each
// move's stretch, and the plan as one full bar in coral. Point at a move and its stretch shows faintly before you take it
const LO = 38500, HI = 41000, TH = 96;
function PathPlot({ s, plan, phone, cut = s.cut }) { // cut: what's been swapped out, or would be while you're pointing at a choice
  const N = phone ? 26 : 51, P = 723 / N, TW = P * 0.69, step = (HI - LO) / N, pi = Math.floor((PLAN - LO) / step);
  const own = Array(N).fill(-2); let acc = LANDS; const mid = (i) => LO + (i + 0.5) * step;
  for (let i = 0; i < N; i++) if (mid(i) <= LANDS) own[i] = -1;
  plan.forEach((k, r) => { const to = acc + worth(s, k, plan); for (let i = 0; i < N; i++) if (mid(i) > acc && mid(i) <= to) own[i] = r; acc = to; });
  if (acc > PLAN && own[pi + 1] === -2) own[pi + 1] = plan.length - 1;
  // two weeks on: what the ones behind haven't got yet, faint, after what's there
  const miss = Array(N).fill(false); if (s.went) plan.forEach((k, r) => { if (!lags({ ...s, cut }, k)) return; const to = acc + moveOf(s, k).v - s.went[k]; for (let i = 0; i < N; i++) if (own[i] === -2 && mid(i) > acc && mid(i) <= to) { own[i] = r; miss[i] = true; } acc = to; });
  const x = pi * P + TW / 2, trying = plan !== s.plan;
  const tips = { base: ["October’s rate, no moves", lands(0)], plan: ["The plan", "$40.03M"], ...Object.fromEntries(plan.map((k, r) => [`m${r}`, [moveOf(s, k).l, isWent(s, k) ? `On track for ${money(worth(s, k, plan))}` : `+${money(worth(s, k, plan))}`]])), ...Object.fromEntries(plan.map((k, r) => [`x${r}`, [`${moveOf(s, k).l}, still missing`, isWent(s, k) ? money(moveOf(s, k).v - s.went[k]) : ""]])) };
  return <div className="try-land"><Read phone={phone} tips={tips}><svg className="try-ticks" viewBox={`0 0 723 ${TH}`} preserveAspectRatio="none" role="img" aria-label={`Lands at ${lands(total(s, plan))} against the $40.03M plan`}>
    {own.map((o, i) => <g key={i} data-k={i === pi ? "plan" : o === -1 ? "base" : o >= 0 ? `${miss[i] ? "x" : "m"}${o}` : ""}><rect className="try-tk0" x={i * P} y="0" width={TW} height={TH} rx="1" />
      <rect className="try-tk" x={i * P} y="0" width={TW} height={TH} rx="1" fill={i === pi ? C.coral : o < 0 ? C.navy : colOf(o)} filter="url(#grain)" style={{ transform: `scaleY(${i === pi || o > -2 ? 1 : 0})`, opacity: i === pi || o < 0 ? 1 : miss[i] ? 0.28 : trying && !s.plan.includes(plan[o]) ? 0.4 : 1, "--d": Math.abs(i - pi) }} /></g>)}
  </svg></Read><p><span>{lands(0)} as is</span><b style={{ left: `${(x / 723) * 100}%` }}>$40.03M plan</b><span>$41M</span></p></div>; }
const COLS = [SERIES[1], SERIES[2], SERIES[3], C.purpleT, C.marketing] /* five at most, five colours: one never means two moves */, colOf = (r) => COLS[r % COLS.length];

// the row opens to buttons, each with what it would bring in this one's place, then Remove (Seth, Dec 23: "make it feel like buttons")
const MI = { out: <path d="M5.6 2.5 7 5.6 5.4 6.9a7.6 7.6 0 0 0 3.7 3.7L10.4 9l3.1 1.4v2a1.2 1.2 0 0 1-1.3 1.2A10.6 10.6 0 0 1 2.4 3.8 1.2 1.2 0 0 1 3.6 2.5h2Z" />, exp: <path d="M2 11.5 6 7.5 8.5 10 14 4.5M10 4.5h4v4" />, logo: <path d="M3.5 13.5v-11h6v11M9.5 6.5h3v7M2 13.5h12M5.5 5h2M5.5 7.5h2M5.5 10h2" />,
  save: <path d="M13.2 6.5A5.5 5.5 0 0 0 3.3 5.2M3 2.5v3h3M2.8 9.5a5.5 5.5 0 0 0 9.9 1.3M13 13.5v-3h-3" />, fup: <path d="M2 4h12v8.5H2zM2.3 4.4 8 8.8l5.7-4.4" />, pull: <path d="M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3" />, hire: <path d="M6.5 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM2 13.5a4.5 4.5 0 0 1 9 0M12.5 5.5v4M10.5 7.5h4" />,
  rm: <path d="M2.5 4.5h11M6 4.5v-2h4v2M4 4.5l.6 9h6.8l.6-9M6.7 7v4M9.3 7v4" /> };
const OWN_ICO = <path d="M3 13l.6-2.7L11 3l2 2-7.3 7.4L3 13ZM9.6 4.4l2 2" />; // one you typed yourself
const MoveIco = ({ k }) => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{MI[k] || OWN_ICO}</svg>;
// what you could run instead: full-width rows with the plan's own lines, each with what it is and what it's worth under the plan's figures.
// Remove isn't a choice among them, so it has its own row (Seth, Dec 23: "make it lines full width and have an icon, also remove should be on its own")
// ks: what's in the rows, in their order. moved: one's been picked with the list still open, so what trades places fades in where it lands
const choices = (s) => Object.keys(MOVES).filter((x) => !s.plan.includes(x) && MOVES[x].v > 0); // one that adds nothing isn't worth reading: you can still type it
const Lands = ({ as = "b", moved, y, className, children }) => { const T = motion[as]; return <T className={className} initial={moved ? { opacity: 0, y } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: TM.fade }}>{children}</T>; };
function Others({ s, ks, figure, on, onPick, onOut, moved }) {
  return <div className="try-others" onPointerLeave={() => on(null)}>
    {ks.map((x, i) => <button type="button" key={i} onPointerEnter={(e) => e.pointerType === "mouse" && on(x)} onClick={() => { on(null); onPick(x); }}><MoveIco k={x} /><Lands key={`b${x}`} moved={moved} y={-6}>{moveOf(s, x).l}</Lands><Lands as="em" key={`e${x}`} moved={moved} y={-6}>{figure(x)}</Lands></button>)}
    {onOut && <button type="button" className="is-rm" onPointerEnter={() => on(null)} onClick={onOut}><MoveIco k="rm" /><b>Remove</b></button>}</div>; }

// adding, as the meeting card adds someone (asks.jsx): a plus and its words, and what you can add opens under it
const PLUS = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M7 2.5v9M2.5 7h9" /></svg>;
// kk: this call as it's made ("path"), or the same card two weeks on ("later"): the moves you went with show what they're on track for, and
// only the one that's behind opens. What's new in it works as any move does
function Path({ s, phone, kk = "path" }) {
  const back = kk === "later", [open0, setOpen0] = useState(null), open1 = back ? s.open : open0, open = open1 && s.plan.includes(open1) ? open1 : null, setOpen = back ? (v) => set("later", { open: v }) : setOpen0, asks = (k) => !back || !isWent(s, k) || lags(s, k), [hov, setHov] = useState(null), [q, setQ] = useState(""), [inF, setInF] = useState(false);
  const over = back && open && isWent(s, open), cut = over && hov ? { ...s.cut, [open]: 1 } : s.cut; // swapping one you went with: what it has open stays
  const plan = hov ? over ? [...s.plan, hov] /* it goes on the end: every move keeps its colour, and the gap is what fills */ : open ? s.plan.map((k) => (k === open ? hov : k)) : [...s.plan, hov] : s.plan, now = useTween(total({ ...s, cut }, plan));
  // On the phone the list stays open until you close it, so you can go through one scenario after another (Seth, Dec 24: "it shouldn't close unless you
  // close it"). What you pick trades places with the row over it: nothing else in the list moves, and the same spot takes you back. With a mouse,
  // pointing at a choice already shows it, so there a pick closes as before
  const ids = useRef({ n: 0, m: {} }), idOf = (k) => (ids.current.m[k] ??= `r${++ids.current.n}`), list = useRef(null);
  if (!open) list.current = null; else if (!list.current) list.current = { key: idOf(open), ks: choices(s), base: over ? open : null, moved: false };
  const L = list.current, less = (o, k) => { const { [k]: _, ...rest } = o; return rest; };
  const next = (x) => over ? { plan: [...s.plan, x], cut: { ...s.cut, [open]: 1 } } : L && x === L.base ? { plan: s.plan.filter((k) => k !== open), cut: less(s.cut, x) } : { plan: s.plan.map((k) => (k === open ? x : k)), cut: s.cut };
  const figure = (x) => { const n = next(x), w = worth({ ...s, cut: n.cut }, x, n.plan); return isWent(s, x) ? `${money(w)} of ${money(moveOf(s, x).v)}` : w ? `+${money(w)}` : "$0"; };
  const pick = (x) => { const n = next(x), was = open; if (phone) { if (!over && x !== L.base) { ids.current.m[x] = idOf(was); delete ids.current.m[was]; } L.ks = L.ks.map((y) => (y === x ? was : y)); L.moved = true; } put(n.plan, isWent(s, x) ? null : x, back ? { cut: n.cut } : {}, phone ? x : null); };
  const out = () => { const left = s.plan.filter((k) => k !== open); put(left, null, back && left.every((k) => isWent(s, k)) ? { cut: {} } : {}); }; // the last new one gone, the plan you went with is as it was
  useEffect(() => { if (!back) setOpen0(null); }, [!!s.done, s.mine || null]); // a whole plan at once (North's pick, going with it): you see all of it
  const put = (next, last, more, stay = null) => { setHov(null); if (!back) setOpen0(stay); set(kk, { ...(back ? { open: stay } : {}), plan: next, last, miss: "", seen: { ...s.seen, ...Object.fromEntries([...s.plan, ...next].map((k) => [k, 1])) }, ...more }); };
  // what you type grows the row down, a line at a time, as the chat bar does; it never runs off sideways (Seth, Dec 23)
  const own = useRef(null); useLayoutEffect(() => { const t = own.current; if (!t) return; t.style.height = "auto"; t.style.height = `${t.scrollHeight}px`; }, [q, open]);
  const full = s.plan.length >= MAX, tooMany = () => set(kk, { miss: "Five is already a lot to run in nine weeks. Swap one instead." });
  const add = () => { const t = q.trim(); if (!t) return; if (full) { tooMany(); return; } const r = sizeUp(t); if (r.miss) { set(kk, { miss: r.miss }); return; }
    const k = r.k || `own${Date.now()}`; setQ(""); document.activeElement && document.activeElement.blur(); if (s.plan.includes(k)) { set(kk, { miss: `${MOVES[k].l} is already in.` }); return; } put([...s.plan, k], k, r.own ? { own: { ...s.own, [k]: r.own } } : {}); };
  return <>
    <Big v={lands(now)} />
    <PathPlot s={s} plan={plan} phone={phone} cut={cut} />
    <ul className="try-rows is-plan"><AnimatePresence initial={false}>{s.plan.map((k, i) => { const m = moveOf(s, k), w = worth(s, k), at = open === k, can = asks(k), was = isWent(s, k), late = lags(s, k), flip = () => { if (!can) return; setHov(null); setOpen(at ? null : k); };
      if (open && !at) return null; // swapping one is all you see: the rest of the plan steps out and comes back when you pick or cancel (Seth, Dec 23: "the breakdown is a lot to take in")
      return <motion.li key={at ? L.key : idOf(k)} className={at ? "is-open" : ""} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}>
        <div className={`try-r${can ? "" : " is-still"}`} {...(can ? { role: "button", tabIndex: 0, "aria-expanded": at } : {})} onClick={flip} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }}>
          <i className="grain" style={{ background: colOf(i) }} /><Lands key={`b${k}`} moved={at && L.moved} y={6}>{was && s.cut[k] ? OPEN[k] || m.l : m.l}</Lands><Lands as="em" key={`e${k}`} moved={at && L.moved} y={6} className={late ? "is-late" : ""}>{was ? (s.cut[k] ? money(w) : `${money(w)} of ${money(m.v)}`) : w ? `+${money(w)}` : "$0"}</Lands>{can && <span className="try-swap">{phone ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-label={at ? "Close" : "Swap"}>{at ? <path d="m4 4 8 8M12 4l-8 8" /> : <path d="M3 5.5h9M9.5 3 12 5.5 9.5 8M13 10.5H4M6.5 8 4 10.5 6.5 13" />}</svg> : at ? "Cancel" : "Swap"}</span>}</div>
        <AnimatePresence initial={false}>{at && <motion.div key="o" className="try-open" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}><Others s={s} ks={L.ks} figure={figure} moved={L.moved} on={setHov} onPick={pick} onOut={over || L.base ? null : out} /></motion.div>}</AnimatePresence></motion.li>; })}
      {/* a move of your own is typed right in the row, nothing to open; what North already knows is behind Swap (Seth, Dec 23: "add a move should just be text box") */}
      {!open && <motion.li key="add" className="is-add" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}><form className="try-r is-own" onSubmit={(e) => { e.preventDefault(); add(); }} onClick={(e) => e.currentTarget.querySelector("textarea").focus()}><i>{PLUS}</i>
        <textarea ref={own} rows={1} data-kb="" value={q} onChange={(e) => setQ(e.target.value.replace(/\n/g, " "))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} onFocus={(e) => { setOpen(null); setHov(null); setInF(true); const t = e.currentTarget; phone && setTimeout(() => t.isConnected && t.scrollIntoView({ block: "center", behavior: "smooth" }), 420); }} onBlur={() => setInF(false)} placeholder={inF ? "3 deals at $50K" : "Add a move"} aria-label="Add a move" enterKeyHint="done" autoComplete="off" />
        {q.trim() && <button type="submit" className="try-swap" onPointerDown={(e) => e.preventDefault()}>Add</button>}</form></motion.li>}</AnimatePresence></ul>
  </>; }

// a team against its own target, before and after, in dollars (Seth, Dec 23: "no percentages"). Light blue is Sam, here and on his slider: what it has today, then what Sam adds, or what goes with him, faint. Both on one scale,
// 0 to 140% of target, so the target stands in the same place on each, one full bar in coral
function Team({ l, t, add, phone }) { const n = phone ? 28 : 56, a = pctOf(t), b = useTween(t.now + add), to = pctOf(t, add), at = (i) => ((i + 0.5) / n) * 140, gi = Math.round((100 / 140) * n) - 1;
  return <div className="try-vs"><b>{l}</b><p><em><s>{cash(t.now)}</s><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-label="to"><path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5" /></svg>{cash(b)}</em></p>
    <Read phone={phone} tips={{ now: [add < 0 ? "Without Sam" : "Today", cash(add < 0 ? t.now + add : t.now)], add: ["Sam adds", `+${cash(add)}`], less: ["Goes with Sam", `−${cash(-add)}`], goal: ["Target", cash(t.goal)] }}><div className="try-lb">{Array.from({ length: n }, (_, i) => <i key={i} data-k={i === gi ? "goal" : at(i) <= Math.min(a, to) ? "now" : at(i) <= to ? "add" : at(i) <= a ? "less" : ""} className={`grain${i === gi ? " is-pace" : at(i) <= Math.min(a, to) ? " is-on" : at(i) <= to ? " is-add" : at(i) <= a ? " is-less" : ""}`} style={{ "--d": i }} />)}</div></Read>
    <p className="try-cap"><b style={{ left: `${((gi + 0.5) / n) * 100}%` }}>{cash(t.goal)} target</b></p></div>; }
function Sam({ s, phone }) {
  const n = phone ? 25 : 50, on = Math.round((s.d / DAY) * n);
  // the bars follow your finger from wherever you touch them: a phone's own slider only moves by its thumb, which nobody can see here
  const go = (e) => { const r = e.currentTarget.getBoundingClientRect(); set("sam", { d: Math.round(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * 75) / 10, pick: false }); }, on1 = useRef(false);
  return <>
    <div className="try-two"><Team l="Outbound with Sam" t={OUT} add={gain(s.d)} phone={phone} /><Team l="Inbound without Sam" t={INB} add={-INB.less} phone={phone} /></div>
    <div className="try-ask"><b>What Sam books a day on Outbound</b><em>{perDay(s.d)}</em></div>
    <div className="try-pull is-sam" onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); on1.current = true; go(e); }} onPointerMove={(e) => on1.current && go(e)} onPointerUp={() => { on1.current = false; }} onPointerCancel={() => { on1.current = false; }}><div className="try-lb">{Array.from({ length: n }, (_, i) => <i key={i} className={`grain${i < on ? " is-on" : ""}${i === Math.max(0, on - 1) ? " is-hand" : ""}`} style={{ "--d": 0 }} />)}</div>
      <input type="range" min="0" max="7.5" step="0.1" value={s.d} aria-label="What Sam books a day on Outbound" onChange={(e) => set("sam", { d: +e.target.value, pick: false })} />
      <p><span>$0</span><span>$7.5K before Oct 14</span></p></div>
  </>; }

// one question: do we have enough demos to keep them busy? The bars are the demos there are, and they never change; what you pick moves the
// coral bar, the demos that many AEs need. The headline is that number, counting as it moves
// the chart is as wide as the demos in play: 40, and when three need 60 it opens to make room for the 20 that aren't there (Seth, Dec 23: "it had
// this awesome animation where it opened up and got wider"). The coral bar is one bar that travels; nothing changes colour in place
function Hire({ s, phone }) {
  const per = phone ? 2 : 1, need = s.n * FULL, tot = Math.max(HAVE, need), d = HAVE - need, big = useTween(need), cost = useTween(s.n * 12), P = (100 / tot) * per;
  const block = (k, n) => <span className="try-lb">{Array.from({ length: n / per }, (_, i) => <i key={i} data-k={k} className={`grain${k === "have" ? " is-on" : ""}`} style={{ "--d": 0 }} />)}</span>;
  return <>
    <Big v={`${Math.round(big)} of ${HAVE} demos`} />
    <div className={`try-need${s.n > 2 ? " is-open" : ""}`}><Read phone={phone} tips={{ have: ["Demos we have a month", "40"], ...(d < 0 ? { gap: ["Missing", `${-d} demos`] } : {}), goal: [["", "One needs", "Two need", "Three need"][s.n], `${need} demos`] }}>
      <div className="try-room"><span>{block("have", HAVE)}</span><span>{block("gap", FULL)}</span><motion.i className="try-goal grain" data-k="goal" initial={false} animate={{ left: `${(need / per - 1) * P}%`, width: `${P * 0.69}%` }} transition={TM.slide} /></div></Read>
      {/* each number's label stands where its number is, so the chart reads without its caption: what the hires need under the coral bar, what there is where the 40 end. Needing all 40, the two meet and one says it (Seth, Dec 23: "we have 40 at the bottom is weird") */}
      <p className="try-cap"><motion.span initial={false} animate={{ x: "-100%", left: `${(HAVE / tot) * 100}%`, opacity: s.n === 2 ? 0 : 1 }} transition={TM.slide}>{HAVE} a month</motion.span><motion.b initial={false} animate={{ left: s.n > 1 ? "100%" : `${(need / per - 1) * P + P * 0.345}%`, x: s.n > 1 ? "-100%" : "-50%" }} transition={TM.slide}>{Math.round(big)} needed</motion.b></p></div>
    <div className="try-pick"><Seg2 v={s.n} set={(n) => set("hire", { n })} opts={[[1, "1 hire"], [2, "2 hires"], [3, "3 hires"]]} label="New AEs" /></div>
    <div className="try-ask is-row"><b>Cost, from January</b><em>${Math.round(cost)}K a month</em></div>
  </>; }

const Later = ({ s, phone }) => <Path s={s} phone={phone} kk="later" />;
const sayOf = (k, s) => k === "path" || k === "later" ? pathSay(s) : k === "sam" ? samSay(s) : hireSay(s);
const VIEW = { path: Path, later: Later, sam: Sam, hire: Hire };
// trying things never moves the chat: it stops following its end (the same event the plan card uses), and the answer keeps the height it had,
// so the chart you're watching stays where it is while the card under it grows or shrinks (Seth, Dec 23: "the chat jumps and its confusing")
const hold = (e) => { const m = e.currentTarget.closest(".ch-msg"); if (m) m.style.minHeight = `${m.offsetHeight}px`; dispatchEvent(new Event("north:unstick")); };
const still = { onPointerDownCapture: hold, onKeyDownCapture: hold };
export function TryIt({ k, phone }) { const s = useTry(k), V = VIEW[k];
  return <div className={`try${phone ? " is-phone" : ""}`} {...still}><V s={s} phone={phone} /></div>; }
// what North says back, under the buttons with its mark: it's about the whole plan, not one row, and the buttons never move for it
// (Seth, Dec 23: "maybe its under the buttons and has a north icon next to it"). It opens its own room under everything, so nothing you were looking at moves
export function TrySay({ k, phone }) { const s = useTry(k), own = !s.done && s.tried && !s.mine && CALLS[k].isPick(s) /* you got to North's pick yourself: its button goes, so it says why */, say = s.done ? CALLS[k].done(s) : `${own ? "That’s my pick too. " : ""}${sayOf(k, s)}`;
  return <AnimatePresence initial={false}>{say && <motion.div key="say" className={`try-say${phone ? " is-phone" : ""}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={TM.open}>
    <div><NorthLogo size={20} /><AnimatePresence mode="popLayout" initial={false}><motion.p key={say} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade }}>{say}</motion.p></AnimatePresence></div></motion.div>}</AnimatePresence>; }
// the moves, in the answer's row on desktop (left, the icons right) and at the card's foot on the phone: the call, and North's own pick beside it
// as the outlined button, there from the start (Seth, Dec 23)
export function TryMove({ k, phone }) { const s = useTry(k), l = CALLS[k].move(s), fade = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: TM.out } }, transition: { duration: TM.fade } };
  return <span className={`try-moves${phone ? " is-phone" : ""}`} {...still}><AnimatePresence mode="popLayout" initial={false}>{s.done ? [k === "path" && s.plan.length > 0 && <motion.button key="on" type="button" className="try-b is-out" {...fade} onClick={(e) => { startLater(); dispatchEvent(new CustomEvent("north:try-later", { detail: { el: e.currentTarget } })); }}>See Nov 11</motion.button> /* the prototype's stand-in for two weeks going by */,
      <motion.button key="undo" type="button" className="try-b is-out" {...fade} onClick={() => set(k, {})}>Undo</motion.button>]
    : [l && <motion.button key="go" type="button" className="cc-btn try-b" {...fade} style={k === "hire" ? { minWidth: phone ? 90 : 116 } : undefined} onClick={() => { if (CALLS[k].step && CALLS[k].step(s)) return; S[k] = { ...S[k], done: true, open: null }; subs.forEach((f) => f()); }}><AnimatePresence mode="popLayout" initial={false}><motion.span key={l} className="try-l" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: TM.out } }} transition={{ duration: TM.fade }}>{l}</motion.span></AnimatePresence></motion.button>,
      // North's pick is always there and always the outlined button, never filled, even when it's what you're looking at; press it again and you're back on yours, so you can compare
      // the two (Seth, Dec 23: it "should always be there even if you have the same answer selected")
      <motion.button key="pick" type="button" className="try-b is-out" {...fade} onClick={() => { if (CALLS[k].isPick(s)) { if (s.mine) set(k, { ...s.mine, mine: null }); return; } const { mine, tried, done, ...now } = s; set(k, { ...CALLS[k].pick, mine: now }); }}>North’s pick</motion.button>]}</AnimatePresence></span>; }
