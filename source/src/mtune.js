// North Mobile's motion, tunable live. D shows the panel (hidden on load and in shared links). Each folder is one moment in the
// app, named the way you'd describe it, with a ▶ button that plays that moment so you can see what the dials change.
// The panel writes here (read by JS when a moment starts) and onto .mx as CSS variables (read by the North bar's CSS).
export const T = { menuIn: 0.37, menuOut: 0.54, rowStep: 0.025, rowIn: 0.34, open: 0.55, close: 0.4, contentDelay: 0.12, stagger: 0.05, nbOpen: 520, nbClose: 440, nbVeil: 0.6, nbSpin: -90, build: 720, buildDelay: 120, spread: 0.6, grow: 0.46, bounce: 0.04 };
const BAR = "North button → chat bar", CH = "Charts drawing in", OPEN = "Opening a tile or chart";
export const PLAY = { bar: "▶ Play: tap the North button", voice: "▶ Play: hold it to talk", charts: "▶ Play: draw the charts", arr: "▶ Play: open a tile" };
export const MDIALS = {
  [BAR]: {
    [PLAY.bar]: { type: "action" },
    [PLAY.voice]: { type: "action" },
    "Opens (ms)": [520, 200, 1400, 10],
    "Closes (ms)": [440, 150, 1400, 10],
    "Mark turns (deg)": [-90, -180, 180, 5],
    "Background fade": [0.6, 0, 1, 0.05],
  },
  "Menu": {
    "Slides in (s)": [0.37, 0.1, 1, 0.01],
    "Slides out (s)": [0.54, 0.1, 1, 0.01],
    "Rows step (s)": [0.025, 0, 0.1, 0.005],
    "Rows arrive (s)": [0.34, 0.1, 1, 0.01],
  },
  [CH]: {
    [PLAY.charts]: { type: "action" },
    "Draw time (ms)": [720, 200, 2000, 10],
    "Delay (ms)": [120, 0, 800, 10],
    "Bar-to-bar stagger": [0.6, 0, 0.9, 0.05],
  },
  [OPEN]: {
    [PLAY.arr]: { type: "action" },
    "Grows open (s)": [0.55, 0.2, 1.4, 0.01],
    "Folds back (s)": [0.4, 0.15, 1.2, 0.01],
    "Details wait (s)": [0.12, 0, 0.8, 0.01],
    "Row-to-row stagger (s)": [0.05, 0, 0.15, 0.002],
  },
};
// ▶ buttons: tell the app which moment to play
export const MDIAL_OPTS = { id: "north-mobile", onAction: (path) => { const l = path.split(".").pop(), k = Object.keys(PLAY).find((x) => PLAY[x] === l); if (k) dispatchEvent(new CustomEvent("north-m:play", { detail: k })); } };
const get = (V, f, l, d) => (V && V[f] && V[f][l] != null ? V[f][l] : d);
export function applyDials(V, el) {
  if (!V) return;
  T.build = get(V, CH, "Draw time (ms)", 720); T.buildDelay = get(V, CH, "Delay (ms)", 120); T.spread = get(V, CH, "Bar-to-bar stagger", 0.6);
  T.open = get(V, OPEN, "Grows open (s)", 0.55); T.close = get(V, OPEN, "Folds back (s)", 0.4); T.contentDelay = get(V, OPEN, "Details wait (s)", 0.12); T.stagger = get(V, OPEN, "Row-to-row stagger (s)", 0.05);
  T.menuIn = get(V, "Menu", "Slides in (s)", 0.37); T.menuOut = get(V, "Menu", "Slides out (s)", 0.54); T.rowStep = get(V, "Menu", "Rows step (s)", 0.025); T.rowIn = get(V, "Menu", "Rows arrive (s)", 0.34);
  const b = (l, d) => get(V, BAR, l, d);
  T.nbOpen = b("Opens (ms)", 520); T.nbClose = b("Closes (ms)", 440); T.nbSpin = b("Mark turns (deg)", -90); T.nbVeil = b("Background fade", 0.6);
}
if (typeof window !== "undefined") window.__northMobileT = T; // for checking motion frame by frame
