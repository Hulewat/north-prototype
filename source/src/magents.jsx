// North Mobile · Agents. Desktop's Agents (agents-team.jsx AgentsTeams) built for the phone, never squeezed: the teams on a strip
// that scrolls under your thumb, the team itself in Seth's art (desktop's own Stage: everyone in it alive, a tap on one starts a
// message to them), then who's on the team as the phone's rows on hairlines and the lead's routines the same way. A row of an agent
// starts a message to them through their lead ("@Riley Outbound sales agent, "); a routine opens as a page of its own (desktop's
// routine page, RoutineSet); Add a routine starts one with the lead ("@Riley Whenever …"), as desktop's button does.
// The org chart is desktop's other way to see everyone at once; on the phone the strip and the rows are that (DESIGN-RULES "Phone").
import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MenuBtn } from "./mchat.jsx";
import { NorthAsk } from "./mhome.jsx";
import { Sec } from "./mteam.jsx";
import { TEAMS, ABOUT, Face, Stage, leadRoutines } from "./agents-team.jsx";
import { TEAM_ART } from "./team-art.js";
import { useRoutines, RoutineMark, RoutineSet, mine, ownerName, spread } from "./routines.jsx";
import { useWho } from "./seat.js";
import { showView } from "./files.jsx";
import { SPEC } from "./motion-spec.js";
import { toMotion } from "./lib.js";
import { useHierarchy } from "./hz.js";

const EASE = [0.22, 1, 0.36, 1];
const D = Object.fromEntries(Object.entries((SPEC.agents && SPEC.agents[1]) || {}).map(([k, v]) => [k, Array.isArray(v[1]) ? v[1][0] : v[1]])); // desktop's Agents dials, as they start
const at = (e) => e.currentTarget;
const stOf = (r) => (r.stage === "on" ? "On" : r.stage === "off" ? "Off" : "Needs your OK"); // desktop's RoutineTiles words

export function MAgents({ onMenu, onBack, onAsk, onDraft }) {
  useHierarchy(); // Agents wears the hierarchy (Dec 17)
  // the team you were on, desktop's and the phone's alike
  const [k, setK0] = useState(() => { try { const v = localStorage.getItem("north:agents-team"); return TEAMS.some((t) => t.k === v) ? v : "riley"; } catch (e) { return "riley"; } });
  const setK = (v) => { setK0(v); try { localStorage.setItem("north:agents-team", v); } catch (e) {} };
  const who = useWho(), team = TEAMS.find((t) => t.k === k), rts = leadRoutines(useRoutines(), k, who);
  const swap = { ...toMotion(D.teamSwap || { type: "easing", duration: 0.32, ease: EASE }), delay: 0.1 };
  const openRt = (r, e) => showView({ id: `rt-${r.id}`, t: r.t, kind: "Routine", eye: `${team.n} · Routine`, body: <RoutineSet id={r.id} full /> }, at(e));
  const addRoutine = () => { window.__northRoutineFor = { k, n: team.n, at: Date.now() }; onDraft(`@${team.n} Whenever `); };
  return (
    <div className="mhm mag">
      <div className="mhm-s">
        <header className="mwk-head mdash-head"><h1>Agents</h1></header>
        <div className="agt-strip mag-strip" role="tablist" aria-label="Teams">{TEAMS.map((t) => (
          <button key={t.k} type="button" role="tab" aria-selected={t.k === k} className={`agt-team${t.k === k ? " is-on" : ""}`} onClick={() => setK(t.k)}>
            <span className="agt-th"><img src={TEAM_ART[t.k]} alt="" draggable="false" /></span>
            <span className="agt-tt"><b>{t.n}</b><span>{t.role}</span></span></button>))}</div>
        <div className="mag-stage"><Stage team={team} D={D} swap={swap} /></div>
        <AnimatePresence mode="wait" initial={false}><motion.div key={k} className="mag-team" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: swap }} exit={{ opacity: 0, transition: { duration: 0.1 } }}>
          <Sec title={`${team.role}: ${team.n} Lead`} sub={ABOUT[k]}>
            <ul className="mtm-rows">{team.subs.map((f) => <li key={f.n}><button type="button" className="mtm-r" onClick={() => onDraft(`@${team.n} ${f.n}, `)}>
              <Face lk={f.lk || k} k={f.k} size={32} /><span className="mtm-rt"><b>{f.n}</b><small>{f.d}</small></span></button></li>)}</ul>
          </Sec>
          <Sec title={rts.length ? `Their routines · ${rts.length}` : "Their routines"} sub={rts.length ? null : `None yet. North offers one when you ask ${team.n} for the same thing twice.`} i={1}>
            {rts.length > 0 && <ul className="mtm-rows">{rts.map((r) => <li key={r.id}><button type="button" className="mtm-r" onClick={(e) => openRt(r, e)}>
              <RoutineMark /><span className="mtm-rt"><b>{r.t}</b><small>{mine(r, who) ? r.when.charAt(0).toUpperCase() + r.when.slice(1) : `${ownerName(r)}'s · ${r.shared.team} · ${spread(r)}` /* shared: whose, and how far it has spread (desktop's tile line) */}</small></span><em className={r.stage === "on" || r.stage === "off" ? "" : "is-hot"}>{stOf(r)}</em></button></li>)}</ul>}
            <button type="button" className="mwk-more mtm-more mag-add" onClick={addRoutine}>Add a routine</button>
          </Sec>
        </motion.div></AnimatePresence>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} onBack={onBack} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
    </div>);
}
