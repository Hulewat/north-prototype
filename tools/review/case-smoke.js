// "North, taken apart" opens and closes everywhere without an error: every section loads, every part opens from its section and
// Back closes it (--all: every part; default the first of each), every move and foundation loads. Any page error or console error
// fails it, with the page it happened on. About 2 minutes (--all about 6).
//   node tools/review/case-smoke.js [url]   (url: a served copy of design-system/case; tools/review/serve-case.sh serves one)
const { chromium } = require("playwright");
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/", ALL = process.argv.includes("--all");
(async () => {
  const b = await chromium.launch(), q = await b.newPage({ viewport: { width: 1288, height: 800 } }), errs = [], bad = []; let at = "";
  q.on("pageerror", (e) => errs.push(`${at}: ${e.message.slice(0, 160)}`));
  q.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errs.push(`${at}: ${m.text().slice(0, 160)}`));
  await q.goto(URL + "#overview"); await q.waitForTimeout(3000);
  const ids = await q.evaluate(() => [...document.querySelectorAll(".ri[data-id]")].map((e) => e.dataset.id).filter((x) => /^(s|move|f)-/.test(x)));
  for (const id of ids) {
    at = id; await q.evaluate((h) => (location.hash = h), id); await q.waitForTimeout(2500);
    if (!id.startsWith("s-")) continue;
    const boxes = await q.evaluate(() => [...document.querySelectorAll(".sx-doc .sk")].map((c) => c.dataset.id));
    if (!boxes.length) bad.push(`${id}: no parts`);
    for (const bid of ALL ? boxes : boxes.slice(0, 1)) {
      at = `${id} › ${bid}`;
      await q.evaluate((bid) => { const c = document.querySelector(`.sk[data-id="${bid}"]`); c.scrollIntoView({ block: "center" }); c.click(); }, bid); await q.waitForTimeout(2200);
      if (!(await q.evaluate(() => !!document.querySelector(".sk.is-open")))) bad.push(`${at}: did not open`);
      await q.evaluate(() => document.getElementById("back").click()); await q.waitForTimeout(1300);
      if (await q.evaluate(() => !!document.querySelector(".sk.is-open"))) bad.push(`${at}: Back did not close it`);
    }
  }
  await b.close();
  console.log(`${ids.length} pages · ${bad.length + errs.length ? bad.length + errs.length + " problems" : "clean"}`); [...bad, ...errs].forEach((x) => console.log("  " + x));
  process.exit(bad.length + errs.length ? 1 : 0);
})();
