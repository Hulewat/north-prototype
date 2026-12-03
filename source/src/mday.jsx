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
import { dayAgenda, NOW_MIN, dayBrief, isDone, useSt, TODAY } from "./meetings.jsx";
import { MeetingPhone } from "./mmeet.jsx";
import { createPortal } from "react-dom";
import { agentJobs } from "./goals.jsx";
import { Bar } from "./work.jsx";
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
// what "13 jobs moving" means: the jobs themselves, in a sheet over the day. Each one opens where it sits to its steps and a way
// to tell its agent what to change (Work's own row, the same Peek). Close with the × top left, a swipe down, or a tap above it
const JOB_LIMIT = 40;
const X = <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={NAVY} strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /></svg>; // the close: a full-size x in the circle
// a job, as the phone shows it: one of our cards. On the paper: their face, what, and North's own tick bar with the %; open, what
// it's for and what it's doing now. Its move ("Tell Marco what to change") sits in the card's foot, as the task card's do
export function JobTile({ j, d, open, onOpen }) {
  const pct = Math.round((j.prog || 0) * 100), A = typeof window !== "undefined" && window.__northAgents, who = AGENTS[j.ag] ? AGENTS[j.ag].n : j.ag;
  const [tell, setTell] = useState(false), [txt, setTxt] = useState(""), [sent, setSent] = useState(false);
  const send = (e) => { e.preventDefault(); const v = txt.trim(); if (!v || !A || !A.steer) return; A.steer(j.id, v); setTxt(""); setTell(false); setSent(true); };
  // our card, as desktop's Work tile: what it is on the paper (from the card's edge, whose it is as a face on the right, every
  // paper the same height), and in the grey foot how far along: the tick bar, its percentage in the far corner
  return (
    <div className={`card mc mjob${open ? " is-open" : ""}`}>
      <div className="surface mc-s">
        <button type="button" className="mjob-r" aria-expanded={open} onClick={onOpen}>
          <b className="mjob-t">{j.t}</b><Face k={j.ag} size={28} />
        </button>
        <AnimatePresence initial={false}>{open && <motion.div key="x" className="mjob-x" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.34, ease: EASE }}>
          <div className="mjob-xi">
            {d && d.what && <p className="mjob-what">{d.what}</p>}
            {d && d.now && <p className="mjob-now"><small>Now</small>{d.now}</p>}
          </div></motion.div>}</AnimatePresence>
      </div>
      <div className="card-foot mc-f mjob-f">
        <button type="button" className="mjob-p" tabIndex={-1} aria-hidden="true" onClick={onOpen}><Bar pct={pct} /></button>
        <AnimatePresence initial={false}>{open && <motion.div key="f" className="mjob-a" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.34, ease: EASE }}>
          <div className="mjob-ai">{sent ? <span className="mjob-sent">{who} has your note</span>
            : tell ? <form className="mmt-add" onSubmit={send}><input autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={`Tell ${who} what to change…`} aria-label={`Tell ${who} what to change`} data-kb enterKeyHint="send" />{txt.trim() && <button type="submit">Send</button>}</form>
            : <button type="button" className="nmc-btn mjob-tell" onClick={() => setTell(true)}>Tell {who} what to change</button>}</div></motion.div>}</AnimatePresence>
      </div>
    </div>);
}
function JobsSheet({ onClose, onWork }) {
  useTick(true); const dc = useDragControls(), [open, setOpen] = useState(null); // swipe it down by its handle or title; the list scrolls
  useEffect(() => { const k = (ev) => ev.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const jobs = agentJobs(JOB_LIMIT), host = typeof document !== "undefined" && document.querySelector(".mx");
  const sheet = (<>
    <motion.i className="msheet-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }} onClick={onClose} />
    <motion.div className="msheet" role="dialog" aria-label={`${jobs.length} jobs moving`} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }} transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
      drag="y" dragControls={dc} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) onClose(); }}>
      <div className="msheet-top" onPointerDown={(e) => { if (!e.target.closest("button")) dc.start(e); }}><i className="msheet-grab" aria-hidden="true" />
        <div className="msheet-h"><button type="button" className="msheet-x" aria-label="Close" onClick={onClose}>{X}</button><b>{jobs.length} jobs moving</b><span /></div></div>
      <div className="msheet-l mjobs" data-scroll>
        {jobs.map(({ j, d }) => <motion.div key={j.id} layout="position" transition={{ duration: 0.3, ease: EASE }}><JobTile j={j} d={d} open={open === j.id} onOpen={() => setOpen(open === j.id ? null : j.id)} /></motion.div>)}
        <button type="button" className="mmt-link mjobs-more" onClick={onWork}>See them in Work<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg></button>
      </div>
    </motion.div></>);
  return host ? createPortal(sheet, host) : sheet;
}
// ---- the week across the top of the calendar (a phone calendar's own strip): Sunday to Saturday, today a navy square, the day
// you're looking at a soft one; the arrows move a week. Any day, not just today and tomorrow
const WD = ["S", "M", "T", "W", "T", "F", "S"], MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const atOff = (o) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + o);
function WeekStrip({ sel, setSel }) {
  // swipe the week sideways for the next or the last; Today brings you back when you've gone
  const d0 = atOff(sel), start = sel - d0.getDay(), days = Array.from({ length: 7 }, (_, i) => start + i), mid = atOff(start + 3), away = start !== -TODAY.getDay();
  return (
    <div className="mday-wk">
      <div className="mday-wk-h"><span>{MON[mid.getMonth()]}{mid.getFullYear() !== TODAY.getFullYear() ? ` ${mid.getFullYear()}` : ""}</span>
        <AnimatePresence initial={false}>{(away || sel !== 0) && <motion.button key="t" type="button" className="mday-wk-today" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setSel(0)}>Today</motion.button>}</AnimatePresence></div>
      <motion.div className="mday-wk-sw" drag="x" dragDirectionLock dragSnapToOrigin dragElastic={0.25} dragConstraints={{ left: 0, right: 0 }} style={{ touchAction: "pan-y" }}
        onDragEnd={(_, i) => { if (i.offset.x < -50 || i.velocity.x < -400) setSel(sel + 7); else if (i.offset.x > 50 || i.velocity.x > 400) setSel(sel - 7); }}>
        <AnimatePresence mode="popLayout" initial={false}><motion.div key={start} className="mday-wk-r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {days.map((o, i) => { const d = atOff(o);
            return <button key={o} type="button" aria-pressed={o === sel} aria-label={`${MON[d.getMonth()]} ${d.getDate()}`} className={`${o === 0 ? "is-today" : ""}${o === sel ? " is-sel" : ""}`} onClick={() => setSel(o)}>
              <small>{WD[i]}</small><b>{d.getDate()}</b></button>; })}</motion.div></AnimatePresence>
      </motion.div>
    </div>);
}

export function MDay({ onMenu, onBack, onAsk, onPage, onDraft }) {
  const who = useWho(), name = NAME[who] || "there";
  useTick(true);
  const [dec, setDec] = useState(null), [meet, setMeet] = useState(null), [jobsOn, setJobsOn] = useState(false), [day, setDay] = useState(0);
  const shown = dayAgenda(day), dl = atOff(day);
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
    <div className={`mhm mwk mday${jobsOn ? " is-under" : ""}`}>
      <div className="mhm-s mwk-s" ref={scroller}>
        <header className="mwk-head mdash-head mday-head" ref={headRef}>
          <AnimatePresence mode="popLayout" initial={false}><motion.h1 key={line} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.16 } }} transition={{ type: "spring", visualDuration: 0.36, bounce: 0.1 }}>{/* "Your Day:" on its own line, the counts under it */}{line.includes(": ") ? <><span className="mday-t1">{line.split(": ")[0]}:</span><span className="mday-t2">{line.split(": ").slice(1).join(": ")}</span></> : line}</motion.h1></AnimatePresence>
        </header>
        <section className="mhm-sec">
          
          <Calls onOpen={(m, el) => setDec({ k: m.k, from: measure(el, ".nmc-dcard-s .nmc-pf", ".nmc-dcard-s b") })} />
        </section>
        {jobs.length > 0 && <motion.button type="button" className="mday-moving" {...RISE(n++)} aria-haspopup="dialog" onClick={() => setJobsOn(true)}>
          <span className="mday-faces">{faces.map((k) => <Face key={k} k={k} size={24} />)}</span>
          <span><b>{jobs.length} job{jobs.length > 1 ? "s" : ""} moving</b><small>{faces.map((k) => (AGENTS[k] ? AGENTS[k].n : k)).join(", ")} and the team · nothing stuck</small></span>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg>
        </motion.button>}
        {/* the day as a calendar: the week across the top (any day, any week), then that day's hours */}
        <section className="mhm-sec mwk-sec mday-calsec">
          <header className="mhm-h"><h3>Meetings</h3><p>{day === 0 ? "Today" : day === 1 ? "Tomorrow" : day === -1 ? "Yesterday" : shown.label.split(",")[0]}</p></header>
          <WeekStrip sel={day} setSel={setDay} />
          <AnimatePresence mode="wait" initial={false}><motion.div key={day} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
            <MCal d={shown} onOpen={(e) => setMeet(e)} /></motion.div></AnimatePresence>
        </section>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top mwk-top"><div className="mwk-bar"><MenuBtn onClick={onMenu} onBack={onBack} />
        <span className="mwk-ttw"><AnimatePresence initial={false}>{small && <motion.b key="t" className="mwk-tt" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.26, ease: EASE }}>Your Day</motion.b>}</AnimatePresence></span><span /></div></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{meet && <MeetingPhone key="mt" m={meet.m} onBack={() => setMeet(null)} onDraft={onDraft} onAsk={(q) => { setMeet(null); onAsk(q); }} />}</AnimatePresence>
      <AnimatePresence>{jobsOn && <JobsSheet key="js" onClose={() => setJobsOn(false)} onWork={() => { setJobsOn(false); onPage("work"); }} />}</AnimatePresence>
      <AnimatePresence>{dec && <DecisionPage key="dec" k={dec.k} from={dec.from} onClose={() => setDec(null)} onAsk={(q) => { setDec(null); onAsk(q); }} />}</AnimatePresence>
    </div>);
}
