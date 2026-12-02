// Reference pack: a full-page screenshot and the computed style of every visible element, for each page of the frozen prototype.
// Run from the repo root: npm i -D playwright && npx playwright install chromium && node tools/reference.mjs (writes docs/reference/)
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const FILE = "file://" + resolve("index.html");
// [name, address, what to click first]. Every page, plus the states people open most. The phone has four addressed pages;
// the rest of it is reached from the menu
const go = (sel) => async (p) => { await p.locator(sel + " >> visible=true").last().click({ force: true }); await p.waitForTimeout(1500); };
const tab = (name) => async (p) => { await p.getByRole("tab", { name, exact: true }).filter({ visible: true }).first().click({ force: true }); await p.waitForTimeout(1500); };
const SHOTS = {
  desktop: [1440, 900, [
    ["ask-north", ""], ["dashboard", "#dashboard"], ["your-day", "#your-day"], ["work", "#work"], ["company-health", "#company-health"], ["arr-movement", "#arr-movement"], ["agents", "#agents"],
    ["your-day-list", "#your-day", tab("List")],
    ["your-day-meeting-open", "#your-day", go(".mg-ev.has-task")],
    ["agents-org-chart", "#agents", tab("Org chart")],
    ["arr-movement-filter-open", "#arr-movement", go(".am-dd-b.fpick")],
    ["company-health-date-open", "#company-health", go(".dr .am-dd-b")],
  ]],
  phone: [390, 844, [
    ["ask-north", ""], ["dashboard", "#dashboard"], ["your-day", "#your-day"], ["work", "#work"],
    ["menu-open", "", go(".nmc-menu")],
    ["your-day-meeting-open", "#your-day", async (p) => { await p.getByText("Marketing weekly").first().click(); await p.waitForTimeout(1500); }],
  ]],
};
mkdirSync("docs/reference", { recursive: true });
const b = await chromium.launch();
for (const [size, [w, h, list]] of Object.entries(SHOTS)) for (const [shot, hash, act] of list) {
  const name = `${size}-${shot}`, p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(FILE + hash); await p.waitForTimeout(4000); // let every entrance animation finish
  if (act) await act(p);
  await p.screenshot({ path: `docs/reference/${name}.png`, fullPage: !act });
  const els = await p.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && +cs.opacity > 0 && !e.closest("[class*='dialkit']") &&
      ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || /^(BUTTON|INPUT|TEXTAREA|SELECT|svg|IMG)$/.test(e.tagName));
  }).map((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    return { tag: e.tagName.toLowerCase(), cls: String(e.className?.baseVal ?? e.className).slice(0, 60), text: (e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 60),
      x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height),
      font: `${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}`, color: cs.color, bg: cs.backgroundColor, border: cs.border, radius: cs.borderRadius, padding: cs.padding }; }));
  writeFileSync(`docs/reference/${name}.json`, JSON.stringify(els, null, 1)); console.log(name, els.length, "elements"); await p.close();
}
await b.close();
