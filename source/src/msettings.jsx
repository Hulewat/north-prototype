// North Mobile · Settings. Desktop's Settings (settings.jsx) built for the phone, the same groups in the same order, from the
// phone's parts: no title (the menu says where you are), you first (no heading: it's you), sections (mteam.jsx Sec), plain rows on full-width hairlines with
// the toggle at the row's right, as iOS's Settings has it. The store is desktop's, so a choice made here shows there. A row that goes somewhere
// (your routines, the company's data) is the whole row. Reached from the menu's More, at #settings.
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MenuBtn } from "./mchat.jsx";
import { NorthAsk } from "./mhome.jsx";
import { Sec } from "./mteam.jsx";
import { Pick } from "./mhealth.jsx";
import { AGENTS, AgentMark } from "./agents.jsx";
import { ACT_GROUPS, REACH, REACH_LEAD, QUIET, APPS, SYNCED, AVATAR_URL, useSettings, useMe, setAct, setReach, setQuiet, setApp, takeEarned, earnedFor, useConnect, Toggle, AppMark, Arrow, Avatar, useHz, CREW_XP, levelOf, CrewTicks } from "./settings.jsx";

const nameOf = (opts, v) => (opts.find((o) => o[0] === v) || opts[0])[1];

// ··· on a connected app: the phone's own menu, opening toward the screen, with Disconnect
function More({ label, onDisconnect }) {
  const [on, setOn] = useState(false), ref = useRef(null);
  useEffect(() => { if (!on) return; const f = (e) => { if (ref.current && !ref.current.contains(e.target)) setOn(false); }; addEventListener("pointerdown", f, true); return () => removeEventListener("pointerdown", f, true); }, [on]);
  return <span className="mmt-dm mch-pick mst-more" ref={ref}>
    <button type="button" className="mmt-dm-b" aria-label={`More for ${label}`} aria-haspopup="menu" aria-expanded={on} onClick={() => setOn(!on)}><svg width="18" height="18" viewBox="0 0 16 16" fill="var(--navy)" aria-hidden="true"><circle cx="3.5" cy="8" r="1.2" /><circle cx="8" cy="8" r="1.2" /><circle cx="12.5" cy="8" r="1.2" /></svg></button>
    <AnimatePresence>{on && <motion.div className="mmt-dm-m glass mch-pick-m is-right" role="menu" initial={{ opacity: 0, scale: 0.92, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.15 }}>
      <button type="button" role="menuitem" onClick={() => { setOn(false); onDisconnect(); }}><span className="mmt-dm-tk" /><span>Disconnect</span></button></motion.div>}</AnimatePresence></span>;
}

export function MSettings({ onMenu, onBack, onAsk, onPage }) {
  const s = useSettings(), me = useMe(), [busy, connect] = useConnect(); useHz();
  const Row = ({ l, sub, on, set, tip, onTip }) => <li className={tip ? "has-tip" : ""}><div className="mtm-r is-still mst-r"><span className="mtm-rt"><b>{l}</b>{sub && <small>{sub}</small>}</span><Toggle big on={on} onChange={set} label={l} /></div>
    <AnimatePresence initial={false}>{tip && <motion.button key="tip" type="button" className="mst-tip" onClick={onTip} initial={false} exit={{ opacity: 0, height: 0, transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }}>{tip}</motion.button>}</AnimatePresence></li>;
  return (
    <div className="mhm mst">
      <div className="mhm-s">
        <section className="mst-me">
          <Avatar me={me} phone />
          <div className="mtm-rt"><b>{me.n}</b><small><span className="mst-role">{me.role} · </span>{me.mail}</small></div>
        </section>
        {/* your crew levels up, as desktop's column has it: each agent's level from what you OK'd as they wrote it (settings.jsx CREW_XP) */}
        <div className="mst-g mst-crew"><h4 className="mst-gh">Your crew</h4>
          <ul className="mtm-rows mst-pro">{CREW_XP.map(([id, xp]) => <li key={id}><button type="button" className="mtm-r mst-r mst-cr" onClick={() => onPage && onPage("agents")}>
            <AgentMark id={id} size={32} /><span className="mtm-rt"><b>{AGENTS[id].n}</b><CrewTicks id={id} xp={xp} h={8} /></span><em>Level {levelOf(xp)}</em></button></li>)}</ul></div>
        <Sec title="What agents do without asking" i={1}>
          {ACT_GROUPS.map(([g, rows]) => <div key={g} className="mst-g"><h4 className="mst-gh">{g}</h4>
            <ul className="mtm-rows">{rows.map(([k, l]) => <Row key={k} l={l} on={s.acts[k]} set={(v) => setAct(k, v)} tip={earnedFor(s, k)} onTip={() => takeEarned(k)} />)}
              {g === "Routines" && <li><button type="button" className="mtm-r mst-r" onClick={() => onPage && onPage("agents")}><span className="mtm-rt"><b>Your routines</b></span><em className="mst-to">On Agents<Arrow /></em></button></li>}</ul></div>)}
        </Sec>
        <Sec title="What reaches you" sub={REACH_LEAD} i={2}>
          <ul className="mtm-rows">
            {REACH.map(([k, l, sub]) => <Row key={k} l={l} sub={sub} on={s.reach[k]} set={(v) => setReach(k, v)} />)}
            <li><div className="mtm-r is-still mst-r"><span className="mtm-rt"><b>Quiet hours</b>
              {s.quiet.on && <span className="mst-qd"><Pick label={nameOf(QUIET, s.quiet.hours)} groups={[[null, QUIET, s.quiet.hours, (v) => setQuiet({ hours: v })]]} /></span>}</span>
              <Toggle big on={s.quiet.on} onChange={(v) => setQuiet({ on: v })} label="Quiet hours" /></div></li>
          </ul>
        </Sec>
        <Sec title="Connected apps" sub={SYNCED} i={3}>
          <ul className="mtm-rows">
            {APPS.map(([k, l, sub]) => <li key={k}><div className="mtm-r is-still mst-r mst-app"><AppMark k={k} size={36} /><span className="mtm-rt"><b>{l}</b><small>{sub}</small></span>
              {s.apps[k] ? <More label={l} onDisconnect={() => setApp(k, false)} /> : <button type="button" className="fd-act mst-connect" disabled={busy === k} onClick={() => connect(k)}>{busy === k ? "Connecting…" : "Connect"}</button>}</div></li>)}
            <li><button type="button" className="mtm-r mst-r mst-app" onClick={() => onPage && onPage("team:RevOps")}><AppMark k="data" size={36} /><span className="mtm-rt"><b>Company data</b><small>HubSpot, billing and call recordings, kept by RevOps</small></span><em className="mst-to"><Arrow /></em></button></li>
          </ul>
        </Sec>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} onBack={onBack} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
    </div>);
}
