// ---- say the verb, North brings the rest (DESIGN-RULES: every action, every screen, every conversation). Meetings first.
// "set up a meeting about this chart", "add a meeting with Paul and Jordan, first time we're all free", "grab 15 with Lisa
// tomorrow": North reads what it can from the words, fills every gap from context (what's on screen or what the conversation is
// about, who owns that, everyone's calendars), and asks only what it can't guess, inline. A meeting reaches other people, so it
// shows as one card first (each guess tappable, each person with why they're there); Book it does it, and the work shows where it
// lands: pencilled in, the working mark, the step lit up, filled in when the invites are out.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence, animate } from "motion/react";
import { dayAgenda, NOW_MIN, TODAY, Seg2 } from "./meetings.jsx";
import { Av, DotSphere, LetterLight } from "./goals.jsx";
import { BOOKED, book, workOf, TASKS, addTask, dropTask, stepOf } from "./booked.js";
import { getWho } from "./seat.js";
import { AGENTS, Orb } from "./agents.jsx";
import { Stack } from "./stack.jsx";
import { useSayPage } from "./needs-voice.js";
import { SPEC } from "./motion-spec.js";

const EASE = [0.22, 1, 0.36, 1];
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
  const abT = ab && !(c && /^(the |this |that |our |my )?(it|this|that|one|deck|chart|doc|document|plan|number|numbers|goal|draft|file|slides)$/i.test(ab[1].trim())) ? ab[1].trim() : null;
  const about = abT || (c && (/\b(this|that|it)\b/i.test(raw) || ab) ? c.t : null) || (c && !who.some((w) => !w.why) ? c.t : null);
  return draftFrom({ raw, who, dur, from, to, fixed, about, ctx: about && c && about === c.t ? c : null }); }
function draftFrom({ who, dur, from, to, fixed, about, ctx }) {
  const ks = who.map((w) => w.k), slot = fixed != null ? { off: from || (fixed <= NOW_MIN ? 1 : 0), start: fixed } : freeSlots(ks, dur, from, to)[0] || freeSlots(ks, dur, 0, 30)[0];
  // a meeting about a chart is its review ("NRR review"), and the chart (with its number) goes with it
  const chart = ctx && (ctx.kind === "chart" || ctx.kind === "point") && about === ctx.t, cap = (x) => x[0].toUpperCase() + x.slice(1);
  return { about, ctx, t: about ? (chart ? `${cap(about)} review` : cap(about)) : null, who, dur, slot, slotWhy: fixed != null ? "asked" : "first", from, to, ask: !who.length }; }
// North's one line above the card: what it filled in, so the guesses are never silent
export const lineFor = (d) => { const g = d.who.filter((w) => w.why);
  if (d.ask) return "I couldn't tell who should be there.";
  if (g.length && g.every((w) => w.why === "In this conversation")) return "Here it is, with everyone in this conversation. Change anything, then book it.";
  if (g.length) return `Here it is. I added who owns ${d.ctx ? d.ctx.t : "this"}; change anything, then book it.`;
  return "Here it is. Change anything, then book it."; };
export const titleOf = (d) => d.t || (d.who.length ? `With ${list(d.who.map((w) => NAMES[w.k]))}` : "New meeting");

// ---- the card: the meeting before it's booked, the same on the phone and desktop. On the paper: its name (type to change),
// when (tap for other times and how long), who and why each is there (tap to take someone off, or add someone), what it's
// about (the chart goes with it). The foot is its one move, Book it. Booked, the foot shows North at work, then says it's done
const X = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7" /></svg>;
const PLUS = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M7 2.5v9M2.5 7h9" /></svg>;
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
  const why = d.slotWhy === "asked" ? null : d.who.length === 1 ? "First time you're both free" : d.who.length ? "First time you're all free" : null;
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
const whole = (t) => String(t).split(/(\S+-\S+)/).map((w, i) => (i % 2 ? <span key={i} className="plc-nw">{w}</span> : w));
// a face where it's needed: a person is their photo, an agent its character
const Taker = ({ k, size, live }) => (AGENTS[k] ? <Orb id={k} size={size} live={live} /> : <Av k={k} size={size} />);
// handing off: one motion, two sizes (Seth, Dec 20: "an individual one and a batch one. Also it needs to be unified. Too steppy and
// not morphing"; before that: nothing travels over the card, nothing pops on, "why it's happening or what it leads to", "Intelligent
// Apple like"). Built the way Apple Intelligence changes text in place (Writing Tools: a light over what it's working on, the old
// words leave in its wake, the result comes in where they were) and the way iOS gathers notifications into one stack:
// - A row: North's light (LetterLight, the shimmer in-progress work wears) crosses it and the task's words go out in its wake; the
//   light leaves only the person's name, which rises into "Caleb has it" ("Orin's on it") as their face comes into focus where the
//   number was. Nothing arrives from nowhere: the name was in the row, the face takes the number's place.
// - Then it folds into the line at the foot of the list that holds everything handed off: the row closes up as the line opens,
//   its face coming into focus among the line's faces, and the line says who has them. Tap the line and they fan back out.
//   (Faces don't fly from the rows to the line: in a scrolling conversation a shared-layout move drew them across the page.)
// - One: a row's own arrow (on the phone, in its details) hands just that one off. All: Hand off 1-6 sends one light down the
//   whole list as a single wave, each row turning as the light reaches it, and they all fold into the line together.
export const sentLine = (k) => (AGENTS[k] ? `${whoN(k)}\u2019s on it` : `${whoN(k)} has it`);
const SOFT = [0.32, 0.72, 0, 1]; // glide: fast away, long soft landing
// the row's own words at rest: North's words colour, so the light starts and ends on the colour the title already is
const WORDS = [35, 37, 40];
// who has them, said once: one, two, three by name; past that the first two and how many more
const haveLine = (ks) => { const ns = ks.map(whoN);
  if (ks.length === 1) return sentLine(ks[0]);
  const list = ns.length <= 3 ? `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}` : `${ns[0]}, ${ns[1]} and ${ns.length - 2} more`;
  return `${list} have them`; };
const CHEV = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 5.5 7 9l3.5-3.5" /></svg>;
const Sent = ({ k }) => {
  const nm = useRef(null), D = SAY.gather[1][0], agent = !!AGENTS[k], name = whoN(k);
  // the name moves from where it was to where it lands (measured, then let go, before the first paint): one word, moving
  useLayoutEffect(() => { const to = nm.current, row = to && to.closest("li"); if (!row) return;
    const kept = [...row.querySelectorAll(".mtc-nm b [data-keep]")], em = row.querySelector(".mtc-nm em");
    const src = kept.length ? kept : em ? [em] : []; if (!src.length) return;
    const a = src[0].getBoundingClientRect(), t = to.getBoundingClientRect();
    const sc = parseFloat(getComputedStyle(src[0]).fontSize) / parseFloat(getComputedStyle(to).fontSize), col = getComputedStyle(src[0]).color;
    const dx = a.left - t.left, dy = (a.top + a.height / 2) - (t.top + t.height / 2);
    src.forEach((e) => { e.style.opacity = "0"; });
    to.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`; to.style.color = col;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { to.style.transform = ""; to.style.color = ""; return; }
    const an = animate(to, { x: [dx, 0], y: [dy, 0], scale: [sc, 1], color: [col, `rgb(${WORDS})`] }, { duration: D, ease: SOFT });
    an.then(() => { to.style.transform = ""; to.style.color = ""; }); return () => an.stop(); }, []);
  const soft = { initial: { opacity: 0, filter: "blur(4px)" }, animate: { opacity: 1, filter: "blur(0px)" }, transition: { duration: D, ease: SOFT } };
  return (
    <span className="plc-sent" role="status" aria-label={sentLine(k)}>
      <motion.span className="plc-sent-f" initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: D, ease: SOFT }}><Taker k={k} size={20} live={agent} /></motion.span>
      <b aria-hidden="true"><span ref={nm} className="plc-sent-n">{name}</span><motion.span {...soft}>{agent ? "\u2019s on it" : "\u00a0has it"}</motion.span></b>
    </span>);
};
export function PlanCard({ plan, done: d0 = null, onDone, onClose }) {
  const [kept, setKept] = useState([]), [fin, setFin] = useState(d0), t = useRef([]);
  // mor: rows turning (lit, then has); gone: what's been handed off, in the line at the list's foot; busy: all of them going
  const [mor, setMor] = useState({}), [gone, setGone] = useState(() => (d0 && d0.came) || []), [busy, setBusy] = useState(false), [fan, setFan] = useState(false);
  const [peek, setPeek] = useState(null), peekT = useRef(0), rootR = useRef(null), goneR = useRef(gone);
  goneR.current = gone;
  const take = plan.take.filter((x) => !kept.includes(x.k)), yours = [...plan.take.filter((x) => kept.includes(x.k)), ...plan.yours];
  const left = take.filter((x) => !gone.some((g) => g.k === x.k));
  const lock = busy || !!fin, going = busy && !fin;
  useEffect(() => () => { t.current.forEach(clearTimeout); clearTimeout(peekT.current); }, []);
  const later = (ms, f) => t.current.push(setTimeout(f, ms));
  const phase = (k, p) => setMor((m) => ({ ...m, [k]: p }));
  const TURN = SAY.shine[1][0] * 0.8 * 1000, LAND = (SAY.gather[1][0] + SAY.sentHold[1][0]) * 1000;
  // a row turns: the light, then who has it (the hand-off itself happens here); returns what came of it
  const turn = (x, at, came) => { later(at, () => phase(x.k, "lit"));
    later(at + TURN, () => { let said = null; try { said = x.act(); } catch (e) {} phase(x.k, "has");
      came.push({ k: x.k, by: x.by, does: x.does, now: x.now || (typeof said === "string" ? said : x.does), next: x.next || null, thing: x.thing || null }); }); };
  // everything turned folds into the line; once nothing's left to hand off, North says it'll come back on them
  const fold = (came, after) => { dispatchEvent(new Event("north:unstick")); // the conversation holds still while the card folds, so faces fold into place, not past it
    setGone((g) => [...g, ...came.filter((c) => !g.some((y) => y.k === c.k))]); setPeek(null);
    later(SAY.fold[1][0] * 1000, () => { setMor((m) => { const n = { ...m }; came.forEach((c) => delete n[c.k]); return n; }); after && after(); }); };
  const finish = () => { const all = goneR.current, r = { n: all.length, left: yours.length, came: all }; setBusy(false); setFin(r); later(SAY.settle[1][0] * 1000, () => onDone && onDone(r)); };
  const go = () => { if (lock || !left.length) return null; const list = left, came = [], W = SAY.wave[1][0] * 1000; setBusy(true); setPeek(null);
    list.forEach((x, i) => turn(x, i * W, came));
    later((list.length - 1) * W + TURN + LAND, () => fold(came, finish));
    return `Handing off ${list.length === 1 ? "it" : `all ${list.length}`}`; };
  const one = (x) => { if (lock || mor[x.k]) return; const came = [], last = left.length === 1; setPeek(null); if (last) setBusy(true);
    turn(x, 0, came); later(TURN + LAND, () => fold(came, last ? finish : null)); };
  useSayPage({ k: plan.k, t: "the plan", plan: true, act: go, close: onClose }, !lock);
  useEffect(() => { const k = (e) => { if (e.key === "Escape" && onClose && !lock) onClose();
    else if (e.key === "Enter" && !e.shiftKey && !lock && document.activeElement && document.activeElement.closest(".plc") && document.activeElement.tagName !== "BUTTON") { e.preventDefault(); go(); } };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); });
  // keeping one: the row moves down to Still yours and the card grows where it is; the chat stops following its bottom, so the
  // conversation never slides up under your pointer (Seth, Dec 20: "the entire thing moves up the page. that's not natural")
  const keep = (k) => { dispatchEvent(new Event("north:unstick")); setPeek(null); setKept((K) => [...K, k]); };
  // a Still yours row opens where you act on it: on the phone, its call; from the chat, the chat steps away to Your Day and it
  // opens there (Seth, Dec 20: "whats suppose to happen if i click still yours")
  const openIt = (x) => { if (onClose) { if (!x.open) return; onClose(); setTimeout(x.open, 320); return; }
    dispatchEvent(new CustomEvent("north:go", { detail: "meetings" })); setTimeout(() => dispatchEvent(new CustomEvent("north:open-need", { detail: x.k })), 700); };
  // why, and what happens: on a pointer, it shows over the rows below when you rest on one; on the phone, a tap opens it in the row
  // (Seth, Dec 20: "there should be a hover over it that opens and gives more details")
  const phone = () => !!(rootR.current && rootR.current.closest(".mx"));
  const rest = (k) => { if (lock || mor[k] || phone()) return; clearTimeout(peekT.current); peekT.current = setTimeout(() => setPeek(k), 320); };
  const leave = () => { if (phone()) return; clearTimeout(peekT.current); setPeek(null); };
  const tap = (k) => { if (lock || mor[k] || !phone()) return; setPeek((p) => (p === k ? null : k)); };
  // the reason in the row's words, what happens after in its detail: no numbers, so it never reads as a list inside the numbered list
  const Why = ({ x }) => <><p className="plc-why">{x.why}</p>{x.steps && x.steps.length > 0 && <div className="plc-steps">{x.steps.map((st, j) => <p key={j}>{st[1]}</p>)}</div>}</>;
  const shown = fin ? [] : left, takers = [...new Set(gone.map((c) => c.by).filter(Boolean))];
  return (
    <div ref={rootR} className={`mtc plc${lock ? " is-booked" : ""}`}>
      <AnimatePresence initial={false}>{(shown.length > 0 || yours.length > 0 || gone.length > 0 || !fin) && <motion.div key="p" className="mtc-p" exit={{ height: 0, opacity: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden" }} transition={{ duration: 0.32, ease: EASE }}>
        {/* risen on the phone there's no line from North above it, so the card says what it is. Its × is the last thing on the
            title's row, laid out like a row's ×, so the two stand in one column by construction (Seth, Dec 20: "the x's dont line up") */}
        {onClose ? <div className="plc-hd"><b className="mtc-t plc-t">{shown.length > 0 ? "Here’s who’d take each one." : gone.length > 0 ? "Here’s where they went." : "What’s still yours."}</b>
            {!going && <button type="button" className="mtc-x" aria-label="Close" onClick={onClose}>{X}</button>}</div> : null}
        {/* what North hands off needs no heading: its move says it. What's still yours is named */}
        <ul className="mtc-who plc-take">
          <AnimatePresence initial={false}>{shown.map((x, i) => <motion.li key={x.k} data-k={x.k} layout="position" className={`${peek === x.k ? "is-peek" : ""}${mor[x.k] ? " is-turning" : ""}`}
            initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, layout: { duration: SAY.fold[1][0], ease: SOFT } }}
            exit={mor[x.k] ? { opacity: 0, height: 0, minHeight: 0, paddingTop: 0, paddingBottom: 0, y: -10, scale: 0.98, overflow: "hidden", transition: { duration: SAY.fold[1][0], ease: SOFT } }
              : { opacity: 0, height: 0, minHeight: 0, paddingTop: 0, paddingBottom: 0, overflow: "hidden", transition: { duration: 0.28, ease: EASE } }}
            onMouseEnter={() => rest(x.k)} onMouseLeave={leave}>
            {/* who takes it, said once: the line's own words when they already name them ("Let Jordan offer…"), else under it */}
            <span className="mtc-nm" onClick={() => tap(x.k)}>
              <i className="plc-n" aria-hidden="true" style={mor[x.k] ? { opacity: 0, transition: `opacity ${SAY.shine[1][0] * 0.4}s ease-out` } : null}>{i + 1}</i>
              <b>{mor[x.k] ? <LetterLight text={x.does} pass={SAY.shine[1][0]} once wake base={WORDS} ease="glide" keep={x.does.includes(whoN(x.by)) ? [x.does.indexOf(whoN(x.by)), x.does.indexOf(whoN(x.by)) + whoN(x.by).length] : null} /> : whole(x.does)}</b>{!x.does.includes(whoN(x.by)) && <em>{whoN(x.by)}</em>}
              <AnimatePresence initial={false}>{peek === x.k && phone() && x.why && <motion.span key="w" className="plc-in" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.26, ease: EASE }}><Why x={x} />
                {x.by && <button type="button" className="plc-one-t" onClick={(e) => { e.stopPropagation(); one(x); }}>Hand off just this one</button>}</motion.span>}</AnimatePresence></span>
            {/* the row's own moves, on the right: hand just this one off (shows on hover), or keep it yours. Once it's turning they
                step away and nothing takes their place: handing it off isn't doing it, so no tick */}
            {lock || mor[x.k] ? <i className="plc-st" aria-hidden="true" />
              : <span className="plc-mv">{x.by && <button type="button" className="plc-one" aria-label={`Hand off “${x.does}” now`} title="Hand off just this one" onClick={() => one(x)}>{GO}</button>}
                <button type="button" className="mtc-rm" aria-label={`Keep “${x.does}” yours`} title="Keep it yours" onClick={() => keep(x.k)}>{X}</button></span>}
            {mor[x.k] === "has" && x.by && <Sent k={x.by} />}
            <AnimatePresence>{peek === x.k && !phone() && x.why && <motion.div key="t" className="tip plc-peek" role="tooltip" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.2, ease: EASE }}><Why x={x} /></motion.div>}</AnimatePresence>
          </motion.li>)}
          {/* the line everything handed off folds into: their faces, who has them; tap to fan them out */}
          {gone.length > 0 && <motion.li key="gone" className="plc-gone" layout="position" initial={{ opacity: 0, height: 0, minHeight: 0 }} animate={{ opacity: 1, height: "auto", minHeight: 48 }} transition={{ duration: SAY.fold[1][0], ease: SOFT, layout: { duration: SAY.fold[1][0], ease: SOFT } }}>
            <button type="button" className="plc-gone-b" aria-expanded={fan} onClick={() => setFan((f) => !f)}>
              <Stack ids={takers} size={20} face={(k, sz) => <motion.span className="plc-gf" initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: SAY.fold[1][0], ease: SOFT }}><Taker k={k} size={sz} live={!!AGENTS[k]} /></motion.span>} />
              <b>{haveLine(takers)}</b><i className={`plc-chev${fan ? " is-on" : ""}`}>{CHEV}</i></button>
            <AnimatePresence initial={false}>{fan && <motion.ul key="f" className="plc-fan" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.34, ease: SOFT }}>
              {gone.map((c) => <li key={c.k}><Taker k={c.by} size={20} live={!!AGENTS[c.by]} /><span><b>{sentLine(c.by)}</b><em>{c.does}</em></span></li>)}</motion.ul>}</AnimatePresence>
          </motion.li>}</AnimatePresence>
        </ul>
        <AnimatePresence initial={false}>{yours.length > 0 && <motion.div key="y" className="plc-ys" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} style={{ overflow: "hidden" }}>
          {/* risen with nothing else on the card, the title already says it ("What's still yours."), so the label goes */}
          <AnimatePresence initial={false}>{!(onClose && shown.length === 0 && gone.length === 0) && <motion.p key="h" className="mtc-q plc-h" exit={{ height: 0, opacity: 0, marginTop: 0, overflow: "hidden" }} transition={{ duration: 0.28, ease: EASE }}>Still yours</motion.p>}</AnimatePresence>
          <ul className="mtc-add plc-yours"><AnimatePresence initial={false}>{yours.map((x) => <motion.li key={x.k} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} style={{ overflow: "hidden" }}>
            {/* the same words it had above: keeping it doesn't change what it is */}
            {(onClose ? x.open : true) ? <button type="button" onClick={() => openIt(x)}><b>{whole(x.can ? x.does : x.t)}</b><i>{GO}</i></button>
              : <span><b>{whole(x.can ? x.does : x.t)}</b></span>}</motion.li>)}</AnimatePresence></ul></motion.div>}</AnimatePresence>
      </motion.div>}</AnimatePresence>
      {/* the move names the rows it hands off by their numbers, so it never reads as everything on the card, Still yours included
          (Seth, Dec 20: "if i hand off all 7 does that include mine too?"). An arrow, as on Book it and Send: it says "do this" */}
      {!lock ? <button type="button" className="mtc-go" disabled={!left.length} onClick={go}><span>{left.length > 2 ? `Hand off 1–${left.length}` : left.length === 2 ? "Hand off 1 and 2" : "Hand it off"}</span>{GO}</button>
        : going ? <div className="mtc-go is-work" role="status"><span><LetterLight text="Handing off" pass={1.9} /></span><i className="mtc-ds"><DotSphere run seed={plan.k} size={18} /></i></div>
        : <div className="mtc-go is-done" role="status"><span>{fin && fin.n > 1 ? `Handed off ${fin.n}` : "Handed off"}</span></div>}
    </div>);
}

// what came of it (Seth, Dec 20: "i say go do 4 tasks. the four tasks are done ... some system that we can easily reuse as a card").
// One card for work coming back: each row is where it stands, its state in its own words with what it's about named ("Offer sent
// to Brightline. Waiting on their answer"), never the task read back (Seth, Dec 20: "im reading this as a description of the task
// not the actual outcome or where it stands"); under it, when North comes back to it. Most hand-offs have started, not finished. The thing itself (a list, an email,
// a meeting) only when there is one; never one made up to fill the card
export function ReportCard({ items, title, onClose }) {
  // the thing opens where it lives: an agent's finished work opens as that work (Work's own view), and only when it's there
  const jobOf = (th) => { const A = typeof window !== "undefined" && window.__northAgents; return th && th.job && A ? A.jobs().find((j) => j.t === th.job) || null : null; };
  const openThing = (th) => { const j = jobOf(th); if (!j) return; const go = () => dispatchEvent(new CustomEvent("north:open-job", { detail: { id: j.id } }));
    if (onClose) { onClose(); setTimeout(go, 320); } else go(); };
  return (
    <div className="mtc plc rpc">
      <div className="mtc-p">
        {onClose && <div className="plc-hd"><b className="mtc-t plc-t">{title}</b><button type="button" className="mtc-x" aria-label="Close" onClick={onClose}>{X}</button></div>}
        <ul className="mtc-who plc-take">{items.map((x, i) => <motion.li key={x.k} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay: 0.08 * i }}>
          <span className="mtc-nm"><i className="plc-n" aria-hidden="true">{i + 1}</i><b>{whole(x.now)}</b>{x.next && <em>{whole(x.next)}</em>}</span>
          {jobOf(x.thing) && <button type="button" className="rpc-it" onClick={() => openThing(x.thing)}><span>{x.thing.l}</span><i>{GO}</i></button>}
        </motion.li>)}</ul>
      </div>
    </div>);
}
// the line North says over it: where they stand, never "done" for what has only started
export const reportLine = (n) => (n === 1 ? "Here’s where it stands." : `Here’s where the ${n} stand.`);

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
  if (!due) due = { off: 1, why: "You didn't say when: tomorrow" };
  return { kind: "task", who, what, due, ctx: ctx && ctx.full ? ctx : null }; }

// ---- messages: "tell Lisa it's approved", "let Heather know the plan's signed". North writes it out in full from what you
// said and what's in front of you, and sends it where you already talk with them (else a new conversation)
export const PEOPLE_CONVS = [["q1", "Q1 webinar for brokerages", ["heather", "jordan"]], ["deck", "Q1 webinar deck", ["paul", "jordan"]]];
export function readMessage(q, ctx = THIS) {
  const raw = String((q && q.text) || q || "").trim(); if (!raw || /\?$/.test(raw)) return null; const me = getWho();
  const m = raw.match(/^(?:please\s+)?(?:tell|message|ping|text|let|write to|update)\s+((?:\w+)(?:(?:,\s*|\s+and\s+)\w+)*)\s+(?:know\s+)?(?:that\s+)?(.+)$/i); if (!m) return null;
  const to = m[1].toLowerCase().split(/,\s*|\s+and\s+/).filter((k) => NAMES[k] && k !== me); if (!to.length || /^to\s/i.test(m[2])) return null;
  let text = m[2].trim().replace(/[.!]*$/, "");
  // "it's approved" about the thing in front of you says what it is; "I" stays you, it goes out as you
  if (ctx && ctx.t) text = text.replace(/^(it's|it is|this is|that's|that is)\b/i, `${cap(ctx.t)} is`);
  text = `${cap(text)}.`;
  const conv = PEOPLE_CONVS.find(([, , ppl]) => ppl.length === to.length && to.every((k) => ppl.includes(k)));
  return { kind: "msg", to, text, conv: conv ? { key: conv[0], t: conv[1] } : null, ctx: ctx && ctx.full ? ctx : null }; }

// everything North can be asked to do, read in one place: the first that fits wins (a task's "to" beats a message)
export function readAct(q, ctx = THIS) { return readTask(q, ctx) || readMessage(q, ctx) || readMeeting(q, ctx); }
export const actLine = (d) => {
  if (d.kind === "task") return d.who === "me" ? null : d.due.before ? "Here it is, due before you next see them. Change anything, then send it." : "Here it is. Change anything, then send it.";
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
          : task ? <input className="mtc-t mtc-what" value={d.what} aria-label="The task" onChange={(e) => setD({ ...d, what: e.target.value })} />
          : <textarea className="mtc-body mtc-ed" value={d.text} rows={3} aria-label="The message" onChange={(e) => setD({ ...d, text: e.target.value })} />}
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
