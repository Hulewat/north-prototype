// ---- North Mobile · a meeting, opened (from Your Day's calendar). Everything desktop's recap does, laid out for a thumb:
//   desktop                                   phone
//   title, date, faces menu (chat anyone)  →  title; date with ‹ › to the meeting before/after; faces open a sheet to message
//   Previous meetings menu (every week)    →  a Previous meetings list at the foot (every week), and the ‹ › by the date
//   Read the transcript                    →  the same link under the story, to the transcript's own page
//   your task cards, click the edges       →  the same cards; swipe the front one to bring the next forward
//   Decided: a row opens to its moment     →  the same: it opens in place to the lines around it, "Read from 14 min"
//   Tasks: checkbox; a row opens to the    →  the same square checkbox; a row opens to who asked and their words, the
//     quote, notes and an @ note field         notes, and a note field
//   Agenda for next time, Make the deck    →  the same
//   Transcript: search, parts, lines       →  search and the parts across the top (tap one to jump), lines full width,
//                                             ‹ › to the transcript of the meeting before/after
import { LongText } from "./longtext.jsx";
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { createPortal } from "react-dom";
import { BackBtn, AskFoot, GrowPage, toast } from "./mchat.jsx";
import { ImageSet } from "./agents-concept.jsx";
import { measure, tOpen, tClose } from "./mmotion.js";
import { T } from "./mtune.js";
import { nameOf } from "./work.jsx";
import { Av } from "./goals.jsx";
import { JobTile } from "./mday.jsx"; // the people's own faces, you included (the same as desktop's recap)
import { YourTasks, tasksOf, toggleTask, isDone, useSt, addNote, askDeck, addFiles, workFor } from "./meetings.jsx";
import { FILE_OF, momentOf, SlideFit, pickOpt } from "./files.jsx";
import { getWho } from "./seat.js";
import { useSayPage } from "./needs-voice.js";
import { C } from "./lib.js";

const Face = ({ k, size }) => <Av k={k} size={size} />;
const NAVY = C.navy, EASE = [0.22, 1, 0.36, 1], PUSH = [0.32, 0.72, 0, 1];
const CHEV = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.faint} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg>;
export const DOWN = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.faint} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 5 4 4 4-4" /></svg>;
const ARR = (d) => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d < 0 ? "M9 2.5 4.5 7 9 11.5" : "M5 2.5 9.5 7 5 11.5"} /></svg>;
const TICK = <svg width="11" height="11" viewBox="0 0 10 10" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 5.2 4.1 7.3 8 2.8" /></svg>;
const XI = <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke={NAVY} strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /></svg>; // the close: a full-size x in the circle
const shortDay = (d) => d.replace(/^(\w{3})\w*day/, "$1"); // "Tuesday, Nov 10" → "Tue, Nov 10"
const useEsc = (f) => useEffect(() => { const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); f(); } }; addEventListener("keydown", k, true); return () => removeEventListener("keydown", k, true); }, []);
const fold = { initial: { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: { height: 0, opacity: 0 }, transition: { duration: 0.34, ease: EASE } };

// a page you go into. With where it came from (the calendar block, the link) it opens the Dashboard's way: the page grows out of
// exactly what you tapped while that lets go, then the content rises in after a beat, Back and the foot last; Back folds it home.
// Without one it comes in from the right
export function Page({ label, onBack, children, scrollRef, foot, from }) {
  const own = useRef(null), sc = scrollRef || own, [under, setUnder] = useState(false); // scrolled: a bar comes in behind Back
  useEffect(() => { const el = sc.current; if (!el) return; const f = () => setUnder(el.scrollTop > 8); el.addEventListener("scroll", f, { passive: true }); return () => el.removeEventListener("scroll", f); }, []);
  const F = from, W = F ? F.W : 393, H = F ? F.H : 852, box0 = F && { top: F.t, left: F.l, width: F.w, height: F.h, borderRadius: 8 };
  const shell = F ? { initial: box0, animate: { top: 0, left: 0, width: W, height: H, borderRadius: 0, transition: tOpen() }, exit: { ...box0, transition: tClose() } }
    : { initial: { x: "100%" }, animate: { x: 0, transition: { duration: 0.34, ease: PUSH } }, exit: { x: "100%", transition: { duration: 0.28, ease: PUSH } } };
  const rise = F ? { initial: { opacity: 0, y: 10, filter: "blur(3px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1], delay: T.contentDelay } }, exit: { opacity: 0, transition: { duration: 0.16 } } } : {};
  const chrome = F ? { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.3, delay: T.contentDelay + 0.12 } }, exit: { opacity: 0, transition: { duration: 0.12 } } } : {};
  return (
    <motion.div className={`mmt${F ? " is-grow" : ""}`} role="dialog" aria-label={label} {...shell} style={F ? { right: "auto", bottom: "auto", overflow: "hidden" } : undefined}>
      {F && <motion.div className={`mhd-ghost ${F.cls}`} style={{ width: F.w, height: F.h }} dangerouslySetInnerHTML={{ __html: F.html }} aria-hidden="true"
        initial={{ opacity: 1 }} animate={{ opacity: 0, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } }} exit={{ opacity: 1, transition: { duration: T.close * 0.4, delay: T.close * 0.6 } }} />}
      <motion.i className="mmt-band" aria-hidden="true" initial={false} animate={{ opacity: under ? 1 : 0 }} transition={{ duration: 0.2 }} />
      <motion.div {...chrome}><BackBtn className="ndp-back mmt-back" onClick={onBack} /></motion.div>
      <motion.div className={`mmt-s${foot ? " has-foot" : ""}`} ref={sc} data-scroll style={F ? { width: W, height: H } : undefined} {...rise}>{children}</motion.div>
      {F ? <motion.div {...chrome}>{foot}</motion.div> : foot}      {foot}
    </motion.div>);
}
// one of our cards (the task card's): the tray, the paper on it, and a foot band for its move when it has one
const Card = ({ children, foot, className = "" }) => <div className={`card mc ${className}`}><div className="surface mc-s">{children}</div>{foot && <div className="card-foot mc-f"><div className="mc-f-in">{foot}</div></div>}</div>;
// the date is the way to the series: tap it and a glass menu drops from it with every meeting (a phone's title menu, as in
// Photos and Files); the one you're on is ticked
function DateMenu({ weeks, wi, set, label }) {
  const [on, setOn] = useState(false), ref = useRef(null);
  useEffect(() => { if (!on) return; const f = (e) => { if (ref.current && !ref.current.contains(e.target)) setOn(false); }; addEventListener("pointerdown", f, true); return () => removeEventListener("pointerdown", f, true); }, [on]);
  const w = weeks[wi];
  return <span className="mmt-dm" ref={ref}>
    <button type="button" className="mmt-dm-b" aria-haspopup="menu" aria-expanded={on} onClick={() => weeks.length > 1 && setOn(!on)}>{label(w)}{weeks.length > 1 && <i className={on ? "is-up" : ""}>{DOWN}</i>}</button>
    <AnimatePresence>{on && <motion.div className="mmt-dm-m glass" role="menu" initial={{ opacity: 0, scale: 0.92, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.14 } }} transition={{ type: "spring", visualDuration: 0.32, bounce: 0.18 }}>
      {weeks.map((x, j) => <button key={x.id} type="button" role="menuitemradio" aria-checked={j === wi} onClick={() => { setOn(false); j !== wi && set(j); }}>
        <span className="mmt-dm-tk">{j === wi && <svg width="12" height="12" viewBox="0 0 10 10" fill="none" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5.2 4.1 7.3 8 2.8" /></svg>}</span>
        <span>{shortDay(x.d)}</span><em>{x.mins} min</em></button>)}
    </motion.div>}</AnimatePresence></span>;
}
// swipe the page sideways for the meeting before (right) or after (left); it follows the finger a little, then lets go
function Swipe({ wi, n, set, children }) {
  return <motion.div drag="x" dragDirectionLock dragSnapToOrigin dragElastic={0.18} dragConstraints={{ left: 0, right: 0 }} style={{ touchAction: "pan-y" }}
    onDragEnd={(_, i) => { const d = i.offset.x, v = i.velocity.x; if ((d > 80 || v > 500) && wi < n - 1) set(wi + 1); else if ((d < -80 || v < -500) && wi > 0) set(wi - 1); }}>{children}</motion.div>;
}
// the work on a task: an agent's job whose name shares the task's words (the reminder visuals Marco is making for the OK)

// a task, opened from its card: who asked and when, the task, the moment it was asked (the lines around it), the work being
// done on it (the agent's steps, and what it's made so far), what you've added; the card's two moves at the foot
export function TaskPage({ t, w, m, from, onBack, onRead, onAsk }) {
  // a task, opened North's way (it grows out of its card): what it is and when, then the thing itself when there's something to
  // look at (Marco's visuals, drawn as he makes them), the moment it was asked, and the move held at the foot: OK it once you've
  // seen it, or Not now
  const st = useSt(), done = isDone(t), [said, who, min] = t.q || [], got = (st.added && st.added[t.k]) || [], work = workFor(t);
  const look = work && work.j.kind === "images", ok = look ? `OK the ${t.add || "work"}` : "Mark it done";
  // two slides to pick between (the closing slide): a carousel, one whole slide at a time with the next peeking in, and the button at the
  // foot picks the one you're looking at; it ticks, the other steps back, the page closes and the toast says what happened, with Undo
  // (Seth, Dec 21: "we need this to be a carrosell or something and a button that pick this one")
  const rec0 = t.opts ? Math.max(0, t.opts.findIndex((o) => o.rec || /next steps/i.test(o.l))) : 0;
  const [at, setAt] = useState(rec0), [going, setGoing] = useState(null), pick = !!t.opts && (!done || going != null);
  const choose = (i) => { if (going != null) return; pickOpt(t.k, i); if (!isDone(t)) toggleTask(t); setGoing(i);
    setTimeout(() => { onBack(); setTimeout(() => toast(`The deck ends on ${t.opts[i].l}. Lisa has it.`, { l: "Undo", fn: () => { pickOpt(t.k, null); if (isDone(t)) toggleTask(t); } }), 380); }, 650); };
  return <GrowPage from={from} label={t.t} onBack={onBack}
    foot={<AskFoot about={t.t} placeholder={who && who !== "You" ? `Ask ${who} or North about this` : undefined} onSend={(x) => onAsk && onAsk({ text: x, about: t.t })}
      top={pick ? <div className="ndp-go mneed-go">{going != null
          ? <span className="ndp-b is-rec is-did" role="status"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><motion.path d="M3.5 8.5 6.5 11.5 12.5 4.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} /></svg>Ends on {t.opts[going].l}</span>
          : <motion.button type="button" className="ndp-b is-rec" whileTap={{ scale: 0.98 }} onClick={() => choose(at)}>End on {t.opts[at].l}</motion.button>}</div>
        : <div className="ndp-go mneed-go"><motion.button type="button" className="ndp-b is-rec" whileTap={{ scale: 0.98 }} onClick={() => { toggleTask(t); onBack(); }}>{done ? "Not done yet" : ok}</motion.button>
        <motion.button type="button" className="ndp-b is-snooze" whileTap={{ scale: 0.98 }} onClick={onBack}>Not now</motion.button></div>} />}
    blocks={[
      <header className="mtp-h"><h1 className={done ? "is-done" : ""}>{t.t}</h1><p className={`mmt-due${t.late && !done ? " is-late" : ""}`}>{done ? "Done" : t.late ? "Late" : `Due ${t.due}`}</p></header>,
      // two slides to pick between (the closing slide): tapping one is the answer, as on desktop. The other folds away, the page
      // closes and the toast over the bar says what happened, with Undo
      pick ? <PickStrip opts={t.opts} at={at} setAt={setAt} going={going} rec={rec0} />
        : look ? <div className="mtp-vis"><ImageSet j={work.j} /></div> : work ? <JobTile j={work.j} d={work.d} open onOpen={() => {}} /> : null,
      said ? <Card className="mc-pad">{w.tx ? <Moment tx={w.tx} min={min} text={said} onRead={onRead} /> : <p className="mmt-q">“{said}”<small>{who}</small></p>}</Card> : null,
      got.length ? <Card className="mc-pad"><ul className="mmt-files">{got.map((f) => <li key={f}>{f}</li>)}</ul></Card> : null,
    ]} />;
}
// the slides to pick between, side by side: swipe between them (they snap, as Home's board does), each with its name and where it is in
// the set under it; the one you're on is what the foot's button picks. Picked, the other steps back
function PickStrip({ opts, at, setAt, going, rec }) {
  const box = useRef(null);
  useLayoutEffect(() => { const b = box.current, el = b && b.children[at]; if (el) b.scrollLeft = el.offsetLeft - b.offsetLeft - 20; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const onScroll = () => { const b = box.current; if (!b || going != null) return; const kids = [...b.children], mid = b.scrollLeft + b.clientWidth / 2;
    const i = kids.reduce((best, k, j) => Math.abs(k.offsetLeft - b.offsetLeft + k.offsetWidth / 2 - mid) < Math.abs(kids[best].offsetLeft - b.offsetLeft + kids[best].offsetWidth / 2 - mid) ? j : best, 0);
    if (i !== at) setAt(i); };
  return <div ref={box} className="mtp-pick" onScroll={onScroll}>{opts.map((o, i) => <motion.div key={o.k} className={`mtp-pk${i === at ? " is-at" : ""}`} animate={{ opacity: going != null && going !== i ? 0.4 : 1 }} transition={{ duration: 0.3 }}>
    <SlideFit s={o} /><span className="mtp-pk-l"><b>{o.l}</b><em>{i === rec ? "North’s pick · " : ""}{i + 1} of {opts.length}</em></span></motion.div>)}</div>;
}
// ---- something that needs you, opened: one page, the same build for every kind (a quote to OK, a slide to look over, a
// sign-off). What you have to do is the title. Then the thing itself, in full, at the spot (never "open the file and find
// it"), why it matters, and the move with Not now beside it (a snooze that says when it comes back). The bar asks whoever's asking
// the thing itself, played where you are: tap the frame and the clip runs from the spot (0:40), a playhead crossing the sound
// and the quote lighting word by word as it's said. No second page, no file to open to find it
const CLIP_S = 8;
export function Clip({ need }) {
  const [t, setT] = useState(null), box = useRef(null), [mk, setMk] = useState(null), words = need.quote.split(" ");
  useLayoutEffect(() => { const b = box.current; if (!b) return; const r = b.getBoundingClientRect();
    const ln = [...b.querySelectorAll("line")].map((l) => l.getBoundingClientRect()).find((q) => q.height > r.height * 0.3 && q.width < 3);
    setMk(ln ? { x: (ln.left - r.left) / r.width, step: (CLIP_S / (need.len || 134)) * 0.86 } : { x: 0.3, step: 0.05 }); }, []);
  useEffect(() => { if (t == null) return; if (t >= CLIP_S) { const id = setTimeout(() => setT(null), 600); return () => clearTimeout(id); }
    const id = setTimeout(() => setT((v) => +(v + 0.1).toFixed(1)), 100); return () => clearTimeout(id); }, [t]);
  const lit = t == null ? words.length : Math.floor((t / CLIP_S) * (words.length + 1)), at = 40 + Math.floor(t || 0);
  return <>
    <button type="button" ref={box} className={`mneed-media${t != null ? " is-on" : ""}`} aria-label={t == null ? `Play the quote from 0:${String(40).padStart(2, "0")}` : "Playing"} onClick={() => setT(0)}>
      {need.pic}
      {mk && t != null && <i className="mneed-head" style={{ left: `${(mk.x + (t / CLIP_S) * mk.step) * 100}%` }} />}
      <AnimatePresence>{t == null && <motion.span key="p" className="mneed-play" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.2 }}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M6 4.2v9.6a.6.6 0 0 0 .9.5l7.6-4.8a.6.6 0 0 0 0-1L6.9 3.7a.6.6 0 0 0-.9.5Z" fill={C.navy} /></svg></motion.span>}</AnimatePresence>
      <em className="mneed-t">0:{String(at).padStart(2, "0")}</em>
    </button>
    <blockquote className="mneed-q">{words.map((w, i) => <span key={i} className={i < lit ? "" : "is-dim"}>{w}{i < words.length - 1 ? " " : ""}</span>)}</blockquote>
  </>;
}
export function NeedPage({ c, from, need, onBack, onDone, onSnooze, onAsk }) {
  // the call page's build and North's open (it grows out of the row or card you tapped): what to do, the thing itself to play
  // right here, one line of why, and the two moves held at the foot over the bar to the person
  const who = nameOf(need.who, getWho());
  useSayPage({ k: c.k, t: need.title, list: "m-work", act: () => { onDone(); return need.said || "Done"; }, aside: () => { onSnooze(); return "Not now"; }, close: onBack }); // said to (needs-voice.js)
  return <GrowPage from={from} label={need.title} onBack={onBack}
    foot={<AskFoot about={need.title} placeholder={`Ask ${who} or North about this`} onSend={(x) => onAsk && onAsk({ text: x, about: need.title })}
      top={<div className="ndp-go mneed-go"><motion.button type="button" className="ndp-b is-rec" whileTap={{ scale: 0.98 }} onClick={onDone}>{need.l}</motion.button>
        <motion.button type="button" className="ndp-b is-snooze" whileTap={{ scale: 0.98 }} onClick={onSnooze}>Not now</motion.button></div>} />}
    blocks={[<div className="ndp-head"><Face k={need.who} size={28} /><span><b>{need.ask}</b><small>{need.due}</small></span></div>, <Clip need={need} />, <p className="mneed-why">{need.why}</p>]} />;
}
// the moment something was said: the lines around it, the line itself in navy, and the way into the transcript from there
function Moment({ tx, min, text, onRead }) {
  const mo = momentOf(tx, min, text);
  return <div className="mmt-mo">
    {mo ? mo.lines.map(([, who, t], j) => <p key={j} className={j === mo.at ? "is-on" : ""}><b>{who}</b>{t}</p>) : text ? <p className="is-on">“{text}”</p> : null}
    {mo && <button type="button" className="mmt-link" onClick={() => onRead(min)}>Read from {min} min{ARR(1)}</button>}
  </div>;
}
// who was there, as a sheet: message one of them, or everyone, about this meeting
function WhoSheet({ m, w, onClose, onDraft }) {
  useEsc(onClose); const me = getWho(), others = w.who.filter((k) => k !== me), host = document.querySelector(".mx");
  const msg = (ks) => { onClose(); onDraft && onDraft(`${ks.map((k) => "@" + nameOf(k, me)).join(" ")} About ${m.t}: `); };
  const sheet = <>
    <motion.i className="msheet-dim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} />
    <motion.div className="msheet mmt-who-s" role="dialog" aria-label="Who was there" initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%", transition: { duration: 0.26, ease: PUSH } }} transition={{ duration: 0.4, ease: PUSH }}>
      <div className="msheet-top"><i className="msheet-grab" aria-hidden="true" /><div className="msheet-h"><button type="button" className="msheet-x" aria-label="Close" onClick={onClose}>{XI}</button><b>Who was there</b><span /></div></div>
      <ul className="msheet-l">
        {w.who.map((k) => <li key={k}><div className="mmt-person"><Face k={k} size={32} /><span className="mmt-pn">{k === me ? "You" : nameOf(k, me)}</span>
          {k !== me && <button type="button" className="mmt-link" onClick={() => msg([k])}>Message</button>}</div></li>)}
        {others.length > 1 && <li className="msheet-more"><button type="button" onClick={() => msg(others)}><span>Message everyone</span>{CHEV}</button></li>}
      </ul></motion.div></>;
  return host ? createPortal(sheet, host) : sheet;
}

export function MeetingPhone({ m, from, onBack, onDraft, onAsk }) {
  useSt(); useEsc(onBack);
  const [wi, setWi0] = useState(0), w = m.weeks[wi], me = getWho(), all = tasksOf(w), mine = all.filter((t) => t.who === me), rest = all.filter((t) => t.who !== me);
  const sc = useRef(null), setWi = (j) => { setWi0(j); setOpen(null); sc.current && sc.current.scrollTo({ top: 0, behavior: "smooth" }); };
  const doc = w.tx && FILE_OF(w.tx), [tx, setTx] = useState(null), [who, setWho] = useState(false), [open, setOpen] = useState(null), [taskOpen, setTaskOpen] = useState(null), [taskFrom, setTaskFrom] = useState(null), st = useSt();
  const others = w.who.filter((k) => k !== me), names = [...others.map((k) => nameOf(k, me)), w.who.includes(me) ? "you" : null].filter(Boolean);
  const list = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : xs[0] || "");
  const listed = [...mine.filter(isDone), ...rest], read = (min) => { const a = document.activeElement, el = a && a.closest && a.closest("button"); setTx({ min, from: el ? measure(el) : null }); };
  return (<>
    <Page label={`${m.t}, ${w.d}`} from={from} onBack={onBack} scrollRef={sc} foot={onAsk && <AskFoot about={m.t} onSend={(t) => onAsk({ text: t, about: m.t })} />}>
      <header className="mmt-h">
        <LongText as="h1" lines={2} text={m.t} />
        {/* when and who, on one line: the date opens every meeting in the series; the faces open who was there */}
        <div className="mmt-when"><DateMenu weeks={m.weeks} wi={wi} set={setWi} label={(x) => `${shortDay(x.d)} · ${x.mins} min`} />
          <button type="button" className="mmt-who" aria-haspopup="dialog" aria-label={`Who was there: ${list(names)}`} onClick={() => setWho(true)}><span className="mmt-faces">{w.who.map((k, i) => <span key={k} style={{ zIndex: 10 - i }}><Face k={k} size={26} /></span>)}</span></button></div>
      </header>
      <Swipe wi={wi} n={m.weeks.length} set={setWi}><AnimatePresence mode="wait" initial={false}><motion.div key={w.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
        <p className="mmt-story">{w.recap}</p>
        {doc && <button type="button" className="mmt-link mmt-readtx" onClick={() => read(null)}>Read the transcript{ARR(1)}</button>}
        {mine.length > 0 && <YourTasks tasks={mine} w={w} className="mg-yours mmt-yours" undo={false} gap={4} swipe onOpen={(t) => { const el = document.querySelector(".mmt-yours .mg-tc"); setTaskFrom(el ? measure(el) : null); setTaskOpen(t); }} />}
        {/* the record, as the phone's rows on hairlines (no boxes: Seth, Dec 16, "the spacing inside the containers seems so big … a
            bad use of space"). A decision opens the transcript at the moment it was made (never a dropdown); a task opens its page,
            its box ticks it; next time's agenda is who brings what, with the deck as the section's one move */}
        {w.decided.length > 0 && <section className="mmt-sec"><h3>Decided</h3>
          <ul className="mtm-rows mmt-rows">{w.decided.map((d, j) => { const min = w.src && w.src[j], can = doc && min != null;
            return <li key={d}>{can ? <button type="button" className="mtm-r mmt-dec" aria-label={`${d}. Read where it was decided`} onClick={(e) => setTx({ min, from: measure(e.currentTarget) })}><span className="mtm-rt"><b>{d}</b></span></button>
              : <div className="mtm-r mmt-dec is-still"><span className="mtm-rt"><b>{d}</b></span></div>}</li>; })}</ul></section>}
        {listed.length > 0 && <section className="mmt-sec"><h3>{mine.some(isDone) || !mine.length ? "Tasks" : "Everyone else’s tasks"}</h3>
          <ul className="mtm-rows mmt-rows"><AnimatePresence initial={false}>{listed.map((t) => { const done = isDone(t);
            return <motion.li key={t.k} layout="position" {...fold} className={`mmt-trow${done ? " is-done" : ""}`}>
              <button type="button" className={`mmt-cb${done ? " is-on" : ""}`} role="checkbox" aria-checked={done} aria-label={t.t} onClick={() => toggleTask(t)}>
                <motion.span initial={false} animate={{ scale: done ? 1 : 0.4, opacity: done ? 1 : 0 }} transition={{ duration: 0.22, ease: EASE }}>{TICK}</motion.span></button>
              <button type="button" className="mmt-trow-t" onClick={(e) => { setTaskFrom(measure(e.currentTarget.closest("li"))); setTaskOpen(t); }}><b>{t.t}</b><small>{t.who === me ? "You" : nameOf(t.who, me)}</small></button>
            </motion.li>; })}</AnimatePresence></ul></section>}
        {w.latest && m.agenda && m.agenda.length > 0 && <section className="mmt-sec"><h3>Next time · {m.next}</h3>
          <ul className="mtm-rows mmt-rows">{m.agenda.map(([t, who, s]) => <li key={t}><div className={`mtm-r is-still${s ? "" : " is-one"}`}><Face k={who} size={32} /><span className="mtm-rt"><LongText as="b" lines={2} text={t} />{s && <small>{s}</small>}</span></div></li>)}</ul>
          {m.maker && (st.deck && st.deck[m.k] ? <p className="mmt-by"><Face k={m.maker} size={22} />{nameOf(m.maker, me)} is making the deck</p>
            : <button type="button" className="mmt-deck-b" onClick={() => askDeck(m.k)}>Make the deck</button>)}</section>}

      </motion.div></AnimatePresence></Swipe>
    </Page>
    <AnimatePresence>{taskOpen && <TaskPage key="tp" t={taskOpen} w={w} m={m} from={taskFrom} onBack={() => setTaskOpen(null)} onRead={read} onAsk={onAsk} />}</AnimatePresence>
    <AnimatePresence>{tx && doc && <TranscriptPhone key="tx" m={m} wi={wi} setWi={setWi0} min={tx.min} from={tx.from} onBack={() => setTx(null)} />}</AnimatePresence>
    <AnimatePresence>{who && <WhoSheet key="who" m={m} w={w} onClose={() => setWho(false)} onDraft={onDraft} />}</AnimatePresence>
  </>);
}

// the transcript, for a thumb: search and the meeting's parts across the top (tap a part to jump to it; the one you're reading
// is marked as you scroll), every line full width; ‹ › by the date for the transcript of the meeting before or after
function TranscriptPhone({ m, wi, setWi, min, onBack, from }) {
  useEsc(onBack);
  const w = m.weeks[wi], doc = FILE_OF(w.tx), withTx = m.weeks.map((x, j) => (x.tx ? j : null)).filter((j) => j != null);
  const [q, setQ] = useState(""), sc = useRef(null), ql = q.trim().toLowerCase(), [part, setPart] = useState(0);
  const groups = useMemo(() => (doc ? (doc.parts || [["", 0]]).map(([t, at], j, P) => ({ t, at, lines: doc.lines.filter((l) => l[0] >= at && (j === P.length - 1 || l[0] < P[j + 1][1])) })) : []), [doc]);
  const hit = (l) => (l[1] + " " + l[2]).toLowerCase().includes(ql), hits = ql.length > 1 && doc ? doc.lines.filter(hit).length : null;
  const [flash, setFlash] = useState(min), flashAt = flash != null && doc ? (doc.lines.find((l) => l[0] >= flash) || [])[0] : null;
  // opened at a moment, it lands on that line and lights it once; moved to another meeting, it starts at the top
  useLayoutEffect(() => { if (!sc.current) return; if (min != null && wi === wi0.current) { const el = [...sc.current.querySelectorAll("[data-min]")].find((e) => +e.dataset.min >= min); if (el) sc.current.scrollTop = el.offsetTop - 180; } else sc.current.scrollTop = 0;
    const t = setTimeout(() => setFlash(null), 1800); return () => clearTimeout(t); }, [wi]);
  const wi0 = useRef(wi);
  useEffect(() => { const el = sc.current; if (!el) return; const f = () => { if (jumping.current) return; const ps = [...el.querySelectorAll(".mmt-part")]; let k = 0; ps.forEach((p, j) => { if (p.offsetTop - 200 <= el.scrollTop) k = j; });
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 2) k = ps.length - 1; setPart(k); }; // at the end, the last part is the one you're on
    el.addEventListener("scroll", f, { passive: true }); return () => el.removeEventListener("scroll", f); }, [wi]);
  const jumping = useRef(false);
  const jump = (j) => { const p = sc.current && sc.current.querySelectorAll(".mmt-part")[j]; if (!p) return; setPart(j); jumping.current = true; sc.current.scrollTo({ top: p.offsetTop - 170, behavior: "smooth" }); setTimeout(() => { jumping.current = false; }, 700); }; // the part you tapped is marked at once, even if the page can't scroll it to the top
  const mark = (s) => { if (!ql || ql.length < 2) return s; const i = s.toLowerCase().indexOf(ql); return i < 0 ? s : <>{s.slice(0, i)}<mark>{s.slice(i, i + ql.length)}</mark>{s.slice(i + ql.length)}</>; };
  const pos = withTx.indexOf(wi), go = (d) => { const j = withTx[pos + d]; if (j != null) { setQ(""); setWi(j); } };
  return (
    <Page label="Transcript" from={from} onBack={onBack} scrollRef={sc}>
      <header className="mmt-h is-tx"><h1>Transcript</h1>
        <div className="mmt-when"><DateMenu weeks={withTx.map((j) => m.weeks[j])} wi={pos} set={(k) => { setQ(""); setWi(withTx[k]); }} label={(x) => `${m.t} · ${shortDay(x.d)}`} /></div></header>
      <div className="mmt-find">
        <label className="mmt-search"><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke={C.mute} strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.8" /><path d="m10.6 10.6 3 3" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search the transcript" data-kb enterKeyHint="search" />
          {q && <button type="button" aria-label="Clear" onClick={() => setQ("")}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill={C.faint} /><path d="m5.6 5.6 4.8 4.8M10.4 5.6l-4.8 4.8" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" /></svg></button>}</label>
        {hits != null ? <p className="mmt-hits">{hits ? `${hits} ${hits === 1 ? "line" : "lines"}` : "Nothing matches"}</p>
          : groups.length > 1 && <div className="mmt-parts" role="tablist" aria-label="Parts of the meeting">{groups.map((g, j) => <button key={g.t} type="button" role="tab" aria-selected={j === part} className={j === part ? "is-on" : ""} onClick={() => jump(j)}>{g.t}</button>)}</div>}
      </div>
      <Swipe wi={pos} n={withTx.length} set={(k) => { setQ(""); setWi(withTx[k]); }}><AnimatePresence mode="wait" initial={false}><motion.div key={w.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
        {groups.map((g) => { const ls = hits != null ? g.lines.filter(hit) : g.lines; if (!ls.length) return null;
          return <section key={g.t || "all"} className="mmt-part">
            {g.t && <h4>{g.t}</h4>}
            {ls.map(([at, who, t], j) => <div key={j} data-min={at} className={`mmt-line${at === flashAt ? " is-flash" : ""}`}>
              <p className="mmt-said"><b>{mark(who)}</b><em>{at} min</em></p><p>{mark(t)}</p></div>)}
          </section>; })}
      </motion.div></AnimatePresence></Swipe>
    </Page>);
}
