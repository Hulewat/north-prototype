#!/usr/bin/env node
// changes.mjs: the engineering catch-up's reference pages, written from git history so they can't drift from the code
// (Seth, Dec 19: "what has changed includes all the tagging component updates rules we changed … since dec 1 maybe even
// further back … they do miss things like that"). Four pages in docs/changes, every one from the first commit (Nov 18) on:
//   DAYS.md        every change, day by day (Pacific), with what it touched and what was published that day
//   RULES.md       every rule in DESIGN-RULES.md and every section of HANDOFF.md, with when it came in and last changed,
//                  and every change to either, newest first, with the sections it touched
//   COMPONENTS.md  every component the design system shows, where it lives, and every change to it; then every source file
//   TOKENS.md      every token in shell.html :root, its value and its history; every timing in motion.json and its changes
// A component counts a commit when the commit changed its function (git log -L on its lines today) or a line naming its
// class (as git log -G would). The map below names both; a component the system shows (ds.jsx TYPES) with no entry here, or
// a function that isn't where the map says, stops the run: fix the map, never the pages.
//   node tools/review/changes.mjs          (about a minute; tools/ds/refresh.sh runs it)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "docs/changes");
const REPO = "https://github.com/Hulewat/north-prototype";
const env = { ...process.env, GIT_PAGER: "cat", LC_ALL: "C" };
const git = (args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 30, env, stdio: ["ignore", "pipe", "pipe"] });
const die = (m) => { console.error("changes.mjs: " + m); process.exit(1); };

// the two handoffs: the repo's first commit (HANDOFF.md, Nov 18) and the Dec 2 build (its reference pack is the
// handoff-2026-12-02 branch on GitHub). Hashes, never the local tags: GitHub has no tags, so a clone can't resolve them
const FIRST = git(["rev-list", "--max-parents=0", "HEAD"]).trim().split("\n").pop();
const DEC2 = git(["rev-parse", "f977558"]).trim();
const DEC2_T = +git(["log", "-1", "--format=%at", DEC2]).trim();
const HEAD = git(["rev-parse", "HEAD"]).trim();

// ---------- dates, Pacific
const TZ = "America/Los_Angeles";
const parts = (t, o) => Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: TZ, ...o }).formatToParts(new Date(t * 1000)).map((x) => [x.type, x.value]));
const dayKey = (t) => { const p = parts(t, { year: "numeric", month: "2-digit", day: "2-digit" }); return `${p.year}-${p.month}-${p.day}`; };
const short = (t) => { const p = parts(t, { month: "short", day: "numeric" }); return `${p.month} ${p.day}`; };
const long = (t) => { const p = parts(t, { weekday: "short", month: "short", day: "numeric", year: "numeric" }); return `${p.weekday} ${p.month} ${p.day}, ${p.year}`; };

// ---------- text
// outside backticks, < would start an HTML tag on GitHub; in a table, | would end the cell
const md = (s, cell = false) => s.split(/(`[^`]*`)/).map((x, i) => (i % 2 ? x : x.replace(/</g, "&lt;"))).join("").replace(cell ? /\|/g : /$^/, "\\|");
const cut = (s, n) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n) > n * 0.6 ? s.lastIndexOf(" ", n) : n).replace(/[\s,;:(]+$/, "") + "…");
const link = (h) => `[\`${h.slice(0, 7)}\`](${REPO}/commit/${h})`;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const GEN = (what) => `_Written by \`tools/review/changes.mjs\` from git history (${what}), up to ${link(HEAD)}. Don't edit by hand: \`tools/ds/refresh.sh\` rewrites it._`;

// ---------- every commit, once
const C = new Map(); // hash → { h, t, s, files, merge }
for (const rec of git(["log", "--format=%x1e%H%x1f%at%x1f%P%x1f%s", "--name-only", "HEAD"]).split("\x1e").slice(1)) {
  const [head, ...rest] = rec.split("\n"), [h, t, P, s] = head.split("\x1f");
  C.set(h, { h, t: +t, s, merge: P.split(" ").length > 1, files: rest.filter(Boolean) });
}
const commits = [...C.values()].filter((c) => !c.merge).sort((a, b) => a.t - b.t);
const subj = (c) => (c.h === FIRST ? "The first handoff: the prototype and HANDOFF.md as engineering first got them" : c.s);
const area = (files) => {
  const a = new Set();
  for (const f of files) {
    if (f.startsWith("source/src/")) a.add("product");
    else if (f.startsWith("source/")) a.add("build");
    else if (f.startsWith("design-system/")) a.add("design system");
    else if (f.startsWith("tools/")) a.add("checks");
    else if (/^(DESIGN-RULES|HANDOFF)\.md$/.test(f)) a.add(f === "HANDOFF.md" ? "spec" : "rules");
    else if (f.startsWith("docs/")) a.add("docs");
    else if (f === "index.html") a.add("build");
    else a.add("other");
  }
  return [...a].sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y));
};
const ORDER = ["product", "rules", "spec", "design system", "checks", "docs", "build", "other"];

// "North, taken apart" versions, from the commits that recorded them
const published = new Map(); // day → [versions]
for (const c of commits) {
  if (!/publish|design system v\d|published\.txt/i.test(c.s)) continue;
  for (const m of c.s.matchAll(/\bv(1\d\d)\b/g)) {
    const v = +m[1], d = dayKey(c.t);
    if ([...published.values()].some((l) => l.includes(v))) continue;
    (published.get(d) || published.set(d, []).get(d)).push(v);
  }
}

// ---------- DAYS.md
function days() {
  const byDay = new Map();
  for (const c of commits) (byDay.get(dayKey(c.t)) || byDay.set(dayKey(c.t), []).get(dayKey(c.t))).push(c);
  const keys = [...byDay.keys()].sort().reverse();
  const L = [
    "# Every change to North, day by day",
    "",
    GEN("every commit on main, merges left out: their commits are each listed"),
    "",
    `Newest day first; within a day, in the order they were made. Each line is one commit: its message says what changed, where and why, and the hash opens its diff. The tag says what it touched: **product** is \`source/src\` (what engineering builds), **rules** is \`DESIGN-RULES.md\`, **spec** is \`HANDOFF.md\`, **design system** is \`design-system/\` (North, taken apart), **checks** is \`tools/\`. ${commits.length} changes over ${keys.length} working days.`,
    "",
    "| Day | Changes | Product | Rules or spec |",
    "|---|---|---|---|",
    ...keys.map((k) => { const l = byDay.get(k); return `| [${long(l[0].t)}](#${anchor(long(l[0].t))}) | ${l.length} | ${l.filter((c) => area(c.files).includes("product")).length} | ${l.filter((c) => area(c.files).some((a) => a === "rules" || a === "spec")).length} |`; }),
    "",
  ];
  for (const k of keys) {
    const l = byDay.get(k), v = published.get(k);
    L.push(`## ${long(l[0].t)}`, "");
    L.push(`${plural(l.length, "change")}.${v ? ` North, taken apart published as ${v.length > 1 ? `v${Math.min(...v)} to v${Math.max(...v)}` : `v${v[0]}`}.` : ""}${k === dayKey(DEC2_T) ? ` **The Dec 2 handoff** is ${link(DEC2)} (its reference pack: the \`handoff-2026-12-02\` branch).` : ""}`, "");
    for (const c of l) L.push(`- ${link(c.h)} ${area(c.files).map((a) => `**${a}**`).join(", ")} · ${md(subj(c))}`);
    L.push("");
  }
  return L.join("\n");
}
const anchor = (s) => s.toLowerCase().replace(/[^\w\- ]/g, "").replace(/ /g, "-");

// ---------- RULES.md
function blame(file) {
  const lines = [], meta = new Map();
  let cur = null;
  for (const ln of git(["blame", "--line-porcelain", "HEAD", "--", file]).split("\n")) {
    if (/^[0-9a-f]{40} /.test(ln)) { cur = { h: ln.slice(0, 40) }; continue; }
    if (!cur) continue;
    if (ln.startsWith("author-time ")) cur.t = +ln.slice(12);
    else if (ln.startsWith("\t")) { lines.push({ ...cur, text: ln.slice(1) }); cur = null; }
  }
  return lines;
}
const heading = (s) => s.replace(/^#+\s*/, "").replace(/\s*\((Seth|forms\.jsx|settings\.jsx|mhealth|magents|the design|Dec)[^)]*\)\s*$/i, "").replace(/\s*\(Seth,.*$/, "");
// a rule is a top-level bullet with its continuation lines, or a paragraph; sub-bullets belong to their bullet
function units(lines, level) {
  const out = [];
  let sec = "", u = null;
  const close = () => { if (u) out.push(u); u = null; };
  for (const l of lines) {
    const h = l.text.match(/^(#{1,4})\s/);
    if (h) { close(); if (h[1].length <= level) sec = heading(l.text); continue; }
    if (!l.text.trim()) { close(); continue; }
    if (/^[-*] /.test(l.text) || !u) { close(); u = { sec, lines: [l] }; continue; }
    u.lines.push(l);
  }
  close();
  return out.filter((x) => x.sec);
}
const unitName = (u) => {
  const s = u.lines.map((l) => l.text.trim()).join(" ").replace(/^[-*]\s+/, "");
  const b = s.match(/^\*\*(.+?)\*\*\s*(.*)$/);
  return b ? `**${md(b[1].replace(/[.:]$/, ""), true)}** ${md(cut(b[2], 120), true)}` : md(cut(s, 150), true);
};
function sectionsOf(text, level) { // line number (1-based) → heading
  const at = [];
  let sec = "(top)";
  text.split("\n").forEach((l, i) => { const h = l.match(/^(#{1,4})\s/); if (h && h[1].length <= level) sec = heading(l); at[i + 1] = sec; });
  return at;
}
function history(file, level) {
  const out = [];
  for (const rec of git(["log", "--no-merges", "--format=%x1e%H", "--numstat", "--", file]).split("\x1e").slice(1)) {
    const [h, ...rest] = rec.trim().split("\n"), c = C.get(h);
    const ns = rest.find((x) => x.endsWith("\t" + file)), [add, del] = ns ? ns.split("\t").map(Number) : [0, 0];
    const show = (rev) => { try { return git(["show", `${rev}:${file}`]); } catch { return ""; } };
    const now = sectionsOf(show(h), level), was = sectionsOf(show(h + "^"), level), secs = new Set();
    for (const m of git(["show", "--format=", "-U0", h, "--", file]).matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)) {
      const [, a, b = "1", cc, d = "1"] = m;
      if (+d > 0) for (let i = +cc; i < +cc + +d; i++) now[i] && secs.add(now[i]);
      else for (let i = +a; i < +a + +b; i++) was[i] && secs.add(was[i]);
    }
    out.push({ c, add, del, secs: [...secs] });
  }
  return out;
}
function rules() {
  const R = blame("DESIGN-RULES.md"), H = blame("HANDOFF.md");
  const ru = units(R, 2), hu = units(H, 3);
  const created = C.get(git(["log", "--diff-filter=A", "--format=%H", "--", "DESIGN-RULES.md"]).trim().split("\n").pop());
  const when = (u) => { const ts = u.lines.map((l) => l.t), lo = Math.min(...ts), hi = Math.max(...ts), last = u.lines.find((l) => l.t === hi);
    return { lo, hi, last }; };
  const L = [
    "# Every rule and every spec section, and when each changed",
    "",
    GEN("`git blame` on DESIGN-RULES.md and HANDOFF.md, and every commit to either"),
    "",
    `**DESIGN-RULES.md didn't exist at either handoff:** it began on ${short(created.t)} (${link(created.h)}), the day after the Dec 2 handoff, so every rule in it is new to engineering. Read all of it; the dates below say what moved most recently. HANDOFF.md is the spec: rewritten from the code on Dec 18 and checked against it on every refresh (\`tools/review/doccheck.js\`).`,
    "",
    "**Since** is the oldest line of the rule still standing (a rule rewritten whole shows the day it was rewritten); **last changed** is its newest line, with the commit that wrote it.",
    "",
    "- [Every rule in DESIGN-RULES.md](#every-rule-in-design-rulesmd)",
    "- [Every change to DESIGN-RULES.md, newest first](#every-change-to-design-rulesmd-newest-first)",
    "- [Every section of HANDOFF.md](#every-section-of-handoffmd)",
    "- [Every change to HANDOFF.md, newest first](#every-change-to-handoffmd-newest-first)",
    "",
    "## Every rule in DESIGN-RULES.md",
    "",
  ];
  const mark = (w) => (w.lo > DEC2_T ? "new" : w.hi > DEC2_T ? "changed" : "");
  let sec = null;
  for (const u of ru) {
    if (u.sec !== sec) { sec = u.sec; L.push("", `### ${sec}`, "", "| Rule | Since | Last changed |", "|---|---|---|"); }
    const w = when(u);
    L.push(`| ${unitName(u)} | ${short(w.lo)} | ${short(w.hi)} · ${link(w.last.h)} |`);
  }
  L.push("", "## Every change to DESIGN-RULES.md, newest first", "", "| Day | Commit | What changed | Sections it touched | Lines |", "|---|---|---|---|---|");
  for (const x of history("DESIGN-RULES.md", 2)) L.push(`| ${short(x.c.t)} | ${link(x.c.h)} | ${md(cut(x.c.s, 220), true)} | ${md(x.secs.join("; "), true)} | +${x.add} −${x.del} |`);
  L.push("", "## Every section of HANDOFF.md", "", "The spec's sections, in order, with when their text came in and last changed. **Since Dec 2** says whether a section came in after the Dec 2 handoff (new) or changed after it (changed).", "", "| Section | Since | Last changed | Since Dec 2 |", "|---|---|---|---|");
  const hs = new Map();
  for (const u of hu) { const w = when(u), s = hs.get(u.sec) || { lo: Infinity, hi: 0, last: null }; s.lo = Math.min(s.lo, w.lo); if (w.hi > s.hi) { s.hi = w.hi; s.last = w.last; } hs.set(u.sec, s); }
  for (const [s, w] of hs) L.push(`| ${md(s, true)} | ${short(w.lo)} | ${short(w.hi)} · ${link(w.last.h)} | ${mark(w)} |`);
  L.push("", "## Every change to HANDOFF.md, newest first", "", "| Day | Commit | What changed | Sections it touched | Lines |", "|---|---|---|---|---|");
  for (const x of history("HANDOFF.md", 3)) L.push(`| ${short(x.c.t)} | ${link(x.c.h)} | ${md(cut(subj(x.c), 220), true)} | ${md(x.secs.join("; "), true)} | +${x.add} −${x.del} |`);
  return { text: L.join("\n") + "\n", nRules: ru.length, nNew: ru.filter((u) => when(u).lo > DEC2_T).length };
}

// ---------- COMPONENTS.md
// [name, group, functions [file in source/src, name], classes (a line naming one counts), whole files]
const show = (n) => "." + n.replace(/\[a-z0-9-\]\+/g, "…").replace(/\(([^)]*)\)/g, "($1)");
const named = (re, names) => Object.assign(re, { names });
const cls = (...names) => named(new RegExp(`(^|[^a-zA-Z0-9-])(${names.join("|")})(?![a-zA-Z0-9-])`), names.map(show));
// a plain word (tip, ff): only as a selector or a className's first class, never in a sentence
const sel = (...names) => named(new RegExp(`[.'"\`](${names.join("|")})(?![a-zA-Z0-9-])`), names.map(show));
const or = (...res) => named(new RegExp(res.map((r) => r.source).join("|")), res.flatMap((r) => r.names || []));
const MAP = [
  ["Column", "Charts", [["open-charts.jsx", "MonthlyBars"], ["open-charts.jsx", "Bars"]]],
  ["StackedColumn", "Charts", [["open-charts.jsx", "Bars"], ["open-charts.jsx", "ByKind"]]],
  ["Line", "Charts", [["open-charts.jsx", "MonthlyLine"], ["open-charts.jsx", "PaceLine"], ["visuals.jsx", "ExpansionLines"]]],
  ["HorizontalBars", "Charts", [["chat.jsx", "TickRows"], ["open-charts.jsx", "Segments"]]],
  ["DailyTicks", "Charts", [["chat.jsx", "TrendPlot"]]],
  ["TickBar", "Charts", [["chat.jsx", "TicksPlot"], ["visuals.jsx", "BookedTicks"]]],
  ["Ring", "Charts", [["chat.jsx", "RingPlot"], ["visuals.jsx", "WinRings"], ["health.jsx", "ScoreRing"]]],
  ["Ruler", "Charts", [["visuals.jsx", "DemoRuler"]]],
  ["Range", "Charts", [["visuals.jsx", "TtvLollipop"]]],
  ["Area", "Charts", [["visuals.jsx", "LogosArea"]]],
  ["Heatmap", "Charts", [["health.jsx", "Heatmap"], ["health.jsx", "HeatKey"]], cls("hm-[a-z0-9-]+")],
  ["Tooltip", "Charts", [["visuals.jsx", "TipBody"], ["visuals.jsx", "DescTip"], ["open-charts.jsx", "DotTip"]], or(sel("tip"), cls("tip-[a-z0-9-]+"))],
  ["MetricTile", "Data", [["App.jsx", "MetricTile"], ["mhome.jsx", "MKeys"]], cls("mtile")],
  ["GoalTiles", "Data", [["App.jsx", "KeyMetrics"], ["mhome.jsx", "MGoals"]], cls("k-hero", "k-hero-in", "kslot", "mhm-goals", "is-goals")],
  ["Card", "Surfaces", [["App.jsx", "ArrChart"]], or(named(/\.(card|surface)(?![a-zA-Z0-9-])|className="card[ "]/, [".card", ".surface"]), cls("card-head", "card-head-r", "card-foot"))],
  ["Deck", "Cards", [["teams.jsx", "DeckCover"], ["files.jsx", "DeckView"]], cls("tm-deck-[a-z0-9-]+")],
  ["Toast", "Chat", [["chat.jsx", "Toast"]], cls("chat-toast", "chat-toast-[a-z0-9-]+")],
  ["Button", "Actions", [], cls("rt-b", "cc-btn", "rt-see")],
  ["NorthRead", "Voice", [["teams.jsx", "TeamRead"]], cls("tm-lead", "tm-read")],
  ["SectionHeading", "Voice", [["teams.jsx", "Sec"], ["mteam.jsx", "Sec"]], cls("dh-s", "dh-sec", "dp-sec")],
  ["ListRow", "Lists", [["goals.jsx", "NeedRow"]], cls("nd-(a|f|in|w|x|sz|sz-in)")],
  ["TickRows", "Lists", [["teams.jsx", "Channels"], ["chat.jsx", "TickRows"]]],
  ["Checkbox", "Lists", [["teams.jsx", "DealSteps"], ["actions.jsx", "Check"]], cls("rx-chk", "dp-tick", "dp-steps")],
  ["WorkList", "Lists", [["work.jsx", "WorkRows"], ["work.jsx", "ProgTile"], ["mwork.jsx", "MWork"]]],
  ["NeedsYou", "Cards", [["goals.jsx", "NeedsYou"]], cls("nd-[a-z0-9-]+")],
  ["Calendar", "Cards", [["meetings.jsx", "Meetings"], ["mday.jsx", "MCal"], ["mday.jsx", "CalHead"], ["mday.jsx", "WeekStrip"], ["mday.jsx", "WeekCols"], ["mday.jsx", "MonthGrid"]], cls("mg-left", "mg-left-b", "mg-main")],
  ["MonthSoFar", "Cards", [["field.jsx", "Score"]], cls("fd-score", "fd-score-top", "fd-sc", "fd-huge", "fd-ltip", "fd-sty-note")],
  ["TheirSide", "Cards", [["teams.jsx", "TheirSide"]]],
  ["ChatHome", "Chat", [["chat.jsx", "NewLive"]], cls("ch-new", "chat-empty", "chat-new-h", "chat-sugs", "chat-newfill")],
  ["Thread", "Chat", [], cls("ch-msg", "chat-list", "ch-text", "ch-caret")],
  ["ConversationList", "Chat", [["chat.jsx", "ChatsRail"]], cls("chs-[a-z0-9-]+")],
  ["Answer", "Chat", [["chat.jsx", "Answer"]], cls("ch-north-msg", "ch-north-body", "ch-update", "ch-opts")],
  ["AnswerActions", "Chat", [["chat.jsx", "AgentActs"], ["chat.jsx", "ActBtn"], ["chat.jsx", "ActIcon"]], cls("ch-acts", "ch-act-l", "ch-menu", "ch-move-done", "ch-later")],
  ["DraftCard", "Chat", [["asks.jsx", "MeetCard"], ["asks.jsx", "SendCard"], ["asks.jsx", "PlanCard"]], cls("plc", "plc-[a-z0-9-]+")],
  ["GoogleChat", "Chat", [], cls("ch-gc", "gc-[a-z0-9-]+"), ["gchat.jsx"]],
  ["ChatBar", "Chat", [["App.jsx", "Composer"]], cls("chat-compose", "chat-input", "chat-ctx", "chat-voice", "chat-wave", "home-ask")],
  ["Sidebar", "Surfaces", [["App.jsx", "Sidebar"], ["chat.jsx", "syncRail"], ["chat.jsx", "sideOver"]], named(/\.side(?![a-zA-Z0-9-])|"side"|(^|[^a-z-])(side-(rail|over|open|leaving|home|foot|head)|nav-(row|sec|list))(?![a-z0-9-])/, [".side", ".side-rail", ".side-over", ".side-open", ".side-leaving", ".side-home", ".side-foot", ".side-head", ".nav-row", ".nav-sec", ".nav-list"])],
  ["TopBar", "Phone", [], cls("nmc-top", "mwk-bar", "mwk-top")],
  ["Menu", "Phone", [["mobile.jsx", "Menu"]]],
  ["Sheet", "Phone", [], cls("msheet", "msheet-[a-z0-9-]+", "mx-sheet")],
  ["FileTiles", "Cards", [["dept.jsx", "FileTile"]], cls("fl-grid", "fl-tile", "fl-thumb", "fl-go", "fl-f")],
  ["RoutineCard", "Cards", [["routines.jsx", "RoutineCard"], ["routines.jsx", "RoutineSheet"], ["agents-team.jsx", "RoutineTiles"], ["mchat.jsx", "RoutineCard"]], cls("rt-prev", "rt-row", "rt-form", "rt-sheet", "rt-acts", "agt-tiles")],
  ["Field", "Fields", [["forms.jsx", "Field"]], or(sel("ff"), cls("ff-[a-z0-9-]+"))],
];
const KINDS = { EmailField: "Field", PhoneField: "Field", AmountField: "Field", SelectField: "Field" }; // the Field's kinds: one component, one history

// a function's lines today: from its declaration to the line before the next top-level declaration or comment
function range(file, name) {
  const p = path.join(ROOT, "source/src", file);
  if (!fs.existsSync(p)) die(`${file} isn't in source/src (the map names it for ${name}): fix MAP`);
  const L = fs.readFileSync(p, "utf8").split("\n"), re = new RegExp(`^(export )?(default )?(async )?(function|const|let) ${name}\\b`);
  const a = L.findIndex((l) => re.test(l));
  if (a < 0) die(`${name} isn't declared in ${file} any more: fix MAP`);
  let b = a + 1;
  while (b < L.length && !/^(export |function |const |let |class |import |\/\/|\/\*)/.test(L[b])) b++;
  return [a + 1, b];
}
function components() {
  const ds = fs.readFileSync(path.join(ROOT, "source/src/ds.jsx"), "utf8"), types = ds.slice(ds.indexOf("export const TYPES"));
  const shown = [...types.matchAll(/^ {2}([A-Za-z]+): \[/gm)].map((m) => m[1]);
  const missing = shown.filter((n) => !MAP.some((m) => m[0] === n) && !KINDS[n]);
  if (missing.length) die(`the design system shows ${missing.join(", ")} with no entry in MAP: add where it lives`);
  // every product patch once, for the class lines
  const lines = new Map(); // hash → changed lines
  for (const rec of git(["log", "--no-merges", "-p", "-U0", "--format=%x1e%H", "--", "source/src", ":!*.b64", ":!source/src/ds.jsx"]).split("\x1e").slice(1)) {
    const nl = rec.indexOf("\n");
    lines.set(rec.slice(0, nl), rec.slice(nl).split("\n").filter((l) => /^[+-](?![+-]{2} )/.test(l)).map((l) => l.slice(1)));
  }
  const rows = [];
  for (const [name, group, fns, re, files = []] of MAP) {
    const hs = new Set();
    // one git log per function: several -L ranges in one file trip an assertion in git's line-log.c as they meet going back
    for (const [f, n] of fns) {
      const [a, b] = range(f, n);
      for (const h of git(["log", "--no-merges", "-s", "--format=%x1e%H", "-L", `${a},${b}:source/src/${f}`]).split("\x1e").map((x) => x.trim()).filter(Boolean)) hs.add(h);
    }
    if (re) for (const [h, ls] of lines) if (ls.some((l) => re.test(l))) hs.add(h);
    for (const f of files) for (const h of git(["log", "--no-merges", "--format=%H", "--", `source/src/${f}`]).split("\n").filter(Boolean)) hs.add(h);
    const list = [...hs].map((h) => C.get(h)).filter(Boolean).sort((a, b) => b.t - a.t);
    const kinds = Object.keys(KINDS).filter((k) => KINDS[k] === name);
    rows.push({ name, group, fns, re, files, list, kinds, readme: fs.existsSync(path.join(ROOT, `design-system/project/components/${name}/README.md`)) });
  }
  const where = (r) => [...r.fns.map(([f, n]) => `\`${f}\` ${n}`), ...r.files.map((f) => `\`${f}\` (the whole file)`), ...(r.re ? [`any line naming ${r.re.names.map((n) => "`" + n + "`").join(", ")}`] : [])].join(", ");
  const since = (r) => r.list.filter((c) => c.t > DEC2_T).length;
  const GROUPS = ["Charts", "Data", "Surfaces", "Cards", "Actions", "Voice", "Lists", "Chat", "Phone", "Fields"];
  rows.sort((a, b) => GROUPS.indexOf(a.group) - GROUPS.indexOf(b.group));
  const L = [
    "# Every component, and every change to it",
    "",
    GEN("`git log -L` on each component's functions as they are today, and every commit whose changed lines name its classes"),
    "",
    `The components are the ones North, taken apart shows (\`source/src/ds.jsx\` \`TYPES\`), each the product's own code. A change counts for a component when it changed the component's function or a line naming its class, so a change to the stylesheet (\`shell.html\`) shows up too. Each list runs newest first; the line **— Dec 2 handoff —** marks what engineering had then. The first entry of an older component is the first handoff (Nov 18): the code as it was then. Each component's README (its props, how it behaves, what's off the rules today) is linked from its name.`,
    "",
    "| Component | Group | Changes since Dec 2 | All changes | Last changed |",
    "|---|---|---|---|---|",
    ...rows.map((r) => `| [${r.name}](#${r.name.toLowerCase()})${r.kinds.length ? ` (and ${r.kinds.join(", ")})` : ""} | ${r.group} | ${since(r)} | ${r.list.length} | ${r.list[0] ? short(r.list[0].t) : ""} |`),
    "",
  ];
  for (const r of rows) {
    L.push(`## ${r.name}`, "");
    L.push(`${r.group}${r.kinds.length ? `; its kinds ${r.kinds.join(", ")} are the same component` : ""}. Lives in ${where(r)}.${r.readme ? ` [Its README](../../design-system/project/components/${r.name}/README.md).` : ""} ${plural(since(r), "change")} since the Dec 2 handoff, ${r.list.length} in all.`, "");
    let marked = false;
    for (const c of r.list) {
      if (!marked && c.t <= DEC2_T) { L.push("- **— Dec 2 handoff —**"); marked = true; }
      L.push(`- ${short(c.t)} · ${link(c.h)} ${md(subj(c))}`);
    }
    L.push("");
  }
  // every product file
  const files = new Map();
  for (const c of commits) for (const f of c.files) if (f.startsWith("source/src/") && !f.endsWith(".b64")) { const x = files.get(f) || { all: 0, since: 0, last: 0, first: c.t }; x.all++; if (c.t > DEC2_T) x.since++; x.last = Math.max(x.last, c.t); files.set(f, x); }
  L.push("## Every source file", "", "Every file in `source/src` that's still there, by how much it changed since the Dec 2 handoff. **New** files came in after Dec 2. `git log --reverse " + DEC2.slice(0, 7) + "..main -- <file>` lists a file's changes.", "", "| File | Changes since Dec 2 | All changes | Last changed |", "|---|---|---|---|");
  for (const [f, x] of [...files].filter(([f]) => fs.existsSync(path.join(ROOT, f))).sort((a, b) => b[1].since - a[1].since || b[1].all - a[1].all))
    L.push(`| \`${f.replace("source/src/", "")}\`${x.first > DEC2_T ? " **new**" : ""} | ${x.since} | ${x.all} | ${short(x.last)} |`);
  return { text: L.join("\n") + "\n", n: rows.length };
}

// ---------- TOKENS.md
function rootTokens(text) { // every top-level :root block (one inside a media query is indented, and isn't the token's value)
  const out = new Map();
  for (const m of text.matchAll(/^:root\s*\{/gm)) {
    const end = text.indexOf("\n}", m.index), one = text.indexOf("}", m.index), body = text.slice(m.index, one < text.indexOf("\n", m.index) ? one : end).replace(/\/\*[\s\S]*?\*\//g, "");
    for (const t of body.matchAll(/--([a-z0-9-]+)\s*:\s*([^;}]+)[;}]/g)) out.set(t[1], t[2].trim().replace(/\s+/g, " "));
  }
  return out;
}
const val = (v) => (v.length > 70 ? "`" + v.slice(0, 60) + "…`" : "`" + v + "`").replace(/\|/g, "\\|");
function tokens() {
  const file = "source/src/shell.html", cache = new Map();
  const at = (rev) => { if (!cache.has(rev)) { let t = ""; try { t = git(["show", `${rev}:${file}`]); } catch {} cache.set(rev, rootTokens(t)); } return cache.get(rev); };
  const ev = []; // { c, name, from, to }
  for (const h of git(["log", "--no-merges", "--reverse", "--format=%H", "--", file]).split("\n").filter(Boolean)) {
    const now = at(h), was = h === FIRST ? new Map() : at(h + "^"), c = C.get(h);
    for (const [k, v] of now) if (was.get(k) !== v) ev.push({ c, name: k, from: was.get(k), to: v });
    for (const [k, v] of was) if (!now.has(k)) ev.push({ c, name: k, from: v, to: undefined });
  }
  const cur = at("HEAD");
  const L = [
    "# Every token and every timing, and how each changed",
    "",
    GEN("every commit to `source/src/shell.html` read for its `:root` tokens, and every commit to `design-system/project/motion.json`"),
    "",
    "The tokens are the stylesheet's `:root` (`source/src/shell.html`): colours, the hierarchy's words, type and space, surfaces. `lib.js` `C` names the same colours for code (`tools/review/tokens.js` checks they agree). Every timing lives in `source/src/motion-spec.js`, written out as `design-system/project/motion.json`.",
    "",
    "## Every token now",
    "",
    "| Token | Value | Since | Last changed |",
    "|---|---|---|---|",
  ];
  for (const [k, v] of cur) {
    const mine = ev.filter((e) => e.name === k), first = mine.filter((e) => e.from === undefined).pop() || mine[0], last = mine[mine.length - 1];
    L.push(`| \`--${k}\` | ${val(v)} | ${first ? short(first.c.t) + (first.c.t > DEC2_T ? " **new**" : "") : ""} | ${last ? `${short(last.c.t)} · ${link(last.c.h)}` : ""} |`);
  }
  L.push("", "## Every token change, newest first", "", "| Day | Token | Was | Now | Commit |", "|---|---|---|---|---|");
  let prev = null; // a commit's subject once, on its first row
  for (const e of [...ev].reverse()) if (e.c.h !== FIRST) { L.push(`| ${short(e.c.t)} | \`--${e.name}\` | ${e.from === undefined ? "(new)" : val(e.from)} | ${e.to === undefined ? "(removed)" : val(e.to)} | ${link(e.c.h)}${e.c === prev ? "" : " " + md(cut(e.c.s, 140), true)} |`); prev = e.c; }
  // timings
  const mf = "design-system/project/motion.json", tok = (rev) => { try { return new Map(JSON.parse(git(["show", `${rev}:${mf}`])).tokens.map((t) => [t.key, t])); } catch { return new Map(); } };
  const tv = (t) => Object.entries(t).filter(([k]) => !["key", "label", "targets", "type", "source", "where"].includes(k)).map(([k, v]) => `${k} ${JSON.stringify(v)}`).join(", ");
  const te = [];
  for (const h of git(["log", "--no-merges", "--reverse", "--format=%H", "--", mf]).split("\n").filter(Boolean)) {
    const now = tok(h), was = tok(h + "^"), c = C.get(h);
    for (const [k, t] of now) if (!was.has(k) || tv(was.get(k)) !== tv(t)) te.push({ c, k, label: t.label, from: was.has(k) ? tv(was.get(k)) : undefined, to: tv(t) });
    for (const [k, t] of was) if (!now.has(k)) te.push({ c, k, label: t.label, from: tv(t), to: undefined });
  }
  const nowT = tok("HEAD"), firstT = te.length ? te[0].c : null;
  L.push("", "## Every timing now", "", `${nowT.size} timings. motion.json began on ${firstT ? short(firstT.t) : "?"} (${firstT ? link(firstT.h) : ""}); before that each timing was typed in its component, and the day-by-day list says when one changed.`, "", "| Timing | What it times | Value |", "|---|---|---|");
  for (const [k, t] of nowT) L.push(`| \`${k}\` | ${md(t.label || "", true)} | ${md("`" + tv(t) + "`", true)} |`);
  L.push("", "## Every timing change, newest first", "", "| Day | Timing | Was | Now | Commit |", "|---|---|---|---|---|");
  for (const e of [...te].reverse()) if (e.c !== firstT || e.from !== undefined) L.push(`| ${short(e.c.t)} | \`${e.k}\` ${md(e.label || "", true)} | ${e.from === undefined ? "(new)" : "`" + e.from + "`"} | ${e.to === undefined ? "(removed)" : "`" + e.to + "`"} | ${link(e.c.h)} |`);
  return { text: L.join("\n") + "\n", n: cur.size, changes: ev.filter((e) => e.c.h !== FIRST).length, timings: nowT.size };
}

// ---------- write
fs.mkdirSync(OUT, { recursive: true });
const r = rules(), k = components(), t = tokens();
fs.writeFileSync(path.join(OUT, "DAYS.md"), days() + "\n");
fs.writeFileSync(path.join(OUT, "RULES.md"), r.text);
fs.writeFileSync(path.join(OUT, "COMPONENTS.md"), k.text);
fs.writeFileSync(path.join(OUT, "TOKENS.md"), t.text);
console.log(`docs/changes: ${commits.length} changes by day, ${r.nRules} rules (${r.nNew} new since Dec 2), ${k.n} components, ${t.n} tokens (${t.changes} changes), ${t.timings} timings`);
