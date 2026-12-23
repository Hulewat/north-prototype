// Builds the case study's parts.json from parts.src.json, motion.json and DESIGN-RULES.md, so no timing or rule is copied by hand.
//   node tools/ds/case-build.mjs        (refresh.sh runs it after motion-tokens)
// A track in parts.src.json names where its timing comes from:
//   token: "open.expand"                        -> its duration and curve
//   start: number | token | [token, number…]    -> when it starts (summed); an intro token starts at its own "at"
//   win: [a, b]                                  -> the part of a draw it runs in (a draw's p goes 0 to 1 linearly)
//   steps + step (number or token)               -> a stagger: the last step starts (steps - 1) × step after the first
//   spring: token                                -> a spring, as [visual duration, bounce]
// A track with no token keeps its own at/dur/ease and must say where they live in "literal".
import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const CASE = path.join(ROOT, "design-system/case"), M = JSON.parse(fs.readFileSync(path.join(ROOT, "design-system/project/motion.json"), "utf8"));
const TOK = Object.fromEntries([...M.tokens, ...M.intro].map((t) => [t.key, t]));
const src = JSON.parse(fs.readFileSync(path.join(CASE, "parts.src.json"), "utf8"));
const val = (k) => { if (typeof k === "number") return k; const t = TOK[k]; if (!t) throw new Error(`no token ${k}`); return t.value ?? t.duration ?? t.visualDuration; };
const sum = (s) => (Array.isArray(s) ? s.reduce((a, k) => a + val(k), 0) : val(s));
const r4 = (v) => Math.round(v * 10000) / 10000;
const problems = [];
for (const p of src.parts) for (const tr of p.tracks) {
  if (tr.spring && !Array.isArray(tr.spring)) { const t = TOK[tr.spring]; tr.spring = [t.visualDuration, t.bounce]; tr.ease = `spring ${t.visualDuration}s, bounce ${t.bounce}`; tr.at = tr.start != null ? sum(tr.start) : tr.at ?? 0; tr.dur = 0; delete tr.start; continue; }
  if (!tr.token) { if (!tr.literal) problems.push(`${p.id}: "${tr.name}" has no token and no literal`); continue; }
  const t = TOK[tr.token]; if (!t) { problems.push(`${p.id}: unknown token ${tr.token}`); continue; }
  const D = t.duration ?? t.visualDuration, at0 = tr.start != null ? sum(tr.start) : t.at ?? tr.at ?? 0;
  let at = at0, dur = D;
  if (tr.win) { at = at0 + tr.win[0] * D; dur = (tr.win[1] - tr.win[0]) * D; }
  if (tr.stagger) { tr.spread = val(tr.stagger); tr.step = r4((tr.spread / (tr.steps - 1)) * dur * (1 - 0)); } // stag(): starts spread over this share of the window
  else if (tr.steps && tr.step != null) dur += (tr.steps - 1) * val(tr.step);
  if (tr.step != null && typeof tr.step === "string") tr.step = val(tr.step);
  if (tr.scaleFrom) tr.prop = tr.prop.replace(/scale [\d.]+/, `scale ${val(tr.scaleFrom)}`);
  tr.at = r4(at); tr.dur = r4(dur); tr.ease = tr.ease ?? t.ease; delete tr.start;
}
// the moves: what North does (open, ask, act, read, move around); each names its timings by token and they're resolved here
for (const mv of src.moves || []) mv.timings = mv.tokens.map((k) => { const t = TOK[k]; if (!t) { problems.push(`move ${mv.id}: unknown token ${k}`); return null; } return { key: k, label: t.label, type: t.type, duration: t.duration ?? t.visualDuration ?? null, value: t.value ?? null, ease: t.ease ?? null, bounce: t.bounce ?? null }; }).filter(Boolean);
// DESIGN-RULES.md, section by section; the ones about how we work (not what the product does) stay out
const SHORT = { "Additions to the house style": "House style", "Say the verb, North brings the rest": "Say the verb", "Desktop is not the phone, the other way round too": "Desktop and phone",
  "Every chart is live, decks included": "Live charts", "Picking a chart": "Picking a chart", "A list beside a chart says how it relates, and adds up": "Lists beside charts", "Team pages: same bones, each team's own heart": "Team pages" }; // the rail's names
const SKIP = ["Check as", "Build and verify", "Overrides", "Signature moments", "Compare against", "Phone"];
const md = fs.readFileSync(path.join(ROOT, "DESIGN-RULES.md"), "utf8").split(/^## /m).slice(1);
src.rules = md.map((sec) => { const [head, ...rest] = sec.split("\n"), title = head.split(" (")[0].trim(), body = rest.join("\n").trim();
  const items = []; let lead = [];
  for (const line of body.split("\n")) { if (/^- /.test(line)) items.push(line.slice(2).trim()); else if (/^\s+\S/.test(line) && items.length) items[items.length - 1] += " " + line.trim(); else if (line.trim()) lead.push(line.trim()); }
  return { short: SHORT[title] || title, id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), title, lead: lead.join(" "), items }; })
  .filter((r) => !SKIP.includes(r.title) && (r.items.length || r.lead));
// a code line is kept by its name: when the file has moved under it (lines added above), the line is found again by the name,
// the nearest match to where it was, so a link and its snippet never point at the wrong code
const REPO = path.join(CASE, "..", "..");
const reline = (o) => { if (!o || typeof o !== "object") return; if (Array.isArray(o)) return o.forEach(reline);
  if (typeof o.file === "string" && typeof o.line === "number" && typeof o.name === "string" && o.file.startsWith("source/")) {
    let L; try { L = fs.readFileSync(path.join(REPO, o.file), "utf8").split("\n"); } catch { return; }
    const toks = o.name.split(/[\s,/().]+/).filter((t) => t.length > 2 && !/^(the|open|close|before|lens|draws|s)$/i.test(t)), has = (i) => toks.some((t) => (L[i] || "").includes(t));
    if (!toks.length || has(o.line - 1)) return;
    let best = -1; for (let i = 0; i < L.length; i++) if (has(i) && (best < 0 || Math.abs(i + 1 - o.line) < Math.abs(best + 1 - o.line))) best = i;
    if (best >= 0) o.line = best + 1; return; } /* a name the file never spells (a component known by another name) keeps its line */
  Object.values(o).forEach(reline); };
reline(src.parts); reline(src.moves);
src.generated = "Built by tools/ds/case-build.mjs from parts.src.json, design-system/project/motion.json and DESIGN-RULES.md. Edit those, not this.";
fs.writeFileSync(path.join(CASE, "parts.json"), JSON.stringify(src, null, 2) + "\n");
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`parts.json: ${(src.moves || []).length} moves, ${src.parts.length} parts, ${src.parts.reduce((a, p) => a + p.tracks.length, 0)} tracks, ${src.rules.length} rule sections`);
