// North Mobile · Home — from Seth's Home v2 frame (pcIzcCZq3M7d94DmGATwaL 258:1218, "charts re-cut for phone"), rebuilt in the
// current card build (grey shell, paper surface rounding over the footer). Same content and numbers as desktop Home:
// what needs you (the decisions stack), ARR movement, the four key numbers, your Q4 goals. The North button asks.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform, animate } from "motion/react";
import { Calls, Full, ArrBars, DECISIONS, MenuBtn, BackBtn, AskFoot, ViewActs, usePlay, DecisionPage, pickFiles } from "./mchat.jsx";
import { DocArt } from "./covers.jsx";
import { MotionEditable } from "./medit.jsx";
import { T } from "./mtune.js";
import { tOpen, tClose, ITEM, LIST, measure, MCTX } from "./mmotion.js";
import { setOwn, useGoalStore } from "./goals.jsx";
import { ANSWERS, explainFor } from "./chat.jsx";
import { GOAL_TILES, GOAL_IDS } from "./goals.jsx";
import { NorthLogo } from "./marks.jsx";
import { METRICS, CH_METRICS, DOC_BOARD, LensChart, LensKey, moverList, rowSaid, rangesFor } from "./App.jsx";
import { Pick } from "./mhealth.jsx";
import { CH, channelView } from "./teams.jsx";
import { showView } from "./files.jsx";
import { GeoCtx, geo } from "./open-charts.jsx";
import { MotionCtx, DescTip } from "./visuals.jsx";
import { C, bezier, PAGE_CHART } from "./lib.js";
import { PHOTOS } from "./photos.js";
import { useLayerOn, roleOf, useHierarchy } from "./hz.js";

const NAVY = C.navy, EASE = [0.22, 1, 0.36, 1];
// desktop Home's key metrics (App.jsx METRICS), word for word
const KEYS = [
  { id: "felix", l: "Felix ARR", v: "$12.99M", foot: "of $13.06M target", pct: "100%", q: "How is Felix ARR doing?" },
  { id: "total", l: "Total ARR", v: "$35.75M", foot: "of $40.03M plan", pct: "89%", q: "Where does ARR land this year?" },
  { id: "nrr", l: "NRR", v: "99.9%", foot: "target 100.0%", pct: "100%", q: "Why did NRR dip for small accounts?" },
  { id: "netnew", l: "Net new ARR", v: "$1.60M", foot: "of $1.87M target", pct: "86%", q: "Can we still get to $40M?" },
];
const GOAL_Q = { "goal-arr": "Can we still get to $40M?", "goal-felix": "How is Portal going?", "goal-exp": "How is the expansion win rate?", "goal-ttv": "Why is time to value over 15 days?" };

// ------------------------------------------------------------------ the North button (Figma 237:1137 · 179:1014 long press to talk)
// Tap: the circle opens into the Reply bar right where it is, and you type. Hold: it opens listening, you talk, let go to send.
// One shape the whole time (layoutId), so the circle becomes the bar rather than being swapped for it.
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const DEMO_SAY = "Why is Outbound behind?"; // with no microphone (the prototype in a desktop browser) it hears this, word by word
// what the empty bar offers, in turn: the open question first, then the things North can do for you right now
const HINT = "Ask North anything…"; // one hint, held still
// target: the bar speaks to one piece of work instead of North (Work's open job): it opens as a bar on its own, says who it's
// for, and what you write goes to them (target.onSend). api.current.focus() opens and focuses it inside a tap (iOS keyboard)
export function NorthAsk({ onAsk, target = null, api = null, say = null }) {
  // One surface: the button IS the bar. t runs 0 (the 64px circle) → 1 (the full Reply bar); everything reads t, so it's one
  // move on one curve, and closing is the same move backwards (it can turn round mid-way, nothing snaps or pops).
  const [mode, setMode] = useState("btn"), [txt, setTxt] = useState(""), [heard, setHeard] = useState(""), [W, setW] = useState(353), [grow, setGrow] = useState(0);
  const hold = useRef(null), held = useRef(false), rec = useRef(null), demo = useRef(null), field = useRef(null), heardRef = useRef(""), box = useRef(null), run = useRef(null);
  const t = useMotionValue(0), press = useMotionValue(1);
  const EASE_M = [0.32, 0.72, 0, 1];
  useLayoutEffect(() => { if (box.current) setW(box.current.offsetWidth); }, []);
  const go = (to, ms, done) => { run.current && run.current.stop(); run.current = animate(t, to, { duration: ms / 1000, ease: EASE_M, onComplete: done }); };
  // the field is already there (invisible, inside the circle), so the tap itself focuses it and iOS raises the keyboard with the open
  const show = (m, focus = true) => { setMode(m); go(1, T.nbOpen); if (m === "bar" && focus && field.current) field.current.focus({ preventScroll: true }); };
  // a piece of work opened: the circle becomes the bar for it (unfocused: the keyboard comes when you tap in); closed, it goes back
  const tid = target && target.id;
  useEffect(() => { if (tid) { if (mode === "btn") show("bar", false); } else if (mode === "bar" && !txt.trim()) close(); }, [tid]);
  if (api) api.current = { close: () => close(), focus: () => { if (mode === "btn") show("bar"); else if (field.current) field.current.focus({ preventScroll: true }); } };
  const close = () => { field.current && field.current.blur(); go(0, T.nbClose, () => { setMode("btn"); setTxt(""); setHeard(""); setGrow(0); }); };
  // what each part does as t runs (smooth windows inside the one clock, so parts overlap rather than queue)
  const win = (v, a, b) => { const x = Math.min(1, Math.max(0, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
  const half = W / 2, travel = half - 26; // the mark goes from the centre to where the voice button sits (8px in, 36 wide)
  const clip = useTransform(t, (v) => `inset(${(6 * v).toFixed(2)}px ${((1 - v) * (half - 32)).toFixed(2)}px round ${(32 - 26 * v).toFixed(2)}px)`);
  const shadow = useTransform(t, (v) => `drop-shadow(0 0 .5px rgba(9,53,85,${(0.28 + 0.1 * v).toFixed(3)})) drop-shadow(0 1px 2px rgba(9,53,85,${(0.1 * (1 - v)).toFixed(3)})) drop-shadow(0 10px 22px rgba(9,53,85,${(0.12 * (1 - v)).toFixed(3)}))`);
  const sheen = useTransform(t, (v) => 1 - win(v, 0, 0.7));
  const markX = useTransform(t, (v) => v * travel), markR = useTransform(t, (v) => v * T.nbSpin), markO = useTransform(t, (v) => 1 - win(v, 0.2, 0.62)), markS = useTransform(t, (v) => 1 - 0.25 * v);
  const goX = useTransform(t, (v) => -(1 - v) * travel), goO = useTransform(t, (v) => win(v, 0.28, 0.7)), goS = useTransform(t, (v) => 0.55 + 0.45 * win(v, 0.2, 1)), goR = useTransform(t, (v) => (1 - v) * -T.nbSpin);
  const inO = useTransform(t, (v) => win(v, 0.5, 1)), inX = useTransform(t, (v) => (1 - win(v, 0.4, 1)) * -10), inB = useTransform(t, (v) => `blur(${((1 - win(v, 0.45, 1)) * 3).toFixed(2)}px)`);
  const addO = useTransform(t, (v) => win(v, 0.6, 1)), addX = useTransform(t, (v) => (1 - win(v, 0.5, 1)) * 12);
  const veil = useTransform(t, (v) => v * T.nbVeil);
  const listen = () => { held.current = true; show("voice"); setHeard(""); heardRef.current = "";
    // the demo: what it "hears" when there's no microphone, or the microphone gives nothing back in time
    const runDemo = () => { if (demo.current || heardRef.current) return; const w = (say || DEMO_SAY).split(" "); let i = 0;
      demo.current = setInterval(() => { i++; const x = w.slice(0, i).join(" "); heardRef.current = x; setHeard(x); if (i >= w.length) clearInterval(demo.current); }, 200); };
    if (SR) try { const r = new SR(); r.interimResults = true; r.continuous = true; r.lang = "en-US";
      r.onresult = (e) => { clearInterval(demo.current); demo.current = null; const x = [...e.results].map((q) => q[0].transcript).join(" ").trim(); heardRef.current = x; setHeard(x); };
      r.onerror = runDemo; r.start(); rec.current = r; } catch (e) {}
    setTimeout(runDemo, SR ? 700 : 0); };
  const stop = () => { clearInterval(demo.current); demo.current = null; if (rec.current) { try { rec.current.stop(); } catch (e) {} rec.current = null; } };
  // closed: a press settles the circle in a touch; a hold (320ms) listens, a tap types
  const down = () => { if (mode !== "btn") return; held.current = false; animate(press, 0.94, { duration: 0.16, ease: EASE_M }); clearTimeout(hold.current); hold.current = setTimeout(() => { animate(press, 1, { duration: 0.3, ease: EASE_M }); listen(); }, 320); };
  const up = () => { clearTimeout(hold.current); animate(press, 1, { duration: 0.3, ease: EASE_M });
    if (held.current) { held.current = false; stop(); const x = heardRef.current.trim(); if (x) { if (onAsk(x) === true) close(); } else close(); }
    else if (mode === "btn") show("bar"); };
  const leave = () => { if (mode !== "btn") return; clearTimeout(hold.current); animate(press, 1, { duration: 0.3, ease: EASE_M }); };
  // ▶ from the dials panel: play the tap, or a hold that listens a moment and lets go without sending
  useEffect(() => { const f = (e) => { if (e.detail === "bar" && mode === "btn") show("bar");
      if (e.detail === "voice" && mode === "btn") { listen(); held.current = false; setTimeout(() => { stop(); close(); }, 2600); } };
    addEventListener("north-m:run", f); return () => removeEventListener("north-m:run", f); }, [mode]);
  // the field grows upward line by line, like the Reply bar
  useLayoutEffect(() => { const el = field.current; if (!el) return; setGrow(Math.max(0, Math.min(132, el.offsetHeight) - 22)); }, [txt, mode]);
  const send = () => { const x = txt.trim(); if (!x) return; if (target) { target.onSend(x); setTxt(""); return; } if (onAsk(x) === true) close(); }; // true: handled here (a meeting card rose), so the bar steps back
  const arrow = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg>;
  const bars = <svg width="18" height="18" viewBox="0 0 18 18" fill="#fff"><rect x="2" y="7.5" width="1.6" height="3" rx=".8" /><rect x="5.2" y="5" width="1.6" height="8" rx=".8" /><rect x="8.4" y="3" width="1.6" height="12" rx=".8" /><rect x="11.6" y="5" width="1.6" height="8" rx=".8" /><rect x="14.8" y="7.5" width="1.6" height="3" rx=".8" /></svg>;
  const has = !!txt.trim();
  return (<>
    <motion.i className="mhm-veil" style={{ opacity: target ? 0 : veil, pointerEvents: mode === "btn" || target ? "none" : "auto" }} onClick={() => { if (mode === "bar" && !has) close(); }} />
    <motion.div ref={box} className={`mhm-orb${mode !== "btn" ? " is-open" : ""}`} style={{ scale: press, filter: shadow, height: 64 + grow }}>
      <motion.div className="mhm-orb-s" style={{ clipPath: clip }} role={mode === "btn" ? "button" : undefined} aria-label={mode === "btn" ? "Ask North · hold to talk" : undefined} tabIndex={mode === "btn" ? 0 : -1}
        onPointerDown={down} onPointerUp={up} onPointerLeave={leave} onTouchEnd={() => { const f = field.current; if (f && !held.current && document.activeElement !== f && t.get() < 0.5) f.focus({ preventScroll: true }); }} onContextMenu={(e) => e.preventDefault()} onKeyDown={(e) => { if (mode === "btn" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); show("bar"); } }}>
        <motion.i className="mhm-orb-g" style={{ opacity: sheen }} />
        {mode !== "voice" && <div role="group" style={{ pointerEvents: mode === "bar" ? "auto" : "none" }}>
          <MotionEditable ref={field} className="mhm-orb-ed" value={txt} onChange={setTxt} onEnter={send} placeholder="Ask North anything…" style={{ opacity: inO }}
            onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); close(); } }} />
          {!txt && <motion.span className="mhm-orb-hint" aria-hidden="true" style={{ opacity: inO, x: inX, filter: inB }}><span>{target ? target.hint : HINT}</span></motion.span>}
          <motion.button type="button" className="mhm-orb-add" aria-label="Add a file" style={{ opacity: addO, x: addX }} onClick={pickFiles}><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M7 1.5v11M1.5 7h11" /></svg></motion.button>
        </div>}
        {mode === "voice" && <motion.span className="mhm-orb-heard" style={{ opacity: inO, x: inX, filter: inB }}>{heard ? heard.split(" ").map((w, i) => <span key={i} className="mhm-w">{w}&nbsp;</span>) : <em>Listening…</em>}</motion.span>}
        <motion.span className="mhm-orb-mark" style={{ x: markX, rotate: markR, opacity: markO, scale: markS }}><NorthLogo size={30} /></motion.span>
        <motion.button type="button" className="mhm-orb-go" aria-label={has ? "Send" : "Talk"} tabIndex={mode === "btn" ? -1 : 0} style={{ x: goX, rotate: goR, opacity: goO, scale: goS }}
          onClick={(e) => { if (mode === "bar" && has) { e.preventDefault(); send(); } }}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={mode === "voice" ? "w" : has ? "s" : "v"} style={{ display: "grid" }} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.2, ease: EASE_M }}>
              {mode === "voice" ? <span className="mhm-wv">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ "--i": i }} />)}</span> : has ? arrow : bars}</motion.span>
          </AnimatePresence>
        </motion.button>
      </motion.div>
    </motion.div>
  </>);
}

// ------------------------------------------------------------------ opened in place: a key number, a goal, a board item
// Tapping one grows it out of its own tile to the full screen (the same move as a chart card), × top right, and folds back.
// What's inside is desktop's open view for it: what it is and who owns it, the number with its bar and pace, then its list
// (the biggest movers, what's moving the goal, or the file's parts). Rows that are decisions open that decision.
// desktop's own open-tile chart (LensChart: monthly, pace, by segment, what moved it), drawn at the phone's width. Its tooltips
// and build-in read the same motion settings desktop's do
function TileChart({ m, lens, range }) { const p = usePlay(T.build * 1.45, T.buildDelay + 120); return <MotionCtx.Provider value={MCTX}><GeoCtx.Provider value={geo(353, 210)}><LensChart m={m} lens={lens} p={p} range={range} /></GeoCtx.Provider></MotionCtx.Provider>; }
// the same chart in the chat, when a number is asked for by name (mchat.jsx PAGE_CHART): its card, its months behind it when opened full
const chOf = (id) => CH_METRICS.find((x) => x.id === id);
PAGE_CHART.render = (id) => { const m = chOf(id); return m ? <><TileChart m={m} lens="monthly" range="6" /><LensKey m={m} lens="monthly" /></> : null; };
PAGE_CHART.card = (id) => { const m = chOf(id), S = m && m.series; if (!S || !S.vals) return null; const MO = ["May", "June", "July", "August", "September", "October so far"], f = S.valFmt || S.fmt;
  return { kind: "page", id, title: m.label, sub: `Last 6 months · ${m.foot}`, big: m.value, more: { cols: ["Month", m.label], rows: S.vals.map((v, i) => [MO[i], f(v)]).reverse(), note: m.desc } }; };
// (num: the number, under the tabs and over the chart it's drawn from: Seth, Dec 16)
function Lenses({ m, onAsk, num }) {
  const opts = m.lenses || [["monthly", "Monthly"]], [lens, setLens] = useState(opts[0][0]);
  // the Monthly chart's window: Company Health's own date menu, the windows this metric's history fills (Seth, Dec 16: "we should add
  // the filter"); a new window rebuilds the chart the way it first drew
  const [range, setRange] = useState("6"), rs = rangesFor(m);
  return (<div className="mhd-lens">
    {opts.length > 1 && <div className="mhd-seg" role="tablist">{opts.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={k === lens} className={k === lens ? "is-on" : ""} onClick={() => setLens(k)}>
      {k === lens && <motion.i layoutId={`seg-${m.id}`} className="mhd-seg-on" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }} />}<span>{l}</span></button>)}</div>}
    {num}
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div key={lens} className="mhd-chart" onClick={(e) => { const t = e.currentTarget.querySelector(".tip"); if (!t || !onAsk) return;
          const q = (sel) => [...t.querySelectorAll(sel)].map((x) => x.textContent.trim()), eb = q(".tip-e")[0] || "", ti = q(".tip-t")[0] || "";
          const rows = [...t.querySelectorAll(".tip-r")].map((r) => { const k = (r.querySelector("span")?.textContent || "").replace(/^To /, "to ").replace(/^Vs /, "vs "), v = r.querySelector("b")?.textContent || ""; return v ? `${v} ${k}` : k; }).filter(Boolean);
          onAsk({ text: `What’s behind ${eb || "this"}${ti ? `, ${ti}` : ""}?`, about: m.label, reply: `${m.label} in ${eb} was ${ti}${rows.length ? `: ${rows.join(", ")}` : ""}.` }); }} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(3px)", transition: { duration: 0.18 } }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        {lens === "monthly" && rs.length > 0 && <div className="mhd-range" onClick={(e) => e.stopPropagation()}><Pick label={(rs.find((r) => r[0] === range) || rs[0])[1]} groups={[[null, rs.map(([k, l]) => [k, l]), range, setRange]]} /></div>}
        <TileChart key={range} m={m} lens={lens} range={range} /><LensKey m={m} lens={lens} /></motion.div>
    </AnimatePresence></div>);
}
const tContentT = { duration: 0.42, ease: [0.22, 1, 0.36, 1] };
export function Detail({ d, onClose, onAsk, onDecision }) {
  const x = d.x, kind = d.kind;
  let bar = kind === "goal" ? { f: x.f, mark: x.mark, fill: x.barFill || NAVY } : kind === "metric" ? { f: x.f, mark: x.mark, fill: x.fill } : x.pct != null ? { f: x.pct / 100, mark: null, fill: x.pct < 60 ? C.alert : NAVY } : null;
  const title = kind === "board" ? x.title : x.label, sub = kind === "board" ? x.sub : x.desc, value = kind === "board" ? (x.value || x.right) : x.value;
  const foot = kind === "board" ? (x.foot || x.lane) : x.openFoot, end = kind === "board" ? (x.pct != null ? `${x.pct}%` : x.end || x.need) : x.openPct;
  if (x.doc) bar = null;
  // a goal that counts things (channels with spend entered): the things themselves, biggest pipeline first, each opening its own
  // page, never six months of zero in a chart (Seth, Dec 16: "how to contextualize everything")
  const things = x.things ? CH.slice().sort((a, b) => b.pipe - a.pipe) : null;
  const ml = kind === "metric" ? moverList(x) : null; // desktop's list: titled with what it explains, and it adds up to the chart
  // the rows, then what they add up to, as a receipt's total (Seth, Dec 16: "im not getting that 1.6 comes from the numbers below"):
  // a split of the month ends in the number itself; a change since last month ends in the change
  // (Seth, Dec 16: "title should be what moved sept to oct and the underneath should be total or difference")
  // a change is a bridge, like a receipt: where September ended, what moved it, and their total, which is the number at the top (Seth,
  // Dec 16: "thinking through what we are actually showing them and how to contextualize everything"). A split of the month adds up
  // to the number as it is
  const vf = x.valFmt || (x.series && x.series.valFmt), bridge = ml && ml.total && ml.kind === "change" && vf && ml.prev != null;
  const parts0 = ml && ml.title === "October", start = bridge ? ["September", vf(ml.prev)] : null;
  const sum = ml && ml.total ? ["Total", bridge ? vf(ml.last) : ml.total] : null;
  const list = kind === "metric" ? [ml.title, ml.rows.map((r) => ({ k: r.n, t: r.n, s: "", v: r.v, col: r.vc, say: rowSaid(x, r) || explainFor({ title: r.n, lane: x.lane || (/^Rest of the (.+) lane$/.exec(ml.title) || [])[1] /* the lane it was opened from: Outbound's held rate, never Inbound's */, k: "chart", t: r.n }).text.split(/\n\n+/).slice(0, 2).join("\n\n") }))] /* how many accounts is a hover on desktop; on the phone, tapping the row asks */
    : things ? ["The 10 channels, by October pipeline", things.map((c) => ({ k: c.l, t: c.l, s: "", v: c.pipe >= 1e6 ? `$${(c.pipe / 1e6).toFixed(2)}M` : `$${Math.round(c.pipe / 1e3)}K`, vw: CH.indexOf(c) }))]
    : kind === "goal" ? ["What’s moving it", (x.moves || []).map((m) => ({ k: m.k, who: m.who, t: m.t, s: m.kind === "decide" ? "Needs you" : (m.state || m.stake || "").replace(/ \(sample\)/, ""), dec: m.kind === "decide" && m.opts ? m.k : null, say: [m.t, m.sit || m.stake].filter(Boolean).map((y) => y.replace(/ ?\(sample\)/i, "").replace(/([^.!?])$/, "$1.")).join(" ") }))]
    : ["", []];
  const parts = kind === "board" && x.parts ? x.parts : null;
  const replyFor = (q) => {
    const rows = parts ? parts.map(([l, v]) => [l, Array.isArray(v) ? `${v[0]} of ${v[0] + v[1] + v[2]} drafted` : v]) : list[1].map((it) => [it.t, it.s]);
    const words = q.toLowerCase().match(/[a-z]{4,}/g) || [], hit = rows.filter(([l, v]) => words.some((w) => `${l} ${v}`.toLowerCase().includes(w)));
    const use = (hit.length ? hit : rows).slice(0, 2).map(([l, v]) => (parts ? `${l}: ${v}.` : `${l} (${v.charAt(0).toLowerCase() + v.slice(1)}).`)).join(" ");
    const lead = kind === "board" ? `${x.title}. ${x.sub || ""}` : `${title} is at ${value}${end ? `, ${end}` : ""}.`;
    return `${lead.trim()} ${use}`.trim(); };
  // desktop's open (MetricTile): the box grows from the tile; the tile's name and number are the same words growing into
  // place; the tile's own face (its foot, its bar) lets go in the first beat; the rest arrives row by row. Closing reverses it
  const f = d.from, W = f ? f.W : 393, H = f ? f.H : 852, carry = false; // one language: the page cascades in, name and number first
  const box0 = f ? { top: f.t, left: f.l, width: f.w, height: f.h, borderRadius: 8, opacity: 1, boxShadow: `inset 0 0 0 1px ${C.tray}` } : { top: 24, left: 0, width: W, height: H, borderRadius: 0, opacity: 0 };
  const head0 = carry && { marginTop: f.lab.t - 76, marginLeft: f.lab.l - 20 }, lab0 = carry && { fontSize: f.lab.fs, lineHeight: f.lab.lh, color: f.lab.color };
  const val0 = carry && { fontSize: f.val.fs, lineHeight: f.val.lh, marginTop: f.val.t - f.lab.t - parseFloat(f.lab.lh) };
  useEffect(() => { const k = (e) => e.key === "Escape" && (tipOn.current ? setTip(false) : onClose()); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, []);
  const chrome = { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.3, delay: T.contentDelay + 0.12 } }, exit: { opacity: 0, transition: { duration: 0.1 } } };
  // what it is (and who owns it) is the title's tooltip, as desktop's is: the title's dotted line says there's more; a tap shows it
  const [tip, setTip] = useState(false), tipOn = useRef(false); tipOn.current = tip;
  useEffect(() => { if (!tip) return; const f = (e) => { if (!e.target.closest(".mhd-t")) setTip(false); }; addEventListener("pointerdown", f, true); return () => removeEventListener("pointerdown", f, true); }, [tip]);
  const charted = (kind === "metric" || (kind === "goal" && x.series)) && !things;
  const num = !x.doc && value ? <div className="mhd-num"><div className="nmc-big is-full mhd-big"><b>{value}</b></div>
    {kind === "goal" && foot && <p className="mhd-cap">{foot}</p>}</div> : null; // a goal's gap stays with its number, without a verdict
  // word ("Behind": the chart shows it, Seth, Dec 16); a metric's month to date is the chart's touch
  return (
    <motion.div className="nmc-full-box mhd-box" initial={box0} animate={{ top: 0, left: 0, width: W, height: H, borderRadius: 0, opacity: 1, boxShadow: `inset 0 0 0 0px ${C.tray}`, transition: tOpen() }} exit={{ ...box0, transition: tClose() }}>
      {f && <motion.div className={`mhd-ghost ${f.cls}`} style={{ width: f.w, height: f.h }} dangerouslySetInnerHTML={{ __html: f.html }} aria-hidden="true"
        initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: T.open * 0.4, ease: [0.4, 0, 1, 1] } }} exit={{ opacity: 1, transition: { duration: T.close * 0.4, delay: T.close * 0.6, ease: [0, 0, 0.6, 1] } }} />}
      <div className="nmc-full" style={{ width: W, height: H }}>
        <div className="nmc-full-s">
          {carry && <motion.div className="mhd-head" initial={head0} animate={{ marginTop: 0, marginLeft: 0, transition: tOpen() }} exit={{ ...head0, transition: tClose() }}>
            <motion.div className="mhd-lab" initial={lab0} animate={{ fontSize: 20, lineHeight: "26px", color: NAVY, transition: tOpen() }} exit={{ ...lab0, transition: tClose() }}>{title}</motion.div>
            <motion.div className="mhd-val" initial={val0} animate={{ fontSize: 52, lineHeight: "56px", marginTop: 8, transition: tOpen() }} exit={{ ...val0, transition: tClose() }}>{value}</motion.div>
          </motion.div>}
          <motion.div className="mhd-rest" variants={LIST()} initial="hidden" animate="show" exit="gone">
            {!carry && <motion.div className="mhd-t" variants={ITEM} transition={tContentT}><h3>{sub ? <button type="button" className="mhd-tt" aria-expanded={tip} onClick={() => setTip(!tip)}>{title}</button> : title}</h3>
              {/* the chat's tooltip (DescTip in .tip), the one every title's description uses, under the title here (Seth, Dec 16) */}
              <AnimatePresence>{tip && <motion.div key="tip" className="tip mo-tip mhd-tip" role="tooltip" initial={{ opacity: 0, y: -4, filter: "blur(3px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }} transition={MCTX.D.tip}><DescTip text={sub} owner={x.owner} /></motion.div>}</AnimatePresence></motion.div>}
            {x.doc && <motion.div className="mhd-art" variants={ITEM} transition={tContentT}><DocArt id={x.id} live /></motion.div>}
            {!charted && num && <motion.div variants={ITEM} transition={tContentT}>{num}</motion.div>}
            {charted && <motion.div variants={ITEM} transition={tContentT}><Lenses m={x} num={num} onAsk={(o) => { onClose(); onAsk(o); }} /></motion.div>}
            {bar && kind === "board" && <motion.span className="mhm-bar mhd-bar" variants={ITEM} transition={tContentT}><i className="mhm-fill" style={{ width: `${Math.min(1, Math.max(0.02, bar.f || 0)) * 100}%`, background: bar.fill || NAVY }} />
              {[0.25, 0.5, 0.75].map((q) => <i key={q} className="mhm-q" style={{ left: `${q * 100}%` }} />)}{bar.mark != null && <i className="mhm-pace" style={{ left: `${bar.mark * 100}%` }} />}</motion.span>}
            {kind === "board" && (foot || end) && <motion.p className="mhd-foot" variants={ITEM} transition={tContentT}><span>{foot}</span><b>{end}</b></motion.p>}
            {parts && <dl className="mhd-parts">{parts.map(([l, v, tone]) => <motion.div key={l} variants={ITEM} transition={tContentT}><dt>{l}</dt>
              <dd className={tone ? `is-${tone}` : ""}>{tone === "dots" ? <i className="mhd-dots" aria-label={`${v[0]} of ${v[0] + v[1] + v[2]} drafted`}>{[...Array(v[0]).fill("d"), ...Array(v[1]).fill("n"), ...Array(v[2]).fill("o")].map((q, i) => <b key={i} className={`is-${q}`} />)}</i> : v}</dd></motion.div>)}</dl>}
            {list[1].length > 0 && <section className="nmc-tbl mhd-list">{list[0] && <motion.h5 variants={ITEM} transition={tContentT}>{list[0]}{(() => { const n = list[1].filter((it) => it.dec).length; return n ? ` · ${n} need${n === 1 ? "s" : ""} you` : ""; })()}</motion.h5>}
              {start && <motion.p className="mhd-start" variants={ITEM} transition={tContentT}><span>{start[0]}</span><b>{start[1]}</b></motion.p>}
              {list[1].map((it) => <motion.button type="button" key={it.k} variants={ITEM} transition={tContentT} onClick={(e) => { if (it.vw != null) { showView(channelView(it.vw), e.currentTarget); return; } onClose(); it.dec ? onDecision(it.dec) : onAsk(it.say ? { text: it.t, about: title, reply: it.say } : `${title} · ${it.t}`); }}>
                {it.who && <span className="mhd-face">{PHOTOS[it.who] ? <img src={PHOTOS[it.who]} alt="" /> : <i>{(it.who || "?")[0].toUpperCase()}</i>}</span>}
                <span><b>{it.t}</b>{/* "Needs you" is said once, in the heading: not under every row */}{!(it.dec && /^needs you$/i.test(it.s || "")) && it.s && <small className={it.dec ? "is-need" : ""}>{it.s}</small>}</span>{it.cnt && <em className="mhd-cnt">{it.cnt}</em>}{it.v && <em style={{ color: it.col && it.col !== C.navy ? it.col : NAVY }}>{it.v}</em>}</motion.button>)}
              {sum && <motion.p className="mhd-sum" variants={ITEM} transition={tContentT}><span>{sum[0]}</span><b>{sum[1]}</b></motion.p>}
            </section>}
          </motion.div>
        </div>
        <motion.div {...chrome}>
          <i className="nmc-full-top" aria-hidden="true" />
          <BackBtn className="ndp-back" label="Back" onClick={onClose} />
          <ViewActs title={kind === "board" ? x.name : title} />
          <AskFoot about={kind === "board" ? x.name : title} 
            onSend={(t) => { onClose(); onAsk({ text: t, about: kind === "board" ? x.name : title, reply: replyFor(t) }); }} />
        </motion.div>
      </div>
    </motion.div>);
}

// a goal (Figma Goal tile · phone 178:960): its label, where it is, the bar with the quarter marks and today's pace dot, the foot
// the board, as the desktop shows it: each thing as itself. A document is its cover (a deck's slide, the page, the video's
// frame); a chart is its number and its run to pace. Side by side, swipe along; tap to open it. What it needs from you sits under it
function BoardTile({ b, i, onOpen }) {
  const st = useGoalStore(), done = b.act && st.own[b.act[0]];
  const f = b.pct != null ? b.pct / 100 : null, N = 24;
  return (
    <motion.button type="button" className="mhm-btile" onClick={(e) => onOpen("board", b, e.currentTarget)}
      initial={{ opacity: 0, x: 12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.3, ease: EASE, delay: Math.min(i, 3) * 0.04 }}>
      <span className="mhm-bsurf">
        <span className="mhm-bart">{b.doc ? <DocArt id={b.id} />
          : <span className="mhm-bchart"><b className={f < 0.6 ? "is-low" : ""}>{b.value}</b>
              <span className="mhm-bticks">{Array.from({ length: N }, (_, k) => <i key={k} className={k < Math.round(f * N) ? "is-on" : ""} style={k < Math.round(f * N) ? { background: f < 0.6 ? C.alert : C.felix } : null} />)}<em /></span>
              <small>{b.pct}% of pace</small></span>}</span>
      </span>
      <span className="mhm-bmeta"><b>{b.name}</b><small>{b.lane}{done ? ` · ${b.act[2]}` : b.need ? ` · ${b.need}` : ""}</small></span>
    </motion.button>);
}
function Goal({ g, onOpen, i }) {
  const hzOn = useLayerOn();
  const f = Math.min(1, Math.max(0.02, g.f || 0));
  return (
    <motion.button type="button" className="mhm-goal" onClick={(e) => onOpen("goal", g, e.currentTarget)}
      initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-20px" }} transition={{ duration: 0.4, ease: EASE, delay: i * 0.04 }}>
      <span className="mhm-goal-s">
        <span className="mhm-goal-l">{g.label}</span>
        <b>{g.value}</b>
        <span className="mhm-bar"><i className="mhm-fill" style={{ width: `${f * 100}%`, background: g.barFill || NAVY }} />
          {[0.25, 0.5, 0.75].map((q) => <i key={q} className="mhm-q" style={{ left: `${q * 100}%` }} />)}
          {g.mark != null && <i className="mhm-pace" style={{ left: `${g.mark * 100}%` }} />}</span>
      </span>
      <span className="mhm-goal-f"><span>{g.foot}</span><em style={{ color: roleOf(g.pctColor || NAVY, hzOn) }}>{g.pct}</em></span>
    </motion.button>);
}

// the name and number to carry when a tile opens: a key number's, a goal's (a board tile opens with its own heading instead)
const SEL = { metric: [".mhm-key-s > span", ".mhm-key-s b"], goal: [".mhm-goal-l", ".mhm-goal-s > b"], board: [null, null] };
export const openFrom = (kind, x, el) => ({ kind, x, from: measure(el, ...SEL[kind]) });
// the four key numbers, as a grid of small tiles: name, number, and the one line against target (the design system draws this too)
// the quarter's goals, as tiles (the design system draws this too)
// (items: any other set of goals, as tiles of the same build: a team's, on its page)
export function MGoals({ onOpen, items }) { const gs = items || GOAL_IDS.map((id) => GOAL_TILES[id]); return <div className="mhm-goals">{gs.map((g, i) => <Goal key={g.id || g.label} g={g} onOpen={onOpen} i={i} />)}</div>; }
// (items: any other key numbers, desktop's tiles as they are, a team's lanes on its page: name, number, the line against target)
export function MKeys({ onOpen, items }) {
  const hzOn = useLayerOn();
  const ks = items ? items.map((m) => ({ id: m.id, l: m.label, v: m.value, foot: m.foot, pct: m.pct, col: m.pctColor || m.text, m })) : KEYS.map((k) => { const m = METRICS.find((x) => x.id === k.id); return { ...k, m, col: k.col ?? (m && (m.pctColor || m.text)) }; }); // the phone's tile says its standing in the desktop tile's colour (86% berry, 100% sea)
  return (
    <div className="mhm-keys">{ks.map((k, i) => (
      <motion.button type="button" key={k.id} className="mhm-key" onClick={(e) => onOpen("metric", k.m, e.currentTarget)} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.36, ease: EASE, delay: i * 0.04 }}>
        <span className="mhm-key-s"><span>{k.l}</span><b>{k.v}</b></span>
        <span className="mhm-key-f"><span>{k.foot}</span>{k.pct && <em style={k.col || hzOn ? { color: roleOf(k.col, hzOn) } : null}>{/^\$.* under$/.test(k.pct) ? "Under" /* half a phone wide: the ceiling itself, whole, says more than how far under it */ : k.pct}</em>}</span>
      </motion.button>))}</div>);
}

export function MHome({ onAsk, onDecision, onMenu, onBack, onNorth }) {
  useHierarchy(); // the Dashboard wears the hierarchy (Dec 17)
  const [dec, setDec] = useState(null); // a decision opened out of its card
  const [full, setFull] = useState(null), cardRef = useRef(null), [det, setDet] = useState(null);
  const openTile = (kind, x, el) => x && setDet(openFrom(kind, x, el));
  const arr = ANSWERS.arr.card, onPace = GOAL_IDS.filter((id) => !/Behind|Over/.test(GOAL_TILES[id].pct)).length;
  const open = () => setFull({ from: measure(cardRef.current, ".nmc-head h4") });
  return (
    <div className="mhm">
      <div className="mhm-s">
        <header className="mwk-head mdash-head"><h1>Dashboard</h1></header>
        <div className="nmc-card mhm-arr" ref={cardRef}>
          <div className="nmc-surf">
            <div className="nmc-head"><h4>ARR movement</h4><span className="nmc-hi"><button type="button" aria-label="Open full screen" onClick={open}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" /></svg></button></span></div>
            <ArrBars c={arr} onAsk={onAsk} />
          </div>
        </div>
        <section className="mhm-sec">
          <MKeys onOpen={openTile} />
        </section>
        <section className="mhm-sec">
          <header className="mhm-h"><h3>Your Q4 goals</h3><p>Day 28 of 92 · {onPace} of {GOAL_IDS.length} on pace</p></header>
          <MGoals onOpen={openTile} />
        </section>
        <section className="mhm-sec">
          <header className="mhm-h"><h3>Your board</h3></header>
          <div className="mhm-board">{DOC_BOARD.map((b, i) => <BoardTile key={b.id} b={b} i={i} onOpen={openTile} />)}</div>
        </section>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} onBack={onBack} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{det && <Detail key="det" d={det} onClose={() => setDet(null)} onAsk={onAsk} onDecision={(k) => setDec({ k, from: null })} />}</AnimatePresence>
      <AnimatePresence>{dec && <DecisionPage key="dec" k={dec.k} from={dec.from} onClose={() => setDec(null)} onAsk={(q) => { setDec(null); onAsk(q); }} />}</AnimatePresence>
      <AnimatePresence>{full && <Full key="full" k="arr" c={arr} from={full.from} onAsk={(q) => { setFull(null); onAsk(q); }} onClose={() => setFull(null)} />}</AnimatePresence>
    </div>);
}
