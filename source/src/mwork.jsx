// ---- North Mobile · Work. Desktop's Work (work.jsx), laid out again for one thumb: the same pieces in the same order from the
// same model (workModel), so the phone never shows different work from the desk. What changes is the shape:
//  · what needs you comes first, on its own, so it isn't one row among many
//  · in progress, each piece is a row: what it is, the step it's on (lit while it works), how far (desktop's 24 ticks) and who
//    has it. A job opens in place to every step and a line to tell them what to change (desktop's Peek); a file opens itself
//  · then everything done, one tab at a time. Tabs scroll sideways; search opens in the top bar; + makes something new
// The large title hands itself to the top bar as it scrolls under it (one move, the title fading up as the heading leaves)
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { talk } from "./team-talk.js";
import { useWho } from "./seat.js";
import { Peek, LetterLight, DotSphere, useTick, useGoals } from "./goals.jsx";
import { workModel, live, Bar, Pic, Face, nameOf, subOf, ABOUT, open_, kindOfFile, deckOf, MAKE } from "./work.jsx";
import { MenuBtn, keep } from "./mchat.jsx";
import { Editable } from "./medit.jsx";
import { NorthAsk } from "./mhome.jsx";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1], EASE_M = [0.32, 0.72, 0, 1];
const TOP = 3; // in progress shows three, the rest on ask (desktop's TOP)
// every row comes on the way rows arrive everywhere in North: up 6px and in, one after another
const RISE = (i = 0) => ({ initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE, delay: Math.min(i, 14) * 0.03 + 0.04 } }, exit: { opacity: 0, transition: { duration: 0.14 } } });

// a piece of work that's moving: its picture (a file's art, or the agent's working globe), what it is, the step it's on, and how far
function ProgRow({ c, i, me, open, onOpen }) {
  useTick(c.kind !== "file");
  const L = live(c), f = c.f, job = c.kind !== "file";
  return (
    <motion.li layout="position" className={`mwk-r mwk-p${open ? " is-open" : ""}`} {...RISE(i)}>
      <div className="mwk-rr" role="button" tabIndex={0} aria-expanded={job ? open : undefined}
        onClick={(e) => (job ? onOpen() : open_(f, e.currentTarget.querySelector(".mwk-pic")))}>
        <span className={`mwk-pic${job ? " is-job" : ""}`}>{job ? <DotSphere seed={c.k} run={L.run} stage={L.k} size={22} /> : <Pic f={f} />}</span>
        <span className="mwk-t">
          <b>{c.t}</b>
          <small className={L.yours ? "is-yours" : ""}>{L.run ? <LetterLight text={L.step || ""} /> : L.step}</small>
          {(L.pct != null || L.where) && <span className="mwk-m">{L.pct != null && <Bar pct={L.pct} />}{L.pct != null && L.where && <i aria-hidden="true">·</i>}{L.where && <span>{L.where}</span>}</span>}
        </span>
        <span className="mwk-who" aria-label={nameOf(c.face, me)}><Face k={c.face} size={24} /></span>
      </div>
      <AnimatePresence initial={false}>{open && <motion.div key="x" className="mwk-x" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.36, ease: EASE }}>
        <div className="mwk-xi"><Peek c={c} title={false} flat act /></div></motion.div>}</AnimatePresence>
    </motion.li>);
}
// "See 6 more in progress": the next three stacked like cards in the picture column (desktop's MoreStack), then the words
function More({ items, n, open, onClick, i }) {
  const sw = (k, t) => <motion.span key={k} style={{ display: "inline-block" }} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.14 }}>{t}</motion.span>;
  return (
    <motion.li layout="position" className="mwk-r" {...RISE(i)}>
      <button type="button" className="mwk-rr mwk-more" aria-expanded={open} onClick={onClick}>
        <span className="mwk-deck" aria-hidden="true">{items.slice().reverse().map((c, j, a) => { const d = a.length - 1 - j;
          return <motion.span key={c.k} className={`mwk-pic${c.kind === "file" ? "" : " is-job"} mwk-dk`} style={{ zIndex: 3 - d }}
            animate={open ? { y: 0, scale: 0.92, opacity: 0 } : { y: -d * 4, scale: 1 - d * 0.08, opacity: 1 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }}>
            {c.kind === "file" ? <Pic f={c.f} /> : <DotSphere seed={c.k} run={false} stage={live(c).k} size={16} />}</motion.span>; })}</span>
        <span className="mwk-t"><b><AnimatePresence mode="popLayout" initial={false}>{open ? sw("f", "See less") : sw("a", `See ${n} more in progress`)}</AnimatePresence></b></span>
      </button>
    </motion.li>);
}
// something done: its picture, what it is, then what it's about and when (the kind is in the picture); who made it on the right
function DoneRow({ f, i, me }) {
  const about = ABOUT[f.k] || f.dept, line = [about || subOf(f), f.when || "Today"].filter(Boolean).join(" · ");
  return (
    <motion.li layout="position" className="mwk-r" {...RISE(i)}>
      <button type="button" className="mwk-rr" onClick={(e) => open_(f, e.currentTarget.querySelector(".mwk-pic"))}>
        <span className={`mwk-pic${f.kind === "Task" ? " is-task" : ""}`}><Pic f={f} /></span>
        <span className="mwk-t"><b>{f.t}</b><small>{about ? `${f.kind} · ${line}` : line}</small></span>
        <span className="mwk-who" aria-label={nameOf(f.by, me)}><Face k={f.by} size={24} /></span>
      </button>
    </motion.li>);
}

// + : make something. The first three start it in a chat with North, already worded; the last brings in a file of yours
const PLUS = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round"><path d="M8 2.5v11M2.5 8h11" /></svg>;
const LOOK = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round"><circle cx="7" cy="7" r="4.6" /><path d="m10.5 10.5 3 3" /></svg>;
const MAKE_L = { Doc: "Write a doc", Deck: "Make a deck", Task: "Ask an agent" };

export function MWork({ onMenu, onAsk, onDraft }) {
  const who = useWho(), me = who === "sam" ? "sam" : "seth";
  const [T, setT] = useState(() => talk.get()); useEffect(() => talk.sub(setT), []);
  const gs = useGoals();
  useTick(true); // jobs start and finish while you look
  const [tab, setTab] = useState("Suggested"), [q, setQ] = useState(""), [finding, setFinding] = useState(false), [ups, setUps] = useState([]);
  const [openP, setOpenP] = useState(null), [allP, setAllP] = useState(false), [make, setMake] = useState(false), [look, setLook] = useState(null);
  const pick = useRef(null), scroller = useRef(null), headRef = useRef(null), findRef = useRef(null);
  const M = workModel({ me, T, gs, tab, q, ups });
  const needs = M.now.filter((c) => live(c).yours), moving = M.now.filter((c) => !live(c).yours);
  const shown = M.needle || allP ? moving : moving.slice(0, TOP);
  // the big title leaves under the top bar and the bar takes it: past its middle, the small one fades up in the bar
  const [small, setSmall] = useState(false);
  useEffect(() => { const sc = scroller.current; if (!sc) return; const on = () => { const h = headRef.current; if (!h) return; setSmall(sc.scrollTop > h.offsetTop + h.offsetHeight * 0.5 - 60); };
    on(); sc.addEventListener("scroll", on, { passive: true }); return () => sc.removeEventListener("scroll", on); }, []);
  const onPick = (e) => { const fs = [...(e.target.files || [])]; e.target.value = ""; if (!fs.length) return; setTab("Suggested"); setQ(""); setFinding(false);
    setUps((u) => [...fs.map((file, i) => ({ k: `up-${Date.now()}-${i}`, up: true, url: URL.createObjectURL(file), t: file.name, kind: kindOfFile(file), sub: "uploaded", by: me, when: "Just now" })).reverse(), ...u]);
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
          <motion.div key={tab + (M.needle ? ":q" : "")} className="mwk-body" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}>
            {!M.now.length && !M.done.length && <motion.p className="mwk-none" {...RISE(0)}>Nothing here matches “{q.trim()}”.</motion.p>}
            {needs.length > 0 && <section className="mhm-sec mwk-sec">
              <header className="mwk-h"><h3>Needs you</h3><em>{needs.length}</em></header>
              <ul className="mwk-list"><AnimatePresence>{needs.map((c) => <ProgRow key={c.k} c={c} i={n++} me={me} open={openP === c.k} onOpen={() => setOpenP((o) => (o === c.k ? null : c.k))} />)}</AnimatePresence></ul>
            </section>}
            {moving.length > 0 && <section className="mhm-sec mwk-sec">
              <header className="mwk-h"><h3>In progress</h3></header>
              <ul className="mwk-list"><AnimatePresence>
                {shown.map((c) => <ProgRow key={c.k} c={c} i={n++} me={me} open={openP === c.k} onOpen={() => setOpenP((o) => (o === c.k ? null : c.k))} />)}
                {!M.needle && moving.length > TOP && <More key="more" i={n++} items={deckOf(moving.slice(TOP))} n={moving.length - TOP} open={allP} onClick={() => setAllP((v) => !v)} />}
              </AnimatePresence></ul>
            </section>}
            {M.done.length > 0 && <section className="mhm-sec mwk-sec">
              <header className="mwk-h"><h3>{tab === "Suggested" ? "Suggested" : tab}</h3></header>
              <ul className="mwk-list"><AnimatePresence>{M.done.map((f) => <DoneRow key={f.k} f={f} i={n++} me={me} />)}</AnimatePresence></ul>
            </section>}
          </motion.div>
        </AnimatePresence>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top mwk-top">
        {/* both layers stay put, one over the other: the search field is always there, so the tap on the glass focuses it at once
            (iOS only brings the keyboard up for a focus made inside the tap) and the bar hands over to it in one move */}
        <motion.div className="mwk-bar" initial={false} animate={finding ? { opacity: 0, y: -4 } : { opacity: 1, y: 0 }} transition={{ duration: finding ? 0.14 : 0.26, ease: EASE }} style={{ pointerEvents: finding ? "none" : "auto" }} aria-hidden={finding}>
          <MenuBtn onClick={onMenu} />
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
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{look && <motion.div key="look" className="mwk-look" onClick={() => setLook(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        <motion.img src={look.url} alt={look.t} initial={{ scale: 0.96 }} animate={{ scale: 1 }} exit={{ scale: 0.98 }} transition={{ duration: 0.35, ease: EASE_M }} /><span>{look.t}</span></motion.div>}</AnimatePresence>
    </div>);
}
