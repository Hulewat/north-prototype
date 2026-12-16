// Every page of "North, taken apart" puts its Back, its name and its description on one left edge, at every window size.
// Seth, Dec 14: "a simple placement of titles and description text can't match up" — an open part's name sat 264px right of
// the Back above it on a wide window, while a move's sat on the gutter. Nothing compared one kind of page with another; this does.
//
//   node tools/review/case-align.js [url] [--w 1024,2560] [--all]     (about 3 minutes; --all: every part at six widths, three at a time, about 20)
//
// It opens every section, move and foundation, every card on the Overview, and the first part of each section (--all: every
// part; they share one header), from its section and by its own address, and measures the Back's chevron, the page's name (the
// topmost h1), the line under it, and an open part's first caption (on the same edge, never under the header).
// One window at a time: four at once ran the machine out of memory.
// It fails when, at one width, any of them stands off the edge the rest share (more than 1px), and says which page and by how much.
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/";
const ALLW = "1024,1280,1440,1680,1920,2560", WIDTHS = arg("--w", process.argv.includes("--all") ? ALLW : "1024,2560").split(",").map(Number), QUICK = !process.argv.includes("--all");

const measure = () => {
  const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && +cs.opacity > 0.05 && !e.closest("[hidden]"); };
  // the name you see is the one on top (an open part's covers its section's); headers let clicks through, so for this look every element takes them
  const pe = document.createElement("style"); pe.textContent = "*{pointer-events:auto!important}"; document.head.append(pe);
  const onTop = (e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + Math.min(6, r.width / 2), r.top + Math.min(6, r.height / 2)); return !!t && (t === e || e.contains(t)); };
  const h1 = [...document.querySelectorAll("h1")].find((e) => vis(e) && onTop(e) && e.getBoundingClientRect().top < 420);
  const p = h1 && [...h1.parentElement.querySelectorAll("p")].find((e) => vis(e) && e.getBoundingClientRect().top > h1.getBoundingClientRect().top);
  const bk = document.getElementById("back"), bks = bk && vis(bk) && (bk.querySelector("path") || bk); // the chevron's ink, not its 14px box
  const x = (e) => (e ? Math.round(e.getBoundingClientRect().left * 10) / 10 : null);
  const why = h1 ? null : [...document.querySelectorAll("h1")].filter(vis).map((e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + 6, r.top + 6); return `"${e.textContent.trim().slice(0, 20)}" at ${Math.round(r.left)},${Math.round(r.top)} under ${t ? t.tagName + "." + String(t.className).split(" ")[0] : "nothing"}`; }).join("; ");
  // an open part: its first caption sits on the same edge as the name above it, and below the header, never under it
  let cx = null, cy = null, hb = null; const ob = document.querySelector(".sk.is-open"), fr = ob && ob.querySelector("iframe"), hd = ob && ob.querySelector(".sk-h");
  if (fr && fr.contentDocument) { const R = fr.getBoundingClientRect(), k = R.width / (fr.offsetWidth || 1), cap = [...fr.contentDocument.querySelectorAll(".ds-cap, figcaption")].find((e) => e.getBoundingClientRect().width > 0 && !e.closest(".x-dup"));
    if (cap) { const r = cap.getBoundingClientRect(); cx = Math.round((R.left + r.left * k) * 10) / 10; cy = Math.round(R.top + r.top * k); } if (hd) hb = Math.round(hd.getBoundingClientRect().bottom); }
  pe.remove();
  return { cx, cy, hb, h1: x(h1), p: x(p), back: x(bks), name: h1 ? h1.textContent.trim().slice(0, 40) : null, why };
};

async function width(b, W) {
  const q = await b.newPage({ viewport: { width: W, height: 900 } }), rows = [], firsts = [];
  const at = async (page) => { let m; for (let i = 0; i < 12; i++) { await q.waitForTimeout(i ? 400 : 150); m = await q.evaluate(measure); if (m.h1 != null) break; }
    // a card that opens on what you clicked (Crew, at Sales) lands scrolled past its name: take it to its top and measure that
    if (m.h1 == null && await q.evaluate(() => { let did = false; document.querySelectorAll("h1").forEach((h) => { for (let p = h.parentElement; p; p = p.parentElement) if (p.scrollTop > 0) { p.scrollTop = 0; did = true; } }); return did; })) { await q.waitForTimeout(300); m = await q.evaluate(measure); }
    rows.push({ page, ...m }); }; // a page still loading (the chat's parts) gets a few seconds
  const go = async (hash, ms = 2200) => { await q.evaluate((h) => (location.hash = h), hash); await q.waitForTimeout(ms); };
  await q.goto(URL + "#overview"); await q.waitForTimeout(3500);
  const ids = await q.evaluate(() => [...document.querySelectorAll(".ri[data-id]")].map((e) => e.dataset.id).filter((x) => /^(s|move|f)-/.test(x)));
  for (const id of ids) {
    await go(id); await at(id);
    if (!id.startsWith("s-")) continue;
    const boxes = await q.evaluate(() => [...document.querySelectorAll(".sx-doc .sk")].map((c) => c.dataset.id));
    if (boxes[0]) firsts.push(boxes[0]);
    for (const bid of QUICK ? boxes.slice(0, 1) : boxes) {
      await q.evaluate((bid) => { const c = document.querySelector(`.sk[data-id="${bid}"]`); c.scrollIntoView({ block: "center" }); c.click(); }, bid);
      await q.waitForTimeout(1900); await at(`${id} › ${bid}`);
      await q.evaluate(() => document.getElementById("back") && document.getElementById("back").click()); await q.waitForTimeout(1100);
    }
  }
  // a part opened by its own address (a refresh, a shared link) lands as it does from its section
  for (const bid of firsts) { await q.goto(URL + "#" + bid); await q.waitForTimeout(3500); await at(`link › ${bid}`); }
  // the Overview's cards: each opens its page with Back to the Overview
  await go("overview", 2500);
  const n = await q.evaluate(() => [...document.querySelectorAll("[data-go]")].filter((e) => e.getBoundingClientRect().width > 0).length);
  for (let i = 0; i < (QUICK ? Math.min(n, 3) : n); i++) {
    const g = await q.evaluate((i) => { const t = [...document.querySelectorAll("[data-go]")].filter((e) => e.getBoundingClientRect().width > 0)[i]; if (!t) return null; t.scrollIntoView({ block: "center" }); t.click(); return t.dataset.go; }, i);
    if (!g) continue; await q.waitForTimeout(2300); await at(`overview › ${g}`);
    await q.evaluate(() => document.getElementById("back") && document.getElementById("back").click()); await q.waitForTimeout(1500);
  }
  await q.close(); return rows;
}

(async () => {
  // widths three at a time: the walk is mostly waiting for pages to settle, so --all's six widths took over 40 minutes one by one
  // (Dec 16) and fit in about a third of that side by side. Each width is its own page; nothing here measures time
  const b = await chromium.launch(), all = []; let k = 0;
  await Promise.all([...Array(Math.min(3, WIDTHS.length))].map(async () => { while (k < WIDTHS.length) { const W = WIDTHS[k++]; all.push([W, await width(b, W)]); } }));
  all.sort((x, y) => x[0] - y[0]); await b.close();
  let bad = 0;
  for (const [W, rows] of all) {
    const xs = rows.map((r) => r.h1).filter((v) => v != null), count = {}; xs.forEach((v) => (count[v] = (count[v] || 0) + 1));
    const edge = +Object.keys(count).sort((a, c) => count[c] - count[a])[0]; // the edge most pages share
    const off = [];
    for (const r of rows) {
      if (r.h1 == null) { off.push(`${r.page}: no name on top (${r.why || "none drawn"})`); continue; }
      if (Math.abs(r.h1 - edge) > 1) off.push(`${r.page}: name "${r.name}" at ${r.h1}, the rest at ${edge} (${r.h1 > edge ? "+" : ""}${Math.round(r.h1 - edge)}px)`);
      if (r.p != null && Math.abs(r.p - r.h1) > 1) off.push(`${r.page}: description at ${r.p}, its name at ${r.h1}`);
      if (r.back != null && Math.abs(r.back - r.h1) > 1) off.push(`${r.page}: Back at ${r.back}, the name under it at ${r.h1} (${Math.round(r.h1 - r.back)}px)`);
      if (r.cx != null && Math.abs(r.cx - r.h1) > 1.5) off.push(`${r.page}: the part starts at ${r.cx}, its name at ${r.h1} (${Math.round(r.cx - r.h1)}px)`);
      if (r.cy != null && r.hb != null && r.cy < r.hb - 1) off.push(`${r.page}: the part's first caption is ${r.hb - r.cy}px under its header`);
    }
    console.log(`${W}px · ${rows.length} pages · shared edge ${edge}px · ${off.length ? off.length + " off" : "all on it"}`); off.forEach((o) => console.log("  " + o)); bad += off.length;
  }
  process.exit(bad ? 1 : 0);
})();
