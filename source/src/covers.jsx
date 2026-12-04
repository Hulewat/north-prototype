import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TipBody } from "./visuals.jsx";
import { motion, AnimatePresence } from "motion/react";
import { C, lerp } from "./lib.js";
import { showFile } from "./files.jsx";

// Board covers, drawn in the board's own chart language (the Saved Charts): paper, rounded ticks in a paper well, purple
// for what's done, the purple → salmon run toward pace, salmon only for the target, navy stems with open circles, the big
// light numeral, grey axis type. Each cover is that document's real shape at poster scale, edge to edge under its title.
// At rest it's still; hover and it plays and the breakdown rises; click anywhere and it opens.
const W = 760, H = 440;
const PU = C.purple, CO = C.coral, NV = C.navy, AX = C.axis, LN = C.line, PP = C.paper;
const mix = (a, b, t) => { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(lerp(v, pb[i], Math.min(1, Math.max(0, t)))).toString(16).padStart(2, "0")).join(""); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Big = ({ x, y, fill = NV, size = 48, anchor = "start", children }) => <text x={x} y={y} fill={fill} fontSize={size} fontWeight={400} letterSpacing="-0.03em" textAnchor={anchor}>{children}</text>;
const Sm = ({ x, y, fill = AX, size = 11, w = 500, anchor = "start", children }) => <text x={x} y={y} fill={fill} fontSize={size} fontWeight={w} textAnchor={anchor}>{children}</text>;
// a well tick (the empty track) and a filled tick on top of it
const Well = ({ x, y, w, h }) => <rect x={x + 0.25} y={y + 0.25} width={w - 0.5} height={h - 0.5} rx={1} fill={PP} stroke={LN} strokeWidth={0.5} />;
const Fill = ({ x, y, w, h, c }) => <rect x={x} y={y} width={w} height={Math.max(0, h)} rx={1} fill={c} filter="url(#grain)" />;
// North's chart flag, the same as a chart in chat: a navy line through what you're on, its label on a navy flag at the top
// ("Aug · 97.4% GRR  Ask ›"), following the pointer on a spring; flips to the left near the right edge. dot: the point on a line
const FT = { type: "spring", stiffness: 520, damping: 44 };
function Flag({ x, top, base, lab, ask = "K to ask", dot }) { const fw = Math.ceil((lab.length + (ask ? ask.length + 2 : 0)) * 6.3 + 16), side = x + fw > W - 16 ? -fw : 0;
  return <motion.g className="cv-hv" initial={false} animate={{ x }} transition={FT}>
    <rect x="-0.5" y={top} width="1" height={base - top} fill={NV} />
    {dot != null && <motion.circle cx="0" initial={false} animate={{ cy: dot }} transition={FT} r={4.5} fill={PP} stroke={NV} strokeWidth="1.6" />}
    <motion.g initial={false} animate={{ x: side }} transition={FT}><rect y={top} width={fw} height="22" fill={NV} />
      <text x="7.5" y={top + 15} fontSize="12" fontWeight="500" fill={PP}>{lab}{ask && <tspan dx="10" fillOpacity=".62">{ask}</tspan>}</text></motion.g></motion.g>; }
// what isn't hovered steps back while something is
const Dim = ({ on, children }) => <g style={{ opacity: on ? 0.45 : 1, transition: "opacity .25s" }}>{children}</g>; // Company Health's step back

function useClock(live) {
  const [t, setT] = useState(0), base = useRef(0);
  useEffect(() => {
    if (!live) return;
    let raf, last = 0; const t0 = performance.now() - base.current * 1000;
    const step = (now) => { if (now - last > 33) { last = now; base.current = (now - t0) / 1000; setT(base.current); } raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [live]);
  return t;
}

// a live page: the site's pulse as a full-width run of ticks, beating; what's happened is purple running to salmon at now
function Pulse({ t }) {
  const N = 76, tw = 6, pitch = (W - 48 - tw) / (N - 1), base = 400, now = 0.7, off = (t * 0.22) % 1, out = [];
  for (let i = 0; i < N; i++) { const f = i / (N - 1), x = 24 + i * pitch;
    let h = 26 + 18 * hash(i);
    for (let k = -1; k < 4; k++) { const c = (k * 0.34 + off) % 1.02; const d = (f - c) * N;
      h += 210 * Math.exp(-d * d / 2.2) + 70 * Math.exp(-(d + 3.2) * (d + 3.2) / 1.6) + 46 * Math.exp(-(d - 3.5) * (d - 3.5) / 2.4); }
    h = Math.min(h, 250);
    out.push(<g key={i}><Well x={x} y={base - 250} w={tw} h={250} />{f <= now && <Fill x={x} y={base - h} w={tw} h={h} c={mix(PU, CO, Math.pow(f / now, 3))} />}</g>); }
  const nx = 24 + now * (W - 48);
  out.push(<line key="now" x1={nx + 9} x2={nx + 9} y1={base - 262} y2={base + 8} stroke={NV} strokeWidth="1" />, <circle key="nd" cx={nx + 9} cy={base - 266} r={3.5} fill={PP} stroke={NV} strokeWidth="1.2" />, <Sm key="nl" x={nx + 16} y={base - 262} fill={NV}>Live</Sm>);
  return <g>{out}</g>;
}
// a talk: a twelve-minute dial of ticks, the four slides as four purple runs
const DIAL = { cx: 540, cy: 296, R: 130, segs: [[0, 0.3], [0.31, 0.55], [0.56, 0.8], [0.81, 1]] };
function Dial({ t, h, slides }) {
  const { cx, cy, R, segs } = DIAL, N = 96, sweep = t ? (t * 0.35) % 1.25 : 1, out = [];
  for (let k = 0; k < N; k++) { const f = k / N, a = -Math.PI / 2 + f * Math.PI * 2, s = segs.findIndex(([a0, a1]) => f >= a0 && f < a1);
    const on = s >= 0 && f <= sweep, len = 30, grow = h != null && s === h ? 8 : 0, x1 = cx + Math.cos(a) * (R + grow), y1 = cy + Math.sin(a) * (R + grow), x2 = cx + Math.cos(a) * (R - len), y2 = cy + Math.sin(a) * (R - len);
    out.push(<line key={`w${k}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={LN} strokeWidth="5" strokeLinecap="round" />);
    if (on) out.push(<line key={`f${k}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={s % 2 ? mix(PU, "#ffffff", 0.35) : PU} strokeWidth="4" strokeLinecap="round" style={{ opacity: h != null && s !== h ? 0.3 : 1, transition: "opacity .18s" }} />); }
  for (let k = 0; k < 60; k++) { const a = (k / 60) * Math.PI * 2, r = R + 12; out.push(<line key={`m${k}`} x1={cx + Math.cos(a) * r} y1={cy + Math.sin(a) * r} x2={cx + Math.cos(a) * (r + (k % 5 ? 4 : 9))} y2={cy + Math.sin(a) * (r + (k % 5 ? 4 : 9))} stroke={AX} strokeWidth="1" />); }
  // hovered: the centre says which slide that run is and how long you're on it; click goes to it
  if (h != null) { const [a0, a1] = segs[h], m = Math.max(1, Math.round((a1 - a0) * 12)), sl = slides && slides[h];
    out.push(<Big key="n" x={cx} y={cy + 12} fill={PU} size={52} anchor="middle">{`${m}`}</Big>, <Sm key="u" x={cx} y={cy + 34} anchor="middle" fill={NV}>{`min on slide ${h + 1}`}</Sm>,
      sl && <Sm key="tt" x={cx} y={cy + 52} anchor="middle">{sl.t.length > 26 ? sl.t.slice(0, 25) + "…" : sl.t}</Sm>); }
  else out.push(<Big key="n" x={cx} y={cy + 12} fill={PU} size={52} anchor="middle">12</Big>, <Sm key="u" x={cx} y={cy + 34} anchor="middle">minutes · 4 slides</Sm>);
  return <g>{out}</g>;
}
// a workshop: the morning as a ruler, the sessions as runs of ticks on it (yours in purple); who's coming is in the title
const MORN = { x0: 40, x1: 720, S: [[9, 9.25, "You open", 1, "Welcome, and why we built Portal"], [9.5, 10.25, "Brightwater", 0, "Brightwater, with Lisa’s video"], [10.25, 11, "Working session", 0, "Your first 30 days on Portal"], [11, 11.75, "Roadmap", 0, "What’s next on Portal"]] };
const hm = (v) => `${Math.floor(v)}:${String(Math.round((v % 1) * 60)).padStart(2, "0")}`;
function Morning({ t, h }) {
  const x0 = 40, x1 = 720, X = (h) => x0 + ((h - 9) / 3) * (x1 - x0), ay = 392, top = 210, out = [];
  for (let m = 0; m <= 180; m += 5) { const x = X(9 + m / 60), big = m % 60 === 0; out.push(<line key={`a${m}`} x1={x} x2={x} y1={ay} y2={ay + (big ? 9 : 5)} stroke={AX} strokeWidth="1" />); if (big) out.push(<Sm key={`l${m}`} x={x} y={ay + 24} anchor={m === 180 ? "end" : m ? "middle" : "start"}>{`${9 + m / 60}:00`}</Sm>); }
  out.push(<line key="ax" x1={x0} x2={x1} y1={ay} y2={ay} stroke={AX} strokeWidth="1" />);
  const S = MORN.S, hh = ay - top - 8, parts = [];
  S.forEach(([a, b, l, you], i) => { const out = []; parts.push(<Dim key={`d${i}`} on={h != null && h !== i}>{out}</Dim>); const xa = X(a) + 6, xb = X(b) - 6, n = Math.max(2, Math.round((xb - xa) / 8)), live = t ? 0.7 + 0.3 * Math.sin(t * 3 - i) : 1;
    for (let k = 0; k < n; k++) { const x = xa + k * ((xb - xa - 5) / (n - 1)), fh = you ? hh : hh * (t ? 0.8 + 0.2 * live : 1);
      out.push(<g key={`s${i}-${k}`}><Well x={x} y={top} w={5} h={hh} /><Fill x={x} y={top + hh - fh} w={5} h={fh} c={you ? PU : "#cfc6ee"} /></g>); }
    out.push(<Sm key={`t${i}`} x={xa} y={top - 10} fill={you ? PU : NV} w={you ? 600 : 500}>{l}</Sm>); });
  out.push(...parts);
  // hovered: that session's ticks go navy (the chat's hovered bar), the rest step back, and the flag stands on its first tick
  return <g>{out}</g>;
}
// a deck: nine slides as nine runs of ticks; six drafted (purple running to salmon), slide 7 filling now, two empty
const SLD = { x0: 28, n: 9, blk: 6 * 6 + 5 * 3 }; SLD.sp = (W - 56 - SLD.blk) / (SLD.n - 1);
function Slides({ t, n = 9, done = 6, h, slides }) {
  const x0 = 28, base = 392, top = 172, per = 6, tw = 6, gap = 3, blk = per * tw + (per - 1) * gap, sp = (W - 56 - blk) / (n - 1), all = [];
  for (let s = 0; s < n; s++) { const bx = x0 + s * sp, hh = base - top, out = []; all.push(<Dim key={`d${s}`} on={h != null && h !== s}>{out}</Dim>);
    for (let k = 0; k < per; k++) { const x = bx + k * (tw + gap);
      const f = s < done ? 1 : s === done ? (t ? Math.min(1, (t * 0.45 + (per - k) * 0.08) % 1.3) : Math.max(0, 0.62 - k * 0.09)) : 0;
      out.push(<g key={`${s}-${k}`}><Well x={x} y={top} w={tw} h={hh} />{f > 0 && <Fill x={x} y={base - hh * f} w={tw} h={hh * f} c={s === done ? "#9a86d8" : mix(PU, CO, ((s * per + k) / (done * per)) * 0.45)} />}</g>); }
    out.push(<Sm key={`l${s}`} x={bx} y={base + 20} fill={s === done ? PU : AX} w={s === done ? 600 : 500}>{s === done ? "7 · Paul’s on it" : String(s + 1)}</Sm>); }
  return <g>{all}</g>;
}
// a video: its soundtrack as ticks, played in purple; a navy stem marks the 0:40 quote that needs your OK
function Track({ t, len = 134, mark = 40 }) {
  const N = 110, x0 = 28, x1 = 732, cy = 290, tw = 4, p = t ? ((t * 5) % len) / len : 0.36, out = [];
  for (let i = 0; i < N; i++) { const f = i / (N - 1), x = x0 + f * (x1 - x0 - tw), v = Math.abs(Math.sin(i * 0.37) + 0.6 * Math.sin(i * 0.11 + 1) + 0.4 * Math.sin(i * 1.3)) / 2, h = 16 + 150 * v;
    out.push(<g key={i}><Well x={x} y={cy - h / 2} w={tw} h={h} />{f <= p && <Fill x={x} y={cy - h / 2} w={tw} h={h} c={PU} />}</g>); }
  const mx = x0 + (mark / len) * (x1 - x0 - tw) + tw / 2;
  out.push(<line key="ms" x1={mx} x2={mx} y1={168} y2={378} stroke={NV} strokeWidth="1" />, <circle key="mc" cx={mx} cy={164} r={4} fill={PP} stroke={NV} strokeWidth="1.2" />, <Sm key="ml" x={mx + 10} y={168} fill={NV} w={600}>0:40 · your OK</Sm>);
  const mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  out.push(<Sm key="a0" x={x0} y={404}>0:00</Sm>, <Sm key="a1" x={x1} y={404} anchor="end">{mm(len)}</Sm>);
  if (t) out.push(<Sm key="ap" x={x0 + p * (x1 - x0)} y={404} anchor="middle" fill={PU}>{mm(p * len)}</Sm>);
  return <g>{out}</g>;
}
// a report of four charts: four dials of ticks, each filled to its share of pace (purple into salmon), the salmon tick at the
// top is pace; the furthest behind reads in dark red
function Dials({ t }) {
  // the chat's ring (the same 94 grained wedges and warm-grey rest as GaugeRing), four up: each metric against its pace, its
  // number in the middle in its ring's colour (coral when it's under half of pace)
  const M = [["Outbound", 0.23], ["New logos", 0.75], ["Held-demo win rate", 0.85], ["Expansion ARR", 0.72]], N = 94, R = 52, SW = 34.7, ri = R - SW / 2, ro = R + SW / 2, step = (Math.PI * 2) / N, gap = 1.28 / 100, out = [], prog = t ? Math.min(1, (t % 5) / 1.6) : 1;
  const h = (step - gap) / 2, P = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`, WG = `M${P(ri, -h)}L${P(ro, -h)}A${ro} ${ro} 0 0 1 ${P(ro, h)}L${P(ri, h)}A${ri} ${ri} 0 0 0 ${P(ri, -h)}Z`;
  M.forEach(([l, f], g) => { const cx = 102 + g * 185, cy = 262, lit = Math.round(N * f * (1 - Math.pow(1 - prog, 3))), col = f < 0.5 ? CO : PU, on = [], off = [];
    for (let k = 0; k < N; k++) (k < lit ? on : off).push(<path key={k} d={WG} transform={`translate(${cx} ${cy}) rotate(${((k + 0.5) * 360) / N})`} fill={k < lit ? col : "#f3f1ef"} />);
    out.push(<g key={`${g}a`} filter="url(#grain)">{on}</g>, <g key={`${g}b`} filter="url(#grain)">{off}</g>,
      <Big key={`${g}n`} x={cx} y={cy + 9} size={24} fill={col} anchor="middle">{`${Math.round(f * 100)}%`}</Big>, <Sm key={`${g}l`} x={cx} y={cy + ro + 26} anchor="middle" fill={NV}>{l}</Sm>); });
  return <g>{out}</g>;
}
// a plan to hold retention: six months of GRR as a hatched field under a navy line, the 97% floor in salmon (the target),
// and where it stands now
const GRR = [97.2, 97.5, 97.0, 97.4, 97.9, 97.7]; // the GRR tile's own May–October series
const HOLD_X0 = 28, HOLD_X1 = 560, MON = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
function Hold({ t, h }) {
  const lo = 96.6, hi = 98.2, x0 = 28, x1 = 560, base = 392, Y = (v) => 190 + (1 - (v - lo) / (hi - lo)) * (base - 190), n = 110, pts = [], out = [];
  const at = (f) => { const u = f * 5, k = Math.min(4, Math.floor(u)), e = u - k, s = e * e * (3 - 2 * e); return GRR[k] + (GRR[k + 1] - GRR[k]) * s; };
  for (let i = 0; i < n; i++) { const f = i / (n - 1), x = x0 + f * (x1 - x0), y = Y(at(f)), w = t ? 0.5 + 0.5 * Math.cos(f * 12 - t * 3) : 0.6;
    pts.push(`${x},${y}`); out.push(<line key={i} x1={x} x2={x} y1={y + 3} y2={base} stroke={C.mtd} strokeOpacity={0.25 + 0.45 * w} strokeWidth="1.4" />); }
  out.push(<polyline key="l" points={pts.join(" ")} fill="none" stroke={NV} strokeWidth="2" strokeLinejoin="round" />);
  out.push(<line key="fl" x1={x0} x2={W - 28} y1={Y(97)} y2={Y(97)} stroke={CO} strokeWidth="1.6" strokeDasharray="0.1 5" strokeLinecap="round" />, <Sm key="fll" x={W - 28} y={Y(97) - 8} anchor="end" fill={CO}>97% floor</Sm>);
  out.push(<circle key="e" cx={x1} cy={Y(97.7)} r={5} fill={PP} stroke={NV} strokeWidth="1.6" />, <Big key="v" x={x1 + 18} y={Y(97.7) + 14} fill={PU} size={44}>97.7%</Big>, <Sm key="vl" x={x1 + 20} y={Y(97.7) + 34}>GRR in October</Sm>);
  ["May", "Jun", "Jul", "Aug", "Sep", "Oct"].forEach((m, i) => out.push(<Sm key={m} x={x0 + (i / 5) * (x1 - x0)} y={base + 20} anchor={i === 0 ? "start" : "middle"}>{m}</Sm>));
  out.push(<line key="ax" x1={x0} x2={x1} y1={base} y2={base} stroke={AX} strokeWidth="1" />);
  // hovered: its point on the line marked (the tip rises from it); click asks North about it
  if (h != null) out.push(<circle key="hv" cx={x0 + (h / 5) * (x1 - x0)} cy={Y(GRR[h])} r={4.5} fill={PP} stroke={NV} strokeWidth="1.6" />);
  return <g>{out}</g>;
}
// the same art is the file's own front page: a deck's cover slide, the top of a doc or report, wherever it opens or is listed
const BY_FILE = { saastr: Dial, boarddeck: Slides, workshop: Morning, brightvid: Track, pipeline: Dials, retplan: Hold };
export const hasCoverArt = (k) => !!BY_FILE[k];
// crop: under a title that sits elsewhere, the art without the quiet band its title would have used
// frame: the art alone, centred in a 16:9 thumbnail with a quiet margin round it (Work's tiles and rows)
// live: wherever the art is the thing you're looking at (a page, a deck's main slide, a doc opened full), it answers the pointer:
// each chart says what's under it (hit: a point in the art's own units -> which part, or null), and clicking it either goes
// there (a deck's runs go to that slide, when onGo is given) or asks North about it in a window over the page
const ang = (x, y, cx, cy) => ((Math.atan2(x - cx, -(y - cy)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
const LIVE = {
  retplan: { tip: (h) => ({ x: HOLD_X0 + (h / 5) * (HOLD_X1 - HOLD_X0), y: 190 + (1 - (GRR[h] - 96.6) / (98.2 - 96.6)) * (392 - 190) - 8, eyebrow: MON[h], title: `${GRR[h].toFixed(1)}% GRR` }), hit: (x) => { const f = (x - HOLD_X0) / (HOLD_X1 - HOLD_X0); return f < -0.06 || f > 1.06 ? null : Math.max(0, Math.min(5, Math.round(f * 5))); },
    ask: (h) => `About the Q4 retention plan, GRR in ${MON[h]} (${GRR[h].toFixed(1)}%): ` },
  workshop: { tip: (h) => { const X = (v) => MORN.x0 + ((v - 9) / 3) * (MORN.x1 - MORN.x0), [a, b, , , what] = MORN.S[h]; return { x: (X(a) + X(b)) / 2, y: 200, eyebrow: `${hm(a)}–${hm(b)}`, title: what }; }, hit: (x, y) => { if (y < 160 || y > 400) return null; const X = (v) => MORN.x0 + ((v - 9) / 3) * (MORN.x1 - MORN.x0), i = MORN.S.findIndex(([a, b]) => x >= X(a) && x <= X(b)); return i < 0 ? null : i; },
    ask: (h) => `About the brokerage leaders workshop, the ${hm(MORN.S[h][0])} session (${MORN.S[h][4]}): ` },
  boarddeck: { tip: (h, slides) => ({ x: SLD.x0 + h * SLD.sp + SLD.blk / 2, y: 164, eyebrow: `Slide ${h + 1}`, title: (slides && slides[h] && slides[h].t) || `Slide ${h + 1}`, act: h < 6 ? "Click to go to it" : h === 6 ? "Paul’s drafting it" : "Not drafted yet" }), hit: (x, y) => { if (y < 140 || y > 420) return null; const s = Math.round((x - SLD.x0 - SLD.blk / 2) / SLD.sp); return s < 0 || s >= SLD.n || Math.abs(x - (SLD.x0 + s * SLD.sp + SLD.blk / 2)) > SLD.sp / 2 ? null : s; },
    go: true, ask: (h) => `About slide ${h + 1} of the board deck: ` },
  saastr: { hit: (x, y) => { const d = Math.hypot(x - DIAL.cx, y - DIAL.cy); if (d < DIAL.R - 40 || d > DIAL.R + 26) return null; const f = ang(x, y, DIAL.cx, DIAL.cy), i = DIAL.segs.findIndex(([a, b]) => f >= a && f < b + 0.01); return i < 0 ? null : i; },
    go: true, ask: (h) => `About slide ${h + 1} of your SaaStr talk: ` },
};
export const isLive = (k) => !!LIVE[k];
export function CoverArt({ k, className, crop, frame, live, onGo, slides }) { const Art = BY_FILE[k], [h, setH] = useState(null), svgR = useRef(null); if (!Art) return null;
  const L = live && LIVE[k], vb = frame ? "-32.6 47 825.1 464.1" : crop ? `0 130 ${W} ${H - 130}` : `0 0 ${W} ${H}`, par = frame ? "xMidYMid meet" : "xMidYMax meet";
  if (!L) return <svg className={className} viewBox={vb} preserveAspectRatio={par} aria-hidden="true"><Art t={0} /></svg>;
  const move = (e) => { const sv = e.currentTarget, m = sv.getScreenCTM(); if (!m) return; const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(m.inverse()), i = L.hit(q.x, q.y); setH((o) => (o === i ? o : i)); };
  const click = (e) => { if (h == null) return; e.stopPropagation(); if (L.go && onGo) onGo(h); else dispatchEvent(new CustomEvent("north:compose", { detail: { text: L.ask(h), mode: "float" } })); };
  return <><svg ref={svgR} className={`${className || ""} is-live`} viewBox={vb} preserveAspectRatio={par} role="img" onPointerMove={move} onPointerLeave={() => setH(null)} onClick={click}
    style={{ cursor: h != null ? "pointer" : "default", pointerEvents: "auto" }}><rect x="-40" y="0" width={W + 80} height={H} fill="transparent" /><Art t={0} h={h} slides={slides} /></svg>
    <CoverTip svg={svgR} tip={h != null && L.tip ? L.tip(h, slides) : null} act={L.go && onGo ? null : "Click to ask North"} k={h} /></>; }
// Company Health's tip over a cover: the same white card, rising from the part you're on (the art's own units turned into the
// page's), following it on the same spring; it lives on the page so the cover's scale never changes its type
function CoverTip({ svg, tip, act, k }) {
  const [at, setAt] = useState(null);
  useLayoutEffect(() => { const sv = svg.current; if (!tip || !sv) { setAt(null); return; } const m = sv.getScreenCTM(); if (!m) return;
    const pt = sv.createSVGPoint(); pt.x = tip.x; pt.y = tip.y; const q = pt.matrixTransform(m); setAt({ x: q.x, y: q.y }); }, [tip && tip.x, tip && tip.y, k]);
  return createPortal(<AnimatePresence>{tip && at && <motion.div key="ctip" className="tip tip-level cv-tip" initial={{ opacity: 0, scale: 0.94, y: 4, left: at.x, top: at.y }}
    animate={{ opacity: 1, scale: 1, y: 0, left: at.x, top: at.y }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1], left: { type: "spring", stiffness: 520, damping: 44 }, top: { type: "spring", stiffness: 520, damping: 44 } }}
    style={{ position: "fixed", x: "-50%", translate: "0 calc(-100% - 8px)", transformOrigin: "50% 100%" }}>
    <TipBody id={k} eyebrow={tip.eyebrow} title={tip.title} rows={[]} act={tip.act || act || undefined} /></motion.div>}</AnimatePresence>, document.body);
}
const ART = { "d-portal": Pulse, "d-saastr": Dial, "d-workshop": Morning, "d-board": Slides, "d-video": Track, "d-pipeline": Dials, "d-ret": Hold };

// the cover art alone (no title, no breakdown): still at rest, playing when live. The phone's board tiles and opened view use it
export function DocArt({ id, live, className }) { const t = useClock(!!live), Art = ART[id] || Pulse;
  return <svg className={className} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Art t={t} /></svg>; }
export function DocCover({ it }) {
  const [hv, setHv] = useState(false), t = useClock(hv), Art = ART[it.id] || Pulse;
  const open = (e) => (it.site ? window.open(it.site, "_blank", "noopener") : showFile(it.k, e.currentTarget, { full: true }));
  return (
    <div className={`bcv${hv ? " is-hv" : ""}`} role="button" tabIndex={0} aria-label={it.site ? `Open ${it.name}` : `Open ${it.name} full screen`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHv(true)} onPointerLeave={() => setHv(false)} onClick={open} onKeyDown={(e) => e.key === "Enter" && open(e)}>
      <svg className="bcv-art" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true"><Art t={t} /></svg>
      <div className="bcv-head"><h4>{it.title}</h4><p>{it.sub}</p></div>
      <AnimatePresence>
        {hv && <motion.ul key="p" className="bcv-parts" style={{ gridTemplateColumns: `repeat(${it.parts.length}, minmax(0, 1fr))` }} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10, transition: { duration: 0.18 } }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
          {it.parts.map(([l, v, tone]) => <li key={l}><span>{l}</span>
            {tone === "dots" ? <i className="bcv-dots" aria-label={`${v[0]} of ${v[0] + v[1] + v[2]} drafted`}>{[...Array(v[0]).fill("d"), ...Array(v[1]).fill("n"), ...Array(v[2]).fill("o")].map((x, i) => <b key={i} className={`is-${x}`} />)}</i>
              : <em className={tone ? `is-${tone}` : ""}>{v}</em>}</li>)}
        </motion.ul>}
      </AnimatePresence>
    </div>);
}
