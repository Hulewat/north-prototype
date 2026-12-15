// The code behind every page of "North, taken apart", for its chat (K, then a question): each component's and each part's real
// source, cut from source/src at the lines its README and parts.json point to, plus the data it draws from. Written to
// design-system/case/kit/code.js as window.DSCODE = { "<page id>": [{ name, file, from, to, lang, code, kind, url }] }.
//   node tools/ds/case-code.js            (refresh.sh runs it after case-kit.py; needs typescript on NODE_PATH)
const fs = require("fs"), path = require("path");
const ts = require("typescript");
const ROOT = path.resolve(__dirname, "../.."), SRC = path.join(ROOT, "source/src"), CASE = path.join(ROOT, "design-system/case");
const GH = "https://github.com/Hulewat/north-prototype/blob/main/source/src/";
const MAX = 200, MAX_DATA = 600; // lines: a component longer than this is cut where its element ends; data runs longer

global.window = {}; eval(fs.readFileSync(path.join(CASE, "kit/data.js"), "utf8")); const DS = window.DS;
const PARTS = JSON.parse(fs.readFileSync(path.join(CASE, "parts.json"), "utf8")).parts;

// the data each page draws from, where the component's own code doesn't name it (the Calendar's element reads the week through hooks)
const DATA = { "c-Calendar": [["meetings.jsx", "MEETINGS"], ["meetings.jsx", "TYPES"]] };

const files = {}; const load = (f) => { if (files[f]) return files[f]; const p = path.join(SRC, f); if (!fs.existsSync(p)) return null; const text = fs.readFileSync(p, "utf8");
  const sf = /\.(jsx?|mjs)$/.test(f) ? ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX) : null; return (files[f] = { text, lines: text.split("\n"), sf }); };
const lineOf = (sf, pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
const span = (sf, n) => [lineOf(sf, n.getStart(sf)), lineOf(sf, n.getEnd())];
const nameOf = (n) => { if (ts.isFunctionDeclaration(n) || ts.isClassDeclaration(n)) return n.name && n.name.text;
  if (ts.isVariableStatement(n)) { const d = n.declarationList.declarations[0]; return d && ts.isIdentifier(d.name) ? d.name.text : null; } return null; };
const cut = (F, a, b, cap) => { const end = Math.min(b, a + cap - 1); let code = F.lines.slice(a - 1, end).join("\n"); const ind = Math.min(...code.split("\n").filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
  if (ind > 0) code = code.split("\n").map((l) => l.slice(ind)).join("\n"); if (end < b) code += `\n// … continues to L${b}`; return { code, from: a, to: end }; };

// top-level consts that hold plain data (an object or an array literal), by name
const dataDecls = (F) => { if (F._data) return F._data; const m = {}; F.sf.statements.forEach((s) => { if (!ts.isVariableStatement(s)) return; s.declarationList.declarations.forEach((d) => {
    let i = d.initializer; while (i && (ts.isParenthesizedExpression(i) || ts.isAsExpression(i) || ts.isSatisfiesExpression?.(i))) i = i.expression;
    if (!ts.isIdentifier(d.name) || !i || !(ts.isObjectLiteralExpression(i) || ts.isArrayLiteralExpression(i))) return;
    if (ts.isArrayLiteralExpression(i) && i.elements.length <= 4 && i.elements.every((e) => ts.isNumericLiteral(e))) return; /* an easing curve, not data */
    m[d.name.text] = s; }); }); return (F._data = m); };

function jsAt(f, F, line) {
  const sf = F.sf, pos = sf.getPositionOfLineAndCharacter(line - 1, (F.lines[line - 1] || "").search(/\S|$/));
  const top = sf.statements.find((s) => s.getStart(sf) <= pos && pos < s.getEnd()); if (!top) return null;
  const [a, b] = span(sf, top), name = nameOf(top);
  let node = top;
  if (b - a + 1 > MAX) { // a big component: the element or statement that starts on the linked line, inside it
    let best = null; const walk = (n) => { if (n.getStart(sf) <= pos && pos < n.getEnd()) { if (lineOf(sf, n.getStart(sf)) === line && !best) best = n; n.forEachChild(walk); } };
    top.forEachChild(walk); node = best || top; }
  const [na, nb] = span(sf, node), c = cut(F, na, nb, MAX);
  if (node !== top && name) c.code = `// inside ${name} (${f} L${a})\n` + c.code;
  // the plain data it names, from the same file
  const ids = new Set(); const grab = (n) => { if (ts.isIdentifier(n)) ids.add(n.text); n.forEachChild(grab); }; grab(node);
  const dd = dataDecls(F), data = [...ids].filter((k) => dd[k] && dd[k] !== top).map((k) => dataSnip(f, k)).filter(Boolean);
  return { snip: { name: name || path.basename(f), file: f, ...c, lang: "jsx", kind: "code" }, data };
}
// a literal that needs nothing else is also given as JSON, so the chat can hand it over as a .json
const vm = require("vm");
const asJson = (s, k) => { const d = s.declarationList.declarations.find((x) => x.name.text === k); if (!d || !d.initializer) return undefined;
  try { const v = vm.runInNewContext("(" + d.initializer.getText() + ")", Object.create(null), { timeout: 200 }); const j = JSON.stringify(v); return j && j.length > 2 ? v : undefined; } catch { return undefined; } };
function dataSnip(f, k) { const F = load(f); if (!F || !F.sf) return null; const s = dataDecls(F)[k]; if (!s) return null; const [a, b] = span(F.sf, s);
  const r = { name: k, file: f, ...cut(F, a, b, MAX_DATA), lang: "jsx", kind: "data" }, j = asJson(s, k); if (j !== undefined) r.json = j; return r; }

// CSS in shell.html (or a .css): the rule at the line, then the other rules for the same selector (the README's "and N more")
const ruleAt = (F, line) => { let a = line, depth = 0, b = line; for (; b <= F.lines.length; b++) { const l = F.lines[b - 1]; depth += (l.match(/{/g) || []).length - (l.match(/}/g) || []).length; if (depth <= 0 && /}/.test(l)) break; } return [a, b]; };
function cssAt(f, F, line, sel) {
  const rules = [ruleAt(F, line)];
  if (sel) { const re = new RegExp(sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\w-])");
    for (let i = 1; i <= F.lines.length && rules.length < 10; i++) { const l = F.lines[i - 1]; if (i === line || !/^\s*[.#\w:\[*@][^{]*{/.test(l) || !re.test(l.split("{")[0])) continue; if (rules.some(([x, y]) => i >= x && i <= y)) continue; rules.push(ruleAt(F, i)); } }
  rules.sort((x, y) => x[0] - y[0]);
  const code = rules.map(([x, y]) => F.lines.slice(x - 1, y).join("\n").trim()).join("\n");
  return { snip: { name: sel || path.basename(f), file: f, from: rules[0][0], to: rules[0][1], rules: rules.length, code, lang: "css", kind: "code" }, data: [] };
}

function snipFor(f, line, label) {
  const F = load(f); if (!F) return null;
  if (/\.svg$/.test(f)) return { snip: { name: path.basename(f), file: f, from: 1, to: F.lines.length, code: F.text.trim(), lang: "svg", kind: "code" }, data: [] };
  if (/\.(html|css)$/.test(f)) { const sel = (label.match(/`([^`]+)`/) || [])[1]; return cssAt(f, F, line, sel); }
  const r = jsAt(f, F, line); if (r && label) { const nm = label.split(" · ")[0].replace(/`/g, ""); if (nm && !/\.(jsx?|html|css)\b/.test(nm) && !/ L\d+$/.test(nm)) r.snip.name = nm; } return r;
}

const out = {};
const add = (id, refs) => { const list = [], seen = new Set();
  const push = (s) => { if (!s) return; const k = s.file + ":" + s.from + ":" + s.to; if (seen.has(k)) return; seen.add(k); s.url = GH + s.file + "#L" + s.from; list.push(s); };
  refs.forEach(([f, line, label]) => { let r; try { r = snipFor(f, line, label || ""); } catch (e) { console.warn(`case-code: no snippet for ${f} L${line} (${label || id}): ${e.message}`); return; } if (!r) return; push(r.snip); r.data.forEach(push); }); /* a line that no longer holds code (the file moved under it) is skipped and said, never fatal */
  (DATA[id] || []).forEach(([f, k]) => push(dataSnip(f, k)));
  list.sort((x, y) => (x.kind === "data") - (y.kind === "data")); /* the code first, then what it draws from */
  if (list.length) out[id] = list; };

DS.comps.forEach((c) => { const code = (c.readme || "").split("## Code")[1] || "";
  const refs = [...code.matchAll(/\[([^\]]+)\]\(https:\/\/github\.com\/Hulewat\/north-prototype\/blob\/main\/source\/src\/([^#)]+)#L(\d+)\)/g)].map((m) => [m[2], +m[3], m[1]]);
  add("c-" + c.id, refs); });
PARTS.forEach((p) => add(p.id, (p.code || []).filter((x) => x.file && x.file.startsWith("source/src/")).map((x) => [x.file.slice("source/src/".length), x.line, x.name])));

const body = "window.DSCODE = " + JSON.stringify(out).replace(/</g, "\\u003c") + ";\n";
fs.writeFileSync(path.join(CASE, "kit/code.js"), body);
const n = Object.values(out).reduce((s, l) => s + l.length, 0);
console.log(`code: ${Object.keys(out).length} pages, ${n} snippets, ${(body.length / 1024).toFixed(0)} KB`);
