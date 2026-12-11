// The rules' pictures, captured from the live prototype: "This" is the real product where the rule lives, with the part it is about
// marked; "Not this" is the same place with the rule broken in the page itself (a style or a line injected before the capture), so
// the two differ only by the rule. Run by refresh.sh after the build, or alone: node tools/ds/capture-rules.js [prototype url] [key…]
// Writes design-system/case/img/rules/<key>.png (and <key>-no.png) and img/rules/rules.json: { key: { w, h, marks, no } } where w and h
// are the picture's size in CSS px and each mark is { x, y, w, h, kind } in the same px (kind: box, band or line).
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../design-system/case/img/rules");
const URL = process.argv[2] && !process.argv[2].includes(":") ? null : process.argv[2] || "file://" + path.join(__dirname, "../../index.html");
const ONLY = process.argv.slice(URL === process.argv[2] ? 3 : 2);
const S = 2;
fs.mkdirSync(OUT, { recursive: true });

// ---------- in the page: find things by what they say, and measure them
const KIT = () => {
  const R = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
  const leaf = (t, root = document) => [...root.querySelectorAll("body *")].filter((e) => e.offsetParent !== null || e.tagName === "text" || getComputedStyle(e).position === "fixed").filter((e) => { const s = (e.textContent || "").replace(/\s+/g, " ").trim(); return s === t || (s.startsWith(t) && s.length < t.length + 2); }).filter((e) => e.getBoundingClientRect().width > 0).pop();
  const row = (t, minW = 300) => { let e = leaf(t); while (e && e.parentElement && e.getBoundingClientRect().width < minW) e = e.parentElement; return e; };
  const U = (rs) => { rs = rs.filter(Boolean); const x = Math.min(...rs.map((r) => r.x)), y = Math.min(...rs.map((r) => r.y)); return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y }; };
  const pad = (r, a, b = a) => ({ x: r.x - a, y: r.y - b, w: r.w + 2 * a, h: r.h + 2 * b });
  const pre = (t) => [...document.querySelectorAll("body *")].filter((e) => e.offsetParent !== null && (e.textContent || "").replace(/\s+/g, " ").trim().replace(/[’‘]/g, "'").startsWith(t.replace(/[’‘]/g, "'"))).sort((a, b) => a.textContent.length - b.textContent.length)[0];
  const style = (e, s) => { if (e) e.style.cssText += ";" + s; };
  window.K = { R, leaf, pre, row, U, pad, style, $: (s) => document.querySelector(s), $$: (s) => [...document.querySelectorAll(s)] };
};

// ---------- the rules. at: where (a hash, or a function that gets there); clip and marks: functions run in the page with K;
// no: a function run in the page that breaks the rule. A rule may instead compose two captures side by side (pair).
const tx = (t) => `K.R(K.leaf(${JSON.stringify(t)}))`;
const ask = (q) => async (p) => { const bb = await p.locator(".ask-slot .ask-field").first().boundingBox(); await p.mouse.click(bb.x + 60, bb.y + bb.height / 2); await p.waitForTimeout(300); await p.keyboard.type(q); await p.keyboard.press("Enter"); await p.waitForTimeout(2600); };
const felix = async (p) => { const bb = await p.locator('.mtile[data-id="felix"]').boundingBox(); await p.mouse.click(bb.x + 30, bb.y + 20); await p.waitForTimeout(1600); await p.mouse.move(5, 895); await p.waitForTimeout(300); };
const sideRows = `K.pad(K.U(["Sep → Oct", "Removed teams"].map((t) => K.R(K.row(t, 380)))), 14, 10)`;
const salesSend = async (p) => { await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Tell the team what changed"); b.scrollIntoView({ block: "center" }); b.click(); }); await p.waitForTimeout(1400); };
const sendCard = `(() => { let e = K.leaf("Not now"); while (e && !(e.getBoundingClientRect().height > 150)) e = e.parentElement; return K.pad(K.R(e), 16); })()`;
const phoneCard = `K.pad(K.R(K.$(".nmc-calls")), 14)`;
const workL = (t) => `(() => { const r = K.R(K.row(${JSON.stringify(t)}, 900)); return { x: r.x - 14, y: r.y - 10, w: 600, h: r.h + 20 }; })()`;
const tiles = `K.pad(K.U(K.$$(".top.is-lead:not(.is-goals) .mtile").map(K.R)), 20)`;

const RULES = [
  { k: "anchors:0", at: "dashboard", clip: `({ x: 0, y: 0, w: 1440, h: 900 })`, marks: `[{ ...K.R(K.$("main.main")), kind: "box" }, (() => { const r = K.R(K.$("header.topbar")); return { x: r.x, y: r.y + r.h - 1, w: r.w, h: 2, kind: "line" }; })()]` },
  { k: "anchors:1", at: "dashboard", clip: `({ x: 0, y: 0, w: 1440, h: 900 })`, marks: `(() => { const m = K.R(K.$("main.main")), c = K.R(K.$(".k-hero")); return [{ x: m.x, y: m.y, w: c.x - m.x, h: m.h, kind: "band" }, { x: c.x + c.w, y: m.y, w: m.x + m.w - c.x - c.w, h: m.h, kind: "band" }]; })()` },
  { k: "anchors:2", at: "your-day", clip: `({ x: 233, y: 14, w: 1194, h: 420 })`, marks: `(() => { const x = K.R(K.$("h1.day-line")).x; return [{ x: x - 1, y: 52, w: 2, h: 350, kind: "line" }]; })()`,
    no: `K.style(K.$(".nd-stg"), "transform:translateX(16px)"); K.style(K.$(".ask-slot"), "transform:translateX(-10px)");` },
  { k: "anchors:3", at: "dashboard", clip: `({ x: 0, y: 0, w: 1440, h: 900 })`, marks: `(() => { const m = K.R(K.$("main.main")); return [{ x: m.x, y: 0, w: m.w, h: m.y, kind: "band" }, { x: m.x, y: m.y + m.h, w: m.w, h: 900 - m.y - m.h, kind: "band" }]; })()`,
    no: `K.style(K.$("main.main"), "transform:translateY(-9px)")` },
  { k: "type:0", at: "dashboard", go: felix, clip: sideRows, marks: `[]`,
    no: `const a = K.row("Sep → Oct", 380), l = K.leaf("Added Felix"), v = K.leaf("+$380K"); K.style(K.leaf("Sep → Oct"), "font-size:18px;font-weight:700"); K.style(l, "font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#8a8f96"); K.style(v, "font-size:16px;font-weight:700;font-style:italic"); K.style(K.leaf("Removed teams"), "font-size:12px;color:#8a8f96")` },
  { k: "type:1", at: "your-day", clip: `({ x: 233, y: 14, w: 1194, h: 400 })`, marks: `[{ ...K.pad(K.R(K.$("h1.day-line")), 6, 4), kind: "box" }]` },
  { k: "type:2", at: "your-day", clip: `K.pad(K.R(K.$(".nd-stg")), 20, 14)`, marks: `K.$$(".nd-stg .nd-f").map((e) => ({ ...K.pad(K.R(e), 4), kind: "box" }))` },
  { k: "color-roles:0", at: "dept-sales", go: salesSend, clip: sendCard, marks: `[{ ...K.pad(K.R(K.leaf("Send").closest("button")), 4), kind: "box" }]` },
  { k: "color-roles:1", at: "dashboard", go: felix, clip: `K.pad(K.R(K.$(".mtile.is-open svg")), 16, 12)`, marks: `[{ ...K.pad(K.U([...document.querySelectorAll(".mtile.is-open svg line, .mtile.is-open svg circle, .mtile.is-open svg text")].filter((e) => (e.getAttribute("stroke") || e.getAttribute("fill")) === "#ff725c").map(K.R)), 6), kind: "box" }]` },
  { k: "color-roles:2", at: "dashboard", go: felix, clip: sideRows, marks: `[{ ...K.pad(K.R(K.leaf("−$60K")), 5, 4), kind: "box" }]` },
  { k: "color-roles:3", at: "dashboard", go: felix, clip: sideRows, marks: `["+$1.12M", "+$380K"].map((t) => ({ ...K.pad(K.R(K.leaf(t)), 5, 4), kind: "box" }))` },
  { k: "additions-to-the-house-style:0", at: "dashboard", clip: tiles, marks: `[]`,
    no: `const s = document.createElement("style"); s.textContent = ".top.is-lead .mtile .mt-clip{background:#fff!important;box-shadow:0 10px 26px rgba(9,53,85,.16),0 0 0 1px #fff!important}"; document.head.append(s);` },
  { k: "additions-to-the-house-style:1", at: "your-day", phone: true, clip: phoneCard, marks: `[{ ...K.pad(K.R(K.row("Make the call", 300)), 0), kind: "box" }]`,
    no: `const m = K.pre("Make the call"); K.style(m, "display:inline-block;background:#e9e1d6;border-radius:999px;padding:6px 16px;color:#5b5047")` },
  { k: "what-a-screen-shows:0", pair: ["desk-day", "phone-day"] , noPair: "phone-in-modal" },
  { k: "what-a-screen-shows:1", at: "your-day", phone: true, clip: phoneCard, marks: `[{ ...K.pad(K.R(K.leaf("Outbound is at 23% of pace since Sam moved to inbound")), 4), kind: "box" }]`,
    no: `const s = K.leaf("About +$680K by Dec 31 if he moves back"); s.innerHTML = "Sam · Sales · Outbound<br>23% of pace · 151 of 446 demos<br>Since Oct 2 · Inbound · Caleb"; K.style(K.leaf("Make the call"), "display:none")` },
  { k: "what-a-screen-shows:2", pair: ["desk-meet", "phone-meet"] },
  { k: "what-a-screen-shows:3", at: "work", clip: `(() => { const a = K.R(K.leaf("In Progress")), b = K.R(K.row("Drafting the board deck", 900)); return { x: a.x - 14, y: a.y - 12, w: 640, h: b.y + b.h - a.y + 22 }; })()`, marks: `[{ ...K.pad(K.R(K.leaf("In Progress")), 5, 4), kind: "box" }]`,
    no: `["Finishing Brightwater’s customer story", "Writing the Monday sync doc", "Drafting the board deck"].forEach((t) => { const e = K.leaf(t); if (e) e.insertAdjacentHTML("beforeend", '<span style="margin-left:8px;font-size:12px;color:#7f7f7f">· In progress</span>'); });` },
  { k: "what-a-screen-shows:4", at: "your-day", clip: `K.pad(K.R(K.$(".nd-stg")), 20, 14)`, marks: `[]`,
    no: `const r = K.$$(".nd-stg .nd-row"); K.style(r[0] && r[0].querySelector("b"), "font-size:17px;font-weight:700"); K.style(r[1] && r[1].querySelector("b"), "font-size:12px;color:#8a8f96;font-weight:400"); K.style(r[2] && r[2].querySelector("b"), "font-size:15px;color:#ff725c")` },
  { k: "what-a-screen-shows:5", at: "work", clip: workL("Finishing Brightwater’s customer story"), marks: `[{ ...K.pad(K.R(K.leaf("Finishing Brightwater’s customer story").closest(".wk-rn") || K.leaf("Finishing Brightwater’s customer story")), 5, 4), kind: "box" }]`,
    no: `K.style(K.leaf("Finishing Brightwater’s customer story"), "font-size:17px;font-weight:700"); K.style(K.leaf("Lisa needs your OK on the 0:40 quote"), "font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#ff725c;font-style:italic")` },
  { k: "what-a-screen-shows:6", at: "your-day", phone: true, clip: phoneCard, marks: `[{ ...K.pad(K.R(K.leaf("About +$680K by Dec 31 if he moves back")), 4), kind: "box" }]`,
    no: `K.leaf("About +$680K by Dec 31 if he moves back").textContent = "Sam · Sales · 1 item"` },
  { k: "what-a-screen-shows:7", at: "your-day", phone: true, clip: phoneCard, marks: `[{ ...K.pad(K.R(K.row("Make the call", 300)), 0), kind: "box" }]`,
    no: `const m = K.pre("Make the call"); m.insertAdjacentHTML("afterend", ["Share", "Pin", "Snooze"].map((t) => '<span style="margin-left:8px;padding:5px 10px;border:1px solid #093555;border-radius:6px;font-size:13px;color:#093555">' + t + "</span>").join(""));` },
  { k: "what-a-screen-shows:8", at: "dashboard", clip: `(() => { const r = ${tiles}; return { ...r, h: r.h + 64 }; })()`, marks: `[]`,
    no: `const row = K.$(".top.is-lead:not(.is-goals)"), t = K.$$(".top.is-lead:not(.is-goals) .mtile")[3], r = t.getBoundingClientRect(), g = row.getBoundingClientRect(); const d = document.createElement("div"); d.style.cssText = "position:absolute;left:" + (r.x - g.x + r.width - 150) + "px;top:" + (r.y - g.y + r.height + 10) + "px;width:150px;padding:8px 12px;border-radius:8px;background:#efe9e2;font:500 13px/18px inherit;color:#093555;z-index:9"; d.innerHTML = "Behind pace<br><span style='color:#9b1b5a'>$180K</span>"; row.append(d);` },
  { k: "say-the-verb-north-brings-the-rest:0", at: "your-day", go: ask("Book 30 minutes with Sam about this"), clip: `K.pad(K.U([K.R(K.leaf("Here it is. Change anything, then book it.")), K.R(K.leaf("Book it").closest("button"))]), 16, 12)`, marks: `[K.R(K.pre("Today · 12")), K.R(K.row("Sam", 600))].map((x) => ({ ...K.pad(x, 5, 3), kind: "box" }))` },
  { k: "say-the-verb-north-brings-the-rest:1", at: "your-day", go: ask("Book 30 minutes"), clip: `K.pad(K.U([K.R(K.pre("I couldn")), K.R(K.leaf("Book it").closest("button"))]), 16, 12)`, marks: `[{ ...K.pad(K.R(K.pre("Who should be there")), 5, 3), kind: "box" }]` },
  { k: "say-the-verb-north-brings-the-rest:2", at: "dept-sales", go: salesSend, clip: sendCard, marks: `[{ ...K.pad(K.R(K.leaf("Sam and Caleb")), 5, 3), kind: "box" }]` },
  { k: "say-the-verb-north-brings-the-rest:3", at: "your-day", go: async (p) => { await ask("Remind me to check Felix on Friday")(p); await p.waitForTimeout(1200); }, clip: `K.pad(K.U([K.R(K.pre("Remind me to check Felix on Friday")), K.R(K.pre("Added to your tasks"))]), 16, 12)`, marks: `[{ ...K.pad(K.R(K.pre("Added to your tasks")), 5, 3), kind: "box" }]` },
  { k: "say-the-verb-north-brings-the-rest:4", at: "your-day", go: async (p) => { await ask("Book 30 minutes with Sam about this")(p); await p.locator(".mtc-go").click(); await p.waitForTimeout(450); }, clip: `K.pad(K.U([K.R(K.leaf("Here it is. Change anything, then book it.")), K.R(K.$(".mtc-go"))]), 16, 16)`, marks: `[{ ...K.R(K.$(".mtc-go")), kind: "box" }]` },
  { k: "desktop-is-not-the-phone-the-other-way-round-too:0", single: "desk-doc", noPair: "phone-in-modal" },
  { k: "desktop-is-not-the-phone-the-other-way-round-too:1", single: "desk-doc" },
  { k: "buttons:0", at: "dept-sales", go: salesSend, clip: sendCard, marks: `[{ ...K.pad(K.R(K.leaf("Not now").closest("button")), 4), kind: "box" }]`,
    no: `K.style(K.leaf("Not now").closest("button"), "background:#e6dccf!important;border-color:transparent!important;box-shadow:none!important")` },
  { k: "buttons:1", at: "work", clip: workL("Finishing Brightwater’s customer story"), marks: `[{ ...K.pad(K.R(K.$(".wk-pic")), 4), kind: "box" }]`,
    no: `const r = K.leaf("Lisa needs your OK on the 0:40 quote"); r.insertAdjacentHTML("afterend", '<span style="display:inline-block;margin-left:10px;padding:2px 10px;border:1px solid #093555;border-radius:6px;font-size:12px;color:#093555">▶ Play</span>');` },
  { k: "every-chart-is-live-decks-included", at: "dashboard", go: async (p) => { await felix(p); const bb = await p.locator(".mtile.is-open svg").first().boundingBox(); await p.mouse.move(bb.x + bb.width * 0.79, bb.y + bb.height * 0.55); await p.waitForTimeout(700); }, clip: `K.pad(K.R(K.$(".mtile.is-open svg")), 16, 30)`, marks: `[]` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:0", at: "dashboard", go: felix, clip: sideRows, marks: `[{ ...K.pad(K.R(K.row("Sep → Oct", 380)), 4, 2), kind: "box" }]`,
    no: `K.leaf("Sep → Oct").textContent = "Moved Felix ARR most"; K.style(K.leaf("+$1.44M"), "visibility:hidden")` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:1", at: "dashboard", go: felix, clip: `K.pad(K.U(["Sep → Oct", "Removed teams"].map((t) => K.R(K.row(t, 380))).concat([(() => { const r = K.R(K.row("Removed teams", 380)); return { ...r, y: r.y + r.h, h: r.h }; })()])), 14, 10)`, marks: `[{ ...K.pad(K.R(K.leaf("+$1.44M")), 5, 3), kind: "box" }]`,
    no: `const r = K.row("Removed teams", 380), c = r.cloneNode(true); c.querySelectorAll("*").forEach((e) => { if (e.children.length) return; if (e.textContent.trim() === "Removed teams") e.textContent = "Keller Williams Austin"; if (e.textContent.trim() === "−$60K") { e.textContent = "+$84K"; e.style.color = "#0b7d6b"; } }); r.after(c);` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:2", at: "dashboard", go: felix, clip: sideRows, marks: `[]`,
    no: `[["Added Felix", "38 accounts · ↑ 12%"], ["Added teams", "21 accounts · ↑ 4%"], ["Removed teams", "9 accounts · ↓ 1%"]].forEach(([t, m]) => { const e = K.leaf(t); e.insertAdjacentHTML("afterend", '<span style="margin-left:auto;margin-right:24px;font-size:13px;color:#7f7f7f">' + m + "</span>"); });` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:3", at: "dashboard", go: async (p) => { await felix(p); await p.evaluate(() => K.row("Removed teams", 380).click()); await p.waitForTimeout(1200); await p.mouse.move(5, 895); }, clip: `(() => { const r = K.R(K.$(".mtile.is-open")); return { x: r.x + r.w - 421, y: r.y, w: 421, h: Math.min(r.h, 420) }; })()`, marks: `[]` },
  { k: "team-pages-same-bones-each-team-s-own-heart", at: "dept-sales", clip: `({ x: 233, y: 14, w: 1194, h: 872 })`, marks: `[]` },
];

(async () => {
  const b = await chromium.launch();
  const desk = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: S });
  const phone = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: S, isMobile: true, hasTouch: true });
  const meta = fs.existsSync(path.join(OUT, "rules.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "rules.json"), "utf8")) : {};
  const file = (k, no) => k.replace(/[^a-z0-9]+/gi, "-") + (no ? "-no" : "") + ".png";
  const open = async (p, at) => { await p.goto(URL + "?r=" + Date.now() + "#" + at); await p.waitForTimeout(5200); await p.mouse.move(5, 895).catch(() => {}); await p.evaluate(KIT); };
  const grab = async (p, clip, out) => { const c = { x: Math.max(0, clip.x), y: Math.max(0, clip.y), width: clip.w, height: clip.h }; await p.screenshot({ path: out, clip: c }); return c; };

  // whole screens used by the pairs: the desktop and phone day, a meeting on each, a made thing opened as a page
  const shots = {};
  const whole = async (name, p, at, go) => { const f = path.join(OUT, "_" + name + ".png"); await open(p, at); if (go) await go(p); await p.screenshot({ path: f }); shots[name] = f; };
  const want = (k) => !ONLY.length || ONLY.includes(k);
  if (RULES.some((r) => (r.pair || r.single || r.noPair) && want(r.k))) {
    await whole("desk-day", desk, "your-day"); await whole("phone-day", phone, "your-day");
    await whole("desk-meet", desk, "your-day", async (p) => { await p.evaluate(() => document.querySelector(".mg-cg-c") && [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Marketing weekly" && e.getBoundingClientRect().y > 500)?.click()); await p.waitForTimeout(1600); });
    await whole("phone-meet", phone, "your-day", async (p) => { await p.evaluate(() => [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Marketing weekly")?.click()); await p.waitForTimeout(1600); });
    await whole("desk-doc", desk, "dept-sales", async (p) => { await p.evaluate(() => { const e = [...document.querySelectorAll("*")].find((x) => x.children.length === 0 && x.textContent.trim().startsWith("Fello demo deck")); (e.closest("button, a, [role=button]") || e).click(); }); await p.waitForTimeout(1800); await p.mouse.move(5, 895); await p.waitForTimeout(300); });
  }
  // two screens side by side, or a phone page shrunk into a modal over the desktop: built from the real captures
  const compose = async (html, w, h, out) => { const c = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: S }); await c.setContent(`<body style="margin:0;background:transparent">${html}</body>`); await c.waitForTimeout(200); await c.screenshot({ path: out, omitBackground: true }); await c.close(); };
  const uri = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  const PAIR = (a, bb) => `<div style="display:flex;align-items:flex-end;gap:36px;padding:0"><img src="${uri(shots[a])}" style="width:880px;border-radius:10px;display:block"><img src="${uri(shots[bb])}" style="width:250px;border-radius:22px;display:block"></div>`;
  const MODAL = () => `<div style="position:relative;width:1166px;height:729px;border-radius:10px;overflow:hidden"><img src="${uri(shots["desk-day"] || "")}" style="width:100%;display:block;filter:blur(6px);transform:scale(1.02)"><div style="position:absolute;inset:0;background:rgba(9,53,85,.22)"></div><img src="${uri(shots["phone-day"] || "")}" style="position:absolute;left:50%;top:50%;width:270px;transform:translate(-50%,-50%);border-radius:16px;display:block"></div>`;

  for (const r of RULES) {
    if (!want(r.k)) continue;
    const m = { marks: [], no: false };
    if (r.pair || r.single) {
      const f = path.join(OUT, file(r.k));
      if (r.pair) await compose(PAIR(...r.pair), 1166, 560, f); else await compose(`<img src="${uri(shots[r.single])}" style="width:1166px;display:block;border-radius:10px">`, 1166, 729, f);
      Object.assign(m, r.pair ? { w: 1166, h: 560 } : { w: 1166, h: 729 });
      if (r.noPair) { await compose(MODAL(), 1166, 729, path.join(OUT, file(r.k, 1))); m.no = true; if (r.pair) { m.h = 729; await compose(`<div style="height:729px;display:flex;align-items:center">${PAIR(...r.pair)}</div>`, 1166, 729, f); } }
      meta[r.k] = m; console.log("rule", r.k, "(composed)"); continue;
    }
    const p = r.phone ? phone : desk;
    try {
      await open(p, r.at); if (r.go) { await r.go(p); await p.evaluate(KIT); }
      let clip, marks; try { clip = await p.evaluate(`(${r.clip})`); } catch (e) { throw new Error("clip: " + e.message); } try { marks = await p.evaluate(`(${r.marks || "[]"})`); } catch (e) { throw new Error("marks: " + e.message); }
      const c = await grab(p, clip, path.join(OUT, file(r.k)));
      Object.assign(m, { w: Math.round(c.width), h: Math.round(c.height), marks: marks.filter(Boolean).map((x) => ({ x: +(x.x - c.x).toFixed(1), y: +(x.y - c.y).toFixed(1), w: +x.w.toFixed(1), h: +x.h.toFixed(1), kind: x.kind || "box" })) });
      if (r.no) { await p.evaluate(r.no); await p.waitForTimeout(250); await grab(p, clip, path.join(OUT, file(r.k, 1))); m.no = true; }
      meta[r.k] = m; console.log("rule", r.k, m.w + "×" + m.h, m.marks.length + " marks", m.no ? "+ not this" : "");
    } catch (e) { console.log("rule", r.k, "FAILED:", e.message.split("\n")[0]); }
  }
  for (const f of fs.readdirSync(OUT)) if (f.startsWith("_")) fs.unlinkSync(path.join(OUT, f));
  fs.writeFileSync(path.join(OUT, "rules.json"), JSON.stringify(meta, null, 1));
  await b.close();
})();
