// What each team runs on. Every team page has the same bones (the team, an ask scoped to it, its numbers, what's going on, its
// files, its conversations); between the numbers and the rest sits the one thing that team lives by, and that's different per
// team. Sales lives by one deck everyone sells from, kept current, and by practice. Marketing by what's going out. Onboarding by
// each new customer's first week. Customer Value by renewals. RevOps by the data everything runs on. Product & Eng by what
// other teams are waiting on.
import { GrowField, LetterField } from "./grow.jsx";
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C, SERIES, figFor } from "./lib.js";
import { showFile, showView, Preview, SlideThumb, FILE_OF, FileCard } from "./files.jsx";
import { ROOMS, DealChart, Track, nameOf as roomName, TODAY } from "./account.jsx";
import { ROSTER } from "./team-roster.js";
import { getWho } from "./seat.js";
import { PeopleFaces } from "./dept.jsx";
import { DEALS, STAGES, THREATS, OCT, GOAL } from "./deals.js";
import { NorthLogo } from "./marks.jsx";
import { AgentMark, AGENTS, RowHover } from "./agents.jsx";
import { PHOTOS } from "./photos.js";
import { PEOPLE } from "./team-talk.js";
import { DotSphere, LetterLight, useTick } from "./goals.jsx";
import { Bars, GeoCtx, geo, mix, labW } from "./open-charts.jsx";
import { Field } from "./forms.jsx";

const EASE = [0.22, 1, 0.36, 1];
const IN = (i = 0) => ({ initial: { opacity: 0, y: 8, filter: "blur(4px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE, delay: 0.05 + i * 0.04 } } });
const nm = (k) => (PEOPLE[k] ? PEOPLE[k].n : AGENTS[k] ? AGENTS[k].n : k === "sam" ? "Sam" : k);
const Face = ({ k, size = 28 }) => (AGENTS[k] ? <AgentMark id={k} size={size} /> : PHOTOS[k] ? <span className="tm-ph" style={{ width: size, height: size, backgroundImage: `url(${PHOTOS[k]})` }} /> : <span className="tm-ini" style={{ width: size, height: size }}>{(nm(k) || "?")[0]}</span>);
// every list on a team page shows its first five, then "See all N" under it, opening the whole list as a page (Seth, Dec 4)
const SHOW = 5;
const whoName = (k) => (AGENTS[k] ? AGENTS[k].n : k ? k[0].toUpperCase() + k.slice(1) : "");
const SeeAll = ({ n, onClick }) => <button type="button" className="tm-more" onClick={onClick}>See all {n}</button>;
const toast = (msg) => dispatchEvent(new CustomEvent("north:toast", { detail: msg }));
const ask = (text) => dispatchEvent(new CustomEvent("north:compose", { detail: { text, mode: "float" } }));
// a buyer's initials, for people North only knows from the CRM (no photo)
const Ini = ({ n, size = 40 }) => <span className="tm-ini" style={{ width: size, height: size, fontSize: Math.max(11, size * 0.36) }}>{n.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>;
// every row on a team page hovers the same way: the page's row hover (Home's), a tint growing out from where the pointer came in
const GROW = { type: "easing", duration: 0.5, ease: [0.32, 0.72, 0, 1] };
function HRow({ children, onClick, className = "", as = "button", ...rest }) {
  const [hv, setHv] = useState(false), at = useRef({ x: 100, w: 600 }), T = as;
  return <T {...rest} type={as === "button" ? "button" : undefined} className={`tm-hr ${className}`} onClick={onClick} onPointerEnter={(e) => { const r = e.currentTarget.getBoundingClientRect(); at.current = { x: e.clientX - r.left, w: r.width }; setHv(true); }} onPointerLeave={() => setHv(false)}>
    <AnimatePresence>{hv && <RowHover key="h" o={at.current} t={GROW} />}</AnimatePresence>{children}</T>;
}

// ================================================================== Sales: the deck everyone sells from
// v14 changed two slides on Tuesday. North knows who's seen it, what the change means for each seller's own deals, and which
// copies of the deck are still on an older version (Orin's Crescent demo was built from v12, before the pricing changed)
const CHANGES = [
  { i: 3, t: "Pricing", what: "Teams over 40 agents get an annual term, 20% off with Heather’s OK" },
  { i: 4, t: "Proof", what: "Brightwater Realty is the customer story now" },
];
const SELLERS = [
  { k: "sam", seen: "Seen Tuesday", means: "Crescent has 44 agents, so Thursday’s demo gets the new pricing" },
  { k: "caleb", seen: null, means: "His first calls quote monthly billing, which v14 drops" },
  { k: "orin", seen: "Updating", means: "The Crescent demo was built from v12. Bringing it to v14", run: true },
];
// the deck's cover, as a team page shows it: its first slide, which version, who changed it and when; it opens to the deck
// (the design system draws this too)
export function DeckCover({ onOpen }) {
  return (
    <motion.button type="button" className="tm-deck-cv" onClick={onOpen} aria-label="Open the Fello demo deck" {...IN(0)}>
      <span className="tm-deck-pic"><Preview k="salesdeck" /></span>
      <span className="tm-deck-cap"><b>Fello demo deck · v14</b><span>Heather, Tuesday</span></span>
    </motion.button>);
}
function SalesDeck() {
  const [told, setTold] = useState(false), [draft, setDraft] = useState(null);
  const msg = "The demo deck is on v14. Two changes: slide 4, teams over 40 agents get an annual term, 20% off with Heather’s OK; slide 5, Brightwater is the customer story now. Please sell from v14 from today.";
  const open = (e, at = 0) => showFile("salesdeck", e.currentTarget, { page: true, at });
  return (
    <section className="dh-s tm-deck">
      <h2 className="dh-sec">The deck</h2>
      <div className="tm-deck-b">
        <DeckCover onOpen={(e) => open(e)} />
        <div className="tm-deck-r">
          <motion.div className="tm-blk" {...IN(1)}>
            <h3>What changed</h3>
            <ul className="tm-chg">{CHANGES.map((c) => <li key={c.i}><HRow onClick={(e) => open(e, c.i)}>
              <span className="tm-chg-th"><SlideThumb k="salesdeck" i={c.i} /></span>
              <span className="tm-chg-w"><b>Slide {c.i + 1} · {c.t}</b><span>{c.what}</span></span></HRow></li>)}</ul>
          </motion.div>
          <motion.div className="tm-blk" {...IN(2)}>
            {/* at a team this size it's a count first (sample: 26 sellers), then the few where it matters this week */}
            <h3>Who’s on v14</h3>
            <p className="tm-adopt"><b>{told ? 26 : 19} of 26 sellers</b><span>{told ? "Everyone’s been told. North will say who opens it" : "7 haven’t opened it. These three matter this week"}</span></p>
            <ul className="tm-who">{SELLERS.map((s) => <li key={s.k}><HRow onClick={() => ask(`About ${nm(s.k)} and v14 of the deck: `)}><Face k={s.k} size={28} />
              <span className="tm-who-w"><b>{nm(s.k)}</b><span>{s.run ? <LetterLight text={s.means} /> : s.means}</span></span>
              <em className={!s.seen && !told ? "is-not" : ""}>{s.seen || (told ? "Told just now" : "Not seen yet")}</em></HRow></li>)}</ul>
          </motion.div>
          {/* the one move: tell the team. What goes out is shown before it goes */}
          <AnimatePresence initial={false} mode="wait">{draft != null ? <motion.div key="d" className="tm-send" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4, transition: { duration: 0.15 } }} transition={{ duration: 0.35, ease: EASE }}>
              <p className="tm-send-to"><span>To</span><Face k="sam" size={20} /><Face k="caleb" size={20} /><b>Sam and Caleb</b></p>
              <LetterField value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} aria-label="Message to the team" />
              <div className="tm-send-b"><button type="button" className="tm-btn" onClick={() => { setDraft(null); setTold(true); toast("Sent to Sam and Caleb"); }}>Send</button>
                <button type="button" className="tm-btn is-out" onClick={() => setDraft(null)}>Not now</button></div>
            </motion.div>
            : !told ? <motion.div key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }}><button type="button" className="tm-btn" onClick={() => setDraft(msg)}>Tell the team what changed</button></motion.div> : null}</AnimatePresence>
        </div>
      </div>
    </section>
  );
}

// ================================================================== Sales: practice the pitch
// North plays a real buyer from the pipeline, on v14 of the deck: what they'll push on is what's actually in the way of their
// deal. You answer by typing (or talking); North answers back as them, then says how it went against three things
export const BUYERS = [
  { id: "coast", goal: "Get past the security review", push: "The security review", care: ["Legal won’t approve the contract without our security documents", "Wants to see the first week before she signs"], lean: [4, 5],
    lines: ["Thanks for making time. Before we go further, our legal team has flagged security. What can you send them?", "And if we sign this month, what does our first week actually look like?", "Okay. What would you need from me to get this done by the 30th?"],
    checks: [[/secur|packet|soc|legal|document/i, "You answered the security question head on", "Lead with the security packet: it’s what’s in the way"], [/week|day|kickoff|onboard|jordan|plan/i, "You walked her through the first week", "Show her the week-one plan: Day 1 kickoff, Day 3 Felix setup"], [/sign|call|date|30|next|trial/i, "You asked for the next step", "Close on a date: the packet to legal, then signature by the 30th"]] },
  { id: "bayview", goal: "Win over a CEO who isn’t sold", push: "His CEO hasn’t signed off", care: ["Bought in himself; his CEO isn’t", "Will need a one-pager he can forward"], lean: [1, 4],
    lines: ["I’m sold, honestly. My CEO isn’t. What do I tell her?", "She’ll ask what it costs us at 24 agents. What’s the number?", "Could you join a call with her this week?"],
    checks: [[/brightwater|proof|customer|results|listing/i, "You gave him proof he can repeat", "Give him Brightwater to repeat: 41 agents, live in a week"], [/price|cost|agent|annual|\$|per/i, "You were straight about price", "Say the price plainly: per agent, billed annually"], [/call|ceo|meet|thursday|friday|time|yes/i, "You got the CEO call", "Ask for 20 minutes with the CEO this week"]] },
  { id: "oakline", goal: "Hold the price through procurement", push: "Procurement, at 64 agents", care: ["The biggest deal on the board", "Needs a vendor packet before anything signs"], lean: [3, 5],
    lines: ["We’re 64 agents. What does that do to your pricing?", "Procurement will want a vendor packet. How fast can you turn that around?", "If we start with one office, does the price hold?"],
    checks: [[/annual|20%|discount|term|over 40|heather/i, "You used the big-team pricing", "Over 40 agents: offer the annual term, 20% off with Heather’s OK"], [/packet|vendor|procure|fia|days|today|tomorrow/i, "You committed to the vendor packet", "Promise the vendor packet with a day on it"], [/trial|office|ten listings|start|pilot/i, "You found a way to start small", "Offer the two-week trial on ten listings"]] },
].map((b) => ({ ...b, ...DEALS.find((d) => d.id === b.id) }));
function Practice() {
  return (
    <section className="dh-s tm-play">
      <h2 className="dh-sec">Practice</h2>
      <p className="tm-lead">Rehearse what’s in the way of each deal. North plays the buyer, on v14 of the deck.</p>
      {/* each card is what you're practicing, then the deal it's for; who the buyer is waits on the page (Seth, Dec 18: "i dont know
          what im practicing. who cares the persons name and everything. what is the goal of each rollplay?") */}
      <div className="tm-buy">{BUYERS.map((b, i) => <motion.button key={b.id} type="button" className="tm-buyer" onClick={(e) => showPlay(b, e.currentTarget)} {...IN(i)}>
        <span className="tm-buyer-p">{b.goal}<em>{b.n} · ${b.arr}K</em></span>
        <span className="tm-buyer-f" data-move><span>Roleplay</span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" /></svg></span>
      </motion.button>)}</div>
    </section>
  );
}
export const showPlay = (b, el) => { const r = el && el.getBoundingClientRect(); dispatchEvent(new CustomEvent("north:file", { detail: { play: b, page: true, from: r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null } })); };

// the practice itself, as a page: the brief on the left (who, what they care about, the slides to lean on, what North scores);
// the conversation on the right. Three exchanges, then how it went, each point with what to say instead
export function PlayPage({ p }) {
  const first = p.champ[0].split(" ")[0];
  const [msgs, setMsgs] = useState([{ who: "them", t: p.lines[0] }]), [turn, setTurn] = useState(0), [typing, setTyping] = useState(false), [v, setV] = useState(""), [done, setDone] = useState(false);
  const yours = msgs.filter((m) => m.who === "you").map((m) => m.t).join(" "), list = useRef(null), inp = useRef(null);
  useTick(typing);
  useEffect(() => { const el = list.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [msgs.length, typing, done]);
  useEffect(() => { const t = setTimeout(() => inp.current && inp.current.focus(), 600); return () => clearTimeout(t); }, []);
  const send = (e) => { e.preventDefault(); const t = v.trim(); if (!t || typing || done) return; setV(""); setMsgs((m) => [...m, { who: "you", t }]);
    const n = turn + 1; setTyping(true);
    setTimeout(() => { setTyping(false); if (n < p.lines.length) { setMsgs((m) => [...m, { who: "them", t: p.lines[n] }]); setTurn(n); } else setDone(true); }, 1400); };
  const again = () => { setMsgs([{ who: "them", t: p.lines[0] }]); setTurn(0); setDone(false); setV(""); };
  const res = p.checks.map(([re, good, instead]) => ({ ok: re.test(yours), good, instead }));
  return (
    <div className="fp is-play">
      <motion.aside className="fp-l rp-brief" {...IN(0)}>
        {/* what you're practicing is the page's title; here, who North plays and where the deal stands */}
        <div className="rp-who"><Ini n={p.champ[0]} size={48} /><span><b>{p.champ[0]}</b><span>{p.champ[1]}, {p.n} · closes {p.close}</span></span></div>
        <h4>What {first} cares about</h4>
        <ul className="rp-care">{p.care.map((c) => <li key={c}>{c}</li>)}</ul>
        <h4>Slides to lean on</h4>
        <div className="rp-lean">{p.lean.map((i) => <button key={i} type="button" onClick={(e) => showFile("salesdeck", e.currentTarget, { page: true, at: i })} aria-label={`Slide ${i + 1}`}><SlideThumb k="salesdeck" i={i} /><span>{i + 1}</span></button>)}</div>
        <h4>How North scores it</h4>
        <ul className="rp-care">{p.checks.map(([, g]) => <li key={g}>{g}</li>)}</ul>
      </motion.aside>
      <motion.div className="fp-r rp-r" {...IN(1)}>
        <div className="rp-thread" ref={list}>
          {msgs.map((m, i) => <motion.div key={i} className={`rp-m is-${m.who}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }}>
            {m.who === "them" && <Ini n={p.champ[0]} size={28} />}<p>{m.t}</p></motion.div>)}
          {typing && <motion.div key="ty" className="rp-m is-them is-typing" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><Ini n={p.champ[0]} size={28} /><p><LetterLight text={`${first} is thinking`} /></p></motion.div>}
          {done && <motion.section className="rp-score" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }}>
            <h4>How it went · {res.filter((r) => r.ok).length} of 3</h4>
            <ul>{res.map((r, i) => <li key={i} className={r.ok ? "is-ok" : ""}><i aria-hidden="true">{r.ok ? <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 6.2 5 8.5l4.5-5" /></svg> : null}</i>
              <span>{r.ok ? r.good : r.instead}</span></li>)}</ul>
            <div className="rp-score-b"><button type="button" className="tm-btn" onClick={again}>Run it again</button></div>
          </motion.section>}
        </div>
        {!done && <form className="rp-in" onSubmit={send}><GrowField ref={inp} value={v} onChange={(e) => setV(e.target.value)} placeholder={`Answer ${first}…`} aria-label={`Answer ${first}`} />
          <button type="submit" className="rp-go" aria-label="Send" disabled={!v.trim() || typing}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 11.5v-9M3 6.5l4-4 4 4" /></svg></button></form>}
      </motion.div>
    </div>
  );
}

// ================================================================== a quarter, stacked (Going out, Renewals)
// the chat's chart material at a company's real volume: one column per day (or week) of the quarter, each thing in it a tick
// stacked on the last, solid in its kind's colour, grained. A legend under it in the ring card's form (dot, count, kind); hover a
// kind and the others step back. The flag is the cursor, as in chat: at rest it sits coral on today; it follows the pointer navy to
// read any column and clicks through. Everything before today is what happened; after it, what's planned
const FT = { type: "spring", stiffness: 520, damping: 44 }, NAVY = C.navy, CORAL = C.coral;
let _cv; const textW = (t) => { _cv = _cv || document.createElement("canvas").getContext("2d"); _cv.font = `500 12px ${getComputedStyle(document.body).fontFamily}`; return _cv.measureText(t).width; };
function useW(ref) { const [w, setW] = useState(900); useEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setW(Math.round(el.getBoundingClientRect().width))); ro.observe(el); setW(Math.round(el.getBoundingClientRect().width)); return () => ro.disconnect(); }, []); return w; }
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function Stacks({ cols, kinds, today, flagOf, onPick, axis, H = 150, todayLab = "Today" }) {
  // the board's tick row (the pace chart's): one tall well per day, close together (a bar is two thirds of its pitch); what that
  // day holds fills it from the bottom, stacked by kind in solid colour, grained, to its share of the busiest day. Days to come
  // sit in paler wells. Today is marked the way pace is: a coral label and dot over its tick. Hover reads a day on North's flag
  const box = useRef(null), W = useW(box), n = cols.length, pitch = W / n, bw = Math.max(3, pitch * 0.68), LAB = 30, top = LAB, hh = H - LAB;
  const most = Math.max(...cols.map((c) => Object.values(c.parts).reduce((x, y) => x + y, 0)));
  const [hov, setHov] = useState(null), [kh, setKh] = useState(null), xOf = (i) => i * pitch + (pitch - bw) / 2;
  const totals = kinds.map((k) => cols.reduce((a, c) => a + (c.parts[k.k] || 0), 0));
  const move = (e) => { const r = box.current.getBoundingClientRect(); setHov(Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left) / pitch)))); };
  const [lab, act] = hov != null ? flagOf(cols[hov], hov) : ["", ""], fw = hov != null ? Math.ceil(textW(lab) + (act ? textW(act) + 10 : 0) + 15) : 0;
  const fx = hov != null ? xOf(hov) : 0, side = fx + fw > W ? bw - fw : 0, tx = xOf(today) + bw;
  return (<>
    <div className="tm-plot" ref={box} style={{ cursor: hov != null ? "pointer" : "default" }} onPointerMove={move} onPointerLeave={() => setHov(null)} onClick={(e) => hov != null && onPick(cols[hov], hov, e)}>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="By day">
        {cols.map((c, i) => { let y = H; const segs = [], dim = (hov != null && hov !== i) ? 0.4 : 1;
          kinds.forEach((k) => { const v = c.parts[k.k] || 0; if (!v) return; const h = (v / most) * hh; y -= h; segs.push(<rect key={k.k} x={xOf(i)} y={y} width={bw} height={h} fill={k.col} opacity={kh && kh !== k.k ? 0.15 : 1} />); });
          return <g key={i} opacity={dim} style={{ transition: "opacity .15s" }}>
            <rect x={xOf(i) + 0.25} y={top + 0.25} width={bw - 0.5} height={hh - 0.5} rx="2" fill={i > today ? C.mist : C.tray} stroke={i > today ? C.tray : C.line} strokeWidth="0.5" />
            <g filter="url(#grain)" clipPath={`inset(0 round 2px)`}>{segs}</g></g>; })}
        {/* today, marked the way pace is */}
        <g style={{ opacity: hov != null ? 0 : 1, transition: "opacity .15s" }}><text x={tx - 14} y={top - 11} textAnchor="end" fontSize="15" fontWeight="600" fill={CORAL}>{todayLab}</text><circle cx={tx - 5} cy={top - 16} r="5" fill={CORAL} /></g>
        {hov != null && <motion.g initial={false} animate={{ x: fx }} transition={FT} style={{ pointerEvents: "none" }}>
          <motion.g initial={false} animate={{ x: side }} transition={FT}><rect y="0" height="22" width={fw} fill={NAVY} />
            <text x="7.5" y="15" fontSize="12" fontWeight="500" fill={C.paper}>{lab}{act && <tspan dx="10" fillOpacity=".62">{act}</tspan>}</text></motion.g></motion.g>}
      </svg>
      <div className="tm-axis">{axis.map(([i, t]) => <span key={i} style={{ left: xOf(i) }}>{t}</span>)}</div>
    </div>
    {kinds.length > 1 && <ul className="cc-legend tm-legend" onPointerLeave={() => setKh(null)}>{kinds.map((k, i) => <li key={k.k} className={kh && kh !== k.k ? "is-dim" : ""} onPointerEnter={() => setKh(k.k)}><i className="grain" style={{ background: k.col }} /><b>{totals[i]}</b><u /><span>{k.l}</span></li>)}</ul>}
  </>);
}

// ================================================================== Marketing: where this quarter's demos came from
// What Marketing reviews every week (their scorecard, By Channel, Spend), said once and ranked: each inbound channel a tick row,
// its demos scheduled as lit ticks, its pipeline at the right. Hover a channel for the whole line (scheduled, held, pipeline,
// revenue) and North's read on it; click asks North. Figures are the marketing dashboard's own: Medium+ teams, October,
// inbound channels (Outbound is Sales')
const CH = [
  ["Events & Conferences", 52, 43, 1204863, 659068, "A third of October’s demos and more than half its revenue, around SaaStr"],
  ["Paid Social", 35, 15, 409567, 77988, "The lowest show rate of any channel, 43%"],
  ["Paid Search (Branded)", 26, 17, 496705, 284742, "Second in revenue, behind Events"],
  ["Organic Search", 12, 9, 246399, 87211, null],
  ["Paid Partner / Ambassador", 9, 3, 87388, 23992, null],
  ["Direct", 7, 2, 87929, 0, null],
  ["Webinars", 6, 5, 107723, 0, null],
  ["Misc.", 5, 3, 36588, 25612, null],
  ["Email", 2, 2, 40712, 6712, null],
  ["Organic Social", 0, 0, 4000, 0, null],
].map(([l, sch, held, pipe, rev, say]) => ({ l, sch, held, pipe, rev, say })).sort((a, b) => b.pipe - a.pipe); // by what it's worth, as its rows show it (Seth, Dec 24)
// a column's label under a chart: its first word, or its first two where the first would read the same as another's ("Paid",
// "Paid", "Paid" said nothing: Seth's walk, Dec 14)
const shortLabs = (ls) => { const w = ls.map((l) => l.split(/[ /(]+/).filter(Boolean).map((x) => x.replace(/[),]$/, ""))), one = w.map((x) => x[0]);
  return w.map((x, i) => (one.filter((o) => o === one[i]).length > 1 && x[1] ? `${x[0]} ${x[1]}` : x[0])); };
const money = (v) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : v >= 1e3 ? `$${Math.round(v / 1e3)}K` : `$${v}`);
const chCols = (r) => Array.from({ length: 14 }, (_, i) => r === 0 ? C.purple : r < 3 ? "#8a73d6" : "#b9abeb");
export const CH_TITLE = "By channel · October’s pipeline"; // no total: the goal above it leaves Misc. out ($2.69M against $2.72M)
// a money axis: $0, $700K, $1.4M
export const ax$ = (v) => (!v ? "$0" : v >= 1e6 ? `$${+(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1e3)}K`);
export function Channels() {
  const [hov, setHov] = useState(null), max = Math.max(...CH.map((c) => c.pipe)), h = hov != null ? CH[hov] : null;
  return (
    <section className="dh-s tm-onb">
      <h2 className="dh-sec">{CH_TITLE}</h2>
      <div className="cc-trows tm-trows" onPointerLeave={() => setHov(null)}>{CH.slice(0, SHOW).map((c, r) => { const k = Math.max(1, Math.round((c.pipe / max) * 14)), cols = chCols(r); /* the ticks are the figure beside them: demos under a pipeline figure put the longer bar on the smaller number (Seth, Dec 24) */
        return <div key={c.l} data-ask={`${c.l}, October`} data-ask-v={`${c.sch} demos · ${money(c.pipe)} pipeline`} data-ask-f={`${c.l} booked ${c.sch} demos in October and ${c.held} were held, for ${money(c.pipe)} of pipeline and ${c.rev ? money(c.rev) : "no"} revenue.${c.say ? ` ${c.say}.` : ""} It has no spend or goal entered, so its cost per demo can’t be worked out yet.`} className={`cc-trow${hov != null && hov !== r ? " is-dim" : ""}${hov === r ? " is-on" : ""}`} onPointerEnter={() => setHov(r)} onClick={(e) => showView(channelView(r), e.currentTarget)}>
          <span>{c.l}</span>
          <span className="cc-mini">{Array.from({ length: 14 }, (_, i) => <i key={i} className={i < k ? "on grain" : ""} style={i < k ? { backgroundColor: cols[i], borderColor: "transparent" } : null} />)}</span>
          <b style={{ color: figFor(cols[0]) }}>{money(c.pipe)}</b></div>; })}</div>
      <SeeAll n={CH.length} onClick={(e) => showView(tickAllView(CH_TITLE, CH.map((c) => ({ l: c.l, n: c.pipe, fig: money(c.pipe) })), channelView, C.purple, ax$), e.currentTarget)} />
      <p className="tm-under">No channel has a goal or its spend entered yet, so cost per demo can’t be worked out. From the marketing dashboard, Medium+ teams.</p>
    </section>
  );
}
// the quarter's big moments, each said exactly: what, when, whose, where it stands. They open
const MILES = [
  { t: "SaaStr talk", who: "lisa", line: "Agents that do the work, not the dashboard. Lisa’s deck, 12 minutes", st: "Nov 19", k: "saastr" },
  { t: "Brokerage leaders workshop", who: "lisa", line: "Leaders from 14 brokerages, 9 of them customers", st: "Nov 24", k: "workshop" },
  { t: "Brightwater customer story", who: "lisa", line: "Ready to go out once you OK the quote at 0:40", st: "Needs you", hot: true, k: "brightvid" },
  { t: "Q1 webinar for brokerages", who: "paul", line: "How brokerages use Felix on their listings. Deck in draft", st: "January", k: "webdeck" },
];

// the quarter (Q4), day by day; the prototype's today is Oct 28
const Q0 = new Date(2026, 9, 1), QDAYS = 92, Q_TODAY = 27, qd = (i) => { const x = new Date(Q0); x.setDate(x.getDate() + i); return x; };
const qlab = (i) => qd(i).toLocaleDateString("en-US", { month: "short", day: "numeric" });
// ================================================================== Customer Value: renewals this quarter, by week
// Q4's renewals by working day, filled by health (healthy purple, watch lilac, at risk berry: coral is a target's; Seth, Dec 25). About 1,400 customers on annual
// terms is five or six renewals a working day; sample spread. Brightline's 30 seats renew Nov 14, at risk
const KINDS_REN = [{ k: "ok", l: "Healthy", col: C.purple }, { k: "watch", l: "Watch", col: "#c3b5ee" }, { k: "risk", l: "At risk", col: C.alert }];
const RDAYS = Array.from({ length: QDAYS }, (_, i) => { const w = qd(i).getDay(), parts = {}; if (w === 0 || w === 6) return { i, parts, named: null };
  const n = 3 + Math.round(rnd(i + 40) * 5), risk = rnd(i + 50) > 0.72 ? 1 : 0, watch = rnd(i + 60) > 0.5 ? 1 + Math.round(rnd(i + 61)) : 0;
  const named = i === 44 ? { k: "retplan", t: "Brightline, 30 seats" } : null; // Nov 14
  return { i, parts: { ok: n - risk - watch, watch, risk: risk + (named ? 1 : 0) }, named }; });
// the quarter in weeks (Oct 1–7 …, Dec 31 folded into the last), each one's renewals stacked by health
const RWEEKS = Array.from({ length: 13 }, (_, w) => { const days = RDAYS.slice(w * 7, w === 12 ? QDAYS : w * 7 + 7), tot = (k) => days.reduce((a, c) => a + (c.parts[k] || 0), 0);
  const from = days[0].i, to = days[days.length - 1].i, br = 44 >= from && 44 <= to; // Brightline renews Nov 14 (a Saturday, so it's counted in its week)
  return { from, to, ok: tot("ok"), watch: tot("watch"), risk: tot("risk") + (br && !tot("risk") ? 1 : 0), named: br ? { k: "retplan", t: "Brightline, 30 seats" } : null }; });
const renCols = () => { const NOW = RWEEKS.findIndex((w) => Q_TODAY >= w.from && Q_TODAY <= w.to);
  return RWEEKS.map((w, i) => ({ parts: [[w.ok, KINDS_REN[0].col], [w.watch, KINDS_REN[1].col], [w.risk, KINDS_REN[2].col]], lab: qlab(w.from), tip: {
    eyebrow: `${qlab(w.from)}–${qlab(w.to)}${i === NOW ? " · this week" : ""}`, title: `${w.ok + w.watch + w.risk} renewals`,
    rows: [{ c: KINDS_REN[0].col, k: "Healthy", v: String(w.ok) }, { c: KINDS_REN[1].col, k: "Watch", v: String(w.watch) }, { c: KINDS_REN[2].col, k: "At risk", v: String(w.risk), vc: w.risk ? C.alert : undefined }] } })); };
function Renewals() {
  const total = RWEEKS.reduce((a, w) => a + w.ok + w.watch + w.risk, 0), NOW = RWEEKS.findIndex((w) => Q_TODAY >= w.from && Q_TODAY <= w.to);
  const top = Math.ceil(Math.max(...RWEEKS.map((w) => w.ok + w.watch + w.risk)) / 10) * 10;
  const cols = renCols();
  const pick = (i, e) => showView(renewalView(i), e.currentTarget);
  return (
    <section className="dh-s tm-out">
      <h2 className="dh-sec">Q4 renewals · {total} customers</h2>
      <TeamBars ask="Q4 renewals" cols={cols} hi={top} ticks={[0, top / 2, top]} now={NOW} onPick={pick} keys={KINDS_REN.map((k) => [k.l, k.col])} />
      <p className="tm-under">Each week’s renewals, by how healthy the account is. Sample spread; at-risk ARR is the tile above.</p>
    </section>
  );
}

// ================================================================== Onboarding: where every new customer is
// the chat's tick rows: each step of onboarding a row, its customers as lit ticks (purple, deepening toward the slow end), the
// count at the right. Hover a step and the rest step back and the line under names who's in it and how long they've sat there;
// click asks North about that step. Getting from Felix set up to ten handoffs is where they pile up: that's the 20.9-day number
const STEPS = [
  { l: "Kicked off", n: 14, who: ["Harbor & Pine Realty", "Redwood Collective"], days: 2 },
  { l: "HubSpot connected", n: 12, who: ["Lakeshore Home Partners", "Pinecrest Brokers"], days: 3 },
  { l: "Felix set up", n: 19, who: ["Brightwater Realty", "Northshore Living"], days: 4 },
  { l: "First listings on Portal", n: 16, who: ["Summit Ridge Group", "Copperline Realty"], days: 5 },
  { l: "Getting to 10 handoffs", n: 31, who: ["Bayview Partners", "Meridian Home Team"], days: 12 },
];
const tickCols = (r) => Array.from({ length: 14 }, (_, i) => { const t = 0.35 + 0.65 * (r / (STEPS.length - 1)) * 0.7 + (i / 13) * 0.2, a = [211, 200, 243], b = [109, 79, 194]; return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * Math.min(1, t))).join(",")})`; });
function FirstWeeks() {
  const [hov, setHov] = useState(null), max = Math.max(...STEPS.map((s) => s.n)), total = STEPS.reduce((a, s) => a + s.n, 0), h = hov != null ? STEPS[hov] : null;
  return (
    <section className="dh-s tm-onb">
      <h2 className="dh-sec">Onboarding now · {total} customers</h2>
      <div className="cc-trows tm-trows" onPointerLeave={() => setHov(null)}>{STEPS.map((s, r) => { const k = Math.max(1, Math.round((s.n / max) * 14)), cols = tickCols(r);
        return <div key={s.l} data-ask={`Onboarding: ${s.l}`} data-ask-v={`${s.n} customers`} data-ask-f={`${s.n} customers are at “${s.l}” in onboarding. That step usually takes ${s.days} days.${s.l === "Getting to 10 handoffs" ? " It’s most of the 20.9 days to ten handoffs, against a 15-day ceiling." : ""}`} className={`cc-trow${hov != null && hov !== r ? " is-dim" : ""}${hov === r ? " is-on" : ""}`} onPointerEnter={() => setHov(r)} onClick={(e) => showView(onboardingView(r), e.currentTarget)}>
          <span>{s.l}</span>
          <span className="cc-mini">{Array.from({ length: 14 }, (_, i) => <i key={i} className={i < k ? "on grain" : ""} style={i < k ? { backgroundColor: cols[i], borderColor: "transparent" } : null} />)}</span>
          <b style={{ color: figFor(cols[13]) }}>{s.n}</b></div>; })}</div>
      <p className="tm-under">Sample counts. Most of the 20.9 days to ten handoffs is the last step.</p>
    </section>
  );
}

// ================================================================== rows: Customer Value, RevOps, Product & Eng
// the same row as the rest of the page: face, what it is, where it stands; it opens what it's about
// The one move an answer can end with, only where something real is waiting to be done (a deal going cold, a renewal at
// risk, records someone has to fix). A number to read, a trend or a month already gone gets none: the answer is the point.
// [what it says, what North writes when you take it]
// [2], [3]: the agent who'd have a take on it, and on what (their face sits in the answer's row)
// [0] is the button, short like a chart's ("Draft the note"); [4], the longer ask that shows in the thread when you take it
const mvp = (m) => (m ? { "data-ask-m": m[0], "data-ask-d": m[1], ...(m[2] ? { "data-ask-a": m[2], "data-ask-w": m[3] } : {}), ...(m[4] ? { "data-ask-q": m[4] } : {}) } : {});
const DEAL_MOVE = {
  quiet: (d) => [`Draft the follow-up to ${d.champ[0]}`, `Here’s a follow-up for Sam to send ${d.champ[0].split(" ")[0]}:\n\n“${d.champ[0].split(" ")[0]}, picking this back up before month end. Pricing for your ${d.agents} agents is set and the contract can go out the day you say yes, so your team would be live before November’s listings. Is 15 minutes Thursday or Friday the right next step?”`],
  signoff: (d) => [`Draft the brief ${d.champ[0].split(" ")[0]} takes to his CEO`, `Here’s a short brief for ${d.champ[0].split(" ")[0]} to forward:\n\n“Fello for ${d.n}: ${d.agents} agents, $${d.arr}K a year. It keeps every agent’s past clients and leads warm on its own and tells them who’s getting ready to sell. To start in November it needs your sign-off by ${d.close}. ${d.champ[0]} has the contract.”`],
  security: (d) => [`Draft the note to ${d.champ[0]} with our security answers`, `Here’s a note for Sam to send ${d.champ[0].split(" ")[0]}:\n\n“${d.champ[0].split(" ")[0]}, here are our security answers for your legal team: the completed questionnaire and how we handle your agents’ and clients’ data. If they’d rather talk it through, Dustin can join a call this week, so the contract doesn’t have to start over.”`],
  sponsor: (d) => [`Draft the note asking ${d.n.split(" ")[0]} who owns it now`, `Here’s a note for Sam to send ${d.n}’s office:\n\n“Hi, we were getting Fello ready for your ${d.agents} agents with your team lead before they left on Oct 21. Who’s the right person to pick it up? Everything is set, and we can walk them through it in 20 minutes.”`],
  procure: (d) => [`Draft the vendor packet note to ${d.champ[0]}`, `Here’s a note for Sam to send ${d.champ[0].split(" ")[0]}:\n\n“${d.champ[0].split(" ")[0]}, to get ${d.n} through procurement before ${d.close}, here’s our vendor packet: W-9, certificate of insurance, security answers and the order form for ${d.agents} agents. If your team uses its own forms, send them over and we’ll fill them in.”`],
};
const DEAL_SHORT = { quiet: "Draft follow-up to {c}", signoff: "Draft brief for {c}", security: "Draft email to {c}", sponsor: "Draft email to {co}", procure: "Draft email to {c}" };
export const dealBtn = (d) => d.threats[0] ? DEAL_SHORT[d.threats[0].k].replace("{c}", d.champ[0].split(" ")[0]).replace("{co}", d.n.split(" ")[0]) : null;
const RENEW_MOVE = (t, sub, owner, why) => { const when = (sub.match(/Renews ([A-Z][a-z]{2} \d+)/) || [])[1] || "your renewal", f = owner.split(" ")[0];
  const body = {
    "Seats dropping": `Ahead of your renewal on ${when}, I noticed fewer of your agents are signing in than over the summer. Could we take 20 minutes to see who’s stopped and why, before you decide on seats?`,
    "Usage down": `Your team’s use of Fello has dropped over the last month. Before your renewal on ${when}, can I show your agents the two things your busiest people lean on? Twenty minutes, any day next week.`,
    "Champion left": `Now that your Fello lead has moved on, who should I work with ahead of your renewal on ${when}? I’d like to make sure they have everything they need before then.`,
    "Price pushback": `Thanks for being straight about price. Ahead of ${when}, I’d like to look at seats together: we can renew for the agents actually using it, so you’re only paying for what your team uses. Do you have 20 minutes this week?`,
  }[why];
  return body ? [`Draft email to ${t.split(" ")[0]}`, `Here’s a note for ${f} to send ${t}:\n\n“${body}”`, "calvin", `saving ${t.split(" ")[0]}’s renewal`, `Draft ${f}’s note to ${t}`] : null; };
// a deal's own page, wherever its row is (the late-stage list, its stage's breakdown, See all)
const dealView = (d) => ({ id: `deal-${d.id}`, t: d.n, eye: `Sales · ${getWho() === "sam" ? "Your" : "Sam’s"} deal`, room: d.id, head: <PeopleFaces topic={d.n} people={ROOMS[d.id].team.map((m) => ({ k: m.k, role: m.role }))} /> });
function rowsView(title, rows) {
  return { id: `all-${title}`, t: title, kind: `All ${rows.length}`,
    list: { title: `All ${rows.length}`, cols: [], rows: rows.map((r) => [r.t, r.line, whoName(r.who), r.st || "", "", !!r.hot, r.k, r.who, r.view || null]) } };
}
function Rows({ title, rows }) {
  return (
    <section className="dh-s">
      <h2 className="dh-sec">{title}</h2>
      <ul className="tm-rows">{rows.slice(0, SHOW).map((r, i) => <motion.li key={r.t} {...IN(i)} data-ask={r.t} data-ask-v={r.st || ""} data-ask-f={r.f || `${r.t}: ${r.line}${r.st ? ` (${r.st})` : ""}.`} {...mvp(r.m)}><HRow onClick={(e) => (r.view ? showView(r.view, e.currentTarget) : r.k ? showFile(r.k, e.currentTarget, { page: true }) : ask(r.ask || `About ${r.t}: `))}>
        <Face k={r.who} size={28} /><span className="tm-rw"><b>{r.t}</b><span>{r.line}</span></span>{r.st && <em className={r.hot ? "is-hot" : ""}>{r.st}</em>}</HRow></motion.li>)}</ul>
      {rows.length > SHOW && <SeeAll n={rows.length} onClick={(e) => showView(rowsView(title.split(" · ")[0], rows), e.currentTarget)} />}
    </section>
  );
}
const RENEW = [
  { t: "Brightline · 30 seats", who: "jordan", line: "An annual term before the Nov 14 renewal. 20% off needs your OK", st: "Nov 14", hot: true, k: "retplan" },
];
const SOURCES = [
  { t: "HubSpot", who: "dustin", line: "New-logo work is waiting on the sync Dustin’s building", st: "Waiting", hot: true, ask: "Where is the HubSpot sync? " },
  { t: "Monday sync doc", who: "orin", line: "Orin drafts it from Company Health every Monday", st: "Every Monday", k: "syncdoc" },
  { t: "Board deck · Dec 3", who: "paul", line: "6 of 9 slides drafted. Paul’s on the forecast", st: "Dec 3", k: "boarddeck" },
];
const SHIP = [
  { t: "HubSpot sync", who: "dustin", line: "Sales’ new-logo work can’t move until it lands", st: "Sales waiting", hot: true, ask: "When does the HubSpot sync land? " },
  { t: "Security packet · Coastline Brokers", who: "dustin", line: "Their legal team won’t sign without it. Dustin’s reviewing", st: "Sales waiting", hot: true, k: "secpack" },
  { t: "Two engineers", who: "heather", line: "In the Q4 hiring plan, for the sync", st: "Hiring", k: "hireplan" },
];

// ================================================================== the parts every team page has, top to bottom
// (DESIGN-RULES "Team pages"): the scorecard, North's read, what needs a decision, then the breakdown, trends and the team's
// own section. Every figure below is the team's own: Marketing's from their dashboard (Inbound, Medium+, to Dec 4); the rest
// from Company Health and the prototype's deals, marked sample where they are

// ---- Marketing's scorecard: their four measures against goal, for the month or the quarter (their Scorecard and Goals tabs)
const MK_SCORE = {
  month: { lab: "December", pace: 4 / 31, rows: [["Demos scheduled", 6, 157, (v) => String(v)], ["Demos held", 4, 94, (v) => String(v)], ["Pipeline", 149358, 3032512, (v) => money(v)], ["Marketing revenue", 89061, 872871, (v) => money(v)]] },
  quarter: { lab: "Q4", pace: 65 / 92, rows: [["Demos scheduled", 208, 446, (v) => String(v)], ["Demos held", 133, 267, (v) => String(v)], ["Pipeline", 3604569, 8605387, (v) => money(v)], ["Marketing revenue", 1544526, 2473189, (v) => money(v)]] },
};
export function MarketingScore() {
  const [per, setPer] = useState("quarter"), S = MK_SCORE[per], N = 40, pi = Math.round(S.pace * N);
  return (
    <section className="tm-score">
      <div className="tm-score-h"><h2 className="dh-sec">{S.lab} against goal</h2>
        <div className="seg seg-sm" role="tablist" aria-label="Period">{[["month", "This month"], ["quarter", "This quarter"]].map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={per === k} className={per === k ? "on" : ""} onClick={() => setPer(k)}>
          {per === k && <motion.span layoutId="tm-per" className="seg-pill" transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }} />}<span className="seg-t">{l}</span></button>)}</div></div>
      <div className="tm-tiles">{S.rows.map(([l, v, g, f], i) => { const pct = v / g, on = Math.round(pct * N), ahead = pct >= S.pace;
        return <motion.button key={l + per} type="button" className="tm-tile" onClick={() => ask(`About ${l.toLowerCase()} for ${S.lab}: `)} {...IN(i)}>
          <span className="tm-tile-in"><span className="tm-tile-l">{l}</span><b className="tm-tile-v">{f(v)}</b>
            <span className="tm-ticks" aria-hidden="true">{Array.from({ length: N }, (_, k) => <i key={k} className={k === pi ? "is-pace" : k < on ? "is-on grain" : k > pi ? "is-later" : ""} />)}</span></span>
          <span className="tm-tile-f"><span>goal {f(g)}</span><b className={ahead ? "" : "is-behind"}>{Math.round(pct * 100)}%</b></span></motion.button>; })}</div>
      <p className="tm-under">Inbound, Medium+ teams, from the marketing dashboard. The coral tick is where pace is today.</p>
    </section>
  );
}

// ---- North's read: the one thing that matters, in a line or two (Seth, Dec 16: "too long of description"); the page under it has the rest
const READ = {
  Marketing: "Events carried October: a third of the demos and half the revenue. Nothing like it is booked for November.",
  Sales: `New ARR is $${GOAL}K behind pace, and Outbound is the gap, at 23% of pace.`,
  Onboarding: "Activations are on pace, but time to value is 20.9 days, 5.9 over the ceiling.",
  "Customer Value": "Customers are staying, at 97.7% GRR. Brightline’s 30 seats are the biggest risk.",
  RevOps: "Marketing can’t see what its money buys: no channel has spend or a goal entered.",
  "Product & Eng": "Felix handoffs are on pace. Daily active users are behind, at 1,577 of 1,700.",
};
export function TeamRead({ dept }) { const t = READ[dept]; if (!t) return null;
  return <motion.p className="tm-read" {...IN(0)}><span>{t}</span></motion.p>; }

// ---- Needs a decision: everything waiting on a call for this team, the biggest dollars first
const DECIDE = {
  Sales: [
    { t: "Move Sam back to Outbound", who: "riley", line: "Outbound is 23% of pace and the biggest part of the gap. Riley’s proposal", st: "Your call", ask: "Should Sam move back to Outbound? " },
    { t: "Sign off the Q4 hiring plan", who: "heather", line: "Three AEs to hold demo volume once Sam moves. Finance wants it before the board pack", st: "By Friday", k: "hireplan" },
    { t: "Send Coastline’s security packet to Priya", who: "dustin", line: "$24K, closes Oct 30. Their legal team won’t sign without it", st: "Dustin reviewing", k: "secpack" },
  ],
  Marketing: [
    { t: "OK the quote in the Brightwater story", who: "lisa", line: "The customer story goes out once the 0:40 quote is approved", st: "Your OK", k: "brightvid" },
    { t: "Set November goals by channel", who: "lisa", line: "November’s $823K revenue goal has no split by channel, so no channel can be on or off plan. North has a draft from October’s mix", st: "Lisa’s call", ask: "Draft November goals by channel from October’s mix: " },
    { t: "Enter spend by channel", who: "lisa", line: "Every channel shows $0 spend, so cost per demo and return on spend can’t be worked out", st: "Missing", ask: "What would it take to get channel spend into North? " },
  ],
  Onboarding: [
    { t: "Share Coastline’s first-week plan with Priya", who: "jordan", line: "Ready now; it goes with the security packet so she sees week one before she signs", st: "Sam’s move", k: "coastplan" },
  ],
  "Customer Value": [
    { t: "Brightline’s 30 seats: an annual term at 20% off", who: "jordan", line: "Before the Nov 14 renewal. The biggest single risk in the book", st: "Your OK", k: "retplan" },
    { t: "Send QBR invites to 4 quiet renewals", who: "calvin", line: "Calvin drafted them; they go out once you approve", st: "Your call", ask: "About the QBR invites for the 4 quiet renewals: " },
  ],
  RevOps: [
    { t: "The forecast slide in the board deck", who: "paul", line: "6 of 9 slides drafted. Paul needs the forecast call before Dec 3", st: "Dec 3", k: "boarddeck" },
  ],
  "Product & Eng": [
    { t: "Two engineers for the HubSpot sync", who: "heather", line: "In the Q4 hiring plan. Sales’ new-logo work waits on the sync", st: "By Friday", k: "hireplan" },
  ],
};
// ---- the team's quarter goals, in the Dashboard's own goal rows: the goal, how far along it is, and a cream cut where today is (day 28
// of 92), so ahead or behind reads at a glance. Navy unless it's in trouble (red) or hit (teal). A goal opens its measure's tile (the chart, its goal line, by channel)
const QCUT = 28 / 92;
const GOALS_Q = {
  // Q4 goals from the marketing dashboard (446 / 267 / $8.61M / $2.47M); October's actuals against them
  Marketing: [["Schedule 446 demos", 151 / 446], ["Hold 267 demos", 97 / 267], ["Build $8.61M of pipeline", 2.685287 / 8.61], ["Bring in $2.47M of revenue", 1.165324 / 2.47]],
};
export function TeamGoals({ dept }) {
  const rows = GOALS_Q[dept]; if (!rows) return null;
  const [g, setG] = useState(0);
  useEffect(() => { let raf, t0; const f = (t) => { t0 ??= t; const v = Math.min(1, Math.max(0, (t - t0 - 200) / 900)); setG(1 - Math.pow(1 - v, 3)); if (v < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  return (
    <section className="dh-s tm-goals">
      <h2 className="dh-sec">Q4 goals</h2>
      <div className="you-list">{rows.map(([n, f], gi) => { const c = f >= 1 ? C.teal : f < QCUT * 0.6 ? C.alert : C.navy;
        return <button key={n} type="button" className="goal" onClick={() => { const t = document.querySelectorAll(".dhp .mtile")[gi]; if (!t) return; t.scrollIntoView({ behavior: "smooth", block: "center" }); setTimeout(() => t.click(), 380); }}>
          <span className="goal-l"><b>{n}</b><em style={{ color: c }}>{Math.round(f * 100)}%</em></span>
          <span className="goal-bar"><i className="grain" style={{ width: `${Math.min(1, f) * 100 * g}%`, background: c }} /><u style={{ left: `${QCUT * 100}%` }} /></span>
        </button>; })}</div>
    </section>
  );
}
export function Decide({ dept }) { const rows = DECIDE[dept]; if (!rows || !rows.length) return null; return <Rows title={`Needs a decision · ${rows.length}`} rows={rows} />; }

// ---- Sales' breakdown: the late-stage deals, biggest first, each with what's in its way (prototype sample deals)
function Deals() {
  // the rows are dealRows() (end of this file), the same ones the phone's team page lists
  const rows = dealRows(), total = rows.filter((r) => r.oct).reduce((a, r) => a + r.arr, 0);
  return <Rows title={`Late-stage deals · $${rows.reduce((a, r) => a + r.arr, 0)}K, $${total}K of it closing in October`} rows={rows} />;
}

// ---- Marketing's trend: demos scheduled by week, 16 weeks, from their Weekly Trends (Medium+)
const WK = [["Aug 17", 31], ["Aug 24", 24], ["Aug 31", 23], ["Sep 7", 24], ["Sep 14", 32], ["Sep 21", 23], ["Sep 28", 20], ["Oct 5", 40], ["Oct 12", 52], ["Oct 19", 26], ["Oct 26", 24]];

// Company Health's bar chart, drawn at this section's own width (one viewBox unit a pixel, so its type matches the Dashboard's), with
// the Dashboard's key under it. It builds in once, as the page opens

function TeamBars({ cols, hi, ticks, fmt, now, sel, onPick, keys, ask, H = 230 }) {
  const ref = useRef(null), [w, setW] = useState(0), [p, setP] = useState(0);
  useEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setW(Math.round(el.clientWidth))); ro.observe(el); setW(Math.round(el.clientWidth)); return () => ro.disconnect(); }, []);
  useEffect(() => { let raf, t0; const f = (t) => { t0 ??= t; const v = Math.min(1, Math.max(0, (t - t0 - 250) / 1100)); setP(v); if (v < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  // the axis' gutter fits its widest label, so that label stands on the page's left edge with the words above and below it, the
  // way every block on the page does (Seth, Dec 16: "this isnt even aligned the graph to everything else"); 8px to the plot, as Axis
  const ax = Math.ceil(Math.max(...ticks.map((t) => labW((fmt || String)(t))))) + 8;
  return <div ref={ref} className="tm-bars" style={{ "--ax": `${ax}px` }}>{w > 0 && <GeoCtx.Provider value={geo(w, H, cols.length, ax)}><Bars p={p} cols={cols} hi={hi} ticks={ticks} fmt={fmt} now={now} sel={sel} onPick={onPick} ask={ask} /></GeoCtx.Provider>}
    <div className="mo-key">{keys.map(([l, col]) => <span key={l}><i className="grain" style={{ background: col }} />{l}</span>)}</div></div>;
}
// each week split by channel: the four biggest, the rest together. The weekly totals are the marketing dashboard's; the split is
// sample (events heavy the two SaaStr weeks, October's mix otherwise) until engineering connects demos to their source
const WCH = [["Events & Conferences", SERIES[0]], ["Paid Social", SERIES[1]], ["Paid Search (Branded)", SERIES[2]], ["Organic Search", SERIES[3]], ["Everything else", SERIES[4]]];
const WSPLIT = WK.map(([, n], i) => { const ev = i === 7 ? 0.45 : i === 8 ? 0.6 : 0.1 + 0.06 * rnd(i + 3), sh = [ev, 0.24 + 0.05 * rnd(i + 5), 0.18 + 0.05 * rnd(i + 7), 0.09 + 0.03 * rnd(i + 9)];
  sh.push(0.12 + 0.05 * rnd(i + 11)); const t = sh.reduce((a, b) => a + b, 0);
  const parts = sh.slice(0, 4).map((x) => Math.round((x / t) * n)); parts.push(n - parts.reduce((a, b) => a + b, 0)); return parts; });
const weekCols = () => WK.map(([w, n], i) => ({ parts: WSPLIT[i].map((v, j) => [v, WCH[j][1]]), soft: i === WK.length - 1, lab: w, tip: {
  eyebrow: i === WK.length - 1 ? `Week of ${w} · to date` : `Week of ${w}`, title: `${n} demos scheduled`,
  rows: WCH.map(([l, c], j) => ({ c, k: l, v: String(WSPLIT[i][j]) })) } }));
function MkTrend() {
  const NOW = WK.length - 1, soft = mix(C.navyFill, C.white, 0.45);
  const cols = weekCols();
  return (
    <section className="dh-s tm-out">
      <h2 className="dh-sec">Demos scheduled by week · last 11 weeks</h2>
      <TeamBars ask="Demos scheduled by week" cols={cols} hi={60} ticks={[0, 20, 40, 60]} now={NOW} onPick={(i, e) => showView(demoWeekView(i), e.currentTarget)} keys={WCH} />
      <p className="tm-under">Weekly totals from the marketing dashboard, Medium+ teams; the split by channel is sample until demos are tied to their source. This week is to date.</p>
    </section>
  );
}


// ================================================================== breakdowns: what a row opens
// A row on a team page opens a page you go into (the file page's open, grown from the row): North's read of it, its numbers, what
// it splits into, and every line under it at real volume. The lines are sample customers and demos until engineering connects the
// CRM; the totals are the page's own. Lines don't open further yet: K over one asks North about it
const BROKER_A = ["Harbor", "Redwood", "Lakeshore", "Pinecrest", "Northshore", "Summit", "Copperline", "Bayview", "Meridian", "Crescent", "Oakline", "Coastline", "Silverleaf",
  "Granite", "Bluewater", "Cedar", "Ironwood", "Westgate", "Stonebridge", "Maple", "Highland", "Juniper", "Fairway", "Sterling", "Brookside", "Keystone", "Willow", "Aspen", "Driftwood", "Evergreen", "Foxhill", "Lighthouse"];
const BROKER_B = ["Realty", "Home Partners", "Brokers", "Living", "Realty Group", "Properties", "Home Team", "Real Estate", "Collective", "Homes", "& Co. Realty", "Partners"];
const broker = (i) => `${BROKER_A[(i * 7 + 3) % BROKER_A.length]} ${BROKER_B[(i * 5 + 1) % BROKER_B.length]}`;
const staff = (dept, role) => (ROSTER[dept]?.rest || []).filter((p) => !role || p.role === role).map((p) => p.n);
const pickOf = (arr, i) => arr[(i * 5 + 2) % arr.length];
const k$ = (v) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1e3)}K`);
// split a total into n sample amounts that add back up to it exactly
const splitTo = (total, n, seed) => { const w = Array.from({ length: n }, (_, i) => 0.3 + rnd(seed + i * 3.1)), sw = w.reduce((a, b) => a + b, 0);
  const out = w.map((x) => Math.round((x / sw) * total)); out[0] += total - out.reduce((a, b) => a + b, 0); return out; };

function onboardingView(r) {
  const s = STEPS[r], who = staff("Onboarding", "Onboarding specialist");
  const rows = Array.from({ length: s.n }, (_, i) => { const d = Math.max(1, Math.round(s.days * (0.3 + 1.6 * rnd(r * 50 + i)))), arr = 8000 + Math.round(rnd(r * 70 + i) * 52) * 1000;
    return { t: i < s.who.length ? s.who[i] : broker(r * 40 + i), sub: `${6 + Math.round(rnd(r * 90 + i) * 60)} agents`, owner: pickOf(who, r * 13 + i), v: `${d} day${d === 1 ? "" : "s"}`, d, arr }; }).sort((a, b) => b.d - a.d);
  const med = [...rows].sort((a, b) => a.d - b.d)[Math.floor(rows.length / 2)].d, arr = rows.reduce((a, x) => a + x.arr, 0);
  const B = [["1–2 days", 1, 2], ["3–5", 3, 5], ["6–9", 6, 9], ["10–14", 10, 14], ["15+", 15, 999]];
  return { id: `onb-${r}`, t: s.l, kind: "Onboarding step",
    ctx: { title: `Onboarding now · ${STEPS.reduce((a, x) => a + x.n, 0)} customers`, cols: STEPS.map((x) => ({ parts: [[x.n, C.purple]], lab: x.l, tip: { eyebrow: x.l, title: `${x.n} customers`, rows: [{ k: "Usually takes", v: `${x.days} days` }] } })), keys: [["Customers", C.purple]], sel: r, go: onboardingView },
    read: `${s.n} customers are at “${s.l}”, ${rows.filter((x) => x.d > s.days * 1.5).length} of them well past the usual ${s.days} days. The longest has sat here ${rows[0].d} days.`,
    stats: [["Customers here", String(s.n)], ["Usually takes", `${s.days} days`], ["Median so far", `${med} days`], ["ARR waiting on it", k$(arr)]],
    chart: { title: `How long they’ve been here · ${s.n} customers`, cols: B.map(([l, a, b]) => { const n = rows.filter((x) => x.d >= a && x.d <= b).length; return { parts: [[n, C.purple]], lab: l, tip: { eyebrow: `${l === "1–2 days" ? l : `${l} days`} here`, title: `${n} customers`, rows: [] } }; }), key: [["Customers", C.purple]] },
    list: { title: `Everyone at this step · ${s.n}`, cols: ["Customer", "Onboarding", "Here for", "ARR"], rows: rows.map((x) => [x.t, x.sub, x.owner, x.v, k$(x.arr), x.d > s.days * 1.5]) },
    note: "Sample customers. Engineering connects these from onboarding’s records." };
}
const ORD = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"];
function channelView(i) {
  const c = CH[i], aes = staff("Sales", "Account executive · New Business"), n = Math.max(1, c.sch);
  // pipeline only comes from demos that were held, so it's split across those; a demo that wasn't held has none
  const pipes = splitTo(c.pipe, Math.max(1, c.held), i * 31);
  const rows = Array.from({ length: n }, (_, j) => ({ t: broker(i * 60 + j + 7), owner: pickOf(aes, i * 7 + j), st: j < c.held ? "Held" : "Not held", p: j < c.held ? pipes[j] : 0 })).sort((a, b) => b.p - a.p);
  return { id: `ch-${i}`, t: c.l, kind: "Channel · October",
    ctx: { title: "By channel", /* the page is October's already; the count was noise (Seth, Dec 16) */ cols: CH.map((x, j) => ({ parts: [[x.pipe, C.purple]], lab: shortLabs(CH.map((y) => y.l))[j], tip: { eyebrow: x.l, title: `${k$(x.pipe || 0)} pipeline`, rows: [{ k: "Demos scheduled", v: String(x.sch) }, { k: "Held", v: String(x.held) }] } })), fmt: ax$, keys: [["Pipeline", C.purple]], sel: i, go: channelView },
    // the one thing the figures under it don't say, in a line (Seth, Dec 16: "this should be shorter"): the figures are the stats,
    // and "No spend entered" is the cost per demo's own line
    read: !c.sch ? "No demos in October." : c.say ? `${c.say}.` : `${ORD[i]} of ${CH.length} channels by October’s pipeline.`,
    stats: [["Demos scheduled", String(c.sch)], ["Held", `${c.held}`], ["Pipeline", k$(c.pipe)], ["Revenue", c.rev ? k$(c.rev) : "$0"], ["Cost per demo", "No spend entered"]],
    list: c.sch ? { title: `October demos · ${c.sch}`, /* the page is the channel already (Seth, Dec 16) */ cols: ["Company", "", "Account executive", "Demo", "Pipeline"], rows: rows.map((x) => [x.t, "", x.owner, x.st, x.p ? k$(x.p) : "—", x.st !== "Held"]) } : null,
    note: "Totals are October’s, from the marketing dashboard. The company names are sample until the CRM is connected." };
}
function renewalView(w) {
  const W = RWEEKS[w], csm = staff("Customer Value", "Customer success manager"), n = W.ok + W.watch + W.risk;
  const kinds = [...Array(W.risk).fill("At risk"), ...Array(W.watch).fill("Watch"), ...Array(W.ok).fill("Healthy")];
  const rows = kinds.map((h, j) => { const d = W.from + Math.floor(rnd(w * 40 + j) * (W.to - W.from + 1)); return { ...(W.named && j === 0 ? { t: "Brightline Realty", owner: "Jordan", d: 44, arr: 54000, k: W.named.k, sub: "30 seats · retention plan" } : { t: broker(w * 30 + j + 300), owner: pickOf(csm, w * 3 + j), d, arr: 9000 + Math.round(rnd(w * 50 + j) * 44) * 1000 }), h }; });
  const arr = rows.reduce((a, x) => a + x.arr, 0), risk = rows.filter((x) => x.h === "At risk").reduce((a, x) => a + x.arr, 0);
  return { id: `ren-${w}`, t: `Renewals ${qlab(W.from)}–${qlab(W.to)}`, kind: "Customer Value · Q4",
    ctx: { title: `Q4 renewals · ${RWEEKS.reduce((a, x) => a + x.ok + x.watch + x.risk, 0)} customers`, cols: renCols(), keys: KINDS_REN.map((k) => [k.l, k.col]), sel: w, go: renewalView },
    read: `${n} customers renew between ${qlab(W.from)} and ${qlab(W.to)}, worth ${k$(arr)}. ${W.risk ? `${W.risk} ${W.risk === 1 ? "is" : "are"} at risk, ${k$(risk)} of it.` : "None is at risk."}`,
    stats: [["Renewing", String(n)], ["ARR renewing", k$(arr)], ["At risk", String(W.risk)], ["ARR at risk", k$(risk)]],
    list: { title: `Everyone renewing that week · ${n}`, cols: ["Customer", "", "Customer success", "Health", "ARR · renews"], rows: rows.map((x) => [x.t, x.sub || "", x.owner, x.h, `${k$(x.arr)} · ${qlab(x.d)}`, x.h === "At risk", x.k]) },
    note: "Sample accounts and dates. Engineering connects these from the renewal records." };
}
function demoWeekView(i) {
  const [wk, n] = WK[i], aes = staff("Sales", "Account executive · New Business");
  const rows = WSPLIT[i].flatMap((k, j) => Array.from({ length: k }, (_, q) => ({ t: broker(i * 50 + j * 13 + q + 500), owner: pickOf(aes, i * 5 + j * 3 + q), ch: WCH[j][0] })));
  const top = WCH.map(([l], j) => [l, WSPLIT[i][j]]).slice(0, 4).sort((a, b) => b[1] - a[1])[0];
  return { id: `wk-${i}`, t: `Demos scheduled, week of ${wk}`, kind: "Marketing · weekly",
    ctx: { title: "Demos scheduled by week · last 11 weeks", cols: weekCols(), keys: WCH, sel: i, go: demoWeekView },
    read: `${n} demos were scheduled the week of ${wk}${i ? `, ${n >= WK[i - 1][1] ? "up" : "down"} ${Math.abs(n - WK[i - 1][1])} on the week before` : ""}. ${top[0]} brought the most, ${top[1]}.`,
    stats: [["Demos scheduled", String(n)], ["Week before", i ? String(WK[i - 1][1]) : "—"], ["Top channel", top[0]]],
    list: { title: `Every demo scheduled that week · ${n}`, cols: [], rows: rows.map((x) => [x.t, "", x.owner, x.ch, "", false]) },
    note: "The weekly total is the marketing dashboard’s. The demos and their channel split are sample until the CRM is connected." };
}
const iniOf = (n) => n.split(" ").map((w) => w[0]).slice(0, 2).join("");
// a page's pieces come in with opacity and a short rise only: no blur, which repainted the whole page every frame of the open
const IN2 = (i = 0) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE, delay: 0.12 + i * 0.04 } } });
const hiOf = (cols) => { const m = Math.max(...cols.map((c) => c.parts.reduce((a, [x]) => a + x, 0))); if (m > 1000) { const u = 10 ** Math.floor(Math.log10(m)); return u * [1, 1.2, 1.4, 1.6, 2, 2.4, 3, 4, 5, 6, 8, 10].find((q) => q * u >= m); } /* money: its half is a round number too */ const st = m > 40 ? 20 : m > 16 ? 10 : 4; return Math.max(st, Math.ceil(m / st) * st); };
// ---- a deal, opened from Sales: built like every team page. North's call first (what it is, what moves it, what it's worth to
// do it), the one move as the button, the numbers, where it is in the pipeline, its odds by day, what North sees, the steps to
// signed, their side, ours, and what's happened. SAMPLE deals (deals.js), detail written to match each one's fields
const dDay = (t) => { const n = +String(t).replace(/\D+/g, ""); return /Nov/.test(t) ? 31 + n : n; };
const dAsk = (t, f) => ({ "data-ask": t, "data-ask-f": f });
export function Sec({ title, i, children }) { return <motion.section className="dh-s dp-sec" {...IN2(i)}><h2 className="dh-sec">{title}</h2>{children}</motion.section>; }
function Row({ face, t, sub, right, hot, f }) { return <li {...(f ? dAsk(t, f) : {})}><div className="tm-hr is-static">{face}<span className="tm-rw"><b>{t}</b>{sub && <span>{sub}</span>}</span>{right && <em className={hot ? "is-hot" : ""}>{right}</em>}</div></li>; }
const CONTACT = { "Dana Ruiz": ["dana@harborpine.com", "(619) 555-0142"], "Luis Ortega": ["luis@harborpine.com", "(619) 555-0108"], "Marcus Lee": ["marcus@summitridge.com", "(303) 555-0177"],
  "Ann Choi": ["ann@summitridge.com", "(303) 555-0121"], "Tom Okafor": ["tom@bayviewpartners.com", "(206) 555-0164"], "Jess Park": ["jess@redwoodcollective.com", "(503) 555-0139"],
  "Ray Molina": ["ray@oaklineproperties.com", "(602) 555-0186"], "Alicia Grant": ["alicia@keystoneliving.com", "(704) 555-0153"], "Priya Shah": ["priya@coastlinebrokers.com", "(813) 555-0119"],
  "Broker-owner": ["hello@meridianhometeam.com", "(512) 555-0100"] };
// someone on their side, reached from their row. Draft email: the deal's agent writes it (the deal's note when it's to the
// person the move is for), you read it, it goes from the owner. Call: one button; hovering shows the number, which you can copy
function Contact({ n, role, last, note, champ, me, onLog, ag, d, cc }) {
  const c = cc || CONTACT[n], [open, setOpen] = useState(false), [writing, setWriting] = useState(false), [txt, setTxt] = useState(""), [done, setDone] = useState(null), [cp, setCp] = useState(false), first = n.split(" ")[0];
  const draft = () => { if (open) { setOpen(false); return; } setOpen(true); setWriting(true);
    setTxt(note && champ ? note : `Hi ${n === "Broker-owner" ? "there" : first}, ${n === "Broker-owner" ? `we were getting Fello ready for your ${d.agents} agents with your team lead before they left. Who’s the right person to pick it up? Everything is set, and we can walk them through it in 20 minutes.` : `a quick one on ${d.n}: we’re aiming to have your ${d.agents} agents live soon after ${d.close}. Is there anything you need from us to keep it moving this week?`}`);
    setTimeout(() => setWriting(false), 1100); };
  const copy = (e) => { e.preventDefault(); e.stopPropagation(); try { navigator.clipboard.writeText(c[1]).catch(() => {}); } catch (x) {} setCp(true); setTimeout(() => setCp(false), 1400); };
  return <li {...dAsk(n, `${n}, ${role}. ${last}.`)} className="dp-ct">
    <div className="tm-hr is-static"><span className="tm-ini" style={{ width: 28, height: 28 }}>{n.replace(/^Their /, "")[0].toUpperCase()}</span>
      <span className="tm-rw"><b>{n}</b><span>{role} · <i className={/^No /.test(last) && !done ? "is-hot" : ""}>{done || last}</i></span></span>
      {c && <span className="dp-ct-a">
        {c[0] && <button type="button" className={open ? "is-on" : ""} onClick={draft}>Draft email</button>}
        {c[1] && <a className="dp-call" href={`tel:${c[1].replace(/\D/g, "")}`} onClick={() => { setDone("Called today"); onLog(`Call with ${first}`); }}>Call<span className="dp-num">{c[1]}<button type="button" className="dp-cp" aria-label="Copy number" onClick={copy}>{cp ? "Copied" : "Copy"}</button></span></a>}
      </span>}</div>
    <AnimatePresence initial={false}>{open && <motion.div key="e" className="dp-ct-b ar-draft" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
      <div className="ar-draft-in">
        <p className="ar-draft-h"><span>{writing ? <LetterLight text={`${AGENTS[ag] ? AGENTS[ag].n : "North"} is drafting it`} /> : <>To {n} · {c[0]}</>}</span></p>
        {!writing && <><LetterField value={txt} onChange={(e) => setTxt(e.target.value)} rows={4} aria-label={`Email to ${n}`} />
          <div className="ar-draft-a"><button type="button" className="rt-b is-pri" onClick={() => { setOpen(false); setDone("Emailed today"); onLog(`Email to ${first}`); }}>Send</button><button type="button" className="rt-b is-out" onClick={() => setOpen(false)}>Discard</button></div></>}
      </div>
    </motion.div>}</AnimatePresence>
  </li>;
}
// someone new on their side: name, role, email, phone, two by two (the desk page is never narrower than ~530). The email knows the company's domain (from the
// people already here), so their name and Tab is the whole address; the phone formats itself. Add them and they're a row
// like the rest, with Draft email and Call; nothing else changes
const PARTS = [{ v: "Signs the contract", label: "Signs the contract" }, { v: "Champion", label: "Champion" }, { v: "Legal", label: "Legal" }, { v: "Security review", label: "Security review" },
  { v: "Team lead", label: "Team lead" }, { v: "Uses it day to day", label: "Uses it day to day" }];
function AddThem({ d, domain, onAdd }) {
  const [open, setOpen] = useState(false), [f, setF] = useState({ n: "", part: "", mail: "", tel: "" }), [tried, setTried] = useState(false), first = useRef(null), btn = useRef(null);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value })), co = d.n.split(" ")[0];
  // the email and phone carry their own help (said on leaving the field), so a half-typed one only holds the add back
  const tel = f.tel.replace(/^\+1 /, "").trim(), telNo = /^\+\d*$/.test(tel) ? "" : tel, us = !/^\+/.test(telNo);
  const ok = (!f.mail || /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(f.mail)) && (!telNo || (us ? telNo.replace(/\D/g, "").length === 10 : telNo.replace(/\D/g, "").length >= 8));
  const add = () => { setTried(true); if (!f.n.trim()) { first.current && first.current.focus(); return; } if (!ok) return;
    onAdd([f.n.trim(), f.part || "On their side", "Added just now"], [f.mail, telNo]); setF({ n: "", part: "", mail: "", tel: "" }); setTried(false); setOpen(false); };
  useEffect(() => { if (open) setTimeout(() => first.current && first.current.focus(), 260); }, [open]);
  return (
    <li className="dp-add">
      {!open && <button ref={btn} type="button" className="dp-add-b" onClick={() => setOpen(true)}>Add someone at {co}</button>}
      <AnimatePresence initial={false}>{open && <motion.div key="f" className="dp-add-f" initial={{ height: 0, opacity: 0, overflow: "hidden" }} animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }} exit={{ height: 0, opacity: 0, overflow: "hidden" }} transition={{ duration: 0.35, ease: EASE }}
        data-own-esc="" onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); setOpen(false); setTimeout(() => btn.current && btn.current.focus(), 0); } }}>
        <div className="dp-add-in">
          <Field inputRef={first} label="Name" value={f.n} onChange={set("n")} error={tried && !f.n.trim() ? "Add their name." : ""} onKeyDown={(e) => e.key === "Enter" && add()} />
          <Field kind="select" label="Role" value={f.part} onChange={set("part")} options={PARTS} />
          <Field kind="email" label="Email" value={f.mail} onChange={set("mail")} domain={domain} />
          <Field kind="phone" label="Phone" value={f.tel} onChange={set("tel")} />
          <div className="dp-add-a"><button type="button" className="rt-b is-pri" onClick={add}>Add them</button><button type="button" className="rt-b is-out" onClick={() => setOpen(false)}>Cancel</button></div>
        </div>
      </motion.div>}</AnimatePresence>
    </li>);
}
// their side of a deal: who's in the room, each a contact you can reach, and Add them for someone new (a name and an email,
// the company's domain filled in); adding someone says so in what's happened (onLog)
export function TheirSide({ room, me, onLog = () => {} }) {
  const d = room.deal, log = onLog, [added, setAdded] = useState([]);
  const buyers = [...(room.buyers || []), ...added.map((a) => a.row)], domain = ((room.buyers || []).map(([n]) => CONTACT[n] && CONTACT[n][0]).find(Boolean) || "").split("@")[1] || `${d.n.toLowerCase().replace(/[^a-z]+/g, "")}.com`;
  if (!room.buyers) return null;
  return <Sec title={`Their side · ${buyers.length}`} i={6} k="them"><ul className="tm-rows">{buyers.map(([n, role, last], j) => { const a = added.find((x) => x.row[0] === n); return <Contact key={`${n}-${j}`} n={n} role={role} last={last} note={room.note} champ={j === 0} me={me} onLog={log} ag={room.by || "riley"} d={d} cc={a && (a.c[0] || a.c[1]) ? [a.c[0], a.c[1] || ""] : undefined} />; })}
          <AddThem d={d} domain={domain} onAdd={(row, c) => { setAdded((x) => [...x, { row, c }]); log(`Added ${row[0]}`); }} /></ul></Sec>;
}
// a deal's steps in order: the ones ticked are done, the first open one is Now, the next Next, the rest Then
export const stepsOf = (room, doneSet) => { let o = 0; return room.path.map((p, i) => doneSet.has(i) ? { ...p, st: "done" } : { ...p, st: o++ === 0 ? "now" : o === 2 ? "next" : "later" }); };
// the steps as rows, each with the routines' checkbox (.rx-chk): tick one done and the next comes up as Now; untick it the same way
export function DealSteps({ path, d, mine, me, by, onTick }) {
  const ini = (n) => <span className="tm-ini" style={{ width: 28, height: 28 }}>{n.replace(/^Their /, "")[0].toUpperCase()}</span>;
  return <ul className="tm-rows dp-steps">{path.map((p, i) => <li key={i} className={p.st === "done" ? "is-done" : ""} {...dAsk(p.t, `${p.t}: ${by(p)}, ${p.st}${p.note ? `. ${p.note}` : ""}.`)}><div className="tm-hr is-static">
          <button type="button" className="rx-chk dp-tick" aria-pressed={p.st === "done"} aria-label={`Done: ${p.t}`} onClick={() => onTick(i)}>{p.st === "done" && <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5" /></svg>}</button>
          {p.who ? <Face k={p.who} size={28} /> : ini(d.n)}<span className="tm-rw"><b>{p === mine && me ? `You: ${(p.t.charAt(0).toLowerCase() + p.t.slice(1)).replace(/^(send|find|get)s\b/, "$1")}` : p.t}</b><span>{by(p)}{p.note ? ` · ${p.note}` : ""}</span></span>
          <em className={p.st === "now" ? "is-now" : ""}>{p.st === "done" ? "Done" : p.st === "now" ? "Now" : p.st === "next" ? "Next" : "Then"}</em></div></li>)}</ul>;
}
function DealPage({ room }) {
  const d = room.deal, sc = room.score, left = dDay(d.close) - TODAY, inStage = room.at && room.at[d.stage] ? TODAY - dDay(room.at[d.stage]) : null;
  const me = getWho() === "sam", owner = me ? "You" : "Sam";
  const [did, setDid] = useState(null), [txt, setTxt] = useState(room.note || ""), [pick, setPick] = useState(null);
  // the steps are yours to move: tick one done and the next comes up; anything bigger (re-plan it, hand it over) is K
  // done is a set you can take back (the routines' checkbox): the rest stay in order, the first open one is Now, then Next
  const [doneSet, setDoneSet] = useState(() => new Set()), [logged, setLogged] = useState([]);
  const log = (t, who = "sam", key) => setLogged((l) => [...l, ["Today", t, who, key]]);
  const path = stepsOf(room, doneSet);
  const tick = (i) => { const on = !doneSet.has(i); setDoneSet((ds) => { const n = new Set(ds); on ? n.add(i) : n.delete(i); return n; });
    if (on) log(`Step done: ${room.path[i].t}`, room.path[i].who, `step-${i}`); else setLogged((l) => l.filter((x) => x[3] !== `step-${i}`)); };
  const live = path.filter((p) => p.st === "now" || p.st === "next"), mine = live.find((p) => p.who === "sam"), before = mine && path[path.indexOf(mine) - 1], waits = mine && mine.st === "next" && before && before.st === "now";
  const by = (p) => (p.who === "sam" ? owner : p.who ? roomName(p.who) : d.n.split(" ")[0]);
  const up = sc.ahead.find((f) => f.k === "up"), upTo = up ? up.v[up.v.length - 1] : null;
  const when = left <= 0 ? "today" : left === 1 ? "tomorrow" : `in ${left} days`;
  const after = waits ? before.after || `once ${by(before)} ${before.done || "signs off"}` : "";
  const to = d.champ[0].startsWith("(") ? `${d.n}’s office` : d.champ[0];
  const ask = dAsk;
  return (
    <div className="vp vp-deal">
      {/* North's call, right under the name (as on a team page), and the one move under it */}
      <div className="dp-top">
        <motion.p className="tm-read vp-read" {...IN2(0)} {...ask(`${d.n}, North’s read`, room.read)}><span>{room.read}</span></motion.p>
        {mine && room.note && <motion.div className="dp-move" {...IN2(1)}>
          {did === "sent" || did === "queued" ? <p className="dp-done">{did === "sent" ? `Sent to ${to.split(" ")[0]} from ${me ? "you" : "Sam"}` : `Goes to ${to.split(" ")[0]} from ${me ? "you" : "Sam"} ${after}`}{upTo ? ` · heading for ${upTo} by ${d.close}` : ""}</p>
          : did === "draft" ? <div className="ar-draft dp-draft"><div className="ar-draft-in">
              <p className="ar-draft-h"><span>To {to}</span></p>
              <LetterField value={txt} onChange={(e) => setTxt(e.target.value)} rows={4} aria-label={`Email to ${to}`} />
              <div className="ar-draft-a"><button type="button" className="rt-b is-pri" onClick={() => { setDid(waits ? "queued" : "sent"); if (!waits) log(`Email to ${to.split(" ")[0]}`); }}>{waits ? `Send ${after}` : "Send"}</button>
                <button type="button" className="rt-b is-out" onClick={() => { setDid(null); setTxt(room.note); }}>Discard</button></div></div></div>
          : <><button type="button" className="cc-btn" onClick={() => setDid("draft")}>{dealBtn(d) || `Draft email to ${to.split(" ")[0]}`}</button></>}
        </motion.div>}
      </div>
      {/* the numbers a deal review asks for */}
      <motion.dl className="vp-stats dp-stats" {...IN2(2)}>
        {[["Worth", `$${d.arr}K a year`, `${d.agents} agents`], ["Likely to close", `${sc.now} of 100`, sc.path.length > 1 ? (() => { const [t0, v0] = sc.path[sc.path.length - 2], dv = sc.now - v0; return dv === 0 ? `Same as ${t0}` : `${dv > 0 ? "Up" : "Down"} ${Math.abs(dv)} since ${t0}`; })() : null],
          ["Weighted", `$${Math.round((d.arr * sc.now) / 100)}K`, "Worth × likely"], ["Stage", STAGES[d.stage], `${d.stage + 1} of ${STAGES.length}${inStage != null ? ` · ${inStage} days in it` : ""}`], ["Signs by", d.close, when]]
          .map(([l, x, u]) => <div key={l} {...ask(`${d.n}: ${l}`, `${d.n}, ${l.toLowerCase()}: ${x}${u ? ` (${u})` : ""}.`)}><dt>{l}</dt><dd>{x}</dd>{u && <small className="dp-u">{u}</small>}</div>)}
      </motion.dl>
      <Sec title={`Likely to close, by day · ${sc.now} today`} i={3} k="odds"><DealChart room={room} pick={pick} setPick={setPick} lock={did === "queued" || did === "sent" ? "up" : null} /></Sec>
      {/* what North sees beside what happens next; their side beside ours; then the history */}
      <div className="dp-2">
        {room.ins && <Sec title="What North sees" i={4} k="ins"><ul className="dp-ins">{room.ins.map(([k, t]) => <li key={t} {...ask(t, `${d.n}: ${t}.`)}><i className={`grain is-${k}`} /><span>{t}</span></li>)}</ul></Sec>}
        <Sec title={`Next steps · ${path.filter((p) => p.st !== "done").length}`} i={5} k="steps"><DealSteps path={path} d={d} mine={mine} me={me} by={by} onTick={tick} /></Sec>
      </div>
      <div className="dp-2">
        <TheirSide room={room} me={me} onLog={log} />
        <Sec title={`Our side · ${room.team.length}`} i={7} k="us"><ul className="tm-rows">{room.team.map((m) => <Row key={m.k} face={<Face k={m.k} size={28} />} t={m.k === "sam" && me ? "You" : roomName(m.k)} sub={m.role} right={m.did} />)}</ul></Sec>
      </div>
      {room.done.length > 0 && <Sec title={`What’s happened · ${room.done.length + logged.length}`} i={8} k="log"><ul className="tm-rows dp-log">{[...room.done, ...logged].reverse().map(([at, t, who], i) => <li key={i}><div className="tm-hr is-static"><span className="dp-at">{at}</span><span className="tm-rw"><b>{t}</b></span>{who && !/^[A-Z]/.test(who) ? <Face k={who} size={24} /> : <em>{who || ""}</em>}</div></li>)}</ul></Sec>}
      <p className="tm-under vp-note">Sample deal. The odds, dates and history are sample detail written to match it, until HubSpot is connected.</p>
    </div>
  );
}
export function ViewPage({ v: v0 }) {
  // the chart you clicked comes with you, the one you opened lit; pick another column and the page below follows it
  const [v, setV] = useState(v0), hi = v.ctx ? hiOf(v.ctx.cols) : 0, chi = v.chart ? hiOf(v.chart.cols) : 0;
  return (
    <div className="vp">
      {v.room && ROOMS[v.room] && <DealPage room={ROOMS[v.room]} />}
      {v.body && <motion.div key={`b-${v.id}`} className="vp-body" {...IN2(1)}>{v.body}</motion.div>/* a page of its own, made elsewhere (a routine on the phone) */}
      {v.read && <motion.p key={`r-${v.id}`} className="tm-read vp-read" {...IN2(0)}><span>{v.read}</span></motion.p>}
      {/* its figures first, then the chart they come from (Seth, Dec 16: "the numbers should be at the top ... above the graph") */}
      {v.stats && v.stats.length > 0 && <motion.dl key={`s-${v.id}`} className="vp-stats" {...IN2(1)}>{v.stats.map(([l, x]) => <div key={l}><dt>{l}</dt><dd className={/^No /.test(x) ? "is-none" : x.length > 14 ? "is-text" : ""}>{/^No /.test(x) || x.length > 14 ? <span>{x}</span> : x}</dd></div>)}</motion.dl>}
      {v.ctx && <motion.section className="dh-s vp-sec" {...IN2(2)}><h2 className="dh-sec">{v.ctx.title}</h2>
        <TeamBars ask={v.ctx.ask || v.ctx.title.split(" · ")[0]} cols={v.ctx.cols} hi={hi} fmt={v.ctx.fmt} ticks={[0, hi / 2, hi]} sel={v.ctx.sel} now={v.ctx.sel} onPick={(i) => { const n = v.ctx.go(i); setV(n); dispatchEvent(new CustomEvent("north:view-title", { detail: n.t })); }} keys={v.ctx.keys} H={210} /></motion.section>}
      {v.chart && <motion.section key={`c-${v.id}`} className="dh-s vp-sec" {...IN2(3)}><h2 className="dh-sec">{v.chart.title}</h2><TeamBars cols={v.chart.cols} hi={chi} ticks={[0, chi / 2, chi]} keys={v.chart.key} H={200} /></motion.section>}
      {/* the list's heading says what its figure is, at the figure's side ("Pipeline" over the money: Seth, Dec 16, "the conferences
          show money so i don't understand") */}
      {v.list && <motion.section key={`l-${v.id}`} className="dh-s vp-sec" {...IN2(4)}><h2 className="dh-sec vp-lh"><span>{v.list.title}</span>{v.list.cols && v.list.cols.length > 0 && v.list.cols[v.list.cols.length - 1] && <em>{v.list.cols[v.list.cols.length - 1]}</em>}</h2>
        <div className="vp-list">{v.list.rows.map(([t, sub, owner, mid, right, hot, fk, wk, vw], j) => <HRow key={j} as={fk || vw ? "button" : "div"} {...mvp(v.id === "risk" ? RENEW_MOVE(t, sub, owner, mid) : null)} data-ask={t} data-ask-v={right || mid} data-ask-f={`${t}${sub ? `, ${sub}` : ""}${owner ? `. ${owner} has it` : ""}${mid ? `. ${mid}` : ""}${right ? `, ${right}` : ""}. (${v.t})`} className={`vp-row${fk || vw ? " is-open" : ""}`} onClick={vw ? (e) => showView(vw, e.currentTarget) : fk ? (e) => showFile(fk, e.currentTarget, { page: true }) : undefined}>
          <span className="vp-t"><b>{t}</b>{sub && <span>{sub}</span>}</span>
          <span className="vp-o">{owner ? <>{wk ? <Face k={wk} size={24} /> : <Ini n={owner} size={24} />}{owner}</> : null}</span>
          <span className={`vp-m${hot ? " is-hot" : ""}`}>{mid}</span><span className="vp-r">{right}</span></HRow>)}</div></motion.section>}
      {v.note && <p className="tm-under vp-note">{v.note}</p>}
    </div>
  );
}

// ================================================================== RevOps: the team that makes everyone else's numbers true
// What it reviews each week: the data that's wrong or missing (each issue a row of the chat's ticks, its count at the right, opening
// every record to fix), the systems the numbers come from, and what other teams have asked it for. Channel spend and goals are real
// (empty in Marketing's own tool); the deal and contact counts are sample until engineering connects HubSpot
const ISSUES = [
  { l: "Open deals past their close date", s: "Past close date", n: 47, kind: "deal", why: "They still count in the forecast",
    m: ["Draft the AE notes", "Here’s the note for each account executive, with only their own deals listed under it:\n\n“These open deals of yours are past their close date, so they’re still counting in the forecast. Can you move each one to a real date, or close it out, by Friday?”", "orin", "cleaning up the forecast", "Draft the note to each AE with their late deals"] },
  { l: "Deals with no next step", s: "No next step", n: 63, kind: "deal", why: "Nobody’s booked what happens next",
    m: ["Draft the AE notes", "Here’s the note for each account executive, with only their own deals listed under it:\n\n“These deals have nothing booked for what happens next. Can you add the next step and its date to each one by Friday, so the forecast knows which ones are moving?”", "orin", "cleaning up the forecast", "Draft the note to each AE with their deals missing a next step"] },
  { l: "Contacts with no source", s: "No source", n: 312, kind: "contact", why: "Marketing can’t credit the channel that brought them" },
  { l: "Channels with no spend entered", s: "No spend", n: 10, kind: "channel", why: "Cost per demo and return on spend can’t be worked out",
    m: ["Draft ask to Lisa", "Here’s a note for Lisa:\n\n“Could you add October’s spend for the 10 channels in the marketing dashboard? Demos, pipeline and revenue are all in already. With spend, we can see cost per demo and return on spend for each channel before November’s plan.”", "marco", "what each channel costs", "Draft the ask to Lisa for October’s spend"] },
];
function healthView(r) {
  const x = ISSUES[r], aes = staff("Sales", "Account executive · New Business"), sdrs = staff("Sales", "SDR · Outbound");
  let rows, cols, note;
  if (x.kind === "channel") { rows = CH.map((c) => [c.l, `${c.sch} demos, ${k$(c.pipe || 0)} pipeline in October`, "Lisa", "No spend", "—", true]); cols = ["Channel", "Owner", "Spend", ""];
    note = "Real: every channel shows $0 spend in the marketing dashboard."; }
  else if (x.kind === "deal") { rows = Array.from({ length: x.n }, (_, i) => { const d = r === 0 ? 2 + Math.round(rnd(i + 70) * 24) : 0, a = 8000 + Math.round(rnd(i + 90) * 60) * 1000;
      return [broker(i * 3 + r * 100 + 20), r === 0 ? `Was due ${qlab(Math.max(0, Q_TODAY - d))}` : `Last touched ${2 + Math.round(rnd(i + 30) * 20)} days ago`, pickOf(aes, i + r), r === 0 ? `${d} days late` : "No next step", k$(a), r === 0 && d > 21]; })
      .sort((a, b) => parseInt(b[3]) - parseInt(a[3]) || 0); cols = []; note = "Sample deals until engineering connects HubSpot."; }
  else { const F = ["Ava", "Ben", "Cole", "Dana", "Eli", "Faye", "Gus", "Hana", "Ivy", "Joel", "Kira", "Liam", "Mara", "Nate", "Opal", "Pete", "Rae", "Seth", "Tara", "Uma", "Vic", "Wren"];
    rows = Array.from({ length: x.n }, (_, i) => [`${F[(i * 7) % F.length]} ${["Hall", "Ruiz", "Moss", "Cho", "Nash", "Bell", "Diaz", "Frye"][(i * 5) % 8]}`, broker(i * 7 + 400), pickOf(sdrs, i), "No source", `Added ${qlab(Math.max(0, Q_TODAY - Math.round(rnd(i + 5) * 27)))}`, false]); cols = []; note = "Sample contacts until engineering connects HubSpot."; }
  return { id: `health-${r}`, t: x.l, kind: "RevOps · data health",
    ctx: { title: `Data to fix · ${ISSUES.reduce((a, i) => a + i.n, 0)} records`, cols: ISSUES.map((i) => ({ parts: [[i.n, C.purple]], lab: i.s, tip: { eyebrow: i.l, title: `${i.n} to fix`, rows: [{ k: i.why, v: "" }] } })), keys: [["Records to fix", C.purple]], sel: r, go: healthView },
    read: `${x.n} ${x.l.toLowerCase()}. ${x.why}.`,
    stats: [["To fix", String(x.n)], ["Who fixes them", x.kind === "channel" ? "Lisa" : x.kind === "contact" ? "SDRs" : "Account executives"]],
    list: { title: `Every one · ${x.n}`, cols, rows }, note };
}
function DataHealth() {
  const [hov, setHov] = useState(null), max = Math.max(...ISSUES.map((i) => i.n)), total = ISSUES.reduce((a, i) => a + i.n, 0);
  return (
    <section className="dh-s tm-onb">
      <h2 className="dh-sec">Data to fix · {total} records</h2>
      <div className="cc-trows tm-trows" onPointerLeave={() => setHov(null)}>{ISSUES.map((x, r) => { const k = Math.max(1, Math.round((x.n / max) * 14)); // as many ticks as it's a share of the most, as the phone draws it: a square root made 47 look like a third of 312 (overnight, Dec 25). All one purple: coral is a target's colour (Seth, Dec 25)
       
        return <div key={x.l} {...mvp(x.m)} data-ask={x.l} data-ask-v={`${x.n} to fix`} data-ask-f={`${x.n} ${x.l.toLowerCase()}. ${x.why}.${x.kind === "channel" ? " That’s every channel in the marketing dashboard." : " Sample count until HubSpot is connected."}`} className={`cc-trow${hov != null && hov !== r ? " is-dim" : ""}${hov === r ? " is-on" : ""}`} onPointerEnter={() => setHov(r)} onClick={(e) => showView(healthView(r), e.currentTarget)}>
          <span>{x.l}</span>
          <span className="cc-mini">{Array.from({ length: 14 }, (_, i) => <i key={i} className={i < k ? "on grain" : ""} style={i < k ? { backgroundColor: C.purple, borderColor: "transparent" } : null} />)}</span>
          <b style={{ color: figFor(C.purple) }}>{x.n}</b></div>; })}</div>
      <p className="tm-under">Channel spend is real (empty in the marketing dashboard). Deal and contact counts are sample until HubSpot is connected.</p>
    </section>
  );
}
const SYSTEMS = [
  { t: "HubSpot", who: "orin", line: "Deals, contacts and companies. Every pipeline number starts here", st: "Synced 12 min ago" },
  { t: "HubSpot sync into North", who: "dustin", line: "New-logo numbers can’t move until it lands", st: "Waiting on Dustin", hot: true, k: "hubspot" },
  { t: "Marketing dashboard", who: "lisa", line: "Scorecard and channels come in; spend is empty on every channel", st: "No spend", hot: true },
  { t: "Billing", who: "riley", line: "Seats and invoices, for ARR and renewals", st: "Synced 1 hr ago" },
  { t: "Call recordings", who: "fia", line: "Demos and QBRs, for deal notes and Practice", st: "Synced 2 hr ago" },
];
const REQUESTS = [
  { t: "Pipeline by segment for the board deck", who: "paul", line: "For Dec 3. Riley has a draft from Company Health", st: "2 days", ask: "@Paul about the pipeline by segment for the board deck: " },
  { t: "October commissions", who: "heather", line: "Needs closed-won by rep with the discount each one used", st: "1 day", ask: "@Heather about October commissions: " },
  { t: "December renewals list", who: "jordan", line: "Every account up for renewal that month, with its health", st: "Today", ask: "@Jordan about the December renewals list: " },
  { t: "Cost per demo by channel", who: "lisa", line: "Can’t be done until spend is entered", st: "Blocked", hot: true, ask: "@Lisa about cost per demo by channel: " },
];
function RevOps() { return <><DataHealth /><Rows title="Where the numbers come from" rows={SYSTEMS} /><Rows title={`Asked of RevOps · ${REQUESTS.length}`} rows={REQUESTS} /></>; }

// ================================================================== Tools: a team's know-how anyone can run
// Each one starts the team's own agent on the team's own template, in the chat's float, so the person asking never waits in the
// team's queue. Engineering counts runs per tool: the requests that didn't have to be asked
const TOOLS = {
  Marketing: [["Make an ad", "Copy and sizes for any channel, in Fello’s voice", "marco", "@Marco make an ad for "], ["Write an event brief", "Who’s going, the goal, and the follow-up plan", "marco", "@Marco write an event brief for "], ["Draft a customer story", "From a customer’s numbers and one quote", "marco", "@Marco draft a customer story about "]],
  Sales: [["Build a deck for a deal", "The team’s deck, v14, tailored to one account", "orin", "@Orin build a deck for "], ["Practice a call", "A buyer to role-play, scored on what wins", "orin", "@Orin let me practice a call with "], ["Draft a quote", "Seats and term, inside the discount rules", "riley", "@Riley draft a quote for "]],
  Onboarding: [["Write a kickoff email", "Owner, goals and the first week, from the playbook", "calvin", "@Calvin write a kickoff email for "], ["Make a setup checklist", "The playbook’s five steps for one customer", "calvin", "@Calvin make a setup checklist for "]],
  "Customer Value": [["Prep a QBR", "The QBR template, filled with one account’s quarter", "calvin", "@Calvin prep a QBR for "], ["Check an account’s health", "Usage, seats and renewal risk in one read", "calvin", "@Calvin how healthy is "]],
  RevOps: [["Pull a report", "Any number North has, cut the way you need it", "riley", "@Riley pull a report on "], ["Fix a record", "A deal, contact or company that’s wrong in HubSpot", "orin", "@Orin fix the record for "], ["Run a forecast scenario", "Where the quarter lands if something changes", "riley", "@Riley what does Q4 land at if "]],
  "Product & Eng": [["Request a feature", "Goes on the roadmap with who asked and why", "fia", "@Fia request a feature: "], ["Report a bug", "With the account, the steps and a screenshot", "fia", "@Fia report a bug: "]],
};
export function TeamTools({ dept }) {
  const T = TOOLS[dept]; if (!T) return null;
  return (
    <section className="dh-s">
      <h2 className="dh-sec">Tools · {T.length}</h2>
      <ul className="tm-rows">{T.map(([t, line, ag, text], i) => <motion.li key={t} {...IN(i)}><HRow onClick={() => dispatchEvent(new CustomEvent("north:compose", { detail: { text, topic: dept, mode: "float" } }))}>
        <AgentMark id={ag} size={28} /><span className="tm-rw"><b>{t}</b><span>{line}</span></span><em className="tm-go">With {AGENTS[ag].n}</em></HRow></motion.li>)}</ul>
    </section>
  );
}


// ================================================================== the chat's tick rows, for any list of counts (a row each, its ticks,
// its figure at the right); a row opens its breakdown
function tickAllView(title, rows, viewOf, col, fmt) {
  // the page is named by the part before " · " ("By channel"); its chart takes only the rest ("52 demos in October"), so the name
  // is said once (overnight Dec 15: the channel See all said "By channel" as its title and again over its chart)
  const [name, ...more] = title.split(" · ");
  return { id: `all-${title}`, t: name, eye: "", // no eyebrow: "North · All 10" said the list's own heading again (Seth, Dec 15: it leaves)
   
    ctx: { title: more.length ? more.join(" · ") : title, ask: name, cols: rows.map((x, j) => ({ parts: [[x.n, x.col || col]], lab: shortLabs(rows.map((y) => y.l))[j], tip: { eyebrow: x.l, title: String(x.fig ?? x.n), rows: [] } })), fmt, keys: [], sel: null, go: viewOf },
    list: { title: `All ${rows.length}`, cols: [], rows: rows.map((x) => [x.l, "", "", "", String(x.fig ?? x.n), false]) } };
}
function TickList({ title, rows: all, note, viewOf, col = C.purple, fmt }) {
  const [hov, setHov] = useState(null), rows = all.slice(0, SHOW), max = Math.max(...all.map((r) => r.n)), onPick = (r, e) => showView(viewOf(r), e.currentTarget);
  return (
    <section className="dh-s tm-onb">
      <h2 className="dh-sec">{title}</h2>
      <div className="cc-trows tm-trows" onPointerLeave={() => setHov(null)}>{rows.map((x, r) => { const k = Math.max(1, Math.round((x.n / max) * 14));
        return <div key={x.l} data-ask={x.l} data-ask-v={String(x.fig ?? x.n)} data-ask-f={x.f || `${x.l}: ${x.fig ?? x.n}.`} className={`cc-trow${hov != null && hov !== r ? " is-dim" : ""}${hov === r ? " is-on" : ""}`} onPointerEnter={() => setHov(r)} onClick={(e) => onPick(r, e)}>
          <span>{x.l}</span>
          <span className="cc-mini">{Array.from({ length: 14 }, (_, i) => <i key={i} className={i < k ? "on grain" : ""} style={i < k ? { backgroundColor: x.col || col, borderColor: "transparent" } : null} />)}</span>
          <b style={{ color: figFor(x.col || col) }}>{x.fig ?? x.n}</b></div>; })}</div>
      {all.length > SHOW && <SeeAll n={all.length} onClick={(e) => showView(tickAllView(title, all, viewOf, col, fmt), e.currentTarget)} />}
      {note && <p className="tm-under">{note}</p>}
    </section>
  );
}

// ---- Sales: the whole pipeline by stage (573 open deals, the count RevOps checks for past close dates), and each account executive
// against October's quota. Sample until engineering connects HubSpot; New ARR's $1.52M is Company Health's
const PSTAGES = [["Discovery", 212], ["Demo held", 168], ["Proposal", 104], ["Pricing", 52], ["Contract out", 37]].map(([l, n], i) => ({ l, n, v: Math.round(n * (21 + i * 2.2)) * 1000 }));
PSTAGES.forEach((x) => (x.f = `${x.n} open deals are at ${x.l}, worth $${(x.v / 1e6).toFixed(2)}M, about $${Math.round(x.v / x.n / 1000)}K each. Sample until HubSpot is connected.`));
export const ST_TITLE = `Pipeline by stage · ${k$(PSTAGES.reduce((a, x) => a + x.v, 0))} open`; // its ticks are the money beside them, as By channel's are (Seth, Dec 24)
function stageView(r) {
  // the named late-stage deals (the list above on the page) sit in their own stage here, then the rest of the stage's count
  const named = r >= 2 ? DEALS.filter((d) => d.stage === r - 2) : [];
  const S = PSTAGES[r], aes = staff("Sales", "Account executive · New Business"), amts = splitTo(S.v - named.reduce((a, d) => a + d.arr * 1000, 0), S.n - named.length, r * 19);
  const rows = [...named.map((d) => [d.n, `${d.agents} agents · last touch ${d.touch.toLowerCase()}`, "Sam", `Closes ${d.close}`, `$${d.arr}K`, !!d.threats[0], null, null, dealView(d)]), ...amts.map((a, i) => [broker(i * 9 + r * 70 + 600), `${8 + Math.round(rnd(i + r * 7) * 60)} agents · last touch ${1 + Math.round(rnd(i + 3 + r) * 20)} days ago`, pickOf(aes, i + r * 3), `Closes ${r >= 3 ? "Nov" : "Dec"} ${1 + Math.round(rnd(i + r * 5) * 27)}`, k$(a), false])].sort((a, b) => parseInt(b[4].replace(/\D/g, "")) * (b[4].includes("M") ? 1000 : 1) - parseInt(a[4].replace(/\D/g, "")) * (a[4].includes("M") ? 1000 : 1));
  return { id: `stage-${r}`, t: `Pipeline · ${S.l}`, kind: "Sales · pipeline",
    ctx: { title: ST_TITLE, cols: PSTAGES.map((x) => ({ parts: [[x.v, C.navyFill]], lab: x.l, tip: { eyebrow: x.l, title: k$(x.v), rows: [{ k: "Deals", v: String(x.n) }] } })), fmt: ax$, keys: [["Worth", C.navyFill]], sel: r, go: stageView },
    read: `${S.n} deals worth ${k$(S.v)} are at ${S.l}.${r === 4 ? " These are the closest to signing." : ""}`,
    stats: [["Deals", String(S.n)], ["Worth", k$(S.v)], ["Average", k$(S.v / S.n)]],
    list: { title: `Every deal at ${S.l} · ${S.n}`, cols: [], rows }, note: "Sample deals until engineering connects HubSpot." };
}
const REPS = staff("Sales", "Account executive · New Business").map((n, i) => { const q = 120, got = Math.round(q * (0.35 + 0.95 * rnd(i + 11))); return { l: n, n: got, q, fig: `$${got}K of $${q}K` }; }).sort((a, b) => b.n - a.n);
REPS.forEach((x, i) => (x.f = `${x.l} has closed $${x.n}K of a $${x.q}K October quota, ${Math.round((x.n / x.q) * 100)}%, ${i === 0 ? "the most on the team" : `number ${i + 1} of ${REPS.length} account executives`}. Sample until HubSpot and the comp plan are connected.`));
function repView(r) {
  const R = REPS[r], deals = Array.from({ length: 4 + Math.round(rnd(r + 5) * 6) }, (_, i) => [broker(i * 11 + r * 31 + 800), `Closed ${qlab(Math.round(rnd(i + r) * 27))}`, R.l, "Closed won", k$(8000 + Math.round(rnd(i + r * 3) * 30) * 1000), false]);
  return { id: `rep-${r}`, t: R.l, kind: "Sales · October quota",
    ctx: { title: `Account executives · October against $120K quota`, cols: REPS.map((x) => ({ parts: [[x.n, x.n >= x.q ? C.teal : C.navyFill]], lab: x.l.split(" ")[0], tip: { eyebrow: x.l, title: `$${x.n}K closed`, rows: [{ k: "Quota", v: `$${x.q}K` }, { k: "Attainment", v: `${Math.round((x.n / x.q) * 100)}%` }] } })), keys: [["Closed in October", C.navyFill], ["At or over quota", C.teal]], sel: r, go: repView },
    read: `${R.l} has closed $${R.n}K of a $${R.q}K October quota, ${Math.round((R.n / R.q) * 100)}%.`,
    stats: [["Closed", `$${R.n}K`], ["Quota", `$${R.q}K`], ["Attainment", `${Math.round((R.n / R.q) * 100)}%`]],
    list: { title: `Closed in October · ${deals.length}`, cols: [], rows: deals }, note: "Sample reps, quotas and deals until engineering connects HubSpot and the comp plan." };
}

// ---- Onboarding: who has whom. Every specialist's customers in onboarding, so a pile-up on one person shows before a customer waits
const SPECS = (() => { const who = staff("Onboarding", "Onboarding specialist"), w = who.map((_, i) => 0.6 + rnd(i + 21)), t = w.reduce((a, b) => a + b, 0), total = STEPS.reduce((a, x) => a + x.n, 0);
  const n = w.map((x) => Math.round((x / t) * total)); n[0] += total - n.reduce((a, b) => a + b, 0); const avg = Math.round(total / who.length);
  return who.map((l, i) => ({ l, n: n[i], f: `${l} has ${n[i]} customers in onboarding; the team averages ${avg}. Sample until onboarding’s records are connected.` })).sort((a, b) => b.n - a.n); })();
function specView(r) {
  const S = SPECS[r], rows = Array.from({ length: S.n }, (_, i) => { const st = STEPS[Math.floor(rnd(i + r * 13) * STEPS.length)], d = Math.max(1, Math.round(st.days * (0.3 + 1.6 * rnd(i * 3 + r)))); return [broker(i * 13 + r * 50 + 900), `${6 + Math.round(rnd(i + r) * 60)} agents`, S.l, st.l, `${d} day${d === 1 ? "" : "s"} here`, d > st.days * 1.5]; });
  return { id: `spec-${r}`, t: S.l, kind: "Onboarding · who has whom",
    ctx: { title: `Customers per specialist · ${SPECS.reduce((a, x) => a + x.n, 0)}`, cols: SPECS.map((x) => ({ parts: [[x.n, C.purple]], lab: x.l.split(" ")[0], tip: { eyebrow: x.l, title: `${x.n} customers`, rows: [] } })), keys: [["Customers onboarding", C.purple]], sel: r, go: specView },
    read: `${S.l} has ${S.n} customers in onboarding, ${rows.filter((x) => x[5]).length} of them stuck past the usual time for their step.`,
    stats: [["Customers", String(S.n)], ["Stuck", String(rows.filter((x) => x[5]).length)], ["Team average", String(Math.round(SPECS.reduce((a, x) => a + x.n, 0) / SPECS.length))]],
    list: { title: `${S.l.split(" ")[0]}’s customers · ${S.n}`, cols: [], rows }, note: "Sample customers until engineering connects onboarding’s records." };
}

// ---- Customer Value: the renewals at risk this quarter, biggest first, and who has each
function riskView() {
  const csm = staff("Customer Value", "Customer success manager"), rows = [];
  // only renewals still to come: one that's already renewed (or lapsed) isn't a risk any more
  RWEEKS.forEach((W, w) => { for (let j = 0; j < W.risk; j++) { const d = W.named && j === 0 ? 44 : W.from + Math.floor(rnd(w * 40 + j) * (W.to - W.from + 1)); if (d < Q_TODAY) continue;
    rows.push(W.named && j === 0 ? ["Brightline Realty", "Renews Nov 14 · 30 seats, retention plan", "Jordan", "Seats dropping", "$54K", true, "retplan"]
    : [broker(w * 30 + j + 300), `Renews ${qlab(d)}`, pickOf(csm, w * 3 + j), ["Seats dropping", "Usage down", "Champion left", "Price pushback"][(w + j) % 4], k$(9000 + Math.round(rnd(w * 50 + j) * 44) * 1000), true]); } });
  rows.sort((a, b) => parseInt(b[4].replace(/\D/g, "")) - parseInt(a[4].replace(/\D/g, "")));
  return { id: "risk", t: "Renewals at risk", kind: "Customer Value · Q4", ctx: { title: `Q4 renewals · ${RWEEKS.reduce((a, x) => a + x.ok + x.watch + x.risk, 0)} customers`, cols: renCols(), keys: KINDS_REN.map((k) => [k.l, k.col]), sel: null, go: renewalView },
    read: `${rows.length} renewals still to come this quarter are at risk. Brightline is the biggest; the rest are below, with why and who has each.`,
    stats: [["At risk", String(rows.length)], ["ARR at risk", k$(rows.reduce((a, r) => a + parseInt(r[4].replace(/\D/g, "")) * 1000, 0))], ["Renewing in Q4", String(RWEEKS.reduce((a, x) => a + x.ok + x.watch + x.risk, 0))]],
    list: { title: `At risk · ${rows.length}`, cols: [], rows }, note: "Sample accounts until engineering connects the renewal records; Brightline is real to the prototype." };
}
function AtRisk() {
  const v = riskView(), top = v.list.rows.slice(0, 5);
  return (
    <section className="dh-s">
      <h2 className="dh-sec">Renewals at risk · {v.list.rows.length}</h2>
      <ul className="tm-rows">{top.map(([t, sub, owner, why, arr, , fk], i) => <motion.li key={t + i} {...IN(i)} data-ask={t} data-ask-v={arr} data-ask-f={`${t}, ${arr}, is at risk: ${why.toLowerCase()}. ${sub}. ${owner} has it.`} {...mvp(RENEW_MOVE(t, sub, owner, why))}><HRow onClick={(e) => (fk ? showFile(fk, e.currentTarget, { page: true }) : showView(v, e.currentTarget))}>
        <Ini n={owner} size={28} /><span className="tm-rw"><b>{t} · {arr}</b><span>{why} · {sub} · {owner}</span></span></HRow></motion.li>)}</ul>
      <SeeAll n={v.list.rows.length} onClick={(e) => showView(v, e.currentTarget)} />
    </section>
  );
}

export function TeamOwn({ dept }) {
  if (dept === "Sales") return <><TickList title={ST_TITLE} rows={PSTAGES.map((x) => ({ ...x, n: x.v, fig: k$(x.v) }))} col={C.navyFill} fmt={ax$} viewOf={stageView} note="Sample until HubSpot is connected." />
    <Deals /><TickList title={`Account executives · October against quota`} rows={REPS} viewOf={repView} note="Closed won against a $120K October quota each. Sample until HubSpot and the comp plan are connected." /><SalesDeck /><Practice /></>;
  if (dept === "Marketing") return <><Channels /><MkTrend /><Rows title="Milestones" rows={MILES} /></>;
  if (dept === "Onboarding") return <><FirstWeeks /><TickList title={`Customers per specialist · ${SPECS.reduce((a, x) => a + x.n, 0)}`} rows={SPECS} viewOf={specView} note="Sample counts until onboarding’s records are connected." /></>;
  if (dept === "Customer Value") return <><AtRisk /><Renewals /></>;
  if (dept === "RevOps") return <RevOps />;
  if (dept === "Product & Eng") return <Rows title="Other teams are waiting on" rows={SHIP.filter((r) => r.t !== "Two engineers")} />;
  return null;
}

// ================================================================== North Mobile's team page (mteam.jsx) reads the same data and opens the
// same breakdowns: one source, so a change here reaches both
// the late-stage deals as rows, biggest first, each with what's in its way (Deals draws them; so does the phone)
export function dealRows() {
  return [...DEALS].sort((a, b) => b.arr - a.arr).map((d) => ({ view: dealView(d), arr: d.arr, oct: OCT.includes(d), t: `${d.n} · $${d.arr}K`, who: d.threats[0] ? THREATS[d.threats[0].k].by[0] : "sam",
    line: `${STAGES[d.stage]}, closes ${d.close}${d.threats[0] ? ` · ${THREATS[d.threats[0].k].t}` : ""}`, st: d.threats[0] ? "At risk" : "On track", hot: !!d.threats[0],
    ask: `About ${d.n} ($${d.arr}K, ${STAGES[d.stage]}, closes ${d.close}): `,
    f: `${d.n} is $${d.arr}K at ${STAGES[d.stage]}, closing ${d.close}: ${d.agents} agents in ${d.city}, ${d.src.toLowerCase()}. ${d.threats[0] ? `At risk: ${THREATS[d.threats[0].k].say} ${THREATS[d.threats[0].k].by.map((k) => (AGENTS[k] ? AGENTS[k].n : k[0].toUpperCase() + k.slice(1))).join(" and ")} can move it.` : "On track."} Champion: ${d.champ[0]}, ${d.champ[1]}; last touched ${d.touch.toLowerCase()}.`,
    m: d.threats[0] ? (([q, dr]) => [dealBtn(d), dr, THREATS[d.threats[0].k].by[0], `getting ${d.n.split(" ")[0]} unstuck`, q])(DEAL_MOVE[d.threats[0].k](d)) : null }));
}
export { READ, TOOLS, PSTAGES, stageView, REPS, repView, SPECS, specView, STEPS, onboardingView as onbView, CH, channelView, tickAllView, MILES, SHIP, SYSTEMS,
  REQUESTS, ISSUES, healthView, riskView, renCols, RWEEKS, KINDS_REN, renewalView, weekCols, WCH, demoWeekView, CHANGES, SELLERS, rowsView, TeamBars, Q_TODAY };
