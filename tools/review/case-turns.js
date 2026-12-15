// Every open and close on "North, taken apart" moves the whole page together (Seth, Dec 15: "Put every open and close through a
// single function that knows all the regions of the page, so nothing can be left out"; the side panel had popped on when a card
// opened and stayed behind when it closed). Walks each kind of open and close at a small laptop and a big monitor (1024 and 2560;
// --all: every width from 1024 to 2560), logs every drawn frame, and fails when a region of the page (the stage, its header, Back,
// the side panel, the play bar) appears, disappears or changes while you can see it instead of fading with the rest.
//   node tools/review/case-turns.js [url] [--w 1024,2560] [--all]
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/";
const ALLW = "1024,1280,1440,1680,1920,2560", WIDTHS = arg("--w", process.argv.includes("--all") ? ALLW : "1024,2560").split(",").map(Number);

// in the page: log every frame until `ms`, after running `act`; then name every region that jumped while seen
const watch = ({ act, ms }) => new Promise((res) => {
  const $ = (id) => document.getElementById(id), stage = $("stage"), cover = document.querySelector(".cover");
  const R = (e) => e.getBoundingClientRect(), shown = (e) => !!e && !e.hidden && e.offsetWidth > 0 && e.offsetHeight > 0;
  const op = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; };
  const hole = () => { if (!cover || cover.hidden || !cover.style.maskSize) return null; const c = R(cover), [w, h] = (cover.style.maskSize.split(",")[1] || "").trim().split(" ").map(parseFloat), [x, y] = (cover.style.maskPosition.split(",")[1] || "").trim().split(" ").map(parseFloat); return { l: c.left + x, t: c.top + y, r: c.left + x + w, b: c.top + y + h }; };
  // what you see of a region: its opacity, or none of it while the Overview is spread over it and the opening card hasn't reached it
  /* under a card opening from the Overview, a region inside the card's reach is the card's (what the card shows as it grows);
     one outside it is seen as it is, and that is the side panel that used to pop on beside the card */
  const seen = (e) => { if (!shown(e)) return 0; let o = op(e); if (cover && !cover.hidden && !!cover.style.maskSize && e !== stage && !cover.contains(e)) { const c = R(cover), r = R(e);
      if (r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= c.top - 1 && r.bottom <= c.bottom + 1) o = 0; } return o; };
  const REG = { stage, header: $("cap"), back: $("back"), side: $("side"), "play bar": $("ctl") };
  /* what a region holds, without what plays inside it (the play bar's clock, a chart's numbers): its page, its words, its headings */
  const sig = (k, e) => !shown(e) ? "" : k === "stage" ? [$("cap") && !$("cap").hidden ? $("cap").textContent : "", ...[...stage.children].filter((x) => shown(x) && /doc|cover|wrap/.test(x.className)).map((x) => x.className.split(" ")[0])].join("|")
    : k === "play bar" ? "on" : k === "side" ? [...e.querySelectorAll("h2, h5, dt")].map((x) => x.textContent).join("|") || "on" : e.textContent.replace(/\s+/g, " ").slice(0, 200);
  const log = [], t0 = performance.now();
  const frame = () => { const f = { t: performance.now() - t0, coverOn: !!cover && !cover.hidden && !!cover.style.maskSize }; /* the Overview spread over a card opening */ for (const [k, e] of Object.entries(REG)) f[k] = { s: sig(k, e), o: seen(e) }; log.push(f); return f; };
  /* read in the frame itself, after the page's own frame work: what that frame paints (a read after it, on a timer, could land
     a frame late when frames are slow, and saw a page at half go straight to the next one) */
  const tick = () => { const f = frame(); if (f.t < ms) requestAnimationFrame(tick); else res(judge(log)); };
  const judge = (L) => { const bad = [];
    for (let i = 1; i < L.length; i++) for (const k of Object.keys(REG)) { const a = L[i - 1][k], b = L[i][k];
      if ((k === "stage" || k === "header" || k === "back") && (L[i].coverOn || L[i - 1].coverOn)) continue; /* under the opening card, the stage and what's on it are the card */
      if (a.s === b.s) continue;
      const was = a.s ? a.o : 0, now = b.s ? b.o : 0;
      if (!a.s && now > 0.5) bad.push(`${k} appears at once (${Math.round(L[i].t)}ms)`);
      else if (!b.s && was > 0.5) bad.push(`${k} vanishes at once (${Math.round(L[i].t)}ms, it was at ${was.toFixed(2)})`);
      else if (a.s && b.s && was > 0.25 && now > 0.25) bad.push(`${k} changes while seen (${Math.round(L[i].t)}ms)`); }
    return [...new Set(bad)]; };
  frame(); /* the page as it was, before the click */ (0, eval)(act); requestAnimationFrame(tick); });

(async () => {
  const b = await chromium.launch(), bad = []; let n = 0;
  for (const W of WIDTHS) {
    const q = await b.newPage({ viewport: { width: W, height: 900 } }), errs = []; q.on("pageerror", (e) => errs.push(e.message));
    const go = async (h, w = 2600) => { await q.evaluate((h) => (location.hash = h), h); await q.waitForTimeout(w); };
    const run = async (name, act, ms = 1500) => { n++; const r = await q.evaluate(watch, { act, ms }); r.forEach((x) => bad.push(`${W}px ${name}: ${x}`)); await q.waitForTimeout(700); };
    await q.goto(URL + "#overview"); await q.waitForTimeout(3500);
    const tile = (go) => `{ const t = [...document.querySelectorAll('[data-go="${go}"]')].find((e) => e.getBoundingClientRect().width > 0); t.scrollIntoView({ block: "center" }); t.click(); }`;
    const rail = (id) => `document.querySelector('.ri[data-id="${id}"]').click()`, back = `document.getElementById("back").click()`;
    // a page from the rail, and between pages
    await run("rail › Cards", rail("s-cards")); await run("rail › Ask", rail("move-ask")); await run("rail › Overview", rail("overview"));
    // a card on the Overview, its page grown open, and Back
    await run("Overview card › Ask", tile("move-ask")); await run("Ask › Back to Overview", back);
    await run("Overview card › Ring", tile("c-Ring")); await run("Ring › Back to Overview", back);
    // a part in its section, opened and closed
    await go("s-cards"); await q.evaluate(() => document.querySelector('.sk[data-id="c-RoutineCard"]').scrollIntoView({ block: "center" }));
    await run("Cards › open a part", `document.querySelector('.sk[data-id="c-RoutineCard"]').click()`, 1300); await q.waitForTimeout(600);
    await run("Cards › close the part", back, 1300);
    // a move's other example
    await go("move-ask"); await run("Ask › its other example", `(document.querySelectorAll('#exs button')[1] || document.body).click()`);
    errs.forEach((e) => bad.push(`${W}px page error: ${e}`));
    await q.close();
  }
  await b.close(); console.log(`${n} opens and closes · ${bad.length ? bad.length + " regions jump" : "every region moves with the rest"}`); bad.forEach((x) => console.log("  " + x)); process.exit(bad.length ? 1 : 0);
})();
