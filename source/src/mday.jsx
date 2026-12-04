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
import { dayAgenda, NOW_MIN, dayBrief, isDone, useSt, TODAY, Seg2 } from "./meetings.jsx";
import { Av, nameOf, DotSphere, LetterLight } from "./goals.jsx";
import { toast } from "./mchat.jsx";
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

// ---- meetings you add from the phone (the + in the top bar): kept for the session, on the calendar with the rest
const ADDED = []; let addedSubs = [];
const useAdded = () => { const [, f] = useState(0); useEffect(() => { const h = () => f((v) => v + 1); addedSubs.push(h); return () => { addedSubs = addedSubs.filter((x) => x !== h); }; }, []); };
const addedChanged = () => addedSubs.forEach((h) => h());
const KIND_C = "#5b6f86"; // a meeting you made: North's slate until it has a kind
// North does the legwork the moment you add it: checks everyone's calendars, sends the invites, writes the agenda. Until it's
// done the meeting is pencilled in (the tray's grey, what North is doing lit up in it, the working mark at its edge); when the
// invites are out it fills with its colour. Each step is real time on the meeting, so it carries on whichever view you're in
const STEP_MS = 2600;
const workOf = (x) => { if (!x.t0) return null; const ppl = x.who.map((k) => nameOf(k)), n = Math.max(0, Math.floor((Date.now() - x.t0) / STEP_MS));
  const steps = [ppl.length === 0 ? "Checking your calendar" : ppl.length === 1 ? `Checking ${ppl[0]}'s calendar` : ppl.length === 2 ? `Checking ${ppl[0]} and ${ppl[1]}'s calendars` : `Checking ${ppl.length} calendars`,
    ppl.length ? "Sending the invites" : "Holding the time", "Writing the agenda"];
  return n < steps.length ? steps[n] : null; };
const dayOf = (o) => { const a = dayAgenda(o), mine = ADDED.filter((x) => x.off === o).map((x) => ({ k: x.k, t: x.t, col: KIND_C, start: x.start, dur: x.dur, past: o < 0 || (o === 0 && x.start + x.dur <= NOW_MIN), mine: [], added: x, work: workOf(x) }));
  return { ...a, items: [...a.items, ...mine].sort((p, q) => p.start - q.start || q.dur - p.dur) }; };
// ---- "add a meeting with Paul and Jordan, first time we're all free": typed or said into the ask bar on Your Day. North finds the
// first half hour you're all free (weekdays, 9 to 5, from now), pencils it in there and does the rest as for one you add. Anything
// else you ask goes to the chat as always
const PEOPLE = ["paul", "caleb", "heather", "jordan", "lisa", "sam", "dustin"];
const busyAt = (k, o, m) => { let h = 7; for (const c of `${k}:${o}:${Math.floor(m / 30)}`) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 4 === 0; }; // their calendars (sample)
const firstFree = (who, dur) => { for (let o = 0; o < 21; o++) { const d = atOff(o); if (d.getDay() === 0 || d.getDay() === 6) continue; const mine = dayOf(o).items;
  for (let m = Math.max(9 * 60, o === 0 ? Math.ceil((NOW_MIN + 15) / 30) * 30 : 0); m + dur <= 17 * 60; m += 30) {
    if (mine.some((e) => e.start < m + dur && e.start + e.dur > m)) continue;
    let ok = true; for (let x = m; x < m + dur; x += 30) if (who.some((k) => busyAt(k, o, x))) ok = false;
    if (ok) return { off: o, start: m }; } } return null; };
const MEET_ASK = /\b(add|book|set ?up|schedule|put|find|get|grab)\b.*\b(meeting|call|sync|time|1:1|catch ?up)\b|\bmeet(ing)? with\b/i;
const meetAsk = (q) => { const s = typeof q === "string" ? q : q && q.text; if (!s || !MEET_ASK.test(s)) return null; const lo = s.toLowerCase();
  const who = PEOPLE.filter((k) => new RegExp(`\\b${nameOf(k).toLowerCase()}\\b`).test(lo)); if (!who.length) return null;
  const dur = /\b(hour and a half|90)\b/i.test(s) ? 90 : /\b(an?|one|1) ?(hour|hr)\b/i.test(s) ? 60 : /\b45\b/.test(s) ? 45 : 30, at = firstFree(who, dur); if (!at) return null;
  const ab = s.match(/\b(?:about|re|to (?:discuss|go over|talk about))\s+(?:the\s+)?([^,.?!]+?)(?=[,.?!]|\s+(?:with|first|asap|next|this|tomorrow)\b|$)/i), ppl = who.map(nameOf);
  const rec = { k: `new-${Date.now()}`, t: ab ? ab[1][0].toUpperCase() + ab[1].slice(1) : `With ${ppl.length > 1 ? `${ppl.slice(0, -1).join(", ")} and ${ppl[ppl.length - 1]}` : ppl[0]}`, ...at, dur, who, t0: Date.now() + 700 };
  ADDED.push(rec); addedChanged(); return rec; };
// meetings that overlap sit side by side, each in its own lane, never drawn over each other (a double-booked hour reads as two)
const lanes = (items) => { const out = items.map((e) => ({ e, lane: 0, of: 1 })); let group = [], end = -1;
  const close = () => { const n = Math.max(1, ...group.map((g) => g.lane + 1)); group.forEach((g) => { g.of = n; }); group = []; };
  for (const g of out) { if (g.e.start >= end) { close(); end = -1; } const used = group.filter((x) => x.e.start + x.e.dur > g.e.start).map((x) => x.lane); let l = 0; while (used.includes(l)) l++; g.lane = l; group.push(g); end = Math.max(end, g.e.start + g.e.dur); }
  close(); return out; };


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
        {lanes(d.items).map(({ e, lane, of }, i) => { const open = e.mine.filter((t) => !isDone(t)), h = (e.dur / 60) * HPX - 4;
          return <motion.button key={e.k} data-k={e.k} type="button" className={`mg-ev mday-ev${e.past ? " is-past" : ""}${open.length ? " has-task" : ""}${of > 1 ? " is-lane" : ""}${e.work ? " is-working" : ""}`} style={{ top: ((e.start - h0 * 60) / 60) * HPX + 2, height: h, "--c": e.col, ...(of > 1 ? { left: `calc(4px + (100% - 8px) * ${lane / of})`, width: `calc((100% - 8px) / ${of} - 2px)`, right: "auto" } : {}) }}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE, delay: 0.06 + i * 0.04 }} onClick={(ev) => onOpen(e, ev.currentTarget)}>
            <span className="mg-ev-h"><b>{e.t}</b>{e.work ? <span className="mday-ev-w"><LetterLight text={e.work} pass={1.9} /></span> : <motion.span key="t" initial={e.added ? { opacity: 0, y: 3 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>{clock(e.start)}–{clock(e.start + e.dur)}</motion.span>}</span>
            <AnimatePresence>{e.work && <motion.span key="ds" className="mday-ev-ds" exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.2 } }}><DotSphere run seed={e.k} size={20} /></motion.span>}</AnimatePresence>
            {open.length > 0 && <span className="mg-ev-task"><em>{open.length > 1 ? `${open.length} tasks needed` : open[0].t}</em></span>}
          </motion.button>; })}
      </div>
    </div>);
}
// what "13 jobs moving" means: the jobs themselves, in a sheet over the day. Each one opens where it sits to its steps and a way
// to tell its agent what to change (Work's own row, the same Peek). Close with the × top left, a swipe down, or a tap above it
const JOB_LIMIT = 40;
const PLUS = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" /></svg>;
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
            : <button type="button" className="mjob-tell mjob-band" onClick={() => setTell(true)}><span>Tell {who} what to change</span><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></button>}</div></motion.div>}</AnimatePresence>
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
function WeekStrip({ sel, setSel, bare }) {
  // swipe the week sideways for the next or the last; Today brings you back when you've gone
  const d0 = atOff(sel), start = sel - d0.getDay(), days = Array.from({ length: 7 }, (_, i) => start + i), mid = atOff(start + 3), away = start !== -TODAY.getDay();
  return (
    <div className="mday-wk">
      {!bare && <div className="mday-wk-h"><span>{MON[mid.getMonth()]}{mid.getFullYear() !== TODAY.getFullYear() ? ` ${mid.getFullYear()}` : ""}</span>
        <AnimatePresence initial={false}>{(away || sel !== 0) && <motion.button key="t" type="button" className="mday-wk-today" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setSel(0)}>Today</motion.button>}</AnimatePresence></div>}
      <motion.div className="mday-wk-sw" drag="x" dragDirectionLock dragSnapToOrigin dragElastic={0.25} dragConstraints={{ left: 0, right: 0 }} style={{ touchAction: "pan-y" }}
        onDragEnd={(_, i) => { if (i.offset.x < -50 || i.velocity.x < -400) setSel(sel + 7); else if (i.offset.x > 50 || i.velocity.x > 400) setSel(sel - 7); }}>
        <AnimatePresence mode="popLayout" initial={false}><motion.div key={start} className="mday-wk-r" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {days.map((o, i) => { const d = atOff(o);
            return <button key={o} type="button" aria-pressed={o === sel} aria-label={`${MON[d.getMonth()]} ${d.getDate()}`} className={`${o === 0 ? "is-today" : ""}${o === sel ? " is-sel" : ""}`} onClick={() => setSel(o)}>
              <small>{WD[i]}</small><b>{d.getDate()}</b></button>; })}</motion.div></AnimatePresence>
      </motion.div>
    </div>);
}

// ---- the calendar's head, as a phone calendar has it: the month on the left, Today when you've left it, Day / Week / Month
const wkOf = (o) => { const d = atOff(o); return o - ((d.getDay() + 6) % 7); }; // the Monday of the week holding day o
function CalHead({ view, setView, sel, setSel }) {
  const d = atOff(sel), away = view === "day" ? sel !== 0 : view === "week" ? wkOf(sel) !== wkOf(0) : d.getMonth() !== TODAY.getMonth() || d.getFullYear() !== TODAY.getFullYear();
  return <div className="mday-ch"><b>{MON[d.getMonth()]}{d.getFullYear() !== TODAY.getFullYear() ? ` ${d.getFullYear()}` : ""}</b>
    <AnimatePresence initial={false}>{away && <motion.button key="t" type="button" className="mday-wk-today" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setSel(0)}>Today</motion.button>}</AnimatePresence>
    <Seg2 v={view} set={setView} opts={[["day", "Day"], ["week", "Week"], ["month", "Month"]]} label="Calendar view" /></div>;
}
const swipe = (set) => ({ drag: "x", dragDirectionLock: true, dragSnapToOrigin: true, dragElastic: 0.25, dragConstraints: { left: 0, right: 0 }, style: { touchAction: "pan-y" },
  onDragEnd: (_, i) => { if (i.offset.x < -50 || i.velocity.x < -400) set(1); else if (i.offset.x > 50 || i.velocity.x > 400) set(-1); } });
// the week: Monday to Friday as columns (weekends hidden, as on desktop), each meeting a block as long as it runs with its name in
// it; meetings at the same time share their column side by side. Tap a day's head for that day; swipe for the next week
const WPX = 56;
function WeekCols({ sel, setSel, onDay, onOpen }) {
  const mon = wkOf(sel), cols = Array.from({ length: 5 }, (_, i) => mon + i).map((o) => ({ o, d: atOff(o), L: lanes(dayOf(o).items) }));
  const all = cols.flatMap((c) => c.L.map((g) => g.e)), h0 = all.length ? Math.max(0, Math.floor(Math.min(...all.map((e) => e.start)) / 60) - 1) : 8, h1 = all.length ? Math.min(24, Math.ceil(Math.max(...all.map((e) => e.start + e.dur)) / 60) + 1) : 17;
  return (
    <motion.div className="mday-wkv" {...swipe((n) => setSel(sel + 7 * n))}>
      <div className="mday-wkv-h"><span />{cols.map(({ o, d }) => <button key={o} type="button" className={o === 0 ? "is-today" : ""} aria-label={`${MON[d.getMonth()]} ${d.getDate()}`} onClick={() => onDay(o)}><small>{"SMTWTFS"[d.getDay()]}</small><b>{d.getDate()}</b></button>)}</div>
      <div className="mday-wkv-g" style={{ height: (h1 - h0) * WPX }}>
        <div className="mday-cal-t" aria-hidden="true">{Array.from({ length: h1 - h0 }, (_, i) => i ? <span key={i} style={{ top: i * WPX }}>{hourL(h0 + i).replace(" ", "")}</span> : null)}</div>
        {cols.map(({ o, L }) => <div key={o} className={`mday-wkv-c${o === 0 ? " is-today" : ""}`}>
          {L.map(({ e, lane, of }, i) => <motion.button key={e.k} type="button" className={`mday-wkv-e${e.past ? " is-past" : ""}${e.dur <= 30 ? " is-short" : ""}${e.work ? " is-working" : ""}`} aria-label={`${e.t}, ${clock(e.start)}`}
            style={{ top: ((e.start - h0 * 60) / 60) * WPX + 1, height: Math.max(22, (e.dur / 60) * WPX - 2), left: `calc(${(lane / of) * 100}% + 1px)`, width: `calc(${100 / of}% - 2px)`, "--c": e.col }}
            initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.02 * i }} onClick={(ev) => onOpen(e, ev.currentTarget, o)}><b>{e.t}</b></motion.button>)}
        </div>)}
      </div>
    </motion.div>);
}
// the month: the weeks as a grid, each day its number and a dot for each meeting in its colour (three at most, then a count);
// tap a day to open it. Swipe for the next month
function MonthGrid({ sel, setSel, onDay }) {
  const d0 = atOff(sel), first = new Date(d0.getFullYear(), d0.getMonth(), 1), offOf = (d) => Math.round((d - atOff(0)) / 864e5), o1 = offOf(first), start = o1 - first.getDay();
  const last = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate(), rows = Math.ceil((first.getDay() + last) / 7), cells = Array.from({ length: rows * 7 }, (_, i) => start + i);
  const stepM = (n) => setSel(offOf(new Date(d0.getFullYear(), d0.getMonth() + n, 1)));
  return (
    <motion.div className="mday-mo" {...swipe(stepM)}>
      <div className="mday-mo-dw">{WD.map((x, i) => <span key={i}>{x}</span>)}</div>
      <AnimatePresence mode="popLayout" initial={false}><motion.div key={first.getMonth()} className="mday-mo-g" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        {cells.map((o) => { const d = atOff(o), out = d.getMonth() !== first.getMonth(), it = out ? [] : dayOf(o).items;
          return <button key={o} type="button" disabled={out} className={`${o === 0 ? "is-today" : ""}${o === sel ? " is-sel" : ""}${out ? " is-out" : ""}`}
            aria-label={`${MON[d.getMonth()]} ${d.getDate()}${it.length ? `, ${it.length} meeting${it.length > 1 ? "s" : ""}` : ""}`} onClick={() => onDay(o)}>
            <b>{d.getDate()}</b><span className="mday-mo-dots">{it.slice(0, it.length > 3 ? 2 : 3).map((e) => <i key={e.k} style={{ background: e.col }} />)}{it.length > 3 && <em>+{it.length - 2}</em>}</span></button>; })}
      </motion.div></AnimatePresence>
    </motion.div>);
}
// ---- a new meeting (or one you made, opened again): the phone's sheet (light glass, × top left, centred title). Its name, the
// day and the time on the phone's own pickers, how long, who's in it; the move at the foot adds it to the calendar
const LENS = [["30", "30 min"], ["45", "45 min"], ["60", "1 hr"], ["90", "1.5 hr"]], WHO_IN = ["paul", "caleb", "heather", "jordan", "lisa", "sam"];
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
function NewMeeting({ init, onClose }) {
  const ed = init.edit, [t, setT] = useState(ed ? ed.t : ""), [date, setDate] = useState(ymd(atOff(ed ? ed.off : init.off))), [at, setAt] = useState(ed ? hhmm(ed.start) : "14:00");
  const [len, setLen] = useState(ed ? String(ed.dur) : "30"), [who, setWho] = useState(ed ? ed.who : []), dc = useDragControls(), host = typeof document !== "undefined" && document.querySelector(".mx");
  useEffect(() => { const k = (ev) => ev.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const save = (e) => { e.preventDefault(); if (!t.trim()) return; const [y, m, dd] = date.split("-").map(Number), off = Math.round((new Date(y, m - 1, dd) - atOff(0)) / 864e5), [hh, mm] = at.split(":").map(Number);
    const rec = { k: ed ? ed.k : `new-${Date.now()}`, t: t.trim(), off, start: hh * 60 + mm, dur: +len, who };
    if (ed) Object.assign(ed, rec); else ADDED.push({ ...rec, t0: Date.now() + 500 }); addedChanged(); onClose(rec);
    const d = atOff(off); if (ed) toast(`${ed ? "Saved" : "Added"}: ${rec.t}, ${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]} ${MON[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${clock(rec.start)} ${rec.start < 720 ? "AM" : "PM"}`); };
  const del = () => { const i = ADDED.indexOf(ed); if (i > -1) ADDED.splice(i, 1); addedChanged(); onClose(null); toast(`Removed: ${ed.t}`); };
  const sheet = (<>
    <motion.i className="msheet-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }} onClick={() => onClose()} />
    <motion.form className="msheet mnew" role="dialog" aria-label={ed ? "Your meeting" : "New meeting"} onSubmit={save} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }} transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
      drag="y" dragControls={dc} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) onClose(); }}>
      <div className="msheet-top" onPointerDown={(e) => { if (!e.target.closest("button, input")) dc.start(e); }}>
        <div className="msheet-h"><button type="button" className="msheet-x" aria-label="Close" onClick={() => onClose()}>{X}</button><b>{ed ? "Your meeting" : "New meeting"}</b><span /></div></div>
      <div className="msheet-l mnew-l" data-scroll>
        <input className="mnew-t" value={t} onChange={(e) => setT(e.target.value)} placeholder="What's it called?" aria-label="Meeting name" data-kb enterKeyHint="done" />
        <div className="mnew-rows">
          <label className="mnew-r"><span>Day</span><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="mnew-r"><span>Starts</span><input type="time" value={at} step="900" onChange={(e) => setAt(e.target.value)} /></label>
          <div className="mnew-r"><span>Length</span><Seg2 v={len} set={setLen} opts={LENS} label="How long" /></div>
        </div>
        <h3 className="mnew-sh">Who's in it</h3>
        <ul className="mnew-who">{WHO_IN.map((k) => { const on = who.includes(k);
          return <li key={k}><button type="button" aria-pressed={on} onClick={() => setWho(on ? who.filter((x) => x !== k) : [...who, k])}><Av k={k} size={28} /><b>{nameOf(k)}</b>
            <i className={`mnew-ck${on ? " is-on" : ""}`} aria-hidden="true">{on && <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 6.2 5 8.6 9.5 3.6" /></svg>}</i></button></li>; })}</ul>
        {ed && <button type="button" className="mnew-del" onClick={del}>Remove this meeting</button>}
      </div>
      <div className="mnew-f"><button type="submit" className="ndp-b is-rec" disabled={!t.trim()}>{ed ? "Save" : "Add to calendar"}</button></div>
    </motion.form></>);
  return host ? createPortal(sheet, host) : sheet;
}


export function MDay({ onMenu, onBack, onAsk, onPage, onDraft }) {
  const who = useWho(), name = NAME[who] || "there";
  useTick(true);
  const [dec, setDec] = useState(null), [meet, setMeet] = useState(null), [jobsOn, setJobsOn] = useState(false), [day, setDay] = useState(0), [view, setView] = useState("day"), [nm, setNm] = useState(null);
  useAdded();
  const [, bump] = useState(0), busy = ADDED.some((x) => workOf(x));
  useEffect(() => { if (!busy) return; const t = setInterval(() => bump((v) => v + 1), 250); return () => clearInterval(t); }, [busy]);
  const shown = dayOf(day), dl = atOff(day);
  // a meeting from the calendar opens on its own page (grown from its block); one you made opens its sheet to change it
  // asked for a meeting: it lands on the calendar where it's going, North working on it; the toast says why that time
  const askApi = useRef(null), ask = (q) => { const r = meetAsk(q); if (!r) return onAsk(q); askApi.current && askApi.current.close(); setDay(r.off); setView("day");
    const d = atOff(r.off), when = `${r.off === 0 ? "today" : r.off === 1 ? "tomorrow" : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]} ${clock(r.start).replace(":00", "")} ${r.start < 720 ? "AM" : "PM"}`;
    toast(`First time you're all free: ${when}`, { l: "Change", fn: () => setNm({ edit: ADDED.find((x) => x.k === r.k) }) });
    setTimeout(() => { const el = document.querySelector(`.mday-ev[data-k="${r.k}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); }, 500); };
  const openEv = (e, el) => e.added ? setNm({ edit: e.added }) : setMeet({ ...e, from: el ? measure(el) : null }), openDay = (o) => { setDay(o); setView("day"); };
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
    <div className={`mhm mwk mday${jobsOn || nm ? " is-under" : ""}`}>
      <div className="mhm-s mwk-s" ref={scroller}>
        <header className="mwk-head mdash-head mday-head" ref={headRef}>
          <AnimatePresence mode="popLayout" initial={false}><motion.h1 key={line} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(4px)", transition: { duration: 0.16 } }} transition={{ type: "spring", visualDuration: 0.36, bounce: 0.1 }}>{/* "Your Day:" on its own line, the counts under it */}{line.includes(": ") ? <><span className="mday-t1">{line.split(": ")[0]}:</span><span className="mday-t2">{line.split(": ").slice(1).join(": ")}</span></> : line}</motion.h1></AnimatePresence>
        </header>
        <section className="mhm-sec">
          
          <Calls onOpen={(m, el) => setDec({ k: m.k, from: measure(el, ".nmc-dcard-s .nmc-pf", ".nmc-dcard-s b") })} />
        </section>
        {/* no "jobs moving" here: Work shows what's in progress and you can ask; Your Day is your day (calls, meetings, tasks) */}
        {/* the day as a calendar: the week across the top (any day, any week), then that day's hours */}
        <section className="mhm-sec mwk-sec mday-calsec">
          {/* no "Meetings · Today" heading: the week strip under it already says the month and which day */}
          <CalHead view={view} setView={setView} sel={day} setSel={setDay} />
          <AnimatePresence mode="wait" initial={false}><motion.div key={view} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
            {view === "day" ? <><WeekStrip sel={day} setSel={setDay} bare />
              <AnimatePresence mode="wait" initial={false}><motion.div key={day} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
                <MCal d={shown} onOpen={openEv} /></motion.div></AnimatePresence></>
              : view === "week" ? <WeekCols sel={day} setSel={setDay} onDay={openDay} onOpen={openEv} />
              : <MonthGrid sel={day} setSel={setDay} onDay={openDay} />}
          </motion.div></AnimatePresence>
        </section>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top mwk-top"><div className="mwk-bar"><MenuBtn onClick={onMenu} onBack={onBack} />
        <span className="mwk-ttw"><AnimatePresence initial={false}>{small && <motion.b key="t" className="mwk-tt" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.26, ease: EASE }}>Your Day</motion.b>}</AnimatePresence></span>
          <span className="mwk-acts"><button type="button" className={`mwk-ib${nm ? " is-on" : ""}`} aria-label="New meeting" onClick={() => setNm({ off: Math.max(0, day) })}>{PLUS}</button></span></div></header>
      <NorthAsk onAsk={ask} api={askApi} say="Add a meeting with Paul and Jordan, first time we're all free" />
      <AnimatePresence>{meet && <MeetingPhone key="mt" m={meet.m} from={meet.from} onBack={() => setMeet(null)} onDraft={onDraft} onAsk={(q) => { setMeet(null); onAsk(q); }} />}</AnimatePresence>
      <AnimatePresence>{nm && <NewMeeting key="nm" init={nm} onClose={(rec) => { setNm(null); if (rec) { setDay(rec.off); setView("day"); } }} />}</AnimatePresence>
      <AnimatePresence>{jobsOn && <JobsSheet key="js" onClose={() => setJobsOn(false)} onWork={() => { setJobsOn(false); onPage("work"); }} />}</AnimatePresence>
      <AnimatePresence>{dec && <DecisionPage key="dec" k={dec.k} from={dec.from} onClose={() => setDec(null)} onAsk={(q) => { setDec(null); onAsk(q); }} />}</AnimatePresence>
    </div>);
}
