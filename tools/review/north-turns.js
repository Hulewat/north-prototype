// Every open and close in North moves the whole screen together, and nothing moves once you can see it (Seth, Dec 15: "bring
// the one transition and the jump check into the North prototype, starting with how chats and files open on desktop"). The
// prototype's twin of case-turns.js. It walks the desktop's opens and closes: a page from the sidebar, the chat over a page and
// back, a conversation from the chat's list, a file from the chat's Files, a file in a conversation, a file opened as a page
// from Work, ⌘K over a page and Esc. It logs every drawn frame and fails when a region of the screen (the sidebar, the page, the
// chat, its list of conversations, the conversation, the composer, a file, the veil under a file):
//   - appears, disappears or changes while you can see it, instead of fading, uncovering or sliding with the rest;
//   - snaps: moves more than 6px in one frame when it moved less than a third of that in the frames either side;
//   - settles: comes to rest, then moves again (more than 1.5px), or starts moving long after the click (a late reflow).
// What you see of a region is its opacity, how much of it is uncovered (a page that grows by its clip, a file sliding out
// from under the conversation's edge) and whether something opaque sits over it (the chat over the page, a page-sized file).
// (a width this machine draws too slowly to judge an 8px glide at says so in a note)
// Day: 1024 and 2560. --all (overnight): every width from 1024 to 2560 and every conversation and file in the chat.
//   node tools/review/north-turns.js [url] [--w 1024,2560] [--all] [--only <name part>]
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const URL = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "http://127.0.0.1:8792/north.html";
const ALL = process.argv.includes("--all"), ALLW = "1024,1280,1440,1680,1920,2560", WIDTHS = arg("--w", ALL ? ALLW : "1024,2560").split(",").map(Number);
const ONLY = arg("--only", "");

// in the page: log every frame until `ms`, after running `act`; then name every region that popped, snapped or settled
const watch = ({ act, ms }) => new Promise((res) => {
  const q = (s, r = document) => r.querySelector(s), R = (e) => e.getBoundingClientRect();
  const shown = (e) => !!e && e.isConnected && e.offsetWidth > 0 && e.offsetHeight > 0 && getComputedStyle(e).visibility !== "hidden";
  const op = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); o *= +cs.opacity; if (cs.display === "none") return 0; } return o; };
  // how much of a box you can see: inside the window and inside every clip on it or above it (a clip-path inset, an overflow box)
  const vis = (e) => { const r = R(e); let L = Math.max(0, r.left), T = Math.max(0, r.top), Rt = Math.min(innerWidth, r.right), B = Math.min(innerHeight, r.bottom);
    for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x), b = R(x);
      const m = /inset\(([-\d.]+)px(?: ([-\d.]+)px)?(?: ([-\d.]+)px)?(?: ([-\d.]+)px)?/.exec(cs.clipPath || "");
      if (m) { const t = +m[1], rr = m[2] != null ? +m[2] : t, bb = m[3] != null ? +m[3] : t, l = m[4] != null ? +m[4] : rr; L = Math.max(L, b.left + l); T = Math.max(T, b.top + t); Rt = Math.min(Rt, b.right - rr); B = Math.min(B, b.bottom - bb); }
      if (x !== e && /hidden|clip|auto|scroll/.test(cs.overflow)) { L = Math.max(L, b.left); T = Math.max(T, b.top); Rt = Math.min(Rt, b.right); B = Math.min(B, b.bottom); } }
    return { a: Math.max(0, Rt - L) * Math.max(0, B - T), box: [L, T, Rt, B] }; };
  const REG = {
    sidebar: () => q("aside.side"),
    page: () => q(".main .scroll") || q(".main"),
    chat: () => q("section.chat-shell"),
    "chat's list": () => q("section.chat-shell .chs-col"),
    "chat's title": () => q("section.chat-shell .chat-head > b") || q("section.chat-shell .chat-head .ch-title"),
    conversation: () => q("section.chat-shell .chat-list"),
    composer: () => q("section.chat-shell .chat-compose"),
    file: () => q(".sdoc") || q(".fm"),
    veil: () => q(".fm-veil"),
  };
  // what covers what: an opaque layer over a region hides the part of it under the layer (top first)
  const OVER = { page: ["file", "chat"], sidebar: ["file"], chat: ["file"], "chat's list": ["file"], "chat's title": ["file"], conversation: ["file"], composer: ["file"] };
  const txt = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "");
  // what a region holds (its title and first words, never what plays inside it: a clock, a typing hint, a texture)
  const sig = (k, e) => { if (!shown(e)) return "";
    if (k === "page") return txt(q("h1, h2, .tb-t, [class*=title]", e)) || txt(e).slice(0, 40);
    // the chat as a whole is its state; what's in it is its title, its conversation and its composer. The list's lit row is the
    // feedback for your click (it lights at once, as a sidebar's does), not a change
    if (k === "chat") return (e.className.match(/\bis-(full|dock|float|closed|bar)\b/) || [""])[0];
    if (k === "chat's list") return "on";
    if (k === "chat's title") return txt(e) || "on";
    if (k === "conversation") { const m = q(".chat-new-h, .msg, .cm, [class*=msg]", e); return txt(m) || (e.children.length ? "on" : ""); }
    if (k === "composer") return "on";
    if (k === "file") return e.getAttribute("aria-label") || "on";
    if (k === "sidebar") return "on"; /* folding to its rail is the sidebar moving, at the same moment as what folds it */
    return "on"; };
  // where a region sits: the first thing you read in it
  const at = (k, e) => { if (!shown(e)) return null; let a = e;
    if (k === "page") a = q("h1, h2", e) || e; else if (k === "chat") a = q(".chat-head", e) || e; else if (k === "conversation") a = q(".chat-new-h, .msg, .cm, [class*=msg]", e) || e;
    else if (k === "file") a = e; else if (k === "chat's list") a = q(".chs-h", e) || e; else if (k === "composer") a = q("form, .chat-input", e) || e; else if (k === "sidebar") a = q("button, a", e) || e;
    const r = R(a); return { x: r.left, y: r.top, w: r.width }; };
  const log = []; let t0 = performance.now();
  /* the page's own work in each slow frame (long animation frames, with the scripts that ran): a stall is a slow frame mostly spent
     running the page's scripts while something fades. A frame slow only to paint is this machine drawing without a GPU */
  const loaf = []; let lo = null; try { lo = new PerformanceObserver((l) => l.getEntries().forEach((e) => loaf.push(e))); lo.observe({ type: "long-animation-frame", buffered: false }); } catch (e) {}
  const work = (a, b) => { let js = 0, who = new Map();
    loaf.filter((e) => e.startTime < t0 + b && e.startTime + e.duration > t0 + a).forEach((e) => (e.scripts || []).forEach((x) => { js += x.duration; const k = `${x.invoker || ""} ${x.sourceFunctionName || ""}`.trim() || "script"; who.set(k, (who.get(k) || 0) + x.duration); }));
    const top = [...who.entries()].sort((x, y) => y[1] - x[1])[0]; return { js: Math.round(js), top: top ? top[0].slice(0, 60) : "" }; };
  // what's fading right now: every running animation or transition of opacity (CSS or the page's own), by the box it's on. A region
  // whose box or a box above it is fading is mid-fade, even when a slow frame made the fade look like a jump between two samples
  /* (only the animations on a region's box or a box above it are read: reading every one every frame slowed the frames it measures) */
  const fadingNow = (els) => { const up = new Set(); els.forEach((e) => { for (let x = e; x && x !== document.body; x = x.parentElement) up.add(x); });
    return new Set(document.getAnimations().filter((a) => a.playState === "running" && a.effect && up.has(a.effect.target) && (a.transitionProperty === "opacity" || (!a.transitionProperty && a.effect.getKeyframes().some((k) => "opacity" in k)))).map((a) => a.effect.target)); };
  const fades = (e, F) => { for (let x = e; x && x !== document.body; x = x.parentElement) if (F.has(x)) return true; return false; };
  const frame = () => { const c0 = performance.now(), f = { t: c0 - t0 }, raw = {}, E = Object.fromEntries(Object.entries(REG).map(([k, g]) => [k, g()])), F = fadingNow(Object.values(E).filter(Boolean));
    for (const [k, e] of Object.entries(E)) { const s = sig(k, e); raw[k] = { e, s, o: s ? op(e) : 0, v: s ? vis(e) : { a: 0, box: null }, f: s ? fades(e, F) : false }; }
    for (const [k, r] of Object.entries(raw)) { let cov = 1;
      // the part of it under an opaque layer above it is hidden by as much as that layer is there
      for (const up of OVER[k] || []) { const u = raw[up]; if (!u || !u.s || !r.v.box || !u.v.box || u.e.contains(r.e)) continue; if (up === "chat" && !/is-full/.test(u.e.className)) continue;
        const [a1, b1, c1, d1] = r.v.box, [a2, b2, c2, d2] = u.v.box, ov = Math.max(0, Math.min(c1, c2) - Math.max(a1, a2)) * Math.max(0, Math.min(d1, d2) - Math.max(b1, b2));
        if (r.v.a > 0) cov *= 1 - (ov / r.v.a) * u.o; }
      const ups = (OVER[k] || []).map((up) => raw[up] && raw[up].v.box ? raw[up].v.box.map(Math.round).join(",") : "").join("|");
      f[k] = { s: r.s, o: r.o, cv: Math.max(0, cov), a: r.v.a * Math.max(0, cov), p: r.s ? at(k, r.e) : null, f: r.f, ups }; }
    f.own = performance.now() - c0; log.push(f); return f; };
  const tick = () => { const f = frame(); if (f.t < ms) requestAnimationFrame(tick); else setTimeout(() => { lo && lo.disconnect(); res(judge(log)); }, 50); };
  const judge = (L) => { const bad = [], T = (i) => `${Math.round(L[i].t)}ms`;
    /* a slow frame here is one well over this machine's usual frame (the frames just before the click) */
    const slow = Math.max(150, 3 * base); /* (a frame of 100ms here is this machine painting a big faded layer without a GPU; a stall worth fixing is work on the page) */
    for (const k of Object.keys(REG)) {
      const max = Math.max(1, ...L.map((f) => f[k].a)), seen = (f) => (f[k].s ? f[k].o * Math.min(1, f[k].a / max) : 0);
      let still = 0, moved = false, rest = null;
      for (let i = 1; i < L.length; i++) { const a = L[i - 1][k], b = L[i][k], was = seen(L[i - 1]), now = seen(L[i]);
        if (a.s !== b.s) { rest = null; moved = false; still = 0;
          if (!a.s && now > 0.5 && !b.f) bad.push(`${k} appears at once (${T(i)})`);
          else if (!b.s && was > 0.5 && !a.f) bad.push(`${k} vanishes at once (${T(i)}, it was at ${was.toFixed(2)})`);
          else if (a.s && b.s && was > 0.25 && now > 0.25) bad.push(`${k} changes while seen (${T(i)}: “${a.s.slice(0, 40)}” › “${b.s.slice(0, 40)}”)`); continue; }
        // a pop: more than half of it comes or goes between two frames with nothing fading it. A slow frame while it's mid-fade is
        // a stall: the fade stuttered because something heavy ran while it was being seen
        // (dt leaves out the check's own work that frame, for stalls; a pop needs two samples close enough that no fade, 180ms at the
        // least, could have run its whole course between them)
        const raw = L[i].t - L[i - 1].t, dt = raw - (L[i - 1].own || 0), mid = (x) => x > 0.04 && x < 0.96, faded = a.f || b.f;
        // (a pop is judged on its opacity: how much of it is uncovered changes as things slide, and a slide is judged by how it moves)
        const w = b.s && dt > slow && (mid(was) || mid(now)) && Math.abs(now - was) > 0.1 ? work(L[i - 1].t, L[i].t) : null;
        if (w && w.js > 60) bad.push(`${k} stalls ${Math.round(dt)}ms while it fades (${T(i)}, ${was.toFixed(2)} › ${now.toFixed(2)}; ${w.js}ms of scripts${w.top ? `, mostly ${w.top}` : ""})`);
        else if (b.s && !faded && raw < 120 && a.ups === b.ups && b.o * b.cv - a.o * a.cv > 0.5) bad.push(`${k} pops on (${T(i)}, ${(a.o * a.cv).toFixed(2)} › ${(b.o * b.cv).toFixed(2)})`);
        else if (b.s && !faded && raw < 120 && a.ups === b.ups && a.o * a.cv - b.o * b.cv > 0.5) bad.push(`${k} pops off (${T(i)}, ${(a.o * a.cv).toFixed(2)} › ${(b.o * b.cv).toFixed(2)})`);
        if (!a.p || !b.p || now < 0.15) { rest = null; moved = false; still = 0; continue; }
        const d = Math.max(Math.abs(b.p.x - a.p.x), Math.abs(b.p.y - a.p.y));
        // a snap: a move in one frame with no move in the frames either side of it (a slide that's quick is still a slide)
        const dn = (j) => { const x = L[j] && L[j][k], y = L[j - 1] && L[j - 1][k]; return x && y && x.p && y.p ? Math.max(Math.abs(x.p.x - y.p.x), Math.abs(x.p.y - y.p.y)) : 0; };
        if (d > 6 && dn(i - 1) < 1.5 && dn(i + 1) < 1.5 && i + 1 < L.length) bad.push(`${k} snaps ${Math.round(d)}px in one frame (${T(i)})`);
        // settling: it moved, came to rest for a while (6 frames), then moved again (a move that starts after a wait is judged by when
        // it starts, below)
        if (d <= 0.5) { still++; if (still >= 6 && moved) rest = rest || b.p; continue; }
        still = 0;
        if (rest && Math.max(Math.abs(b.p.x - rest.x), Math.abs(b.p.y - rest.y)) > 1.5 && now > 0.5) { bad.push(`${k} moves again after it came to rest (${T(i)}, ${Math.round(Math.max(Math.abs(b.p.x - rest.x), Math.abs(b.p.y - rest.y)))}px)`); rest = null; }
        // late: past 700ms of this machine's ordinary frames (the time it spent in slow frames since the click doesn't count against it)
        const lost = L.slice(1, i + 1).reduce((x, f, j) => x + Math.max(0, f.t - L[j].t - 2 * base), 0);
        // (only what was on screen before the click: a layer that arrived and then slides is a slow answer, judged by its stalls)
        if (!moved && L[0][k].s && L[i].t - lost > 700 && now > 0.5 && d > 1.5) bad.push(`${k} starts moving late (${T(i)})`);
        moved = true; } }
    return [...new Set(bad)]; };
  /* this machine's usual frame, from eight frames before the click; then the screen as it was, the click, and every frame after */
  let base = 16; const pre = []; const warm = () => { pre.push(performance.now()); if (pre.length < 9) return requestAnimationFrame(warm);
    const d = pre.slice(1).map((x, i) => x - pre[i]).sort((x, y) => x - y); base = d[d.length >> 1];
    log.length = 0; t0 = performance.now(); frame();
    // a step whose target isn't there anymore says so instead of waiting forever (Dec 21: the sidebar changed under the check and
    // it ran into its timeout with nothing printed)
    try { (0, eval)(act); } catch (e) { return res([`couldn't run: ${e.message}`]); } requestAnimationFrame(tick); };
  requestAnimationFrame(warm); });

(async () => {
  const b = await chromium.launch(), bad = []; let n = 0, t0 = Date.now();
  for (const W of WIDTHS) {
    const q = await b.newPage({ viewport: { width: W, height: 900 } }), errs = [];
    q.on("pageerror", (e) => errs.push(e.message + " " + ((e.stack || "").split("\n").slice(1, 4).map((l) => l.trim().replace(/https?:\/\/[^ )]*\//, "")).join(" < "))));
    const run = async (name, act, ms = 1800) => { if (ONLY && !name.includes(ONLY)) return; n++; const r = await q.evaluate(watch, { act, ms }); r.forEach((x) => bad.push(`${W}px ${name}: ${x}`)); await q.waitForTimeout(600); };
    const nav = (label) => `[...document.querySelectorAll("aside.side .nav-row, aside.side button, .efly.rail-fly li")].find((e) => e.offsetParent && e.textContent.trim().startsWith(${JSON.stringify(label)})).click()`;
    // the one sidebar (Dec 21): Agents, Company Health and the teams live in More's pop-out (Dec 22), Settings in your account's menu.
    // Open what holds the row first, outside the watch, the way you would
    const ensure = async (label) => { if (ONLY && false) return; const did = await q.evaluate((label) => {
      const vis = () => [...document.querySelectorAll("aside.side .nav-row, aside.side button, .efly.rail-fly li")].find((e) => e.offsetParent && e.textContent.trim().startsWith(label));
      if (vis()) return false;
      if (label === "Settings") { document.querySelector(".acct-wrap > button")?.click(); return true; }
      [...document.querySelectorAll("aside.side .nav-row")].find((e) => e.offsetParent && e.textContent.trim().startsWith("More"))?.click(); return true; }, label);
      if (did) await q.waitForTimeout(900); };
    // your chats are in the sidebar, in groups (Direct messages, North): a row is named by its group and its words
    const ROWS = `(g) => { const h = [...document.querySelectorAll(".side-chats .rc-g h6")].find((x) => x.textContent.trim().startsWith(g)); return h ? [...h.parentElement.querySelectorAll(".rc-r")] : []; }`;
    const row = (g, label) => `(${ROWS})(${JSON.stringify(g)}).find((e) => e.textContent.trim().startsWith(${JSON.stringify(label)})).click()`;
    const rowsOf = (g) => q.evaluate(`(${ROWS})(${JSON.stringify(g)}).map((e) => e.textContent.trim().replace(/\\d+$/, "").slice(0, 24))`);
    const has = (sel) => q.evaluate((s) => !!document.querySelector(s), sel);
    await q.goto(URL); await q.waitForTimeout(5000);
    // what one drawn frame costs this machine at this width, from an 8px glide of the page with nothing else going on. There's no graphics chip here, so at
    // 2560 a frame takes 100 to 140ms and a 240ms glide gets two of them: it reads as a snap, or as starting late, whatever the page does (overnight, Dec
    // 25: weeks of "conversation snaps 7px at 2560" were this; the page's own scripts were 60ms in all). Those two are notes there; every other finding counts
    const drawn = await q.evaluate(async () => { const e = document.querySelector(".chat-shell.is-full .chat-list") || document.querySelector(".main > .scroll"), f = []; if (!e) return 0;
      for (let i = 0; i < 4; i++) { const m = e.animate([{ transform: "translateY(8px)", opacity: 0.99 }, { transform: "none", opacity: 1 }], 240); await m.ready; let l = performance.now(); while (m.playState === "running") { await new Promise(requestAnimationFrame); if (i) f.push(performance.now() - l); l = performance.now(); } await new Promise((r) => setTimeout(r, 250)); }
      f.sort((x, y) => x - y); return Math.round(f[f.length >> 1] || 0); });
    // pages from the sidebar: the chat (where North opens) to a page, page to page, and back to the chat over a page
    await run("Ask North › Dashboard", nav("Dashboard"));
    await run("Dashboard › Work", nav("Work"));
    // Settings, from the sidebar's foot, and back to a page (Dec 16)
    await ensure("Settings"); await run("Work › Settings", nav("Settings"));
    await run("Settings › Work", nav("Work"));
    // a team page (Dec 17: every team wears the hierarchy, turned on as the page comes in and off as it goes)
    if (!ONLY || "Work › Marketing · Marketing › Sales · Sales › Work".includes(ONLY)) { // the Teams group folds at a small laptop: open it first, outside the watch
      if (ONLY) { await q.evaluate(nav("Work")); await q.waitForTimeout(1800); }
      await ensure("Marketing"); }
    await run("Work › Marketing", nav("Marketing"));
    await ensure("Sales"); await run("Marketing › Sales", nav("Sales"));
    await run("Sales › Work", nav("Work"));
    // Agents wears the hierarchy too (Dec 17): on from a page that wears it, off to one that doesn't
    await ensure("Agents"); await run("Work › Agents", nav("Agents"));
    await run("Agents › Dashboard", nav("Dashboard"));
    await ensure("Company Health"); await run("Dashboard › Company Health", nav("Company Health"));
    await run("Company Health › Dashboard", nav("Dashboard"));
    await run("Dashboard › Work", nav("Work"));
    await run("Work › Ask North", nav("Chat"));
    // a conversation from the chat's list, another, and a new chat
    const dms = await rowsOf("Direct"), topics = await rowsOf("North"), rows = [...dms.map((r) => ["Direct", r]), ...topics.map((r) => ["North", r])];
    for (const [g, r] of ALL ? rows : [rows[0], rows[rows.length - 1]].filter(Boolean)) await run(`chat › ${r}`, row(g, r));
    if (await has(".chat-shell .chs-new")) await run("chat › New", `document.querySelector(".chat-shell .chs-new").click()`);
    // a file from the chat's Files, and Esc
    const files = await rowsOf("Files");
    for (const f of ALL ? files : files.slice(0, 1)) { await run(`chat › file ${f}`, row("Files", f));
      await run(`${f} › Esc`, `document.activeElement && document.activeElement.blur(); dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`); }
    // a file in a conversation: open the first conversation that has one, open its file beside the talk, and close it
    for (const [g, r] of rows) { await q.evaluate(row(g, r)); await q.waitForTimeout(1200);
      if (await has(".chat-shell .chat-list .fcard")) { await run(`${r} › its file`, `document.querySelector(".chat-shell .chat-list .fcard").click()`, 1600); await q.waitForTimeout(400);
        await run(`${r} › close the file`, `document.querySelector(".sdoc button[aria-label='Close'], .sdoc button[aria-label='Collapse panel']").click()`, 1400); break; } }
    // ⌘K over a page, and Esc back to it
    await q.evaluate(new Function(nav("Dashboard"))); await q.waitForTimeout(1500);
    await run("Dashboard › ⌘K", `dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }))`);
    await run("⌘K › Esc", `document.activeElement && document.activeElement.blur(); dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
    // a question asked from a page (an account's "Ask Riley", a suggestion): the chat fills the panel the way Ask North does
    await q.evaluate(new Function(nav("Dashboard"))); await q.waitForTimeout(1500);
    await run("Dashboard › a question", `dispatchEvent(new CustomEvent("north:talk", { detail: { text: "Why is Outbound behind?" } }))`, 2000);
    // the sidebar's Chat while you're in a conversation: a new chat (Seth, Dec 22)
    await run("a conversation › Ask North", nav("Chat"));
    // something to act on, opened from a conversation (a finished job from the plan card, as asks.jsx's openThing does), and its Back:
    // it comes over the conversation through turn()'s `over`, drawn first, and goes again (Dec 22 overnight: "the opening and closing
    // of the drawer is not working")
    if (!ONLY || "a conversation › a finished job · a finished job › Back".includes(ONLY)) {
      await q.evaluate(new Function(nav("Chat"))); await q.waitForTimeout(1500);
      await q.evaluate(() => dispatchEvent(new CustomEvent("north:talk", { detail: { text: "What do I need to do today?" } }))); await q.waitForTimeout(7000);
      if (await has("[data-dochost]")) {
        await run("a conversation › a finished job", `(() => { const A = window.__northAgents, j = A.jobs().find((x) => /^Rank Sam/.test(x.t)); j.st = "done"; j.prog = 1; dispatchEvent(new CustomEvent("north:file", { detail: { job: { k: "job-" + j.id, t: j.t, face: j.ag, id: j.id }, host: document.querySelector("[data-dochost]"), from: null } })); })()`, 2000);
        await run("a finished job › Back", `[...document.querySelectorAll(".fm.is-over .fm-h button")].find((b) => /^(From|Back)/.test(b.textContent.trim())).click()`, 1600); } }
    // a file opened as a page from Work, and Back
    await q.evaluate(new Function(nav("Work"))); await q.waitForTimeout(1800);
    const esc = `document.activeElement && document.activeElement.blur(); dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`;
    for (const [what, sel] of [["a file", ".wk-list li.wk-r"], ["a task in progress", ".wk-pi .wk-r"]]) if (await has(sel)) {
      await q.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "center" }), sel); await q.waitForTimeout(400);
      await run(`Work › ${what}`, `document.querySelector(${JSON.stringify(sel)}).click()`, 1400); await q.waitForTimeout(400);
      await run(`${what} › Esc`, esc, 1400); await q.waitForTimeout(400); }
    errs.forEach((e) => bad.push(`${W}px page error: ${e}`));
    await q.close();
    if (drawn > 60) { const soft = bad.filter((x) => x.startsWith(`${W}px `) && /snaps \d+px in one frame|starts moving late/.test(x)); if (soft.length) { soft.forEach((x) => bad.splice(bad.indexOf(x), 1)); console.log(`  note: this machine takes ${drawn}ms to draw a frame at ${W}, so ${soft.length} short glide${soft.length > 1 ? "s" : ""} can't be judged here: ${soft.map((x) => x.replace(/^\d+px /, "").replace(/: .*/, "")).filter((x, i, l) => l.indexOf(x) === i).join("; ")}`); } }
    { const mine = bad.filter((x) => x.startsWith(`${W}px `)); console.log(`${W}px done in ${Math.round((Date.now() - t0) / 1000)}s · ${mine.length ? mine.length + " findings" : "clean"}`); mine.forEach((x) => console.log("  " + x)); t0 = Date.now(); } // each width as it finishes, with its time (overnight Dec 19: a cut-off --all printed nothing)
  }
  await b.close(); console.log(`${n} opens and closes · ${bad.length ? bad.length + " findings" : "every region moves with the rest, and nothing moves once it's seen"}`); process.exit(bad.length ? 1 : 0);
})();
