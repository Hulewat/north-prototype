// What each team runs on. Every team page has the same bones (the team, an ask scoped to it, its numbers, what's going on, its
// files, its conversations); between the numbers and the rest sits the one thing that team lives by, and that's different per
// team. Sales lives by one deck everyone sells from, kept current, and by practice. Marketing by what's going out. Onboarding by
// each new customer's first week. Customer Value by renewals. RevOps by the data everything runs on. Product & Eng by what
// other teams are waiting on.
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { C } from "./lib.js";
import { showFile, Preview, SlideThumb, FILE_OF } from "./files.jsx";
import { DEALS, STAGES } from "./deals.js";
import { AgentMark, AGENTS } from "./agents.jsx";
import { PHOTOS } from "./photos.js";
import { PEOPLE } from "./team-talk.js";
import { DotSphere, LetterLight, useTick } from "./goals.jsx";

const EASE = [0.22, 1, 0.36, 1];
const IN = (i = 0) => ({ initial: { opacity: 0, y: 8, filter: "blur(4px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.45, ease: EASE, delay: 0.05 + i * 0.04 } } });
const nm = (k) => (PEOPLE[k] ? PEOPLE[k].n : AGENTS[k] ? AGENTS[k].n : k === "sam" ? "Sam" : k);
const Face = ({ k, size = 28 }) => (AGENTS[k] ? <AgentMark id={k} size={size} /> : PHOTOS[k] ? <span className="tm-ph" style={{ width: size, height: size, backgroundImage: `url(${PHOTOS[k]})` }} /> : <span className="tm-ini" style={{ width: size, height: size }}>{(nm(k) || "?")[0]}</span>);
const toast = (msg) => dispatchEvent(new CustomEvent("north:toast", { detail: msg }));
const ask = (text) => dispatchEvent(new CustomEvent("north:compose", { detail: { text, mode: "float" } }));
// a buyer's initials, for people North only knows from the CRM (no photo)
const Ini = ({ n, size = 40 }) => <span className="tm-ini" style={{ width: size, height: size, fontSize: size * 0.36 }}>{n.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>;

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
function SalesDeck() {
  const [told, setTold] = useState(false), [draft, setDraft] = useState(null);
  const msg = "The demo deck is on v14. Two changes: slide 4, teams over 40 agents get an annual term, 20% off with Heather’s OK; slide 5, Brightwater is the customer story now. Please sell from v14 from today.";
  const open = (e, at = 0) => showFile("salesdeck", e.currentTarget, { page: true, at });
  return (
    <section className="dh-s tm-deck">
      <h2 className="dh-sec">The deck</h2>
      <div className="tm-deck-b">
        <motion.button type="button" className="tm-deck-cv" onClick={(e) => open(e)} aria-label="Open the Fello demo deck" {...IN(0)}>
          <span className="tm-deck-pic"><Preview k="salesdeck" /></span>
          <span className="tm-deck-cap"><b>Fello demo deck · v14</b><span>Heather, Tuesday</span></span>
        </motion.button>
        <div className="tm-deck-r">
          <motion.div className="tm-blk" {...IN(1)}>
            <h3>What changed</h3>
            <ul className="tm-chg">{CHANGES.map((c) => <li key={c.i}><button type="button" onClick={(e) => open(e, c.i)}>
              <span className="tm-chg-th"><SlideThumb k="salesdeck" i={c.i} /></span>
              <span className="tm-chg-w"><b>Slide {c.i + 1} · {c.t}</b><span>{c.what}</span></span></button></li>)}</ul>
          </motion.div>
          <motion.div className="tm-blk" {...IN(2)}>
            <h3>Who’s on v14</h3>
            <ul className="tm-who">{SELLERS.map((s) => <li key={s.k}><Face k={s.k} size={28} />
              <span className="tm-who-w"><b>{nm(s.k)}</b><span>{s.run ? <LetterLight text={s.means} /> : s.means}</span></span>
              <em className={!s.seen && !told ? "is-not" : ""}>{s.seen || (told ? "Told just now" : "Not seen yet")}</em></li>)}</ul>
          </motion.div>
          {/* the one move: tell the team. What goes out is shown before it goes */}
          <AnimatePresence initial={false} mode="wait">{draft != null ? <motion.div key="d" className="tm-send" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4, transition: { duration: 0.15 } }} transition={{ duration: 0.35, ease: EASE }}>
              <p className="tm-send-to"><span>To</span><Face k="sam" size={20} /><Face k="caleb" size={20} /><b>Sam and Caleb</b></p>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} aria-label="Message to the team" />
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
  { id: "coast", push: "The security review", care: ["Legal won’t approve the contract without our security documents", "Wants to see the first week before she signs"], lean: [4, 5],
    lines: ["Thanks for making time. Before we go further, our legal team has flagged security. What can you send them?", "And if we sign this month, what does our first week actually look like?", "Okay. What would you need from me to get this done by the 30th?"],
    checks: [[/secur|packet|soc|legal|document/i, "You answered the security question head on", "Lead with the security packet: it’s what’s in the way"], [/week|day|kickoff|onboard|jordan|plan/i, "You walked her through the first week", "Show her the week-one plan: Day 1 kickoff, Day 3 Felix setup"], [/sign|call|date|30|next|trial/i, "You asked for the next step", "Close on a date: the packet to legal, then signature by the 30th"]] },
  { id: "bayview", push: "His CEO hasn’t signed off", care: ["Bought in himself; his CEO isn’t", "Will need a one-pager he can forward"], lean: [1, 4],
    lines: ["I’m sold, honestly. My CEO isn’t. What do I tell her?", "She’ll ask what it costs us at 24 agents. What’s the number?", "Could you join a call with her this week?"],
    checks: [[/brightwater|proof|customer|results|listing/i, "You gave him proof he can repeat", "Give him Brightwater to repeat: 41 agents, live in a week"], [/price|cost|agent|annual|\$|per/i, "You were straight about price", "Say the price plainly: per agent, billed annually"], [/call|ceo|meet|thursday|friday|time|yes/i, "You got the CEO call", "Ask for 20 minutes with the CEO this week"]] },
  { id: "oakline", push: "Procurement, at 64 agents", care: ["The biggest deal on the board", "Needs a vendor packet before anything signs"], lean: [3, 5],
    lines: ["We’re 64 agents. What does that do to your pricing?", "Procurement will want a vendor packet. How fast can you turn that around?", "If we start with one office, does the price hold?"],
    checks: [[/annual|20%|discount|term|over 40|heather/i, "You used the big-team pricing", "Over 40 agents: offer the annual term, 20% off with Heather’s OK"], [/packet|vendor|procure|fia|days|today|tomorrow/i, "You committed to the vendor packet", "Promise the vendor packet with a day on it"], [/trial|office|ten listings|start|pilot/i, "You found a way to start small", "Offer the two-week trial on ten listings"]] },
].map((b) => ({ ...b, ...DEALS.find((d) => d.id === b.id) }));
function Practice() {
  return (
    <section className="dh-s tm-play">
      <h2 className="dh-sec">Practice</h2>
      <p className="tm-lead">North plays a buyer from your pipeline, on v14 of the deck, and pushes on what’s really in the way of their deal.</p>
      <div className="tm-buy">{BUYERS.map((b, i) => <motion.button key={b.id} type="button" className="tm-buyer" onClick={(e) => showPlay(b, e.currentTarget)} {...IN(i)}>
        <span className="tm-buyer-h"><Ini n={b.champ[0]} /><span><b>{b.champ[0]}</b><span>{b.champ[1]}, {b.n}</span></span></span>
        <span className="tm-buyer-p"><em>Will push on</em>{b.push}</span>
        <span className="tm-buyer-f"><span>{b.agents} agents · ${b.arr}K · {STAGES[b.stage]}</span><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" /></svg></span>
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
        {/* her name is the page's title; here, who she is and where the deal stands */}
        <div className="rp-who"><Ini n={p.champ[0]} size={48} /><span><b>{p.champ[1]}, {p.n}</b><span>{p.agents} agents in {p.city} · ${p.arr}K · {STAGES[p.stage]} · closes {p.close}</span></span></div>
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
        {!done && <form className="rp-in" onSubmit={send}><input ref={inp} value={v} onChange={(e) => setV(e.target.value)} placeholder={`Answer ${first}…`} aria-label={`Answer ${first}`} />
          <button type="submit" className="rp-go" aria-label="Send" disabled={!v.trim() || typing}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 11.5v-9M3 6.5l4-4 4 4" /></svg></button></form>}
      </motion.div>
    </div>
  );
}

// ================================================================== Marketing: what's going out
// the next stretch as a ruler of days (North's tick language); each launch a navy stem on its day. Hover one for what it is and
// whose; click opens it. What's ready but not dated waits at the end of the ruler for its go
const LAUNCH = [
  { d: 4, k: "saastr", t: "SaaStr talk", who: "Lisa" },
  { d: 9, k: "workshop", t: "Brokerage leaders workshop", who: "Lisa" },
  { d: 60, k: "webdeck", t: "Q1 webinar", who: "Paul", sample: true },
];
const DAY0 = new Date(2026, 10, 15), dlab = (d) => { const x = new Date(DAY0); x.setDate(x.getDate() + d); return x.toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
function Launches() {
  const [h, setH] = useState(null), N = 70, W = 1000, H = 150, x0 = 8, x1 = W - 8, X = (d) => x0 + (d / (N - 1)) * (x1 - x0), base = 110;
  const go = (l, e) => showFile(l.k, e.currentTarget, { page: true });
  return (
    <section className="dh-s tm-out">
      <h2 className="dh-sec">Going out<em>{LAUNCH.length}</em></h2>
      <div className="tm-ruler" onPointerLeave={() => setH(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label="Launches by date" role="img">
          {Array.from({ length: N }, (_, d) => { const x = X(d), big = new Date(DAY0.getTime() + d * 864e5).getDate() === 1; return <rect key={d} x={x - 1.5} y={base - (big ? 30 : 18)} width="3" height={big ? 30 : 18} rx="1" fill={big ? C.navy : "#e4e1dd"} />; })}
          {LAUNCH.map((l, i) => <g key={l.k} style={{ opacity: h != null && h !== i ? 0.3 : 1, transition: "opacity .18s" }}>
            <rect x={X(l.d) - 0.75} y={34} width="1.5" height={base - 34} fill={C.navy} /><circle cx={X(l.d)} cy={34} r="5" fill="#fefbf9" stroke={C.navy} strokeWidth="1.6" /></g>)}
          {[0, 16, 47].map((d) => <text key={d} x={X(d)} y={base + 24} fontSize="12" fontWeight="500" fill={C.mute || "#6b6b6b"}>{dlab(d).split(" ")[0]}</text>)}
        </svg>
        {/* each launch is named on its stem; hover it and its date and whose it is come up on North's flag in its place */}
        {LAUNCH.map((l, i) => <button key={l.k} type="button" className={`tm-pin${h === i ? " is-on" : ""}${(X(l.d) / W) > 0.8 || (LAUNCH[i + 1] && LAUNCH[i + 1].d - l.d < 12 && i === 0) ? " is-end" : ""}`} style={{ left: `${(X(l.d) / W) * 100}%`, opacity: h != null && h !== i ? 0.35 : 1 }} onPointerEnter={() => setH(i)} onFocus={() => setH(i)} onClick={(e) => go(l, e)} aria-label={`${dlab(l.d)}: ${l.t}`}>
          <AnimatePresence initial={false} mode="wait">{h === i ? <motion.span key="f" className="tm-flag" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.18, ease: EASE }}>
            {l.t} · {dlab(l.d)}{l.sample ? " (sample)" : ""} · {l.who}<i>Open ›</i></motion.span>
            : <motion.span key="l" className="tm-lab" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }}>{l.t}</motion.span>}</AnimatePresence></button>)}
      </div>
    </section>
  );
}

// ================================================================== Onboarding: each customer's first week
// one row per brokerage: its five days as five wells, filled to where it stands. Hover a day for that day's step
const WEEK = [["Day 1", "Kickoff with their COO and team leads"], ["Day 2", "Connect HubSpot so Felix sees their listings"], ["Day 3", "Felix setup call"], ["Day 4", "First listings built on Portal"], ["Day 5", "First check-in"]];
const ONB = [
  { n: "Brightwater Realty", who: "jordan", at: 2, line: "Signed Oct 22 · 41 agents", k: null },
  { n: "Coastline Brokers", who: "jordan", at: -1, line: "Starts when they sign · plan ready", k: "coastplan" },
];
function FirstWeeks() {
  const [h, setH] = useState(null);
  return (
    <section className="dh-s tm-onb">
      <h2 className="dh-sec">First weeks<em>{ONB.length}</em></h2>
      <ul className="tm-wk">{ONB.map((o, r) => <li key={o.n}>
        <span className="tm-wk-n"><b>{o.n}</b><span>{o.line}</span></span>
        <span className="tm-wk-d" onPointerLeave={() => setH(null)}>{WEEK.map(([d, s], i) => <button key={d} type="button" className={`${i <= o.at ? "is-done" : ""}${i === o.at + 1 && o.at >= 0 ? " is-now" : ""}${h && h[0] === r && h[1] === i ? " is-on" : ""}`}
          onPointerEnter={() => setH([r, i])} onClick={(e) => (o.k ? showFile(o.k, e.currentTarget, { page: true }) : ask(`About ${o.n}’s ${d.toLowerCase()}: `))} aria-label={`${d}: ${s}`}><i /></button>)}</span>
        <span className="tm-wk-s">{h && h[0] === r ? <motion.span key={h[1]} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}><b>{WEEK[h[1]][0]}</b> · {WEEK[h[1]][1]}</motion.span>
          : o.at >= 0 ? <span><b>{WEEK[o.at + 1][0]}</b> · {WEEK[o.at + 1][1]}</span> : <span>Not started</span>}</span>
      </li>)}</ul>
    </section>
  );
}

// ================================================================== rows: Customer Value, RevOps, Product & Eng
// the same row as the rest of the page: face, what it is, where it stands; it opens what it's about
function Rows({ title, rows }) {
  return (
    <section className="dh-s">
      <h2 className="dh-sec">{title}<em>{rows.length}</em></h2>
      <ul className="tm-rows">{rows.map((r, i) => <motion.li key={r.t} {...IN(i)}><button type="button" onClick={(e) => (r.k ? showFile(r.k, e.currentTarget, { page: true }) : ask(r.ask))}>
        <Face k={r.who} size={28} /><span className="tm-rw"><b>{r.t}</b><span>{r.line}</span></span>{r.st && <em className={r.hot ? "is-hot" : ""}>{r.st}</em>}</button></motion.li>)}</ul>
    </section>
  );
}
const RENEW = [
  { t: "Brightline · 30 seats", who: "jordan", line: "An annual term before the Nov 14 renewal. 20% off needs your OK", st: "Nov 14", hot: true, k: "retplan" },
  { t: "The 4 accounts nobody owned", who: "jordan", line: "Jordan’s team has them now", st: "Owned", ask: "About the 4 accounts nobody owned: " },
  { t: "Every renewal call starts with Felix usage", who: "jordan", line: "The play for the rest of Q4, from the retention plan", st: "Q4", k: "retplan" },
];
const SOURCES = [
  { t: "HubSpot", who: "dustin", line: "New-logo work is waiting on the sync Dustin’s building", st: "Waiting", hot: true, ask: "Where is the HubSpot sync? " },
  { t: "Monday sync doc", who: "orin", line: "Orin drafts it from Company Health every Monday", st: "Every Monday", k: "syncdoc" },
  { t: "Board deck · Dec 3", who: "paul", line: "6 of 9 slides drafted. Paul’s on the forecast", st: "Dec 3", k: "boarddeck" },
];
const SHIP = [
  { t: "HubSpot sync", who: "dustin", line: "Sales’ new-logo work can’t move until it lands", st: "Sales waiting", hot: true, ask: "When does the HubSpot sync land? " },
  { t: "Security packet · Coastline Brokers", who: "dustin", line: "Coastline’s legal team won’t sign without it. Dustin’s reviewing", st: "Sales waiting", hot: true, k: "secpack" },
  { t: "Two engineers", who: "heather", line: "In the Q4 hiring plan, for the sync", st: "Hiring", k: "hireplan" },
];

export function TeamOwn({ dept }) {
  if (dept === "Sales") return <><SalesDeck /><Practice /></>;
  if (dept === "Marketing") return <Launches />;
  if (dept === "Onboarding") return <FirstWeeks />;
  if (dept === "Customer Value") return <Rows title="Renewals" rows={RENEW} />;
  if (dept === "RevOps") return <Rows title="What North runs on" rows={SOURCES} />;
  if (dept === "Product & Eng") return <Rows title="Other teams are waiting on" rows={SHIP} />;
  return null;
}
