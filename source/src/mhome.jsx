// North Mobile · Home — from Seth's Home v2 frame (pcIzcCZq3M7d94DmGATwaL 258:1218, "charts re-cut for phone"), rebuilt in the
// current card build (grey shell, paper surface rounding over the footer). Same content and numbers as desktop Home:
// what needs you (the decisions stack), ARR movement, the four key numbers, your Q4 goals. The North button asks.
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calls, Full, ArrBars, DECISIONS, MenuBtn, AskFoot, ViewActs, usePlay } from "./mchat.jsx";
import { DocArt } from "./covers.jsx";
import { T } from "./mtune.js";
import { setOwn, useGoalStore } from "./goals.jsx";
import { ANSWERS } from "./chat.jsx";
import { GOAL_TILES, GOAL_IDS } from "./goals.jsx";
import { NorthLogo } from "./marks.jsx";
import { METRICS, DOC_BOARD, LensChart, LensKey } from "./App.jsx";
import { GeoCtx, geo } from "./open-charts.jsx";
import { MotionCtx } from "./visuals.jsx";
import { bezier } from "./lib.js";
import { PHOTOS } from "./photos.js";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1];
// desktop Home's key metrics (App.jsx METRICS), word for word
const KEYS = [
  { id: "felix", l: "Felix ARR", v: "$12.99M", foot: "pace $12.99M of $13.06M", pct: "100%", q: "How is Felix ARR doing?" },
  { id: "total", l: "Total ARR", v: "$35.75M", foot: "of $40.03M plan", pct: "89%", q: "Where does ARR land this year?" },
  { id: "nrr", l: "NRR", v: "99.9%", foot: "target 100.0%", pct: "100%", q: "Why did NRR dip for small accounts?" },
  { id: "netnew", l: "Net new ARR", v: "$1.60M", foot: "pace $1.78M of $1.87M", pct: "86%", q: "Can we still get to $40M?" },
];
const GOAL_Q = { "goal-arr": "Can we still get to $40M?", "goal-felix": "How is Portal going?", "goal-exp": "How is the expansion win rate?", "goal-ttv": "Why is time to value over 15 days?" };

// ------------------------------------------------------------------ the North button (Figma 237:1137 · 179:1014 long press to talk)
// Tap: the circle opens into the Reply bar right where it is, and you type. Hold: it opens listening, you talk, let go to send.
// One shape the whole time (layoutId), so the circle becomes the bar rather than being swapped for it.
const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
const DEMO_SAY = "Why is Outbound behind?"; // with no microphone (the prototype in a desktop browser) it hears this, word by word
// what the empty bar offers, in turn: the open question first, then the things North can do for you right now
const HINTS = ["Ask North anything…", "Why is Outbound behind pace?", "What needs me today?", "Simulate a path to $40M"];
function NorthAsk({ onAsk }) {
  // mode: what the bar is (btn = closed, bar = typing, voice = listening); open: whether it's revealed. The bar never scales:
  // it sits where the Reply bar sits and is uncovered from the button's own circle outwards (a clip), so nothing stretches.
  const [mode, setMode] = useState("btn"), [open, setOpen] = useState(false), [txt, setTxt] = useState(""), [heard, setHeard] = useState("");
  const hold = useRef(null), held = useRef(false), rec = useRef(null), demo = useRef(null), field = useRef(null), heardRef = useRef("");
  const show = (m) => { setMode(m); requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true))); if (m === "bar") setTimeout(() => field.current && field.current.focus({ preventScroll: true }), 300); };
  const close = () => { setOpen(false); setTimeout(() => { setMode("btn"); setTxt(""); setHeard(""); setHi(0); }, 380); };
  const listen = () => { held.current = true; show("voice"); setHeard(""); heardRef.current = "";
    // the demo: what it "hears" when there's no microphone, or the microphone gives nothing back in time
    const runDemo = () => { if (demo.current || heardRef.current) return; const w = DEMO_SAY.split(" "); let i = 0;
      demo.current = setInterval(() => { i++; const t = w.slice(0, i).join(" "); heardRef.current = t; setHeard(t); if (i >= w.length) { clearInterval(demo.current); } }, 200); };
    if (SR) try { const r = new SR(); r.interimResults = true; r.continuous = true; r.lang = "en-US";
      r.onresult = (e) => { clearInterval(demo.current); demo.current = null; const t = [...e.results].map((x) => x[0].transcript).join(" ").trim(); heardRef.current = t; setHeard(t); };
      r.onerror = runDemo; r.start(); rec.current = r; } catch (e) {}
    setTimeout(runDemo, SR ? 700 : 0); };
  const stop = () => { clearInterval(demo.current); demo.current = null; if (rec.current) { try { rec.current.stop(); } catch (e) {} rec.current = null; } };
  const [press, setPress] = useState(false), [hi, setHi] = useState(0);
  const down = () => { held.current = false; setPress(true); clearTimeout(hold.current); hold.current = setTimeout(listen, 320); };
  const up = () => { clearTimeout(hold.current); setPress(false);
    if (held.current) { held.current = false; stop(); const t = heardRef.current.trim(); if (t) onAsk(t); else close(); }
    else if (mode === "btn") show("bar"); };
  // ▶ from the dials panel: play the tap, or a hold that listens a moment and lets go without sending
  useEffect(() => { const f = (e) => { if (e.detail === "bar" && mode === "btn") show("bar");
      if (e.detail === "voice" && mode === "btn") { listen(); held.current = false; setTimeout(() => { stop(); close(); }, 2600); } };
    addEventListener("north-m:run", f); return () => removeEventListener("north-m:run", f); }, [mode]);
  useEffect(() => { if (!open || mode !== "bar" || txt) return; const id = setInterval(() => setHi((h) => h + 1), 2600); return () => clearInterval(id); }, [open, mode, txt]);
  const send = () => { const t = txt.trim(); if (t) onAsk(t); };
  const go = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg>;
  const bars = <svg width="18" height="18" viewBox="0 0 18 18" fill="#fff"><rect x="2" y="7.5" width="1.6" height="3" rx=".8" /><rect x="5.2" y="5" width="1.6" height="8" rx=".8" /><rect x="8.4" y="3" width="1.6" height="12" rx=".8" /><rect x="11.6" y="5" width="1.6" height="8" rx=".8" /><rect x="14.8" y="7.5" width="1.6" height="3" rx=".8" /></svg>;
  return (<>
    {mode !== "btn" && <i className={`mhm-veil${open ? " is-on" : ""}`} onClick={() => { if (mode === "bar" && !txt.trim()) close(); }} />}
    <button type="button" className={`mhm-north${mode !== "btn" ? " is-away" : press ? " is-press" : ""}`} aria-label="Ask North · hold to talk"
      onPointerDown={down} onPointerUp={up} onPointerLeave={() => { clearTimeout(hold.current); setPress(false); }} onContextMenu={(e) => e.preventDefault()}><NorthLogo size={30} /></button>
    {mode === "bar" && (
      <form className={`mhm-askbar nmc-bar${open ? " is-open" : ""}`} onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea ref={field} rows={1} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Ask North anything…" aria-label="Ask North anything"
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } if (e.key === "Escape") close(); }} />
        {!txt && <span className="mhm-hint" aria-hidden="true"><AnimatePresence initial={false}>
          <motion.span key={hi} initial={{ y: 22, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -22, opacity: 0 }} transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}>{HINTS[hi % HINTS.length]}</motion.span></AnimatePresence></span>}
        <span className="nmc-bar-b">
          <button type="button" className="nmc-bar-add" aria-label="Add a file"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M7 1.5v11M1.5 7h11" /></svg></button>
          <button type={txt.trim() ? "submit" : "button"} className="nmc-bar-go" aria-label={txt.trim() ? "Send" : "Talk"}>{txt.trim() ? go : bars}</button>
        </span>
      </form>)}
    {mode === "voice" && (
      <div className={`mhm-askbar nmc-bar is-voice${open ? " is-open" : ""}`} onPointerUp={up}>
        <span className="mhm-heard">{heard ? heard.split(" ").map((w, i) => <span key={i} className="mhm-w">{w}&nbsp;</span>) : <em>Listening…</em>}</span>
        <span className="mhm-wave" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ "--i": i }} />)}</span>
      </div>)}
  </>);
}

// ------------------------------------------------------------------ opened in place: a key number, a goal, a board item
// Tapping one grows it out of its own tile to the full screen (the same move as a chart card), × top right, and folds back.
// What's inside is desktop's open view for it: what it is and who owns it, the number with its bar and pace, then its list
// (the biggest movers, what's moving the goal, or the file's parts). Rows that are decisions open that decision.
const gbox = (r) => r ? { top: r.t, left: r.l, width: r.w, height: r.h, borderRadius: 8 } : { top: 28, left: 0, width: "100%", height: "100%", opacity: 0 };
const ginner = (r) => r ? { top: -40, left: -r.l, opacity: 0 } : { top: 0, left: 0, opacity: 0 };
const rectOf = (el) => { const o = el && el.closest(".mx"); if (!o) return null; const r = el.getBoundingClientRect(), b = o.getBoundingClientRect(); return { t: r.top - b.top, l: r.left - b.left, w: r.width, h: r.height, W: b.width, H: b.height }; };
// desktop's own open-tile chart (LensChart: monthly, pace, by segment, what moved it), drawn at the phone's width. Its tooltips
// and build-in read the same motion settings desktop's do
const MCTX = { E: bezier([0.16, 1, 0.3, 1]), spread: 0.55, D: { tip: { type: "spring", visualDuration: 0.35, bounce: 0.1 }, tipFollow: { type: "spring", visualDuration: 0.22, bounce: 0 } } };
function TileChart({ m, lens }) { const p = usePlay(); return <MotionCtx.Provider value={MCTX}><GeoCtx.Provider value={geo(353, 210)}><LensChart m={m} lens={lens} p={p} /></GeoCtx.Provider></MotionCtx.Provider>; }
function Lenses({ m, onAsk }) {
  const opts = m.lenses || [["monthly", "Monthly"]], [lens, setLens] = useState(opts[0][0]);
  return (<div className="mhd-lens">
    {opts.length > 1 && <div className="mhd-seg" role="tablist">{opts.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={k === lens} className={k === lens ? "is-on" : ""} onClick={() => setLens(k)}>
      {k === lens && <motion.i layoutId={`seg-${m.id}`} className="mhd-seg-on" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.1 }} />}<span>{l}</span></button>)}</div>}
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div key={lens} className="mhd-chart" onClick={(e) => { const t = e.currentTarget.querySelector(".tip"); if (!t || !onAsk) return;
          const q = (sel) => [...t.querySelectorAll(sel)].map((x) => x.textContent.trim()), eb = q(".tip-e")[0] || "", ti = q(".tip-t")[0] || "";
          const rows = [...t.querySelectorAll(".tip-r")].map((r) => { const k = (r.querySelector("span")?.textContent || "").replace(/^To /, "to ").replace(/^Vs /, "vs "), v = r.querySelector("b")?.textContent || ""; return v ? `${v} ${k}` : k; }).filter(Boolean);
          onAsk({ text: `What’s behind ${eb || "this"}${ti ? `, ${ti}` : ""}?`, about: m.label, reply: `${m.label} in ${eb} was ${ti}${rows.length ? `: ${rows.join(", ")}` : ""}.` }); }} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6, filter: "blur(3px)" }} transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}>
        <TileChart m={m} lens={lens} /><LensKey m={m} lens={lens} /></motion.div>
    </AnimatePresence></div>);
}
function Detail({ d, onClose, onAsk, onDecision }) {
  const r = d.rect, S = { type: "spring", visualDuration: T.grow, bounce: T.bounce };
  const x = d.x, kind = d.kind;
  let bar = kind === "goal" ? { f: x.f, mark: x.mark, fill: x.barFill || NAVY } : kind === "metric" ? { f: x.f, mark: x.mark, fill: x.fill } : x.pct != null ? { f: x.pct / 100, mark: null, fill: x.pct < 60 ? "#b1042f" : NAVY } : null;
  const title = kind === "board" ? x.title : x.label, sub = kind === "board" ? x.sub : x.desc, value = kind === "board" ? (x.value || x.right) : x.value;
  const foot = kind === "board" ? (x.foot || x.lane) : x.openFoot, end = kind === "board" ? (x.pct != null ? `${x.pct}%` : x.end || x.need) : x.openPct;
  if (x.doc) bar = null;
  const list = kind === "metric" ? [x.moversTitle, (x.movers || []).map(([n, w, v, col]) => ({ k: n, t: n, s: w, v, col }))]
    : kind === "goal" ? ["What’s moving it", (x.moves || []).map((m) => ({ k: m.k, who: m.who, t: m.t, s: m.kind === "decide" ? "Needs you" : (m.state || m.stake || "").replace(/ \(sample\)/, ""), dec: m.kind === "decide" && m.opts ? m.k : null }))]
    : ["", []];
  const parts = kind === "board" && x.parts ? x.parts : null;
  const replyFor = (q) => {
    const rows = parts ? parts.map(([l, v]) => [l, Array.isArray(v) ? `${v[0]} of ${v[0] + v[1] + v[2]} drafted` : v]) : list[1].map((it) => [it.t, it.s]);
    const words = q.toLowerCase().match(/[a-z]{4,}/g) || [], hit = rows.filter(([l, v]) => words.some((w) => `${l} ${v}`.toLowerCase().includes(w)));
    const use = (hit.length ? hit : rows).slice(0, 2).map(([l, v]) => (parts ? `${l}: ${v}.` : `${l} (${v.charAt(0).toLowerCase() + v.slice(1)}).`)).join(" ");
    const lead = kind === "board" ? `${x.title}. ${x.sub || ""}` : `${title} is at ${value}${end ? `, ${end}` : ""}.`;
    return `${lead.trim()} ${use}`.trim(); };
  return (
    <motion.div className="nmc-full-box" initial={gbox(r)} animate={{ top: 0, left: 0, width: r ? r.W : "100%", height: r ? r.H : "100%", borderRadius: 0, opacity: 1 }} exit={{ ...gbox(r), transition: { type: "spring", visualDuration: 0.42, bounce: 0.02 } }} transition={S}>
      <motion.div className="nmc-full" style={{ width: r ? r.W : "100%", height: r ? r.H : "100%" }} initial={ginner(r)} animate={{ top: 0, left: 0, opacity: 1, transition: { ...S, opacity: { duration: 0.2 } } }} exit={{ ...ginner(r), transition: { ...S, opacity: { duration: 0.16 } } }}>
        <div className="nmc-full-s">
          <h3>{title}</h3>{sub && <p className="nmc-full-sub">{sub}{x.owner ? ` Owner: ${x.owner}.` : ""}</p>}
          {x.doc ? <div className="mhd-art"><DocArt id={x.id} live /></div>
            : value && <div className="nmc-big is-full mhd-big"><b>{value}</b></div>}
          {(kind === "metric" || (kind === "goal" && x.series)) && <Lenses m={x} onAsk={(o) => { onClose(); onAsk(o); }} />}
          {bar && kind === "board" && <span className="mhm-bar mhd-bar"><i className="mhm-fill" style={{ width: `${Math.min(1, Math.max(0.02, bar.f || 0)) * 100}%`, background: bar.fill || NAVY }} />
            {[0.25, 0.5, 0.75].map((q) => <i key={q} className="mhm-q" style={{ left: `${q * 100}%` }} />)}{bar.mark != null && <i className="mhm-pace" style={{ left: `${bar.mark * 100}%` }} />}</span>}
          {(foot || end) && <p className="mhd-foot"><span>{foot}</span><b>{end}</b></p>}
          {parts && <dl className="mhd-parts">{parts.map(([l, v, tone]) => <div key={l}><dt>{l}</dt>
            <dd className={tone ? `is-${tone}` : ""}>{tone === "dots" ? <i className="mhd-dots" aria-label={`${v[0]} of ${v[0] + v[1] + v[2]} drafted`}>{[...Array(v[0]).fill("d"), ...Array(v[1]).fill("n"), ...Array(v[2]).fill("o")].map((q, i) => <b key={i} className={`is-${q}`} />)}</i> : v}</dd></div>)}</dl>}
          {list[1].length > 0 && <section className="nmc-tbl mhd-list">{list[0] && <h5>{list[0]}</h5>}
            {list[1].map((it) => <button type="button" key={it.k} onClick={() => { onClose(); it.dec ? onDecision(it.dec) : onAsk(`${title} · ${it.t}`); }}>
              {it.who && <span className="mhd-face">{PHOTOS[it.who] ? <img src={PHOTOS[it.who]} alt="" /> : <i>{(it.who || "?")[0].toUpperCase()}</i>}</span>}
              <span><b>{it.t}</b><small className={it.dec ? "is-need" : ""}>{it.s}</small></span>{it.v && <em style={{ color: it.col && it.col !== "#093555" ? it.col : NAVY }}>{it.v}</em>}</button>)}
          </section>}
        </div>
        <i className="nmc-full-top" aria-hidden="true" />
        <button type="button" className="nmc-x" aria-label="Close" onClick={onClose}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg></button>
        <ViewActs />
        <AskFoot about={kind === "board" ? x.name : title} act={x.act ? { l: x.act[1], done: x.act[2] } : null} onAct={(on) => setOwn(x.act[0], on ? x.act[2] : undefined)}
          onSend={(t) => { onClose(); onAsk({ text: t, about: kind === "board" ? x.name : title, reply: replyFor(t) }); }} />
      </motion.div>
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
              <span className="mhm-bticks">{Array.from({ length: N }, (_, k) => <i key={k} className={k < Math.round(f * N) ? "is-on" : ""} style={k < Math.round(f * N) ? { background: f < 0.6 ? "#b1042f" : "#7a5cd0" } : null} />)}<em /></span>
              <small>{b.pct}% of pace</small></span>}</span>
      </span>
      <span className="mhm-bmeta"><b>{b.name}</b><small>{b.lane}{done ? <em className="is-ok"> · {b.act[2]}</em> : b.need ? <em> · {b.need}</em> : null}</small></span>
    </motion.button>);
}
function Goal({ g, onOpen, i }) {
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
      <span className="mhm-goal-f"><span>{g.foot}</span><em style={{ color: g.pctColor || NAVY }}>{g.pct}</em></span>
    </motion.button>);
}

export function MHome({ onAsk, onDecision, onMenu, onNorth }) {
  const [full, setFull] = useState(null), cardRef = useRef(null), [det, setDet] = useState(null);
  const openTile = (kind, x, el) => x && setDet({ kind, x, rect: rectOf(el) });
  const arr = ANSWERS.arr.card, onPace = GOAL_IDS.filter((id) => !/Behind|Over/.test(GOAL_TILES[id].pct)).length;
  const open = () => { const el = cardRef.current, o = el && el.closest(".mx"); if (!el || !o) return setFull({}); const r = el.getBoundingClientRect(), b = o.getBoundingClientRect();
  useEffect(() => { const f = (e) => { if (e.detail === "arr") open(); }; addEventListener("north-m:run", f); return () => removeEventListener("north-m:run", f); }, []);
    setFull({ rect: { t: r.top - b.top, l: r.left - b.left, w: r.width, h: r.height, W: b.width, H: b.height } }); };
  return (
    <div className="mhm">
      <div className="mhm-s">
        <section className="mhm-sec">
          <Calls onOpen={(m) => onDecision(m.k)} />
        </section>
        <div className="nmc-card mhm-arr" ref={cardRef}>
          <div className="nmc-surf">
            <div className="nmc-head"><h4>ARR movement</h4><span className="nmc-hi"><button type="button" aria-label="Open full screen" onClick={open}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" /></svg></button></span></div>
            <ArrBars c={arr} onAsk={onAsk} />
          </div>
        </div>
        <section className="mhm-sec">
          <div className="mhm-keys">{KEYS.map((k, i) => (
            <motion.button type="button" key={k.id} className="mhm-key" onClick={(e) => openTile("metric", METRICS.find((x) => x.id === k.id), e.currentTarget)} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.36, ease: EASE, delay: i * 0.04 }}>
              <span className="mhm-key-s"><span>{k.l}</span><b>{k.v}</b></span>
              <span className="mhm-key-f"><span>{k.foot}</span><em>{k.pct}</em></span>
            </motion.button>))}</div>
        </section>
        <section className="mhm-sec">
          <header className="mhm-h"><h3>Your Q4 goals</h3><p>Day 28 of 92 · {onPace} of {GOAL_IDS.length} on pace</p></header>
          <div className="mhm-goals">{GOAL_IDS.map((id, i) => <Goal key={id} g={GOAL_TILES[id]} onOpen={openTile} i={i} />)}</div>
        </section>
        <section className="mhm-sec">
          <header className="mhm-h"><h3>Your board</h3></header>
          <div className="mhm-board">{DOC_BOARD.map((b, i) => <BoardTile key={b.id} b={b} i={i} onOpen={openTile} />)}</div>
        </section>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{det && <Detail key="det" d={det} onClose={() => setDet(null)} onAsk={onAsk} onDecision={onDecision} />}</AnimatePresence>
      <AnimatePresence>{full && <Full key="full" k="arr" c={arr} rect={full.rect} onAsk={(q) => { setFull(null); onAsk(q); }} onClose={() => setFull(null)} />}</AnimatePresence>
    </div>);
}
