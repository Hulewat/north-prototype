// North Mobile · chat — built from the Figma phone frames (pcIzcCZq3M7d94DmGATwaL, Page 2), not the desktop squeezed.
// Home is the chat: "What should we work on?" over the glow and dot field, the stack of things worth asking about, the Reply bar.
// Asking turns the screen into the thread: paper ground under a white fade, your bubble, North's answer, then the chart card.
// The card is the phone's own build of the desktop chart: a grey shell (#ededed, 8px corners) holding the paper surface
// (7px corners) inset 1px, so the surface's rounded bottom sits over the footer; the footer has the stacked inner shadows.
// Every chart answers your thumb: press and drag to read any day or tick, let go on it and "Ask ›" hands that reading to North.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ANSWERS, answerFor, tickColor } from "./chat.jsx";
import { DotSphere, LetterLight } from "./goals.jsx";
import { AGENTS, Orb } from "./agents.jsx";
import { NorthLogo } from "./marks.jsx";

const NAVY = "#093555", CORAL = "#ff725c", EASE = [0.22, 1, 0.36, 1];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// charts build in the way the desktop cards do: one clock per chart, each mark starting a little after the one before it
function usePlay(ms = 1100, delay = 260) {
  const [p, setP] = useState(0);
  useEffect(() => { let raf, t0; const f = (t) => { if (t0 == null) t0 = t; const v = clamp((t - t0 - delay) / ms); setP(v); if (v < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf); }, []);
  return p;
}
const st = (p, i, n, spread = 0.6) => { const t = clamp((p - (i / n) * spread) / (1 - spread)); return 1 - Math.pow(1 - t, 3); };

// ------------------------------------------------------------------ what each scripted answer gets on a phone (Figma frames 5, 6, 7)
// the footer's one action and who has a take on it; anything without a phone card yet answers in words
const PHONE = {
  outbound: { act: "Add to Monday’s agenda", take: ["riley", "Riley has a take on what moving an SDR costs."] },
  year: { act: "Run the scenario", take: ["calvin", "Calvin has a take on the churn risk in it."] },
  lanes: { act: "Add to Monday sync", take: ["riley", "Riley has a take on what the gap costs."] },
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
const Ico = ({ k, c = "#545454" }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke={c} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={P[k]} />{k === "watch" && <><circle cx="4.6" cy="10.6" r="2.6" /><circle cx="11.4" cy="10.6" r="2.6" /></>}
  </svg>);
const Star = () => <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true"><path d="M8 1.8 9.9 5.7l4.2.6-3.05 2.95.72 4.2L8 11.45 4.23 13.45l.72-4.2L1.9 6.3l4.2-.6Z" /></svg>;
const Expand = () => <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" /></svg>;
const MenuIco = () => <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M4.5 6.5h13M4.5 11h13M4.5 15.5h13" /></svg>;
const Bars = ({ c = "#fff" }) => <svg width="18" height="18" viewBox="0 0 18 18" fill={c} aria-hidden="true"><rect x="2" y="7.5" width="1.6" height="3" rx=".8" /><rect x="5.2" y="5" width="1.6" height="8" rx=".8" /><rect x="8.4" y="3" width="1.6" height="12" rx=".8" /><rect x="11.6" y="5" width="1.6" height="8" rx=".8" /><rect x="14.8" y="7.5" width="1.6" height="3" rx=".8" /></svg>;

// ------------------------------------------------------------------ shared chrome
export const MenuBtn = ({ onClick, label = "Menu" }) => <button type="button" className="nmc-menu" aria-label={label} onClick={onClick}><MenuIco /></button>;

// the Reply bar (Figma 38:217): white, 6px corners, a hairline; + on the right, the navy voice button that becomes Send.
// Like desktop, the field grows as you write: line by line, upward (the bar is pinned to the bottom), to six lines, then it scrolls.
// The + and the voice/Send button stay on the bottom line, next to where you're typing.
const BAR_MAX = 132; // six lines of text; the bar tops out at 162
function ReplyBar({ value, setValue, onSend, placeholder }) {
  const has = value.trim().length > 0, ref = useRef(null);
  useLayoutEffect(() => { const el = ref.current; if (!el) return; el.style.height = "22px"; const h = el.scrollHeight - 30; /* scrollHeight counts the 15px padding top and bottom */ el.style.height = `${Math.min(h, BAR_MAX)}px`; el.style.overflowY = h > BAR_MAX ? "auto" : "hidden"; }, [value]);
  const send = () => { if (has) onSend(value.trim()); };
  return (
    <form className="nmc-bar" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <textarea ref={ref} rows={1} value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }} />
      <span className="nmc-bar-b">
        <button type="button" className="nmc-bar-add" aria-label="Add a file"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M7 1.5v11M1.5 7h11" /></svg></button>
        <button type={has ? "submit" : "button"} className="nmc-bar-go" aria-label={has ? "Send" : "Talk"}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={has ? "s" : "v"} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.16 }}>
              {has ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12V2M2.5 6.5 7 2l4.5 4.5" /></svg> : <Bars />}
            </motion.span>
          </AnimatePresence>
        </button>
      </span>
    </form>);
}

// an agent's face: the same face the desktop chat and the Figma frames use (Face/Riley, Face/Orin)
const AgentFace = ({ ag, size = 20 }) => <span className="nmc-face" style={{ width: size, height: size }}><Orb id={ag} size={size} /></span>;

// ------------------------------------------------------------------ the card: shell, surface, footer
function Card({ k, c, onAsk, onAct, onExpand }) {
  return (
    <div className="nmc-card">
      <div className="nmc-surf">
        <div className="nmc-head"><h4>{c.title}</h4><span className="nmc-hi"><button type="button" aria-label="Pin to Home"><Star /></button><button type="button" aria-label="Open full screen" onClick={() => onExpand && onExpand()}><Expand /></button></span></div>
        <p className="nmc-sub">{c.sub}</p>
        <Plot c={c} onAsk={onAsk} />
      </div>
      <Foot k={k} onAct={onAct} />
    </div>);
}

// the footer: the one action, then export / share / Google Chat / watch. The same footer pins to the bottom of the full view.
function Foot({ k, onAct, className = "nmc-foot" }) {
  const ph = PHONE[k] || {};
  const [done, setDone] = useState(false);
  return (
      <div className={className}>
        <AnimatePresence mode="popLayout" initial={false}>
          {done ? <motion.span key="d" className="nmc-done" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: EASE }}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 6.5 4.5 9.5 10.5 2.5" /></svg>{ph.act}</motion.span>
            : <motion.button key="b" type="button" className="nmc-btn" whileTap={{ scale: 0.97 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} onClick={() => { setDone(true); onAct && onAct(ph.act); }}>{ph.act}</motion.button>}
        </AnimatePresence>
        <span className="nmc-acts">{["export", "share", "gchat", "watch"].map((a) => <button key={a} type="button" aria-label={{ export: "Export", share: "Share", gchat: "Google Chat", watch: "Watch" }[a]}><Ico k={a} /></button>)}</span>
      </div>);
}

const Plot = ({ c, onAsk, full }) => c.kind === "trend" ? <Trend c={c} onAsk={onAsk} full={full} /> : c.kind === "ticks" ? <Ticks c={c} onAsk={onAsk} full={full} /> : <Ring c={c} onAsk={onAsk} />;

// the number and its callout, unboxed, on the number's baseline (Figma 293:1568)
const Big = ({ c, full }) => (
  <div className={`nmc-big${full ? " is-full" : ""}`}><b>{c.big}</b>{c.chip && <span className={`nmc-call is-${c.chip[0]}`}>{c.chip[0] === "up" ? "↗" : "↘"} {c.chip[1]}</span>}</div>);

// a flag that reads what your thumb is on; let go and it offers to ask about it
function Flag({ x, W, text, ask, tone, onAsk }) {
  const ref = useRef(null), [w, setW] = useState(0);
  useEffect(() => { if (ref.current) setW(ref.current.offsetWidth); }, [text, ask]);
  const left = clamp(x - w / 2, 0, Math.max(0, W - w));
  return (
    <motion.button type="button" ref={ref} className={`nmc-flag is-${tone}`} initial={false} animate={{ x: left }} transition={{ type: "spring", stiffness: 520, damping: 44 }}
      onPointerDown={(e) => e.stopPropagation()} onClick={(e) => { e.stopPropagation(); if (ask) onAsk(); }} tabIndex={ask ? 0 : -1}>
      {text}{ask && <em>Ask ›</em>}
    </motion.button>);
}

// press, drag, let go: one hook for every chart. i is what's under the thumb while it's down; held is what you let go on.
function useScrub(count, toIndex) {
  const [i, setI] = useState(null), [held, setHeld] = useState(null), down = useRef(false);
  const at = (e) => toIndex(e, e.currentTarget.getBoundingClientRect());
  return {
    i, held, reading: i ?? held, clear: () => { setI(null); setHeld(null); },
    bind: {
      onPointerDown: (e) => { down.current = true; e.currentTarget.setPointerCapture(e.pointerId); const v = at(e); setI(v); setHeld(null); },
      onPointerMove: (e) => { if (down.current) setI(at(e)); },
      onPointerUp: (e) => { if (!down.current) return; down.current = false; const v = at(e); setI(null); setHeld(v); },
      onPointerCancel: () => { down.current = false; setI(null); },
    },
  };
}

// trend · daily booked: 45 bars, 3 wide on a 7 pitch, lavender → purple → ink (Figma 283:1613); the event bar is coral
function Trend({ c, onAsk, full }) {
  const N = 45, W = full ? 353 : 317, H = full ? 132 : 120, FLAG = 22, bw = 3, pitch = (W - bw) / (N - 1);
  const vals = useMemo(() => Array.from({ length: N }, (_, i) => {
    const t = (i / (N - 1)) * (c.series.length - 1), a = Math.floor(t), b = Math.min(c.series.length - 1, a + 1), k = t - a, u = (i / (N - 1)) * 96;
    return c.series[a] + (c.series[b] - c.series[a]) * k + Math.sin(u * 1.7) * 1.2 + Math.sin(u * 0.53) * 1.6;
  }), [c]);
  const gid = useMemo(() => "nmc-tg-" + Math.random().toString(36).slice(2, 7), []);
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
          <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2a86" /><stop offset=".45" stopColor="#7a5cd0" /><stop offset="1" stopColor="#d3c8f3" /></linearGradient></defs>
          {vals.map((v, i) => { const h = hOf(i), on = i === at, isMark = i === markI;
            const fill = on && reading ? NAVY : isMark ? CORAL : `url(#${gid})`;
            return <rect key={i} x={i * pitch} y={H - h} width={bw} height={h} fill={fill} opacity={r != null && !on && !isMark ? 0.42 : 1} style={{ transition: "opacity .15s" }} />; })}
          {/* the pale stem from the bar up to its flag */}
          <rect x={xOf(at) - bw / 2} y={FLAG} width={bw} height={p > 0.7 ? Math.max(0, H - FLAG - hOf(at)) : 0} fill={reading ? "rgba(9,53,85,.16)" : "#febdb2"} />
          {reading && <rect x={xOf(markI) - 0.5} y={FLAG} width="1" height={H - FLAG - hOf(markI)} fill={CORAL} opacity=".45" />}
          <rect x="0" y={H - 0.5} width={W} height="1" fill="#e6e4e1" />
        </svg>
        {p > 0.7 && <Flag x={xOf(at)} W={W} tone={reading ? "read" : "mark"}
          text={reading ? `${dayOf(r)} · ${valOf(r)}` : c.mark.label} ask={s.held != null} onAsk={() => onAsk(`${c.title} · ${reading ? `${dayOf(r)} · ${valOf(r)}` : c.mark.label}`)} />}
      </div>
      {full && <div className="nmc-axis"><span>Oct 1</span><span style={{ left: `${(xOf(markI) / W) * 100}%` }}>Oct 14</span><b>Today</b></div>}
      {!full && c.rows && <Rows p={p} title={c.rowsTitle} rows={c.rows} colors={(ri, n) => Array.from({ length: 10 }, (_, j) => mixHex("#7a5cd0", "#3b2a86", j / 9))} onAsk={(l, v) => onAsk(`${c.title} · ${l} · ${v}`)} />}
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
            <b>{v}</b>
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
  const colors = (ri) => { const [a, b] = span[ri]; return Array.from({ length: 10 }, (_, j) => tickColor((a + ((b - a - 1) * j) / 9) / (N - 1))); };
  return (
    <div className="nmc-plotwrap">
      <Big c={c} full={full} />
      <div className="nmc-ticks" {...s.bind}>
        <svg width="100%" height="64" viewBox={`0 0 ${W} 64`} preserveAspectRatio="none" aria-label={c.title}>
          {Array.from({ length: N }, (_, i) => { const lit = i < on, mine = rowOf(i) === act;
            const g = lit ? st(p, i, N, 0.7) : 1;
            return <rect key={i} x={i * pitch} y={64 - 64 * g} width={tw} height={64 * g} rx="1" fill={lit ? tickColor(i / (N - 1)) : "#fefbf9"} stroke={lit ? "none" : "#e6e4e1"} opacity={act == null || mine ? 1 : 0.32} style={{ transition: "opacity .2s" }} />; })}
        </svg>
      </div>
      {!full && <Rows rows={c.rows.map(([l, f, v]) => [l, f, v])} colors={colors} p={p} active={act} setActive={setAct} lead={0} onAsk={(l, v) => onAsk(`${c.title} · ${l} · ${v}`)} />}
    </div>);
}

// radial · split: 94 spokes in a 120 donut (Figma 280:1454), each part its run clockwise from twelve; the key beside it
function Ring({ c, onAsk }) {
  const N = 94, R = 60, ri = 28, gapA = 0.012;
  let acc = 0; const parts = c.parts.map(([l, v, col]) => { const a = Math.round((acc / c.whole) * N); acc += v; return { l, v, col, a, b: Math.round((acc / c.whole) * N) }; });
  const restV = c.whole - parts.reduce((t, q) => t + q.v, 0), restA = parts[parts.length - 1].b;
  const all = [...parts, { l: c.rest ? c.rest[0] : "The rest", v: restV, col: "#f3f1ef", key: "#dedbd7", a: restA, b: N, rest: true }];
  const [act, setAct] = useState(null), p = usePlay(1200);
  const fmt = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(2)}M` : `$${Math.round(v)}K`);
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
          <button type="button" onClick={() => (act === k ? onAsk(`${c.title} · ${q.l} · ${fmt(q.v)}`) : setAct(k))}>
            <i style={{ background: q.key || q.col }} /><b>{fmt(q.v)}</b><u /><span>{q.l}</span></button></li>))}
      </ul>
    </div>);
}

// ------------------------------------------------------------------ full screen (Figma 306:1526)
// The card opened to the whole screen: × stays put top right over a short paper fade, the chart at full width with its axis,
// the numbers behind it in a 2 × 2 grid, then the rows they came from; the footer pins to the bottom under a fade.
// Every divider runs edge to edge. It rises from where the card was and goes back the same way.
const FULL = {
  outbound: { rowsTitle: "What closed in October", val: 3 },
  year: { rowsTitle: "The three levers", val: 2 },
  lanes: { rowsTitle: "Sales lanes", val: 4, detail: (r) => `${r[1]} · ${r[2]} of ${r[3]} pace` },
  nrr: { rowsTitle: "The quiet four", val: 2, detail: (r) => `Renews ${r[1]} · last touch ${r[3]}` },
};
function Full({ k, c, onAsk, onClose }) {
  const m = c.more || {}, f = FULL[k] || { rowsTitle: "Behind it", val: m.cols ? m.cols.length - 1 : 1 };
  useEffect(() => { const e = (ev) => { if (ev.key === "Escape") onClose(); }; addEventListener("keydown", e); return () => removeEventListener("keydown", e); }, []);
  return (
    <motion.div className="nmc-full" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20, transition: { duration: 0.18 } }} transition={{ duration: 0.36, ease: EASE }}>
      <div className="nmc-full-s">
        <h3>{c.title}</h3><p className="nmc-full-sub">{c.sub}</p>
        <Plot c={c} onAsk={(q) => { onClose(); onAsk(q); }} full />
        {m.stats && <div className="nmc-stats">{m.stats.map(([l, v, n]) => <div key={l}><span>{l}</span><b className={/^[\d$−+.,%KMd ]+$|^\d+ of \d+$/.test(v) ? "" : "is-word"}>{v}</b><small>{n}</small></div>)}</div>}
        {m.rows && <section className="nmc-tbl"><h5>{f.rowsTitle}</h5>
          {m.rows.map((r) => <button type="button" key={r[0]} onClick={() => { onClose(); onAsk(`${c.title} · ${r[0]}`); }}>
            <span><b>{r[0]}</b><small>{f.detail ? f.detail(r) : r.filter((_, i) => i !== 0 && i !== f.val).join(" · ")}</small></span><em>{r[f.val]}</em></button>)}
        </section>}
        {m.note && <p className="nmc-src">{m.note}</p>}
      </div>
      <i className="nmc-full-top" aria-hidden="true" />
      <button type="button" className="nmc-x" aria-label="Close full screen" onClick={onClose}><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg></button>
      <div className="nmc-full-foot"><Foot k={k} className="nmc-pin" /></div>
    </motion.div>);
}

// ------------------------------------------------------------------ what needs you (Figma 310:1550)
// The calls come as a stack of offer cards: the one to make first in front, the next two tucked under it. Its footer does it;
// swipe it aside for "not now". Either way the next one comes forward. Below: who's working, and the take.
const CALLS = [
  { k: "sam", ag: "riley", t: "Approve moving Sam back to Outbound", sub: "Outbound is $443.6K behind pace. Moving Sam back closes most of it.", act: "Approve the move", did: "Approved. Sam moves back to Outbound" },
  { k: "demo", ag: "orin", t: "Start on Sam’s demo list now?", sub: "Outbound is the biggest gap on the board and has the least work on it. Sam’s demo list is queued next.", act: "Start it", did: "Orin started on Sam’s demo list" },
  { k: "qbr", ag: "calvin", t: "Approve QBR invites for 4 quiet renewals", sub: "11 of the 29 renewals in Jordan’s book have been touched. Calvin drafted invites for the four quiet ones.", act: "Send the invites", did: "Calvin’s QBR invites are going out" },
];
const DECIDE_TEXT = "You’ve got three calls to make. I’d start with “Approve moving Sam back to Outbound”: it’s about $680K by Dec 31 if Outbound gets back to pace. Five of your jobs are moving and nothing’s stuck. Two more start after that.";
const Arrow = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" /></svg>;
function Calls({ onAsk }) {
  const [left, setLeft] = useState(CALLS), [done, setDone] = useState([]);
  const take = (c, how) => { setLeft((L) => L.filter((x) => x.k !== c.k)); setDone((D) => [...D, { ...c, how }]); };
  return (
    <div className="nmc-calls">
      <AnimatePresence initial={false}>{done.map((d) => (
        <motion.p key={d.k} className="nmc-did" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} transition={{ duration: 0.3, ease: EASE }}>
          {d.how === "do" ? <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke={NAVY} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M1.5 6.5 4.5 9.5 10.5 2.5" /></svg> : <i />}
          <span>{d.how === "do" ? d.did : `Not now: ${d.t.replace(/\?$/, "")}`}</span></motion.p>))}
      </AnimatePresence>
      {left.length > 0 && <div className="nmc-stack" style={{ paddingBottom: Math.min(2, left.length - 1) * 7 }}>
        <AnimatePresence initial={false} mode="popLayout">{left.slice(0, 3).map((c, i) => (
          <motion.div key={c.k} className={`nmc-dcard${i ? " is-under" : ""}`} style={{ zIndex: 3 - i, bottom: i ? Math.min(2, left.length - 1) * 7 - i * 7 : undefined }}
            initial={{ opacity: 0, top: 21, left: 24, right: 24 }} animate={{ opacity: 1, top: i * 7, left: i * 8, right: i * 8 }} exit={{ opacity: 0, x: -60, transition: { duration: 0.22 } }}
            transition={{ type: "spring", visualDuration: 0.38, bounce: 0.12 }}
            drag={i === 0 ? "x" : false} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.7} onDragEnd={(e, info) => { if (Math.abs(info.offset.x) > 90) take(c, "skip"); }}>
            <div className="nmc-dcard-s" onClick={() => i === 0 && onAsk(`Tell me more about: ${c.t}`)}>
              <AgentFace ag={c.ag} size={22} /><span><b>{c.t}</b><small>{c.sub}</small></span></div>
            <button type="button" className="nmc-dcard-f" tabIndex={i ? -1 : 0} onClick={() => i === 0 && take(c, "do")}><span>{c.act}</span><Arrow /></button>
          </motion.div>))}</AnimatePresence>
      </div>}
      {left.length === 0 && <motion.p className="nmc-did is-all" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>That’s all three. Nothing else needs you today.</motion.p>}
    </div>);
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
        <span>{by.map((j) => AGENTS[j.ag].n).join(", ").replace(/, ([^,]*)$/, " and $1")} are on {by.length} jobs</span>
        <motion.svg animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25, ease: EASE }} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="#8a8a8a" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 4.5 6 8l3.5-3.5" /></motion.svg>
      </button>
      <AnimatePresence initial={false}>{open && <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: EASE }}>
        {by.map((j) => <li key={j.id}><AgentFace ag={j.ag} size={18} /><span><b>{AGENTS[j.ag].n}</b> {j.t}</span></li>)}
      </motion.ul>}</AnimatePresence>
    </div>);
}

// ------------------------------------------------------------------ home: what should we work on
const HOME_ROWS = [
  { k: "need", ico: "need", l: "Waiting on you", v: "3 decisions to make", q: "What do I need to do?" },
  { k: "felix", ico: "up", l: "Felix ARR", v: "$12.99M", spark: "M0 14 L12 12 L24 11 L36 9 L48 6 L60 3", q: "How is Felix ARR doing?" },
  { k: "arr", ico: "up", l: "Total ARR trend", v: "$35.75M", q: "Where does ARR land this year?" },
  { k: "orin", face: "orin", l: "@Orin", v: "4 jobs running", q: "What is Orin working on?" },
  { k: "win", ico: "up", l: "Expansion win rate", v: "31.9%", spark: "M0 13 L10 9 L18 11 L28 6 L38 8 L48 4 L60 5", q: "How is the expansion win rate?" },
];
const RowIco = ({ k }) => k === "need"
  ? <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#b1042f" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5h3l1 1.5h2l1-1.5h3M3.5 10.5 5 4.5h6l1.5 6v2.5h-9Z" /></svg>
  : <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#8a8a8a" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 11.5 6.5 7.5l2.5 2.5 5-5M11 5h3v3" /></svg>;
function Home({ onAsk }) {
  const [open, setOpen] = useState(false);
  const rows = open ? HOME_ROWS : HOME_ROWS.slice(0, 1);
  return (
    <div className="mh">
      <div className="mh-glow" aria-hidden="true"><i className="g1" /><i className="g2" /><i className="g3" /></div>
      <div className="mh-tex" aria-hidden="true"><i className="dots" /></div>
      <div className={`mh-in${open ? " is-open" : ""}`}>
        <h2>What should we work on?</h2>
        <div className={`mh-stack${open ? " is-open" : ""}`}>
          {!open ? (
            // closed (Figma 244:1384): one front card, a touch wider than the gutter, with two cards tucked under it
            <button type="button" className="mh-row mh-front" onClick={() => setOpen(true)}><RowIco k="need" /><span className="l">Waiting on 3 decisions from you</span></button>
          ) : rows.map((r, i) => (
            <motion.button type="button" key={r.k} className="mh-row" layout="position" initial={i ? { opacity: 0, y: -10 } : false} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: EASE, delay: i ? 0.04 * i : 0 }} onClick={() => (!open && i === 0 ? setOpen(true) : onAsk(r.q))}>
              {r.face ? <AgentFace ag={r.face} size={18} /> : <RowIco k={r.ico} />}
              <span className="l">{r.l}</span><span className="v">{r.v}</span>
              {r.spark && <svg className="mh-spark" width="64" height="20" viewBox="-1 -3 66 22" fill="none"><path d={r.spark} stroke="rgba(74,74,74,.45)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /><circle cx={60} cy={+r.spark.split(" ").pop()} r="2" fill="rgba(74,74,74,.45)" /></svg>}
            </motion.button>))}
          {!open && <><i className="mh-under is-1" aria-hidden="true" /><i className="mh-under is-2" aria-hidden="true" /></>}
        </div>
        {open && <motion.button type="button" className="mh-less" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} onClick={() => setOpen(false)}>See less ↑</motion.button>}
      </div>
    </div>);
}

// ------------------------------------------------------------------ the thread
let SEQ = 0;
function Working({ steps }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((v) => Math.min(steps.length - 1, v + 1)), 700); return () => clearInterval(t); }, [steps]);
  return <div className="nmc-work"><DotSphere run size={16} /><span><LetterLight key={i} text={steps[i]} /></span></div>;
}
function Msg({ m, onAsk, onExpand }) {
  if (m.me) return <motion.div className="nmc-you" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: EASE }}><p>{m.t}</p></motion.div>;
  if (m.working) return <Working steps={m.working} />;
  if (m.decide) return (
    <div className="nmc-north">
      <motion.p className="nmc-ans" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>{DECIDE_TEXT}</motion.p>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: EASE, delay: 0.15 }}><Calls onAsk={onAsk} /></motion.div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}><Moving /></motion.div>
      <motion.button type="button" className="nmc-take" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} onClick={() => onAsk("What's Riley's take?")}><AgentFace ag="riley" /><span>Riley has a take on the two they share.</span></motion.button>
    </div>);
  const ph = m.k && PHONE[m.k];
  return (
    <div className="nmc-north">
      <motion.p className="nmc-ans" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>{m.t}</motion.p>
      {m.card && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.42, ease: EASE, delay: 0.15 }}><Card k={m.k} c={m.card} onAsk={onAsk} onExpand={() => onExpand(m)} /></motion.div>}
      {ph && ph.take && m.card && <motion.button type="button" className="nmc-take" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }}
        onClick={() => onAsk(`What's ${AGENTS[ph.take[0]] ? AGENTS[ph.take[0]].n : "their"} take?`)}><AgentFace ag={ph.take[0]} /><span>{ph.take[1]}</span></motion.button>}
    </div>);
}

// what North says when nothing scripted fits: plain, from what the prototype holds
const TEAM_SCORE = { Marketing: 100, Onboarding: 80, "Customer Value": 91, RevOps: null, "Product & Eng": 92 };
const plain = (q) => {
  { const t = Object.keys(TEAM_SCORE).find((x) => new RegExp(`how is ${x.replace("&", "\\&")} doing`, "i").test(q));
    if (t) return TEAM_SCORE[t] == null ? `${t} doesn’t have a Company Health score yet.` : `${t} scores ${TEAM_SCORE[t]} on Company Health.`; }
  if (/everyone working|who.?s working|what.?s moving/i.test(q)) { const A = (typeof window !== "undefined" && window.__northAgents) || {}, run = (A.jobs ? A.jobs() : []).filter((j) => j.st === "run" && !j.arch && !j.scale);
    return run.length ? `${run.length} ${run.length === 1 ? "job is" : "jobs are"} moving: ${run.slice(0, 4).map((j) => `${(AGENTS[j.ag] || {}).n || "North"} on “${j.t}”`).join(", ")}.` : "Nothing’s running right now."; }
  if (/monday.?s? sync/i.test(q)) return "Orin is writing the Monday sync doc: the number, what moved, what’s stuck, and the two calls this week.";
  if (/\bwork\b|ready for me|what.?s ready/i.test(q)) { const A = (typeof window !== "undefined" && window.__northAgents) || {}, J = A.jobs ? A.jobs().filter((j) => !j.arch && !j.scale) : [];
    const done = J.filter((j) => j.st === "done"), run = J.filter((j) => j.st === "run");
    return done.length ? `${done.length} ${done.length === 1 ? "piece is" : "pieces are"} ready for you, newest first: ${done.slice(0, 3).map((j) => `${AGENTS[j.ag] ? AGENTS[j.ag].n + "’s " : ""}“${j.t}”`).join(", ")}. ${run.length} more ${run.length === 1 ? "is" : "are"} moving.` : `Nothing’s waiting in Work yet. ${run.length} ${run.length === 1 ? "job is" : "jobs are"} moving.`; }
  if (/need|waiting|decision|calls?\b/i.test(q)) return "Three calls are waiting on you. Moving Sam back to Outbound is the one worth making first: Outbound is $443.6K behind pace and that move closes most of it.";
  if (/orin/i.test(q)) return "Orin has four jobs running: the Monday sync doc, the webinar invite list, Outbound's follow-ups and the October recap. The sync doc lands first.";
  if (/felix/i.test(q)) return "Felix has added $1.44M this month against a $1.46M pace, so it's right on track for the $13.06M target.";
  if (/take/i.test(q)) return "Moving an SDR back costs Inbound coverage for two weeks; demos booked there would slip about 8%. Outbound gains more than that loses.";
  return null;
};

// every chat this session, newest first, for the menu's Chats list; a chat is titled by its first question
export const CHATS = { list: [], on: new Set() };
const saveChat = (c) => { CHATS.list = [c, ...CHATS.list.filter((x) => x.id !== c.id)]; CHATS.on.forEach((f) => f()); };
export function MChat({ seed, onMenu, framed }) {
  const [chat] = useState(() => (seed && seed.id && CHATS.list.find((c) => c.id === seed.id)) || { id: "c" + Date.now().toString(36), title: null, msgs: [] });
  const [msgs, setMsgs] = useState(chat.msgs.filter((m) => !m.working)), [txt, setTxt] = useState(""), [busy, setBusy] = useState(false), [full, setFull] = useState(null);
  const list = useRef(null);
  const thread = msgs.length > 0;
  useEffect(() => { const el = list.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }, [msgs]);
  useEffect(() => { if (!msgs.length) return; chat.msgs = msgs; if (!chat.title) chat.title = (msgs.find((m) => m.me) || {}).t; saveChat(chat); }, [msgs]);
  const field = useRef(null);
  useEffect(() => { if (seed && seed.focus) setTimeout(() => { const t = document.querySelector(".nmc-bar textarea"); t && t.focus(); }, 380); }, []);
  const ask = (q) => {
    if (busy) return; setTxt(""); setBusy(true);
    if (/need|waiting|decision|calls?\b|what do i (need|have) to do|to do\b/i.test(q) && !/take/i.test(q)) {
      const id = ++SEQ; setTxt(""); setBusy(true);
      setMsgs((M) => [...M, { id, me: true, t: q }, { id: id + 0.5, working: ["Reading what’s waiting on you", "Ranking by what it’s worth by Dec 31"] }]);
      setTimeout(() => { setMsgs((M) => [...M.filter((m) => m.id !== id + 0.5), { id: id + 0.7, decide: true }]); setBusy(false); }, 1600);
      return;
    }
    const a = answerFor(q), k = keyOf(a), fell = k === "lanes" && !/lane|sales|behind|gap|team/i.test(q);
    const scripted = !fell && !plain(q) && a && a.card && KINDS.includes(a.card.kind) && PHONE[k];
    const id = ++SEQ;
    setMsgs((M) => [...M, { id, me: true, t: q }, { id: id + 0.5, working: scripted ? a.steps : ["Reading what’s moving"] }]);
    setTimeout(() => {
      setMsgs((M) => [...M.filter((m) => m.id !== id + 0.5), scripted ? { id: id + 0.7, t: a.text, k, card: a.card } : { id: id + 0.7, t: plain(q) || (fell ? "I didn’t follow that one. I can show you why Outbound is behind, the path to $40M, or where Sales’ gap sits." : (a && a.text) || "Here's where things stand.") }]);
      setBusy(false);
    }, scripted ? 2200 : 1200);
  };
  useEffect(() => { if (seed && seed.text) ask(seed.text); }, []);
  return (
    <div className={`nmc${thread ? " is-thread" : ""}`}>
      <AnimatePresence initial={false}>{!thread && <motion.div key="home" className="nmc-homewrap" exit={{ opacity: 0, transition: { duration: 0.2 } }}><Home onAsk={ask} /></motion.div>}</AnimatePresence>
      {thread && <div className="nmc-list" ref={list}>{msgs.map((m) => <Msg key={m.id} m={m} onAsk={ask} onExpand={setFull} />)}</div>}
      {thread && <i className="nmc-band" aria-hidden="true" />}
      <AnimatePresence>{full && <Full key="full" k={full.k} c={full.card} onAsk={ask} onClose={() => setFull(null)} />}</AnimatePresence>
      <header className="nmc-top"><MenuBtn onClick={onMenu} />{thread && <b>North</b>}<span className="nmc-top-r" /></header>
      <div className="nmc-barwrap"><ReplyBar value={txt} setValue={setTxt} onSend={ask} placeholder={thread ? "Ask North anything…" : "Feeling lucky…"} /></div>
    </div>);
}
