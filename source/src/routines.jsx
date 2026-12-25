// Routines: North notices you doing the same thing again and offers to take it on, as a card you can read in ten seconds.
// It shows what it noticed, what it would do, when, who sees it, and a real preview (what it would have done with work in
// front of you right now). Change it in plain words, or say not this. Approve is one click: it turns on and runs on the
// deck in front of you; Turn off is always there.
import { LongText } from "./longtext.jsx";
import React, { useEffect, useRef, useState } from "react";
import { H } from "./heavy.js";
import { createPortal } from "react-dom";
import { Field } from "./forms.jsx";
import { motion, AnimatePresence } from "motion/react";
import { SlideThumb, addPin, showFile, Preview } from "./files.jsx";
import { shareSeatFile } from "./field.jsx";
import { talk, PEOPLE } from "./team-talk.js";
import { AGENTS, AgentMark } from "./agents.jsx";
import { getWho, useWho, SEATS } from "./seat.js";
import { headcount } from "./team-roster.js";
import { SPEC } from "./motion-spec.js";
const SETTLE = { duration: SPEC.open[1].content[1].duration, ease: SPEC.open[1].content[1].ease }; // "Details settle in": a line that arrives on a page already open

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const R = { list: {}, subs: new Set() };
const ping = () => R.subs.forEach((f) => f());
export const routineSet = (id, patch) => { R.list[id] = { ...R.list[id], ...(typeof patch === "function" ? patch(R.list[id]) : patch) }; ping(); };
export function useRoutine(id) { const [, f] = useState(0); useEffect(() => { const s = () => f((v) => v + 1); R.subs.add(s); return () => R.subs.delete(s); }, []); return R.list[id]; }
export const ROUTINES = R.list;
// a routine is the person's own: North built it from what they do (Seth, Dec 16), so it shows on their Agents page and
// answers to them, never to anyone else's seat. One made before seats were told apart is leadership's (Seth's seat)
export const mine = (r, w = getWho()) => !!r && (r.owner || "seth") === w;
// sharing one hands its owner's team the routine as an offer (Approve, Edit it, ×): theirs to take, a copy each, never turned on for
// them. The shared ones are the company's playbook, and the only routines leadership sees besides its own (Seth, Dec 16)
export const ownerName = (r) => (SEATS[r.owner] || { n: "Leadership" }).n;
export const shareTeam = (r) => (SEATS[r.owner || getWho()] || {}).dept || null;
export const spread = (r) => r.shared && `${r.shared.users} of ${headcount(r.shared.team)} use it`; /* of the team it was shared with, named beside it */
export const shareRoutine = (id) => { const r = R.list[id], team = shareTeam(r); if (team) routineSet(id, { shared: { team, since: "Just now", users: 0 } }); };
// every routine, live: a page that lists them re-renders when one changes (turned on or off, changed, approved)
export function useRoutines() { const [, f] = useState(0); useEffect(() => { const s = () => f((v) => v + 1); R.subs.add(s); return () => R.subs.delete(s); }, []); return Object.values(R.list).filter(Boolean); }
// Sam's routines already running (sample). Each starts from a moment, not a clock, and shows what it last did. Their work is
// in motion on Home under In progress; Promise keeper is silent because nothing is at risk (that's the point of it)
// whens are the moments a routine starts from. No preset filters ("Only deals over $20K"): a routine is what you already do a
// lot, so it comes as you do it, and narrowing it is yours to say, in its own words (Seth, Dec 16: "it's up to them if they want
// those filters")
const SEED = [
  { id: "newclient", t: "New client kit", agent: "orin", crew: ["orin", "calvin", "riley"], stage: "on", when: "When a new brokerage books a demo", last: "Crescent Realty Group’s kit is ready", piece: "rt-newclient",
    about: "Three things to do before the call, and your deck rebuilt for the brokerage you’re meeting.",
    brief: "Get me ready for the call. Turn what you find into three things to do before it, each with the reason, and rebuild my deck for this brokerage: their name, their size and the customer story closest to theirs. Leave out anything that wouldn’t change how I run the call.",
    roles: { orin: "What they looked at", calvin: "The customer most like them", riley: "How they buy" },
    whens: ["When a new brokerage books a demo", "When a demo is two days out"], sees: "A private draft, from you", seeOpts: ["A private draft, from you", "Shared with the deal’s team"],
    checks: [["Pages they opened on our site", "orin"], ["The customer most like them", "calvin"], ["Who signs, from their last software buy", "riley"]],
    runs: [["Crescent Realty Group", "Today", "3 to-dos, deck tailored"], ["Lakeshore Home Partners", "Nov 3", "Second demo, for their ops lead (sample)"], ["Pinecrest Brokers", "Oct 28", "Booked after the webinar (sample)"]] },
  { id: "launch", t: "Launch breakdown", agent: "marco", crew: ["marco"], stage: "on", when: "When a campaign goes live", last: "Q4 brokerage sequence, live since this morning", piece: "rt-launch",
    about: "The campaign read the way you read one, early enough to change course.",
    brief: "Read the campaign the way I would, while there’s still time to change course. Tell me the day its pace drifts from the last launch, what you think is causing it and what you’d change. If it’s on pace, one line is enough.",
    roles: { marco: "Reads the campaign as it runs" },
    whens: ["When a campaign goes live"], sees: "On the Dashboard, through its first week", seeOpts: ["On the Dashboard, through its first week", "One summary, Friday"],
    checks: [["Replies before opens, by team size", "marco"], ["Who asked for a demo", "marco"], ["Pace against the last launch", "marco"]],
    runs: [["Q4 brokerage sequence", "Today", "Live"], ["September nurture", "Sep 8", "29 demos in week one (sample)"]] },
  { id: "promises", t: "Promise keeper", agent: "north", crew: ["north"], stage: "on", when: "When you promise something with a date", last: "Holding 2 of your promises, none at risk", piece: "rt-promises",
    about: "If a date you gave is going to slip, you hear before they do, with a note drafted to move it.",
    brief: "Hold every date I give someone. If one is going to slip, tell me before they’d notice, with a note drafted to move it that says why and gives a new date. While it’s on time, say nothing.",
    roles: { north: "Holds the date, warns you early" },
    whens: ["When you promise something with a date"], sees: "Only when one is at risk", seeOpts: ["Only when one is at risk", "A Monday list of all of them"],
    checks: [["Dates you give in chats and email", "north"], ["Asks you said yes to", "north"]],
    runs: [["Brightwater hand-off", "Oct 22", "Kept, a day early"], ["Coastline pricing", "Oct 17", "Kept (sample)"]] },
  { id: "premortem", t: H("Pre-mortem", "Pre-mortem before every new-logo deal over $50K that has sat in Contract out for more than nine days"), agent: "riley", crew: ["riley", "calvin", "orin"], stage: "on", when: "When a deal enters its last 5 days", last: H("Coastline Brokers, running now", "Coldwell Banker Realty, Greater Boston, 140 agents: running now, 3 of 6 checks back"), piece: "rt-premortem",
    about: H("How the deal could slip, worked out as if it already had, with an owner on each risk.", "How the deal could slip, worked out as if it already had: legal, security, budget, the champion and the competitor, each risk with an owner and a date to clear it by."),
    brief: H("Work out how the deal could slip as if it already had. Name each risk in a line, say what makes you think so, and put an owner on it. Add them to the deal’s forecast. If nothing real turns up, say that and stop.", "Work out how the deal could slip as if it already had, starting from the last three deals like it that did. Name each risk in a line, say what makes you think so, and put an owner and a date on it. Add them to the deal’s forecast and tell the deal’s owner in their morning summary, not in a separate message. If nothing real turns up, say that in one line and stop; never pad the list to look thorough."),
    roles: { riley: "Runs it, owns the forecast", calvin: "Past deals like it", orin: "Who’s gone quiet" },
    shared: { team: "Sales", since: "Dec 2", users: 9 }, /* Sam shared it with Sales; 9 have taken it (sample) */
    whens: ["When a deal enters its last 5 days", "When a deal enters its last 10 days"], sees: "On the deal, in its forecast", seeOpts: ["On the deal, in its forecast", "On the deal and on the Dashboard"],
    checks: H([["Past deals like it that slipped", "calvin"], ["The champion going quiet", "orin"], ["Legal and security pace", "riley"]],
      [["Past deals like it that slipped at the same stage, and why", "calvin"], ["The champion and the economic buyer going quiet on email and calls", "orin"], ["Legal and security review pace against their last software purchase", "riley"], ["Budget sign-off: who signs, and whether the quarter’s budget is already spent", "riley"], ["A competitor in the deal: who, and what they offered", "orin"], ["Onboarding capacity for a 140-agent brokerage in the month it closes", "calvin"]]),
    runs: [[H("Coastline Brokers", "Coldwell Banker Realty, Greater Boston, 140 agents"), "Today", "Running"], [H("Harbor Point Realty", "Harbor Point Realty & Associates, Northern Virginia and DC"), "Oct 19", H("1 risk, cleared (sample)", "2 risks: legal review slipped a week and the champion went on leave; both cleared by the close (sample)")]] },
];
SEED.forEach((r) => { R.list[r.id] = { owner: "sam", ...r }; }); /* Sam's, from what Sam does */
const PM = ["Comparing it with 3 past deals that slipped at legal review", "Calvin: their legal team took 9 days the last time they bought software", "Orin: Priya hasn’t opened the last two emails", "Riley: putting an owner on each risk"];
talk.addPiece({ k: "rt-premortem", rt: "premortem", t: "Pre-mortem \u00b7 Coastline Brokers", bots: ["riley", "calvin", "orin"], people: [], zone: "moving", pr: 1, stTxt: "Working", line: PM[0], prog: 0.12 });
talk.addPiece({ k: "rt-launch", rt: "launch", t: "Launch breakdown \u00b7 Q4 brokerage sequence", ag: "marco", zone: "moving", pr: 1, stTxt: "Live", line: "6 hours in: 212 opens, 9 replies (sample)", prog: 0.3 });
talk.addPiece({ k: "rt-promises", rt: "promises", t: "Promise keeper \u00b7 your dates", bots: ["north"], people: [], zone: "moving", pr: 1, stTxt: "Watching", line: "2 promises this week, none at risk" });
talk.addPiece({ k: "rt-newclient", rt: "newclient", t: "New client kit \u00b7 Crescent Realty Group", bots: ["orin", "calvin", "riley"], people: [], zone: "landed", pr: 1, stTxt: "Ready",
  line: "3 things to do before Thursday’s demo, and your deck tailored to them. A private draft, from you." });
// the routines' work moves on its own clock while you're in North: the pre-mortem works through its steps and lands with its
// risks; the launch keeps reading the campaign and says where the week is heading
if (typeof window !== "undefined") { let i = 0; const t = setInterval(() => { const pm = talk.piece("rt-premortem"); i++;
  if (pm && pm.zone === "moving") { const n = Math.min(PM.length, Math.floor(i / 2)); if (n < PM.length) talk.updPiece("rt-premortem", { line: PM[n], prog: Math.min(0.92, 0.12 + i * 0.1) });
    else { talk.updPiece("rt-premortem", { zone: "landed", stTxt: "Done", prog: 1, line: "Two risks: legal’s 9-day pace (Dustin’s) and Priya going quiet (yours). Added to the forecast’s \u201cIf it slips\u201d line." }); routineSet("premortem", (r) => ({ last: "Coastline Brokers: 2 risks, each with an owner", runs: [["Coastline Brokers", "Today", "2 risks, each with an owner"], ...r.runs.slice(1)] })); } }
  const ln = talk.piece("rt-launch"); if (ln && ln.zone === "moving") talk.updPiece("rt-launch", { prog: Math.min(0.6, ln.prog + 0.02), line: i > 5 ? "On track for 41 demos by Friday, 12 above September (sample)" : ln.line });
  if (i > 40) clearInterval(t); }, 3500); }
// where your routines live: the Agents page, beside what the agents are running (a routine is standing work, like their
// standing orders). One row each: what it is, whether it's on, and what it covers. It opens where it lives, the
// conversation it was offered in, with its card (change it, turn it off) right there
export function RoutineList() {
  const [, f] = useState(0); useEffect(() => { const s = () => f((v) => v + 1); R.subs.add(s); return () => R.subs.delete(s); }, []);
  const [open, setOpen] = useState(null);
  const L = Object.values(R.list).filter((r) => r && r.stage !== "no"); if (!L.length) return null;
  const st = (r) => (r.stage === "on" ? "On" : r.stage === "off" ? "Off" : "Needs your OK");
  const cover = (r) => r.when.replace(/^Whenever an? /, "").replace(/ is shared with you$/, "s").replace(/^deck(s?)$/, "Every deck");
  return <section className="rl3-sec rl3-ready rl3-rts"><h6>Routines</h6>
    {L.map((r) => <button key={r.id} className="rl3-rd" onClick={(e) => { if (r.about) { const b = e.currentTarget.getBoundingClientRect(); setOpen({ id: r.id, from: { left: b.left, top: b.top, width: b.width, height: b.height } }); return; } if (r.piece) { window.__northRtView = r.piece; window.__northBack = "agents"; window.__northOpenFile = r.piece; window.__northNav?.("home"); setTimeout(() => dispatchEvent(new CustomEvent("north:open-file", { detail: { k: r.piece } })), 400); } else if (r.chat || r.id === "deckreview") dispatchEvent(new CustomEvent("north:open-thread", { detail: { id: r.chat || "t-web" } })); }}>
      <span className="rl3-rd-t"><Glyph /><b>{r.t}</b></span><span className="rl3-rd-m">{st(r)}<i className="sep">·</i>{r.last || cap(cover(r))}</span></button>)}
    {typeof document !== "undefined" && createPortal(<AnimatePresence>{open && <RoutineSheet key={open.id} id={open.id} from={open.from} onClose={() => setOpen(null)} />}</AnimatePresence>, document.body)}</section>;
}

// The example: the same notes on Sam's last three deck reviews. Only the first is in this prototype's own conversations
// (Q1 webinar, slide 3); the other two are sample history and say so. The preview is real: it reads the webinar deck's slides.
const DECK_REVIEW = () => ({
  id: "deckreview", agent: "north", stage: "proposed", runs: 0, ver: 1, changed: [],
  t: "Review decks before they reach you",
  brief: "Read every slide against the notes below and comment where one is missed, in my words, with what would fix it. Leave a slide alone when it already does it. Don’t rewrite the deck or comment on style; if it’s ready, say so in one line.",
  noticed: "Your last three deck reviews came back with the same notes:",
  notes: [
    { t: "Lead with who it’s for", from: "Q1 webinar, yesterday" },
    { t: "Source every number", from: "Q4 customer slide · sample" },
    { t: "Name the customer", from: "Brightwater case study · sample" },
  ],
  cmt: "leaves the author comments on what’s off",
  when: "Whenever a deck is shared with you",
  who: "The comments come from you",
  preview: { k: "webdeck", by: "paul", items: [
    { i: 1, note: 0, t: "The hook doesn’t say who it’s for. Lead with brokerages over 50 agents, the ones who book demos." },
    { i: 3, note: 2, t: "No customer is named yet. Name one before Lisa sees it Thursday, or cut this slide." },
  ], pass: [{ i: 2, note: 1, t: "Slide 3’s figures say where they’re from (Riley)." }] },
});
export const proposeDeckReview = () => { R.list.deckreview = { ...DECK_REVIEW(), owner: getWho() }; ping(); return "deckreview"; };

// Beyonce's: the Monday sync doc. She's asked Orin for it three Mondays running (the two before this one are sample history).
// The example is real: this Monday's draft, the file on her Home
const MONDAY_SYNC = () => ({
  id: "mondaysync", kind: "doc", agent: "orin", crew: ["orin"], stage: "proposed", ver: 1, changed: [], piece: "rt-mondaysync",
  t: "Draft the Monday sync doc", when: "every Monday at 7:00 AM",
  brief: "Draft the sync doc from Company Health and the week’s agent work. Lead with where the year lands against the $40.03M plan, and the gap. Then what moved this week, what’s stuck and who owns it, and the two calls the team needs to make. Source every number. Keep it to one page, and leave out anything that didn’t change.",
  last: "Offered in the Monday leadership sync",
  noticed: "You’ve asked Orin for the sync doc the last three Mondays (two of those are sample history).",
  does: "drafts the sync doc from Company Health and the week’s agent work", sees: "A draft in your work. It reaches the team only when you share it",
  // what its routine page reads (RoutineSet): the sentence, who sees it, what it looks at
  about: "The sync doc, drafted from Company Health and the week’s agent work before the 9:00: where the year lands, what moved, what’s stuck, and the calls to make.",
  whens: [], seeOpts: ["A draft in your work. It reaches the team only when you share it", "Shared with the leadership team"],
  checks: [["Company Health", "orin"], ["The week’s agent work", "orin"]], runs: [],
  preview: { k: "syncdoc" },
});
export const proposeMondaySync = () => { R.list.mondaysync = { ...MONDAY_SYNC(), owner: getWho() }; ping(); return "mondaysync"; };
// a routine you ask a lead for in your own words, from their team on the Agents page ("Whenever a deal goes quiet for a week,
// draft a nudge from me"). North writes it up as a card: Approve, Change it (when it starts, who sees it), or Not this. Approved,
// it sits under that lead's Routines on Agents, and opens there like any other (change it, turn it off)
const you = (x) => x.replace(/\bme\b/gi, "you").replace(/\bmy\b/gi, "your").replace(/\bmine\b/gi, "yours").replace(/\bI\b/g, "you");
const ACT = "draft|send|tell|ping|make|write|flag|book|update|check|pull|post|email|remind|add|let me know|give me|show me|summari[sz]e|list|warn|alert|put";
export function proposeAsk(lead, name, said) {
  const s = said.trim().replace(/[.!]+$/, "");
  const m = s.match(new RegExp(`^((?:whenever|when|every|each|after|before|once|if)\\b[^,]*?)(?:,\\s*|\\s+(?=(?:${ACT})\\b))(.+)$`, "i"));
  const when = m ? cap(m[1].trim()) : "When you ask", does = (m ? m[2] : s).trim().replace(/^(?:can you|please|then)\s+/i, "");
  const id = "ask-" + Date.now().toString(36), mark = AGENTS[lead] ? lead : "north";
  const t = titleOf(does), clk = isClock(when);
  R.list[id] = { id, owner: getWho(), kind: "ask", lead, agent: mark, who: name, crew: [mark], stage: "proposed", ver: 1, t, when: clk ? whenOf(schedOf(when)) : when, does: you(does), said: s,
    about: `${cap(you(does))}.`, brief: `${cap(does)}.`, whens: clk ? [] : [when], sees: "A private draft, from you", seeOpts: ["A private draft, from you", "Shared with the team"],
    checks: [], runs: [], last: "Waiting for your OK" };
  ping(); return id;
}
// a routine offer: Approve, Edit it, and × (not this) top right, like every card's header action
const RtX = ({ onClick }) => <button type="button" className="rt-x" aria-label="Not this" title="Not this" onClick={onClick}>
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg></button>;
// the title is their own words, cut at a word that ends a phrase (never "Draft a nudge from me to")
const titleOf = (does) => { const w = does.replace(/[,;:]+/g, "").split(/\s+/).slice(0, 8); while (w.length > 2 && /^(to|for|from|the|a|an|of|with|and|on|in|at|by|me|my|our|that|when|if)$/i.test(w[w.length - 1])) w.pop(); return cap(w.join(" ")); };
// "Draft the sync doc" said of the agent: "drafts the sync doc"
const third = (t) => { const [w = "", ...rest] = t.trim().split(/\s+/), l = w.toLowerCase(); return you([/(s|sh|ch|x|z|o)$/.test(l) ? l + "es" : /[^aeiou]y$/.test(l) ? l.slice(0, -1) + "ies" : l + "s", ...rest].join(" ")); };

// A routine on a clock (Seth, Dec 14: "a time like once a week or exact time"): how often, which day, what time, each one of
// North's menus (forms.jsx Field). Its sentence is built from the three ("every Monday at 7:00 AM"), and read back from one
export const OFTEN = [["day", "Every day"], ["weekday", "Every weekday"], ["week", "Once a week"], ["2week", "Every two weeks"], ["month", "Once a month"]];
export const WDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const TIMES = Array.from({ length: 65 }, (_, i) => { const m = 300 + i * 15, h = Math.floor(m / 60); return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; }); // 5:00 AM to 9:00 PM, every 15 minutes
export const whenOf = ({ often, day, time }) => ({ day: `every day at ${time}`, weekday: `every weekday at ${time}`, week: `every ${day} at ${time}`, "2week": `every other ${day} at ${time}`, month: `the first ${day} of every month at ${time}` })[often];
const PART = { morning: "9:00 AM", afternoon: "2:00 PM", evening: "6:00 PM" };
export function schedOf(w) {
  const s = (w || "").toLowerCase(), day = WDAY.find((d) => s.includes(d.toLowerCase())) || "Monday", t = s.match(/(\d{1,2}):(\d\d)\s*(am|pm)?/), p = Object.keys(PART).find((k) => s.includes(k));
  const time = t ? `${+t[1]}:${t[2]} ${t[3] ? t[3].toUpperCase() : +t[1] >= 7 && +t[1] < 12 ? "AM" : "PM"}` : p ? PART[p] : "9:00 AM";
  const often = /weekday/.test(s) ? "weekday" : /every day|daily|each day/.test(s) ? "day" : /other|two weeks/.test(s) ? "2week" : /month/.test(s) ? "month" : "week";
  return { often, day, time: asTime(time) || "9:00 AM" };
}
// a time you type, the way you'd say it: "7:10", "7:10p", "710", "19:10" → "7:10 PM"; a bare 1 to 6 is the afternoon
const asTime = (q) => { const m = String(q).trim().toLowerCase().match(/^(\d{1,2})(?::?(\d{2}))?\s*(?:([ap])\.?m?\.?)?$/); if (!m) return null;
  let h = +m[1]; const mm = m[2] ? +m[2] : 0; if (mm > 59 || h > 23 || (m[3] && (h < 1 || h > 12))) return null;
  const ap = m[3] ? (m[3] === "a" ? "AM" : "PM") : h >= 12 ? "PM" : h >= 7 || h === 0 ? "AM" : "PM"; if (!m[3] && h > 12) h -= 12; if (h === 0) h = 12;
  return `${h}:${String(mm).padStart(2, "0")} ${ap}`; };
const mins = (t) => { const [, h, m, ap] = t.match(/(\d+):(\d+) (AM|PM)/); return ((+h % 12) + (ap === "PM" ? 12 : 0)) * 60 + +m; };
export const isClock = (w) => !!w && !/^when/i.test(w) && /^(every|each|once|the first)\b|\b(mornings?|afternoons?|evenings?|\d:\d\d)\b/i.test(w);
const opts = (a) => a.map((x) => (Array.isArray(x) ? { v: x[0], label: x[1] } : { v: x, label: x }));
// how often, which day, what time, side by side; the day only when the routine has one
export function Clock({ s, set }) {
  const day = s.often !== "day" && s.often !== "weekday";
  return <div className="rt-clock">
    <Field kind="select" label="How often" value={s.often} options={opts(OFTEN)} onChange={(e) => set({ often: e.target.value })} />
    {day && <Field kind="select" label="Day" value={s.day} options={WDAY.map((d) => ({ v: d, label: s.often === "month" ? `First ${d}` : d }))} onChange={(e) => set({ day: e.target.value })} />}
    <Field kind="select" label="Time" value={s.time} options={opts(TIMES.includes(s.time) ? TIMES : [...TIMES, s.time].sort((a, b) => mins(a) - mins(b)))} onChange={(e) => set({ time: e.target.value })}
      extra={(q) => { const t = asTime(q); return t && { v: t, label: t }; }} none="Type a time, like 7:10." />
  </div>;
}
// when it starts: one of its moments ("When a demo is two days out") or on a schedule. A routine that only runs on a clock
// shows the clock; one that only has moments, the moments
const startsOf = (r) => { const ev = (r.whens || [r.when]).filter((w) => w && !isClock(w)); return { ev, clock: r.kind === "ask" || r.kind === "doc" || !ev.length }; };
export const startEd = (r) => ({ start: isClock(r.when) || !startsOf(r).ev.length ? "clock" : r.when, sched: schedOf(isClock(r.when) ? r.when : "") });
export const startOf = (ed) => (ed.start === "clock" ? whenOf(ed.sched) : ed.start);
function Starts({ r, ed, set }) {
  const { ev, clock } = startsOf(r), o = [...ev.map((w) => ({ v: w, label: cap(w) })), ...(clock && ev.length ? [{ v: "clock", label: "On a schedule" }] : [])];
  return <>
    {o.length > 1 && <Field kind="select" label="Starts" value={ed.start} options={o} onChange={(e) => set({ start: e.target.value })} />}
    {ed.start === "clock" && <Clock s={ed.sched} set={(p) => set({ sched: { ...ed.sched, ...p } })} />}
  </>;
}
// Esc leaves the edit; with one of its menus open, it closes the menu first (the field takes that Esc)
const useEditEsc = (on, close) => useEffect(() => { if (!on) return; const k = (e) => { if (e.key !== "Escape" || document.querySelector(".rt-form .ff-w.is-open")) return; e.stopPropagation(); e.preventDefault(); close(); };
  addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, [on]);
// editing a routine: its name, and what it does in full, the way a skill or a scheduled task is written: as long as it needs,
// in your words, the box growing down as they wrap (Seth, Dec 15: "needs to show the description when editing … they're much
// longer"). When it runs and who sees it are their own fields, so the description never says them
const NameField = ({ value, set, tried }) => <Field label="Name" value={value} onChange={(e) => set(e.target.value)} error={tried && !value.trim() ? "Give it a name." : ""} />;
const WhatField = ({ value, set, tried }) => <Field label="What it does" multiline rows={4} value={value} onChange={(e) => set(e.target.value)} error={tried && !value.trim() ? "Say what it should do." : ""} />;
const tidy = (x) => { const t = cap(x.trim()); return /[.!?]$/.test(t) ? t : `${t}.`; };

function AskRoutine({ id, r }) {
  const [ed, setEd] = useState(null), [tried, setTried] = useState(false), set = (p) => setEd((d) => ({ ...d, ...p }));
  useEditEsc(!!ed, () => setEd(null));
  const lc = (x) => x.charAt(0).toLowerCase() + x.slice(1), line = `${cap(r.when)}, ${r.who} will ${lc(r.does)}.`;
  if (r.stage === "no") return <div className="rt is-quiet"><div className="rt-s"><p className="rt-d">Okay. Nothing was set up.</p></div></div>;
  if (r.stage === "off") return <div className="rt is-quiet"><div className="rt-s"><p className="rt-d">Turned off. {r.who} won’t do this on their own; ask any time.</p></div></div>;
  if (r.stage === "on") return (
    <motion.div className="rt" layout transition={{ duration: 0.45, ease: SX }}>
      {/* no Turn off on the card: it's under the routines on Agents, or ask in the chat (Seth, Dec 15) */}
      <div className="rt-s"><Eye>Routine · on</Eye><h4 className="rt-t">{r.t}</h4><p className="rt-d">On. {line} It’s under {r.who}’s routines on Agents, where you can change it or turn it off.</p></div>
    </motion.div>);
  const save = () => { setTried(true); if (!ed.t.trim() || !ed.brief.trim()) return;
    routineSet(id, (o) => ({ t: cap(ed.t.trim().replace(/[.!]+$/, "")), brief: tidy(ed.brief), when: startOf(ed), sees: ed.sees, ver: o.ver + 1 })); setEd(null); setTried(false); };
  return (
    <motion.div className="rt" layout transition={{ duration: 0.45, ease: SX }}>
      {!ed && <RtX onClick={() => routineSet(id, { stage: "no" })} />}
      <div className="rt-s"><Eye>{ed ? "Editing the routine" : `A routine for you${r.ver > 1 ? " · updated" : ""}`}</Eye>
        {ed ? <div className="rt-form" data-own-esc=""><NameField value={ed.t} set={(v) => set({ t: v })} tried={tried} /><WhatField value={ed.brief} set={(v) => set({ brief: v })} tried={tried} /><Starts r={r} ed={ed} set={set} />
            <Field kind="select" label="You see" value={ed.sees} options={opts(r.seeOpts)} onChange={(e) => set({ sees: e.target.value })} /></div>
          : <><h4 className="rt-t">{r.t}</h4><p className="rt-d">{line} {r.sees}. Nothing runs until you approve it.</p></>}</div>
      <div className="rt-acts">{ed ? <>
          <button type="button" className="rt-b is-pri" onClick={save}>Save</button>
          <button type="button" className="rt-b is-out" onClick={() => setEd(null)}>Cancel</button></> : <>
          <button type="button" className="rt-b is-pri" onClick={() => routineSet(id, { stage: "on", last: "On, hasn’t run yet" })}>Approve</button>
          <button type="button" className="rt-b is-out" onClick={() => { setTried(false); setEd({ t: r.t, brief: r.brief || `${cap(r.does)}.`, sees: r.sees, ...startEd(r) }); }}>Edit</button></>}
      </div>
    </motion.div>);
}
// the card for a routine that makes a document: what it noticed, what it would do and when, who sees it, and this week's
// draft as the example. Change it is one question (when); Approve turns it on; Turn off is always there
// a doc routine's moves (desktop's card here and the phone's, mchat.jsx StoreRoutine): one place, so a routine approved, declined
// or changed on either reads the same on Agents and on Home's card
const pieceOf = (id, f) => { const r = R.list[id]; if (r && r.piece && talk.piece(r.piece)) talk.updPiece(r.piece, f); };
// the first run, said the way you'd say it: "Monday at 7:00 AM", "tomorrow at 7:00 AM"
export const nextRun = (w) => { const s = schedOf(w); return s.often === "day" || s.often === "weekday" ? `tomorrow at ${s.time}` : s.often === "month" ? `the first ${s.day} at ${s.time}` : `${s.day} at ${s.time}`; };
export const docApprove = (id) => { const r = R.list[id]; routineSet(id, { stage: "on", last: `First draft ${nextRun(r.when)}` }); /* its tile already says On: this says what comes next (it said "On · On · …") */ pieceOf(id, { zone: "landed", act: null, stTxt: "On", line: `On. Orin ${r.does.replace(/^drafts .*/, "drafts it")} ${r.when}, and it waits in your work to share.` }); };
export const docDecline = (id) => { routineSet(id, { stage: "no" }); pieceOf(id, { zone: "landed", act: null, stTxt: "Declined", line: "You said not this. North won’t offer it again." }); };
// Edit it: the title becomes what it does, in your words, and when becomes how often, the day and the time. False when a field is empty
export const docSave = (id, ed) => { const t = ed.t.trim().replace(/[.!]+$/, ""); if (!t || !ed.brief.trim()) return false; const when = whenOf(ed.sched), brief = tidy(ed.brief);
  routineSet(id, (o) => ({ t: cap(t), brief, does: t === o.t ? o.does : third(t), when, ver: o.ver + 1, changed: [(t !== o.t || brief !== o.brief) && "what", when !== o.when && "when"].filter(Boolean) }));
  pieceOf(id, { t: `${cap(t)}, ${when.replace(/ at .*$/, "")}` }); return true; };
// "before the 9:00 sync" holds only while it runs on a Monday morning before it
export const syncNote = (w) => (/^every Monday at [5-8]:\d\d AM$/.test(w) ? ", before the 9:00 sync" : "");
function DocRoutine({ id, r }) {
  const [ed, setEd] = useState(null), [tried, setTried] = useState(false);
  useEditEsc(!!ed, () => setEd(null));
  const approve = () => docApprove(id), decline = () => docDecline(id), sync = syncNote(r.when);
  if (r.stage === "no") return <div className="rt is-quiet"><div className="rt-s"><p className="rt-d">Okay. North won’t suggest this one again.</p></div></div>;
  if (r.stage === "off") return <div className="rt is-quiet"><div className="rt-s"><p className="rt-d">Turned off. Orin won’t {r.t.charAt(0).toLowerCase() + r.t.slice(1)} on its own; ask for it any time.</p></div></div>;
  // On, it's what it made: the title (underlined; what it does is its tip), this week's draft on the card, and the one thing you'd do
  // with it, Home's own move for this doc (field.jsx "Share in the sync"). No Turn off: that's on Agents, or ask in the chat
  // (Seth, Dec 15: "turn off should never be the main cta … there should be an action they can take with the routine")
  if (r.stage === "on") return (
    <motion.div className="rt is-on" layout transition={{ duration: 0.45, ease: SX }}>
      <div className="rt-s"><Eye>Routine · on</Eye>
        <h4 className="rt-t"><button type="button" className="rt-tl is-u" title={`Orin ${r.does} ${r.when}. It reaches the team only when you share it.`} onClick={() => showFile(r.preview.k, null, { full: true })}>{r.t}</button></h4></div>
      <button type="button" className="fl-tile rt-week" aria-label={`Open this week’s ${r.t.replace(/^Draft the /i, "")}`} onClick={(e) => showFile(r.preview.k, e.currentTarget.querySelector(".fl-thumb"), { full: true })}>
        <span className="fl-thumb"><Preview k={r.preview.k} /></span></button>
      <div className="rt-acts">{r.shared ? <p className="rt-d">Shared in the Monday sync conversation, for the 9:00.</p>
        : <button type="button" className="rt-b is-pri" onClick={() => { shareSeatFile(r.preview.k); routineSet(id, { shared: true }); }}>Share in the sync</button>}</div>
    </motion.div>);
  // Edit it: the title becomes what it does, in your words, and when becomes how often, the day and the time
  const save = () => { setTried(true); if (!docSave(id, ed)) return; setEd(null); setTried(false); };
  return (
    <motion.div className="rt" layout transition={{ duration: 0.45, ease: SX }}>
      {!ed && <RtX onClick={decline} />}
      <div className="rt-s">
        <Eye>{ed ? "Editing the routine" : `A routine for you${r.ver > 1 ? " · updated" : ""}`}</Eye>
        {ed ? <div className="rt-form" data-own-esc=""><NameField value={ed.t} set={(v) => setEd((d) => ({ ...d, t: v }))} tried={tried} />
            <WhatField value={ed.brief} set={(v) => setEd((d) => ({ ...d, brief: v }))} tried={tried} />
            <Clock s={ed.sched} set={(p) => setEd((d) => ({ ...d, sched: { ...d.sched, ...p } }))} /></div>
          : <><h4 className="rt-t"><button type="button" className="rt-tl" title="See this week’s draft" onClick={() => showFile(r.preview.k, null, { full: true })}>{r.t}</button></h4>
            <p className="rt-d">{r.noticed} Orin {r.does} {r.when}{sync}. {r.sees}.</p></>}
      </div>
      <div className="rt-acts">{ed ? <>
          <button type="button" className="rt-b is-pri" onClick={save}>Save</button>
          <button type="button" className="rt-b is-out" onClick={() => setEd(null)}>Cancel</button></> : <>
          <button type="button" className="rt-b is-pri" onClick={approve}>Approve</button>
          <button type="button" className="rt-b is-out" onClick={() => { setTried(false); setEd({ t: r.t, brief: r.brief || "", sched: schedOf(r.when) }); }}>Edit</button></>}
      </div>
    </motion.div>);
}

// "Change it", in plain words: North rewrites the card and marks what moved
const DAYS = /\b(monday|tuesday|wednesday|thursday|friday)s?\b/i, TEAMS = ["marketing", "sales", "onboarding", "product", "revops"];
function revise(r, said) {
  const s = said.trim(), lo = s.toLowerCase(), ch = [];
  const n = { ...r, notes: [...r.notes] };
  if (/\b(don['’]?t|do not|no)\b.*\b(comment|tell|message|send)|\b(only|just) (me|to me|show me)\b|\bask me first\b/.test(lo)) {
    n.who = "Only you. North drafts the comments; you send them"; n.cmt = "drafts comments for you to send to the author"; ch.push("who", "does"); }
  const tm = TEAMS.find((t) => new RegExp(`\\b${t}\\b`).test(lo));
  if (tm && /\bonly|just\b/.test(lo)) { n.when = `Whenever a ${cap(tm)} deck is shared with you`; ch.push("when"); }
  const dm = lo.match(DAYS); if (dm && !tm) { n.when = `${cap(dm[1])} mornings, for the decks shared that week`; ch.push("when"); }
  const add = s.match(/^(?:also |and )?(?:add|check(?: for)?|look for|flag)\s*(?:a note|that)?[:,]?\s*(.+)$/i);
  const rm = s.match(/^(?:remove|drop|skip|forget|cut)\s+(?:the\s+)?(?:note\s+)?(?:about\s+)?(.+?)(?:\s+note)?$/i);
  if (rm) { const w = rm[1].toLowerCase().split(/\s+/).filter((x) => x.length > 3); const i = n.notes.findIndex((x) => w.some((y) => x.t.toLowerCase().includes(y))); if (i >= 0) { n.notes.splice(i, 1); ch.push("notes"); } }
  else if (add) { n.notes.push({ t: cap(add[1].replace(/[.!]$/, "")), from: "Added just now", fresh: true }); ch.push("notes"); }
  if (!ch.length) { n.notes.push({ t: cap(s.replace(/[.!]$/, "")), from: "Added just now", fresh: true }); ch.push("notes"); }
  return { ...n, ver: r.ver + 1, changed: ch };
}

const SX = [0.32, 0.72, 0, 1];

// the routine mark, from Sam's card in Figma: four points on hairline axes; the filled one is where the run is
export const RoutineMark = () => <span className="rt-mk" aria-label="Routine"><Glyph /></span>;
const Glyph = () => (
  <svg className="rt-g" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <g stroke="var(--navy)" strokeWidth="0.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 3.825 14.175 9 9 14.175 3.825 9Z" />
      <path d="M15.525 7.65 16.875 9 15.525 10.35 14.175 9Z" /><path d="M9 14.175 10.35 15.525 9 16.875 7.65 15.525Z" /><path d="M2.475 7.65 3.825 9 2.475 10.35 1.125 9Z" />
    </g>
    <path d="M9 1.069 10.406 2.475 9 3.881 7.594 2.475Z" fill="var(--navy)" />
  </svg>);
const Eye = ({ children }) => <small className="rt-e"><Glyph />{children}</small>;


export function RoutineCard({ id, post }) {
  const r = useRoutine(id), [editing, setEditing] = useState(false), [val, setVal] = useState(""), [dr, setDr] = useState(null), [open, setOpen] = useState(false), inp = useRef(null);
  useEditEsc(editing, () => setEditing(false));
  if (!r) return null;
  if (r.kind === "doc") return <DocRoutine id={id} r={r} />;
  if (r.kind === "ask") return <AskRoutine id={id} r={r} />;
  const pv = r.preview, n = pv.items.length;
  const change = (e) => { e.preventDefault(); const t = val.trim(); if (!t) return; post && post({ role: "user", text: t }); routineSet(id, (x) => revise(x, t)); setVal(""); setEditing(false); };
  // one click: Approve turns it on and runs it on the deck in front of you right away. The look-it-over happened on this card
  // (the example, "Change it"); after that it just works, and Turn off is always one click away.
  const approve = () => {
    setOpen(false); pv.items.forEach((x) => addPin(pv.k, x.i, x.t, "sam")); // from you: North wrote them, you're who they come from
    const mine = r.who.startsWith("Only you");
    if (!mine) dispatchEvent(new CustomEvent("north:talk-post", { detail: { id: "t-web", m: { role: "user", text: `First pass on the deck: ${pv.items.map((x) => `slide ${x.i + 1}, ${x.t.charAt(0).toLowerCase() + x.t.slice(1)}`).join(" And ")} The comments are on the slides.` } } }));
    routineSet(id, { stage: "on", run: mine ? "sent-you" : "sent", changed: [] });
    if (talk.piece(`rt-${id}`)) talk.updPiece(`rt-${id}`, { zone: "landed", act: null, stTxt: "On", line: "Running: it checks each deck shared with you and drafts the comments from you." });
  };
  const decline = () => { routineSet(id, { stage: "no" }); if (talk.piece(`rt-${id}`)) talk.updPiece(`rt-${id}`, { zone: "landed", act: null, stTxt: "Declined", line: "You said not this. North won’t offer it again." }); };

  const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  const list = (a) => (a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  const fresh = r.notes.filter((x) => x.fresh);
  const scope = r.when.replace(/^Whenever an? /, "").replace(/ is shared with you$/, "");
  const prev = (
    <AnimatePresence initial={false}>{open && (
      <motion.div key="p" className="rt-prev" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: SX }}>
        {pv.items.map((x) => (
          <button type="button" key={x.i} className="rt-row" onClick={() => showFile(pv.k, null, { full: true })}>
            <span className="rt-th"><SlideThumb k={pv.k} i={x.i} /></span>
            <span className="rt-c"><small>Slide {x.i + 1}</small><span>{x.t}</span></span></button>))}
        <p className="rt-note">Two of the three past reviews behind these notes are sample history.</p>
      </motion.div>)}</AnimatePresence>);

  if (r.stage === "no") return <div className="rt is-quiet"><div className="rt-s"><p className="rt-d">Okay. North won’t suggest this one again.</p></div></div>;

  if (r.stage === "off") return <div className="rt is-quiet"><div className="rt-s"><p className="rt-d">Turned off. North won’t review decks for you; the comments already on Paul’s deck stay.</p></div></div>;

  // on: what it just did, once, and the way out
  if (r.stage === "on") return (
    <motion.div className="rt" layout transition={{ duration: 0.45, ease: SX }}>
      <div className="rt-s">
      <Eye>Routine · on</Eye>
      <h4 className="rt-t">{r.t}</h4>
      <p className="rt-d">{r.run === "sent-you" ? `Done. ${n} comments are on Paul’s webinar deck for you to send. From now on it runs whenever a ${scope} is shared with you.`
        : `Done. ${n} comments are on Paul’s webinar deck, and Paul has them here. From now on it runs whenever a ${scope} is shared with you.`}</p>
      </div>
      <div className="rt-acts"><button type="button" className="rt-b is-pri" onClick={() => showFile(pv.k, null, { full: true })}>See the comments</button>
</div>
    </motion.div>);

  // Change it: the card itself becomes editable, in place (the way an app card is set up in a chat): which decks, where the
  // comments go, what it checks for. Save or Cancel; Esc cancels. Nothing swaps out, so nothing flashes
  const TEAMS_E = ["Every deck", "Marketing", "Sales", "Onboarding"];
  const scopeOf = (x) => { const m = x.when.match(/^Whenever an? (\w+) deck/); return m && TEAMS_E.includes(m[1]) ? m[1] : "Every deck"; };
  const startEdit = () => { setDr({ t: r.t, brief: r.brief || "", scope: scopeOf(r), mine: r.who.startsWith("Only you"), notes: r.notes.map((x) => ({ ...x })), add: "" }); setEditing(true); };
  const save = () => { const x = dr; if (!x.t.trim() || !x.brief.trim()) return setDr({ ...x, tried: true }); routineSet(id, (o) => ({ t: cap(x.t.trim().replace(/[.!]+$/, "")), brief: tidy(x.brief), when: x.scope === "Every deck" ? "Whenever a deck is shared with you" : `Whenever a ${x.scope} deck is shared with you`,
      who: x.mine ? "Only you. North drafts the comments; you send them" : "The comments come from you",
      cmt: x.mine ? "drafts comments for you to send to the author" : "leaves the author comments on what’s off",
      notes: x.notes, ver: o.ver + 1, changed: ["edited"] })); setEditing(false); };
  const edit = editing && dr && (
    <div className="rt-form" data-own-esc="">
      <NameField value={dr.t} set={(v) => setDr((d) => ({ ...d, t: v }))} tried={dr.tried} />
      <WhatField value={dr.brief} set={(v) => setDr((d) => ({ ...d, brief: v }))} tried={dr.tried} />
      <div className="rt-two"><Field kind="select" label="Which decks" value={dr.scope} options={opts(TEAMS_E)} onChange={(e) => setDr((d) => ({ ...d, scope: e.target.value }))} />
        <Field kind="select" label="The comments" value={dr.mine ? "me" : "author"} options={opts([["author", "Go to the author, from you"], ["me", "Come to me first"]])} onChange={(e) => setDr((d) => ({ ...d, mine: e.target.value === "me" }))} /></div>
      <div className="rt-fx"><span className="rt-fl">Checks for</span>
        <ul className="rt-notes">{dr.notes.map((x, i) => <li key={x.t + i}><span>{x.t}</span><button type="button" className="ibtn fx-i" aria-label={`Remove ${x.t}`} onClick={() => setDr({ ...dr, notes: dr.notes.filter((_, j) => j !== i) })}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M3 3l6 6M9 3 3 9" /></svg></button></li>)}
          <li className="rt-add"><Field inputRef={inp} label="Add something to check for" value={dr.add} error={dr.err || ""} onChange={(e) => setDr({ ...dr, add: e.target.value, err: "" })}
            onKeyDown={(e) => { if (e.key !== "Enter" || !dr.add.trim()) return; e.preventDefault(); const t = cap(dr.add.trim().replace(/[.!]$/, ""));
              if (dr.notes.some((x) => x.t.toLowerCase() === t.toLowerCase())) return setDr({ ...dr, err: "It’s on the list already. Change a word to add it as new." });
              setDr({ ...dr, notes: [...dr.notes, { t, from: "Added just now", fresh: true }], add: "", err: "" }); }} /></li></ul></div>
    </div>);
  return (
    <motion.div className="rt" layout transition={{ duration: 0.45, ease: SX }}>
      {!editing && <RtX onClick={decline} />}
      <div className="rt-s">
      <Eye>{editing ? "Editing the routine" : `A routine for you${r.ver > 1 ? " · updated" : ""}`}</Eye>
      {!editing && <h4 className="rt-t"><button type="button" className="rt-tl" title={open ? "Hide the example" : "See it on Paul’s deck"} onClick={() => setOpen((v) => !v)}>{r.t}</button></h4>}
      {editing ? edit : <p className="rt-d">North checks each {scope} shared with you against the notes you keep giving{fresh.length ? ` (now including ${list(fresh.map((x) => `“${lc(x.t)}”`))})` : ""}, {r.cmt.replace(/^leaves the author comments on what’s off/, "leaves comments for the author").replace(/^drafts comments for you to send to the author/, "drafts comments for you to send")}, and brings it to you once it’s fixed.</p>}
      {!editing && prev}
      </div>
      <div className="rt-acts">{editing ? <>
          <button type="button" className="rt-b is-pri" onClick={save}>Save</button>
          <button type="button" className="rt-b is-out" onClick={() => setEditing(false)}>Cancel</button></> : <>
          <button type="button" className="rt-b is-pri" onClick={approve}>Approve</button>
          <button type="button" className="rt-b is-out" onClick={startEdit}>Edit</button></>}
      </div>
    </motion.div>
  );
}

// ---- A routine, opened. Two halves: this run (what it's doing or found, with your move if there is one), and the routine
// itself beside it (what it does, when it starts, who's on it, what you see), which you change right there, in place.
const nameOf = (k) => (AGENTS[k] ? AGENTS[k].n : PEOPLE[k] ? PEOPLE[k].n : k === "sam" ? "You" : k);
const PM_AG = ["riley", "calvin", "orin", "riley"];
const RISKS = [
  { k: "legal", t: "Legal’s pace", why: "Their legal team took 9 days the last time they bought software. This contract has 5.", own: "dustin", move: "Security review back by Thursday" },
  { k: "quiet", t: "Priya going quiet", why: "She hasn’t opened the last two emails. She’s the one who signs.", own: "sam", act: "Draft a nudge", done: "Drafted from you. It’s in Coastline’s conversation, ready to send." },
];
const KIT = [
  { ag: "orin", t: "Open with pricing", why: "They opened the pricing page twice this week, the last time on Sunday." },
  { ag: "calvin", t: "Bring Brightwater’s story", why: "Same size (41 agents to their 44), onboarding now. Jordan can speak to it." },
  { ag: "riley", t: "Ask who signs", why: "Their last software buy went through the COO, not the team lead booking the demo." },
];
const PROMS = [
  { to: "priya", n: "Priya", t: "Send the security packet", due: "Friday", st: "Waiting on Dustin’s review. Still on time." },
  { to: "heather", n: "Heather", t: "Answer on Brightwater for the Q4 slide", due: "Tomorrow", st: "On time." },
];
const OPENS = [["9 AM", 58, 3], ["10", 47, 2], ["11", 36, 2], ["12 PM", 31, 1], ["1", 22, 1], ["2", 18, 0]];
const Lbl = ({ children }) => <h5 className="rx-l">{children}</h5>;

export function RoutineRun({ p }) {
  const [done, setDone] = useState({}), [hv, setHv] = useState(null), id = p.rt, landed = p.zone === "landed";
  const tick = <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6.3 4.8 8.5 9.5 3.6" /></svg>;
  if (id === "premortem") { const at = landed ? PM.length : Math.max(0, PM.indexOf(p.line));
    return <div className="rx-run">
      <p className="rx-lead">Coastline Brokers is due to sign in <b>5 days</b>. {landed ? "Here’s how it could slip, and who has each risk." : "Riley’s crew is working out how it could slip, before it does."}</p>
      {landed && <div className="rx-sec"><Lbl>Two risks, each with an owner</Lbl>
        <ul className="rx-risks">{RISKS.map((r) => <li key={r.k}>
          <div className="rx-risk-t"><b>{r.t}</b><span>{r.why}</span>
            <small>{r.own === "sam" ? (done[r.k] ? r.done : "Your move") : `${nameOf(r.own)}’s move · ${r.move}`}</small></div>
          {r.act && !done[r.k] && <button type="button" className="fd-act" onClick={() => setDone((d) => ({ ...d, [r.k]: true }))}>{r.act}</button>}
        </li>)}</ul></div>}
      {landed ? <p className="rx-p rx-q">Held against 3 past deals that slipped at legal review.</p> : <div className="rx-sec"><Lbl>Working on it</Lbl>
        <ol className="rx-steps">{PM.map((t, i) => { const s = i < at ? "done" : i === at ? "now" : "next"; const ag = PM_AG[i];
          return <li key={i} className={`is-${s}`}><AgentMark id={ag} size={20} /><span>{cap(t.replace(/^\w+: /, ""))}</span><em>{s === "done" ? tick : s === "now" ? "Now" : ""}</em></li>; })}</ol></div>}
    </div>; }
  if (id === "launch") { const wk = /On track/.test(p.line || ""), mx = 60;
    return <div className="rx-run">
      <p className="rx-lead">The Q4 brokerage sequence went live at 9:00. <b>9 replies</b> in its first 6 hours, 6 of them from teams over 50 agents.</p>
      <div className="rx-sec"><Lbl>Opens and replies, by hour (sample)</Lbl>
        <div className="rx-bars" onPointerLeave={() => setHv(null)}>{OPENS.map(([h, o, r], i) => <button type="button" key={h} className={`rx-bar${hv != null && hv !== i ? " is-dim" : ""}`} onPointerEnter={() => setHv(i)} onFocus={() => setHv(i)} aria-label={`${h}: ${o} opens, ${r} replies`}>
          <span className="rx-bar-c"><i style={{ height: `${(o / mx) * 100}%` }} />{r > 0 && <b style={{ height: `${(r / 3) * 34}%` }} />}</span><small>{h}</small></button>)}</div>
        <p className="rx-cap">{hv != null ? <><b>{OPENS[hv][0]}{/^\d+$/.test(OPENS[hv][0]) ? (+OPENS[hv][0] < 9 || +OPENS[hv][0] === 12 ? " PM" : " AM") : ""}</b> {OPENS[hv][1]} opens, {OPENS[hv][2]} {OPENS[hv][2] === 1 ? "reply" : "replies"}</> : <>212 opens · 9 replies · 3 asked for a demo</>}</p></div>
      <div className="rx-sec"><Lbl>Where the week is heading</Lbl>
        <p className="rx-p">{wk ? <><b>41 demos by Friday</b>, 12 above September’s launch (sample). Nothing for you to do; Marco says if it turns.</> : "Too early to call. Marco calls the week once it’s run six hours."}</p></div>
    </div>; }
  if (id === "newclient") return <div className="rx-run">
      <p className="rx-lead">Crescent Realty Group booked a demo for <b>Thursday</b>. Three things to do before it, and your deck, tailored to them.</p>
      <div className="rx-sec"><Lbl>Before Thursday · your move</Lbl>
        <ul className="rx-kit">{KIT.map((x, i) => <li key={i} className={done[i] ? "is-done" : ""}>
          <button type="button" className="rx-chk" aria-pressed={!!done[i]} aria-label={`Done: ${x.t}`} onClick={() => setDone((d) => ({ ...d, [i]: !d[i] }))}>{done[i] && tick}</button>
          <div><b>{x.t}</b><span>{x.why}</span></div></li>)}</ul></div>
      <div className="rx-sec"><Lbl>Your deck, tailored to them</Lbl>
        {/* the file card's own build (paper on the textured tray), with what's in it on its face: the four slides, changed for them */}
        <button type="button" className="rx-deck" onClick={(e) => showFile("crescent", e.currentTarget)}>
          <span className="rx-deck-s"><span className="rx-deck-t"><b>Demo · Crescent Realty Group</b><small>Deck · 4 slides</small></span>
            <span className="rx-deck-th">{[0, 1, 2, 3].map((i) => <span key={i}><SlideThumb k="crescent" i={i} /></span>)}</span></span>
          <span className="rx-deck-f">A private draft, from you · only you can see it</span></button></div>
    </div>;
  if (id === "promises") return <div className="rx-run">
      <p className="rx-lead">North is holding <b>2 promises</b> you made this week. Neither is at risk, so you haven’t heard about them.</p>
      <div className="rx-sec"><Lbl>What you said you’d do (sample)</Lbl>
        <ul className="rx-kit is-ro">{PROMS.map((x) => <li key={x.t}><span className="rx-due">{x.due}</span><div><b>{x.t}</b><span>To {x.n}. {x.st}</span></div></li>)}</ul></div>
    </div>;
  return null;
}

// the routine itself: what it does, in a sentence, and its settings, read as plain facts. "Edit" turns the same lines into
// controls, right where they are (Save, Cancel, Esc). Turning it off is one click and says what stops.
export function RoutineSet({ id, full, cur, onRun }) {
  const r = useRoutine(id), who = useWho(), [ed, setEd] = useState(null), [saved, setSaved] = useState(false), set = (p) => setEd((d) => ({ ...d, ...p }));
  useEditEsc(!!ed, () => setEd(null));
  useEffect(() => { if (!saved) return; const t = setTimeout(() => setSaved(false), 2400); return () => clearTimeout(t); }, [saved]);
  if (!r || !r.about) return null;
  const on = r.stage === "on", own = mine(r, who), team = own && shareTeam(r); /* someone else's (a shared one, seen by leadership) reads, never changes */
  const save = () => { const t = ed.t.trim(), a = ed.brief.trim(); if (!t || !a) return set({ tried: true });
    routineSet(id, { t: cap(t), brief: tidy(a), when: startOf(ed), sees: ed.sees, checks: ed.checks }); setEd(null); setSaved(true); };
  const looks = ed && <ul className="rt-notes rx-notes">{ed.checks.map(([c], i) => <li key={c + i}><span>{c}</span><button type="button" className="ibtn fx-i" aria-label={`Remove ${c}`} onClick={() => setEd((d) => ({ ...d, checks: d.checks.filter((_, j) => j !== i) }))}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M3 3l6 6M9 3 3 9" /></svg></button></li>)}
    <li className="rt-add"><Field label="Add something to look at" value={ed.add} error={ed.err || ""} onChange={(e) => { const v = e.target.value; setEd((d) => ({ ...d, add: v, err: "" })); }}
      onKeyDown={(e) => { if (e.key !== "Enter" || !ed.add.trim()) return; e.preventDefault(); setEd((d) => { const t = cap(d.add.trim());
        return d.checks.some(([c]) => c.toLowerCase() === t.toLowerCase()) ? { ...d, err: "It’s on the list already. Change a word to add it as new." } : { ...d, checks: [...d.checks, [t, r.agent]], add: "", err: "" }; }); }} /></li></ul>;
  return (
    <aside className={`rx-set${full ? " is-full" : ""}${on ? "" : " is-off"}`} aria-label="The routine"><div className="rx-set-a">
      <div className="rx-set-h">{full ? <span className="rx-saved">{saved ? "Saved" : ""}</span> : <Eye>{saved ? "Routine · saved" : on ? "Routine · on" : "Routine · off"}</Eye>}
        {own && <div className="rt-seg rx-onoff" role="radiogroup" aria-label="On or off">{[["on", "On"], ["off", "Off"]].map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={r.stage === v} className={r.stage === v ? "is-on" : ""} onClick={() => routineSet(id, { stage: v })}>
          {r.stage === v && <motion.span layoutId={`rx-${id}-on`} className="rt-seg-p" transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }} />}<span>{l}</span></button>)}</div>}</div>
      {ed ? <div className="rt-form rx-form" data-own-esc="">
          <NameField value={ed.t} set={(v) => set({ t: v })} tried={ed.tried} />
          <WhatField value={ed.brief} set={(v) => set({ brief: v })} tried={ed.tried} />
          <Starts r={r} ed={ed} set={set} />
          <Field kind="select" label="You see" value={ed.sees} options={opts(r.seeOpts)} onChange={(e) => set({ sees: e.target.value })} />
          <div className="rt-fx"><span className="rt-fl">Looks at</span>{looks}</div></div>
        : <><p className="rx-about">{on ? r.about : `Off. ${r.t} won’t start again until you turn it on; what it already made stays where it is.`}</p>
          <dl className="rx-dl">
            <div><dt>Starts</dt><dd>{cap(r.when)}</dd></div>
            {own && <div><dt>You see</dt><dd>{r.sees}</dd></div>}
            {r.shared && <motion.div initial={r.shared.since === "Just now" ? { opacity: 0, height: 0 } : false} animate={{ opacity: 1, height: "auto" }} transition={SETTLE}>
              <dt>Shared</dt><dd>{own ? `With ${r.shared.team}${r.shared.since === "Just now" ? " just now" : ` since ${r.shared.since}`}. ${r.shared.users ? `${spread(r)}.` : "It reaches them as an offer, theirs to take."}` : `${ownerName(r)}'s, shared with ${r.shared.team} on ${r.shared.since}. ${spread(r)}.`}</dd></motion.div>}
            <div><dt>Looks at</dt><dd>{!r.checks.length ? <span className="rx-none">Nothing yet. Edit to add what it should look at.</span> : <ul className="rx-crew">{r.checks.map(([c, a]) => <li key={c}><AgentMark id={a} size={18} /><span>{c}</span></li>)}</ul>}</dd></div>
          </dl></>}
      <div className="rt-acts rx-acts">{ed ? <><button type="button" className="rt-b is-pri" onClick={save}>Save</button><button type="button" className="rt-b is-out" onClick={() => setEd(null)}>Cancel</button></>
        : own ? <><button type="button" className="fd-act" onClick={() => setEd({ t: r.t, brief: r.brief || r.about, sees: r.sees, checks: [...r.checks], add: "", ...startEd(r) })}>Edit</button>
          {team && !r.shared && on && <button type="button" className="rt-b is-out" onClick={() => shareRoutine(id)}>Share with {team}</button>}</> : null}</div>
      </div>
      <div className="rx-runs"><h5 className="rx-l">Runs</h5>
        {!(r.runs || []).length && <p className="rx-none">No runs yet. It starts {r.when.charAt(0).toLowerCase() + r.when.slice(1)}.</p>}
        <ul>{(r.runs || []).map(([t, d, s], i) => { const live = i === 0 && cur && onRun;
          const body = <><b>{t}</b><span>{cur && i === 0 ? (cur.zone === "landed" ? cur.stTxt || "Done" : cur.stTxt || s) : s}</span><small>{d}</small></>;
          return <li key={t + d}>{live ? <button type="button" className="rx-run-b" onClick={onRun}>{body}<em>Open</em></button> : <div className="rx-run-b is-past">{body}</div>}</li>; })}</ul></div>
    </aside>
  );
}

// ---- a routine, opened where it lives: on the Agents page, grown out of its row to fill the page's card (23px in from the
// frame), and closed back into it. Its run opens in the same place. You never leave Agents
const SX2 = { type: "tween", duration: 0.55, ease: [0.32, 0.72, 0, 1] }, SXC = { type: "tween", duration: 0.5, ease: [0.45, 0, 0.15, 1] };
export function RoutineSheet({ id, from, host, onClose }) {
  const r = useRoutine(id), [view, setView] = useState("routine"), ref = useRef(null);
  const [to] = useState(() => { const m = host || document.querySelector(".main"), b = m ? m.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    return { left: b.left + 23, top: b.top + 23, width: b.width - 46, height: b.height - 46 }; });
  useEffect(() => { const k = (e) => { if (e.key !== "Escape" || document.querySelector(".rt-form, .vx, .fm")) return; e.preventDefault(); if (view === "run") setView("routine"); else onClose(); };
    const out = (e) => { if (ref.current && !ref.current.contains(e.target) && !e.target.closest(".side, .chat-shell, .fm, .fm-veil")) onClose(); };
    addEventListener("keydown", k); document.addEventListener("pointerdown", out); return () => { removeEventListener("keydown", k); document.removeEventListener("pointerdown", out); }; });
  if (!r) return null;
  const p = r.piece && talk.piece(r.piece), I = (d) => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="var(--navy)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
  const who = view === "run" && p && p.bots && p.bots.length ? p.bots : r.crew;
  const names = who.map(nameOf), nm = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0];
  return (<>
    {/* the page steps back behind it, the way a file does when it opens over a page */}
    <motion.div className="rt-veil" style={{ left: to.left - 23, top: to.top - 23, width: to.width + 46, height: to.height + 46 }} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.15 } }} />
    <motion.div ref={ref} className="fd-open fd-grow rt-sheet hz" role="dialog" aria-label={r.t} /* wears the hierarchy on its own, over Agents (not walked yet) */
      initial={{ ...from, opacity: 1 }} animate={{ ...to, opacity: 1, transition: SX2 }} exit={{ ...from, opacity: 0, transition: { default: SXC, opacity: { duration: 0.2, delay: 0.32 } } }}>
      <motion.div className="mt-clip" initial={{ borderRadius: 6 }} animate={{ borderRadius: 12 }} exit={{ borderRadius: 6 }} transition={SX2}>
        <div className="mt-body"><motion.div className="gw-in" style={{ height: to.height - 2.18, width: to.width - 2.18 }} initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.25, delay: 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.2 } }}>
          <AnimatePresence mode="wait" initial={false}><motion.div key={view} className="gw-item" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.2 }}>
            <header className="fx-h">
              <span className="fx-face"><span className="rt-faces">{who.map((a) => <AgentMark key={a} id={a} size={28} />)}</span></span>
              <div className="fx-h-l">
                <p className="fx-who">{view === "run" && <button type="button" className="rt-back" onClick={() => setView("routine")}>{"←"} {r.t}</button>}<b>{nm}</b><span>{view === "run" ? "A run" : "Routine"}</span></p>
                <LongText as="h2" lines={2} text={view === "run" && p ? p.t : r.t} /></div>
              <div className="fx-h-r"><button type="button" className="ibtn fx-i" aria-label="Close" title="Close (Esc)" onClick={onClose}>{I("M3 3l8 8M11 3 3 11")}</button></div>
            </header>
            <div className="fx-b">{view === "run" && p ? <div className="fx-main"><RoutineRun p={p} /></div> : <RoutineSet id={id} full cur={p || null} onRun={p ? () => setView("run") : null} />}</div>
          </motion.div></AnimatePresence>
        </motion.div></div>
      </motion.div>
    </motion.div></>
  );
}
