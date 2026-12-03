// ---- North Mobile · Work. Desktop's Work (work.jsx), laid out again for one thumb: the same pieces in the same order from the
// same model (workModel), so the phone never shows different work from the desk. What changes is the shape:
//  · in progress, each piece is a card you can act on: the work big enough to see, the step it's on, how far, who has it, and
//    its next move in the foot (Home's decision tray). What's yours to do comes first (desktop's order)
//  · then everything done, as tiles two to a row, one tab at a time. Tabs scroll sideways; search opens in the top bar; + makes something new
// The large title hands itself to the top bar as it scrolls under it (one move, the title fading up as the heading leaves)
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { talk } from "./team-talk.js";
import { useWho } from "./seat.js";
import { Peek, LetterLight, DotSphere, useTick, useGoals, steerRun } from "./goals.jsx";
import { workModel, live, Bar, Pic, Face, nameOf, ABOUT, open_, kindOfFile, MAKE } from "./work.jsx";
import { MenuBtn, keep, UPS, addFiles, toast, AskFoot, GrowPage } from "./mchat.jsx";
import { measure } from "./mmotion.js";
import { showFile } from "./files.jsx";
import { NeedPage } from "./mmeet.jsx";
import { snoozeLine } from "./mchat.jsx";
import { Editable } from "./medit.jsx";
import { NorthAsk } from "./mhome.jsx";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1], EASE_M = [0.32, 0.72, 0, 1];
const TOP = 3; // in progress shows three, the rest on ask (desktop's TOP)
// every row comes on the way rows arrive everywhere in North: up 6px and in, one after another
const RISE = (i = 0) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE, delay: Math.min(i, 14) * 0.03 + 0.04 } }, exit: { opacity: 0, transition: { duration: 0.14 } } });

// a piece of work that's moving, as a card on Home's decision tray: the work itself big enough to see (a file's own art; an
// agent's job has no picture yet, so its face and the step it's on lead), how far along, who has it, and in the tray's foot
// its next move. What's yours to do comes first and its move is the navy one
// what needs you in Work, as one record each: the need page is built from it. You can't OK what you haven't seen, so the
// card's move opens the page, and the page shows the thing in full at the spot before the OK. The quote is the sample's own
const MOVES = { brightvid: { see: "See the quote", l: "OK the quote", said: "Lisa has your OK",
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
const doing = (c) => { if (ING[c.k]) return ING[c.k]; if (c.kind === "file") return c.t; const [w, ...rest] = String(c.t).split(" "); return [ing(w), ...rest].join(" "); };
// an agent's job shows North's working mark (the sphere, on the same warm well as a picture), not the agent's face
const Working = ({ c, L, size }) => <span className="wk-task wk-job"><DotSphere seed={c.k} run={L.run !== false} stage={L.k || 0} size={size} /></span>;
const PASS = 4.2; // a title's shimmer: one sweep in about four seconds (a short line at the long-step pace looked stalled)
// ---- an agent's job, opened: a page like every other you go into (slides in from the right, Back top left). What it's doing,
// its working mark, every step so far, and the bar at the foot is the agent's: what you write goes to them as a note
function JobPage({ c, from, me, noteN, onBack, onSend }) {
  useTick(true); const L = live(c), who = nameOf(c.face, me);
  return <GrowPage from={from} label={c.t} onBack={onBack} foot={<AskFoot about={c.t} placeholder={`Tell ${who} what to change…`} onSend={onSend} />}
    blocks={[<h1 className="mjobp-t"><LetterLight text={doing(c)} pass={PASS} /></h1>, <span className="mneed-media mjobp-mark"><Working c={c} L={L} size={88} /></span>,
      <div className="mjobp-steps"><Peek key={noteN} c={c} title={false} flat /></div>]} />;
}
function Meta({ L, job, who, mv, row, children }) {
  const line = String(L.step || ""), named = who && line.includes(who);
  const where = L.pct == null && !L.yours ? L.where : null, whose = !job && who && !named && !L.yours ? who : null;
  const bits = [where, whose].filter(Boolean);
  if (!bits.length && !(row && children)) return null;
  return <span className="mwk-m">{bits.map((b, i) => <React.Fragment key={i}>{i > 0 && <i aria-hidden="true">·</i>}<span>{b}</span></React.Fragment>)}{children}</span>;
}
// the card's move as the chat's cards have it: the whole grey foot is the button, what it does on the left in navy, an arrow
// on the right
const GO = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
function Card({ c, i, me, open, onOpen, onTalk, noteN, onSee, onAsk }) {
  useTick(c.kind !== "file");
  const L = live(c), f = c.f, job = c.kind !== "file", who = nameOf(c.face, me), mv = MOVES[c.k];
  const openFile = (e) => open_(f, e.currentTarget.closest(".mwk-card") || e.currentTarget); // it grows out of the whole card, like everything else
  return (
    <motion.article layout="position" className={`mwk-card${L.yours ? " is-yours" : ""}`} {...RISE(i)}>
      <div className="mwk-card-s">
        <div className="mwk-card-h" role="button" tabIndex={0} aria-expanded={job ? open : undefined} onClick={(e) => (L.yours && mv ? onSee(c, mv, e) : job ? onOpen(e) : openFile(e))}>
          <span className="mwk-prev">{job ? <Working c={c} L={L} size={64} /> : <Pic f={f} />}</span>
          <div className="mwk-card-t">
            <span className="mwk-card-w">
              <b><LetterLight text={doing(c)} pass={PASS} /></b>
              <small className={L.yours ? "is-yours" : ""}>{L.step}</small>
              <Meta L={L} job={job} who={who} mv={mv} />
            </span>
          </div>
        </div>
        {/* an agent's job opens in place to every step (desktop's own panel); what you'd tell them goes in the bar at the foot of the
            screen, which is theirs while this is open */}
        <AnimatePresence initial={false}>{open && <motion.div key="x" className="mwk-x" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.36, ease: EASE }}>
          <div className="mwk-xi"><Peek key={noteN} c={c} title={false} flat /></div></motion.div>}</AnimatePresence>
      </div>
      {(job || (L.yours && mv)) && <button type="button" className="mwk-card-f mwk-go" onClick={(e) => (job ? onTalk(e) : onSee(c, mv, e))}>
        <span>{job ? `Tell ${who} what to change` : mv.see}</span>{GO}</button>}
    </motion.article>);
}
// something done, as a tile two to a row: the piece itself, what it is, what kind and what it's about
function Tile({ f, i, me }) {
  const about = ABOUT[f.k] || f.dept;
  return (
    <motion.button layout="position" type="button" className="mwk-tile" {...RISE(i)} onClick={(e) => open_(f, e.currentTarget)}>
      <span className="mwk-prev"><Pic f={f} /></span>
      <b>{f.t}</b>
      <small>{[f.kind, about || nameOf(f.by, me)].filter(Boolean).join(" · ")}</small>
    </motion.button>);
}

// ---- the list (where Work starts on a phone): one piece to a row, the picture at the left on its warm well, what it is and the
// line under it, who has it on the right. A job opens in place to its steps (and the bar at the foot becomes theirs); what's
// yours to do carries its move right in the row
function Row({ c, i, me, open, onOpen, onSee, mv, snoozed }) {
  useTick(c.kind !== "file");
  const L = live(c), f = c.f, job = c.kind !== "file", who = nameOf(c.face, me);
  return (
    <motion.li layout="position" className="mwk-r mwk-p" {...RISE(i)}>
      <div className="mwk-rr" role="button" tabIndex={0} aria-expanded={job ? open : undefined} onClick={(e) => (L.yours && mv ? onSee(c, mv, e) : job ? onOpen(e) : open_(f, e.currentTarget.closest(".mwk-r") || e.currentTarget))}>
        <span className="mwk-pic">{job ? <Working c={c} L={L} size={32} /> : <Pic f={f} />}</span>
        <span className="mwk-t">
          <b><LetterLight text={doing(c)} pass={PASS} /></b>
          <small className={L.yours ? "is-yours" : ""}>{snoozed || L.step}</small>
          {/* what's yours to do carries its move at the line's end, as text (the decision card's move), on the rows' right edge */}
          <Meta L={L} job={job} who={who} mv={mv} row>
            {L.yours && mv && <button type="button" className="mwk-rmove" onClick={(e) => { e.stopPropagation(); onSee(c, mv, e); }}>{mv.see}{GO}</button>}</Meta>
        </span>
      </div>
      <AnimatePresence initial={false}>{open && <motion.div key="x" className="mwk-x" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.36, ease: EASE }}>
        <div className="mwk-xi mwk-xr"><Peek c={c} title={false} flat /></div></motion.div>}</AnimatePresence>
    </motion.li>);
}
function DoneRow({ f, i, me }) {
  const about = ABOUT[f.k] || f.dept;
  return (
    <motion.li layout="position" className="mwk-r" {...RISE(i)}>
      <button type="button" className="mwk-rr" onClick={(e) => open_(f, e.currentTarget.closest(".mwk-r") || e.currentTarget)}>
        <span className="mwk-pic"><Pic f={f} /></span>
        <span className="mwk-t"><b>{f.t}</b><small>{[f.kind, about, f.when || "Today"].filter(Boolean).join(" · ")}</small></span>
        <span className="mwk-who" aria-label={nameOf(f.by, me)}><Face k={f.by} size={28} /></span>
      </button>
    </motion.li>);
}
// list or grid, for the whole page (desktop's toggle, across from the first heading); the pill grows in where you tap
const VIEW_I = { list: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M2 4h10M2 7h10M2 10h10" /></svg>,
  grid: <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.1"><rect x="2" y="2" width="4" height="4" rx=".6" /><rect x="8" y="2" width="4" height="4" rx=".6" /><rect x="2" y="8" width="4" height="4" rx=".6" /><rect x="8" y="8" width="4" height="4" rx=".6" /></svg> };
const Views = ({ view, setView }) => <div className="mwk-views" role="tablist" aria-label="View">{["list", "grid"].map((v) => <button key={v} type="button" role="tab" aria-selected={view === v} aria-label={v === "list" ? "List" : "Grid"} className={view === v ? "is-on" : ""} {...keep(() => setView(v))}>
  <AnimatePresence initial={false}>{view === v && <motion.i key="on" className="mwk-vpill" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.28, bounce: 0.12 }} />}</AnimatePresence>{VIEW_I[v]}</button>)}</div>;

// + : make something. The first three start it in a chat with North, already worded; the last brings in a file of yours
const PLUS = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11" /></svg>;
const LOOK = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round"><circle cx="7" cy="7" r="4.6" /><path d="m10.5 10.5 3 3" /></svg>;
const MAKE_L = { Doc: "Write a doc", Deck: "Make a deck", Task: "Ask an agent" };

export function MWork({ onMenu, onBack, onAsk, onDraft }) {
  const who = useWho(), me = who === "sam" ? "sam" : "seth";
  const [T, setT] = useState(() => talk.get()); useEffect(() => talk.sub(setT), []);
  const gs = useGoals();
  useTick(true); // jobs start and finish while you look
  const [tab, setTab] = useState("Suggested"), [q, setQ] = useState(""), [finding, setFinding] = useState(false), [ups, setUps] = useState(() => UPS.list);
  useEffect(() => { UPS.on.add(setUps); return () => UPS.on.delete(setUps); }, []); // files added anywhere on the phone land here
  const [openP, setOpenP] = useState(null), [allP, setAllP] = useState(false), [make, setMake] = useState(false), [look, setLook] = useState(null);
  const [view, setView0] = useState(() => { try { return localStorage.getItem("north:mwork-view") || "list"; } catch { return "list"; } });
  const setView = (v) => { setView0(v); setOpenP(null); try { localStorage.setItem("north:mwork-view", v); } catch {} }; // a new view starts closed (the bar goes back to North)
  const [noteN, setNoteN] = useState(0), [okd, setOkd] = useState([]), askApi = useRef(null);
  const [need, setNeed] = useState(null), [snz, setSnz] = useState([]), [from, setFrom] = useState(null); // what's open, and the card it grew from // the need page open, and what you've snoozed
  const say = (t) => toast(t);
  const pick = useRef(null), scroller = useRef(null), headRef = useRef(null), findRef = useRef(null);
  const M = workModel({ me, T, gs, tab, q, ups });
  // what you've given your OK to is done: it leaves In progress and lands at the top of what's done
  const now = M.now.filter((c) => !okd.some((x) => x.k === c.k)).sort((a, b) => (live(b).yours && !snz.includes(b.k) ? 1 : 0) - (live(a).yours && !snz.includes(a.k) ? 1 : 0)), done = [...okd.filter(() => tab === "Suggested" && !M.needle).map((c) => ({ ...c.f, when: "Just now" })), ...M.done];
  const shown = M.needle || allP ? now : now.slice(0, TOP), yoursN = now.filter((c) => live(c).yours).length;
  const ok = (c, mv) => { setOkd((o) => [c, ...o]); say(mv.said); };
  // the move opens the thing at the spot you're asked about; the OK comes back from there
  const see = (c, mv, e) => { e && e.stopPropagation(); const el = e && e.currentTarget.closest(".mwk-card, .mwk-r"); setNeed(c); setFrom(el ? measure(el) : null); };
  useEffect(() => { const h = (ev) => { const c = M.now.find((x) => x.k === ev.detail.k), mv = MOVES[ev.detail.k]; if (c && mv) { ok(c, mv); setNeed(null); } }; addEventListener("north:file-ok", h); return () => removeEventListener("north:file-ok", h); });
  // an open job makes the bar at the foot of the screen theirs: what you write goes to them as a note, and lands in their steps
  const openC = now.find((c) => c.k === openP && c.kind !== "file"), target = openC ? { id: openC.k, hint: `Tell ${nameOf(openC.face, me)} what to change…`,
    onSend: (x) => { if (openC.kind === "job") { const A = window.__northAgents; A && A.steer && A.steer(openC.j.id, x); } else steerRun(openC.r.mv.k, x);
      setNoteN((v) => v + 1); say(`${nameOf(openC.face, me)} has your note`); } } : null;
  // "Tell Orin what to change": opens their steps and the bar, focused inside the tap so the keyboard comes with it
  const tell = (c) => { setOpenP(c.k); };
  const openJob = (c, e) => { const el = e && e.currentTarget && e.currentTarget.closest(".mwk-card, .mwk-r"); setFrom(el ? measure(el) : null); setOpenP(c.k); };
  // the big title leaves under the top bar and the bar takes it: past its middle, the small one fades up in the bar
  const [small, setSmall] = useState(false);
  useEffect(() => { const sc = scroller.current; if (!sc) return; const on = () => { const h = headRef.current; if (!h) return; setSmall(sc.scrollTop > h.offsetTop + h.offsetHeight * 0.5 - 60); };
    on(); sc.addEventListener("scroll", on, { passive: true }); return () => sc.removeEventListener("scroll", on); }, []);
  const onPick = (e) => { const fs = [...(e.target.files || [])]; e.target.value = ""; if (!fs.length) return; setTab("Suggested"); setQ(""); setFinding(false);
    addFiles(fs, me);
    scroller.current && scroller.current.scrollTo({ top: 0, behavior: "smooth" }); };
  useEffect(() => { const v = (e) => setLook(e.detail); addEventListener("north:work-view", v); return () => removeEventListener("north:work-view", v); }, []);
  // search: the field takes the top bar; Cancel (or emptying it and leaving) gives the bar back
  const find = () => { setFinding(true); setMake(false); findRef.current && findRef.current.focus({ preventScroll: true }); }; // focused in the tap itself
  // leaving the field with nothing in it gives the bar back (a query stays up, so you can scroll the results)
  const unfind = () => { setQ(""); setFinding(false); findRef.current && findRef.current.blur(); };
  const toTab = (n) => { setTab(n); setOpenP(null); };
  let n = 0; // one count through the page, so rows arrive in reading order
  return (
    <div className="mhm mwk">
      <input ref={pick} type="file" multiple hidden onChange={onPick} />
      <div className="mhm-s mwk-s" ref={scroller}>
        <header className="mwk-head" ref={headRef}>
          <h1>Work</h1>
          {/* the kinds, only those with something in them; the pill grows in where you tap */}
          <div className="mwk-tabs" role="tablist" aria-label="Show">{M.tabs.map(([t]) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "is-on" : ""} {...keep(() => toTab(t))}>
            <AnimatePresence initial={false}>{tab === t && <motion.i key="on" className="mwk-pill" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.16 } }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.12 }} />}</AnimatePresence>
            <span>{t}</span></button>)}</div>
        </header>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab + view + (M.needle ? ":q" : "")} className="mwk-body" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            {!now.length && !done.length && <motion.p className="mwk-none" {...RISE(0)}>Nothing here matches “{q.trim()}”.</motion.p>}
            {now.length > 0 && <section className="mhm-sec mwk-sec">
              <header className="mhm-h mwk-hv"><div><h3>In progress</h3></div><Views view={view} setView={setView} /></header>{/* no count line: the list is the count, and what needs you says so in its own row */}
              <div className={view === "list" ? "mwk-list" : "mwk-cards"}><AnimatePresence>
                {view === "list" ? shown.map((c) => <Row key={c.k} c={c} i={n++} me={me} open={false} mv={snz.includes(c.k) ? null : MOVES[c.k]} snoozed={snz.includes(c.k) ? "Snoozed till 1:30 PM" : null} onSee={see} onOpen={(e) => openJob(c, e)} />)
                : shown.map((c) => <Card key={c.k} c={c} i={n++} me={me} open={false} noteN={noteN} onAsk={onAsk} onSee={see}
                  onOpen={(e) => openJob(c, e)} onTalk={(e) => openJob(c, e)} />)}
              </AnimatePresence>
              {!M.needle && now.length > TOP && <motion.button key="more" layout="position" type="button" className="mwk-more" {...RISE(n++)} aria-expanded={allP} onClick={() => setAllP((v) => !v)}>
                <AnimatePresence mode="popLayout" initial={false}><motion.span key={allP ? "l" : "m"} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.14 }}>{allP ? "See less" : `See ${now.length - TOP} more in progress`}</motion.span></AnimatePresence>
                <motion.svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" animate={{ rotate: allP ? 180 : 0 }} transition={{ duration: 0.3, ease: EASE }}><path d="m3 4.5 3 3 3-3" /></motion.svg></motion.button>}</div>
            </section>}
            {done.length > 0 && <section className="mhm-sec mwk-sec">
              <header className={`mhm-h${now.length ? "" : " mwk-hv"}`}><div><h3>{tab === "Suggested" ? "Done" : tab}</h3></div>{!now.length && <Views view={view} setView={setView} />}</header>
              {view === "list" ? <ul className="mwk-list"><AnimatePresence>{done.map((f) => <DoneRow key={f.k} f={f} i={n++} me={me} />)}</AnimatePresence></ul>
                : <div className="mwk-tiles"><AnimatePresence>{done.map((f) => <Tile key={f.k} f={f} i={n++} me={me} />)}</AnimatePresence></div>}
            </section>}
          </motion.div>
        </AnimatePresence>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top mwk-top">
        {/* both layers stay put, one over the other: the search field is always there, so the tap on the glass focuses it at once
            (iOS only brings the keyboard up for a focus made inside the tap) and the bar hands over to it in one move */}
        <motion.div className="mwk-bar" initial={false} animate={finding ? { opacity: 0, y: -4 } : { opacity: 1, y: 0 }} transition={{ duration: finding ? 0.14 : 0.26, ease: EASE }} style={{ pointerEvents: finding ? "none" : "auto" }} aria-hidden={finding}>
          <MenuBtn onClick={onMenu} onBack={onBack} />
          <span className="mwk-ttw"><AnimatePresence initial={false}>{small && <motion.b key="t" className="mwk-tt" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.26, ease: EASE }}>Work</motion.b>}</AnimatePresence></span>
          <span className="mwk-acts">
            <button type="button" className="mwk-ib" aria-label="Search work" onClick={find}>{LOOK}</button>
            <button type="button" className={`mwk-ib${make ? " is-on" : ""}`} aria-label="Make something" aria-expanded={make} onClick={() => setMake((v) => !v)}>{PLUS}</button>
          </span></motion.div>
        <motion.div className="mwk-find" initial={false} animate={finding ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }} transition={{ duration: finding ? 0.26 : 0.14, ease: EASE }} style={{ pointerEvents: finding ? "auto" : "none" }} aria-hidden={!finding}>
          <span className="mwk-find-f">{LOOK}<Editable ref={findRef} className="mwk-find-ed" value={q} onChange={setQ} onEnter={() => findRef.current && findRef.current.blur()} placeholder="Search work" onBlur={() => setTimeout(() => { const e = findRef.current; if (e && document.activeElement !== e && !e.textContent.trim()) setFinding(false); }, 80)} /></span>
          <button type="button" className="mwk-cancel" tabIndex={finding ? 0 : -1} {...keep(unfind)}>Cancel</button></motion.div>
      </header>
      {/* + opens down out of its button: four ways to start something, the way desktop's Create does */}
      <AnimatePresence>{make && <>
        <motion.i key="mv" className="mwk-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setMake(false)} />
        <motion.div key="mm" className="mwk-make" role="menu" initial={{ opacity: 0, scale: 0.94, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}>
          {MAKE.map(([k, text], i) => <motion.button key={k} type="button" role="menuitem" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: EASE, delay: 0.04 + i * 0.03 }}
            onClick={() => { setMake(false); onDraft(text); }}>{MAKE_L[k]}</motion.button>)}
          <motion.button type="button" role="menuitem" className="is-up" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: EASE, delay: 0.13 }}
            onClick={() => { setMake(false); pick.current && pick.current.click(); }}>Upload a file</motion.button>
        </motion.div></>}</AnimatePresence>
      <NorthAsk onAsk={onAsk} target={null} api={askApi} />
      <AnimatePresence>{openC && <JobPage key="job" c={openC} from={from} me={me} noteN={noteN} onBack={() => setOpenP(null)} onSend={target.onSend} />}</AnimatePresence>
      <AnimatePresence>{need && MOVES[need.k] && <NeedPage key="need" c={need} from={from} need={{ ...MOVES[need.k], pic: <Pic f={need.f} /> }} onBack={() => setNeed(null)}
        onDone={() => { ok(need, MOVES[need.k]); setNeed(null); }} onSnooze={() => { setSnz((z) => [...z, need.k]); setNeed(null); }}
        onOpenFile={() => showFile(need.f.k, null, { ask: { l: MOVES[need.k].l, head: MOVES[need.k].head, quote: MOVES[need.k].quote } })}
        onAsk={(q) => { setNeed(null); onAsk(q); }} />}</AnimatePresence>
      <AnimatePresence>{look && <motion.div key="look" className="mwk-look" onClick={() => setLook(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        <motion.img src={look.url} alt={look.t} initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.98 }} transition={{ duration: 0.35, ease: EASE_M }} /><span>{look.t}</span></motion.div>}</AnimatePresence>
    </div>);
}
