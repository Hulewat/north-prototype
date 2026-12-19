// Opening and closing a part on "North, taken apart": once you can see what's inside, it never moves (Seth, Dec 15: "a jump when
// coming into place and settling"). Opens the first part of each section (--all: every part) at a small laptop and a big monitor (1024 and 2560; --all: every width from 1024 to 2560), logs every drawn
// frame, and fails if the content's place on the page or its scale changes after it's visible (opacity over 0.1), on the way in
// or, after Back, on the way to rest.
//   node tools/review/case-motion.js [url] [--w 1024,2560] [--all]
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/";
const ALLW = "1024,1280,1440,1680,1920,2560", WIDTHS = arg("--w", process.argv.includes("--all") ? ALLW : "1024,2560").split(",").map(Number), ALL = process.argv.includes("--all");
const watch = ({ p, close }) => new Promise((res) => {
  const c = document.querySelector(`.sk[data-id="${p}"]`), fr = c.querySelector("iframe"), out = [], t0 = performance.now();
  const meas = () => { const t = performance.now() - t0, R = fr.getBoundingClientRect(), k = R.width / (fr.offsetWidth || 1), d = fr.contentDocument;
    const cap = d && [...d.querySelectorAll(".ds-cap, figcaption, .dsx-f, .ds-blk")].find((e) => e.getBoundingClientRect().width > 0), r = cap && cap.getBoundingClientRect();
    let op = 1; for (let e = fr; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity; /* what you see: the frame inside a box that fades */
    if (c.classList.contains("is-back")) op *= 1 - +getComputedStyle(c, "::after").opacity; /* and under the paper a closed card comes back on, until it lifts */
    out.push({ t, op, x: r ? R.left + r.left * k : R.left, y: r ? R.top + r.top * k : R.top, k });
    if (t < (close ? 1000 : 1300)) requestAnimationFrame(() => setTimeout(meas, 0)); else res(out); };
  close ? document.getElementById("back").click() : c.click(); requestAnimationFrame(() => setTimeout(meas, 0)); });
const moved = (log) => { // the frames after it became visible for the last time
  let i = log.length - 1; while (i > 0 && log[i - 1].op > 0.1) i--; const seen = log.slice(i), a = seen[0]; if (!a) return null;
  const worst = seen.reduce((m, f) => Math.max(m, Math.abs(f.x - a.x), Math.abs(f.y - a.y), Math.abs(f.k - a.k) * 400), 0); return worst > 1.5 ? Math.round(worst) : 0; };
(async () => {
  const b = await chromium.launch(), bad = []; let n = 0, t0 = Date.now();
  for (const W of WIDTHS) {
    const q = await b.newPage({ viewport: { width: W, height: 860 } }); await q.goto(URL + "#overview"); await q.waitForTimeout(3000);
    const ids = await q.evaluate(() => [...document.querySelectorAll(".ri[data-id]")].map((e) => e.dataset.id).filter((x) => x.startsWith("s-")));
    for (const id of ids) {
      await q.evaluate((h) => (location.hash = h), id); await q.waitForTimeout(2500);
      const boxes = await q.evaluate(() => [...document.querySelectorAll(".sx-doc .sk")].map((c) => c.dataset.id));
      for (const p of ALL ? boxes : boxes.slice(0, 1)) {
        await q.evaluate((p) => document.querySelector(`.sk[data-id="${p}"]`).scrollIntoView({ block: "center" }), p); await q.waitForTimeout(700);
        const mo = moved(await q.evaluate(watch, { p, close: false })); await q.waitForTimeout(500); const mc = moved(await q.evaluate(watch, { p, close: true })); await q.waitForTimeout(600); n++;
        if (mo) bad.push(`${W}px ${id} › ${p}: opening, it moves ${mo}px after you can see it`); if (mc) bad.push(`${W}px ${id} › ${p}: closing, it moves ${mc}px after you can see it`);
      }
    }
    await q.close();
    { const mine = bad.filter((x) => x.startsWith(`${W}px `)); console.log(`${W}px done in ${Math.round((Date.now() - t0) / 1000)}s · ${mine.length ? mine.length + " findings" : "clean"}`); mine.forEach((x) => console.log("  " + x)); t0 = Date.now(); } // each width as it finishes, with its time (overnight Dec 19: a cut-off --all printed nothing)
  }
  await b.close(); console.log(`${n} opens and closes · ${bad.length ? bad.length + " move after they're seen" : "nothing moves once it's seen"}`); process.exit(bad.length ? 1 : 0);
})();
