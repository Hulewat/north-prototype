// The deck you asked for comes back to where you asked (Seth, Dec 24: "lets do it"). Orin makes it, finishes everything it can, and asks the
// one thing only you know: nobody at Fello has met Meridian's owner, so who makes that call? Say a name in the chat and the slide fills
// in, in the chat and in the deck. Every deal is deals.js's own, and each ask is the next step in that deal's room (account.jsx ROOMS): sample data
import { useSyncExternalStore } from "react";
import { OCT, sumK, GOAL } from "./deals.js";
import { SPEC } from "./motion-spec.js";

const S = { v: 0, made: false, who: null, chat: null, hinted: false }, subs = new Set();
const set = (p) => { Object.assign(S, p); S.v++; subs.forEach((f) => f()); };
export const late = S;
export const useLate = () => { useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => S.v); return S; };

export const LATE = "latedeck", GAP = 5; // the slide with the hole in it, counted from 0
export const wantsLate = (t) => /\b(decks?|slides?|presentation)\b/i.test(t) && /\blate[- ]?stage\b|\bdeals?\b.*\b(close|sign|closing|signing)\b|\boctober(’s|['’]s)?\b.*\bdeals?\b/i.test(t);

const K = (id) => OCT.find((d) => d.id === id), usd = (k) => `$${k}K`;
// one slide a deal, and the slide is its ask: who does what by when, then what it's worth, where it stands and what's in the way.
// a: who has it (null: nobody yet) · l: the ask, on two lines, so a name filling in never re-breaks them
const ASKS = [
  { id: "redwood", a: "heather", l: ["countersigns", "Redwood when Jess signs"], at: ["Contract out", "since Oct 20"], way: ["One signature", "Jess says this week"], by: "This week" },
  { id: "harbor", a: "heather", l: ["countersigns", "Harbor & Pine by Friday"], at: ["Contract out", "since Oct 22"], way: ["One signature", "Luis was on the pricing call"], by: "Friday" },
  { id: "coast", a: "dustin", l: ["clears Coastline’s", "security review by Friday"], at: ["Contract out", "since Oct 21"], way: ["Their legal team", "asked for our security docs"], by: "Friday" },
  { id: "bayview", a: "sam", l: ["gets the numbers to", "Bayview’s CEO by Friday"], at: ["Contract out", "since Oct 20"], way: ["Their CEO", "hasn’t seen it yet"], by: "Friday" },
  { id: "meridian", a: null, l: ["calls Meridian’s", "owner by Friday"], at: ["Pricing sent", "on Oct 16"], way: ["Their team lead left", "none of us knows the owner"], by: "Friday" },
  { id: "summit", a: "sam", l: ["gets a yes or no", "from Marcus by Friday"], at: ["Pricing sent", "on Oct 15"], way: ["No reply", "for 6 days"], by: "Friday" },
].map((x) => { const d = K(x.id); return { ...x, n: d.n, arr: usd(d.arr), agents: d.agents }; });
export const ownerOf = (x) => x.a || S.who; // the open one is whoever you said

export const LATE_FILE = { k: LATE, dept: "Sales", t: "Late-stage deals, Oct 29", kind: "Deck", by: "orin", when: "Today",
  get hidden() { return !S.made; }, get st() { return S.who ? "Ready for Thursday" : `Slide ${GAP + 1} needs a name`; },
  slides: [
    { k: "l0", layout: "cover", over: "Fello · Pipeline review", t: "Late-stage deals", sub: "Thursday, Oct 29. Six can still sign this month. Sample data." },
    ...ASKS.map((x) => ({ k: `l-${x.id}`, layout: "ask", t: x.n, x })),
    { k: "l7", layout: "asks", t: `Six signatures, ${usd(sumK(OCT))}`, sub: `New ARR is $${GOAL}K behind pace. All six put it back.`, rows: ASKS },
  ] };

// ---- what's said in the chat
export const READY = `It’s ready. Six deals can still sign by Oct 31, ${usd(sumK(OCT))} together, so each gets a slide with one ask on it. I can’t finish slide ${GAP + 1}: Meridian’s team lead left, and none of us knows the owner. Who makes that call?`;
export const MADE_IN = SPEC.deck[1].back[1][0]; // seconds until it's back
const PEOPLE = { heather: "Heather", sam: "Sam", caleb: "Caleb", jordan: "Jordan", dustin: "Dustin", lisa: "Lisa", paul: "Paul" }, AG = { orin: "Orin", riley: "Riley", calvin: "Calvin", marco: "Marco", fia: "Fia" };
export const nameFor = (k) => (k === "you" ? "Beyonce" : PEOPLE[k] || k);
export const arrive = (chat) => set({ made: true, chat, who: null, hinted: false });
// what you typed, read as the answer: a name, you, one of the agents, or "you pick". Anything else is a new question and goes on as usual.
// Once it's answered, only a plain change of mind counts ("actually, Caleb")
export function readOwner(text, chat) {
  if (!S.made || !chat || chat !== S.chat) return null; const t = String(text).trim().toLowerCase().replace(/[’]/g, "'").replace(/[.!]+$/, ""), n = t.split(/\s+/).length;
  if (S.who && !/^(actually|no\b|wait|instead|change|make it|give it to|let['’]?s (have|make|give))|\binstead$/.test(t)) return null;
  if (n > 9 || /^(tell|ask|message|remind|email|book|show|open|what|how|why|when|where)\b/.test(t)) return null;
  const say = (who) => { const was = S.who, me = who === "you", N = nameFor(who);
    return { who, fill: () => set({ who, hinted: false }), text: me ? `It’s yours. Slide ${GAP + 1} has your name on it${was ? " now" : ", and the deck is ready for Thursday"}.` : was ? `Changed. Slide ${GAP + 1} says ${N} now.` : `${N} has it. Slide ${GAP + 1} says so, and the deck is ready for Thursday.`,
      tell: me ? null : { button: `Tell ${N}`, q: `Tell ${N} to call Meridian’s owner by Friday`, ok: `Written to ${N}` } }; };
  if (/^(i|i['’]ll|i['’]d|me|mine|myself)\b|\bi['’]?(ll| will| can)\b|\b(to|for|on) me\b/.test(t)) return say("you");
  const p = Object.keys(PEOPLE).find((k) => new RegExp(`(^|[^a-z])@?${k}\\b`).test(t)); if (p) return say(p);
  const a = Object.keys(AG).find((k) => new RegExp(`(^|[^a-z])@?${k}\\b`).test(t)); if (a) return { text: `${a === "orin" ? "I" : AG[a]} can find the owner’s number, but a person should make this call. Who?` };
  if (S.hinted && /^(yes|yeah|yep|ok|okay|sure|do it|go ahead|sounds good|she|her)\b/.test(t)) return say("heather");
  if (/you (pick|choose|decide|think)|not sure|no idea|don['’]?t know|idk|who would you|who should|recommend|your (call|pick)|whoever/.test(t)) { set({ hinted: true }); return { text: "Heather. She approved the other four contracts, and Meridian’s owner signs this one. Give it to her?" }; }
  return null; }
