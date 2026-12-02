// North Mobile's motion, tunable live: DialKit (D) writes here and onto .mx as CSS variables. The defaults are what ships
export const T = { build: 720, buildDelay: 120, spread: 0.6, grow: 0.46, bounce: 0.04 };
export const MDIALS = {
  "North bar · open (ms)": [460, 150, 1200, 10],
  "North bar · close (ms)": [300, 100, 900, 10],
  "North bar · contents start (ms)": [200, 0, 600, 10],
  "North bar · hint slide (px)": [12, 0, 40, 1],
  "North bar · hint blur (px)": [4, 0, 12, 0.5],
  "North bar · button pop": [1.42, 1, 2, 0.02],
  "North bar · veil": [0.6, 0, 1, 0.05],
  "Charts · build (ms)": [720, 200, 2000, 10],
  "Charts · start after (ms)": [120, 0, 800, 10],
  "Charts · stagger": [0.6, 0, 0.9, 0.05],
  "Opened views · grow (s)": [0.46, 0.2, 1.2, 0.02],
  "Opened views · bounce": [0.04, 0, 0.4, 0.01],
};
export function applyDials(V, el) {
  if (!V) return;
  T.build = V["Charts · build (ms)"]; T.buildDelay = V["Charts · start after (ms)"]; T.spread = V["Charts · stagger"];
  T.grow = V["Opened views · grow (s)"]; T.bounce = V["Opened views · bounce"];
  if (!el) return; const s = el.style;
  s.setProperty("--nb-open", `${V["North bar · open (ms)"]}ms`); s.setProperty("--nb-close", `${V["North bar · close (ms)"]}ms`);
  s.setProperty("--nb-in", `${V["North bar · contents start (ms)"]}ms`); s.setProperty("--nb-slide", `${V["North bar · hint slide (px)"]}px`);
  s.setProperty("--nb-blur", `${V["North bar · hint blur (px)"]}px`); s.setProperty("--nb-pop", V["North bar · button pop"]); s.setProperty("--nb-veil", V["North bar · veil"]);
}
