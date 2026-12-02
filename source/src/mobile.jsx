// North Mobile: North built for a phone, not the desktop squeezed onto one — and built from Seth's Figma phone frames
// (pcIzcCZq3M7d94DmGATwaL, Page 2), nothing else. The chat is the app: it opens on the chat home ("What should we work on?",
// the stack, the Reply bar) and asking turns it into the thread with the phone cards (mchat.jsx).
// The menu opens the way Claude's app does: the places first, large (Home, Ask, Work, More — More holds the rest of the
// desktop sidebar: Agents, Meetings, Company Health, ARR movement and the Teams), then what you've pinned, then your chats.
// On a desktop it shows inside a phone (#phone, a 393 × 852 screen like the Figma frames); on a phone it's full screen.
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "motion/react";
import { MChat, CHATS } from "./mchat.jsx";
import { MHome } from "./mhome.jsx";
import { NorthLogo } from "./marks.jsx";
import { DialRoot, useDialKit } from "dialkit";
import { TuneLayer } from "./tune.jsx";
import { MDIALS, MDIAL_OPTS, applyDials, T } from "./mtune.js";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1];

export function MobileApp({ framed }) {
  const [n, setN] = useState(0), [seed, setSeed] = useState(null), [menu, setMenu] = useState(false), [view, setView] = useState("home"); // Home first, as on desktop
  const p = useMotionValue(0), root = useRef(null), g = useRef(null);
  // the motion dials, as on desktop: D shows them (hidden on load and in shared links), and they tune the phone's own moves
  const V = useDialKit("North Mobile", MDIALS, MDIAL_OPTS), [replay, setReplay] = useState(0);
  useEffect(() => { applyDials(V, root.current); }, [JSON.stringify(V)]);
  // a ▶ in the panel: go to Home (where every moment lives) and play it there; charts replay by drawing Home again
  useEffect(() => { const f = (e) => { const k = e.detail; if (k === "charts") { setReplay((r) => r + 1); setView("home"); return; }
    const go = () => dispatchEvent(new CustomEvent("north-m:run", { detail: k }));
    if (view !== "home") { setView("home"); setTimeout(go, 400); } else go(); };
    addEventListener("north-m:play", f); return () => removeEventListener("north-m:play", f); }, [view]);
  const back = { scale: useTransform(p, [0, 1], [1, 0.94]), blur: useTransform(p, (v) => `blur(${(v * 2).toFixed(2)}px)`), r: useTransform(p, [0, 1], [0, 32]) }; // straight back: smaller, a touch soft, corners rounding
  // the menu: in a touch quicker than it was (0.3s), out quicker still (0.24s), on the app's curve
  const show = () => { setMenu(true); animate(p, 1, { duration: T.menuIn, ease: [0.32, 0.72, 0, 1] }); };
  const hide = () => animate(p, 0, { duration: T.menuOut, ease: [0.32, 0.72, 0, 1], onComplete: () => setMenu(false) });
  const open = (s) => { setSeed(s); setN((v) => v + 1); setView("chat"); hide(); };
  const home = () => { setView("home"); hide(); };
  // the hand gesture: drag right anywhere on the chat (not on a card or chart that drags itself), or left on the open menu
  const W = () => (root.current ? root.current.offsetWidth - 52 : 341);
  const down = (e) => { if (!root.current || !root.current.contains(e.target) || e.target.closest('[class*="dialkit"], .tune-ui')) return; // the panel isn't the phone
    if (e.target.closest(".nmc-dcard, .mh-front, .nmc-trend, .nmc-ticks, .nmc-ring, .nmc-arr, .nmc-bar, .nmc-full, .mm-page")) return;
    g.current = { x: e.clientX, y: e.clientY, p0: p.get(), on: false, id: e.pointerId, t: e.timeStamp, lx: e.clientX }; };
  const move = (e) => { const G = g.current; if (!G || e.pointerId !== G.id) return; const dx = e.clientX - G.x, dy = e.clientY - G.y;
    if (!G.on) { if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.4) { if (Math.abs(dy) > 12) g.current = null; return; }
      if ((G.p0 === 0 && dx < 0) || (G.p0 === 1 && dx > 0)) { g.current = null; return; } G.on = true; if (!menu) setMenu(true); }
    p.set(Math.max(0, Math.min(1, G.p0 + dx / W()))); G.v = (e.clientX - G.lx) / Math.max(1, e.timeStamp - G.t); G.lx = e.clientX; G.t = e.timeStamp; };
  const up = () => { const G = g.current; g.current = null; if (!G || !G.on) return; const v = G.v || 0;
    (p.get() > 0.5 || v > 0.4) && v > -0.4 ? show() : hide(); };
  return (<>
    {createPortal(<><DialRoot position="bottom-right" theme="dark" productionEnabled defaultOpen={false} /><TuneLayer targets={{}} introId="north-mobile" onReplay={() => {}} /></>, document.body)}
    <div className={`mx${framed ? " is-framed" : ""}`} ref={root} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {/* as the menu comes in, the screen behind steps straight back: a touch smaller, softly blurred — all on the same thumb */}
      <motion.div className="mx-back" style={{ scale: back.scale, filter: back.blur, borderRadius: back.r }}>
        <AnimatePresence initial={false} mode="popLayout">
          {view === "home"
            ? <motion.div key={"home" + replay} className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MHome onMenu={show} onAsk={(q) => open(typeof q === "string" ? { text: q } : q)} onDecision={(k) => open({ dec: k })} onNorth={() => open({})} /></motion.div>
            : <motion.div key={"c" + n} className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MChat seed={seed} framed={framed} onMenu={show} /></motion.div>}
        </AnimatePresence>
      </motion.div>
      {menu && <Menu p={p} onClose={hide} open={open} home={home} />}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="grain" x="-25%" y="-25%" width="150%" height="150%" filterUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" result="t" />
          <feColorMatrix in="t" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="g0" />
          <feComponentTransfer in="g0" result="g"><feFuncR type="linear" slope="0.5" intercept="0.05" /><feFuncG type="linear" slope="0.5" intercept="0.05" /><feFuncB type="linear" slope="0.5" intercept="0.05" /></feComponentTransfer>
          <feBlend in="g" in2="SourceGraphic" mode="soft-light" result="b" />
          <feComposite in="b" in2="SourceGraphic" operator="in" />
        </filter>
      </svg>
      {framed && <i className="mx-home" aria-hidden="true" />}
    </div>
  </>);
}

// ------------------------------------------------------------------ the menu
const I = {
  home: <><path d="M3 7L8 3L13 7V13H3V7Z" /><path d="M6.5 13V9.5H9.5V13" /></>,
  work: <><path d="M2.5 3.5H6C7.1 3.5 8 4.4 8 5.5V13C8 12.2 7.3 11.5 6.5 11.5H2.5V3.5Z" /><path d="M13.5 3.5H10C8.9 3.5 8 4.4 8 5.5V13C8 12.2 8.7 11.5 9.5 11.5H13.5V3.5Z" /></>,
  more: <><circle cx="5" cy="5" r="2" /><circle cx="11" cy="5" r="2" /><circle cx="5" cy="11" r="2" /><circle cx="11" cy="11" r="2" /></>,
  agents: <><circle cx="5" cy="5.5" r="2.1" /><circle cx="11" cy="5.5" r="2.1" /><circle cx="8" cy="11" r="2.1" /></>,
  cal: <><rect x="2.5" y="3.5" width="11" height="10" rx="2" /><path d="M2.5 6.75H13.5" /><path d="M5.5 2.25V4.5" /><path d="M10.5 2.25V4.5" /></>,
  pulse: <path d="M2 8H4.5L6 4.5L8.5 11.5L10 8H14" />,
  bars: <><path d="M2.5 13.5H13.5" /><path d="M4.25 11V8.5" /><path d="M7 11V5.5" /><path d="M9.75 11V7" /><path d="M12.5 11V3.5" /></>,
  trend: <><path d="M2.5 11.5 6.5 7.5l2.5 2.5 5-5" /><path d="M11 5h3v3" /></>,
  ring: <><circle cx="8" cy="8" r="5.5" /><path d="M8 2.5V8l4 3.5" /></>,
};
const Ico = ({ k, size = 16, sw = 1.2 }) => <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[k]}</svg>;
// the rest of the desktop sidebar (App.jsx NAV), as it is there
const MORE = [["agents", "Agents", "What is everyone working on?"], ["cal", "Meetings", "What’s on Monday’s sync?"], ["pulse", "Company Health", "Is the rest of Sales behind too?"], ["bars", "ARR movement", "Where does ARR land this year?"]];
const TEAMS = [["#744ccb", "Sales", 75], ["#257985", "Marketing", 100], ["#744ccb", "Onboarding", 80], ["#257985", "Customer Value", 91], ["#8a8a8a", "RevOps", null], ["#257985", "Product & Eng", 92]];
// what's pinned: the chat cards with the pin on (the same three the desktop chat pins to Home)
const PINNED = [["ticks", "Path to $40M", "Can we still get to $40M?"], ["trend", "Booked ARR · Outbound", "Why is Outbound behind?"], ["ring", "Where Sales’ $864K gap sits", "Is the rest of Sales behind too?"]];
// earlier chats (desktop's history for this seat), under this session's own
const EARLIER = [["Outbound behind pace", "Why is Outbound behind?"], ["Where Sales is behind", "Is the rest of Sales behind too?"], ["Path to $40M", "Can we still get to $40M?"], ["NRR dip in SMB", "Why did NRR dip for small accounts?"], ["Q4 hiring plan", "Do we have the headcount to hit Q4?"]];
const TickIco = () => <svg width="16" height="16" viewBox="0 0 16 16" fill={NAVY} aria-hidden="true"><rect x="2.5" y="4" width="1.4" height="8" rx=".4" /><rect x="5.2" y="4" width="1.4" height="8" rx=".4" /><rect x="7.9" y="4" width="1.4" height="8" rx=".4" /><rect x="10.6" y="4" width="1.4" height="8" rx=".4" opacity=".35" /></svg>;

function Menu({ p, onClose, open, home }) {
  const [more, setMore] = useState(false), [, tick] = useState(0);
  useEffect(() => { const f = () => tick((v) => v + 1); CHATS.on.add(f); const k = (e) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => { CHATS.on.delete(f); removeEventListener("keydown", k); }; }, []);
  const mine = CHATS.list.filter((c) => c.title);
  let k = 0; const st = () => ({ "--i": Math.min(14, k++) }); // each row's place in the cascade (they read the panel's own progress, --mp)
  const ask = (q) => open({ text: q });
  return (<>
    <motion.div className="mm-scrim" style={{ opacity: p }} onClick={onClose} />
    <motion.div className="mm" role="navigation" aria-label="Menu" style={{ x: useTransform(p, (v) => `${(v - 1) * 100}%`), "--mp": p }}>
      <div className="mh-glow" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /></div>
      <div className="mm-s">
        <ul className="mm-top">
          <li style={st()}><button type="button" onClick={home}><Ico k="home" size={20} sw={1.2} /><span>Home</span></button></li>
          <li style={st()}><button type="button" onClick={() => open({})}><NorthLogo size={20} /><span>Ask</span></button></li>
          <li style={st()}><button type="button" onClick={() => ask("What’s ready in Work?")}><Ico k="work" size={20} sw={1.2} /><span>Work</span></button></li>
          <li style={st()}><button type="button" onClick={() => setMore(true)}><Ico k="more" size={20} sw={1.2} /><span>More</span>
            <svg className="mm-chev" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#8a8a8a" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M2 7h10M8 3l4 4-4 4" /></svg></button></li>
        </ul>
        <h6 style={st()}>Pinned</h6>
        <ul className="mm-l">{PINNED.map(([k, l, q]) => <li style={st()} key={l}><button type="button" onClick={() => ask(q)}>{k === "ticks" ? <TickIco /> : <Ico k={k} />}<span>{l}</span></button></li>)}</ul>
        <h6 style={st()}>Chats</h6>
        <ul className="mm-l is-chats">
          {mine.map((c) => <li style={st()} key={c.id}><button type="button" onClick={() => open({ id: c.id })}><span>{c.title}</span></button></li>)}
          {EARLIER.map(([l, q]) => <li style={st()} key={l}><button type="button" onClick={() => ask(q)}><span>{l}</span></button></li>)}
        </ul>
      </div>
    </motion.div>
    <AnimatePresence>{more && (
      <motion.div key="more" className="mm-page" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", visualDuration: 0.38, bounce: 0.04 }}>
        <div className="mh-glow" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /></div>
        <header className="mm-page-h"><button type="button" className="nmc-menu" aria-label="Back" onClick={() => setMore(false)}>
          <svg width="18" height="18" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 7H2M6 3 2 7l4 4" /></svg></button><b>More</b><span /></header>
        <div className="mm-s">
          <ul className="mm-l">{MORE.map(([k, l, q]) => <li key={l}><button type="button" onClick={() => ask(q)}><Ico k={k} /><span>{l}</span></button></li>)}</ul>
          <h6>Teams</h6>
          <ul className="mm-l">{TEAMS.map(([c, l, sc]) => <li key={l}><button type="button" onClick={() => ask(l === "Sales" ? "Is the rest of Sales behind too?" : `How is ${l} doing?`)}><i className="mm-dot" style={{ background: c }} /><span>{l}</span>{sc != null && <em>{sc}</em>}</button></li>)}</ul>
        </div>
      </motion.div>)}</AnimatePresence>
  </>);
}

export function PhoneStage() {
  return (<div className="mx-stage"><div className="mx-phone"><MobileApp framed /></div>
    <p className="mx-stage-note">North Mobile · tap through it. <a href="#">Back to desktop</a></p></div>);
}
