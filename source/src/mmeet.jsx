// ---- North Mobile · a meeting, opened (from Your Day's calendar). Built for the phone, not the desktop recap squeezed in:
// the name big with when and who under it, what happened in a paragraph, your tasks as cards, then the record as plain phone
// lists (decided, everyone's tasks, the next agenda), and the transcript and earlier meetings as rows you go into.
// The transcript is its own page: a search field, the parts as headers that stay pinned while you read under them, each line
// the speaker and the minute over the words, full width.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BackBtn } from "./mchat.jsx";
import { nameOf } from "./work.jsx";
import { Av } from "./goals.jsx"; // the people's own faces, you included (the same as desktop's recap)
const Face = ({ k, size }) => <Av k={k} size={size} />;
import { YourTasks, tasksOf, toggleTask, isDone, useSt } from "./meetings.jsx";
import { FILE_OF } from "./files.jsx";
import { getWho } from "./seat.js";

const NAVY = "#093555", EASE = [0.22, 1, 0.36, 1], PUSH = [0.32, 0.72, 0, 1];
const CHEV = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#b5b1ac" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg>;
const TICK = <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 5.2 4.1 7.3 8 2.8" /></svg>;
const shortDay = (d) => d.replace(/^(\w{3})\w*day/, "$1"); // "Tuesday, Nov 10" → "Tue, Nov 10"
const useEsc = (f) => useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); f(); } }; addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, []);

// a page you go into: it comes in from the right over what you were on, Back where the menu sits, and leaves the same way
function Page({ label, onBack, children, scrollRef }) {
  const own = useRef(null), sc = scrollRef || own, [under, setUnder] = useState(false); // scrolled: a bar comes in behind Back
  useEffect(() => { const el = sc.current; if (!el) return; const f = () => setUnder(el.scrollTop > 8); el.addEventListener("scroll", f, { passive: true }); return () => el.removeEventListener("scroll", f); }, []);
  return (
    <motion.div className="mmt" role="dialog" aria-label={label} initial={{ x: "100%" }} animate={{ x: 0, transition: { duration: 0.34, ease: PUSH } }} exit={{ x: "100%", transition: { duration: 0.28, ease: PUSH } }}>
      <motion.i className="mmt-band" aria-hidden="true" initial={false} animate={{ opacity: under ? 1 : 0 }} transition={{ duration: 0.2 }} />
      <BackBtn className="ndp-back mmt-back" onClick={onBack} />
      <div className="mmt-s" ref={sc} data-scroll>{children}</div>
    </motion.div>);
}

// a row of the record: tick it when it's done (yours or anyone's), the person and when on the right
function TaskRow({ t }) {
  const done = isDone(t);
  return (
    <li className={`mmt-task${done ? " is-done" : ""}`}>
      <button type="button" className={`mmt-cb${done ? " is-on" : ""}`} role="checkbox" aria-checked={done} aria-label={t.t} onClick={() => toggleTask(t)}>
        <motion.span initial={false} animate={{ scale: done ? 1 : 0.4, opacity: done ? 1 : 0 }} transition={{ duration: 0.22, ease: EASE }}>{TICK}</motion.span></button>
      <span className="mmt-task-t">{t.t}</span>
      <Face k={t.who} size={24} /><em>{t.due}</em>
    </li>);
}

export function MeetingPhone({ m, wi = 0, onBack }) {
  useSt(); useEsc(onBack);
  const w = m.weeks[wi], me = getWho(), all = tasksOf(w), mine = all.filter((t) => t.who === me), rest = all.filter((t) => t.who !== me);
  const doc = w.tx && FILE_OF(w.tx), [tx, setTx] = useState(null), [earlier, setEarlier] = useState(null);
  const others = w.who.filter((k) => k !== me), names = [...others.map((k) => nameOf(k, me)), w.who.includes(me) ? "you" : null].filter(Boolean);
  const list = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0] || "");
  const listed = [...mine.filter(isDone), ...rest];
  return (<>
    <Page label={`${m.t}, ${w.d}`} onBack={onBack}>
      <header className="mmt-h">
        <h1>{m.t}</h1>
        <p>{shortDay(w.d)} · {w.mins} min · {m.type}</p>
        <div className="mmt-who"><span className="mmt-faces">{w.who.map((k, i) => <span key={k} style={{ zIndex: 10 - i }}><Face k={k} size={24} /></span>)}</span><span>{list(names)}</span></div>
      </header>
      <p className="mmt-story">{w.recap}</p>
      {mine.length > 0 && <YourTasks tasks={mine} w={w} className="mg-yours mmt-yours" undo={false} gap={4} />}
      {w.decided.length > 0 && <section className="mmt-sec"><h3>Decided</h3>
        <ul className="mmt-list">{w.decided.map((d, j) => { const min = w.src && w.src[j];
          return <li key={d}>{doc && min != null
            ? <button type="button" className="mmt-row" onClick={() => setTx({ min })}><span>{d}</span><em>{min} min</em>{CHEV}</button>
            : <div className="mmt-row"><span>{d}</span></div>}</li>; })}</ul></section>}
      {listed.length > 0 && <section className="mmt-sec"><h3>{mine.some(isDone) || !mine.length ? "Tasks" : "Everyone else’s tasks"}</h3>
        <ul className="mmt-list"><AnimatePresence initial={false}>{listed.map((t) => <motion.div key={t.k} layout="position" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.36, ease: EASE }}><TaskRow t={t} /></motion.div>)}</AnimatePresence></ul></section>}
      {w.latest && m.agenda && m.agenda.length > 0 && <section className="mmt-sec"><h3>Next time<em>{m.next}</em></h3>
        <ol className="mmt-list mmt-ag">{m.agenda.map(([t, who, s], i) => <li key={t}><span className="mmt-n">{i + 1}</span><span className="mmt-ag-t"><b>{t}</b><small>{s}</small></span><Face k={who} size={24} /></li>)}</ol></section>}
      {(doc || m.weeks.length > 1) && <section className="mmt-sec">
        <ul className="mmt-list">
          {doc && <li><button type="button" className="mmt-row is-go" onClick={() => setTx({ min: null })}><span>Transcript</span><em>{w.mins} min{doc.parts ? ` · ${doc.parts.length} parts` : ""}</em>{CHEV}</button></li>}
          {m.weeks.map((x, j) => j !== wi && <li key={x.id}><button type="button" className="mmt-row is-go" onClick={() => setEarlier(j)}><span>{j < wi ? "Later meeting" : "Earlier meeting"}</span><em>{shortDay(x.d)}</em>{CHEV}</button></li>)}
        </ul></section>}
    </Page>
    <AnimatePresence>{tx && doc && <TranscriptPhone key="tx" doc={doc} title={`${m.t} · ${shortDay(w.d).split(", ").pop()}`} min={tx.min} onBack={() => setTx(null)} />}</AnimatePresence>
    <AnimatePresence>{earlier != null && <MeetingPhone key={"w" + earlier} m={m} wi={earlier} onBack={() => setEarlier(null)} />}</AnimatePresence>
  </>);
}

// the transcript, for a thumb: search at the top, the parts as headers pinned while you're in them, every line full width
function TranscriptPhone({ doc, title, min, onBack }) {
  useEsc(onBack);
  const [q, setQ] = useState(""), sc = useRef(null), ql = q.trim().toLowerCase();
  const groups = useMemo(() => (doc.parts || [["", 0]]).map(([t, at], j, P) => ({ t, at, lines: doc.lines.filter((l) => l[0] >= at && (j === P.length - 1 || l[0] < P[j + 1][1])) })), [doc]);
  const hits = ql.length > 1 ? doc.lines.filter((l) => (l[1] + " " + l[2]).toLowerCase().includes(ql)).length : null;
  // opened at a moment (a decision's minute): it lands on that line and lights it once
  const [flash, setFlash] = useState(min);
  useLayoutEffect(() => { if (min == null || !sc.current) return; const el = sc.current.querySelector(`[data-min="${min}"]`) || [...sc.current.querySelectorAll("[data-min]")].find((e) => +e.dataset.min >= min);
    if (el) sc.current.scrollTop = el.offsetTop - 150; const t = setTimeout(() => setFlash(null), 1800); return () => clearTimeout(t); }, []);
  const mark = (s) => { if (!ql || ql.length < 2) return s; const i = s.toLowerCase().indexOf(ql); return i < 0 ? s : <>{s.slice(0, i)}<mark>{s.slice(i, i + ql.length)}</mark>{s.slice(i + ql.length)}</>; };
  return (
    <Page label="Transcript" onBack={onBack} scrollRef={sc}>
      <header className="mmt-h is-tx"><h1>Transcript</h1><p>{title}</p></header>
      <div className="mmt-find">
        <label className="mmt-search"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="#8a8a8a" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.8" /><path d="m10.6 10.6 3 3" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search the transcript" data-kb enterKeyHint="search" />
          {q && <button type="button" aria-label="Clear" onClick={() => setQ("")}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#b5b1ac" /><path d="m5.6 5.6 4.8 4.8M10.4 5.6l-4.8 4.8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></svg></button>}</label>
        {hits != null && <p className="mmt-hits">{hits ? `${hits} ${hits === 1 ? "line" : "lines"}` : "Nothing matches"}</p>}
      </div>
      {groups.map((g) => { const ls = hits != null ? g.lines.filter((l) => (l[1] + " " + l[2]).toLowerCase().includes(ql)) : g.lines; if (!ls.length) return null;
        return <section key={g.t || "all"} className="mmt-part">
          {g.t && <h4>{g.t}<em>{g.at} min</em></h4>}
          {ls.map(([at, who, t], j) => <div key={j} data-min={at} className={`mmt-line${flash != null && at === (groups.flatMap((x) => x.lines).find((l) => l[0] >= flash) || [])[0] ? " is-flash" : ""}`}>
            <p className="mmt-said"><b>{mark(who)}</b><em>{at} min</em></p><p>{mark(t)}</p></div>)}
        </section>; })}
    </Page>);
}
