// Focus never draws a stroke (Seth, Dec 16: "when active the chat box has a stroke. this should never ever happen. i really hate
// this rule"). Puts the cursor in every field you can type into (the design system's chat, the product's Ask North and its phone
// bar) and fails when the field, or the box around it, changes its edge, outline or ring once it's in: a stroke that appears,
// darkens or changes colour. Focus is shown another way (a field's tint deepens, the caret), never a line.
//   node tools/review/focus.js        (about 30s; serve the design system first: bash tools/review/serve-case.sh)
const { chromium, devices } = require("playwright");
const path = require("path");
const CASE = "http://127.0.0.1:8792/", NORTH = "file://" + path.resolve(__dirname, "../../index.html");
// in the page: every field on screen, with the four boxes around it, and what each draws at its edge
const READ = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 4 && r.height > 4 && c.visibility !== "hidden" && +c.opacity > 0.05; };
  const fields = [...document.querySelectorAll('input:not([type]), input[type=text], input[type=search], input[type=email], textarea, [contenteditable="true"], [contenteditable="plaintext-only"]')].filter((e) => vis(e) && !e.closest("[aria-hidden=true]"));
  const edge = (e) => { const c = getComputedStyle(e); return ["outline-style", "outline-width", "outline-color", "border-top-color", "border-top-width", "border-bottom-color", "border-left-color", "box-shadow"].map((k) => `${k}:${c.getPropertyValue(k)}`).join(";"); };
  window.__f = fields;
  return fields.map((f) => { const L = []; for (let e = f, i = 0; e && i < 5; e = e.parentElement, i++) L.push(edge(e)); return L; });
};
async function check(q, where, bad) {
  const before = await q.evaluate(READ);
  for (let i = 0; i < before.length; i++) {
    await q.evaluate((i) => window.__f[i].focus(), i); await q.waitForTimeout(450); // past any edge's transition
    const after = await q.evaluate((i) => { const f = window.__f[i], L = []; for (let e = f, k = 0; e && k < 5; e = e.parentElement, k++) { const c = getComputedStyle(e); L.push(["outline-style", "outline-width", "outline-color", "border-top-color", "border-top-width", "border-bottom-color", "border-left-color", "box-shadow"].map((p) => `${p}:${c.getPropertyValue(p)}`).join(";")); } return L; }, i);
    const label = await q.evaluate((i) => { const e = window.__f[i]; return `${e.tagName.toLowerCase()}${e.placeholder ? ` "${e.placeholder}"` : ""}`; }, i);
    after.forEach((a, k) => { if (a !== before[i][k]) { const was = before[i][k].split(";"), now = a.split(";"); const d = now.filter((x, j) => x !== was[j]).map((x) => { const j = now.indexOf(x); return `${x.split(":")[0]} ${was[j].split(":").slice(1).join(":")} → ${x.split(":").slice(1).join(":")}`; });
      // an outline of style none draws nothing, whatever its width or colour
      if (d.every((x) => /^outline-(width|color)/.test(x)) && /outline-style:none/.test(a)) return;
      bad.push(`${where}: ${label}${k ? ` (its box, ${k} up)` : ""}: ${d.join(", ")}`); } });
    await q.evaluate((i) => window.__f[i].blur(), i); await q.waitForTimeout(200);
  }
  return before.length;
}
(async () => {
  const b = await chromium.launch(), bad = [], seen = []; const errs = [];
  // the design system: its Find, then its chat (K, as Seth opens it)
  { const q = await b.newPage({ viewport: { width: 1440, height: 900 } }); q.on("pageerror", (e) => errs.push(e.message));
    // Claude stood in by a recorder, as case-ask does: the chat opens and answers without the network
    await q.addInitScript(() => { const sample = async (input, o) => { o && o.onText && o.onText({ text: "(recorded)", delta: "(recorded)" }); return { text: "(recorded)", truncated: false }; };
      sample.limits = async () => ({}); sample.json = async () => null; window.claude = { use: async (n) => (n === "sample" ? sample : null) }; });
    await q.goto(CASE + "#overview"); await q.waitForTimeout(3500); seen.push(["design system", await check(q, "design system", bad)]);
    // K, a question and Enter: the chat docks beside the page (Seth's screenshot), and its bar is what's checked
    await q.mouse.move(700, 400); await q.keyboard.press("k"); await q.waitForTimeout(500); await q.keyboard.type("What font does North use?", { delay: 1 }); await q.keyboard.press("Enter");
    await q.waitForTimeout(1800); await q.evaluate(() => document.activeElement && document.activeElement.blur()); await q.waitForTimeout(400);
    seen.push(["design system chat", await check(q, "design system chat", bad)]); await q.close(); }
  // the product on a desktop: Ask North's start screen and its bar
  { const q = await b.newPage({ viewport: { width: 1440, height: 900 } }); q.on("pageerror", (e) => errs.push(e.message));
    await q.goto(NORTH); await q.waitForTimeout(4000); seen.push(["desktop Ask North", await check(q, "desktop Ask North", bad)]); await q.close(); }
  // the product on a phone: the North button opened into its bar
  { const c = await b.newContext({ ...devices["iPhone 15"], deviceScaleFactor: 1 }), q = await c.newPage(); q.on("pageerror", (e) => errs.push(e.message));
    await q.goto(NORTH + "#dashboard"); await q.waitForTimeout(3000); await q.click(".mhm-orb-s"); await q.waitForTimeout(700); await q.evaluate(() => document.activeElement && document.activeElement.blur());
    seen.push(["phone bar", await check(q, "phone bar", bad)]); await c.close(); }
  console.log(seen.map(([w, n]) => `${w}: ${n} field${n === 1 ? "" : "s"}`).join(" · "));
  bad.forEach((x) => console.log(`  - focus draws a stroke · ${x}`)); errs.forEach((m) => console.log(`  page error: ${m}`));
  console.log(bad.length ? `${bad.length} finding(s)` : "Clean: no field draws a stroke when you're in it");
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
