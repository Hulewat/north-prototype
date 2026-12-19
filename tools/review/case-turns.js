// Every open and close on "North, taken apart" moves the whole page together, and nothing moves once you can see it (Seth, Dec 15:
// "Put every open and close through a single function that knows all the regions of the page, so nothing can be left out"; "a
// jump when coming into place and settling"; the side panel had popped on when a card opened and stayed behind when it closed).
// Walks every kind of open and close: a page from the rail, Back from a page you followed a link to, a card on the Overview and
// Back, a part in its section opened and closed, a move's other example. It logs every drawn frame and fails when a region of the
// page (the stage, its header, Back, the side panel, the play bar):
//   - appears, disappears or changes while you can see it, instead of fading with the rest;
//   - moves once it's seen: more than 1.5px after it's fully in, or a jump of more than 6px while it fades in (a header's rise
//     of a few pixels as it arrives is its entrance, not a jump).
// Day: a few of each kind at a small laptop and a big monitor (1024 and 2560). --all (the overnight run): every page on the rail,
// every card on the Overview, every section's parts, every move's examples, at every width from 1024 to 2560.
//   node tools/review/case-turns.js [url] [--w 1024,2560] [--all]
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/";
const ALL = process.argv.includes("--all"), ALLW = "1024,1280,1440,1680,1920,2560", WIDTHS = arg("--w", ALL ? ALLW : "1024,2560").split(",").map(Number);

// in the page: log every frame until `ms`, after running `act`; then name every region that jumped while seen
const watch = ({ act, ms }) => new Promise((res) => {
  const $ = (id) => document.getElementById(id), stage = $("stage"), cover = document.querySelector(".cover");
  const R = (e) => e.getBoundingClientRect(), shown = (e) => !!e && !e.hidden && e.offsetWidth > 0 && e.offsetHeight > 0;
  const op = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o; };
  /* what you see of a region: its opacity. Under a card opening from the Overview, a region inside the card's reach is the
     card's (what the card shows as it grows); one outside it is seen as it is, and that is the side panel that used to pop on */
  const seen = (e) => { if (!shown(e)) return 0; let o = op(e); if (cover && !cover.hidden && !!cover.style.maskSize && e !== stage && !cover.contains(e)) { const c = R(cover), r = R(e);
      if (r.left >= c.left - 1 && r.right <= c.right + 1 && r.top >= c.top - 1 && r.bottom <= c.bottom + 1) o = 0; } return o; };
  const REG = { stage, header: $("cap"), back: $("back"), side: $("side"), "play bar": $("ctl") };
  const doc = () => [...stage.children].find((x) => shown(x) && /doc|cover|wrap/.test(x.className));
  /* what a region holds, without what plays inside it (the play bar's clock, a chart's numbers): its page, its words, its headings */
  const sig = (k, e) => !shown(e) ? "" : k === "stage" ? [$("cap") && !$("cap").hidden ? $("cap").textContent : "", ...[...stage.children].filter((x) => shown(x) && /doc|cover|wrap/.test(x.className)).map((x) => x.className.split(" ")[0])].join("|")
    : k === "play bar" ? "on" : k === "side" ? [...e.querySelectorAll("h2, h5, dt")].map((x) => x.textContent).join("|") || "on" : e.textContent.replace(/\s+/g, " ").slice(0, 200);
  /* where a region sits: its first thing you read (the header's title, the side panel's first block, the page's own title or first
     box). A page drawn on the camera (a part, a move's film) is left to case-motion.js, which frames those */
  const at = (k, e) => { if (!shown(e)) return null; let a = e;
    if (k === "header") a = e.querySelector("h1") || e; else if (k === "side") a = [...e.children].find(shown) || e;
    else if (k === "stage") { const d = doc(); if (!d) return null; a = [...d.querySelectorAll("h1, .sx-t, .sk, [data-go]")].find(shown) || d; }
    const r = R(a); return { x: r.left, y: r.top }; };
  const log = [], t0 = performance.now();
  const frame = () => { const f = { t: performance.now() - t0, coverOn: !!cover && !cover.hidden && !!cover.style.maskSize }; /* the Overview spread over a card opening */
    for (const [k, e] of Object.entries(REG)) f[k] = { s: sig(k, e), o: seen(e), p: at(k, e) }; log.push(f); return f; };
  /* read in the frame itself, after the page's own frame work: what that frame paints (a read after it, on a timer, could land
     a frame late when frames are slow, and saw a page at half go straight to the next one) */
  const tick = () => { const f = frame(); if (f.t < ms) requestAnimationFrame(tick); else res(judge(log)); };
  const judge = (L) => { const bad = [], ms = (i) => `${Math.round(L[i].t)}ms`;
    for (const k of Object.keys(REG)) { let full = null;
      for (let i = 1; i < L.length; i++) { const a = L[i - 1][k], b = L[i][k], card = L[i].coverOn || L[i - 1].coverOn;
        if ((k === "stage" || k === "header" || k === "back") && card) { full = null; continue; } /* under the opening card, the stage and what's on it are the card */
        if (a.s !== b.s) { full = null; const was = a.s ? a.o : 0, now = b.s ? b.o : 0;
          if (!a.s && now > 0.5) bad.push(`${k} appears at once (${ms(i)})`);
          else if (!b.s && was > 0.5) bad.push(`${k} vanishes at once (${ms(i)}, it was at ${was.toFixed(2)})`);
          else if (a.s && b.s && was > 0.25 && now > 0.25) bad.push(`${k} changes while seen (${ms(i)})`); continue; }
        if (!a.p || !b.p || b.o < 0.1) { full = null; continue; }
        const d = Math.max(Math.abs(b.p.x - a.p.x), Math.abs(b.p.y - a.p.y));
        if (b.o >= 0.95) { if (!full) full = b.p; const dd = Math.max(Math.abs(b.p.x - full.x), Math.abs(b.p.y - full.y)); if (dd > 1.5) { bad.push(`${k} moves ${Math.round(dd)}px once it's in (${ms(i)})`); full = b.p; } }
        else if (a.o >= 0.1 && d > 6) bad.push(`${k} jumps ${Math.round(d)}px as it fades in (${ms(i)})`); } }
    return [...new Set(bad)]; };
  frame(); /* the page as it was, before the click */ (0, eval)(act); requestAnimationFrame(tick); });

(async () => {
  const b = await chromium.launch(), bad = []; let n = 0, t0 = Date.now();
  for (const W of WIDTHS) {
    let at = "loading"; // which open a page error came from (Dec 18: a removeChild at 2560 with no place named)
    const q = await b.newPage({ viewport: { width: W, height: 900 } }), errs = []; q.on("pageerror", (e) => errs.push(`(during ${at}) ` + e.message + " " + ((e.stack || "").split("\n").slice(1, 4).map((l) => l.trim().replace(/https?:\/\/[^ )]*\//, "")).join(" < "))));
    const go = async (h, w = 2600) => { at = `going to #${h}`; await q.evaluate((h) => (location.hash = h), h); await q.waitForTimeout(w); };
    const run = async (name, act, ms = 1500) => { n++; at = name; const r = await q.evaluate(watch, { act, ms }); r.forEach((x) => bad.push(`${W}px ${name}: ${x}`)); await q.waitForTimeout(700); };
    await q.goto(URL + "#overview"); await q.waitForTimeout(3500);
    const tile = (i) => `{ const t = [...document.querySelectorAll("[data-go]")].filter((e) => e.getBoundingClientRect().width > 0)[${i}]; t.scrollIntoView({ block: "center" }); t.click(); }`;
    const rail = (id) => `document.querySelector('.ri[data-id="${id}"]').click()`, back = `document.getElementById("back").click()`;
    const ids = await q.evaluate(() => [...document.querySelectorAll(".ri[data-id]")].map((e) => e.dataset.id));
    const tiles = await q.evaluate(() => [...document.querySelectorAll("[data-go]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.dataset.go));
    // a page from the rail, one after another (day: one of each kind of page)
    const pick = ALL ? ids : [...new Set(["s-cards", "move-ask", ids.find((x) => x.startsWith("f-")), "rules", "overview"])].filter((x) => ids.includes(x));
    for (const id of pick) await run(`rail › ${id}`, rail(id));
    // Back from a page you followed a link to (a move's "Parts that do this")
    await go("move-ask"); const linked = await q.evaluate(() => { const l = document.querySelector("#side [data-p]"); return l ? l.dataset.p : null; });
    if (linked) { await run(`Ask › its part ${linked}`, `document.querySelector("#side [data-p]").click()`); await run(`${linked} › Back`, back); }
    // a card on the Overview, its page grown open, and Back (day: the first three different ones)
    await go("overview");
    const cards = ALL ? tiles.map((g, i) => [g, i]) : [...new Map(tiles.map((g, i) => [g, i])).entries()].slice(0, 3);
    for (const [g, i] of cards) { await run(`Overview card › ${g}`, tile(i), 1500); await q.waitForTimeout(500); await run(`${g} › Back to Overview`, back); }
    // a part in its section, opened and closed (day: the first part of two sections)
    const secs = ALL ? ids.filter((x) => x.startsWith("s-")) : ["s-cards", "s-forms"].filter((x) => ids.includes(x));
    for (const s of secs) { await go(s); const parts = await q.evaluate(() => [...document.querySelectorAll(".sx-doc .sk")].map((c) => c.dataset.id));
      for (const p of ALL ? parts : parts.slice(0, 1)) { await q.evaluate((p) => document.querySelector(`.sk[data-id="${p}"]`).scrollIntoView({ block: "center" }), p); await q.waitForTimeout(500);
        await run(`${s} › open ${p}`, `document.querySelector('.sk[data-id="${p}"]').click()`, 1300); await q.waitForTimeout(500); await run(`${s} › close ${p}`, back, 1300); } }
    // a move's other examples
    const moves = ALL ? ids.filter((x) => x.startsWith("move-")) : ["move-ask"].filter((x) => ids.includes(x));
    for (const m of moves) { await go(m); const k = await q.evaluate(() => document.querySelectorAll("#exs button").length);
      for (let i = 1; i < (ALL ? k : Math.min(k, 2)); i++) await run(`${m} › example ${i + 1}`, `document.querySelectorAll("#exs button")[${i}].click()`); }
    errs.forEach((e) => bad.push(`${W}px page error: ${e}`));
    await q.close();
    // each width reports as it finishes, with its time, so a run cut off still says what it saw (overnight Dec 19: --all ran past
    // 40 minutes and printed nothing; the per-width times say what --all costs)
    const mine = bad.filter((x) => x.startsWith(`${W}px `)); console.log(`${W}px done in ${Math.round((Date.now() - t0) / 1000)}s · ${mine.length ? mine.length + " regions jump" : "clean"}`); mine.forEach((x) => console.log("  " + x)); t0 = Date.now();
  }
  await b.close(); console.log(`${n} opens and closes · ${bad.length ? bad.length + " regions jump" : "every region moves with the rest, and nothing moves once it's seen"}`); process.exit(bad.length ? 1 : 0);
})();
