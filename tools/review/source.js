// source.js: what a script can read in the source itself, no browser (about 2 seconds; overnight, Dec 25). Usage: node tools/review/source.js
//  - one kind of apostrophe: words people read use the curly one (Sam’s), so North never wears two
//  - what people type is understood either way: a pattern that reads a question takes both (an iPhone types the curly one, a Mac the straight one)
//  - nothing the product doesn't use: a source file nothing imports is taken out (git keeps it), so engineers never build from it
// SRC=<dir> reads another copy of source/src (to prove a check on an older build)
const ts = require('typescript'), fs = require('fs'), path = require('path');
const dir = process.env.SRC || path.join(__dirname, '../../source/src'), files = fs.readdirSync(dir).filter((f) => /\.jsx?$/.test(f)), out = [];
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
for (const f of files) { if (/orb-shaders|orbgl/.test(f)) continue; const src = read(f); if (!src.includes("'")) continue;
  const sf = ts.createSourceFile(f, src, ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX), K = ts.SyntaxKind, at = (n) => `${f}:${sf.getLineAndCharacterOfPosition(n.getStart()).line + 1}`;
  const visit = (n) => {
    if ([K.StringLiteral, K.NoSubstitutionTemplateLiteral, K.TemplateHead, K.TemplateMiddle, K.TemplateTail, K.JsxText].includes(n.kind)) { const t = n.getText(), m = /.{0,24}[A-Za-z]\\?'(?=[A-Za-z]).{0,24}/.exec(t);
      if (m && !/^.(the a an to of|what whats when)/.test(t) && !/^["'`][^\s]*["'`]$/.test(t)) out.push(`a straight apostrophe in words people read (’): ${at(n)} "${m[0].replace(/\s+/g, ' ').trim()}"`);
      if ([K.TemplateMiddle, K.TemplateTail, K.JsxText].includes(n.kind) && /^\}?'(s|re|ll|ve|d|t)\b/.test(t)) out.push(`a straight apostrophe right after a name (’): ${at(n)} "${t.replace(/\s+/g, ' ').trim().slice(0, 30)}"`); // `${name}'s` (overnight, Dec 26)
      const p = !/(^|[\s(])'\w/.test(t.slice(1)) && /.{0,24}[a-z]s' (?=[\w$]).{0,20}/.exec(t.slice(1)); if (p) out.push(`a straight apostrophe in words people read (’): ${at(n)} "${p[0].trim()}"`); }
    if (n.kind === K.RegularExpressionLiteral && f !== 'lib.js') { const t = n.getText(); /* lib.js curl is the one that turns them */ // with every ['’] and every class that holds both taken out, a ' left over is read by itself
      const rest = t.replace(/\[[^\]]*\]/g, (c) => (c.includes("'") && !c.includes('’') ? "'" : '')); if (/[a-z)?|(]'|'[a-z?]/.test(rest)) out.push(`a pattern that only knows the straight apostrophe (use ['’]): ${at(n)} ${t.slice(0, 70)}`); }
    ts.forEachChild(n, visit); }; visit(sf); }
const roots = ['main.jsx', 'ds.jsx'], seen = new Set(), walk = (f) => { if (seen.has(f) || !files.includes(f)) return; seen.add(f); for (const m of read(f).matchAll(/(?:from\s*|import\s*\(?\s*)["']\.\/([^"']+)["']/g)) walk(/\.\w+$/.test(m[1]) ? m[1] : [`${m[1]}.jsx`, `${m[1]}.js`].find((x) => files.includes(x)) || m[1]); };
roots.forEach(walk); for (const f of files) if (!seen.has(f)) out.push(`nothing in the product uses this file: ${f}`);
if (out.length) { console.log(`${out.length} finding(s)\n${out.map((x) => '  - ' + x).join('\n')}`); process.exit(1); }
console.log(`Clean · ${files.length} files`);
