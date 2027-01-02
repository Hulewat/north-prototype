// Charts for an opened key metric. One grammar for every lens (from the Figma lens grid, 650:1350):
// 641-wide plot, $ axis at x 44, baseline at 168, metric colour carried from its card,
// target = dotted salmon line ending in a small salmon dot, October = lighter (month to date).
import React, { createContext, useContext, useState, useMemo, useRef, useLayoutEffect } from "react";
import { MotionCtx, TipBody } from "./visuals.jsx";
import { motion, AnimatePresence, animate, useMotionValue, useMotionTemplate } from "motion/react";
import { toMotion } from "./lib.js";
import { C, SERIES, clamp, lerp, stag, win, bezier, useGraceHover } from "./lib.js";

export const CW = 641, CH = 190;
// geometry travels by context so the same charts can draw at another size (e.g. inside an opened heatmap square)
export const geo = (cw = 641, ch = 190, n = 6, x0 = 44) => { const pitch = (cw - x0) / n; return { n, CW: cw, CH: ch, x0, top: 20, base: ch - 22, pitch, MX: (i) => x0 + pitch * i + pitch / 2, bw: Math.min(44, pitch * 0.62) }; };
export const GeoCtx = createContext(geo());
// a y-axis label's width in the charts' own type (11px, 500), in the page's font
// measured once per label: charts redraw every frame while they build, so a width is never measured twice (a measure a frame stalled
// opens: north-turns, Dec 16). Kept only once the page's fonts have loaded, so a fallback font's width never sticks
export const labW = (t, px = 11, wt = 500) => { const k = `${wt} ${px} ${t}`, m = (labW.m ||= new Map()); if (m.has(k)) return m.get(k);
  const c = (labW.c ||= document.createElement("canvas").getContext("2d")), ok = !document.fonts || document.fonts.status === "loaded";
  if (ok && !labW.f) labW.f = getComputedStyle(document.body).fontFamily; c.font = `${wt} ${px}px ${labW.f || getComputedStyle(document.body).fontFamily}`;
  const w = c.measureText(t).width; if (ok) m.set(k, w); return w; };
// a chart's y-axis gutter fits its widest label and the 8px Axis keeps to the plot, so that label stands on the same left edge as
// the words above and below the chart (Seth, Dec 16: "this isnt even aligned the graph to everything else"). Its key, beside it in
// the same box, is centred past the gutter (--ax)
function FitAxis({ labels, n, children }) {
  const G0 = useContext(GeoCtx), ref = useRef(null), ax = Math.ceil(Math.max(...labels.map((l) => labW(l)))) + 8, N = n || G0.n;
  const G = useMemo(() => geo(G0.CW, G0.CH, N, ax), [G0.CW, G0.CH, N, ax]);
  useLayoutEffect(() => { const box = ref.current && ref.current.parentElement; if (box) box.style.setProperty("--ax", `${ax}px`); }, [ax]);
  return <GeoCtx.Provider value={G}><span ref={ref} style={{ display: "contents" }} aria-hidden="true" />{children}</GeoCtx.Provider>;
}
const x0 = 44, top = 20, base = 168;
const SWEEP = bezier([0.5, 0, 0.2, 1]);
const MONTHS = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
const pitch = (CW - x0) / 6, MX = (i) => x0 + pitch * i + pitch / 2;

// month-over-month: green when it moved the good way, red when it moved the bad way (lower-is-better metrics flip)
const UP = C.teal, DOWN = C.alert;
const moveColor = (d, better) => (d === 0 ? undefined : (d > 0) === (better !== "down") ? UP : DOWN);
export const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

function Axis({ ticks, Y, fmt, b0, p }) {
  const { CW, CH, x0, top, base, pitch, MX, bw } = useContext(GeoCtx);
  return ticks.map((v, i) => (
    <g key={v} opacity={stag(win(p, 0, 0.3), i, ticks.length, 0.5)}>
      <line x1={x0} x2={CW} y1={Y(v) + 0.25} y2={Y(v) + 0.25} stroke={v === b0 ? C.edge : C.line} strokeWidth={v === b0 ? 1 : 0.5} />
      <text x={x0 - 8} y={Y(v) + 4} textAnchor="end" fontSize="11" fontWeight="500" fill={C.mute}>{fmt(v)}</text>
    </g>
  ));
}
// small hover card for dots, drawn in the chart itself so it sits right against the mark it explains
export function DotTip({ x, y, title, sub, show, align = "end" }) {
  const { CW, CH, x0, top, base, pitch, MX, bw } = useContext(GeoCtx);
  const w = Math.max(title.length, sub ? sub.length : 0) * 6.1 + 22, h = sub ? 42 : 26;
  const bx = align === "end" ? x - w + 12 : align === "start" ? x - 12 : x - w / 2;
  return (
    <g pointerEvents="none" style={{ opacity: show ? 1 : 0, transform: `translateY(${show ? 0 : 4}px)`, transition: "opacity .18s, transform .25s cubic-bezier(.22,1,.36,1)" }}>
      <rect x={bx} y={y - h - 12} width={w} height={h} rx="6" fill={C.paper} stroke={C.edge} strokeWidth="0.5" />
      <path d={`M${x - 5} ${y - 12.3}l5 5 5-5`} fill={C.paper} stroke={C.edge} strokeWidth="0.5" />
      <rect x={x - 5.5} y={y - 13} width="11" height="1.2" fill={C.paper} />
      <text x={bx + 11} y={y - h - 12 + 17} fontSize="12" fontWeight="600" fill={C.navy}>{title}</text>
      {sub && <text x={bx + 11} y={y - h - 12 + 33} fontSize="11" fill={C.ink}>{sub}</text>}
    </g>
  );
}
// the target's label never sits on a mark. Rule: a chart's call-out text may not overlap a bar, a line or a point. It tries, in order:
// right end above the line (the default), left end above, right end below, left end below; if every spot is taken it rises clear of
// the tallest mark under it. `marks` are the chart's obstacles as boxes [x1, x2, top, bottom] in plot units.
let _cv = null;
const textW = (t, size = 11, weight = 600) => { try { _cv = _cv || document.createElement("canvas").getContext("2d"); _cv.font = `${weight} ${size}px "Instrument Sans", sans-serif`; return _cv.measureText(t).width; } catch (e) { return t.length * size * 0.58; } };
export function placeLabel(label, y, marks, { x0, CW, top }, pad = 3) {
  const w = textW(label), H = 12; // cap height + descender at 11px
  const hits = (x1, ty) => marks.some(([a, b, t, bt]) => a < x1 + w + pad && b > x1 - pad && t < ty + 3 + pad && bt > ty - H + 3 - pad);
  const spots = [[CW - w, y - 9, "end"], [x0 + 4, y - 9, "start"], [CW - w, y + 15, "end"], [x0 + 4, y + 15, "start"]];
  for (const [x1, ty, a] of spots) if (ty - H > 0 && !hits(x1, ty)) return { x: a === "end" ? CW : x0 + 4, y: ty, anchor: a };
  // every spot is on a mark: lift it clear of the tallest mark under the right end
  const under = marks.filter(([a, b]) => a < CW && b > CW - w - pad), hi = under.length ? Math.min(...under.map((m) => m[2])) : y;
  return { x: CW, y: Math.max(H, Math.min(y - 9, hi - 6)), anchor: "end" };
}
// dotted target drawn left → right, then its dot lands; hovering the dot says what it is
// what a target line is, in its own period: never a generic "this month" on a December plan or a quarter's goal (Seth, Dec 16:
// "thinking through what we are actually showing them and how to contextualize everything"). The sample's month is October
export const targetSub = (label = "") => /^Plan/.test(label) ? "Where December 31 needs to land" : /^Goal/.test(label) ? "The quarter’s goal"
  : /^Needed/.test(label) ? "What November and December each need" : /^Ceiling/.test(label) ? "The most it should be" : /^Tolerance/.test(label) ? "As far off as it may go"
  : /^Pace/.test(label) ? "Where it should be by today" : "Where October needs to land";
function Target({ y, label, p, sub, marks = [] }) {
  const G = useContext(GeoCtx), { CW, x0 } = G;
  const d = win(p, 0.5, 0.85), dot = win(p, 0.8, 1);
  const [h, setH] = useState(false);
  const L = placeLabel(label, y, [...marks, [CW - 7, CW + 1, y - 4, y + 4]], G); // the target's own dot is a mark too
  return (
    <g>
      <line x1={x0} x2={lerp(x0, CW - 4, d)} y1={y} y2={y} stroke={C.target} strokeWidth="1" strokeDasharray="0.1 2.6" strokeLinecap="round" />
      <circle cx={CW - 3} cy={y} r={(h ? 4.5 : 3) * dot} fill={C.target} style={{ transition: "r .2s" }} />
      <circle cx={CW - 3} cy={y} r="10" fill="transparent" onPointerEnter={() => setH(true)} onPointerLeave={() => setH(false)} style={{ cursor: "default" }} />
      <DotTip x={CW - 3} y={y} title={label} sub={sub || targetSub(label)} show={h} />
      <text x={L.x} y={L.y} textAnchor={L.anchor} fontSize="11" fontWeight="600" fill={C.target} opacity={dot} stroke={C.paper} strokeWidth="3" paintOrder="stroke">{label}</text>
    </g>
  );
}
// the months under a chart, any count: the newest (the month to date) in navy; where they'd crowd (under 30px apart, 12 on a phone)
// every other one shows, the newest always, and a hovered one always
const Months = ({ p, labels = MONTHS, hov, now }) => { const { MX, base, pitch } = useContext(GeoCtx), L = labels.length - 1, Nw = now ?? L, every = pitch < 30 ? 2 : 1; return labels.map((m, i) => ((L - i) % every === 0 || hov === i || i === Nw) && (
  <text key={i} x={MX(i)} y={base + 15} textAnchor="middle" fontSize="11" fontWeight={i === Nw || hov === i ? 600 : 400} fill={i === Nw || hov === i ? C.navy : C.ink} opacity={win(p, 0, 0.3)} style={{ transition: "fill .2s" }}>{m}</text>
)); };
const topBar = (x, y, w, h, r = 3) => { r = Math.min(r, h, w / 2); return `M${x} ${y + h}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h}Z`; };

// ---------- hover for bar charts — same as ARR movement: hovered month stays, the rest dim, a tooltip rises from the bar
// only on the mark itself: a bar (a little slack around it), or a line point and the striped fill under it — never the empty space above
function useColumnHover(topOf, line = false) {
  const { CW, CH, x0, top, base, pitch, MX, bw, n = 6 } = useContext(GeoCtx);
  const [hov, setHov] = useGraceHover(180);
  const onMove = (e) => {
    const r = (e.currentTarget.querySelector("svg") || e.currentTarget).getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * CW, y = ((e.clientY - r.top) / r.height) * CH;
    const i = Math.floor((x - x0) / pitch);
    if (!(i >= 0 && i < n)) { setHov(null); return; }
    // a finger anywhere down a column reads it: on the phone you slide along the bars, short ones too (Seth, Dec 23)
    const t = topOf && e.pointerType !== "touch" ? topOf(i) : top, onX = true; // whole column across, so moving bar to bar never drops out in the gap
    setHov(onX && y >= t - (line ? 16 : 10) && y <= base + 2 ? i : null);
  };
  // a tap (a phone: no pointer hovered first) picks the column the finger landed in, anywhere down its height
  const colAt = (e) => { const r = (e.currentTarget.querySelector("svg") || e.currentTarget).getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * CW, y = ((e.clientY - r.top) / r.height) * CH, i = Math.floor((x - x0) / pitch);
    return i >= 0 && i < n && y >= top - 10 && y <= base + 2 ? i : null; };
  return [hov, onMove, () => setHov(null), setHov, colAt];
}
// tooltips sit just above the hovered bar and glide between months (no jump), so they always read as attached to their bar. It sits centred over its column and
// stops at the first and last columns' outer edges, so nothing spills out (overnight Dec 24: under a finger on a phone, "Week of Sep 28 ·
// 20 demos scheduled" ran off the screen, and at the ends it switched the side it hung from and jumped half its width as it glided).
function ColumnTip({ i, y, tip, hold }) {
  const { CW, CH, x0, top, base, pitch, MX, bw, n = 6 } = useContext(GeoCtx);
  const { D } = useContext(MotionCtx);
  const compact = CH < 200; // small charts (an opened heatmap square, the phone's) get the tip without its rows, stacked: when, then the number, then the one row worth a line
  const left = i == null ? 0 : MX(i);
  const el = useRef(null), lx = useMotionValue(0), lp = useMotionTemplate`${lx}%`, up = useRef(false);
  useLayoutEffect(() => { const e = el.current, box = e && e.offsetParent; if (i == null || !box) { up.current = false; return; }
    const W = box.clientWidth, w = e.offsetWidth, k = W / CW, a0 = (MX(0) - bw / 2) * k, a1 = (MX(n - 1) + bw / 2) * k, [lo, hi] = w <= a1 - a0 ? [a0, a1] : [0, W], at = clamp(left * k - w / 2, lo, Math.max(lo, hi - w)) + w / 2, to = (at / W) * 100;
    if (!up.current) { up.current = true; lx.jump(to); return; } if (Math.abs(lx.get() - to) < 0.01) return; const a = animate(lx, to, toMotion(D.tipFollow)); return () => a.stop(); }, [i, left, tip.title, CW]);
  return (
    <AnimatePresence>
      {i != null && (
        <motion.div className={`tip tip-level${compact ? " tip-compact" : ""}`} key="ctip" ref={el} onPointerEnter={() => hold && hold(i)} onPointerLeave={() => hold && hold(null)} initial={{ opacity: 0, scale: 0.94, y: 4, top: `${(y / CH) * 100}%` }}
          animate={{ opacity: 1, scale: 1, y: 0, top: `${(y / CH) * 100}%` }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.12 } }}
          transition={{ ...toMotion(D.tip), top: toMotion(D.tipFollow) }}
          style={{ left: lp, x: "-50%", translate: "0 calc(-100% - 8px)", transformOrigin: "50% 100%" }}>
          {compact
            ? <span className="tip-c"><em>{tip.eyebrow}</em><b>{tip.title}</b>{tip.rows && tip.rows.length > 0 && !/^everything else$/i.test(tip.rows[tip.rows.length - 1].k) && <span>{tip.rows[tip.rows.length - 1].k} {tip.rows[tip.rows.length - 1].v}</span>}</span>
            : <TipBody id={i} eyebrow={tip.eyebrow} title={tip.title} sub={tip.sub} rows={tip.rows} act={tip.act} />}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Monthly · bars (Total ARR, Felix ARR, Net new ARR)
// ghost: a mover row hovered beside the chart: { v: October without it, col, label }. October's bar shows the row's share
// (a gain or a part is the tinted top of the bar; a loss is the dashed box it took away) and a rule where October would be
export const MonthlyBars = (pr) => <FitAxis labels={pr.ticks.map(pr.fmt || String)} n={pr.vals.length + (pr.proj ? pr.proj.length : 0)}><MonthlyBarsIn {...pr} /></FitAxis>;
function MonthlyBarsIn({ p, vals, labels = MONTHS, proj = null, projLabels = null, lo, hi, ticks, fmt = (v) => String(v), tgt, tLabel, color, valFmt = fmt, better, ghost }) {
  const { CW, CH, x0, top, base, pitch, MX, bw } = useContext(GeoCtx);
  const { E, spread } = useContext(MotionCtx);
  // months still to come, drawn as the ARR chart draws its plan months (dotted outline on paper): where it lands at this rate, so a
  // forecast the page states is a forecast the chart shows (Seth, Dec 16: "how to contextualize everything")
  const P = proj || [], all = [...vals, ...P], labs = [...labels, ...(projLabels || [])];
  const [hov, onMove, onLeave, holdHov] = useColumnHover((i) => Y(all[i]));
  const Y = (v) => base - ((v - lo) / (hi - lo)) * (base - top);
  const mtd = mix(color, C.white, 0.45);
  // tgt: one number is one line for the year; a list is each month against its own, a coral mark over each bar (Seth, Dec 23: the real product drew
  // December's target across every month, so October looked like a miss when it had beaten its own)
  const tOf = (i) => (Array.isArray(tgt) ? tgt[i] : tgt), own = Array.isArray(tgt);
  const grid = ticks.filter((t) => t !== lo), N = vals.length, last = N - 1; // any count of months: the newest is the month to date
  return (
    <div className="mo-plot" onPointerMove={onMove} onPointerLeave={onLeave}>
    <svg viewBox={`0 0 ${CW} ${CH}`} className="mo-svg">
      <Axis ticks={ticks} Y={Y} fmt={fmt} b0={lo} p={p} />
      <g filter="url(#grain)">
        {vals.map((v, i) => {
          const g = E(stag(win(p, 0.05, 0.7), i, N, spread));
          const h = (base - Y(v)) * g;
          const on = ghost ? last : hov;
          return <path key={i} d={topBar(MX(i) - bw / 2, base - h, bw, h)} fill={i === last ? mtd : color} opacity={on != null && on !== i ? 0.45 : 1} style={{ transition: "opacity .25s" }} />;
        })}
      </g>
      {P.map((v, j) => { const i = N + j, g = E(stag(win(p, 0.05, 0.7), i, N + P.length, spread)), h = (base - Y(v)) * g;
        return <path key={`p${j}`} d={topBar(MX(i) - bw / 2 + 0.25, base - h + 0.25, bw - 0.5, Math.max(0, h - 0.25))} fill={C.paper} stroke={C.navy} strokeWidth="0.6" strokeDasharray="0.1 2.05" strokeLinecap="round" opacity={hov != null && hov !== i ? 0.45 : 1} style={{ transition: "opacity .25s" }} />; })}
      {vals.map((v, i) => {
        const g = E(stag(win(p, 0.05, 0.7), i, N, spread)), topY = base - (base - Y(v)) * g;
        return (
          <g key={i} pointerEvents="none" opacity={(ghost ? last : hov) != null && (ghost ? last : hov) !== i ? 0.45 : 1}>
            {grid.filter((t) => Y(t) > topY + 1).map((t) => <rect key={t} x={MX(i) - bw / 2} y={Y(t) - 0.375} width={bw} height="0.75" fill={C.paper} />)}
          </g>
        );
      })}
      {own ? <g>{tgt.map((t, i) => { if (t == null) return null; const w = bw + 8, g = win(p, 0.5 + (i / tgt.length) * 0.2, 0.8 + (i / tgt.length) * 0.2), L = i === tgt.length - 1;
          return <g key={`t${i}`} pointerEvents="none" opacity={hov != null && hov !== i ? 0.45 : 1} style={{ transition: "opacity .25s" }}><rect x={MX(i) - (w / 2) * g} y={Y(t) - 1} width={w * g} height="2" rx="1" fill={C.target} stroke={C.paper} strokeWidth="1" paintOrder="stroke" />
            {L && tLabel && <text x={Math.min(CW, MX(i) + w / 2)} y={Y(t) - 8} textAnchor="end" fontSize="11" fontWeight="600" fill={C.target} opacity={g} stroke={C.paper} strokeWidth="3" paintOrder="stroke">{tLabel}</text>}</g>; })}</g>
        : <Target y={Y(tgt)} label={tLabel} p={p} marks={all.map((v, i) => [MX(i) - bw / 2, MX(i) + bw / 2, Y(v), base])} />}
      {ghost && (() => { const x = MX(last) - bw / 2, yL = Y(vals[last]), yG = clamp(Y(ghost.v), top - 4, base), up = yG < yL;
        return <g pointerEvents="none">
          {up ? <rect x={x + 0.5} y={yG} width={bw - 1} height={yL - yG} rx="2" fill="none" stroke={ghost.col} strokeWidth="1" strokeDasharray="3 2" />
            : <rect x={x} y={yL} width={bw} height={yG - yL} fill={ghost.col} opacity="0.4" />}
          <line x1={x - 6} x2={x + bw + 6} y1={yG} y2={yG} stroke={ghost.col} strokeWidth="1.5" />
        </g>; })()}
      <Months p={p} labels={labs} now={last} hov={ghost ? last : hov} />
    </svg>
    {ghost ? <ColumnTip i={last} y={clamp(Math.min(Y(vals[last]), Y(ghost.v)), top, base) - 4} tip={ghost.tip} />
    : <ColumnTip hold={holdHov} i={hov} y={hov != null ? Y(all[hov]) : 0} tip={hov == null ? {} : {
      eyebrow: hov === last ? <><i className="tip-sw" style={{ background: mtd }} />{labels[last]} · month to date</> : hov > last ? <><i className="tip-sw" style={{ border: `0.75px dashed ${C.navy}` }} />{labs[hov]} · at this rate</> : labs[hov],
      title: valFmt(all[hov]),
      rows: [...(hov > 0 ? [{ k: `vs ${labs[hov - 1]}`, v: `${all[hov] >= all[hov - 1] ? "+" : "−"}${valFmt(Math.abs(all[hov] - all[hov - 1]))}`, vc: moveColor(all[hov] - all[hov - 1], better) }] : []), ...(tOf(hov) == null ? [] : [{ k: all[hov] >= tOf(hov) ? "Over target" : "To target", v: valFmt(Math.abs(tOf(hov) - all[hov])) }])],
    }} />}
    </div>
  );
}

// ---------- Company Health's bars at any count (a team page's weeks): the same grain, paper grid through the bars, hovered column
// stays and the rest dim, the same tip rising from the bar. A column can stack parts (each its own colour, bottom up); a soft column is
// the period still running (lighter, like October's month to date). Labels can be blank where the axis shouldn't repeat itself
// fig: a column's figure over it, where there are few enough to read (a team page's stages, teams.jsx)
export function Bars({ p, cols, lo = 0, hi, ticks, fmt = (v) => String(v), tgt, tLabel, now, sel, onPick, ask }) {
  const { CW, CH, x0, top, base, pitch, MX, bw } = useContext(GeoCtx);
  const { E, spread } = useContext(MotionCtx);
  const sum = (c) => c.parts.reduce((a, [v]) => a + v, 0);
  const Y = (v) => base - ((v - lo) / (hi - lo)) * (base - top);
  const [hov, onMove, onLeave, holdHov, colAt] = useColumnHover((i) => Y(sum(cols[i])));
  const grid = ticks.filter((t) => t !== lo), N = cols.length;
  const g = (i) => E(stag(win(p, 0.05, 0.7), i, N, spread));
  const lw = (i) => (cols[i] && cols[i].lab ? labW(String(cols[i].lab), 11, 600) + 2 : 0), at = now ?? sel ?? N - 1;
  // a label at either end that would run past the plot sits on that edge instead of centring over its column ("Organic Social" ran off a phone)
  const labX = (i) => { const h = lw(i) / 2, x = MX(i); return x + h > CW ? [CW, "end"] : x - h < 0 ? [0, "start"] : [x, "middle"]; };
  const span = (i) => { const [x, a] = labX(i), w = lw(i); return a === "end" ? [x - w, x] : a === "start" ? [x, x + w] : [x - w / 2, x + w / 2]; }; // where it's drawn, the ones held at an edge too
  const fits = (k) => cols.every((_, i) => i + k >= N || ((at - i) % k + k) % k !== 0 || (lw(i) + lw(i + k)) / 2 + 8 <= pitch * k);
  let step = 1; while (step < N && !fits(step)) step++;
  const tight = (i) => { const a = labX(i)[1], j = a === "end" ? i - step : i + step; return a !== "middle" && i !== at && cols[j] && (a === "end" ? span(j)[1] + 8 > span(i)[0] : span(i)[1] + 8 > span(j)[0]); }; // held at an edge, it has moved toward its neighbour: it steps aside when they'd touch
  const labOn = (i) => i === hov || (!tight(i) && !(hov != null && Math.abs(i - hov) < step) && ((at - i) % step + step) % step === 0);
  return (
    // K over a column asks about that column: the chart's name, the column's tip, and every figure in it for North to answer from
    <div className={`mo-plot${onPick ? " is-pick" : ""}`} onPointerMove={onMove} onPointerLeave={onLeave} onClick={(e) => { const i = hov ?? colAt(e); if (i != null && onPick) onPick(i, e); }}
      data-ask={ask || undefined} data-ask-p={ask && hov != null ? `${cols[hov].tip.eyebrow} · ${cols[hov].tip.title}` : undefined}
      data-ask-f={ask && hov != null ? `${ask}, ${cols[hov].tip.eyebrow}: ${cols[hov].tip.title}.${(cols[hov].tip.rows || []).filter((r) => r.k && r.v).map((r) => ` ${r.k}: ${r.v}.`).join("")}` : undefined}>
    <svg viewBox={`0 0 ${CW} ${CH}`} className="mo-svg">
      <Axis ticks={ticks} Y={Y} fmt={fmt} b0={lo} p={p} />
      <g filter="url(#grain)">
        {cols.map((c, i) => { let y0 = base; const k = g(i), segs = c.parts.filter(([v]) => v > 0), on = hov != null ? hov : sel;
          return <g key={i} opacity={on != null && on !== i ? 0.45 : 1} style={{ transition: "opacity .25s" }}>{segs.map(([v, col], j) => {
            const h = (base - Y(lo + v)) * k, y = y0 - h; y0 = y;
            const fill = c.soft ? mix(col, C.white, 0.45) : col;
            return j === segs.length - 1 ? <path key={j} d={topBar(MX(i) - bw / 2, y, bw, h)} fill={fill} /> : <rect key={j} x={MX(i) - bw / 2} y={y} width={bw} height={Math.max(0, h)} fill={fill} />; })}</g>; })}
      </g>
      {cols.map((c, i) => { const topY = base - (base - Y(sum(c))) * g(i);
        return <g key={i} pointerEvents="none" opacity={hov != null && hov !== i ? 0.45 : 1}>{grid.filter((t) => Y(t) > topY + 1).map((t) => <rect key={t} x={MX(i) - bw / 2} y={Y(t) - 0.375} width={bw} height="0.75" fill={C.paper} />)}</g>; })}
      {cols.map((c, i) => c.fig ? <text key={`f${i}`} x={MX(i)} y={Y(sum(c)) - 8} textAnchor="middle" fontSize="12" fontWeight="600" fill={C.navy} pointerEvents="none" opacity={win(p, 0.6, 0.95) * (hov != null && hov !== i ? 0.45 : 1)} style={{ transition: "opacity .25s" }}>{c.fig}</text> : null)}
      {tgt != null && <Target y={Y(tgt)} label={tLabel} p={p} marks={cols.map((c, i) => [MX(i) - bw / 2, MX(i) + bw / 2, Y(sum(c)), base])} />}
      {/* the labels never touch: where the columns are too close for every one (a phone's width), every other one (or third),
          counted from the week that's now; the column under the finger shows its own and its neighbours step aside */}
      {cols.map((c, i) => c.lab ? <text key={i} x={labX(i)[0]} y={base + 15} textAnchor={labX(i)[1]} fontSize="11" fontWeight={i === now || hov === i ? 600 : 400} fill={i === now || hov === i ? C.navy : C.ink} opacity={labOn(i) ? win(p, 0, 0.3) : 0} style={{ transition: "fill .2s, opacity .2s" }}>{c.lab}</text> : null)}
    </svg>
    <ColumnTip hold={holdHov} i={hov} y={hov != null ? Y(sum(cols[hov])) : 0} tip={hov == null ? {} : { ...cols[hov].tip, act: onPick ? (hov === sel ? "Showing below" : sel != null ? "Click to show this one" : "Click for the breakdown") : cols[hov].tip.act }} />
    </div>
  );
}

// ---------- Monthly · line on a zoomed axis (NRR) — Seth's striped line
// ghost (see MonthlyBars): the September → October step drawn again, dashed, to where October would be without the row
export const MonthlyLine = (pr) => <FitAxis labels={pr.ticks.map(pr.fmt || ((v) => `${v}%`))} n={pr.vals.length}><MonthlyLineIn {...pr} /></FitAxis>;
function MonthlyLineIn({ p, vals, labels = MONTHS, lo, hi, ticks, tgt, tLabel, color, fmt = (v) => `${v}%`, valFmt = (v) => `${v.toFixed(1)}%`, unit = "pts", better, ghost }) {
  const { CW, CH, x0, top, base, pitch, MX, bw } = useContext(GeoCtx);
  const Y = (v) => base - ((v - lo) / (hi - lo)) * (base - top);
  const pts = vals.map((v, i) => [MX(i), Y(v)]), last = vals.length - 1; // any count of months: the newest is the month to date
  const s = SWEEP(win(p, 0.05, 0.8)), sx = lerp(pts[0][0], pts[last][0], s);
  const at = (x) => { let k = 1; while (k < last && pts[k][0] < x) k++; const [xa, ya] = pts[k - 1], [xb, yb] = pts[k]; return ya + ((yb - ya) * (x - xa)) / (xb - xa); };
  const stripes = []; for (let x = pts[0][0] + 2; x < pts[last][0]; x += 4) stripes.push(x);
  const [hov, onMove, onLeave, holdHov] = useColumnHover((i) => Y(vals[i]), true);
  return (
    <div className="mo-plot" onPointerMove={onMove} onPointerLeave={onLeave}>
    <svg viewBox={`0 0 ${CW} ${CH}`} className="mo-svg">
      <Axis ticks={ticks} Y={Y} fmt={fmt} p={p} />
      <line x1={x0} x2={CW} y1={base} y2={base} stroke={C.edge} />
      <defs><clipPath id={`nrr-sweep-${CW}`}><rect x="0" y="0" width={sx} height={CH} /></clipPath></defs>
      <g clipPath={`url(#nrr-sweep-${CW})`}>
        {stripes.map((x) => <line key={x} x1={x} x2={x} y1={at(x)} y2={base} stroke={color} strokeOpacity="0.4" strokeWidth="0.5" />)}
        <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")} fill="none" stroke={color} strokeWidth="1.75" strokeLinejoin="round" />
      </g>
      {hov != null && <line x1={MX(hov)} x2={MX(hov)} y1={Y(vals[hov])} y2={base} stroke={color} strokeWidth="0.75" strokeDasharray="2 2" />}
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={(hov === i ? 4.5 : i === last ? 3.5 : 2.5) * (s >= 1 ? 1 : clamp((sx - x + 2) / 6))} fill={color} style={{ transition: "r .2s" }} />)}
      <Target y={Y(tgt)} label={tLabel} p={p} marks={[...pts.map(([x, y]) => [x - 5, x + 5, y - 5, y + 5]), ...pts.slice(1).flatMap(([xb, yb], k) => { const [xa, ya] = pts[k]; return Array.from({ length: 8 }, (_, j) => { const xm = xa + ((xb - xa) * (j + 0.5)) / 8, ym = ya + ((yb - ya) * (j + 0.5)) / 8; return [xm - 3, xm + 3, ym - 2, ym + 2]; /* only the line itself: the faint stripes under it can carry the label (it has a paper halo) */ }); })]} />
      {ghost && (() => { const [xp, yp] = pts[last - 1], [xl, yl] = pts[last], yG = clamp(Y(ghost.v), top - 4, base);
        return <g pointerEvents="none">
          <path d={`M${xp} ${yp}L${xl} ${yl}`} stroke={color} strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d={`M${xp} ${yp}L${xl} ${yG}`} stroke={ghost.col} strokeWidth="1.5" strokeDasharray="3 3" fill="none" />
          <circle cx={xl} cy={yG} r="4.5" fill={C.paper} stroke={ghost.col} strokeWidth="1.5" />
        </g>; })()}
      <Months p={p} labels={labels} hov={ghost ? last : hov} />
    </svg>
    {ghost ? <ColumnTip i={last} y={clamp(Math.min(pts[last][1], Y(ghost.v)), top, base) - 8} tip={ghost.tip} />
    : <ColumnTip hold={holdHov} i={hov} y={hov != null ? Y(vals[hov]) - 6 : 0} tip={hov == null ? {} : {
      eyebrow: hov === last ? `${labels[last]} · month to date` : labels[hov], title: valFmt(vals[hov]),
      rows: [...(hov > 0 ? [{ k: `vs ${labels[hov - 1]}`, v: `${vals[hov] >= vals[hov - 1] ? "+" : "−"}${Math.abs(vals[hov] - vals[hov - 1]).toFixed(1)} ${unit}`, vc: moveColor(vals[hov] - vals[hov - 1], better) }] : []), { k: vals[hov] >= tgt ? "Over target" : "To target", v: `${Math.abs(tgt - vals[hov]).toFixed(1)} ${unit}` }],
    }} />}
    </div>
  );
}

// ---------- Pace this month — actual (metric colour, stripes) vs the straight pace line to the month's target
export const PaceLine = (pr) => <FitAxis labels={pr.ticks.map(pr.fmt || String)}><PaceLineIn {...pr} /></FitAxis>;
// the sample's today is Oct 27; ?today=N draws the month as of another day, so a check can see the chart on the month's first and
// last days (Seth, Dec 16: "what would happen if it was a day over")
const TODAY = (() => { try { const v = +new URLSearchParams(location.search).get("today"); return v >= 2 && v <= 31 ? v : 27; } catch { return 27; } })();
function PaceLineIn({ p, start, tgt, now, lo, hi, ticks, fmt = (v) => String(v), color, wob = 0.03 }) {
  const { CW, CH, x0, top, base, pitch, MX, bw } = useContext(GeoCtx);
  const [hv, setHv] = useState(null);
  const Y = (v) => base - ((v - lo) / (hi - lo)) * (base - top);
  const DX = (d) => x0 + ((d - 1) / 30) * (CW - x0 - 6);
  const T = TODAY, L = T - 1; // today, and the last point's index
  const pts = []; for (let d = 1; d <= T; d++) pts.push([DX(d), Y(start + ((now - start) * (d - 1)) / L + (d > 1 && d < T ? wob * Math.sin(d * 0.9) : 0))]);
  // the dates under it: Today always shows; a date that would come within 8px of it gives way (Today and Oct 31 never touch)
  const dates = [[1, "Oct 1"], [8, "Oct 8"], [15, "Oct 15"], [22, "Oct 22"], [31, "Oct 31"]].filter(([d]) => d !== T).map(([d, t]) => ({ d, t, x: d === 31 ? CW : DX(d), a: d === 31 ? "end" : d === 1 ? "start" : "middle" }));
  const box = (o, w) => (o.a === "end" ? [o.x - w, o.x] : o.a === "start" ? [o.x, o.x + w] : [o.x - w / 2, o.x + w / 2]);
  const tw = labW("Today", 11, 600), now0 = { d: T, t: "Today", x: Math.min(CW - tw / 2, Math.max(x0 + tw / 2, DX(T))), a: "middle" }, nb = box(now0, tw); // inside the plot's ends
  const marks = [...dates.filter((o) => { const b = box(o, labW(o.t, 11, 400)); return b[1] < nb[0] - 8 || b[0] > nb[1] + 8; }), now0];
  const s = SWEEP(win(p, 0.1, 0.85)), sx = lerp(pts[0][0], pts[L][0], s);
  const pace = SWEEP(win(p, 0.02, 0.7));
  const at = (x) => { let k = 1; while (k < L && pts[k][0] < x) k++; const [xa, ya] = pts[k - 1], [xb, yb] = pts[k]; return ya + ((yb - ya) * (x - xa)) / (xb - xa); };
  const stripes = []; for (let x = pts[0][0] + 2; x < pts[L][0]; x += 4) stripes.push(x);
  const dot = win(p, 0.82, 1), tdot = win(p, 0.66, 0.8);
  return (
    <svg viewBox={`0 0 ${CW} ${CH}`} className="mo-svg">
      <Axis ticks={ticks} Y={Y} fmt={fmt} p={p} />
      <line x1={x0} x2={CW} y1={base} y2={base} stroke={C.edge} />
      <defs><clipPath id={`pace-sweep-${color.slice(1)}`}><rect x="0" y="0" width={sx} height={CH} /></clipPath></defs>
      <g clipPath={`url(#pace-sweep-${color.slice(1)})`}>
        {stripes.map((x) => <line key={x} x1={x} x2={x} y1={at(x)} y2={base} stroke={color} strokeOpacity="0.4" strokeWidth="0.5" />)}
        <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")} fill="none" stroke={color} strokeWidth="1.75" strokeLinejoin="round" />
      </g>
      <line x1={DX(1)} y1={Y(start)} x2={lerp(DX(1), DX(31), pace)} y2={lerp(Y(start), Y(tgt), pace)} stroke={C.pace} strokeWidth="1.25" />
      <circle cx={DX(31)} cy={Y(tgt)} r={(hv === "t" ? 4.5 : 3) * tdot} fill={C.target} style={{ transition: "r .2s" }} />
      <text x={CW} y={Y(tgt) - 10} textAnchor="end" fontSize="11" fontWeight="600" fill={C.target} opacity={tdot}>{fmt(tgt)} target</text>
      <circle cx={pts[L][0]} cy={pts[L][1]} r={(hv === "n" ? 5 : 3.5) * dot} fill={color} style={{ transition: "r .2s" }} />
      <circle cx={DX(31)} cy={Y(tgt)} r="10" fill="transparent" onPointerEnter={() => setHv("t")} onPointerLeave={() => setHv(null)} />
      <circle cx={pts[L][0]} cy={pts[L][1]} r="10" fill="transparent" onPointerEnter={() => setHv("n")} onPointerLeave={() => setHv(null)} />
      <DotTip x={DX(31)} y={Y(tgt)} title={`October target · ${fmt(tgt)}`} sub="The pace line runs straight to it" show={hv === "t"} />
      <DotTip x={pts[L][0]} y={pts[L][1]} title={`Today · ${fmt(now)}`} sub={`Pace by now ${fmt(start + ((tgt - start) * L) / 30)}`} show={hv === "n"} />
      {marks.map(({ d, t, x, a }) => (
        <text key={d} x={x} y={base + 15} textAnchor={a} fontSize="11" fontWeight={d === T ? 600 : 400}
          fill={d === T ? color : C.ink} opacity={win(p, 0, 0.3)}>{t}</text>
      ))}
    </svg>
  );
}

// ---------- By segment — one bar per segment, metric colour, lighter for the second
const tickV = (t) => 95 + t * 10; // NRR segment bars run 95% → 105%
export function Segments({ p, rows, scale, fmt, tick, tickLabel, note, color }) {
  const { E, spread } = useContext(MotionCtx);
  const [hv, setHv] = useState(null);
  return (
    <div className="mo-segs">
      {rows.map(([name, v, share], i) => {
        const g = E(stag(win(p, 0.08, 0.75), i, rows.length, spread));
        return (
          <div className="mo-seg" key={name}>
            <div className="mo-seg-t"><span>{name}</span><b>{fmt(v)}</b>{share && <em>{share}</em>}</div>
            <div className="mo-seg-bar">
              <i className="grain" style={{ width: `${scale(v) * 100 * g}%`, backgroundColor: i === 0 ? color : mix(color, C.white, 0.4) }} />
              {[25, 50, 75].map((q) => <u key={q} style={{ left: `${q}%` }} />)}
              {tick != null && (
                <s style={{ left: `${tick * 100}%`, transform: `translateX(-50%) scale(${win(p, 0.7, 0.9) * (hv === i ? 1.25 : 1)})` }} onPointerEnter={() => setHv(i)} onPointerLeave={() => setHv(null)}>
                  <span className={`seg-tip${hv === i ? " is-on" : ""}`}><b>{tickLabel}</b><em>{name} {v >= tickV(tick) ? `is ${(v - tickV(tick)).toFixed(1)} pts above` : `is ${(tickV(tick) - v).toFixed(1)} pts under`}</em></span>
                </s>
              )}
            </div>
          </div>
        );
      })}
      {note && <p className="mo-note">{note}</p>}
    </div>
  );
}

// ---------- By kind — new business + expansion stack up from $0, the solid part ends at net, churn is the dashed slice above
export const ByKind = (pr) => <FitAxis labels={["$0", "$1M", "$2M"]}><ByKindIn {...pr} /></FitAxis>;
function ByKindIn({ p, data }) {
  const { CW, CH, x0, top, base, pitch, MX, bw } = useContext(GeoCtx);
  const { E, spread } = useContext(MotionCtx);
  const [hov, onMove, onLeave, holdHov] = useColumnHover((i) => Y(data[i][0] + data[i][1]));
  const f = (v) => `$${Math.abs(v).toFixed(2)}M`;
  const lo = 0, hi = 2.5, Y = (v) => base - ((v - lo) / (hi - lo)) * (base - top);
  return (
    <div className="mo-plot" onPointerMove={onMove} onPointerLeave={onLeave}>
    <svg viewBox={`0 0 ${CW} ${CH}`} className="mo-svg">
      <Axis ticks={[0, 1, 2]} Y={Y} fmt={(v) => (v ? `$${v}M` : "$0")} b0={0} p={p} />
      {data.map(([nb, ex, cu], i) => {
        const oct = i === 5, x = MX(i) - 22, net = nb + ex - cu;
        const a = E(stag(win(p, 0.05, 0.55), i, 6, spread)), b = E(stag(win(p, 0.3, 0.75), i, 6, spread)), c = stag(win(p, 0.6, 0.95), i, 6, spread);
        const yNb = lerp(base, Y(nb), a), yNet = lerp(Y(nb), Y(net), b);
        return (
          <g key={i} opacity={(oct ? 0.62 : 1) * (hov != null && hov !== i ? 0.45 : 1)} style={{ transition: "opacity .25s" }}>
            <g filter="url(#grain)">
              <rect x={x} y={yNb} width="44" height={base - yNb} fill={SERIES[0]} />
              {b > 0 && <rect x={x} y={yNet} width="44" height={Math.max(0, Y(nb) - yNet)} fill={SERIES[1]} />}
            </g>
            <path d={topBar(x + 0.5, Y(nb + ex), 43, Y(net) - Y(nb + ex))} fill={C.paper} stroke={C.alert} strokeWidth="1" strokeDasharray="3 3"
              opacity={c} transform={`translate(0 ${(1 - c) * 6})`} />
          </g>
        );
      })}
      <Months p={p} hov={hov} />
    </svg>
    <ColumnTip hold={holdHov} i={hov} y={hov != null ? Y(data[hov][0] + data[hov][1]) : 0} tip={hov == null ? {} : {
      eyebrow: hov === 5 ? "Oct · month to date" : MONTHS[hov],
      title: `${f(data[hov][0] + data[hov][1] - data[hov][2])} net`,
      rows: [{ c: SERIES[0], k: "New business", v: "+" + f(data[hov][0]) }, { c: SERIES[1], k: "Expansion", v: "+" + f(data[hov][1]) }, { c: C.alert, k: "Churn", v: "−" + f(data[hov][2]) }],
    }} />
    </div>
  );
}
