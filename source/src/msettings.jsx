// North Mobile · Settings. Desktop's Settings (settings.jsx) built for the phone, the same four groups in the same order, from the
// phone's parts: the big title, sections (mteam.jsx Sec), plain rows on full-width hairlines, and each choice as the phone's own
// menu (mhealth.jsx Pick) under its name (beside it, the names wrapped a word onto a second line). The store is desktop's, so a choice
// made here shows there. A row that goes somewhere (your routines, the company's data) is the whole row, as every phone row is.
// Reached from the menu's More, at #settings (desktop's address, so a window widened or narrowed stays on it).
import React from "react";
import { MenuBtn } from "./mchat.jsx";
import { NorthAsk } from "./mhome.jsx";
import { Sec } from "./mteam.jsx";
import { Pick } from "./mhealth.jsx";
import { ACTS, ACT_OPTS, REACH, APPS, AVATAR_URL, useSettings, setSetting, useMe, Arrow } from "./settings.jsx";

const nameOf = (opts, v) => (opts.find((o) => o[0] === v) || opts[0])[1];

export function MSettings({ onMenu, onBack, onAsk, onPage }) {
  const s = useSettings(), me = useMe();
  return (
    <div className="mhm mst">
      <div className="mhm-s">
        <header className="mwk-head mdash-head"><h1>Settings</h1></header>
        <Sec title="You">
          <div className="mst-you">
            <span className="st-av mst-av" style={me.photo ? { backgroundImage: `url(${me.photo})` } : undefined}>{me.photo ? null : me.n[0]}</span>
            <div className="mtm-rt"><b>{me.n}</b><small>{me.role} · {me.mail}</small></div>
          </div>
          <a className="mwk-more mtm-more mst-go" href={AVATAR_URL} target="_blank" rel="noopener">{me.photo ? "Change your avatar" : "Make your avatar"}<Arrow /></a>
        </Sec>
        <Sec title="What agents do without asking" i={1}>
          <ul className="mtm-rows">
            {/* a choice sits under its name, every row alike: beside it, the name wraps a word onto a second line */}
            {ACTS.map(([k, l, sub]) => <li key={k}><div className="mtm-r is-still mst-r is-stack"><span className="mtm-rt"><b>{l}</b>{sub && <small>{sub}</small>}</span>
              <Pick label={nameOf(ACT_OPTS, s.acts[k])} groups={[[null, ACT_OPTS, s.acts[k], (v) => setSetting("acts", k, v)]]} /></div></li>)}
            <li><button type="button" className="mtm-r mst-r" onClick={() => onPage && onPage("agents")}><span className="mtm-rt"><b>Your routines</b></span><em className="mst-to">On Agents<Arrow /></em></button></li>
          </ul>
        </Sec>
        <Sec title="What reaches you" i={2}>
          <ul className="mtm-rows">
            {REACH.map(([k, l, opts, sub]) => <li key={k}><div className="mtm-r is-still mst-r is-stack"><span className="mtm-rt"><b>{l}</b>{sub && <small>{sub}</small>}</span>
              <Pick label={nameOf(opts, s.reach[k])} groups={[[null, opts, s.reach[k], (v) => setSetting("reach", k, v)]]} /></div></li>)}
          </ul>
        </Sec>
        <Sec title="Connected apps" i={3}>
          <ul className="mtm-rows">
            {APPS.map(([k, l, sub, st]) => <li key={k}><div className="mtm-r is-still mst-r"><span className="mtm-rt"><b>{l}</b><small>{sub}</small></span><em>{st}</em></div></li>)}
            <li><button type="button" className="mtm-r mst-r" onClick={() => onPage && onPage("team:RevOps")}><span className="mtm-rt"><b>Company data</b><small>HubSpot, billing and call recordings, kept by RevOps</small></span><em className="mst-to">On RevOps<Arrow /></em></button></li>
          </ul>
        </Sec>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} onBack={onBack} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
    </div>);
}
