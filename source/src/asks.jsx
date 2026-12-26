// ---- say the verb, North brings the rest (DESIGN-RULES: every action, every screen, every conversation). Meetings first.
// "set up a meeting about this chart", "add a meeting with Paul and Jordan, first time we're all free", "grab 15 with Lisa
// tomorrow": North reads what it can from the words, fills every gap from context (what's on screen or what the conversation is
// about, who owns that, everyone's calendars), and asks only what it can't guess, inline. A meeting reaches other people, so it
// shows as one card first (each guess tappable, each person with why they're there); Book it does it, and the work shows where it
// lands: pencilled in, the working mark, the step lit up, filled in when the invites are out.
import { GrowField, LetterField } from "./grow.jsx";
import { keepDates } from "./lib.js";
import { DEALS } from "./deals.js"; import { LANES } from "./health.jsx"; // what a note about them is written from
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence, animate } from "motion/react";
import { dayAgenda, NOW_MIN, TODAY, Seg2, taskFile, isDone, useSt, meetingSaid, meetingIn } from "./meetings.jsx";
import { DONE as CALLS, useDone, DECISIONS } from "./mchat.jsx";
import { pickOpt, fileNamed } from "./files.jsx"; // a slide picked by voice // the calls you've made (read at render: mchat.jsx imports this file)
import { Av, DotSphere, LetterLight, useGoals, HO_GO } from "./goals.jsx";
import { BOOKED, book, workOf, TASKS, addTask, dropTask, stepOf } from "./booked.js";
import { getWho } from "./seat.js";
import { AGENTS, Orb } from "./agents.jsx";
import { PEOPLE as TEAM } from "./team-talk.js";
import { useEqualWidth } from "./eqw.js";
import { useSayPage } from "./needs-voice.js";
import { SPEC } from "./motion-spec.js";
import { measure } from "./mmotion.js";

const EASE = [0.22, 1, 0.36, 1];
// a card coming in with North's words (chat.jsx CardIn): its rows come on one after another as its room opens, each rising 6px into
// place, instead of the whole card arriving at once (Seth, Dec 21: "can we animate these cards coming on and not just popping").
// A card already seen (the chat reopened) is simply there
export const CardEnter = React.createContext(null);
const ENTER = { first: 0.12, step: 0.05, dur: 0.4, rise: 6 };
function useEnter() {
  const ent = React.useContext(CardEnter), show = !ent || ent.show, [on, setOn] = useState(() => !!(ent && ent.live && !ent.show));
  useEffect(() => { if (!on || !show) return; const t = setTimeout(() => setOn(false), 1600); return () => clearTimeout(t); }, [on, show]);
  // a row's animate and transition while the card comes in (null once it's in: the row's own take over)
  return (i, base = {}) => (on ? { animate: { ...base, ...(show ? { opacity: 1, y: 0 } : { opacity: 0, y: ENTER.rise }) },
    transition: { duration: ENTER.dur, ease: EASE, delay: show ? ENTER.first + Math.min(i, 10) * ENTER.step : 0 } } : null);
}
const NAMES = { paul: "Paul", caleb: "Caleb", heather: "Heather", jordan: "Jordan", lisa: "Lisa", sam: "Sam", dustin: "Dustin" };
const KEYS = Object.keys(NAMES);
const list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0] || "");
// who owns what (the sample company): when you don't say who, the people tied to the thing are who North asks
const OWNS = [
  [/\b(outbound|sdrs?|prospect\w*|cold)\b/i, [["caleb", "Owns Outbound"]]],
  [/\b(renewals?|nrr|retention|churn|smb|expansion)\b/i, [["jordan", "Owns SMB renewals"]]],
  [/\b(inbound|marketing|webinar|leads?|campaigns?|mqls?)\b/i, [["lisa", "Owns Inbound"]]],
  [/\b(pipeline|new business|deals?|win rate|bookings|quota|forecast|arr|revenue)\b/i, [["heather", "Owns New Business"]]],
  [/\b(product|felix|onboarding|activation|eng\w*)\b/i, [["dustin", "Runs Product & Eng"]]],
  [/\b(deck|slides|launch|positioning|messaging)\b/i, [["paul", "Runs Product marketing"]]],
];

// ---- what "this" is: the screen you're on sets it (a chart, a goal, a meeting, a conversation); a question about a chart carries it
let THIS = null;
export const setThis = (c) => { THIS = c; };
export const clearThis = (k) => { if (THIS && (!k || THIS.k === k)) THIS = null; };
export const getThis = () => THIS;

// ---- the calendars. Yours is the real one in the prototype (its meetings, plus what North has booked); theirs are sample
const offOf = (d) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - TODAY) / 864e5);
const atOff = (o) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + o);
const theirs = (k, o, m) => { let h = 7; for (const c of `${k}:${o}:${Math.floor(m / 30)}`) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 4 === 0; };
const mine = (o) => [...dayAgenda(o).items.map((e) => [e.start, e.dur]), ...BOOKED.filter((x) => x.off === o).map((x) => [x.start, x.dur])];
export function freeSlots(who, dur, from = 0, to = 21, n = 1, after = null) {
  const out = [];
  for (let o = from; o <= to && out.length < n; o++) { const wd = atOff(o).getDay(); if (wd === 0 || wd === 6) continue; const busy = mine(o);
    for (let m = Math.max(9 * 60, o === 0 ? Math.ceil((NOW_MIN + 15) / 30) * 30 : 0); m + dur <= 17 * 60 && out.length < n; m += 30) {
      if (after && (o < after.off || (o === after.off && m <= after.start))) continue;
      if (busy.some(([s, d]) => s < m + dur && s + d > m)) continue;
      let ok = true; for (let x = m; x < m + dur; x += 30) if (who.some((k) => theirs(k, o, x))) ok = false;
      if (ok) out.push({ off: o, start: m }); } }
  return out; }
const clock = (m) => `${((Math.floor(m / 60) + 11) % 12) + 1}${m % 60 ? `:${String(m % 60).padStart(2, "0")}` : ""}`;
const ap = (m) => (m < 720 ? "AM" : "PM");
export const dayName = (o) => { const d = atOff(o); return o === 0 ? "Today" : o === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); };
export const whenOf = (s, dur) => `${dayName(s.off)} · ${clock(s.start)}${ap(s.start) === ap(s.start + dur) ? "" : ` ${ap(s.start)}`}–${clock(s.start + dur)} ${ap(s.start + dur)}`;

// ---- reading the ask
const VERB = /\b(book|schedule|set ?up|setup|put|grab|find|get|add|make|arrange|organi[sz]e)\b.*\b(meeting|time|call|sync|chat|catch ?up|1:1|one on one|review|huddle|\d+\s*(?:min|minutes|mins))\b|\b(meet|meeting|call|sync) (?:with|about)\b/i;
const QUESTION = /^(what|when|why|how|who|which|where|is|are|did|do|does|was|were|should)\b/i;
export function readMeeting(q, ctx = THIS) {
  const raw = String((q && q.text) || q || "").trim(); if (!raw || !VERB.test(raw) || (QUESTION.test(raw) && !/\b(book|schedule|set ?up|add)\b/i.test(raw))) return null;
  const me = getWho(), lo = raw.toLowerCase(), about0 = q && q.about;
  const c = about0 ? { k: `ask:${about0}`, t: about0, kind: "chart" } : ctx;
  // who: the names you said; "them / these people / everyone here" is who's in the conversation; otherwise whoever owns the thing
  let who = KEYS.filter((k) => k !== me && new RegExp(`\\b${k}\\b`).test(lo)).map((k) => ({ k, why: null }));
  if (!who.length && (/\b(them|these people|those people|everyone|everybody|the group|the team|all of us)\b/i.test(raw) || (c && c.kind === "chat")) && c && c.people && c.people.length) who = c.people.filter((k) => k !== me).map((k) => ({ k, why: "In this conversation" }));
  if (!who.length) { const src = `${raw} ${c ? c.t : ""}`, seen = new Set();
    for (const [re, ps] of OWNS) if (re.test(src)) for (const [k, why] of ps) if (k !== me && !seen.has(k) && seen.size < 3) { seen.add(k); who.push({ k, why }); } }
  // how long: what you said, else half an hour
  const mm = raw.match(/\b(\d+)\s*(?:min|minutes|mins)\b/i), hr = raw.match(/\b(an?|one|1|2|two)\s*(?:hour|hr)s?\b/i);
  const dur = /\b(hour and a half|90 ?min)/i.test(raw) ? 90 : mm ? +mm[1] : hr ? 60 * (/2|two/.test(hr[1]) ? 2 : 1) : /\bgrab (\d+)\b/i.test(raw) ? +raw.match(/\bgrab (\d+)\b/i)[1] : 30;
  // which days: today, tomorrow, a weekday, this or next week; else from now on
  let from = 0, to = 21; const DOW = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  if (/\btoday\b/i.test(raw)) to = 0; else if (/\btomorrow\b/i.test(raw)) from = to = 1;
  else if (/\bnext week\b/i.test(raw)) { from = 7 - ((atOff(0).getDay() + 6) % 7); to = from + 4; }
  else if (/\bthis week\b/i.test(raw)) to = 5 - atOff(0).getDay();
  else { const w = DOW.findIndex((d) => new RegExp(`\\b${d}\\b`, "i").test(raw)); if (w >= 0) { let add = (w - atOff(0).getDay() + 7) % 7; if (/\bnext\b/i.test(raw)) add += 7; from = to = add; } }
  // a time you named ("at 2", "at 10:30am"): that one, on the first day it fits
  const tm = raw.match(/\bat (\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/i); let fixed = null;
  if (tm) { let h = +tm[1]; const mi = +(tm[2] || 0); if ((tm[3] || "").toLowerCase() === "pm" && h < 12) h += 12; if (!tm[3] && h < 8) h += 12; fixed = h * 60 + mi; }
  // what it's called: what you said it's about, else the thing in front of you, else who's in it
  const ab = raw.match(/\b(?:about|re|regarding|to (?:discuss|go over|talk about|review))\s+(?:the\s+)?(.+?)(?=[,.!?]|\s+(?:with|first|asap|next|this|tomorrow|today|at \d|for \d)\b|$)/i);
  // "the deck", "this chart", "it": the thing in front of you, by its own name
  const abT = ab && !(c && /^(the |this |that |our |my )?(it|this|that|one|deck|chart|doc|document|plan|number|numbers|goal|draft|file|slides)$/i.test(ab[1].trim())) && !/^(it|this|that|these|those|one)$/i.test(ab[1].trim()) /* pointing at nothing: named by who's in it, never a meeting called "This" */ ? ab[1].trim() : null;
  const about = abT || (c && (/\b(this|that|it)\b/i.test(raw) || ab) ? c.t : null) || (c && !who.some((w) => !w.why) ? c.t : null);
  return draftFrom({ raw, who, dur, from, to, fixed, about, ctx: about && c && about === c.t ? c : null }); }
function draftFrom({ who, dur, from, to, fixed, about, ctx }) {
  const ks = who.map((w) => w.k), slot = fixed != null ? { off: from || (fixed <= NOW_MIN ? 1 : 0), start: fixed } : freeSlots(ks, dur, from, to)[0] || freeSlots(ks, dur, 0, 30)[0];
  // a meeting about a chart is its review ("NRR review"), and the chart (with its number) goes with it
  const chart = ctx && (ctx.kind === "chart" || ctx.kind === "point") && about === ctx.t, cap = (x) => x[0].toUpperCase() + x.slice(1);
  return { about, ctx, t: about ? (chart ? `${cap(about)} review` : cap(about)) : null, who, dur, slot, slotWhy: fixed != null ? "asked" : "first", from, to, ask: !who.length }; }
// North's one line above the card: what it filled in, so the guesses are never silent
export const lineFor = (d) => { const g = d.who.filter((w) => w.why);
  if (d.ask) return "I couldn’t tell who should be there.";
  if (g.length && g.every((w) => w.why === "In this conversation")) return "Here it is, with everyone in this conversation. Change anything, then book it.";
  if (g.length) return `Here it is. I added who owns ${d.ctx ? d.ctx.t : "this"}; change anything, then book it.`;
  return "Here it is. Change anything, then book it."; };
export const titleOf = (d) => d.t || (d.who.length ? `With ${list(d.who.map((w) => NAMES[w.k]))}` : "New meeting");

// ---- the card: the meeting before it's booked, the same on the phone and desktop. On the paper: its name (type to change),
// when (tap for other times and how long), who and why each is there (tap to take someone off, or add someone), what it's
// about (the chart goes with it). The foot is its one move, Book it. Booked, the foot shows North at work, then says it's done
const X = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7" /></svg>;
const PLUS = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M7 2.5v9M2.5 7h9" /></svg>;
const XL = <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4.75 4.75l8.5 8.5M13.25 4.75l-8.5 8.5" /></svg>;
const GO = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
const DONE = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>;
const CHART = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 11.5h10M3.5 9l2.5-3 2 2 3-4" /></svg>;
const LENS = [["15", "15 min"], ["30", "30 min"], ["45", "45 min"], ["60", "1 hr"]];
export function MeetCard({ init, booked: bk0 = null, onBooked, onSee, onClose }) {
  const [d, setD] = useState(init), [pick, setPick] = useState(false), [adding, setAdding] = useState(init.ask), [bk, setBk] = useState(bk0), [, tick] = useState(0);
  const me = getWho(), ks = d.who.map((w) => w.k), work = bk ? workOf(BOOKED.find((x) => x.k === bk.k) || bk) : null;
  useEffect(() => { if (!work) return; const t = setInterval(() => tick((v) => v + 1), 250); return () => clearInterval(t); }, [!!work]);
  // who changes or how long: the first time you're all free moves with it (a time you named stays put)
  const re = (n) => { const x = { ...d, ...n }; if (x.slotWhy === "first") { const s = freeSlots(x.who.map((w) => w.k), x.dur, x.from, x.to)[0] || freeSlots(x.who.map((w) => w.k), x.dur, 0, 30)[0]; if (s) x.slot = s; } x.ask = !x.who.length; setD(x); };
  const others = KEYS.filter((k) => k !== me && !ks.includes(k)), rel = (k) => (OWNS.some(([r, ps]) => r.test(d.about || "") && ps.some(([pk]) => pk === k)) ? 0 : 1), sugg = [...others].sort((a, b) => rel(a) - rel(b));
  const more = pick ? freeSlots(ks, d.dur, d.from, d.to, 4).concat(freeSlots(ks, d.dur, 0, 30, 4)).filter((s, i, a) => a.findIndex((y) => y.off === s.off && y.start === s.start) === i).slice(0, 4) : [];
  const go = () => { if (bk || !d.who.length || !d.slot) return; const r = book({ t: titleOf(d), off: d.slot.off, start: d.slot.start, dur: d.dur, who: ks, names: ks.map((k) => NAMES[k]), about: d.ctx && (d.ctx.kind === "chart" || d.ctx.kind === "point") ? `the ${d.ctx.t} chart` : d.about || null });
    setBk(r); setPick(false); setAdding(false); onBooked && onBooked(r); };
  const why = d.slotWhy === "asked" ? null : d.who.length === 1 ? "First time you’re both free" : d.who.length ? "First time you’re all free" : null;
  const lock = !!bk, sameWhy = d.who.length > 1 && d.who.every((w) => w.why === d.who[0].why); // one reason for everyone is said once, above the card
  useEffect(() => { if (!onClose) return; const k = (e) => { if (e.key === "Escape") onClose(); else if (e.key === "Enter" && !e.shiftKey && !lock && document.activeElement && document.activeElement.closest(".mtc") && document.activeElement.tagName !== "BUTTON") { e.preventDefault(); go(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  return (
    <div className={`mtc${lock ? " is-booked" : ""}`}>
      <div className="mtc-p">
        {onClose && !lock && <button type="button" className="mtc-x" aria-label="Close" onClick={onClose}>{X}</button>}
        {lock ? <b className="mtc-t">{titleOf(d)}</b> : <input className="mtc-t" value={titleOf(d)} aria-label="Meeting name" onChange={(e) => setD({ ...d, t: e.target.value })} />}
        <button type="button" className="mtc-when" aria-expanded={pick} disabled={lock || !d.slot} onClick={() => setPick(!pick)}>
          <b>{d.slot ? whenOf(d.slot, d.dur) : "No time free in the next month"}</b>{why && !lock && <span>{why}</span>}</button>
        <AnimatePresence initial={false}>{pick && !lock && <motion.div key="pk" className="mtc-pick" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
          <div className="mtc-len"><Seg2 v={String(d.dur)} set={(v) => re({ dur: +v })} opts={LENS} label="How long" /></div>
          <div className="mtc-slots">{more.map((s) => <button key={`${s.off}-${s.start}`} type="button" aria-pressed={d.slot && s.off === d.slot.off && s.start === d.slot.start} onClick={() => { setD({ ...d, slot: s, slotWhy: "picked" }); setPick(false); }}>{whenOf(s, d.dur)}</button>)}</div>
        </motion.div>}</AnimatePresence>
        {d.ask && !lock && <p className="mtc-q">Who should be there?</p>}
        <ul className="mtc-who">
          <AnimatePresence initial={false}>{d.who.map((w) => <motion.li key={w.k} layout="position" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.3, ease: EASE }}>
            <Av k={w.k} size={28} /><span className="mtc-nm"><b>{NAMES[w.k]}</b>{w.why && !sameWhy && <em>{w.why}</em>}</span>
            {!lock && <button type="button" className="mtc-rm" aria-label={`Take ${NAMES[w.k]} off`} onClick={() => re({ who: d.who.filter((x) => x.k !== w.k) })}>{X}</button>}</motion.li>)}</AnimatePresence>
        </ul>
        {!lock && (adding ? <ul className="mtc-add">{sugg.map((k) => <li key={k}><button type="button" onClick={() => re({ who: [...d.who, { k, why: null }] })}><Av k={k} size={28} /><b>{NAMES[k]}</b><i>{PLUS}</i></button></li>)}</ul>
          : others.length > 0 && <button type="button" className="mtc-more" onClick={() => setAdding(true)}>{PLUS}<span>Add someone</span></button>)}
        {d.ctx && d.ctx.full && <p className="mtc-att">{CHART}<span>{d.ctx.full}</span></p>} {/* a chart goes with it, with its number; a conversation is already the title */}
      </div>
      {!bk ? <button type="button" className="mtc-go" disabled={!d.who.length || !d.slot} onClick={go}><span>Book it</span>{GO}</button>
        : work ? <div className="mtc-go is-work" role="status"><span><LetterLight text={work} pass={1.9} /></span><i className="mtc-ds"><DotSphere run seed={bk.k} size={18} /></i></div>
        : <button type="button" className="mtc-go is-done" onClick={() => onSee && onSee(bk)}><span>Booked{onSee ? ": see it on your calendar" : ""}</span>{onSee ? GO : DONE}</button>}
    </div>);
}
export { offOf, atOff };

// ---- "take care of these" (needs-voice.js): the plan before it runs, the same card on the phone and desktop. It reaches other
// people, so it shows first (DESIGN-RULES "Say the verb"). On the paper: what North will hand off, each with who'll do it (×
// keeps one yours); then what's still yours, each a tap from where it opens. The foot is its one move, Hand them off (Enter, or
// "do it" said). Then North at work, one by one (each leaves its list as it goes), then where they went: In progress, in Work
const whoN = (k) => NAMES[k] || (AGENTS[k] || {}).n || k;
const SAY = SPEC.say[1]; // its pacing: motion-spec.js "Saying it to what needs you"
// a hyphenated word never breaks at its hyphen ("one-" / "year term"), so a line that fills its width wraps between words
const whole0 = (t) => String(t).replace(/^Let \w+ (\w)/, (m, c) => c.toUpperCase());
// a date never breaks from its month ("Nov / 14." was an orphan on the phone)
const whole = (t) => keepDates(String(t)).split(/(\S+-\S+)/).map((w, i) => (i % 2 ? <span key={i} className="plc-nw">{w}</span> : w));
// a face where it's needed: a person is their photo, an agent its character
const Taker = ({ k, size, live }) => (AGENTS[k] ? <Orb id={k} size={size} live={live} /> : <Av k={k} size={size} />);
// handing off (Seth, Dec 20: "Shouldn't the bulk one move down. like the single and then it can go 'in'"; before that, "If it's a
// batch all 5 should stack together and then come down like cards we have in 3d space", and Home's old "do them all": "the entire
// container line lifted up in 3d space then went down into the new section and the head can appear, like a slick pop up"). Built
// on North's own card stack (meetings.jsx YourTasks: the front card whole, each card behind peeking out 10px under it, 14px
// narrower each side), and every part of a beat moving at the same moment:
// - All of them: every row lifts at once (its own paper and a soft shadow come up under it) and they gather into one stack where
//   the first row was. Then the stack moves down to In progress, at the foot of the card, as the list closes under it and Still
//   yours rises past it; In progress opens to take it. It sets in (the shadow going) and the face pops into the front card where
//   its number was: "Caleb has it".
// - One: the row lifts, moves down the same way and sets in as the stack's new front card, the card behind sliding out under it.
// - In progress is that stack: its front card shimmers as in-progress work does; tap an edge to bring the next forward.
// While they move, the rows are drawn by stand-ins in the paper's own box (so a scrolling conversation never throws them); the
// real stack takes their place the frame they land, drawn the same, so the swap can't be seen.
export const sentLine = (k) => (AGENTS[k] ? `${whoN(k)}\u2019s on it` : `${whoN(k)} has it`);
const SOFT = [0.32, 0.72, 0, 1]; // fast away, long soft landing: a lift
const GLIDE = [0.65, 0, 0.35, 1]; // even in and out: cards travelling together, so the whole path is seen, not just its end
const PASS = 4.2; // in-progress work's shimmer, as Work draws it (work.jsx, mwork.jsx PASS): one sweep in about four seconds
const EDGE = 10, INSET = 14; // meetings.jsx YourTasks (.mg-tc-edge): each card behind peeks out 10px, 14px narrower each side
// a row's words, and the same row in progress: the face where the number was, who has it under the task
const RowWords = ({ x, n, face, pop, live }) => (<>
  <AnimatePresence initial={false} mode="popLayout">{face
    ? <motion.i key="f" className="plc-n plc-nf" aria-hidden="true" initial={pop ? { opacity: 0, scale: 0.4, filter: "blur(3px)" } : false} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ type: "spring", visualDuration: SAY.pop[1][0], bounce: 0.18 }}><Taker k={x.by} size={20} live={!!AGENTS[x.by]} /></motion.i>
    : <motion.i key="n" className="plc-n" aria-hidden="true" exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.14 } }}>{n}</motion.i>}</AnimatePresence>
  <b>{live ? <LetterLight text={x.does} pass={live === "rest" ? 999 : PASS} /> : whole(x.does)}</b>
  <AnimatePresence initial={false} mode="popLayout">{face
    ? <motion.em key="has" initial={pop ? { opacity: 0, y: 3 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: SOFT }}>{x.with ? `${whoN(x.by)} and ${whoN(x.with)} have it` : sentLine(x.by)}</motion.em>
    : !x.does.includes(whoN(x.by)) ? <motion.em key={`who-${x.by}-${x.with}`} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: SOFT }} exit={{ opacity: 0, transition: { duration: 0.14 } }}>{x.with ? `${whoN(x.by)} with ${whoN(x.with)}` : whoN(x.by)}</motion.em> : null}</AnimatePresence>
</>);
// the plan, edited by saying or typing it (Seth, Dec 20: "there can be so many. basically i should be able to say or type it in.
// not clicks"): "Marco does 4 with Jordan", "4 to Marco", "keep 3", "2 and 5 are mine", "Calvin takes the Brightline one",
// "yes, but Marco does 4 with Jordan". A row is its number on the card or its own words; whoever's named first leads, "with"
// (or "and") names who works with them. Returns what changes, or null when it isn't about the plan
const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
// "one" is a number only after a word that takes one ("keep one", "Marco does one"), never "the Brightline one"
const NUM_RE = /\b(\d{1,2}|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b|(?:^|(?<=\b(?:keep|does|do|takes|take|give|is|to|and|number|not|skip|drop|leave)\s))(one)\b/g;
const STOPW = new Set("the a an to of for on in at with and from it its that this one all my me mine myself i i'll ill do does doing take takes taking give gives let have has handle handles get gets lead leads so but please can could would should will just also then them those these".split(" "));
// anyone North knows can be named: the team and the agents, not only who's on the card (in the product, the company's people)
const peopleMap = () => { const m = { me: "me", myself: "me" }; Object.entries(NAMES).forEach(([k, n]) => (m[n.toLowerCase()] = k)); Object.values(TEAM).forEach((x) => (m[x.n.toLowerCase()] = x.id)); Object.values(AGENTS).forEach((x) => (m[x.n.toLowerCase()] = x.id)); return m; };
export function readPlanEdit(raw, rows, also = [], cur = (r) => [r.by, r.with].filter(Boolean)) {
  const P = peopleMap(); let s = String(raw || "").toLowerCase().replace(/[’]/g, "'").replace(/[.!?]+$/, "").trim(), yes = false;
  const Y = /^(yes|yeah|yep|ok|okay|sure|go ahead|do it|sounds good|hand (?:them|it|these) off)\b[\s,.:-]*(?:but|and|except|though)?\s*/;
  if (Y.test(s)) { yes = true; s = s.replace(Y, ""); } if (!s) return null;
  const parts = s.split(/\s*(?:[,;]|\band then\b|\balso\b|\band\b(?=\s+(?:keep|drop|skip|not|leave|i['’]ll|give|me\b|\d+\s+(?:to|goes|is|are|stays)|[a-z]+\s+(?:does|takes|handles|gets|has|leads)\b)))\s*/).filter(Boolean);
  const keep = [], give = {}; let any = false;
  for (const p of parts) {
    let ks = [], rest = p;
    const ns = [...p.matchAll(NUM_RE)].map((m) => +(m[1] || m[2]) || NUMW[m[1] || m[2]]).filter((n) => n >= 1 && n <= rows.length);
    if (ns.length) { ks = ns.map((n) => rows[n - 1].k); rest = p.replace(NUM_RE, " "); }
    else { // by its own words: the row that shares the most of them (names aside)
      const ws = p.split(/[^a-z0-9-]+/).filter((w) => w.length > 2 && !STOPW.has(w) && !P[w]); let best = null, bs = 0;
      [...rows, ...also].forEach((r) => { const tw = String(r.does).toLowerCase(), sc = ws.filter((w) => tw.includes(w)).length; if (sc > bs) { bs = sc; best = r; } });
      if (!best) continue; ks = [best.k]; const tw = String(best.does).toLowerCase(); rest = p.split(/\s+/).filter((w) => !tw.includes(w.replace(/[^a-z0-9-]/g, "")) || P[w]).join(" "); }
    const names = []; let withAt = -1;
    rest.split(/[^a-z'’]+/).forEach((w) => { if (w === "with" && names.length) withAt = names.length; else if (P[w] && !names.includes(P[w])) names.push(P[w]); });
    const who = names.filter((n) => n !== "me");
    // "take Jordan off 4", "4 without Jordan", "no Jordan on 4": that person comes off it, whoever's left leads
    if (who.length && /\b(without|minus|no|take \w+ off|off of|remove)\b/.test(rest) && !/\bwith\b/.test(rest)) {
      ks.forEach((k) => { const r = [...rows, ...also].find((x) => x.k === k), c = cur(r).filter((n) => !who.includes(n)); if (c.length) give[k] = c; }); any = true; continue; }
    // "keep 3", "3 is mine", "I'll do 2", "remove 3", "not 5": off the plan, so it stays yours (on your day, as it was)
    const mine = /\b(keep|i['’]ll (?:do|take|handle)|i will (?:do|take|handle)|mine|myself|not|skip|drop|leave|hold|remove|take off|take out)\b/.test(rest) || (names.length === 1 && names[0] === "me");
    if (mine && !who.length) { keep.push(...ks); any = true; continue; }
    if (!who.length) continue;
    // "just Marco on 4", "only Marco": one person; else the first named leads and "with" (or "and") names who works with them
    const solo = /\b(just|only)\b/.test(rest);
    ks.forEach((k) => { give[k] = solo ? [who[0]] : [who[0], who[withAt > 0 ? withAt : 1] || null].filter(Boolean).slice(0, 2); }); any = true;
  }
  return any ? { yes, keep, give } : null;
}
// the conversation's room under a card that gets shorter: held where it is while the card closes up, then handed to whatever comes
// next, so North's next line lands right under the card and nothing below it moves (Seth, Dec 20: "big space after animation").
// It's the thread's own again the moment you ask something
const holdRoom = (msg) => { const list = msg && msg.parentElement; if (!list || msg.__room) return;
  msg.__room = true; let at = list.lastElementChild;
  // at the thread's end its room is the most it has been, so a row closing after another opened never pulls the thread down either
  if (at === msg) { msg.style.minHeight = `${msg.offsetHeight}px`; const ro = new ResizeObserver(() => { if (!msg.isConnected || !msg.style.minHeight) { ro.disconnect(); return; }
    const h = msg.scrollHeight; if (h > parseFloat(msg.style.minHeight)) msg.style.minHeight = `${h}px`; }); ro.observe(msg); }
  else { // the thread goes on under the card (you said it after the card): what the card gives up is kept at its end instead
    const tail = at, h0 = msg.offsetHeight, t0 = tail.offsetHeight;
    const ro = new ResizeObserver(() => { if (at !== tail || !tail.isConnected) { ro.disconnect(); return; } tail.style.minHeight = `${t0 + Math.max(0, h0 - msg.offsetHeight)}px`; });
    ro.observe(msg); }
  const mo = new MutationObserver((recs) => { if (!at.isConnected) { mo.disconnect(); return; }
    recs.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType !== 1 || !(at.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING) || !at.style.minHeight) return;
      const end = at.offsetTop + at.offsetHeight; at.style.minHeight = "";
      if (n.classList.contains("ch-user")) { mo.disconnect(); return; }
      const need = end - n.offsetTop; if (need > n.offsetHeight) { n.style.minHeight = `${need}px`; at = n; } else mo.disconnect(); })); });
  mo.observe(list, { childList: true }); };
// a row of Needs your eyes checking off: it starts once the page you did it on has slid away (SideDoc's slide, .45s), the tick draws,
// it holds so you read it, then it folds out of the list
const SAY_OFF = { at: 520, draw: 0.28, hold: 760 };
export function PlanCard({ plan, done: d0 = null, onDone, onClose }) {
  const enter = useEnter();
  const [kept, setKept] = useState([]), [fin, setFin] = useState(d0), t = useRef([]), listR = useRef(null), paperR = useRef(null), secR = useRef(null);
  // ip: In progress, front card first; fly: the stand-ins in motion ({ cards, came, phase, frame, W, h0, out, to, hf }); busy: all of them going
  const [ip, setIp] = useState(() => (d0 && d0.came) || []), [fly, setFly] = useState(null), [busy, setBusy] = useState(false);
  const [peek, setPeek] = useState([]), rootR = useRef(null), cameR = useRef((d0 && d0.came) || []);
  // who takes each one, as you've changed it: [the one who leads, who they work with]. "Let Jordan offer…" names its taker, so
  // given to someone else it says the work alone ("Offer…") and the name goes under it
  const [who, setWho] = useState({});
  const re = (x) => { const w = who[x.k]; if (!w) return x; const d = /^Let \w+ /.test(x.does) ? x.does.replace(/^Let \w+ (\w)/, (m, c) => c.toUpperCase()) : x.does; return { ...x, by: w[0], with: w[1] || null, does: d }; };
  // Needs your eyes, checked off (Seth, Dec 21: "clicking on them but it still stays needs your eyes ... then an animation of it being
  // close off your list"): a row whose task is done or whose call is made ticks off (its number becomes a tick, its words step back),
  // holds a beat, and folds out of the list; the ones under it close up. It waits for the page you did it on to slide away, so you see
  // it go. Undo puts it back. The row you have open shows as the open one (the selection fill, its name navy)
  useSt(); useDone();
  const [onK, setOnK] = useState(null), [off, setOff] = useState({}), seenOff = useRef(null);
  useEffect(() => { const h = (e) => setOnK(e.detail || null); addEventListener("north:act", h); return () => removeEventListener("north:act", h); }, []);
  // talked through (voice.jsx VOICE_BRIEF): what North is saying lights up as it says it (the eight, the two, one row), and "go ahead"
  // clears what needs your eyes the way North said it would (the visuals OK'd, the deck ending on Next steps), each ticking off
  const [said, setSaid] = useState(null);
  useEffect(() => { const h = (e) => setSaid(e.detail || null); addEventListener("north:voice-hi", h); return () => removeEventListener("north:voice-hi", h); }, []);
  useEffect(() => { const h = () => { plan.yours.forEach((x) => { if (!x.goTo) return; const tf = taskFile(x.key, String(x.k).replace(/^prep-/, "")); if (!tf || isDone(tf.task)) return;
      const o = tf.task.opts, i = o ? Math.max(0, o.findIndex((q) => /next steps/i.test(q.l))) : -1; if (o) pickOpt(tf.task.k, i); tf.ok(); }); };
    addEventListener("north:voice-ok-yours", h); return () => removeEventListener("north:voice-ok-yours", h); }, [plan]);
  // what North is talking about comes into view as it says it (the card can be taller than the chat)
  useEffect(() => { if (!said || !rootR.current) return; const pair = rootR.current.closest(".plc-pair"); if (!pair) return;
    const el = said.take ? pair.querySelector(".plc-take") : pair.querySelector(".plc-yc"); if (el) { dispatchEvent(new Event("north:unstick")); el.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }, [said]);
  // asked out loud (voice.jsx sets __northVoiceAsk), the card answers out loud: what North says, what lights as it says it, and
  // what it listens for after. Every item that needs you carries North's recommendation, so a yes does all of it
  const ent = React.useContext(CardEnter), voiced = useRef(false), lastVoice = useRef(null);
  const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"], num = (n) => (NUM[n] || String(n)).toLowerCase(), Num = (n) => NUM[n] || String(n);
  const about = (t) => String(t).replace(/^(OK|Pick|Approve|Review|Answer)\s+/i, ""), capF = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const recOf = (x) => { if (x.goTo) { const tf = taskFile(x.key, String(x.k).replace(/^prep-/, "")); if (!tf || isDone(tf.task)) return null; const t = tf.task, w = tf.work;
      if (t.opts) { const o = t.opts.find((q) => q.rec) || t.opts.find((q) => /next steps/i.test(q.l)) || t.opts[0], i = t.opts.indexOf(o);
        return { x, say: `For ${about(x.t)}, I’d go with ${o.l}.`, do: (pick = i) => { if (isDone(t)) return; pickOpt(t.k, pick); tf.ok(); }, undo: () => { if (isDone(t)) tf.ok(); pickOpt(t.k, undefined); }, opts: t.opts }; }
      if (w && w.j.kind === "images") return { x, say: `${capF(about(x.t))} are ready, so I’d OK them.`, do: () => { if (!isDone(t)) tf.ok(); }, undo: () => { if (isDone(t)) tf.ok(); } };
      return { x, say: `${capF(x.t)} is yours to do.`, do: null }; }
    const m = DECISIONS().find((d) => d.k === x.k); if (!m || CALLS.did[m.k]) return null; const o = m.opts.find((q) => q.rec) || m.opts[0];
    return { x, say: `For ${x.t.charAt(0).toLowerCase() + x.t.slice(1)}, I’d ${String(o.l).charAt(0).toLowerCase() + String(o.l).slice(1)}.`, do: () => { if (CALLS.did[m.k]) return; CALLS.did[m.k] = o.done || "Done"; CALLS.on.forEach((f) => f()); }, undo: () => { delete CALLS.did[m.k]; CALLS.on.forEach((f) => f()); } }; };
  const brief = () => { const a = left.length, recs = yours.filter((x) => plan.yours.includes(x)).map(recOf).filter(Boolean), b = recs.length, n = a + b;
    const segs = [{ text: `${Num(n)} ${n === 1 ? "thing" : "things"} today.`, hi: null }];
    if (a) segs.push({ text: `I can take ${a === n ? "all of them" : num(a) + (a === 1 ? "" : " of them")}, and I’ve matched each one to who’d do it.`, hi: { take: true } });
    if (b) { segs.push({ text: `${Num(b)} ${b === 1 ? "needs" : "need"} you.`, hi: { yours: true } }); recs.forEach((r) => segs.push({ text: r.say, hi: { t: String(r.x.t).toLowerCase() } })); }
    segs.push({ text: "Want me to go ahead?", hi: null });
    const clear = (rs) => { rs.forEach((r) => r.do && r.do()); };
    const ask = (raw) => { const t = String(raw).toLowerCase().replace(/[.!?,]+/g, " ").replace(/\s+/g, " ").trim();
      if (/^(no|nope|not now|later|stop|that['’]?s all|never ?mind|hold on|wait)\b/.test(t)) return { did: "Not now", say: "Okay. It’s all here when you want it." };
      const one = recs.find((r) => r.do && (/\bvisuals?\b/.test(t) && /visual/i.test(r.x.t) || (r.opts && /\b(end|go|close) (on|with)\b/.test(t))));
      if (one && !/\b(all|everything|go ahead)\b/.test(t)) { let pick; if (one.opts) { const m = /\b(?:end|go|close) (?:on|with) (.+)$/.exec(t); pick = m ? one.opts.findIndex((q) => q.l.toLowerCase().includes(m[1].replace(/^the /, ""))) : -1; }
        one.do(pick != null && pick >= 0 ? pick : undefined); lastVoice.current = [one];
        return { did: one.opts ? `Ending on ${one.opts[pick >= 0 ? pick : one.opts.indexOf(one.opts.find((q) => q.rec) || one.opts[0])].l}` : "OK’d", say: a ? "Done. Want me to do the rest?" : "Done.", more: !!a }; }
      if (/\b(just|only)\b|\bhand (them|those|it) off\b|\bthe (eight|8|rest)\b/.test(t) && a) { go(); return { did: `Handing off ${a === 1 ? "it" : `all ${a}`}`, say: `Done. ${a === 1 ? "It’s" : `${Num(a)} are`} handed off. ${b ? `The ${b === 1 ? "one" : num(b)} that need${b === 1 ? "s" : ""} you ${b === 1 ? "is" : "are"} still here.` : ""}`.trim() }; }
      if (/^(yes|yeah|yep|sure|ok|okay|do it|go ahead|go for it|please do|sounds good|all of it|everything)\b/.test(t) || /\bgo ahead\b/.test(t)) {
        if (a) go(); later(1400, () => clear(recs)); lastVoice.current = recs;
        return { did: a ? `Handing off all ${a}` : "Done", say: `Done. ${a ? `${Num(a)} ${a === 1 ? "is" : "are"} handed off` : ""}${a && b ? ", and " : ""}${b ? `${b === 2 ? "both" : b === 1 ? "the one" : "all " + num(b)} of yours ${b === 1 ? "is" : "are"} cleared` : ""}. I’ll tell you when anything moves.` }; }
      return null; };
    return { segs, ask }; };
  // "undo that": what the last voice answer cleared comes back to Needs your eyes (a hand-off has gone to people already, so it stays)
  useEffect(() => { const h = (e) => { const L = lastVoice.current; if (!L || !L.length) return; lastVoice.current = null; L.forEach((r) => r.undo && r.undo()); e.preventDefault();
      e.detail.done = L.length === 1 ? "Back in Needs your eyes" : `Both back in Needs your eyes`; };
    addEventListener("north:voice-undo", h); return () => removeEventListener("north:voice-undo", h); }, []);
  useEffect(() => { if (voiced.current || !ent || !ent.live || !ent.show || onClose) return; if (typeof window === "undefined" || Date.now() - (window.__northVoiceAsk || 0) > 9000) return;
    voiced.current = true; const t = setTimeout(() => dispatchEvent(new CustomEvent("north:voice-reply", { detail: brief() })), 650); return () => clearTimeout(t); }, [ent && ent.show]); // eslint-disable-line react-hooks/exhaustive-deps
  const saidRow = (x, yours) => !!said && (yours ? said.yours || (said.t && String(x.t || x.does || "").toLowerCase().includes(said.t)) : !!said.take);
  const actK = (x) => (x.goTo ? `task-${String(x.k).replace(/^prep-/, "")}` : `call-${x.k}`);
  const isOff = (x) => { if (x.goTo) { const tf = taskFile(x.key, String(x.k).replace(/^prep-/, "")); return !!(tf && isDone(tf.task)); } return !!CALLS.did[x.k]; };
  if (seenOff.current == null) { seenOff.current = {}; plan.yours.forEach((x) => { if (isOff(x)) seenOff.current[x.k] = "gone"; }); } // done before it was drawn: not here at all
  const offNow = { ...seenOff.current, ...off };
  useEffect(() => { plan.yours.forEach((x) => { const o = isOff(x), st = offNow[x.k];
    if (!o && st) { delete seenOff.current[x.k]; setOff((c) => { const n = { ...c }; delete n[x.k]; return n; }); return; } // undone: back in the list
    if (o && !st && !onK) { setOff((c) => ({ ...c, [x.k]: "wait" }));
      later(SAY_OFF.at, () => setOff((c) => (c[x.k] === "wait" ? { ...c, [x.k]: "tick" } : c)));
      later(SAY_OFF.at + SAY_OFF.hold, () => setOff((c) => (c[x.k] === "tick" ? { ...c, [x.k]: "gone" } : c))); } }); });
  const take = plan.take.filter((x) => !kept.includes(x.k)).map(re), yours = [...plan.take.filter((x) => kept.includes(x.k)), ...plan.yours.filter((x) => offNow[x.k] !== "gone")];
  const flying = fly ? fly.cards.map((c) => c.x.k) : [];
  const gone = !!fly && (fly.phase === "travel" || fly.phase === "set"); // the rows have left the list: it closes under them
  const left = take.filter((x) => !ip.some((c) => c.k === x.k) && !(gone && flying.includes(x.k)));
  const lock = busy || !!fin || !!fly, going = busy && !fin;
  const left0 = useRef(false); useEffect(() => { left0.current = false; return () => { left0.current = true; t.current.forEach(clearTimeout); }; }, []);
  const later = (ms, f) => t.current.push(setTimeout(f, ms));
  // the stand-ins are drawn on the rows first, and lift from there: mounting eight of them is one long frame, and a lift that starts
  // with it was over by the time it could be seen, so the rows turned into cards in one frame (overnight, Dec 24)
  const drawn = (f) => requestAnimationFrame(() => requestAnimationFrame(() => { if (left0.current) return; setFly((x) => x && { ...x, up: true }); f(); }));
  const UP = SAY.lift[1][0], GATHER = SAY.gather[1][0], TRAVEL = SAY.travel[1][0], SET = SAY.set[1][0];
  // hand these rows off: lift them; more than one gather into one stack where the first was; the stack (or the one row) moves
  // down to In progress as the list closes under it; then it sets in there
  const send = (list, all, back, folded) => { const ul = listR.current, p = paperR.current; if (!ul || !p || !list.length) return;
    dispatchEvent(new Event("north:unstick")); setPeek((o) => o.filter((k) => !list.some((x) => x.k === k))); // the rows going shut; any other stays open
    // on the phone the thread is often scrolled past the rows (you typed under the card): it comes back to them first, so you see
    // them lift instead of half a second of empty card (Seth, Dec 20: "the mobile animation is janky")
    const sc = rootR.current && rootR.current.closest(".nmc-list"), first = ul.querySelector(`:scope > li[data-k="${list[0].k}"]`);
    // (92: where the phone's chat lands a thing under its header, mchat.jsx CAP_TOP)
    if (sc && first && !back) { const S = sc.getBoundingClientRect(), r = first.getBoundingClientRect(), over = r.top - (S.top + 92);
      if (over < 0) { animate(sc.scrollTop, Math.max(0, sc.scrollTop + over), { duration: SAY.lift[1][0], ease: EASE, onUpdate: (v) => { sc.scrollTop = v; }, onComplete: () => send(list, all, true) }); return; } }
    // the conversation holds still while the card changes size (holdRoom), so a thread scrolled to its bottom isn't pulled down
    holdRoom(rootR.current && rootR.current.closest(".ch-msg, .nmc-north"));
    // an opened row going on its own lifts as its line, the size it is closed, and what opened under it folds shut beneath it in
    // the same moment; it lands where its line will be (Seth, Dec 21: "it takes awhile to close and then it pops to a place then
    // animated down"). With others going too, it shuts first and they all go from closed rows
    const P = p.getBoundingClientRect(), opened = folded ? null : (list.find((x) => peek.includes(x.k)) || {}).k || null;
    if (opened && list.length > 1) { later(SAY.fold[1][0] * 1000, () => send(list, all, true, true)); return; }
    const cards = list.map((x, j) => { const li = ul.querySelector(`:scope > li[data-k="${x.k}"]`), r = li && li.getBoundingClientRect(), pin = x.k === opened && li ? li.querySelector(":scope > .plc-in") : null;
      const fold = pin ? pin.getBoundingClientRect().height + parseFloat(getComputedStyle(pin).marginTop) + parseFloat(getComputedStyle(pin).marginBottom) : 0;
      return { x, n: left.indexOf(x) + 1, off: r ? r.top - P.top : 0, h: r ? r.height - fold : 56, d: j }; });
    dispatchEvent(new CustomEvent("north:planned", { detail: list.map((x) => x.k) })); // handed off through a plan (the phone's calls let them go)
    const came = list.map((x) => { let said = null; try { said = x.act(); } catch (e) {}
      return { k: x.k, by: x.by, with: x.with || null, does: x.does, st: x.st || "on", now: x.now || (typeof said === "string" ? said : x.does), next: x.next || null, thing: x.thing || null }; });
    cameR.current = [...cameR.current, ...came];
    // the stand-ins' frame is the paper's own box, so they sit exactly where the rows are and scroll with the card
    setFly({ cards, came, phase: "lift", frame: { top: p.offsetTop, left: p.offsetLeft, width: p.offsetWidth }, W: p.offsetWidth,
      h0: cards[0].h, out: cards.reduce((a, c) => a + c.h, 0), to: null, hf: null });
    drawn(() => { let at = UP;
      if (cards.length > 1) { later(at * 1000, () => setFly((f) => f && { ...f, phase: "gather" })); at += GATHER; }
      later(at * 1000, () => setFly((f) => f && { ...f, phase: "travel" })); at += TRAVEL;
      later(at * 1000, () => setFly((f) => f && { ...f, phase: "set" })); at += SET;
      later(at * 1000, () => { setIp((q) => [...came, ...q]); setFly(null);
        if (all || !left.filter((x) => !list.includes(x)).length) later(SAY.settle[1][0] * 1000, () => { const r = { n: cameR.current.length, left: yours.length, came: cameR.current }; setBusy(false); setFin(r); onDone && onDone(r); }); }); }); };
  // the gaps between the card's groups, kept by the card so they close with the rows instead of snapping when the list empties:
  // the rows start at the paper's top edge (no title over them on the desktop); a label under rows stands twice as far from them
  const rows = (fin ? [] : left).length > 0;
  // (risen on the phone, a label right under the title stands off it as a row's words do, 10)
  // (what needs your eyes is its own card under this one: only the list sits above In progress)
  const ulMT = !onClose && rows ? -14 : 0, ipMT = rows ? 20 : onClose ? 10 : 0;
  const GAP = fly ? { duration: TRAVEL, ease: GLIDE } : { duration: 0.3, ease: EASE };
  // where the stack lands: measured the frame the rows start to leave (its section is in place by then, shut if it's new), less the
  // rows above it that leave and the gaps that close with them
  useLayoutEffect(() => { if (!fly || !fly.keep || fly.phase !== "travel" || fly.to != null) return;
    const p = paperR.current, yl = rootR.current && rootR.current.parentElement.querySelector(`.plc-yc li[data-k="${fly.cards[0].x.k}"] > *`); if (!p || !yl) return;
    // measured as the list starts to close: Needs your eyes moves up by what leaves above it; the row's own height is its button's
    setFly((f) => f && { ...f, to: yl.getBoundingClientRect().top - p.getBoundingClientRect().top - f.out, hf: yl.offsetHeight }); });
  useLayoutEffect(() => { if (!fly || fly.keep || fly.phase !== "travel" || fly.to != null) return;
    const p = paperR.current, sec = secR.current, front = sec && sec.querySelector(".plc-ipf"); if (!p || !front) return;
    const was = ip.length > 0, P = p.getBoundingClientRect();
    const dUl = ulMT - (onClose ? 0 : -14), dIp = was ? ipMT - 20 : 0;
    const to = front.getBoundingClientRect().top - P.top - fly.out + dUl + dIp;
    // a new In progress opens from nothing to its whole height (its label, the stack and its edges) as the list closes
    if (!was) { const H = sec.scrollHeight; animate(sec, { height: [0, H] }, { duration: TRAVEL, ease: GLIDE }); }
    setFly((f) => f && { ...f, to, hf: front.offsetHeight }); });
  const go = () => { if (lock || !left.length) return null; setBusy(true); send(left, true);
    return `Handing off ${left.length === 1 ? "it" : `all ${left.length}`}`; };
  const one = (x) => { if (lock) return; if (left.length === 1) setBusy(true); send([x], false); };
  const cycle = () => { if (fly) return; setIp((p) => (p.length > 1 ? [...p.slice(1), p[0]] : p)); }; // an edge brings the next card forward
  // said or typed while the plan's in front of you: the card changes where you can see it, then, with a yes, hands them off
  const goR = useRef(go); goR.current = go;
  // a row you're keeping can be named by its words and given back ("Calvin takes the Brightline one")
  const edit = (raw) => { if (lock) return null; const e = readPlanEdit(raw, left, plan.take.filter((x) => kept.includes(x.k)).map(re)); if (!e) return null;
    const nm = (k) => whoN(k), num = (k) => { const i = left.findIndex((x) => x.k === k); return i >= 0 ? String(i + 1) : `“${whole0(plan.take.find((x) => x.k === k).does)}”`; }, list = (a) => (a.length > 1 ? `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}` : a[0]);
    const gk = Object.keys(e.give).filter((k) => !e.keep.includes(k)), said = [];
    const byWho = {}; gk.forEach((k) => { const w = e.give[k].join("+"); (byWho[w] = byWho[w] || []).push(k); });
    // "Marco takes 4, with Jordan"; one taken off a pair: "4 is just Marco now"
    const was = (k) => { const r = [...left, ...plan.take.map(re)].find((x) => x.k === k); return r ? [r.by, r.with].filter(Boolean) : []; };
    Object.entries(byWho).forEach(([w, ks]) => { const [a, b] = w.split("+"), just = !b && ks.every((k) => was(k).length === 2 && was(k).includes(a));
      said.push(just ? `${list(ks.map(num))} ${ks.length > 1 ? "are" : "is"} just ${nm(a)} now` : `${nm(a)} takes ${list(ks.map(num))}${b ? `, with ${nm(b)}` : ""}`); });
    if (e.keep.length) said.push(`${list(e.keep.map(num))} ${e.keep.length > 1 ? "stay" : "stays"} with you`);
    dispatchEvent(new Event("north:unstick")); setPeek([]);
    const back = gk.filter((k) => kept.includes(k)); if (back.length) setKept((K) => K.filter((k) => !back.includes(k)));
    if (gk.length) setWho((W) => { const o = { ...W }; gk.forEach((k) => { const og = plan.take.find((x) => x.k === k), g = e.give[k]; o[k] = g.length === 1 && g[0] === og.by ? undefined : g; }); return o; });
    if (e.keep.length) setKept((K) => [...K, ...e.keep.filter((k) => !K.includes(k))]);
    const rest = left.filter((x) => !e.keep.includes(x.k)).length + back.length;
    if (e.yes && rest) later(SAY.settle[1][0] * 1000 + 300, () => goR.current());
    return `${said.join(". ")}.${e.yes && rest ? ` Handing off ${rest === 1 ? "it" : rest === 2 ? "both" : `all ${rest}`}.` : ""}`.replace(/^./, (c) => c.toUpperCase()); };
  useSayPage({ k: plan.k, t: "the plan", plan: true, act: go, close: onClose, edit }, !lock);
  useEffect(() => { if (lock) return; dispatchEvent(new CustomEvent("north:plan", { detail: true })); return () => dispatchEvent(new CustomEvent("north:plan", { detail: false })); }, [lock]);
  useEffect(() => { const k = (e) => { if (e.key === "Escape" && onClose && !lock) onClose();
    else if (e.key === "Enter" && !e.shiftKey && !lock && document.activeElement && document.activeElement.closest(".plc") && document.activeElement.tagName !== "BUTTON") { e.preventDefault(); go(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  // keeping one: the row moves down to Still yours and the card grows where it is; the chat stops following its bottom, so the
  // conversation never slides up under your pointer (Seth, Dec 20: "the entire thing moves up the page. that's not natural")
  // keeping one: the row lifts as its line (what opened under it folds shut beneath it), moves down into Needs your eyes as the list
  // closes over its place and the card opens a row for it, and sets there, the same move as a hand-off into In progress (Seth, Dec 21:
  // "if you click on i'll do it it should be the same animation of it move down")
  const keep = (k) => { if (fly) return; dispatchEvent(new Event("north:unstick")); holdRoom(rootR.current && rootR.current.closest(".ch-msg, .nmc-north"));
    const ul = listR.current, pp = paperR.current, x = left.find((r) => r.k === k), li = ul && ul.querySelector(`:scope > li[data-k="${k}"]`);
    setPeek((o) => o.filter((q) => q !== k));
    if (!pp || !x || !li) { setKept((K) => [...K, k]); return; }
    const P = pp.getBoundingClientRect(), r = li.getBoundingClientRect(), pin = li.querySelector(":scope > .plc-in");
    const fold = pin ? pin.getBoundingClientRect().height + parseFloat(getComputedStyle(pin).marginTop) + parseFloat(getComputedStyle(pin).marginBottom) : 0;
    const cards = [{ x, n: left.indexOf(x) + 1, off: r.top - P.top, h: r.height - fold, d: 0 }];
    setFly({ keep: true, cards, came: [], phase: "lift", frame: { top: pp.offsetTop, left: pp.offsetLeft, width: pp.offsetWidth }, W: pp.offsetWidth, h0: cards[0].h, out: cards[0].h, to: null, hf: null });
    drawn(() => { later(UP * 1000, () => { setKept((K) => [...K, k]); setFly((f) => f && { ...f, phase: "travel" }); });
      later((UP + TRAVEL) * 1000, () => setFly((f) => f && { ...f, phase: "set" }));
      later((UP + TRAVEL + SET) * 1000, () => setFly(null)); }); };
  // a Still yours row opens where you act on it: on the phone, its call; from the chat, the chat steps away to Your Day and it
  // opens there (Seth, Dec 20: "whats suppose to happen if i click still yours")
  const openIt = (x, el) => { if (phone() && !onClose) { const from = el ? measure(el) : null;
      // on the phone it opens here, over the conversation, out of its row, and Back puts it away (Seth, Dec 21: "clicking on this should
      // just open a modal here. it shouldn't take you to the your day and then open a modal")
      dispatchEvent(new CustomEvent("north-m:open-here", { detail: x.goTo ? { meeting: x.key, task: String(x.k).replace(/^prep-/, ""), from } : { call: x.k, from } })); return; }
    // in a conversation on desktop, what needs you opens beside the talk and you do it there: a meeting's task as that task (the visuals
    // to OK, the moment it was asked), a call as the file it's about (Heather's hiring plan); the chat stays (Seth, Dec 21: "it should all
    // happen in the chat")
    const host = !onClose && el && el.closest("[data-dochost]");
    if (host) { const r = el.getBoundingClientRect(), from = { left: r.left, top: r.top, width: r.width, height: r.height };
      if (x.goTo) { const task = taskFile(x.key, String(x.k).replace(/^prep-/, ""));
        if (task) { dispatchEvent(new CustomEvent("north:file", { detail: { host, from, task } })); return; } }
      // a call: the call itself (what's going on, what's at stake, the options), not a file it's about (Seth, Dec 21: "this would
      // not be a real usecase")
      else { dispatchEvent(new CustomEvent("north:file", { detail: { host, from, call: x.k } })); return; } }
    if (x.goTo) { if (onClose) onClose(); setTimeout(x.goTo, onClose ? 320 : 0); return; } // a meeting's tasks: that meeting opens
    if (onClose) { if (!x.open) return; onClose(); setTimeout(x.open, 320); return; }
    dispatchEvent(new CustomEvent("north:go", { detail: "meetings" })); setTimeout(() => dispatchEvent(new CustomEvent("north:open-need", { detail: x.k })), 700); };
  // why, and what happens: a click on the row opens it in place, under its line, and a second click closes it; each on its own (below)
  // (Seth, Dec 20: "it shouldnt be a hover state i should be able to click and it opens up")
  const phone = () => !!(rootR.current && rootR.current.closest(".mx"));
  // opening a row grows the card where it is: the chat stops following its bottom, so the row stays under your pointer
  // Each row opens and shuts on its own: opening one pushes what's under it down and nothing above it moves, so the row stays under
  // your finger (Seth, Dec 21: "the open of each task on mobile should push everything down and stay in place ... no moving the eye";
  // one open at a time closed the last one above it and pulled the tapped row up). The room under the card is held, so a card getting
  // shorter at the foot of the thread never pulls the thread down either
  const tap = (k) => { if (lock) return; dispatchEvent(new Event("north:unstick")); holdRoom(rootR.current && rootR.current.closest(".ch-msg, .nmc-north"));
    setPeek((o) => (o.includes(k) ? o.filter((q) => q !== k) : [...o, k])); };
  // the reason in the row's words, what happens after in its detail: no numbers, so it never reads as a list inside the numbered list
  const Why = ({ x }) => <><p className="plc-why">{x.why}</p>{x.steps && x.steps.length > 0 && <div className="plc-steps">{x.steps.map((st, j) => <p key={j}>{st[1]}</p>)}</div>}</>;
  const shown = fin ? [] : left;
  // what stays with you, named for why, so it never reads as North giving up on it (Seth, Dec 20: "the still yours feels like wait
  // can't you do mine"): the ones you kept (×), or the ones only you can do because they need your eyes (planLine's own words)
  const keptN = yours.filter((x) => kept.includes(x.k)).length, eyesN = yours.length - keptN;
  const ysT = "Needs your eyes"; // one name, whatever you've kept in it (Seth, Dec 21: "it changed the title from Needs your eyes to Yours")
  // In progress, the stack: once rows have left, what it will hold (drawn now, so it opens to its real size; a new one stays unseen
  // until the stand-ins land on it). Its front stays the card it has until then
  const goIp = gone && !fly.keep, stack = goIp ? [...fly.came, ...ip] : ip, front = ip[0] || stack[0], N = Math.min(stack.length - 1, 2), unseen = !!fly && !fly.keep && !ip.length;
  return (
    // two cards, not one divided up (Seth, Dec 21: "two separate cards. Needs you and what it takes care of ... just broken out"):
    // what North takes care of, with its hand-off and In progress, then what needs your eyes under it
    <div className="plc-pair"><div ref={rootR} className={`mtc plc${lock ? " is-booked" : ""}`} style={{ "--plc-lift": `${UP}s`, "--plc-travel": `${TRAVEL}s`, "--plc-set": `${SET}s` }}>
      <AnimatePresence initial={false}>{(shown.length > 0 || ip.length > 0 || !fin) && <motion.div key="p" ref={paperR} className="mtc-p" exit={{ height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden" }} transition={{ duration: 0.32, ease: EASE }}>
        {/* risen on the phone there's no line from North above it, so the card says what it is. Its × is the last thing on the
            title's row, laid out like a row's ×, so the two stand in one column by construction (Seth, Dec 20: "the x's dont line up") */}
        {onClose ? <div className="plc-hd"><b className="mtc-t plc-t">{shown.length > 0 ? "Here’s who’d take each one." : ip.length > 0 || fly ? "Here’s where they are." : !eyesN ? "What you’re keeping." : !keptN ? "What needs your eyes." : "What’s yours."}</b>
            {!going && <button type="button" className="mtc-x" aria-label="Close" onClick={onClose}>{X}</button>}</div> : null}
        {/* what North would hand off. Rows in flight are drawn by their stand-ins, so here they only hold their place until the list closes */}
        <motion.ul ref={listR} className="mtc-who plc-take" initial={false} animate={{ marginTop: ulMT }} transition={GAP}>
          <AnimatePresence initial={false}>{shown.map((x, i) => { const hid = flying.includes(x.k);
            return <motion.li key={x.k} data-k={x.k} className={`${x.why ? "has-why" : ""}${peek.includes(x.k) ? " is-peek" : ""}${saidRow(x, false) ? " is-said" : ""}`} style={hid ? { visibility: "hidden" } : null}
              initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} {...enter(i)}
              exit={hid ? { height: 0, minHeight: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden", transition: { duration: TRAVEL, ease: GLIDE } }
                : { opacity: 0, height: 0, minHeight: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden", transition: { duration: 0.28, ease: EASE } }}
              onClick={(e) => { if (x.why && !e.target.closest("button")) tap(x.k); }}>
              {/* who takes it, said once: the line's own words when they already name them ("Let Jordan offer…"), else under it */}
              <span className="mtc-nm"><RowWords x={x} n={i + 1} /></span>
              {/* the row's one move, there when you're on it: take it off the plan. Who does it is said, not picked (Seth, Dec 20:
                  "there are way more people than 6 ... thats why this opens up so much ui instead of being able to talk and just reply").
                  Handing it off isn't doing it, so no tick */}
              {busy || fin ? <i className="plc-st" aria-hidden="true" />
                : <span className="plc-mv"><button type="button" className="plc-mvb" aria-label={`Take “${x.does}” off the plan`} title="Take it off the plan" onClick={() => keep(x.k)}>{XL}</button></span>}
              {/* opened: under the line, across the row's width to the moves' column; the phone, with no pointer to show the arrow,
                  carries the one-row hand-off here */}
              <AnimatePresence initial={false}>{peek.includes(x.k) && x.why && <motion.div key="w" className="plc-in" style={{ visibility: "visible" }} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: SAY.fold[1][0], ease: EASE }}><Why x={x} />
                {/* buttons, one word or two (Seth, Dec 20: "it should just say Hand off. too many words that are buttons"); the phone, with
                    no pointer to show the ×, has I'll do it beside it: what keeping it means, said (Seth, Dec 21: "what does keep it mean") */}
                {/* the move names who gets it ("Let Caleb", North's way of saying it, as agents' offers do), so the pair reads as the
                    choice it is: they take it, or you keep it (Seth, Dec 20: "what is hand off and keep it") */}
                {x.by && <span className="plc-tm"><button type="button" className="rt-b is-out" onClick={(e) => { e.stopPropagation(); one(x); }}>Let {whoN(x.by)}</button>
                  {phone() && <button type="button" className="rt-b is-out" onClick={(e) => { e.stopPropagation(); keep(x.k); }}>I’ll do it</button>}</span>}</motion.div>}</AnimatePresence>
            </motion.li>; })}</AnimatePresence>
        </motion.ul>
        {/* In progress, at the foot of the card: what's been handed off goes down into it, past what's still yours. North's card
            stack (meetings.jsx YourTasks): the front card whole, the next two as edges under it; tap an edge for the next */}
        {(ip.length > 0 || goIp) && <div ref={secR} className="plc-ip" style={unseen ? { height: 0, overflow: "hidden" } : null}>
          <motion.p className="mtc-q plc-h" initial={unseen ? { opacity: 0, marginTop: ipMT } : false} animate={{ opacity: 1, marginTop: ipMT }} transition={GAP}>In progress</motion.p>
          <ul className="mtc-who plc-take plc-ipl"><motion.li className="plc-ipst" style={unseen ? { visibility: "hidden" } : null} initial={false} animate={{ paddingBottom: N * EDGE }} transition={GAP}>
            <div className="plc-ipw">
              <div className="plc-ipf" key={front.k}><span className="mtc-nm"><RowWords x={front} face live={!unseen} /></span></div>
              {stack.slice(1, 1 + N).map((c, d) => <motion.button type="button" key={`e${d}`} className="plc-ipe" style={{ "--d": d + 1 }} initial={fly ? { y: -EDGE } : false} animate={{ y: 0 }} transition={GAP}
                aria-label={`Show the next one: ${c.does}`} title={c.does} onClick={cycle} />)}
            </div>
          </motion.li></ul>
        </div>}
      </motion.div>}</AnimatePresence>
      {/* the move counts what it hands off: what you're keeping sits apart under its own label, so "all 7" never takes it in
          (Seth, Dec 20: "it should say at the bottom Hand off all 7 not 1-7"). An arrow, as on Book it and Send: it says "do this" */}
      {/* while one row settles the move stays as it is (a press then does nothing); it turns to "Handing off" only for all of them */}
      {!busy && !fin ? <button type="button" className="mtc-go" disabled={!left.length} onClick={go}><span>{left.length > 2 ? `Hand off all ${left.length}` : left.length === 2 ? "Hand off both" : "Hand it off"}</span>{GO}</button>
        : going ? <div className="mtc-go is-work" role="status"><span><LetterLight text="Handing off" pass={1.9} /></span><i className="mtc-ds"><DotSphere run seed={plan.k} size={18} /></i></div>
        : <div className="mtc-go is-done" role="status"><span>{fin && fin.n > 1 ? `Handed off ${fin.n}` : "Handed off"}</span></div>}
      {/* the rows in flight: lifted, gathered into one stack, moved down to In progress, set in. Stand-ins in the paper's own box */}
      {fly && <div className="plc-fl" style={fly.frame} aria-hidden="true"><ul className="mtc-who plc-take">{fly.cards.map((c) => {
        const ph = fly.phase, d = Math.min(c.d, 2), st = ph !== "lift", L = ph === "set" || !fly.up ? 1 : 1.02;
        const top = ph === "gather" || fly.to == null ? fly.cards[0].off : fly.to, h = ph === "gather" || fly.hf == null ? fly.h0 : fly.hf;
        return <motion.li key={c.x.k} className={`plc-fly${fly.up ? " is-up" : ""}${st && c.d > 0 ? " is-edge" : ""}`} style={{ top: c.off, zIndex: 30 - c.d, "--d": d }}
          initial={{ y: 0, scaleX: 1, scaleY: 1, height: c.h, opacity: 1 }}
          animate={{ y: st ? top - c.off + d * EDGE : 0, scaleX: (st ? (fly.W - 2 * INSET * d) / fly.W : 1) * L, scaleY: L, height: st ? h : c.h, opacity: (st && c.d > 2) || (fly.keep && ph === "set") ? 0 : 1 }}
          transition={ph === "lift" ? { duration: UP, ease: SOFT } : ph === "gather" ? { duration: GATHER, ease: GLIDE } : ph === "travel" ? { duration: TRAVEL, ease: GLIDE } : { duration: SET, ease: SOFT }}>
          <motion.span className="plc-up" initial={{ opacity: 0 }} animate={{ opacity: ph === "set" || !fly.up ? 0 : 1 }} transition={{ duration: ph === "set" ? SET : UP, ease: SOFT }} />
          <motion.span className="mtc-nm" animate={{ opacity: st && c.d > 0 ? 0 : 1 }} transition={{ duration: GATHER * 0.5, ease: SOFT }}><RowWords x={c.x} n={c.n} face={ph === "set" && c.d === 0 && !fly.keep} live={ph === "set" && c.d === 0 && !fly.keep ? "rest" : false} pop /></motion.span>
        </motion.li>; })}</ul></div>}
    </div>
        <AnimatePresence initial={false}>{yours.length > 0 && <motion.div key="y" className="mtc plc plc-yc" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} style={{ overflow: "hidden" }}><div className="mtc-p">
          {/* risen with nothing else on the card, the title already says it ("What needs your eyes."), so the label goes */}
          <AnimatePresence initial={false}>{!(onClose && shown.length === 0 && ip.length === 0 && !fly) && <motion.p key="h" className="mtc-q plc-h" initial={false} exit={{ height: 0, opacity: 0, marginTop: 0, overflow: "hidden", transition: { duration: 0.28, ease: EASE } }} transition={GAP}>{ysT}</motion.p>}</AnimatePresence>
          {/* numbered and divided like the list above it (Seth, Dec 21: "we should have divider line between both and numbers") */}
          <ul className="mtc-add plc-yours"><AnimatePresence initial={false}>{yours.map((x, i) => { const landing = fly && fly.keep && fly.cards[0].x.k === x.k && fly.phase !== "set";
            const tick = offNow[x.k] === "tick", on = !tick && onK && onK === actK(x);
            const words = <span className="mtc-nm">{tick ? <i className="plc-n plc-ck" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: SAY_OFF.draw, ease: EASE }} /></svg></i>
              : <i className="plc-n" aria-hidden="true">{i + 1}</i>}<b>{whole(x.can ? x.does : x.t)}</b></span>;
            return <motion.li key={x.k} data-k={x.k} className={tick ? "is-off" : on || saidRow(x, true) ? "is-on" : undefined} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={fly && fly.keep ? { duration: TRAVEL, ease: GLIDE } : { duration: 0.3, ease: EASE }} {...enter(shown.length + i, { height: "auto" })} style={{ overflow: "hidden", visibility: landing ? "hidden" : undefined }}>
            {/* the same words it had above: keeping it doesn't change what it is */}
            {(onClose ? x.open || x.goTo : true) ? <button type="button" disabled={tick} onClick={(e) => openIt(x, e.currentTarget)}>{words}<i data-move>{GO}</i></button>
              : <span>{words}</span>}</motion.li>; })}</AnimatePresence></ul></div></motion.div>}</AnimatePresence>
    </div>);
}

// what came of it (Seth, Dec 20: "i say go do 4 tasks. the four tasks are done ... some system that we can easily reuse as a card").
// One card for work coming back: each row is where it stands, its state in its own words with what it's about named ("Offer sent
// to Brightline. Waiting on their answer"), never the task read back (Seth, Dec 20: "im reading this as a description of the task
// not the actual outcome or where it stands"); under it, when North comes back to it. Most hand-offs have started, not finished. The thing itself (a list, an email,
// a meeting) only when there is one; never one made up to fill the card
// where they stand (Seth, Dec 20: "this still feels like a list with a description not where things stand"): grouped by where
// each one is, so the state is said once, by its group, not in every line. Each row keeps the face that popped into it when it
// was handed off (In progress's own row), its line, what's next under it, and, when there's something to see, that thing as a
// button named for it, on the row's centre line ("it should be a button that says Orin's list, not an arrow")
const STAND = [["done", "Done"], ["on", "Under way"], ["wait", "Waiting on a reply"]];
export function ReportCard({ items, title, onClose }) {
  const enter = useEnter();
  // the thing opens where it lives: an agent's finished work opens as that work (Work's own view), and only when it's there
  const jobOf = (th) => { const A = typeof window !== "undefined" && window.__northAgents; return th && th.job && A ? A.jobs().find((j) => j.t === th.job) || null : null; };
  const openThing = (th, e) => { const j = jobOf(th); if (!j) return;
    // on the phone it grows out of its row, over the conversation, and Back puts it back there (mobile.jsx's job page, Work's own)
    const li = e && e.currentTarget.closest("li");
    if (li && li.closest(".mx")) { dispatchEvent(new CustomEvent("north-m:open-job", { detail: { id: j.id, from: measure(li) } })); return; }
    // in a conversation on desktop it slides in beside the talk, as a file does (Seth, Dec 21: "i prefer that opening in the dock next to it")
    const host = li && li.closest("[data-dochost]");
    if (host && !onClose) { const r = li.getBoundingClientRect(); dispatchEvent(new CustomEvent("north:file", { detail: { job: { k: `job-${j.id}`, t: j.t, face: j.ag, id: j.id }, host, from: { left: r.left, top: r.top, width: r.width, height: r.height } } })); return; }
    const go = () => dispatchEvent(new CustomEvent("north:open-job", { detail: { id: j.id } }));
    if (onClose) { onClose(); setTimeout(go, 320); } else go(); };
  const rpR = useRef(null); useEqualWidth(rpR, ".rpc-it"); // the things to see, one width down the card
  // on the phone the row itself opens the thing, with the arrow in a circle on its right, as Your Day's hand-off card does: a named
  // button there crowds the line into two (Seth, Dec 21: "that button is way too big it should just be an arrow with a circle")
  const [ph, setPh] = useState(false); useLayoutEffect(() => { setPh(!!(rpR.current && rpR.current.closest(".mx"))); }, []);
  let i = 0; const groups = STAND.map(([st, l]) => [l, items.filter((x) => (x.st || "on") === st)]).filter(([, xs]) => xs.length);
  return (
    <div ref={rpR} className="mtc plc rpc">
      <div className="mtc-p">
        {onClose && <div className="plc-hd"><b className="mtc-t plc-t">{title}</b><button type="button" className="mtc-x" aria-label="Close" onClick={onClose}>{X}</button></div>}
        {groups.map(([l, xs]) => <React.Fragment key={l}><p className="mtc-q plc-h">{l}</p>
          <ul className="mtc-who plc-take">{xs.map((x) => { const d = i++, has = !!jobOf(x.thing); return <motion.li key={x.k} className={ph && has ? "rpc-row" : undefined} onClick={ph && has ? (e) => openThing(x.thing, e) : undefined} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay: 0.06 * d }} {...enter(d)}>
            <span className="mtc-nm">{x.by && <i className="plc-n plc-nf" aria-hidden="true"><Taker k={x.by} size={20} /></i>}<b>{whole(x.now)}</b>{x.next && <em>{whole(x.next)}</em>}</span>
            {has && (ph ? <button key="go" type="button" className="ho-go rpc-go" data-move aria-label={`Open ${x.thing.l}`}>{HO_GO}</button>
              : <button key="it" type="button" className="rt-b is-out rpc-it" onClick={(e) => openThing(x.thing, e)}>{x.thing.l}</button>)}
          </motion.li>; })}</ul></React.Fragment>)}
      </div>
    </div>);
}
// the line North says over it: where they stand, never "done" for what has only started
// (a number says what it counts: "the 4 tasks", never "the 4")
// the report lands: what it says is done is done where it lives too (the agent's job), on desktop and the phone alike
export const landReport = (came) => { const A = typeof window !== "undefined" && window.__northAgents; if (!A || !A.finish) return;
  (came || []).forEach((x) => { if ((x.st || "on") === "done" && x.thing && x.thing.job) A.finish(x.thing.job); }); };
export const reportLine = (n) => (n === 1 ? "Here’s where it stands." : `Here’s where the ${n} tasks stand.`);

// ---- on the phone: the card rises out of the ask bar, over light glass; Book it, and you're taken to the day it's on, where
// North is already working on it. × top left, a tap on the glass or a swipe down puts it away
export function MeetRise({ d, onClose, onBooked }) {
  return (<>
    <motion.i className="msheet-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }} onClick={onClose} />
    <motion.div className="mtc-rise" initial={{ opacity: 0, y: 40, scale: 0.96, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: 24, scale: 0.98, filter: "blur(4px)", transition: { duration: 0.22, ease: [0.32, 0.72, 0, 1] } }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.12 }}
      drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.5 }} dragSnapToOrigin onDragEnd={(_, i) => { if (i.offset.y > 80 || i.velocity.y > 500) onClose(); }}>
      {d.kind === "plan" ? <PlanCard plan={d.plan} onClose={onClose} onDone={onBooked} />
        : d.kind === "report" ? <ReportCard items={d.items} title={reportLine(d.items.length)} onClose={onClose} /> : d.kind === "task" || d.kind === "msg" ? <SendCard init={d} onClose={onClose} onSent={onBooked} /> : <MeetCard init={d} onClose={onClose} onBooked={onBooked} />}
    </motion.div></>);
}

// ---- tasks: "remind Paul to send the deck", "ask Jordan to update the forecast by Friday", "remind me to sign off the plan".
// When it's due: what you said, else before your next meeting with them (that's when you'd ask anyway), else tomorrow
const ME_N = () => (getWho() === "sam" ? "Sam" : "Beyonce");
const cap = (x) => (x ? x[0].toUpperCase() + x.slice(1) : x);
const DOWS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const WHEN_RE = /\s*\b(by |before |on |due )?(today|tonight|tomorrow|eod|end of (the )?day|this week|next week|(next )?(monday|tuesday|wednesday|thursday|friday))\b/gi;
function dueFrom(raw) {
  const t = raw.toLowerCase();
  if (/\b(today|tonight|eod|end of (the )?day)\b/.test(t)) return { off: 0, why: null };
  if (/\btomorrow\b/.test(t)) return { off: 1, why: null };
  if (/\bnext week\b/.test(t)) return { off: 7 - ((atOff(0).getDay() + 6) % 7), why: null };
  if (/\bthis week\b/.test(t)) return { off: Math.max(0, 5 - atOff(0).getDay()), why: null };
  const w = DOWS.findIndex((d) => new RegExp(`\\b${d}\\b`).test(t)); if (w >= 0) { let a = (w - atOff(0).getDay() + 7) % 7; if (/\bnext\b/.test(t)) a += 7; return { off: a, why: null }; }
  return null; }
// your next meeting they're in (the smallest one: a 1:1 beats the all-hands), in the next ten days
function nextWith(k) { let best = null;
  for (let o = 0; o <= 10; o++) for (const e of dayAgenda(o).items) { const who = (e.wk && e.wk.who) || [];
    if (!who.includes(k) || (o === 0 && e.start <= NOW_MIN)) continue; if (!best || o < best.off || (o === best.off && who.length < best.n)) best = { off: o, start: e.start, t: e.t, n: who.length }; if (best && best.off === o) break; }
  return best; }
// "tomorrow, before your 1:1": the day, and the meeting it belongs before (a 1:1 with the person it's for is just "your 1:1")
const dueLabel = (d, who = null) => { const day = dayName(d.off), b = d.before && who && NAMES[who] && d.before.includes(NAMES[who]) && /1:1/.test(d.before) ? "your 1:1" : d.before;
  return `${/^(Today|Tomorrow)$/.test(day) ? day.toLowerCase() : day}${b ? `, before ${b}` : ""}`; };
export function readTask(q, ctx = THIS) {
  const raw = String((q && q.text) || q || "").trim().replace(/[.!]+$/, ""); if (!raw || /\?$/.test(raw)) return null;
  const me = getWho(); let who = null, what = null, m;
  if ((m = raw.match(/\b(?:remind|ask|tell|have|get)\s+(\w+)\s+to\s+(.+)$/i))) { const k = m[1].toLowerCase(); if (k === "me" || k === "myself") who = "me"; else if (NAMES[k] && k !== me) who = k; else return null; what = m[2]; }
  else if ((m = raw.match(/^(?:please\s+)?(?:remind me|add (?:a )?task|make (?:a )?task|add (?:a )?to-?do|to-?do|task|i need to|i have to)\b(?:\s*(?:to|for me to|:|-))?\s+(.+)$/i))) { who = "me"; what = m[1]; }
  else return null;
  const due0 = dueFrom(what) || dueFrom(raw); what = what.replace(WHEN_RE, "").replace(/\s+/g, " ").trim();
  if (who !== "me") what = what.replace(/\bme\b/gi, ME_N()).replace(/\bmy\b/gi, `${ME_N()}’s`);
  what = cap(what.replace(/\b(this|that|it)\b(?! is)/i, (x) => (ctx && ctx.t ? ctx.t : x)));
  let due = due0 ? { ...due0 } : null;
  if (!due && who !== "me") { const n = nextWith(who); if (n) due = { off: n.off, start: n.start, before: n.t, why: null }; } // "before your 1:1" says why
  if (!due) due = { off: 1, why: "You didn’t say when: tomorrow" };
  return { kind: "task", who, what, due, ctx: ctx && ctx.full ? ctx : null }; }

// ---- messages: "tell Lisa it's approved", "let Heather know the plan's signed". North writes it out in full from what you
// said and what's in front of you, and sends it where you already talk with them (else a new conversation)
export const PEOPLE_CONVS = [["q1", "Q1 webinar for brokerages", ["heather", "jordan"]], ["deck", "Q1 webinar deck", ["paul", "jordan"]]];
// "ask Paul what our runway is", "remind Heather to send the plan", "check with Jordan if he can join Thursday": the question, put to them. It used to come
// back as something North doesn't have (overnight, Dec 26)
const ASKS = /^(?:(?:please|can you|could you)\s+)?(?:ask|remind|check with|find out from|nudge|chase)\s+((?:\w+)(?:(?:,\s*|\s+and\s+)\w+)*)\s+(to|for|if|whether|what|when|where|why|how|who|which|about|on)\b\s*(.*)$/i;
const askThem = (w, rest, rem) => { const y = (t) => t.replace(/\b(he|she|they)(['’]s| is| are|['’]re)\b/gi, "you’re").replace(/\b(he|she|they) has\b/gi, "you have").replace(/\b(he|she|they)\b/gi, "you").replace(/\b(his|her|their)\b/gi, "your"), t = y(rest); w = w.toLowerCase();
  if (w === "to") return rem ? `A reminder to ${t}.` : `Can you ${t}?`; if (w === "for") return `Can you send me ${t}?`;
  const can = /^(?:if|whether)$/.test(w) && /^you (can|could|will)\s+(.+)$/i.exec(t); return can ? `Can you ${can[2]}?` : `Can you tell me ${w} ${t}?`; };
export function readMessage(q, ctx = THIS) {
  const raw = String((q && q.text) || q || "").trim(); if (!raw) return null; const me = getWho();
  { const a = ASKS.exec(raw.replace(/[.!?]+$/, "")), ok = a && a[1].toLowerCase().split(/,\s*|\s+and\s+/).filter((k) => NAMES[k] && k !== me); if (a && ok.length && (a[3] || "").trim()) { if (/^(about|on)$/i.test(a[2])) return readMessage(`Draft a note to ${a[1]} about ${a[3]}`, ctx);
      const conv = PEOPLE_CONVS.find(([, , ppl]) => ppl.length === ok.length && ok.every((k) => ppl.includes(k))); return { kind: "msg", to: ok, text: askThem(a[2], a[3], /remind/i.test(raw)), conv: conv ? { key: conv[0], t: conv[1] } : null, ctx: null }; } }
  if (/\?$/.test(raw)) return null;
  // "draft a note to Jordan about Brightline", "write Paul a message about the deck": a note to someone, never the standing draft for Monday (overnight, Dec 25)
  const PPL = "((?:\\w+)(?:(?:,\\s*|\\s+and\\s+)\\w+)*)", NOTE = "(?:(?:a |an |the )?(?:quick |short )?(?:note|message|email|line|text|something))", ON = "(?:\\s+(about|on|saying(?: that)?|that)\\s+(.+))?$", GO = "^(?:please\\s+|can you\\s+)?(?:draft|write|send|make|put together)\\s+(?:me\\s+)?";
  const n = raw.replace(/[.!]+$/, "").match(new RegExp(`${GO}${NOTE}\\s+(?:to|for)\\s+${PPL}${ON}`, "i")) || raw.replace(/[.!]+$/, "").match(new RegExp(`${GO}${PPL}\\s+${NOTE}${ON}`, "i"));
  const m = n ? [0, n[1], n[3] ? `${/^(about|on)$/i.test(n[2]) ? "about " : ""}${n[3]}` : "about "] : raw.match(/^(?:please\s+)?(?:tell|message|ping|text|let|write to|update)\s+((?:\w+)(?:(?:,\s*|\s+and\s+)\w+)*)\s+(?:know\s+)?(?:that\s+)?(.+)$/i); if (!m) return null;
  const to = m[1].toLowerCase().split(/,\s*|\s+and\s+/).filter((k) => NAMES[k] && k !== me); if (!to.length || /^to\s/i.test(m[2])) return null;
  let text = m[2].trim().replace(/[.!]*$/, "");
  // "it's approved" about the thing in front of you says what it is; "I" stays you, it goes out as you
  if (ctx && ctx.t) text = text.replace(/^(it['’]s|it is|this is|that['’]s|that is)\b/i, `${cap(ctx.t)} is`);
  // only what it's about, not what to say: North writes it from what it knows of that, or leaves the words to you and asks for them ("About
  // Brightline." went out as the whole message; overnight, Dec 25)
  const ab = /^(?:about|on)\b\s*(.*)$/i.exec(text), subj = ab ? ab[1].trim() : null, from = ab ? noteOn(subj, to.length === 1 ? to[0] : null) : null;
  text = ab ? (from ? from.t : "") : `${cap(text)}.`;
  const conv = PEOPLE_CONVS.find(([, , ppl]) => ppl.length === to.length && to.every((k) => ppl.includes(k)));
  return { kind: "msg", to, text, conv: conv ? { key: conv[0], t: conv[1] } : null, ctx: ctx && ctx.full ? ctx : null, ...(ab ? { about: subj || null, from: from ? from.n : null } : {}) }; }
// where the thing stands today and one ask, in two or three plain sentences, as you'd write it to someone you work with
const NOTE_ASK = { quiet: (c) => `${c} hasn’t replied in 6 days. Can you reach them today?`, signoff: () => "Their CEO hasn’t signed off yet. Can you get 15 minutes with them this week?", security: () => "Their legal team wants our security docs before they sign. Where are they?",
  sponsor: () => "Their champion left, and nobody there owns it now. Do you know who runs operations?", procure: () => "It needs a vendor packet before it can sign. Can you send it this week?" };
// a file or a meeting, said the way you'd say it to someone ("The security packet for Coastline Brokers"; overnight, Dec 26: "a note to Paul about
// the webinar deck" came back as an empty card)
const FILE_W = /\b(deck|slides?|doc|plan|report|video|cut|template|packet|playbook|talk|story|agenda|proposal)s?\b/, MEET_W = /\b(meeting|sync|weekly|standup|prep|review|call|check-in|1:1|qbr)\b/;
const fileSaid = (x) => { if (x.nm) return x.nm; const [a, b] = x.t.split(" · "), low = (w) => (/^[A-Z][a-z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
  return /^Your /.test(a) ? `My ${a.slice(5)}` : !b ? `The ${low(a)}` : /^[a-z]/.test(b) ? `The ${a} ${b}` : `The ${low(a)} for ${b}`; };
const fileNote = (x, to) => { const n = fileSaid(x), st = x.st || "", now = (x.flow || []).find((f) => f[2] === "now"), mine = to && x.by === to, q = n.replace(/^(The|My)/, (w) => w.toLowerCase());
  if (now) return now[0] === to ? `${n} is waiting on your ${now[1].toLowerCase()}. Can you get to it today?` : `${n} is waiting on ${NAMES[now[0]] || "a"}’s ${now[1].toLowerCase()}. Can you help move it along?`;
  if (/your sign-off/.test(st)) return mine ? `I’m about to sign off ${q}. Is there anything I should know before I do?` : `${n} is with me to sign off. Can you read it first and tell me if anything looks off?`;
  if (/^Rough cut/.test(st)) return `${n} is a rough cut. Can you watch it and tell me what you’d change?`;
  const part = /^(\d+ of \d+ slides) drafted/.exec(st); if (part) return mine ? `${n} has ${part[1]} drafted. Do you need anything from me to finish the rest?` : `${n} has ${part[1]} drafted. Can you look at what’s there and leave your comments on it?`;
  if (/draft|agenda|open/i.test(st)) return mine ? `How close is ${q}? It’s still a draft, and I’d like to read it this week.` : `${n} is still a draft. Can you read it and leave your comments on it this week?`;
  return mine ? `I read ${q}. Can we take ten minutes to talk through what stands out?` : `${n} is ready. Can you read it and tell me what stands out to you?`; };
export function noteOn(subj, to) { const s = String(subj || "").toLowerCase(); if (!s) return null;
  if (FILE_W.test(s)) { const own = s.replace(new RegExp(FILE_W.source, "g"), " ").match(/[a-z0-9]{2,}/g) || [], x = own.length ? fileNamed(s) : null;
    if (x && !x.hidden && x.kind !== "Transcript" && x.kind !== "Account" && own.some((w) => !/^(the|my|our|your|that|this|new)$/.test(w) && x.t.toLowerCase().includes(w))) return { n: fileSaid(x).replace(/^The/, "the").replace(/^My/, "your"), t: fileNote(x, to) }; }
  if (MEET_W.test(s)) { const m = meetingSaid(`when is ${s} meeting`); if (m) return { n: m.topic, t: `${m.text} Is there anything you want to cover?` }; }
  if (/\bbrightline\b/.test(s)) return { n: "Brightline", t: "Brightline went from 42 seats to 30, and they renew Nov 14. Can you call them this week and find out what changed?" };
  // by its first word, unless another follows it that isn't its own ("Summit Key" isn't Summit Ridge Group)
  const d = DEALS.find((x) => { const L = x.n.toLowerCase(), h = new RegExp(`\\b${L.split(/[\s&]+/)[0]}\\b(?:[\\s&]+(\\w+))?`).exec(s); return h && (!h[1] || L.includes(h[1])); }); if (d) { const th = d.threats[0], nm = d.n;
    return { n: nm, t: `${nm} is $${d.arr}K and due to sign by ${d.close}. ${th && NOTE_ASK[th.k] ? NOTE_ASK[th.k](d.champ[0].split(" ")[0]) : "Is there anything you need from me to get it signed?"}` }; }
  const l = LANES.find((x) => new RegExp(`\\b${x[0].toLowerCase().replace("&", "&")}\\b`).test(s)), r = l && l[3][0], g = r && /^(pace|target) (.+)$/.exec(r[4] || "");
  if (l && g && r[2] != null && r[2] < 95) return { n: l[0], t: `${l[0]} is at ${r[1]} against a ${g[2]} ${g[1]} this month. What would it take to get it back on pace?` };
  if (l && g && r[2] != null) return { n: l[0], t: `${l[0]} is at ${r[1]} against a ${g[2]} ${g[1]} this month. What’s working, and can we do more of it?` };
  return null; }

// everything North can be asked to do, read in one place: the first that fits wins (a task's "to" beats a message)
// "Move the forecast call to 3pm", "Cancel my 10am": it's other people's time too, so North writes to whoever's in it, ready to send, and says when the
// meeting is so you know it has the right one ("Move Friday's QBR to 3pm" got Sam's move back to Outbound; overnight, Dec 26)
export function readMove(q) { const raw = String((q && q.text) || q || "").trim().replace(/[.!?]+$/, ""), m = /^(?:please\s+|can you\s+|could you\s+)?(move|push|shift|reschedule|cancel|skip|call off)\s+(?:my |the |our )?(.+)$/i.exec(raw); if (!m) return null;
  const cancel = /cancel|skip|call off/i.test(m[1]), sp = cancel ? [m[2]] : m[2].split(/\s+(?:to|until|till|back to|by)\s+(?!the (?:deck|list))/i), hit = meetingIn(sp[0]); if (!hit) return null; const [off, e] = hit, me = getWho(), who = ((e.wk && e.wk.who) || (e.m && e.m.weeks && e.m.weeks[0] && e.m.weeks[0].who) || []).filter((k) => NAMES[k] && k !== me && k !== "seth");
  if (!who.length) return null; const day = dayName(off), when = `${/^(Today|Tomorrow)$/.test(day) ? day.toLowerCase() : `on ${atOff(off).toLocaleDateString("en-US", { weekday: "long" })}`} at ${e.at}`, one = /1:1/.test(e.t) ? "our 1:1" : /^Monday/.test(e.t) ? `the ${e.t}` : `the ${e.t[0].toLowerCase()}${e.t.slice(1)}`, to = sp[1] ? sp[1].replace(/(\d)\s*(am|pm)\b/gi, (_, d, x) => `${d} ${x.toUpperCase()}`).replace(/\b(monday|tuesday|wednesday|thursday|friday)\b/gi, (x) => x[0].toUpperCase() + x.slice(1).toLowerCase()) : null;
  return { kind: "msg", to: who, conv: null, ctx: null, about: e.t, from: null, move: { t: one[0].toUpperCase() + one.slice(1), when }, text: cancel ? `I need to cancel ${one} ${when}. Send me anything that can’t wait and I’ll answer it today.` : `Can we move ${one} ${when} to ${to || "another time this week"}? Tell me if that doesn’t work for you.` }; }
export function readAct(q, ctx = THIS) { return readMove(q) || readTask(q, ctx) || readMessage(q, ctx) || readMeeting(q, ctx); }
export const actLine = (d) => {
  if (d.kind === "task") return d.who === "me" ? null : d.due.before ? "Here it is, due before you next see them. Change anything, then send it." : "Here it is. Change anything, then send it.";
  if (d.kind === "msg" && d.move) return `${d.move.t} is ${d.move.when}. This goes to ${list(d.to.map((k) => NAMES[k]))}. Change anything, then send it.`;
  if (d.kind === "msg" && d.from) return `Here’s a draft, from where ${d.from} stands today. Change anything, then send it.`;
  if (d.kind === "msg" && d.about !== undefined && !d.text) return d.about ? `What do you want to tell ${list(d.to.map((k) => NAMES[k]))} about ${d.about}?` : `What do you want to tell ${list(d.to.map((k) => NAMES[k]))}?`;
  if (d.kind === "msg") return d.conv ? `Here it is, going to your conversation with ${list(d.to.map((k) => NAMES[k]))}. Change anything, then send it.` : "Here it is. Change anything, then send it.";
  return lineFor(d); };
// a task only you will see just happens (it's yours to undo); one for someone else is checked first, like a message
export const keepTask = (d) => addTask({ who: "me", what: d.what, due: d.due });

// ---- the card for something that goes to someone: a task on their list or a message. Same tray card as the meeting: on the
// paper who it's for, what (type to change), when or where; the foot sends it, then shows it going, then that it's there
const DUE_OPTS = (d) => { const out = [{ off: 0 }, { off: 1 }]; const fri = Math.max(2, 5 - atOff(0).getDay()); out.push({ off: fri }); if (d.who !== "me") { const n = nextWith(d.who); if (n) out.push({ off: n.off, start: n.start, before: n.t }); }
  return out.filter((x, i, a) => a.findIndex((y) => y.off === x.off && y.before === x.before) === i); };
export function SendCard({ init, sent: s0 = null, onSent, onSee, onClose }) {
  const [d, setD] = useState(init), [pick, setPick] = useState(false), [sent, setSent] = useState(s0), [, tick] = useState(0);
  const step = sent ? stepOf(TASKS.find((x) => x.k === sent.k) || sent) : null, task = d.kind === "task";
  useEffect(() => { if (!step) return; const t = setInterval(() => tick((v) => v + 1), 250); return () => clearInterval(t); }, [!!step]);
  const to = task ? [d.who] : d.to, names = list(to.map((k) => NAMES[k]));
  const go = () => { if (sent) return; const r = addTask(task ? { who: d.who, what: d.what, due: d.due, steps: [`Sending it to ${names}`, `Adding it to ${names}’s list`] }
      : { who: null, msg: true, to: d.to, what: d.text, steps: [`Sending to ${names}`] }); setSent(r); setPick(false); onSent && onSent(r, d); };
  useEffect(() => { if (!onClose) return; const k = (e) => { if (e.key === "Escape") onClose(); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  const lock = !!sent;
  return (
    <div className={`mtc${lock ? " is-booked" : ""}`}>
      <div className="mtc-p">
        {onClose && !lock && <button type="button" className="mtc-x" aria-label="Close" onClick={onClose}>{X}</button>}
        <div className="mtc-to">{to.map((k) => <Av key={k} k={k} size={28} />)}<b>{task ? `For ${names}` : `To ${names}`}</b></div>
        {lock ? <p className="mtc-body">{task ? d.what : d.text}</p>
          : task ? <GrowField className="mtc-t mtc-what" value={d.what} aria-label="The task" onChange={(e) => setD({ ...d, what: e.target.value })} />
          : <LetterField className="mtc-body mtc-ed" value={d.text} rows={3} placeholder="Say it your way…" aria-label="The message" onChange={(e) => setD({ ...d, text: e.target.value })} />}
        {task ? <>
          <button type="button" className="mtc-when" aria-expanded={pick} disabled={lock} onClick={() => setPick(!pick)}><b>Due {dueLabel(d.due, d.who)}</b>{d.due.why && !lock && <span>{d.due.why}</span>}</button>
          <AnimatePresence initial={false}>{pick && !lock && <motion.div key="pk" className="mtc-pick" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
            <div className="mtc-slots">{DUE_OPTS(d).map((o) => <button key={`${o.off}-${o.before || ""}`} type="button" aria-pressed={o.off === d.due.off && o.before === d.due.before} onClick={() => { setD({ ...d, due: { ...o, why: null } }); setPick(false); }}>{(() => { const x = dueLabel(o, d.who); return x[0].toUpperCase() + x.slice(1); })()}</button>)}</div>
          </motion.div>}</AnimatePresence></>
          : <p className="mtc-where">{d.conv ? `In ${d.conv.t}` : "A new conversation"}</p>}
        {d.ctx && <p className="mtc-att">{CHART}<span>{d.ctx.full}</span></p>}
      </div>
      {!sent ? <button type="button" className="mtc-go" disabled={task ? !d.what.trim() : !d.text.trim()} onClick={go}><span>Send to {names}</span>{GO}</button>
        : step ? <div className="mtc-go is-work" role="status"><span><LetterLight text={step} pass={1.9} /></span><i className="mtc-ds"><DotSphere run seed={sent.k} size={18} /></i></div>
        : <button type="button" className="mtc-go is-done" onClick={() => onSee && onSee(sent, d)}><span>{task ? `${names} has it` : "Sent"}{onSee ? (task ? ": see it on your day" : ": open the conversation") : ""}</span>{onSee ? GO : DONE}</button>}
    </div>);
}
export { dueLabel };
