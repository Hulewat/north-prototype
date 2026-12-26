// The rules' pictures, lifted out of the live prototype: each picture is the real element the rule is about, on its own (everything
// around it made invisible, the ground transparent), never a crop of the page. "Not this" is the same element with the rule broken in the
// page itself (a style or a line injected before the capture), so the two differ only by the rule. Run by refresh.sh after the build, or
// alone: node tools/ds/capture-rules.js [prototype url] [key…]. Writes design-system/case/img/rules/<key>.png (and <key>-no.png) and
// img/rules/rules.json: { key: { w, h, marks, no, device } } in CSS px; each mark is { x, y, w, h, kind } (kind: box, band or line).
// A whole screen (a page that takes over, the day on each device) is pictured as the screen it is.
const { chromium } = require("playwright"); const fs = require("fs"), path = require("path");
const OUT = path.join(__dirname, "../../design-system/case/img/rules");
const URL = process.argv[2] && /^(file|https?):/.test(process.argv[2]) ? process.argv[2] : "file://" + path.join(__dirname, "../../index.html");
const ONLY = process.argv.slice(2).filter((a) => a !== URL);
const S = 2;
fs.mkdirSync(OUT, { recursive: true });

// ---------- in the page: find things by what they say, and measure them
const KIT = () => {
  const R = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; };
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().replace(/[’‘]/g, "'");
  const leaf = (t) => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().width > 0).filter((e) => { const s = norm(e.textContent); return s === norm(t) || (s.startsWith(norm(t)) && s.length < t.length + 2); }).pop();
  const inn = (w, t) => [...document.querySelectorAll(`${w} *`)].filter((e) => e.getBoundingClientRect().width > 0 && norm(e.textContent).startsWith(norm(t))).sort((a, b) => a.textContent.length - b.textContent.length)[0];
  const pre = (t) => [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().width > 0 && norm(e.textContent).startsWith(norm(t))).sort((a, b) => a.textContent.length - b.textContent.length)[0];
  const row = (t, minW = 300) => { let e = leaf(t) || pre(t); while (e && e.parentElement && e.getBoundingClientRect().width < minW) e = e.parentElement; return e; };
  const up = (e, ok) => { while (e && e.parentElement && !ok(e)) e = e.parentElement; return e; }; // the nearest ancestor that passes
  const solid = (e) => up(e, (x) => { const b = getComputedStyle(x).backgroundColor; return (b && b !== "transparent" && !/rgba\(.*, 0\)$/.test(b)) || x.getBoundingClientRect().width > 700; }); // the nearest box that paints a ground (a bubble, a tip), never the page
  const U = (rs) => { rs = rs.filter(Boolean); const x = Math.min(...rs.map((r) => r.x)), y = Math.min(...rs.map((r) => r.y)); return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y }; };
  const pad = (r, a, b = a) => ({ x: r.x - a, y: r.y - b, w: r.w + 2 * a, h: r.h + 2 * b });
  const style = (e, s) => { if (e) e.style.cssText += ";" + s; };
  // keep only these elements: everything else goes invisible (its ground too), so the picture is the element alone
  const lift = (els) => { [].concat(els).filter(Boolean).forEach((e) => e.setAttribute("data-capx", "")); document.documentElement.classList.add("capx");
    let st = document.getElementById("capx-st"); if (!st) { st = document.createElement("style"); st.id = "capx-st"; document.head.append(st); }
    st.textContent = "html.capx,html.capx body{background:transparent!important}html.capx *{visibility:hidden!important}html.capx [data-capx],html.capx [data-capx] *{visibility:visible!important}html.capx clipPath,html.capx clipPath *{visibility:visible!important}";
    return U([...document.querySelectorAll("[data-capx]")].map(R)); };
  window.K = { R, leaf, pre, inn, row, up, solid, U, pad, style, lift, $: (s) => document.querySelector(s), $$: (s) => [...document.querySelectorAll(s)] };
};

// ---------- the rules. at: where; go: what to do there first; show: the element(s) the picture is (an expression run in the page with K);
// marks: what the rule is about, inside it; no: a script that breaks the rule (an element it adds carries data-capx to be pictured)
const ask = (q) => async (p) => { const bb = await p.locator(".ask-slot .ask-field").first().boundingBox(); await p.mouse.click(bb.x + 60, bb.y + bb.height / 2); await p.waitForTimeout(300); await p.keyboard.type(q); await p.keyboard.press("Enter"); await p.waitForTimeout(2600); };
const felix = async (p) => { const bb = await p.locator('.mtile[data-id="felix"]').boundingBox(); await p.mouse.click(bb.x + 30, bb.y + 20); await p.waitForTimeout(1600); await p.mouse.move(5, 895); await p.waitForTimeout(300); };
const salesSend = async (p) => { await p.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Tell the team what changed"); b.scrollIntoView({ block: "center" }); b.click(); }); await p.waitForTimeout(1400); };
const SIDE = `["What moved Sep to Oct", "Added Felix", "Added teams", "Removed teams"].map((t) => K.row(t, 380))`; // the four rows beside Felix's chart
const SEND = `((c) => { c.querySelectorAll("textarea").forEach((t) => { t.style.height = "auto"; t.style.height = t.scrollHeight + "px"; }); return c; })(K.up(K.leaf("Not now"), (e) => e.getBoundingClientRect().height > 150))`; // the preview card that goes to Sam and Caleb, its message shown whole (the field scrolls in the product; a picture can't)
const CARD = `K.$(".nmc-calls")`; // a call waiting on you, on the phone: its card comes when you ask what's waiting (it left Your Day on Dec 18)
const calls = async (p) => { await p.locator(".nmc-bar .ed").first().click(); await p.keyboard.type("Any decisions waiting?"); await p.keyboard.press("Enter"); await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.waitForTimeout(4200); };
const TILES = `K.$$(".top.is-lead:not(.is-goals) .mtile")`;
const WORK1 = `K.row("Finishing Brightwater’s customer story", 900)`;
const MTC = `K.$(".mtc")`; // the meeting card North drafts
const mk = (e, a = 4, b = a) => `{ ...K.pad(K.R(${e}), ${a}, ${b}), kind: "box" }`;

// Fundamentals (the frame, padding, one left edge, the page title) are not pictured: they are plain design, kept for agents in DESIGN-RULES.md
const RULES = [
  { k: "type:0", at: "dashboard", go: felix, show: SIDE,
    no: `K.style(K.leaf("What moved Sep to Oct"), "font-size:18px;font-weight:700"); K.style(K.leaf("Added Felix"), "font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#8a8f96"); K.style(K.leaf("+$380K"), "font-size:16px;font-weight:700;font-style:italic"); K.style(K.leaf("Removed teams"), "font-size:12px;color:#8a8f96")` },
  { k: "type:2", at: "your-day", show: `K.$(".nd-stg")`, marks: `K.$$(".nd-stg .nd-f").map((e) => ({ ...K.pad(K.R(e), 3), kind: "box" }))` },
  { k: "color-roles:0", at: "dept-sales", go: salesSend, show: SEND, marks: `[${mk(`K.leaf("Send").closest("button")`, 3)}]` },
  { k: "color-roles:1", at: "dashboard", go: felix, show: `K.solid(K.$(".mtile.is-open svg"))`, clip: `(() => { const r = K.pad(K.R(K.$(".mtile.is-open svg")), 16, 12); return { ...r, h: r.h + 30 }; })()`, /* with its key; a chart keeps its own paper: its labels are cut out of it */ marks: `[{ ...K.pad(K.U([...document.querySelectorAll(".mtile.is-open svg line, .mtile.is-open svg circle, .mtile.is-open svg text")].filter((e) => (e.getAttribute("stroke") || e.getAttribute("fill")) === "#ff725c").map(K.R).concat([K.R(K.pre("Target $13"))])), 6), kind: "box" }]` },
  { k: "color-roles:2", at: "dashboard", go: felix, show: SIDE, marks: `[${mk(`K.leaf("−$60K")`, 5, 3)}]` },
  { k: "color-roles:3", at: "dashboard", go: felix, show: SIDE, marks: `["+$1.12M", "+$380K"].map((t) => (${mk(`K.leaf(t)`, 5, 3)}))` },
  { k: "additions-to-the-house-style:0", at: "dashboard", show: TILES,
    no: `const s = document.createElement("style"); s.textContent = ".top.is-lead .mtile .mt-clip{background:#fff!important;box-shadow:0 10px 26px rgba(9,53,85,.16),0 0 0 1px #fff!important}"; document.head.append(s);` },
  { k: "additions-to-the-house-style:1", at: "home", phone: true, go: calls, show: CARD, marks: `[${mk(`K.row("Make the call", 300)`, 0)}]`,
    no: `K.style(K.pre("Make the call").firstElementChild, "display:inline-block;flex:none;background:#e9e1d6;border-radius:999px;padding:4px 14px;margin-left:-6px;color:#5b5047")` },
  { k: "what-a-screen-shows:0", pair: ["desk-day", "phone-day"], noPair: "phone-in-modal" },
  { k: "what-a-screen-shows:1", at: "home", phone: true, go: calls, show: CARD, marks: `[${mk(`K.leaf("Outbound is at 23% of pace since Sam moved to inbound")`)}]`,
    no: `const s = K.leaf("About +$440K by Dec 31 if he moves back"); s.innerHTML = "Sam · Sales · Outbound<br>23% of pace · 151 of 446 demos<br>Since Oct 2 · Inbound · Caleb"; K.style(K.leaf("Make the call"), "display:none")` },
  { k: "what-a-screen-shows:2", pair: ["desk-meet", "phone-meet"] },
  // a status every row shares goes in the heading with the count (Customer Value's renewals at risk); not this: each row says it again
  { k: "what-a-screen-shows:3", at: "dept-customer-value", go: async (p) => { await p.evaluate(() => { const h = [...document.querySelectorAll("h2")].find((x) => x.textContent.startsWith("Renewals at risk")); h.scrollIntoView({ block: "center" }); }); await p.waitForTimeout(1200); await p.mouse.move(5, 895); },
    show: `K.up(K.pre("Renewals at risk"), (e) => e.tagName === "SECTION")`, marks: `[${mk(`K.pre("Renewals at risk")`, 5, 3)}]`,
    no: `K.up(K.pre("Renewals at risk"), (e) => e.tagName === "SECTION").querySelectorAll(".tm-rows .tm-hr").forEach((r) => r.insertAdjacentHTML("beforeend", '<em class="is-hot">At risk</em>'))` },
  { k: "what-a-screen-shows:4", at: "your-day", show: `K.$(".nd-stg")`,
    no: `const r = K.$$(".nd-stg .nd-row"); K.style(r[0] && r[0].querySelector("b"), "font-size:17px;font-weight:700"); K.style(r[1] && r[1].querySelector("b"), "font-size:12px;color:#8a8f96;font-weight:400"); K.style(r[2] && r[2].querySelector("b"), "font-size:15px;color:#ff725c")` },
  { k: "what-a-screen-shows:5", at: "work", show: WORK1, marks: `[${mk(`K.leaf("Finishing Brightwater’s customer story").closest(".wk-rn") || K.leaf("Finishing Brightwater’s customer story")`, 5, 3)}]`,
    no: `K.style(K.leaf("Finishing Brightwater’s customer story"), "font-size:17px;font-weight:700"); K.style(K.leaf("Lisa needs your OK on the 0:40 quote"), "font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:#ff725c;font-style:italic")` },
  { k: "what-a-screen-shows:6", at: "home", phone: true, go: calls, show: CARD, marks: `[${mk(`K.leaf("About +$440K by Dec 31 if he moves back")`)}]`,
    no: `K.leaf("About +$440K by Dec 31 if he moves back").textContent = "Sam · Sales · 1 item"` },
  { k: "what-a-screen-shows:7", at: "home", phone: true, go: calls, show: CARD, marks: `[${mk(`K.row("Make the call", 300)`, 0)}]`,
    no: `K.pre("Make the call").firstElementChild.insertAdjacentHTML("afterend", '<span style="display:flex;gap:6px;margin:0 8px 0 auto">' + ["Share", "Pin", "Snooze"].map((t) => '<span style="padding:3px 8px;border:1px solid #093555;border-radius:6px;font-size:12px;line-height:18px;color:#093555">' + t + "</span>").join("") + "</span>")` },
  { k: "what-a-screen-shows:8", at: "dashboard", show: TILES,
    no: `const t = K.$$(".top.is-lead:not(.is-goals) .mtile")[3], row = t.parentElement, r = t.getBoundingClientRect(), g = row.getBoundingClientRect(), d = document.createElement("div"); d.setAttribute("data-capx", ""); d.style.cssText = "position:absolute;left:" + (r.x - g.x + r.width - 150) + "px;top:" + (r.y - g.y + r.height + 10) + "px;width:150px;padding:8px 12px;border-radius:8px;background:#efe9e2;font:500 13px/18px inherit;color:#093555;z-index:9"; d.innerHTML = "Behind pace<br><span style='color:#9b1b5a'>$180K</span>"; row.append(d);` },
  { k: "say-the-verb-north-brings-the-rest:0", at: "your-day", go: ask("Book 30 minutes with Sam about this"), show: MTC, marks: `[K.R(K.pre("Today · 12")), K.R(K.row("Sam", 600))].map((x) => ({ ...K.pad(x, 5, 3), kind: "box" }))` },
  { k: "say-the-verb-north-brings-the-rest:1", at: "your-day", go: ask("Book 30 minutes"), show: MTC, marks: `[${mk(`K.pre("Who should be there")`, 5, 3)}]` },
  { k: "say-the-verb-north-brings-the-rest:2", at: "dept-sales", go: salesSend, show: SEND, marks: `[${mk(`K.leaf("Sam and Caleb")`, 5, 3)}]` },
  { k: "say-the-verb-north-brings-the-rest:3", at: "your-day", go: async (p) => { await ask("Remind me to check Felix on Friday")(p); await p.waitForTimeout(1200); }, show: `[K.solid(K.inn(".chat-shell .chat-list", "Remind me to check Felix on Friday")), K.pre("Added to your tasks")]` /* the bubble, not the sidebar's row of the same words */, marks: `[${mk(`K.pre("Added to your tasks")`, 5, 3)}]` },
  { k: "say-the-verb-north-brings-the-rest:4", at: "your-day", go: async (p) => { await ask("Book 30 minutes with Sam about this")(p); await p.locator(".mtc-go").click(); await p.waitForTimeout(450); }, show: MTC, marks: `[{ ...K.R(K.$(".mtc-go")), kind: "box" }]` },
  { k: "desktop-is-not-the-phone-the-other-way-round-too:0", single: "desk-doc", noPair: "phone-in-modal" },
  { k: "desktop-is-not-the-phone-the-other-way-round-too:1", single: "desk-doc" },
  { k: "buttons:0", at: "dept-sales", go: salesSend, show: SEND, marks: `[${mk(`K.leaf("Not now").closest("button")`, 3)}]`,
    no: `K.style(K.leaf("Not now").closest("button"), "background:#e6dccf!important;border-color:transparent!important;box-shadow:none!important")` },
  { k: "buttons:1", at: "work", show: WORK1, marks: `[${mk(`K.$(".wk-pic")`, 3)}]`,
    no: `K.leaf("Lisa needs your OK on the 0:40 quote").insertAdjacentHTML("afterend", '<span style="display:inline-block;margin-left:10px;padding:2px 10px;border:1px solid #093555;border-radius:6px;font-size:12px;color:#093555">▶ Play</span>');` },
  { k: "every-chart-is-live-decks-included", at: "dashboard", go: async (p) => { await felix(p); const bb = await p.locator(".mtile.is-open svg.mo-svg").first().boundingBox(); await p.mouse.move(bb.x + bb.width * 0.79, bb.y + bb.height * 0.55); await p.waitForTimeout(700); },
    show: `[K.solid(K.$(".mtile.is-open svg.mo-svg")), K.solid(K.$(".tip-ask"))]`, clip: `K.pad(K.U([K.R(K.$(".mtile.is-open svg.mo-svg")), K.R(K.solid(K.$(".tip-ask")))]), 16, 12)` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:0", at: "dashboard", go: felix, show: `[K.leaf("Moved Felix ARR most") ? "Moved Felix ARR most" /* the broken one renames it */ : "What moved Sep to Oct", "Added Felix", "Added teams", "Removed teams"].map((t) => K.row(t, 380))`, marks: `[${mk(`K.row("What moved Sep to Oct", 380)`, 2, 0)}]`,
    no: `K.leaf("What moved Sep to Oct").textContent = "Moved Felix ARR most"; K.style(K.leaf("+$1.44M"), "visibility:hidden!important")` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:1", at: "dashboard", go: felix, show: SIDE, marks: `[${mk(`K.leaf("+$1.44M")`, 5, 3)}]`,
    no: `const r = K.row("Removed teams", 380), c = r.cloneNode(true); c.setAttribute("data-capx", ""); c.querySelectorAll("*").forEach((e) => { if (e.children.length) return; if (e.textContent.trim() === "Removed teams") e.textContent = "Keller Williams Austin"; if (e.textContent.trim() === "−$60K") { e.textContent = "+$84K"; e.style.color = "#0b7d6b"; } }); r.after(c);` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:2", at: "dashboard", go: felix, show: SIDE,
    no: `[["Added Felix", "38 accounts · ↑ 12%"], ["Added teams", "21 accounts · ↑ 4%"], ["Removed teams", "9 accounts · ↓ 1%"]].forEach(([t, m]) => K.leaf(t).insertAdjacentHTML("afterend", '<span style="margin-left:auto;margin-right:24px;font-size:13px;color:#7f7f7f">' + m + "</span>"));` },
  { k: "a-list-beside-a-chart-says-how-it-relates-and-adds-up:3", at: "dashboard", go: async (p) => { await felix(p); await p.evaluate(() => K.row("Removed teams", 380).click()); await p.waitForTimeout(1200); await p.mouse.move(5, 895); },
    show: `K.up(K.pre("9 accounts removed teams"), (e) => e.getBoundingClientRect().height > 300)` },
  { k: "team-pages-same-bones-each-team-s-own-heart", at: "dept-sales", single: "desk-sales" },
];

const failed = []; // said last, where refresh.sh reads it: one picture sat out of date from Dec 16 to 24 because only the end of this is shown
(async () => {
  const b = await chromium.launch();
  const desk = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: S });
  const phone = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: S, isMobile: true, hasTouch: true });
  const meta = fs.existsSync(path.join(OUT, "rules.json")) ? JSON.parse(fs.readFileSync(path.join(OUT, "rules.json"), "utf8")) : {};
  const file = (k, no) => k.replace(/[^a-z0-9]+/gi, "-") + (no ? "-no" : "") + ".png";
  const open = async (p, at) => { await p.goto(URL + "?r=" + Date.now() + "#" + at); await p.waitForTimeout(5200); await p.mouse.move(5, 895).catch(() => {}); await p.evaluate(KIT); };
  const grab = async (p, clip, out, transparent) => { const vp = p.viewportSize(), x = Math.max(0, clip.x), y = Math.max(0, clip.y), c = { x, y, width: Math.min(clip.w - (x - clip.x), vp.width - x), height: Math.min(clip.h - (y - clip.y), vp.height - y) }; /* never past the screen, so w and h are what the picture holds */ await p.screenshot({ path: out, clip: c, omitBackground: !!transparent }); return c; };
  const want = (k) => !ONLY.length || ONLY.includes(k);

  // whole screens, pictured as the screens they are: the day on each device, a meeting on each, a made thing opened, a team page
  const shots = {};
  const whole = async (name, p, at, go, clipX, show) => { const f = path.join(OUT, "_" + name + ".png"); await open(p, at); if (go) { await go(p); await p.evaluate(KIT); }
    const vp = p.viewportSize(); let clip = clipX ? await p.evaluate(`(${clipX})`) : { x: 0, y: 0, w: vp.width, h: vp.height };
    if (show) { const r = await p.evaluate(`K.lift(${show})`); clip = clipX ? clip : K_pad(r); }
    const c = await grab(p, clip, f, !!show); shots[name] = { f, w: Math.round(c.width), h: Math.round(c.height), device: p === phone ? "phone" : "desktop" }; };
  const K_pad = (r) => ({ x: r.x - 2, y: r.y - 2, w: r.w + 4, h: r.h + 4 });
  if (RULES.some((r) => (r.pair || r.single || r.noPair) && want(r.k))) {
    await whole("desk-day", desk, "your-day"); await whole("phone-day", phone, "your-day");
    // the meeting on each device, from its name to Read the transcript: the same thing, each built for its screen
    await whole("desk-meet", desk, "your-day", async (p) => { await p.evaluate(() => [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Marketing weekly" && e.getBoundingClientRect().y > 500)?.click()); await p.waitForTimeout(1600); },
      `(() => { const t = K.R(K.pre("Read the transcript")), h = K.R(K.pre("Marketing weekly:")); const c = K.R(K.row("Read the transcript", 560)); return { x: c.x - 2, y: h.y - 20, w: c.w + 4, h: t.y + t.h + 24 - (h.y - 20) }; })()`,
      `K.row("Read the transcript", 560)`);
    await whole("phone-meet", phone, "your-day", async (p) => { await p.evaluate(() => [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Marketing weekly")?.click()); await p.waitForTimeout(1600); },
      `(() => { const r = K.R(K.pre("Read the transcript")); return { x: 0, y: 0, w: 393, h: Math.min(852, r.y + r.h + 24) }; })()`);
    await whole("desk-doc", desk, "dept-sales", async (p) => { await p.evaluate(() => { const e = [...document.querySelectorAll("*")].find((x) => x.children.length === 0 && x.textContent.trim().startsWith("Fello demo deck")); (e.closest("button, a, [role=button]") || e).click(); }); await p.waitForTimeout(1800); await p.mouse.move(5, 895); await p.waitForTimeout(300); });
    await whole("desk-sales", desk, "dept-sales");
  }
  // a phone page shrunk into a modal over a blurred desktop: what "Not this" looks like, built from the real captures
  const compose = async (html, w, h, out) => { const c = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: S }); await c.setContent(`<body style="margin:0;background:transparent">${html}</body>`); await c.waitForTimeout(200); await c.screenshot({ path: out, omitBackground: true }); await c.close(); };
  const uri = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
  const MODAL = () => `<div style="position:relative;width:1440px;height:900px;overflow:hidden"><img src="${uri(shots["desk-day"].f)}" style="width:100%;display:block;filter:blur(6px);transform:scale(1.02)"><div style="position:absolute;inset:0;background:rgba(9,53,85,.22)"></div><img src="${uri(shots["phone-day"].f)}" style="position:absolute;left:50%;top:50%;width:330px;transform:translate(-50%,-50%);border-radius:18px;display:block"></div>`;

  for (const r of RULES) {
    if (!want(r.k)) continue;
    const m = { marks: [], no: false, device: r.phone ? "phone" : "desktop" };
    if (r.pair || r.single) {
      const names = r.pair || [r.single];
      m.parts = names.map((n, i) => { const sh = shots[n]; fs.copyFileSync(sh.f, path.join(OUT, file(r.k).replace(".png", r.pair ? `-${i}.png` : ".png"))); return { w: sh.w, h: sh.h, device: sh.device }; });
      if (!r.pair) Object.assign(m, { w: m.parts[0].w, h: m.parts[0].h, device: m.parts[0].device }), delete m.parts;
      if (r.noPair) { await compose(MODAL(), 1440, 900, path.join(OUT, file(r.k, 1))); m.no = { w: 1440, h: 900, device: "desktop" }; }
      meta[r.k] = m; console.log("rule", r.k, "(screens)"); continue;
    }
    const p = r.phone ? phone : desk;
    try {
      const at = async () => { await open(p, r.at); if (r.go) { await r.go(p); await p.evaluate(KIT); } };
      await at();
      const marks = await p.evaluate(`(${r.marks || "[]"})`), r0 = K_pad(await p.evaluate(`K.lift(${r.show})`)), r1 = r.clip ? await p.evaluate(`(${r.clip})`) : r0;
      let clip = r1;
      if (r.no) { // break the rule, lift what's shown again (with anything the break added), and picture both at the size of the larger
        await p.evaluate(`document.documentElement.classList.remove("capx")`); await p.evaluate(r.no); await p.waitForTimeout(250);
        const r2 = K_pad(await p.evaluate(`K.lift(${r.show})`)); const x = Math.min(r1.x, r2.x), y = Math.min(r1.y, r2.y); clip = { x, y, w: Math.max(r1.x + r1.w, r2.x + r2.w) - x, h: Math.max(r1.y + r1.h, r2.y + r2.h) - y };
        await grab(p, clip, path.join(OUT, file(r.k, 1)), true); m.no = true;
        await at(); await p.evaluate(`K.lift(${r.show})`); }
      const c = await grab(p, clip, path.join(OUT, file(r.k)), true);
      Object.assign(m, { w: Math.round(c.width), h: Math.round(c.height), marks: marks.filter(Boolean).map((x) => ({ x: +(x.x - c.x).toFixed(1), y: +(x.y - c.y).toFixed(1), w: +x.w.toFixed(1), h: +x.h.toFixed(1), kind: x.kind || "box" })) });
      meta[r.k] = m; console.log("rule", r.k, m.w + "×" + m.h, m.marks.length + " marks", m.no ? "+ not this" : "");
    } catch (e) { if (!r.again) { r.again = 1; RULES.push(r); continue; } /* a busy machine: once more at the end */ console.log("rule", r.k, "FAILED:", e.message.split("\n")[0]); failed.push(r.k); }
  }
  for (const f of fs.readdirSync(OUT)) if (f.startsWith("_")) fs.unlinkSync(path.join(OUT, f));
  fs.writeFileSync(path.join(OUT, "rules.json"), JSON.stringify(meta, null, 1));
  await b.close();
  console.log(failed.length ? `rules: ${failed.length} pictures NOT taken, the old ones stand: ${failed.join(", ")}` : "rules: every picture taken");
})();
