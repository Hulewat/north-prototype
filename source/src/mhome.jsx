// North Mobile · Home — from Seth's Home v2 frame (pcIzcCZq3M7d94DmGATwaL 258:1218, "charts re-cut for phone"), rebuilt in the
// current card build (grey shell, paper surface rounding over the footer). Same content and numbers as desktop Home:
// what needs you (the decisions stack), ARR movement, the four key numbers, your Q4 goals. The North button asks.
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calls, Full, ArrBars, DECISIONS, MenuBtn } from "./mchat.jsx";
import { ANSWERS } from "./chat.jsx";
import { GOAL_TILES, GOAL_IDS } from "./goals.jsx";
import { NorthLogo } from "./marks.jsx";
import { METRICS, DOC_BOARD } from "./App.jsx";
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
function NorthAsk({ onAsk }) {
  const [mode, setMode] = useState("btn"), [txt, setTxt] = useState(""), [heard, setHeard] = useState("");
  const hold = useRef(null), held = useRef(false), rec = useRef(null), demo = useRef(null), field = useRef(null), heardRef = useRef("");
  const LAYOUT = { type: "spring", visualDuration: 0.42, bounce: 0.12 };
  useEffect(() => { if (mode === "bar") setTimeout(() => field.current && field.current.focus(), 260); }, [mode]);
  const listen = () => { held.current = true; setMode("voice"); setHeard(""); heardRef.current = "";
    if (SR) try { const r = new SR(); r.interimResults = true; r.continuous = true; r.lang = "en-US";
      r.onresult = (e) => { const t = [...e.results].map((x) => x[0].transcript).join(" ").trim(); heardRef.current = t; setHeard(t); }; r.start(); rec.current = r; return; } catch (e) {}
    const w = DEMO_SAY.split(" "); let i = 0; demo.current = setInterval(() => { i++; const t = w.slice(0, i).join(" "); heardRef.current = t; setHeard(t); if (i >= w.length) clearInterval(demo.current); }, 260); };
  const stop = () => { clearInterval(demo.current); if (rec.current) { try { rec.current.stop(); } catch (e) {} rec.current = null; } };
  const down = () => { held.current = false; clearTimeout(hold.current); hold.current = setTimeout(listen, 380); };
  const up = () => { clearTimeout(hold.current);
    if (held.current) { stop(); const t = heardRef.current.trim(); setTimeout(() => { if (t) onAsk(t); else setMode("btn"); }, t ? 280 : 0); }
    else if (mode === "btn") setMode("bar"); };
  const send = () => { const t = txt.trim(); if (t) onAsk(t); };
  return (<>
    <AnimatePresence>{mode !== "btn" && <motion.i key="veil" className="mhm-veil" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { if (mode === "bar" && !txt.trim()) setMode("btn"); }} />}</AnimatePresence>
    {mode === "btn" ? (
      <motion.button type="button" layoutId="north-ask" className="mhm-north" aria-label="Ask North · hold to talk" style={{ borderRadius: 32 }} transition={LAYOUT}
        onPointerDown={down} onPointerUp={up} onPointerLeave={() => clearTimeout(hold.current)} onContextMenu={(e) => e.preventDefault()}>
        <motion.span layout="position"><NorthLogo size={30} /></motion.span></motion.button>
    ) : mode === "bar" ? (
      <motion.form layoutId="north-ask" className="mhm-askbar nmc-bar" style={{ borderRadius: 6 }} transition={LAYOUT} onSubmit={(e) => { e.preventDefault(); send(); }}>
        <motion.textarea ref={field} rows={1} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="Ask North anything…" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.16 } }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } if (e.key === "Escape") { setTxt(""); setMode("btn"); } }} />
        <motion.span className="nmc-bar-b" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.16 } }}>
          <button type="button" className="nmc-bar-add" aria-label="Add a file"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M7 1.5v11M1.5 7h11" /></svg></button>
          <button type={txt.trim() ? "submit" : "button"} className="nmc-bar-go" aria-label={txt.trim() ? "Send" : "Talk"} onPointerDown={() => !txt.trim() && down()} onPointerUp={() => !txt.trim() && up()}>
            {txt.trim() ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg>
              : <svg width="18" height="18" viewBox="0 0 18 18" fill="#fff"><rect x="2" y="7.5" width="1.6" height="3" rx=".8" /><rect x="5.2" y="5" width="1.6" height="8" rx=".8" /><rect x="8.4" y="3" width="1.6" height="12" rx=".8" /><rect x="11.6" y="5" width="1.6" height="8" rx=".8" /><rect x="14.8" y="7.5" width="1.6" height="3" rx=".8" /></svg>}</button>
        </motion.span>
      </motion.form>
    ) : (
      <motion.div layoutId="north-ask" className="mhm-askbar nmc-bar is-voice" style={{ borderRadius: 6 }} transition={LAYOUT} onPointerUp={up}>
        <motion.span className="mhm-heard" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.12 } }}>{heard || <em>Listening…</em>}</motion.span>
        <span className="mhm-wave" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ animationDelay: `${i * 0.11}s` }} />)}</span>
      </motion.div>
    )}
  </>);
}

// ------------------------------------------------------------------ opened in place: a key number, a goal, a board item
// Tapping one grows it out of its own tile to the full screen (the same move as a chart card), × top right, and folds back.
// What's inside is desktop's open view for it: what it is and who owns it, the number with its bar and pace, then its list
// (the biggest movers, what's moving the goal, or the file's parts). Rows that are decisions open that decision.
const gbox = (r) => r ? { top: r.t, left: r.l, width: r.w, height: r.h, borderRadius: 8 } : { top: 28, left: 0, width: "100%", height: "100%", opacity: 0 };
const ginner = (r) => r ? { top: -40, left: -r.l, opacity: 0 } : { top: 0, left: 0, opacity: 0 };
const rectOf = (el) => { const o = el && el.closest(".mx"); if (!o) return null; const r = el.getBoundingClientRect(), b = o.getBoundingClientRect(); return { t: r.top - b.top, l: r.left - b.left, w: r.width, h: r.height, W: b.width, H: b.height }; };
function Detail({ d, onClose, onAsk, onDecision }) {
  const r = d.rect, S = { type: "spring", visualDuration: 0.46, bounce: 0.04 };
  const x = d.x, kind = d.kind;
  const bar = kind === "goal" ? { f: x.f, mark: x.mark, fill: x.barFill || NAVY } : kind === "metric" ? { f: x.f, mark: x.mark, fill: x.fill } : x.pct != null ? { f: x.pct / 100, mark: null, fill: x.pct < 60 ? "#b1042f" : NAVY } : null;
  const title = kind === "board" ? x.title : x.label, sub = kind === "board" ? x.sub : x.desc, value = kind === "board" ? (x.value || x.right) : x.value;
  const foot = kind === "board" ? (x.foot || x.lane) : x.openFoot, end = kind === "board" ? (x.pct != null ? `${x.pct}%` : x.end || x.need) : x.openPct;
  const list = kind === "metric" ? [x.moversTitle, (x.movers || []).map(([n, w, v, col]) => ({ k: n, t: n, s: w, v, col }))]
    : kind === "goal" ? ["What’s moving it", (x.moves || []).map((m) => ({ k: m.k, who: m.who, t: m.t, s: m.kind === "decide" ? "Needs you" : (m.state || m.stake || "").replace(/ \(sample\)/, ""), dec: m.kind === "decide" && m.opts ? m.k : null }))]
    : ["", (x.parts || []).map(([a, b]) => ({ k: a, t: a, s: Array.isArray(b) ? b.join(" · ") : b }))];
  return (
    <motion.div className="nmc-full-box" initial={gbox(r)} animate={{ top: 0, left: 0, width: r ? r.W : "100%", height: r ? r.H : "100%", borderRadius: 0, opacity: 1 }} exit={{ ...gbox(r), transition: { type: "spring", visualDuration: 0.42, bounce: 0.02 } }} transition={S}>
      <motion.div className="nmc-full" style={{ width: r ? r.W : "100%", height: r ? r.H : "100%" }} initial={ginner(r)} animate={{ top: 0, left: 0, opacity: 1, transition: { ...S, opacity: { duration: 0.2 } } }} exit={{ ...ginner(r), transition: { ...S, opacity: { duration: 0.16 } } }}>
        <div className="nmc-full-s">
          <h3>{title}</h3>{sub && <p className="nmc-full-sub">{sub}{x.owner ? ` Owner: ${x.owner}.` : ""}</p>}
          {value && <div className="nmc-big is-full mhd-big"><b>{value}</b></div>}
          {bar && <span className="mhm-bar mhd-bar"><i className="mhm-fill" style={{ width: `${Math.min(1, Math.max(0.02, bar.f || 0)) * 100}%`, background: bar.fill || NAVY }} />
            {[0.25, 0.5, 0.75].map((q) => <i key={q} className="mhm-q" style={{ left: `${q * 100}%` }} />)}{bar.mark != null && <i className="mhm-pace" style={{ left: `${bar.mark * 100}%` }} />}</span>}
          {(foot || end) && <p className="mhd-foot"><span>{foot}</span><b>{end}</b></p>}
          {list[1].length > 0 && <section className="nmc-tbl mhd-list">{list[0] && <h5>{list[0]}</h5>}
            {list[1].map((it) => <button type="button" key={it.k} onClick={() => { onClose(); it.dec ? onDecision(it.dec) : onAsk(`${title} · ${it.t}`); }}>
              {it.who && <span className="mhd-face">{PHOTOS[it.who] ? <img src={PHOTOS[it.who]} alt="" /> : <i>{(it.who || "?")[0].toUpperCase()}</i>}</span>}
              <span><b>{it.t}</b><small className={it.dec ? "is-need" : ""}>{it.s}</small></span>{it.v && <em style={{ color: it.col && it.col !== "#093555" ? it.col : NAVY }}>{it.v}</em>}</button>)}
          </section>}
        </div>
        <i className="nmc-full-top" aria-hidden="true" />
        <button type="button" className="nmc-x" aria-label="Close" onClick={onClose}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg></button>
        <div className="nmc-full-foot"><div className="nmc-pin"><button type="button" className="nmc-btn" onClick={() => { onClose(); onAsk(`Tell me about ${title}`); }}>Ask about it</button><span /></div></div>
      </motion.div>
    </motion.div>);
}

// a goal (Figma Goal tile · phone 178:960): its label, where it is, the bar with the quarter marks and today's pace dot, the foot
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
    setFull({ rect: { t: r.top - b.top, l: r.left - b.left, w: r.width, h: r.height, W: b.width, H: b.height } }); };
  const n = DECISIONS().length;
  return (
    <div className="mhm">
      <div className="mhm-s">
        <section className="mhm-sec">
          <header className="mhm-h"><h3>{n} things need you</h3></header>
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
          <div className="mhm-board">{DOC_BOARD.map((b, i) => (
            <motion.button type="button" key={b.id} className="mhm-brow" onClick={(e) => openTile("board", b, e.currentTarget)} initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.32, ease: EASE, delay: Math.min(i, 6) * 0.03 }}>
              <span><b>{b.name}</b><small>{b.lane}</small></span>
              <span className="r"><b>{b.value || b.right}</b>{b.pct != null ? <small className={b.pct < 60 ? "is-low" : ""}>{b.pct}%</small> : b.need ? <small>{b.need}</small> : null}</span>
            </motion.button>))}</div>
        </section>
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{det && <Detail key="det" d={det} onClose={() => setDet(null)} onAsk={onAsk} onDecision={onDecision} />}</AnimatePresence>
      <AnimatePresence>{full && <Full key="full" k="arr" c={arr} rect={full.rect} onAsk={(q) => { setFull(null); onAsk(q); }} onClose={() => setFull(null)} />}</AnimatePresence>
    </div>);
}
