// The design system's charts are the product's charts. Every chart type below is the real component the app draws,
// fed stand-in data, so the system and the product can't drift: change the component and both change.
// Built by build-ds.mjs into the design system's components/bundle.js (window.North).
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { createRoot } from "react-dom/client";
import { C, SERIES, toMotion } from "./lib.js";
import { MotionCtx, BookedTicks, WinRings, LogosArea, DemoRuler, ExpansionLines, TtvLollipop } from "./visuals.jsx";
import { MCTX } from "./mmotion.js";
import { GeoCtx, geo, MonthlyBars, Bars, MonthlyLine, PaceLine, Segments, ByKind } from "./open-charts.jsx";
import { ChatVisual, TickRows, TopicsRail, Toast, Chat as NorthChat, CHAT_HOST } from "./chat.jsx";
import { ScoreRing, Heatmap, Mini } from "./health.jsx";
import { MetricTile, METRICS, PREVIEW, Seg, LEAD_OPEN_H, KeyMetrics, ArrChart, Sidebar, useAsk, Composer, pointLight } from "./App.jsx";
import { MobileApp } from "./mobile.jsx";
import { MKeys, MGoals, Detail, openFrom } from "./mhome.jsx";
import { GOAL_IDS, goalOpenH, NeedsYou, needsOf, useGoalStore } from "./goals.jsx";
import { DeckCover, Channels, DealSteps, stepsOf, Sec, TheirSide, TeamRead } from "./teams.jsx";
import { Meetings } from "./meetings.jsx";
import { Score as MonthScore } from "./field.jsx";
import { ROOMS, nameOf as roomName } from "./account.jsx";
import { useInProgress, WorkRows } from "./work.jsx";
import { getWho } from "./seat.js";
import { FileTile, fileWho } from "./dept.jsx";
import { FILES, FileHost, showFile } from "./files.jsx";
import { RoutineCard, ROUTINES, proposeMondaySync } from "./routines.jsx";
import { RoutineTiles } from "./agents-team.jsx";
import { AGENTS } from "./agents.jsx";
import { PEOPLE } from "./team-talk.js";
import { defaultMotion } from "./motion-default.js";
import { ActionsCtx } from "./actions.jsx";
import { installHover } from "./hover.js";
import { Field } from "./forms.jsx";

const GRAIN = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="grain" x="-25%" y="-25%" width="150%" height="150%" filterUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.95" numOctaves="2" seed="7" result="t"/><feColorMatrix in="t" type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 0 1" result="g0"/><feComponentTransfer in="g0" result="g"><feFuncR type="linear" slope="0.5" intercept="0.05"/><feFuncG type="linear" slope="0.5" intercept="0.05"/><feFuncB type="linear" slope="0.5" intercept="0.05"/></feComponentTransfer><feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" result="o"/><feBlend in="g" in2="o" mode="soft-light" result="b"/><feComposite in="b" in2="SourceGraphic" operator="in"/></filter></svg>`;

// the app's build-on: p runs 0 → 1 once, like a chart arriving on a page
function usePlay(ms = 1300, delay = 200) {
  const [p, setP] = useState(0);
  useEffect(() => { let raf, t0; const f = (t) => { t0 ??= t; const v = Math.min(1, Math.max(0, (t - t0 - delay) / ms)); setP(v); if (v < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  return p;
}
// a team page's chart (open-charts): same wrapper and geometry as TeamBars
function Team({ w = 760, h = 230, n, keys, children }) {
  const p = usePlay();
  return <div className="tm-bars"><GeoCtx.Provider value={geo(w, h, n)}>{children(p)}</GeoCtx.Provider>
    {keys && <div className="mo-key">{keys.map(([l, col]) => <span key={l}><i className="grain" style={{ background: col }} />{l}</span>)}</div>}</div>;
}
// a chat answer's chart: inside the answer card's body, as the chat draws it
function Chat({ children }) { const p = usePlay(); return <div className="cc is-flat"><div className="cc-body"><div className="cc-graph">{children(p)}</div></div></div>; }
function Viz({ V, d }) { const p = usePlay(); return <div className="cc-viz"><V p={p} d={d} /></div>; }

// a live field for the system: its own state, so you can type in it
function F({ room = 0, ...props }) { const [v, setV] = useState(props.value || ""); return <div className="dsx-ff" style={room ? { paddingBottom: room } : undefined}><Field {...props} value={v} onChange={(e) => setV(e.target.value)} /></div>; } // room: where an open menu lands, so it doesn't cover the next figure
const OWNERS = [{ v: "sam", label: "Sam", em: "Sales · New Business" }, { v: "heather", label: "Heather", em: "VP Sales" }, { v: "jordan", label: "Jordan", em: "Customer Value" }, { v: "dustin", label: "Dustin", em: "Product & Eng" }];
const COUNTRY_OPTS = [["United States", "1"], ["Canada", "1"], ["United Kingdom", "44"], ["Australia", "61"], ["Ireland", "353"], ["Germany", "49"], ["France", "33"], ["Spain", "34"], ["Netherlands", "31"], ["Mexico", "52"], ["Brazil", "55"], ["India", "91"], ["Japan", "81"], ["Singapore", "65"], ["United Arab Emirates", "971"]].map(([n, c]) => ({ v: n, label: n, em: "+" + c }));
// the product's own parts, drawn on their own: the same component and motion as the page they live on, so you can use them here
// (hover, click, open, Esc) and nothing can navigate away. Wide ones take the open page's column (--col-w, set by the system page)
const M0 = defaultMotion();
function useSeconds(until = 4) { const [t, setT] = useState(0);
  useEffect(() => { let raf, t0; const f = (now) => { t0 ??= now; const s = (now - t0) / 1000; setT(s); if (s < until) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []); return t; }
// the page's actions (pin, add to the sync), working here in place: they toggle, nothing leaves the component
function Acts({ children }) { const [sync, setSync] = useState(() => new Set()), [pins, setPins] = useState(() => new Set()), [home, setHome] = useState(() => new Set());
  const tg = (set) => (id) => set((x) => { const n = new Set(x); n.has(id) ? n.delete(id) : n.add(id); return n; });
  return <ActionsCtx.Provider value={{ sync, pins, toggleSync: tg(setSync), syncAll: (ids) => setSync(new Set(ids || [])), togglePin: tg(setPins), ask() {}, M: M0, homeIds: [...home], onHome: (id) => home.has(id), toggleHome: tg(setHome), moveHome() {} }}>{children}</ActionsCtx.Provider>; }
// the metric tile, as the dashboard draws it: one of its row of four (App.jsx KeyMetrics: (column - 3 gaps of 16) / 4), and
// opened it grows over the whole row, LEAD_OPEN_H tall. Hover shows how far to target; click opens; Esc or outside closes
function MetricTileDesk() {
  const m = METRICS.find((x) => x.id === "felix"), pv = PREVIEW.felix, ref = useRef(null), [W, setW] = useState(1000), [open, setOpen] = useState(false);
  useLayoutEffect(() => { const el = ref.current, f = () => setW(el.clientWidth); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  const t = useSeconds(2), p = Math.min(1, t / 1.1), tile = { left: 0, top: 0, width: (W - 48) / 4, height: 189 }, full = { left: 0, top: 0, width: W, height: LEAD_OPEN_H };
  return (
    <motion.div ref={ref} className="top is-lead dsx-wide dsx-mt" initial={false} animate={{ height: open ? full.height : tile.height }} transition={toMotion(open ? M0.open.expand : M0.open.collapse)}>
      <MetricTile m={m} M={M0} p={p} rect={tile} full={full} open={open} onOpen={() => setOpen(true)} onClose={() => setOpen(false)} onGo={() => {}}
        closed={(live) => <Mini c={{ ...pv, label: "home-felix" }} p={p} live={live} E={M0.ctx.E} col={m.fill} w={Math.round(tile.width - 35)} />} />
    </motion.div>);
}
// on the phone: the whole phone, drawn to fit the page's height as the phone stage does (--ph-s, set by the page that shows it);
// on its screen the phone's own part (mhome.jsx MKeys, MGoals), in the product's phone frame (mobile.jsx PhoneStage); a tap opens
// the thing's page out of its tile (mhome.jsx Detail), Back folds it home
function PhoneScreen({ render }) {
  const [det, setDet] = useState(null), open = (kind, x, el) => x && setDet(openFrom(kind, x, el));
  return (
    <div className="dsx-phone-fit"><div className="mx-phone dsx-phone"><div className="mx is-framed"><div className="mx-back"><div className="mx-view"><div className="mhm">
      <div className="mhm-s"><section className="mhm-sec">{render(open)}</section></div>
      <AnimatePresence>{det && <Detail key="det" d={det} onClose={() => setDet(null)} onAsk={() => setDet(null)} onDecision={() => {}} />}</AnimatePresence>
    </div></div></div></div></div></div>);
}
const MetricTilePhone = () => <PhoneScreen render={(open) => <MKeys onOpen={open} />} />;
// the quarter's goals, as the dashboard draws them: KeyMetrics' own grid, its tiles opening in place over it (App.jsx)
function GoalTilesDesk() {
  const ref = useRef(null), [W, setW] = useState(1000), [open, setOpen] = useState(null), t = useSeconds(2), p = Math.min(1, t / 1.1);
  useLayoutEffect(() => { const el = ref.current, f = () => setW(el.clientWidth); f(); const ro = new ResizeObserver(f); ro.observe(el); return () => ro.disconnect(); }, []);
  const intro = { railIn: { current: { p: 1 } }, railDraw: { current: { p } }, chartIn: { current: { opacity: 1 } } };
  return (
    <motion.div ref={ref} className="top is-lead is-goals dsx-mt" initial={false} animate={{ height: open ? goalOpenH(open, W) : "auto" }} transition={toMotion(open ? M0.open.expand : M0.open.collapse)}>
      <KeyMetrics M={M0} who="seth" intro={intro} regionRef={ref} tiles={GOAL_IDS} label="Q4 goals" openH={goalOpenH} onGo={() => {}} openId={open} onOpen={(id) => setOpen((o) => (o === id ? null : id))} onClose={() => setOpen(null)} />
    </motion.div>);
}
// a file opens as a page over the panel it was opened from (files.jsx FileModal takes the .main panel): here that panel is the
// part's own stage, grown while a page is open to the height the page can show (--view-h, set by the page that shows it)
const NAMES = (k) => (AGENTS[k] && AGENTS[k].n) || (PEOPLE[k] && PEOPLE[k].n) || (k === "sam" ? "Sam" : k);
function FileStage({ children }) {
  const ref = useRef(null);
  useEffect(() => { const el = ref.current, d = el.ownerDocument;
    const grow = () => {
      const vh = parseFloat(getComputedStyle(d.documentElement).getPropertyValue("--view-h")) || 640; el.style.minHeight = Math.max(440, vh) + "px"; };
    let t; const mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(() => { if (!d.querySelector(".fm")) el.style.minHeight = ""; }, 60); });
    addEventListener("north:file", grow, { capture: true }); mo.observe(d.body, { childList: true });
    return () => { removeEventListener("north:file", grow, { capture: true }); mo.disconnect(); clearTimeout(t); }; }, []);
  return <div ref={ref} className="main dsx-main dsx-wide">{children}<FileHost names={NAMES} /></div>;
}
// the deck's cover, as a team page draws it (teams.jsx DeckCover); it opens to the deck
const DeckDemo = () => <Acts><FileStage><div className="dsx-deck"><DeckCover onOpen={(e) => showFile("salesdeck", e.currentTarget, { page: true })} /></div></FileStage></Acts>;
// a team's files as tiles (dept.jsx FileTile), each opening as its page
const SALES_FILES = FILES.filter((f) => f.dept === "Sales" && !f.hidden && f.k !== "salesdeck").slice(0, 4).map((f) => ({ ...f, n: f.slides ? f.slides.length : null }));
const FileTilesDemo = () => <Acts><FileStage><div className="fl-grid dh-files">{SALES_FILES.map((f) => <FileTile key={f.k} f={f} page who={fileWho(f)} />)}</div></FileStage></Acts>;
// a routine: offered in the chat (routines.jsx RoutineCard: Approve, Edit, or not this), and on its lead's Agents page as a
// tile that says where it stands (agents-team.jsx RoutineTiles). The two are one routine: approve it here and the tile says On
function RoutineOffer() { useState(() => ROUTINES.mondaysync || proposeMondaySync()); /* North offers it, as the Monday sync does (routines.jsx) */
  return <Acts><FileStage><div className="ch dsx-rt"><RoutineCard id="mondaysync" /></div></FileStage></Acts>; }
// on its lead's Agents page: the tiles in a page of their own, so a tile's routine opens over this page and not the one above. The
// page takes the room it needs the moment you press a tile, and gives it back once the routine has closed
function RoutineLead() { const ref = useRef(null);
  useEffect(() => { const el = ref.current, d = el.ownerDocument, vh = () => parseFloat(getComputedStyle(d.documentElement).getPropertyValue("--view-h")) || 640;
    const down = (e) => { if (e.target.closest(".agt-tiles")) el.style.minHeight = Math.max(480, vh()) + "px"; };
    const mo = new MutationObserver(() => { if (!d.querySelector(".rt-sheet")) el.style.minHeight = ""; }); mo.observe(d.body, { childList: true });
    el.addEventListener("pointerdown", down, true); return () => { el.removeEventListener("pointerdown", down, true); mo.disconnect(); }; }, []);
  return <Acts><div ref={ref} className="main dsx-main dsx-wide"><div className="agt dsx-agt"><RoutineTiles k="orin" name="Orin" /></div></div></Acts>; }
// a chart's tip (App.jsx ArrChart, its TipBody): the dashboard's ARR card with its tip up on one month after another, the chart stepped
// back around it; point at the chart and the months answer you instead
function TooltipDemo() { const ref = useRef(null), t = useSeconds(2.5), p = Math.min(1, t / 1.6), [pin, setPin] = useState(null);
  useEffect(() => { const el = ref.current, MS = [6, 7, 8, 9]; let i = 0, held = false, raf = 0;
    const next = () => { if (held || (i && document.body.classList.contains("x-gfx"))) return; setPin(MS[i % MS.length]); i++; } /* closed, it rests on one month */, t0 = setTimeout(next, 1800), iv = setInterval(next, 2600);
    const on = () => (held = true), off = () => { held = false; next(); }; el.addEventListener("pointerenter", on); el.addEventListener("pointerleave", off);
    const lit = () => { raf = 0; dimAround(el, el.querySelector(".tip")); }, mo = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(lit); }); mo.observe(el, { childList: true, subtree: true });
    return () => { clearTimeout(t0); clearInterval(iv); cancelAnimationFrame(raf); mo.disconnect(); el.removeEventListener("pointerenter", on); el.removeEventListener("pointerleave", off); }; }, []);
  return <Acts><div ref={ref} className="dsx-wide dsx-card dsx-lit" data-focus=".tip" style={{ marginTop: 132 }}><ArrChart M={M0} p={p} pin={pin} big={["$35.75M", "ending ARR · 89% of the $40.03M plan"]} plotH={206} /></div></Acts>; }
// a card: the dashboard's ARR movement, a paper surface in its well (App.jsx ArrChart), as wide as the row and two tiles tall; its
// bars and line switch, every month answers to the pointer
function CardDemo() { const t = useSeconds(2.5), p = Math.min(1, t / 1.6);
  return <Acts><div className="dsx-wide dsx-card"><ArrChart M={M0} p={p} big={["$35.75M", "ending ARR · 89% of the $40.03M plan"]} plotH={206} /></div></Acts>; }
// the sidebar, whole (App.jsx Sidebar): pick a page and it's where you are
function SidebarDemo() { const [page, setPage] = useState("home");
  return <Acts><div className="dsx-side"><Sidebar M={M0} intro={{ frame: { current: { opacity: 1, y: 0 } }, chartDraw: { current: { p: 1 } } }} page={page} onNav={setPage} /></div></Acts>; }
// the phone's own surfaces live in the phone app (mobile.jsx MobileApp), on the page they belong to; a part that opens from a button
// (the menu, a sheet) is opened the way you would, by its button, once the phone is up
function PhoneApp({ start, open }) {
  const ref = useRef(null);
  useEffect(() => { if (!open) return; const t = setTimeout(() => { const b = ref.current && ref.current.querySelectorAll(open[0])[open[1] || 0]; b && b.click(); }, 700); return () => clearTimeout(t); }, []);
  return <div className="dsx-phone-fit" ref={ref}><div className="mx-phone dsx-phone"><MobileApp framed start={start} /></div></div>;
}
// a toast, with the chat's own timing (chat.jsx toast): there 2.2s, held while the pointer is on it, gone 1.4s after it leaves;
// × puts it away. Here it comes back a moment later, so there is always one to look at
function ToastDemo() {
  const [msg, setMsg] = useState(null), t = useRef(0), say = () => { clearTimeout(t.current); setMsg("Started a job · it lands in a few seconds"); t.current = setTimeout(() => setMsg(null), 2200); };
  useEffect(() => { say(); return () => clearTimeout(t.current); }, []);
  useEffect(() => { if (msg) return; const b = setTimeout(say, 1600); return () => clearTimeout(b); }, [msg]);
  return <div className="dsx-toast"><AnimatePresence>{msg && <Toast key={msg} msg={msg} M={M0} onHold={() => clearTimeout(t.current)} onGo={() => { clearTimeout(t.current); t.current = setTimeout(() => setMsg(null), 1400); }} onOff={() => { clearTimeout(t.current); setMsg(null); }} />}</AnimatePresence></div>;
}
// one thing in a list: Your Day's Needs you rows (goals.jsx NeedsYou, NeedRow), the first three that are yours. Click one and it
// opens where it sits with its one move; act, and it says who has it now
function ListRowDemo() { const st = useGoalStore(), [ids] = useState(() => needsOf(st).filter((x) => !x.take).slice(0, 3).map((x) => x.id));
  return <Acts><div className="nd-wrap dsx-nd"><NeedsYou bare only={ids} /></div></Acts>; }
// ranked rows with tick meters, as the Sales page has them (teams.jsx Channels): hover a row and the others step back; click it, or
// See all, and it opens as its page
const TickRowsDemo = () => <Acts><FileStage><div className="dsx-ch"><Channels /></div></FileStage></Acts>; /* the rows and See all; the page's source note under them (.tm-under) belongs to the page, not the part */
// the checkbox on a deal's next steps (teams.jsx DealSteps, Coastline's): tick one done and the next comes up as Now; untick it the same way
function CheckboxDemo() { const room = ROOMS.coast, d = room.deal, [done, setDone] = useState(() => new Set()), path = stepsOf(room, done), me = getWho() === "sam";
  const mine = path.find((p) => (p.st === "now" || p.st === "next") && p.who === "sam"), by = (p) => (p.who === "sam" ? (me ? "You" : "Sam") : p.who ? roomName(p.who) : d.n.split(" ")[0]);
  const tick = (i) => setDone((s0) => { const n = new Set(s0); n.has(i) ? n.delete(i) : n.add(i); return n; });
  return <Acts><div className="vp vp-deal dsx-steps"><Sec title={`Next steps · ${path.filter((p) => p.st !== "done").length}`} i={0}><DealSteps path={path} d={d} mine={mine} me={me} by={by} onTick={tick} /></Sec></div></Acts>; }
// work as rows: the Work page's In Progress (work.jsx WorkRows, useInProgress), what needs you first; open one and it's the thing
// itself, OK it and it moves to done. On the phone, its Work page (mwork.jsx)
function WorkRowsDesk() { const me = getWho() === "sam" ? "sam" : "seth", { now, needle, see, snz } = useInProgress({ me }), [openP, setOpenP] = useState(null), [allP, setAllP] = useState(false);
  return <FileStage><section className="wk-s dsx-wk"><div className="wk-sh"><h2 className="dh-sec">In Progress</h2></div><WorkRows now={now} me={me} needle={needle} see={see} snz={snz} openP={openP} setOpenP={setOpenP} allP={allP} setAllP={setAllP} /></section></FileStage>; }
// what needs you, as Your Day has it (goals.jsx NeedsYou): yours first, three at a time, then the row of what agents can take;
// open one and act, and it goes to In progress. On the phone, the Day's decision cards (mday.jsx Calls)
const NeedsYouDesk = () => <div className="nd-wrap dsx-nd"><NeedsYou /></div>;
// the meetings, calendar first (meetings.jsx Meetings): the mini month and week on the left, the week on the right; open a
// meeting and it grows open with its recap. On the phone, the Day's calendar (mday.jsx)
const CalendarDesk = () => <div className="ch dhp mg dsx-wide dsx-cal"><Meetings M={M0} /></div>;
// the month so far, as Sam's Home has it (field.jsx Score): New ARR against pace and target; point at any day for its figures
const MonthSoFarDemo = () => <Acts><div className="dsx-wide dsx-score"><MonthScore /></div></Acts>;
// their side of a deal (teams.jsx TheirSide, Coastline's): each contact, and Add them for someone new
const TheirSideDemo = () => <Acts><div className="vp vp-deal dsx-steps"><TheirSide room={ROOMS.coast} me={getWho() === "sam"} /></div></Acts>;
// the chat, on its own (chat.jsx Chat): drawn into a box of its own instead of over a page (CHAT_HOST), full screen being that box.
// go(api, host) puts it where the part lives, the way you'd get there: a new chat, a conversation picked by name, a question asked.
// One chat to a page (it is the app's one chat). Here it has no page to give way to, so closing it (Esc) brings it straight back
const chatOf = (api, t) => { const c = (api.recent() || []).find((x) => x.t === t); return c && c.id; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function askIn(host, q) { // typed into the chat's own field and sent, as you would
  const inp = host.querySelector(".chat-compose textarea, .chat-compose input"); if (!inp) return; inp.focus();
  const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(inp), "value").set; set.call(inp, q); inp.dispatchEvent(new Event("input", { bubbles: true }));
  await wait(150); inp.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true })); }
// a part inside something bigger is the thing on show: everything around it, at every level up to the box, steps back (marked by
// attribute, which React never resets). "|last": the newest one
const spotOf = (root, spot) => { const [sel, which] = spot.split("|"), all = [...root.querySelectorAll(sel)]; return which === "last" ? all[all.length - 1] : all[0]; };
const dimAround = (root, tg) => { const keep = new Set(); if (tg) for (let n = tg; n && n !== root && n.parentElement; n = n.parentElement) for (const sb of n.parentElement.children) if (sb !== n && !sb.contains(tg)) keep.add(sb);
  root.querySelectorAll("[data-dsx-dim]").forEach((x) => keep.has(x) || x.removeAttribute("data-dsx-dim")); keep.forEach((x) => x.hasAttribute("data-dsx-dim") || x.setAttribute("data-dsx-dim", "")); };
// bare: the conversation and its chat bar alone, at the page's width: no conversations beside it, no header, no frame (Seth, Dec 14:
// "just isolate the answer part no sidebar. no nothing. just a chat bar and the conversation ... were putting it into a box. and so
// its so small"). The chat follows its own foot as it does in the product; nothing here scrolls it
function ChatStage({ go, focus, spot = focus, tall, bare }) {
  const host = useRef(null), api = useRef(null), [ready, setReady] = useState(false);
  useLayoutEffect(() => { CHAT_HOST.el = host.current; setReady(true); return () => { if (CHAT_HOST.el === host.current) CHAT_HOST.el = null; }; }, []);
  useEffect(() => { if (!ready) return; const el = host.current; let back = 0; const t = setTimeout(() => api.current && go(api.current, el), 250);
    const mo = new MutationObserver(() => { clearTimeout(back); back = setTimeout(() => { if (!el.querySelector(".chat-shell") && api.current) api.current.open(); }, 600); });
    mo.observe(el, { childList: true });
    // the box is the chat's page, as the Ask North tab is (chat.jsx: Esc in a page lets go of the field, never steps the chat down to its
    // pop-out): so putting a part back at rest with Esc leaves it full, as it rests (Seth, Dec 14: the Google chat part came back blank)
    const de = document.documentElement, pg = () => { if (de.classList.contains("chat-full") && !de.classList.contains("ask-page")) de.classList.add("ask-page"); };
    const mp = new MutationObserver(pg); mp.observe(de, { attributes: true, attributeFilter: ["class"] }); pg();
    // the box is the chat's screen: when it changes size the chat lays itself out again, as it does when a window resizes; and the box
    // itself never scrolls (focus in the field would slide the chat up inside it)
    const ro = new ResizeObserver(() => dispatchEvent(new Event("resize"))); ro.observe(el);
    const pin = () => { if (el.scrollTop || el.scrollLeft) { el.scrollTop = 0; el.scrollLeft = 0; } }; el.addEventListener("scroll", pin);
    // the part is lit and what's around it steps back (the system's own move: everyone else at .3; point at it and it comes up), so the
    // part reads as the thing on show (Seth, Dec 14: "hard to tell the component ... so much around it"). Bare, only the conversation
    // steps back around it; the chat bar stays. Marked by attribute, which React never resets; found again whenever the chat changes
    let raf = 0; const lite = () => { raf = 0; if (!spot) return; const tg = spotOf(el, spot), root = (bare && tg && tg.closest(".chat-list")) || el; dimAround(root, tg); };
    const ml = new MutationObserver(() => { if (!raf) raf = requestAnimationFrame(lite); }); if (spot) { ml.observe(el, { childList: true, subtree: true }); lite(); }
    return () => { clearTimeout(t); clearTimeout(back); cancelAnimationFrame(raf); ml.disconnect(); mo.disconnect(); mp.disconnect(); ro.disconnect(); el.removeEventListener("scroll", pin); }; }, [ready]);
  return <Acts><div ref={host} className={`dsx-wide dsx-chat${bare ? " dsx-bare" : ""}`} data-focus={focus} data-tall={tall ? "" : undefined}>{ready && <NorthChat M={M0} api={api} metrics={METRICS} pageName="Your Day" />}</div></Acts>;
}
const THREAD = (a) => a.openChat(chatOf(a, "Outbound behind pace"));
// draft cards: three things asked of North, each coming back as the card it drafts (a meeting, something to do, a message)
const DRAFTS = async (a, host) => { a.fresh(); await wait(600);
  for (const q of ["Book a meeting with Heather tomorrow about the hiring plan", "Remind Jordan to send the renewal list by Friday", "Tell Heather the hiring plan is approved", "Take care of these"]) { await askIn(host, q); await wait(7000); } };
// an answer as it arrives: asked in a new chat, North works one line at a time, then answers with the chart it's about
const ASK = async (a, host) => { a.fresh(); await wait(600); await askIn(host, "Why is Outbound behind pace?"); };
// Google Chat: an answer taken there, from its tray's Google Chat button
const TO_GC = async (a, host) => { THREAD(a); await wait(1600); const b = [...host.querySelectorAll(".ch-acts .ch-gc")].pop(); b && b.click();
  await wait(500); const one = host.querySelector(".ch-menu button"); one && one.click(); }; /* with more than one answer on the topic the button asks what to send: this answer (Seth, Dec 14: the menu was left hanging off the box's foot) */
// Your Day's ask (App.jsx Composer, useAsk): the same bar as the chat's, on the page; its prompts turn over until you type
function DayAsk() { const ask = useAsk(M0); return <div className="home-ask dsx-ask"><div><div className="ask-slot"><Composer M={M0} ask={ask} /></div></div></div>; }
// a part with a phone twin: Desktop | Phone, the product's own switch (App.jsx Seg, as the open tile's lenses use it)
// more: other places the same part lives on the desk, each a tab between Desktop and Phone ([key, label, node])
function Views({ id, desk, phone, more = [] }) {
  const [v, setV] = useState("desk"), other = more.find(([k]) => k === v);
  return (
    <Acts><div className="dsx-views dsx-wide">
      <Seg value={v} onChange={setV} options={[["desk", "Desktop"], ...more.map(([k, l]) => [k, l]), ["phone", "Phone"]]} M={M0} id={id} small />
      {v === "desk" ? desk : other ? other[2] : phone}
    </div></Acts>);
}
function HeatmapDemo() { const t = useSeconds(5), [open, setOpen] = useState(null), [link, setLink] = useState(null);
  return <Acts><div className="dsx-wide"><Heatmap M={M0} P={{ cells: t }} open={open} setOpen={setOpen} go={() => {}} link={link} setLink={setLink} /></div></Acts>; }
// stand-in data: plain names and round numbers, nothing from a real page
const MO = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const WK = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8", "W9", "W10", "W11", "W12"];
const tipOf = (lab, total, rows) => ({ eyebrow: lab, title: total, rows });
const one = (vals, col, now) => vals.map((v, i) => ({ parts: [[v, col]], soft: i === now, lab: WK[i], tip: tipOf(i === now ? `${WK[i]} · to date` : WK[i], `${v} units`, []) }));
const PARTS = [["Part A", SERIES[0]], ["Part B", SERIES[1]], ["Everything else", SERIES[2]]];
const SPLIT = [[9, 5, 8], [6, 4, 7], [6, 3, 7], [7, 4, 7], [9, 5, 9], [7, 4, 6], [5, 3, 6], [6, 16, 7], [9, 20, 8], [9, 4, 6], [8, 3, 8], [6, 3, 5]];
const stack = (now) => SPLIT.map((r, i) => ({ parts: r.map((v, j) => [v, PARTS[j][1]]), soft: i === now, lab: WK[i],
  tip: tipOf(i === now ? `${WK[i]} · to date` : WK[i], `${r.reduce((a, b) => a + b, 0)} units`, r.map((v, j) => ({ c: PARTS[j][1], k: PARTS[j][0], v: String(v) })).reverse()) }));
const series = [40, 42, 41, 44, 47, 46, 49, 52, 50, 53, 55, 54, 57, 60, 62, 61, 64, 82, 70, 66, 64, 63, 65, 66, 64, 67, 68];
const ROWS = [["Category A", 58, "58"], ["Category B", 41, "41"], ["Category C", 27, "27"], ["Category D", 15, "15"], ["Category E", 6, "6"]];

// each type: what it's for, and its forms, each the product's own component
export const TYPES = {
  Column: [
    ["Monthly, each against its own target", () => <Team n={6}>{(p) => <MonthlyBars p={p} vals={[24, 28, 27.5, 31.5, 25, 17]} lo={0} hi={40} ticks={[0, 10, 20, 30, 40]} tgt={[26, 27, 28.5, 29.5, 31, 33]} tLabel="Target 33" color={C.navyFill} />}</Team>],
    ["Monthly, against a target", () => <Team n={6}>{(p) => <MonthlyBars p={p} vals={[24, 26, 27.5, 29.5, 31, 33]} lo={0} hi={40} ticks={[0, 10, 20, 30, 40]} tgt={36} tLabel="Target 36" color={C.navyFill} />}</Team>],
    ["Any count, the live period lighter", () => <Team n={12}>{(p) => <Bars p={p} cols={one([22, 17, 16, 18, 23, 17, 14, 29, 37, 19, 19, 14], C.navyFill, 11)} hi={40} ticks={[0, 10, 20, 30, 40]} now={11} />}</Team>],
  ],
  StackedColumn: [
    ["Parts of each period", () => <Team n={12} keys={PARTS}>{(p) => <Bars p={p} cols={stack(11)} hi={40} ticks={[0, 10, 20, 30, 40]} now={11} />}</Team>],
    ["Gains and losses (losses dashed above)", () => <Team n={6}>{(p) => <ByKind p={p} data={[[1.2, 0.5, 0.3], [1.0, 0.6, 0.2], [1.4, 0.4, 0.5], [1.1, 0.7, 0.3], [1.3, 0.6, 0.4], [0.8, 0.3, 0.2]]} />}</Team>],
  ],
  Line: [
    ["Monthly, on a zoomed axis", () => <Team n={6}>{(p) => <MonthlyLine p={p} vals={[101.2, 102.0, 101.6, 103.1, 103.8, 104.2]} lo={98} hi={106} ticks={[98, 100, 102, 104, 106]} tgt={105} tLabel="Target 105%" color={C.navyFill} />}</Team>],
    ["This month against its pace", () => <Team n={6}>{(p) => <PaceLine p={p} start={20} tgt={40} now={34} lo={20} hi={44} ticks={[20, 30, 40]} color={C.navyFill} />}</Team>],
    ["Two lines against pace", () => <Viz V={ExpansionLines} d={{ book: [[1, 0], [6, 0.1], [13, 0.27], [20, 0.46], [27, 0.7]], goal: [[1, 0], [31, 1.0]], max: 1.2, ticks: [0, 0.4, 0.8, 1.2], today: 27, big: [700, "K", 0, "done"], sub: [0.87, "M", 2, "pace by now"], target: "1.00M target", rowsK: ["Done", "Pace"], label: "Done against pace" }} />],
  ],
  HorizontalBars: [
    ["Ranked rows with tick meters", () => { const Rows = () => { const p = usePlay(); const [h, setH] = useState(null); return <div className="cc is-flat"><div className="cc-body"><TickRows rows={ROWS} p={p} hov={h} setHov={setH} title="Categories" colors={() => Array(14).fill(C.navyFill)} /></div></div>; }; return <Rows />; }],
    ["Segments against a mark", () => { const S = () => { const p = usePlay(); return <Segments p={p} rows={[["Segment A", 103.4, "62% of total"], ["Segment B", 98.1, "38% of total"]]} scale={(v) => (v - 95) / 10} fmt={(v) => `${v.toFixed(1)}%`} tick={0.5} tickLabel="Target 100%" color={C.navyFill} />; }; return <S />; }],
  ],
  DailyTicks: [
    ["A value per day, with the day it changed", () => <Chat>{(p) => <ChatVisual c={{ kind: "trend", title: "Daily value", series, mark: { at: 17, label: "Day 18 · what changed" } }} p={p} />}</Chat>],
  ],
  TickBar: [
    ["Progress to a goal, by what got it there", () => <Chat>{(p) => <ChatVisual c={{ kind: "ticks", title: "Progress", fill: 0.78, goal: "Goal 100", rows: [["Done so far", 22, "40"], ["Lever 1", 11, "20"], ["Lever 2", 6, "11"], ["Lever 3", 4, "7"]] }} p={p} />}</Chat>],
    ["The board’s tick chart", () => <Viz V={BookedTicks} />],
  ],
  Ring: [
    ["Parts of a whole", () => <Chat>{(p) => <ChatVisual c={{ kind: "ring", title: "Split", whole: 1000, parts: [["Part A", 444, SERIES[0]], ["Part B", 280, SERIES[1]]], rest: ["Everything else"], restCol: SERIES[2] }} p={p} />}</Chat>],
    ["Rates against their goals", () => <Viz V={WinRings} />],
    ["A score", () => { const R = () => { const p = usePlay(); return <ScoreRing score={72} p={p} />; }; return <R />; }],
  ],
  Ruler: [
    ["A rate on its scale, against the target", () => <Viz V={DemoRuler} d={{ you: 19.9, target: 23.5, lo: 0, hi: 30, ticks: [0, 10, 20, 30], pre: "", suf: "%", dec: 1, label: "Rate against target" }} />],
  ],
  Range: [["Now against the target", () => <Viz V={TtvLollipop} />]],
  Area: [["A running total against pace", () => <Viz V={LogosArea} />]],
  // forms: the product's Field (forms.jsx), live; type in any of them. Names and people are North's own (team-talk.js, deals.js)
  // one live field per kind: its states (clicked in, typing, a slip fixed, a menu open) are what happens when you use it, not
  // pictures stacked under it (Seth, Dec 14: "the components should be interactive"). A page titles its figures only when it
  // holds more than one kind (Amount: money and percent; Select: a short list and a long one)
  Heatmap: [["Heatmap", () => <HeatmapDemo />]],
  MetricTile: [["Metric tile", () => <Views id="mt-view" desk={<MetricTileDesk />} phone={<MetricTilePhone />} />]],
  GoalTiles: [["Goal tiles", () => <Views id="gt-view" desk={<GoalTilesDesk />} phone={<PhoneScreen render={(open) => <MGoals onOpen={open} />} />} />]],
  Deck: [["Deck", () => <DeckDemo />]],
  Card: [["Card", () => <CardDemo />]],
  Toast: [["Toast", () => <ToastDemo />]],
  // the product's own buttons (rt-b, cc-btn, rt-see), its light following the pointer across a filled one (App.jsx pointLight)
  Button: [["A group: the main call filled on the left, the rest outlined, 8px apart, 32 tall", () => <Acts><div className="dsx-row"><button type="button" className="rt-b is-pri">Move Sam back</button><button type="button" className="rt-b is-out">Keep Sam on inbound</button></div></Acts>],
    ["A card or answer’s one call: 38 tall, only when it stands alone", () => <Acts><div className="dsx-row"><button type="button" className="cc-btn">Add to sync</button></div></Acts>],
    ["A text move: navy words, no box, inside a row", () => <Acts><div className="dsx-row"><button type="button" className="rt-see" style={{ margin: 0 }}>Draft email</button></div></Acts>]],
  // a team page's read (teams.jsx TeamRead) and a section's heading (teams.jsx Sec), as the page draws them in
  NorthRead: [["The finding, then the move, after the North mark", () => <Acts><div className="ch dept dhp dsx-read"><div className="dhp-head"><div className="tm-lead"><TeamRead dept="Sales" /></div></div></div></Acts>]],
  SectionHeading: [["The title and its count in one style", () => <Acts><div className="ch dept dhp dsx-read"><div className="dh tm-own"><Sec title="Pipeline by stage · 573 open deals" i={0} /></div></div></Acts>]],
  Tooltip: [["Eyebrow, value, rows, a full-width divider, the ask", () => <TooltipDemo />]],
  ListRow: [["A row in a list", () => <ListRowDemo />]],
  TickRows: [["Ranked rows with tick meters", () => <TickRowsDemo />]],
  Checkbox: [["A deal’s next steps", () => <CheckboxDemo />]],
  WorkList: [["Work in progress", () => <Views id="wk-view" desk={<WorkRowsDesk />} phone={<PhoneApp start="work" />} />]],
  NeedsYou: [["What needs you", () => <Views id="nd-view" desk={<NeedsYouDesk />} phone={<PhoneApp start="day" />} />]],
  Calendar: [["The day’s meetings", () => <Views id="cal-view" desk={<CalendarDesk />} phone={<PhoneApp start="day" />} />]],
  MonthSoFar: [["The month so far", () => <MonthSoFarDemo />]],
  TheirSide: [["Their side of a deal", () => <TheirSideDemo />]],
  ChatHome: [["A new chat", () => <ChatStage go={(a) => a.fresh()} />]],
  Thread: [["A conversation with North", () => <ChatStage go={THREAD} />]],
  ConversationList: [["Beside the chat", () => <ChatStage go={(a) => a.fresh()} focus=".chs-col" />]],
  Answer: [["North’s answer", () => <ChatStage go={ASK} focus=".ch-msg.ch-north-msg|last" tall bare />]],
  AnswerActions: [["Under an answer", () => <ChatStage go={THREAD} focus=".ch-msg.ch-north-msg|last" spot=".ch-acts|last" bare />]],
  DraftCard: [["A meeting, something to do, a message, a plan", () => <ChatStage go={DRAFTS} focus=".ch-msg.ag-msg|last" bare />]],
  GoogleChat: [["Taken to Google Chat", () => <ChatStage go={TO_GC} focus=".ch-msg.gc|last" bare />]],
  ChatBar: [["The chat bar", () => <Views id="cb-view" desk={<ChatStage go={(a) => a.fresh()} focus=".chat-compose" />} more={[["day", "Your Day", <DayAsk key="d" />]]} phone={<PhoneApp start="chat" />} />]],
  Sidebar: [["Sidebar", () => <SidebarDemo />]],
  TopBar: [["The top of a phone page", () => <PhoneApp start="day" />]],
  Menu: [["The phone’s menu", () => <PhoneApp start="day" open={["header.nmc-top .mwk-bar button", 0]} />]],
  Sheet: [["A phone’s sheet", () => <PhoneApp start="day" open={["header.nmc-top .mwk-bar button", 1]} />]],
  FileTiles: [["File tiles", () => <FileTilesDemo />]],
  RoutineCard: [["Offered in the chat", () => <RoutineOffer />], ["On its lead’s Agents page", () => <RoutineLead />]],
  // every state its notes list, each the product's Field (Seth, Dec 14: "one field, then a blank page")
  Field: [
    ["Empty: the name in the box", () => <F label="Add something to look at" />],
    ["Clicked in: the name steps up", () => <F label="Add something to look at" focused />],
    ["Filled", () => <F label="Add something to look at" value="Legal and security pace" />],
    ["Longer: it wraps and the box grows down", () => <F label="What it does" value="How the deal could slip, worked out as if it already had, with an owner on each risk and the date it has to be cleared by" />],
    ["Error: it says what to do", () => <F label="Add something to look at" value="Legal and security pace" error="It’s on the list already. Change a word to add it as new." />],
    ["With a hint", () => <F label="Name" hint="As they’d sign an email." />],
  ],
  EmailField: [["An email", () => <F kind="email" label="Email" domain="fello.ai" />]],
  PhoneField: [["A phone number", () => <F kind="phone" label="Phone" />]],
  AmountField: [
    ["Money", () => <F kind="amount" label="Deal value" />],
    ["Percent", () => <F kind="percent" label="Discount" />],
  ],
  SelectField: [
    ["A short list", () => <F kind="select" label="Owner" value="sam" options={OWNERS} />],
    ["A long list: type to narrow it", () => <F kind="select" label="Country" value="United States" options={COUNTRY_OPTS} />],
  ],
};

// a card shows its first chart; the rest wait behind "Show more" (navy text), so no card runs long
function Preview({ type }) {
  const all = TYPES[type], [open, setOpen] = useState(false), more = all.length - 1;
  return <MotionCtx.Provider value={MCTX}><div className={`dsx${open ? " is-open" : ""}`}>{all.map(([label, F], i) => (
    // the figure's own holder (.x-sh) is React's: the system page shifts it to lay out a part's versions. It used to make one and
    // move React's chart into it, and React then failed to remove a node that wasn't where it left it ("removeChild", the Overview's
    // Ring card, overnight Dec 19)
    <figure key={label} className={`dsx-f${i ? " is-more" : ""}`}><figcaption>{label}</figcaption><div className="x-sh">{F()}</div></figure>
  ))}{more > 0 && <button type="button" className="dsx-more" onClick={() => setOpen((o) => !o)}>{open ? "Show less" : `Show ${more} more`}</button>}</div></MotionCtx.Provider>;
}

const CSS = `:is(.ds-blk,.dsx-f,.x-sh):has(.ff-w.is-open){position:relative;z-index:50}.dsx-bare :is(.chs-col,.chat-head,.ch-index){display:none!important}.dsx-bare .chat-shell{background:transparent!important;border-color:transparent!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}.dsx-bare .chat-shell.has-chats :is(.chat-list,.chat-compose){margin-left:0!important}.dsx-bare .chat-shell .chat-list{padding-left:max(0px,calc((100cqw - var(--col,760px)) / 2))!important;padding-right:max(0px,calc((100cqw - var(--col,760px)) / 2))!important}.dsx-bare .chat-shell .chat-compose{padding-left:max(0px,calc((100cqw - var(--col,760px)) / 2 - 12px))!important;padding-right:max(0px,calc((100cqw - var(--col,760px)) / 2 - 12px))!important}.dsx-bare.dsx-chat{border-radius:0}.dsx-bare.dsx-wide{width:var(--col-w,860px)}.dsx-chat[data-tall]{height:var(--tall-h,960px)!important}:is(.dsx-chat,.dsx-lit) [data-dsx-dim]{opacity:.3!important;transition:opacity .35s cubic-bezier(.22,1,.36,1)!important}:is(.dsx-chat,.dsx-lit) [data-dsx-dim]:hover{opacity:1!important}.dsx-row{display:flex;align-items:center;gap:8px}.dsx-read{width:1066px;margin:0}.dsx-read :is(.tm-lead,.dh-sec){position:relative;left:auto;top:auto;width:1066px;margin:0}.dsx-chat :is(.ob-tip,.chat-hint){display:none!important}.dsx-chat{position:relative;height:var(--view-h,720px);min-height:560px;transform:translateZ(0);overflow:hidden;border-radius:16px}.dsx-chat .chat-head :is([aria-label="Exit full screen"],[aria-label="Dock beside the page"],[aria-label="Pop out"],[aria-label="Hide chat"]){display:none}.dsx-ask{width:760px;margin:0}.dsx-cal .mg-grid{margin:0}.dsx-score{max-width:900px}.dsx-ch .tm-under{display:none}.dsx-nd{width:876px;margin:0}.dsx-steps{width:429px;margin:0}.dsx-wk.wk-s{margin:0}.dsx-toast{position:relative;width:520px;height:72px}.dsx-toast .chat-toast{bottom:20px}.dsx-card{height:394px;display:flex;flex-direction:column}.dsx-card>.card{flex:1}.dsx-side{position:relative;width:240px;height:720px;display:flex}.dsx-side>*{flex:1}.dsx-main.main{display:block;border:0;border-radius:0;overflow:visible;background:none;width:max(860px,min(1066px,var(--col-w,1000px)))}.dsx:has(.dsx-main){width:auto}.dsx-deck{width:calc((100% - 40px) * 1.15 / 2.15)}.dsx-rt{width:600px}.dsx-agt{width:341px}.dsx-views{display:flex;flex-direction:column;align-items:flex-start;gap:24px}.dsx-mt.top.is-lead{position:relative;margin:0;width:100%}.dsx-phone-fit{width:calc(417px * var(--ph-s,1));height:calc(876px * var(--ph-s,1))}.dsx-phone.mx-phone{transform:scale(var(--ph-s,1))!important;transform-origin:0 0;margin:0!important}.dsx-wide{width:max(860px,min(1066px,var(--col-w,1000px)))}.dsx:has(.dsx-wide){width:auto}.dsx:not(.is-open) .dsx-f.is-more{display:none}.dsx-ff{width:400px}.dsx{display:flex;flex-direction:column;gap:40px;width:760px;font-family:var(--font)}.dsx-f{margin:0}.dsx-f>figcaption{font-size:11px;line-height:14px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute);font-weight:500;margin:0 0 14px}.dsx .cc{width:760px}.dsx-more{align-self:flex-start;margin:-24px 0 0;padding:0;border:0;background:none;font:500 13px/18px var(--font);color:var(--navy);cursor:pointer}`;
let ready = false;
// a part never takes the focus on its own while it sits closed on the system page: a chat part that focused its bar as it loaded
// scrolled the whole section to itself and hid the page's name under the top bar (the Chat section jumped 144px). Once it's
// open (body.x-open), or once you've clicked or typed in it, focus works as in the product
let touched = false;
const holdFocus = () => { if (typeof HTMLElement === "undefined" || HTMLElement.prototype.focus.__held) return; const F = HTMLElement.prototype.focus;
  ["pointerdown", "keydown"].forEach((k) => addEventListener(k, () => { touched = true; }, true));
  const held = function (o) { if (!touched && window.parent !== window && !document.body.classList.contains("x-open")) return; return F.call(this, o); }; held.__held = true; HTMLElement.prototype.focus = held; };
function boot() { if (ready) return; ready = true; pointLight(); holdFocus();
  // a file asked for full screen (a routine's doc) opens as its page, in the part's own room with its way back: full screen would cover
  // the system page with nothing to close it. Registered before any part draws, so it runs before the file host hears the ask
  addEventListener("north:file", (e) => { if (e.detail && e.detail.full) { e.detail.full = false; e.detail.page = true; } }, { capture: true }); document.body.insertAdjacentHTML("afterbegin", GRAIN); const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
// single components, as the product draws them, for the system page to show and drive on their own (no page around them)
function TopicsDemo() { // the chat's edge with its topics: hover the ticks and it pushes out (the real TopicsRail and PushShape)
  const [open, setOpen] = useState(false), topics = [{ title: "Outbound behind pace" }, { title: "Where Sales is behind" }, { title: "Path to $40M" }];
  return <div className="dsc-edge"><TopicsRail topics={topics} active="Where Sales is behind" onPick={() => {}} M={{ chat: { obPeekMs: 3000 } }} open={open} setOpen={setOpen} fill={C.paper} /></div>;
}
const COMPONENTS = { Topics: TopicsDemo };
const CSS_C = `.dsc-edge{position:relative;width:560px;height:340px;border-left:1px solid ${C.edge};--tp-line:${C.edge};--tp-w:1px;--tp-x:.5px}@media (min-resolution:2dppx){.dsc-edge{--tp-w:.5px;--tp-x:.75px;border-left-width:.5px}}.dsc-edge .ch-index{top:0;bottom:0}.dsc-edge .ch-index-panel>.tp-shape{background:${C.paper}}`; /* alone on the system page it pushes out of paper (Seth, Dec 14: "this weird white background") */
window.North = {
  types: Object.keys(TYPES),
  components: Object.keys(COMPONENTS),
  mount(el, name) { boot(); const s = document.createElement("style"); s.textContent = CSS_C; document.head.appendChild(s); const C2 = COMPONENTS[name]; createRoot(el).render(<MotionCtx.Provider value={MCTX}>{C2 ? <C2 /> : null}</MotionCtx.Provider>); },
  preview(el, type) { boot(); createRoot(el).render(<Preview type={type} />); },
};
// the product's one hover (a highlight that grows out of the point you came in at): every preview in the system has it too
installHover();
