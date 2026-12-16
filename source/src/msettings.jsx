// North Mobile · Settings. Desktop's Settings (settings.jsx) built for the phone, the same groups in the same order, from the
// phone's parts: the big title, then you (no heading: it's you), sections (mteam.jsx Sec), plain rows on full-width hairlines with
// the toggle at the row's right, as iOS's Settings has it. Where desktop has a grid (what reaches you, by channel), the phone has
// one group per channel, Linear's mobile way. The store is desktop's, so a choice made here shows there. A row that goes somewhere
// (your routines, the company's data) is the whole row. Reached from the menu's More, at #settings.
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MenuBtn } from "./mchat.jsx";
import { NorthAsk } from "./mhome.jsx";
import { Sec } from "./mteam.jsx";
import { Pick } from "./mhealth.jsx";
import { ACT_GROUPS, EVENTS, CHANNELS, QUIET, APPS, SYNCED, AVATAR_URL, useSettings, useMe, setAct, setReach, setQuiet, setApp, takeEarned, earnedFor, useConnect, Toggle, AppMark, Arrow } from "./settings.jsx";

const nameOf = (opts, v) => (opts.find((o) => o[0] === v) || opts[0])[1];
const SHORT = { gchat: "Chat" }; // a column is 56 wide: Google Chat is "Chat" there, its full name in the toggle's label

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
  const s = useSettings(), me = useMe(), [busy, connect] = useConnect();
  const Row = ({ l, sub, on, set, tip, onTip }) => <li className={tip ? "has-tip" : ""}><div className="mtm-r is-still mst-r"><span className="mtm-rt"><b>{l}</b>{sub && <small>{sub}</small>}</span><Toggle big on={on} onChange={set} label={l} /></div>
    <AnimatePresence initial={false}>{tip && <motion.button key="tip" type="button" className="mst-tip" onClick={onTip} initial={false} exit={{ opacity: 0, height: 0, transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }}>{tip}</motion.button>}</AnimatePresence></li>;
  return (
    <div className="mhm mst">
      <div className="mhm-s">
        <header className="mwk-head mdash-head"><h1>Settings</h1></header>
        <section className="mst-me">
          <span className="st-av mst-av" style={me.photo ? { backgroundImage: `url(${me.photo})` } : undefined}>{me.photo ? null : me.n[0]}</span>
          <div className="mtm-rt"><b>{me.n}</b><small>{me.role} · {me.mail}</small>
            <a className="mst-go" href={AVATAR_URL} target="_blank" rel="noopener">{me.photo ? "Change your avatar" : "Make your avatar"}<Arrow /></a></div>
        </section>
        <Sec title="What agents do without asking" i={1}>
          {ACT_GROUPS.map(([g, rows]) => <div key={g} className="mst-g"><h4 className="mst-gh">{g}</h4>
            <ul className="mtm-rows">{rows.map(([k, l]) => <Row key={k} l={l} on={s.acts[k]} set={(v) => setAct(k, v)} tip={earnedFor(s, k)} onTip={() => takeEarned(k)} />)}
              {g === "Routines" && <li><button type="button" className="mtm-r mst-r" onClick={() => onPage && onPage("agents")}><span className="mtm-rt"><b>Your routines</b></span><em className="mst-to">On Agents<Arrow /></em></button></li>}</ul></div>)}
        </Sec>
        <Sec title="What reaches you" sub="All of it is in North. Choose what reaches you anywhere else." i={2}>
          {/* desktop's grid, kinds down and channels across: each kind said once, not once per channel */}
          <div className="mst-grid" role="table" aria-label="Where each kind of thing reaches you">
            <div className="mst-gr mst-gr-h" role="row"><span role="columnheader" />{CHANNELS.map(([c, l]) => <span key={c} role="columnheader">{SHORT[c] || l}</span>)}</div>
            {EVENTS.map(([e, l]) => <div key={e} className="mst-gr" role="row"><b role="rowheader">{l}</b>
              {CHANNELS.map(([c, cl]) => <span key={c} role="cell"><Toggle on={s.reach[e][c]} onChange={(v) => setReach(e, c, v)} label={`${l}: ${cl}`} mid /></span>)}</div>)}
          </div>
          <div className="mst-g is-quiet">
            <ul className="mtm-rows">
              <Row l="Quiet hours" sub="A call that can’t wait still reaches you." on={s.quiet.on} set={(v) => setQuiet({ on: v })} />
              {s.quiet.on && <><li><div className="mtm-r is-still mst-r"><span className="mtm-rt"><b>When</b></span><Pick right label={nameOf(QUIET, s.quiet.hours)} groups={[[null, QUIET, s.quiet.hours, (v) => setQuiet({ hours: v })]]} /></div></li>
                <Row l="Weekends too" on={s.quiet.weekends} set={(v) => setQuiet({ weekends: v })} /></>}
            </ul></div>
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
