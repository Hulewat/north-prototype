// "North, taken apart" shows one scrollbar at a time, as the product does: the page draws the hairline, and the panels beside it
// (the rail, the side panel, the rules list) scroll without drawing one. Seth, Dec 16: "this weird bug with two scrolls i've never
// seen this before in any of the other builds" (For agents, the tokens file beside the Type page: two grey bars side by side).
// Every other check runs Chromium with its scrollbars hidden (--hide-scrollbars), so no screenshot ever showed a bar; this one
// draws them, as a Mac set to show scroll bars always does.
//
//   node tools/review/case-scroll.js [url] [--w 1024,2560] [--all]     (about 1 minute; --all opens every page, about 7: ~70s a width at six)
//
// It opens each foundation, the Overview, a section and a move (--all: every section, move and foundation) for people and for
// agents, and fails when two scrollbars are drawn side by side. A window that scrolls while the page inside it scrolls too
// fails at every width: the side panel stays on the right down to 1024 (Seth, Dec 16), so nothing drops under the page.
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/";
const ALL = process.argv.includes("--all"), WIDTHS = arg("--w", ALL ? "1024,1280,1440,1680,1920,2560" : "1024,2560").split(",").map(Number);

const bars = () => {
  const name = (e) => e.id ? "#" + e.id : e.tagName.toLowerCase() + (e.classList.length ? "." + [...e.classList].slice(0, 2).join(".") : "");
  const out = [];
  for (const e of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(e); if (!/(auto|scroll)/.test(cs.overflowY) || e.scrollHeight <= e.clientHeight + 1) continue;
    const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2 || cs.visibility === "hidden" || e.closest("[hidden]")) continue;
    const drawn = e.offsetWidth - e.clientWidth - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth);
    if (drawn > 0 && r.bottom > 0 && r.top < innerHeight) out.push({ el: name(e), x: Math.round(r.right), w: drawn });
  }
  const se = document.scrollingElement, win = se.scrollHeight > innerHeight + 1;
  return { els: out, win };
};

async function width(b, W) {
  const q = await b.newPage({ viewport: { width: W, height: 900 } }), found = [];
  await q.goto(URL + "#overview"); await q.waitForTimeout(3500);
  let ids = await q.evaluate(() => [...document.querySelectorAll(".ri[data-id]")].map((e) => e.dataset.id).filter((x) => /^(s|move|f)-/.test(x)));
  if (!ALL) ids = [...ids.filter((x) => x.startsWith("f-")), ids.find((x) => x.startsWith("s-")), ids.find((x) => x.startsWith("move-"))].filter(Boolean);
  ids.unshift("overview");
  for (const aud of ["audP", "audA"]) {
    await q.click("#" + aud); await q.waitForTimeout(500);
    for (const id of ids) {
      await q.evaluate((h) => (location.hash = h), id); await q.waitForTimeout(1600);
      const m = await q.evaluate(bars), who = aud === "audA" ? "agents" : "people";
      if (m.els.length > 1) found.push({ bad: true, t: `${who} · ${id}: ${m.els.length} bars side by side (${m.els.map((x) => `${x.el} at x${x.x}`).join(", ")})` });
      else if (m.win && m.els.length) found.push({ bad: true, t: `${who} · ${id}: the window scrolls and ${m.els[0].el} scrolls inside it` }); // at every width now: the side panel stays on the right down to 1024 (Seth, Dec 16)
    }
  }
  await q.close(); return found;
}

(async () => {
  const b = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] }); let bad = 0;
  for (const W of WIDTHS) { const f = await width(b, W), n = f.filter((x) => x.bad).length; bad += n;
    console.log(`${W}px · ${n ? n + " with two bars" : "one bar at a time"}${f.length - n ? ` · ${f.length - n} known` : ""}`); f.forEach((x) => console.log("  " + (x.bad ? "" : "· ") + x.t)); }
  await b.close(); process.exit(bad ? 1 : 0);
})();
