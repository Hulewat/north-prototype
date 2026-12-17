// Colours come from the tokens, so one change reaches every copy (Seth, Dec 14: "connect components so one change does it to
// everything"). Fails when a colour that IS a token is typed as a hex in source/src (use C.<name> from lib.js), or when a CSS
// variable in shell.html and the lib.js token of the same name disagree. Lists every other hex still typed in, by count: each is
// a colour outside the system (a token it should be, or a token it should snap to; a design call, so it's listed, not changed).
//   node tools/review/tokens.js
const fs = require("fs"), path = require("path"); const SRC = path.join(__dirname, "../../source/src");
const lib = fs.readFileSync(path.join(SRC, "lib.js"), "utf8"), C = {}; (lib.match(/export const C = \{([\s\S]*?)\n\};/) || ["", ""])[1].replace(/(\w+):\s*"(#[0-9a-fA-F]{6})"/g, (_, k, v) => (C[k] = v.toLowerCase()));
const BY = {}; Object.entries(C).forEach(([k, v]) => (BY[v] = BY[v] || k));
const bad = [], other = {};
const scan = (f, txt) => txt.split("\n").forEach((ln, i) => { const code = ln.replace(/\/\/.*$|\/\*.*?\*\//g, "");
  (code.match(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g) || []).forEach((h) => { h = h.toLowerCase(); if (BY[h] && f !== "shell.html" && !f.endsWith(".css")) bad.push(`${f}:${i + 1} ${h} is C.${BY[h]}`); else if (!BY[h]) (other[h] = other[h] || []).push(`${f}:${i + 1}`); }); });
for (const f of fs.readdirSync(SRC).filter((f) => /\.(jsx|js|css)$/.test(f) && f !== "lib.js")) scan(f, fs.readFileSync(path.join(SRC, f), "utf8"));
{ const sh = fs.readFileSync(path.join(SRC, "shell.html"), "utf8"); scan("shell.html", sh.replace(/:root\s*\{[\s\S]*?\}/, (m) => m.replace(/[^\n]/g, " "))); }
// a colour typed in more than twice, or in more than one file, has a job: it gets a name (Dec 15). One or two uses inside one
// drawing (Home's house, a gradient) stay where they are: the colour belongs to the drawing
const loose = Object.entries(other).filter(([, w]) => w.length > 2 || new Set(w.map((x) => x.split(":")[0])).size > 1);
// shell.html's :root against lib.js: the same name must be the same colour
const css = fs.readFileSync(path.join(SRC, "shell.html"), "utf8"), root = (css.match(/:root\s*\{([\s\S]*?)\}/) || ["", ""])[1], mism = [];
const kebab = (k) => k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
Object.entries(C).forEach(([k, v]) => { const m = root.match(new RegExp(`--${kebab(k)}:\\s*(#[0-9a-fA-F]{6})`)); if (m && m[1].toLowerCase() !== v) mism.push(`--${kebab(k)} is ${m[1]} in shell.html, C.${k} is ${v} in lib.js`); });
// the design system's tokens.json against shell.html's :root: a colour both name is the same colour (the system follows the product)
const dsj = JSON.parse(fs.readFileSync(path.join(__dirname, "../../design-system/project/tokens.json"), "utf8")), allRoot = [...css.matchAll(/:root\s*\{([\s\S]*?)\}/g)].map((m) => m[1]).join("\n");
const val = (n, k = 0) => { const m = allRoot.match(new RegExp(`--${n}:\\s*(#[0-9a-fA-F]{6}|var\\(--[\\w-]+\\))`)); if (!m) return null; const v = m[1].toLowerCase(), r = v.match(/^var\(--([\w-]+)\)$/); return r && k < 4 ? val(r[1], k + 1) : v; };
const dsv = (v, k = 0) => { const r = (v || "").toLowerCase().match(/^var\(--([\w-]+)\)$/); if (!r || k > 3) return (v || "").toLowerCase(); const t = dsj.color.tokens.find((x) => x.name === r[1]); return t ? dsv(t.value.light, k + 1) : v; };
dsj.color.tokens.forEach((t) => { const v = dsv(t.value.light), m = [null, val(t.name)]; if (m[1] && m[1] !== v) mism.push(`--${t.name} is ${m[1]} in shell.html, ${v} in the design system's tokens.json`); });
// the foundation's roles exist in both, so a component can always say var(--words) and mean the same thing everywhere
["words", "detail", "label", "move"].forEach((r) => { if (!new RegExp(`--${r}:`).test(allRoot)) mism.push(`--${r} (the hierarchy's role) is missing from shell.html :root`); if (!dsj.color.tokens.some((t) => t.name === r)) mism.push(`${r} (the hierarchy's role) is missing from tokens.json`); });
console.log(`tokens typed as hex: ${bad.length}${bad.length ? "" : " (good)"}`); bad.forEach((b) => console.log("  " + b));
console.log(`tokens that disagree (shell.html, lib.js, the design system): ${mism.length}`); mism.forEach((m) => console.log("  " + m));
const o = Object.entries(other).sort((a, b) => b[1].length - a[1].length);
console.log(`colours typed in more than twice or in more than one file, with no name: ${loose.length}`); loose.forEach(([h, w]) => console.log(`  ${h} ×${w.length}  ${w.slice(0, 3).join(", ")}${w.length > 3 ? " …" : ""}`));
console.log(`one-off colours inside one drawing (allowed): ${o.length - loose.length} colours, ${o.reduce((n, [, w]) => n + w.length, 0) - loose.reduce((n, [, w]) => n + w.length, 0)} uses`);
process.exit(bad.length || mism.length || loose.length ? 1 : 0);
