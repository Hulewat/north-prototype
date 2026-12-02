// North Mobile · ARR movement, opened from Home's chart. The same page as desktop's (arr.jsx), in the same order: the sentence
// for what's selected, the two filters, the ledger, Home's chart at full width, Total ARR against Felix ARR, the fine print.
// The ledger keeps every line and every month: the row names stay put on the left and the months scroll under your thumb,
// landing on the months that matter now (the live month and what's left of the year). Tap a row name to read along it,
// tap a month to read down it. All figures come from arr-data.js, the source desktop reads (sample data).
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { arrData, SEGS, YEARS, MONTHS, MONTHS_L } from "./arr-data.js";
import { leadFor, statusFor, ROWS, MORE, fmt, fM } from "./arr.jsx";
import { ArrBars, usePlay, useScrub, Flag, st } from "./mchat.jsx";

const NAVY = "#093555", FELIX = "#7a5cd0", EASE = [0.22, 1, 0.36, 1];

// a filter: the value as a quiet pill; its options open out of it, each with its figure on the right (as on desktop)
function Pick({ value, options, onPick }) {
  const [o, setO] = useState(false), ref = useRef(null);
  useEffect(() => { if (!o) return; const f = (e) => { if (!ref.current?.contains(e.target)) setO(false); }; addEventListener("pointerdown", f, true); return () => removeEventListener("pointerdown", f, true); }, [o]);
  const cur = options.find((x) => x[0] === value) || options[0];
  return (
    <div className="ma-pick" ref={ref}>
      <button type="button" className={`ma-pick-b${o ? " is-open" : ""}`} aria-expanded={o} onClick={() => setO((v) => !v)}>
        <span>{cur[1]}</span><svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1.5 3 4 5.5 6.5 3" /></svg></button>
      <AnimatePresence>{o && <motion.div className="ma-pick-m" role="listbox" initial={{ opacity: 0, scale: 0.96, y: -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }} transition={{ duration: 0.22, ease: EASE }}>
        {options.map(([k, l, n]) => <button key={k} type="button" role="option" aria-selected={k === value} className={k === value ? "is-on" : ""} onClick={() => { onPick(k); setO(false); }}><span>{l}</span>{n && <em>{n}</em>}</button>)}
      </motion.div>}</AnimatePresence>
    </div>);
}

// the ledger: every line of the movement, every month
function Ledger({ d }) {
  const wrap = useRef(null), [on, setOn] = useState(null); // { row: k } | { col: c }
  const cols = d.cols, more = MORE.filter((r) => d[r.k].some((v) => v != null));
  const live = cols.findIndex((c) => c.g === "live"), lastAct = cols.reduce((a, c, i) => (c.g !== "plan" ? i : a), -1);
  // land on now: the live month (or the last measured one) with the rest of the year to its right
  useLayoutEffect(() => { const w = wrap.current; if (!w) return; const focus = live >= 0 ? live : lastAct >= 0 ? lastAct : 0;
    // start on the last close, then now, then what's next; the rest of the year peeks in from the right
    const head = w.querySelector("thead th"), ths = [...w.querySelectorAll("thead th[data-c]")], first = ths[Math.max(0, focus - 1)]; if (!head || !first) return;
    w.scrollLeft = Math.max(0, first.offsetLeft - head.offsetWidth); }, []);
  const hc = on && on.col != null ? on.col : null, hr = on && on.row ? on.row : null;
  const cls = (c) => `${cols[c].g === "live" ? "is-live" : cols[c].g === "plan" ? "is-plan" : ""}${hc === c ? " is-hi" : ""}`;
  const tapCol = (c) => setOn((o) => (o && o.col === c ? null : { col: c })), tapRow = (k) => setOn((o) => (o && o.row === k ? null : { row: k }));
  const spark = (r) => {
    const pts = d[r.k].map((v, i) => [i, v == null ? null : r.neg ? -Math.abs(v) : v]).filter(([, v]) => v != null); if (pts.length < 2) return null;
    const vs = pts.map(([, v]) => v), mx = Math.max(...vs), mn = Math.min(...vs), X = (i) => 2 + i * 5.1, Y = (v) => 14 - ((v - mn) / (mx - mn || 1)) * 11;
    const meas = pts.filter(([i]) => i <= lastAct), plan = pts.filter(([i]) => (lastAct < 0 ? true : i >= lastAct));
    const dd = (q) => q.map(([i, v], k) => `${k ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
    return <svg width="60" height="16" viewBox="0 0 60 16" aria-hidden="true">
      {meas.length > 1 && <path d={dd(meas)} fill="none" stroke={NAVY} strokeOpacity=".55" strokeWidth="1" strokeLinejoin="round" />}
      {plan.length > 1 && <path d={dd(plan)} fill="none" stroke={NAVY} strokeOpacity=".4" strokeWidth="1" strokeDasharray="1 2.5" strokeLinecap="round" />}
      {hc != null && d[r.k][hc] != null && <circle cx={X(hc)} cy={Y(r.neg ? -Math.abs(d[r.k][hc]) : d[r.k][hc])} r="2" fill={NAVY} />}</svg>; };
  let n = 0;
  const row = (r) => <tr key={r.k} style={{ "--i": n++ }} className={`${r.in ? "is-in" : ""}${r.total ? " is-total" : ""}${r.neg ? " is-neg" : ""}${hr === r.k ? " is-hr" : ""}`}>
    <th scope="row" onClick={() => tapRow(r.k)}><span>{r.l}</span><small>{r.u === "%" ? "%" : r.u === "K" ? "$K" : "$M"}</small></th>
    {d[r.k].map((v, c) => <td key={c} className={cls(c)} onClick={() => tapCol(c)}>{fmt(r.u, v, r.neg)}</td>)}<td className="ma-trend">{spark(r)}</td></tr>;
  return (
    <div className="ma-tbl-wrap" ref={wrap}>
      <table className="ma-tbl">
        <thead><tr style={{ "--i": n++ }}><th scope="col"><span className="sr-only">{d.year}</span></th>
          {cols.map((c, i) => <th key={c.k} data-c={i} scope="col" className={cls(i)} onClick={() => tapCol(i)}>{MONTHS[i]}{c.g !== "act" && <small>{c.g === "live" ? "to date" : "plan"}</small>}</th>)}<th scope="col" className="ma-trend">Trend</th></tr></thead>
        <tbody>{ROWS.map(row)}</tbody>
        {more.length > 0 && <tbody><tr className="ma-sec" style={{ "--i": n++ }}><th scope="row">{more.some((r) => r.k === "felix") ? "Felix and retention" : "Retention"}</th><td colSpan={cols.length + 1} /></tr>{more.map(row)}</tbody>}
      </table>
    </div>);
}

// Total ARR against Felix ARR: two lines over hatched fields, measured solid, plan dotted, where each is now and where each
// ends the year. Press and drag to read a month
function TotalFelix({ d, onAsk }) {
  const W = 353, H = 196, x0 = 44, x1 = W - 62, top = 12, base = H - 28;
  const hasF = d.felix.some((v) => v != null);
  const mx = Math.max(...d.end, ...(hasF ? d.felix.filter((v) => v != null) : [])), step = [0.5, 1, 2, 5, 10].find((s) => mx / s <= 5) || 10, hiV = Math.ceil((mx * 1.04) / step) * step;
  const X = (i) => x0 + (i / 11) * (x1 - x0), Y = (v) => base - (v / hiV) * (base - top);
  const ticks = []; for (let v = 0; v <= hiV + 1e-9; v += step) ticks.push(+v.toFixed(2));
  const lastAct = d.cols.reduce((a, c, i) => (c.g !== "plan" ? i : a), -1), liveI = d.cols.findIndex((c) => c.g === "live");
  const pts = (arr) => arr.map((v, i) => (v == null ? null : [i, v])).filter(Boolean);
  const P = (q) => q.map(([i, v], k) => `${k ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("");
  const area = (q) => (q.length < 2 ? "" : P(q) + `L${X(q[q.length - 1][0])} ${base}L${X(q[0][0])} ${base}Z`);
  const Tp = pts(d.end), Fp = hasF ? pts(d.felix) : [];
  const split = (q) => ({ meas: q.filter(([i]) => i <= lastAct), plan: q.filter(([i]) => lastAct < 0 || i >= lastAct) });
  const Ts = split(Tp), Fs = split(Fp), planX = lastAct >= 0 && lastAct < 11 ? X(lastAct) : lastAct < 0 ? x0 : null;
  const stripes = []; for (let x = x0 + 2; x < x1; x += 3) stripes.push(x);
  const id = `mtf-${d.seg}-${d.year}`, p = usePlay(), sweep = x0 + (x1 - x0 + 70) * st(p, 0, 1, 0);
  const s = useScrub(12, (e, r) => Math.max(0, Math.min(11, Math.round(((((e.clientX - r.left) / r.width) * W) - x0) / (x1 - x0) * 11))));
  const hi = s.reading, g = hi != null ? d.cols[hi].g : null;
  const lab = (i) => `${MONTHS[i]}${g === "live" ? " so far" : g === "plan" ? " plan" : ""} · ${fM(d.end[i])}${hasF && d.felix[i] != null ? ` · Felix ${fM(d.felix[i])}` : ""}`;
  return (
    <div className="nmc-plotwrap">
      <div className="nmc-arr ma-tf" {...s.bind} style={{ height: H }}>
        <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} aria-label={`Total ARR and Felix ARR by month, ${d.year}`}>
          <defs>
            <clipPath id={`${id}-sw`}><rect x={0} y={0} height={H} width={sweep} /></clipPath>
            <clipPath id={`${id}-t`}><path d={area(Tp)} /></clipPath>
            {hasF && <clipPath id={`${id}-f`}><path d={area(Fp)} /></clipPath>}
          </defs>
          {ticks.map((v) => <g key={v}><rect x={x0} y={Y(v) - 0.25} width={x1 - x0} height={v === 0 ? 1 : 0.5} fill={v === 0 ? "#d3d3d3" : "#e2e2e2"} />
            <text x={x0 - 8} y={Y(v) + 4} textAnchor="end" fontSize="11" fontWeight="500" fill="#8a8a8a">{v === 0 ? "$0" : step < 1 ? `$${v.toFixed(1)}M` : `$${v}M`}</text></g>)}
          <g clipPath={`url(#${id}-sw)`}>
            <g clipPath={`url(#${id}-t)`}>{stripes.map((x) => <line key={x} x1={x} x2={x} y1={top} y2={base} stroke={NAVY} strokeOpacity={planX != null && x > planX ? 0.16 : 0.35} strokeWidth="0.5" />)}</g>
            {hasF && <g clipPath={`url(#${id}-f)`}><rect x={x0} y={top} width={x1 - x0} height={base - top} fill="#fefbf9" />
              {stripes.map((x) => <line key={x} x1={x} x2={x} y1={top} y2={base} stroke={FELIX} strokeOpacity={planX != null && x > planX ? 0.28 : 0.62} strokeWidth="0.6" />)}</g>}
            {Ts.plan.length > 1 && <path d={P(Ts.plan)} fill="none" stroke={NAVY} strokeWidth="1.25" strokeDasharray="0.1 3" strokeLinecap="round" />}
            {Ts.meas.length > 1 && <path d={P(Ts.meas)} fill="none" stroke={NAVY} strokeWidth="1.25" strokeLinejoin="round" />}
            {hasF && Fs.plan.length > 1 && <path d={P(Fs.plan)} fill="none" stroke={FELIX} strokeWidth="1.25" strokeDasharray="0.1 3" strokeLinecap="round" />}
            {hasF && Fs.meas.length > 1 && <path d={P(Fs.meas)} fill="none" stroke={FELIX} strokeWidth="1.25" strokeLinejoin="round" />}
            {lastAct >= 0 && <><circle cx={X(lastAct)} cy={Y(d.end[lastAct])} r="4" fill={NAVY} stroke="#fefbf9" strokeWidth="1.5" />
              {hasF && d.felix[lastAct] != null && <circle cx={X(lastAct)} cy={Y(d.felix[lastAct])} r="4" fill={FELIX} stroke="#fefbf9" strokeWidth="1.5" />}</>}
            <circle cx={X(11)} cy={Y(d.end[11])} r="3" fill={lastAct >= 11 ? NAVY : "#fefbf9"} stroke={NAVY} strokeWidth="1.5" />
            <text x={X(11) + 8} y={Y(d.end[11]) + 4} fontSize="11.5" fontWeight="600" fill={NAVY}>{fM(d.end[11])}</text>
            {hasF && d.felix[11] != null && <><circle cx={X(11)} cy={Y(d.felix[11])} r="3" fill={lastAct >= 11 ? FELIX : "#fefbf9"} stroke={FELIX} strokeWidth="1.5" />
              <text x={X(11) + 8} y={Y(d.felix[11]) + 4} fontSize="11.5" fontWeight="600" fill={FELIX}>{fM(d.felix[11])}</text></>}
          </g>
          {hi != null && <g pointerEvents="none"><line x1={X(hi)} x2={X(hi)} y1={top} y2={base} stroke={NAVY} strokeWidth="0.5" strokeDasharray="2 2" />
            <circle cx={X(hi)} cy={Y(d.end[hi])} r="3.5" fill="#fefbf9" stroke={NAVY} strokeWidth="1.5" />
            {hasF && d.felix[hi] != null && <circle cx={X(hi)} cy={Y(d.felix[hi])} r="3.5" fill="#fefbf9" stroke={FELIX} strokeWidth="1.5" />}</g>}
          {MONTHS.map((m, i) => <text key={m} x={X(i)} y={H - 8} textAnchor="middle" fontSize="10" fontWeight={i === liveI || hi === i ? 600 : 400} fill={i === liveI || hi === i ? NAVY : "#535353"}>{m[0]}</text>)}
        </svg>
        {hi != null && <Flag x={X(hi)} W={W} tone="read" text={lab(hi)} ask={s.held != null} onAsk={() => onAsk({ quote: `Total and Felix ARR · ${lab(hi)}` })} />}
      </div>
      <p className="nmc-legend"><span><i className="is-end" />Total ARR</span>{hasF && <span><i className="is-felix" />Felix ARR</span>}{d.cols.some((c) => c.g === "plan") && <span><i className="is-plan" />Plan</span>}</p>
    </div>);
}

export function ArrBody({ onAsk, head }) {
  const [seg, setSeg] = useState("all"), [year, setYear] = useState("2026");
  const d = arrData(seg, year), key = `${seg}-${year}`;
  const segOpts = SEGS.map(([k, l]) => { const x = arrData(k, year); return [k, l, fM(year === "2026" ? x.end[9] : x.end[11])]; });
  const yearOpts = YEARS.map(([k, l]) => [k, l, `${k === "2027" ? "Plan " : ""}${fM(arrData(seg, k).end[11])}`]);
  const swap = { initial: { opacity: 0, y: 4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }, transition: { duration: 0.4, ease: EASE } };
  return (<>
    {head || <h3>ARR movement</h3>}
    <AnimatePresence mode="wait" initial={false}><motion.p key={key} className="nmc-full-sub" {...swap}>{leadFor(d)}</motion.p></AnimatePresence>
    <div className="ma-bar"><Pick value={seg} onPick={setSeg} options={segOpts} /><Pick value={year} onPick={setYear} options={yearOpts} /></div>
    <AnimatePresence mode="wait" initial={false}><motion.p key={key} className="ma-st" {...swap}>{statusFor(d)} · sample data</motion.p></AnimatePresence>
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={key} initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }}>
        <Ledger d={d} />
        <section className="ma-sec-b"><h5>Ending ARR by month</h5><ArrBars d={d} full noBig onAsk={onAsk} /></section>
        <section className="ma-sec-b"><h5>Total ARR and Felix ARR</h5><TotalFelix d={d} onAsk={onAsk} /></section>
        <p className="nmc-src">Sample data. {year === "2026" ? "September is the latest close; October moves all day until it closes. " : ""}{year !== "2025" ? "Plan months are targets, not projections." : "The year is closed."}</p>
      </motion.div>
    </AnimatePresence>
  </>);
}
