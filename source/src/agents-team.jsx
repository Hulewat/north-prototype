// Agents: the teams. Each lead stands with the agents under them, in Seth's art. Pick a team on the strip; the photo is the
// team, and every character in it is live: hover one and a card grows out of the cursor saying who they are and what they do;
// K (or a click) starts a conversation with them, addressed. Under the photo, the lead and the three ways you move work
// forward with someone you manage: ask a question, give a task, add a routine. Beside it, their routines (open one to change it
// or turn it off) and what they're running right now. Nothing here waits on you; this page is for moving things.
import { GrowField } from "./grow.jsx";
import { LongText } from "./longtext.jsx";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { toMotion } from "./lib.js";
import { useHierarchy } from "./hz.js";
import { AGENTS } from "./agents.jsx";
import { TEAM_ART, TEAM_CUT } from "./team-art.js";
import { useRoutines, RoutineSheet, RoutineMark, mine, ownerName, spread } from "./routines.jsx";
import { useWho, seatOf, getWho } from "./seat.js";
import { Bar, live } from "./work.jsx";
import { DotSphere, LetterLight } from "./goals.jsx";
import { NorthLogo } from "./marks.jsx";
import { rosterFor } from "./roster.js";

// the cards: the North card (a paper face inside the warm well, the well showing as a footer under it). A routine's mark is the
// routine glyph, standing still: it isn't running, it runs when its moment comes. A job's mark is its working dots, each job on
// its own clock; its footer is how far along it is
function RoutineCard({ r, st, line, onOpen }) {
  return (
    <button type="button" className={`agt-card2${r.stage === "off" ? " is-off" : ""}`} aria-label={r.t} onClick={onOpen}>
      <span className="agt-cf"><span className="agt-cm"><RoutineMark /></span><span className="agt-ct"><LongText as="b" lines={2} text={r.t} /><span>{r.when.charAt(0).toUpperCase() + r.when.slice(1)}</span></span></span>
      <span className="agt-cb"><em>{line || `${st}${r.last ? ` · ${r.last}` : ""}`}</em><Arrow /></span>
    </button>);
}
// a lead's routines, as tiles: what each does, when, and where it stands. One about something opens its sheet over the page; one
// North offered in a chat opens that chat (the design system draws this too)
// a lead's routines, the ones this page shows (the phone's Agents shows the same: magents.jsx)
// the seat's own; leadership also sees the ones people shared with their teams (the playbook), never anyone's personal ones
export const leadRoutines = (all, k, who = getWho()) => { const ofK = (r) => r.stage !== "no" && (r.lead || r.agent) === k;
  return [...all.filter((r) => ofK(r) && mine(r, who)), ...(!seatOf(who) ? all.filter((r) => ofK(r) && r.shared && !mine(r, who)) : [])]; };
export function RoutineTiles({ k, name }) {
  const who = useWho(), all = useRoutines(), rts = leadRoutines(all, k, who);
  const [open, setOpen] = useState(null);
  const openRt = (e, r) => { const b = e.currentTarget.getBoundingClientRect();
    if (r.about) { setOpen({ id: r.id, from: { left: b.left, top: b.top, width: b.width, height: b.height }, host: e.currentTarget.closest(".main") }); return; } /* it opens over the page its tile is on */
    if (r.piece) dispatchEvent(new CustomEvent("north:open-thread", { detail: { id: r.chat || (r.id === "mondaysync" ? "t-sync" : "t-web") } })); };
  const stOf = (r) => (r.stage === "on" ? "On" : r.stage === "off" ? "Off" : "Needs your OK");
  return <>
    {rts.length ? <div className="agt-tiles">{rts.map((r) => <RoutineCard key={r.id} r={r} st={stOf(r)} line={mine(r, who) ? null : `${ownerName(r)}'s · ${r.shared.team} · ${spread(r)}`} onOpen={(e) => openRt(e, r)} />)}</div>
      : <p className="agt-none">None yet. North offers one when you ask {name} for the same thing twice.</p>}
      {typeof document !== "undefined" && createPortal(<AnimatePresence>{open && <RoutineSheet key={open.id} id={open.id} from={open.from} host={open.host} onClose={() => setOpen(null)} />}</AnimatePresence>, document.body)}
  </>;
}
// a job opens in its own card, in the order you'd want it: the chart of what it's working on, its steps (done, the one it's on,
// what's next), then the conversation about it with whoever's doing it. A question gets an answer; anything else is a note that
// goes into the job (naSteer) and they say what they'll change. The talk stays with the job if you close it
const TALK = {};
export const hello = (st) => st === "done" ? "Ask me anything about this, or tell me what to change and I’ll bring back a new version." : st === "run" ? "I’m still on this. Ask how it’s going, or steer it." : "This is next for me. Ask about it, or tell me what to change before I start.";
const SD = { done: <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 6.2 5 8.5l4.5-5" /></svg> };
function JobCard({ c, open, onToggle, lead }) {
  useTicker(700);
  const NA = window.__northAgents || {}, L = live(c), j = c.j, who = (AGENTS[j.ag] || {}).n || lead;
  const [msgs, setMsgs] = useState(() => TALK[j.id] || [{ t: hello(j.st) }]), [txt, setTxt] = useState(""), [busy, setBusy] = useState(false);
  const put = (m) => setMsgs((M) => (TALK[j.id] = [...M, m]));
  const send = async () => { const t = txt.trim(); if (!t || busy) return; setTxt(""); put({ me: true, t }); setBusy(true);
    const q = NA.isAsk && NA.isAsk(t); let r = null;
    try { if (q) r = await NA.ask?.(j.id, t);
      else if (j.st === "done") { NA.rework?.(j.id, t.replace(/[.!]+$/, "")); r = `Got it. I’ll rework it with that and bring v${(j.v || 1) + 1} back here.`; }
      else r = await NA.steer?.(j.id, t); } catch (e) {}
    put({ t: r || "Got it. I’ll work that in before I go on." }); setBusy(false); };
  const steps = open && NA.steps ? NA.steps(j.id) : [];
  // under the title: the step it's on while it works; otherwise where it stands, in words
  const sub = j.st === "run" ? <LetterLight text={L.step || ""} /> : j.st === "done" ? (/^\d/.test(j.at || "") ? `Ready for you · finished at ${j.at}` : "Ready for you") : j.st === "wait" ? (j.wait || "Up next") : "Up next";
  const stop = (e) => e.stopPropagation();
  const ease = [0.22, 1, 0.36, 1];
  return (
    <motion.div layout="position" className={`agt-card2${open ? " is-open" : ""}`} role="button" tabIndex={0} aria-expanded={open} aria-label={c.t} onClick={onToggle} onKeyDown={(e) => e.key === "Enter" && e.target === e.currentTarget && onToggle()}>
      <span className="agt-cf">
        <span className="agt-cr"><span className="agt-cm"><DotSphere seed={c.k} run={L.run} stage={L.k} size={20} /></span>
          <span className="agt-ct"><LongText as="b" lines={2} text={c.t} />
            {/* closed, the line under the title is the step it's on; open, the steps say it, so the line folds away */}
            <AnimatePresence initial={false}>{!open && <motion.span key="s" className="agt-cs" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }}>
              {sub}</motion.span>}</AnimatePresence></span></span>
        <AnimatePresence initial={false}>{open && <motion.span key="x" className="agt-cx" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }}>
          <span className="agt-cx-in" onClick={stop}>
            {NA.Viz && <span className="agt-cv"><NA.Viz id={j.id} /></span>}
            {steps.length > 0 && <ol className="agt-steps">{steps.map((x, i) => <li key={i} className={`is-${x.st}`}><i>{x.st === "done" ? SD.done : null}</i>
              <span><span>{x.st === "now" ? <LetterLight text={x.l} /> : x.l}</span>{x.sub && <em>{x.sub}</em>}</span></li>)}</ol>}
            <span className="agt-talk">{msgs.map((m, i) => <motion.span key={i} className={`agt-msg${m.me ? " is-me" : ""}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }}>
              <b>{m.me ? "You" : who}</b><span>{m.t}</span></motion.span>)}
              {busy && <span className="agt-msg"><b>{who}</b><span><LetterLight text="Thinking it over" /></span></span>}</span>
            <span className="agt-say"><GrowField value={txt} placeholder={`Ask ${who}, or tell them what to change…`} onChange={(e) => setTxt(e.target.value)}
              onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") send(); if (e.key === "Escape") { setTxt(""); e.currentTarget.blur(); } }} />
              <AnimatePresence initial={false}>{txt.trim() && <motion.button key="s" type="button" className="agt-send" aria-label="Send" onClick={send} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.16 }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" /></svg></motion.button>}</AnimatePresence></span></span>
        </motion.span>}</AnimatePresence></span>
      <span className="agt-cb">{L.pct != null && <Bar pct={L.pct} />}<Chev open={open} /></span>
    </motion.div>);
}
const Chev = ({ open }) => <svg className={`agt-chev${open ? " is-open" : ""}`} width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" /></svg>;
// the rest of a lead's work opens right here as the same cards (working, then ready for you, then up next), each opening in place
const ORDER = { run: 0, done: 1, queue: 2, wait: 2 };
function AllWork({ jobs, NA, lead, jobOpen, setJobOpen }) {
  const js = [...jobs].sort((a, b) => (ORDER[a.st] ?? 3) - (ORDER[b.st] ?? 3));
  return (
    <motion.div className="agt-all" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
      <div className="agt-tiles">{js.map((j) => <JobCard key={j.id} c={{ k: `job-${j.id}`, kind: "job", j, d: NA.detail ? NA.detail(j.id) : null, t: j.t }} lead={lead} open={jobOpen === j.id} onToggle={() => setJobOpen((o) => (o === j.id ? null : j.id))} />)}</div>
    </motion.div>);
}

// what each team is for, in a line (placeholder, like the roles, until Seth writes them)
export const ABOUT = {
  riley: "Finds, works and closes new revenue: prospecting, inbound, deal support and expansion.",
  calvin: "Gets customers live and keeps them: onboarding, value, support and renewals.",
  marco: "Fills the top of the funnel: paid, email, the website, social and events.",
  penny: "Keeps the books and the plan: close, reporting, forecasting, billing and spend.",
  dean: "What every agent knows: the product, the messaging, the market and how to use it.",
  orin: "Runs go-to-market work end to end: research, writing, design, compliance and the numbers.",
  fia: "Behind every customer: systems, the agents themselves, contracts, partners and proof.",
};
// a character's face for a list: the top of their cutout, in a circle
// the head sits in the middle, about the width of the circle (team-art.js has where each head is in its cutout)
export const Face = ({ lk, k, size = 28 }) => { const f = ((TEAM_CUT[lk] || {}).figs || []).find((x) => x.k === k); if (!f) return <span className="agt-face" />;
  const W = (size * 1.15) / (f.hs || 0.8), H = (W * f.h) / f.w;
  return <span className="agt-face" style={{ width: size, height: size }}><img src={f.src} alt="" draggable="false" style={{ width: W, height: H, left: size / 2 - (f.hx ?? 0.5) * W, top: size / 2 - (f.hy ?? 0.18) * H }} /></span>; };

// who's in each team, by the name of the character they are in the art (team-art.js has where each one stands). Roles are
// placeholders until Seth names them
const A = (k, n, d, lk) => ({ k, n, d, lk }); // lk: when their face is in another team's photo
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
    A("duck", "Events and webinars agent", "Promotes and runs events"),
    A("seo", "SEO and AI search agent", "Rankings in search and AI"), A("duck", "Partner agent", "Partnerships and affiliates", "fia"),
    A("hippo", "Advocacy agent", "Reviews, references and proof", "fia")] },
  { k: "penny", n: "Penny", role: "Finance", subs: [
    A("alligator", "Close agent", "Month-end close and reconciliations"), A("chameleon", "Reporting agent", "Board, bank and investor reporting"),
    A("frog", "Planning agent", "Forecast, budget and model"), A("meerkat", "Billing and collections agent", "Invoices, failed payments, AR"),
    A("lemur", "Comp and spend agent", "Commissions, payouts and vendor spend")] },
  { k: "dean", n: "Dean", role: "Company brain", subs: [
    A("hedgehog", "Product knowledge agent", "Product facts"), A("skunk", "Messaging agent", "Messaging rules"),
    A("bat", "Terry", "Real estate expert"), A("cockatoo", "MAD", "Mega Agent Database"),
    A("hyena", "Enablement agent", "Trains the humans")] },
  { k: "orin", n: "Orin", role: "GTM", subs: [
    A("sloth", "Rex", "Research"), A("walrus", "Arthur", "Writing"),
    A("capybara", "Designer agent", "Design, with Arthur"), A("quokka", "Vera", "Compliance and consistency"),
    A("penguin", "Analytics agent", "Numbers behind the GTM work")] },
  { k: "fia", n: "Fia", role: "For customers", subs: [
    A("kangaroo", "RevOps agent", "Systems and process"), A("cow", "Agent ops agent", "Runs the agents"),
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

const Plus = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M6 2v8M2 6h8" /></svg>;
function Arrow() { return <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 6h8M7 3l3 3-3 3" /></svg>; }

function useTicker(ms) { const [, f] = useState(0); useEffect(() => { const t = setInterval(() => f((v) => v + 1), ms); return () => clearInterval(t); }, [ms]); }

// ---- the org chart (Seth's Figma, "Org chart" 972:464): North at the top; a line down to a bar across the seven leads, each
// department named in a glass holder sitting on the bar; each lead standing on one floor under it; a line down from each lead
// into their team's box: one cell per agent, all the same size, outlined in the team's colour (a tint of their agents' own).
// Everyone stands at one height (agents 65, leads 106; a few tall ones as Seth set them) with their floor shadow from the art.
// It builds top down, each level on the one before it. Hovering an agent opens their card out of the box's stroke.
const EZ = [0.22, 1, 0.36, 1];
const TINT = { riley: "#c8e1b7", calvin: "#ecc3b2", marco: "#efbccb", penny: "#b2e0ca", dean: "#d2bde6", orin: "#bac7e6", fia: "#ecd9a8" };
// the order down each box, where Seth's Figma differs from the team photo's
const OC_ORDER = { riley: ["fox", "owl", "weasel", "llama", "goose"] };
const ocSubs = (t) => (OC_ORDER[t.k] ? OC_ORDER[t.k].map((k) => t.subs.find((f) => f.k === k)) : t.subs);
const AG_H = { goose: 97, llama: 85, chameleon: 71 }, AG_H0 = 65, LEAD_H = 106; // heights as the Figma has them
// a character standing at height h, feet on the floor, their shadow under them. Agents keep the shadow cut from the team photo;
// a lead's photo shadow is tangled with the people around them, so a lead gets a clean soft contact shadow instead
function Body({ lk, k, h, lead }) {
  const f = ((TEAM_CUT[lk] || {}).figs || []).find((x) => x.k === k);
  if (!f) return <span className="oc-nofig" aria-hidden="true"><i /></span>;
  const s = h / f.h, w = f.w * s;
  return (
    <span className="oc-body" style={{ width: w, height: h }}>
      {lead ? <i className="oc-contact" style={{ width: w * 1.7 }} />
        : f.sh && <img className="oc-sh" src={f.sh.src} alt="" draggable="false" style={{ left: (f.sh.x - f.x) * s, top: (f.sh.y - f.y) * s, width: f.sh.w * s, height: f.sh.h * s }} />}
      <img className="oc-fig" src={f.src} alt="" draggable="false" style={{ width: w, height: h }} />
    </span>);
}
const short = (n) => n.replace(/ agent$/i, "").replace(/ and /g, " & ");
// the build is one wave down the page from North: everything arrives when the wave reaches its height (V px a second),
// and a beat later the further its column is from the middle (the bar draws out from North). No level waits for the one
// before to finish, so it flows rather than steps. y is measured from the bar
const V = 900, SIDE = 0.06, Y0 = 160;
const at = (y, i = 3) => 0.05 + (y + Y0) / V + Math.abs(i - 3) * SIDE;
const ROW_Y = { lead: 18, name: 138, out: 160, box: 178, cell: 136 };
// who someone is, for the hover: their role's title, then what they do (the roster's first sentence). A named agent's title
// is their role ("Real estate expert"); otherwise the agent's full name is the role ("Deal support agent")
const first = (d) => (d || "").split(/(?<=\.)\s/)[0];
function whoIs(o) {
  const R = rosterFor(o.lead ? o.t.n : o.f.n);
  if (o.lead) return { title: R ? R.t.replace(/ · .*$/, "") : `${o.t.role} lead`, does: R ? first(R.d) : "Research, writing, design, compliance and analytics for every team." };
  const named = !/ agent$/i.test(o.f.n);
  return { title: named && R ? R.t : o.f.n, does: R ? first(R.d) : o.f.d };
}
function OrgChart({ onTeam }) {
  const rise = (d, dur = 0.55) => ({ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: dur, ease: EZ, delay: d } });
  const draw = (d, dur, axis = "Y") => ({ initial: { [`scale${axis}`]: 0 }, animate: { [`scale${axis}`]: 1 }, transition: { duration: dur, ease: [0.3, 0.1, 0.3, 1], delay: d } });
  const ref = useRef(null), [open, setOpen] = useState(null), outT = useRef(0);
  // hover: a faint wash of their department's colour opens out of their cell, sideways along the grid, to the next column's
  // far line (into the gap and over the neighbour, never past a line). They don't move: the real cell sits above the wash, its
  // name steps aside, and their title and what they do sit right beside them
  const grow = (e, o, i) => { clearTimeout(outT.current);
    const el = e.currentTarget, c = ref.current.getBoundingClientRect(), boxes = [...ref.current.querySelectorAll(".oc-box")];
    const left = i >= 4, box = boxes[i].getBoundingClientRect(), nb = boxes[left ? i - 1 : i + 1].getBoundingClientRect();
    let top, bottom;
    if (o.lead) { const r = el.getBoundingClientRect(); top = r.top + 2; bottom = r.bottom + 6; }
    else { const li = el.closest("li"), r = li.getBoundingClientRect(); top = r.top - (li.previousElementSibling ? 1 : 0); bottom = r.bottom; }
    const body = el.querySelector(".oc-body, .oc-nofig").getBoundingClientRect();
    const L = (left ? nb.left : box.left) - c.left, W = left ? box.right - nb.left : nb.right - box.left, from = { left: box.left - c.left, width: box.width };
    // the words: 14 from their side of the character, 16 in from the far line
    const tx = left ? { right: box.right - body.left + 14, width: body.left - 14 - nb.left - 16 } : { left: body.right + 14 - box.left, width: nb.right - 16 - (body.right + 14) };
    setOpen({ ...o, left, top: top - c.top, h: bottom - top, from, to: { left: L, width: W }, tx }); };
  const shut = () => { clearTimeout(outT.current); outT.current = setTimeout(() => setOpen(null), 60); };
  const keep = () => clearTimeout(outT.current);
  // K on someone in the chart: the bubble comes up already addressed to them (as the team photo does), and their hover
  // folds away first so the bubble never sits on top of it. Caught before the chat's own K, which would ask about the page
  const openRef = useRef(null); openRef.current = open;
  useEffect(() => { const k = (e) => { const o = openRef.current; if (!o || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || (e.key !== "k" && e.key !== "K")) return;
      const t = document.activeElement; if (t && (/INPUT|TEXTAREA/.test(t.tagName) || t.isContentEditable)) return;
      e.preventDefault(); e.stopImmediatePropagation(); clearTimeout(outT.current); setOpen(null); toFig(o.t, o.lead ? { lead: true } : o.f); };
    addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, []);
  return (
    <div className="oc" ref={ref} aria-label="Org chart">
      <div className="oc-top">
        <motion.div className="oc-north" {...rise(at(-118))}>
          <span className="oc-nm"><NorthLogo size={22} /></span>
          <span className="oc-nt"><b>North</b><span>Chief of staff</span></span>
        </motion.div>
        <motion.i className="oc-v oc-v-top" {...draw(at(-43), 0.22)} />
      </div>
      <div className="oc-row">
        <motion.i className="oc-bar" {...draw(at(0), 3 * SIDE + 0.12, "X")} />
        {TEAMS.map((t, i) => { const subs = ocSubs(t), boxH = subs.length * ROW_Y.cell;
          return (
          <div key={t.k} className="oc-col" style={{ "--tint": TINT[t.k] }}>
            <motion.span className="oc-dept" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: EZ, delay: at(0, i) }}>{t.role}</motion.span>
            <motion.i className="oc-v oc-v-in" {...draw(at(0, i), 0.2)} />
            <motion.button type="button" className={`oc-lead${open && open.key === t.k ? " is-on" : ""}`} onClick={() => onTeam(t.k)} aria-label={`${t.n}, ${t.role}. Open the team`}
              onPointerEnter={(e) => grow(e, { key: t.k, lead: true, t }, i)} onPointerLeave={shut} onFocus={(e) => grow(e, { key: t.k, lead: true, t }, i)} onBlur={shut} {...rise(at(ROW_Y.lead, i))}>
              <span className="oc-floor"><Body lk={t.k} k="lead" h={LEAD_H} lead /></span>
              <b className="oc-ln">{t.n}</b>
            </motion.button>
            <motion.i className="oc-v oc-v-out" {...draw(at(ROW_Y.out, i), 0.2)} />
            {/* the box builds cell by cell as the wave comes down it: each cell's outline fades in and its agent stands up */}
            <ul className="oc-box" aria-label={`${t.n}'s agents`}>
              {subs.map((f, j) => { const key = t.k + f.n + j, o = { key, f, t, h: AG_H[f.k] || AG_H0 }, d = at(ROW_Y.box + j * ROW_Y.cell, i);
                return (
                <motion.li key={key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, ease: "linear", delay: d }}>
                  <motion.button type="button" className={`oc-ag${open && open.key === key ? " is-on" : ""}`} aria-label={`${f.n}: ${f.d}`} onClick={() => toFig(t, f)}
                    onPointerEnter={(e) => grow(e, o, i)} onPointerLeave={shut} onFocus={(e) => grow(e, o, i)} onBlur={shut} {...rise(d + 0.06, 0.5)}>
                    <Body lk={f.lk || t.k} k={f.k} h={o.h} /><span className="oc-an">{short(f.n)}</span>
                  </motion.button>
                </motion.li>); })}
            </ul>
          </div>); })}
      </div>
      <AnimatePresence>{open && (() => { const w = whoIs(open);
        return (
        <motion.div key={open.key} className={`oc-open${open.left ? " is-left" : ""}`} style={{ top: open.top, "--oh": `${open.h}px`, "--tint": TINT[open.t.k] }} role="button" tabIndex={-1}
          initial={{ ...open.from, opacity: 0 }} animate={{ ...open.to, opacity: 1 }} exit={{ ...open.from, opacity: 0, transition: { duration: 0.22, ease: EZ } }}
          transition={{ duration: 0.5, ease: EZ, opacity: { duration: 0.1, ease: "linear" } }}
          onPointerEnter={keep} onPointerLeave={shut} onClick={() => (open.lead ? onTeam(open.t.k) : toFig(open.t, open.f))}>
          <motion.span className="oc-open-t" style={open.tx} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, ease: "linear", delay: 0.2 }}>
            <b>{w.title}</b><span>{w.does}</span>
          </motion.span>
        </motion.div>); })()}</AnimatePresence>
    </div>);
}

export function AgentsTeams({ M, scrollRef }) {
  useHierarchy(); // Agents wears the hierarchy (Seth, Dec 17: "these screens now feel old with blue type everywhere")
  const D = (M && M.agents) || {};
  // a new team: the old words go (0.1s), then the new words and the new photo come in together, on the same clock
  const sw0 = D.teamSwap || { type: "easing", duration: 0.32, ease: [0.22, 1, 0.36, 1] }, swap = { ...toMotion(sw0), delay: OUT };
  const [k, setK0] = useState(() => { try { const v = localStorage.getItem("north:agents-team"); return TEAMS.some((t) => t.k === v) ? v : "riley"; } catch (e) { return "riley"; } });
  const setK = (v) => { setK0(v); try { localStorage.setItem("north:agents-team", v); } catch (e) {} };
  const team = TEAMS.find((t) => t.k === k), isAg = !!AGENTS[k];
  // the page's two views: the org chart (everyone at once) and the teams (one team in its photo)
  // it always opens on the teams; the org chart is a switch for this visit, not remembered
  const [view, setView] = useState("teams");

  // routines: this lead's, live

  // what they're running, live from the agents' own work
  useTicker(1500);
  const NA = typeof window !== "undefined" && window.__northAgents;
  // leadership sees all of a lead's work; anyone else, only their own lane's (seat.js)
  const who = useWho(), seat = seatOf(who), yours = (j) => !seat || j.mine || seat.lanes.includes(j.lane);
  const mine = isAg && NA && NA.jobs ? NA.jobs().filter((j) => j.ag === k && !j.arch && !j.scale && yours(j)) : [];
  const run = mine.filter((j) => j.st === "run").sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0) || b.prog - a.prog), queued = mine.filter((j) => j.st === "wait" || j.st === "queue").length;
  const jobs = run.slice(0, 2).map((j) => ({ j, d: NA.detail ? NA.detail(j.id) : null }));
  const count = [run.length ? `${run.length} running` : "", queued ? `${queued} queued` : ""].filter(Boolean).join(", ");
  const [allOn, setAllOn] = useState(false), [jobOpen, setJobOpen] = useState(null); useEffect(() => { setAllOn(false); setJobOpen(null); }, [k]);
  // Esc closes an open job card (not while you're typing in it: there Esc clears and leaves the field first)
  useEffect(() => { if (!jobOpen) return; const f = (e) => { if (e.key !== "Escape" || e.defaultPrevented || (e.target.closest && e.target.closest("input, textarea, [contenteditable]"))) return; setJobOpen(null); };
    addEventListener("keydown", f); return () => removeEventListener("keydown", f); }, [jobOpen]);
  const shownIds = new Set(jobs.map(({ j }) => j.id)), allJobs = mine.filter((j) => j.st !== "need" && !shownIds.has(j.id)), rest = allJobs.length;
  // add one: K's bubble at the button, addressed to the lead (a routine starts "Whenever …" and comes back as a routine card)
  const bub = (text) => dispatchEvent(new CustomEvent("north:summon", { detail: { text } }));
  const addTask = () => bub(`@${team.n} `);
  const addRoutine = () => { window.__northRoutineFor = { k, n: team.n, at: Date.now() }; bub(`@${team.n} Whenever `); };

  return (
    <div className={`ch agt${view === "org" ? " is-org" : ""}`}>
      <header className="agt-head"><h1>Agents</h1>
        <div className="seg seg-sm" role="tablist" aria-label="Agents view">{[["teams", "Teams"], ["org", "Org chart"]].map(([v, l]) => (
          <button key={v} type="button" role="tab" aria-selected={view === v} className={view === v ? "on" : ""} onClick={() => setView(v)}>
            {view === v && <motion.span layoutId="seg-agents-view" className="seg-pill" transition={{ type: "spring", visualDuration: 0.38, bounce: 0.16 }} />}<span className="seg-t">{l}</span></button>))}</div>
      </header>
      {/* its own presence scope: the page's wrapper mounts with initial={false}, which would skip the chart's build-in */}
      <AnimatePresence mode="wait">{view === "org" ? <motion.div key="org" exit={{ opacity: 0, transition: { duration: 0.15 } }}><OrgChart onTeam={(t) => { setK(t); setView("teams"); }} /></motion.div> : <motion.div key="teams" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.3 }}>
      <div className="agt-strip" role="tablist" aria-label="Teams">{TEAMS.map((t) => (
        <button key={t.k} type="button" role="tab" aria-selected={t.k === k} className={`agt-team${t.k === k ? " is-on" : ""}`} style={{ "--dim": D.dimOthers ?? 0.55 }} onClick={() => setK(t.k)}>
          <span className="agt-th"><img src={TEAM_ART[t.k]} alt="" draggable="false" /></span>
          <span className="agt-tt"><b>{t.n}</b><span>{t.role}</span></span></button>))}</div>

      <div className="agt-grid">
        <div className="agt-l">
          <Stage team={team} D={D} swap={swap} />
          <AnimatePresence mode="wait" initial={false}><motion.div key={k} className="agt-who" {...fade(swap)}>
            <h2>{team.role}: {team.n} Lead</h2>
            <p className="agt-about">{ABOUT[k]}</p>
            <ul className="agt-resp">{team.subs.map((f) => <li key={f.n}><button type="button" className="agt-rs" onClick={() => toFig(team, f)}>
              <Face lk={f.lk || k} k={f.k} /><span><b>{f.n}</b><span>{f.d}</span></span></button></li>)}</ul>
          </motion.div></AnimatePresence>
        </div>
        <AnimatePresence mode="wait" initial={false}><motion.aside key={k} className="agt-r" {...fade(swap)}>
          <section className="agt-sec"><div className="agt-sh"><h6 className="agt-lb">Their Routines</h6><button type="button" className="agt-add" onClick={addRoutine}><Plus />Add a routine</button></div>
            <RoutineTiles k={k} name={team.n} /></section>
          {/* tasks live on Work now: a lead's page is who they are and what they do on their own (their routines) */}
        </motion.aside></AnimatePresence>
      </div></motion.div>}</AnimatePresence>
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
export function Stage({ team, D, swap }) {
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
        <motion.div ref={cardRef} key="card" className="tip agt-card" role="tooltip" /* the chat's tooltip, as every tooltip (Seth, Dec 16) */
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
