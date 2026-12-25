// What needs you, said to (Seth, Dec 20: "what we have now should work everywhere and take care of these").
// Every list on screen of things waiting on you registers here while it's mounted (Needs you on the Dashboard and Your Day,
// Work's needs, Sam's board, the phone's calls and Work), and every page one of them opens into (a brief open on its row, a
// call, a need page, the file waiting on your OK, the plan below) registers as the one that's open. So the same words work on
// all of them, said or typed, desktop and phone:
//   "next", "skip"        the next one opens (the first, if none is open)
//   "do it", "approve"    the open one's move. With none open, the first one opens instead: you see it before it's done
//   "not now"             the open one is put off (it says when it's back)
//   "back", "close"       it closes
// and "take care of these" plans the lot: what North can hand off (a recommendation someone can act on) and what's still yours
// (anything you have to see: a file to OK, a conversation, a piece to look at). The plan shows first, as one card (it reaches
// other people), and runs on one OK (asks.jsx PlanCard). A page's own commands (Sam's board, field.jsx) answer first.
import { useEffect, useRef } from "react";
import { onIntent } from "./voice-intents.js";
import { SPEC } from "./motion-spec.js";
const SAY = SPEC.say[1], ms = (k) => Math.round(SAY[k][1][0] * 1000); // every timing lives in motion-spec.js

const LISTS = new Map(), PAGES = [], GLOBAL = new Set();
let seq = 0;
const shown = (el) => !!el && el.isConnected && el.getClientRects().length > 0;

// a list: { el (a ref to what's drawn), items: [{ k, t, who, can, by, does, open(), act() → what happened, aside() → when it's back }] }
export function useSayList(id, spec) {
  const r = useRef(spec); r.current = spec;
  useEffect(() => { const e = { id, at: ++seq, get: () => r.current }; LISTS.set(id, e); return () => { if (LISTS.get(id) === e) LISTS.delete(id); }; }, [id]);
}
// the one that's open: { k, t, list (its list's id), plan (true for the plan card), act(), aside(), close() }. The newest wins
export function useSayPage(spec, on = true) {
  const r = useRef(spec); r.current = spec;
  useEffect(() => { if (!on) return; const e = { at: ++seq, get: () => r.current }; PAGES.push(e); return () => { const i = PAGES.indexOf(e); if (i >= 0) PAGES.splice(i, 1); }; }, [on]);
}
// what needs you with no list on screen (a team page, the deck): the store's own, so "take care of these" still has an answer
export const addSayGlobal = (f) => { GLOBAL.add(f); return () => GLOBAL.delete(f); };

const lists = () => [...LISTS.values()].map((e) => ({ id: e.id, at: e.at, s: e.get() })).filter((e) => e.s && e.s.items && shown(e.s.el && e.s.el.current)).sort((a, b) => b.at - a.at);
const page = () => { for (let i = PAGES.length - 1; i >= 0; i--) { const s = PAGES[i].get(); if (s && (!s.el || shown(s.el.current))) return s; } return null; };
// on the phone the frame rises with the keyboard (mobile.jsx): a page opened while it's up would measure itself short, so it opens
// once the keyboard is down. A page closing, then the next one opening: one after the other, never both at once
let KBUP = false;
if (typeof window !== "undefined") addEventListener("north:kb", (e) => { KBUP = !!(e.detail && e.detail.up); });
const whenRoom = (f, wait = 0) => { if (!KBUP) { if (wait) setTimeout(f, wait); else f(); return; }
  let gone = false; const go = () => { if (gone) return; gone = true; removeEventListener("north:kb", h); setTimeout(f, ms("kbWait")); }, h = (e) => { if (!(e.detail && e.detail.up)) go(); };
  addEventListener("north:kb", h); setTimeout(go, 1400); };
const later = (f) => whenRoom(f, ms("nextGap"));

export const NEXT = /^(next|next one|the next one|skip|skip it|skip this( one)?|first one|the first one|go on|keep going|what['’]?s next)$/i;
export const DO = /^(do it|do that|yes|yeah|yep|yes do it|ok|okay|ok it|okay it|approve|approve it|accept|accept it|send it|go ahead|start it|let them|sounds good)$/i;
export const LATER = /^(not now|later|not yet|set it aside|set aside|snooze|snooze it|put it off|remind me later)$/i;
export const BACK = /^(back|go back|close|close it|close this|never mind|nevermind|cancel)$/i;
// "take care of these", "handle my to-dos", "deal with everything", "clear what's waiting on me"
// every way of saying "do all of it" is the plan first, never done on the spot: it reaches other people (Seth, Dec 20: "sometimes
// it goes to chat or it handles here"). "do them all" and "approve all" used to just do the decisions in place (goals.jsx DO_ALL)
export const TAKE = /\b(take care of|handle|deal with|knock out|get through|work through|sort out)\b.*\b(these|them|those|it all|everything|all of (it|them|these)|my (list|to-?dos?|todos|tasks|calls|needs)|what(['’]s| is| are)? ?(left|waiting( on me)?|on my plate))\b|\bclear\b.*\b(my (list|to-?dos?|todos|calls)|what(['’]s| is) (left|waiting( on me)?))\b|^(take care of it all|handle it all|take it from here)$|\b(do|approve|accept|take|handle|go with|run with)\b.*\b(them all|all of them|all|every(thing| one)|the (recommendations?|recommended))\b|^(all of them|do all|yes to all)$/i;

// "what do I need to do today?", "what needs me?", "what's on my plate": the day as Your Day has it, answered as the plan (Seth,
// Dec 20: "this screen is old ux ... we should update it with this new flow"), never a separate list of calls
export const TODAY = /\bwhat (do|should) i (need|have) to do\b|\bwhat needs (me|my attention)\b|\bwhat(['’]s| is) (on my plate|waiting on me|on my list)\b|\bwhat do i have today\b/i;
// North's line over it: the day in Your Day's own counts (every task, the meetings), then what the card is
export function dayLine(p, meetings = 0) { const a = p.take.length, n = a + p.yours.reduce((s, x) => s + (x.n || 1), 0), r = n - a;
  const day = `${n} ${n === 1 ? "task" : "tasks"}${meetings ? ` and ${meetings} ${meetings === 1 ? "meeting" : "meetings"}` : ""} today.`;
  if (!n) return "Nothing’s waiting on you today.";
  if (!a) return `${day} ${n === 1 ? "It needs" : "They all need"} your eyes.`;
  return `${day} ${!r ? "Here’s who’d take each one." : `Here’s who’d take the ${a} I can; the other ${r === 1 ? "one needs" : `${r} need`} your eyes.`}`; }
// a line that only says what you can already see (a page opening or closing): the phone shows no toast for it
export const seen = (line) => /^(Opened|Next|Closed)\b/.test(line || "");
// said or typed: returns what it did (a short line), or null when it isn't one of these
// the plan in front of you, changed by saying it ("Marco does 4 with Jordan", "keep 3"): its own words come first
export function planEdit(raw) { const p = page(); return p && p.plan && p.edit ? p.edit(String(raw || "").trim()) : null; }
export function sayToList(raw) {
  { const r = planEdit(raw); if (r) return r; }
  const t = String(raw || "").trim().replace(/[.!?,]+$/, "").replace(/\s+/g, " ");
  if (!t || !(NEXT.test(t) || DO.test(t) || LATER.test(t) || BACK.test(t))) return null;
  const p = page();
  // in a conversation with people, short words are for them: only the plan in front of you takes a yes there. Typed into any
  // conversation, only that yes too (a "next" typed to North is a question)
  const ppl = document.documentElement.classList.contains("chat-people"), typed = typeof window !== "undefined" && window.__northFromChat;
  if ((ppl || typed) && !(p && p.plan && DO.test(t))) return null;
  const L = lists(), mine = (k) => L.find((l) => l.s.items.some((x) => x.k === k));
  if (p) {
    if (DO.test(t)) return p.act ? p.act() || "Done" : p.done || null; // already made: it says so
    if (LATER.test(t)) return p.aside ? p.aside() || "Not now" : p.done || null;
    if (BACK.test(t)) { if (!p.close) return null; p.close(); return "Closed"; }
    // the next one in the list it came from (or the list in view), after this one
    const l = (p.list && L.find((x) => x.id === p.list)) || mine(p.k) || L[0]; if (!l) return null;
    const its = l.s.items, i = its.findIndex((x) => x.k === p.k), n = its[i + 1] || (i < 0 ? its[0] : null);
    p.close && p.close();
    if (!n) return "That was the last one";
    later(() => n.open && n.open()); return `Next: ${n.t}`;
  }
  const l = L[0], first = l && l.s.items[0]; if (!first) return null;
  if (NEXT.test(t) || DO.test(t)) { if (!first.open) return null; whenRoom(first.open); return `Opened: ${first.t}`; }
  if (LATER.test(t) && first.aside) return first.aside() || "Not now";
  return null;
}

// "take care of these": the lists in view (else everything that needs you), split into what North can hand off and what's yours
export function planNow() {
  const L = lists(), src = L.length ? L.map((l) => l.s) : [...GLOBAL].map((f) => f()).filter(Boolean), seen = new Set(), all = [];
  src.forEach((s) => (s.items || []).forEach((it) => { if (!seen.has(it.k)) { seen.add(it.k); all.push(it); } }));
  return { k: `plan-${Date.now()}`, take: all.filter((x) => x.can && x.act), yours: all.filter((x) => !(x.can && x.act)), here: L.length > 0 };
}
const nums = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"], num = (n) => nums[n] || String(n);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// the line North says over the card: how many it can take, and how many still need you (the card names them)
export function planLine(p) {
  const a = p.take.length, b = p.yours.length;
  if (!a && !b) return p.here ? "Nothing here needs you." : "Nothing’s waiting on you.";
  const low = (x) => (/^[A-Z][a-z]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x); // "OK the quote" keeps its capitals
  if (!a) return b === 1 ? `That one needs your eyes: ${low(p.yours[0].t)}.` : `All ${num(b)} need your eyes. Say next and I’ll open the first.`;
  return `Here’s who’d take each one.${b ? ` ${b === 1 ? "The other needs" : "The rest need"} your eyes.` : ""}`; // the count is on the card's move
}
// the card stashed for the conversation that's about to answer it, so "these" are what was on screen when you said it
let STASH = null;
export const stashPlan = (text, plan) => { STASH = { text: String(text).trim(), plan, at: Date.now() }; };
export const takePlan = (text) => { const s = STASH; STASH = null; return s && s.text === String(text).trim() && Date.now() - s.at < 4000 ? s.plan : null; };

// said or typed anywhere outside a conversation: the plan goes to North, which answers with it as a card (in a conversation
// the chat reads it itself). With nothing North can hand off, the answer is just the line
onIntent((n, raw) => { const t = String(raw || n).trim(); if (!TAKE.test(t) || (typeof window !== "undefined" && window.__northFromChat)) return null;
  const p = planNow(); if (!p.take.length) return planLine(p);
  // the conversation that opens is the answer (your words, then the plan): nothing else says it, no tick for what isn't done
  // (Seth, Dec 20: "a weird bug when i say take care of it all")
  stashPlan(t, p); dispatchEvent(new CustomEvent("north:talk", { detail: { text: t } })); return "Opened: the plan to check"; });
