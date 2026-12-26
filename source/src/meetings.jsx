import { C as TK, setBand } from "./lib.js";
// Meetings, read like the "previously on" before an episode: pick a meeting, and its latest one reads top to bottom as a
// short memo. What it was about, in a few plain sentences; what it decided; what's happened since (people tick their own,
// agents' work ticks itself, and anything late shows who chased it); and what's next time, with the doc or deck for it.
// Past weeks sit behind the date. What the meetings left on you sits at the top of the page, the same rows as Home's.
// Sample data throughout, drawn from the prototype's own people, figures and agent jobs.
import { GrowField } from "./grow.jsx";
import { LongText } from "./longtext.jsx";
import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { H } from "./heavy.js";
import { motion, AnimatePresence, LayoutGroup, usePresence } from "motion/react";
import { Av, agentJobs, choose, unchoose, moveOf, useGoals, NeedsYou, DotSphere, LetterLight } from "./goals.jsx";
import { BOOKED, onBooked, workOf, busy as bookedBusy, TASKS, stepOf, dropTask, bookedChanged } from "./booked.js";
import { AGENTS, RowHover, SelIn } from "./agents.jsx";
import { showFile, momentOf, TranscriptView, FILE_OF } from "./files.jsx";
import { onIntent } from "./voice-intents.js";
import { getWho } from "./seat.js";
import { useHierarchy } from "./hz.js";
const ME = () => getWho(); // "you" in a meeting is whoever's seat North is viewed from (Beyonce is "seth")

const WHO_N = { seth: "You", paul: "Paul", heather: "Heather", jordan: "Jordan", caleb: "Caleb", sam: "Sam", lisa: "Lisa" };
const nm = (k) => (AGENTS[k] ? AGENTS[k].n : WHO_N[k] || k);
const isAgent = (k) => !!AGENTS[k];
// each meeting: when it meets, when it's next, the agenda drafted for next time, and its weeks, latest first.
// a task's q is the line in the transcript it came from: what was said, who said it, how far into the meeting
const MEETINGS = [
  { k: "sync", t: "Monday sync", type: "Leadership", dow: 1, at: 540, dur: 45, days: "Mondays", next: "Mon, Nov 2", doc: { job: "j9", file: "syncdoc", who: "orin" },
    agenda: [["The path to $40.03M", "riley"], ["Q4 hiring", "heather"], ["Onboarding plan", "jordan"]],
    weeks: [
      { id: "sync-9", d: "Monday, Oct 26", rel: "Yesterday", mins: 45, who: ["seth", "paul", "heather", "jordan", "caleb"], latest: true,
        tx: "tx-sync-9", src: [7, 13, 24], // its transcript, and the minute each decision was made
        recap: "We held the $40.03M plan, but there’s no margin: Riley’s three levers land just $50K over. Most of the hour went on Outbound, at 23% of pace since Sam moved to inbound. Caleb wants him back; inbound still needs him. Heather’s hiring plan is the one thing waiting on you.",
        decided: ["Hold the $40.03M plan through December", "Heather’s hiring plan goes to Paul by Friday", "Onboarding settles on one plan before Caleb’s next cohort"],
        confirm: [
          { k: "s9-rank", t: "Rank Sam’s old demo list, strongest first", who: "orin", due: "Fri", q: ["Somebody should rank Sam’s old list so it’s ready when he’s back.", "Caleb", 31] },
          { k: "s9-qbr", t: "Send QBR invites to the four quiet renewals", who: "calvin", due: "Thu", q: ["Those four haven’t heard from us since September.", "Jordan", 38] }],
        tasks: [
          { k: "s9-sign", t: "Sign off Heather’s Q4 hiring plan", who: "seth", due: "Fri", q: ["I’ll sign it off this week.", "You", 12] },
          { k: "s9-paul", t: "Send Paul the hiring number", who: "heather", due: "Fri", q: ["Paul needs the number by Friday to close the plan.", "Heather", 13] },
          { k: "s9-onb", t: "Agree one onboarding plan with Caleb", who: "jordan", due: "Thu", q: ["Jordan and I will land on one plan before the next cohort.", "Caleb", 24] },
          { k: "s9-fcst", t: "Forecast the year with all three levers", who: "riley", due: "Mon", q: ["Riley, run the year with all three levers before next Monday.", "You", 6] },
          { k: "s9-doc", t: "Write next week’s sync doc", who: "orin", due: "Mon", q: ["Lead next week’s doc with the gap, and say if there’s no margin.", "You", 41] },
          { k: "s9-risk", t: "Pull the at-risk list for Customer Value", who: "riley", due: "Tue", done: true, q: ["Riley, can we get the at-risk list in the channel today?", "Paul", 18] }] },
      { id: "sync-2", d: "Monday, Oct 19", rel: "Oct 19", mins: 25, who: ["seth", "paul", "heather", "jordan", "caleb"],
        recap: "A short one. Outbound had started to slip after Sam’s move, so Riley will send a read on it every Monday. Heather’s Q4 hiring plan comes to you by Friday.",
        decided: ["Riley sends a read on Outbound every Monday"],
        tasks: [
          { k: "s2-out", t: "Send the first Outbound read", who: "riley", due: "Oct 26", done: true, q: ["Riley, a read on Outbound every Monday.", "You", 8] },
          { k: "s2-hire", t: "Draft the Q4 hiring plan", who: "heather", due: "Oct 23", done: true, q: ["I’ll have the plan to you by Friday.", "Heather", 19] }] }] },
  { k: "hire", t: "Hiring sync", type: "Leadership", dow: 2, at: 840, dur: 30, every: 2, days: "Every other Tuesday", next: "Tue, Nov 3", maker: "orin",
    agenda: [["The hiring number", "heather"], ["The AE interview loop", "heather", "Who sits on it"]],
    weeks: [
      { id: "hire-3", d: "Tuesday, Oct 20", mins: 30, who: ["seth", "heather", "paul"], latest: true,
        recap: "Heather asked for six Q4 hires: three AEs, a CSM and two engineers for the HubSpot sync. Paul can fund four now. The open question is whether Outbound recovers enough to need the third AE.",
        decided: ["Offers made in November start in January", "The third AE waits on Outbound’s recovery"],
        tasks: [
          { k: "h3-plan", t: "Draft the Q4 hiring plan", who: "heather", due: "Oct 23", done: true, q: ["I’ll have the plan to you by Friday.", "Heather", 9] },
          { k: "h3-budget", t: "Check the budget for four hires", who: "paul", due: "Oct 23", done: true, q: ["I can fund four now; let me check the rest.", "Paul", 14] },
          { k: "h3-vol", t: "Read Outbound’s demo volume for the AE case", who: "riley", due: "Oct 26", done: true, q: ["Riley, does demo volume support a third AE?", "You", 21] }] }] },
  { k: "board", t: "Board prep", type: "Leadership", dow: 4, at: 900, dur: 60, nth: 3, days: "Third Thursday", next: "Thu, Nov 19", maker: "orin",
    agenda: [["Q4 forecast", "paul"], ["Hiring", "heather"]],
    weeks: [
      { id: "board-15", d: "Thursday, Oct 15", mins: 60, who: ["seth", "paul", "heather"], latest: true,
        recap: "The deck for the Q4 board meeting. Paul wants the plan held at $40.03M with the levers shown, not a new number. Heather’s hiring ask goes in as one slide.",
        decided: ["Hold the plan at $40.03M in the board deck"],
        tasks: [
          { k: "b15-deck", t: "Draft the board deck", who: "orin", due: "Nov 18", q: ["Orin, a first draft the day before prep.", "You", 41] }] }] },
  { k: "pipe", t: "Pipeline review", type: "Revenue", dow: 4, at: 600, dur: 30, days: "Thursdays", next: "Thu, Oct 29", maker: "marco",
    agenda: [["Outbound", "caleb"], ["Booked demos that don’t happen", "marco"]],
    weeks: [
      { id: "pipe-5", d: "Thursday, Oct 22", rel: "Last Thursday", mins: 30, who: ["caleb", "sam", "lisa"], latest: true,
        recap: "Webinar sign-ups are booking but not showing up. Lisa’s reminders go out an hour before each session from now on. Outbound lost 14 of the last 20 demos, and 11 got no follow-up; Sam’s on those.",
        decided: ["Webinar sign-ups get a reminder an hour before", "Outbound’s lost demos get a follow-up within two days"],
        tasks: [
          { k: "p5-fu", t: "Send the 11 lost-demo follow-ups", who: "sam", due: "Oct 23", late: true, chased: "Orin nudged Sam this morning", q: ["I’ll send the 11 follow-ups by Friday.", "Sam", 15] },
          { k: "p5-vis", t: "Make reminder visuals for webinar sign-ups", who: "marco", due: "Wed", q: ["Marco can make the reminder visuals.", "Lisa", 9] },
          { k: "p5-why", t: "Find why booked demos don’t happen", who: "marco", due: "Thu", q: ["Why are booked demos not showing? Get me the real reason.", "Caleb", 22] },
          { k: "p5-rec", t: "Share the Q4 campaign recap", who: "lisa", due: "Oct 23", done: true, q: ["I’ll share the recap tomorrow.", "Lisa", 34] }] }] },
  { k: "fcst", t: "Forecast call", type: "Revenue", dow: 5, at: 660, dur: 30, days: "Fridays", next: "Fri, Oct 30", maker: "riley",
    agenda: [["Where the year lands", "riley"], ["Expansion", "jordan"]],
    weeks: [
      { id: "fcst-6", d: "Friday, Oct 23", mins: 30, who: ["paul", "caleb", "seth"], latest: true,
        recap: "ARR is at $35.75M, 89% of the $40.03M plan. At October’s rate the year lands $1.09M short; Riley’s three levers would close it with $50K to spare.",
        decided: ["Plan the year on the three levers, not October’s rate"],
        tasks: [
          { k: "f6-size", t: "Size each lever by month", who: "riley", due: "Oct 26", done: true, q: ["Riley, size each lever by month.", "Paul", 11] },
          { k: "f6-board", t: "Send the board where October stands", who: "paul", due: "Oct 26", done: true, q: ["I’ll send the board where October stands on Monday.", "Paul", 26] }] }] },
  { k: "outb", t: "Outbound check-in", type: "Revenue", dow: 3, at: 660, dur: 30, days: "Wednesdays", next: "Tomorrow", maker: "riley",
    agenda: [["Booked demos", "caleb"], ["Sam’s old demos", "orin"]],
    weeks: [
      { id: "outb-4", d: "Wednesday, Oct 21", mins: 30, who: ["caleb", "sam"], latest: true,
        recap: "Outbound kept slipping after Sam moved to inbound. Caleb wants a ranked list of Sam’s old demos so the rest of the team can pick them up.",
        decided: ["Caleb’s team works Sam’s old demos first"],
        tasks: [
          { k: "o4-read", t: "Send a read on booked demos", who: "riley", due: "Oct 26", done: true, q: ["Riley, where are booked demos by Monday?", "Caleb", 9] }] }] },
  { k: "mkt", t: H("Marketing weekly", "Marketing weekly: Portal launch, webinar no-shows and the Q4 paid budget"), type: "Revenue", dow: 2, at: 600, dur: 30, days: "Tuesdays", next: "Tue, Nov 3", maker: "marco",
    agenda: H([["Portal launch", "lisa"], ["Webinar no-shows", "marco"]], [["Portal launch at the 25 brokerages that signed up first, and what the next 25 need", "lisa"], ["Webinar no-shows: a third of sign-ups don’t show, and most of them never open the reminder", "marco"], ["The Q4 paid budget: where the last $40K goes", "paul"], ["The case study with Harbor Point Realty & Associates", "lisa"]]),
    weeks: [
      { id: "mkt-10", d: "Tuesday, Oct 27", mins: 30, who: ["seth", "lisa", "caleb"], latest: true,
        recap: H("The Portal launch has inbound at 128% of pace. Webinar sign-ups are strong, but a third don’t show. Lisa wants the reminder visuals out before Thursday’s webinar.", "The Portal launch has inbound at 128% of pace, most of it from brokerages over 50 agents. Webinar sign-ups are strong, but a third don’t show, and most of them never open the reminder. Lisa wants new reminder visuals out before Thursday’s webinar, sent at two hours as well as at a day. Paul wants the last $40K of the Q4 budget moved from LinkedIn to search, where a demo costs a third as much."),
        decided: [], // the reminder visuals are your task above; a task isn’t a decision (Seth, Dec 18)
        confirm: [{ k: "m10-ns", t: "Pull last month’s webinar no-show list", who: "marco", due: "Thu", q: ["Can we see who signed up and didn’t show last month?", "Lisa", 12] }],
        tasks: [
          { k: "m10-ok", t: "OK the reminder visuals for Thursday’s webinar", who: "seth", due: "Wed", add: "visuals", q: ["Can you OK the visuals by Wednesday so they go out in time?", "Lisa", 22] },
          { k: "m10-close", t: "Pick the webinar’s closing slide", who: "seth", due: "Thu", q: ["Can you pick which closing slide we end on? I’ve got two options.", "Lisa", 31],
            // Lisa's two closing slides for the webinar deck (webdeck): you pick the one it ends on
            opts: [{ k: "wA", l: "Next steps", layout: "list", t: "Next steps", items: ["Book a demo with your team", "Questions go to Customer Value"] },
              { k: "wB", l: "One ask", layout: "cover", over: "Fello · Q1 webinar", t: "Book your team’s demo this week", sub: "Questions go to Customer Value" }] },
          { k: "m10-copy", t: "Draft the webinar invite copy", who: "lisa", due: "Wed", q: ["I’ll redo the invite copy tomorrow.", "Lisa", 18] }] },
      { id: "mkt-3", d: "Tuesday, Oct 20", mins: 25, who: ["lisa", "caleb"],
        recap: "The Portal launch went live last week. Early inbound looks strong, so paid spend stays flat for two weeks to see what Portal does on its own.",
        decided: ["Paid spend stays flat for two weeks"],
        tasks: [
          { k: "m3-read", t: "Send the first Portal inbound read", who: "marco", due: "Oct 26", done: true, q: ["Marco, a read on Portal inbound next Monday?", "Lisa", 14] }] }] },
  { k: "renew", t: "Renewals", type: "Customers", dow: 3, at: 780, dur: 30, days: "Wednesdays", next: "Tomorrow", maker: "calvin",
    agenda: [["Brightline’s offer", "jordan"], ["Accounts to call first", "riley", "Riley’s ranking of the at-risk book"]],
    weeks: [
      { id: "renew-4", d: "Wednesday, Oct 21", rel: "Last Wednesday", mins: 30, who: ["jordan", "seth"], latest: true,
        recap: "Brightline cut 12 seats ahead of their Nov 14 renewal. Jordan’s called them and brings you an offer before Friday. Four SMB renewals have gone quiet; Calvin drafted QBR invites from Jordan.",
        decided: ["Every renewal due by Dec 31 gets touched this month", "Discounts over 15% come to you"],
        tasks: [
          { k: "r4-offer", t: "Bring Brightline’s offer to you", who: "jordan", due: "Fri", q: ["Bring me the offer before their renewal.", "You", 17] },
          { k: "r4-yes", t: "Decide on Brightline’s offer", who: "seth", due: "Fri", q: ["I’ll make the call on it before Saturday.", "You", 18] },
          { k: "r4-rank", t: "Rank at-risk accounts by who to call first", who: "riley", due: "Wed", q: ["Who do we call first? Riley, rank them.", "Jordan", 20] },
          { k: "r4-call", t: "Call Brightline about the 12 seats", who: "jordan", due: "Oct 23", done: true, q: ["I’ll call Brightline this week.", "Jordan", 5] },
          { k: "r4-qbr", t: "Draft QBR invites for the four quiet renewals", who: "calvin", due: "Oct 22", done: true, q: ["Calvin can draft those from Jordan.", "You", 11] }] }] },
  { k: "onb", t: "Onboarding standup", type: "Customers", dow: 4, at: 540, dur: 15, days: "Thursdays", next: "Thu, Oct 29", maker: "calvin",
    agenda: [["The next cohort’s plan", "jordan"]],
    weeks: [
      { id: "onb-5", d: "Thursday, Oct 22", mins: 15, who: ["jordan", "caleb"], latest: true,
        recap: "Jordan and Caleb still disagree. Jordan’s 5-day plan gets accounts to value about 4 days faster; Caleb wants 10 days for the bigger brokerages. It goes to Monday sync.",
        decided: ["Take the plan question to Monday sync"],
        tasks: [
          { k: "o5-side", t: "Write up both plans side by side", who: "calvin", due: "Oct 23", done: true, q: ["Calvin, put both plans side by side for Monday.", "Jordan", 7] },
          { k: "o5-pick", t: "Pick the next cohort’s accounts", who: "caleb", due: "Thu", q: ["I’ll pick the next cohort by Thursday.", "Caleb", 11] }] }] },
  { k: "1paul", t: "1:1 with Paul", type: "People", dow: 3, at: 960, dur: 30, days: "Wednesdays", next: "Tomorrow",
    agenda: [["Margin to plan", "paul"]],
    weeks: [
      { id: "1p-4", d: "Wednesday, Oct 21", mins: 30, who: ["seth", "paul"], latest: true,
        recap: "Paul is comfortable holding the plan, but wants the margin watched every week. He’ll bring the hiring number once Heather’s plan is signed.",
        decided: ["Margin to plan is reviewed every week"],
        tasks: [
          { k: "1p4-num", t: "Bring the hiring number", who: "paul", due: "Oct 30", q: ["Once it’s signed, I’ll have the number for you.", "Paul", 12] }] }] },
  { k: "1heather", t: "1:1 with Heather", type: "People", dow: 5, at: 900, dur: 30, every: 2, days: "Every other Friday", next: "Fri, Nov 6",
    agenda: [["Offers", "heather"]],
    weeks: [
      { id: "1h-6", d: "Friday, Oct 23", mins: 30, who: ["seth", "heather"], latest: true,
        recap: "Heather walked through the Q4 hiring plan before sending it: four roles now, two in January. She wants a yes by Friday so offers go out before Thanksgiving.",
        decided: ["The plan comes to you for sign-off"],
        tasks: [
          { k: "1h6-send", t: "Send the hiring plan for sign-off", who: "heather", due: "Oct 26", done: true, q: ["I’ll send it to you Monday.", "Heather", 22] }] }] },
];
const GLIDE = { type: "easing", duration: 0.5, ease: [0.32, 0.72, 0, 1] };
const OPEN = { initial: { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: { height: 0, opacity: 0 }, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } };
export const DOWN = <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 4.5 3 3 3-3" /></svg>;
const TICK = (c = "#fff") => <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 5.2 4.1 7.3 8 2.8" /></svg>;

// what's confirmed, dropped and ticked, kept for the page
const st = { done: {}, conf: {}, drop: {}, deck: {}, notes: {}, tx: null, subs: new Set() }; // tx: the transcript being read, so the calendar card's bar can be its way back
const set = (o) => { Object.assign(st, o); st.subs.forEach((f) => f({})); };
// the phone's meeting page writes to the same record: a note on a task, the deck asked for
export const addNote = (k, text) => set({ notes: { ...st.notes, [k]: [...(st.notes[k] || []), text] } });
export const addFiles = (k, names) => set({ added: { ...(st.added || {}), [k]: [...((st.added && st.added[k]) || []), ...names] } });
export const askDeck = (mk) => set({ deck: { ...st.deck, [mk]: true } });
export const useSt = () => { const [, f] = useState(0); useEffect(() => { const g = () => f((x) => x + 1); st.subs.add(g); return () => st.subs.delete(g); }, []); return st; };
// a step that's also on Home is the same record: the decisions on you, and the steps an agent can take once you say so.
// Deciding it on either page decides it on both
const LINK = { "s9-sign": "hire", "r4-yes": "bline", "s9-rank": "orin-prop", "s9-qbr": "calvin-smb", "m10-ns": "marco-ns" };
const G = { own: {}, gone: {} }; // the goal store, as last read
export const isDone = (t) => (LINK[t.k] && t.who === "seth" && ME() === "seth" ? !!G.own[LINK[t.k]] : t.k in st.done ? st.done[t.k] : !!t.done);
export const tasksOf = (w) => [...(w.confirm || []).filter((t) => G.own[LINK[t.k]]), ...w.tasks];
const lateOf = (m) => m.weeks[0] && tasksOf(m.weeks[0]).filter((t) => t.late && !isDone(t)).length;

// every task is a box: tick it when it's done (an agent's ticks itself when the agent finishes)
function Mark({ t, done }) {
  const linked = LINK[t.k] && t.who === "seth" && ME() === "seth";
  const tick = (e) => { e.stopPropagation(); if (linked) { if (done) unchoose(LINK[t.k]); else { const mv = moveOf(LINK[t.k]); mv && choose(mv, mv.rec); } return; } set({ done: { ...st.done, [t.k]: !done } }); };
  return <button type="button" className={`mg-cb${done ? " is-on" : ""}`} role="checkbox" aria-checked={done} aria-label={t.t} onClick={tick}>
    <motion.svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <motion.path d="M2 5.2 4.1 7.3 8 2.8" initial={false} animate={{ pathLength: done ? 1 : 0 }} transition={{ duration: done ? 0.28 : 0.12, ease: [0.22, 1, 0.36, 1] }} /></motion.svg></button>;
}
// your task, as one of our cards: who asked you and when, the task as its headline, their words, and the footer's two moves
// (done; hear it where it was said). Ticked, it says so and lets you take it back
// tick a task, or take the tick back (a task tied to a goal's move makes that move, or undoes it)
// the work being done on a task (an agent's job whose words match it): Marco's visuals for "OK the reminder visuals"
const tWords = (t) => new Set(String(t).toLowerCase().replace(/[^a-z ]/g, " ").split(/\s+/).filter((x) => x.length > 4));
export const workFor = (t) => { const A = typeof window !== "undefined" && window.__northAgents; if (!A || !A.jobs) return null; const tw = tWords(t.t);
  const j = A.jobs().filter((j) => !j.arch).map((j) => ({ j, n: [...tWords(j.t)].filter((x) => tw.has(x)).length })).filter((x) => x.n >= 2).sort((a, b) => b.n - a.n)[0];
  return j ? { j: j.j, d: A.detail ? A.detail(j.j.id) : null } : null; };
// a meeting's task as the thing you open to do it (the panel beside a conversation, or its page): what's asked, by whom, the work
// it's about, and the move that does it. The plan's Needs your eyes and Your Day's Open build it the same way
export const taskFile = (mkey, tk) => { const it = dayAgenda(0).items.find((e) => e.k === mkey), w = it && it.m && it.m.weeks[0], t = w && tasksOf(w).find((q) => q.k === tk);
  if (!t) return null; const work = workFor(t), [said, who] = t.q || [], look = work && work.j.kind === "images";
  return { k: `task-${t.k}`, t: t.t, face: who ? String(who).toLowerCase() : "north", task: t, work, said, who,
    okL: look ? "OK them" : t.opts ? "End on this" : "Mark it done", ok: () => toggleTask(t) }; };
export function toggleTask(t) { const done = isDone(t); if (LINK[t.k] && t.who === "seth" && ME() === "seth") { if (done) unchoose(LINK[t.k]); else { const mv = moveOf(LINK[t.k]); mv && choose(mv, mv.rec); } return; } set({ done: { ...st.done, [t.k]: !done } }); }
const TC_EASE = [0.22, 1, 0.36, 1], FOLD = { duration: 0.42, delay: 0.22, ease: TC_EASE };
// your open tasks from a meeting as cards. Marking one done lifts the card away. In the recap it lands, ticked, in the meeting's
// Tasks list (the record, and the way to take it back); where there's no list (the phone's meeting row) a quiet line takes its
// place for a few seconds ("Done: … Undo"). Desktop recap and the phone's meeting row share this
// gap: the room above the stack. It lives inside the part that folds (not as the section's margin), so when the last card goes the
// space goes with it instead of collapsing in one snap; taken back, the stack grows in with it
export function YourTasks({ tasks, w, i0 = 0, className, undo: withUndo = true, gap = 0, swipe = false, onOpen }) {
  useSt(); const [gone, setGone] = useState([]), [top, setTop] = useState(null);
  useEffect(() => { if (!gone.length) return; const id = setTimeout(() => setGone([]), 6000); return () => clearTimeout(id); }, [gone]);
  const open = tasks.filter((t) => !isDone(t)), undo = tasks.filter((t) => gone.includes(t.k) && isDone(t));
  // more than one: a stack. The front card is whole; the rest peek out under it as edges (tap one to bring it forward).
  // Done on the front card lifts it away and the next comes forward; done on the last folds the stack away
  const front = open.find((t) => t.k === top) || open[0], rest = open.filter((t) => t !== front), edges = rest.slice(0, 2);
  const next = open[(open.indexOf(front) + 1) % open.length]; // round the stack, in order (with three, the first comes back last)
  return (
    <section className={className}>
      <AnimatePresence initial={false}>
        {front && (
          <motion.div key="stack" className="mg-tc-w" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
            transition={{ duration: 0.42, ease: TC_EASE }}
            exit={{ opacity: 0, height: 0, transition: { opacity: { duration: 0.24, delay: 0.16 }, height: FOLD } }}>
            {/* the room above and below the stack is content of the part that folds (padding on it would fold to the padding, not 0) */}
            <div className="mg-tc-room" style={{ height: gap }} />
            <div className="mg-tc-stack" style={{ "--n": edges.length }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={front.k} className="mg-tc-front" initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  {...(swipe && rest.length ? { drag: "x", dragSnapToOrigin: true, dragElastic: 0.5, dragConstraints: { left: 0, right: 0 }, style: { touchAction: "pan-y" },
                    onDragEnd: (_, i) => { if (Math.abs(i.offset.x) > 70 || Math.abs(i.velocity.x) > 400) setTop(next.k); } } : {})}
                  exit={{ opacity: 0, y: -10, scale: 0.98, transition: { duration: 0.18, delay: 0.12 } }} transition={{ duration: 0.42, delay: 0.3, ease: TC_EASE }}>
                  <TaskCard t={front} w={w} i={i0} onOpen={onOpen} onDone={() => withUndo && setGone((g) => [...g, front.k])} />
                </motion.div>
              </AnimatePresence>
              <AnimatePresence initial={false}>
                {edges.map((t, d) => (
                  <motion.button type="button" key={`e${d}`} className="mg-tc-edge" style={{ "--d": d + 1 }} aria-label={`Show the next task: ${t.t}`} title={t.t}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: TC_EASE }} onClick={() => setTop(next.k)} />))}
              </AnimatePresence>
            </div>
            <div className="mg-tc-room" style={{ height: 12 }} />
          </motion.div>)}
        {undo.map((t) => (
          <motion.div key={`u${t.k}`} className="mg-tc-undo" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.42, delay: 0.22, ease: TC_EASE }}>
            <div><span>Done: {t.t}</span><button type="button" className="link" onClick={() => { toggleTask(t); setGone((g) => g.filter((k) => k !== t.k)); }}>Undo</button></div>
          </motion.div>))}
      </AnimatePresence>
    </section>);
}
export function TaskCard({ t, w, i, onDone, onOpen }) {
  useSt(); const done = isDone(t), openTx = useContext(TxCtx), fileR = useRef(null), got = (st.added && st.added[t.k]) || [];
  const [said, who, min] = t.q || [], from = who && who !== "You" ? (w.who.find((p) => nm(p).split(" ")[0] === who) || null) : null;
  const toggle = () => { if (!done && onDone) onDone(); toggleTask(t); };
  return (
    <div className={`card mg-tc${done ? " is-done" : ""}`} style={{ "--i": i }}>
      {/* on the phone the card is the overview: tap it for the whole task (what's needed, the moment it was asked, the work on it) */}
      <div className={`surface mg-tc-s${onOpen ? " is-tap" : ""}`} {...(onOpen ? { role: "button", tabIndex: 0, "aria-label": `Open: ${t.t}`, onClick: () => onOpen(t) } : {})}>
        <div className="mg-tc-top">
          {from ? <Av k={from} size={22} /> : <Av k={ME()} size={22} />}
          <span>{from ? `${who} asked you` : "You said you would"}</span>
          <em className={t.late && !done ? "is-late" : ""}>{done ? "Done" : t.late ? "Late" : `Due ${t.due}`}</em>
        </div>
        <h4>{t.t}</h4>
        {said && <p>“{said}”</p>}
        <AnimatePresence initial={false}>{got.length > 0 && <motion.div key="got" className="mg-tc-got" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          <span>Added {got[0]}{got.length > 1 ? ` and ${got.length - 1} more` : ""}</span></motion.div>}</AnimatePresence>
      </div>
      <div className="card-foot mg-tc-f">
        {/* the task's two moves as buttons: done, the main call, on the left; what it takes (the webinar's visuals) on the right */}
        {onOpen && t.add && !done ? <button type="button" className="mg-tc-see" onClick={(e) => { e.stopPropagation(); onOpen(t); }}><span>See the {t.add}</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg></button>
          : onOpen ? <button type="button" className="mg-tc-see" onClick={(e) => { e.stopPropagation(); toggle(); }}><span>{done ? "Not done yet" : "Mark it done"}</span>{!done && <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>}</button>
          : <motion.button type="button" className={`${done ? "btn-sec" : "btn-pri"} mg-tc-do`} whileTap={{ scale: 0.97 }} onClick={toggle}>{done ? "Not done yet" : "Mark it done"}</motion.button>}
        {t.add && !onOpen && <motion.button type="button" className="btn-sec mg-tc-add" whileTap={{ scale: 0.97 }} onClick={() => fileR.current && fileR.current.click()}>{got.length ? `Add more ${t.add}` : `Add ${t.add}`}</motion.button> }
        {t.add && <input ref={fileR} type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => { const f = [...e.target.files].map((x) => x.name); if (f.length) set({ added: { ...(st.added || {}), [t.k]: [...got, ...f] } }); e.target.value = ""; }} />}
      </div>
    </div>);
}
// a row that grows its hover from the cursor
function useHover() { const [hv, setHv] = useState(false), at = useRef({ x: 100, w: 600 });
  return [hv, at, { onPointerEnter: (e) => { const r = e.currentTarget.getBoundingClientRect(); at.current = { x: e.clientX - r.left, w: r.width }; setHv(true); }, onPointerLeave: () => setHv(false) }]; }

// the transcript reads inside the meeting, where you were: "Read from…" and the Transcript link swap the recap for it, and Back
// (or Esc) brings the recap back as you left it, scrolled where you were, the moment still open
const TxCtx = createContext(null);
const scrollerOf = (el) => { for (let e = el && el.parentElement; e; e = e.parentElement) { const o = getComputedStyle(e).overflowY; if (o === "auto" || o === "scroll") return e; } return document.scrollingElement; };
const ARROW_L = <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 8H3M7 4 3 8l4 4" /></svg>;
const ARROW_R = <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
function Moment({ tx, min, text }) {
  const mo = momentOf(tx, min, text), openTx = useContext(TxCtx);
  if (!mo) return text ? <p className="mg-mo-q">“{text}”</p> : null;
  return (
    <div className="mg-mo">
      {mo.lines.map(([, who, t], j) => <p key={j} className={j === mo.at ? "is-on" : ""}><b>{who}</b>{t}</p>)}
      <button type="button" className="mg-mo-go" onClick={(e) => { e.stopPropagation(); openTx ? openTx(min) : showFile(tx, e.currentTarget, { min }); }}>Read from {min} min{ARROW_R}</button>
    </div>);
}
// a row that joins the list after the page has arrived (your task, ticked on its card) grows in, in the same beat the card lifts
// away; taken back, it folds out as the card returns
const ROW_IN = { initial: { height: 0, opacity: 0, overflow: "hidden" }, animate: { height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } },
  exit: { height: 0, opacity: 0, overflow: "hidden", transition: { duration: 0.3, ease: TC_EASE } } };
function Task({ t, i, tx }) {
  const [src, setSrc] = useState(false), [hv, at, hov] = useHover(), done = isDone(t);
  return (
    <motion.li layout="position" layoutId={`mg-${t.k}`} className={`mg-t${done ? " is-done" : ""}`} style={{ "--i": i }} {...ROW_IN}
      transition={{ layout: GLIDE, default: { duration: 0.42, delay: 0.12, ease: TC_EASE } }}>
      <div className="mg-t-in" onClick={() => setSrc((v) => !v)} {...hov}>
        <AnimatePresence>{hv && <RowHover key="h" o={at.current} t={GLIDE} />}</AnimatePresence>
        <span className="mg-t-c"><Mark t={t} done={done} /></span>
        <span className="mg-t-t">{t.t}{t.chased && !done && <small>{t.chased}</small>}</span>
        <span className="mg-t-who" title={nm(t.who)}><Av k={t.who} size={20} /></span>
        <span className={`mg-t-due${t.late && !done ? " is-late" : ""}`}>{t.late && !done ? "Late" : t.due}</span>
      </div>
      <AnimatePresence initial={false}>{src && <motion.div key="q" className="mg-q" {...OPEN}>
        {tx ? <Moment tx={tx} min={t.q[2]} text={t.q[0]} /> : <p>“{t.q[0]}”<span>{t.q[1]}, {t.q[2]} min in</span></p>}
        {(st.notes[t.k] || []).map((n, j) => <div key={j} className="mg-note">{withTags(n)}</div>)}
        <Mention onPost={(text) => set({ notes: { ...st.notes, [t.k]: [...(st.notes[t.k] || []), text] } })} />
      </motion.div>}</AnimatePresence>
    </motion.li>);
}
function Decision({ d, i, tx, min }) {
  const [open, setOpen] = useState(false), [hv, at, hov] = useHover();
  if (!tx || min == null) return <li style={{ "--i": i }}>{d}</li>;
  return (
    <li className="mg-dec-s" style={{ "--i": i }}>
      <div className="mg-dec-in" onClick={() => setOpen((v) => !v)} aria-expanded={open} {...hov}>
        <AnimatePresence>{hv && <RowHover key="h" o={at.current} t={GLIDE} />}</AnimatePresence>
        <span className="mg-dec-t">{d}</span><span className="mg-dec-m">{min} min</span>
      </div>
      <AnimatePresence initial={false}>{open && <motion.div key="m" className="mg-q" {...OPEN}><Moment tx={tx} min={min} /></motion.div>}</AnimatePresence>
    </li>);
}
// ---- @mentions on a task: type @ and the people (and agents) come up under the field; pick one with a click, Enter or Tab.
// Enter with the list closed posts the note under the task. A tagged name reads navy in the note.
const TAGGABLE = ["paul", "heather", "jordan", "caleb", "sam", "lisa", "orin", "calvin", "riley", "marco"];
const tagName = (k) => nm(k).split(" ")[0];
function withTags(text) { return text.split(/(@[A-Z][\w’']*)/).map((x, i) => (/^@[A-Z]/.test(x) && TAGGABLE.some((k) => "@" + tagName(k) === x) ? <b key={i} className="mg-at">{x}</b> : x)); }
function Mention({ onPost }) {
  const [v, setV] = useState(""), [hi, setHi] = useState(0), ref = useRef(null);
  const m = /(^|\s)@([\w’']*)$/.exec(v), q = m ? m[2].toLowerCase() : null;
  const list = q === null ? [] : TAGGABLE.filter((k) => tagName(k).toLowerCase().startsWith(q)).slice(0, 6);
  const pick = (k) => { setV(v.replace(/@([\w’']*)$/, "@" + tagName(k) + " ")); setHi(0); ref.current?.focus(); };
  const key = (e) => {
    if (list.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); setHi((h) => (h + (e.key === "ArrowDown" ? 1 : list.length - 1)) % list.length); return; }
    if (list.length && (e.key === "Enter" || e.key === "Tab")) { e.preventDefault(); pick(list[hi] || list[0]); return; }
    if (e.key === "Enter" && v.trim()) { e.preventDefault(); onPost(v.trim()); setV(""); return; }
    if (e.key === "Escape") { e.stopPropagation(); if (list.length) setV(v.replace(/@([\w’']*)$/, "")); else ref.current?.blur(); } };
  return (
    <div className="mg-mn" onClick={(e) => e.stopPropagation()}>
      <GrowField ref={ref} value={v} onChange={(e) => { setV(e.target.value); setHi(0); }} onKeyDown={key} placeholder="Add a note · @ to mention someone" aria-label="Add a note" />
      <AnimatePresence>{list.length > 0 && <motion.div className="mg-mn-l" role="listbox" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
        {list.map((k, i) => <button key={k} type="button" role="option" aria-selected={i === hi} className={i === hi ? "is-on" : ""} onMouseDown={(e) => { e.preventDefault(); pick(k); }} onMouseEnter={() => setHi(i)}>
          <Av k={k} size={18} /><span>{nm(k)}</span>{isAgent(k) && <em>Agent</em>}</button>)}
      </motion.div>}</AnimatePresence>
    </div>);
}

// ---- what opens under the meeting's title: who was there, what was said, and the meetings before this one
// who was there and the meetings before this one: menus that grow out of their links, the way the date's menu did.
// A list that will keep growing (every week of a meeting) scrolls inside the menu instead of pushing the page down.
// Esc closes the menu only, never the meeting under it.
export function Dd({ label, cls = "", menu, long, right }) {
  const [o, setO] = useState(false), ref = useRef(null), [bs, setBs] = useState({ w: 200, h: 28 });
  useEffect(() => { if (!o) return; const f = (e) => { if (!ref.current?.contains(e.target)) setO(false); }, k = (e) => { if (e.key === "Escape") { e.stopPropagation(); setO(false); } };
    addEventListener("pointerdown", f); addEventListener("keydown", k, true); return () => { removeEventListener("pointerdown", f); removeEventListener("keydown", k, true); }; }, [o]);
  return (
    <div className={`mg-dd mg-dd-l${right ? " is-right" : ""}${o ? " is-open" : ""}`} ref={ref}>
      <button type="button" className={`mg-rc-l${cls}`} aria-haspopup="listbox" aria-expanded={o} onClick={(e) => { setBs({ w: e.currentTarget.offsetWidth, h: e.currentTarget.offsetHeight }); setO((v) => !v); }}>{label}{DOWN}</button>
      <AnimatePresence>{o && <motion.div className={`mg-dd-m${long ? " is-long" : ""}`} role="listbox" style={{ "--bw": `${bs.w}px`, "--bh": `${bs.h}px` }} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
        <div className="mg-dd-s">{menu(() => setO(false))}</div>
      </motion.div>}</AnimatePresence>
    </div>);
}

// a meeting on its own, for the phone: the same recap the desktop opens (story, your task cards, decided, everyone's tasks, the
// agenda, the transcript), on a page of its own
export function MeetingRecap({ m }) { return <Recap m={m} />; }
function Recap({ m, wk, next, inCard }) {
  useSt(); Object.assign(G, useGoals());
  const [wid, setW] = useState(wk || m.weeks[0].id), w = m.weeks.find((x) => x.id === wid) || m.weeks[0];
  const tasks = tasksOf(w), mine = tasks.filter((t) => t.who === ME()), rest = tasks.filter((t) => t.who !== ME());
  const doneMine = mine.filter(isDone), listed = [...doneMine, ...rest], heading = doneMine.length || !mine.length ? "Tasks" : "Everyone else’s tasks";
  // one of three things opens under the title at a time; Esc or a click anywhere else closes it
  const tx = st.tx && st.tx.w === w.id ? st.tx : null, setTx = (x) => set({ tx: x && { ...x, w: w.id } });
  const keep = useRef(0), artR = useRef(null), seenTx = useRef(false);
  useEffect(() => () => set({ tx: null }), []); // closing the meeting closes its transcript
  const openTx = (min) => { const sc = scrollerOf(artR.current); keep.current = sc ? sc.scrollTop : 0; seenTx.current = true; setTx({ min, t: Date.now() }); };
  const closeTx = () => setTx(null);
  useLayoutEffect(() => { if (tx) return; const sc = scrollerOf(artR.current); if (sc && seenTx.current) sc.scrollTop = keep.current; }, [tx]);
  useEffect(() => { if (!tx) return; const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); setTx(null); } }; addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, [tx]);
  useEffect(() => setTx(null), [w.id]);
  // the transcript's parts stay in view under the meeting's pinned title
  useLayoutEffect(() => { const a = artR.current, h = a && a.querySelector(".mg-rc-h"); if (!h) return; const inCard = !!a.closest(".mg-full"); // in the calendar's card the title pins under the card's own bar (70px)
    const f = () => a.style.setProperty("--tx-top", `${(inCard ? 70 : 0) + Math.round(h.getBoundingClientRect().height) + 16}px`); const ro = new ResizeObserver(f); ro.observe(h, { box: "border-box" }); f(); return () => ro.disconnect(); }, [tx]); // its padding changes as it pins
  const job = m.doc && agentJobs(40).find((x) => x.j.id === m.doc.job), deck = st.deck[m.k];
  // once it's arrived, a row that moves (a step confirmed into Since then) travels instead of arriving again
  const [settled, setSettled] = useState(false);
  useEffect(() => { setSettled(false); const t = setTimeout(() => setSettled(true), 1100); return () => clearTimeout(t); }, [w.id]);
  // scrolled into a long recap, the meeting's name and its date stay pinned above it, tightened to one quiet bar
  const sentR = useRef(null), [stuck, setStuck] = useState(false);
  useEffect(() => { const el = sentR.current, root = el && el.closest(".scroll"); if (!el || typeof IntersectionObserver === "undefined") return;
    const off = el.closest(".mg-full") ? 68 : 0; // opened from the calendar, it pins under the calendar's own way back
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds ? e.rootBounds.top : 0) + 2), { root, threshold: 0, rootMargin: `-${off}px 0px 0px 0px` });
    io.observe(el); return () => io.disconnect(); }, [w.id]);
  let n = 0;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <TxCtx.Provider value={w.tx ? openTx : null}>
      <motion.article ref={artR} key={w.id} className={`mg-rc${settled ? " is-settled" : ""}${tx ? " is-tx" : ""}${seenTx.current ? " is-kept" : ""}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }} transition={{ duration: 0.2 }}>
        {/* the meeting you chose on the left is the title here; under it, which week (the way back to earlier ones), who was there, how long */}
        <div ref={sentR} className="mg-rc-sent" aria-hidden="true" />
        <header className={`mg-rc-h${stuck ? " is-stuck" : ""}`} style={{ "--i": n++ }}>
          {/* the title on the left; who was there and the weeks before, as menus on its right edge, on the same line */}
          <div className="mg-rc-row">
            {/* reading the transcript, the title says so: it swaps in place, the same lift as everything else here */}
            <div key={tx ? "title-tx" : "title-rc"} className={`mg-rc-top${seenTx.current ? " mg-swap" : ""}`}>{tx
              ? <><h2 className="mg-name">Transcript:</h2><span className="mg-d">{m.t}, {w.d.split(", ").pop()}</span></>
              : <><LongText as="h2" className="mg-name" text={`${m.t}:`} tip={m.t} /><span className="mg-d">{w.d}</span></>}</div>
            {!tx && <div key="acts" className={`mg-rc-acts${seenTx.current ? " mg-swap" : ""}`}>
              {/* who was there: their faces open it; each person starts a chat with them, the first row with everyone, about this meeting */}
              <Dd cls=" is-who" right label={<span className="mg-faces" aria-label={`${w.who.length} people`}>{w.who.map((p, i) => <span key={p} style={{ zIndex: 10 - i }}><Av k={p} size={20} /></span>)}</span>}
                menu={(close) => { const others = w.who.filter((p) => p !== "seth"), chat = (ks) => { close(); dispatchEvent(new CustomEvent("north:compose", { detail: { text: ks.map((k) => "@" + nm(k).split(" ")[0]).join(" ") + " ", topic: m.t, mode: "float" } })); }; // a small window over the page: the meeting stays readable
                  return [...w.who.map((p) => { const n = tasks.filter((t) => t.who === p).length, inner = <><Av k={p} size={20} /><span>{nm(p)}</span><em>{n ? `${n} task${n > 1 ? "s" : ""}` : ""}</em></>;
                      return p === "seth" ? <div key={p} className="mg-dd-r">{inner}</div> : <button key={p} type="button" className="mg-dd-r" onClick={() => chat([p])} title={`Chat with ${nm(p)}`}>{inner}</button>; }), others.length > 1 && <button key="all" type="button" className="mg-dd-all" onClick={() => chat(others)}><span className="mg-faces">{others.map((p, i) => <span key={p} style={{ zIndex: 10 - i }}><Av k={p} size={20} /></span>)}</span><span>Chat with everyone</span></button>]; }} />
              {m.weeks.length > 1 && <Dd label="Previous meetings" right long={m.weeks.length > 8}
                menu={(close) => m.weeks.map((x) => <button key={x.id} type="button" role="option" aria-selected={x.id === w.id} className={x.id === w.id ? "is-on" : ""} onClick={() => { setW(x.id); close(); }}>
                  <span className="mg-dd-tick">{x.id === w.id && TICK("currentColor")}</span><span>{x.d}</span><em>{x.mins} min</em></button>)} />}
            </div>}
          </div>
          {/* in the list, reading the transcript, the way back sits under the title; in the calendar's card it's the card's own bar */}
          {tx && !inCard && <div key="sub-tx" className="mg-rc-sub mg-swap">
            <button type="button" className="mg-rc-l mg-back" onClick={closeTx}>{ARROW_L}Back to recap</button></div>}
        </header>
        {tx && <div key={tx.t} className="mg-txin"><TranscriptView doc={FILE_OF(w.tx)} min={tx.min} wait={0} /></div>}
        <div className="mg-rc-body" hidden={!!tx}>
        <p className="mg-story" style={{ "--i": n++ }}>{w.recap}</p>
        {/* the whole record, right under what it's the record of */}
        {w.tx && <button type="button" className="mg-mo-go mg-rc-tx" style={{ "--i": n++ }} onClick={() => openTx(null)}>Read the transcript{ARROW_R}</button>}
        {/* then what this meeting left on you, as a card, before the rest of the record */}
        {mine.length > 0 && <YourTasks tasks={mine} w={w} i0={(n += mine.length) - mine.length} className="mg-yours" undo={false} gap={24} />}
        <LayoutGroup id={w.id}>
          {w.decided.length > 0 && <section className="mg-sec">
            <h3 style={{ "--i": n++ }}>Decided</h3>
            <ul className={`mg-dec${w.src ? " has-src" : ""}`}>{w.decided.map((d, j) => <Decision key={d} d={d} i={n++} tx={w.tx} min={w.src && w.src[j]} />)}</ul>
          </section>}
          {/* your open tasks are the cards above; here, everyone else's, and yours once they're done (ticked, first, so taking one
              back is the same tick). The heading says whose they are, and turns to just "Tasks" the moment one of yours lands */}
          <AnimatePresence initial={false}>{listed.length > 0 && <motion.section key="ts" className="mg-sec" {...OPEN}>
            <h3 style={{ "--i": n++ }}><AnimatePresence mode="wait" initial={false}><motion.span key={heading} style={{ display: "inline-block" }} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2, ease: TC_EASE }}>{heading}</motion.span></AnimatePresence></h3>
            <ul className="mg-ts"><AnimatePresence initial={false}>{listed.map((t) => <Task key={t.k} t={t} i={n++} tx={w.tx} />)}</AnimatePresence></ul>
          </motion.section>}</AnimatePresence>
        </LayoutGroup>
        {w.latest && <section className="mg-sec">
          <h3 style={{ "--i": n++ }}>Agenda<em>{m.next}</em></h3>
          <ol className="mg-ag">{m.agenda.map(([t, who, s], i) => <li key={t} style={{ "--i": n++ }}><span className="mg-n">{i + 1}</span><span className="mg-ag-t"><LongText as="b" lines={2} text={t} />{s && <span>{s}</span>}</span><Av k={who} size={20} /></li>)}</ol>
          <div className="mg-make" style={{ "--i": n++ }}>
            {m.doc ? (!job ? <button type="button" className="rt-b" onClick={(e) => showFile(m.doc.file, e.currentTarget)}>Open the doc</button>
              : <span className="mg-by"><Av k={m.doc.who} size={20} />{nm(m.doc.who)} is writing the doc</span>)
              : deck ? <span className="mg-by"><Av k={m.maker} size={20} />{nm(m.maker)} is making the deck</span>
              : m.maker ? <motion.button type="button" className="rt-b" whileTap={{ scale: 0.97 }} onClick={() => set({ deck: { ...st.deck, [m.k]: true } })}>Make the deck</motion.button> : null}
          </div>
        </section>}
        </div>
      </motion.article>
      </TxCtx.Provider>
    </AnimatePresence>);
}

// the meetings themselves, under a quiet label for their kind. The name leads; the next date lives on the recap's Agenda, not in a tip.
// Choosing one grows its fill from where you clicked
function List({ k, setK }) {
  useSt(); Object.assign(G, useGoals());
  const types = [...new Set(MEETINGS.map((m) => m.type))];
  return (
    <nav className="mg-nav" aria-label="Meetings">{types.map((ty) => <section key={ty}>
      <h4>{ty === "Customers" ? "Customer" : ty} meetings</h4>{/* "Leadership meetings": says what the list is */}
      <ul>{MEETINGS.filter((m) => m.type === ty).map((m) => <Item key={m.k} m={m} on={m.k === k} onPick={() => setK(m.k)} />)}</ul>
    </section>)}</nav>);
}
function Item({ m, on, onPick }) {
  const [hv, at, hov] = useHover(), late = lateOf(m);
  return (
    <li className={`mg-i${on ? " is-on" : ""}`}>
      <button type="button" aria-current={on ? "true" : undefined} onClick={onPick} {...hov}>
        {on && <SelIn key={m.k} className="mg-sel" />}
        <AnimatePresence>{hv && !on && <RowHover key="h" o={at.current} t={GLIDE} />}</AnimatePresence>
        <b>{m.t}</b>{late > 0 ? <em className="is-late">{late} late</em> : null}
      </button>
    </li>);
}

// every meeting has its record: the transcript, and the minute each decision was made in it
const TX_SRC = {"sync-2": [8], "hire-3": [13, 23], "board-15": [4], "pipe-5": [6, 14], "fcst-6": [16], "outb-4": [16], "mkt-10": [14], "mkt-3": [10], "renew-4": [12, 15], "onb-5": [5], "1p-4": [5], "1h-6": [16]};
MEETINGS.forEach((m) => m.weeks.forEach((w) => { if (TX_SRC[w.id]) { w.tx = "tx-" + w.id; w.src = TX_SRC[w.id]; } }));

// ---------- Calendar: the meetings laid out by day, week or month, in a card like the page's charts.
// Colour is the kind of meeting. A meeting opens out of its own block into a card beside it (its recap for that day, or the
// latest one, whose Agenda is what's coming); Esc or a click anywhere else folds it back. Views and weeks change with the
// meetings travelling to where they sit in the next one. Ask by typing or voice ("Thursday", "the pipeline review",
// "next week", "Nov 17") and it brings that day or meeting up.
const TYPES = { Leadership: "#2563a8", Revenue: TK.purple, Customers: TK.teal, People: TK.coral }; // navy is the text's colour, so leadership takes a true blue; ochre stays clear of coral (target) and red (behind)
export const NOW = new Date(2026, 9, 27, 11, 30), TODAY = new Date(2026, 9, 27); // the prototype’s today: Tue, Oct 27, late morning (the same today as the dashboards, the deals and the date filters: account.jsx, daterange.jsx)
const MIN_D = new Date(2026, 9, 1), MAX_D = new Date(2026, 11, 31);
const DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const H0 = 8, H1 = 18, PX = 96;
// the hour lines and, fainter, the half hours, in the same px the labels and meetings are placed by, so they can't drift apart
const GRID = `repeating-linear-gradient(to bottom, transparent 0 ${PX - 0.5}px, var(--line) ${PX - 0.5}px ${PX}px), repeating-linear-gradient(to bottom, transparent 0 ${PX / 2 - 0.5}px, rgba(9,53,85,.035) ${PX / 2 - 0.5}px ${PX / 2}px)`; // 8 AM to 6 PM, an hour a row: tall enough that a half hour holds its name and your task
const LAY = { duration: 0.55, ease: [0.32, 0.72, 0, 1] }; // the metric card's open: things travel, they don't jump
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const md = (d) => `${d.toLocaleString("en-US", { month: "short" })} ${d.getDate()}`;
const hm = (min) => { const h = Math.floor(min / 60), m = min % 60; return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`; };
const ampm = (h) => `${((h + 11) % 12) + 1} ${h < 12 ? "AM" : "PM"}`;
const same = (a, b) => a.toDateString() === b.toDateString();
const WK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monOf = (d) => addD(d, -((d.getDay() + 6) % 7));
const clampD = (d) => (d < MIN_D ? MIN_D : d > MAX_D ? MAX_D : d);
const dk = (d) => `${d.getMonth() + 1}-${d.getDate()}`;
const recDate = (w) => new Date(`${w.d.split(", ")[1]}, 2026`);
const ANCHOR2 = new Date(2026, 9, 20); // every-other-week meetings count from here
function occurs(m, d) {
  if (d.getDay() !== m.dow) return false;
  if (m.every === 2 && Math.round((d - ANCHOR2) / 864e5 / 7) % 2) return false;
  if (m.nth && Math.ceil(d.getDate() / 7) !== m.nth) return false;
  return true;
}
// what North booked (asked for anywhere): on the big calendar with the rest, pencilled in until it's set up
TYPES.booked = TK.slate;
const bookedOn = (d) => { const o = Math.round((d - TODAY) / 864e5); return BOOKED.filter((x) => x.off === o).map((x) => ({ key: x.k, booked: x, d, past: d < TODAY || (o === 0 && x.start + x.dur <= NOW.getHours() * 60 + NOW.getMinutes()), wk: null,
  m: { k: x.k, t: x.t, type: "booked", at: x.start, dur: x.dur, weeks: [] } })); };
const useBooked = () => { const [, f] = useState(0), b = bookedBusy(); useEffect(() => onBooked(() => f((v) => v + 1)), []);
  useEffect(() => { if (!b) return; const t = setInterval(() => f((v) => v + 1), 250); return () => clearInterval(t); }, [b]); };
function eventsOn(d, hidden = {}, withBooked = false) {
  if (withBooked) return [...eventsOn(d, hidden), ...bookedOn(d)].sort((a, b) => a.m.at - b.m.at);
  return MEETINGS.filter((m) => !hidden[m.type] && occurs(m, d)).map((m) => {
    const at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(m.at / 60), m.at % 60), past = at < NOW;
    const rec = m.weeks.find((w) => w.d === `${DAY[d.getDay()]}, ${md(d)}`) || (past ? m.weeks.find((w) => recDate(w) <= d) : null);
    return { key: `${m.k}-${dk(d)}`, m, d, past, wk: rec ? rec.id : null };
  }).sort((a, b) => a.m.at - b.m.at);
}

// ---- asking: a day, a week, a date, a meeting, or a view. No model: it reads the words, the way voice commands do
const MO = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const ALIAS = { sync: ["monday sync", "leadership sync"], hire: ["hiring"], board: ["board"], pipe: ["pipeline"], fcst: ["forecast"], outb: ["outbound"],
  mkt: ["marketing"], renew: ["renewal"], onb: ["onboarding"], "1paul": ["paul"], "1heather": ["heather"] };
export function findInCalendar(raw) {
  const t = ` ${String(raw || "").toLowerCase().replace(/[’']/g, "").replace(/[?.!,]/g, " ")} `;
  if (/\b(book|schedule|set up|tell|ask|message|text|remind)\b/.test(t)) return null; // not ours
  let d = null, span = "day", view = null, lastOne = /\b(last|previous)\b/.test(t) && !/\blast week\b/.test(t);
  if (/\bmonth\b/.test(t)) view = "month"; else if (/\bday view\b|\bby day\b/.test(t)) view = "day"; else if (/\bweek view\b|\bby week\b/.test(t)) view = "week";
  if (/\btoday\b/.test(t)) d = TODAY; else if (/\btomorrow\b/.test(t)) d = addD(TODAY, 1); else if (/\byesterday\b/.test(t)) d = addD(TODAY, -1);
  else if (/\bnext week\b/.test(t)) { d = addD(monOf(TODAY), 7); span = "week"; } else if (/\blast week\b/.test(t)) { d = addD(monOf(TODAY), -7); span = "week"; }
  else if (/\bthis week\b/.test(t)) { d = monOf(TODAY); span = "week"; }
  const mo = t.match(new RegExp(`\\b(${MO.join("|")})[a-z]*\\.? (\\d{1,2})(st|nd|rd|th)?\\b`)) || t.match(new RegExp(`\\b(\\d{1,2})(st|nd|rd|th)? (of )?(${MO.join("|")})`));
  if (mo) { const mi = MO.indexOf((mo[1].match(/[a-z]+/) ? mo[1] : mo[4]).slice(0, 3)), dd = +(mo[1].match(/\d/) ? mo[1] : mo[2]); d = new Date(2026, mi, dd); span = "day"; }
  else { const th = t.match(/\bthe (\d{1,2})(st|nd|rd|th)\b/); if (th) { d = new Date(2026, TODAY.getMonth(), +th[1]); span = "day"; } }
  let wd = DAY.findIndex((x) => new RegExp(`\\b${x.toLowerCase()}s?\\b`).test(t));
  if (!mo && wd >= 0) { if (wd === 0) wd = 7; const base = d && span === "week" ? d : monOf(TODAY); d = addD(base, wd - 1); if (/\bnext\b/.test(t) && span !== "week") d = addD(d, 7); if (/\blast\b/.test(t) && span !== "week") d = addD(d, -7); span = "day"; }
  // a meeting, by its name or the word people use for it
  const m = MEETINGS.find((x) => t.includes(` ${x.t.toLowerCase()} `) || t.includes(x.t.toLowerCase())) || MEETINGS.find((x) => (ALIAS[x.k] || []).some((a) => t.includes(a)));
  if (!m && !d && !view) return null;
  // only a sentence that's all calendar is the calendar's ("next week", "show me the pipeline review on Thursday"). One that asks
  // anything more ("What changed for Coastline this week?") is a question, and goes to North instead of moving the calendar and
  // saying nothing
  const own = m ? ` ${m.t.toLowerCase()} ${(ALIAS[m.k] || []).join(" ")} ` : "", CALW = /^(a|an|and|any|at|the|on|in|of|for|to|from|my|me|i|im|we|our|it|its|is|are|am|was|do|does|have|has|got|go|jump|take|bring|open|show|see|view|look|find|pull|up|back|please|can|could|you|just|lets|what|whats|when|whens|wheres|where|which|next|last|previous|this|that|today|todays|tomorrow|tomorrows|yesterday|yesterdays|day|days|week|weeks|weekly|month|months|by|calendar|schedule|agenda|meeting|meetings|free|busy|with|sync|review|check|checkin|check-in|11|1:1|one|then|now|(sun|mon|tues|wednes|thurs|fri|satur)days?|\d{1,2}(st|nd|rd|th)?|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*)$/;
  if (t.trim().split(/\s+/).some((w) => !CALW.test(w) && !own.includes(w))) return null;
  let ev = null;
  if (m) {
    if (d) { const days = span === "week" ? [0, 1, 2, 3, 4, 5, 6].map((i) => addD(monOf(d), i)) : [d, ...[1, 2, 3, 4, 5, 6].map((i) => addD(d, i))]; const day = days.find((x) => occurs(m, x)); if (day) d = day; }
    else { // no date: the next one, or the last one if asked
      for (let i = 0; i < 60 && !d; i++) { const x = addD(TODAY, lastOne ? -i : i); if (occurs(m, x) && (lastOne ? x <= TODAY : new Date(x.getFullYear(), x.getMonth(), x.getDate(), Math.floor(m.at / 60), m.at % 60) >= NOW)) d = x; }
    }
    if (d) ev = eventsOn(d).find((e) => e.m.k === m.k) || null;
  }
  if (d) d = clampD(d);
  const line = ev ? `${ev.m.t} · ${DAY[ev.d.getDay()].slice(0, 3)}, ${md(ev.d)}` : d ? (span === "week" ? `Week of ${md(monOf(d))}` : `${DAY[d.getDay()]}, ${md(d)}`) : `${view[0].toUpperCase() + view.slice(1)} view`;
  return { d, view: view || (ev ? null : span === "week" ? "week" : d ? "day" : null), ev, line };
}

// one place for the calendar's state, so the column on the left and the card on the right move together
function useCal() {
  const [view, setView] = useState("day"), [weekends, setWeekends] = useState(false), [cur, setCur] = useState(TODAY), [open, setOpen] = useState(null), [hidden, setHidden] = useState({}), [dir, setDir] = useState(0);
  const go = (d, v) => { const nd = clampD(weekends ? d : wkday(d)); setDir(v && v !== view ? 0 : nd > cur ? 1 : nd < cur ? -1 : 0); setCur(nd); if (v) setView(v); };
  const pick = (v) => { setDir(0); setView(v); }; // a new view isn't a step in time: it fades through, it doesn't slide
  // the small calendar shows every day: a weekend you pick there is shown, even with weekends hidden on the big one
  const goAny = (d, v) => { const nd = clampD(d); setDir(v && v !== view ? 0 : nd > cur ? 1 : nd < cur ? -1 : 0); setCur(nd); if (v) setView(v); };
  // a meeting North just booked ("see it on your calendar"): the calendar opens on its day
  useEffect(() => { const g = (r) => { setDir(0); setCur(clampD(addD(TODAY, r.off))); setView("day");
      setTimeout(() => { const el = document.querySelector(`[data-ev="${r.k}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); }, 700); }; if (window.__northCalGo != null) { g(window.__northCalGo); window.__northCalGo = null; }
    const f = (e) => g(e.detail); addEventListener("north:cal-go", f);
    // a meeting asked for by its key (a row on Your Day for the tasks it left you): today's day view, then the meeting opens out of
    // its own block, brought into view
    const o = (ev) => { const e = eventsOn(TODAY).find((x) => x.key === ev.detail); if (!e) return; setDir(0); setCur(TODAY); setView("day");
      setTimeout(() => { const el = document.querySelector(`[data-ev="${e.key}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" }); setOpen(e); }, 360); };
    addEventListener("north:cal-open", o); return () => { removeEventListener("north:cal-go", f); removeEventListener("north:cal-open", o); }; }, []);
  return { view, setView: pick, goAny, weekends, setWeekends: (v) => { setDir(0); setWeekends(v); if (!v) setCur((d) => wkday(d)); }, cur, setCur, go, open, setOpen, hidden, setHidden, dir };
}
// Week is all seven days; 5 Day is the working week
// weekends hidden (the default): a week is Mon–Fri and a month has five columns; shown, both run all seven days
const cols = (c) => (c.weekends ? 7 : 5);
const wkday = (d) => { const g = d.getDay(); return g === 6 ? addD(d, 2) : g === 0 ? addD(d, 1) : d; };
const rangeOf = (c) => c.view === "day" ? [c.cur] : c.view === "week" ? Array.from({ length: cols(c) }, (_, i) => addD(monOf(c.cur), i)) : null;
const titleOf = (c) => {
  if (c.view === "day") return `${DAY[c.cur.getDay()]}, ${md(c.cur)}`;
  if (c.view === "month") return c.cur.toLocaleString("en-US", { month: "long", year: "numeric" });
  const m = monOf(c.cur), f = addD(m, cols(c) - 1); return `${md(m)} – ${f.getMonth() === m.getMonth() ? f.getDate() : md(f)}`;
};
const step = (c, n) => c.view === "day" ? (() => { let d = addD(c.cur, n); while (!c.weekends && d.getDay() % 6 === 0) d = addD(d, n); return d; })()
  : c.view === "week" ? addD(c.cur, 7 * n) : new Date(c.cur.getFullYear(), c.cur.getMonth() + n, 1);
const holdsToday = (c) => c.view === "day" ? same(c.cur, TODAY) : c.view === "week" ? same(monOf(c.cur), monOf(TODAY)) : c.cur.getMonth() === TODAY.getMonth();

const Chev = ({ d = "l" }) => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d={d === "l" ? "M8.5 3.5 5 7l3.5 3.5" : "M5.5 3.5 9 7l-3.5 3.5"} /></svg>;

// a toggle with the charts' sliding pill
export function Seg2({ v, set, opts, label }) {
  const ref = useRef(null), [at, setAt] = useState(null);
  useLayoutEffect(() => { const box = ref.current; if (!box) return;
    // the pill sits exactly on the chosen tab: unrounded, undone of any scale the page enters with, and measured again when
    // the tab's width changes (the web font arriving after first paint used to leave it a pixel wider than its tab)
    const fit = () => { const el = box.querySelector('[aria-selected="true"]'); if (!el) return; const cs = getComputedStyle(box), p = box.getBoundingClientRect(), r = el.getBoundingClientRect();
      const w = parseFloat(cs.width) + (cs.boxSizing === "border-box" ? 0 : parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth)), k = p.width ? w / p.width : 1;
      setAt({ left: (r.left - p.left) * k - parseFloat(cs.borderLeftWidth), width: r.width * k }); };
    fit(); const ro = new ResizeObserver(fit); [...box.querySelectorAll('[role="tab"]')].forEach((t) => ro.observe(t)); document.fonts?.ready.then(fit); return () => ro.disconnect(); }, [v]);
  return (
    <div ref={ref} className="seg seg-sm" role="tablist" aria-label={label}>
      {at && <motion.span className="seg-pill is-free" initial={false} animate={at} transition={{ type: "spring", visualDuration: 0.38, bounce: 0.16 }} />}
      {opts.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={v === k} className={v === k ? "on" : ""} onClick={() => set(k)}><span className="seg-t">{l}</span></button>)}
    </div>);
}

// ---- the left column, in calendar mode: which kinds of meeting show. Asking for a day or a meeting is K or ⌃, as everywhere
function applyFind(c, r) {
  if (r.d) c.go(r.d, r.view || (c.view === "month" && r.ev ? "week" : null));
  else if (r.view) c.setView(r.view);
  c.setOpen(null);
  if (r.ev) setTimeout(() => c.setOpen(r.ev), 620); // after the view has arrived, so the meeting grows out of its own block
}
// the small calendar: every day of the month (weekends too, whatever the big one hides), today in navy, what the big one shows
// washed behind it. A day opens it (a week stays a week, a month opens that day); the arrows step months
const WK1 = ["S", "M", "T", "W", "T", "F", "S"];
function MiniCal({ c }) {
  const [m0, setM0] = useState(() => new Date(c.cur.getFullYear(), c.cur.getMonth(), 1)), [dir, setDir] = useState(0);
  useEffect(() => { const n = new Date(c.cur.getFullYear(), c.cur.getMonth(), 1); if (n.getTime() !== m0.getTime()) { setDir(n > m0 ? 1 : -1); setM0(n); } }, [c.cur]); // eslint-disable-line react-hooks/exhaustive-deps
  const first = addD(m0, -m0.getDay()), days = Array.from({ length: 42 }, (_, i) => addD(first, i));
  const wk = monOf(c.cur), canB = m0 > MIN_D, canF = new Date(m0.getFullYear(), m0.getMonth() + 1, 1) <= MAX_D;
  const inView = (d) => (c.view === "day" ? same(d, c.cur) : c.view === "week" ? same(monOf(d), wk) && (c.weekends || d.getDay() % 6 !== 0) : d.getMonth() === c.cur.getMonth() && d.getMonth() === m0.getMonth());
  const stepM = (n) => { setDir(n); setM0(new Date(m0.getFullYear(), m0.getMonth() + n, 1)); };
  return (
    <div className="mg-mini">
      <div className="mg-mini-h">
        <AnimatePresence mode="popLayout" initial={false}><motion.b key={m0.getMonth()} initial={{ opacity: 0, y: 6 * (dir || 1) }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 * (dir || 1) }} transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}>{m0.toLocaleString("en-US", { month: "long", year: "numeric" })}</motion.b></AnimatePresence>
        <span><button type="button" className="ibtn" aria-label="Previous month" disabled={!canB} onClick={() => stepM(-1)}><Chev /></button>
          <button type="button" className="ibtn" aria-label="Next month" disabled={!canF} onClick={() => stepM(1)}><Chev d="r" /></button></span>
      </div>
      <div className="mg-mini-g">
        {WK1.map((x, i) => <span key={i} className="mg-mini-dw">{x}</span>)}
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={dk(m0)} className="mg-mini-days" initial={{ opacity: 0, x: 14 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 * dir, transition: { duration: 0.14 } }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
            {days.map((d) => { const sel = inView(d), off = d < MIN_D || d > MAX_D;
              return <button key={dk(d)} type="button" disabled={off} aria-current={same(d, TODAY) ? "date" : undefined}
                className={`mg-mini-d${d.getMonth() !== m0.getMonth() ? " is-out" : ""}${same(d, TODAY) ? " is-today" : ""}${sel ? " is-sel" : ""}`}
                onClick={() => { c.setOpen(null); c.goAny(d, c.view === "month" ? "day" : null); }}>{d.getDate()}</button>; })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>);
}
// under the small calendar, set apart by a rule (where it always was): weekends on the big calendar, hidden by default
function WkSwitch({ c }) {
  return <ul className="mg-kinds"><li className="mg-wkend"><button type="button" role="switch" aria-checked={!c.weekends} onClick={() => c.setWeekends(!c.weekends)}>
    Hide weekends<span className={`mg-sw${c.weekends ? "" : " is-on"}`}><motion.i layout transition={{ type: "spring", visualDuration: 0.3, bounce: 0.2 }} /></span></button></li></ul>;
}

// what a meeting left on you: your open task from its latest recap, shown on that meeting from the week it was raised until done
const raisedOn = (w) => { const m = (w.d || "").match(/(\w+) (\d+)$/); return m ? new Date(2026, ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(m[1].slice(0, 3)), +m[2]) : null; };
function yourTasks(e, all) { const w = e.m.weeks[0]; if (!w) return []; const at = raisedOn(w); if (at && e.d < at) return [];
  return [...(w.confirm || []), ...(w.tasks || [])].filter((x) => x.who === ME() && (all || !isDone(x))); }

// ---- the card. A meeting is its colour as a soft fill, rounded like everything here; nothing ruled down its side
function Ev({ e, c, view, i, gone }) {
  const h = (e.m.dur / 60) * PX - 4, short = h < 40, mine = yourTasks(e), task = mine[0], work = e.booked ? workOf(e.booked) : null;
  return (
    <button data-ev={e.key} type="button" className={`mg-ev${e.past ? " is-past" : ""}${short ? " is-short" : ""}${gone ? " is-gone" : ""}${task ? " has-task" : ""}${work ? " is-working" : ""}`} tabIndex={gone ? -1 : undefined}
      style={{ top: ((e.m.at - H0 * 60) / 60) * PX + 2, height: Math.max(26, h), "--c": TYPES[e.m.type], "--i": i }}
      onClick={(ev) => { ev.stopPropagation(); if (!e.booked) c.setOpen(e); }}>
      <span className="mg-ev-h"><b>{e.m.t}</b>{work ? <span className="mg-ev-w"><LetterLight text={work} pass={1.9} /></span> : view === "day" && <span>{hm(e.m.at)}–{hm(e.m.at + e.m.dur)}</span>}</span>
      {work && <span className="mg-ev-ds"><DotSphere run seed={e.key} size={18} /></span>} {/* in a week the hour line says when; only Day spells it out */}
      {/* your task from this meeting, where the faces were: what to take care of before (or because of) it */}
      {/* a day has room for the task itself (cut off if long, whole on hover); a week says how many */}
      {task && (view === "day" ? <span className="mg-ev-task" title={mine.map((t) => t.t).join(" · ")}><em>{mine.length > 1 ? `${mine.length} tasks needed` : task.t}</em></span>
        : <span className="mg-ev-n">{mine.length > 1 ? `${mine.length} tasks needed` : "1 task"}</span>)}
    </button>);
}
// ---- what's due on a day, over its hours (a calendar's all-day row): your tasks to tick, and what you've handed someone, with
// whose it is. A task that belongs before a meeting says which. Tick yours and it's done
const TICK_S = <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6.2 5 8.6 9.5 3.6" /></svg>;
const PN = { paul: "Paul", caleb: "Caleb", heather: "Heather", jordan: "Jordan", lisa: "Lisa", sam: "Sam", dustin: "Dustin" };
export function DueStrip({ off }) {
  const [, f] = useState(0); useEffect(() => onBooked(() => f((v) => v + 1)), []);
  const due = TASKS.filter((x) => !x.msg && x.due && x.due.off === off); if (!due.length) return null;
  const tick = (x) => { x.done = !x.done; bookedChanged(); };
  return (
    <ul className="mg-due" aria-label="Due">
      <AnimatePresence initial={false}>{due.map((x) => { const st = stepOf(x), bf = x.due.before && !(x.who !== "me" && x.due.before.includes(PN[x.who])) ? `before ${x.due.before}` : x.due.before ? "before your 1:1" : null;
        return <motion.li key={x.k} layout="position" className={x.done ? "is-done" : ""} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
          {x.who === "me" ? <button type="button" className={`mg-due-ck${x.done ? " is-on" : ""}`} aria-label={x.done ? "Not done" : "Done"} aria-pressed={!!x.done} onClick={() => tick(x)}>{x.done && TICK_S}</button> : <Av k={x.who} size={22} />}
          <span><b>{x.what}</b>{st ? <em className="mg-due-w"><LetterLight text={st} pass={1.9} /></em> : (x.who !== "me" || bf) && <em>{[x.who !== "me" ? PN[x.who] : null, bf].filter(Boolean).join(" · ")}</em>}</span>
          {st && <i className="mg-due-ds"><DotSphere run seed={x.k} size={16} /></i>}</motion.li>; })}</AnimatePresence>
    </ul>);
}
function Grid({ c, days }) {
  useBooked();
  return (
    <div className={`mg-cg is-${c.view}`} style={{ "--n": days.length }}>
      {c.view !== "day" && <div className="mg-cg-h"><span className="mg-cg-gut" />
        {days.map((d) => <div key={dk(d)} className={`mg-cg-dh${same(d, TODAY) ? " is-today" : ""}`}><span>{DAY[d.getDay()].slice(0, 3)}</span><b>{d.getDate()}</b></div>)}
      </div>}
      {c.view === "day" && <DueStrip off={Math.round((days[0] - TODAY) / 864e5)} />}
      <div className="mg-cg-b">
        <div className="mg-cg-t">{Array.from({ length: H1 - H0 }, (_, i) => <span key={i} style={{ top: i * PX }}>{i ? ampm(H0 + i) : ""}</span>)}</div>
        {days.map((d, di) => <div key={dk(d)} className={`mg-cg-c${same(d, TODAY) && c.view !== "day" ? " is-today" : ""}`} style={{ height: (H1 - H0) * PX, backgroundImage: GRID }}>
          {eventsOn(d, {}, true).map((e, j) => <Ev key={e.key} e={e} c={c} view={c.view} i={di * 2 + j} gone={!!c.hidden[e.m.type]} />)}</div>)}
      </div>
    </div>);
}
function Month({ c }) {
  useBooked();
  const m0 = new Date(c.cur.getFullYear(), c.cur.getMonth(), 1), last = new Date(m0.getFullYear(), m0.getMonth() + 1, 0), rows = [];
  for (let w = monOf(m0); w <= last; w = addD(w, 7)) rows.push(w);
  return (
    <div className="mg-mo" style={{ "--cols": cols(c) }}>
      <div className="mg-mo-h">{WK.slice(0, cols(c)).map((x) => <span key={x}>{x}</span>)}</div>
      {rows.map((w, ri) => <div key={dk(w)} className="mg-mo-r">{Array.from({ length: cols(c) }, (_, i) => i).map((i) => { const d = addD(w, i), all = eventsOn(d, {}, true), evs = all.filter((e) => !c.hidden[e.m.type]), shown = new Set(evs.slice(0, 3).map((e) => e.key)), out = d.getMonth() !== m0.getMonth();
        return (
          <div key={i} className={`mg-mo-c${out ? " is-out" : ""}${same(d, TODAY) ? " is-today" : ""}`}>
            <button type="button" className="mg-mo-d" onClick={() => c.go(d, "day")}>{d.getDate()}</button>
            {all.filter((e) => shown.has(e.key) || c.hidden[e.m.type]).map((e, j) => <button key={e.key} tabIndex={c.hidden[e.m.type] ? -1 : undefined} data-ev={e.key} type="button" style={{ "--c": TYPES[e.m.type], "--i": ri + i + j }}
              className={`mg-chip${e.past ? " is-past" : ""}${c.hidden[e.m.type] ? " is-gone" : ""}${e.booked && workOf(e.booked) ? " is-working" : ""}`} onClick={(ev) => { ev.stopPropagation(); if (!e.booked) c.setOpen(e); }}>
              <b>{e.m.t}</b><span>{hm(e.m.at)}</span></button>)}
            {evs.length > 3 && <button type="button" className="mg-more" onClick={() => c.go(d, "day")}>See {evs.length - 3} more</button>}
          </div>); })}</div>)}
    </div>);
}
// a meeting opened, the way a chart card opens: the box itself grows from the block to the frame (its real size, never a
// scale, so no type stretches), the recap is laid out at its final width inside it and arrives in a soft stagger; closing
// folds the box back into the block it came from
const mixP = (hex, a) => { const n = parseInt(hex.slice(1), 16), P = [254, 251, 249], C = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; return `rgb(${C.map((v, i) => Math.round(P[i] + (v - P[i]) * a)).join(", ")})`; };
// the chart-card open on Home (App.jsx MOTION.open, field.jsx OPEN0): expand .55s, collapse .5s, contents in from .08s
const CARD_OPEN = { expand: { duration: 0.5, ease: [0.32, 0.72, 0, 1] }, collapse: { duration: 0.32, ease: [0.45, 0, 0.15, 1] }, contentDelay: 0.05 }; // the card's curves, tightened for a meeting-sized open
function Full({ c, frameR, onH, T }) {
  const o = c.open, col = TYPES[o.m.type], innerR = useRef(null), boxR = useRef(null), fold = useRef(null);
  const rectOf = () => { const f = frameR.current && frameR.current.getBoundingClientRect(), el = document.querySelector(`.mg-cg [data-ev="${o.key}"], .mg-mo [data-ev="${o.key}"]`), r = el && el.getBoundingClientRect();
    return f && r ? { left: r.left - f.left, top: r.top - f.top, width: r.width, height: r.height } : { left: 0, top: 0, width: f ? f.width : 800, height: 40 }; };
  const [from] = useState(rectOf), W = frameR.current ? frameR.current.clientWidth : 800, H0f = frameR.current ? frameR.current.clientHeight : 600;
  const [H, setH] = useState(H0f), [isPresent, safeToRemove] = usePresence();
  const bz = (e) => `cubic-bezier(${(e || [0.32, 0.72, 0, 1]).join(",")})`, E = bz(T.open.ease), EC = bz(T.close.ease || [0.45, 0, 0.15, 1]), D = T.open.duration * 1000, DC = T.close.duration * 1000;
  useLayoutEffect(() => { const el = innerR.current; if (!el) return; const go = () => { const h = Math.max(H0f, el.offsetHeight); setH(h); onH(h); };
    // the title row itself (name and date) starts as the block's label, at the label's size and place, and grows with the
    // box into the title: one element riding the same curve as the box, so it never reads as a separate move
    const top = el.querySelector(".mg-rc-top"), bx = el.getBoundingClientRect();
    if (top && top.animate) { const r = top.getBoundingClientRect(), k = 13 / 24, n = top.querySelector(".mg-name"), d = top.querySelector(".mg-d");
      const small = `translate(${10 - (r.left - bx.left)}px, ${7 - (r.top - bx.top)}px) scale(${k})`; top.style.transformOrigin = "0 0";
      top.animate([{ transform: small }, { transform: "none" }], { duration: D, easing: E });
      if (n) n.animate([{ color: TK.white }, { color: TK.navy }], { duration: D * 0.6, easing: "ease-out" });
      if (d) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: D * 0.6, delay: D * 0.25, easing: "ease-out", fill: "backwards" });
      // and the way back: the same row shrinks into the block's label as the box folds
      fold.current = () => { top.animate([{ transform: "none" }, { transform: small }], { duration: DC, easing: EC, fill: "forwards" });
        if (n) n.animate([{ color: TK.navy }, { color: TK.white }], { duration: DC, easing: "ease-in", fill: "forwards" });
        if (d) d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: DC * 0.4, easing: "ease-in", fill: "forwards" }); }; }
    const ro = new ResizeObserver(go); ro.observe(el); go(); return () => ro.disconnect(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (isPresent) return; boxR.current && boxR.current.classList.add("is-closing"); fold.current && fold.current(); const t = setTimeout(safeToRemove, DC); return () => clearTimeout(t); }, [isPresent]); // eslint-disable-line react-hooks/exhaustive-deps
  const tint = mixP(col, 1), paper = mixP(col, 0);
  return (
    // opens the way a chart card on Home does: the block itself grows into the card, its corners rounding; its colour turns
    // to paper early (no big slab of colour on the way), its name grows into the title on the same curve, the rest arrives
    // in a quick stagger. Closing is the reverse: the body goes first, the title shrinks back into the label, the colour
    // returns only at the end, as it becomes the block again
    <motion.div ref={boxR} className="mg-full" initial={{ ...from, borderRadius: 4, backgroundColor: tint }}
      animate={{ left: 0, top: 0, width: W, height: H, borderRadius: 12, backgroundColor: paper, transition: { duration: T.open.duration, ease: T.open.ease, backgroundColor: { duration: T.open.duration * 0.45, ease: "easeOut" } } }}
      exit={{ ...from, borderRadius: 4, backgroundColor: [paper, paper, tint], transition: { duration: T.close.duration, ease: T.close.ease, backgroundColor: { duration: T.close.duration, times: [0, 0.55, 1] } } }}>
      <div ref={innerR} className="mg-full-in" style={{ width: W }}>
        <Recap m={o.m} wk={o.wk} inCard />
      </div>
    </motion.div>);
}
function CalCard({ c }) {
  useSt(); const swapped = useRef(false); if (st.tx) swapped.current = true; else if (!c.open) swapped.current = false; // the bar's label lifts in when it changes back
  // tuned in DialKit's Motion panel under "Meetings calendar" (select the calendar with the picker to jump there)
  const MC = (c.M && c.M.meetings) || {}, ein = MC.evIn || { duration: 0.25, ease: [0, 1.05, 0.48, 0.95] };
  const T = { open: MC.open || CARD_OPEN.expand, close: MC.close || CARD_OPEN.collapse };
  const days = rangeOf(c), cardR = useRef(null), frameR = useRef(null), [fullH, setFullH] = useState(0);
  // the open meeting closes on Esc or a click elsewhere on this page, never because of something floating over it: closing or
  // using the chat window, a file, a menu. Esc belongs to whatever is on top first.
  useEffect(() => { if (!c.open) return; const over = () => !!document.querySelector(".fm, .mg-dd-m") || !!(document.activeElement && document.activeElement.closest && document.activeElement.closest(".chat-shell")); // typing in the chat window: Esc is the chat's
    const k = (e) => { if (e.key !== "Escape" || e.defaultPrevented || over() || (e.target.closest && e.target.closest(".chat-shell"))) return; c.setOpen(null); };
    const d = (e) => { const t = e.target; if (!t.closest || !t.closest(".mg") || (cardR.current && cardR.current.contains(t)) || t.closest(".mg-dd-m, .mg-kinds, .side, .mg-left > .seg, .chat-shell")) return; c.setOpen(null); };
    addEventListener("keydown", k); document.addEventListener("pointerdown", d, true); return () => { removeEventListener("keydown", k); document.removeEventListener("pointerdown", d, true); }; }, [c.open]); // eslint-disable-line react-hooks/exhaustive-deps
  const vkey = (c.view === "month" ? `m${c.cur.getMonth()}` : `${c.view}${dk(days[0])}`) + (c.weekends ? "-7" : "-5");
  return (
    <section className="mg-calc card" ref={cardR} style={{ "--ev-dur": `${ein.duration}s`, "--ev-ease": `cubic-bezier(${(ein.ease || [0, 1.05, 0.48, 0.95]).join(",")})`, "--ev-gap": `${MC.evGap ?? 27}ms`, "--ev-delay": `${MC.evDelay ?? 0}ms`, "--ev-op": MC.evOp ?? 0 }}><div className="surface">
      <header className="card-head mg-calc-h">
        {c.open
          ? <button type="button" className="mg-crumb" onClick={() => (st.tx ? set({ tx: null }) : c.setOpen(null))}>
              <span key={st.tx ? "tx" : "cal"} className={`mg-crumb-in${swapped.current ? " mg-swap" : ""}`}>{ARROW_L}{st.tx ? "Back to recap" : titleOf(c)}</span></button>
          : <><div className="mg-dp"><div className="mg-dp-b is-static"><AnimatePresence mode="popLayout" initial={false}><motion.h2 key={titleOf(c)} initial={{ opacity: 0, y: 6 * (c.dir || 1) }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 * (c.dir || 1) }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>{titleOf(c)}</motion.h2></AnimatePresence></div></div>
            <span className="mg-calc-nav">
              <button type="button" className="ibtn" aria-label="Back" disabled={step(c, -1) < addD(MIN_D, -6)} onClick={() => c.go(step(c, -1))}><Chev /></button>
              <button type="button" className="ibtn" aria-label="Forward" disabled={step(c, 1) > MAX_D} onClick={() => c.go(step(c, 1))}><Chev d="r" /></button>
              <AnimatePresence initial={false}>{!holdsToday(c) && <motion.button key="t" type="button" className="rt-b mg-today" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6 }} transition={{ duration: 0.22 }} onClick={() => c.go(TODAY)}>Today</motion.button>}</AnimatePresence></span>
            <span className="card-head-r"><Seg2 v={c.view} set={c.setView} opts={[["day", "Day"], ["week", "Week"], ["month", "Month"]]} label="Calendar view" /></span></>}
      </header>
      <div className={`mg-frame${c.open ? " has-open" : ""}`} ref={frameR} style={c.open && fullH ? { minHeight: fullH } : undefined}>
        <LayoutGroup id="mg-cal">
          <AnimatePresence mode="popLayout" initial={false} custom={c.dir}>
            <motion.div key={vkey} className="mg-calc-v" custom={c.dir}
              variants={{ i: (dir) => ({ opacity: 0, x: dir * 28 }), a: { opacity: 1, x: 0 }, e: (dir) => ({ opacity: 0, x: dir * -28, transition: { duration: dir ? 0.2 : 0.14, ease: [0.4, 0, 1, 1] } }) }}
              initial="i" animate="a" exit="e" transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              {c.view === "month" ? <Month c={c} /> : <Grid c={c} days={days} />}
            </motion.div>
          </AnimatePresence>
        </LayoutGroup>
        <AnimatePresence>{c.open && <Full key={c.open.key} c={c} frameR={frameR} onH={setFullH} T={T} />}</AnimatePresence>
      </div>
    </div></section>);
}

// what the meetings left on you, at the top the way Home has it: the same rows, only the ones a meeting raised
const MINE = [...new Set(Object.values(LINK))];
const FROM = Object.fromEntries(MEETINGS.flatMap((m) => [...(m.weeks[0].confirm || []), ...m.weeks[0].tasks].filter((t) => LINK[t.k]).map((t) => [LINK[t.k], m.t])));
// Your Day (was Meetings): the day's header from Home (greeting, ask, what needs you, what's in progress), then the meetings,
// calendar first. Without a header passed in it keeps its own title (Your Day) and its own short list of what needs you
// the meetings, calendar first: List or Calendar on the left (the mini month, the week switch), the week or a meeting's recap
// on the right. Say a day or a meeting anywhere on the page, or type it, and the calendar brings it up
export function Meetings({ M }) {
  const [k, setK] = useState(MEETINGS[0].k), m = MEETINGS.find((x) => x.k === k), [mode, setMode] = useState("cal"); // the page opens on the calendar; List is one click away
  // the view the page is laid out for: it changes with the new view's arrival, not the click, so the old one never fades out
  // wearing the new one's layout (that was the stutter)
  const [shown, setShown] = useState(mode);
  const c = useCal(), cRef = useRef(c); c.M = M; cRef.current = c;
  // say a day or a meeting (hold ⌃) or type it (K) anywhere on this page: the calendar brings it up
  useEffect(() => { const f = (raw) => { const r = findInCalendar(raw); if (!r) return null; setMode("cal"); applyFind(cRef.current, r); return r.line; };
    window.__northPageFind = f; const off = onIntent((n, raw) => (document.documentElement.classList.contains("ask-page") ? null : f(raw))); /* the Ask North tab is its own page: the calendar doesn't take its questions */ return () => { off(); if (window.__northPageFind === f) delete window.__northPageFind; }; }, []);
  useEffect(() => { if (c.open) setK(c.open.m.k); }, [c.open]); // what you open in the calendar is what the list shows
  return (
    <div className={`mg-grid${shown === "cal" ? " is-cal" : ""}`}>
        <div className="mg-left">
          <Seg2 v={mode} set={(v) => { // a meeting open in the calendar: List opens on that same meeting; the calendar leaves whole and comes back closed
            if (v === "list" && c.open) setK(c.open.m.k); if (v === "cal") c.setOpen(null); setMode(v); }} opts={[["list", "List"], ["cal", "Calendar"]]} label="Meetings view" />
          {/* the left column and the main swap on one clock: both fade out together (0.12s), both fade in together, in place */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={mode} className="mg-left-b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12, ease: "linear" } }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
              {mode === "list" ? <List k={k} setK={setK} /> : <><MiniCal c={c} /><WkSwitch c={c} /></>}
            </motion.div>
          </AnimatePresence>
        </div>
        <AnimatePresence mode="wait" initial={false} onExitComplete={() => setShown(mode)}>
          {mode === "list"
            ? <motion.div key={"l" + k} className="mg-main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12, ease: "linear" } }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
                <Recap m={m} /></motion.div>
            : <motion.div key="cal" className="mg-main" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12, ease: "linear" } }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
                <CalCard c={c} /></motion.div>}
        </AnimatePresence>
    </div>);
}
export function MeetingsPage({ M, head = null, ip = false } = {}) {
  useHierarchy(!!head); // Your Day (the page with a head) wears the hierarchy (Seth, Dec 17)
  const headRef = useRef(null);
  useLayoutEffect(() => { const a = headRef.current, cc = a && a.closest(".content"), st0 = document.documentElement.style; if (!a || !cc) return;
    const go = () => setBand(`${Math.round(a.getBoundingClientRect().bottom - cc.getBoundingClientRect().top + 28)}px`);
    const ro = new ResizeObserver(go); ro.observe(a); go(); addEventListener("north:chrome", go); return () => { ro.disconnect(); removeEventListener("north:chrome", go); }; }, []);
  const body = (
    <div className={`ch dhp mg${head ? " is-day" : ""}`}>
      {!head && <header ref={headRef} className="dhp-head"><div className="hello"><h1>Your Day</h1></div><p className="dhp-lead">What each meeting was about, what’s happened since, and what’s next.</p>
        <div className="nd-wrap mg-nd"><NeedsYou bare only={MINE} from={FROM} /></div></header>}
      <Meetings M={M} />
    </div>);
  return head ? <div className={`home-page is-day${ip ? " is-ip" : ""}`}>{head}{body}</div> : body;
}

// ---- North Mobile's Your Day reads the same calendar: a day's meetings (0 = the prototype's today, 1 = tomorrow), in order,
// each with its kind's colour, whether it's done, and its agenda
const clockOf = (m) => { const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
export const dayAgenda = (offset = 0) => { const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + offset);
  return { label: `${DAY[d.getDay()]}, ${md(d)}`, items: eventsOn(d).map((e) => ({ k: e.key, t: e.m.t, type: e.m.type, col: TYPES[e.m.type], at: clockOf(e.m.at), start: e.m.at, dur: e.m.dur,
    past: offset === 0 && e.m.at + e.m.dur <= NOW.getHours() * 60 + NOW.getMinutes(), agenda: e.m.agenda || [], mine: yourTasks(e, true), wk: e.m.weeks[0], m: e.m })) }; };
// "What's my next meeting?", "When's board prep?": from the calendar, desktop and phone (overnight, Dec 25: neither could say)
// a meeting you name by its title, its day or its time ("my 10am", "Friday's forecast call", "tomorrow's 1:1 with Paul"): [days from today, the meeting]
export function meetingIn(raw) { const t = ` ${String(raw || "").toLowerCase().replace(/[’']s\b/g, "").replace(/[’'?.!,]/g, "").replace(/\s+/g, " ")} `, DOW = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"], wd = DOW.findIndex((d) => new RegExp(` ${d} (?!sync)`).test(t));
  const only = / today | this (morning|afternoon) /.test(t) ? 0 : / tomorrow /.test(t) ? 1 : wd >= 0 ? (wd - TODAY.getDay() + 7) % 7 : null, tm = t.match(/ (?:at )?(\d{1,2})(?::(\d{2}))? ?(am|pm|o ?clock)? /), has = tm && (tm[3] || / at \d/.test(t)) && !/ 1:1 /.test(tm[0]);
  let at = null; if (has) { let h = +tm[1]; if (tm[3] === "pm" && h < 12) h += 12; if (tm[3] !== "am" && h < 8) h += 12; at = h * 60 + +(tm[2] || 0); }
  const m = MEETINGS.find((x) => t.includes(` ${x.t.toLowerCase()} `)) || MEETINGS.find((x) => (ALIAS[x.k] || []).some((a) => t.includes(` ${a} `)) && / (meeting|sync|call|review|prep|standup|weekly|check-?in|1:1|one on one) /.test(t)); if (!m && at == null) return null;
  for (let off = only ?? 0; off <= (only ?? 21); off++) { const e = dayAgenda(off).items.find((x) => !x.past && (m ? x.m && x.m.k === m.k : true) && (at == null || x.start === at)); if (e) return [off, e]; } return null; }
// "What did we decide on Monday?": the decisions of that meeting, the last time it met. No meeting named: the last one that decided something
export function decidedIn(raw) { const t = ` ${String(raw || "").toLowerCase().replace(/[’'?.!,]/g, "").replace(/\s+/g, " ")} `; if (!/ (what (did|have) (we|they|you|i) (all )?(decide|decided|agree|agreed)|what was (decided|agreed)|whats been decided|decisions? (from|in|at|on|we made)) /.test(t)) return null;
  const m = MEETINGS.find((x) => t.includes(` ${x.t.toLowerCase()} `)) || MEETINGS.find((x) => (ALIAS[x.k] || []).some((a) => t.includes(` ${a} `))) || (/ (monday|yesterday|leadership) /.test(t) || !/ (in|at|on|from) (the )?\w+/.test(t) ? MEETINGS[0] : null); if (!m) return null;
  const wk = m.weeks.find((x) => x.decided && x.decided.length); if (!wk) return null; const n = wk.decided.length; return { topic: m.t, text: `${n === 1 ? "One thing" : n === 2 ? "Two things" : "Three things"}, in ${m.t} on ${wk.d}: ${wk.decided.map((x) => x.replace(/\.$/, "")).join(". ")}.` }; }
export function meetingSaid(raw) { const t = ` ${String(raw || "").toLowerCase().replace(/[’']/g, "").replace(/[?.!,]/g, " ")} `, on = (off, e) => `${off === 0 ? "today" : off === 1 ? "tomorrow" : ((d) => `${DAY[d.getDay()]}, ${md(d)}`)(new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + off))} at ${e.at}`;
  if (/ (book|schedule|set up|move|cancel|tell|ask|remind) /.test(t)) return null;
  const first = (ok) => { for (let off = 0; off < 70; off++) { const e = dayAgenda(off).items.find((x) => !x.past && ok(x)); if (e) return [off, e]; } return null; };
  // "What did I miss?", "Catch me up": the last meeting you were in and what it left with you, in the recap's own words
  if (/ (what did i miss|catch me up|what happened yesterday|while i was (out|away|off)) /.test(t)) { const e = dayAgenda(-1).items.find((x) => x.wk && x.wk.recap); return e ? { topic: "Yesterday", text: `Yesterday’s big one was ${e.t}. ${e.wk.recap}` } : null; }
  if (/ (next|upcoming|first) (meeting|call) | meetings? (do i have|left|today|tomorrow|coming up) | any (more )?meetings | (on|left on) my calendar /.test(t)) { const n = first(() => true), today = dayAgenda(0).items, done = today.filter((x) => x.past); if (!n) return null;
    const [off, e] = n; return { topic: "Your meetings", text: `${off && done.length ? `You’re done for today. Next is ${e.t}, ` : `${e.t}, `}${on(off, e)}.` }; }
  if (!/ (whens?|what time|what day) /.test(t)) return null;
  if (/ board (meeting|meet) | the board (meets?|meeting) /.test(t)) { const p = first((x) => x.m && x.m.k === "board"); return { topic: "The board meeting", text: `The board meets Thursday, December 3.${p ? ` Your prep for it is ${on(p[0], p[1])}.` : ""}` }; }
  const m = MEETINGS.find((x) => t.includes(` ${x.t.toLowerCase()} `)) || MEETINGS.find((x) => (ALIAS[x.k] || []).some((a) => t.includes(` ${a} `)) && / (meeting|sync|call|review|prep|standup|check in|1 1|one on one) /.test(t)); if (!m) return null;
  const n = first((x) => x.m.k === m.k); return n ? { topic: m.t, text: `${m.t} is ${on(n[0], n[1])}.` } : null; }
export const NOW_MIN = NOW.getHours() * 60 + NOW.getMinutes();
// Your Day's title: the day in two counts, what needs you and today's meetings ("Your Day: 5 tasks and 1 meeting"). n is the
// count of what needs you (null when the seat has no such list)
// your open tasks from meetings that aren't already one of the calls in "waiting on you" (those count there)
// only today's meetings: the title counts what this page shows, so a task from another day never leaves a number with nothing under it
export const meetingTasksLeft = () => dayAgenda(0).items.reduce((a, e) => a + e.mine.filter((t) => !LINK[t.k] && !isDone(t)).length, 0);
// those tasks as rows, each one by its own words with the face of who asked, as every other row on Your Day: every task the title
// counts has a row under it (Seth, Dec 20: "why does it say 2 tasks 1 meeting but no tasks are being shown"; "2 tasks from Marketing
// weekly" said nothing: "whats this"). It opens its meeting, where the task's card is
export const meetingPrep = () => dayAgenda(0).items.flatMap((e) => e.mine.filter((t) => !LINK[t.k] && !isDone(t))
  .map((t) => ({ k: `prep-${t.k}`, key: e.k, t: t.t, who: t.q && t.q[1] ? t.q[1].toLowerCase() : null, from: e.t, col: e.col })));
export function dayBrief(n) { const c = (k, one) => (k === 0 ? `no ${one}s` : `${k} ${one}${k === 1 ? "" : "s"}`);
  const m = c(dayAgenda(0).items.length, "meeting"), extra = meetingTasksLeft();
  return n == null && !extra ? `Your Day: ${m}` : `Your Day: ${c((n || 0) + extra, "task")} and ${m}`; }
