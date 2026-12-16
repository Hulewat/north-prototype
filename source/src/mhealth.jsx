// North Mobile · Company Health. Desktop's page (health.jsx CompanyHealth) built for the phone, never squeezed: the same order and
// the same data, drawn with the phone's own parts (DESIGN-RULES "What a screen shows", "Phone").
// - The head: "Company Health: 96", the score under it as the Dashboard's goal bar, and what it's filtered by: the date and the
//   accounts, each the phone's glass menu (mmeet.jsx DateMenu), dropping from its own words.
// - The heatmap: desktop's lanes down the side, their five numbers as squares of colour beside them (desktop's own heat colours
//   and key). Each square opens its number the way the phone opens a tile (mhome.jsx Detail); a lane's name opens its outcome
//   number, as desktop's lane header does. A square with nothing behind it asks North what it would take to track it.
// - The scoreboard: the Dashboard's tiles (MKeys), all eight of desktop's.
// - What to pay attention to: desktop's five misses as rows in one of the phone's cards, its one move in the foot band (Add all to
//   Monday sync). A row opens its number.
// The address is desktop's (#company-health, and #metric-r-c while a lane's number is open), so widening the window lands on the
// same thing.
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { MenuBtn, toast } from "./mchat.jsx";
import { NorthAsk, MKeys, Detail, openFrom } from "./mhome.jsx";
import { Face, Sec } from "./mteam.jsx";
import { DOWN } from "./mmeet.jsx";
import { LANES, TALK, OWNERS, status, SC, TXT, heat, HeatKey, metricFor, askFor } from "./health.jsx";
import { pinTile, CH_METRICS } from "./App.jsx";
import { DR_PRESETS } from "./daterange.jsx";
import { TEAM_SIZES, FELIX } from "./drop.jsx";
import { SPEC } from "./motion-spec.js";
import { C } from "./lib.js";

const NAVY = C.navy, EASE = [0.22, 1, 0.36, 1];
const H = SPEC.health[1], STRENGTH = H.heat[1][0], PAL = H.heatPalette[1].default; // desktop's heat colours, as its dials start
const SCORE = 96; // the company's score (desktop's header)
const TICK = <svg width="12" height="12" viewBox="0 0 10 10" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 5.2 4.1 7.3 8 2.8" /></svg>;
const DONE = <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3.5 8.5 6.5 11.5 12.5 4.5" /></svg>;
const at = (e) => e.currentTarget;

// ---- a filter: its words and a chevron; a glass menu drops from it, the one you're on ticked (mmeet.jsx DateMenu, its classes).
// groups: [[heading | null, options, value, set]]
function Pick({ label, groups, right }) {
  const [on, setOn] = useState(false), ref = useRef(null);
  useEffect(() => { if (!on) return; const f = (e) => { if (ref.current && !ref.current.contains(e.target)) setOn(false); }; addEventListener("pointerdown", f, true); return () => removeEventListener("pointerdown", f, true); }, [on]);
  return <span className="mmt-dm mch-pick" ref={ref}>
    <button type="button" className="mmt-dm-b" aria-haspopup="menu" aria-expanded={on} onClick={() => setOn(!on)}>{label}<i className={on ? "is-up" : ""}>{DOWN}</i></button>
    <AnimatePresence>{on && <motion.div className={`mmt-dm-m glass mch-pick-m${right ? " is-right" : ""}`} role="menu" initial={{ opacity: 0, scale: 0.92, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.18 }}>
      {groups.map(([head, opts, val, set]) => <React.Fragment key={head || "g"}>
        {head && <h6 className="mch-pick-h">{head}</h6>}
        {opts.map(([k, l]) => <button key={k} type="button" role="menuitemradio" aria-checked={k === val} onClick={() => { setOn(false); set(k); }}>
          <span className="mmt-dm-tk">{k === val && TICK}</span><span>{l}</span></button>)}
      </React.Fragment>)}
    </motion.div>}</AnimatePresence></span>;
}
function Filters() {
  const [when, setWhen] = useState("month"), [team, setTeam] = useState("any"), [felix, setFelix] = useState("all");
  const name = (L, k) => L.find((o) => o[0] === k)[1];
  const acc = [team !== "any" && name(TEAM_SIZES, team), felix !== "all" && name(FELIX, felix)].filter(Boolean).join(" · ") || "All accounts";
  return <div className="mch-f">
    <Pick label={name(DR_PRESETS, when)} groups={[[null, DR_PRESETS, when, setWhen]]} />
    <Pick label={acc} groups={[["Team size", TEAM_SIZES, team, setTeam], ["Felix", FELIX, felix, setFelix]]} />
  </div>;
}

// ---- the heatmap: a lane a row, its name and score (desktop's "Outbound: 63", in its status colour), its five numbers as squares
// of desktop's heat colour. They come in as desktop's do, one wave out from the middle of the grid (its spread and fade)
const MID_R = (LANES.length - 1) / 2, MID_C = 2;
// (desktop's Heatmap dist: a square's distance from the middle, ~1.75 wide to 1 tall; a lane's name sits one column out)
const DIST = (() => { const m = {}; let mx = 0; LANES.forEach((_, r) => { for (let c = 0; c < 5; c++) { const d = Math.hypot((c - MID_C) * 1.75, r - MID_R); m[`${r}-${c}`] = d; mx = Math.max(mx, d); } m[`h-${r}`] = Math.hypot((-1 - MID_C) * 1.75, r - MID_R); }); for (const k in m) m[k] = Math.min(1, m[k] / (mx || 1)); return m; })();
// a square with no number behind it (no data connection yet: desktop's "No data connection") asks North what it would take, and
// North answers with what it knows, which is only that
const untracked = (r, c) => { const m = metricFor(r, c), name = `${m.lane} ${m.n.charAt(0).toLowerCase() + m.n.slice(1)}`;
  return { text: askFor(m), about: name, reply: `Nothing feeds ${name} yet, so there’s no number to pace. ${m.desc} Once RevOps connects its source, it fills in here with a target to pace against.` }; };
function Heat({ onOpen, onAsk }) {
  const [seen, setSeen] = useState(false), fade = H.tileFade[1], spread = H.flowSpread[1][0];
  return (
    <motion.div className="mch-hm" role="grid" aria-label="Department heatmap" onViewportEnter={() => setSeen(true)} viewport={{ once: true, margin: "-40px" }}>
      {LANES.map(([lane, , score, tiles], r) => { const st = status(score);
        return <div key={lane} role="row" className="mch-row">
          <motion.button type="button" role="rowheader" className="mch-lane" style={{ color: SC[st] }} onClick={(e) => onOpen(r, 0, at(e))}
            initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ duration: fade.duration, ease: fade.ease, delay: DIST[`h-${r}`] * spread }}
            aria-label={`${lane}, score ${score}. Open its outcome number`}>{lane}: {score}</motion.button>
          {tiles.map(([n, v, p, s], c) => { const h = heat(p, STRENGTH, PAL);
            return <motion.button key={n} type="button" role="gridcell" className={`mch-cell${h.none ? " is-none" : ""}`} style={h.none ? null : { background: h.bg }}
              aria-label={`${lane}: ${n}, ${v}${p != null ? `, ${s} of pace` : `, ${s.toLowerCase()}`}`}
              initial={{ opacity: 0 }} animate={seen ? { opacity: 1 } : {}} transition={{ duration: fade.duration, ease: fade.ease, delay: DIST[`${r}-${c}`] * spread }}
              onClick={(e) => (pinTile(`${r}-${c}`) ? onOpen(r, c, at(e)) : onAsk(untracked(r, c)))} />; })}
        </div>; })}
    </motion.div>);
}

// ---- what to pay attention to: desktop's five, each its name, the gap in words, and how far along it is in its status colour (a
// ceiling says Over, as the Dashboard's goal does); whoever owns it as a face. The card's one move: put them all on Monday sync
function Attention({ onOpen }) {
  const [sync, setSync] = useState(false);
  const flip = () => { const to = !sync; setSync(to);
    toast(to ? `All ${TALK.length} are on Monday sync` : "Taken off Monday sync", to ? { l: "Undo", fn: () => setSync(false) } : null); };
  return (
    <Sec title="What to pay attention to">
      <article className="mwk-card mtm-card">
        <div className="mwk-card-s">
          <ul className="mtm-rows is-in">{TALK.map((t) => { const id = `${t.r}-${t.c}`, m = metricFor(t.r, t.c), tile = pinTile(id), own = OWNERS[m.lane] || "";
            return <li key={id}><button type="button" className="mtm-r" onClick={(e) => onOpen(t.r, t.c, at(e))}>
              <Face k={own.split(" ")[0].toLowerCase()} n={own.split(" /")[0]} size={32} />
              <span className="mtm-rt"><b>{tile ? tile.label : m.n}</b><small>{t.gap}</small></span>
              <em style={{ color: TXT[m.st], fontWeight: 500 }}>{m.kind === "ceiling" ? "Over" : m.s}</em></button></li>; })}</ul>
        </div>
        <button type="button" className="mwk-card-f mwk-go" aria-pressed={sync} onClick={flip}>
          <AnimatePresence mode="popLayout" initial={false}><motion.span key={sync ? "on" : "off"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.22, ease: EASE }}>
            {sync ? `All ${TALK.length} on Monday sync` : "Add all to Monday sync"}</motion.span></AnimatePresence>{DONE}</button>
      </article>
    </Sec>);
}

const LANE_ID = /^(\d+)-(\d+)$/;
export function MHealth({ onMenu, onBack, onAsk, framed }) {
  // a lane's number opened from the address (a desktop window narrowed on it): open it as the page arrives
  const [det, setDet] = useState(() => { const m = /^#metric-(\d+-\d+)$/.exec(typeof location !== "undefined" ? location.hash : ""), x = m && pinTile(m[1]); return x ? { kind: "metric", x, from: null } : null; });
  const open = (r, c, el) => { const x = pinTile(`${r}-${c}`); if (x) setDet(openFrom("metric", x, el)); };
  const openTile = (kind, x, el) => x && setDet(openFrom(kind, x, el));
  // the address follows what's open: a lane's number has desktop's own page (#metric-r-c), the rest of the page is #company-health
  useEffect(() => { if (framed) return; const id = det && det.x && det.x.id, want = id && LANE_ID.test(id) ? `#metric-${id}` : "#company-health";
    if (location.hash !== want) try { history.replaceState(history.state, "", want); } catch (e) {} }, [det, framed]);
  const keys = CH_METRICS.map((m) => pinTile(m.id)).filter(Boolean);
  return (
    <div className="mhm mch">
      <div className="mhm-s">
        <header className="mwk-head mdash-head mch-head">
          <h1>Company Health: {SCORE}</h1>
          <span className="mhm-bar mch-bar" role="img" aria-label={`Company score ${SCORE} of 100`}>
            <motion.i className="mhm-fill" style={{ background: SC[status(SCORE)] }} initial={{ width: 0 }} animate={{ width: `${SCORE}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.15 }} />
            {[0.25, 0.5, 0.75].map((q) => <i key={q} className="mhm-q" style={{ left: `${q * 100}%` }} />)}</span>
          <Filters />
        </header>
        <Sec title="Department heatmap">
          <div className="mch-key"><HeatKey strength={STRENGTH} pal={PAL} /></div>
          <Heat onOpen={open} onAsk={onAsk} />
        </Sec>
        <Sec title="Company scoreboard" i={1}><MKeys items={keys} onOpen={openTile} /></Sec>
        <Attention onOpen={open} />
      </div>
      <i className="mhm-band" aria-hidden="true" />
      <header className="nmc-top mhm-top"><MenuBtn onClick={onMenu} onBack={onBack} /><span /><span /></header>
      <NorthAsk onAsk={onAsk} />
      <AnimatePresence>{det && <Detail key="det" d={det} onClose={() => setDet(null)} onAsk={onAsk} />}</AnimatePresence>
    </div>);
}
