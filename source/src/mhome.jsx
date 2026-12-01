// North Mobile · Home — from Seth's Home v2 frame (pcIzcCZq3M7d94DmGATwaL 258:1218, "charts re-cut for phone"), rebuilt in the
// current card build (grey shell, paper surface rounding over the footer). Same content and numbers as desktop Home:
// what needs you (the decisions stack), ARR movement, the four key numbers, your Q4 goals. The North button asks.
import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calls, Full, ArrBars, DECISIONS, MenuBtn } from "./mchat.jsx";
import { ANSWERS } from "./chat.jsx";
import { GOAL_TILES, GOAL_IDS } from "./goals.jsx";
import { NorthLogo } from "./marks.jsx";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1];
// desktop Home's key metrics (App.jsx METRICS), word for word
const KEYS = [
  { id: "felix", l: "Felix ARR", v: "$12.99M", foot: "pace $12.99M of $13.06M", pct: "100%", q: "How is Felix ARR doing?" },
  { id: "total", l: "Total ARR", v: "$35.75M", foot: "of $40.03M plan", pct: "89%", q: "Where does ARR land this year?" },
  { id: "nrr", l: "NRR", v: "99.9%", foot: "target 100.0%", pct: "100%", q: "Why did NRR dip for small accounts?" },
  { id: "netnew", l: "Net new ARR", v: "$1.60M", foot: "pace $1.78M of $1.87M", pct: "86%", q: "Can we still get to $40M?" },
];
const GOAL_Q = { "goal-arr": "Can we still get to $40M?", "goal-felix": "How is Portal going?", "goal-exp": "How is the expansion win rate?", "goal-ttv": "Why is time to value over 15 days?" };

// a goal (Figma Goal tile · phone 178:960): its label, where it is, the bar with the quarter marks and today's pace dot, the foot
function Goal({ g, onAsk, i }) {
  const f = Math.min(1, Math.max(0.02, g.f || 0));
  return (
    <motion.button type="button" className="mhm-goal" onClick={() => onAsk(GOAL_Q[g.id] || `How is ${g.label} going?`)}
      initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-20px" }} transition={{ duration: 0.4, ease: EASE, delay: i * 0.04 }}>
      <span className="mhm-goal-s">
        <span className="mhm-goal-l">{g.label}</span>
        <b>{g.value}</b>
        <span className="mhm-bar"><i className="mhm-fill" style={{ width: `${f * 100}%`, background: g.barFill || NAVY }} />
          {[0.25, 0.5, 0.75].map((q) => <i key={q} className="mhm-q" style={{ left: `${q * 100}%` }} />)}
          {g.mark != null && <i className="mhm-pace" style={{ left: `${g.mark * 100}%` }} />}</span>
      </span>
      <span className="mhm-goal-f"><span>{g.foot}</span><em style={{ color: g.pctColor || NAVY }}>{g.pct}</em></span>
    </motion.button>);
}

export function MHome({ onAsk, onDecision, onMenu, onNorth }) {
  const [full, setFull] = useState(null), cardRef = useRef(null);
  const arr = ANSWERS.arr.card, onPace = GOAL_IDS.filter((id) => !/Behind|Over/.test(GOAL_TILES[id].pct)).length;
  const open = () => { const el = cardRef.current, o = el && el.closest(".mx"); if (!el || !o) return setFull({}); const r = el.getBoundingClientRect(), b = o.getBoundingClientRect();
    setFull({ rect: { t: r.top - b.top, l: r.left - b.left, w: r.width, h: r.height, W: b.width, H: b.height } }); };
  const n = DECISIONS().length;
  return (
    <div className="mhm">
      <div className="mhm-s">
        <section className="mhm-sec">
          <header className="mhm-h"><h3>{n} things need you</h3></header>
          <Calls onOpen={(m) => onDecision(m.k)} />
        </section>
        <div className="nmc-card mhm-arr" ref={cardRef}>
          <div className="nmc-surf">
            <div className="nmc-head"><h4>ARR movement</h4><span className="nmc-hi"><button type="button" aria-label="Open full screen" onClick={open}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" /></svg></button></span></div>
            <ArrBars c={arr} onAsk={onAsk} />
          </div>
          <div className="nmc-foot mhm-arr-f"><button type="button" className="nmc-link" onClick={open}>View as table</button><span>+$10.75M since January · $4.28M left to plan</span></div>
        </div>
        <section className="mhm-sec">
          <div className="mhm-keys">{KEYS.map((k, i) => (
            <motion.button type="button" key={k.id} className="mhm-key" onClick={() => onAsk(k.q)} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.36, ease: EASE, delay: i * 0.04 }}>
              <span className="mhm-key-s"><span>{k.l}</span><b>{k.v}</b></span>
              <span className="mhm-key-f"><span>{k.foot}</span><em>{k.pct}</em></span>
            </motion.button>))}</div>
        </section>
        <section className="mhm-sec">
          <header className="mhm-h"><h3>Your Q4 goals</h3><p>Day 28 of 92 · {onPace} of {GOAL_IDS.length} on pace</p></header>
          <div className="mhm-goals">{GOAL_IDS.map((id, i) => <Goal key={id} g={GOAL_TILES[id]} onAsk={onAsk} i={i} />)}</div>
        </section>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} /><span /><span /></header>
      <motion.button type="button" className="mhm-north" aria-label="Ask North" onClick={onNorth} whileTap={{ scale: 0.94 }}
        initial={{ opacity: 0, y: 16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.2, delay: 0.2 }}><NorthLogo size={30} /></motion.button>
      <AnimatePresence>{full && <Full key="full" k="arr" c={arr} rect={full.rect} onAsk={(q) => { setFull(null); onAsk(q); }} onClose={() => setFull(null)} />}</AnimatePresence>
    </div>);
}
