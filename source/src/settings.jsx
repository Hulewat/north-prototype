// Settings (Seth, Dec 16): you, what agents do without asking, what reaches you, and the apps North reads. Desktop's page lives
// here; the phone's (msettings.jsx) reads the same store, so a choice made on one shows on the other.
// - You: your name and role aren't yours to edit (they come with your account); your avatar is, and it's made on the avatar
//   page Seth is building, so the move goes there. Avatars are never cropped to a circle.
// - What agents do without asking: per kind of action, Ask first or Just do it. Anything that reaches someone else asks first
//   unless you say so (DESIGN-RULES "Say the verb"); what only you see just happens. The product's own two-way switch (.rt-seg,
//   a routine's On/Off).
// - What reaches you: where each kind of thing lands, the product's own menu (drop.jsx Drop). Done work stays quiet by default:
//   it shows by Agents in the sidebar.
// - Connected apps: what North reads of yours, each with how fresh it is. The company's own systems are RevOps' (teams.jsx
//   SYSTEMS), so they're one row that goes there, never listed twice.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useWho } from "./seat.js";
import { PHOTOS } from "./photos.js";
import { PEOPLE } from "./App.jsx";
import { Drop } from "./drop.jsx";
import { motion } from "motion/react";
import { setBand } from "./lib.js";

// the avatar page (Seth's "Avatars"); where "Make your avatar" goes
export const AVATAR_URL = "https://claude.ai/artifact/RhzvSLU7Fk3fwu7AZwGH6y";

export const ACTS = [
  ["msg", "Send a message or email in your name"],
  ["meet", "Book, move or cancel a meeting"],
  ["share", "Share a file with someone"],
  ["rec", "Update a deal, contact or company record"],
  ["make", "Make a deck, doc or chart for you", "Only you see it until you share it."],
  ["task", "Add a task or reminder for you"],
  ["routine", "Start a routine for something you do often"],
];
export const ACT_OPTS = [["ask", "Ask first"], ["do", "Just do it"]];
export const REACH = [
  ["need", "Something needs you", [["north", "In North"], ["phone", "North and your phone"], ["chat", "North, your phone and Google Chat"]]],
  ["mention", "Someone mentions you", [["north", "In North"], ["phone", "North and your phone"], ["chat", "North and Google Chat"]]],
  ["done", "An agent finishes something for you", [["quiet", "Quietly, by Agents"], ["north", "A note in North"], ["phone", "North and your phone"]]],
  ["quiet", "Quiet hours", [["off", "Off"], ["night", "7 PM to 8 AM"], ["nightwk", "7 PM to 8 AM and weekends"]], "A call that can’t wait still reaches you."],
];
export const APPS = [
  ["gw", "Google Workspace", "Your calendar, mail, files and recordings", "Synced 2 min ago"],
  ["gchat", "Google Chat", "Where you hand a conversation off", "Connected"],
  ["phone", "North on your phone", "Your iPhone, for what needs you", "Signed in Oct 20"],
];

// ---- the store: one per viewer (this browser), read by desktop and the phone alike
const KEY = "north:settings";
const DEF = { acts: { msg: "ask", meet: "ask", share: "ask", rec: "ask", make: "do", task: "do", routine: "ask" }, reach: { need: "phone", mention: "chat", done: "quiet", quiet: "nightwk" } };
let S = (() => { try { const v = JSON.parse(localStorage.getItem(KEY) || "null"); return v ? { acts: { ...DEF.acts, ...v.acts }, reach: { ...DEF.reach, ...v.reach } } : DEF; } catch (e) { return DEF; } })();
const subs = new Set();
export function setSetting(group, k, v) { S = { ...S, [group]: { ...S[group], [k]: v } }; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} subs.forEach((f) => f(S)); }
export function useSettings() {
  const [s, set] = useState(S);
  useEffect(() => { subs.add(set); set(S); return () => subs.delete(set); }, []);
  return s;
}
// who's signed in: their name and role as their account has them, and their avatar if they've made one
export function useMe() { const w = useWho(), p = PEOPLE.find((x) => x.id === w) || PEOPLE[0]; return { ...p, photo: PHOTOS[w] || null }; }

const ARROW = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h8M7.5 3.5 11 7l-3.5 3.5" /></svg>;
export const Arrow = () => ARROW;

// the product's two-way switch (routines.jsx RoutineSet's On/Off): the pill moves to what you picked
function Seg({ id, value, opts, onPick, label }) {
  return <div className="rt-seg st-seg" role="radiogroup" aria-label={label}>{opts.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? "is-on" : ""} onClick={() => onPick(v)}>
    {value === v && <motion.span layoutId={`st-${id}`} className="rt-seg-p" transition={{ type: "spring", visualDuration: 0.35, bounce: 0.15 }} />}<span>{l}</span></button>)}</div>;
}

export function SettingsPage({ onGo }) {
  const s = useSettings(), me = useMe();
  // the header band ends 28px under the header, as on Files and a team's page, so no section ever sits half in it
  const headRef = useRef(null);
  useLayoutEffect(() => { const a = headRef.current, c = a && a.closest(".content"); if (!a || !c) return;
    const set = () => setBand(`${Math.round(a.getBoundingClientRect().bottom - c.getBoundingClientRect().top + 28)}px`);
    const ro = new ResizeObserver(set); ro.observe(a); set(); addEventListener("north:chrome", set); return () => { ro.disconnect(); removeEventListener("north:chrome", set); }; }, []);
  return (
    <div className="ch dhp st">
      <header ref={headRef} className="dhp-head"><div className="hello"><h1>Settings</h1></div></header>
      <div className="dh st-body">
        <section className="dh-s st-s">
          <h2 className="dh-sec">You</h2>
          <div className="st-you">
            <span className="st-av" style={me.photo ? { backgroundImage: `url(${me.photo})` } : undefined}>{me.photo ? null : me.n[0]}</span>
            <div className="st-l"><b>{me.n}</b><small>{me.role} · {me.mail}</small>
              <a className="st-go" href={AVATAR_URL} target="_blank" rel="noopener">{me.photo ? "Change your avatar" : "Make your avatar"}{ARROW}</a></div>
          </div>
        </section>
        <section className="dh-s st-s">
          <h2 className="dh-sec">What agents do without asking</h2>
          <ul className="st-rows">
            {ACTS.map(([k, l, sub]) => <li key={k}><div className="st-l"><b>{l}</b>{sub && <small>{sub}</small>}</div>
              <Seg id={k} value={s.acts[k]} opts={ACT_OPTS} label={l} onPick={(v) => setSetting("acts", k, v)} /></li>)}
            <li><div className="st-l"><b>Your routines</b></div><button type="button" className="st-go" onClick={() => onGo && onGo("agents")}>See them on Agents{ARROW}</button></li>
          </ul>
        </section>
        <section className="dh-s st-s">
          <h2 className="dh-sec">What reaches you</h2>
          <ul className="st-rows">
            {REACH.map(([k, l, opts, sub]) => <li key={k}><div className="st-l"><b>{l}</b>{sub && <small>{sub}</small>}</div>
              <Drop value={s.reach[k]} options={opts} onPick={(v) => setSetting("reach", k, v)} pick /></li>)}
          </ul>
        </section>
        <section className="dh-s st-s">
          <h2 className="dh-sec">Connected apps</h2>
          <ul className="st-rows">
            {APPS.map(([k, l, sub, st]) => <li key={k}><div className="st-l"><b>{l}</b><small>{sub}</small></div><span className="st-v">{st}</span></li>)}
            <li><div className="st-l"><b>Company data</b><small>HubSpot, billing and call recordings, kept by RevOps</small></div>
              <button type="button" className="st-go" onClick={() => onGo && onGo("dept:RevOps")}>See them on RevOps{ARROW}</button></li>
          </ul>
        </section>
      </div>
    </div>
  );
}
