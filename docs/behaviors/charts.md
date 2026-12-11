# Charts

Each note: what it does, then where. Read the linked line for exact values.

## open-charts.jsx

- Charts for an opened key metric. One grammar for every lens (from the Figma lens grid, 650:1350): 641-wide plot, $ axis at x 44, baseline at 168, metric colour carried from its card, target = dotted salmon line ending in a small salmon dot, October = lighter (month to date). — [L4](../../source/src/open-charts.jsx#L4) `import React, { createContext, useContext, useState } from "react";`
- geometry travels by context so the same charts can draw at another size (e.g. inside an opened heatmap square) — [L12](../../source/src/open-charts.jsx#L12) `export const geo = (cw = 641, ch = 190, n = 6) => { const x0 = 44, pitch = (cw - x0) / n; `
- month-over-month: green when it moved the good way, red when it moved the bad way (lower-is-better metrics flip) — [L20](../../source/src/open-charts.jsx#L20) `const UP = "#0b7d6b", DOWN = "#9b1b5a";`
- small hover card for dots, drawn in the chart itself so it sits right against the mark it explains — [L34](../../source/src/open-charts.jsx#L34) `export function DotTip({ x, y, title, sub, show, align = "end" }) {`
- the target's label never sits on a mark. Rule: a chart's call-out text may not overlap a bar, a line or a point. It tries, in order: right end above the line (the default), left end above, right end below, left end below; if every spot is taken it rises clear of the tallest mark under it. `marks` are the chart's obstacles as boxes [x1, x2, top, bottom] in plot units. — [L51](../../source/src/open-charts.jsx#L51) `let _cv = null;`
- every spot is on a mark: lift it clear of the tallest mark under the right end — [L59](../../source/src/open-charts.jsx#L59) `const under = marks.filter(([a, b]) => a < CW && b > CW - w - pad), hi = under.length ? Ma`
- dotted target drawn left → right, then its dot lands; hovering the dot says what it is — [L63](../../source/src/open-charts.jsx#L63) `function Target({ y, label, p, sub, marks = [] }) {`
- the target's own dot is a mark too — [L67](../../source/src/open-charts.jsx#L67) `const L = placeLabel(label, y, [...marks, [CW - 7, CW + 1, y - 4, y + 4]], G); // the targ`
- hover for bar charts — same as ARR movement: hovered month stays, the rest dim, a tooltip rises from the bar only on the mark itself: a bar (a little slack around it), or a line point and the striped fill under it — never the empty space above — [L85](../../source/src/open-charts.jsx#L85) `function useColumnHover(topOf, line = false) {`
- whole column across, so moving bar to bar never drops out in the gap — [L93](../../source/src/open-charts.jsx#L93) `const t = topOf ? topOf(i) : top, onX = true; // whole column across, so moving bar to bar`
- tooltips sit just above the hovered bar and glide between months (no jump), so they always read as attached to their bar. The first and last columns align to their outer edge so nothing spills out. — [L99](../../source/src/open-charts.jsx#L99) `function ColumnTip({ i, y, tip, hold }) {`
- small charts (an opened heatmap square) get a one-line tip that fits the headroom — [L102](../../source/src/open-charts.jsx#L102) `const first = i === 0, last = i === n - 1, compact = CH < 200; // small charts (an opened `
- K over a column asks about that column: the chart's name, the column's tip, and every figure in it for North to answer from — [L184](../../source/src/open-charts.jsx#L184) `<div className={'mo-plot${onPick ? " is-pick" : ""}'} onPointerMove={onMove} onPointerLeav`
- Monthly · line on a zoomed axis (NRR) — Seth's striped line ghost (see MonthlyBars): the September → October step drawn again, dashed, to where October would be without the row — [L208](../../source/src/open-charts.jsx#L208) `export function MonthlyLine({ p, vals, lo, hi, ticks, tgt, tLabel, color, fmt = (v) => '${`
- only the line itself: the faint stripes under it can carry the label (it has a paper halo) — [L228](../../source/src/open-charts.jsx#L228) `<Target y={Y(tgt)} label={tLabel} p={p} marks={[...pts.map(([x, y]) => [x - 5, x + 5, y - `
- Pace this month — actual (metric colour, stripes) vs the straight pace line to the month's target — [L247](../../source/src/open-charts.jsx#L247) `export function PaceLine({ p, start, tgt, now, lo, hi, ticks, fmt = (v) => String(v), colo`
- By segment — one bar per segment, metric colour, lighter for the second — [L284](../../source/src/open-charts.jsx#L284) `const tickV = (t) => 95 + t * 10; // NRR segment bars run 95% → 105%`
- NRR segment bars run 95% → 105% — [L284](../../source/src/open-charts.jsx#L284) `const tickV = (t) => 95 + t * 10; // NRR segment bars run 95% → 105%`
- By kind — new business + expansion stack up from $0, the solid part ends at net, churn is the dashed slice above — [L313](../../source/src/open-charts.jsx#L313) `export function ByKind({ p, data }) {`

## visuals.jsx

- The six board detail visuals. Geometry is taken from the Figma trial frame (Board details · gradient + purple, node 586:1230): every chart lives in a 723×207 space, the same as the Figma "Visual" frame. — [L4](../../source/src/visuals.jsx#L4) `import React, { useContext, useEffect, useRef, useState, createContext } from "react";`
- line sweeps: leave with pace, arrive with a long ease — [L9](../../source/src/visuals.jsx#L9) `const SWEEP = bezier([0.5, 0, 0.2, 1]);`
- piano-key field: every tick is its own spring; the cursor presses a soft bump into the row (gaussian in px), so neighbours rise less and settle back after the cursor passes. — [L22](../../source/src/visuals.jsx#L22) `export function useKeyField(n, pitch, centerPx) {`
- tooltip body: lines arrive one after another; when the target changes, the old lines lift away and the new ones rise in — [L55](../../source/src/visuals.jsx#L55) `const tipLine = { hide: { opacity: 0, y: 5, filter: "blur(2px)" }, show: { opacity: 1, y: `
- act: what clicking does, when it isn't asking North (a team chart's column opens its breakdown) — [L57](../../source/src/visuals.jsx#L57) `export function TipBody({ id, eyebrow, title, rows, act }) {`
- act false: a tip that isn't under the pointer (a mover's ghost) has nothing to click — [L72](../../source/src/visuals.jsx#L72) `{act === false ? null : act ? <motion.div className="tip-ask is-act" variants={tipLine} tr`
- shared frame: SVG + pointer → viewBox coords + HTML tooltip — [L79](../../source/src/visuals.jsx#L79) `export function VisualFrame({ label, pick, children }) {`
- 1 · Booked ARR — ticks v2 — [L128](../../source/src/visuals.jsx#L128) `export function BookedTicks({ p }) {`
- booked is one solid colour (no ramp); salmon is only pace's own tick — [L161](../../source/src/visuals.jsx#L161) `const col = C.purple; // booked is one solid colour (no ramp); salmon is only pace's own t`
- the pace tick is the only salmon on the track: it fills when the gap has finished counting toward it — [L171](../../source/src/visuals.jsx#L171) `const f = E(win(p, 0.78, 0.96));`
- shortfall between now and pace: grey well, swept in left→right; after pace: faint outline — [L180](../../source/src/visuals.jsx#L180) `const g = k < nP ? stag(gapP, k - nA - 1, nP - nA - 1, spread) : 0;`
- 2 · Expansion win rate — concentric tick rings — [L207](../../source/src/visuals.jsx#L207) `const wedge = (cx, cy, r, f) => {`
- depth: each ring starts small + rotated back, as if travelling toward the viewer, and lands at scale 1 — [L223](../../source/src/visuals.jsx#L223) `const zr = (q) => 'translate(${cx} ${cy}) rotate(${-14 * (1 - q)}) scale(${lerp(1.45, 1, q`
- no tooltip: both rings are already called out beside the chart. Hover only steps the other one back — [L229](../../source/src/visuals.jsx#L229) `if (d > ro - sw / 2 - 1 && d < ro + sw / 2 + 2) return { ring: "won" };`
- callouts, as in the Figma trial: Goal left, Current Rate right, joined by leader lines — [L261](../../source/src/visuals.jsx#L261) `<g opacity={dimGoal}>`
- 3 · New logos — area, pace line, dotted projection — [L279](../../source/src/visuals.jsx#L279) `export function LogosArea({ p }) {`
- on the area or its lines, not the space above — [L299](../../source/src/visuals.jsx#L299) `if (x < 0 || y < Math.min(Y(vv), Y(pace)) - 16 || y > base + 4) return null; // on the are`
- today: gap to pace, then the peak — [L328](../../source/src/visuals.jsx#L328) `{(() => { const s = clamp((sweepX - X(27) + 2) / 2); const g = win(p, 0.78, 0.92); return `
- 4 · Win rate from held demo — ranking ruler the ruler: one value against its target on a scale; the gap between them lights up. Held-demo win rate is the default. — [L361](../../source/src/visuals.jsx#L361) `const DEMO_RULER = { you: 19.9, target: 23.5, lo: 0, hi: 30, ticks: [0, 10, 20, 30], pre: `
- 5 · Expansion ARR — booked vs pace, striped bands — [L420](../../source/src/visuals.jsx#L420) `const EXP_LINES = { book: [[1, 0], [6, 0.095], [13, 0.26], [20, 0.48], [27, 0.734]], goal:`
- bare: the numbers sit above the chart (in the card), the chart takes the full width and height narrow (docked chat): the two numbers become one quiet line above, and the chart takes the full width — [L426](../../source/src/visuals.jsx#L426) `const x0 = bare || narrow ? 52 : 296, x1 = 719, top = narrow && !bare ? 48 : 22, base = 17`
- on the lines or the fill under them, not the space above — [L444](../../source/src/visuals.jsx#L444) `if (y < lineY - 16 || y > base + 4) return null; // on the lines or the fill under them, n`
- 6 · TTV — two lollipops and the overrun between them — [L514](../../source/src/visuals.jsx#L514) `export function TtvLollipop({ p }) {`
- axis lays down → both lollipops rise together at the middle of the gap → they split apart to 15d and 20.9d, and the gap opens between them: gradient band and its "days" grow with the split — [L519](../../source/src/visuals.jsx#L519) `const axisP = win(p, 0, 0.28);`
- the gap is solid: no gradients in charts — [L537](../../source/src/visuals.jsx#L537) `<linearGradient id="ttv-band" x1="0" x2="1"><stop offset="0" stopColor={C.purple} /><stop `
