// Settings (Seth, Dec 16; rebuilt the same day: "we can push this … toggles … real icons … do research on what Claude does and
// other products"). Desktop's page lives here; the phone's (msettings.jsx) reads the same store, so a choice made on one shows on
// the other. What it borrows, and from whom:
// - No title (Seth, Dec 16: "remove the settings title"): the sidebar already says where you are, so the page opens on you.
// - The person first, with no "You" over it (Claude's and Linear's settings open on your profile): avatar uncropped, name and role
//   as the account has them (not editable), and the one move, to the avatar page Seth is building.
// - What agents do without asking: one toggle per kind of action, on = it just happens. Grouped by who sees the result, the way
//   Claude splits a connector's tools into read-only and write ("Always allow" / "Always ask"): what only you see (a deck, a task)
//   starts on; what reaches someone else (a message, a meeting, a share, a record) starts off. Notion's agent has one switch for all
//   of it ("Always ask / Review for me / Skip all approvals"); North gives each kind its own, because trust is earned per kind.
// - North's own move: trust that's been earned is offered, never assumed. When you've OK'd every one of something an agent asked
//   about, the row says so in one line, and the line is the move (DESIGN-RULES: a suggestion is one underlined line, the tap).
// - What reaches you: one toggle per place it can reach you (your phone, Google Chat), each saying what goes there; quiet hours
//   is a third, its hours a menu under its name. Everything is always in North and a call that can't wait always gets through, so
//   neither is a choice. (A grid of kinds by channels, Linear's way, was "toggle craziness": Seth, Dec 16.)
// - Connected apps: Claude's connectors list: each app with its mark, what North uses it for, Connect for one that isn't, and a
//   ··· menu to disconnect one that is. How fresh they are is said once, in the heading. The company's systems are RevOps'
//   (teams.jsx SYSTEMS), so they're one row that goes there, never listed twice.
//   The marks are North's own line glyphs (as Google Chat's is in the chat, gchat.jsx GcIcon), never a company's logo drawn by
//   hand. A real logo goes in LOGOS below (a file's data URI or path) and the tile shows it instead.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useWho } from "./seat.js";
import { AGENTS, AgentMark, RowHover } from "./agents.jsx";
import { TickRow } from "./agents-concept.jsx";
import { TipBody } from "./visuals.jsx";
import { PHOTOS } from "./photos.js";
import { PEOPLE } from "./App.jsx";
import { Drop } from "./drop.jsx";
import { GcIcon } from "./gchat.jsx";
import { motion, AnimatePresence } from "motion/react";
import { setBand, C } from "./lib.js";

// the avatar page (Seth's "Avatars"); where "Make your avatar" goes
export const AVATAR_URL = "https://claude.ai/artifact/RhzvSLU7Fk3fwu7AZwGH6y";

// what agents may do, by who sees the result; on = without asking
export const ACT_GROUPS = [
  ["Only you see it", [["make", "Make a deck, doc or chart"], ["task", "Add a task or reminder"]]],
  ["Someone else sees it", [["msg", "Message or email someone for you"], ["meet", "Book, move or cancel a meeting"], ["share", "Share a file"], ["rec", "Update a deal or contact"]]],
  ["Routines", [["routine", "Start a routine for you"]]],
];
// earned trust, offered (sample: from the approvals log, what you OK'd this month and what you turned down)
export const EARNED = { meet: "You OK’d all 18 this month. Stop asking" }; // the row already says what (Seth: "do we need all this copy?")
// where else it reaches you, and what goes there
export const REACH = [["phone", "Your phone", "What needs you, and mentions"], ["gchat", "Google Chat", "Mentions"]];
export const REACH_LEAD = "All of it is in North. A call that can’t wait reaches you anyway.";
export const QUIET = [["19-8w", "7 PM to 8 AM, and weekends"], ["19-8", "7 PM to 8 AM"], ["18-9w", "6 PM to 9 AM, and weekends"], ["18-9", "6 PM to 9 AM"]];
export const APPS = [
  ["cal", "Google Calendar", "Your meetings, for Your Day and booking"],
  ["mail", "Gmail", "Threads with customers and your team"],
  ["drive", "Google Drive", "Files you made or were shared, for Work"],
  ["meet", "Google Meet", "Recordings, for meeting notes"],
  ["gchat", "Google Chat", "Where you hand a conversation off"],
  ["phone", "North on your phone", "Your iPhone, signed in Oct 20"],
  ["li", "LinkedIn", "Who you know at an account"],
];
export const SYNCED = "Synced 2 min ago";
// a company's real logo, when there's a file for it: { cal: "data:image/svg+xml;…" }
export const LOGOS = {};

// ---- the store: one per viewer (this browser), read by desktop and the phone alike
const KEY = "north:settings:3";
const DEF = {
  acts: { make: true, task: true, msg: false, meet: false, share: false, rec: false, routine: false },
  reach: { phone: true, gchat: true },
  quiet: { on: true, hours: "19-8w" },
  apps: { cal: true, mail: true, drive: true, meet: true, gchat: true, phone: true, li: false },
  earned: {},
};
const merge = (v) => ({ acts: { ...DEF.acts, ...v.acts }, reach: { ...DEF.reach, ...v.reach }, quiet: { ...DEF.quiet, ...v.quiet }, apps: { ...DEF.apps, ...v.apps }, earned: { ...v.earned } });
let S = (() => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v ? merge(v) : DEF; } catch (e) { return DEF; } })();
const subs = new Set();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} subs.forEach((f) => f(S)); };
export function setAct(k, on) { S = { ...S, acts: { ...S.acts, [k]: on } }; save(); }
export function setReach(k, on) { S = { ...S, reach: { ...S.reach, [k]: on } }; save(); }
export function setQuiet(p) { S = { ...S, quiet: { ...S.quiet, ...p } }; save(); }
export function setApp(k, on) { S = { ...S, apps: { ...S.apps, [k]: on } }; save(); }
export function takeEarned(k) { S = { ...S, acts: { ...S.acts, [k]: true }, earned: { ...S.earned, [k]: true } }; save(); }
export function useSettings() {
  const [s, set] = useState(S);
  useEffect(() => { subs.add(set); set(S); return () => subs.delete(set); }, []);
  return s;
}
// who's signed in: their name and role as their account has them, and their avatar if they've made one
export function useMe() { const w = useWho(), p = PEOPLE.find((x) => x.id === w) || PEOPLE[0]; return { ...p, photo: PHOTOS[w] || null }; }
// a suggestion shows while its toggle is still off and you haven't taken it
export const earnedFor = (s, k) => (EARNED[k] && !s.acts[k] && !s.earned[k] ? EARNED[k] : null);

const ARROW = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" /></svg>;
export const Arrow = () => ARROW;

// ---- the toggle: navy when on, the tray's tint when off; the knob travels on the app's spring. No stroke, ever: keyboard focus
// is a navy wash around it (DESIGN-RULES "Never a stroke for focused")
export function Toggle({ on, onChange, label, big, mid }) {
  const w = big ? 50 : mid ? 42 : 34, h = big ? 30 : mid ? 26 : 20, k = h - 4; // big: a phone row's; mid: the phone's grid, where three sit side by side
  return <button type="button" role="switch" aria-checked={on} aria-label={label} className={`tg${on ? " is-on" : ""}${big || mid ? " is-big" : ""}`} style={{ width: w, height: h }} onClick={() => onChange(!on)}>
    <motion.i className="tg-k" style={{ width: k, height: k }} initial={false} animate={{ x: on ? w - k - 2 : 2 }} transition={{ type: "spring", visualDuration: 0.28, bounce: 0.18 }} /></button>;
}

// ---- an app's mark: its logo when there's a file for it, else North's line glyph for what it is
const G = {
  cal: <><rect x="2.5" y="3.5" width="11" height="10" rx="2" /><path d="M2.5 6.75H13.5" /><path d="M5.5 2.25V4.5" /><path d="M10.5 2.25V4.5" /></>,
  mail: <><rect x="2" y="3.5" width="12" height="9" rx="1.6" /><path d="m2.6 4.4 5.4 4.1 5.4-4.1" /></>,
  drive: <><path d="M2 5.2a1.2 1.2 0 0 1 1.2-1.2h3l1.3 1.5h5.3A1.2 1.2 0 0 1 14 6.7v5.6a1.2 1.2 0 0 1-1.2 1.2H3.2A1.2 1.2 0 0 1 2 12.3Z" /></>,
  meet: <><rect x="1.75" y="4" width="9" height="8" rx="1.6" /><path d="m10.75 7 3.5-2v6l-3.5-2" /></>,
  phone: <><rect x="4.5" y="1.75" width="7" height="12.5" rx="1.6" /><path d="M7 12.25h2" /></>,
  li: <><circle cx="6" cy="6" r="2.1" /><path d="M2.5 13c.4-2 1.8-3.2 3.5-3.2s3.1 1.2 3.5 3.2" /><circle cx="11.2" cy="5.4" r="1.6" /><path d="M10.6 9.2c1.6-.2 2.9.8 3.3 2.6" /></>,
  data: <><ellipse cx="8" cy="4" rx="5" ry="1.9" /><path d="M3 4v8c0 1 2.2 1.9 5 1.9s5-.9 5-1.9V4" /><path d="M3 8c0 1 2.2 1.9 5 1.9s5-.9 5-1.9" /></>,
};
export function AppMark({ k, size = 40 }) {
  const ico = Math.round(size * 0.45);
  return <span className="st-app" style={{ width: size, height: size }}>{LOGOS[k] ? <img src={LOGOS[k]} alt="" />
    : k === "gchat" ? <GcIcon size={ico} /> : <svg width={ico} height={ico} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{G[k]}</svg>}</span>;
}

// ---- Connect: a moment of connecting, then it's in; ··· holds Disconnect
export function useConnect() {
  const [busy, setBusy] = useState(null);
  const connect = (k) => { setBusy(k); setTimeout(() => { setApp(k, true); setBusy(null); }, 1400); };
  return [busy, connect];
}
function More({ onDisconnect, label }) {
  const [o, setO] = useState(false), ref = useRef(null);
  useEffect(() => { if (!o) return; const f = (e) => { if (!ref.current?.contains(e.target)) setO(false); }, k = (e) => e.key === "Escape" && (e.stopPropagation(), setO(false));
    addEventListener("pointerdown", f); addEventListener("keydown", k, true); return () => { removeEventListener("pointerdown", f); removeEventListener("keydown", k, true); }; }, [o]);
  return <div className="am-dd st-more" ref={ref}>
    <button type="button" className="ibtn" aria-label={`More for ${label}`} aria-haspopup="menu" aria-expanded={o} onClick={() => setO((v) => !v)}><svg width="16" height="16" viewBox="0 0 16 16" fill="var(--navy)" aria-hidden="true"><circle cx="3.5" cy="8" r="1.1" /><circle cx="8" cy="8" r="1.1" /><circle cx="12.5" cy="8" r="1.1" /></svg></button>
    <AnimatePresence>{o && <motion.div className="am-dd-m is-below" role="menu" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
      <button type="button" role="menuitem" onClick={() => { setO(false); onDisconnect(); }}>Disconnect</button></motion.div>}</AnimatePresence></div>;
}

// your avatar is the way to change it (Seth, Dec 16: "we dont need make your avatar you can hover and it edits"): on desktop a
// hover lays Edit over it; on the phone, where nothing hovers, a small pencil sits on its corner. Either way it opens the avatar page
const PEN = <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10.6 2.9 13.1 5.4 5.6 12.9 2.5 13.5 3.1 10.4Z" /><path d="M9.2 4.3 11.7 6.8" /></svg>;
export function Avatar({ me, phone }) {
  return <a className={`st-av${phone ? " mst-av" : ""}`} href={AVATAR_URL} target="_blank" rel="noopener" aria-label={me.photo ? "Change your avatar" : "Make your avatar"}
    style={me.photo ? { backgroundImage: `url(${me.photo})` } : undefined}>{me.photo ? null : <span>{me.n[0]}</span>}
    {phone ? <i className="st-av-pen">{PEN}</i> : <i className="st-av-edit">{PEN}Edit</i>}</a>;
}
// Settings wears the hierarchy layer (Seth, Dec 16: "yes i like this much better") and its second layout (sv2: your profile in its
// own column on desktop, the sections in North's cards on the phone: "can we build out the profile on the left side and everything
// else scroll on the right … should we put the sections in cards for mobile"). ?h=0 shows it without either, to compare
export function useHz() { useEffect(() => { if (/[?&]h=0\b/.test(location.search)) return; const r = document.documentElement, had = r.classList.contains("hz"); r.classList.add("hz", "sv2");
  return () => { r.classList.remove("sv2"); if (!had && !/[?&]h=1\b/.test(location.search)) r.classList.remove("hz"); }; }, []); }
// your crew levels up (Seth, Dec 16: "lets see 1": the trust you've given each agent, as a game; Team, Sees and Time zone
// were "who cares"). Each agent has a level, from the approvals log: what you OK'd as the agent wrote it, this quarter (sample).
// Levels at 10, 25, 45 and 70 OKs; the top is where North offers to stop asking (the earned line on a row of What agents do
// without asking, as Calvin's meetings have it). Never a count of runs: an OK as written is the agent getting you right.
export const LEVELS = [0, 10, 25, 45, 70];
export const CREW_XP = [["calvin", 74, 0], ["riley", 52, 5], ["orin", 31, 7], ["fia", 27, 2], ["marco", 12, 9]]; // [agent, OK'd as written, changed first], highest first
export const levelOf = (xp) => LEVELS.reduce((l, t, i) => (xp >= t ? i + 1 : l), 1);
// the Agents page's ticks (agents-concept.jsx TickRow, as AgentTicks draws an agent's day), in the agent's hue (its ORB_C):
// filled to where you are, the grey run to the next level, the outline the rest of the way to the top
const HUE = { orin: C.orbOrin, riley: C.orbRiley, calvin: C.orbCalvin, marco: C.orbMarco, fia: C.orbFia };
export function CrewTicks({ id, xp, h = 10 }) { const N = 28, top = LEVELS[LEVELS.length - 1], next = LEVELS[levelOf(xp)] ?? top, n = Math.min(N, Math.round((xp / top) * N)), g = Math.round((next / top) * N);
  return <TickRow n={N} h={h} marks={(i) => (i < n ? { kind: "on", fill: HUE[id] } : i < g ? { kind: "gap", fill: "var(--trk)" } : { kind: "off" })} />; }
// what a hover adds (the chart's tooltip, visuals.jsx TipBody): how far to the next level, and the OKs behind it
export const crewTip = (xp, ch) => { const l = levelOf(xp), next = LEVELS[l];
  return { title: next == null ? "Top level" : `${next - xp} more to level ${l + 1}`, rows: [{ k: "OK’d as written", v: String(xp) }, { k: "Changed first", v: String(ch) }] }; };
const GLIDE = { type: "easing", duration: 0.5, ease: [0.32, 0.72, 0, 1] }; // the sidebar's hover (agents.jsx GLIDE)
function Crew({ onGo }) {
  const [hv, setHv] = useState(null), [top, setTop] = useState(0), at = useRef({ x: 0, w: 240 }), cur = CREW_XP.find(([id]) => id === hv);
  return <div className="st-cr" onPointerLeave={() => setHv(null)}>
    <span className="st-cr-h">Your crew</span>
    <ul className="st-cr-l">{CREW_XP.map(([id, xp]) => <li key={id}>
      <button type="button" className="st-cr-r" onClick={() => onGo && onGo("agents")} aria-label={`${AGENTS[id].n}, level ${levelOf(xp)}`}
        onPointerEnter={(e) => { const r = e.currentTarget.getBoundingClientRect(); at.current = { x: e.clientX - r.left, w: r.width }; setTop(e.currentTarget.offsetTop); setHv(id); }}>
        <AnimatePresence>{hv === id && <RowHover key="h" o={at.current} t={GLIDE} />}</AnimatePresence>
        <AgentMark id={id} size={28} /><b>{AGENTS[id].n}</b><span>Level {levelOf(xp)}</span><CrewTicks id={id} xp={xp} /></button></li>)}</ul>
    {/* the tip sits over the row you're on and moves with you to the next (the Agents page's hover card, agents-team.jsx) */}
    <AnimatePresence>{cur && <motion.div key="tip" className="tip st-cr-tip" role="tooltip" initial={{ opacity: 0, scale: 0.94, top }} animate={{ opacity: 1, scale: 1, top }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }} transition={{ default: { type: "spring", visualDuration: 0.22, bounce: 0.12 }, top: { type: "spring", visualDuration: 0.3, bounce: 0.08 } }}>
      <TipBody id={cur[0]} {...crewTip(cur[1], cur[2])} act={false} /></motion.div>}</AnimatePresence>
  </div>;
}
function Profile({ me, onGo }) {
  return <aside className="st-pro" aria-label="You">
    <Avatar me={me} />
    <div className="st-pro-n"><b>{me.n}</b><span>{me.mail}</span></div>
    <Crew onGo={onGo} />
  </aside>;
}

export function SettingsPage({ onGo }) {
  useHz();
  const s = useSettings(), me = useMe(), [busy, connect] = useConnect();
  // no title (Seth, Dec 16: "remove the settings title": the sidebar already says where you are), so no header band: the page's
  // wash is a header's backdrop, and there's no header for it to sit behind
  useLayoutEffect(() => setBand("0px"), []);
  return (
    <div className="ch dhp st">
      <div className="st-wrap"><Profile me={me} onGo={onGo} />
      <div className="dh st-body">
        <section className="dh-s st-me">
          <Avatar me={me} />
          <div className="st-me-t"><b>{me.n}</b><span>{me.role} · {me.mail}</span></div>
        </section>
        <section className="dh-s st-s">
          <div className="st-sh"><h2 className="dh-sec">What agents do without asking</h2><p className="st-lead st-lead2">On, it just happens. Off, it asks you first.</p></div>
          <div className="st-sb">{ACT_GROUPS.map(([g, rows]) => <div key={g} className="st-g"><h3 className="st-gh">{g}</h3>
            <ul className="st-rows">{rows.map(([k, l]) => { const tip = earnedFor(s, k); return <li key={k} className={tip ? "has-tip" : ""}>
              <span className="st-l"><b>{l}</b></span><Toggle on={s.acts[k]} onChange={(v) => setAct(k, v)} label={l} />
              <AnimatePresence initial={false}>{tip && <motion.button key="tip" type="button" className="st-tip" onClick={() => takeEarned(k)}
                initial={false} exit={{ opacity: 0, height: 0, marginTop: 0, transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }}>{tip}</motion.button>}</AnimatePresence></li>; })}
              {g === "Routines" && <li><span className="st-l"><b>Your routines</b></span><button type="button" className="st-go" onClick={() => onGo && onGo("agents")}>See them on Agents{ARROW}</button></li>}</ul></div>)}</div>
        </section>
        <section className="dh-s st-s">
          <div className="st-sh"><h2 className="dh-sec">What reaches you</h2>
          <p className="st-lead">{REACH_LEAD}</p></div>
          <div className="st-sb"><ul className="st-rows">
            {REACH.map(([k, l, sub]) => <li key={k}><span className="st-l"><b>{l}</b><small>{sub}</small></span><Toggle on={s.reach[k]} onChange={(v) => setReach(k, v)} label={l} /></li>)}
            <li><span className="st-l"><b>Quiet hours</b>
              <AnimatePresence initial={false}>{s.quiet.on && <motion.span key="q" className="st-qd" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}>
                <Drop value={s.quiet.hours} options={QUIET} onPick={(v) => setQuiet({ hours: v })} /></motion.span>}</AnimatePresence></span>
              <Toggle on={s.quiet.on} onChange={(v) => setQuiet({ on: v })} label="Quiet hours" /></li>
          </ul></div>
        </section>
        <section className="dh-s st-s">
          <div className="st-sh"><h2 className="dh-sec st-sec-r">Connected apps<span>{SYNCED}</span></h2></div>
          <div className="st-sb"><ul className="st-rows st-apps">
            {APPS.map(([k, l, sub]) => <li key={k}><AppMark k={k} /><span className="st-l"><b>{l}</b><small>{sub}</small></span>
              {s.apps[k] ? <More label={l} onDisconnect={() => setApp(k, false)} />
                : <button type="button" className="fd-act st-connect" disabled={busy === k} onClick={() => connect(k)}>{busy === k ? "Connecting…" : "Connect"}</button>}</li>)}
            <li><AppMark k="data" /><span className="st-l"><b>Company data</b><small>HubSpot, billing and call recordings, kept by RevOps</small></span>
              <button type="button" className="st-go" onClick={() => onGo && onGo("dept:RevOps")}>See them on RevOps{ARROW}</button></li>
          </ul></div>
        </section>
      </div></div>
    </div>
  );
}
