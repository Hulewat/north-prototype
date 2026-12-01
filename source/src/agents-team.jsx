// Agents: the teams. Each lead stands with the agents under them, in Seth's art. Pick a team on the strip; the photo is the
// team, and every character in it is live: hover one and a card grows out of the cursor saying who they are and what they do;
// K (or a click) starts a conversation with them, addressed. Under the photo, the lead and the three ways you move work
// forward with someone you manage: ask a question, give a task, add a routine. Beside it, their routines (open one to change it
// or turn it off) and what they're running right now. Nothing here waits on you; this page is for moving things.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { toMotion } from "./lib.js";
import { AGENTS } from "./agents.jsx";
import { TEAM_ART, TEAM_CUT } from "./team-art.js";
import { useRoutines, RoutineSheet } from "./routines.jsx";
import { useWho, seatOf } from "./seat.js";
import { ProgTile } from "./work.jsx";

// the cards are Work's: a job here is the same card it is in Work (its working mark beside the title, the step shimmering, its
// ticks). A routine is the same shape with its mark standing still: it isn't running, it runs when its moment comes
const JobTile = ({ c, onOpen }) => <ProgTile c={c} onOpen={onOpen} who={false} />;
const LOOP = <svg width="16" height="16" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19.5 9.5a7.5 7.5 0 0 0-13.2 1" /><path d="M6.5 16.5a7.5 7.5 0 0 0 13.2-1" /><path d="M19.8 5.8v3.9h-3.9" /><path d="M6.2 20.2v-3.9h3.9" /></svg>;
function RoutineTile({ r, st, onOpen }) {
  return (
    <button type="button" className={`wk-tile wk-jt agt-tile${r.stage === "off" ? " is-off" : ""}`} aria-label={r.t} onClick={onOpen}>
      <span className="wk-jh"><span className="wk-jm agt-loop">{LOOP}</span><b>{r.t}</b></span>
      <span className="wk-tt"><span>{r.when}</span><small>{st}{r.last ? ` · ${r.last}` : ""}</small></span>
    </button>);
}

// who's in each team, by the name of the character they are in the art (team-art.js has where each one stands). Roles are
// placeholders until Seth names them
const A = (k, n, d) => ({ k, n, d });
export const TEAMS = [
  { k: "riley", n: "Riley", role: "Sales", subs: [
    A("fox", "Outbound sales agent", "Prospects and books meetings"), A("goose", "Inbound sales agent", "Qualifies inbound leads"),
    A("owl", "Account research agent", "Signals on target accounts"), A("llama", "Deal support agent", "Call prep, CRM, quotes, pricing"),
    A("weasel", "Expansion agent", "Upsell and cross-sell")] },
  { k: "calvin", n: "Calvin", role: "Customer Value", subs: [
    A("monkey", "Onboarding agent", "Setup and go-live"), A("raccoon", "Solutions agent", "Guides customers on Fello"),
    A("squirrel", "Value report agent", "Measures value delivered"), A("otter", "Customer support agent", "Takes the cases Fia hands over"),
    A("goat", "Renewal and health agent", "Health, churn risk, renewals")] },
  { k: "marco", n: "Marco", role: "Marketing", subs: [
    A("bunny", "Ads agent", "Paid campaigns"), A("cat", "Email agent", "Nurture and campaigns"),
    A("bear", "Website agent", "Site pages and updates"), A("poodle", "Social agent", "Instagram, YouTube, Facebook, LinkedIn"),
    A("duck", "Events and webinars agent", "Promotes and runs events")] },
  { k: "penny", n: "Penny", role: "Finance", subs: [
    A("alligator", "Close agent", "Month-end close and reconciliations"), A("chameleon", "Reporting agent", "Board, bank and investor reporting"),
    A("frog", "Planning agent", "Forecast, budget and model"), A("meerkat", "Billing and collections agent", "Invoices, failed payments, AR"),
    A("lemur", "Comp and spend agent", "Commissions, payouts and vendor spend")] },
  { k: "dean", n: "Dean", role: "Company brain", subs: [
    A("hedgehog", "Product knowledge", "Product facts"), A("skunk", "Messaging", "Messaging rules"),
    A("bat", "Terry", "Real estate expert"), A("cockatoo", "MAD", "Mega Agent Database"),
    A("hyena", "Enablement", "Trains the humans")] },
  { k: "orin", n: "Orin", role: "GTM", subs: [
    A("sloth", "Rex", "Research"), A("walrus", "Arthur", "Writing"),
    A("capybara", "Designer", "Design, with Arthur"), A("quokka", "Vera", "Compliance and consistency"),
    A("penguin", "Analytics agent", "Numbers behind the GTM work")] },
  { k: "fia", n: "Fia", role: "For customers", subs: [
    A("kangaroo", "RevOps agent", "Systems and process"), A("cow", "Agent ops", "Runs the agents"),
    A("lamb", "Legal agent", "Contracts and terms"), A("duck", "Partner agent", "Partnerships and affiliates"),
    A("hippo", "Advocacy agent", "Reviews, references and proof")] },
];
const OUT = 0.1, ART_H = 790; // the art space: 1400 wide; every team stands on the same floor, 790 down
// the words: out in OUT, then in (AnimatePresence waits for the out, so they start with the photo, which waits OUT itself)
const fade = (swap) => ({ initial: { opacity: 0 }, animate: { opacity: 1, transition: { ...swap, delay: 0 } }, exit: { opacity: 0, transition: { duration: OUT, ease: "linear" } } });
const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);

// a message to them: the lead by name; one of their agents through the lead ("@Riley Outbound sales agent, …"), so the
// conversation knows who it's for before you type
const compose = (text, topic) => dispatchEvent(new CustomEvent("north:compose", { detail: { text, topic, mode: "float" } }));
// K (or a click) on someone: K's bubble, at the cursor, already addressed to them
const toFig = (team, f) => dispatchEvent(new CustomEvent("north:summon", { detail: f.lead ? { text: `@${team.n} ` }
  : { text: `@${team.n} ${f.n}, `, to: { lead: team.n, lk: team.k, team: team.role, k: f.k, n: f.n, d: f.d } } }));

function Arrow() { return <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 6h8M7 3l3 3-3 3" /></svg>; }

function useTicker(ms) { const [, f] = useState(0); useEffect(() => { const t = setInterval(() => f((v) => v + 1), ms); return () => clearInterval(t); }, [ms]); }

export function AgentsTeams({ M, scrollRef }) {
  const D = (M && M.agents) || {};
  // a new team: the old words go (0.1s), then the new words and the new photo come in together, on the same clock
  const sw0 = D.teamSwap || { type: "easing", duration: 0.32, ease: [0.22, 1, 0.36, 1] }, swap = { ...toMotion(sw0), delay: OUT };
  const [k, setK0] = useState(() => { try { const v = localStorage.getItem("north:agents-team"); return TEAMS.some((t) => t.k === v) ? v : "riley"; } catch (e) { return "riley"; } });
  const setK = (v) => { setK0(v); try { localStorage.setItem("north:agents-team", v); } catch (e) {} };
  const team = TEAMS.find((t) => t.k === k), isAg = !!AGENTS[k];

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
  const jobs = run.slice(0, 4).map((j) => ({ j, d: NA.detail ? NA.detail(j.id) : null }));
  const count = [run.length ? `${run.length} running` : "", queued ? `${queued} queued` : ""].filter(Boolean).join(", ");
  const openJob = (e, id) => { const r = e.currentTarget.getBoundingClientRect(); NA && NA.seen && NA.seen(id); dispatchEvent(new CustomEvent("north:open-job", { detail: { id, from: { left: r.left, top: r.top, width: r.width, height: r.height } } })); };
  const toWork = () => { window.__northWorkQ = team.n; window.__northNav && window.__northNav("files"); };

  const ask = (pre) => compose(`@${team.n} ${pre}`, `${team.n}’s team`);
  const addRoutine = () => { window.__northRoutineFor = { k, n: team.n, at: Date.now() }; compose(`@${team.n} Whenever `, `A routine for ${team.n}`); };

  return (
    <div className="ch agt">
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
            {rts.length ? <div className="agt-tiles">{rts.map((r) => <RoutineTile key={r.id} r={r} st={stOf(r)} onOpen={(e) => openRt(e, r)} />)}</div>
              : <p className="agt-none">None yet. North offers one when you ask {team.n} for the same thing twice, or add one below.</p>}</section>
          <section className="agt-sec"><h6 className="agt-lb">Right now{count && <span>{count}</span>}</h6>
            {jobs.length ? <div className="agt-tiles">{jobs.map(({ j, d }) => <JobTile key={j.id} c={{ kind: "job", j, d, t: j.t }} onOpen={(e) => openJob(e, j.id)} />)}</div>
              : <p className="agt-none">{isAg && seat ? `Nothing of yours running. Give ${team.n} a task to start something.` : isAg ? `Nothing running. Give ${team.n} a task to start something.` : `Nothing running yet. Give ${team.n} a task to start something.`}</p>}</section>
          {isAg && <button type="button" className="agt-go" onClick={toWork}>All of {team.n}’s work, in Work<Arrow /></button>}
        </motion.aside></AnimatePresence>
      </div>
      {typeof document !== "undefined" && createPortal(<AnimatePresence>{open && <RoutineSheet key={open.id} id={open.id} from={open.from} onClose={() => setOpen(null)} />}</AnimatePresence>, document.body)}
    </div>
  );
}


// the pointer map for a team, decoded once: which character owns each spot (0 = nobody)
const HITS = {};
const hitOf = (k) => { if (HITS[k]) return HITS[k]; const h = TEAM_CUT[k].hit, a = new Uint8Array(h.w * h.h); let o = 0;
  for (let i = 0; i < h.rle.length; i += 2) { a.fill(h.rle[i], o, o + h.rle[i + 1]); o += h.rle[i + 1]; } return (HITS[k] = { ...h, a }); };
// each one breathes and shifts their weight on their own clock, so the group is never in step
// the lead stands at the back; anyone else with someone in front of them (nearer feet, overlapping): they never move out of place, or the gap where
// they're hidden would show
const BEHIND = {};
const behindOf = (k) => BEHIND[k] || (BEHIND[k] = Object.fromEntries(TEAM_CUT[k].figs.map((f) => [f.k, f.k === "lead" || TEAM_CUT[k].figs.some((o) => o !== f && o.foot > f.foot + 12
  && Math.max(0, Math.min(f.x + f.w, o.x + o.w) - Math.max(f.x, o.x)) * Math.max(0, Math.min(f.y + f.h, o.y + o.h) - Math.max(f.y, o.y)) > 0.06 * f.w * f.h)])));
const life = (i, behind) => ({ "--bd": `${3.2 + ((i * 0.37) % 1.4)}s`, "--sd": `${7 + ((i * 1.3) % 4)}s`, "--dl": `${-(i * 0.9)}s`, "--br": behind ? 1.004 : 1.012, "--sw": behind ? "0deg" : `${0.5 + ((i * 0.13) % 0.4)}deg` });

// the team, standing on the page (their backdrop taken out, their shadows kept). Everyone is alive: breathing, shifting their
// weight. The one under the pointer is the one in colour (the rest wash back), and a glass card grows out of the cursor with
// who they are and what they do. K or a click: K's bubble, addressed to them, and a hop
function Stage({ team, D, swap }) {
  const ref = useRef(null), cardRef = useRef(null), cut = TEAM_CUT[team.k];
  const [box, setBox] = useState(null);
  useLayoutEffect(() => { const el = ref.current; if (!el) return; const set = () => setBox({ w: el.clientWidth, h: el.clientHeight }); const ro = new ResizeObserver(set); ro.observe(el); set(); return () => ro.disconnect(); }, []);
  const [hov, setHov] = useState(null); // { f, x, y } in the stage's pixels
  const [pos, setPos] = useState(null), [hop, setHop] = useState(null), leaveT = useRef(0), hovRef = useRef(null); hovRef.current = hov;
  useEffect(() => { setHov(null); setPos(null); }, [team.k]);
  const info = (k) => (k === "lead" ? { k, lead: true, n: team.n, d: team.role } : team.subs.find((x) => x.k === k));
  // the art (1400 × 790) sits in the stage at one scale, centred, feet on the stage's floor
  const geo = () => { const w = ref.current.clientWidth, h = ref.current.clientHeight, s = Math.min(w / 1400, h / ART_H); return { s, ox: (w - 1400 * s) / 2, oy: h - ART_H * s, dy: ART_H - cut.H }; };
  const hit = (cx, cy) => { const b = ref.current.getBoundingClientRect(), { s, ox, oy, dy } = geo(), h = hitOf(team.k);
    const ix = Math.floor((cx - b.left - ox) / s / h.step), iy = Math.floor(((cy - b.top - oy) / s - dy) / h.step);
    if (ix < 0 || iy < 0 || ix >= h.w || iy >= h.h) return null; const v = h.a[iy * h.w + ix]; return v ? info(h.keys[v - 1]) : null; };
  // the front row leans a touch toward the pointer, each by where they stand (the ones at the back hold still)
  const lean = (cx) => { const el = ref.current; if (!el) return; const b = el.getBoundingClientRect(), { s, ox } = geo(), bh = behindOf(team.k);
    el.querySelectorAll(".agt-fig").forEach((n) => { const f = cut.figs.find((x) => x.k === n.dataset.k); if (!f) return;
      const d = cx == null || bh[f.k] ? 0 : Math.max(-1, Math.min(1, ((cx - b.left) - (ox + (f.x + f.w / 2) * s)) / (b.width * 0.5)));
      n.style.setProperty("--lean", `${(d * (D.lean ?? 1.6)).toFixed(2)}deg`); }); };
  const onMove = (e) => { lean(e.clientX); const f = hit(e.clientX, e.clientY), b = ref.current.getBoundingClientRect();
    if (f) { clearTimeout(leaveT.current); if (!hovRef.current || hovRef.current.f.k !== f.k) setHov({ f, x: e.clientX - b.left, y: e.clientY - b.top }); }
    else if (hovRef.current) { clearTimeout(leaveT.current); leaveT.current = setTimeout(() => setHov(null), D.cardWait ?? 90); } };
  const onLeave = () => { lean(null); clearTimeout(leaveT.current); leaveT.current = setTimeout(() => setHov(null), D.cardWait ?? 90); };
  // talking to someone: the bubble takes over from their card (it comes back when you move on to someone else)
  const [quiet, setQuiet] = useState(null);
  useEffect(() => { if (quiet && (!hov || hov.f.k !== quiet)) setQuiet(null); }, [hov && hov.f.k]); // eslint-disable-line react-hooks/exhaustive-deps
  const talkTo = (f) => { setHop({ k: f.k, n: Date.now() }); setQuiet(f.k); toFig(team, f); };

  // where the card sits: above the character's head, from their left edge; the lead (no room above) gets it beside their
  // head. Measured before it paints, so it never lands and then moves
  useLayoutEffect(() => { if (!hov || !cardRef.current || !ref.current) return; const { s, ox, oy, dy } = geo(), fg = cut.figs.find((x) => x.k === hov.f.k); if (!fg) return;
    const w = ref.current.clientWidth, h = ref.current.clientHeight, c = cardRef.current, cw = c.offsetWidth, ch = c.offsetHeight, cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const L = ox + fg.x * s, T = oy + (fg.y + dy) * s, R = L + fg.w * s;
    let left, top;
    if (T - ch - 8 >= 0 && !hov.f.lead) { top = T - ch - 8; left = cl(L + 12, 0, w - cw); }
    else { top = cl(T + (hov.f.lead ? 24 : 12), 0, h - ch); left = R + 8 + cw <= w ? R + 8 : cl(L - cw - 8, 0, w - cw); }
    setPos((p) => ({ left, top, ox: hov.x - left, oy: hov.y - top, first: !p })); }, [hov && hov.f.k, team.k]); // eslint-disable-line react-hooks/exhaustive-deps

  // K while you're on someone: K's bubble, addressed to them (it wins over the plain K)
  useEffect(() => { const kd = (e) => { const h = hovRef.current, t = document.activeElement; if (!h || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.key !== "k" && e.key !== "K")) return;
      if (t && (/^(INPUT|TEXTAREA)$/.test(t.tagName) || t.isContentEditable)) return;
      e.preventDefault(); e.stopImmediatePropagation(); talkTo(h.f); };
    addEventListener("keydown", kd, true); return () => removeEventListener("keydown", kd, true); }, [team]); // eslint-disable-line react-hooks/exhaustive-deps

  const inT = toMotion(D.cardIn || { type: "spring", visualDuration: 0.22, bounce: 0.12 }), mvT = toMotion(D.cardMove || { type: "spring", visualDuration: 0.3, bounce: 0.08 });
  const bh = behindOf(team.k), g = box && geo(), order = [...cut.figs].sort((a, b) => (a.k === "lead" ? -1 : b.k === "lead" ? 1 : a.foot - b.foot)) /* the lead stands at the back */, lead = cut.figs.findIndex((f) => f.k === "lead");
  const mid = (cut.figs.length - 1) / 2;
  // they arrive out from the middle, 40ms apart, and the lead steps in behind them as the last one lands (the lead is partly
  // behind the others, so they're there first); each one's shadow arrives with them
  const arrive = (i) => { const am = (cut.figs.length - 2) / 2, far = Math.max(...cut.figs.map((_, j) => (j === lead ? 0 : Math.abs(j - am))));
    return i === lead ? 0.04 + far * 0.04 : Math.abs(i - am) * 0.04; };
  return (
    <div ref={ref} className={`agt-stage${hov ? " is-on" : ""}`} onPointerMove={onMove} onPointerLeave={onLeave} onClick={(e) => { const f = hit(e.clientX, e.clientY); if (f) talkTo(f); }}
      role="img" aria-label={`${team.n} with ${team.subs.map((f) => f.n).join(", ")}`}>
      {g && <AnimatePresence mode="wait" initial={false}>
        <motion.div key={team.k} className="agt-art" style={{ width: 1400, height: ART_H, transform: `translate(${g.ox}px, ${g.oy}px) scale(${g.s})` }}
          initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: OUT, ease: "linear" } }}>
          {/* each one's floor shadow arrives with them (and gives a little as they hop) */}
          {order.map((f) => { const i = cut.figs.indexOf(f), at = arrive(i), hopping = hop && hop.k === f.k;
            return f.sh && <motion.img key={"sh-" + f.k} className="agt-shadow" src={f.sh.src} alt="" draggable="false" style={{ left: f.sh.x, top: f.sh.y + ART_H - cut.H, width: f.sh.w, height: f.sh.h }}
              initial={{ opacity: 0 }} animate={{ opacity: hopping ? [1, 0.55, 1] : 1, scaleX: hopping ? [1, 0.86, 1] : 1 }}
              transition={hopping ? { duration: 0.42, ease: [0.3, 0.7, 0.4, 1] } : { ...swap, delay: at }} />; })}
          {order.map((f) => { const i = cut.figs.indexOf(f), on = hov && hov.f.k === f.k, dim = hov && !on, hopping = hop && hop.k === f.k;
            // they arrive from the floor, the lead first, then out from the middle
            const at = arrive(i);
            return (
              <motion.div key={f.k} data-k={f.k} className={`agt-fig${dim ? " is-dim" : ""}`} style={{ left: f.x, top: f.y + ART_H - cut.H, width: f.w, height: f.h, ...life(i, bh[f.k]) }}
                initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ ...swap, delay: at }}>
                <motion.div className="agt-up" animate={{ y: hopping ? [0, -26, 0] : 0 }} transition={hopping ? { duration: 0.42, ease: [0.3, 0.7, 0.4, 1] } : { duration: 0.2 }}
                  onAnimationComplete={() => hopping && setHop(null)}>
                  <div className="agt-sw"><img src={f.src} alt="" draggable="false" /></div></motion.div>
              </motion.div>); })}
        </motion.div></AnimatePresence>}
      <AnimatePresence onExitComplete={() => setPos(null)}>{hov && hov.f.k !== quiet && (
        <motion.div ref={cardRef} key="card" className="agt-card" role="tooltip"
          style={{ visibility: pos ? "visible" : "hidden", transformOrigin: pos ? `${pos.ox}px ${pos.oy}px` : "0 0" }}
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: pos ? 1 : 0, scale: pos ? 1 : 0.9, left: pos ? pos.left : 0, top: pos ? pos.top : 0 }}
          exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }}
          transition={{ default: inT, left: pos && !pos.first ? mvT : { duration: 0 }, top: pos && !pos.first ? mvT : { duration: 0 } }}>
          <AnimatePresence mode="popLayout" initial={false}><motion.div key={hov.f.k} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            <b>{hov.f.n}</b><span>{hov.f.d}</span></motion.div></AnimatePresence>
        </motion.div>)}</AnimatePresence>
    </div>
  );
}
