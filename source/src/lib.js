// Shared motion + format helpers for the North prototype.
import { useEffect, useRef, useState } from "react";
import { animate } from "motion/react";

// A menu that opens with a clip-path reveal (mgUnit, mgUnitR, wkMenu: the people menu on a team page, Previous meetings, Create,
// the date menu) is hit-tested by its clip while it grows, so a click on a row not yet uncovered fell through to what's under the
// menu (Sales: a name over the tiles opened a tile; backlog Dec 17). One guard for all of them: until a menu has finished opening,
// a click inside its box lands on nothing.
if (typeof window !== "undefined" && !window.__menuGuard) {
  window.__menuGuard = true;
  const opening = (m) => m.getAnimations().some((a) => a.playState === "running" && /^(mgUnit|mgUnitR|wkMenu)$/.test(a.animationName || ""));
  const guard = (ev) => { for (const m of document.querySelectorAll(".mg-dd-m, .mg-dp-m")) { const r = m.getBoundingClientRect();
    if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom || m.contains(ev.target) || !opening(m)) continue;
    ev.preventDefault(); ev.stopPropagation(); return; } };
  ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].forEach((t) => addEventListener(t, guard, true));
}

// a ring's parts in their own unit (chat.jsx RingPlot, mchat.jsx Ring, gchat.jsx): money in thousands unless the card says they're a
// count (unit: "n"); dec keeps a small split's tenth ($75.5K)
export const ringFmt = (c) => (v) => (c.unit === "n" ? String(Math.round(v)) : v >= 1000 ? `$${(v / 1000).toFixed(2)}M` : `$${v.toFixed(c.dec || 0)}K`);

export const C = {
  navy: "#093555",
  navyFill: "#1f5a8c",
  mtd: "#7395b3",
  ink: "#545454",
  mute: "#7f7f7f",
  axis: "#7f7f7f",
  line: "#e8e8e8",
  edge: "#d3d3d3",
  tray: "#ededed", // the tray under cards and tabs (CSS --tray); was "well" here while CSS --well is #e8e8e8
  paper: "#fefbf9",
  coral: "#ff725c",
  pace: "#ff725c", // pace: where you should be by now. Salmon, like the target: dot, line and label
  target: "#ff725c", // target, goal, plan: where you need to end up. Salmon: dot, line and label
  purple: "#6d4fc2",
  purpleT: "#744ccb", // purple for text on paper (CSS --purple-t)
  teal: "#098486", // was #0b7d6b; Seth picked the sea teal for both (Dec 15)
  alert: "#9b1b5a",
  lilac: "#a895e6",
  // Added Dec 15 from the colours typed across the app (Seth: a colour with its own job gets a name, not a box; one we
  // already had takes the token). tools/review/tokens.js keeps the CSS :root and these the same.
  // UI
  black: "#292929", // near-black text: North's answers, the phone's ink
  slate: "#5f6b76", // second text on the phone
  faint: "#a9a9a9", // the grey between mute and edge: chevrons, hover borders, what went down
  mist: "#f9f9f9", // a surface a shade off paper
  white: "#ffffff", // white
  jet: "#1c1c1e", // darkest ink in drawings
  sky: "#ebf0f5", // the top of the page's light
  navyHover: "#0f4a73", // a navy move under the pointer
  azure: "#4a86b2", // an @mention; the pace gradient's middle
  paceLight: "#8db7d8", // the pace gradient's light end
  coralDeep: "#e8664a", // coral, deeper (an account's line)
  blush: "#ffe3de", // a coral tint
  steel: "#b9c2cb", // a cool grey edge: a radio ring, a focused field
  felix: "#7a5cd0", // Felix
  lilacLine: "#b9a7ee", // a quote's rule
  lilacWell: "#cfc6ee", // a lilac well
  amber: "#b0742a", // amber
  marketing: "#257985", // the Marketing team
  // Expressive: the Ask glow, the chat orb, Home's drawing (kept exactly, named so every copy follows)
  auroraCoral: "#ff8a76", // the Ask glow
  auroraViolet: "#8b68d6", // the Ask glow
  auroraTeal: "#2fa3a4", // the Ask glow
  orbPink: "#ff6aa2", // the chat orb
  orbViolet: "#9b5cff", // the chat orb
  wood: "#d6c6b4", // Home's drawing: shelf
  woodDark: "#9c8675", // Home's drawing: hanging cord
  walnut: "#a07b5f", // Home's drawing: desk
  noteYellow: "#ffe27a", // Home's drawing: sticky note
  // The agents: each one's colour, its orb (on dark, then on paper), dawn and night
  orin: "#3d5bd9", // Orin
  riley: "#1f9e5a", // Riley
  calvin: "#b4233c", // Calvin
  marco: "#e0479a", // Marco
  orbOrin: "#8ea2f2", // Orin's orb
  orbRiley: "#7fd0a3", // Riley's orb
  orbCalvin: "#e7949f", // Calvin's orb
  orbMarco: "#f2a0cc", // Marco's orb
  orbFia: "#f0cd7a", // Fia's orb
  lineOrin: "#6f86e6", // Orin's orb on paper
  lineRiley: "#5fbf8a", // Riley's orb on paper
  lineCalvin: "#d97786", // Calvin's orb on paper
  lineMarco: "#ea86bd", // Marco's orb on paper
  lineFia: "#e2b552", // Fia's orb on paper
  dawnFia: "#ec6b52", // Fia at dawn
  dawnOrin: "#6a62e6", // Orin at dawn
  nightFia: "#ff8f74", // Fia at night
  nightFelix: "#ff9ff1", // Felix at night
  // The Agents stage, dark and light
  night: "#0e1620", // the Agents stage, dark
  nightLift: "#1b2836", // the Agents stage, its light
  nightDeep: "#080c11", // the Agents stage, its edge
  onDark: "#e9eef3", // text on the dark stage
  nightText: "#cfe0ee", // a time on the night stage
  meetNight: "#0a1a29", // the meeting room, dark
  coal: "#17191d", // a dark surface
  coalDeep: "#0d0e11", // a dark ground
  coalLift: "#1b1d22", // a dark surface, raised
  graphite: "#232528", // text on the light stage
  stageOn: "#7cc4c9", // on track, on the dark stage
  stageBehind: "#b4a1ff", // behind, on the dark stage
  stageNeed: "#c4142f", // needs you, on the stage
  stageRun: "#d9a441", // running, on the stage
  brick: "#c2412c", // a status that needs you, light
  rail: "#d3dbe2", // a progress rail
};
// where each company number stands against its pace, kept once (App.jsx METRICS and CH_METRICS, Company Health's ARR card, the phone):
// its percentage wears this colour on every page (Seth, Dec 18: "i like when the colors are ther percentage. or everything is the eact
// same and cant tell whats going well or bad"; Company Health read its own copy and drew all of them graphite). The status words are
// DESIGN-RULES' (berry behind, sea ahead, purple watch; the goals' Behind was already berry beside Net new's coral 86%); on pace
// draws navy, the hierarchy's graphite (roleOf). The bars keep their data colours.
export const STATUS = { felix: "on", total: "watch", nrr: "on", netnew: "behind", grr: "ahead", avg: "ahead", pay: "watch", gtm: "ahead" };
const STATUS_INK = { on: C.navy, watch: C.purpleT, ahead: C.teal, behind: C.alert };
export const inkOf = (k) => STATUS_INK[STATUS[k]];
// a figure beside its ticks takes their colour, so the number and its bar read as one thing (Seth, Dec 17: "make the numbers
// purple that are next to the progress to show the relationship"; Work's teal % beside its teal ticks already did). Every step of
// the purple ramp (purple, the lilacs, Onboarding's gradient) reads as purpleT, the purple set for text on paper; any other tick
// colour (navy-fill, coral, teal) is the figure's colour as it is.
export const figFor = (c) => { const h = /^#([0-9a-f]{6})$/i.exec(c || ""), m = h ? h[1].match(/../g).map((x) => parseInt(x, 16)) : (/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c || "") || []).slice(1).map(Number);
  if (m.length !== 3) return c; const [r, g, b] = m; return b > r && b > g && r > g ? C.purpleT : c; };

// Categories in a chart are one navy family, deepest first, never cycled; "everything else" is always last and takes the
// next step (2 named + the rest = the first three). Salmon is kept for pace and target, so it is the one thing that pops.
// Grey is never a category (grey = not filled yet). Five steps at most; past that, rank them in horizontal bars.
// The steps run in order and every part is labelled, so shades of one hue are fine here (Seth, Dec 9, 2026).
export const SERIES = ["#123e63", "#2f6a99", "#6f9cc4", "#abc8e0", "#d3dfea"];
// the same for a purple page (Outbound, a team's own): three steps, far enough apart to tell at a glance (Seth, Jan 1: "the purples are too close to each other")
export const PURPLES = ["#6d4fc2", "#b5a4ee", "#e6e1fa"]; // the first is C.purple, the page's own

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// a date never breaks from its month: "Nov 14" is one word to a line break (Seth, Dec 20: "Their answer's due by Nov / 14."; lint 46).
// Every line of prose that can carry a date goes through it where it's drawn
export const keepDates = (t) => (typeof t === "string" ? t.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.? (\d)/g, (m, a, d) => m.slice(0, -2) + "\u00a0" + d) : t);
// one kind of apostrophe: the curly one, in North's words and in yours (Sam’s, never Sam's). An iPhone types it, a Mac and a voice don't, so
// what you write becomes it as you type (smartType) and what comes in another way (a voice, a paste) as it's sent (curl). Every pattern that
// reads what you wrote takes both (overnight, Dec 25: on an iPhone "what’s" wasn't understood)
export const curl = (t) => (typeof t === "string" ? t.replace(/(\w)'/g, "$1’") : t);
export const smartType = () => addEventListener("beforeinput", (e) => { const el = e.target; if (e.data !== "'" || e.inputType !== "insertText" || e.isComposing) return;
  const at = el.selectionStart, before = typeof el.value === "string" && at != null ? el.value.slice(at - 1, at) : (() => { const s = getSelection(), n = s && s.anchorNode; return n && n.nodeType === 3 ? n.data.slice(s.anchorOffset - 1, s.anchorOffset) : ""; })();
  if (/\w/.test(before)) { e.preventDefault(); document.execCommand("insertText", false, "’"); } }, true);
// a tile's chart, for the phone's chat to draw in an answer: mhome.jsx fills it in (the two files import each other, so it lives here)
export const PAGE_CHART = { render: null, card: null };
export const lerp = (a, b, t) => a + (b - a) * t;

// cubic-bezier solver, so DialKit easing curves drive per-element motion
export function bezier(p) {
  const [x1, y1, x2, y2] = p && p.length === 4 ? p : [0.22, 1, 0.36, 1];
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) break;
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    return sy(clamp(t));
  };
}

// i-th of n elements, sharing one 0→1 progress. spread = how much of the run is staggered.
export function stag(p, i, n, spread) {
  const t0 = n > 1 ? (i / (n - 1)) * spread : 0;
  const d = Math.max(0.0001, 1 - spread);
  return clamp((p - t0) / d);
}

// window a progress value: local 0→1 between a and b
export const win = (p, a, b) => clamp((p - a) / (b - a));

// DialKit returns {type:'easing'} or {type:'spring'}; Motion wants plain transitions
export function toMotion(t, fallback = { type: "spring", visualDuration: 0.4, bounce: 0.15 }) {
  if (!t) return fallback;
  if (t.type === "easing") return { duration: t.duration ?? 0.4, ease: t.ease ?? [0.22, 1, 0.36, 1] };
  if (t.type === "spring") {
    const { type, ...rest } = t;
    return { type: "spring", ...rest };
  }
  return t;
}

export const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Animated 0→1 that (re)starts whenever `key` changes. Starts at 1 on first mount unless fromZero.
export function useReplay(key, transition, { fromZero = true, delay = 0, reduced = false } = {}) {
  const [p, setP] = useState(fromZero && !reduced ? 0 : 1);
  const ctl = useRef(null);
  useEffect(() => {
    if (reduced) { setP(1); return; }
    setP(0);
    ctl.current && ctl.current.stop();
    ctl.current = animate(0, 1, { ...toMotion(transition), delay, onUpdate: setP });
    return () => ctl.current && ctl.current.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return p;
}

// Spring a number toward a target (for morphs/toggles)
export function useSpringTo(target, transition) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const c = animate(cur.current, target, {
      ...toMotion(transition),
      onUpdate: (x) => { cur.current = x; setV(x); },
    });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target]);
  return v;
}

export const fmtK = (v, dp = 1) => `$${v.toFixed(dp)}K`;
export const fmtM = (v, dp = 2) => `$${v.toFixed(dp)}M`;
export const fmtPct = (v, dp = 1) => `${v.toFixed(dp)}%`;

// hover with grace: moving between bars (or briefly off one) doesn't flick the tooltip off and on — it lets go only after a beat,
// and any new bar picked up in the meantime takes over at once
export function useGraceHover(ms = 180) {
  const [h, setH] = useState(null);
  const t = useRef(0);
  const set = useRef((v) => { clearTimeout(t.current); if (v == null) t.current = setTimeout(() => setH(null), set.ms); else setH(v); }).current;
  set.ms = ms;
  useEffect(() => () => clearTimeout(t.current), []);
  return [h, set];
}

// the page band's height (--band-h): set on .content, the band's own element, and only when it changes. Set on <html> it made the
// whole document restyle every frame while a list under the header grew (Home's "N more" stalled ~200ms)
export function setBand(v) { const c = document.querySelector(".content") || document.documentElement; if (c.__bh === v) return; c.__bh = v; c.style.setProperty("--band-h", v); }
