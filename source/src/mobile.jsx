// North Mobile: North built for a phone, not the desktop squeezed onto one — and built from Seth's Figma phone frames
// (pcIzcCZq3M7d94DmGATwaL, Page 2), nothing else. The chat is the app: it opens on the chat home ("What should we work on?",
// the stack, the Reply bar) and asking turns it into the thread with the phone cards (mchat.jsx).
// The menu opens the way Claude's app does: the places first, large (Home, Ask, Work, More — More holds the rest of the
// desktop sidebar: Agents, Meetings, Company Health, ARR movement and the Teams), then what you've pinned, then your chats.
// On a desktop it shows inside a phone (#phone, a 393 × 852 screen like the Figma frames); on a phone it's full screen.
import { readAct, MeetRise, getThis, keepTask, dueLabel, reportLine } from "./asks.jsx";
import { sayToList, planNow, planLine, TAKE, seen, stashPlan } from "./needs-voice.js";
import { dropTask } from "./booked.js";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "motion/react";
import { MChat, CHATS, CONV_LIST, CONV_FILES, ToastHost, ShareSheet, sendToPeople, toast, DecisionPage } from "./mchat.jsx";
import { TaskPage } from "./mmeet.jsx";
import { dayAgenda, tasksOf } from "./meetings.jsx";
import { PHOTOS } from "./photos.js";
import { MHome } from "./mhome.jsx";
import { MWork, JobPage } from "./mwork.jsx";
import { getWho } from "./seat.js";
import { MDay } from "./mday.jsx";
import { MTeam } from "./mteam.jsx";
import { MHealth } from "./mhealth.jsx";
import { MAgents } from "./magents.jsx";
import { MSettings } from "./msettings.jsx";
import { FileHost, FILE_OF, showFile } from "./files.jsx";
import { MotionCtx } from "./visuals.jsx";
import { MCTX, tOpen } from "./mmotion.js";
import { AGENTS } from "./agents.jsx";
import { PEOPLE } from "./team-talk.js";
import { NorthLogo } from "./marks.jsx";
import { DialRoot, useDialKit } from "dialkit";
import { TuneLayer } from "./tune.jsx";
import { MDIALS, MDIAL_OPTS, applyDials, T } from "./mtune.js";
import { C } from "./lib.js";

const NAVY = C.navy, EASE = [0.22, 1, 0.36, 1];

const KB = { h: 0 }; // the keyboard's height, once it has told us
export function MobileApp({ framed, start }) { // start: the page it opens on, where there is no address to say (the design system)
  const [n, setN] = useState(0), [seed, setSeed] = useState(() => (!start && location.hash === "#arr-movement" ? { text: MORE.find((r) => r[1] === "ARR movement")[2] } : null)), /* desktop's address for ARR movement asks what the menu's row asks (the overnight phone walk: it landed on Ask North's home) */ [menu, setMenu] = useState(false), [view, setView] = useState(() => start || (location.hash === "#work" ? "work" : location.hash === "#your-day" ? "day" : location.hash === "#dashboard" ? "home" : location.hash === "#company-health" || location.hash.startsWith("#metric-") ? "health" : location.hash === "#agents" ? "agents" : location.hash === "#settings" ? "settings" : TEAM_OF[location.hash.slice(6)] && location.hash.startsWith("#dept-") ? `team:${TEAM_OF[location.hash.slice(6)]}` : "chat")); // chat first: on a phone you come to see what needs you and to ask; Home is first in the menu
  const p = useMotionValue(0), root = useRef(null), g = useRef(null);
  // the motion dials, as on desktop: D shows them (hidden on load and in shared links), and they tune the phone's own moves
  const V = useDialKit("North Mobile", MDIALS, MDIAL_OPTS), [replay, setReplay] = useState(0);
  useEffect(() => { applyDials(V, root.current); }, [JSON.stringify(V)]);
  // the keyboard, as a native app has it: the app rises with the keyboard, on the keyboard's own curve, the moment the field
  // takes focus (it knows how tall the keyboard is from last time; a fair guess the first time). Not on touch-down: moving the
  // field under the finger would make the tap miss it. When the keyboard says where it really is, the app settles there
  useEffect(() => { const vv = window.visualViewport, el = root.current;
    if (framed || !vv || !el || !matchMedia("(pointer: coarse)").matches) return;
    const CURVE = "cubic-bezier(.32,.72,0,1)";
    let kb = KB.h || Math.round(window.innerHeight * 0.41), up = false;
    // the frame always moves from where it is: the first time, it has no height of its own yet (it's pinned to both edges),
    // and the move used to start from nothing, collapsing the whole app and growing it back up under the keyboard
    const put = (h, top, ms) => { if (!el.style.height) { el.style.transition = "none"; el.style.height = `${el.offsetHeight}px`; el.style.top = `${el.offsetTop}px`; el.style.bottom = "auto"; void el.offsetHeight; }
      el.style.transition = ms ? `height ${ms}ms ${CURVE}` : "none"; el.style.top = `${top}px`; el.style.height = `${h}px`; el.style.bottom = "auto"; };
    // what makes room for the keyboard (the chat home stepping aside) moves on this same beat, from the same moment
    const say = (v) => dispatchEvent(new CustomEvent("north:kb", { detail: { up: v } }));
    document.documentElement.dataset.kbfx = "1";
    const root0 = document.documentElement, covered = (v) => root0.classList.toggle("kb-up", v); // the keyboard covers the home line: what sits at the foot stops leaving room for it
    const raise = () => { if (up) return; up = true; covered(true); say(true); put(window.innerHeight - kb, 0, 320);
      // no keyboard came (a hardware keyboard, an iPad): give the room back
      setTimeout(() => { if (up && window.innerHeight - vv.height < 120) { up = false; covered(false); if (!isField(document.activeElement)) say(false); put(window.innerHeight, 0, 260); } }, 900); };
    const lower = () => { if (!up) return; up = false; covered(false); say(false); put(window.innerHeight, 0, 320); };
    const isField = (n) => n && n.closest && n.closest("[data-kb]");
    const fit = () => { const cover = window.innerHeight - vv.height;
      if (cover > 120) { KB.h = kb = Math.round(cover); if (!up) say(true); up = true; covered(true); const dh = Math.abs(el.offsetHeight - vv.height); put(vv.height, vv.offsetTop, dh > 2 && dh < 200 && !vv.offsetTop ? 140 : 0); }
      else if (up && !isField(document.activeElement)) lower();
      if (window.scrollY) window.scrollTo(0, 0); };
    const fin = (e) => { if (isField(e.target)) raise(); };
    // iOS: a field low on the screen makes Safari pan the whole page as the keyboard comes up (the lurch). So a tap on the
    // field first gives focus to an invisible field at the very top (nothing to pan to), the app rises with the keyboard,
    // and once the keyboard is up the focus moves into the real field, caret at the end. The keyboard never goes down between
    const iOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    let proxy = null, t0 = null;
    if (iOS) { proxy = document.createElement("div"); proxy.setAttribute("contenteditable", "plaintext-only"); proxy.setAttribute("aria-hidden", "true"); proxy.setAttribute("data-kb", ""); proxy.tabIndex = -1;
      // the same keyboard the real field asks for (return says Send, suggestions on), so the hand-off doesn't change the
      // keyboard's height halfway up (the suggestion strip appearing was a second, smaller lurch)
      proxy.setAttribute("enterkeyhint", "send"); proxy.setAttribute("autocorrect", "on"); proxy.setAttribute("autocapitalize", "sentences"); proxy.spellcheck = true;
      proxy.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px;pointer-events:none;overflow:hidden;caret-color:transparent;"; document.body.appendChild(proxy); }
    const caretEnd = (f) => { try { if ("setSelectionRange" in f) { f.setSelectionRange(f.value.length, f.value.length); return; } /* an input or a textarea keeps its own caret: a page selection laid over it took the typing away */ const r = document.createRange(); r.selectNodeContents(f); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); } catch (e) {} };
    const ts = (e) => { const f = isField(e.target); t0 = f && f !== document.activeElement && f !== proxy ? { f, x: e.touches[0].clientX, y: e.touches[0].clientY } : null; };
    const te = (e) => { if (!t0 || !proxy) return; const t = e.changedTouches[0], f = t0.f; const moved = Math.hypot(t.clientX - t0.x, t.clientY - t0.y) > 10; t0 = null; if (moved) return;
      e.preventDefault(); proxy.focus({ preventScroll: true }); raise();
      setTimeout(() => { if (document.activeElement !== proxy) return; f.focus({ preventScroll: true }); caretEnd(f); }, 360); };
    if (iOS) { addEventListener("touchstart", ts, { capture: true, passive: true }); addEventListener("touchend", te, { capture: true, passive: false }); }
    // a tap that will open a field a moment later (Work's "Tell Orin what to change") holds the keyboard up on the stand-in now,
    // inside the tap; the field takes it over when it's there
    window.__northHoldKb = () => { if (!proxy) return; proxy.focus({ preventScroll: true }); raise(); };
    // with the keyboard up, a drag on anything that doesn't scroll (the bar, the header) would pan the page under it: hold still
    const tm = (e) => { if (!up) return; const n = e.target; if (!(n.closest && n.closest(".nmc-list, .mhm-s, .mm, .nmc-full, .ndp, [data-scroll], .ed"))) e.preventDefault(); };
    if (iOS) addEventListener("touchmove", tm, { passive: false });
    const fout = () => setTimeout(() => { if (!isField(document.activeElement)) lower(); }, 60);
    vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit);
    addEventListener("focusin", fin); addEventListener("focusout", fout);
    return () => { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); removeEventListener("focusin", fin); removeEventListener("focusout", fout);
      if (iOS) { removeEventListener("touchstart", ts, { capture: true }); removeEventListener("touchend", te, { capture: true }); removeEventListener("touchmove", tm); proxy && proxy.remove(); } }; }, [framed]);
  // a ▶ in the panel: go to Home (where every moment lives) and play it there; charts replay by drawing Home again
  useEffect(() => { const f = (e) => { const k = e.detail; if (k === "charts") { setReplay((r) => r + 1); setView("home"); return; }
    const go = () => dispatchEvent(new CustomEvent("north-m:run", { detail: k }));
    if (view !== "home") { setView("home"); setTimeout(go, 400); } else go(); };
    addEventListener("north-m:play", f); return () => removeEventListener("north-m:play", f); }, [view]);
  const back = { scale: useTransform(p, [0, 1], [1, 0.94]), blur: useTransform(p, (v) => `blur(${(v * 2).toFixed(2)}px)`), r: useTransform(p, [0, 1], [0, 32]) }; // straight back: smaller, a touch soft, corners rounding
  // the menu: in 0.37s, out 0.54s (tuned in the dials), on the app's curve
  // the menu: the panel slides in and its rows cascade in behind it; leaving, the rows cascade out first and the panel follows
  const [leaving, setLeaving] = useState(false), leaveT = useRef(null);
  const show = () => { clearTimeout(leaveT.current); setLeaving(false); setMenu(true); animate(p, 1, { duration: T.menuIn, ease: [0.32, 0.72, 0, 1] }); };
  const hide = () => { setLeaving(true); clearTimeout(leaveT.current);
    leaveT.current = setTimeout(() => animate(p, 0, { duration: T.menuOut, ease: [0.32, 0.72, 0, 1], onComplete: () => { setMenu(false); setLeaving(false); } }), 140); };
  // where you've been: going deeper from a page (asking from the Dashboard, Your Day's "jobs moving", a toast's Open) remembers
  // the page you left, and that view's header shows Back in place of the menu. The phone's own back (the gesture, Android's
  // button) does the same. The menu is the top level: going somewhere from it starts fresh
  const [hist, setHist] = useState([]), histR = useRef([]), viewR = useRef(view); viewR.current = view;
  const setH = (h) => { histR.current = h; setHist(h); };
  const deeper = () => { const here = { view: viewR.current, chat: viewR.current === "chat" ? CHATS.cur : null };
    setH([...histR.current, here].slice(-8)); if (!framed) try { history.pushState({ northM: histR.current.length }, ""); } catch (e) {} };
  const pop = () => { const h = histR.current; if (!h.length) return; const t = h[h.length - 1]; setH(h.slice(0, -1));
    if (t.view === "chat") { setSeed(t.chat && CHATS.list.some((c) => c.id === t.chat) ? { id: t.chat } : {}); setN((v) => v + 1); } setView(t.view); };
  const goBack = () => { if (!framed && history.state && history.state.northM) history.back(); else pop(); };
  useEffect(() => { if (framed) return; const f = () => pop(); addEventListener("popstate", f); return () => removeEventListener("popstate", f); }, [framed]);
  const open = (s) => { setH([]); setSeed(s); setN((v) => v + 1); setView("chat"); hide(); }; // from the menu
  const home = () => { setH([]); setView("home"); hide(); };
  const page = (v) => { setH([]); setView(v); hide(); }; // a page of its own (Work, Agents, Company Health)
  const openIn = (s) => { deeper(); setSeed(s); setN((v) => v + 1); setView("chat"); }; // asked from a page: the chat can take you back
  const pageIn = (v) => { if (v === viewR.current) return; deeper(); setView(v); };
  // say the verb, North brings the rest: a meeting asked for on any page rises as its card over the ask bar (true tells the bar
  // it was handled); anything else goes to the chat
  const [mt, setMt] = useState(null);
  // a task only you will see just happens (Undo in the toast); anything that reaches someone rises as its card first
  // said or typed to a page (needs-voice.js): "next", "do it", "not now", "back" work on the calls and needs in front of you;
  // "take care of these" rises as the plan to check, like a meeting does
  const ask = (q) => { if (typeof q === "string") { const said = sayToList(q); if (said) { if (!seen(said)) toast(said); return true; }
      // the plan goes to the chat, as desktop's does: your words, then North's answer with the plan to check, then where they stand,
      // all in one conversation (Seth, Dec 20: "if its a pinned chat on desktop we should have the same thing")
      if (TAKE.test(q)) { const p = planNow(); if (!p.take.length) { toast(planLine(p)); return true; } const w = q.trim().replace(/^./, (c) => c.toUpperCase()); stashPlan(w, p); openIn({ text: w }); return true; } }
    const d = readAct(q, getThis()); if (!d) { openIn(typeof q === "string" ? { text: q } : q); return; }
    if (d.kind === "task" && d.who === "me") { const r = keepTask(d); toast(`Added to ${dueLabel(d.due).split(",")[0]}: ${d.what}`, { l: "Undo", fn: () => dropTask(r.k) }); return true; }
    setMt({ d, k: Date.now() }); return true; };
  // sent: a meeting or a task lands on Your Day (working where it lands); a message lands in the conversation with them
  const booked = (r, d) => { setMt(null);
    if (d && d.kind === "msg") { const id = sendToPeople(d.to, d.text, d.conv && d.conv.key); openIn({ id }); return; }
    pageIn("day"); if (!d) setTimeout(() => dispatchEvent(new CustomEvent("north-m:see-meeting", { detail: r })), 380); };
  useEffect(() => { const f = (e) => e.detail && openIn({ id: e.detail }); addEventListener("north-m:open-chat", f); return () => removeEventListener("north-m:open-chat", f); }, []);
  // something that needs you, opened where you are (a row of the plan's Needs your eyes): a call opens as its call, a meeting's task as
  // that task (the thing to OK or pick), never its meeting with another card to tap (Seth, Dec 21: "shouldnt these actually open the task")
  const [here, setHere] = useState(null);
  // the thing you're acting on, said to what lists it, as desktop's page does (files.jsx north:act): the plan's Needs your eyes keeps
  // its row as the open one, and checks it off once this has gone
  const hereK = here ? (here.kind === "call" ? `call-${here.k}` : `task-${here.t.k}`) : null;
  useEffect(() => { dispatchEvent(new CustomEvent("north:act", { detail: hereK })); }, [hereK]);
  useEffect(() => { const f = (e) => { const d = e.detail || {}, k = Date.now();
      if (d.call) { setHere({ kind: "call", k: d.call, from: d.from, n: k }); return; }
      const it = d.meeting && dayAgenda(0).items.find((x) => x.k === d.meeting), w = it && it.m && it.m.weeks[0], t = w && tasksOf(w).find((x) => x.k === d.task);
      if (t) setHere({ kind: "task", t, w, m: it.m, from: d.from, n: k }); };
    addEventListener("north-m:open-here", f); return () => removeEventListener("north-m:open-here", f); }, []);
  const [jb, setJb] = useState(null), [jbN, setJbN] = useState(0);
  useEffect(() => { const f = (e) => { const A = window.__northAgents, d = e.detail || {}, j = A && A.jobs().find((x) => x.id === d.id); if (!j) return;
      setJb({ c: { k: `job-${j.id}`, kind: "job", j, d: A.detail ? A.detail(j.id) : null, t: j.t, face: j.ag, fk: "Task" }, from: d.from || null, k: Date.now() }); };
    addEventListener("north-m:open-job", f); return () => removeEventListener("north-m:open-job", f); }, []);
  const onBack = hist.length ? goBack : null;
  useEffect(() => { const f = (e) => pageIn(e.detail); addEventListener("north-m:page", f); return () => removeEventListener("north-m:page", f); }, []);
  // Your Day's Hand off (mday.jsx HandAll): the plan rises, as if you'd said it
  const askR = useRef(null); askR.current = ask;
  // from its card, the conversation grows out of the card's box (GrowPage's own timing) over the page, which stays put under it
  // until it's covered; the page learns it's being grown over a frame before it leaves, so its exit waits
  const [grow, setGrow] = useState(null);
  useEffect(() => { const f = (e) => { const from = e.detail && e.detail.from; if (!from) { askR.current && askR.current("take care of these"); return; }
      setGrow(from); requestAnimationFrame(() => askR.current && askR.current("take care of these")); };
    addEventListener("north-m:plan", f); return () => removeEventListener("north-m:plan", f); }, []);
  const under = grow ? { opacity: 0, transition: { duration: 0.01, delay: T.open } } : { opacity: 0 }; // a page a conversation grows over
  // someone tapped in a team's art (desktop's K bubble, addressed to them): on the phone it's that message, started in the chat
  useEffect(() => { const f = (e) => e.detail && e.detail.text && openIn({ draft: e.detail.text }); addEventListener("north:summon", f); return () => removeEventListener("north:summon", f); }, []);
  // a page you went into: once it scrolls, its top gets the paper band, so the title and tabs pass under Back and the tools instead
  // of through them (Seth, Dec 16: "this is broken at the top"). One listener for every such page (.nmc-full)
  useEffect(() => { const f = (e) => { const t = e.target; if (t && t.classList && t.classList.contains("nmc-full-s") && t.parentElement) t.parentElement.classList.toggle("is-under", t.scrollTop > 4); };
    addEventListener("scroll", f, true); return () => removeEventListener("scroll", f, true); }, []); // a toast's "Open" (a file you added → Work)
  // the page is in the address, so widening the window to desktop lands on the same page (and back)
  // a desktop page the phone has no form of yet keeps its address while the phone shows its chat, so widening the
  // window goes back to it; the first move you make writes the address as usual
  const kept = useRef(true);
  useEffect(() => { if (framed) return; if (kept.current) { kept.current = false; if (view === "chat" && location.hash) return; } if (view === "health") return; /* Company Health writes its own (#company-health, or #metric-r-c while a lane's number is open) */ const want = view === "work" ? "#work" : view === "day" ? "#your-day" : view === "home" ? "#dashboard" : view === "agents" ? "#agents" : view === "settings" ? "#settings" : view.startsWith("team:") ? `#dept-${SLUG[view.slice(5)]}` : ""; if ((location.hash || "") === want) return;
    try { history.replaceState(history.state, "", want || location.pathname + location.search); } catch (e) {} }, [view, framed]);
  // the hand gesture: drag right anywhere on the chat (not on a card or chart that drags itself), or left on the open menu
  const W = () => (root.current ? root.current.offsetWidth - 52 : 341);
  const down = (e) => { if (!root.current || !root.current.contains(e.target) || e.target.closest('[class*="dialkit"], .tune-ui')) return; // the panel isn't the phone
    if (e.target.closest(".nmc-dcard, .mh-front, .nmc-trend, .nmc-ticks, .nmc-ring, .nmc-arr, .nmc-bar, .nmc-full, .mm-page, .mday-wk, .mmt, .msheet, .mg-tc, .mch-hm, .try-read, .try-pull")) return;
    // anything that scrolls sideways (Work's tabs, the board, a wide table) keeps the swipe: scrolling it back to the start
    // must never pull the menu in
    for (let a = e.target; a && a !== root.current; a = a.parentElement) { const ox = getComputedStyle(a).overflowX; if ((ox === "auto" || ox === "scroll") && a.scrollWidth > a.clientWidth + 1) return; }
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
          {view === "day"
            ? <motion.div key="day" className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={under} transition={{ duration: 0.22 }}>
                <MDay onMenu={show} onBack={onBack} onAsk={ask} onPage={pageIn} onDraft={(t) => openIn({ draft: t })} /></motion.div>
            : view === "work"
            ? <motion.div key="work" className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MWork onMenu={show} onBack={onBack} onAsk={ask} onDraft={(t) => openIn({ draft: t })} /></motion.div>
            : view.startsWith("team:")
            ? <motion.div key={view} className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MTeam dept={view.slice(5)} onMenu={show} onBack={onBack} onAsk={ask} onDraft={(t) => openIn({ draft: t })} /></motion.div>
            : view === "agents"
            ? <motion.div key="agents" className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MAgents onMenu={show} onBack={onBack} onAsk={ask} onDraft={(t) => openIn({ draft: t })} /></motion.div>
            : view === "settings"
            ? <motion.div key="settings" className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MSettings onMenu={show} onBack={onBack} onAsk={ask} onPage={pageIn} /></motion.div>
            : view === "health"
            ? <motion.div key="health" className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MHealth framed={framed} onMenu={show} onBack={onBack} onAsk={ask} /></motion.div>
            : view === "home"
            ? <motion.div key={"home" + replay} className="mx-view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
                <MHome onMenu={show} onBack={onBack} onAsk={ask} onDecision={(k) => openIn({ dec: k })} onNorth={() => openIn({})} /></motion.div>
            : <motion.div key={"c" + n} className="mx-view" exit={{ opacity: 0 }} transition={{ duration: 0.22 }}
                // (the window opens by one number, --g 0 → 1: a clip-path string with a side the browser folds away won't tween)
                style={grow ? { zIndex: 2, clipPath: `inset(calc(${grow.t}px * (1 - var(--g))) calc(${grow.W - grow.l - grow.w}px * (1 - var(--g))) calc(${grow.H - grow.t - grow.h}px * (1 - var(--g))) calc(${grow.l}px * (1 - var(--g))) round calc(12px * (1 - var(--g))))` } : null}
                initial={grow ? { opacity: 1, "--g": 0 } : { opacity: 0 }}
                animate={grow ? { opacity: 1, "--g": 1, transition: tOpen() } : { opacity: 1 }}
                onAnimationComplete={() => { if (grow) { setGrow(null); } }}>
                {/* the card itself, fading as the conversation opens out of it (GrowPage's ghost) */}
                {grow && <motion.div className={`mhd-ghost ${grow.cls}`} style={{ top: grow.t, left: grow.l, width: grow.w, height: grow.h, flexDirection: "row", zIndex: 3, margin: 0 }} aria-hidden="true"
                  dangerouslySetInnerHTML={{ __html: grow.html }} initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }} />}
                <MChat seed={seed} framed={framed} onMenu={show} onBack={onBack} onNew={() => { setSeed({}); setN((v) => v + 1); }} onOpenChat={(k) => openIn({ conv: k })} /></motion.div>}
        </AnimatePresence>
      </motion.div>
      {/* one place for every toast (under the header, out of the thumb's way), and the share sheet any card can open */}
      <ToastHost /><ShareSheet />
      {/* an agent's work opened from anywhere on the phone (a report's "Orin’s list"): Work's own job page, grown out of what you tapped */}
      <MotionCtx.Provider value={MCTX}><AnimatePresence>{jb && <JobPage key={jb.k} c={jb.c} from={jb.from} me={getWho() === "sam" ? "sam" : "seth"} noteN={jbN} onBack={() => setJb(null)}
        onSend={(x) => { const A = window.__northAgents; A && A.steer && A.steer(jb.c.j.id, x); setJbN((v) => v + 1); toast(`${AGENTS[jb.c.face] ? AGENTS[jb.c.face].n : "They"} has your note`); }} />}</AnimatePresence></MotionCtx.Provider>
      <MotionCtx.Provider value={MCTX}><AnimatePresence>{here && (here.kind === "call"
        ? <DecisionPage key={`c${here.n}`} k={here.k} from={here.from} onClose={() => setHere(null)} onAsk={(q) => { setHere(null); ask(q); }} />
        : <TaskPage key={`t${here.n}`} t={here.t} w={here.w} m={here.m} from={here.from} onBack={() => setHere(null)} onRead={() => {}} onAsk={(q) => { setHere(null); ask(q); }} />)}</AnimatePresence></MotionCtx.Provider>
      <AnimatePresence>{mt && <MeetRise key={mt.k} d={mt.d} onClose={() => setMt(null)}
        onBooked={booked} />}</AnimatePresence>
      {menu && <Menu p={p} leaving={leaving} onClose={hide} open={open} home={home} page={page} at={view} />}
      {/* any file opens over whatever you're on, growing out of what you tapped (desktop's own viewer, full screen on a phone) */}
      {/* (its pages chart with desktop's own charts, so they get the phone's motion, as every phone chart does) */}
      <MotionCtx.Provider value={MCTX}><FileHost names={(k) => (AGENTS[k] ? AGENTS[k].n : PEOPLE[k] ? PEOPLE[k].n : k === "sam" ? "Sam" : k)} /></MotionCtx.Provider>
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
  doc: <path d="M4.5 2.5h5l2 2v9h-7zM6.5 7h3M6.5 9.5h3" />, // a file shared in a conversation: desktop's chat list glyphs
  deck: <path d="M3 3.5h10v7H3zM8 10.5v2M5.5 12.5h5" />,
  home: <><path d="M3 7L8 3L13 7V13H3V7Z" /><path d="M6.5 13V9.5H9.5V13" /></>,
  dash: <><rect x="2.5" y="2.5" width="4.75" height="6" rx="1.2" /><rect x="8.75" y="2.5" width="4.75" height="3.5" rx="1.2" /><rect x="2.5" y="10" width="4.75" height="3.5" rx="1.2" /><rect x="8.75" y="7.5" width="4.75" height="6" rx="1.2" /></>,
  work: <><path d="M2.5 3.5H6C7.1 3.5 8 4.4 8 5.5V13C8 12.2 7.3 11.5 6.5 11.5H2.5V3.5Z" /><path d="M13.5 3.5H10C8.9 3.5 8 4.4 8 5.5V13C8 12.2 8.7 11.5 9.5 11.5H13.5V3.5Z" /></>,
  more: <><circle cx="5" cy="5" r="2" /><circle cx="11" cy="5" r="2" /><circle cx="5" cy="11" r="2" /><circle cx="11" cy="11" r="2" /></>,
  agents: <><circle cx="5" cy="5.5" r="2.1" /><circle cx="11" cy="5.5" r="2.1" /><circle cx="8" cy="11" r="2.1" /></>,
  cal: <><rect x="2.5" y="3.5" width="11" height="10" rx="2" /><path d="M2.5 6.75H13.5" /><path d="M5.5 2.25V4.5" /><path d="M10.5 2.25V4.5" /></>,
  pulse: <path d="M2 8H4.5L6 4.5L8.5 11.5L10 8H14" />,
  bars: <><path d="M2.5 13.5H13.5" /><path d="M4.25 11V8.5" /><path d="M7 11V5.5" /><path d="M9.75 11V7" /><path d="M12.5 11V3.5" /></>,
  trend: <><path d="M2.5 11.5 6.5 7.5l2.5 2.5 5-5" /><path d="M11 5h3v3" /></>,
  ring: <><circle cx="8" cy="8" r="5.5" /><path d="M8 2.5V8l4 3.5" /></>,
  sliders: <><path d="M2.75 5.25H13.25" /><path d="M2.75 10.75H13.25" /><circle cx="6" cy="5.25" r="1.5" fill="var(--paper)" /><circle cx="10" cy="10.75" r="1.5" fill="var(--paper)" /></>, // desktop's Settings icon (App.jsx Icon)
};
const Ico = ({ k, size = 16, sw = 1.2 }) => <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{I[k]}</svg>;
// the rest of the desktop sidebar (App.jsx NAV), as it is there
// a team's page has desktop's address (#dept-sales)
const SLUG = { Marketing: "marketing", Sales: "sales", Onboarding: "onboarding", "Customer Value": "customer-value", RevOps: "revops", "Product & Eng": "product-eng" };
const TEAM_OF = Object.fromEntries(Object.entries(SLUG).map(([k, v]) => [v, k]));
const MORE = [["agents", "Agents", null, "agents"], ["pulse", "Company Health", null, "health"], ["bars", "ARR movement", "Where does ARR land this year?"], ["sliders", "Settings", null, "settings"]];
const TEAMS = [[C.purpleT, "Sales", 75], [C.marketing, "Marketing", 100], [C.purpleT, "Onboarding", 80], [C.marketing, "Customer Value", 91], [C.mute, "RevOps", null], [C.marketing, "Product & Eng", 92]];
// what's pinned: the chat cards with the pin on (the same three the desktop chat pins to Home)
const PINNED = [["ticks", "Path to $40M", "Can we still get to $40M?"], ["trend", "Booked ARR · Outbound", "Why is Outbound behind?"], ["ring", "Where Sales’ $864K gap sits", "Is the rest of Sales behind too?"]];
// earlier chats (desktop's history for this seat), under this session's own
const EARLIER = [["Outbound behind pace", "Why is Outbound behind?"], ["Where Sales is behind", "Is the rest of Sales behind too?"], ["NRR dip in SMB", "Why did NRR dip for small accounts?"], ["Q4 hiring plan", "Do we have the headcount to hit Q4?"]];
const TickIco = () => <svg width="16" height="16" viewBox="0 0 16 16" fill={NAVY} aria-hidden="true"><rect x="2.5" y="4" width="1.4" height="8" rx=".4" /><rect x="5.2" y="4" width="1.4" height="8" rx=".4" /><rect x="7.9" y="4" width="1.4" height="8" rx=".4" /><rect x="10.6" y="4" width="1.4" height="8" rx=".4" opacity=".35" /></svg>;

// rows: rise in from the left one after another as the menu opens; leave the same way, bottom first, quicker
// (read when the menu renders, so the dials move them)
const ROW = { out: () => ({ opacity: 0, x: -16, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }), in: () => ({ opacity: 1, x: 0, transition: { duration: T.rowIn, ease: [0.22, 1, 0.36, 1] } }) };
const CASCADE = { in: () => ({ transition: { delayChildren: 0.05, staggerChildren: T.rowStep } }), out: () => ({ transition: { staggerChildren: T.rowStep * 0.6, staggerDirection: -1 } }) };
function Menu({ p, leaving, onClose, open, home, page, at }) {
  const [more, setMore] = useState(false), [, tick] = useState(0);
  useEffect(() => { const f = () => tick((v) => v + 1); CHATS.on.add(f); const k = (e) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => { CHATS.on.delete(f); removeEventListener("keydown", k); }; }, []);
  const mine = CHATS.list.filter((c) => c.title && !String(c.id).startsWith("conv-"));
  const ask = (q) => open({ text: q });
  return (<>
    <motion.div className="mm-scrim" style={{ opacity: p }} onClick={onClose} />
    <motion.div className="mm" role="navigation" aria-label="Menu" style={{ x: useTransform(p, (v) => `${(v - 1) * 100}%`) }}>
      <div className="mh-glow" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /></div>
      <motion.div className="mm-s" variants={CASCADE} initial="out" animate={leaving ? "out" : "in"}>
        <ul className="mm-top">
          {/* the desktop sidebar's order: Ask, then Your Day, then the Dashboard */}
          <motion.li variants={ROW}><button type="button" onClick={() => open({})}><NorthLogo size={20} /><span>Chat</span></button></motion.li>
          <motion.li variants={ROW}><button type="button" onClick={() => page("day")}><Ico k="cal" size={20} sw={1.2} /><span>Your Day</span></button></motion.li>
          <motion.li variants={ROW}><button type="button" onClick={home}><Ico k="dash" size={20} sw={1.2} /><span>Dashboard</span></button></motion.li>
          <motion.li variants={ROW}><button type="button" onClick={() => page("work")}><Ico k="work" size={20} sw={1.2} /><span>Work</span></button></motion.li>
          <motion.li variants={ROW}><button type="button" onClick={() => setMore(true)}><Ico k="more" size={20} sw={1.2} /><span>More</span></button></motion.li>
        </ul>
        {/* your chats come straight under the menu, in two groups as the desktop sidebar has them: the people you talk with, then
            North (Seth, Dec 21: "we need a divide of conversations with employees and conversations with north") */}
        <motion.h6 variants={ROW}>Direct messages</motion.h6>
        <ul className="mm-l is-chats">
          {CONV_LIST.filter((c) => c[2]).map(([k, l, ppl]) => <motion.li variants={ROW} key={k}><button type="button" onClick={() => open({ conv: k })}>{ppl ? <span className="mm-faces">{ppl.map((p) => PHOTOS[p] ? <img key={p} src={PHOTOS[p]} alt="" /> : null)}</span> : <NorthLogo size={16} />}<span>{(CHATS.list.find((c) => c.id === "conv-" + k) || {}).title || l}</span></button></motion.li>)}
        </ul>
        <motion.h6 variants={ROW}>North</motion.h6>
        <ul className="mm-l is-chats">
          {CONV_LIST.filter((c) => !c[2]).map(([k, l, ppl]) => <motion.li variants={ROW} key={k}><button type="button" onClick={() => open({ conv: k })}>{ppl ? <span className="mm-faces">{ppl.map((p) => PHOTOS[p] ? <img key={p} src={PHOTOS[p]} alt="" /> : null)}</span> : <NorthLogo size={16} />}<span>{(CHATS.list.find((c) => c.id === "conv-" + k) || {}).title || l}</span></button></motion.li>)}
          {mine.map((c) => <motion.li variants={ROW} key={c.id}><button type="button" onClick={() => open({ id: c.id })}><NorthLogo size={16} /><span>{c.title}</span></button></motion.li>)}
          {EARLIER.map(([l, q]) => <motion.li variants={ROW} key={l}><button type="button" onClick={() => ask(q)}><NorthLogo size={16} /><span>{l}</span></button></motion.li>)}
        </ul>
        <motion.h6 variants={ROW}>Pinned</motion.h6>
        <ul className="mm-l">{PINNED.map(([k, l, q]) => <motion.li variants={ROW} key={l}><button type="button" onClick={() => ask(q)}>{k === "ticks" ? <TickIco /> : <Ico k={k} />}<span>{l}</span></button></motion.li>)}</ul>
        {/* the files shared in your conversations (desktop's chat list: Files first, they aren't conversations); one grows its page
            out of its row as the menu leaves */}
        <motion.h6 variants={ROW}>Files</motion.h6>
        <ul className="mm-l">{CONV_FILES.map(([k]) => { const f = FILE_OF(k); if (!f) return null;
          return <motion.li variants={ROW} key={k}><button type="button" onClick={(e) => { showFile(k, e.currentTarget, { page: true }); onClose(); }}><Ico k={f.kind === "Deck" ? "deck" : "doc"} /><span>{f.t}</span></button></motion.li>; })}</ul>
      </motion.div>
    </motion.div>
    <AnimatePresence>{more && (
      <motion.div key="more" className="mm-page" initial={{ x: "100%" }} animate={{ x: 0, transition: { duration: 0.32, ease: [0.32, 0.72, 0, 1] } }} exit={{ x: "100%", transition: { duration: 0.26, ease: [0.32, 0.72, 0, 1] } }}>
        <div className="mh-glow" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /></div>
        <button type="button" className="ndp-back mm-back" aria-label="Back" onClick={() => setMore(false)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5" /></svg></button>
        <motion.div className="mm-s" variants={CASCADE} initial="out" animate="in" exit="out">
          <ul className="mm-l">{MORE.map(([k, l, q, pg]) => <motion.li variants={ROW} key={l}><button type="button" onClick={() => (pg ? (setMore(false), page(pg)) : ask(q))}><Ico k={k} /><span>{l}</span></button></motion.li>)}</ul>
          <motion.h6 variants={ROW}>Teams</motion.h6>
          <ul className="mm-l">{TEAMS.map(([c, l, sc]) => <motion.li variants={ROW} key={l}><button type="button" onClick={() => { setMore(false); page(`team:${l}`); }}><i className="mm-dot" style={{ background: c }} /><span>{l}</span>{sc != null && <em>{sc}</em>}</button></motion.li>)}</ul>
        </motion.div>
      </motion.div>)}</AnimatePresence>
  </>);
}

export function PhoneStage() {
  return (<div className="mx-stage"><div className="mx-phone"><MobileApp framed /></div>
    <p className="mx-stage-note">North Mobile · tap through it. <a href="#">Back to desktop</a></p></div>);
}
