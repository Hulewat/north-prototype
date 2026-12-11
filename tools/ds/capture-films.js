// Films of North's moves, recorded from the live prototype frame by frame, in layers, so the system page can play them, scrub them and
// take them apart like any part. The page's clock is stepped by hand (Playwright's clock), so every frame is the product at exactly that
// moment, not a screen recording. Each layer is the product with everything but that layer made invisible (its ground too).
// Run by refresh.sh, or alone: node tools/ds/capture-films.js [prototype url] [film…]. Writes design-system/case/img/films/<id>/<layer>-s<k>.webp (frames stacked in strips)
// and img/films/films.json: { id: { w, h, fps, frames, layers: [{ id, name }] } } in CSS px.
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const OUT = path.join(__dirname, "../../design-system/case/img/films");
const URL = process.argv[2] && /^(file|https?):/.test(process.argv[2]) ? process.argv[2] : "file://" + path.join(__dirname, "../../index.html");
const ONLY = process.argv.slice(2).filter((a) => a !== URL);
const FPS = 30;

// in the page: press like a person, find by words
const KIT = () => { window.F = {
  press: (el) => { const r = el.getBoundingClientRect(), o = { bubbles: true, cancelable: true, clientX: r.x + Math.min(30, r.width / 2), clientY: r.y + Math.min(18, r.height / 2), pointerType: "mouse", button: 0 };
    el.dispatchEvent(new PointerEvent("pointerdown", o)); el.dispatchEvent(new MouseEvent("mousedown", o)); el.dispatchEvent(new PointerEvent("pointerup", o)); el.dispatchEvent(new MouseEvent("mouseup", o)); el.dispatchEvent(new MouseEvent("click", o)); },
  text: (t, f) => [...document.querySelectorAll("body *")].filter((e) => e.children.length === 0 && e.textContent.trim() === t && e.getBoundingClientRect().width > 0 && (!f || f(e)))[0],
  row: (e, w) => { while (e && e.parentElement && e.getBoundingClientRect().width < w) e = e.parentElement; return e; },
  // show these, hide those (a later rule wins), everything else invisible
  only: (show, hide = "") => { let st = document.getElementById("film-st"); if (!st) { st = document.createElement("style"); st.id = "film-st"; document.head.append(st); }
    st.textContent = show ? `html,body{background:transparent!important}body *{visibility:hidden!important}${show},${show.split(",").map((s) => s + " *").join(",")}{visibility:visible!important}clipPath,clipPath *{visibility:visible!important}${hide ? `${hide},${hide.split(",").map((s) => s + " *").join(",")}{visibility:hidden!important}` : ""}` : ""; },
}; };

// each film: where, how to get to the moment before, the region it's framed on, what starts it, how long it runs, and its layers
const CASE = "file://" + path.join(__dirname, "../../design-system/case/");
const FILMS = [
  { id: "topics", url: CASE + "comp.html", at: "Topics", region: ".dsc-edge", start: () => document.querySelector(".ch-index").dispatchEvent(new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" })), dur: 0.9,
    layers: [{ id: "edge", name: "The edge and its ticks", show: ".dsc-edge", hide: ".ch-index-panel" }, { id: "rows", name: "The topics", show: ".ch-index-panel" }] },
  { id: "tile", at: "dashboard", region: ".top.is-lead:not(.is-goals)", start: () => F.press(document.querySelector('.mtile[data-id="felix"]')), dur: 1.5,
    layers: [{ id: "around", name: "Its neighbours and the page", show: ".top.is-lead:not(.is-goals)", hide: '.mtile[data-id="felix"]' }, { id: "thing", name: "The tile", show: '.mtile[data-id="felix"]' }] },
  { id: "meeting", at: "your-day", before: () => { const e = F.text("Marketing weekly", (x) => x.getBoundingClientRect().y > 450); e.scrollIntoView({ block: "center" }); }, region: ".mg-frame",
    start: () => F.press(F.text("Marketing weekly", (x) => x.closest(".mg-cg, .mg-frame"))), dur: 0.8,
    layers: [{ id: "around", name: "The calendar", show: ".mg-frame", hide: "article.mg-rc" }, { id: "thing", name: "The meeting", show: "article.mg-rc" }] },
  { id: "accounts", at: "dashboard", before: async (p) => { await p.evaluate(() => F.press(document.querySelector('.mtile[data-id="felix"]'))); await p.clock.runFor(1800); }, region: ".mtile.is-open",
    start: () => F.press(F.row(F.text("Removed teams"), 380)), dur: 0.8,
    layers: [{ id: "around", name: "The open tile", show: ".mtile.is-open", hide: ".mo-drill" }, { id: "thing", name: "The accounts", show: ".mo-drill" }] },
];

(async () => {
  const b = await chromium.launch(), meta = fs.existsSync(path.join(OUT, "films.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "films.json"), "utf8")) : {};
  for (const f of FILMS) {
    if (ONLY.length && !ONLY.includes(f.id)) continue;
    const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    await p.clock.install({ time: new Date("2026-11-10T11:30:00") });
    await p.goto((f.url || URL) + "?r=" + Math.random() + "#" + f.at); await p.clock.runFor(f.url ? 800 : 6000); await p.mouse.move(5, 895); await p.evaluate(KIT);
    if (f.before) { if (f.before.length) await f.before(p); else await p.evaluate(f.before); await p.clock.runFor(300); }
    // the frame: the region at its largest across the film (a tile that grows ends larger than it starts), inside the screen
    const R = await p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; }, f.region);
    await p.evaluate(() => { document.getAnimations().forEach((a) => (a.__old = true));
      window.__sync = (ms) => document.getAnimations().forEach((a) => { if (a.__old) return; if (a.__t0 == null) a.__t0 = ms; a.pause(); a.currentTime = ms - a.__t0; }); });
    await p.evaluate(`(${f.start})()`); await p.evaluate(() => __sync(0));
    const dir = path.join(OUT, f.id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const n = Math.round(f.dur * FPS) + 1, clip = { x: Math.max(0, R.x - 2), y: Math.max(0, R.y - 2), width: Math.min(R.w + 4, 1440 - Math.max(0, R.x - 2)), height: Math.min(R.h + 4, 900 - Math.max(0, R.y - 2)) };
    for (let i = 0; i < n; i++) {
      if (i) { await p.clock.runFor(1000 / FPS); await p.evaluate((ms) => __sync(ms), (i * 1000) / FPS); }
      for (const L of f.layers) { await p.evaluate(([s, h]) => F.only(s, h), [L.show, L.hide || ""]); const png = path.join(dir, `${L.id}-${i}.png`);
        await p.screenshot({ path: png, clip, omitBackground: true }); }
      await p.evaluate(() => F.only(""));
    }
    // into strips (frames stacked, as many as fit under webp's 16383px), webp with alpha kept: a few files a layer, a tenth of the weight
    const per = Math.max(1, Math.floor(16000 / Math.round(clip.height * 2)));
    execFileSync("python3", ["-c", `import sys,os\nfrom PIL import Image\nd,n,per=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])\nfor L in sys.argv[4:]:\n  fr=[os.path.join(d,f'{L}-{i}.png') for i in range(n)]\n  for k in range(0,n,per):\n    ims=[Image.open(f) for f in fr[k:k+per]]; w,h=ims[0].size; s=Image.new('RGBA',(w,h*len(ims)))\n    for j,im in enumerate(ims): s.paste(im,(0,j*h))\n    s.save(os.path.join(d,f'{L}-s{k//per}.webp'),'WEBP',quality=84,method=4)\n  [os.remove(f) for f in fr]`, dir, String(n), String(per), ...f.layers.map((L) => L.id)]);
    meta[f.id] = { w: Math.round(clip.width), h: Math.round(clip.height), fps: FPS, frames: n, per, layers: f.layers.map((L) => ({ id: L.id, name: L.name })) };
    console.log("film", f.id, n, "frames ×", f.layers.length, "layers", meta[f.id].w + "×" + meta[f.id].h); await p.close();
  }
  fs.writeFileSync(path.join(OUT, "films.json"), JSON.stringify(meta, null, 1)); await b.close();
})();
