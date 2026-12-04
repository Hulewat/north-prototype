// ---- Work: the one place work lives, wherever it was made (a chat, a meeting, an agent's run). What's still being made
// comes first, live: how far along each piece is and the step it's on; open one to see every step and tell whoever's on it
// what to change. Then what's done, as a list or as tiles. Tabs narrow it by kind, search narrows it by anything on the row, Create starts something new in a
// small chat window so the page stays in view. Every item opens where it is (showFile), a task opens on the minute it was asked.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toMotion, clamp, setBand } from "./lib.js";
import { motion, AnimatePresence } from "motion/react";
import { AGENTS, AgentMark } from "./agents.jsx";
import { talk, PEOPLE } from "./team-talk.js";
import { PHOTOS } from "./photos.js";
import { FILES, showFile, Preview } from "./files.jsx";
import { CoverArt, hasCoverArt } from "./covers.jsx";
import { Dd } from "./meetings.jsx";
import { getWho, useWho } from "./seat.js";
import { Peek, agentJobs, runDone, LetterLight, DotSphere, STEP_MS, useTick, useGoals } from "./goals.jsx";
import { Clip } from "./mmeet.jsx";
import { snoozeLine } from "./mchat.jsx";

export const nameOf = (k, me) => (k === me ? "You" : PEOPLE[k] ? PEOPLE[k].n : AGENTS[k] ? AGENTS[k].n : k === "sam" ? "Sam" : k);
export const Face = ({ k, size = 22 }) => (AGENTS[k] ? <AgentMark id={k} size={size} />
  : PHOTOS[k] ? <span className="dh-ph" style={{ width: size, height: size, backgroundImage: `url(${PHOTOS[k]})` }} /> : <span className="dh-ph" style={{ width: size, height: size }} />);

// where each piece in progress stands, in the words its maker would use, and whether the next move is yours (navy)
const NOW = {
  seth: [
    ["boarddeck", "Paul’s drafting slide 7, the forecast", false, 67, "Slide 7 of 9"],
    ["saastr", "Draft, 12 minutes over 4 slides"],
    ["retplan", "Draft, Brightline is the biggest risk"],
    ["brightvid", "Lisa needs your OK on the 0:40 quote", true],
  ],
  sam: [
    ["webdeck", "Paul asked you to look over slide 3", true],
    ["secpack", "Send it to Priya once Dustin signs off", true],
    ["crescent", "A private draft, only you can see it"],
    ["coastplan", "Yours to share, once the packet goes"],
  ],
};
// what's done, as each seat would want it first (Suggested). The kind tabs show all of a kind.
const FIRST = { seth: ["pipeline", "syncdoc", "t-risk", "workshop", "inbound", "ttv"], sam: ["review", "acct-coast", "pipeline", "inbound"] };
// what each piece is about: the subject you'd look it up by (never its own name again)
export const ABOUT = { pipeline: "Outbound", syncdoc: "$40M plan", workshop: "Portal", inbound: "Marketing", ttv: "Onboarding", retention: "Customer Value",
  felixhealth: "Product & Eng", hubspot: "HubSpot sync", hireplan: "Hiring", boarddeck: "Board meeting, Dec 3", saastr: "SaaStr, Nov 19", retplan: "Brightline renewal",
  brightvid: "Portal launch", review: "Lost demos", "acct-coast": "Coastline Brokers", secpack: "Coastline Brokers", coastplan: "Coastline Brokers",
  webdeck: "Q1 webinar", crescent: "Crescent Realty", "t-risk": "Renewals", "t-qbr": "Renewals" };
// tasks agents finished, from the meetings that asked for them; each opens its transcript on the minute it was asked
const TASKS = {
  seth: [
    { k: "t-risk", t: "At-risk list for Customer Value", kind: "Task", sub: "pulled for Customer Value", by: "riley", when: "Nov 10", tx: "tx-sync-9", min: 18 },
    { k: "t-qbr", t: "QBR invites for the four quiet renewals", kind: "Task", sub: "drafted from Jordan", by: "calvin", when: "Nov 5", tx: "tx-renew-4", min: 11 },
  ],
  sam: [],
};
export const TABS = [["Suggested", null], ["Shared with you", "shared"], ["Docs", ["Doc", "Report"]], ["Decks", ["Deck"]], ["Tasks", ["Task"]]];
const EASE = [0.32, 0.72, 0, 1];
const lower = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const SUB = { workshop: "agenda for Nov 24" };
export const subOf = (f) => (SUB[f.k] ? `${f.kind} · ${SUB[f.k]}` : null) || (f.sub ? `${f.kind} · ${f.sub}` : `${f.kind}${f.st && !/^(Done|Sample deal)$/.test(f.st) ? ` · ${lower(f.st)}` : f.slides ? ` · ${f.slides.length} slides` : ""}`);

const CHECK = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.3 6.5 11.2 12.5 4.8" /></svg>;
const GO = <svg className="fl-go" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 9.5l5-5M5.5 4.5h4v4" /></svg>;
// the piece itself, not its name again: its cover art where it has one, else its first page or slide without the title
const KIND_D = { Deck: "M3 3.5h10v7H3zM8 10.5v2M5.5 12.5h5", Report: "M3.5 12.5h9M5 10V7.5M8 10V5M11 10V8", Doc: "M4.5 2.5h5l2 2v9h-7zM6.5 7h3M6.5 9.5h3",
  Sheet: "M2.5 3.5h11v9h-11zM2.5 6.5h11M2.5 9.5h11M6.5 3.5v9", Video: "M3 4h7v8H3zM10 7l3-2v6l-3-2", File: "M4.5 2.5h5l2 2v9h-7z" };
export const Pic = ({ f }) => f.up ? (f.kind === "Image" ? <img className="wk-img" src={f.url} alt="" /> : <span className="wk-task"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={KIND_D[f.kind] || KIND_D.File} /></svg></span>)
  : f.kind === "Task" ? <span className="wk-task">{CHECK}</span>
  : hasCoverArt(f.k) ? <CoverArt k={f.k} frame className="wk-art" /> : <Preview k={f.k} bare />;
// an uploaded picture opens over the page (Esc or a click puts it back); other uploads have nothing to show here yet
const open = (f, el) => open_(f, el);
export const open_ = (f, el) => f.up ? (f.kind === "Image" && dispatchEvent(new CustomEvent("north:work-view", { detail: f }))) : (f.tx ? showFile(f.tx, el, { min: f.min }) : showFile(f.k, el));

// every list and grid comes on the same way: each piece rises 6px and fades in, one after another (22ms apart), the way rows arrive
// everywhere in North. Switching tiles ↔ list runs it again, so the new view builds in instead of popping on
const IN = (i = 0) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 16) * 0.022 + 0.02 } }, exit: { opacity: 0, transition: { duration: 0.15 } } });
function Tile({ f, line, yours, meta, i = 0 }) {
  return (
    <motion.button layout {...IN(i)} type="button" className="wk-tile" aria-label={f.t} onClick={(e) => open(f, e.currentTarget.querySelector(".wk-thumb"))}>
      <span className="wk-thumb"><span className="wk-pic"><Pic f={f} /></span>{GO}</span>
      <span className="wk-tt"><b>{f.t}</b><span className={yours ? "is-yours" : ""}>{line}</span><small>{meta}</small></span>
    </motion.button>);
}
function Row({ f, i, me }) {
  return (
    <motion.li layout data-still={f.up && f.kind !== "Image" ? "" : undefined} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(i, 16) * 0.022 + 0.02 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="wk-r" onClick={(e) => open(f, e.currentTarget.querySelector(".wk-rp"))}>
      <span className="wk-rp"><span className="wk-pic"><Pic f={f} /></span></span>
      <span className="wk-rn"><b>{f.t}</b><small>{subOf(f)}</small></span>
      <span className="wk-ra">{ABOUT[f.k] || f.dept || ""}</span>
      <span className="wk-rw">{f.when || "Today"}</span>
      <span className="wk-rb"><Face k={f.by} />{nameOf(f.by, me)}</span>
    </motion.li>);
}
// a piece in progress, live: how far (the look-over-the-shoulder bar, the same 24 ticks) and the step it's on, lit while it
// works. Work an agent or a teammate is doing opens in place to every step, with a way to tell them what to change; a file
// still being made (the board deck, a draft) opens itself
const N_TICK = 24, TOP = 3;
// North's tick bar, drawn rather than laid out: 24 ticks at exact, fractional positions, so none snaps a pixel wider than the next
// at any screen density or zoom (laid-out 1.5px boxes round to 1 or 2 device pixels, and the bar reads uneven)
const TW = 72, TH = 10, TK = 1.5, TSTEP = (TW - TK) / (N_TICK - 1);
export const Bar = ({ pct }) => { const on = Math.max(1, Math.round((pct / 100) * N_TICK));
  return <span className="pk-pr" aria-label={`${pct}% done`}><svg className="pk-bar pk-svg" width={TW} height={TH} viewBox={`0 0 ${TW} ${TH}`} aria-hidden="true">
    {Array.from({ length: N_TICK }, (_, i) => <rect key={i} x={+(i * TSTEP).toFixed(3)} y="0" width={TK} height={TH} rx=".5" className={i < on ? "is-on" : ""} />)}</svg><b>{pct}%</b></span>; };
// ---- shared with the phone (mwork.jsx): what needs you, as one record each, and in-progress work named as it happens
export const MOVES = { brightvid: { see: "See the quote", l: "OK the quote", said: "Lisa has your OK",
  who: "lisa", title: "OK the 0:40 quote", ask: "OK the 0:40 quote", due: "Due today", open: "Open the video at 0:40",
  quote: "“Every listing page used to wait on a developer. Now we ask Felix, and it’s live before the open house.”",
  why: "It plays at the Nov 24 workshop, then on the Portal launch page." } };
// the small line under a piece of work says only what the lines above don't: how far along (the bar; no step count, the line
// already says the step), and whose or when only if the line hasn't named them. What's yours to do carries just its move
// what's in progress is named as it's happening: an agent's "Write the Monday sync doc" is "Writing the Monday sync doc"; a file
// being made says what's being done to it. Done work keeps its name
const ING = { brightvid: "Finishing Brightwater’s customer story", boarddeck: "Drafting the board deck", saastr: "Drafting your SaaStr talk", retplan: "Drafting the Q4 retention plan" };
const ing = (w) => { const l = w.toLowerCase(), irr = { run: "Running", get: "Getting", set: "Setting", plan: "Planning", map: "Mapping", ship: "Shipping", see: "Seeing", be: "Being" };
  if (irr[l]) return irr[l]; if (/ing$/.test(l)) return w; if (/[^aeiou]e$/.test(l)) return w.slice(0, -1) + "ing"; return w + "ing"; };
export const doing = (c) => { if (ING[c.k]) return ING[c.k]; if (c.kind === "file") return c.t; const [w, ...rest] = String(c.t).split(" "); return [ing(w), ...rest].join(" "); };
export function live(c) {
  if (c.kind === "job") { const A = window.__northAgents, j = (A && A.jobs && A.jobs().find((x) => x.id === c.j.id)) || c.j, d = (A && A.detail && A.detail(c.j.id)) || c.d || {}, plan = d.plan || [];
    const done = d.st === "done", k = done ? plan.length : Math.min(d.k || 0, Math.max(0, plan.length - 1));
    // the step count is the job's own (the same one its window shows), not the length of what the agent has said so far
    const n = j.stepN || plan.length || 1, sk = j.stepK || k + 1;
    return { step: done ? "Done" : d.now || plan[k], pct: done ? 100 : Math.round((j.prog || 0) * 100), where: done ? "Done" : `Step ${Math.min(sk, n)} of ${n}`, run: !done, k: sk - 1 }; }
  if (c.kind === "hand") { const r = c.r, st = r.o.steps || [], n = st.length || 1, done = runDone(r), k = done ? n : Math.min(n - 1, Math.floor(Math.max(0, Date.now() - r.landedAt - 900) / STEP_MS));
    return { step: done ? "Done" : (st[k] || [])[1], pct: done ? 100 : Math.round(((k + 0.5) / n) * 100), where: done ? "Done" : `Step ${k + 1} of ${n}`, run: !done, k }; }
  return { step: c.line, pct: c.pct, where: c.where || c.f.when || "Today", yours: c.yours };
}
// a row says each thing once (the phone's rule): the title is what's happening, lit while it works; the line under it is the step;
// the bar says how far (no step count beside it); whose it is only when the line hasn't named them and it isn't a job (its
// working mark is the agent's). What's yours to do carries its move at the row's end, in navy, and opens it to do
const PASS = 4.2, ARROW = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
// what needs you first, then everything moving, then what you've put off (it says when it's back)
export const rankNow = (c, snz) => { const y = live(c).yours; return y && snz.includes(c.k) ? 0 : y ? 2 : 1; };
const rowBits = (c, L, me) => { const who = nameOf(c.face, me), named = who && String(L.step || "").includes(who);
  return { where: L.pct == null && !L.yours ? L.where : null, who: c.kind === "file" && !named && !L.yours ? c.face : null }; };
function ProgRow({ c, i, me, open, onOpen, onSee, snoozed }) {
  useTick(c.kind !== "file");
  const L = live(c), f = c.f, mv = L.yours ? MOVES[c.k] : null, B = rowBits(c, L, me);
  return (
    <motion.li className={`wk-pi${open ? " is-open" : ""}`} style={{ overflow: "hidden" }} {...(i < TOP ? { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: i * 0.022 + 0.02 } } } : { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: "auto", transition: { height: { duration: 0.26, ease: [0.22, 1, 0.36, 1], delay: (i - TOP) * 0.012 }, opacity: { duration: 0.2, delay: (i - TOP) * 0.012 + 0.08 } } } })}
      exit={{ opacity: 0, height: 0, transition: { height: { duration: 0.32, ease: [0.4, 0, 0.2, 1] }, opacity: { duration: 0.15 } } }}>
      <div className="wk-r" role="button" tabIndex={0} aria-expanded={c.kind !== "file" ? open : undefined}
        onClick={(e) => (mv ? onSee(c, e.currentTarget) : c.kind === "file" ? open_(f, e.currentTarget.querySelector(".wk-rp")) : onOpen())} onKeyDown={(e) => e.key === "Enter" && e.currentTarget.click()}>
        <span className={`wk-rp${c.kind === "file" ? "" : " is-job"}`}><span className="wk-pic">{c.kind === "file" ? <Pic f={f} /> : <span className="wk-task"><DotSphere seed={c.k} run={L.run} stage={L.k} size={22} /></span>}</span></span>
        <span className="wk-rn"><b><LetterLight text={doing(c)} pass={PASS} /></b><small className={L.yours && !snoozed ? "is-yours" : ""}>{snoozed || L.step}</small></span>
        {mv && !snoozed ? <span className="wk-rmv"><button type="button" className="wk-move" onClick={(e) => { e.stopPropagation(); onSee(c, e.currentTarget.closest(".wk-r")); }}>{mv.see}{ARROW}</button></span> : <>
          <span className="wk-ra">{L.pct != null && <Bar pct={L.pct} />}</span>
          <span className="wk-rw">{B.where}</span>
          <span className="wk-rb">{B.who && <><Face k={B.who} />{nameOf(B.who, me)}</>}</span></>}
      </div>
      <AnimatePresence initial={false}>{open && <motion.div key="x" className="wk-x" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}>
        <div className="wk-xi"><Peek c={c} title={false} flat act /></div></motion.div>}</AnimatePresence>
    </motion.li>);
}
// the next few for a deck, pictures first (files have art; agent work shows its working mark)
export const deckOf = (r) => [...r.filter((c) => c.kind === "file"), ...r.filter((c) => c.kind !== "file")].slice(0, 3);
// "See 6 more in progress" as a row: the next three as a little deck of cards in the picture column (the first in front,
// the others tucked close behind it, peeking out above; each card that sits on another casts a soft shade on it), then the words. Opened, the deck folds away and it reads "See less"
function MoreStack({ items, n, open, onClick, i = 0 }) {
  const sw = (k, t) => <motion.span key={k} style={{ display: "inline-block" }} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.14 }}>{t}</motion.span>;
  return (
    <motion.button {...IN(i)} type="button" className="wk-r wk-more" aria-expanded={open} onClick={onClick}>
      <span className="wk-deck" aria-hidden="true">{items.slice().reverse().map((c, j, a) => { const d = a.length - 1 - j; // d: 0 front, 1, 2 behind
        return <motion.span key={c.k} className={`wk-rp${c.kind === "file" ? "" : " is-job"} wk-dk${d < a.length - 1 ? " is-over" : ""}`} style={{ zIndex: 3 - d }}
          animate={open ? { y: 0, scale: 0.92, opacity: 0 } : { y: -d * 3, scale: 1 - d * 0.08, opacity: 1 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }}>
          <span className="wk-pic">{c.kind === "file" ? <Pic f={c.f} /> : <span className="wk-task"><DotSphere seed={c.k} run={false} stage={live(c).k} size={16} /></span>}</span></motion.span>; })}</span>
      <span className="wk-rn"><b><AnimatePresence mode="popLayout" initial={false}>{open ? sw("f", "See less") : sw("a", `See ${n} more in progress`)}</AnimatePresence></b></span>
    </motion.button>);
}
// the same piece as a tile, for the gallery: its picture (a file's art, or the agent's work going on), then where it stands
export function ProgTile({ c, me, open, onOpen, onSee, snoozed, who = true, i = 0 }) {
  useTick(c.kind !== "file");
  const L = live(c), f = c.f, step = snoozed || stepOn(c, L), mv = L.yours && !snoozed ? MOVES[c.k] : null;
  // the card holds the picture (or, with no picture yet, the working mark) and, in its grey foot, how far along (the bar, the
  // percentage in the right corner). Under it: what it is and the step it's on. No step count: the line already says which step
  return (
    <motion.button layout {...IN(i)} type="button" className={`wk-tile${open ? " is-open" : ""}`} aria-label={c.t} aria-expanded={c.kind !== "file" ? open : undefined}
      onClick={(e) => (mv && onSee ? onSee(c, e.currentTarget) : c.kind === "file" ? open_(f, e.currentTarget.querySelector(".wk-thumb")) : onOpen())}>
      {/* the card: the picture on paper, and in the grey foot under it how far along it is: the bar, its percentage in the right corner (or, with no percentage, when) */}
      <span className="wk-thumb"><span className="wk-pic">{c.kind === "file" ? <Pic f={f} /> : <span className="wk-task wk-job"><DotSphere seed={c.k} run={L.run} stage={L.k} size={34} /></span>}</span>{c.kind === "file" && GO}
        <span className={`wk-tf${mv ? " is-move" : ""}`}>{mv ? <em className="wk-move">{mv.see}{ARROW}</em> : L.pct != null ? <Bar pct={L.pct} /> : <em>{L.where}</em>}</span></span>
      <span className="wk-tt"><b><LetterLight text={doing(c)} pass={PASS} /></b><span className={L.yours && !snoozed ? "is-yours" : ""}>{step}</span></span>
    </motion.button>);
}
// the step a piece of work is on, in a few words: an agent's job names its step ("Write the summary"); a file says where it stands
export const stepOn = (c, L) => { if (c.kind === "job") { const A = window.__northAgents, st = (A && A.steps && A.steps(c.j.id)) || [], now = st.find((x) => x.st === "now");
  return (now && now.l) || L.step || ""; } return L.step || ""; };
// "See 6 more in progress" in the tiles: a tile itself, its picture the next few stacked like cards behind each other.
// Opened (the six are out in the grid), the deck goes, an up arrow takes its place and the tile reads "See less"
function DeckTile({ items, n, open, onClick, i = 0 }) {
  const sw = (k, t) => <motion.span key={k} style={{ display: "inline-block" }} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.14 }}>{t}</motion.span>;
  return (
    <motion.button layout {...IN(i)} type="button" className="wk-tile wk-dtile" aria-expanded={open} onClick={onClick}>
      <span className="wk-thumb wk-dthumb"><span className="wk-dd">{items.slice().reverse().map((c, j, a) => { const d = a.length - 1 - j;
        return <motion.span key={c.k} className={`wk-dc${d < a.length - 1 ? " is-over" : ""}`} style={{ zIndex: 3 - d }}
          animate={open ? { y: 10, scale: 0.94, opacity: 0 } : { y: -d * 7, scale: 1 - d * 0.07, opacity: 1 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }}>
          {c.kind === "file" ? <Pic f={c.f} /> : <span className="wk-task wk-job"><DotSphere seed={c.k} run={false} stage={live(c).k} size={22} /></span>}</motion.span>; })}
        {/* opened, its cards are out in the grid: the deck goes and an arrow says it folds them back up */}
        <AnimatePresence>{open && <motion.span key="up" className="wk-dup" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 15V5M5.5 9.5 10 5l4.5 4.5" /></svg></motion.span>}</AnimatePresence></span>
        <span className="wk-tf" /></span>
      <span className="wk-tt"><b><AnimatePresence mode="popLayout" initial={false}>{open ? sw("f", "See less") : sw("a", `See ${n} more in progress`)}</AnimatePresence></b></span>
    </motion.button>);
}
// a section's body changing (tab, view, search): the old eases out, the new fades in, a list's rows arrive one by one
function Swap({ k, children }) {
  return <AnimatePresence mode="wait" initial={false}>
    <motion.div key={k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
  </AnimatePresence>;
}
const VIEW_ICON = { grid: <svg className="fl-vi" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.1"><rect x="2" y="2" width="4" height="4" /><rect x="8" y="2" width="4" height="4" /><rect x="2" y="8" width="4" height="4" /><rect x="8" y="8" width="4" height="4" /></svg>,
  list: <svg className="fl-vi" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.1"><path d="M2 4h10M2 7h10M2 10h10" /></svg> };
export const kindOfFile = (file) => { const n = file.name.toLowerCase(), t = file.type || "";
  return t.startsWith("image/") ? "Image" : t.startsWith("video/") ? "Video" : /\.(pptx?|key)$/.test(n) ? "Deck" : /\.(xlsx?|csv|numbers)$/.test(n) ? "Sheet" : /\.(pdf|docx?|pages|txt|md)$/.test(n) ? "Doc" : "File"; };
export const MAKE = [["Doc", "Write a doc about "], ["Deck", "Make a deck about "], ["Task", "Ask an agent to "]];

// what Work shows, worked out once for desktop and North Mobile alike: what's moving (what needs you first), what's done, the tabs
// that have something in them, all narrowed by the tab and the search
export function workModel({ me, T, gs, tab, q, ups = [] }) {
  const byK = Object.fromEntries(FILES.map((f) => [f.k, f]));
  const made = (T.files || []).map((f) => ({ ...f, when: f.when || "Today" })).reverse(); // what you made in a chat this session: done, newest first
  const nowFiles = NOW[me].map(([k, line, yours, pct, where]) => byK[k] && { k, kind: "file", f: byK[k], t: byK[k].t, face: byK[k].by, line, yours, pct, where, fk: byK[k].kind }).filter(Boolean);
  const inK = new Set(nowFiles.map((x) => x.k));
  // what's moving: work you handed off (from Home's decisions), the files still being made, then the agents' own jobs
  const hands = Object.values(gs.run || {}).filter((r) => r.landed && !runDone(r)).sort((a, b) => b.at - a.at).map((r) => ({ k: r.mv.k, kind: "hand", r, t: r.o.l, face: r.o.to, fk: "Task" }));
  const jobs = agentJobs(5).map(({ j, d }) => ({ k: `job-${j.id}`, kind: "job", j, d, t: j.t, face: j.ag, fk: "Task" }));
  // order: what needs you, what you handed off, then whatever is moving (furthest along first), then drafts with no figure yet
  const moving = [...nowFiles.filter((x) => !x.yours && x.pct != null), ...jobs].sort((a, b) => (b.pct ?? (b.j ? b.j.prog * 100 : 0)) - (a.pct ?? (a.j ? a.j.prog * 100 : 0)));
  const nowList = [...nowFiles.filter((x) => x.yours), ...hands, ...moving, ...nowFiles.filter((x) => !x.yours && x.pct == null)];
  const tasks = TASKS[me] || [];
  const everything = [...ups, ...made, ...FILES.filter((f) => !f.hidden && !inK.has(f.k) && !made.some((x) => x.k === f.k) && !(f.k === "crescent" && me !== "sam")), ...tasks];
  const kinds = (TABS.find(([n]) => n === tab) || [])[1];
  // Shared with you: what a teammate made and handed you, as against what you or your agents made
  const shared = (k) => !!PEOPLE[k] && k !== me, fits = (kind, by) => !kinds || (kinds === "shared" ? shared(by) : kinds.includes(kind));
  const firstK = FIRST[me], ranked = kinds ? everything.filter((f) => fits(f.kind, f.by))
    : [...ups, ...made, ...firstK.map((k) => everything.find((f) => f.k === k)).filter((f) => f && !made.includes(f))];
  const needle = q.trim().toLowerCase();
  const hit = (f, extra = "") => !needle || [f.t, ABOUT[f.k], f.kind, f.dept, nameOf(f.by, me), extra].join(" ").toLowerCase().includes(needle);
  const now = nowList.filter((x) => fits(x.fk, x.face) && (!needle || [x.t, ABOUT[x.k], nameOf(x.face, me), x.line, x.kind === "job" ? (x.d && (x.d.plan || []).join(" ")) : ""].join(" ").toLowerCase().includes(needle)));
  const done = ranked.filter((f) => hit(f));
  // a tab shows only when it has something in it
  const has = (ks, kind, by) => (ks === "shared" ? shared(by) : ks.includes(kind));
  const tabs = TABS.filter(([n, ks]) => !ks || nowList.some((x) => has(ks, x.fk, x.face)) || everything.some((f) => has(ks, f.kind, f.by)));
  return { now, nowList, done, tabs, needle, everything, shared };
}

// ---- what needs you, opened (desktop's take on the phone's need page): a panel that grows out of the row you clicked to the
// middle of the page over light glass, and its parts cascade in. Who's asking and when it's due; the thing itself to play right
// here (you never OK what you haven't seen); one line of why; the move and Not now (a snooze that says when it's back). Esc,
// the ×, or a click on the glass puts it back into its row
function NeedPanel({ c, from, me, onClose, onOk, onSnooze }) {
  const mv = MOVES[c.k], W0 = 560, T0 = Math.max(72, Math.round(innerHeight / 2 - 290)), L0 = Math.round(innerWidth / 2 - W0 / 2);
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }; addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, []);
  const box = from ? { top: from.t, left: from.l, width: from.w, height: from.h } : { top: T0 + 20, left: L0, width: W0, height: 200 };
  const item = (i) => ({ initial: { opacity: 0, y: 8, filter: "blur(4px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: 0.16 + i * 0.05 } }, exit: { opacity: 0, transition: { duration: 0.12 } } });
  return (<>
    <motion.i className="wk-need-glass" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} />
    <motion.div className="wk-need" role="dialog" aria-label={mv.title} initial={{ ...box, opacity: 0.6 }} animate={{ top: T0, left: L0, width: W0, height: "auto", opacity: 1 }} exit={{ ...box, opacity: 0, transition: { duration: 0.28, ease: [0.4, 0, 0.2, 1] } }}
      transition={{ type: "spring", visualDuration: 0.46, bounce: 0.1 }}>
      <motion.div className="wk-need-h" {...item(0)}><Face k={mv.who} size={28} /><span className="wk-need-hn"><b>{mv.ask}</b><small>{mv.due}</small></span>
        <button type="button" className="ibtn wk-need-x" aria-label="Close" title="Close (Esc)" onClick={onClose}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7" /></svg></button></motion.div>
      <motion.div className="wk-need-clip" {...item(1)}><Clip need={{ ...mv, pic: <Pic f={c.f} /> }} /></motion.div>
      <motion.p className="wk-need-why" {...item(2)}>{mv.why}</motion.p>
      <motion.div className="wk-need-go" {...item(3)}><button type="button" className="wk-need-b is-rec" onClick={onOk}>{mv.l}</button><button type="button" className="wk-need-b is-snooze" onClick={onSnooze}>Not now</button></motion.div>
    </motion.div></>);
}
export function WorkPage({ M, scrollRef }) {
  const who = useWho(), me = who === "sam" ? "sam" : "seth";
  const [T, setT] = useState(() => talk.get()); React.useEffect(() => talk.sub(setT), []);
  const [tab, setTab] = useState("Suggested"), [q, setQ] = useState(() => { const v = window.__northWorkQ || ""; window.__northWorkQ = null; return v; }); // a lead's work, from Agents
  // files you upload land at the top of Done as yours, the way anything you make does
  const [ups, setUps] = useState([]), pickRef = useRef(null);
  const onPick = (e) => { const fs = [...(e.target.files || [])]; e.target.value = ""; if (!fs.length) return;
    setTab("Suggested"); setQ("");
    setUps((u) => [...fs.map((file, i) => ({ k: `up-${Date.now()}-${i}`, up: true, url: URL.createObjectURL(file), t: file.name, kind: kindOfFile(file), sub: "uploaded", by: me, when: "Just now" })).reverse(), ...u]); };
  const [view, setView0] = useState(() => { try { return localStorage.getItem("north:work-view") || "list"; } catch { return "list"; } });
  const setView = (v) => { setView0(v); try { localStorage.setItem("north:work-view", v); } catch {} };
  // the header holds the title and, under it, the tabs, search and Create; its band ends 24px under them
  const headRef = useRef(null);
  useLayoutEffect(() => { const a = headRef.current, c = a && a.closest(".content"), st = document.documentElement.style; if (!a || !c) return;
    const set = () => { const b = barRef.current || a; setBand(`${Math.round(b.getBoundingClientRect().bottom - c.getBoundingClientRect().top + 24)}px`); };
    const ro = new ResizeObserver(set); ro.observe(a); set(); addEventListener("north:chrome", set); return () => { ro.disconnect(); removeEventListener("north:chrome", set); }; }, []);

  // once the controls slide under the top bar, a copy fades into it (the Home ask bar's way): tabs, search and Create stay in reach
  const barRef = useRef(null), [inNav, setInNav] = useState(false), [slot, setSlot] = useState(null);
  useEffect(() => { setSlot(document.getElementById("topbar-dock")); }, []);
  useEffect(() => { const sc = scrollRef && scrollRef.current; if (!sc) return;
    const on = () => { const f = barRef.current, tb = document.querySelector(".topbar"); if (!f || !tb) return;
      const edge = tb.getBoundingClientRect().bottom, r = f.getBoundingClientRect(), q = clamp((edge - r.top) / r.height);
      setInNav((v) => (v ? q > 0.35 : q > 0.55)); };
    on(); sc.addEventListener("scroll", on, { passive: true }); return () => sc.removeEventListener("scroll", on); }, []);
  const gs = useGoals(), [openP, setOpenP] = useState(null), [allP, setAllP] = useState(false);
  // Esc puts an open piece of work away (unless something on top of it, a menu or the chat, is taking Esc)
  useEffect(() => { if (!openP) return; const k = (e) => { if (e.key !== "Escape" || e.defaultPrevented) return; const t = document.activeElement;
      if (document.documentElement.classList.contains("chat-open") || (t && /^(INPUT|TEXTAREA)$/.test(t.tagName))) return; setOpenP(null); };
    addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [openP]);
  useTick(true); // jobs start and finish while you look
  const { now: nowAll0, nowList, done: done0, tabs, needle, everything } = workModel({ me, T, gs, tab, q, ups });
  // what needs you opens to one panel (the thing itself, why, OK or Not now); OK'd, it leaves In Progress and lands at the top of
  // what's done; snoozed, it moves down and says when it's back
  const [need, setNeed] = useState(null), [okd, setOkd] = useState([]), [snz, setSnz] = useState([]);
  const nowAll = nowAll0.filter((c) => !okd.some((x) => x.k === c.k)).sort((a, b) => rankNow(b, snz) - rankNow(a, snz)), now = nowAll;
  const done = [...okd.filter(() => tab === "Suggested" && !needle).map((c) => ({ ...c.f, when: "Just now" })), ...done0];
  const see = (c, el) => { const r = el && el.getBoundingClientRect(); setNeed({ c, from: r ? { t: r.top, l: r.left, w: r.width, h: r.height } : null }); };
  const okIt = (c) => { const mv = MOVES[c.k]; setOkd((o) => [c, ...o]); setNeed(null); dispatchEvent(new CustomEvent("north:toast", { detail: mv.said })); };
  useEffect(() => { const h = (ev) => { const c = nowAll0.find((x) => x.k === ev.detail.k); if (c && MOVES[c.k]) okIt(c); }; addEventListener("north:file-ok", h); return () => removeEventListener("north:file-ok", h); });
  const metaOf = (f) => `${nameOf(f.by, me)} · ${f.kind} · ${f.when || "Today"}`;
  

  // searching from the bar: the results start just under it, never half-hidden behind it (the bar stays docked)
  const settle = () => requestAnimationFrame(() => { const sc = scrollRef && scrollRef.current, f = barRef.current, tb = document.querySelector(".topbar"); if (!sc || !f || !tb) return;
    const d = f.getBoundingClientRect().bottom - tb.getBoundingClientRect().bottom + 8; if (d < 0) sc.scrollTo({ top: sc.scrollTop + d, behavior: "smooth" }); });
  const [look, setLook] = useState(null);
  useEffect(() => { const v = (e) => setLook(e.detail); addEventListener("north:work-view", v); return () => removeEventListener("north:work-view", v); }, []);
  useEffect(() => { if (!look) return; const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); setLook(null); } }; addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, [look]);
  // tiles or a list, for the whole page: it sits across from the first heading
  const toggle = <div className="fl-ctl"><div className="fl-views" role="tablist" aria-label="View">{["grid", "list"].map((v) => <button key={v} type="button" role="tab" aria-selected={view === v} aria-label={v === "grid" ? "Tiles" : "List"} className={view === v ? "is-on" : ""} onClick={() => setView(v)}>
    {view === v && <motion.span layoutId="wk-view-pill" className="seg-pill" transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }} />}{VIEW_ICON[v]}</button>)}</div></div>;
  const base = now.length ? Math.min(now.length, view === "grid" ? 4 : TOP + 1) : 0; // the library's pieces carry on the count after In Progress's
  const top = view === "grid" ? (now.length > 4 ? 3 : 4) : TOP, shownP = needle || allP ? now : now.slice(0, top), openC = shownP.find((c) => c.k === openP && c.kind !== "file");
  const controls = (dock) => (
    <div className="wk-bar" ref={dock ? undefined : barRef}>
      <div className="fl-ctl"><div className="seg seg-sm" role="tablist">{tabs.map(([n]) => <button key={n} type="button" role="tab" aria-selected={tab === n} className={tab === n ? "on" : ""} onClick={() => { setTab(n); if (dock && scrollRef && scrollRef.current) scrollRef.current.scrollTo({ top: 0, behavior: "smooth" }); }}>
        {tab === n && <motion.span layoutId={dock ? "seg-work-d" : "seg-work"} className="seg-pill" transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }} />}<span className="seg-t">{n}</span></button>)}</div></div>
      <div className="wk-find">
        <label className="wk-search"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" aria-hidden="true"><circle cx="6" cy="6" r="4.25" /><path d="M9.2 9.2 12 12" /></svg>
          <input type="search" placeholder="Search work" value={q} onChange={(e) => { setQ(e.target.value); if (dock) settle(); }} onKeyDown={(e) => { if (e.key === "Escape" && q) { e.stopPropagation(); setQ(""); } }} aria-label="Search work" /></label>
        <Dd label="Create" cls=" wk-create" right menu={(close) => MAKE.map(([n, text]) => <button key={n} type="button" onClick={() => { close();
          dispatchEvent(new CustomEvent("north:compose", { detail: { text, mode: "float" } })); }}>{n}</button>).concat(
          <button key="up" type="button" className="wk-up" onClick={() => { close(); pickRef.current && pickRef.current.click(); }}>Upload a file</button>)} />
      </div>
    </div>
  );
  return (
    <div className="ch dhp fl wk">
      <header ref={headRef} className="dhp-head wk-head"><div className="hello"><h1>Work</h1></div>{controls(false)}</header>
      <input ref={pickRef} type="file" multiple hidden onChange={onPick} />
      <Swap k={tab}>
        {!now.length && !done.length && <p className="wk-none">Nothing here matches “{q.trim()}”.</p>}
        {now.length > 0 && <section className="wk-s">
          <div className="wk-sh"><h2 className="dh-sec">In Progress</h2>{toggle}</div>
          {/* the top three (what needs you comes first); the rest on ask, under the list as everywhere else. A search shows every match */}
          <Swap k={view}>{view === "list"
            ? <ul className="wk-list"><AnimatePresence>{shownP.map((c, i) => <ProgRow key={c.k} c={c} i={i} me={me} open={openP === c.k} onOpen={() => setOpenP((o) => (o === c.k ? null : c.k))} onSee={see} snoozed={snz.includes(c.k) ? snoozeLine(c.k) : null} />)}</AnimatePresence></ul>
            : <><div className="wk-grid"><AnimatePresence mode="popLayout">{shownP.map((c, i) => <ProgTile key={c.k} i={i} c={c} me={me} open={openP === c.k} onOpen={() => setOpenP((o) => (o === c.k ? null : c.k))} onSee={see} snoozed={snz.includes(c.k) ? snoozeLine(c.k) : null} />)}
              {!needle && now.length > top && <DeckTile key="deck" i={shownP.length} items={deckOf(now.slice(top))} n={now.length - top} open={allP} onClick={() => setAllP((v) => !v)} />}</AnimatePresence></div>
              <AnimatePresence initial={false}>{openC && <motion.div key={openC.k} className="wk-x wk-xg" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}>
                <div className="wk-xi"><p className="wk-xh">{openC.t}<span>{nameOf(openC.face, me)}</span></p><Peek c={openC} title={false} flat act /></div></motion.div>}</AnimatePresence></>}</Swap>
          {/* what's past the top: a row like the rows above it. Its picture column holds the next few stacked like cards behind each
              other (in the tiles it's a tile of its own, the last in the grid); the words sit on the titles' edge */}
          {!needle && view === "list" && now.length > top && <MoreStack key={view} i={shownP.length} items={deckOf(now.slice(top))} n={now.length - top} open={allP} onClick={() => setAllP((v) => !v)} />}
        </section>}
        {done.length > 0 && <section className="wk-s">
          <div className="wk-sh"><h2 className="dh-sec">All {tab}</h2>{!now.length && toggle}</div>
          <Swap k={view}>{view === "list" ? <ul className="wk-list"><AnimatePresence mode="popLayout">{done.map((f, i) => <Row key={f.k} f={f} i={i + base} me={me} />)}</AnimatePresence></ul>
            : <div className="wk-grid"><AnimatePresence mode="popLayout">{done.map((f, i) => <Tile key={f.k} i={i + base} f={f} line={ABOUT[f.k] || f.dept || subOf(f)} meta={metaOf(f)} />)}</AnimatePresence></div>}</Swap>
        </section>}
      </Swap>
      {createPortal(<AnimatePresence>{need && <NeedPanel key="need" c={need.c} from={need.from} me={me} onClose={() => setNeed(null)} onOk={() => okIt(need.c)}
        onSnooze={() => { setSnz((z) => [...z, need.c.k]); setNeed(null); dispatchEvent(new CustomEvent("north:toast", { detail: snoozeLine(need.c.k) })); }} />}</AnimatePresence>, document.body)}
      {createPortal(<AnimatePresence>{look && <motion.div key="look" className="wk-look" onClick={() => setLook(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        <motion.img src={look.url} alt={look.t} initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.98 }} transition={{ duration: 0.35, ease: EASE }} /><span>{look.t}</span></motion.div>}</AnimatePresence>, document.body)}
      {slot && createPortal(<motion.div className="wk-dock" aria-hidden={!inNav} initial={false}
        animate={inNav ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 3, filter: "blur(2px)" }}
        transition={toMotion(M && M.composer && M.composer.navFade)} style={{ pointerEvents: inNav ? "auto" : "none" }}>{controls(true)}</motion.div>, slot)}
    </div>
  );
}
