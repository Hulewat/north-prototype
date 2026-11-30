// Agents: the teams. Each lead stands with the agents under them, in Seth's art. Pick a team on the strip; the photo is the
// team, and every character in it is live: hover one and a card grows out of the cursor saying who they are and what they do;
// K (or a click) starts a conversation with them, addressed. Under the photo, the lead and the three ways you move work
// forward with someone you manage: ask a question, give a task, add a routine. Beside it, their routines (open one to change it
// or turn it off) and what they're running right now. Nothing here waits on you; this page is for moving things.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { toMotion } from "./lib.js";
import { AGENTS } from "./agents.jsx";
import { TEAM_ART } from "./team-art.js";
import { useRoutines, RoutineSheet } from "./routines.jsx";
import { useWho, seatOf } from "./seat.js";

// where each one stands in their team's photo, in the photo's own pixels (x0, y0, x1, y1; 941 tall). The lead's box runs the
// height of the photo; anyone in front of them wins (the agents are checked first). Roles are placeholders until Seth names them
const A = (k, n, d, r) => ({ k, n, d, r });
export const TEAMS = [
  { k: "riley", n: "Riley", role: "Head of Sales", W: 1672, head: [560, 0, 820, 900], subs: [
    A("fox", "Outbound sales agent", "Prospects and books meetings", [20, 250, 400, 900]), A("goose", "Inbound sales agent", "Qualifies inbound leads", [390, 250, 660, 900]),
    A("owl", "Account research agent", "Signals on target accounts", [730, 420, 1060, 880]), A("llama", "Deal support agent", "Call prep, CRM, quotes, pricing", [1030, 130, 1300, 890]),
    A("weasel", "Expansion agent", "Upsell and cross-sell", [1310, 330, 1640, 890])] },
  { k: "calvin", n: "Calvin", role: "Head of Customer Value", W: 1667, head: [330, 0, 620, 900], subs: [
    A("monkey", "Onboarding agent", "Setup and go-live", [20, 330, 350, 840]), A("raccoon", "Solutions agent", "Guides customers on Fello", [430, 400, 700, 840]),
    A("squirrel", "Value report agent", "Measures value delivered", [700, 330, 1040, 840]), A("otter", "Customer support agent", "Takes the cases Fia hands over", [980, 330, 1320, 860]),
    A("goat", "Renewal and health agent", "Health, churn risk, renewals", [1320, 290, 1630, 840])] },
  { k: "marco", n: "Marco", role: "Head of Marketing", W: 1670, head: [330, 0, 640, 900], subs: [
    A("bunny", "Ads agent", "Paid campaigns", [50, 160, 370, 890]), A("cat", "Email agent", "Nurture and campaigns", [480, 280, 780, 890]),
    A("bear", "Website agent", "Site pages and updates", [780, 330, 1060, 890]), A("poodle", "Social agent", "Instagram, YouTube, Facebook, LinkedIn", [1020, 300, 1350, 890]),
    A("duck", "Events and webinars agent", "Promotes and runs events", [1340, 320, 1620, 890])] },
  { k: "penny", n: "Penny", role: "Head of Finance", W: 1665, head: [340, 0, 600, 900], subs: [
    A("alligator", "Close agent", "Month-end close and reconciliations", [10, 420, 420, 900]), A("chameleon", "Reporting agent", "Board, bank and investor reporting", [460, 390, 750, 890]),
    A("frog", "Planning agent", "Forecast, budget and model", [740, 490, 1060, 890]), A("meerkat", "Billing and collections agent", "Invoices, failed payments, AR", [1000, 290, 1260, 890]),
    A("lemur", "Comp and spend agent", "Commissions, payouts and vendor spend", [1230, 290, 1630, 890])] },
  { k: "dean", n: "Dean", role: "Company brain", W: 1672, head: [360, 0, 600, 900], subs: [
    A("hedgehog", "Product knowledge", "Product facts", [0, 390, 400, 880]), A("skunk", "Messaging", "Messaging rules", [430, 360, 800, 880]),
    A("bat", "Terry", "Real estate expert", [720, 440, 1100, 880]), A("cockatoo", "MAD", "Mega Agent Database", [1020, 280, 1320, 880]),
    A("hyena", "Enablement", "Trains the humans", [1300, 350, 1640, 890])] },
  { k: "orin", n: "Orin", role: "GTM", W: 1672, head: [320, 0, 580, 900], subs: [
    A("sloth", "Rex", "Research", [40, 340, 340, 900]), A("walrus", "Arthur", "Writing", [420, 340, 770, 900]),
    A("capybara", "Designer", "Design, with Arthur", [770, 380, 1060, 890]), A("quokka", "Vera", "Compliance and consistency", [1060, 370, 1330, 890]),
    A("penguin", "Analytics agent", "Numbers behind the GTM work", [1330, 400, 1650, 900])] },
  { k: "fia", n: "Fia", role: "For customers", W: 1657, head: [330, 0, 560, 900], subs: [
    A("kangaroo", "RevOps agent", "Systems and process", [0, 150, 380, 890]), A("cow", "Agent ops", "Runs the agents", [440, 300, 840, 880]),
    A("lamb", "Legal agent", "Contracts and terms", [760, 420, 1070, 880]), A("duck", "Partner agent", "Partnerships and affiliates", [1020, 430, 1300, 880]),
    A("hippo", "Advocacy agent", "Reviews, references and proof", [1300, 340, 1630, 880])] },
];
const H = 935, OUT = 0.1; // the photos are cut to 935 tall (team-art.js)
// the words: out in OUT, then in (AnimatePresence waits for the out, so they start with the photo, which waits OUT itself)
const fade = (swap) => ({ initial: { opacity: 0 }, animate: { opacity: 1, transition: { ...swap, delay: 0 } }, exit: { opacity: 0, transition: { duration: OUT, ease: "linear" } } });
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// the photo's backdrop colour, read from its corners, so a pointer over empty backdrop is over nobody
function useBackdrop(src) {
  const [px, setPx] = useState(null);
  useEffect(() => { let off = false; const im = new Image(); im.onload = () => { if (off) return; try {
      const c = document.createElement("canvas"); c.width = 280; c.height = Math.round(280 * im.naturalHeight / im.naturalWidth); const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data, at = (x, y) => { const i = (y * c.width + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
      const bg = [at(3, 3), at(c.width - 4, 3), at(3, 40), at(c.width - 4, 40)].reduce((a, b) => a.map((v, i) => v + b[i] / 4), [0, 0, 0]);
      setPx({ w: c.width, h: c.height, at, bg }); } catch (e) { setPx(null); } }; im.src = src; return () => { off = true; }; }, [src]);
  return px;
}

// a message to them: the lead by name; one of their agents through the lead ("@Riley Outbound sales agent, …"), so the
// conversation knows who it's for before you type
const compose = (text, topic) => dispatchEvent(new CustomEvent("north:compose", { detail: { text, topic, mode: "float" } }));
const toFig = (team, f) => compose(f.lead ? `@${team.n} ` : `@${team.n} ${f.n}, `, `${team.n}’s team`);

function Arrow() { return <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 6h8M7 3l3 3-3 3" /></svg>; }

function useTicker(ms) { const [, f] = useState(0); useEffect(() => { const t = setInterval(() => f((v) => v + 1), ms); return () => clearInterval(t); }, [ms]); }

export function AgentsTeams({ M, scrollRef }) {
  const D = (M && M.agents) || {};
  // a new team: the old words go (0.1s), then the new words and the new photo come in together, on the same clock
  const sw0 = D.teamSwap || { type: "easing", duration: 0.32, ease: [0.22, 1, 0.36, 1] }, swap = { ...toMotion(sw0), delay: OUT };
  const [k, setK0] = useState(() => { try { const v = localStorage.getItem("north:agents-team"); return TEAMS.some((t) => t.k === v) ? v : "riley"; } catch (e) { return "riley"; } });
  const setK = (v) => { setK0(v); try { localStorage.setItem("north:agents-team", v); } catch (e) {} };
  const team = TEAMS.find((t) => t.k === k), isAg = !!AGENTS[k];

  // the header band ends 60px under the title (Figma: band 142, title bottom 82)
  const headRef = useRef(null);
  useLayoutEffect(() => { const a = headRef.current, c = a && a.closest(".content"), st = document.documentElement.style; if (!a || !c) return;
    const set = () => st.setProperty("--band-h", `${Math.round(a.getBoundingClientRect().bottom - c.getBoundingClientRect().top + 60)}px`);
    const ro = new ResizeObserver(set); ro.observe(a); set(); addEventListener("north:chrome", set); return () => { ro.disconnect(); removeEventListener("north:chrome", set); }; }, []);

  // routines: this lead's, live
  const all = useRoutines(), rts = all.filter((r) => r.stage !== "no" && (r.lead || r.agent) === k);
  const [open, setOpen] = useState(null);
  const openRt = (e, r) => { const b = e.currentTarget.getBoundingClientRect();
    if (r.about) { setOpen({ id: r.id, from: { left: b.left, top: b.top, width: b.width, height: b.height } }); return; }
    if (r.piece) dispatchEvent(new CustomEvent("north:open-thread", { detail: { id: r.chat || (r.id === "mondaysync" ? "t-sync" : "t-web") } })); };
  const stOf = (r) => (r.stage === "on" ? "On" : r.stage === "off" ? "Off" : "Needs your OK");

  // what they're running, live from the agents' own work
  useTicker(1500);
  const NA = typeof window !== "undefined" && window.__northAgents;
  // leadership sees all of a lead's work; anyone else, only their own lane's (seat.js)
  const who = useWho(), seat = seatOf(who), yours = (j) => !seat || j.mine || seat.lanes.includes(j.lane);
  const mine = isAg && NA && NA.jobs ? NA.jobs().filter((j) => j.ag === k && !j.arch && !j.scale && yours(j)) : [];
  const run = mine.filter((j) => j.st === "run").sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.prog - a.prog), queued = mine.filter((j) => j.st === "wait").length;
  const jobs = run.slice(0, 3).map((j) => ({ j, d: NA.detail ? NA.detail(j.id) : null }));
  const count = [run.length ? `${run.length} running` : "", queued ? `${queued} queued` : ""].filter(Boolean).join(", ");
  const openJob = (e, id) => { const r = e.currentTarget.getBoundingClientRect(); NA && NA.seen && NA.seen(id); dispatchEvent(new CustomEvent("north:open-job", { detail: { id, from: { left: r.left, top: r.top, width: r.width, height: r.height } } })); };
  const toWork = () => { window.__northWorkQ = team.n; window.__northNav && window.__northNav("files"); };

  const ask = (pre) => compose(`@${team.n} ${pre}`, `${team.n}’s team`);
  const addRoutine = () => { window.__northRoutineFor = { k, n: team.n, at: Date.now() }; compose(`@${team.n} Whenever `, `A routine for ${team.n}`); };

  return (
    <div className="ch dhp agt">
      <header ref={headRef} className="dhp-head agt-head"><div className="hello"><h1>Agents</h1></div>
        <button type="button" className="agt-add" onClick={() => compose(`Add an agent to ${team.n}’s team that `, `${team.n}’s team`)}>Add an agent</button></header>

      <div className="agt-strip" role="tablist" aria-label="Teams">{TEAMS.map((t) => (
        <button key={t.k} type="button" role="tab" aria-selected={t.k === k} className={`agt-team${t.k === k ? " is-on" : ""}`} style={{ "--dim": D.dimOthers ?? 0.55 }} onClick={() => setK(t.k)}>
          <span className="agt-th"><img src={TEAM_ART[t.k]} alt="" draggable="false" /></span>
          <span className="agt-tt"><b>{t.n}</b><span>{t.role}</span></span></button>))}</div>

      <div className="agt-grid">
        <div className="agt-l">
          <Stage team={team} D={D} swap={swap} />
          <AnimatePresence mode="wait" initial={false}><motion.div key={k} className="agt-who" {...fade(swap)}>
            <h2>{team.n}</h2><p>{team.role}</p>
            <div className="agt-acts">
              <button type="button" className="agt-b" onClick={() => ask("")}>Ask a question</button>
              <button type="button" className="agt-b" onClick={() => ask("Can you ")}>Give a task</button>
              <button type="button" className="agt-b" onClick={addRoutine}>Add a routine</button></div>
          </motion.div></AnimatePresence>
        </div>
        <AnimatePresence mode="wait" initial={false}><motion.aside key={k} className="agt-r" {...fade(swap)}>
          <section className="agt-sec"><h6 className="agt-lb">Routines</h6>
            {rts.length ? rts.map((r) => <button key={r.id} type="button" className="agt-rt" onClick={(e) => openRt(e, r)}>
                <b>{r.t}</b><span>{stOf(r)}<i className="sep">·</i>{r.when}</span>{r.last && <em>{r.last}</em>}</button>)
              : <p className="agt-none">None yet. North offers one when you ask {team.n} for the same thing twice, or add one below.</p>}</section>
          <section className="agt-sec"><h6 className="agt-lb">Right now{count && <span>{count}</span>}</h6>
            {jobs.length ? jobs.map(({ j, d }) => <button key={j.id} type="button" className="agt-job" onClick={(e) => openJob(e, j.id)}>
                <b>{j.t}</b><span>{(d && (d.now || d.step)) || `${Math.round((j.prog || 0) * 100)}% done`}</span></button>)
              : <p className="agt-none">{isAg && seat ? `Nothing of yours running. Give ${team.n} a task to start something.` : isAg ? `Nothing running. Give ${team.n} a task to start something.` : `Nothing running yet. Give ${team.n} a task to start something.`}</p>}</section>
          {isAg && <button type="button" className="agt-go" onClick={toWork}>All of {team.n}’s work, in Work<Arrow /></button>}
        </motion.aside></AnimatePresence>
      </div>
      {typeof document !== "undefined" && createPortal(<AnimatePresence>{open && <RoutineSheet key={open.id} id={open.id} from={open.from} onClose={() => setOpen(null)} />}</AnimatePresence>, document.body)}
    </div>
  );
}

// the team photo. Every character in it answers to the pointer: a card grows out of the cursor with who they are and what
// they do; K or a click talks to them. Over the backdrop, nobody
function Stage({ team, D, swap }) {
  const ref = useRef(null), cardRef = useRef(null), bg = useBackdrop(TEAM_ART[team.k]);
  const [hov, setHov] = useState(null); // { f, x, y } in the stage's pixels
  const [pos, setPos] = useState(null), leaveT = useRef(0), hovRef = useRef(null); hovRef.current = hov;
  const figs = useMemo(() => [...team.subs, { k: "lead", lead: true, n: team.n, d: team.role, r: team.head }], [team]);
  useEffect(() => { setHov(null); setPos(null); }, [team.k]);

  // the photo covers the frame (object-fit: cover, centred): the same scale and offsets map the pointer into the photo
  const geo = () => { const b = ref.current.getBoundingClientRect(), s = Math.max(b.width / team.W, b.height / H); return { b, s, ox: (b.width - team.W * s) / 2, oy: (b.height - H * s) / 2 }; };
  const hit = (cx, cy) => { const { b, s, ox, oy } = geo(), px = (cx - b.left - ox) / s, py = (cy - b.top - oy) / s;
    if (bg) { const x = Math.max(0, Math.min(bg.w - 1, Math.round(px / team.W * bg.w))), y = Math.max(0, Math.min(bg.h - 1, Math.round(py / H * bg.h))), c = bg.at(x, y);
      if (Math.hypot(c[0] - bg.bg[0], c[1] - bg.bg[1], c[2] - bg.bg[2]) < 14) return null; }
    const inn = (f) => px >= f.r[0] && px <= f.r[2] && py >= f.r[1] && py <= f.r[3];
    const subs = team.subs.filter(inn); if (subs.length) return subs.sort((a, c) => Math.abs(px - (a.r[0] + a.r[2]) / 2) - Math.abs(px - (c.r[0] + c.r[2]) / 2))[0];
    return inn(figs[figs.length - 1]) ? figs[figs.length - 1] : null; };
  const onMove = (e) => { const f = hit(e.clientX, e.clientY), b = ref.current.getBoundingClientRect();
    if (f) { clearTimeout(leaveT.current); if (!hovRef.current || hovRef.current.f.k !== f.k) setHov({ f, x: e.clientX - b.left, y: e.clientY - b.top }); }
    else if (hovRef.current) { clearTimeout(leaveT.current); leaveT.current = setTimeout(() => setHov(null), D.cardWait ?? 90); } };
  const onLeave = () => { clearTimeout(leaveT.current); leaveT.current = setTimeout(() => setHov(null), D.cardWait ?? 90); };

  // where the card sits: above the character's head, from its left edge; a character with no room above (the lead) gets it
  // beside their head instead. Measured before it paints, so it never lands and then moves
  useLayoutEffect(() => { if (!hov || !cardRef.current || !ref.current) return; const { b, s, ox, oy } = geo(), c = cardRef.current, cw = c.offsetWidth, ch = c.offsetHeight, f = hov.f;
    const L = f.r[0] * s + ox, T = f.r[1] * s + oy, R = f.r[2] * s + ox, cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    let left, top;
    if (T - ch - 8 >= 12 && !f.lead) { top = T - ch - 8; left = cl(L + 12, 12, b.width - cw - 12); }
    else { top = cl(T + (f.lead ? 24 : 12), 12, b.height - ch - 12); left = R + 8 + cw <= b.width - 12 ? R + 8 : cl(L - cw - 8, 12, b.width - cw - 12); }
    setPos((p) => ({ left, top, ox: hov.x - left, oy: hov.y - top, first: !p })); }, [hov && hov.f.k, team.k]); // eslint-disable-line react-hooks/exhaustive-deps

  // K while you're on someone: talk to them (it wins over K for the chat; the chat opens addressed to them)
  useEffect(() => { const kd = (e) => { const h = hovRef.current, t = document.activeElement; if (!h || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.key !== "k" && e.key !== "K")) return;
      if (t && (/^(INPUT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable)) return;
      e.preventDefault(); e.stopImmediatePropagation(); toFig(team, h.f); };
    addEventListener("keydown", kd, true); return () => removeEventListener("keydown", kd, true); }, [team]);

  const inT = toMotion(D.cardIn || { type: "spring", visualDuration: 0.22, bounce: 0.12 }), mvT = toMotion(D.cardMove || { type: "spring", visualDuration: 0.3, bounce: 0.08 });
  return (
    <div ref={ref} className={`agt-stage${hov ? " is-on" : ""}`} onPointerMove={onMove} onPointerLeave={onLeave} onClick={(e) => { const f = hit(e.clientX, e.clientY); if (f) toFig(team, f); }}>
      <AnimatePresence initial={false}><motion.img key={team.k} src={TEAM_ART[team.k]} alt={`${team.n} with ${team.subs.map((f) => f.n).join(", ")}`} draggable="false"
        initial={{ opacity: 0, zIndex: 1 }} animate={{ opacity: 1, zIndex: 1, transition: swap }}
        exit={{ opacity: 0, zIndex: 0, transition: { zIndex: { duration: 0 }, opacity: { duration: 0, delay: (swap.delay || 0) + (swap.duration || 0.32) } } }} /></AnimatePresence>
      <AnimatePresence onExitComplete={() => setPos(null)}>{hov && (
        <motion.div ref={cardRef} key="card" className="agt-card" role="tooltip"
          style={{ visibility: pos ? "visible" : "hidden", transformOrigin: pos ? `${pos.ox}px ${pos.oy}px` : "0 0" }}
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: pos ? 1 : 0, scale: pos ? 1 : 0.9, left: pos ? pos.left : 0, top: pos ? pos.top : 0 }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          transition={{ default: inT, left: pos && !pos.first ? mvT : { duration: 0 }, top: pos && !pos.first ? mvT : { duration: 0 } }}>
          <AnimatePresence mode="popLayout" initial={false}><motion.div key={hov.f.k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <b>{hov.f.n}</b><span>{hov.f.d}</span>
            <span className="agt-k"><kbd>K</kbd>{hov.f.lead ? `to talk to ${team.n}` : "to talk to them"}</span></motion.div></AnimatePresence>
        </motion.div>)}</AnimatePresence>
    </div>
  );
}
