// North Mobile's motion, tunable live. D shows the panel (hidden on load and in shared links). Each folder is one moment in the
// app, named the way you'd describe it, with a ▶ button that plays that moment so you can see what the dials change.
// The panel writes here (read by JS when a moment starts) and onto .mx as CSS variables (read by the North bar's CSS).
export const T = { build: 720, buildDelay: 120, spread: 0.6, grow: 0.46, bounce: 0.04 };
const BAR = "North button → chat bar", CH = "Charts drawing in", OPEN = "Opening a chart full screen";
export const PLAY = { bar: "▶ Play: tap the North button", voice: "▶ Play: hold it to talk", charts: "▶ Play: draw the charts", arr: "▶ Play: open a chart" };
export const MDIALS = {
  [BAR]: {
    [PLAY.bar]: { type: "action" },
    [PLAY.voice]: { type: "action" },
    "Bar opens (ms)": [460, 150, 1200, 10],
    "Bar closes (ms)": [300, 100, 900, 10],
    "Contents in after (ms)": [200, 0, 600, 10],
    "Hint slide-in (px)": [12, 0, 40, 1],
    "Hint blur (px)": [4, 0, 12, 0.5],
    "Voice button bounce": [1.42, 1, 2, 0.02],
    "Background fade": [0.6, 0, 1, 0.05],
  },
  [CH]: {
    [PLAY.charts]: { type: "action" },
    "Draw time (ms)": [720, 200, 2000, 10],
    "Delay (ms)": [120, 0, 800, 10],
    "Bar-to-bar stagger": [0.6, 0, 0.9, 0.05],
  },
  [OPEN]: {
    [PLAY.arr]: { type: "action" },
    "Open time (s)": [0.46, 0.2, 1.2, 0.02],
    "Bounce": [0.04, 0, 0.4, 0.01],
  },
};
// ▶ buttons: tell the app which moment to play
export const MDIAL_OPTS = { id: "north-mobile", onAction: (path) => { const l = path.split(".").pop(), k = Object.keys(PLAY).find((x) => PLAY[x] === l); if (k) dispatchEvent(new CustomEvent("north-m:play", { detail: k })); } };
const get = (V, f, l, d) => (V && V[f] && V[f][l] != null ? V[f][l] : d);
export function applyDials(V, el) {
  if (!V) return;
  T.build = get(V, CH, "Draw time (ms)", 720); T.buildDelay = get(V, CH, "Delay (ms)", 120); T.spread = get(V, CH, "Bar-to-bar stagger", 0.6);
  T.grow = get(V, OPEN, "Open time (s)", 0.46); T.bounce = get(V, OPEN, "Bounce", 0.04);
  if (!el) return; const s = el.style, b = (l, d) => get(V, BAR, l, d);
  s.setProperty("--nb-open", `${b("Bar opens (ms)", 460)}ms`); s.setProperty("--nb-close", `${b("Bar closes (ms)", 300)}ms`);
  s.setProperty("--nb-in", `${b("Contents in after (ms)", 200)}ms`); s.setProperty("--nb-slide", `${b("Hint slide-in (px)", 12)}px`);
  s.setProperty("--nb-blur", `${b("Hint blur (px)", 4)}px`); s.setProperty("--nb-pop", b("Voice button bounce", 1.42)); s.setProperty("--nb-veil", b("Background fade", 0.6));
}
