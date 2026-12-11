// Captures the case study's layers from the live prototype, one picture per layer, so "taken apart" always shows the real
// product. Run by refresh.sh after the build, or alone: node tools/ds/capture-case.js [prototype url]. Writes design-system/case/img
// and img/charts.json (each chart's box and the geometry its draw needs). The trick: hide everything, then show one layer.
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../design-system/case/img"), URL = process.argv[2] || "file://" + path.join(__dirname, "../../index.html");
const S = 2; // captured at 2x; the page draws them at world size
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: S });
  const css = (s) => p.evaluate((s) => { let st = document.getElementById("cap"); if (!st) { st = document.createElement("style"); st.id = "cap"; document.head.append(st); } st.textContent = s; }, s);
  const ONLY = (sel) => `html,body{background:transparent!important} html.cap *{visibility:hidden!important} ${sel}{visibility:visible!important} html.cap clipPath, html.cap clipPath *{visibility:visible!important}`; // a clip path's own shape must stay, or what it clips vanishes
  const shot = async (file, clip, transparent = true) => { await p.screenshot({ path: path.join(OUT, file), clip, omitBackground: transparent }); };
  const fresh = async () => { await p.goto(URL + "?r=" + Date.now() + "#dashboard"); await p.waitForTimeout(5500); await p.mouse.move(5, 895); await p.waitForTimeout(300); };
  const meta = {};

  // ---------- the Dashboard, layer by layer: the page, the revenue card, its bars, its plan line and projections, the tiles
  await fresh();
  const G = await p.evaluate(() => { const R = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; };
    const h = document.querySelector(".k-hero"); h.querySelectorAll("svg g[filter] path").forEach((e) => e.classList.add("c-bar"));
    h.querySelectorAll("svg path, svg line, svg text").forEach((e) => { const s = e.getAttribute("stroke"), d = e.getAttribute("stroke-dasharray"), t = e.textContent || "";
      if ((s === "#ff725c" && d) || (e.tagName === "text" && t.startsWith("Plan $"))) e.classList.add("c-plan"); if (e.getAttribute("fill") === "#fefbf9" && s === "#093555") e.classList.add("c-proj"); });
    const tiles = [...document.querySelectorAll(".top.is-lead:not(.is-goals) .mtile")].map(R), g = document.querySelector(".top.is-lead:not(.is-goals)");
    return { hero: R(h), row: { x: tiles[0].x, y: tiles[0].y, width: tiles[3].x + tiles[3].width - tiles[0].x, height: tiles[0].height }, grid: R(g) }; });
  await p.screenshot({ path: path.join(OUT, "full.jpg"), type: "jpeg", quality: 86 });
  await css(".top.is-lead{visibility:hidden!important}"); await p.screenshot({ path: path.join(OUT, "frame.jpg"), type: "jpeg", quality: 86, clip: { x: 0, y: 0, width: 1440, height: 800 } });
  await p.evaluate(() => document.documentElement.classList.add("cap"));
  await css(ONLY("html.cap .k-hero, html.cap .k-hero *") + " html.cap .k-hero .c-bar, html.cap .k-hero .c-plan, html.cap .k-hero .c-proj{visibility:hidden!important}"); await shot("card.png", G.hero);
  for (const [k, f] of [["c-bar", "bars"], ["c-plan", "plan"], ["c-proj", "proj"]]) { await css(ONLY(`html.cap .${k}`)); await shot(f + ".png", G.hero); }
  await css(ONLY("html.cap .top.is-lead:not(.is-goals) .mtile, html.cap .top.is-lead:not(.is-goals) .mtile *")); await shot("tiles.png", G.row);
  // the metric tile's neighbours: the grid with Felix taken out
  await css(ONLY('html.cap .k-hero, html.cap .k-hero *, html.cap .top.is-lead:not(.is-goals) .mtile:not([data-id="felix"]), html.cap .top.is-lead:not(.is-goals) .mtile:not([data-id="felix"]) *'));
  await p.screenshot({ path: path.join(OUT, "../neighbours.png"), clip: G.grid, omitBackground: true });
  await p.evaluate(() => document.documentElement.classList.remove("cap")); await css("");

  // ---------- the charts, each in its open tile; the chart alone is the part, so the box is the chart and its key
  const CHARTS = [
    { id: "bars", tile: "felix", lens: null },
    { id: "line", tile: "nrr", lens: null },
    { id: "pace", tile: "felix", lens: "Pace" },
    { id: "segments", tile: "nrr", lens: "By segment" },
  ];
  for (const c of CHARTS) {
    await fresh();
    { const bb = await p.locator(`.mtile[data-id="${c.tile}"]`).boundingBox(); await p.mouse.click(bb.x + 30, bb.y + 20); } await p.waitForTimeout(1300);
    if (c.lens) { await p.evaluate((l) => [...document.querySelectorAll(".mtile.is-open .mt-seg button, .mtile.is-open .mt-seg [role=tab], .mtile.is-open .mt-seg span")].find((e) => e.textContent.trim() === l)?.click(), c.lens); await p.waitForTimeout(1300); }
    await p.mouse.move(5, 895); await p.waitForTimeout(400);
    const m = await p.evaluate(() => {
      const lens = document.querySelector(".mtile.is-open .mo-lens"), r0 = lens.getBoundingClientRect(), R = (e) => { const r = e.getBoundingClientRect(); return { x: r.x - r0.x, y: r.y - r0.y, w: r.width, h: r.height }; };
      const T = "#ff725c", all = [...lens.querySelectorAll("*")];
      const tag = (e, k) => e.classList.add("c-" + k);
      // marks: the bars and the swept line with its stripes and dots; the target: its dotted line, and its dot and label; pace: its straight line
      lens.querySelectorAll("svg g[filter] *, svg g[clip-path] *, .mo-seg-bar i").forEach((e) => tag(e, "marks"));
      lens.querySelectorAll("svg rect").forEach((e) => { if (e.getAttribute("fill") === "#fefbf9") tag(e, "marks"); }); // the paper hairlines that cross a bar belong to the bar
      lens.querySelectorAll("svg circle").forEach((e) => { const f = e.getAttribute("fill"); if (f && f !== "transparent" && f !== T) tag(e, "marks"); });
      lens.querySelectorAll("svg line").forEach((e) => { if (e.getAttribute("stroke") !== T) return; tag(e, e.getAttribute("stroke-dasharray") ? "tline" : "pace"); });
      lens.querySelectorAll("svg circle, svg text").forEach((e) => { if (e.getAttribute("fill") === T) tag(e, "tdot"); });
      lens.querySelectorAll(".mo-seg-bar s").forEach((e) => tag(e, "tdot"));
      const bars = [...lens.querySelectorAll("svg g[filter] path, svg g[filter] rect")].filter((e) => e.getAttribute("fill") !== "#fefbf9").map(R);
      const segs = [...lens.querySelectorAll(".mo-seg-bar")].map((e) => ({ track: R(e), fill: R(e.querySelector("i")) }));
      const dots = [...lens.querySelectorAll("svg circle.c-marks")].map(R);
      const tl = lens.querySelector(".c-tline"), pl = lens.querySelector(".c-pace");
      let cb = 0; all.forEach((e) => { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden") cb = Math.max(cb, r.bottom - r0.y); }); // where the chart's content actually ends
      return { box: { w: r0.width, h: r0.height }, content: { h: Math.ceil(cb) }, at: { x: r0.x, y: r0.y }, bars, segs, dots, tline: tl && R(tl), pace: pl && R(pl), svg: lens.querySelector("svg") && R(lens.querySelector("svg")) };
    });
    const clip = { x: m.at.x, y: m.at.y, width: m.box.w, height: m.box.h };
    await p.evaluate(() => document.documentElement.classList.add("cap"));
    await css(ONLY(".mtile.is-open .mo-lens, .mtile.is-open .mo-lens *") + " html.cap .mtile.is-open .mo-lens .c-marks, html.cap .mtile.is-open .mo-lens .c-tline, html.cap .mtile.is-open .mo-lens .c-tdot, html.cap .mtile.is-open .mo-lens .c-pace{visibility:hidden!important}"); await shot(`ch-${c.id}-frame.png`, clip);
    for (const k of ["marks", "tline", "tdot", "pace"]) { await css(ONLY(`html.cap .c-${k}`)); await shot(`ch-${c.id}-${k}.png`, clip); }
    await p.evaluate(() => document.documentElement.classList.remove("cap")); await css("");
    meta[c.id] = { tile: c.tile, lens: c.lens, ...m };
  }
  fs.writeFileSync(path.join(OUT, "charts.json"), JSON.stringify(meta, null, 1));
  console.log("captured", Object.keys(meta).join(", "));
  await b.close();
})();
