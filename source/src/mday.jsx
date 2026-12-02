// ---- North Mobile · Your Day (desktop's Your Day, was Meetings, laid out for a thumb). What the day asks of you, in the order
// you'd take it: the greeting and the date, the calls waiting on you (Home's decision deck and its page), what's moving (one
// line, into Work), then today's meetings and tomorrow's, each opening in place to its agenda. North's circle sits at the foot.
// Built on Work's page: the big title hands itself to the top bar as it scrolls under it
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useWho } from "./seat.js";
import { Calls, DecisionPage, MenuBtn, useCallsLeft } from "./mchat.jsx";
import { measure } from "./mmotion.js";
import { NorthAsk } from "./mhome.jsx";
import { Face } from "./work.jsx";
import { dayAgenda, NOW_MIN, dayBrief, TaskCard, isDone, useSt } from "./meetings.jsx";
import { useTick } from "./goals.jsx";
import { AGENTS } from "./agents.jsx";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1];
const RISE = (i = 0) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE, delay: Math.min(i, 14) * 0.03 + 0.04 } } });
const NAME = { seth: "Beyonce", jordan: "Jordan", sam: "Sam" };
const until = (m) => { const d = m - NOW_MIN, h = Math.floor(d / 60), mm = d % 60; return d <= 0 ? "now" : h ? `in ${h}h${mm ? ` ${mm}m` : ""}` : `in ${mm}m`; };

// a meeting: when, what, its kind's colour as a dot; done ones go quiet, the next one says how soon. Tap: its agenda, in place
function Meeting({ e, i, next, open, onOpen }) {
  useSt(); const left = e.mine.filter((t) => !isDone(t)).length;
  return (
    <motion.li className="mwk-r mday-r" {...RISE(i)}>
      <button type="button" className={`mwk-rr mday-rr${e.past ? " is-past" : ""}`} aria-expanded={open} onClick={onOpen}>
        <span className="mday-at"><b>{e.at.replace(/ (AM|PM)$/, "")}</b><small>{e.at.slice(-2)} · {e.dur}m</small></span>
        <span className="mwk-t"><b><i className="mday-dot" style={{ background: e.col }} aria-hidden="true" />{e.t}</b>
          <small className={next ? "is-next" : ""}>{e.past ? "Done" : next ? `Next · ${until(e.start)}` : e.type}{left ? ` · ${left} task${left > 1 ? "s" : ""} for you` : e.agenda.length ? ` · ${e.agenda.length} on the agenda` : ""}</small></span>
      </button>
      <AnimatePresence initial={false}>{open && (e.agenda.length > 0 || e.mine.length > 0) && <motion.div key="a" className="mwk-x" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.34, ease: EASE }}>
        {e.mine.length > 0 && <div className="mg-yours mday-yours">{e.mine.map((t, j) => <TaskCard key={t.k} t={t} w={e.wk} i={j} />)}</div>}
        <ul className="mday-ag">{e.agenda.map(([t, who, line], j) => <motion.li key={t} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay: 0.06 + j * 0.04 }}>
          <Face k={who} size={22} /><span><b>{t}</b><small>{line}</small></span></motion.li>)}</ul></motion.div>}</AnimatePresence>
    </motion.li>);
}

export function MDay({ onMenu, onAsk, onPage }) {
  const who = useWho(), name = NAME[who] || "there";
  useTick(true);
  const [dec, setDec] = useState(null), [openM, setOpenM] = useState(null);
  const scroller = useRef(null), headRef = useRef(null), [small, setSmall] = useState(false);
  useEffect(() => { const sc = scroller.current; if (!sc) return; const on = () => { const h = headRef.current; if (h) setSmall(sc.scrollTop > h.offsetTop + h.offsetHeight * 0.5 - 60); };
    on(); sc.addEventListener("scroll", on, { passive: true }); return () => sc.removeEventListener("scroll", on); }, []);
  const today = dayAgenda(0), tomorrow = dayAgenda(1), next = today.items.find((e) => !e.past);
  // what's moving: the agents' running jobs (the same count Work and the chat give)
  const A = (typeof window !== "undefined" && window.__northAgents) || {}, jobs = (A.jobs ? A.jobs() : []).filter((j) => j.st === "run" && !j.arch && !j.scale), faces = [...new Set(jobs.map((j) => j.ag))].slice(0, 3);
  const hour = Math.floor(NOW_MIN / 60), part = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  let n = 0;
  const line = dayBrief(useCallsLeft()); // desktop's title: what needs you, and when you're free
  return (
    <div className="mhm mwk mday">
      <div className="mhm-s mwk-s" ref={scroller}>
        <header className="mwk-head mdash-head mday-head" ref={headRef}>
          <AnimatePresence mode="popLayout" initial={false}><motion.h1 key={line} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.16 } }} transition={{ type: "spring", visualDuration: 0.36, bounce: 0.1 }}>{line}</motion.h1></AnimatePresence>
        </header>
        <section className="mhm-sec">
          <header className="mhm-h"><h3>Needs you</h3></header>
          <Calls onOpen={(m, el) => setDec({ k: m.k, from: measure(el, ".nmc-dcard-s .nmc-pf", ".nmc-dcard-s b") })} />
        </section>
        {jobs.length > 0 && <motion.button type="button" className="mday-moving" {...RISE(n++)} onClick={() => onPage("work")}>
          <span className="mday-faces">{faces.map((k) => <Face key={k} k={k} size={24} />)}</span>
          <span><b>{jobs.length} job{jobs.length > 1 ? "s" : ""} moving</b><small>{faces.map((k) => (AGENTS[k] ? AGENTS[k].n : k)).join(", ")} and the team · nothing stuck</small></span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg>
        </motion.button>}
        {[["Today", today], ["Tomorrow", tomorrow]].map(([h, d]) => <section key={h} className="mhm-sec mwk-sec">
          <header className="mhm-h"><h3>{h}</h3>{h !== "Today" && <p>{d.label}</p>}</header>
          {d.items.length ? <ul className="mwk-list">{d.items.map((e) => <Meeting key={e.k} e={e} i={n++} next={next && e.k === next.k} open={openM === e.k} onOpen={() => setOpenM((o) => (o === e.k ? null : e.k))} />)}</ul>
            : <p className="mwk-none">No meetings. A clear day.</p>}
        </section>)}
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top mwk-top"><div className="mwk-bar"><MenuBtn onClick={onMenu} />
        <span className="mwk-ttw"><AnimatePresence initial={false}>{small && <motion.b key="t" className="mwk-tt" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.26, ease: EASE }}>Your Day</motion.b>}</AnimatePresence></span><span /></div></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{dec && <DecisionPage key="dec" k={dec.k} from={dec.from} onClose={() => setDec(null)} onAsk={(q) => { setDec(null); onAsk(q); }} />}</AnimatePresence>
    </div>);
}
