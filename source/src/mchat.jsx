// North Mobile · chat — built from the Figma phone frames (pcIzcCZq3M7d94DmGATwaL, Page 2), not the desktop squeezed.
// Home is the chat: "What should we work on?" over the glow and dot field, the stack of things worth asking about, the Reply bar.
// Asking turns the screen into the thread: paper ground under a white fade, your bubble, North's answer, then the chart card.
// The card is the phone's own build of the desktop chart: a grey shell (#ededed, 8px corners) holding the paper surface
// (7px corners) inset 1px, so the surface's rounded bottom sits over the footer; the footer has the stacked inner shadows.
// Every chart answers your thumb: press and drag to read any day or tick, let go on it and "Ask North" hands that reading to North.
import { speak, hush } from "./voice.jsx";
import { readMeeting, readTask, readAct, MeetCard, SendCard, PlanCard, ReportCard, reportLine, landReport, getThis, titleOf, actLine, keepTask, dueLabel, CardEnter } from "./asks.jsx";
import { SPEC } from "./motion-spec.js";
import { dropTask } from "./booked.js";
import { dayAgenda, NOW_MIN, meetingPrep, meetingSaid } from "./meetings.jsx";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { C, SERIES, figFor, keepDates, curl, PAGE_CHART, ringFmt } from "./lib.js";
import { T } from "./mtune.js";
import { ArrBody } from "./marr.jsx";
import { Editable } from "./medit.jsx";
import { Field } from "./forms.jsx";
import { tOpen, tClose, ITEM, LIST, measure, MCTX } from "./mmotion.js";
import { motion, AnimatePresence, useDragControls } from "motion/react";
import { createPortal } from "react-dom";
import { Snug } from "./snug.jsx";
import { Toggle } from "./settings.jsx";
import { addUps, pick } from "./ups.js";
import { asked, askedKey, fileSum, FOCUS } from "./asked.js"; // one source with the desktop's chat
import { showFile, DeckCard, fileNamed } from "./files.jsx";
import { readOwner, arrive, useLate, READY, MADE_IN, LATE_FILE } from "./latedeck.js";
import { useRoutine, ROUTINES, routineSet, proposeDeckReview, proposeMondaySync, schedOf, isClock, docApprove, docDecline, docSave, syncNote, nextRun, OFTEN, WDAY, TIMES } from "./routines.jsx";
import { Pick } from "./mhealth.jsx";
import { TryIt, TryMove, TrySay } from "./tryit.jsx";
import { ANSWERS, answerFor, tickColor, VizPlot, TableCard, liveAnswer, useStream, localAnswer, namedAnswer, meaning, numberSaid, UPDATES, greetFor, watchSeed } from "./chat.jsx";
import { useWho } from "./seat.js";
import { MotionCtx } from "./visuals.jsx";
import { TAKES, Words, AGENT_IDS, CORE_IDS, takesFor, agentsIn, OrbStack, huddleFor } from "./agents.jsx";
import { DotSphere, LetterLight, prepItem, openPrep, takeItems, useGoalsState, standing } from "./goals.jsx";
import { AGENTS, Orb } from "./agents.jsx";
import { NorthLogo } from "./marks.jsx";
import { GOAL_TILES, GOAL_IDS } from "./goals.jsx";
import { PHOTOS } from "./photos.js";
import { arrData, MONTHS } from "./arr-data.js";
import { useSayList, useSayPage, addSayGlobal, sayToList, seen, TAKE, TODAY, planNow, planLine, dayLine, takePlan } from "./needs-voice.js";

const NAVY = C.navy, CORAL = C.coral, PURPLE = C.purple, EASE = [0.22, 1, 0.36, 1];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// charts build in the way the desktop cards do: one clock per chart, each mark starting a little after the one before it
export function usePlay(ms0, delay0) {
  const ms = ms0 ?? T.build, delay = delay0 ?? T.buildDelay;
  const [p, setP] = useState(0);
  useEffect(() => { let raf, t0; const f = (t) => { if (t0 == null) t0 = t; const v = clamp((t - t0 - delay) / ms); setP(v); if (v < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  return p;
}
export const st = (p, i, n, spread = T.spread) => { const t = clamp((p - (i / n) * spread) / (1 - spread)); return 1 - Math.pow(1 - t, 3); };

// ------------------------------------------------------------------ what each scripted answer gets on a phone (Figma frames 5, 6, 7)
// the footer's one action and who has a take on it; anything without a phone card yet answers in words
const PHONE = {
  outbound: { act: "Add to Monday’s agenda", take: ["riley", "Riley has a take on what moving an SDR costs."] },
  year: { act: "Run the scenario", take: ["calvin", "Calvin has a take on the churn risk in it."] },
  lanes: { act: "Add to Monday sync", take: ["riley", "Riley has a take on what the gap costs."] },
  arr: { act: "Run the scenario" },
  nrr: { act: "Draft the invites", take: ["calvin", "Calvin has a take on which one renews first."] },
};
const KINDS = ["trend", "ticks", "radial"];
const keyOf = (a) => Object.keys(ANSWERS).find((k) => ANSWERS[k] === a);

// ------------------------------------------------------------------ icons (16px on a 32px tap area unless noted)
const P = {
  export: "M8 2.5V10M5 7l3 3 3-3M3 11.5v1c0 .6.4 1 1 1h8c.6 0 1-.4 1-1v-1",
  share: "M10.5 4.5 8 2 5.5 4.5M8 2v8M4.5 7.5H4c-.6 0-1 .4-1 1v4c0 .6.4 1 1 1h8c.6 0 1-.4 1-1v-4c0-.6-.4-1-1-1h-.5",
  gchat: "M2.5 3.5h7a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H6l-2.2 1.8V9.5H2.5a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1ZM10.5 6h3a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-1v1.7L10.4 12H8.5a1 1 0 0 1-1-1v-.5",
  watch: "M7.2 10.2h1.6M2.1 9.7l1.4-5.1c.16-.6.7-1.05 1.35-1.05h.35c.62 0 1.1.5 1.1 1.1v3.75M13.9 9.7l-1.4-5.1c-.16-.6-.7-1.05-1.35-1.05h-.35c-.62 0-1.1.5-1.1 1.1v3.75",
};
const Ico = ({ k, c = C.ink }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[k]} />{k === "watch" && <><circle cx="4.6" cy="10.6" r="2.6" /><circle cx="11.4" cy="10.6" r="2.6" /></>}
  </svg>);
const Star = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true"><path d="M8 1.8 9.9 5.7l4.2.6-3.05 2.95.72 4.2L8 11.45 4.23 13.45l.72-4.2L1.9 6.3l4.2-.6Z" /></svg>;
const Expand = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" /></svg>;
const MenuIco = () => <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4.5 6.5h13M4.5 11h13M4.5 15.5h13" /></svg>;
const Bars = ({ c = "#fff" }) => <svg width="18" height="18" viewBox="0 0 18 18" fill={c} aria-hidden="true"><rect x="2" y="7.5" width="1.6" height="3" rx=".8" /><rect x="5.2" y="5" width="1.6" height="8" rx=".8" /><rect x="8.4" y="3" width="1.6" height="12" rx=".8" /><rect x="11.6" y="5" width="1.6" height="8" rx=".8" /><rect x="14.8" y="7.5" width="1.6" height="3" rx=".8" /></svg>;

// ------------------------------------------------------------------ shared chrome
// the header's corner: the menu, or, when you came here from another page (a question asked on the Dashboard, Your Day's
// "jobs moving"), the way back to it, in the same quiet circle. The menu is still a swipe away
const BackIco = () => <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>;
export const BackBtn = ({ onClick, className = "nmc-menu", label = "Back" }) => <button type="button" className={className} aria-label={label} onClick={onClick}><BackIco /></button>;
export const MenuBtn = ({ onClick, onBack, label = "Menu" }) => onBack ? <BackBtn onClick={onBack} /> : <button type="button" className="nmc-menu" aria-label={label} onClick={onClick}><MenuIco /></button>;

// the Reply bar (Figma 38:217): white, 6px corners, a hairline; + on the right, the navy voice button that becomes Send.
// Like desktop, the field grows as you write: line by line, upward (the bar is pinned to the bottom), to six lines, then it scrolls.
// The + and the voice/Send button stay on the bottom line, next to where you're typing.
// A button next to the field never takes the keyboard away. On iOS a tap on a button can move focus off the field, and the
// keyboard drops (then comes back for the next message, and the whole chat lurches twice). So the tap is handled on
// touchend, with the browser's own follow-up (the focus change and the click) cancelled; mouse and keyboard still click
export const keep = (fn) => ({
  onPointerDown: (e) => e.preventDefault(), onMouseDown: (e) => e.preventDefault(),
  onTouchEnd: (e) => { if (e.cancelable) e.preventDefault(); fn && fn(); },
  onClick: (e) => { fn && fn(); },
});
const BAR_MAX = 132; // six lines of text; the bar tops out at 162
// voice, as the North button has it: tap the voice button and the bar listens ("Listening…", then the words as they're
// heard, each one settling in); tap it again to send what it heard. The + turns into × to put it down without sending.
// With no microphone (or no answer from it) it hears a demo question, word by word
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const VOICE_DEMO = "Why is Outbound behind?", VOICE_ASK = "What do I need to do today?", VOICE_REPLY = "Go ahead."; // with no microphone: the question it hears, and the yes to North's
// the field's hint rolls through things to ask (desktop's Ask bar: one every 3.4s, each rolling up through a soft blur), and
// holds still while you're in the field. Type @ and the agents come up over the bar; pick one and their name is written in
const ROLL_MS = 3400;
function ReplyBar({ value, setValue, onSend, placeholder, phs, onFocus, onBlur, busy, onStop, quote, talk }) {
  const has = value.trim().length > 0 || !!quote, ref = useRef(null);
  const [inField, setInField] = useState(false), [pi, setPi] = useState(0);
  const P = phs && phs.length ? phs : [placeholder];
  useEffect(() => { setPi(0); }, [P[0]]);
  // the hint holds still: one line for where you are, never rolling
  const at = (value.match(/(?:^|\s)@(\w*)$/) || [])[1], atList = at == null ? [] : AGENT_IDS.filter((id) => id.startsWith(at.toLowerCase()));
  // a name picked after @. In the field, it goes in as an edit (the browser's own insertText), so iOS's keyboard, which keeps
  // its own copy of the word you're typing, follows along instead of putting "@mar" back. Out of the field, it's written in
  const pickAt = (id) => { const next = value.replace(/@(\w*)$/, `@${AGENTS[id].n} `), e = ref.current;
    if (e && document.activeElement === e) { try { const r = document.createRange(); r.selectNodeContents(e); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      if (document.execCommand("insertText", false, next)) { setValue(next); return; } } catch (x) {} }
    setValue(next); if (e && document.activeElement !== e) e.focus({ preventScroll: true }); };
  // a row of the picker answers whichever of finger up, pointer up or click arrives first, once
  const lastPick = useRef(0), picked = (id) => { const t = Date.now(); if (t - lastPick.current < 450) return; lastPick.current = t; pickAt(id); };
  const pickRow = (id) => ({ onPointerDown: (e) => e.preventDefault(), onMouseDown: (e) => e.preventDefault(),
    onPointerUp: (e) => { if (e.pointerType !== "mouse") setTimeout(() => picked(id), 0); }, onTouchEnd: (e) => { if (e.cancelable) e.preventDefault(); picked(id); }, onClick: () => picked(id) });
  const [voice, setVoice] = useState(false), [heard, setHeard] = useState(""), v = useRef({});
  const send = () => { if (atList.length) { picked(atList[0]); return; } if (has && !busy) onSend(value.trim()); };
  const listen = (say = talk ? VOICE_ASK : VOICE_DEMO) => { const V = v.current; V.h = ""; setHeard(""); setVoice(true);
    const demo = () => { if (V.demo || V.h || !V.on) return; const w = say.split(" "); let k = 0;
      V.demo = setInterval(() => { k++; V.h = w.slice(0, k).join(" "); setHeard(V.h); if (k >= w.length) { clearInterval(V.demo); } }, 230); };
    V.on = true;
    if (SR) try { const r = new SR(); r.interimResults = true; r.continuous = true; r.lang = "en-US";
      r.onresult = (e) => { clearInterval(V.demo); V.demo = null; V.h = [...e.results].map((q) => q[0].transcript).join(" ").trim(); setHeard(V.h); };
      r.onerror = demo; r.start(); V.rec = r; } catch (e) {}
    setTimeout(demo, SR ? 700 : 260); };
  const quiet = (go) => { const V = v.current, x = (V.h || "").trim(); V.on = false; clearInterval(V.demo); V.demo = null; if (V.rec) { try { V.rec.stop(); } catch (e) {} V.rec = null; }
    setVoice(false); setHeard(""); if (go && x && !busy) said(x); };
  // talking with North (desktop's VoiceLayer, the same answers): a question said into the bar is answered out loud. North's words come
  // on in the bar as it says them, lighting what they're about on the card, then the bar listens for your reply by itself; tap it while
  // North talks and it stops and listens to you. "Undo that" puts back what the last answer cleared (Seth, Dec 21: "do all the phone stuff")
  const [nl, setNl] = useState(null), nlBox = useRef(null), [nlOver, setNlOver] = useState(false); // North's line, while it talks; longer than the bar
  useLayoutEffect(() => { const b = nlBox.current; setNlOver(!!(b && b.firstChild && b.firstChild.scrollWidth > b.clientWidth + 1)); }, [nl]);
  const stopTalk = () => { const V = v.current; (V.tm || []).forEach(clearTimeout); V.tm = []; V.talk = false; hush(); setNl(null); dispatchEvent(new CustomEvent("north:voice-hi", { detail: null })); };
  const play = (segs) => new Promise((done) => { const V = v.current; V.talk = true; V.tm = V.tm || []; let at = 0; const T = (ms, f) => V.tm.push(setTimeout(f, (at += ms)));
    segs.forEach((g, n) => { const w = g.text.split(" ");
      T(n ? 380 : 0, () => { setNl(""); speak(g.text); if ("hi" in g) dispatchEvent(new CustomEvent("north:voice-hi", { detail: g.hi })); });
      w.forEach((_, i) => T(i === 0 ? 120 : 250 + Math.min(110, w[i - 1].length * 11) + (/[,:]$/.test(w[i - 1]) ? 170 : /[.?]$/.test(w[i - 1]) ? 300 : 0), () => setNl(w.slice(0, i + 1).join(" ")))); });
    T(800, () => { V.talk = false; setNl(null); dispatchEvent(new CustomEvent("north:voice-hi", { detail: null })); done(); }); });
  const hear = (ask) => { v.current.ask = ask; listen(VOICE_REPLY); };
  const cut = () => { const V = v.current; if (!V.talk) return false; const a = V.pend; V.pend = null; stopTalk(); if (a) hear(a); else listen(); return true; };
  const said = (x) => { const V = v.current, a = V.ask; V.ask = null;
    if (/^(undo|undo that|undo it|take (that|it) back|put (it|them|that) back)[.!]?$/i.test(x)) { const e = new CustomEvent("north:voice-undo", { detail: { done: null }, cancelable: true });
      if (!dispatchEvent(e)) { toast(e.detail.done || "Undone"); return; } }
    const r = a && a(x);
    if (r) { if (r.did && !r.say) toast(r.did); if (r.say) (V.tm = V.tm || []).push(setTimeout(() => play([{ text: r.say }]).then(() => { if (r.more) hear(a); }), 700)); return; }
    if (talk) { window.__northVoiceAsk = Date.now(); V.wait = true; } onSend(x); };
  useEffect(() => { if (!talk) return; const h = (e) => { const V = v.current; if (!V.wait || !e.detail) return; V.wait = false;
      const { segs, ask } = e.detail; V.pend = ask || null; play(segs).then(() => { V.pend = null; if (ask) hear(ask); }); };
    addEventListener("north:voice-reply", h); return () => removeEventListener("north:voice-reply", h); }, [talk]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { quiet(false); stopTalk(); }, []);
  return (
    // not a <form>, and the field opts out of AutoFill: iOS Safari puts its passwords / cards / address strip over the keyboard
    // for form fields, which a chat box never needs
    <div className={`nmc-bar${voice || nl != null ? " is-voice" : ""}${nl != null ? " is-north" : ""} has-ph`} role="group" onPointerDown={nl != null ? (e) => { e.preventDefault(); cut(); } : undefined}>
      <AnimatePresence>{atList.length > 0 && !voice && <motion.div key="at" className="nmc-at" role="listbox" aria-label="Bring in an agent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.1 }}>
        {atList.map((id, i) => <motion.button key={id} type="button" role="option" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay: i * 0.035 }} {...pickRow(id)}>
          <Orb id={id} size={22} /><b>{AGENTS[id].n}</b><small>{AGENTS[id].role}</small></motion.button>)}</motion.div>}</AnimatePresence>
      <Editable ref={ref} className="nmc-ed" value={value} onChange={setValue} onEnter={send} placeholder={P[0]} onFocus={(e) => { setInField(true); onFocus && onFocus(e); }} onBlur={(e) => { setInField(false); onBlur && onBlur(e); }} />
      {!value && !voice && nl == null && <AnimatePresence mode="popLayout" initial={false}><motion.span key={P[pi] + pi} className="nmc-ph" aria-hidden="true" initial={{ y: 12, opacity: 0, filter: "blur(3px)" }} animate={{ y: 0, opacity: 1, filter: "blur(0px)" }} exit={{ y: -12, opacity: 0, filter: "blur(3px)" }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.05 }}>{P[pi]}</motion.span></AnimatePresence>}
      {/* North talking: its words come on as it says them, the newest at the right, the start sliding off the left */}
      <AnimatePresence>{nl != null && !voice && <motion.span key="north" ref={nlBox} className={`nmc-heard is-north${nlOver ? " is-over" : ""}`} aria-live="polite" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }} transition={{ duration: 0.24, ease: EASE }}>
        <span className="nmc-nl">{(nl || "").split(" ").filter(Boolean).map((w, i) => <span key={i} className="mhm-w">{w}&nbsp;</span>)}</span></motion.span>}</AnimatePresence>
      <AnimatePresence>{voice && <motion.span key="heard" className="nmc-heard" aria-live="polite" initial={{ opacity: 0, x: -8, filter: "blur(3px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(3px)", transition: { duration: 0.16 } }} transition={{ duration: 0.32, ease: EASE }}>
        {heard ? heard.split(" ").map((w, i) => <span key={i} className="mhm-w">{w}&nbsp;</span>) : <em>Listening…</em>}</motion.span>}</AnimatePresence>
      <span className="nmc-bar-b">
        {/* buttons never take focus from the field, so sending keeps the keyboard up (as in Claude) */}
        <motion.button type="button" className="nmc-bar-add" aria-label={nl != null ? "Stop North talking" : voice ? "Stop listening" : "Add a file"} animate={{ rotate: voice || nl != null ? 45 : 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }}
          {...keep(() => { if (nl != null) { v.current.pend = null; stopTalk(); return; } if (voice) quiet(false); else pickFiles(); })}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M7 1.5v11M1.5 7h11" /></svg></motion.button>
        <motion.button type="button" className="nmc-bar-go" aria-label={nl != null ? "Talk over North" : busy ? "Stop" : voice ? "Send what you said" : has ? "Send" : "Talk"} whileTap={{ scale: 0.92 }}
          {...keep(() => { if (cut()) return; if (busy) { onStop && onStop(); return; } if (voice) { quiet(true); return; } if (has) send(); else listen(); })}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={nl != null || voice ? "w" : busy ? "x" : has ? "s" : "v"} style={{ display: "grid" }} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.16 }}>
              {nl == null && !voice && busy ? <i className="nmc-stop" /> : voice || nl != null ? <span className="mhm-wv">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ "--i": i }} />)}</span> : has ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg> : <Bars />}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </span>
    </div>);
}

// an agent's face: the same face the desktop chat and the Figma frames use (Face/Riley, Face/Orin)
const AgentFace = ({ ag, size = 20 }) => <span className="nmc-face" style={{ width: size, height: size }}><Orb id={ag} size={size} /></span>;

// ------------------------------------------------------------------ the card: shell, surface, footer
function Card({ k, c, onAsk, onAct, onExpand, topic }) {
  return (
    <div className="nmc-card">
      <div className="nmc-surf">
        <div className="nmc-head"><h4>{c.title}</h4><span className="nmc-hi"><PinBtn title={c.title} /><button type="button" aria-label="Open full screen" onClick={(e) => onExpand && onExpand(e.currentTarget.closest(".nmc-card"))}><Expand /></button></span></div>
        <p className="nmc-sub">{c.sub}</p>
        <Plot c={c} onAsk={onAsk} />
      </div>
      <Foot k={k} c={c} onAct={onAct} onAsk={onAsk} topic={topic} />
    </div>);
}

// the star pins the chart to Home (it fills, and says so)
function PinBtn({ title }) { const [on, setOn] = useState(false);
  return <motion.button type="button" aria-label={on ? "Unpin from Dashboard" : "Pin to Dashboard"} aria-pressed={on} className={on ? "is-on" : ""} whileTap={{ scale: 0.88 }} onClick={() => { setOn(!on); toast(on ? "Taken off Dashboard" : "Pinned to Dashboard"); }}><Star /></motion.button>; }
// a card's footer: Export (a real CSV), Share (the phone's own sheet), Google Chat (where to post it), Watch
// the footer: the one action, then export / share / Google Chat / watch. The same footer pins to the bottom of the full view.
function Foot({ k, c, onAct, onAsk, topic, className = "nmc-foot" }) {
  const WC = React.useContext(WatchCtx);
  const tray = c && c.tray, ph = PHONE[k] ? PHONE[k] : tray ? { act: tray.button, q: tray.q, open: tray.open } : {};
  const [done, setDone] = useState(false), [own, setOwn] = useState(false);
  // watching is the chat's (a subject you watch gets updates posted into the thread); a card with no subject keeps its own
  const watch = WC && topic ? WC.watched.has(topic) : own;
  const setWatch = (v) => { if (WC && topic) WC.toggle(topic); else { setOwn(v); toast(v ? "Watching. North posts here when it moves" : "Stopped watching"); } };
  return (
      <div className={className}>
        <AnimatePresence mode="popLayout" initial={false}>
          {c && c.kind === "try" ? <span key="try"><TryMove k={c.try} phone /></span> : !ph.act && watch ? <motion.button key="w" type="button" className="nmc-watching" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.26, ease: EASE }} onClick={() => setWatch(false)}><Ico k="watch" c={NAVY} />Watching</motion.button>
          : !ph.act ? <span key="n" /> : done ? <motion.span key="d" className="nmc-done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: EASE }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 6.5 4.5 9.5 10.5 2.5" /></svg>{ph.act}</motion.span>
            : <motion.button key="b" type="button" className="nmc-btn" whileTap={{ scale: 0.97 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} onClick={() => { if (ph.open && onAsk) { onAsk({ open: ph.open }); return; } if (ph.q && onAsk) { onAsk(ph.q); return; } setDone(true); onAct && onAct(ph.act); }}>{ph.act}</motion.button>}
        </AnimatePresence>
        <span className="nmc-acts">{[...(c && c.kind === "try" ? [] : ["export"]), "share", ...(c && c.kind === "try" ? [] : ["gchat"]), ...(!ph.act && watch ? [] : ["watch"])].map((a) => <motion.button key={a} type="button" whileTap={{ scale: 0.88 }} className={a === "watch" && watch ? "is-on" : ""} aria-pressed={a === "watch" ? watch : undefined}
          aria-label={{ export: "Export", share: "Share", gchat: "Google Chat", watch: watch ? "Watching" : "Watch" }[a]}
          onClick={() => { if (a === "watch") setWatch(!watch); else if (a === "export") exportCsv(c); else if (a === "gchat") gchat(c); else share(c); }}><Ico k={a} /></motion.button>)}</span>
      </div>);
}

// an opened view's foot is the chat itself: the Reply bar, already about this thing (what you type opens the chat with it,
// and the chat knows what it's about). Its one next move sits above the bar as a chip: tap it and it's done, with Undo
// noBar: a page whose foot holds only its move (a ranking's Send Sam the list), so the list keeps the room (Seth, Dec 21: "just have the
// button no chat bar the scroll will be so tight")
export function AskFoot({ about, act, onAct, onSend, placeholder, top, noBar }) {
  const [txt, setTxt] = useState(""), [done, setDone] = useState(false);
  const short = about.length > 18 ? about.slice(0, 17).replace(/[\s·,:–-]+\S*$/, "") + "…" : about;
  return (
    <div className="nmc-full-foot nmc-askfoot">
      {top}
      {act && <div className="nmc-chiprow">
        <AnimatePresence mode="popLayout" initial={false}>
          {done ? <motion.span key="d" className="nmc-chip is-done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: EASE }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 6.5 4.5 9.5 10.5 2.5" /></svg>{act.done || act.l}
              <button type="button" className="nmc-link" onClick={() => { setDone(false); onAct && onAct(false); }}>Undo</button></motion.span>
            : <motion.button key="b" type="button" className="nmc-chip" whileTap={{ scale: 0.97 }} exit={{ opacity: 0, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }} onClick={() => { setDone(true); onAct && onAct(true); }}>{act.l}</motion.button>}
        </AnimatePresence></div>}
      {/* "do it", "not now", "next", "back", said or typed here, work the page it's on (needs-voice.js); anything else is asked */}
      {!noBar && <div style={{ position: "relative" }}><Toast /><ReplyBar value={txt} setValue={setTxt} onSend={(t) => { const said = sayToList(t); if (said) { setTxt(""); document.activeElement && document.activeElement.blur && document.activeElement.blur(); if (!seen(said)) toast(said); return; } onSend(t); }} placeholder={placeholder || `Ask about ${short}`} /></div>}
    </div>);
}
// what you can do with any opened view (export, share, Google Chat, watch): up top beside the close, out of the way of the chat
export function ViewActs({ title, c }) { const [w, setW] = useState(false), card = c || { title };
  return <span className="nmc-vacts"><button type="button" aria-label="Export" onClick={() => exportCsv(card)}><Ico k="export" /></button>
    <button type="button" aria-label="Share" onClick={() => share(card)}><Ico k="share" /></button>
    <button type="button" aria-label="Google Chat" onClick={() => gchat(card)}><Ico k="gchat" /></button>
    <button type="button" aria-label={w ? "Watching" : "Watch"} aria-pressed={w} className={w ? "is-on" : ""} onClick={() => { setW(!w); toast(w ? "Stopped watching" : "Watching. North posts in your chat when it moves"); }}><Ico k="watch" /></button></span>; }

function DeskViz({ c }) { const p = usePlay(); return <MotionCtx.Provider value={MCTX}><div className="nmc-desk">{c.kind === "table" ? <TableCard c={c} rich /> : <VizPlot c={c} p={p} />}</div></MotionCtx.Provider>; }
// kind "page": a company number asked for by name brings its own tile's chart (mhome.jsx draws it), as the desktop's answer does
const Plot = ({ c, onAsk, full }) => c.kind === "page" ? <div className="mhd-chart nmc-page">{PAGE_CHART.render && PAGE_CHART.render(c.id)}</div> : c.kind === "try" ? <TryIt k={c.try} phone /> : c.kind === "viz" && c.viz === "arr" ? <ArrBars c={c} onAsk={onAsk} full={full} /> : c.kind === "viz" || c.kind === "table" ? <DeskViz c={c} /> : c.kind === "trend" ? <Trend c={c} onAsk={onAsk} full={full} /> : c.kind === "ticks" ? <Ticks c={c} onAsk={onAsk} full={full} /> : <Ring c={c} onAsk={onAsk} />;

// the number and its callout, unboxed, on the number's baseline (Figma 293:1568)
const Big = ({ c, full }) => (
  <div className={`nmc-big${full ? " is-full" : ""}`}><b>{c.big}</b>{c.chip && <span className={`nmc-call is-${c.chip[0]}`}>{c.chip[0] === "up" ? "↗" : "↘"} {c.chip[1]}</span>}</div>);

// a flag that reads what your thumb is on; let go and it offers to ask about it
// stem: { x0, x1 } when the flag sits on a bar's stem (the daily chart): it takes the side with room, its joining corner square,
// and it doesn't slide, so bar, stem and flag read as one unit
export function Flag({ x, W, text, ask, tone, onAsk, stem }) {
  const ref = useRef(null), [w, setW] = useState(0);
  useEffect(() => { if (ref.current) setW(ref.current.offsetWidth); }, [text, ask]);
  const onLeft = stem && stem.x1 - w >= 0 && stem.x0 > W * 0.5;
  const left = stem ? (onLeft ? stem.x1 - w : Math.min(stem.x0, W - w)) : clamp(x - w / 2, 0, Math.max(0, W - w));
  return (
    <motion.button type="button" ref={ref} className={`nmc-flag is-${tone}${stem ? (onLeft ? " is-jr" : " is-jl") : ""}`} initial={false} animate={{ x: left }} transition={stem ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 44 }}
      onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); if (ask) onAsk(); }} tabIndex={ask ? 0 : -1}>
      {text}{ask && <em>Ask North</em>}
    </motion.button>);
}

// press, drag, let go: one hook for every chart. i is what's under the thumb while it's down; held is what you let go on.
export function useScrub(count, toIndex) {
  const [i, setI] = useState(null), [held, setHeld] = useState(null), down = useRef(false), el = useRef(null), start = useRef(null), moved = useRef(false);
  const at = (e) => toIndex(e, e.currentTarget.getBoundingClientRect());
  // a reading you let go on stays until you're done with it: tap the same mark again, tap anywhere off the chart, or scroll
  useEffect(() => { if (held == null) return;
    const off = (e) => { if (el.current && !el.current.contains(e.target)) setHeld(null); };
    const sc = () => setHeld(null);
    addEventListener("pointerdown", off, true); addEventListener("scroll", sc, true);
    return () => { removeEventListener("pointerdown", off, true); removeEventListener("scroll", sc, true); }; }, [held]);
  return {
    i, held, reading: i ?? held, clear: () => { setI(null); setHeld(null); },
    bind: {
      onPointerDown: (e) => { down.current = true; el.current = e.currentTarget; moved.current = false; e.currentTarget.setPointerCapture(e.pointerId); const v = at(e); start.current = held === v ? v : null; setI(v); setHeld(null); },
      onPointerMove: (e) => { if (down.current) { const v = at(e); if (v !== start.current) moved.current = true; setI(v); } },
      onPointerUp: (e) => { if (!down.current) return; down.current = false; const v = at(e); setI(null); setHeld(start.current === v && !moved.current ? null : v); },
      onPointerCancel: () => { down.current = false; setI(null); },
    },
  };
}

// trend · daily booked: 45 bars, 3 wide on a 7 pitch, one purple; the day it changed is its bar in salmon (as on desktop)
function Trend({ c, onAsk, full }) {
  const N = 45, W = full ? 353 : 317, H = full ? 132 : 120, FLAG = 22, bw = 3, pitch = (W - bw) / (N - 1);
  const vals = useMemo(() => Array.from({ length: N }, (_, i) => {
    const t = (i / (N - 1)) * (c.series.length - 1), a = Math.floor(t), b = Math.min(c.series.length - 1, a + 1), k = t - a, u = (i / (N - 1)) * 96;
    return c.series[a] + (c.series[b] - c.series[a]) * k + Math.sin(u * 1.7) * 1.2 + Math.sin(u * 0.53) * 1.6;
  }), [c]);
  const max = Math.max(...vals), markI = Math.round((c.mark.at / (c.series.length - 1)) * (N - 1));
  const dayOf = (i) => `Oct ${1 + Math.floor((i / (N - 1)) * 26)}`, valOf = (i) => `$${(vals[i] * 0.31).toFixed(1)}K`;
  const s = useScrub(N, (e, r) => clamp(Math.round(((e.clientX - r.left) / r.width) * W / pitch), 0, N - 1));
  const r = s.reading, reading = r != null && r !== markI, at = r ?? markI, xOf = (i) => i * pitch + bw / 2;
  const p = usePlay();
  const hOf = (i) => (vals[i] / max) * (H - FLAG - 8) * st(p, i, N);
  return (
    <div className="nmc-plotwrap">
      <Big c={c} full={full} />
      <div className="nmc-trend" {...s.bind} style={{ height: H }}>
        <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label={`${c.title}, daily`}>
          {vals.map((v, i) => { const h = hOf(i), on = i === at, isMark = i === markI;
            return <rect key={i} x={i * pitch} y={H - h} width={bw} height={h} fill={isMark ? CORAL : PURPLE} opacity={r != null && !on ? 0.42 : 1} style={{ transition: "opacity .15s" }} />; })}
          {/* the bar runs straight up into its flag: same colour, same width, one unit */}
          <rect x={xOf(at) - bw / 2} y={FLAG} width={bw} height={p > 0.7 ? Math.max(0, H - FLAG - hOf(at)) : 0} fill={at === markI ? CORAL : PURPLE} />
          <rect x="0" y={H - 0.5} width={W} height="1" fill={C.line} />
        </svg>
        {p > 0.7 && <Flag x={xOf(at)} W={W} tone={at === markI ? "mark" : "unit"} stem={{ x0: xOf(at) - bw / 2, x1: xOf(at) + bw / 2 }}
          text={reading ? `${dayOf(r)} · ${valOf(r)}` : c.mark.label} ask={s.held != null} onAsk={() => onAsk({ quote: `${c.title} · ${reading ? `${dayOf(r)} · ${valOf(r)}` : c.mark.label}` })} />}
      </div>
      {full && <div className="nmc-axis"><span>Oct 1</span><span style={{ left: `${(xOf(markI) / W) * 100}%` }}>Oct 14</span><b>Today</b></div>}
      {!full && c.made ? <div className="nmc-rows nmc-made"><h5>{c.rowsTitle}</h5><Ring c={c.made} onAsk={onAsk} /></div> : !full && c.rows && <Rows p={p} title={c.rowsTitle} rows={c.rows} colors={() => Array(10).fill(PURPLE)} onAsk={(l, v) => onAsk({ quote: `${c.title} · ${l} · ${v}` })} />}
    </div>);
}
const mixHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };

// rows under a chart: label · 10 small ticks · value; tap one to light its share, tap again to ask about it
function Rows({ title, rows, colors, active, setActive, onAsk, lead = null, p = 1 }) {
  const [own, setOwn] = useState(null); const act = setActive ? active : own, set = setActive || setOwn;
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <div className="nmc-rows">{title && <h5>{title}</h5>}
      {rows.map(([l, f, v], ri) => { const n = Math.max(1, Math.round((f / max) * 10)), cols = colors(ri, n);
        return (
          <button type="button" key={l} className={`nmc-row${act === ri || (act == null && lead === ri) ? " is-on" : ""}${act != null && act !== ri ? " is-dim" : ""}${act == null && lead != null && lead !== ri ? " is-quiet" : ""}`} onClick={() => (act === ri ? onAsk(l, v) : set(ri))}>
            <span>{l}</span>
            <i className="nmc-mini">{Array.from({ length: 10 }, (_, j) => <i key={j} style={j < n && st(p, j + ri * 3, 10 + rows.length * 3, 0.7) > 0.5 ? { background: cols[j], borderColor: "transparent" } : null} />)}</i>
            <b style={{ color: figFor(cols[0]) }}>{v}</b>{/* a figure beside its ticks takes their colour (figFor; lint 30 found the phone's opened tile in graphite) */}
          </button>);
      })}
    </div>);
}

// ticks · progress: 32 ticks, 6 wide on a 10 pitch, 64 tall (Figma 283:1465), coral → purple → teal; each row owns its stretch
function Ticks({ c, onAsk, full }) {
  const N = 32, W = 317, tw = 6.03, pitch = (W - tw) / (N - 1), on = Math.round(c.fill * N);
  const tot = c.rows.reduce((a, r) => a + r[1], 0);
  let acc = 0; const span = c.rows.map(([, f]) => { const a = Math.round((acc / tot) * on); acc += f; return [a, Math.round((acc / tot) * on)]; });
  const rowOf = (i) => span.findIndex(([a, b]) => i >= a && i < b);
  const [act, setAct] = useState(null), p = usePlay();
  const s = useScrub(N, (e, r) => clamp(Math.round((((e.clientX - r.left) / r.width) * W - tw / 2) / pitch), 0, N - 1));
  useEffect(() => { if (s.reading != null) { const k = rowOf(s.reading); if (k >= 0) setAct(k); } }, [s.reading]);
  const partCol = (ri) => SERIES[Math.max(0, Math.min(SERIES.length - 1, ri))]; // solid navy steps, as desktop
  const colors = (ri) => Array(10).fill(partCol(ri));
  return (
    <div className="nmc-plotwrap">
      <Big c={c} full={full} />
      <div className="nmc-ticks" {...s.bind}>
        <svg width="100%" height="64" viewBox={`0 0 ${W} 64`} preserveAspectRatio="none" aria-label={c.title} style={{ overflow: "visible" }}>
          {Array.from({ length: N }, (_, i) => { const lit = i < on, mine = rowOf(i) === act;
            const g = lit ? st(p, i, N, 0.7) : 1;
            return <rect key={i} x={i * pitch} y={64 - 64 * g} width={tw} height={64 * g} rx="1" fill={lit ? partCol(rowOf(i)) : C.paper} stroke={lit ? "none" : C.line} opacity={act == null || mine ? 1 : 0.32}
              className={`nmc-grow${lit && mine && s.reading != null ? " is-up" : ""}`} style={{ "--d": s.reading != null ? Math.abs(i - s.reading) : 0 }} />; })}
        </svg>
      </div>
      {!full && <Rows rows={c.rows.map(([l, f, v]) => [l, f, v])} colors={colors} p={p} active={act} setActive={setAct} lead={0} onAsk={(l, v) => onAsk({ quote: `${c.title} · ${l} · ${v}` })} />}
    </div>);
}

// radial · split: 94 spokes in a 120 donut (Figma 280:1454), each part its run clockwise from twelve; the key beside it
function Ring({ c, onAsk }) {
  const N = 94, R = 60, ri = 28, gapA = 0.012;
  let acc = 0; const parts = c.parts.map(([l, v, col]) => { const a = Math.round((acc / c.whole) * N); acc += v; return { l, v, col, a, b: Math.round((acc / c.whole) * N) }; });
  const restV = c.whole - parts.reduce((t, q) => t + q.v, 0), restA = parts[parts.length - 1].b;
  const all = [...parts, ...(c.rest || restV > 0.5 ? [{ l: c.rest ? c.rest[0] : "The rest", v: restV, col: c.restCol || C.tray, key: c.restCol || C.edge, a: restA, b: N, rest: true }] : [])];
  const [act, setAct] = useState(null), p = usePlay();
  const fmt = ringFmt(c);
  const step = (Math.PI * 2) / N;
  const wedge = (i, e = 1) => { const ro = ri + (R - ri) * (0.35 + 0.65 * e), a0 = i * step + gapA, a1 = (i + 1) * step - gapA, P = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
    return `M${P(ri, a0)}L${P(ro, a0)}A${ro} ${ro} 0 0 1 ${P(ro, a1)}L${P(ri, a1)}A${ri} ${ri} 0 0 0 ${P(ri, a0)}Z`; };
  const s = useScrub(N, (e, r) => { const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2); return Math.floor((((Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * N) % N; });
  useEffect(() => { if (s.reading != null) setAct(all.findIndex((q) => s.reading >= q.a && s.reading < q.b)); }, [s.reading]);
  return (
    <div className="nmc-ringwrap">
      <div className="nmc-ring" {...s.bind}>
        <svg width="120" height="120" viewBox="-60 -60 120 120" aria-label={c.title}>
          {all.map((q, k) => <g key={q.l} opacity={act == null || act === k ? 1 : 0.3} style={{ transition: "opacity .2s" }}>
            {Array.from({ length: q.b - q.a }, (_, j) => { const e = st(p, q.a + j, N, 0.7); return <path key={j} d={wedge(q.a + j, e)} fill={q.col} opacity={e} />; })}</g>)}
        </svg>
      </div>
      <ul className="nmc-key">{all.map((q, k) => (
        <li key={q.l} className={`${q.rest ? "is-rest" : ""}${act != null && act !== k ? " is-dim" : ""}`} style={{ opacity: clamp((p - 0.45 - k * 0.08) / 0.3), transition: "none" }}>
          <button type="button" onClick={() => (act === k ? onAsk({ quote: `${c.title} · ${q.l} · ${fmt(q.v)}` }) : setAct(k))}>
            <i style={{ background: q.key || q.col }} /><b>{fmt(q.v)}</b><u /><span>{q.l}</span></button></li>))}
      </ul>
    </div>);
}

// ------------------------------------------------------------------ ARR movement (Figma 176:958, Home)
// Ending ARR by month, the whole year, from desktop's numbers (arr-data.js): closed months navy, October to date lighter,
// November and December the plan, dotted. The plan line dotted coral with its label; $5M gridlines. Built to the frame's
// geometry (317 × 200 plot: $0 on y178 since Dec 24, 3.8px per $1M, bars 13.7 wide on a 22.9 pitch from x46.6). Drag to read a month.
export function ArrBars({ c, onAsk, full, d, noBig }) {
  const A = d || arrData("all", "2026"), G = A.cols.map((q) => q.g), NOW = G.indexOf("live"), hasPlan = G.includes("plan"), plan = A.end[11];
  // drawn at the width it has: the frame's 317 (353 full) only until it's measured. Stretched with preserveAspectRatio="none", a
  // narrow phone squeezed its words (9px months at 360) and a wide one stretched them
  const box = useRef(null), [cw, setCw] = useState(full ? 353 : 317);
  useLayoutEffect(() => { const el = box.current; if (!el) return; const set = () => { const w = Math.round(el.clientWidth); if (w > 0) setCw(w); }; set(); const ro = new ResizeObserver(set); ro.observe(el); return () => ro.disconnect(); }, []);
  // the labels keep the frame's column (40 wide, bars from 46.6) and the twelve bars share what's left (22.9 pitch, 13.7 wide, 4.8 to
  // the right edge at 317), so a narrow phone neither squeezes the words nor pushes $40M off the card
  const W = cw, H = 200, base = 178, x0 = 46.6, pitch = (W - 4.8 - x0) / (11 + 13.7 / 22.9), bw = pitch * (13.7 / 22.9), L = 40;
  // the scale: from $0, so a bar's length is its number (Seth, Dec 24); $0–$40M at 3.8px per $1M, and other segments and years find their steps the same way
  const mx = Math.max(...A.end), step = [0.5, 1, 2, 5, 10].find((q) => mx / q <= 4.2) || 10;
  const lo = 0, hi0 = Math.round(mx / step) * step, hi = hi0 < mx - step * 0.3 ? Math.ceil(mx / step) * step : hi0;
  const ppm = 152 / (hi - lo), yOf = (v) => base - (v - lo) * ppm;
  const grid = []; for (let v = lo; v <= hi + 1e-9; v += step) grid.push(+v.toFixed(2));
  const fx = (v) => (!v ? "$0" : step < 1 ? `$${v.toFixed(1)}M` : `$${v}M`);
  const p = usePlay();
  const s = useScrub(12, (e, r) => clamp(Math.floor((((e.clientX - r.left) / r.width) * W - x0 + (pitch - bw) / 2) / pitch), 0, 11));
  const r = s.reading, xOf = (i) => x0 + i * pitch + bw / 2;
  const lab = (i) => { const v = A.end[i]; return G[i] === "act" ? `${MONTHS[i]} · $${v.toFixed(2)}M` : G[i] === "live" ? `${MONTHS[i]} so far · $${v.toFixed(2)}M` : `${MONTHS[i]} plan · $${v.toFixed(2)}M`; };
  const big = NOW >= 0 ? NOW : G.lastIndexOf("act") >= 0 ? G.lastIndexOf("act") : 11;
  return (
    <div className="nmc-plotwrap is-arr">
      {!noBig && <div className={`nmc-big is-arr${full ? " is-full" : ""}`}><b>${A.end[big].toFixed(2)}M</b></div>}
      <div className="nmc-arr" ref={box} {...s.bind} style={{ height: H }}>
        <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-label="Ending ARR by month">
          {grid.slice(1).map((v) => <rect key={v} x={L} y={yOf(v) - 0.25} width={W - L} height="0.5" fill={C.line} />)}
          <rect x={L} y={base - 0.25} width={W - L} height="0.5" fill={C.edge} />
          {grid.map((v) => <text key={v} x={34} y={yOf(v) + 4} fontSize="12" fontWeight="500" textAnchor="end" fill={C.mute}>{fx(v)}</text>)}
          {hasPlan && <><line x1={L} x2={W} y1={yOf(plan)} y2={yOf(plan)} stroke={C.coral} strokeWidth="1" strokeDasharray="0.1 2.6" strokeLinecap="round" />
            <text x={45} y={Math.max(12, yOf(plan) - 8)} fontSize="12" fontWeight="600" fill={C.coral}>Plan ${plan.toFixed(2)}M</text></>}
          {A.end.map((v, i) => { const g = st(p, i, 12, 0.5), h = (base - yOf(v)) * g, x = x0 + i * pitch, y = base - h, on = r === i, dim = r != null && !on;
            return G[i] === "plan"
              ? <rect key={i} x={x + 0.4} y={y + 0.4} width={bw - 0.8} height={Math.max(0, h - 0.8)} fill={C.paper} stroke={on ? NAVY : "rgba(9,53,85,.8)"} strokeWidth="0.8" strokeDasharray="0.1 2.05" strokeLinecap="round" opacity={dim ? 0.4 : 1} />
              : <rect key={i} x={x} y={y} width={bw} height={h} fill={on ? NAVY : G[i] === "live" ? C.mtd : C.navyFill} opacity={dim ? 0.4 : 1} className={`nmc-grow${on ? " is-wide" : ""}`} />; })}
          {MONTHS.map((m, i) => <text key={"m" + i} x={xOf(i)} y={195} fontSize="10" textAnchor="middle" fontWeight={i === NOW ? 600 : 400} fill={i === NOW ? NAVY : C.ink}>{m[0]}</text>)}
        </svg>
        {r != null && <Flag x={xOf(r)} W={W} tone="read" text={lab(r)} ask={s.held != null} onAsk={() => onAsk({ quote: `ARR movement · ${lab(r)}` })} />}
      </div>
      <p className="nmc-legend">{G.includes("act") && <span><i className="is-end" />Ending ARR</span>}{NOW >= 0 && <span><i className="is-mtd" />Month to date</span>}{hasPlan && <span><i className="is-plan" />Plan</span>}</p>
    </div>);
}

// ------------------------------------------------------------------ full screen (Figma 306:1526)
// The card opened to the whole screen: × stays put top right over a short paper fade, the chart at full width with its axis,
// the numbers behind it in a 2 × 2 grid, then the rows they came from; the footer pins to the bottom under a fade.
// Every divider runs edge to edge. It rises from where the card was and goes back the same way.
const FULL = {
  outbound: { short: "Outbound", rowsTitle: "What closed in October", val: 3 },
  year: { short: "the path to $40M", rowsTitle: "The three levers", val: 2 },
  lanes: { short: "Sales’ gap", rowsTitle: "Sales lanes", val: 4, detail: (r) => `${r[1]} · ${r[2]} of ${r[3]} pace` },
  nrr: { short: "the quiet four", rowsTitle: "The quiet four", val: 2, detail: (r) => `Renews ${r[1]} · last touch ${r[3]}` },
  arr: { short: "ARR movement", rowsTitle: "By month", val: 2, detail: (r) => `${r[1]} ending · ${r[3]} against the plan path` },
};
// a chart card opening full screen, on desktop's open: the box grows from the card, the card's title is the same words growing
// into the page title, the card's face lets go in the first beat, and the page's rows arrive one after another
const tC = { duration: 0.42, ease: [0.22, 1, 0.36, 1] };
// a card in the chat is already centered, so it opens straight up and down: the page grows out of it evenly on both sides
// and what's inside holds the middle, rather than everything sliding toward the top-left corner as the box widens
const mid = (F, W) => (F && Math.abs(F.l + F.w / 2 - W / 2) < 3 ? " is-mid" : "");
export function Full({ k, c, onAsk, onClose, from }) {
  const m = c.more || {}, f = FULL[k] || (c.kind === "page" ? { rowsTitle: "By month", val: 1 } : null) || { rowsTitle: "Behind it", val: m.cols ? m.cols.length - 1 : 1 };
  useEffect(() => { const e = (ev) => { if (ev.key === "Escape") onClose(); }; addEventListener("keydown", e); return () => removeEventListener("keydown", e); }, []);
  const F = from, W = F ? F.W : 393, H = F ? F.H : 852, carry = false; // one language: nothing travels on its own; the page cascades in, headline first
  const box0 = F ? { top: F.t, left: F.l, width: F.w, height: F.h, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${C.tray}` } : { top: 24, left: 0, width: W, height: H, borderRadius: 0, opacity: 0 };
  const head0 = carry && { marginTop: F.lab.t - 76, marginLeft: F.lab.l - 20, fontSize: F.lab.fs, lineHeight: F.lab.lh };
  const title = (
    carry ? <motion.h3 className="nmc-carry" initial={head0} animate={{ marginTop: 0, marginLeft: 0, fontSize: 24, lineHeight: "30px", transition: tOpen() }} exit={{ ...head0, transition: tClose() }}>{c.title}</motion.h3>
      : <motion.h3 variants={ITEM} transition={tC}>{c.title}</motion.h3>);
  const ask = (q) => { onClose(); onAsk(q); };
  return (
    <motion.div className={`nmc-full-box mhd-box${mid(F, W)}`} initial={box0} animate={{ top: 0, left: 0, width: W, height: H, borderRadius: 0, opacity: 1, boxShadow: `inset 0 0 0 0px ${C.tray}`, transition: tOpen() }} exit={{ ...box0, transition: tClose() }}>
      {F && <motion.div className={`mhd-ghost ${F.cls}`} style={{ width: F.w, height: F.h }} dangerouslySetInnerHTML={{ __html: F.html }} aria-hidden="true"
        initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: T.open * 0.4, ease: [0.4, 0, 1, 1] } }} exit={{ opacity: 1, transition: { duration: T.close * 0.4, delay: T.close * 0.6, ease: [0, 0, 0.6, 1] } }} />}
      <div className="nmc-full" style={{ width: W, height: H }}>
        <div className="nmc-full-s">
          {k === "arr" ? <motion.div variants={LIST()} initial="hidden" animate="show" exit="gone">{title}<motion.div variants={ITEM} transition={tC}><ArrBody head={<></>} onAsk={ask} /></motion.div></motion.div> : <>
            {carry && title}
            <motion.div variants={LIST()} initial="hidden" animate="show" exit="gone">
              {!carry && title}
              <motion.p className="nmc-full-sub" variants={ITEM} transition={tC}>{c.sub}</motion.p>
              <motion.div variants={ITEM} transition={tC}><Plot c={c} onAsk={ask} full />{c.kind === "try" && <TrySay k={c.try} phone />}</motion.div>
              {m.stats && <motion.div className="nmc-stats" variants={ITEM} transition={tC}>{m.stats.map(([l, v, n]) => <div key={l}><span>{l}</span><b className={/^[\d$−+.,%KMd ]+$|^\d+ of \d+$/.test(v) ? "" : "is-word"}>{v}</b><small>{n}</small></div>)}</motion.div>}
              {m.rows && <section className="nmc-tbl"><motion.h5 variants={ITEM} transition={tC}>{f.rowsTitle}</motion.h5>
                {m.rows.map((r) => <motion.button type="button" key={r[0]} variants={ITEM} transition={tC} onClick={() => ask(`${c.title} · ${r[0]}`)}>
                  <span><b>{r[0]}</b><small>{f.detail ? f.detail(r) : r.filter((_, i) => i !== 0 && i !== f.val).join(" · ")}</small></span><em>{r[f.val]}</em></motion.button>)}
              </section>}
              {m.note && <motion.p className="nmc-src" variants={ITEM} transition={tC}>{m.note}</motion.p>}
            </motion.div></>}
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.3, delay: T.contentDelay + 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}>
          <i className="nmc-full-top" aria-hidden="true" />
          <BackBtn className="ndp-back" label="Back" onClick={onClose} />
          <ViewActs title={c.title} c={c} />
          <AskFoot about={f.short || c.title} onSend={(t) => { onClose(); onAsk({ text: t, about: c.title }); }} />
        </motion.div>
      </div>
    </motion.div>);
}

// ------------------------------------------------------------------ what needs you (Figma 310:1550, desktop's decisions)
// The decisions are desktop's own (goals.jsx moves of kind "decide"): who wants it, the call, the story, two options with the
// recommended one first, and who does what once you choose. On the phone they come as a stack of offer cards:
//  · tap the card: its full story and both options open in the thread, to choose, set aside, or ask about
//  · its footer: do the recommended option now, or set it aside ("Not now")
//  · swipe it: the next one comes to the front (this one goes to the back)
export const DECISIONS = () => GOAL_IDS.flatMap((id) => (GOAL_TILES[id].moves || []).filter((m) => m.kind === "decide" && m.opts).map((m) => ({ ...m, goal: GOAL_TILES[id].label })));
const PCOL = { caleb: C.purple, heather: C.teal, jordan: C.alert, sam: C.navy, lisa: C.coral, paul: C.amber, dustin: C.mtd };
const PNAME = { caleb: "Caleb", heather: "Heather", jordan: "Jordan", sam: "Sam", lisa: "Lisa", paul: "Paul", dustin: "Dustin" };
export const PFace = ({ id, size = 22 }) => PHOTOS[id] ? <img className="nmc-pf" src={PHOTOS[id]} alt="" style={{ width: size, height: size }} />
  : AGENTS[id] ? <AgentFace ag={id} size={size} /> : <span className="nmc-pf is-i" style={{ width: size, height: size, fontSize: size * 0.48, background: PCOL[id] || NAVY }}>{(PNAME[id] || id)[0]}</span>;
export const nameOf = (id) => PNAME[id] || (AGENTS[id] || {}).n || id;
export const DONE = { did: {}, aside: {}, on: new Set() }; // what you've decided, across the thread
// Not now is a snooze, never a dismissal: the call goes away for two hours and comes back then, or sooner if what it's about moves
const SNOOZE_MIN = 120, BACK_IF = { brightvid: "Lisa sends a new cut", outbound: "Outbound drops under 20% of pace", hire: "Paul asks for the plan", bline: "Brightline cuts more seats", onboard: "Jordan or Caleb adds to it" };
const clock = (min) => { const h = Math.floor(min / 60) % 24, mm = min % 60; return `${h % 12 || 12}:${String(mm).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`; };
export const snoozeLine = (k) => `Back at ${clock(NOW_MIN + SNOOZE_MIN)}${BACK_IF[k] ? `, or sooner if ${BACK_IF[k]}` : ""}`;
export const snooze = (k) => { DONE.aside[k] = true; DONE.on.forEach((f) => f()); };
const decided = (k, how) => { if (!DONE[how][k]) DONE[how][k] = true; DONE.on.forEach((f) => f()); };
// how many calls are still waiting on you (Your Day's title counts them)
// every task on the phone's Your Day: the calls and the agents' takes (desktop's list)
export const useCallsLeft = () => { useDone(); useGoalsState(); return DECISIONS().filter((m) => !DONE.did[m.k] && !DONE.aside[m.k]).length + takeItems().length; };
// the calls as the voice layer sees them (needs-voice.js): each has a recommendation, so "take care of these" can hand it off;
// "do it" makes the open one, "not now" snoozes it. `open` is the page's: the call opens out of its card
export const callItems = (open) => DECISIONS().filter((m) => !DONE.did[m.k] && !DONE.aside[m.k]).map((m) => { const rec = m.opts.find((x) => x.rec) || m.opts[0];
  return { k: m.k, t: m.t, who: m.who, can: true, by: rec.to, does: rec.l, st: rec.st, now: rec.now, next: rec.next, thing: rec.thing, why: rec.d, steps: rec.steps, open: open ? () => open(m) : null,
    act: () => { DONE.did[m.k] = rec.done || `${nameOf(rec.to)} has it`; DONE.on.forEach((f) => f()); return rec.done || `${nameOf(rec.to)} has it`; },
    aside: () => { snooze(m.k); return `Not now. ${snoozeLine(m.k)}.`; } }; });
// where a call opened by voice grows from: its own card when it's the one in front, else the stack's place, without the card's face
export const callFrom = (k) => { const top = document.querySelector(".nmc-dcard:not(.is-under)"); if (!top) return null; const F = measure(top, ".nmc-dcard-s .nmc-pf", ".nmc-dcard-s b");
  if (F && top.dataset.k !== k) { F.html = ""; F.lab = null; F.val = null; } return F; };
// on the phone with no calls on screen (a team page), "take care of these" still plans every call waiting on you
if (typeof window !== "undefined") addSayGlobal(() => (document.querySelector(".mx") ? { items: [...meetingPrep().map((p) => prepItem(p, true)), ...callItems(null), ...takeItems()] } : null));
export const useDone = () => { const [, t] = useState(0); useEffect(() => { const f = () => t((v) => v + 1); DONE.on.add(f); return () => DONE.on.delete(f); }, []); return DONE; };
const decideText = () => { const D = DECISIONS().filter((m) => !DONE.did[m.k] && !DONE.aside[m.k]), first = D[0], A = (typeof window !== "undefined" && window.__northAgents) || {}, run = (A.jobs ? A.jobs() : []).filter((j) => j.st === "run" && !j.arch && !j.scale).length;
  if (!first) return `Nothing’s waiting on you. You’ve made every call today.${run ? ` ${run} jobs are moving and nothing’s stuck.` : ""}`;
  return `${D.length} call${D.length > 1 ? "s are" : " is"} waiting on you. I’d start with ${nameOf(first.who)}’s: ${first.t.charAt(0).toLowerCase() + first.t.slice(1)}. ${first.stake.replace(/ \(sample\)/, "")}.${run ? ` ${run} jobs are moving and nothing’s stuck.` : ""}`; };
// "What do I need to do today?": the day as a list, in the order you'd take it: the calls waiting on you, then the meetings
// still ahead (the agenda count says what each wants from you). The call cards sit under it to act on
const todayList = () => {
  const D = DECISIONS().filter((m) => !DONE.did[m.k] && !DONE.aside[m.k]).length, day = dayAgenda(0).items.filter((e) => !e.past);
  const calls = D ? `${D === 1 ? "One call" : `${["", "", "Two", "Three", "Four", "Five"][D] || D} calls`} to make, the cards below` : "No calls waiting on you";
  return { t: day.length ? `${calls}, then ${day.length} meeting${day.length > 1 ? "s" : ""}:` : `${calls}. Your meetings are done for today.`,
    list: day.slice(0, 4).map((e) => [`${e.at} · ${e.t}`, e.agenda.length ? `${e.agenda.length} on the agenda` : e.type]) };
};
export const BAND_GO = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
export const BAND_DONE = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>;
const Arrow = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" /></svg>;
export function Calls({ onOpen, bundle }) {
  const done = useDone();
  const [order, setOrder] = useState(() => DECISIONS().map((m) => m.k));
  const all = DECISIONS(), left = order.map((k) => all.find((m) => m.k === k)).filter((m) => m && !done.did[m.k] && !done.aside[m.k]);
  const next = (m) => setOrder((O) => [...O.filter((k) => k !== m.k), m.k]); // to the back
  const dragged = useRef(false);
  // a call handed off through the plan leaves no line here: North's report in the chat says where it is (desktop's list lets it go
  // the same way). A call you made here, one at a time, keeps its line: it's the only place that says so (Seth, Dec 20: "is this
  // left over")
  const settled = all.filter((m) => (done.did[m.k] || done.aside[m.k]) && !PLANNED_M.has(m.k));
  // the tasks today's meetings left you join the same stack, as the same card (Seth, Dec 20: "why aren't these cards"): who asked,
  // the task, which meeting, and its foot opens that meeting, where the task is. After the calls, so a hand-off leaves them on top
  const prep = meetingPrep(), openP = (p, el) => openPrep(p, el, true); // the task itself, over the phone (not its meeting)
  // the agents' takes after the calls, each the same card with the agent's face and its move in the foot ("Let Marco")
  useGoalsState(); const takes = takeItems();
  // on Your Day, two or more North can hand off live in the hand-off card above alone (mday.jsx HandAll): the stack is what only you
  // can do (Seth, Dec 22: "only show tasks you need to handle and bundle everything else in handed off"), as desktop's list
  const goes = bundle ? [...left, ...takes.filter((t) => t.can && t.act)] : [], cut = goes.length > 1 ? new Set(goes.map((x) => x.k)) : new Set();
  const deck = [...left.filter((m) => !cut.has(m.k)).map((m) => ({ k: m.k, m })), ...takes.filter((t) => !cut.has(t.k)).map((t) => ({ k: t.k, t })), ...prep.map((p) => ({ k: p.k, p }))];
  return (
    <div className="nmc-calls">
      <AnimatePresence initial={false}>{settled.map((m) => (
        <motion.p key={m.k} className="nmc-did" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3, ease: EASE }}>
          {/* no tick: making the call isn't the work being done ("Caleb is moving Sam back"); the line says where it is (Seth, Dec 20:
              "i dont like the checkmarks unless its actually done"). The report back says when it lands */}
          <i />
          <span>{done.did[m.k] ? done.did[m.k] === true ? m.opts[0].done : done.did[m.k] : `Snoozed: ${m.t}. ${snoozeLine(m.k)}.`}</span>{!done.did[m.k] && <button type="button" className="nmc-link" onClick={() => { delete DONE.aside[m.k]; DONE.on.forEach((f) => f()); }}>Undo</button>}</motion.p>))}
      </AnimatePresence>
      {deck.length > 0 && <div className="nmc-stack" style={{ paddingBottom: Math.min(2, deck.length - 1) * 7 }}>
        <AnimatePresence initial={false} mode="popLayout">{deck.slice(0, 3).map(({ m, p, t }, i) => t ? (
          <motion.div key={t.k} data-k={t.k} className={`nmc-dcard${i ? " is-under" : ""}`} style={{ zIndex: 3 - i, bottom: i ? Math.min(2, deck.length - 1) * 7 - i * 7 : undefined }}
            initial={{ opacity: 0, top: 21, left: 24, right: 24 }} animate={{ opacity: 1, top: i * 7, left: i * 8, right: i * 8 }} exit={{ opacity: 0, x: -60, transition: { duration: 0.22 } }}
            transition={{ type: "spring", visualDuration: 0.38, bounce: 0.12 }}>
            <div className="nmc-dcard-s"><PFace id={t.who} /><span><b>{t.mv.t}</b><small>{t.mv.stake}</small></span></div>
            <button type="button" className="nmc-dcard-f nmc-cardgo" tabIndex={i ? -1 : 0} onClick={() => { if (!i && t.act) t.act(); }}>
              <span>{t.mv.act}</span>{BAND_GO}</button>
          </motion.div>) : p ? (
          <motion.div key={p.k} data-k={p.k} className={`nmc-dcard${i ? " is-under" : ""}`} style={{ zIndex: 3 - i, bottom: i ? Math.min(2, deck.length - 1) * 7 - i * 7 : undefined }}
            initial={{ opacity: 0, top: 21, left: 24, right: 24 }} animate={{ opacity: 1, top: i * 7, left: i * 8, right: i * 8 }} exit={{ opacity: 0, x: -60, transition: { duration: 0.22 } }}
            transition={{ type: "spring", visualDuration: 0.38, bounce: 0.12 }}>
            <div className="nmc-dcard-s" onClick={(e) => { if (!i) openP(p, e.currentTarget.closest(".nmc-dcard") || e.currentTarget); }}>
              <PFace id={p.who} /><span><b>{p.t}</b><small>From {p.from}</small></span></div>
            <button type="button" className="nmc-dcard-f nmc-cardgo" tabIndex={i ? -1 : 0} onClick={(e) => { if (!i) openP(p, e.currentTarget.closest(".nmc-dcard") || e.currentTarget); }}>
              <span>Open {p.from}</span>{BAND_GO}</button>
          </motion.div>) : (
          <motion.div key={m.k} data-k={m.k} className={`nmc-dcard${i ? " is-under" : ""}`} style={{ zIndex: 3 - i, bottom: i ? Math.min(2, deck.length - 1) * 7 - i * 7 : undefined }}
            initial={{ opacity: 0, top: 21, left: 24, right: 24 }} animate={{ opacity: 1, top: i * 7, left: i * 8, right: i * 8 }} exit={{ opacity: 0, x: -60, transition: { duration: 0.22 } }}
            transition={{ type: "spring", visualDuration: 0.38, bounce: 0.12 }}
            drag={i === 0 ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.7} dragSnapToOrigin onDragStart={() => { dragged.current = true; }} onDragEnd={(e, info) => { setTimeout(() => { dragged.current = false; }, 60); if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) next(m); }}>
            <div className="nmc-dcard-s" onClick={(e) => { if (i === 0 && !dragged.current) onOpen(m, e.currentTarget.closest(".nmc-dcard")); }}>
              <PFace id={m.who} /><span><b>{m.t}</b><small>{m.stake.replace(/ \(sample\)/, "")}</small></span></div>
            {/* the card's one move is its foot: a call has two answers (do it, or Not now), so the foot opens the call, where both sit */}
            <button type="button" className="nmc-dcard-f nmc-cardgo" tabIndex={i ? -1 : 0} onClick={(e) => { if (!i && !dragged.current) onOpen(m, e.currentTarget.closest(".nmc-dcard")); }}>
              <span>Make the call</span>{BAND_GO}</button>
          </motion.div>))}</AnimatePresence>
      </div>}
      {deck.length === 0 && settled.length > 0 && <motion.p className="nmc-did is-all" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>That’s all of them. Nothing else needs you today.</motion.p>}
    </div>);
}
// one decision opened in the thread, built like the question sheet (Figma 298:1523): the call, then its two answers as rows.
// Tapping an answer does it — no radio, no separate button. Each row says what it gets in one line; the story stays a tap away
// ("Ask about it"). Once chosen: who does what next, with Undo.
const SHORT = {
  outbound: { a: "About +$440K by Dec 31. Inbound loses an SDR.", b: "Orin sends the 11 follow-ups. About +$250K." },
  hire: { a: "Two AEs, the CSM and an engineer now; two more in January.", b: "Full coverage from January; two roles run ahead of demand." },
  bline: { a: "Locks all 30 seats for a year before Nov 14.", b: "Inside the discount limit; they may stay month to month." },
  onboard: { a: "From Monday. About 4 days faster to value.", b: "Prove it on 10 first; decide the rest in four weeks." },
};
function Decision({ m, onAsk }) {
  const done = useDone(), chosen = done.did[m.k], aside = done.aside[m.k];
  const oc = chosen && (m.opts.find((x) => x.done === chosen) || m.opts[0]);
  const pick = (x) => { DONE.did[m.k] = x.done; DONE.on.forEach((f) => f()); };
  const undo = () => { delete DONE.did[m.k]; delete DONE.aside[m.k]; DONE.on.forEach((f) => f()); };
  return (
    <div className="nmc-dec">
      <p className="nmc-dec-who"><PFace id={m.who} size={20} /><span>{nameOf(m.who)} wants your call</span></p>
      <h4>{m.t}</h4>
      {!chosen && !aside && <>
        <div className="nmc-answers">{m.opts.map((x, i) => (
          <motion.button type="button" key={x.k} className="nmc-answer" whileTap={{ scale: 0.985 }} onClick={() => pick(x)}>
            <i className="nmc-num">{i + 1}</i>
            <span><b>{x.btn}</b><small>{(SHORT[m.k] || {})[x.k] || x.d}</small></span>
            {x.rec && <em>Recommended</em>}
          </motion.button>))}</div>
        <p className="nmc-dec-more"><button type="button" className="nmc-link" onClick={() => { DONE.aside[m.k] = true; DONE.on.forEach((f) => f()); }}>Not now</button>
          <button type="button" className="nmc-link" onClick={() => onAsk(`Tell me more about ${m.t.charAt(0).toLowerCase() + m.t.slice(1)}`)}>Ask about it</button></p>
      </>}
      {chosen && <motion.ul className="nmc-steps" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
        <li className="is-head"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 6.5 4.5 9.5 10.5 2.5" /></svg><span>{oc.done}</span><button type="button" className="nmc-link" onClick={undo}>Undo</button></li>
        {(oc.steps || []).map(([who, t], i) => <motion.li key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.1 }}><PFace id={who} size={18} /><span>{t}</span></motion.li>)}
      </motion.ul>}
      {aside && <p className="nmc-did"><i /><span>Set aside for later.</span><button type="button" className="nmc-link" onClick={undo}>Undo</button></p>}
    </div>);
}

// a decision, opened: desktop's brief (goals.jsx Brief) as its own page. Back top left, no title bar. Who's asking and for what,
// the situation in their words, the facts that matter, then the two ways to go as two option cards, each saying what it gets
// and what it costs, each with its own button (the recommended one is marked, with whose read it is). Choose and it says
// who does what next, with Undo. Not now sits above the chat bar, which is about this call. It opens out of the card it was
// (desktop's open: the box grows, the call's own words carry into the title, the rest rises in)
const tCD = { duration: 0.42, ease: [0.22, 1, 0.36, 1] };
export function DecisionPage({ k, from, onClose, onAsk }) {
  const m = DECISIONS().find((x) => x.k === k), done = useDone();
  useEffect(() => { const e = (ev) => ev.key === "Escape" && onClose(); addEventListener("keydown", e); return () => removeEventListener("keydown", e); }, []);
  if (!m) return null;
  const chosen = done.did[m.k], aside = done.aside[m.k], oc = chosen && (m.opts.find((x) => x.done === chosen) || m.opts.find((x) => x.rec) || m.opts[0]);
  const pick = (x) => { DONE.did[m.k] = x.done || `${nameOf(x.to)} has it`; DONE.on.forEach((f) => f()); };
  const undo = () => { delete DONE.did[m.k]; delete DONE.aside[m.k]; DONE.on.forEach((f) => f()); };
  const F = from, W = F ? F.W : 393, H = F ? F.H : 852, carry = false; // one language: nothing travels on its own; the page cascades in, headline first
  const box0 = F ? { top: F.t, left: F.l, width: F.w, height: F.h, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${C.tray}` } : { top: 24, left: 0, width: W, height: H, borderRadius: 0, opacity: 0 };
  // the card's face, call and stake are one block that travels and grows into the page's header (same arrangement, bigger)
  const head0 = carry && { marginTop: F.lab.t - 104, marginLeft: F.lab.l - 20 }, t0 = carry && F.val && { fontSize: F.val.fs, lineHeight: F.val.lh };
  const rec = m.opts.find((x) => x.rec);
  // it answers while it's open: made or snoozed, "back" and "next" still work it, and "do it" says what's already happened
  const open = !chosen && !aside;
  useSayPage({ k: m.k, t: m.t, list: "m-calls", done: chosen ? `${(oc || rec || m.opts[0]).btn}: done` : aside ? `Snoozed. ${snoozeLine(m.k)}.` : null,
    act: open ? () => { pick(rec || m.opts[0]); return (rec || m.opts[0]).done || "Done"; } : null, aside: open ? () => { snooze(m.k); return `Not now. ${snoozeLine(m.k)}.`; } : null, close: onClose });
  return (
    <motion.div className={`nmc-full-box mhd-box ndp${mid(F, W)}`} initial={box0} animate={{ top: 0, left: 0, width: W, height: H, borderRadius: 0, opacity: 1, boxShadow: `inset 0 0 0 0px ${C.tray}`, transition: tOpen() }} exit={{ ...box0, transition: tClose() }}>
      {F && <motion.div className={`mhd-ghost ${F.cls}`} style={{ width: F.w, height: F.h }} dangerouslySetInnerHTML={{ __html: F.html }} aria-hidden="true"
        initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }} exit={{ opacity: 1, transition: { duration: T.close * 0.4, delay: T.close * 0.6, ease: [0, 0, 0.6, 1] } }} />}
      <div className="nmc-full" style={{ width: W, height: H }}>
        <div className="nmc-full-s ndp-s">
          <motion.div variants={LIST()} initial="hidden" animate="show" exit="gone">
            <motion.p className="ndp-who" variants={ITEM} transition={tCD}>{nameOf(m.who)} wants your call · {m.goal}</motion.p>
            <motion.div className="ndp-head" variants={ITEM} transition={tCD}>
              <PFace id={m.who} size={22} />
              <span><b>{m.t}</b><small>{m.stake.replace(/ \(sample\)/, "")}</small></span>
            </motion.div>
            <motion.p className="ndp-sit" variants={ITEM} transition={tCD}>{keepDates(m.sit)}</motion.p>
            {m.facts && <dl className="mhd-parts ndp-facts">{m.facts.map(([l, v]) => <motion.div key={l} variants={ITEM} transition={tCD}><dt>{l}</dt><dd>{v}</dd></motion.div>)}</dl>}
            <AnimatePresence initial={false}>
              {(chosen || aside) && <motion.section key="done" className="ndp-done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={tCD}>
                <p className="ndp-done-h">{chosen ? <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 6.5 4.5 9.5 10.5 2.5" /></svg> : <i />}
                  <span>{chosen ? `${oc.btn}. ${chosen === true ? `${nameOf(oc.to)} has it` : chosen}.` : `Snoozed. ${snoozeLine(m.k)}.`}</span><button type="button" className="nmc-link" onClick={undo}>Undo</button></p>
                {chosen && <><h5>What happens next</h5><ul className="ndp-steps">{(oc.steps || []).map(([who, t], i) => <motion.li key={i} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ ...tCD, delay: 0.1 + i * 0.08 }}><PFace id={who} size={22} /><span>{t}</span></motion.li>)}</ul></>}
              </motion.section>}
            </AnimatePresence>
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.3, delay: T.contentDelay + 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}>
          <i className="nmc-full-top" aria-hidden="true" />
          <button type="button" className="ndp-back" aria-label="Back" onClick={onClose}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg></button>
          <AskFoot about={m.t} placeholder={`Ask ${nameOf(m.who)} or North about this`}
            top={<AnimatePresence initial={false}>{!chosen && !aside && <motion.div key="go" className="ndp-go" exit={{ opacity: 0, height: 0, marginBottom: 0, transition: { duration: 0.2, ease: EASE } }}>
              {/* the one action, or Not now (a snooze with a rule to come back): two buttons, nothing else */}
              <motion.button type="button" className="ndp-b is-rec" whileTap={{ scale: 0.98 }} onClick={() => pick(rec || m.opts[0])}>{(rec || m.opts[0]).btn}</motion.button>
              <motion.button type="button" className="ndp-b is-snooze" whileTap={{ scale: 0.98 }} onClick={() => snooze(m.k)}>Not now</motion.button>
            </motion.div>}</AnimatePresence>}
            onSend={(t) => { onClose(); onAsk({ text: t, about: m.t, reply: `${m.sit} ${rec ? `${nameOf(m.who)} recommends: ${rec.l.charAt(0).toLowerCase() + rec.l.slice(1)}. ${rec.d}` : ""}` }); }} />
        </motion.div>
      </div>
    </motion.div>);
}

// ---- North's open, for any page you go into from a row or a card (a need, an agent's job): the call page's move. The page's box
// grows out of exactly what you tapped while that card's own face lets go, then what's new cascades in row by row (rising out of a
// blur); Back and the foot fade up last. Closing is the same backwards, folding into the card it came from
export function GrowPage({ from, label, onBack, foot, blocks }) {
  // opened with nothing to grow from (a job opened by voice or from a toast), it takes the phone's own size, never a fixed 393×852 that
  // left a shorter phone's ask bar off the bottom of the screen
  const mx = !from && typeof document !== "undefined" && document.querySelector(".mx"), F = from, W = F ? F.W : (mx ? mx.clientWidth : innerWidth), H = F ? F.H : (mx ? mx.clientHeight : innerHeight);
  const box0 = F ? { top: F.t, left: F.l, width: F.w, height: F.h, borderRadius: 8, boxShadow: `inset 0 0 0 1px ${C.tray}` } : { top: 24, left: 0, width: W, height: H, borderRadius: 0, opacity: 0 };
  useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); onBack(); } }; addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, []);
  return (
    <motion.div className={`nmc-full-box mhd-box ndp mgrow${mid(F, W)}`} role="dialog" aria-label={label} initial={box0} animate={{ top: 0, left: 0, width: W, height: H, borderRadius: 0, opacity: 1, boxShadow: `inset 0 0 0 0px ${C.tray}`, transition: tOpen() }} exit={{ ...box0, transition: tClose() }}>
      {F && <motion.div className={`mhd-ghost ${F.cls}`} style={{ width: F.w, height: F.h }} dangerouslySetInnerHTML={{ __html: F.html }} aria-hidden="true"
        initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }} exit={{ opacity: 1, transition: { duration: T.close * 0.4, delay: T.close * 0.6, ease: [0, 0, 0.6, 1] } }} />}
      <div className="nmc-full" style={{ width: W, height: H }}>
        <div className="nmc-full-s ndp-s mgrow-s">
          <motion.div className="mgrow-in" variants={LIST()} initial="hidden" animate="show" exit="gone">
            {blocks.filter(Boolean).map((b, i) => <motion.div key={i} variants={ITEM} transition={tCD}>{b}</motion.div>)}
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.3, delay: T.contentDelay + 0.12 } }} exit={{ opacity: 0, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}>
          <i className="nmc-full-top" aria-hidden="true" />
          <BackBtn className="ndp-back" onClick={onBack} />
          {foot}
        </motion.div>
      </div>
    </motion.div>);
}

// who's working: their faces, one line, and it opens to what each is on (read from the agents' live jobs)
function Moving() {
  const [open, setOpen] = useState(false);
  const A = (typeof window !== "undefined" && window.__northAgents) || {};
  const jobs = (A.jobs ? A.jobs() : []).filter((j) => j.st === "run" && !j.arch && !j.scale && ["orin", "marco", "riley"].includes(j.ag));
  const by = ["orin", "marco", "riley"].map((ag) => jobs.find((j) => j.ag === ag)).filter(Boolean);
  if (!by.length) return null;
  return (
    <div className="nmc-moving">
      <button type="button" className="nmc-mov-h" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="nmc-faces">{by.map((j) => <AgentFace key={j.ag} ag={j.ag} size={22} />)}</span>
        <span>{by.length} jobs moving</span>
        <motion.svg animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25, ease: EASE }} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 4.5 6 8l3.5-3.5" /></motion.svg>
      </button>
      <AnimatePresence initial={false}>{open && <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: EASE }}>
        {by.map((j) => <li key={j.id}><AgentFace ag={j.ag} size={18} /><span>{j.t}</span></li>)}
      </motion.ul>}</AnimatePresence>
    </div>);
}

// ------------------------------------------------------------------ home: what should we work on
// the stack's cards, one style for all of them (the front card's: 16/22 Medium, navy); each is a question you can start a chat with
const HOME_ROWS = () => {
  const A = (typeof window !== "undefined" && window.__northAgents) || {}, orin = (A.jobs ? A.jobs() : []).filter((j) => j.ag === "orin" && j.st === "run" && !j.arch && !j.scale).length;
  // three things, the first always your day's list (what to do today, not a count of decisions); then the number and the agents
  return [
    { k: "need", ico: "list", l: "What do I need to do today?", q: "What do I need to do today?" },
    { k: "arr", ico: "up", l: "Total ARR is at $35.75M", q: "Where does ARR land this year?" },
    { k: "orin", face: "orin", l: `Orin has ${orin || 4} jobs running`, q: "What is Orin working on?" },
  ]; };
const RowIco = ({ k }) => k === "list"
  ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.navy} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4.5h7.5M6 8h7.5M6 11.5h7.5" /><path d="m2.5 4.5.7.7 1.3-1.4M2.5 8h1.8M2.5 11.5h1.8" /></svg>
  : k === "clear"
  ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8.5 6.5 12 13 4.5" /></svg>
  : k === "need"
  ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.alert} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5h3l1 1.5h2l1-1.5h3M3.5 10.5 5 4.5h6l1.5 6v2.5h-9Z" /></svg>
  : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 11.5 6.5 7.5l2.5 2.5 5-5M11 5h3v3" /></svg>;
const RowIn = ({ r }) => <>{r.face ? <AgentFace ag={r.face} size={18} /> : <RowIco k={r.ico} />}<span className="l">{r.l}</span>
  {r.spark && <svg className="mh-spark" width="64" height="20" viewBox="-1 -3 66 22" fill="none"><path d={r.spark} stroke="rgba(74,74,74,.45)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /><circle cx={60} cy={+r.spark.split(" ").pop()} r="2" fill="rgba(74,74,74,.45)" /></svg>}</>;
// Figma 244:1384 / 253:1209. Closed: one front card with two tucked under it. Tap the front card: that chat starts.
// Swipe it: the next card comes to the front. Tap the cards under it: they all open, in front of you (no "see less").
function Home({ onAsk }) {
  const rows = HOME_ROWS(), who = useWho();
  const [open, setOpen] = useState(false), [order, setOrder] = useState(() => rows.map((r) => r.k));
  const R = order.map((k) => rows.find((r) => r.k === k));
  const next = () => setOrder((O) => [...O.slice(1), O[0]]);
  const dragged = useRef(false);
  return (
    <div className="mh">
      <div className="mh-glow" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /></div>
      <div className="mh-tex" aria-hidden="true"><i className="dots" /></div>
      <div className={`mh-in${open ? " is-open" : ""}`}>
        <h2>{greetFor(who)}</h2>
        <div className={`mh-stack${open ? " is-open" : ""}`}>
          {!open ? <>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.button type="button" key={R[0].k} className="mh-row mh-front" initial={{ opacity: 0, y: 9, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: -80, transition: { duration: 0.2 } }}
                transition={{ type: "spring", visualDuration: 0.36, bounce: 0.1 }} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.7} dragSnapToOrigin
                onDragStart={() => { dragged.current = true; }} onDragEnd={(e, info) => { setTimeout(() => { dragged.current = false; }, 60); if (Math.abs(info.offset.x) > 70 || Math.abs(info.velocity.x) > 500) next(); }} onClick={() => { if (!dragged.current) onAsk(R[0].q); }}>
                <RowIn r={R[0]} />
              </motion.button>
            </AnimatePresence>
            <i className="mh-under is-1" aria-hidden="true" /><i className="mh-under is-2" aria-hidden="true" />
            <button type="button" className="mh-openhit" aria-label="Show all of them" onClick={() => setOpen(true)} />
          </> : R.map((r, i) => (
            <motion.button type="button" key={r.k} className="mh-row mh-front" initial={i ? { opacity: 0, y: -16 } : false} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.34, ease: EASE, delay: i * 0.04 }} onClick={() => onAsk(r.q)}><RowIn r={r} /></motion.button>))}
        </div>
      </div>
    </div>);
}


// ------------------------------------------------------------------ the thread
let SEQ = 0;
// ---------- "Make a chart of Outbound for Monday's sync" (Figma 298:1523 → 304:1527 → 304:1575 → 293:1568): North asks three
// quick questions in a sheet that takes the bar's place, each answer settles into the thread, then one working line while it
// builds (open it for what it did, step by step), then the chart lands where you said
const MAKE = /\b(make|build|create|draw)\b.{0,24}\bchart\b|\bchart (of|for)\b/i;
const QS = [
  { q: "What should it show?", say: "Booked ARR against pace", opts: [["Booked ARR against pace", "$130.2K of a $573.8K pace, October so far"], ["Demos held, before and after Oct 14", "26 before the move, 11 since"], ["Deals closed by rep", "Sam, Leo and Ava, October"]] },
  { q: "Over what stretch?", say: "October, day by day", opts: [["October, day by day", "Oct 1 to today"], ["Since the move, day by day", "Oct 14 to today"], ["This quarter, week by week", "Four weeks so far"]] },
  { q: "Where should it go?", say: "Orin’s Monday sync doc", opts: [["Orin’s Monday sync doc", "Under Outbound, for Monday"], ["Here in this chat", "Just for you"], ["Pinned to Dashboard", "Beside your charts"]] },
];
const BUILD_STEPS = [["Read", "HubSpot · Outbound lane, October so far"], ["Compared", "October to the $573.8K pace"], ["Chose", "day-by-day bars, so the Oct 14 drop shows"], ["Drew", "October, Oct 1 to today", true], ["Marking", "Oct 14, when two SDRs moved to inbound", true, "Marked"]];
const STEP_EVERY = 900;
// North's own line, as the designs set it: the mark and its name, the words under it (293:1585)
function NorthSays({ m }) {
  const live = useRef(!!m.fresh && !m.seen).current; useEffect(() => { m.seen = true; }, []);
  const [shown, done] = useStream(m.t || "", live, 38, live);
  return <motion.div className="nmc-says" initial={live ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE }}>
    <span className="nmc-says-h"><NorthLogo size={20} /><b>North</b></span><p>{live ? shown : m.t}{live && !done && <i className="ch-caret" />}</p></motion.div>;
}
// an answer you gave, settled into the thread (304:1577): the question small, your answer, a check
function Answered({ m }) {
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  return <motion.div className="nmc-answered" initial={live ? { opacity: 0, y: 14, scale: 0.98 } : false} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.1 }}>
    <small>{m.answered.q}</small><b>{m.answered.a}</b><svg className="nmc-answered-c" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#13836a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6.4 4.8 9 10 3" /></svg></motion.div>;
}
// the tiny draft of the chart, as it's drawn (304:1626): the days so far in the chart's own colours, the rest still to come
const Thumb = () => <span className="nmc-thumb" aria-hidden="true"><svg width="26" height="16" viewBox="0 0 26 16">{Array.from({ length: 46 }, (_, i) => { const x = i * 0.566, h = i < 30 ? [9.2, 10.3, 11.1, 8.6, 9.4, 10.4, 11.5, 10.7, 10.8, 11.4, 11, 12.4, 11.2, 12.2, 12.1, 11.8, 12.6, 11.7, 13.4, 13.5, 13.2, 11.8, 11.3, 11.2, 7.6, 6.2, 3.9, 4.4, 4.9, 4.7][i] : 1.1;
  return <rect key={i} x={x} y={15.2 - h} width="0.8" height={h} fill={i < 30 ? C.purple : C.line} />; })}</svg></span>; // solid purple, as the trend chart itself
// one line while North builds (304:1592): the working dots, what it's building, the time running; open it for the steps,
// each landing as it happens, the one it's on in navy. Tap a step to tell North what to change about it
function BuildLine({ m, onStep }) {
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  const [now, setNow] = useState(Date.now()), [open, setOpen] = useState(false);
  useEffect(() => { if (m.done) return; const t = setInterval(() => setNow(Date.now()), 200); return () => clearInterval(t); }, [m.done]);
  const el = (m.done ? m.t1 : now) - m.t0, n = m.done ? BUILD_STEPS.length : Math.min(BUILD_STEPS.length, Math.floor(el / STEP_EVERY) + 1), secs = Math.max(1, Math.round(el / 1000));
  return (
    <motion.div className="nmc-build" initial={live ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE }}>
      <button type="button" className="nmc-build-h" aria-expanded={open} onClick={() => setOpen(!open)}>
        <AnimatePresence mode="popLayout" initial={false}>{m.done
          ? <motion.span key="ok" className="nmc-build-i" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.3 }}><svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6.4 4.8 9 10 3" /></svg></motion.span>
          : <motion.span key="run" className="nmc-build-i" exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.14 } }}><DotSphere run size={18} /></motion.span>}</AnimatePresence>
        <b>{m.done ? "Built" : "Building"} {m.title}</b><em>{secs}s</em>
        <motion.svg className="nmc-build-c" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }}><path d="M3 4.5 6 7.5 9 4.5" /></motion.svg>
      </button>
      <AnimatePresence initial={false}>{open && <motion.div key="steps" className="nmc-steps" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ height: { duration: 0.38, ease: [0.32, 0.72, 0, 1] }, opacity: { duration: 0.2 } }}>
        <div className="nmc-steps-in">{BUILD_STEPS.slice(0, n).map(([v, d, th, past], i) => { const cur = !m.done && i === n - 1, verb = m.done && past ? past : v;
          return <motion.button type="button" key={i} className={`nmc-step${cur ? " is-cur" : ""}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} onClick={() => onStep && onStep(`${verb} ${d}`)}>
            {cur ? <span className="nmc-step-t is-cur">{v} {d}</span> : <><span className="nmc-step-v">{verb}</span><span className="nmc-step-t">{d}</span></>}
            {!cur && <svg className="nmc-step-a" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke={C.mute} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 2 6.5 5 3.5 8" /></svg>}{th && <Thumb />}</motion.button>; })}</div>
      </motion.div>}</AnimatePresence>
    </motion.div>);
}
// ---------- the Monday sync doc (Figma 306:1661 → 306:1722): Orin, Riley and Calvin work it out where you can watch (one line,
// open by default, their exchange landing line by line, what Orin's doing now under it); when it's done the line folds and
// Orin hands the doc back as one card with its one action
const SYNC_TALK = [["calvin", "Sending you the $1.98M at risk for the risk line."], ["orin", "Thanks. Riley, can you check the three levers against the $40.03M plan?"], ["riley", "Checked. All three land at $40.08M, $50K over plan. There’s no margin."], ["orin", "Then I’ll lead with the gap and say plainly there’s no margin."]];
const SYNC_NOW = ["Calvin is pulling the at-risk accounts", "Orin is asking Riley to check the levers", "Riley is checking the three levers", "Orin is writing the Outbound section", "Orin is folding in Riley’s check", "Orin is finishing the doc"];
const TALK_EVERY = 1500;
function Huddle({ m }) {
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  const [now, setNow] = useState(Date.now()), [open, setOpen] = useState(!m.done);
  useEffect(() => { if (m.done) { setOpen(false); return; } const t = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(t); }, [m.done]);
  const TALK = m.talk || SYNC_TALK, NOW = m.nows || SYNC_NOW;
  const n = m.done ? TALK.length : Math.min(TALK.length, Math.floor((now - m.t0) / TALK_EVERY) + 1), step = Math.min(NOW.length, n + 1);
  return (
    <motion.div className="nmc-build" initial={live ? { opacity: 0, y: 6 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE }}>
      <button type="button" className="nmc-build-h" aria-expanded={open} onClick={() => setOpen(!open)}>
        <AnimatePresence mode="popLayout" initial={false}>{m.done
          ? <motion.span key="ok" className="nmc-build-i" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0.3 }}><svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6.4 4.8 9 10 3" /></svg></motion.span>
          : <motion.span key="run" className="nmc-build-i" exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.14 } }}><DotSphere run size={18} /></motion.span>}</AnimatePresence>
        <b>{m.done ? m.doneTitle || "Orin, Riley and Calvin worked on it" : m.title || "Orin, Riley and Calvin on the sync doc"}</b>
        <motion.svg className="nmc-build-c" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={C.mute} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" animate={{ rotate: open ? 180 : 0 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }}><path d="M3 4.5 6 7.5 9 4.5" /></motion.svg>
      </button>
      <AnimatePresence initial={false}>{open && <motion.div key="talk" className="nmc-steps" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ height: { duration: 0.42, ease: [0.32, 0.72, 0, 1] }, opacity: { duration: 0.2 } }}>
        <div className="nmc-steps-in nmc-talk">
          {TALK.slice(0, n).map(([a, t], i) => <motion.div key={i} className="nmc-talk-l" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: EASE }}>
            <AgentFace ag={a} size={20} /><b>{AGENTS[a].n}</b><p>{t}</p></motion.div>)}
          {!m.done && <div className="nmc-talk-now"><DotSphere run size={18} /><AnimatePresence mode="popLayout" initial={false}><motion.span key={m.talk ? n : step} initial={{ opacity: 0, y: 6, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(3px)" }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.1 }}>{m.talk ? NOW[Math.max(0, Math.min(n, NOW.length) - 1)] : `${NOW[step - 1]} · step ${step} of ${NOW.length}`}</motion.span></AnimatePresence></div>}
        </div></motion.div>}</AnimatePresence>
    </motion.div>);
}
// a piece of work handed back (306:1724): who, when, what they did; the file and its one action as one card
const ReportIco = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M4 1.8h5.2L12.5 5v9.2H4Z" /><path d="M9 1.8V5.2h3.5M6 8h4.5M6 10.5h4.5" /></svg>;
const DeckIco = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><rect x="2" y="3" width="12" height="8.5" rx="1" /><path d="M8 11.5V14M5.5 14h5" /></svg>;
export function FileCard({ f, act, onAct }) {
  const [done, setDone] = useState(false);
  return <div className={`nmc-file${act ? " has-act" : ""}`}>
    <div className="nmc-file-s" {...(f.k ? { role: "button", tabIndex: 0, onClick: (e) => showFile(f.k, e.currentTarget.closest(".nmc-file") || e.currentTarget, { page: true }) } : {})}><span className="nmc-file-i">{f.kind === "deck" ? <DeckIco /> : <ReportIco />}</span><span className="nmc-file-t"><b>{f.t}</b><small>{f.d}</small></span></div>
    {act && <div className="nmc-file-f"><AnimatePresence mode="popLayout" initial={false}>{done
      ? <motion.span key="d" className="nmc-done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: EASE }}><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 6.5 4.5 9.5 10.5 2.5" /></svg>{act.done}</motion.span>
      : <motion.button key="b" type="button" className="nmc-btn" whileTap={{ scale: 0.97 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} onClick={() => { setDone(true); onAct && onAct(); }}>{act.l}</motion.button>}</AnimatePresence></div>}
  </div>;
}
function Handback({ m }) {
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  return <motion.div className="nmc-hand" initial={live ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: EASE }}>
    <AgentFace ag={m.by} size={28} /><div><p className="nmc-hand-h"><b>{AGENTS[m.by].n}</b><span>Just now</span></p><p className="nmc-hand-t">{live ? <Words text={m.t} /> : m.t}</p>
      <motion.div initial={live ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: EASE, delay: live ? 0.7 : 0 }}><FileCard f={m.file} act={m.act} /></motion.div></div></motion.div>;
}
// ---------- conversations with people (Figma 278:1379 → 278:1450 → 278:1525, 292:1582): people's messages with their faces;
// North turns what was agreed into pieces of work and the thread into a project, one tap each, and offers a routine where it
// noticed a pattern
const PEOPLE_N = { heather: "Heather", jordan: "Jordan", paul: "Paul", caleb: "Caleb", lisa: "Lisa", dustin: "Dustin", sam: "Sam" };
function Said({ m }) {
  const live = useRef(!!m.fresh && !m.seen).current; useEffect(() => { m.seen = true; }, []);
  const ag = m.person && AGENTS[m.person] ? m.person : null;
  return <motion.div className="nmc-hand" initial={live ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: EASE }}>
    {ag ? <AgentFace ag={ag} size={28} /> : <PFace id={m.person} size={28} />}<div><p className="nmc-hand-h"><b>{ag ? AGENTS[ag].n : PEOPLE_N[m.person] || m.person}</b>{m.when && <span>{m.when}</span>}</p>
      <p className="nmc-hand-t">{live && ag ? <Words text={m.t} /> : m.t}</p>{m.file && <FileChip f={m.file} />}</div></motion.div>;
}
const Joined = ({ m }) => <motion.p className="nmc-joined" initial={m.seen ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} onAnimationComplete={() => { m.seen = true; }}>
  <AgentFace ag={m.joined} size={18} />{AGENTS[m.joined].n} joined the conversation</motion.p>;
// a file in a message (37:209): the well, an icon tile on paper, its name and what it is
const FileChip = ({ f }) => <button type="button" className="nmc-fchip" onClick={(e) => (f.k ? showFile(f.k, e.currentTarget, { page: true }) : toast(`${f.t} opens beside the conversation`))}><span className="nmc-file-i is-paper"><DeckIco /></span><span className="nmc-file-t"><b>{f.t}</b><small>{f.d}</small></span></button>;
// something agreed, as a piece of work (278:1403): North's mark, what it is and whose, the one step in the footer; once taken,
// the footer says where it went
function WorkCard({ m, onAct }) {
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  return <motion.div className="nmc-work-c" initial={live ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: EASE }}>
    <div className="nmc-work-s"><NorthLogo size={22} /><span><b>{m.work.t}</b><small>{m.work.d}</small></span></div>
    <AnimatePresence mode="popLayout" initial={false}>{m.done
      ? <motion.p key="d" className="nmc-work-f is-done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: EASE }}>{m.work.done}<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#13836a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 6.4 4.8 9 10 3" /></svg></motion.p>
      : <motion.button key="b" type="button" className="nmc-work-f" exit={{ opacity: 0, transition: { duration: 0.12 } }} onClick={() => onAct && onAct(m)}>{m.work.act}<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 7h9M8 3.5 11.5 7 8 10.5" /></svg></motion.button>}</AnimatePresence>
  </motion.div>;
}
// where a project landed (278:1601): label and value, rule between
const Brief = ({ m }) => <motion.dl className="nmc-brief" initial={m.seen ? false : "h"} animate="s" variants={{ s: { transition: { staggerChildren: 0.06, delayChildren: 0.2 } } }} onAnimationComplete={() => { m.seen = true; }}>
  {m.brief.map(([k, v]) => <motion.div key={k} variants={{ h: { opacity: 0, y: 6 }, s: { opacity: 1, y: 0, transition: { duration: 0.36, ease: EASE } } }}><dt>{k}</dt><dd>{v}</dd></motion.div>)}</motion.dl>;
// a routine North offers, once, where it noticed the pattern (39:375): what it is, one description, then desktop's moves
// (routines.jsx): × says not this, Approve turns it on, Edit it changes what it does right on the card (Seth, Dec 15: "we need
// an edit button, approve is so big, we also need an x"). Save is navy, Cancel the tray button
// a routine North offers, from the routine store (routines.jsx: the one Agents lists and desktop's card reads, so approving it here
// puts it under its lead on Agents). Edit it changes its name and what it does, and, for one that runs on a clock, when: How
// often, Day and Time as the phone's own menus (mhealth.jsx Pick) in rows, as Settings has them (desktop: routines.jsx Clock)
const capS = (x) => x.charAt(0).toUpperCase() + x.slice(1), tidyS = (x) => { const t = capS(x.trim()); return /[.!?]$/.test(t) ? t : `${t}.`; };
function StoreRoutine({ id, m }) {
  useState(() => ROUTINES[id] || (id === "mondaysync" ? proposeMondaySync() : id === "deckreview" ? proposeDeckReview() : null));
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  const r = useRoutine(id), [ed, setEd] = useState(null), [tried, setTried] = useState(false);
  if (!r) return null;
  const doc = r.kind === "doc", clock = isClock(r.when), set = (p) => setEd((d) => ({ ...d, ...p })), sch = (p) => setEd((d) => ({ ...d, sched: { ...d.sched, ...p } }));
  const line = doc ? `${r.noticed} Orin ${r.does} ${r.when}${syncNote(r.when)}. ${r.sees}.` : `${capS(r.when)}, North ${r.cmt}. ${r.who}.`;
  const approve = () => (doc ? docApprove(id) : routineSet(id, { stage: "on", last: "On, hasn’t run yet" }));
  const decline = () => (doc ? docDecline(id) : routineSet(id, { stage: "no" }));
  const save = () => { setTried(true); if (!ed.t.trim() || !ed.brief.trim()) return;
    if (clock) docSave(id, ed); else routineSet(id, (o) => ({ t: capS(ed.t.trim().replace(/[.!]+$/, "")), brief: tidyS(ed.brief), ver: o.ver + 1 }));
    setEd(null); setTried(false); };
  const s = ed && ed.sched, monthly = s && s.often === "month", day = s && s.often !== "day" && s.often !== "weekday";
  const done = r.stage === "on" ? (doc ? `On. First draft ${nextRun(r.when)}. It’s under Orin’s routines on Agents, where you can change it.` : "On. The first three come back to you for a look.")
    : r.stage === "no" ? "Okay. North won’t offer this one again." : r.stage === "off" ? "Turned off. Ask for it any time." : null;
  return <motion.div className="nmc-routine" initial={live ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: EASE }}>
    {!done && !ed && <button type="button" className="nmc-rt-x" aria-label="Not this" onClick={decline}>
      <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg></button>}
    <small>{ed ? "Editing the routine" : r.stage === "on" ? "Routine · on" : `A routine for you${r.ver > 1 ? " · updated" : ""}`}</small>
    {ed ? <div className="nmc-rt-form">
        <Field label="Name" value={ed.t} onChange={(e) => set({ t: e.target.value })} error={tried && !ed.t.trim() ? "Give it a name." : ""} />
        <Field label="What it does" multiline rows={4} value={ed.brief} onChange={(e) => set({ brief: e.target.value })} error={tried && !ed.brief.trim() ? "Say what it should do." : ""} />
        {clock && <div className="nmc-rt-when">
          <div><span>How often</span><Pick right label={OFTEN.find((o) => o[0] === s.often)[1]} groups={[[null, OFTEN, s.often, (v) => sch({ often: v })]]} /></div>
          {day && <div><span>Day</span><Pick right label={monthly ? `First ${s.day}` : s.day} groups={[[null, WDAY.map((d) => [d, monthly ? `First ${d}` : d]), s.day, (v) => sch({ day: v })]]} /></div>}
          <div><span>Time</span><Pick right label={s.time} groups={[[null, (TIMES.includes(s.time) ? TIMES : [...TIMES, s.time]).map((t) => [t, t]), s.time, (v) => sch({ time: v })]]} /></div>
        </div>}</div>
      : <><b>{r.t}</b>{!done && <p>{line}</p>}</>}
    <AnimatePresence mode="popLayout" initial={false}>{done
      ? <motion.span key="d" className="nmc-routine-done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: EASE }}>{done}</motion.span>
      : ed ? <motion.span key="e" className="nmc-routine-a"><button type="button" className="nmc-btn is-sm" onClick={save}>Save</button><button type="button" className="nmc-quiet" onClick={() => { setEd(null); setTried(false); }}>Cancel</button></motion.span>
      : <motion.span key="a" className="nmc-routine-a" exit={{ opacity: 0, transition: { duration: 0.12 } }}><button type="button" className="nmc-btn is-sm" onClick={approve}>Approve</button><button type="button" className="nmc-quiet" onClick={() => { setTried(false); setEd({ t: r.t, brief: r.brief || "", sched: schedOf(r.when) }); }}>Edit</button></motion.span>}</AnimatePresence>
  </motion.div>;
}
function RoutineCard({ m, onAct, onEdit }) {
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  const [ed, setEd] = useState(null), [tried, setTried] = useState(false);
  const save = () => { setTried(true); const t = (ed || "").trim().replace(/[.!]+$/, ""); if (!t) return; onEdit(m, t.charAt(0).toUpperCase() + t.slice(1)); setEd(null); setTried(false); };
  return <motion.div className="nmc-routine" initial={live ? { opacity: 0, y: 12 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: EASE }}>
    {!m.done && ed == null && <button type="button" className="nmc-rt-x" aria-label="Not this" onClick={() => onAct(m, "no")}>
      <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M2.5 2.5l7 7M9.5 2.5l-7 7" /></svg></button>}
    <small>{ed != null ? "Editing the routine" : `A routine for you${m.edited ? " · updated" : ""}`}</small>
    {ed != null ? <div className="nmc-rt-form"><Field label="What it does" value={ed} onChange={(e) => setEd(e.target.value)} error={tried && !ed.trim() ? "Say what it should do." : ""} /></div>
      : <><b>{m.routine.t}</b><p>{m.routine.d}</p></>}
    <AnimatePresence mode="popLayout" initial={false}>{m.done
      ? <motion.span key="d" className="nmc-routine-done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: EASE }}>{m.done === "yes" ? "On. The first three come back to you for a look." : "Okay. North won’t offer this one again."}</motion.span>
      : ed != null ? <motion.span key="e" className="nmc-routine-a"><button type="button" className="nmc-btn is-sm" onClick={save}>Save</button><button type="button" className="nmc-quiet" onClick={() => { setEd(null); setTried(false); }}>Cancel</button></motion.span>
      : <motion.span key="a" className="nmc-routine-a" exit={{ opacity: 0, transition: { duration: 0.12 } }}><button type="button" className="nmc-btn is-sm" onClick={() => onAct(m, "yes")}>Approve</button><button type="button" className="nmc-quiet" onClick={() => setEd(m.routine.t)}>Edit</button></motion.span>}</AnimatePresence>
  </motion.div>;
}
// the questions, in a sheet that takes the bar's place (298:1543): progress as small squares, the question, its answers as
// numbered rows (tap one and it's answered), "Something else" to write your own (then Next), voice and Skip, × to stop
function QSheet({ step, onAnswer, onSkip, onClose }) {
  const Q = QS[step], [other, setOther] = useState(false), [txt, setTxt] = useState(""), [heard, setHeard] = useState(null), ed = useRef(null);
  useEffect(() => { setOther(false); setTxt(""); setHeard(null); }, [step]);
  const listen = () => { setOther(true); const w = Q.say.split(" "); let k = 0; setHeard("");
    const t = setInterval(() => { k++; setHeard(w.slice(0, k).join(" ")); if (k >= w.length) { clearInterval(t); setTimeout(() => onAnswer(Q.say), 520); } }, 220); };
  return (
    <motion.div className="nmc-qs" role="dialog" aria-label={Q.q}
      initial={{ clipPath: "inset(calc(100% - 52px) 0 0 0 round 6px)", opacity: 0.6 }} animate={{ clipPath: "inset(0px 0 0 0 round 16px)", opacity: 1 }} exit={{ clipPath: "inset(calc(100% - 52px) 0 0 0 round 6px)", opacity: 0, transition: { duration: 0.32, ease: [0.32, 0.72, 0, 1] } }}
      transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}>
      <span className="nmc-qs-p" aria-label={`Question ${step + 1} of ${QS.length}`}>{QS.map((_, i) => <motion.i key={i} animate={{ backgroundColor: i <= step ? NAVY : C.line }} transition={{ duration: 0.3 }} />)}</span>
      <button type="button" className="nmc-qs-x" aria-label="Stop" {...keep(onClose)}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg></button>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={step} className="nmc-qs-b" initial={{ opacity: 0, x: 28, filter: "blur(3px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }} exit={{ opacity: 0, x: -28, filter: "blur(3px)", transition: { duration: 0.2 } }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.06 }}>
          <h5>{Q.q}</h5>
          <ul>{Q.opts.map(([l, d], i) => <li key={l}><button type="button" onClick={() => onAnswer(l)}><span className="nmc-qs-k">{i + 1}</span><b>{l}</b><small>{d}</small></button></li>)}
            <li className={`is-other${other ? " is-on" : ""}`}>{other
              ? <div className="nmc-qs-in"><span className="nmc-qs-k">{QS[step].opts.length + 1}</span>{heard != null ? <span className="nmc-qs-heard">{heard ? heard.split(" ").map((w, i) => <span key={i} className="mhm-w">{w}&nbsp;</span>) : <em>Listening…</em>}</span>
                : <Editable ref={ed} className="nmc-qs-ed" value={txt} onChange={setTxt} onEnter={() => txt.trim() && onAnswer(txt.trim())} placeholder="Something else" />}</div>
              : <button type="button" onClick={() => { setOther(true); setTimeout(() => ed.current && ed.current.focus(), 40); }}><span className="nmc-qs-k">{Q.opts.length + 1}</span><b className="is-mute">Something else</b>
                <svg className="nmc-qs-pen" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.mute} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.6 2.2a1.3 1.3 0 0 1 1.9 1.9L5 10.6l-2.6.7.7-2.6Z" /></svg></button>}</li></ul>
        </motion.div>
      </AnimatePresence>
      <div className="nmc-qs-f">
        <button type="button" className="nmc-qs-v" aria-label="Answer by voice" {...keep(listen)}><span className="mhm-wv is-navy">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ "--i": i }} />)}</span></button>
        {other && txt.trim() ? <button type="button" className="nmc-qs-next" {...keep(() => onAnswer(txt.trim()))}>Next</button> : <button type="button" className="nmc-qs-skip" {...keep(onSkip)}>Skip</button>}
      </div>
    </motion.div>);
}
// conversations that exist before you open them (the sync doc the agents are writing; threads with people)
const SEEN = (ms) => ms.map((m) => ({ id: ++SEQ, seen: true, ...m }));
// the files shared in these conversations, for the menu's Files (desktop: the chat list's Files, chat.jsx ChatsRail): the file's key
// in files.jsx FILES, and the conversation it came up in
export const CONV_FILES = [["webdeck", "deck"], ["syncdoc", "sync"]];
export const CONV_LIST = [["q1", "Q1 webinar for brokerages", ["heather", "jordan"]], ["deck", "Q1 webinar deck", ["paul", "jordan"]], ["sync", "Monday sync doc", null]];
const CONVS = {
  q1: () => CHATS.list.find((c) => c.id === "conv-q1") || { id: "conv-q1", title: "Q1 webinar for brokerages", kind: "people", people: ["Heather", "Jordan"], msgs: SEEN([
    { person: "heather", t: "Yes. Brokerages keep asking how other teams use Felix on listings. That’s the hook." },
    { person: "jordan", t: "Customer Value could bring two customers to speak. How many brokerages are big enough to draw a crowd?" },
    { joined: "riley" },
    { person: "riley", t: "38 brokerages in HubSpot have more than 50 agents, and 9 of them are already customers. (Sample figures.)" },
    { person: "jordan", t: "I’ll pull the customer list by Thursday and ask the two best fits." },
    { work: { k: "speakers", t: "Customer speakers for the webinar · Jordan, due Thursday", d: "Jordan said she’ll pull the customer list by Thursday.", act: "Make it a piece of work", done: "Jordan has it, due Thursday" } }]) },
  deck: () => CHATS.list.find((c) => c.id === "conv-deck") || { id: "conv-deck", title: "Q1 webinar deck", kind: "people", people: ["Paul", "Jordan"], msgs: SEEN([
    { person: "jordan", when: "Yesterday", t: "Customer Value can bring two customers to speak. Brightwater could be one now that they’re onboarding." },
    { person: "paul", when: "Yesterday", t: "First draft is up. I need two customer stories for slides 4 and 5.", file: { k: "webdeck", kind: "deck", t: "Q1 webinar for brokerages", d: "Deck · 6 slides" } },
    { says: true, t: "You’ve given the same notes on your last three deck reviews. Want me to take the first pass from now on?" },
    { routine: "deckreview" }]) }, // the store's routine (routines.jsx DECK_REVIEW): approved here, it's under North's routines on Agents
  sync: () => CHATS.list.find((c) => c.id === "conv-sync") || { id: "conv-sync", title: "Monday sync doc", kind: "sync", msgs: [{ id: ++SEQ, huddle: true, t0: Date.now() }] },
};
const TOPIC_KEY = { "Outbound behind pace": "outbound", "Path to $40M": "year", "NRR dip in SMB": "nrr", "Where Sales is behind": "lanes", "Total ARR trend": "arr" };
const TALKY = /\b(chat|talk|discuss|huddle|debate|hash|figure|work (it|this|that) out|weigh in|go over|think (it|this) through|together|each other)\w*/i;
const GROUP = /\b(you two|both of you|you both|you all|y['’]?all|everyone|the agents|the team|you guys)\b/i;
const CONVENE = /convene( the)?( ai)?( leadership)? team( on)?/i, AT = { used: false }, WATCH_MS = 9000;
const WatchCtx = React.createContext(null);
// ---- what you watch, for the whole phone: one list (desktop's chat header starts from the same seed, chat.jsx WATCH_DEFAULT). A
// card's Watch adds to it; the top bar's binoculars open the Watching sheet: everything you watch, each with its switch, what
// moved last, and a way into it (desktop: the chat header's Watching list)
const WS = { info: null, seen: new Set(), subs: new Set() };
const wsSet = (fn) => { WS.info = fn(WS.info); WS.subs.forEach((f) => f()); };
function useWatching() {
  const who = useWho(); if (!WS.info) WS.info = { ...watchSeed(who) };
  const [, tick] = useState(0);
  useEffect(() => { const f = () => tick((n) => n + 1); WS.subs.add(f); return () => { WS.subs.delete(f); }; }, []);
  return WS;
}
const wsNew = () => Object.keys(WS.info || {}).filter((k) => WS.info[k].on && WS.info[k].last && !WS.seen.has(k)).length;
// desktop's wl-btn glyph (chat.jsx), at the top bar's 18px; what moved since you last looked is its count, in navy
function WatchBtn({ onClick }) {
  useWatching(); const n = wsNew();
  return <button type="button" className="nmc-new nmc-wl" aria-label={n ? `Watching, ${n} new` : "Watching"} onClick={onClick}>
    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P.watch} /><circle cx="4.6" cy="10.6" r="2.6" /><circle cx="11.4" cy="10.6" r="2.6" /></svg>
    {n > 0 && <em>{n}</em>}</button>;
}
// what a row's opened line adds: its row already says what moved last ("This morning · Initech added $94K"), so the line is the rest
// of North's read ("$70K left to October's target."), never the same thing twice
const restOf = (t, said) => { if (!said) return t.split(/(?<=[.!?])\s+/)[0]; const i = t.search(/;\s|\.\s|,\s+but\s/); if (i < 0) return t;
  const r = t.slice(i).replace(/^(?:;|\.|,\s+but)\s+/, ""); return r.charAt(0).toUpperCase() + r.slice(1); };
const X_CLOSE = <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={NAVY} strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /></svg>; // mday.jsx X: the sheet's close
// the phone's sheet (mday.jsx JobsSheet: x in the top-left circle, a centred title, swipe the header down): one row per thing you
// watch on hairlines (Settings' rows: its name and what moved last, the switch on the right). Tap a row for where it stands and
// Open in chat, which posts it into the conversation. A switch turned off keeps its row until the sheet closes, so it can go back on
function WatchSheet({ onClose, onOpen }) {
  const W = useWatching(), dc = useDragControls(), [open, setOpen] = useState(null);
  const [rows] = useState(() => Object.keys(W.info).filter((k) => W.info[k].on));
  useEffect(() => { rows.forEach((k) => WS.seen.add(k)); WS.subs.forEach((f) => f()); }, []); // looked at: nothing's new now
  useEffect(() => { const k = (ev) => ev.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const setOn = (tp, on) => wsSet((i) => ({ ...i, [tp]: { ...i[tp], on } }));
  const host = typeof document !== "undefined" && document.querySelector(".mx");
  const sheet = (<>
    <motion.i className="msheet-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }} onClick={onClose} />
    <motion.div className="msheet mwl" role="dialog" aria-label="Watching" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] } }} transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
      drag="y" dragControls={dc} dragListener={false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) onClose(); }}>
      <div className="msheet-top" onPointerDown={(e) => { if (!e.target.closest("button")) dc.start(e); }}>
        <div className="msheet-h"><button type="button" className="msheet-x" aria-label="Close" onClick={onClose}>{X_CLOSE}</button><b>Watching</b><span /></div></div>
      <div className="msheet-l mwl-l" data-scroll>
        {rows.length === 0 ? <p className="mwl-empty">Nothing yet. Tap Watch under any answer and North tells you in the chat when it moves.</p>
          : <ul className="mtm-rows mwl-rows">{rows.map((tp) => { const v = W.info[tp] || {}, on = !!v.on, isOpen = open === tp, d = v.d;
            const text = (d && d.text) || (UPDATES[tp] && UPDATES[tp].text) || "";
            return <li key={tp} className={isOpen ? "is-open" : ""}>
              <div className="mtm-r is-still mst-r mwl-r">
                <button type="button" className="mtm-rt mwl-main" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : tp)}><b>{tp}</b><small>{v.last || (v.since === "Today" ? "No change yet" : `No change since ${v.since}`)}</small></button>
                <Toggle big on={on} onChange={(x) => setOn(tp, x)} label={on ? `Stop watching ${tp}` : `Watch ${tp}`} /></div>
              <AnimatePresence initial={false}>{isOpen && <motion.div key="d" className="mwl-d" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
                <div className="mwl-d-in">{text && <p>{restOf(text, !!v.last)}</p>}
                  <button type="button" className="mmt-link" onClick={() => onOpen(tp)}>Open in chat<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg></button></div>
              </motion.div>}</AnimatePresence></li>; })}</ul>}
      </div>
    </motion.div></>);
  return host ? createPortal(sheet, host) : sheet;
}
// a quiet rule where the subject changes (desktop's ch-topic): its name and day, "Watching" on the right; an update North
// posts into a watched subject is marked in coral
function TopicRule({ topic, update, m, watching }) {
  return <motion.div className={`nmc-topic${update ? " is-update" : ""}`} initial={m.seen ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: EASE }}>
    <b>{topic}</b><span>{update ? `Watching · ${update.toLowerCase()}` : "Today"}</span>{watching && !update && <em>Watching</em>}</motion.div>;
}
// a convened round opens with them joining, together: their orbs land one after another, then the line
function Join({ m }) {
  const live = useRef(!m.seen).current; useEffect(() => { m.seen = true; }, []);
  return <motion.div className="nmc-join" initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
    <OrbStack ids={m.join} size={22} /><motion.span initial={live ? { opacity: 0, y: 4 } : false} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.1, delay: 0.25 }}>
      {m.join.map((x) => AGENTS[x].n).join(", ").replace(/, ([^,]*)$/, " and $1")} are weighing in{m.topic ? ` on ${m.topic}` : ""}</motion.span></motion.div>;
}
const REDUCED_M = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// every control answers: a tap that does its work out of sight says so, in one line above the bar (desktop's chat toast)
export const toast = (t, act) => dispatchEvent(new CustomEvent("north-m:toast", { detail: { t, act } }));
const Toast = () => null; // the old per-bar hosts: the one host is ToastHost
// it sits centred just over the ask bar you're looking at (the top page's), rises 10px as it comes and drops back as it goes, as
// desktop's does (Seth, Dec 21: "centered over the chat bar ... slide up when comes on and slide down when it leaves"). Undo is a
// plain navy word, no underline
const barOver = (host) => { const box = host && host.offsetParent; if (!box) return null; const br = box.getBoundingClientRect();
  const bars = [...document.querySelectorAll(".nmc-bar, .nmc-full-foot")].map((e) => [e, e.getBoundingClientRect()]).filter(([e, r]) => r.height > 0 && r.top < innerHeight && r.bottom > 0),
    bar = bars.find(([e, r]) => { const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return at && e.contains(at); }) || bars[bars.length - 1]; // covered for a moment by the sheet that sent it: still that bar
  // a page with no bar has the Ask North circle at its foot: over that, so a toast is always in the one place (it jumped to the top, over the page's title; overnight, Dec 26)
  if (!bar) { const o = [...document.querySelectorAll(".mhm-orb")].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0 && r.top < innerHeight).pop(); return o ? Math.round(br.bottom - o.top + 10) : 28; }
  // a page's move held at its foot over the bar (Send Sam the list): the toast sits over that, never on it
  const ft = bar[0].closest(".nmc-full-foot"), top = ft ? Math.min(bar[1].top, ...[...ft.children].map((e) => e.getBoundingClientRect()).filter((r) => r.height > 0).map((r) => r.top)) : bar[1].top;
  return Math.round(br.bottom - top + 10); };
export function ToastHost() {
  const [t, setT] = useState(null), tm = useRef(0), host = useRef(null), at = useRef(null); // the place stays put while it drops away
  useEffect(() => { const f = (e) => { const d = typeof e.detail === "string" ? { t: e.detail } : e.detail; clearTimeout(tm.current); at.current = barOver(host.current); setT({ k: Date.now(), ...d }); tm.current = setTimeout(() => setT(null), d.act ? 4200 : 2400); };
    // the parts the phone shares with desktop (a job's Send Sam the list, a slide picked) say it desktop's way: same toast here
    const g = (e) => { const d = e.detail; if (!d) return; f({ detail: typeof d === "string" ? d : { t: d.t, act: d.undo ? { l: "Undo", fn: d.undo } : d.act } }); };
    addEventListener("north-m:toast", f); addEventListener("north:toast", g);
    return () => { removeEventListener("north-m:toast", f); removeEventListener("north:toast", g); clearTimeout(tm.current); }; }, []);
  // the system's toast (chat.jsx's chat-toast: navy glass, the move in bold, × to dismiss), not a phone-only card (Seth, Dec 21: "shouldnt we
  // use the same toast as the system")
  const off = () => { clearTimeout(tm.current); setT(null); };
  return <div ref={host} className="nmc-toasts" style={at.current != null ? { top: "auto", bottom: at.current } : undefined}><AnimatePresence>{t && <motion.div key={t.k} className="chat-toast is-m" role="status"
    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
    <span>{t.t}</span>{t.act && <button type="button" className="chat-toast-u" onClick={() => { off(); t.act.fn(); }}>{t.act.l}</button>}
    <button type="button" className="chat-toast-x" aria-label="Dismiss" onClick={off}><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M2 2l6 6M8 2 2 8" /></svg></button></motion.div>}</AnimatePresence></div>;
}
// ---- files you add (the + on any bar, Work's +): they go to Work (ups.js), and the toast offers to go there
export const addFiles = (files, by) => { const said = addUps(files, by); if (said) toast(said, { l: "Open", fn: () => dispatchEvent(new CustomEvent("north-m:page", { detail: "work" })) }); };
export const pickFiles = () => pick((files) => addFiles(files));
// ---- Share is the phone's own share sheet (Messages, Mail, Slack, AirDrop, Save to Files): the chart's name, its finding and
// the link. Export makes a real CSV of what the card holds and hands it to the same sheet ("Save to Files"), or downloads it.
// Google Chat opens North's sheet: the spaces and people to post to, North's pick ticked, Post, and Undo
const csvCell = (v) => { const t = String(v == null ? "" : v); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const csvOf = (c = {}) => { const L = [["Chart", c.title], ["Finding", c.sub], c.big && ["Figure", c.big], c.chip && ["Change", c.chip[1]]].filter(Boolean);
  // a breakdown (the ring) reads as the card does: lane, its share of the gap in $K, owner; every other table as written. Colours are drawing, not data
  if (c.kind === "radial" && c.parts) { L.push([], c.unit === "n" ? ["Part", "How many", ""] : ["Lane", "Gap", "Owner"]); c.parts.forEach(([n, v, , o]) => L.push([n, ringFmt(c)(v), o || ""])); }
  else Object.keys(c).forEach((k) => { const v = c[k]; if (Array.isArray(v) && v.length && v.every((r) => Array.isArray(r) && r.every((x) => typeof x !== "object"))) { L.push([]); v.forEach((r) => L.push(r.filter((x) => !/^#[0-9a-f]{3,8}$/i.test(String(x))))); } });
  return L.map((r) => r.map(csvCell).join(",")).join("\n"); };
const fileName = (t) => (t || "north").replace(/[’']/g, "").replace(/[^a-z0-9$]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
export const share = async (c) => { const t = (c && c.title) || "North", text = c && c.sub ? `${t}: ${c.sub}` : t, url = location.href.split("#")[0];
  try { if (navigator.share) { await navigator.share({ title: t, text, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(`${text} ${url}`); toast("Link copied"); } catch (e) { toast("Couldn’t copy the link"); } };
export const exportCsv = async (c) => { const name = `${fileName(c && c.title)}.csv`, blob = new Blob([csvOf(c)], { type: "text/csv" });
  try { const f = new File([blob], name, { type: "text/csv" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: c.title }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); toast(`Downloaded ${name}`); } catch (e) { toast("Couldn’t download it"); } };
export const gchat = (c) => dispatchEvent(new CustomEvent("north-m:share", { detail: { title: c && c.title } }));
const PEOPLE_ROLE = { heather: "VP Sales", caleb: "Sales · Outbound", jordan: "Customer Value", paul: "Product marketing", lisa: "Marketing", dustin: "Product & Eng" };
const SPACES = { "sales-lead": { n: "Sales leadership", role: "Space · Heather, Caleb and 4 more" }, "rev-weekly": { n: "Revenue weekly", role: "Space · 11 people" } };
const SHARE_TO = ["sales-lead", "rev-weekly", "heather", "caleb", "jordan", "paul"], SHARE_PICK = ["sales-lead"];
const nmOf = (id) => (SPACES[id] ? SPACES[id].n : PNAME[id] || id);
const listOf = (ids) => { const n = ids.map(nmOf); return n.length < 3 ? n.join(" and ") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`; };
const SpaceIco = () => <span className="nmc-space" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={C.navy} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 4.5h10v6H8.5L5.5 13v-2.5H3Z" /></svg></span>;
export function ShareSheet() {
  const [s, setS] = useState(null), [on, setOn] = useState(SHARE_PICK);
  useEffect(() => { const f = (e) => { setOn(SHARE_PICK); setS(e.detail); }; addEventListener("north-m:share", f); return () => removeEventListener("north-m:share", f); }, []);
  useEffect(() => { if (!s) return; const k = (e) => e.key === "Escape" && setS(null); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [s]);
  const send = () => { const who = on; setS(null); toast(`Posted to ${listOf(who)}`, { l: "Undo", fn: () => toast(`Took it back from ${listOf(who)}`) }); };
  return <AnimatePresence>{s && <>
    <motion.i key="sv" className="nmc-sheet-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} onClick={() => setS(null)} />
    <motion.div key="ss" className="nmc-sheet" role="dialog" aria-label={`Post ${s.title || ""} to Google Chat`} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: 0.24, ease: [0.32, 0.72, 0, 1] } }} transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }}>
      <div className="nmc-sheet-s">
        <div className="nmc-sheet-h"><b>Post to Google Chat</b>{s.title && <span>{s.title}</span>}</div>
        <ul className="nmc-sheet-l">{SHARE_TO.map((id, i) => { const y = on.includes(id); return <motion.li key={id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay: 0.08 + i * 0.03 }}>
          <button type="button" role="checkbox" aria-checked={y} onClick={() => setOn((o) => (y ? o.filter((x) => x !== id) : [...o, id]))}>
            {SPACES[id] ? <SpaceIco /> : <PFace id={id} size={32} />}<span className="nmc-sheet-n"><b>{nmOf(id)}</b><small>{SPACES[id] ? SPACES[id].role : PEOPLE_ROLE[id] || ""}</small></span>
            <span className={`nmc-tick${y ? " is-on" : ""}`} aria-hidden="true"><AnimatePresence initial={false}>{y && <motion.svg key="t" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.16 }}><path d="M2.5 6.5 5 9l4.5-6" /></motion.svg>}</AnimatePresence></span>
          </button></motion.li>; })}</ul>
      </div>
      <div className="nmc-sheet-f">
        <button type="button" disabled={!on.length} onClick={send}>{on.length ? `Post to ${listOf(on)}` : "Pick where to post it"}</button>
        <button type="button" className="is-quiet" onClick={() => setS(null)}>Cancel</button>
      </div>
    </motion.div></>}</AnimatePresence>;
}
const kbfx = () => typeof document !== "undefined" && document.documentElement.dataset.kbfx === "1";
// what North is doing while it works, as desktop has it: its name, "Thinking" with the colour sweeping through it, and the
// step it's on, each step settling in from below with a soft blur and leaving upward the same way
function Status({ steps }) {
  const [i, setI] = useState(0);
  useEffect(() => { setI(0); const t = setInterval(() => setI((v) => Math.min(steps.length - 1, v + 1)), 700); return () => clearInterval(t); }, [steps]);
  return (
    <motion.div className="nr-status nmc-status" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, filter: "blur(3px)", transition: { duration: 0.18 } }} transition={{ duration: 0.3, ease: EASE, delay: 0.12 }}>
      <b>North</b><span className="nr-status-l">Thinking</span>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.em key={i} initial={{ opacity: 0, y: 6, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(3px)" }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.1 }}>{steps[i]}</motion.em>
      </AnimatePresence>
    </motion.div>);
}
const Working = ({ steps }) => <div className="nmc-north"><AnimatePresence><Status key="st" steps={steps} /></AnimatePresence></div>;
// an agent in the thread, as desktop has it (agents.jsx AgentMsg): the orb arrives and swirls while they think, the name
// slides in, then "Looking at …" shimmers in their colour; it blurs away and the take arrives word by word, each word
// landing in the agent's colour and settling into ink. An agent's turn from earlier in the chat just shows
export function AgentSays({ m }) {
  const live = useRef(!m.seen).current; useEffect(() => { if (!m.typing) m.seen = true; }, [m.typing]);
  const tk = m.take || (TAKES[m.k] && TAKES[m.k][m.agent]), a = AGENTS[m.agent], look = tk && tk.src ? tk.src.split(" · ")[0] : "the numbers";
  return (
    <motion.div className={`nmc-agent ag-${m.agent}`} initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
      <motion.span className="nmc-face" style={{ width: 28, height: 28 }} initial={live ? { opacity: 0, scale: 0.8 } : false} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", visualDuration: 0.36, bounce: 0.3 }}><Orb id={m.agent} size={28} live={!!m.typing} /></motion.span>
      <div><p className="nmc-agent-h"><motion.b initial={live ? { opacity: 0, x: -4 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.36, ease: EASE, delay: 0.08 }}>{a.n}</motion.b>
          {tk && tk.src && <motion.span initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.36, ease: EASE, delay: 0.14 }}>{tk.src}</motion.span>}</p>
        <AnimatePresence mode="popLayout" initial={false}>
          {m.typing
            ? <motion.span key="ty" className="ag-think nmc-think" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: "blur(3px)", transition: { duration: 0.14 } }}>Looking at {look}…</motion.span>
            : <motion.p key="tx" className="nmc-agent-t">{live ? <Words text={tk ? tk.t : ""} /> : tk ? tk.t : ""}</motion.p>}
        </AnimatePresence></div>
    </motion.div>);
}
// an agent's line with something under it: the deck it made (files.jsx DeckCard), or the one thing to do next
function AgentLine({ m, onAsk }) { const live = useRef(!m.seen).current, [on, setOn] = useState(!live), t = m.take ? m.take.t : "";
  useEffect(() => { if (m.typing || on) return; const k = setTimeout(() => setOn(true), Math.min(1600, t.split(/\s+/).length * 30) + 240); return () => clearTimeout(k); }, [m.typing]);
  return <div className="nmc-aline"><AgentSays m={m} />{!m.typing && on && <motion.div className="nmc-aline-x" initial={live ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: EASE }}>
    {m.deck ? <DeckCard phone /> : m.nextDone ? <span className="nmc-done">{m.next.ok}</span> : <button type="button" className="nmc-btn" onClick={() => { m.nextDone = true; onAsk && onAsk(m.next.q); }}>{m.next.button}</button>}</motion.div>}</div>; }
function Msg({ m, onAsk, onExpand, onOpen, onTake, onStep, onWork, onRoutine, onRoutineEdit, onPlanDone }) {
  if (m.agent) return m.deck || m.next ? <AgentLine m={m} onAsk={onAsk} /> : <AgentSays m={m} />;
  if (m.join) return <Join m={m} />;
  if (m.answered) return <Answered m={m} />;
  // North's line, then its card: the words talk in as every North answer does (NorthAns: two at a time behind the caret), and the
  // card comes in once they've landed (Seth, Dec 21: "on mobile it doesn't have the same animation of north talking it just appears
  // as it does on desktop"). The plan, its edits' replies, Perfect, where they stand, and a meeting or message drafted
  if (m.plan) return <NorthLine m={m}><PlanCard key={m.plan.k} plan={m.plan} done={m.planDone || null} onDone={(r) => onPlanDone && onPlanDone(m, r)} /></NorthLine>;
  if (m.nline) return <NorthLine m={m} />;
  if (m.report) return <NorthLine m={m}><ReportCard items={m.report} /></NorthLine>;
  if (m.meet) return <NorthLine m={m}>{m.meet.kind ? <SendCard init={m.meet} sent={m.sent || null} onSent={(r) => { m.sent = r; if (m.meet.kind === "msg") m.conv = sendToPeople(m.meet.to, m.meet.text, m.meet.conv && m.meet.conv.key); }}
      onSee={() => { if (m.meet.kind === "msg") dispatchEvent(new CustomEvent("north-m:open-chat", { detail: m.conv })); else dispatchEvent(new CustomEvent("north-m:page", { detail: "day" })); }} /> : <MeetCard init={m.meet} onBooked={(r) => { m.booked = r; }} booked={m.booked || null} onSee={(r) => { dispatchEvent(new CustomEvent("north-m:page", { detail: "day" })); setTimeout(() => dispatchEvent(new CustomEvent("north-m:see-meeting", { detail: r })), 380); }} />}</NorthLine>;
  if (m.file1) return <NorthLine m={m}><FileCard f={m.file1} /></NorthLine>;
  if (m.build) return <BuildLine m={m} onStep={onStep} />;
  if (m.says) return <NorthSays m={m} />;
  if (m.huddle) return <Huddle m={m} />;
  if (m.person) return <Said m={m} />;
  if (m.joined) return <Joined m={m} />;
  if (m.work) return <WorkCard m={m} onAct={onWork} />;
  if (m.brief) return <Brief m={m} />;
  if (m.routine) return typeof m.routine === "string" ? <StoreRoutine id={m.routine} m={m} /> : <RoutineCard m={m} onAct={onRoutine} onEdit={onRoutineEdit} />;
  if (m.handback) return <Handback m={m} />;
  if (m.me) return <motion.div className="nmc-you" initial={m.seen ? false : { opacity: 0, y: 26, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", visualDuration: 0.42, bounce: 0.12 }} style={{ transformOrigin: "100% 100%" }} onAnimationComplete={() => { m.seen = true; }}>{m.about && <small className="nmc-about">{m.about}</small>}<Snug as="p" words={m.t}>{m.t}</Snug>{m.sent && <motion.small className="nmc-sent" initial={m.seen ? false : { opacity: 0, y: -2 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE, delay: 0.5 }}>{m.sent}</motion.small>}</motion.div>;
  if (m.working && !m.turn) return <Working steps={m.working} />;
  if (m.dec) return <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE }}><Decision m={DECISIONS().find((x) => x.k === m.dec)} onAsk={onAsk} /></motion.div>;
  if (m.decide) return (
    <div className="nmc-north">
      <motion.p className="nmc-ans" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>{m.t}</motion.p>
      {m.list && m.list.length > 0 && <ol className="nmc-today">{m.list.map(([b, sm], i) => <motion.li key={b} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.34, ease: EASE, delay: 0.08 + i * 0.05 }}><b>{b}</b><small>{sm}</small></motion.li>)}</ol>}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: EASE, delay: 0.15 }}><Calls onOpen={onOpen} /></motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}><Moving /></motion.div>
    </div>);
  return <NorthAns m={m} onAsk={onAsk} onExpand={onExpand} onTake={onTake} onOpen={onOpen} />;
}
// a North line with its card (the plan, where they stand, a drafted meeting): the words stream in as NorthAns's do, the card comes in
// as they land (CardIn), and from history both simply show
// asked out loud, North's answer is said back too: its first two sentences, as desktop's (chat.jsx Answer); a card that answers for itself
// (the plan card) says its own
const sayBack = (text) => { if (typeof window === "undefined" || Date.now() - (window.__northVoiceAsk || 0) > 12000) return;
  const plain = String(text || "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim(), sent = (plain.match(/[^.!?]+[.!?]+(\s|$)/g) || [plain]).slice(0, 2).map((x) => x.trim()).filter(Boolean);
  if (sent.length) dispatchEvent(new CustomEvent("north:voice-reply", { detail: { segs: sent.map((t) => ({ text: t })) } })); };
function NorthLine({ m, children }) {
  const live = useRef(!!m.fresh && !m.seen).current; useEffect(() => { m.seen = true; }, []);
  const [shown, done] = useStream(m.t || "", live, 38, live);
  useEffect(() => { if (live && done && !children) sayBack(m.t); }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="nmc-north">
    <motion.p className="nmc-ans" initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: EASE }}>{live ? shown : m.t}{live && !done && <i className="ch-caret" />}</motion.p>
    {children && (done || !live) && <CardIn live={live}>{children}</CardIn>}
  </div>;
}
// North's answer, as desktop writes it (chat.jsx Answer): the words stream in two at a time behind a small orb caret; the
// chart comes in as the last words land (about 90% through), and only once the thread has settled around it, then draws
// itself on; the agent's take is offered after that. An answer from earlier in the chat just shows
function NorthAns({ m, onAsk, onExpand, onTake, onOpen }) {
  const live = useRef(!!m.fresh && !m.seen).current, thinking = !!m.working;
  useEffect(() => { if (!m.working) m.seen = true; }, [m]);
  const [shown, done, prog] = useStream(m.t || "", live && !thinking, 38, live);
  useEffect(() => { if (live && done && !thinking) sayBack(m.t); }, [done, thinking]); // eslint-disable-line react-hooks/exhaustive-deps
  const [cardIn, setCardIn] = useState(!live), ref = useRef(null);
  useEffect(() => { if (cardIn || !m.card || prog < 0.9) return;
    let raf = 0; const t0 = performance.now(); let calm = 0;
    const tick = () => { const l = ref.current && ref.current.closest(".nmc-list"); const gap = l ? l.scrollHeight - l.scrollTop - l.clientHeight : 0; calm = Math.abs(gap - (tick.g ?? gap)) < 1 ? calm + 1 : 0; tick.g = gap;
      if (calm >= 3 || performance.now() - t0 > 320) setCardIn(true); else raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [prog >= 0.9]);
  const sk = m.sk || m.k, sug = !m.synth && sk && TAKES[sk] && TAKES[sk].suggest;
  return (
    <div className="nmc-north" ref={ref}>
      <AnimatePresence initial={false} mode="popLayout">{thinking && <Status key="st" steps={m.working} />}</AnimatePresence>
      {!thinking && m.head && <span className="nmc-says-h"><NorthLogo size={20} /><b>North</b></span>}
      {!thinking && m.synth && <motion.span className="nr-synth nmc-synth" initial={live ? { opacity: 0, y: 4 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}><OrbStack ids={CORE_IDS} size={14} /><b>Where they land</b></motion.span>}
      {!thinking && <motion.p className="nmc-ans" initial={live ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 0.25, ease: EASE }}>{live ? shown : m.t}{live && !done && <i className="ch-caret" />}</motion.p>}
      <AnimatePresence initial={false}>{m.openDec && (done || !live) && <motion.button key="od" type="button" className="nmc-chip nmc-opendec" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}
        onClick={(e) => { const mm = DECISIONS().find((x) => x.k === m.openDec); if (mm && onOpen) onOpen(mm, null); }}>Open {m.decWho}’s call</motion.button>}</AnimatePresence>
      {m.card && cardIn && <CardIn live={live}><Card k={m.k} c={m.card} topic={m.topic} onAsk={onAsk} onExpand={(el) => onExpand(m, el)} /></CardIn>}
      {m.card && cardIn && m.card.kind === "try" && <TrySay k={m.card.try} phone />}
      <AnimatePresence initial={false}>{sug && m.card && cardIn && !m.took && <motion.div key="take" className="nmc-sug" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, height: 0, marginTop: -24, transition: { duration: 0.26, ease: [0.32, 0.72, 0, 1] } }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.1, delay: live ? 0.7 : 0 }}>
        <motion.button type="button" whileTap={{ scale: 0.98 }} onClick={() => onTake({ ...m, k: sk }, sug[0])}><AgentFace ag={sug[0]} size={18} /><span className="nmc-sug-t">{AGENTS[sug[0]].n} has a take on {sug[1]}.</span></motion.button></motion.div>}</AnimatePresence>
    </div>);
}
// a chart arriving, as on desktop (chat.jsx CardIn): it opens its room from nothing on the open curve, so the thread eases
// up around it instead of jumping, and its parts rise in one after another: title, the line under it, the number, the
// chart drawing as it comes, then its rows and its footer
// A card's rows come on one after another as it opens, as desktop's do (asks.jsx CardEnter): they're told the card is arriving a frame
// before it shows, so each can start below and rise in on its turn
function CardIn({ live, children }) {
  const [done, setDone] = useState(!live), ref = useRef(null), [show, setShow] = useState(!live);
  useEffect(() => { if (show) return; const r = requestAnimationFrame(() => setShow(true)); return () => cancelAnimationFrame(r); }, []);
  useLayoutEffect(() => { if (live && ref.current) dispatchEvent(new CustomEvent("north-m:cap", { detail: ref.current })); }, []);
  return <motion.div ref={ref} className={live && !done ? "nmc-enter" : undefined} initial={live ? { opacity: 0, height: 0 } : false} animate={{ opacity: 1, height: "auto" }} style={{ overflow: done ? "visible" : "hidden" }}
    transition={{ height: { duration: 0.55, ease: [0.32, 0.72, 0, 1] }, opacity: { duration: 0.25, ease: EASE } }} onAnimationComplete={() => setDone(true)}><CardEnter.Provider value={{ live, show }}>{children}</CardEnter.Provider></motion.div>;
}

// what North says when nothing scripted fits: plain, from what the prototype holds
const TEAM_SCORE = { Marketing: 100, Onboarding: 80, "Customer Value": 91, RevOps: null, "Product & Eng": 92 };
const plain = (q) => {
  if (/^\s*(hi|hey|hello|yo|sup|what['’]?s up|howdy|morning|good (morning|afternoon|evening))\b[\s!.?]*$/i.test(q)) return "Hey. Ask about a number, a team or a deal."; // a hello gets one, as on desktop
  { const t = Object.keys(TEAM_SCORE).find((x) => new RegExp(`how is ${x.replace("&", "\\&")} doing`, "i").test(q));
    if (t) return TEAM_SCORE[t] == null ? `${t} doesn’t have a Company Health score yet.` : `${t} scores ${TEAM_SCORE[t]} on Company Health.`; }
  if (/everyone working|who.?s working|what.?s moving/i.test(q)) { const A = (typeof window !== "undefined" && window.__northAgents) || {}, run = (A.jobs ? A.jobs() : []).filter((j) => j.st === "run" && !j.arch && !j.scale);
    return run.length ? `${run.length} ${run.length === 1 ? "job is" : "jobs are"} moving: ${run.slice(0, 4).map((j) => `${(AGENTS[j.ag] || {}).n || "North"} on “${j.t}”`).join(", ")}.` : "Nothing’s running right now."; }
  if (/monday.?s? sync/i.test(q)) return "Orin is writing the Monday sync doc: the number, what moved, what’s stuck, and the two calls this week.";
  if (/\bwork\b|ready for me|what.?s ready/i.test(q)) { const A = (typeof window !== "undefined" && window.__northAgents) || {}, J = A.jobs ? A.jobs().filter((j) => !j.arch && !j.scale) : [];
    const done = J.filter((j) => j.st === "done"), run = J.filter((j) => j.st === "run");
    return done.length ? `${done.length} ${done.length === 1 ? "piece is" : "pieces are"} ready for you, newest first: ${done.slice(0, 3).map((j) => `${AGENTS[j.ag] ? AGENTS[j.ag].n + "’s " : ""}“${j.t}”`).join(", ")}. ${run.length} more ${run.length === 1 ? "is" : "are"} moving.` : `Nothing’s waiting in Work yet. ${run.length} ${run.length === 1 ? "job is" : "jobs are"} moving.`; }
  if (/need|waiting|decision|calls?\b/i.test(q)) return "Three calls are waiting on you. Moving Sam back to Outbound is the one worth making first: Outbound is $443.6K behind pace and that move closes most of it.";
  if (/orin/i.test(q)) return "Orin has four jobs running: the Monday sync doc, the webinar invite list, Outbound’s follow-ups and the October recap. The sync doc lands first.";
  if (/felix/i.test(q)) return "Felix has added $1.44M this month against a $1.46M pace, so it’s right on track for the $13.06M target.";
  if (/take/i.test(q)) return "Moving an SDR back costs Inbound coverage for two weeks; demos booked there would slip about 8%. Outbound gains more than that loses.";
  return null;
};

// every chat this session, newest first, for the menu's Chats list; a chat is titled by its first question
export const CHATS = { list: [], on: new Set() };
// three calls to try, one of each kind (preview), as on desktop
queueMicrotask(() => [["tryPath", "Can we get to $40M?"], ["trySam", "Should I move Sam back?"], ["tryHire", "How many AEs should we hire?"]].forEach(([k, q], i) => { const a = ANSWERS[k], id = -20 - i * 2;
  CHATS.list.push({ id: `try-${k}`, title: a.topic, msgs: [{ id, me: true, t: q, topic: a.topic, seen: true }, { id: id + 0.5, turn: true, t: a.text, k, card: a.card, topic: a.topic, seen: true }] }); }));
// earlier chats (desktop's history for this seat): conversations you've had, so they open finished, where they stand in the list. They
// used to ask their question again: a second copy at the top, typing out an answer you'd already read (Seth, Dec 23)
queueMicrotask(() => [["Outbound behind pace", "Why is Outbound behind?", "outbound"], ["Where Sales is behind", "Is the rest of Sales behind too?", "lanes"], ["NRR dip in SMB", "Why did NRR dip for small accounts?", "nrr"],
  ["Q4 hiring plan", "Do we have the headcount to hit Q4?", null, "Sales is two AEs short of what the Q4 number assumes. Ramp is 90 days, so anyone hired after Nov 1 won’t help this year. The gap has to come from Outbound productivity, not headcount."]].forEach(([title, q, k, t], i) => { const a = ANSWERS[k] || {}, id = -40 - i * 2;
  CHATS.list.push({ id: `h-${i}`, title, msgs: [{ id, me: true, t: q, topic: title, seen: true }, { id: id + 0.5, turn: true, t: t || a.text, k, card: a.card || null, topic: title, seen: true }] }); }));
// a chat moves up when something is said in it, never because you opened it (Seth, Dec 23: "just cause you click on chat doesn't mean you move up in the list")
const saveChat = (c) => { const had = CHATS.list.some((x) => x.id === c.id), n = c.msgs.length, said = c.n != null && n > c.n; c.n = n; CHATS.list = had && !said ? CHATS.list.map((x) => (x.id === c.id ? c : x)) : [c, ...CHATS.list.filter((x) => x.id !== c.id)]; CHATS.on.forEach((f) => f()); };
// what lands in a conversation later (North coming back with where the hand-offs stand): through its own state while it's on
// screen, straight into the conversation when you've gone elsewhere
const LIVE = new Map();
export const PLANNED_M = new Set(); // calls handed off through a plan: their report is in the chat, so Your Day's calls let them go
if (typeof window !== "undefined") addEventListener("north:planned", (e) => (e.detail || []).forEach((k) => PLANNED_M.add(k)));
const postLater = (c, m) => { const f = LIVE.get(c.id); if (f) f(m); else { c.n ??= (c.msgs || []).length; c.msgs = [...(c.msgs || []), m]; saveChat(c); } };
// handed off: North says it's on it, then comes back in the same conversation with where each one stands (desktop's planBack,
// chat.jsx). Away from it, the toast's See brings you back to it
const planBackM = (c, r) => { if (!r || !r.came || !r.came.length) return; const n = r.came.length;
  setTimeout(() => postLater(c, { id: ++SEQ, nline: true, fresh: true, t: n === 1 ? "Perfect, I’ll take care of it and come back with where it stands." : "Perfect, I’ll take care of these and come back with where they stand." }), 500);
  setTimeout(() => { landReport(r.came); postLater(c, { id: ++SEQ, report: r.came, fresh: true, t: reportLine(n) });
    if (CHATS.cur !== c.id || !LIVE.has(c.id)) toast(n === 1 ? "Here’s where the one you handed off stands" : `Here’s where the ${n} you handed off stand`,
      { l: "See", fn: () => dispatchEvent(new CustomEvent("north-m:open-chat", { detail: c.id })) }); }, SPEC.say[1].report[1][0] * 1000); };
// the deck you asked for, back in this conversation with the one thing it needs from you (latedeck.js; desktop's deckBack)
const deckBackM = (c, job) => setTimeout(() => { arrive(c.id); window.__northAgents && window.__northAgents.drop && window.__northAgents.drop(job); postLater(c, { id: ++SEQ, agent: "orin", deck: true, take: { t: READY } });
  if (CHATS.cur !== c.id || !LIVE.has(c.id)) toast(`${LATE_FILE.t} is ready. Orin has one question`, { l: "See", fn: () => dispatchEvent(new CustomEvent("north-m:open-chat", { detail: c.id })) }); }, MADE_IN * 1000);
// a message North sends for you: into the conversation you already have with them, or a new one; returns its id to open
const PN_ = { paul: "Paul", caleb: "Caleb", heather: "Heather", jordan: "Jordan", lisa: "Lisa", sam: "Sam", dustin: "Dustin" };
export function sendToPeople(to, text, key) { const c = key && CONVS[key] ? CONVS[key]() : CHATS.list.find((x) => x.kind === "people" && x.people && x.people.length === to.length && to.every((k) => x.people.includes(PN_[k])))
    || { id: "c" + Date.now().toString(36), title: to.map((k) => PN_[k]).join(", "), kind: "people", people: to.map((k) => PN_[k]), msgs: [] };
  c.n ??= (c.msgs || []).length; c.msgs = [...(c.msgs || []), { id: ++SEQ, me: true, t: text, seen: true }]; saveChat(c); return c.id; }
export function MChat({ seed, onMenu, onBack, onNew, framed, onOpenChat }) {
  const [chat] = useState(() => (seed && seed.id && CHATS.list.find((c) => c.id === seed.id)) || (seed && seed.conv && CONVS[seed.conv] ? CONVS[seed.conv]() : null) || { id: "c" + Date.now().toString(36), title: null, msgs: [] });
  CHATS.cur = chat.id; // the conversation on screen: a page you open from here can bring you back to it
  const [msgs, setMsgs] = useState(chat.msgs.filter((m) => !m.working)), [txt, setTxt] = useState(""), [busy, setBusy] = useState(false), [full, setFull] = useState(null);
  const list = useRef(null);
  // a chat opened with something already said (Your Day's card, a page's ask) is a conversation from its first frame: the empty chat's
  // greeting never shows for the moment before your words land (it showed through the card the conversation grows out of)
  const said0 = useRef(!!(seed && seed.text)).current;
  const thread = msgs.length > 0 || said0, [typing, setTyping] = useState(false); // in the field: the chat home steps aside for what you write
  // Scrolling, as a messaging app has it: the newest content sits just above the bar. As a reply writes itself out and its
  // chart lands, the conversation eases up with it (no blank room, no recalculating, nothing pinned to the top that has to
  // be scrolled away from). When the keyboard rises or the bar grows, the bottom stays exactly where it was. Scroll up
  // yourself and it stops following; come back near the bottom, tap the arrow or send, and it follows again
  // the bar's height, for the room the conversation leaves over it (shell.html --bar-h): it grows with what you type and what you're asking about
  const barRef = useRef(null);
  useLayoutEffect(() => { const b = barRef.current, r = b && b.parentElement; if (!r) return; const f = () => r.style.setProperty("--bar-h", `${b.offsetHeight}px`); f(); const ro = new ResizeObserver(f); ro.observe(b); return () => ro.disconnect(); }, []);
  const inner = useRef(null), follow = useRef(true), held = useRef(false), [down, setDown] = useState(false), glideTo = useRef(null), glideRaf = useRef(0);
  const cap = useRef(null), CAP_TOP = 92; // a chart's title lands 92px from the top: just under the header
  const end = () => { const el = list.current; return el ? Math.max(0, el.scrollHeight - el.clientHeight) : 0; };
  const capAt = () => { const el = list.current, c = cap.current; if (!el || !c || !c.isConnected) return Infinity; return el.scrollTop + c.getBoundingClientRect().top - el.getBoundingClientRect().top - CAP_TOP; };
  const bottom = () => Math.min(end(), Math.max(0, capAt()));
  const stopGlide = () => { cancelAnimationFrame(glideRaf.current); glideRaf.current = 0; };
  const glide = () => { const el = list.current; if (!el || glideRaf.current) return;
    const step = () => { const t = bottom(), d = t - el.scrollTop; if (!follow.current) { glideRaf.current = 0; return; } if (Math.abs(d) < 0.8) { el.scrollTop = t; glideRaf.current = 0; return; } el.scrollTop += d * 0.18; glideRaf.current = requestAnimationFrame(step); };
    glideRaf.current = requestAnimationFrame(step); };
  const check = () => { const el = list.current; if (!el) return; if (cap.current && el.scrollTop > capAt() + 8) cap.current = null; /* you read on past the chart: the bottom is yours again */ const gap = bottom() - el.scrollTop, rest = end() - el.scrollTop; setDown(rest > 72 && !follow.current && cap.current == null); /* only once you have scrolled away yourself: never while the thread catches up, and never while a new chart is held at the top (its foot and its action are right above the bar) */ if (!follow.current && !held.current && gap < 24) follow.current = true; };
  useLayoutEffect(() => { const el = list.current, box = inner.current; if (!el || !box) return;
    el.scrollTop = bottom(); // a chat opens on its latest
    let h = el.clientHeight, tall = 0;
    // the conversation never gets shorter under you: when "working" hands over to the first words of the reply (a line
    // shorter), the column holds its height until the reply outgrows it, so nothing drops back down
    const hold = () => { const n = box.scrollHeight; if (n > tall) { tall = n; box.style.minHeight = `${tall}px`; } };
    const ro = new ResizeObserver(() => { hold(); if (el.clientHeight !== h) { h = el.clientHeight; if (follow.current) { stopGlide(); el.scrollTop = bottom(); } } // the window resized (keyboard): hold the bottom exactly
      else if (follow.current) glide(); // the content grew (words, a chart): ease up with it
      check(); });
    ro.observe(el); ro.observe(box); return () => { ro.disconnect(); stopGlide(); }; }, [thread]);
  const lastMe = msgs.filter((m) => m.me).length, tryId = lastMe === 1 && msgs.some((m) => /^try/.test(m.k || "")) ? msgs[0].id : 0;
  useLayoutEffect(() => { cap.current = null; held.current = false; follow.current = true;
    // a call you can try opens at its question, never past it: the question and North's answer are what make the card make sense (as chat.jsx pickChat0)
    if (tryId) { follow.current = false; held.current = true; stopGlide(); list.current.scrollTop = 0; return; }
    glide(); }, [lastMe, tryId]);
  useEffect(() => { const f = (e) => { cap.current = e.detail; glide(); }; addEventListener("north-m:cap", f); return () => removeEventListener("north-m:cap", f); }, []);
  // a card changing in place (the plan handing off, opening a row) asks the thread to stay where it is, as desktop's chat does: the
  // conversation stops following its bottom, so it doesn't glide under the rows as they move (Seth, Dec 20: "the mobile animation
  // is janky": it scrolled 34px while the rows lifted). Sending, or the arrow, follows again
  // Held, it stays still until you move it yourself: the card growing under a thread that sat at its bottom never counts as being
  // back at the bottom (Seth, Dec 21: "the entire card shifts sometimes it moves everything out and I have to scroll up")
  useEffect(() => { const f = () => { follow.current = false; held.current = true; stopGlide(); }; addEventListener("north:unstick", f); return () => removeEventListener("north:unstick", f); }, []);
  const drag = useRef(null);
  const listEvents = {
    onScroll: check,
    onTouchStart: (e) => { drag.current = e.touches[0].clientY; held.current = false; },
    onTouchMove: (e) => { if (drag.current == null) return; const dy = e.touches[0].clientY - drag.current; if (Math.abs(dy) < 10) return; drag.current = null; if (dy > 0) { follow.current = false; stopGlide(); }
      // scrolling the conversation puts the keyboard away, as in Claude and Messages (and sending never does)
      const a = document.activeElement; if (a && (a.isContentEditable || a.tagName === "TEXTAREA")) a.blur(); },
    onWheel: (e) => { held.current = false; if (e.deltaY < 0) { follow.current = false; stopGlide(); } },
  };
  const toLatest = () => { cap.current = null; held.current = false; follow.current = true; glide(); };
  useEffect(() => { if (!msgs.length) return; chat.msgs = msgs; if (!chat.title) chat.title = (msgs.find((m) => m.me) || {}).t; saveChat(chat); }, [msgs]);
  // North coming back here (Perfect, then where they stand) brings the thread down to it again, as desktop's chat does
  useEffect(() => { LIVE.set(chat.id, (m) => { cap.current = null; held.current = false; follow.current = true; setMsgs((M) => [...M, m]); }); return () => { if (LIVE.get(chat.id)) LIVE.delete(chat.id); }; }, []);
  // the plan in this conversation, handed off: its card keeps where they are, and North comes back here with where they stand
  const onPlanDone = (m, r) => { setMsgs((M) => M.map((x) => (x.id === m.id ? { ...x, planDone: r, seen: true } : x))); planBackM(chat, r); };
  // a plan listening (asks.jsx PlanCard): the field says what to say to it, as desktop's does
  const [planOn, setPlanOn] = useState(false), lateDeck = useLate();
  useEffect(() => { const f = (e) => setPlanOn(!!e.detail); addEventListener("north:plan", f); return () => removeEventListener("north:plan", f); }, []);
  // a plan you went with, two weeks on (tryit.jsx): it comes back here as an answer does
  useEffect(() => { const f = () => { const a = ANSWERS.tryLater; postLater(chat, { id: ++SEQ, turn: true, fresh: true, t: a.text, k: "tryLater", card: a.card, topic: a.topic }); }; /* and the chat goes to it */ addEventListener("north:try-later", f); return () => removeEventListener("north:try-later", f); }, []);
  const field = useRef(null);
  useEffect(() => { if (seed && seed.focus) setTimeout(() => { const t = document.querySelector(".nmc-bar .ed"); t && t.focus(); }, 380); }, []);
  // on a phone the keyboard says when it's coming (the moment you tap, before the field has focus), so the home steps aside
  // on the keyboard's own beat and curve; elsewhere focus says it
  useEffect(() => { const f = (e) => setTyping(!!e.detail.up); addEventListener("north:kb", f); return () => removeEventListener("north:kb", f); }, []);
  const smRef = useRef(null), pending = useRef(null);
  const stop = () => { const id = pending.current; pending.current = null; setBusy(false); if (id != null) setMsgs((M) => [...M.filter((m) => m.id !== id + 0.5), { id: id + 0.7, t: "Stopped.", stopped: true }]); };
  useEffect(() => { let on = true; try { window.claude && window.claude.use && window.claude.use("sample").then((sm) => { if (on) smRef.current = sm; }).catch(() => {}); } catch (e) {} return () => { on = false; }; }, []);
  const ask = (typed, about, reply) => { const q0 = curl(typed);
    if (busy) return;
    // the plan in front of you takes what you say to it ("Marco does 4 with Jordan", "keep 3", "yes"): what you said and what
    // changed land under it (needs-voice.js planEdit; typed, only the plan takes a yes)
    if (!about && chat.kind !== "people") { window.__northFromChat = true; let r = null; try { r = sayToList(q0); } finally { window.__northFromChat = false; }
      if (r) { setTxt(""); const id = ++SEQ; setMsgs((M) => [...M, { id, me: true, t: q0 }, { id: id + 0.5, nline: true, fresh: true, t: r }]); return; } }
    // where a decision stands ("is Sam moving back?") is answered from the decision itself, as on the desktop (goals.jsx standing)
    { const r = !about && chat.kind !== "people" ? standing(q0) : null; if (r) { setTxt(""); const id = ++SEQ; setMsgs((M) => [...M, { id, me: true, t: q0, topic: "Sam back to Outbound" }, { id: id + 0.5, says: true, fresh: true, t: `${r}.` }]); return; } }
    // "Show me the webinar deck": the file, to open (files.jsx fileNamed, as on the desktop); "How's Sam doing?": who they are, what they run and
    // what they're waiting on you for (agents-concept.jsx). Neither was understood here (overnight, Dec 25)
    if (!about && chat.kind !== "people") { const op = /^\s*(?:please\s+)?(?:open|show me|pull up|bring up|find|where(?:['’]?s| is))\s+(?:the |my |our )?(.*\b(?:deck|doc|report|packet|file|slides|one[- ]pager)\b.*)$/i.exec(q0.replace(/[?.!]+$/, "")), fs = fileSum(q0), f = fs ? fs.x : op && fileNamed(op[1]);
      const per = !f && /\b(sam|heather|jordan|caleb|lisa|dustin|paul|rick)\b/i.test(q0) && /\b(doing|working on|up to|plate|on track|going)\b/i.test(q0) && !/\b(back|outbound|demo)\b/i.test(q0) && !agentsIn(q0).length && window.__northAgents && window.__northAgents.match ? window.__northAgents.match(q0, [], []) : null;
      if (f || (per && per.ag === "north" && per.text)) { setTxt(""); const id = ++SEQ; setMsgs((M) => [...M, { id, me: true, t: q0, topic: f ? f.t : null }, f ? { id: id + 0.5, file1: { k: f.k, kind: f.slides ? "deck" : "report", t: f.t, d: [f.kind, f.dept].filter(Boolean).join(" · ") }, fresh: true, t: fs ? fs.text : "Here it is." } : { id: id + 0.5, says: true, fresh: true, t: per.text }]); return; } }
    // the deck's one question: what you type is read as its answer first (latedeck.js)
    { const r = !about && chat.kind !== "people" ? readOwner(q0, chat.id) : null; if (r) { setTxt(""); const id = ++SEQ; setMsgs((M) => [...M, { id, me: true, t: q0 }]); if (r.fill) setTimeout(r.fill, 500);
        setTimeout(() => postLater(chat, { id: id + 0.5, agent: "orin", take: { t: r.text }, next: r.tell || null }), r.fill ? 1100 : 700); return; } }
    // "take care of these": what was on screen when you said it (stashed by the page you said it on), as a plan to check
    // "what do I need to do today?" is the same plan, said as the day (Your Day's counts), never the old stack of calls
    if (!about && chat.kind !== "people") { const day = !TAKE.test(q0) && TODAY.test(q0), pl = takePlan(q0) || (TAKE.test(q0) || day ? planNow() : null);
      const line = pl && (day ? dayLine(pl, dayAgenda(0).items.length) : planLine(pl));
      if (pl) { setTxt(""); const id = ++SEQ; setMsgs((M) => [...M, { id, me: true, t: q0, topic: q0 }, pl.take.length ? { id: id + 0.5, plan: pl, fresh: true, t: line } : { id: id + 0.5, nline: true, fresh: true, t: line }]); return; } }
    // say the verb, North brings the rest: a meeting asked for here comes back as its card. "This" is what you're asking about,
    // or this conversation; "them" is who's in it
    { const P = { paul: "Paul", caleb: "Caleb", heather: "Heather", jordan: "Jordan", lisa: "Lisa", sam: "Sam", dustin: "Dustin" };
      const ctx = about ? { k: `q:${about}`, t: about.split(" · ")[0], full: about, kind: "chart" } : chat.kind === "people" ? { k: `chat:${chat.id}`, t: chat.title, kind: "chat", people: Object.keys(P).filter((k) => (chat.people || []).includes(P[k])) } : getThis();
      const md = chat.kind === "people" ? readTask(q0, ctx) || readMeeting(q0, ctx) : readAct(q0, ctx); // with people, "tell Lisa…" is a message to them
      if (md && md.kind === "task" && md.who === "me") { setTxt(""); const r = keepTask(md), id = ++SEQ; setMsgs((M) => [...M, { id, me: true, t: q0, about }, { id: id + 0.5, says: true, t: `Added to your tasks: ${md.what}, due ${dueLabel(md.due)}.` }]);
        toast(`Added: ${md.what}`, { l: "Undo", fn: () => dropTask(r.k) }); return; }
      if (md) { setTxt(""); const id = ++SEQ; setMsgs((M) => [...M, { id, me: true, t: q0, about, topic: md.kind ? md.what || md.text : titleOf(md) }, { id: id + 0.5, meet: md, t: actLine(md), fresh: true }]); return; } }
    if (chat.kind === "people" && !/\bnorth\b|^@/i.test(q0)) { setTxt(""); setMsgs((M) => [...M, { id: ++SEQ, me: true, t: q0, sent: `Sent to ${chat.people.join(" and ")}` }]); return; }
    setTxt(""); setBusy(true);
    const q = about ? `${about} · ${q0}` : q0; // routes on both; shows only what you typed
    // @ an agent (or "convene the team"): they answer, as on desktop
    if (!about && MAKE.test(q0)) { startQuestions(q0); return; }
    // asked to make a deck, a doc or a visual with nobody named: whoever makes those starts it, as on desktop (agents-concept.jsx makeAsk)
    const mk = !about && !agentsIn(q0).length && window.__northAgents && window.__northAgents.make ? window.__northAgents.make(q0) : null;
    if (mk) { const job = mk.start(), id = ++SEQ; if (mk.brings) deckBackM(chat, job); setMsgs((M) => [...M, { id, me: true, t: q0, topic: mk.task }, { id: id + 0.5, agent: mk.ag, take: { t: mk.brings ? mk.text : mk.text.replace(/, and I’ll tell you here when it’s done\.$/, ". You can watch it in Work.") }, typing: true }]);
      setTimeout(() => { setMsgs((M) => M.map((x) => (x.id === id + 0.5 ? { ...x, typing: false } : x))); setBusy(false); }, 900); return; }
    const named = AGENT_IDS.filter((id) => new RegExp(`(^|[^a-z])@?${id}\\b`, "i").test(q0)), talky = TALKY.test(q0), group = GROUP.test(q0);
    // two or more agents tagged (or named, asked to talk) always talk it over with each other, whatever the words
    const tagged = agentsIn(q0);
    if (!about && (tagged.length >= 2 || (talky && (named.length >= 2 || (group && !named.length))))) { huddle(tagged.length >= 2 ? tagged : named.length >= 2 ? named : CORE_IDS, q0); return; }
    if (!about && talky && named.length === 1 && !agentsIn(q0).length) { AT.used = true; runAgents(named, q0, false); return; }
    const conv = CONVENE.test(q0), ids = conv ? CORE_IDS : agentsIn(q0);
    if (ids.length && !about) { AT.used = true; runAgents(ids, q0, conv); return; }
    if (!about && (FOCUS.test(q0) || (/need|waiting|decision|\bcalls\b|\b(my|the|open|which|any|what|next|first|biggest) call\b|what do i (need|have) to do|to do\b/i.test(q) && !/take/i.test(q) && !asked(q0)))) {
      const id = ++SEQ; setTxt(""); setBusy(true);
      setMsgs((M) => [...M, { id, me: true, t: q0, about, topic: /today|my list|my day/i.test(q0) ? "Today" : "Calls waiting on you" }, { id: id + 0.5, working: /today|my list|my day/i.test(q0) ? ["Reading your calendar", "Reading what’s waiting on you"] : ["Reading what’s waiting on you", "Ranking by what it’s worth by Dec 31"] }]);
      const day = /today|my list|my day|what do i (need|have) to do/i.test(q0);
      setTimeout(() => { setMsgs((M) => [...M.filter((m) => m.id !== id + 0.5), day ? { id: id + 0.7, decide: true, ...todayList() } : { id: id + 0.7, decide: true, t: decideText() }]); setBusy(false); }, 1600);
      return;
    }
    // desktop's answering (chat.jsx): the script answers what it knows, with its chart (every kind, not just the phone's
    // three). What it doesn't know, a chart already on screen, or a question about something you were looking at goes to
    // Claude with North's own numbers (liveAnswer: the same prompt and charts desktop uses). Without Claude, the script's best
    const num = !about && !meaning(q0) ? numberSaid(q0) : null, numCard = num && num.id && PAGE_CHART.card ? PAGE_CHART.card(num.id) : null;
    const p0 = (!about && (meaning(q0) || num || meetingSaid(q0) || asked(q0) || {}).text) || plain(q0) || (/^\s*who\b/i.test(q0) && !about && !askedKey(q0) ? (localAnswer(q0) || {}).text : null), a = answerFor(q), k = keyOf(a), fell = !p0 && k === "lanes" && !/lane|sales|behind|gap|team/i.test(q);
    const repeat = !!(a && a.card && msgs.some((m) => m.card === a.card)), sm = smRef.current;
    const goLive = !!sm && !p0 && (fell || repeat || !!about);
    const id = ++SEQ, t0 = Date.now(); pending.current = id;
    const lastTopic = () => { const x = [...msgs].reverse().find((m) => m.me && m.topic); return x ? x.topic : null; };
    let tp = null; // what this turn is about: a quiet rule marks the thread when the subject changes
    const land = (msg, min) => setTimeout(() => { if (pending.current !== id) return; pending.current = null; setMsgs((M) => M.map((m) => (m.id === id + 0.5 ? { id: id + 0.5, turn: true, fresh: true, topic: tp, ...msg } : m))); setBusy(false); }, Math.max(0, min - (Date.now() - t0)));
    if (goLive) {
      const turns = msgs.filter((m) => (m.me && m.t) || (!m.me && m.t && !m.working && !m.agent)).slice(-8).map((m) => (m.me ? `Person: ${m.t}` : `North: ${String(m.t).replace(/\n+/g, " ")}`)).join("\n");
      const shown = [...new Set(msgs.filter((m) => m.card && m.k).map((m) => m.k))];
      tp = about ? lastTopic() || about.split(" · ")[0] : a && !fell ? a.topic : null;
      setMsgs((M) => [...M, { id, me: true, t: q0, about, topic: tp }, { id: id + 0.5, turn: true, fresh: true, working: ["Reading the question", "Pulling the numbers", "Writing it up"] }]);
      liveAnswer(sm, { ask: q0, turns, shown, topic: about || null, qt: about ? { t: reply ? `${about}. ${reply}` : about } : null })
        .then((r) => land({ t: r.text, k: r.key && r.key !== "live" ? r.key : null, card: r.card || null }, 900))
        .catch(() => land(about ? { t: reply || (a && a.text) || "Here’s where it stands." } : repeat ? { t: a.text } : { t: p0 || (a && a.text) }, 900));
      return; }
    if (about) {
      tp = lastTopic() || about.split(" · ")[0];
      setMsgs((M) => [...M, { id, me: true, t: q0, about, topic: tp }, { id: id + 0.5, turn: true, fresh: true, working: [`Reading ${about}`] }]);
      land({ t: reply || p0 || (a && a.text) || "Here’s where it stands." }, 1200); return; }
    const scripted = !p0 && !fell && a && a.card && !repeat;
    // not a question the script knows, and no Claude to ask: the closest thing North does know, with its chart when there is one
    // a call waiting on you, named by its person or by two of its own words (stems of 4+ letters, common words left out)
    const decHit = !scripted && !p0 && (fell || repeat) && !namedAnswer(q0) ? (() => { const COMMON = /^(what|when|where|which|with|would|could|should|about|have|this|that|there|their|they|doing|going|does|been|make|need|want|tell|show|know|think|good|well|much|many|more|most|some|thing|things|today|right|really)$/;
      const ws = (q0.toLowerCase().match(/[a-z]{4,}/g) || []).filter((w) => !COMMON.test(w)).map((w) => w.replace(/(ing|ed|es|s)$/, "")).filter((w) => w.length >= 3); if (!ws.length) return null;
      const sc = (m) => { const title = m.t.toLowerCase(), t = `${m.sit || ""} ${m.opts.map((o) => o.l).join(" ")}`.toLowerCase(), who = nameOf(m.who).toLowerCase();
        return ws.filter((w) => title.includes(w)).length * 2 + ws.filter((w) => t.includes(w)).length + (ws.some((w) => who.startsWith(w)) ? 2 : 0); };
      const best = DECISIONS().map((m) => [sc(m), m]).sort((x, y) => y[0] - x[0])[0]; return best && best[0] >= 2 ? best[1] : null; })() : null;
    const la = !scripted && !p0 && !decHit && (fell || repeat) ? localAnswer(q0) : null, lk = la && la.key && la.card && !msgs.some((m) => m.card === la.card) ? la.key : null;
    tp = scripted ? a.topic : decHit ? "Calls waiting on you" : la ? la.topic || null : !p0 && a && !fell ? a.topic : null;
    setMsgs((M) => [...M, { id, me: true, t: q0, about, topic: tp }, { id: id + 0.5, turn: true, fresh: true, working: decHit ? ["Reading what’s waiting on you"] : scripted ? a.steps || ["Pulling the numbers"] : ["Reading what’s moving"] }]);
    if (decHit) {
      const rec = decHit.opts.find((o) => o.rec) || decHit.opts[0];
      land({ t: `${decHit.t}. ${(decHit.sit || "").split(/(?<=\.)\s/)[0]} ${nameOf(decHit.who)} recommends: ${rec.l.charAt(0).toLowerCase() + rec.l.slice(1)}. It’s waiting on your call.`, openDec: decHit.k, decWho: nameOf(decHit.who) }, 1400); return; }
    land(numCard ? { t: num.text, card: numCard } : scripted ? { t: a.text, k, card: a.card } : la ? { t: la.text, k: lk, card: lk ? la.card : null } : { t: p0 || (fell ? "That one isn’t in what I can see yet. Try me on revenue, the plan, Sales, renewals, hiring or a customer, and I’ll pull the numbers." : (a && a.text) || "Here’s where things stand.") }, scripted || lk || numCard ? 2200 : 1200);
  };
  // a decision tapped in the stack: it opens in the thread, after a line saying which one you picked
  const take = (m, ag) => { const id = ++SEQ;
    setMsgs((M) => M.map((x) => (x.id === m.id ? { ...x, took: true } : x)));
    setTimeout(() => { setMsgs((M) => [...M, { id, agent: ag, k: m.k, typing: true }]);
      setTimeout(() => setMsgs((M) => M.map((x) => (x.id === id ? { ...x, typing: false } : x))), 750); }, 250); };
  // @ an agent, or convene the team (desktop's runAgents): they weigh in on what you named, else on what you were just
  // looking at. A convened round opens with them joining together, each speaks 1.3s apart, then North says where they land
  const runAgents = (ids, q0, conv) => {
    const rest = q0.replace(/@\w+/g, "").replace(CONVENE, "").trim();
    const named = rest.length > 3 && !/^(what|thoughts|any)\b/i.test(rest) ? answerFor(rest) : null, nk = named && keyOf(named);
    const lastA = [...msgs].reverse().find((m) => m.turn && !m.working && m.k && m.topic);
    const key = nk && nk !== "lanes" ? nk : lastA ? lastA.k : "year", topic = nk && nk !== "lanes" ? named.topic : lastA ? lastA.topic : "Path to $40M";
    const tk = takesFor(key, topic), id = ++SEQ, GAP = 1300, TYPE = 750, lead = conv ? 700 : 250;
    setMsgs((M) => [...M, { id, me: true, t: q0, topic }, ...(conv ? [{ id: id + 0.1, join: ids, topic }] : [])]);
    ids.forEach((aid, i) => { const mid = id + 0.2 + i * 0.01, take = tk[aid] || { t: `I’ll look at ${topic} from my side and come back here.`, src: AGENTS[aid].role };
      setTimeout(() => setMsgs((M) => [...M, { id: mid, agent: aid, k: key, take, typing: true }]), lead + i * GAP);
      setTimeout(() => setMsgs((M) => M.map((x) => (x.id === mid ? { ...x, typing: false } : x))), lead + i * GAP + TYPE); });
    const after = lead + (ids.length - 1) * GAP + TYPE + 1100;
    if (conv && tk.synth) { setTimeout(() => setMsgs((M) => [...M, { id: id + 0.5, turn: true, fresh: true, synth: true, topic, working: [`Reading ${ids.map((x) => AGENTS[x].n).join(", ").replace(/, ([^,]*)$/, " and $1")}`, "Finding where they differ"] }]), after);
      setTimeout(() => { setMsgs((M) => M.map((x) => (x.id === id + 0.5 ? { id: id + 0.5, turn: true, fresh: true, synth: true, topic, t: tk.synth } : x))); setBusy(false); }, after + 1500); }
    else setTimeout(() => setBusy(false), after - 1100);
  };
  // making something: North asks first (in a sheet over the bar), then builds, then puts it where you said
  useEffect(() => { const h = msgs.find((m) => m.huddle && !m.done); if (!h) return; const left = Math.max(0, h.t0 + (h.talk || SYNC_TALK).length * TALK_EVERY + 1600 - Date.now());
    if (h.talk) { const t = setTimeout(() => { const id = ++SEQ;
        setMsgs((M) => [...M.map((x) => (x === h ? { ...x, done: true } : x)), { id, agent: h.lead, k: h.key, take: h.report, typing: true }]);
        setTimeout(() => { setMsgs((M) => M.map((x) => (x.id === id ? { ...x, typing: false } : x))); setBusy(false); }, 750); }, left);
      return () => clearTimeout(t); }
    const offer = () => setTimeout(() => setMsgs((M) => (M.some((x) => x.routine === "mondaysync") ? M : [...M, { id: ++SEQ, routine: "mondaysync" }])), 1600);
    const t = setTimeout(() => { offer(); setMsgs((M) => [...M.map((x) => (x === h ? { ...x, done: true } : x)), { id: ++SEQ, handback: true, by: "orin", t: "The Monday sync doc is ready. I led with the gap and said plainly there’s no margin.",
      file: { k: "syncdoc", t: "Monday sync doc", d: "The number, what moved, what’s stuck, and the two calls this week" }, act: { l: "Share in the sync", done: "Shared in #monday-sync", say: "Shared in #monday-sync" } }]); }, left);
    // offer(): then North offers it as a routine, the card on its own (its first sentence says why), as desktop's sync does. It's
    // started as the doc lands, since the doc marks the huddle done and that ends this effect (a timer kept here would be cleared)
    return () => clearTimeout(t); }, [msgs.some((m) => m.huddle && !m.done)]);
  const [title, setTitle] = useState(chat.title);
  const onWork = (m) => { setMsgs((M) => M.map((x) => (x.id === m.id ? { ...x, done: true } : x)));
    const later = (ms, add) => setTimeout(() => setMsgs((M) => [...M, ...add]), ms);
    if (m.work.k === "speakers") later(700, [{ id: ++SEQ, work: { k: "invites", t: "Webinar invite list · Orin", d: "Orin can build Heather’s invite list from HubSpot.", act: "Hand it to Orin", done: "Orin has it" } }]);
    if (m.work.k === "invites") { later(1600, [{ id: ++SEQ, person: "orin", fresh: true, t: "The invite list is ready: 38 brokerages, sample data." }]);
      later(3600, [{ id: ++SEQ, person: "heather", fresh: true, t: "Can you pick the date? Late January works for marketing." }]);
      later(4600, [{ id: ++SEQ, work: { k: "project", t: "Q1 brokerage webinar · 3 pieces of work", d: "Jordan pulls the list by Thursday, Orin builds the invites, you pick the date.", act: "Make it a project", done: "It’s a project: Q1 brokerage webinar" } }]); }
    if (m.work.k === "project") { chat.title = "Q1 brokerage webinar"; setTitle(chat.title);
      later(600, [{ id: ++SEQ, says: true, fresh: true, t: "Here’s where you landed." }, { id: ++SEQ, brief: [["Hook", "How other brokerages use Felix on listings"], ["Speakers", "Two customers, picked by Jordan"], ["Invites", "38 brokerages over 50 agents (sample)"], ["Date", "Late January, you to confirm"]] }]); } };
  const onRoutine = (m, v) => setMsgs((M) => M.map((x) => (x.id === m.id ? { ...x, done: v } : x)));
  const onRoutineEdit = (m, t) => setMsgs((M) => M.map((x) => (x.id === m.id ? { ...x, edited: true, routine: { ...x.routine, t } } : x)));
  const [qflow, setQflow] = useState(null);
  const startQuestions = (q0) => { const id = ++SEQ;
    setMsgs((M) => [...M, { id, me: true, t: q0, topic: "Booked ARR · Outbound" }, { id: id + 0.5, says: true, fresh: true, t: "Three quick questions so I build the right one." }]);
    setTimeout(() => { setQflow({ step: 0, answers: [] }); setBusy(false); }, 900); };
  const answerQ = (a) => { const f = qflow; if (!f) return; const answers = [...f.answers, a];
    setMsgs((M) => [...M, { id: ++SEQ, answered: { q: QS[f.step].q, a } }]);
    if (f.step < QS.length - 1) { setQflow({ step: f.step + 1, answers }); return; }
    setQflow(null); buildIt(answers); };
  const buildIt = (A) => { const id = ++SEQ, t0 = Date.now(), dur = BUILD_STEPS.length * STEP_EVERY + 500; setBusy(true);
    setMsgs((M) => [...M, { id, build: true, title: "Booked ARR · Outbound", t0 }]);
    setTimeout(() => { const where = A[2] || QS[2].say;
      const say = /sync/i.test(where) ? "It’s in Orin’s Monday sync doc, under Outbound." : /home/i.test(where) ? "It’s pinned to your Dashboard, beside your charts." : "Here it is.";
      const card = { ...ANSWERS.outbound.card, tray: /sync/i.test(where) ? { button: "Open the sync doc", open: "sync" } : null };
      setMsgs((M) => [...M.map((x) => (x.id === id ? { ...x, done: true, t1: Date.now() } : x)), { id: id + 0.5, turn: true, fresh: true, head: true, t: say, card, k: "made", topic: "Booked ARR · Outbound" }]); setBusy(false); }, dur); };
  // a huddle you asked for (desktop's huddleFor): they talk it over where you can watch, line by line, then the lead comes back
  // with where they landed. "Riley and Calvin, can you chat about it" / "@Orin @Riley talk it through" / "can you two discuss this"
  const huddle = (ids, q0) => { AT.used = true; setBusy(true);
    const lastA = [...msgs].reverse().find((m) => m.turn && !m.working && m.k && m.topic), lastAg = [...msgs].reverse().find((m) => m.agent && m.k);
    const rest = q0.replace(/@?\b(orin|riley|calvin|marco|fia)\b/gi, " ").replace(TALKY, " ").replace(GROUP, " ").replace(/\b(can|could|you|please|and|about|it|this|that|over|with|each|other|to|the)\b/gi, " ").replace(/[,?.!]/g, " ").replace(/\s+/g, " ").trim();
    const named = rest.length > 3 ? answerFor(rest) : null, nk = named && keyOf(named);
    const key = nk && nk !== "lanes" ? nk : lastA ? lastA.k : lastAg ? lastAg.k : "year", topic = nk && nk !== "lanes" ? named.topic : lastA ? lastA.topic : (ANSWERS[key] && ANSWERS[key].topic) || "Path to $40M";
    // they quote you in your own words, minus the @names; the stripped "rest" is only for finding the topic
    const said = q0.replace(/@?\b(orin|riley|calvin|marco|fia)\b,?/gi, " ").replace(/\s+/g, " ").trim().replace(/^(,|and|&)\s*/i, "").trim();
    const lead = ids.includes("riley") ? "riley" : ids[0], H = huddleFor(key, topic, lead, ids, rest.length > 3 ? said : "");
    const names = ids.map((x) => AGENTS[x].n).join(", ").replace(/, ([^,]*)$/, " and $1"), id = ++SEQ;
    const order = H.transcript.map(([a]) => a), nows = [...order.slice(1).map((a) => `${AGENTS[a].n} is replying`), `${AGENTS[lead].n} is writing up where they landed`];
    setMsgs((M) => [...M, { id, me: true, t: q0, topic }, { id: id + 0.5, huddle: true, t0: Date.now() + 400, talk: H.transcript, nows, lead, key, ids,
      title: `${names} on ${topic.charAt(0).toLowerCase() + topic.slice(1)}`, doneTitle: `${names} talked it through`, report: { t: `${H.asked}\n\n${H.text}`, src: H.src } }]); };
  // watching a subject: North posts into this chat when its number moves (desktop: once, after a few seconds)
  const WSt = useWatching(), watched = useMemo(() => new Set(Object.keys(WSt.info).filter((k) => WSt.info[k].on)), [WSt.info]), watchT = useRef({});
  const [wl, setWl] = useState(false); // the Watching sheet
  useEffect(() => () => Object.values(watchT.current).forEach((t) => typeof t === "number" && clearTimeout(t)), []);
  const toggleWatch = (topic) => { const on = !watched.has(topic);
    wsSet((i) => ({ ...i, [topic]: { since: "Today", last: null, ...(i[topic] || {}), on } }));
    if (!on) { clearTimeout(watchT.current[topic]); toast("Stopped watching"); return; }
    toast("Watching. North posts here when it moves");
    const u = UPDATES[topic]; if (!u || watchT.current[topic + ":done"]) return;
    watchT.current[topic] = setTimeout(() => { watchT.current[topic + ":done"] = true; const id = ++SEQ;
      WS.seen.delete(topic); wsSet((i) => ({ ...i, [topic]: { ...(i[topic] || {}), last: `Just now · ${u.update || "Update"}` } }));
      setMsgs((M) => [...M, { id, turn: true, fresh: true, update: u.update || "Update", topic, t: u.text, card: u.card || null, k: null, sk: TOPIC_KEY[topic] || null }]); }, WATCH_MS); };
  // Open in chat, from the Watching sheet: where it stands, posted into this conversation under its Watching rule (desktop's goWatch)
  const openWatched = (tp) => { setWl(false); const v = WS.info[tp] || {}, d = v.d, u = UPDATES[tp], id = ++SEQ;
    const when = v.last ? v.last.split(" · ")[0].toLowerCase() : "just now", t = (d && d.text) || (u && u.text) || `No change since ${v.since || "you started watching"}.`;
    setTimeout(() => setMsgs((M) => [...M, { id, turn: true, fresh: true, update: true, when, topic: tp, t, card: (!(d && d.text) && u && u.card) || null, k: null, sk: TOPIC_KEY[tp] || null }]), 300); };
  const W = useMemo(() => ({ watched, toggle: toggleWatch }), [watched, msgs]);
  // a reading on a chart (Ask North) rides along over the bar: you write the question about it, or just send
  const [quote, setQuote] = useState(null);
  const onAskAny = (q) => { if (q && typeof q === "object" && q.open) { onOpenChat && onOpenChat(q.open); return; }
    if (q && typeof q === "object" && q.quote) { setQuote(q.quote); if (!matchMedia("(pointer: coarse)").matches) setTimeout(() => { const e = document.querySelector(".nmc-bar .ed"); e && e.focus(); }, 60); return; }
    typeof q === "string" ? ask(q) : ask(q.text, q.about, q.reply); };
  const send = (t) => { if (quote) { const qq = quote; setQuote(null);
      // feedback on a step of something North built: it says what it'll change (prototype: it doesn't redraw)
      if (qq.startsWith("Step ·")) ask(t || "Change this", qq, `Got it. I’ll redo that step with “${t || "your note"}” and redraw the chart.`); else ask(t || "What’s behind this?", qq); } else ask(t); };
  const firstDone = msgs.some((m) => m.turn && !m.working);
  const building = msgs.some((m) => m.build && !m.done);
  const conv = chat.kind === "people" ? [`Message ${chat.people.join(" and ")}…`] : chat.kind === "sync" ? (msgs.some((m) => m.handback) ? ["Tell Orin what to change…"] : ["Jump in, or @ an agent…"]) : null;
  const phs = conv ? conv : planOn ? ["Say who does what…"] : lateDeck.made && lateDeck.chat === chat.id && !lateDeck.who ? ["Say a name, or “you pick”…"] : quote ? (quote.startsWith("Step ·") ? ["Tell North what to change…"] : ["Ask about this…"]) : building ? ["Tell North what to change…"] : !thread ? ["What needs me today?", "Why is Outbound behind?", "Who owns NRR?", "Where does ARR land this year?"]
    : firstDone && !AT.used ? ["Type @ to bring in an agent…", "Ask North anything…", "@Riley what should we plan for?", "Convene the team on the plan"]
    : ["Ask North anything…", "Why is Outbound behind?", "@Calvin which accounts are at risk?", "Convene the team on the plan"];
  // closing a chart: measure the card where it sits now and fold into that, so the box lands exactly on it (no hop at the end)
  const closeFull = () => { const el = full && full.el; if (el && el.isConnected) { const f = measure(el, ".nmc-head h4"); setFull((x) => x && { ...x, from: f }); requestAnimationFrame(() => setFull(null)); } else setFull(null); };
  const [decPage, setDecPage] = useState(null); // a decision opens as its own page, out of the card you tapped (as on Home)
  const openDecision = (m, el) => setDecPage({ k: m.k, from: el ? measure(el, ".nmc-dcard-s .nmc-pf", ".nmc-dcard-s b") : null });
  useEffect(() => { if (seed && seed.draft) { setTxt(seed.draft); setTimeout(() => { const t = document.querySelector(".nmc-bar .ed"); t && t.focus({ preventScroll: true }); }, 380); } else if (seed && seed.quote) setQuote(seed.quote); else if (seed && seed.text) ask(seed.text, seed.about, seed.reply); else if (seed && seed.dec) { const m = DECISIONS().find((x) => x.k === seed.dec); if (m) openDecision(m); } }, []);
  return (
    <div className={`nmc${thread ? " is-thread" : ""}`}>
      <AnimatePresence initial={false}>{!thread && <motion.div key="home" className="nmc-homewrap" animate={txt.trim() || typing ? { opacity: 0, y: -8, filter: "blur(3px)" } : { opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }} style={{ pointerEvents: txt.trim() || typing ? "none" : "auto" }} exit={{ opacity: 0, transition: { duration: 0.2 } }}><Home onAsk={ask} /></motion.div>}</AnimatePresence>
      {thread && <WatchCtx.Provider value={W}><div className="nmc-list" ref={list} {...listEvents}><div className="nmc-list-in" ref={inner}>{(() => { let cur = null;
        return msgs.map((m) => { const rule = m.update ? <motion.p key={m.id + "r"} className="nmc-upd" initial={m.seen ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: EASE }}>Watching {m.topic} · {m.when || "just now"}</motion.p> : m.me && m.topic && cur && m.topic !== cur ? <TopicRule key={m.id + "r"} topic={m.topic} m={m} watching={watched.has(m.topic)} /> : null;
          if (m.me && m.topic) cur = m.topic;
          return <React.Fragment key={m.id}>{rule}<Msg m={m} onAsk={onAskAny} onExpand={(m, el) => { follow.current = false; stopGlide(); setFull({ ...m, el, from: measure(el, ".nmc-head h4") }); }} onOpen={openDecision} onTake={take} onStep={(t) => setQuote(`Step · ${t}`)} onWork={onWork} onRoutine={onRoutine} onRoutineEdit={onRoutineEdit} onPlanDone={onPlanDone} /></React.Fragment>; }); })()}</div></div></WatchCtx.Provider>}
      {thread && <i className="nmc-band" aria-hidden="true" />}
      <AnimatePresence>{decPage && <DecisionPage key="dec" k={decPage.k} from={decPage.from} onClose={() => setDecPage(null)} onAsk={(q) => { setDecPage(null); onAskAny(q); }} />}</AnimatePresence>
      <AnimatePresence>{wl && <WatchSheet key="wl" onClose={() => setWl(false)} onOpen={openWatched} />}</AnimatePresence>
      <WatchCtx.Provider value={W}><AnimatePresence>{full && <Full key="full" k={full.k} c={full.card} topic={full.topic} from={full.from} onAsk={onAskAny} onClose={closeFull} />}</AnimatePresence></WatchCtx.Provider>
      <header className="nmc-top"><MenuBtn onClick={onMenu} onBack={onBack} /><span aria-hidden="true" />{/* no title in the bar: the question is right under it (Seth, Dec 16: "i dont think we need anything"), as Your Day and Work */}
        <span className="nmc-top-r"><WatchBtn onClick={() => setWl(true)} />{thread && onNew && <button type="button" className="nmc-new" aria-label="New chat" onClick={onNew}><svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3.5H4.5a1.5 1.5 0 0 0-1.5 1.5v8.5A1.5 1.5 0 0 0 4.5 15H13a1.5 1.5 0 0 0 1.5-1.5V10" /><path d="M12.6 2.9a1.4 1.4 0 0 1 2 2L9 10.5l-2.6.6.6-2.6Z" /></svg></button>}</span></header>
      <AnimatePresence>{thread && down && <motion.button key="down" type="button" className="nmc-down" aria-label="Jump to the latest" initial={{ opacity: 0, y: 6, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 6, scale: 0.9 }} transition={{ duration: 0.22, ease: EASE }} {...keep(toLatest)}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M7 2.5v9M3 7.5l4 4 4-4" /></svg></motion.button>}</AnimatePresence>
      <div className="nmc-barwrap" ref={barRef}><Toast />
        <AnimatePresence initial={false}>{quote && <motion.div key={quote} className="nmc-ctx" initial={{ opacity: 0, height: 0, marginBottom: 0 }} animate={{ opacity: 1, height: 36, marginBottom: 8 }} exit={{ opacity: 0, height: 0, marginBottom: 0 }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.1 }}>
          <svg width="13" height="13" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.2" strokeLinecap="round" aria-hidden="true"><path d="M2 10V6.5M4.7 10V3.5M7.3 10V5.5M10 10V2" /></svg><span>{quote}</span>
          <button type="button" aria-label="Remove what this is about" {...keep(() => setQuote(null))}><svg width="10" height="10" viewBox="0 0 10 10" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M2 2l6 6M8 2 2 8" /></svg></button></motion.div>}</AnimatePresence>
        <AnimatePresence initial={false}>{qflow && <QSheet key="qs" step={qflow.step} onAnswer={answerQ} onSkip={() => answerQ(QS[qflow.step].opts[0][0])} onClose={() => { setQflow(null); setMsgs((M) => [...M, { id: ++SEQ, says: true, fresh: true, t: "No problem. Ask again when you want it." }]); }} />}</AnimatePresence>
        {!qflow && <ReplyBar talk value={txt} setValue={setTxt} onSend={send} quote={quote} phs={phs} placeholder={thread ? "Ask North anything…" : "What needs me today?"} onFocus={() => { if (!kbfx()) setTyping(true); }} onBlur={() => { if (!kbfx()) setTyping(false); }} busy={busy} onStop={stop} />}</div>
    </div>);
}
