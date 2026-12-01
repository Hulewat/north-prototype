// North Mobile: North built for a phone, not the desktop squeezed onto one.
// On a phone, North is for deciding and steering between meetings: does anything need me, is anything off, and can I tell an
// agent something. So there are three places (North, Work, Agents) and the chat. The title at the top is the way between
// them (tap it: the places, as Claude's title opens its picker); the ask bar is pinned to the bottom (the way Claude's app does it) and opens the chat; anything you tap opens as a
// sheet from the bottom, so you never lose where you were. The avatar opens the drawer: Company Health, and your conversations.
// On a desktop it shows inside a phone (#phone), so it can be judged the way it'll be held.
//
// The type scale (one per screen, nothing in between): large title 30/36, section 17/22, row 16/22, body 15/21, meta 13/18.
// Grey is for the one line that says when or who, never for the thing itself.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GOAL_TILES, GOAL_IDS, DotSphere, LetterLight } from "./goals.jsx";
import { TEAMS, Face } from "./agents-team.jsx";
import { TEAM_ART } from "./team-art.js";
import { AGENTS } from "./agents.jsx";
import { PHOTOS } from "./photos.js";
import { ARR } from "./arr-data.js";
import { NorthLogo } from "./marks.jsx";
import { ScoreRing, TALK, LANES, status, SC } from "./health.jsx";
import { useRoutines, RoutineMark } from "./routines.jsx";

const NA = () => (typeof window !== "undefined" && window.__northAgents) || {};
const EASE = [0.22, 1, 0.36, 1];
const SHEET = { type: "spring", visualDuration: 0.42, bounce: 0.06 };
const NAVY = "#093555", CORAL = "#e3624a";
const PEOPLE_N = { caleb: "Caleb", heather: "Heather", jordan: "Jordan", sam: "Sam", lisa: "Lisa", paul: "Paul", dustin: "Dustin" };
const leadOf = (ag) => (TEAMS.find((t) => t.k === ag) ? ag : null);

// ------------------------------------------------------------------ small parts
// a person: their photo if we have one, else their initial on the North tint
const PFace = ({ id, size = 32 }) => PHOTOS[id] ? <img className="mx-pf" src={PHOTOS[id]} alt="" style={{ width: size, height: size }} />
  : <span className="mx-pf is-i" style={{ width: size, height: size, fontSize: size * 0.4 }}>{(PEOPLE_N[id] || id || "?")[0].toUpperCase()}</span>;
// an agent: the lead's face from their team photo
const AFace = ({ ag, size = 32 }) => leadOf(ag) ? <span className="mx-af" style={{ width: size, height: size }}><Face lk={ag} k="lead" size={size} /></span>
  : <span className="mx-pf is-i" style={{ width: size, height: size, fontSize: size * 0.4 }}>{((AGENTS[ag] || {}).n || "N")[0]}</span>;
const Chevron = ({ d = "r", size = 14 }) => <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d={d === "r" ? "M6 3.5 10.5 8 6 12.5" : d === "d" ? "M3.5 6 8 10.5 12.5 6" : "M10 3.5 5.5 8 10 12.5"} /></svg>;
const Ticks = ({ f, color }) => <span className="mx-ticks" style={{ "--f": Math.max(0, Math.min(1, f)), "--c": color }} aria-hidden="true" />;
const Section = ({ title, aside, children }) => <section className="mx-sec"><header className="mx-sec-h"><h2>{title}</h2>{aside && <span>{aside}</span>}</header>{children}</section>;

// one ticking clock for anything that moves (running jobs)
function useTick(ms = 1500) { const [, f] = useState(0); useEffect(() => { const t = setInterval(() => f((v) => v + 1), ms); return () => clearInterval(t); }, [ms]); }

// ------------------------------------------------------------------ data
// what needs her: every open decision across her goals, the recommended option first
function needsList() {
  return GOAL_IDS.flatMap((id) => (GOAL_TILES[id].moves || []).filter((m) => m.opts && m.opts.length).map((m) => ({ ...m, goal: GOAL_TILES[id].label })));
}
function jobsOf(f = () => true) { const A = NA(); return A.jobs ? A.jobs().filter((j) => !j.arch && !j.scale && f(j)) : []; }
const stepLine = (j) => { const A = NA(), d = A.detail ? A.detail(j.id) : null, plan = (d && d.plan) || [];
  const n = j.stepN || plan.length || 1, k = j.stepK || ((d && d.k) || 0) + 1; return `Step ${Math.min(k, n)} of ${n}`; };
const jobMeta = (j) => { const who = (AGENTS[j.ag] || {}).n || "North";
  return j.st === "done" ? `${who} · ready ${j.at ? `at ${j.at}` : "today"}` : j.st === "run" ? `${who} · ${stepLine(j)}` : j.st === "wait" ? `${who} · ${j.wait || "waiting"}` : `${who} · up next`; };

// ------------------------------------------------------------------ the shell
const PLACES = [["north", "North"], ["work", "Work"], ["agents", "Agents"]];
// the places, as the title at the top lists them (the way Claude's title opens its picker)
const PICK = [["north", "North", "What needs you, and your goals"], ["work", "Work", "What's ready and what's moving"], ["agents", "Agents", "Your teams and what they're on"], ["health", "Company Health", "The score and what's off"]];
export function MobileApp({ framed }) {
  const [place, setPlace] = useState("north"), [dir, setDir] = useState(1);
  const [sheet, setSheet] = useState(null); // { kind, ... }
  const [chat, setChat] = useState(null); // { text?, to? } when open
  const [drawer, setDrawer] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [toast, setToast] = useState(null);
  const [pick, setPick] = useState(false);
  const scrollRef = useRef(null);
  const go = (p) => { setPick(false); if (p === place) { scrollRef.current && scrollRef.current.scrollTo({ top: 0, behavior: "smooth" }); return; }
    const a = PLACES.findIndex((x) => x[0] === place), b = PLACES.findIndex((x) => x[0] === p); setDir(b > a || a < 0 ? 1 : -1); setPlace(p); setDrawer(false); setPick(false);
    requestAnimationFrame(() => { if (scrollRef.current) scrollRef.current.scrollTop = 0; setScrolled(false); }); };
  const say = (t) => { setToast(t); clearTimeout(say.t); say.t = setTimeout(() => setToast(null), 2400); };
  const ctx = { open: setSheet, ask: (o) => setChat(o || {}), say, go };
  return (
    <div className={`mx${framed ? " is-framed" : ""}`}>
      {framed && <StatusBar />}
      <header className={`mx-top${scrolled ? " is-scrolled" : ""}`}>
        <button type="button" className="mx-me" aria-label="Menu" onClick={() => setDrawer(true)}><PFace id="beyonce" size={30} /></button>
        <button type="button" className={`mx-place${pick ? " is-open" : ""}`} aria-haspopup="menu" aria-expanded={pick} onClick={() => setPick((v) => !v)}>
          <AnimatePresence mode="popLayout" initial={false}><motion.b key={place} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: EASE }}>{PICK.find((x) => x[0] === place)[1]}</motion.b></AnimatePresence>
          <Chevron d="d" size={12} /></button>
        <button type="button" className="mx-icon" aria-label="New chat" onClick={() => setChat({})}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10.5 3.5H5.5A2 2 0 0 0 3.5 5.5v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5" /><path d="M14.6 2.9a1.5 1.5 0 0 1 2.1 2.1L10.5 11.2l-2.9.8.8-2.9Z" /></svg></button>
      </header>
      <main className="mx-scroll" ref={scrollRef} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.div key={place} className="mx-page" custom={dir} variants={{ in: (d) => ({ opacity: 0, x: 24 * d }), on: { opacity: 1, x: 0 }, out: (d) => ({ opacity: 0, x: -24 * d }) }}
            initial="in" animate="on" exit="out" transition={{ duration: 0.28, ease: EASE }}>
            {place === "north" ? <North ctx={ctx} /> : place === "work" ? <Work ctx={ctx} /> : place === "agents" ? <Agents ctx={ctx} /> : <Health ctx={ctx} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <i className="mx-fade" aria-hidden="true" />
      <button type="button" className="mx-askbar" onClick={() => setChat({})}>
        <NorthLogo size={18} /><span className="mx-ask-t">Ask North, or tell an agent</span>
        <i className="mx-mic" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round"><path d="M3 6.5v3M6 4.5v7M9 3v10M12 5.5v5" /></svg></i>
      </button>
      {framed && <i className="mx-home" aria-hidden="true" />}
      <AnimatePresence>{pick && <>
        <motion.div key="pv" className="mx-pick-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setPick(false)} />
        <motion.ul key="pm" className="mx-pick" role="menu" initial={{ opacity: 0, scale: 0.94, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.28, bounce: 0.1 }}>
          {PICK.map(([k, l, d]) => <li key={k}><button type="button" role="menuitem" className={place === k ? "is-on" : ""} onClick={() => go(k)}>
            <span><b>{l}</b><small>{d}</small></span>{place === k && <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>}</button></li>)}
        </motion.ul></>}</AnimatePresence>
      <AnimatePresence>{sheet && <Sheet key={sheet.kind + (sheet.id || "")} onClose={() => setSheet(null)}>
        {sheet.kind === "need" ? <NeedSheet m={sheet.m} ctx={ctx} onDone={() => setSheet(null)} /> : sheet.kind === "goal" ? <GoalSheet g={sheet.g} ctx={ctx} />
          : sheet.kind === "job" ? <JobSheet id={sheet.id} ctx={ctx} /> : null}
      </Sheet>}</AnimatePresence>
      <AnimatePresence>{chat && <Chat key="chat" seed={chat} onClose={() => setChat(null)} />}</AnimatePresence>
      <AnimatePresence>{drawer && <Drawer key="d" place={place} go={go} onChat={(o) => { setDrawer(false); setChat(o); }} onClose={() => setDrawer(false)} />}</AnimatePresence>
      <AnimatePresence>{toast && <motion.div key={toast} className="mx-toast" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.22, ease: EASE }}>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5" /></svg>{toast}</motion.div>}</AnimatePresence>
    </div>
  );
}
const StatusBar = () => (
  <div className="mx-status" aria-hidden="true"><b>9:41</b><i className="mx-island" />
    <span><svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
      <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><path d="M7.5 2.3c2 0 3.9.8 5.3 2.1l1-1A8.9 8.9 0 0 0 7.5.9 8.9 8.9 0 0 0 1.2 3.4l1 1a7.5 7.5 0 0 1 5.3-2.1Zm0 3a4.6 4.6 0 0 1 3.2 1.3l1-1a6 6 0 0 0-8.4 0l1 1a4.6 4.6 0 0 1 3.2-1.3Zm0 3a1.6 1.6 0 0 1 1.1.5L7.5 10 6.4 8.8a1.6 1.6 0 0 1 1.1-.5Z" /></svg>
      <svg width="26" height="12" viewBox="0 0 26 12" fill="none"><rect x=".5" y=".5" width="22" height="11" rx="3.5" stroke="currentColor" opacity=".4" /><rect x="2" y="2" width="19" height="8" rx="2" fill="currentColor" /><path d="M24 4v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity=".5" /></svg></span>
  </div>
);

// a sheet from the bottom: grab handle, the scrim behind; drag it down or tap outside to close
function Sheet({ onClose, children }) {
  return (<>
    <motion.div className="mx-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} />
    <motion.div className="mx-sheet" role="dialog" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={SHEET}
      drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(e, i) => { if (i.offset.y > 120 || i.velocity.y > 600) onClose(); }}>
      <i className="mx-grab" aria-hidden="true" />
      <button type="button" className="mx-x" aria-label="Close" onClick={onClose}><svg width="12" height="12" viewBox="0 0 12 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg></button>
      <div className="mx-sheet-in" onPointerDownCapture={(e) => e.stopPropagation()}>{children}</div>
    </motion.div>
  </>);
}

// ------------------------------------------------------------------ North
const today = () => new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
function North({ ctx }) {
  const [gone, setGone] = useState(() => new Set()), [more, setMore] = useState(false);
  const all = useMemo(needsList, []), left = all.filter((m) => !gone.has(m.k)), shown = more ? left : left.slice(0, 3);
  const done = (m, how) => { setGone((s) => new Set([...s, m.k])); ctx.say(how); };
  return (<>
    <div className="mx-hero"><small>{today()}</small><h1>{left.length ? `${left.length} ${left.length === 1 ? "thing needs" : "things need"} you` : "You're clear"}</h1></div>
    <ul className="mx-needs">
      <AnimatePresence initial={false}>{shown.map((m) => { const o = m.opts.find((x) => x.rec) || m.opts[0];
        return <motion.li key={m.k} layout exit={{ opacity: 0, height: 0, marginTop: 0, transition: { duration: 0.28, ease: EASE } }} className="mx-need">
          <button type="button" className="mx-need-b" onClick={() => ctx.open({ kind: "need", id: m.k, m })}>
            <PFace id={m.who} size={36} />
            <span className="mx-need-t"><small>{PEOPLE_N[m.who] || m.who}</small><b>{m.t}</b></span><Chevron /></button>
          <span className="mx-need-a"><button type="button" className="mx-btn is-pri" onClick={() => done(m, o.done || `${o.btn}: done`)}>{o.btn}</button>
            <button type="button" className="mx-btn" onClick={() => ctx.open({ kind: "need", id: m.k, m })}>Options</button></span>
        </motion.li>; })}</AnimatePresence>
    </ul>
    {left.length > 3 && <button type="button" className="mx-more" onClick={() => setMore((v) => !v)}>{more ? "See less" : `See ${left.length - 3} more`}</button>}
    <Section title="Q4 goals" aside="Day 28 of 92">
      <ul className="mx-card mx-goals">{GOAL_IDS.map((id) => { const g = GOAL_TILES[id], col = g.pctColor || NAVY;
        return <li key={id}><button type="button" onClick={() => ctx.open({ kind: "goal", id, g })}>
          <span className="mx-g-h"><b>{g.label}</b><em style={{ color: col }}>{g.pct}</em></span>
          <span className="mx-g-v">{g.value}</span><Ticks f={g.f} color={col} /></button></li>; })}</ul>
    </Section>
    <Section title="ARR"><ArrCard /></Section>
  </>);
}

// ARR, drawn for the phone: the months as bars, this one lighter (it's still filling), the two to come as dashed outlines, the
// plan as a dotted line. Tap a month and the number above says what it was
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function ArrCard() {
  const box = useRef(null), [w, setW] = useState(326), [sel, setSel] = useState(null);
  useLayoutEffect(() => { const el = box.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth)); ro.observe(el); setW(el.clientWidth); return () => ro.disconnect(); }, []);
  const H = 168, top = 10, base = H - 22, lo = 20, hi = 41, Y = (v) => base - ((v - lo) / (hi - lo)) * (base - top), plan = 40.03;
  const pitch = w / 12, bw = Math.min(16, pitch * 0.56);
  const i = sel ?? 9, v = ARR[i];
  return (
    <div className="mx-card mx-arr">
      <div className="mx-arr-h"><small>{sel == null ? "Ending ARR · October so far" : `${MO[i]} · ${i < 9 ? "ending ARR" : i === 9 ? "so far" : "plan"}`}</small>
        <b>${v.toFixed(2)}M</b><span>{sel == null || i === 9 ? <>89% of the ${plan.toFixed(2)}M plan</> : i > 9 ? "What the plan needs" : `${v >= ARR[Math.max(0, i - 1)] ? "+" : "−"}$${Math.abs(v - ARR[Math.max(0, i - 1)]).toFixed(2)}M on ${MO[Math.max(0, i - 1)]}`}</span></div>
      <div ref={box} className="mx-arr-plot">
        <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label="Ending ARR by month against the $40.03M plan">
          <line x1="0" x2={w} y1={Y(plan)} y2={Y(plan)} stroke={CORAL} strokeWidth="1.2" strokeDasharray="0.1 3.2" strokeLinecap="round" />
          <text x={w} y={Y(plan) - 6} textAnchor="end" fontSize="11" fontWeight="600" fill={CORAL}>Plan $40.03M</text>
          {ARR.map((a, k) => { const x = pitch * k + (pitch - bw) / 2, y = Y(a), on = sel === k;
            return <g key={k} onClick={() => setSel(sel === k ? null : k)} style={{ cursor: "pointer" }}>
              <rect x={pitch * k} y={0} width={pitch} height={H} fill="transparent" />
              {k < 10 ? <motion.rect x={x} width={bw} rx="3" fill={k === 9 ? "#7f9bb2" : NAVY} initial={{ y: base, height: 0 }} animate={{ y, height: base - y, opacity: sel != null && !on ? 0.35 : 1 }} transition={{ duration: 0.6, ease: EASE, delay: k * 0.03 }} />
                : <rect x={x + 0.5} y={y + 0.5} width={bw - 1} height={base - y - 0.5} rx="3" fill="none" stroke={NAVY} strokeWidth="1" strokeDasharray="1 2.4" opacity={sel != null && !on ? 0.35 : 0.8} />}
              <text x={pitch * k + pitch / 2} y={H - 4} textAnchor="middle" fontSize="11" fontWeight={on || (sel == null && k === 9) ? 600 : 400} fill={on || (sel == null && k === 9) ? NAVY : "#8a8f96"}>{MO[k][0]}</text>
            </g>; })}
        </svg>
      </div>
    </div>);
}

// a decision, opened: who's asking and why, the facts, the options (the recommended one first), and the call at the bottom
function NeedSheet({ m, ctx, onDone }) {
  const [pick, setPick] = useState(() => (m.opts.find((o) => o.rec) || m.opts[0]).k), o = m.opts.find((x) => x.k === pick);
  return (<div className="mx-sh">
    <div className="mx-sh-who"><PFace id={m.who} size={28} /><span>{PEOPLE_N[m.who] || m.who} · {m.goal}</span></div>
    <h3>{m.t}</h3>
    {m.sit && <p className="mx-sh-p">{m.sit.split(/(?<=\.)\s+/).slice(0, 2).join(" ")}</p>}
    {m.facts && <ul className="mx-card mx-facts">{m.facts.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}</ul>}
    <h4 className="mx-sh-k">Options</h4>
    <ul className="mx-opts">{m.opts.map((x) => <li key={x.k}><button type="button" className={`mx-opt${pick === x.k ? " is-on" : ""}`} onClick={() => setPick(x.k)}>
      <i className="mx-radio" aria-hidden="true" /><span><b>{x.l}</b>{x.rec && <em>Recommended</em>}<small>{x.d}</small></span></button></li>)}</ul>
    <div className="mx-sh-foot"><button type="button" className="mx-btn is-pri is-wide" onClick={() => { onDone(); ctx.say(o.done || `${o.btn}: done`); }}>{o.btn}</button>
      <button type="button" className="mx-btn is-ghost is-wide" onClick={() => { onDone(); ctx.ask({ text: `About "${m.t}": ` }); }}>Ask North about it</button></div>
  </div>);
}
function GoalSheet({ g, ctx }) {
  const col = g.pctColor || NAVY;
  return (<div className="mx-sh">
    <div className="mx-sh-who"><span>Q4 goal · {g.owner}</span></div>
    <h3>{g.label}</h3>
    <div className="mx-g-big"><b>{g.value}</b><em style={{ color: col }}>{g.pct}</em></div>
    <Ticks f={g.f} color={col} />
    <p className="mx-sh-p">{g.desc || g.foot}</p>
    {g.ok && <p className="mx-sh-p">{g.ok}</p>}
    <div className="mx-sh-foot"><button type="button" className="mx-btn is-ghost is-wide" onClick={() => ctx.ask({ text: `How is "${g.label}" going?` })}>Ask North about it</button></div>
  </div>);
}

// ------------------------------------------------------------------ Work
const WGROUPS = [["ready", "Ready", (j) => j.st === "done"], ["run", "In progress", (j) => j.st === "run"], ["next", "Up next", (j) => j.st === "queue" || j.st === "wait"]];
function Work({ ctx }) {
  useTick(1500);
  const [g, setG] = useState("ready"), all = jobsOf((j) => j.st !== "need"), G = WGROUPS.find((x) => x[0] === g), list = all.filter(G[2]);
  return (<>
    <div className="mx-gap" />
    <div className="mx-chips" role="tablist">{WGROUPS.map(([k, l, f]) => <button key={k} type="button" role="tab" aria-selected={g === k} className={g === k ? "is-on" : ""} onClick={() => setG(k)}>{l}<em>{all.filter(f).length}</em></button>)}</div>
    <AnimatePresence mode="wait" initial={false}><motion.ul key={g} className="mx-card mx-list" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
      {list.length ? list.map((j) => <JobRow key={j.id} j={j} onOpen={() => ctx.open({ kind: "job", id: j.id })} />) : <li className="mx-empty">Nothing here right now.</li>}
    </motion.ul></AnimatePresence>
  </>);
}
function JobRow({ j, onOpen }) {
  return <li><button type="button" className="mx-row" onClick={onOpen}>
    <span className="mx-row-i">{j.st === "run" ? <DotSphere seed={`job-${j.id}`} run stage={1} size={20} /> : <AFace ag={j.ag} size={32} />}</span>
    <span className="mx-row-t"><b>{j.t}</b><small>{jobMeta(j)}</small>{j.st === "run" && <i className="mx-prog"><i style={{ width: `${Math.round((j.prog || 0) * 100)}%` }} /></i>}</span>
    <Chevron /></button></li>;
}
// a job, opened: its chart, its steps, and the conversation about it with whoever's doing it
const TALKS = {};
function JobSheet({ id, ctx }) {
  useTick(1200);
  const A = NA(), j = jobsOf((x) => x.id === id)[0]; const who = j ? (AGENTS[j.ag] || {}).n || "North" : "North";
  const [msgs, setMsgs] = useState(() => TALKS[id] || []), [txt, setTxt] = useState(""), [busy, setBusy] = useState(false);
  if (!j) return null;
  const steps = A.steps ? A.steps(id) : [], d = A.detail ? A.detail(id) : null;
  const put = (m) => setMsgs((M) => (TALKS[id] = [...M, m]));
  const send = async () => { const t = txt.trim(); if (!t || busy) return; setTxt(""); put({ me: true, t }); setBusy(true); let r = null;
    try { r = A.isAsk && A.isAsk(t) ? await A.ask(id, t) : j.st === "done" ? (A.rework && A.rework(id, t), `Got it. I'll rework it with that and bring v${(j.v || 1) + 1} back.`) : await A.steer(id, t); } catch (e) {}
    put({ t: r || "Got it. I'll work that in before I go on." }); setBusy(false); };
  return (<div className="mx-sh">
    <div className="mx-sh-who"><AFace ag={j.ag} size={28} /><span>{jobMeta(j)}</span></div>
    <h3>{j.t}</h3>
    {d && d.what && <p className="mx-sh-p">{d.what}</p>}
    {A.Viz && <div className="mx-card mx-viz"><A.Viz id={id} /></div>}
    {steps.length > 0 && <><h4 className="mx-sh-k">Steps</h4><ol className="mx-steps">{steps.map((s, i) => <li key={i} className={`is-${s.st}`}><i />
      <span><span>{s.st === "now" ? <LetterLight text={s.l} /> : s.l}</span>{s.sub && <small>{s.sub}</small>}</span></li>)}</ol></>}
    <h4 className="mx-sh-k">Talk to {who}</h4>
    <div className="mx-talk">{msgs.length === 0 && <p className="mx-talk-0">Ask how it's going, or tell {who} what to change.</p>}
      {msgs.map((m, i) => <motion.div key={i} className={`mx-msg${m.me ? " is-me" : ""}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>{m.t}</motion.div>)}
      {busy && <div className="mx-msg"><LetterLight text="Thinking it over" /></div>}</div>
    <form className="mx-compose is-inline" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder={`Message ${who}`} />
      <button type="submit" className="mx-send" disabled={!txt.trim()} aria-label="Send"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg></button>
    </form>
  </div>);
}

// ------------------------------------------------------------------ Agents
const ABOUT = { riley: "Finds, works and closes new revenue.", calvin: "Gets customers live and keeps them.", marco: "Fills the top of the funnel.", penny: "Keeps the books and the plan.",
  dean: "What every agent knows.", orin: "Runs go-to-market work end to end.", fia: "Behind every customer." };
function Agents({ ctx }) {
  useTick(1500);
  const [k, setK] = useState("riley"), team = TEAMS.find((t) => t.k === k);
  const jobs = jobsOf((j) => j.ag === k && j.st !== "need").sort((a, b) => (a.st === "run" ? -1 : 0) - (b.st === "run" ? -1 : 0));
  const rts = useRoutines().filter((r) => r.stage !== "no" && (r.lead || r.agent) === k);
  return (<>
    <div className="mx-gap" />
    <div className="mx-teams">{TEAMS.map((t) => <button key={t.k} type="button" className={`mx-team${t.k === k ? " is-on" : ""}`} onClick={() => setK(t.k)}>
      <img src={TEAM_ART[t.k]} alt="" /><b>{t.n}</b><small>{t.role}</small></button>)}</div>
    <AnimatePresence mode="wait" initial={false}><motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}>
      <div className="mx-lead"><AFace ag={k} size={44} /><span className="mx-lead-t"><b>{team.n}</b><small>Leads {team.role}</small></span>
        <button type="button" className="mx-btn" onClick={() => ctx.ask({ text: `@${team.n} `, to: k })}>Message</button></div>
      <p className="mx-about">{ABOUT[k]}</p>
      <Section title="Tasks" aside={jobs.filter((j) => j.st === "run").length ? `${jobs.filter((j) => j.st === "run").length} running` : null}>
        <ul className="mx-card mx-list">{jobs.length ? jobs.map((j) => <JobRow key={j.id} j={j} onOpen={() => ctx.open({ kind: "job", id: j.id })} />) : <li className="mx-empty">Nothing running. Message {team.n} to start something.</li>}</ul>
      </Section>
      {rts.length > 0 && <Section title="Routines"><ul className="mx-card mx-list">{rts.map((r) => <li key={r.id}><div className="mx-row is-static"><span className="mx-row-i"><RoutineMark /></span>
        <span className="mx-row-t"><b>{r.t}</b><small>{r.when}</small></span></div></li>)}</ul></Section>}
      <Section title="Team"><ul className="mx-card mx-list">{team.subs.map((f) => <li key={f.n}><button type="button" className="mx-row" onClick={() => ctx.ask({ text: `@${team.n} ${f.n}, `, to: k })}>
        <span className="mx-row-i"><span className="mx-af" style={{ width: 32, height: 32 }}><Face lk={f.lk || k} k={f.k} size={32} /></span></span>
        <span className="mx-row-t"><b>{f.n}</b><small>{f.d}</small></span><Chevron /></button></li>)}</ul></Section>
    </motion.div></AnimatePresence>
  </>);
}

// ------------------------------------------------------------------ Company Health (from the drawer)
function Health({ ctx }) {
  return (<>
    <div className="mx-hero is-c"><ScoreRing score={96} size={160} /></div>
    <Section title="What to pay attention to"><ul className="mx-card mx-list">{TALK.map((t) => { const [, , , tiles] = LANES[t.r], [n, , p] = tiles[t.c];
      return <li key={`${t.r}-${t.c}`}><button type="button" className="mx-row" onClick={() => ctx.ask({ text: `Why is ${n} ${t.gap}?` })}>
        <span className="mx-row-t"><b>{n}</b><small style={{ color: SC[status(p)] }}>{t.gap}</small></span><Chevron /></button></li>; })}</ul></Section>
  </>);
}

// ------------------------------------------------------------------ the drawer
function Drawer({ place, go, onChat, onClose }) {
  return (<>
    <motion.div className="mx-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} />
    <motion.aside className="mx-drawer" initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={SHEET}
      drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.5, right: 0 }} onDragEnd={(e, i) => { if (i.offset.x < -80) onClose(); }}>
      <div className="mx-dr-me"><PFace id="beyonce" size={40} /><span><b>Beyonce</b><small>Leadership · Fello</small></span></div>
      <button type="button" className="mx-dr-new" onClick={() => onChat({})}><NorthLogo size={16} />New chat</button>
      <ul className="mx-dr-l">{[...PLACES, ["health", "Company Health"]].map(([k, l]) => <li key={k}><button type="button" className={place === k ? "is-on" : ""} onClick={() => go(k)}>{l}</button></li>)}</ul>
      <h6>Recents</h6>
      <ul className="mx-dr-l is-c">{CHATS.list.slice(-8).reverse().map((c) => <li key={c.id}><button type="button" onClick={() => onChat({ id: c.id })}>{c.title}</button></li>)}
        {CHATS.list.length === 0 && ["Outbound behind pace", "Q4 hiring plan", "NRR dip in SMB"].map((t) => <li key={t}><button type="button" onClick={() => onChat({ text: t })}>{t}</button></li>)}</ul>
    </motion.aside>
  </>);
}

// ------------------------------------------------------------------ the chat
// full screen, like Claude's: what you said on the right, North's answer as plain text on the left, the field at the bottom.
// North answers from what the prototype holds (the decisions, the goals, the jobs); with the sample capability it phrases it
const CHATS = { list: [] };
const SUGGEST = ["Why is Outbound behind?", "What did Riley finish today?", "Where does ARR land this year?"];
function context() {
  const needs = needsList().map((m) => `- ${m.t} (${PEOPLE_N[m.who] || m.who}). ${m.stake || ""}`).join("\n");
  const goals = GOAL_IDS.map((id) => { const g = GOAL_TILES[id]; return `- ${g.label}: ${g.value}, ${g.pct}. ${g.foot}`; }).join("\n");
  const jobs = jobsOf((j) => j.st === "run" || j.st === "done").slice(0, 10).map((j) => `- ${(AGENTS[j.ag] || {}).n}: ${j.t} (${j.st === "done" ? "done" : stepLine(j)})`).join("\n");
  return `Decisions waiting on Beyonce:\n${needs}\n\nQ4 goals:\n${goals}\n\nAgent work:\n${jobs}\n\nEnding ARR: October so far $${ARR[9].toFixed(2)}M against a $40.03M plan.`;
}
function fallback(q) {
  const s = q.toLowerCase(), m = needsList().find((x) => x.t.toLowerCase().split(/\W+/).some((w) => w.length > 5 && s.includes(w)));
  if (m) return `${m.t}. ${(m.sit || "").split(/(?<=\.)\s+/).slice(0, 2).join(" ")}`;
  const j = jobsOf().find((x) => (AGENTS[x.ag] || {}).n && s.includes(AGENTS[x.ag].n.toLowerCase()));
  if (j) return `${AGENTS[j.ag].n} is on "${j.t}" (${j.st === "done" ? "done" : stepLine(j)}).`;
  if (/arr|revenue|land/.test(s)) return `October is at $${ARR[9].toFixed(2)}M so far. At this rate the year lands at $38.94M, $1.09M short of the $40.03M plan. Outbound is most of the gap.`;
  return "Here's where things stand: three decisions are waiting on you, and Outbound is the biggest gap this month. Ask about any of them.";
}
function Chat({ seed, onClose }) {
  const existing = seed.id && CHATS.list.find((c) => c.id === seed.id);
  const [c] = useState(() => existing || { id: Date.now().toString(36), title: null, msgs: [] });
  const [msgs, setMsgs] = useState(c.msgs), [txt, setTxt] = useState(seed.text && !existing ? seed.text : ""), [busy, setBusy] = useState(false);
  const list = useRef(null), field = useRef(null);
  useEffect(() => { const t = setTimeout(() => field.current && field.current.focus(), 380); return () => clearTimeout(t); }, []);
  useEffect(() => { const el = list.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [msgs, busy]);
  const put = (m) => setMsgs((M) => { const n = [...M, m]; c.msgs = n; if (!c.title && m.me) { c.title = m.t.slice(0, 40); CHATS.list = [...CHATS.list.filter((x) => x.id !== c.id), c]; } return n; });
  const send = async (q0) => { const q = (q0 ?? txt).trim(); if (!q || busy) return; setTxt(""); put({ me: true, t: q }); setBusy(true);
    let a = null; const sm = NA().sm;
    if (sm) try { const r = await sm.json([`You are North, the AI chief of staff at Fello, answering Beyonce (leadership) on her phone. Be brief: two short sentences, plain words, no lists.`,
      `Use only these facts; never invent numbers or names:\n${context()}`, `Her message: "${q}"`, `Reply with JSON only: {"text": "<answer>"}`].join("\n\n"), { modelTier: "quick", cache: false }); if (r && r.text) a = r.text; } catch (e) {}
    await new Promise((r) => setTimeout(r, a ? 0 : 700));
    put({ t: a || fallback(q) }); setBusy(false); };
  return (
    <motion.div className="mx-chat" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={SHEET}>
      <header className="mx-chat-h"><button type="button" className="mx-icon" aria-label="Close" onClick={onClose}><Chevron d="d" size={18} /></button>
        <b>{c.title || "North"}</b><span className="mx-icon" /></header>
      <div className="mx-chat-l" ref={list}>
        {msgs.length === 0 && <div className="mx-chat-0"><NorthLogo size={34} live /><h3>What do you want to work on?</h3>
          <ul>{SUGGEST.map((s) => <li key={s}><button type="button" onClick={() => send(s)}>{s}</button></li>)}</ul></div>}
        {msgs.map((m, i) => <motion.div key={i} className={`mx-cm${m.me ? " is-me" : ""}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: EASE }}>
          {!m.me && <NorthLogo size={16} />}<p>{m.t}</p></motion.div>)}
        {busy && <div className="mx-cm"><NorthLogo size={16} live /><p><LetterLight text="Thinking" /></p></div>}
      </div>
      <form className="mx-compose" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input ref={field} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Ask North, or @ an agent" />
        <button type="submit" className="mx-send" disabled={!txt.trim()} aria-label="Send"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg></button>
      </form>
    </motion.div>);
}

// ------------------------------------------------------------------ the stage (desktop: in a phone)
export function PhoneStage() {
  return (<div className="mx-stage"><div className="mx-phone"><MobileApp framed /></div>
    <p className="mx-stage-note">North Mobile · tap through it. <a href="#">Back to desktop</a></p></div>);
}
