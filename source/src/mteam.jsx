// North Mobile · a team's page (Sales, Marketing, Onboarding, Customer Value, RevOps, Product & Eng). Desktop's team page
// (dept.jsx Department, teams.jsx) built for the phone, never squeezed: the same bones in the same order (the team and its people,
// North's read, its numbers, its Q4 goals, the one thing that team lives by, Files, Tools) and the same data, drawn with the
// phone's own parts: the Dashboard's tiles and goals (they open the way they do there), the chat's tick rows, plain rows on
// hairlines, five then "See all N", a file as its picture. Every row opens what it is (its breakdown, its file, its practice) the
// way the phone opens everything; the bar at the foot asks North (DESIGN-RULES "Team pages", "Phone", "What a screen shows").
import { Dots } from "./longtext.jsx";
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MenuBtn } from "./mchat.jsx";
import { NorthAsk, MKeys, MGoals, Detail, openFrom } from "./mhome.jsx";
import { DEPTS, fileWho, OWN_FILES, teamPeople } from "./dept.jsx";
import { LANES } from "./health.jsx";
import { pinTile, TEAM_GOALS } from "./App.jsx";
import { READ, TOOLS, CH_TITLE, ST_TITLE, FULL_LOAD, FULL_TOP, FULL_SAY, roomSaid, QUOTA, fixName, ax$, PSTAGES, stageView, REPS, repView, SPECS, specView, STEPS, onbView, CH, channelView, tickAllView, MILES, SHIP, SYSTEMS,
  REQUESTS, ISSUES, healthView, riskView, renCols, RWEEKS, KINDS_REN, renewalView, weekCols, WCH, demoWeekView, CHANGES, SELLERS, BUYERS,
  showPlay, rowsView, dealRows, TeamBars, Q_TODAY } from "./teams.jsx";
import { FILES, showFile, showView, Preview, SlideThumb } from "./files.jsx";
import { STAGES } from "./deals.js";
import { AGENTS, AgentMark } from "./agents.jsx";
import { PHOTOS } from "./photos.js";
import { PEOPLE } from "./team-talk.js";
import { NorthLogo } from "./marks.jsx";
import { useGoalStore } from "./goals.jsx";
import { C, figFor } from "./lib.js";
import { MotionCtx } from "./visuals.jsx";
import { MCTX } from "./mmotion.js";
import { useHierarchy } from "./hz.js";
import { LetterField } from "./grow.jsx";

const NAVY = C.navy, EASE = [0.22, 1, 0.36, 1], SHOW = 5;
export const TEAMS_M = ["Sales", "Marketing", "Onboarding", "Customer Value", "RevOps", "Product & Eng"];
const nm = (k) => (AGENTS[k] ? AGENTS[k].n : PEOPLE[k] ? PEOPLE[k].n : k === "sam" ? "Sam" : k ? k[0].toUpperCase() + k.slice(1) : "");
const ini = (n) => (/^[A-Z]{2,3}$/.test(n) ? n : n.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()); // a name that is already initials (PD) stays whole
// a face: the person's photo, an agent's mark, or their initials on the well (sample people have no photo)
export function Face({ k, n, size = 32, fs = 0.36 }) {
  if (AGENTS[k]) return <AgentMark id={k} size={size} />;
  if (PHOTOS[k]) return <span className="mtm-ph" style={{ width: size, height: size, backgroundImage: `url(${PHOTOS[k]})` }} />;
  return <span className="mtm-ini" style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * fs)) }}>{ini(n || nm(k) || "?")}</span>;
}
const IN = (i) => ({ initial: { opacity: 0, y: 10 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-20px" }, transition: { duration: 0.4, ease: EASE, delay: Math.min(i, 4) * 0.04 } });
// a section: its heading (the count in it, styled as the heading), the one line that says what it's about, then its part
export const Sec = ({ title, sub, children, i = 0 }) => <motion.section className="mhm-sec mtm-sec" {...IN(i)}><header className="mhm-h"><h3>{title}</h3>{sub && <p>{sub}</p>}</header>{children}</motion.section>;
const More = ({ n, onClick }) => <button type="button" className="mwk-more mtm-more" onClick={onClick}>See all {n}</button>;
const at = (e) => e.currentTarget;

// ---- the team: its name, and its people on the same line at the right. Three faces; a tap drops everyone on the team down out of
// them (Work's + menu), names only, and picking one starts a message to them
function Faces({ dept, onDraft }) {
  const { everyone, front } = teamPeople(dept); // desktop's own (dept.jsx): the same three, in the same order
  const [open, setOpen] = useState(false);
  if (!everyone.length) return null;
  return (<span className="mtm-fw">
    <button type="button" className={`mtm-faces${open ? " is-on" : ""}`} aria-label={`${everyone.length} on ${dept}`} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      {front.map((p, i) => <span key={p.k} style={{ zIndex: 3 - i }}><Face k={p.k} n={p.n} size={28} fs={0.32} /></span>)}</button>
    <AnimatePresence>{open && <>
      <motion.i key="v" className="mwk-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={() => setOpen(false)} />
      <motion.div key="m" className="mwk-make mtm-who" role="menu" initial={{ opacity: 0, scale: 0.94, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}>
        {everyone.map((p, i) => <motion.button key={p.k} type="button" role="menuitem" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: EASE, delay: 0.04 + Math.min(i, 8) * 0.025 }}
          onClick={() => { setOpen(false); onDraft(`@${p.n.split(" ")[0]} `); }}>{p.n}</motion.button>)}
      </motion.div></>}</AnimatePresence>
  </span>);
}

// ---- the chat's tick rows: a row each, its count as lit ticks, its figure at the right; a row opens its breakdown. Five, then all
function Ticks({ title, sub, rows, viewOf, col = C.purple, fig, fmt, i }) {
  const max = Math.max(...rows.map((r) => r.n)), shown = rows.slice(0, SHOW);
  return (
    <Sec title={title} sub={sub} i={i}>
      <div className="nmc-rows mtm-ticks">{shown.map((r, ri) => { const n = Math.max(1, Math.round((r.n / max) * 10)), c = typeof col === "function" ? col(r, ri) : col;
        return <button type="button" key={r.l} className="nmc-row" onClick={(e) => viewOf && showView(viewOf(rows.indexOf(r)), at(e))}>
          <span>{r.l}</span>
          <i className="nmc-mini">{Array.from({ length: 10 }, (_, j) => <i key={j} className={j < n ? "grain" : ""} style={j < n ? { background: c, borderColor: "transparent" } : null} />)}</i>
          <b style={{ color: figFor(c) }}>{fig ? fig(r) : r.fig ?? r.n}</b></button>; })}</div>
      {rows.length > SHOW && <More n={rows.length} onClick={(e) => showView(tickAllView(title, rows.map((r) => ({ ...r, fig: fig ? fig(r) : r.fig })), viewOf, typeof col === "function" ? C.purple : col, fmt), at(e))} />}
    </Sec>);
}

// ---- rows on hairlines: who (a face), what it is, the one line that says where it stands; what's waiting on someone in coral at
// the right. A row opens what it's about: its page, its file, or a message to whoever has it
function Rows({ title, sub, rows, onDraft, all, i }) {
  const go = (r, e) => (r.view ? showView(r.view, at(e)) : r.k ? showFile(r.k, at(e), { page: true }) : onDraft(r.ask || `About ${r.t}: `));
  return (
    <Sec title={title} sub={sub} i={i}>
      <ul className="mtm-rows">{rows.slice(0, SHOW).map((r) => <li key={r.t}><button type="button" className="mtm-r" onClick={(e) => go(r, e)}>
        <Face k={r.who} n={r.whoN} size={32} />
        <span className="mtm-rt"><b><Dots t={r.t} /></b><small><Dots t={r.line} /></small></span>
        {r.st && <em className={r.hot ? "is-hot" : ""}>{r.st}</em>}</button></li>)}</ul>
      {rows.length > SHOW && <More n={rows.length} onClick={(e) => showView(all || rowsView(title.split(" · ")[0], rows), at(e))} />}
    </Sec>);
}

// ---- Company Health's bar chart at the phone's width (desktop's own TeamBars: the same bars, axis, dimming hover and tip); a bar
// opens its week
const Chart = ({ title, sub, cols, hi, ticks, now, keys, onPick, i }) => (
  <Sec title={title} sub={sub} i={i}><div className="mtm-chart"><MotionCtx.Provider value={MCTX}><TeamBars ask={title.split(" · ")[0]} cols={cols} hi={hi} ticks={ticks} now={now} keys={keys} H={190} onPick={onPick} /></MotionCtx.Provider></div></Sec>);
// desktop's bars lying down: on a phone a column is too narrow for its name (three of five stages lost theirs, and half of thirteen people), so each one
// is a row, every name said. Where there's a number each of them has (a quota, a full load), it's one dotted line down all of them
function Rowed({ title, sub, rows, name = (r) => r.s || r.l, fig, col = C.purple, tgt, tLabel, top, viewOf, n = 68, i }) {
  const hi = Math.max(top || 0, tgt || 0, ...rows.map((r) => r.n)) * (tgt && !top ? 1.02 : 1);
  return (
    <Sec title={title} sub={sub} i={i}>
      <div className={`mtm-ppl${tgt ? " is-tgt" : ""}`} style={{ "--n": `${n}px`, "--at": tgt ? tgt / hi : 0 }}>{tgt && <><p aria-hidden="true"><span>{tLabel}</span></p><i className="mtm-line" aria-hidden="true" /></>}
        {rows.map((r, k) => <button type="button" key={r.l} onClick={(e) => showView(viewOf(k), at(e))}><span>{name(r)}</span>
          <i><motion.i className="grain" style={{ backgroundColor: col, width: `${(r.n / hi) * 100}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, ease: EASE, delay: Math.min(k, 12) * 0.03 }} /></i><b>{fig(r)}</b></button>)}</div>
    </Sec>);
}
const first = (r) => r.l.split(" ")[0];
// RevOps' data to fix: what it is, and Fix, which has North write the note that gets it fixed; the row opens its records
const Fixes = ({ title, sub, onAsk, i }) => (
  <Sec title={title} sub={sub} i={i}><ul className="mtm-rows">{ISSUES.map((x, k) => <li key={x.l} className="mtm-fix"><button type="button" className="mtm-r is-plain" onClick={(e) => showView(healthView(k), at(e))}><span className="mtm-rt"><b>{fixName(x)}</b></span></button>
    <button type="button" className="rt-b is-out" aria-label={`Fix ${fixName(x)}`} onClick={() => onAsk({ text: x.m[4], about: x.l, reply: x.m[1] })}>Fix</button></li>)}</ul></Sec>);

// ---- Sales: the deck everyone sells from. Its cover (it opens to the deck), what changed (each opens at its slide), who's on v14,
// and the one move in the card's foot: tell the team, shown before it goes
function Deck({ i }) {
  const [told, setTold] = useState(false), [draft, setDraft] = useState(null);
  const msg = "The demo deck is on v14. Two changes: slide 4, teams over 40 agents get an annual term, 20% off with Heather’s OK; slide 5, Brightwater is the customer story now. Please sell from v14 from today.";
  const open = (e, n = 0) => showFile("salesdeck", at(e), { page: true, at: n });
  return (
    <Sec title="The deck" sub={`Fello demo deck · v14 · ${told ? "everyone’s been told" : "19 of 26 sellers on it"}`} i={i}>
      <article className="mwk-card mtm-card">
        <div className="mwk-card-s">
          <button type="button" className="mtm-deck" aria-label="Open the Fello demo deck" onClick={(e) => open(e)}><Preview k="salesdeck" /></button>
          <h4>What changed Tuesday</h4>
          <ul className="mtm-rows is-in">{CHANGES.map((c) => <li key={c.i}><button type="button" className="mtm-r is-slide" onClick={(e) => open(e, c.i)}>
            <span className="mtm-th"><SlideThumb k="salesdeck" i={c.i} /></span><span className="mtm-rt"><b>Slide {c.i + 1} · {c.t}</b><small>{c.what}</small></span></button></li>)}</ul>
          <h4>Who it matters to this week</h4>
          <ul className="mtm-rows is-in">{SELLERS.map((s) => <li key={s.k}><div className="mtm-r is-still"><Face k={s.k} size={32} />
            <span className="mtm-rt"><b>{nm(s.k)}</b><small>{s.means}</small></span><em className={!s.seen && !told ? "is-hot" : ""}>{s.seen || (told ? "Told" : "Not seen")}</em></div></li>)}</ul>
          <AnimatePresence initial={false}>{draft != null && <motion.div key="d" className="mtm-send" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.36, ease: EASE }}>
            <div className="mtm-send-in"><p className="mtm-to"><span>To</span><Face k="sam" size={20} /><Face k="caleb" size={20} /><b>Sam and Caleb</b></p>
              <LetterField value={draft} onChange={(e) => setDraft(e.target.value)} rows={5} aria-label="Message to the team" />
              <div className="mtm-btns"><button type="button" className="mtm-go" onClick={() => { setDraft(null); setTold(true); dispatchEvent(new CustomEvent("north:toast", { detail: "Sent to Sam and Caleb" })); }}>Send</button>
                <button type="button" className="mtm-not" onClick={() => setDraft(null)}>Not now</button></div></div></motion.div>}</AnimatePresence>
        </div>
        {!told && draft == null && <button type="button" className="mwk-card-f mwk-go" onClick={() => setDraft(msg)}><span>Tell the team what changed</span>{GO}</button>}
      </article>
    </Sec>);
}
const GO = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;

// ---- Sales: practice. North plays a real buyer from the pipeline, pushing on what's in the way of their deal; it opens the practice
function Practice({ i }) {
  return (
    <Sec title="Practice" sub="Rehearse what’s in the way of each deal. North plays the buyer" i={i}>
      {/* what you're practicing, then the deal it's for, as desktop's cards (Seth, Dec 18: "what is the goal of each rollplay?") */}
      <ul className="mtm-rows">{BUYERS.map((b) => <li key={b.id}><button type="button" className="mtm-r is-plain" onClick={(e) => showPlay(b, at(e))}>
        <span className="mtm-rt"><b>{b.goal}</b><small>{b.n} · ${b.arr}K</small></span>
        {/* what a tap does, as North's outline button (rt-b is-out; a span, the row is the button), not the deal's stage (Seth,
            Dec 18: "what is contract out or proporal"; then "mobile just have button in outline no arrow. keep it simple") */}
        <span className="rt-b is-out mtm-play">Roleplay</span></button></li>)}</ul>
    </Sec>);
}

// ---- each team's own heart (DESIGN-RULES "Team pages"): the section desktop's TeamOwn draws, for the phone
const k$ = (v) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${Math.round(v / 1000)}K`);
function Own({ dept, onDraft, onAsk }) {
  if (dept === "Sales") { const deals = dealRows(), oct = deals.filter((d) => d.oct).reduce((a, d) => a + d.arr, 0);
    return <>
      <Rowed title={ST_TITLE} sub="Sample until HubSpot is connected" rows={PSTAGES.map((x) => ({ ...x, n: x.v }))} fig={(x) => k$(x.v)} col={C.navyFill} viewOf={stageView} n={96} i={0} />
      <Rows title={`Late-stage deals · $${deals.reduce((a, d) => a + d.arr, 0)}K`} sub={`$${oct}K of it closing in October`} rows={deals} onDraft={onDraft} i={1} />
      <Rowed title={`Account executives · ${REPS.length}`} sub="Closed won in October. Sample" rows={REPS} name={first} fig={(x) => `$${x.n}K`} tgt={QUOTA} tLabel={`Quota $${QUOTA}K`} viewOf={repView} i={2} />
      <Deck i={3} /><Practice i={4} /></>; }
  if (dept === "Marketing") { const NOW = weekCols().length - 1;
    return <>
      <Ticks title={CH_TITLE} sub="No channel has its spend entered yet" fmt={ax$} rows={CH.map((c) => ({ ...c, n: c.pipe, fig: k$(c.pipe || 0) }))} col={C.purple} viewOf={channelView} i={0} />
      <Chart title="Demos scheduled by week" sub="Last 11 weeks. The split by channel is sample" cols={weekCols()} hi={60} ticks={[0, 20, 40, 60]} now={NOW} keys={WCH} onPick={(w, e) => showView(demoWeekView(w), e && e.currentTarget)} i={1} />
      <Rows title="Milestones" rows={MILES} onDraft={onDraft} i={2} /></>; }
  if (dept === "Onboarding") return <>
    <Rowed title={`Onboarding now · ${STEPS.reduce((a, s) => a + s.n, 0)} customers`} sub="Most of the 20.9 days to ten handoffs is the last step. Sample counts" rows={STEPS} fig={(x) => x.n} viewOf={onbView} n={100} i={0} />
    <Rowed title={`Customers per specialist · ${SPECS.reduce((a, x) => a + x.n, 0)}`} sub={`${roomSaid()} Sample counts`} rows={SPECS} name={first} fig={(x) => x.n} tgt={FULL_LOAD} top={FULL_TOP} tLabel={FULL_SAY} viewOf={specView} i={1} /></>;
  if (dept === "Customer Value") { const v = riskView(), total = RWEEKS.reduce((a, w) => a + w.ok + w.watch + w.risk, 0), NOW = RWEEKS.findIndex((w) => Q_TODAY >= w.from && Q_TODAY <= w.to), top = Math.ceil(Math.max(...RWEEKS.map((w) => w.ok + w.watch + w.risk)) / 10) * 10;
    // desktop's AtRisk row: who has it (their face), the account and its ARR, why · when · who; Brightline opens its plan, the rest
    // open the list they're in
    const risk = v.list.rows.map(([t, sub, owner, why, arr, , fk]) => ({ t: `${t} · ${arr}`, whoN: owner, who: `o-${owner}`, line: `${why} · ${sub} · ${owner}`, k: fk, view: fk ? null : v }));
    return <>
      <Rows title={`Renewals at risk · ${risk.length}`} sub="Still to come this quarter, biggest first" rows={risk} all={v} onDraft={onDraft} i={0} />
      <Chart title={`Q4 renewals · ${total} customers`} sub="Each week’s renewals, by how healthy the account is. Sample spread" cols={renCols()} hi={top} ticks={[0, top / 2, top]} now={NOW} keys={KINDS_REN.map((k) => [k.l, k.col])} onPick={(w, e) => showView(renewalView(w), e && e.currentTarget)} i={1} /></>; }
  if (dept === "RevOps") return <>
    <Fixes title={`Data to fix · ${ISSUES.reduce((a, x) => a + x.n, 0)} records`} sub="Channel spend is real; deal and contact counts are sample" onAsk={onAsk} i={0} />
    <Rows title="Where the numbers come from" rows={SYSTEMS} onDraft={onDraft} i={1} />
    <Rows title={`Asked of RevOps · ${REQUESTS.length}`} rows={REQUESTS} onDraft={onDraft} i={2} /></>;
  if (dept === "Product & Eng") return <Rows title="Other teams are waiting on" rows={SHIP.filter((r) => r.t !== "Two engineers")} onDraft={onDraft} i={0} />;
  return null;
}

// ---- the team's files, as their pictures, side by side (the Dashboard's board); each opens as itself
function Files({ dept }) {
  const files = FILES.filter((f) => f.dept === dept && !f.hidden && /Deck|Doc|Report|Video/.test(f.kind) && !/private/i.test(f.st || "") && !OWN_FILES[f.k]);
  if (!files.length) return null;
  return (
    <Sec title={`Files · ${files.length}`}>
      <div className="mhm-board">{files.map((f, i) => <motion.button key={f.k} type="button" className="mhm-btile mtm-file" onClick={(e) => showFile(f.k, at(e).querySelector(".mhm-bsurf"), { page: true })}
        initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.3, ease: EASE, delay: Math.min(i, 3) * 0.04 }}>
        <span className="mhm-bsurf"><span className="mhm-bart"><Preview k={f.k} /></span></span>
        <span className="mhm-bmeta"><b>{f.t}</b><small>{f.kind}{f.slides ? ` · ${f.slides.length} slides` : ""} · {fileWho(f)}</small></span></motion.button>)}</div>
    </Sec>);
}

// ---- the team's know-how anyone can run: each starts its agent on the team's own template (the face says which agent)
function Tools({ dept, onDraft }) {
  const T = TOOLS[dept]; if (!T) return null;
  return <Rows title={`Tools · ${T.length}`} rows={T.map(([t, line, ag, text]) => ({ t, line, who: ag, ask: text }))} onDraft={onDraft} />;
}

export function MTeam({ dept, onMenu, onBack, onAsk, onDraft }) {
  useHierarchy(); // every team page wears the hierarchy: Sales first, the rest once Seth had seen it (Dec 17)
  const st = useGoalStore(); // eslint-disable-line no-unused-vars
  const D = DEPTS[dept] || { lanes: [] };
  // the team's numbers: its lanes' tiles (Company Health's), a lane at a time where it has more than one; Marketing's numbers are
  // its four goals (desktop shows them once, as goals)
  const lanes = LANES.map((l, r) => [l, r]).filter(([l]) => (D.lanes || []).includes(l[0]));
  const [lane, setLane] = useState(0);
  // the page (and the lane switch, where there is one) already says whose numbers these are: the lane's name isn't on every tile
  // (desktop's KeyMetrics unLane does the same)
  const L = lanes[Math.min(lane, lanes.length - 1)], bare = (t) => { const x = t.label.replace(new RegExp(`\\s*[–-]\\s*${L[0][0]}$|^${L[0][0]}\\s+`, "i"), ""); return { ...t, label: x.charAt(0).toUpperCase() + x.slice(1) }; };
  const tiles = dept === "Marketing" || !lanes.length ? [] : [0, 1, 2, 3].map((c) => pinTile(`${L[1]}-${c}`)).filter(Boolean).map(bare);
  const goals = (TEAM_GOALS[dept] || []).map((id) => [id, pinTile(id)]).filter(([, g]) => g && !tiles.some((t) => t.label === g.label));
  const onPace = goals.filter(([, g]) => !/Behind|Over|Off/.test(g.pct || "")).length;
  const [det, setDet] = useState(null);
  const openTile = (kind, x, el) => x && setDet(openFrom(kind, x, el));
  return (
    <div className="mhm mtm">
      <div className="mhm-s">
        <header className="mwk-head mdash-head mtm-head"><div className="mtm-top"><h1>{dept}</h1><Faces dept={dept} onDraft={onDraft} /></div>
          {READ[dept] && <p className="mtm-read"><span>{READ[dept]}</span></p>}</header>
        {tiles.length > 0 && <section className="mhm-sec mtm-sec">
          {lanes.length > 1 && <div className="mhd-seg mtm-seg" role="tablist" aria-label="Lane">{lanes.map(([l], i) => <button key={l[0]} type="button" role="tab" aria-selected={i === lane} className={i === lane ? "is-on" : ""} onClick={() => setLane(i)}>
            {i === lane && <motion.i layoutId={`mtm-lane-${dept}`} className="mhd-seg-on" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }} />}<span>{l[0]}</span></button>)}</div>}
          <AnimatePresence mode="popLayout" initial={false}><motion.div key={lane} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}>
            <MKeys items={tiles} onOpen={openTile} /></motion.div></AnimatePresence>
        </section>}
        {goals.length > 0 && <Sec title="Q4 goals" sub={`Day 28 of 92 · ${onPace} of ${goals.length} on pace`}><MGoals items={goals.map(([, g]) => g)} onOpen={openTile} /></Sec>}
        <Own dept={dept} onDraft={onDraft} onAsk={onAsk} />
        <Files dept={dept} />
        <Tools dept={dept} onDraft={onDraft} />
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} onBack={onBack} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{det && <Detail key="det" d={det} onClose={() => setDet(null)} onAsk={onAsk} />}</AnimatePresence>
    </div>);
}
