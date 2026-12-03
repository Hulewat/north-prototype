// ---- North Mobile · Your Day (desktop's Your Day, was Meetings, laid out for a thumb). What the day asks of you, in the order
// you'd take it: the greeting and the date, the calls waiting on you (Home's decision deck and its page), what's moving (one
// line, into Work), then today's meetings and tomorrow's, each opening in place to its agenda. North's circle sits at the foot.
// Built on Work's page: the big title hands itself to the top bar as it scrolls under it
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useDragControls } from "motion/react";
import { useWho } from "./seat.js";
import { Calls, DecisionPage, MenuBtn, BackBtn, useCallsLeft } from "./mchat.jsx";
import { measure } from "./mmotion.js";
import { NorthAsk } from "./mhome.jsx";
import { Face } from "./work.jsx";
import { dayAgenda, NOW_MIN, dayBrief, isDone, useSt, Seg2, MeetingRecap } from "./meetings.jsx";
import { Bar } from "./work.jsx";
import { LetterLight } from "./goals.jsx";
import { useTick } from "./goals.jsx";
import { AGENTS } from "./agents.jsx";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1];
const RISE = (i = 0) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE, delay: Math.min(i, 14) * 0.03 + 0.04 } } });
const NAME = { seth: "Beyonce", jordan: "Jordan", sam: "Sam" };
const until = (m) => { const d = m - NOW_MIN, h = Math.floor(d / 60), mm = d % 60; return d <= 0 ? "now" : h ? `in ${h}h${mm ? ` ${mm}m` : ""}` : `in ${mm}m`; };

// ---- the day as a calendar (desktop's Day view, on a thumb): the hours down the side, each meeting a block as long as it runs,
// in its kind's colour, with your task in it. Only the hours with meetings in them (and one either side), so a light day is
// short and nothing is a list. Tap a meeting: it opens on its own page
const HPX = 88; // an hour: a half-hour meeting holds its name and its time on two lines
const clock = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`; };
const hourL = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`;
function MCal({ d, onOpen }) {
  useSt();
  if (!d.items.length) return <p className="mwk-none">No meetings. A clear day.</p>;
  const h0 = Math.max(0, Math.floor(Math.min(...d.items.map((e) => e.start)) / 60) - 1), h1 = Math.min(24, Math.ceil(Math.max(...d.items.map((e) => e.start + e.dur)) / 60) + 1);
  const grid = `repeating-linear-gradient(to bottom, transparent 0 ${HPX - 0.5}px, var(--line) ${HPX - 0.5}px ${HPX}px), repeating-linear-gradient(to bottom, transparent 0 ${HPX / 2 - 0.5}px, rgba(9,53,85,.035) ${HPX / 2 - 0.5}px ${HPX / 2}px)`;
  return (
    <div className="mday-cal" style={{ height: (h1 - h0) * HPX }}>
      <div className="mday-cal-t" aria-hidden="true">{Array.from({ length: h1 - h0 }, (_, i) => i ? <span key={i} style={{ top: i * HPX }}>{hourL(h0 + i)}</span> : null)}</div>
      <div className="mday-cal-c" style={{ backgroundImage: grid, backgroundPositionY: "-0.5px" }}>
        {d.items.map((e, i) => { const open = e.mine.filter((t) => !isDone(t)), h = (e.dur / 60) * HPX - 4;
          return <motion.button key={e.k} type="button" className={`mg-ev mday-ev${e.past ? " is-past" : ""}${open.length ? " has-task" : ""}`} style={{ top: ((e.start - h0 * 60) / 60) * HPX + 2, height: h, "--c": e.col }}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: 0.06 + i * 0.04 }} onClick={(ev) => onOpen(e, ev.currentTarget)}>
            <span className="mg-ev-h"><b>{e.t}</b><span>{clock(e.start)}–{clock(e.start + e.dur)}</span></span>
            {open.length > 0 && <span className="mg-ev-task"><em>{open.length > 1 ? `${open.length} tasks needed` : open[0].t}</em></span>}
          </motion.button>; })}
      </div>
    </div>);
}
// a meeting, opened: its own page, coming in from the right like any page you go into, Back where the menu sits
function MeetingPage({ e, onClose }) {
  useEffect(() => { const k = (ev) => ev.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  return (
    <motion.div className="mday-mt" role="dialog" aria-label={e.t} initial={{ x: "100%" }} animate={{ x: 0, transition: { duration: 0.34, ease: [0.32, 0.72, 0, 1] } }} exit={{ x: "100%", transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }}>
      <i className="nmc-full-top" aria-hidden="true" />
      <BackBtn className="ndp-back" onClick={onClose} />
      <div className="mday-mt-s scroll" data-scroll><MeetingRecap m={e.m} /></div>
    </motion.div>);
}
// what "13 jobs moving" means: the jobs themselves, in a sheet over the day (who, what, where it's at). Work is one tap on
const JOB_LIMIT = 40;
function JobsSheet({ jobs, onClose, onWork }) {
  useTick(true); const dc = useDragControls(); // swipe it down by its handle or heading; the list itself scrolls
  useEffect(() => { const k = (ev) => ev.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  return (<>
    <motion.i className="nmc-sheet-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} onClick={onClose} />
    <motion.div className="nmc-sheet mday-js" role="dialog" aria-label={`${jobs.length} jobs moving`} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] } }} transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}
      drag="y" dragControls={dc} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) onClose(); }}>
      <div className="nmc-sheet-s mday-js-s">
      <div className="mday-js-top" onPointerDown={(e) => dc.start(e)}><i className="mday-js-grab" aria-hidden="true" />
      <div className="nmc-sheet-h mday-js-h"><b>{jobs.length} jobs moving</b><button type="button" className="nmc-quiet mday-js-x" onClick={onClose}>Done</button></div></div>
      <ul className="mday-js-l" data-scroll>{jobs.slice(0, JOB_LIMIT).map((j, i) => { const now = (j.think || [])[(j.think || []).length - 1] || "", pct = Math.round((j.prog || 0) * 100);
        return <motion.li key={j.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay: 0.08 + Math.min(i, 10) * 0.03 }}>
          <Face k={j.ag} size={32} />
          <span className="mday-js-t"><b>{j.t}</b>{now && <small><LetterLight text={now} /></small>}
            <span className="mday-js-m"><Bar pct={pct} /><i aria-hidden="true">·</i><span>{AGENTS[j.ag] ? AGENTS[j.ag].n : j.ag}</span></span></span>
        </motion.li>; })}</ul>
      </div>
      <div className="nmc-sheet-f mday-js-f"><button type="button" className="nmc-quiet" onClick={onWork}>See them in Work</button></div>
    </motion.div></>);
}

export function MDay({ onMenu, onBack, onAsk, onPage }) {
  const who = useWho(), name = NAME[who] || "there";
  useTick(true);
  const [dec, setDec] = useState(null), [meet, setMeet] = useState(null), [jobsOn, setJobsOn] = useState(false), [day, setDay] = useState(0);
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
        {jobs.length > 0 && <motion.button type="button" className="mday-moving" {...RISE(n++)} aria-haspopup="dialog" onClick={() => setJobsOn(true)}>
          <span className="mday-faces">{faces.map((k) => <Face key={k} k={k} size={24} />)}</span>
          <span><b>{jobs.length} job{jobs.length > 1 ? "s" : ""} moving</b><small>{faces.map((k) => (AGENTS[k] ? AGENTS[k].n : k)).join(", ")} and the team · nothing stuck</small></span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg>
        </motion.button>}
        {/* the day as desktop's calendar: Today or Tomorrow (the day you're looking at under its name), then its hours */}
        <section className="mhm-sec mwk-sec mday-calsec">
          <header className="mhm-h mday-calh"><h3>Meetings</h3><Seg2 v={day} set={setDay} opts={[[0, "Today"], [1, "Tomorrow"]]} label="Day" /></header>
          <AnimatePresence mode="wait" initial={false}><motion.div key={day} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
            <MCal d={day ? tomorrow : today} onOpen={(e) => setMeet(e)} /></motion.div></AnimatePresence>
        </section>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top mwk-top"><div className="mwk-bar"><MenuBtn onClick={onMenu} onBack={onBack} />
        <span className="mwk-ttw"><AnimatePresence initial={false}>{small && <motion.b key="t" className="mwk-tt" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.26, ease: EASE }}>Your Day</motion.b>}</AnimatePresence></span><span /></div></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{meet && <MeetingPage key="mt" e={meet} onClose={() => setMeet(null)} />}</AnimatePresence>
      <AnimatePresence>{jobsOn && <JobsSheet key="js" jobs={jobs} onClose={() => setJobsOn(false)} onWork={() => { setJobsOn(false); onPage("work"); }} />}</AnimatePresence>
      <AnimatePresence>{dec && <DecisionPage key="dec" k={dec.k} from={dec.from} onClose={() => setDec(null)} onAsk={(q) => { setDec(null); onAsk(q); }} />}</AnimatePresence>
    </div>);
}
