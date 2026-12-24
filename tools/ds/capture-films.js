// Films of North's moves, recorded from the live prototype frame by frame, in layers, so the system page can play them, scrub them and
// take them apart like any part. The page's clock is stepped by hand (Playwright's clock), so every frame is the product at exactly that
// moment, not a screen recording. Each layer is the product with everything but that layer made invisible (its ground too).
// Run by refresh.sh, or alone: node tools/ds/capture-films.js [prototype url] [film…]. Writes design-system/case/img/films/<id>/: <layer>.webm and all.webm
// (60 a second, with alpha: what the page plays) and <layer>-s<k>.webp (every other frame stacked in strips: the fallback), packed by film-pack.py
// and img/films/films.json: { id: { w, h, fps, frames, layers: [{ id, name }] } } in CSS px.
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const OUT = path.join(__dirname, "../../design-system/case/img/films");
const URL = process.argv[2] && /^(file|https?):/.test(process.argv[2]) ? process.argv[2] : "file://" + path.join(__dirname, "../../index.html");
const ONLY = process.argv.slice(2).filter((a) => a !== URL);
const FPS = 60; // recorded at 60 a second: played as video at 60, the strips keep every other frame

// in the page: press like a person, find by words
const KIT = () => {
  // while layers are pictured, the page must not notice things going invisible under the pointer (it would read it as the pointer
  // leaving, and a hover would end): pointer and mouse events are held back while frozen
  ["pointerover", "pointerout", "pointerenter", "pointerleave", "pointermove", "mouseover", "mouseout", "mouseenter", "mouseleave", "mousemove"].forEach((t) => addEventListener(t, (e) => { if (window.__freeze) e.stopImmediatePropagation(); }, true));
  window.F = {
  press: (el) => { const r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.x + Math.min(30, r.width / 2), clientY: r.y + Math.min(18, r.height / 2), pointerType: "mouse", button: 0 };
    el.dispatchEvent(new PointerEvent("pointerdown", o)); el.dispatchEvent(new MouseEvent("mousedown", o)); el.dispatchEvent(new PointerEvent("pointerup", o)); el.dispatchEvent(new MouseEvent("mouseup", o)); el.dispatchEvent(new MouseEvent("click", o)); },
  text: (t, f) => [...document.querySelectorAll("body *")].filter((e) => e.children.length === 0 && e.textContent.trim() === t && e.getBoundingClientRect().width > 0 && (!f || f(e)))[0],
  // the pointer, drawn where the mouse is, as its own layer: a hover is nothing without the thing that hovers
  pointer: (x, y) => { const e = document.createElement("div"); e.id = "film-ptr"; e.style.cssText = `position:fixed;left:${x - 1}px;top:${y - 1}px;width:16px;height:20px;z-index:2147483647;pointer-events:none`;
    e.innerHTML = '<svg width="16" height="20" viewBox="0 0 16 20"><path d="M1 1v15l4-3.6 2.8 6 2.4-1.1-2.8-5.9H13Z" fill="#093555" stroke="#fefbf9" stroke-width="1.2" stroke-linejoin="round"/></svg>'; document.body.append(e); },
  row: (e, w) => { while (e && e.parentElement && e.getBoundingClientRect().width < w) e = e.parentElement; return e; },
  // show these, hide those, everything else invisible. What's hidden always wins: its rule carries an id's weight (:not(#__f)), so a more
  // specific "show" (.top.is-lead:not(.is-goals) against .mtile[data-id=felix]) can't put the thing back in the layer around it
  only: (show, hide = "") => { let st = document.getElementById("film-st"); if (!st) { st = document.createElement("style"); st.id = "film-st"; document.head.append(st); }
    st.textContent = show ? `html,body{background:transparent!important}body *{visibility:hidden!important}${show},${show.split(",").map((s) => s + " *").join(",")}{visibility:visible!important}clipPath,clipPath *{visibility:visible!important}${hide ? `${hide.split(",").map((s) => `:is(${s.trim()}):not(#__f),:is(${s.trim()}) *:not(#__f)`).join(",")}{visibility:hidden!important}` : ""}` : ""; },
}; };

// each film: where, how to get to the moment before, the region it's framed on, what starts it, how long it runs, and its layers
const CASE = "file://" + path.join(__dirname, "../../design-system/case/");
const FILMS = [
  { id: "topics", url: CASE + "comp.html", at: "Topics", region: ".dsc-edge", start: () => document.querySelector(".ch-index").dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" })), dur: 0.9,
    layers: [{ id: "edge", name: "The edge and its ticks", show: ".dsc-edge", hide: ".ch-index-panel" }, { id: "rows", name: "The topics", show: ".ch-index-panel" }] },
  { id: "tile", at: "dashboard", region: ".top.is-lead:not(.is-goals)", start: () => F.press(document.querySelector('.mtile[data-id="felix"]')), dur: 1.5,
    layers: [{ id: "around", name: "Its neighbours and the page", show: ".top.is-lead:not(.is-goals)", hide: '.mtile[data-id="felix"]' }, { id: "thing", name: "The tile", show: '.mtile[data-id="felix"]' }] },
  { id: "meeting", at: "your-day", before: () => { const e = F.text("Marketing weekly", (x) => x.getBoundingClientRect().y > 450); e.scrollIntoView({ block: "center" }); }, region: ".mg-frame",
    lead: 0.4, start: () => F.press(F.text("Marketing weekly", (x) => x.closest(".mg-cg, .mg-frame"))), dur: 0.8,
    layers: [{ id: "around", name: "The calendar", show: ".mg-frame", hide: ".mg-full" }, { id: "thing", name: "The meeting", show: ".mg-full" }] }, // .mg-full is the box that grows out of the block (meetings.jsx Full), the recap rides inside it
  { id: "accounts", at: "dashboard", before: async (p) => { await p.evaluate(() => F.press(document.querySelector('.mtile[data-id="felix"]'))); await p.clock.runFor(1800); }, region: ".mtile.is-open",
    start: () => F.press(F.row(F.text("Removed teams"), 380)), dur: 0.8,
    layers: [{ id: "around", name: "The open tile", show: ".mtile.is-open", hide: ".mo-drill" }, { id: "thing", name: "The accounts", show: ".mo-drill" }] },
  // Read: the charts answer the pointer, and change how they say it in place
  { id: "flag", at: "dashboard", region: { x: 297, y: 96, w: 1066, h: 450 }, pointer: [1058, 410], from: [1200, 620], lead: 0.3, start: async (p) => p.mouse.move(1058, 410), dur: 0.8,
    layers: [{ id: "chart", name: "The chart", show: ".k-hero", hide: ".tip" }, { id: "flag", name: "The flag", show: ".tip" }] },
  { id: "line", at: "dashboard", region: ".k-hero", lead: 0.2, start: () => F.press(F.text("Line", (e) => e.closest(".k-hero"))), dur: 1.2,
    layers: [{ id: "card", name: "The card", show: ".k-hero", hide: ".k-hero svg:not(button *)" }, { id: "chart", name: "The marks", show: ".k-hero svg:not(button *)" }] },
  { id: "pace", at: "dashboard", before: async (p) => { await p.evaluate(() => F.press(document.querySelector('.mtile[data-id="felix"]'))); await p.clock.runFor(1800); }, region: ".mtile.is-open", lead: 0.2,
    start: () => F.press(F.text("Pace", (e) => e.closest(".mtile.is-open"))), dur: 1.2,
    layers: [{ id: "tile", name: "The open tile", show: ".mtile.is-open", hide: ".mo-lens" }, { id: "chart", name: "The chart", show: ".mo-lens" }] },
  // Ask: point at a thing and press K; the bubble opens where you are, already about it
  { id: "ask", at: "dashboard", before: async (p) => { await p.mouse.move(700, 640); await p.clock.runFor(400); }, region: ".top.is-lead:not(.is-goals)", pointer: [700, 640], lead: 0.3, start: async (p) => p.keyboard.press("k"), dur: 0.8,
    layers: [{ id: "tiles", name: "The tiles", show: ".top.is-lead:not(.is-goals)", hide: ".chat-shell" }, { id: "bubble", name: "The bubble", show: ".chat-shell" }] },
  // Ask's bubble, after K: the same tiles and the same pointer as "ask", held on while you type into it (the system page's "The bubble";
  // it replaced a drawn bubble over a crop of an old Dashboard screenshot, Seth, Dec 14)
  { id: "bubble", at: "dashboard", before: async (p) => { await p.mouse.move(700, 640); await p.clock.runFor(400); }, region: ".top.is-lead:not(.is-goals)", pointer: [700, 640], lead: 0.3,
    start: async (p) => p.keyboard.press("k"), dur: 2.6, script: [..."Why is this short of pace?"].map((c, k) => [0.6 + k * 0.055, (p) => p.keyboard.type(c)]),
    layers: [{ id: "tiles", name: "The tiles", show: ".top.is-lead:not(.is-goals)", hide: ".chat-shell" }, { id: "bubble", name: "The bubble and what you type", show: ".chat-shell" }] },
  // Act: North drafted the meeting from one sentence; Book it, and the work shows where it lands
  { id: "book", at: "your-day", before: async (p) => { const bb = await p.locator(".ask-slot .ask-field").first().boundingBox(); await p.mouse.click(bb.x + 60, bb.y + bb.height / 2); await p.clock.runFor(300);
      await p.keyboard.type("Book 30 minutes with Sam about Outbound"); await p.keyboard.press("Enter"); await p.clock.runFor(2600); await p.mouse.move(5, 895); }, region: ".mtc", grow: 24, lead: 0.4,
    start: () => F.press(document.querySelector(".mtc-go")), dur: 8.8, // through to Booked: the work starts 0.4s after Book it, three steps of booked.js STEP_MS (2.6s), then a beat on the result
    layers: [{ id: "card", name: "The meeting North drafted", show: ".mtc", hide: ".mtc-go" }, { id: "go", name: "Book it, then the work", show: ".mtc-go" }] },
  // Move around: the sidebar answers the pointer, growing from where it is
  { id: "nav", at: "dashboard", before: async (p) => { await p.addStyleTag({ content: ".nav-sec + .nav-sec::before { display: none !important; }" }); }, region: "section.nav-sec", /* the next section's divider, cut to the film's width, read as a stray line under it (Seth, Dec 14) */ pointer: [132, 183], from: [420, 420], lead: 0.3, start: async (p) => p.mouse.move(132, 183), dur: 0.7,
    layers: [{ id: "rows", name: "The sidebar", show: "section.nav-sec", hide: ".nav-hover" }, { id: "hover", name: "The hover", show: ".nav-hover" }] },
  // the Overview's: ask about it, point at a tile and press K: the bubble opens at the pointer, already about that tile, and you type
  { id: "kask", at: "dashboard", before: async (p) => { await p.mouse.move(700, 640); await p.clock.runFor(400); }, region: { x: 540, y: 520, w: 440, h: 250 }, pointer: [700, 640], lead: 0.4,
    start: async (p) => p.keyboard.press("k"), dur: 2.8, script: [..."Why is this short of pace?"].map((c, k) => [0.6 + k * 0.055, (p) => p.keyboard.type(c)]), // no d: it's the dials' key, and was lost
    layers: [{ id: "scene", name: "The tile, the bubble and what you type", show: "body", hide: "#film-ptr" }] },
  // the agents talk it through: Riley huddles with Calvin and Orin; open the huddle and their conversation comes in, line by line
  { id: "huddle", at: "dashboard", before: async (p) => { await p.mouse.click(80, 93); await p.clock.runFor(1500); /* Ask North, in the sidebar */
      await p.mouse.click(900, 444); await p.clock.runFor(200); await p.keyboard.type("@Riley talk to Calvin and Orin and figure out why Outbound is behind"); await p.keyboard.press("Enter"); await p.clock.runFor(900); },
    region: { x: 430, y: 78, w: 800, h: 560 }, pointer: [600, 170], lead: 0.5, start: async (p) => { await p.locator(".chat-shell .hd-h").last().click(); await p.mouse.move(600, 170); } /* the line itself, wherever the column stands: at fixed points it clicked beside it once a new chat started at its top, and the film never opened the huddle (overnight Dec 24) */, dur: 4.4, // ends as Riley starts to answer, before the page scrolls to the chart
    layers: [{ id: "scene", name: "The huddle", show: "body", hide: "#film-ptr" }] },
];

(async () => {
  const b = await chromium.launch(), meta = fs.existsSync(path.join(OUT, "films.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "films.json"), "utf8")) : {};
  for (const f of FILMS) {
    if (ONLY.length && !ONLY.includes(f.id)) continue;
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await p.clock.install({ time: new Date("2026-11-10T11:30:00") });
    // Motion runs opacity, transform and filter as the browser's own animations when Element.prototype has animate: those run on the
    // real clock, not the stepped one, and were over before the first frame (the neighbours gone at frame 0, the meeting cut in). With
    // animate moved down to HTMLElement and SVGElement, Motion draws every value on its own frames (the stepped clock), and the product's
    // own el.animate calls (the meeting card, the hover) still work, held by __sync below
    await p.addInitScript(() => { const a = Element.prototype.animate; if (!a) return; delete Element.prototype.animate; HTMLElement.prototype.animate = a; SVGElement.prototype.animate = a; });
    await p.goto((f.url || URL) + "?r=" + Math.random() + "#" + f.at); await p.clock.runFor(f.url ? 800 : 6000); await p.mouse.move(5, 895); await p.evaluate(KIT);
    // from here the clock only moves when told to: installed, it also flows in real time, so anything on timers or animation frames
    // (Motion's springs, a huddle's turns) ran on while each frame was being pictured, and a move looked faster than it is
    for (let k = 1; ; k++) try { await p.clock.pauseAt((await p.evaluate(() => Date.now())) + 250 * k); break; } catch (e) { if (k > 6) throw e; } /* a little ahead: the clock still flows until it's paused, and pausing in its past fails; on a busy machine 250ms was already past and the whole refresh stopped (overnight Dec 24), so it tries again further ahead */
    if (f.before) { if (f.before.length) await f.before(p); else await p.evaluate(f.before); await p.clock.runFor(300); }
    // the frame: the region at its largest across the film (a tile that grows ends larger than it starts), inside the screen
    const R = typeof f.region === "object" ? f.region : await p.evaluate(([s, g]) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height + g }; }, [f.region, f.grow || 0]);
    const layers = f.pointer ? [...f.layers, { id: "pointer", name: "The pointer", show: "#film-ptr" }] : f.layers;
    if (f.pointer) await p.evaluate(([x, y]) => F.pointer(x, y), f.from || f.pointer);
    await p.evaluate(() => { document.getAnimations().forEach((a) => (a.__old = true));
      window.__sync = (ms) => document.getAnimations().forEach((a) => { if (a.__old) return; if (a.__t0 == null) a.__t0 = ms; a.pause(); a.currentTime = ms - a.__t0; }); });
    // a beat before the move (lead), so the film starts from the thing at rest; then the move, at t = 0 of its own clock
    const lead = Math.round((f.lead || 0) * FPS), go = async () => { await p.evaluate(() => (window.__freeze = false));
      if (f.pointer) await p.evaluate(([x, y]) => Object.assign(document.getElementById("film-ptr").style, { left: x - 1 + "px", top: y - 1 + "px" }), f.pointer);
      if (f.start.length) await f.start(p); else await p.evaluate(`(${f.start})()`); await p.evaluate(() => { window.__freeze = true; __sync(0); }); };
    await p.evaluate(() => (window.__freeze = true)); if (!lead) await go();
    const dir = path.join(OUT, f.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const n = Math.round(f.dur * FPS) + 1 + lead, clip = { x: Math.max(0, R.x - 2), y: Math.max(0, R.y - 2), width: Math.min(R.w + 4, 1440 - Math.max(0, R.x - 2)), height: Math.min(R.h + 4, 900 - Math.max(0, R.y - 2)) };
    for (let i = 0; i < n; i++) {
      if (i) { await p.clock.runFor(1000 / FPS); await p.evaluate((ms) => __sync(ms), ((i - lead) * 1000) / FPS); }
      if (lead && i === lead) await go();
      for (const sc of f.script || []) if (!sc.done && (i - lead) / FPS >= sc[0]) { sc.done = true; await sc[1](p); } // things done during the move (typing), at their moment
      for (const L of layers) { await p.evaluate(([s, h]) => F.only(s, h), [L.show, L.hide || ""]); const png = path.join(dir, `${L.id}-${i}.png`);
        await p.screenshot({ path: png, clip, omitBackground: true }); }
      await p.evaluate(() => F.only(""));
    }
    // packed by film-pack.py: a video per layer and one flattened (60 a second, with alpha), and strips of every other frame (30 a second)
    const pk = JSON.parse(execFileSync("python3", [path.join(__dirname, "film-pack.py"), dir, String(n), String(FPS), ...layers.map((L) => L.id)]).toString().trim().split("\n").pop());
    // lead: the seconds of rest before the move starts (frame lead of the video is the move's t = 0), so the page keeps the film and its clock in step
    meta[f.id] = { w: Math.round(clip.width), h: Math.round(clip.height), fps: FPS / 2, frames: pk.frames, per: pk.per, lead: lead / FPS, video: { fps: FPS, frames: n }, layers: layers.map((L) => ({ id: L.id, name: L.name })) };
    console.log("film", f.id, n, "frames ×", layers.length, "layers", meta[f.id].w + "×" + meta[f.id].h); await p.close();
  }
  fs.writeFileSync(path.join(OUT, "films.json"), JSON.stringify(meta, null, 1)); await b.close();
})();
