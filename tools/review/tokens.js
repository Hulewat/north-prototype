// Colours come from the tokens, so one change reaches every copy (Seth, Dec 14: "connect components so one change does it to
// everything"). Fails when a colour that IS a token is typed as a hex in source/src (use C.<name> from lib.js), or when a CSS
// variable in shell.html and the lib.js token of the same name disagree. Lists every other hex still typed in, by count: each is
// a colour outside the system (a token it should be, or a token it should snap to; a design call, so it's listed, not changed).
//   node tools/review/tokens.js
const fs = require("fs"), path = require("path"); const SRC = path.join(__dirname, "../../source/src");
const lib = fs.readFileSync(path.join(SRC, "lib.js"), "utf8"), C = {}; (lib.match(/export const C = \{([\s\S]*?)\n\};/) || ["", ""])[1].replace(/(\w+):\s*"(#[0-9a-fA-F]{6})"/g, (_, k, v) => (C[k] = v.toLowerCase()));
const BY = {}; Object.entries(C).forEach(([k, v]) => (BY[v] = BY[v] || k));
const bad = [], other = {};
for (const f of fs.readdirSync(SRC).filter((f) => /\.(jsx|js)$/.test(f) && f !== "lib.js")) {
  fs.readFileSync(path.join(SRC, f), "utf8").split("\n").forEach((ln, i) => { const code = ln.replace(/\/\/.*$/, "");
    (code.match(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g) || []).forEach((h) => { h = h.toLowerCase(); if (BY[h]) bad.push(`${f}:${i + 1} ${h} is C.${BY[h]}`); else (other[h] = other[h] || []).push(`${f}:${i + 1}`); }); }); }
// shell.html's :root against lib.js: the same name must be the same colour
const css = fs.readFileSync(path.join(SRC, "shell.html"), "utf8"), root = (css.match(/:root\s*\{([\s\S]*?)\}/) || ["", ""])[1], mism = [];
const kebab = (k) => k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
Object.entries(C).forEach(([k, v]) => { const m = root.match(new RegExp(`--${kebab(k)}:\\s*(#[0-9a-fA-F]{6})`)); if (m && m[1].toLowerCase() !== v) mism.push(`--${kebab(k)} is ${m[1]} in shell.html, C.${k} is ${v} in lib.js`); });
const cssHex = (css.replace(/:root\s*\{[\s\S]*?\}/, "").match(/#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g) || []).length;
console.log(`tokens typed as hex: ${bad.length}${bad.length ? "" : " (good)"}`); bad.forEach((b) => console.log("  " + b));
console.log(`CSS and JS tokens that disagree: ${mism.length}`); mism.forEach((m) => console.log("  " + m));
const o = Object.entries(other).sort((a, b) => b[1].length - a[1].length);
console.log(`colours outside the tokens in .jsx/.js: ${o.reduce((n, [, w]) => n + w.length, 0)} uses of ${o.length} colours; in shell.html's CSS: ${cssHex} hex values outside :root`);
o.slice(0, 15).forEach(([h, w]) => console.log(`  ${h} ×${w.length}  ${w.slice(0, 3).join(", ")}${w.length > 3 ? " …" : ""}`));
process.exit(bad.length || mism.length ? 1 : 0);
