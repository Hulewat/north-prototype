// A metric against its pace, drawn as the chat's ring (94 grained wedges, the rest in warm grey) so a report opened in Work
// reads in the same hand as the charts North answers with. Hover grows the filled wedges outward in a ripple from where you
// came in, steps the other rings back, and the line under the ring turns from what it is into where it stands
import React, { useEffect, useMemo, useState } from "react";
import { C, clamp, stag } from "./lib.js";

const N = 94, R = 100, SW = 66.77, ri = R - SW / 2, ro = R + SW / 2, gap = 1.28 / R, step = (Math.PI * 2) / N, VB = ro + 14;
const WEDGE = (() => { const h = (step - gap) / 2, P = (r, a) => `${(r * Math.sin(a)).toFixed(2)} ${(-r * Math.cos(a)).toFixed(2)}`;
  return `M${P(ri, -h)}L${P(ro, -h)}A${ro} ${ro} 0 0 1 ${P(ro, h)}L${P(ri, h)}A${ri} ${ri} 0 0 0 ${P(ri, -h)}Z`; })();
const mixHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",")})`; };
const num = (s) => parseFloat(String(s).replace(/[^0-9.]/g, ""));

// a report row [label, value, note] as a share of where it should be, or null when the row isn't a "how far along" number
export function gaugeOf([l, v, note = ""]) {
  let m = note.match(/(\d+(?:\.\d+)?)% of (pace|target)/);
  if (m) return { l, v, note, f: +m[1] / 100 };
  m = note.match(/^target ([\d.,]+)(%?)$/);
  if (m && !/d$/.test(v) && !isNaN(num(v))) return { l, v, note, f: num(v) / num(m[1]) };
  m = note.match(/^(\d+(?:\.\d+)?)× the/);
  if (m) return { l, v, note, f: +m[1] };
  m = note.match(/over the ([\d.]+)d ceiling/);
  if (m && !isNaN(num(v))) return { l, v, note, f: num(m[1]) / num(v) };
  return null;
}
export const gaugesIn = (doc) => { const kv = (doc.body || []).find(([k]) => k === "kv"); return kv ? kv[1].map(gaugeOf).filter(Boolean) : []; };

function Ring({ g, i, p, on, dim, setOn }) {
  const [org, setOrg] = useState(0), f = clamp(g.f, 0, 1), lit = Math.round(f * N), col = g.f < 0.5 ? C.alert : C.purple; // under half of pace is behind: berry, never the target's salmon (Seth, Dec 25)
  const pct = `${Math.round(g.f * 100)}%`;
  const move = (e) => { const b = e.currentTarget.getBoundingClientRect(), s = b.width / (2 * VB);
    const dx = (e.clientX - b.left) / s - VB, dy = (e.clientY - b.top) / s - VB;
    if (!on) { setOrg(Math.floor((((Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2)) * N) % N); setOn(i); } };
  const wedges = (from, to, fill, part) => { const out = []; for (let k = from; k < to; k++) {
    const t = stag(p, k, N, 0.7), e = 1 - Math.pow(1 - t, 3), c = part ? mixHex(C.tray, fill, Math.min(1, t * 1.6)) : fill;
    out.push(<g key={k} transform={`rotate(${((k + 0.5) * 360) / N})`}><g style={{ transform: `scaleY(${0.35 + 0.65 * e})`, transformBox: "fill-box", transformOrigin: "50% 100%" }}>
      <path className="cc-wedge" d={WEDGE} fill={c} style={{ "--d": Math.abs(k - org) }} /></g></g>); } return out; };
  return (
    <figure className={`gr${on ? " is-on" : ""}${dim ? " is-dim" : ""}`} onPointerEnter={move} onPointerMove={move} onPointerLeave={() => setOn(null)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} tabIndex={0}
      aria-label={`${g.l}: ${g.v}, ${g.note}`}>
      <svg viewBox={`${-VB} ${-VB} ${2 * VB} ${2 * VB}`} aria-hidden="true">
        <circle r={ri + SW / 2 + 0.5} fill={C.paper} />
        <g className={`cc-ring-part${on ? " is-on" : ""}`} filter="url(#grain)">{wedges(0, lit, col, true)}</g>
        <g className="cc-ring-part" filter="url(#grain)">{wedges(lit, N, C.tray, false)}</g>
        <text className="gr-n" y="14" textAnchor="middle" fill={col}>{pct}</text>
      </svg>
      <figcaption><b>{g.l}</b><span><em className={on ? "" : "is-show"}>{g.v}</em><em className={on ? "is-show" : ""}>{g.note}</em></span></figcaption>
    </figure>);
}
// the report's numbers as rings, two up; they come on together once the page has opened
export function GaugeGrid({ gauges }) {
  const [on, setOn] = useState(null), [p, setP] = useState(0);
  useEffect(() => { let raf, t0; const tick = (t) => { t0 ??= t; const q = clamp((t - t0 - 250) / 1100); setP(q); if (q < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, []);
  return <div className={`grg${gauges.length > 4 ? " is-3" : ""}`}>{gauges.map((g, i) => <Ring key={g.l} g={g} i={i} p={p} on={on === i} dim={on != null && on !== i} setOn={setOn} />)}</div>;
}
