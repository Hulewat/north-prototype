#!/usr/bin/env node
// doccheck.js: the engineering spec (HANDOFF.md) never disagrees with the code (Seth, Dec 18: "is everything good to go for
// engineering?" It wasn't: the spec was written Dec 10, 360 changes earlier, and said navy was the text colour, berry was #b1042f
// and pointed 85 links at lines that had moved). Runs in tools/ds/refresh.sh before the public SPEC.md is cut from it, and every
// night. No model, no browser, under a second.
//   node tools/review/doccheck.js [file.md …]     (default: HANDOFF.md)
// It fails:
//   1. a link to a line number (source/src/x.jsx#L123): a link names its function or token instead, "[`file` · `Name`](path)"
//   2. a link to a file in the repo that isn't there
//   3. a link "[`file` · `Name`](…)" whose Name isn't in the file
//   4. a token row ("| `--name` | value | …") whose colour, type or step isn't what shell.html's :root says
//   5. a motion row naming a token from motion.json whose duration, curve or spring the row gets wrong, or a token that doesn't exist
//   6. retired things: the components viewer (killed Dec 15), "Edit it" (Dec 18), a tray Not now
//   7. an outside site the product sends people to that the spec never names (Seth, Dec 19: Settings linked Avatar Studio and
//      no engineer could find its code; "why didn't we have that in the first place")
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const files = process.argv.slice(2).length ? process.argv.slice(2) : ['HANDOFF.md'];
const shell = fs.readFileSync(path.join(ROOT, 'source/src/shell.html'), 'utf8');
const motion = JSON.parse(fs.readFileSync(path.join(ROOT, 'design-system/project/motion.json'), 'utf8'));
const MT = Object.fromEntries(motion.tokens.map((t) => [t.key, t]));

// the :root block's declarations, var() resolved
const rootBlock = shell.slice(shell.indexOf(':root {'), shell.indexOf('\n}', shell.indexOf(':root {')));
const DECL = {}; for (const m of rootBlock.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) if (!(m[1] in DECL)) DECL[m[1]] = m[2].trim();
const resolve = (v, n = 0) => { const m = /^var\((--[\w-]+)\)$/.exec(v || ''); return m && n < 5 ? resolve(DECL[m[1]], n + 1) : v; };
const norm = (c) => String(c || '').toLowerCase().replace(/\s+/g, '').replace(/0\.(\d)/g, '.$1');
const num = (x) => String(+x).replace(/^0\./, '.');

let n = 0; const out = [];
const fail = (f, line, msg) => { out.push(`${f}:${line}  ${msg}`); n++; };
for (const f of files) {
  const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
  lines.forEach((L, i) => {
    const at = i + 1;
    // 1-3: links
    for (const m of L.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) {
      const [, text, href] = m; if (/^(https?:|mailto:|#)/.test(href)) continue;
      if (/#L\d/.test(href)) fail(f, at, `a link to a line number (${href}): name its function or token instead`);
      const target = path.join(path.dirname(path.join(ROOT, f)), href.replace(/#.*$/, ''));
      if (!fs.existsSync(target)) { fail(f, at, `a link to something that isn't there: ${href}`); continue; }
      const sym = /`[^`]+`\s*·\s*`?([^`]+?)`?\s*$/.exec(text.trim());
      if (sym && fs.statSync(target).isFile() && !fs.readFileSync(target, 'utf8').includes(sym[1])) fail(f, at, `"${sym[1]}" isn't in ${href}`);
    }
    // 4: a token row
    const row = /^\|\s*`(--[\w-]+)`\s*\|([^|]*)\|/.exec(L);
    if (row) { const [, tok, cell] = row, decl = DECL[tok];
      if (decl == null) fail(f, at, `${tok} isn't a token in shell.html :root`);
      else if (/^--type-/.test(tok)) { const m = /(\d+)\s+(\d+)px\/(\d+)px/.exec(decl), c = /(\d+)\/(\d+),\s*(\d+)/.exec(cell);
        if (m && c && (m[1] !== c[3] || m[2] !== c[1] || m[3] !== c[2])) fail(f, at, `${tok} is ${m[2]}/${m[3]}, ${m[1]} in the CSS, not ${c[1]}/${c[2]}, ${c[3]}`); }
      else { const want = norm(resolve(decl)), hexes = [...cell.matchAll(/(#[0-9a-f]{3,8}|rgba?\([^)]*\)|\b\d+px\b)/gi)].map((x) => norm(x[1]));
        const alias = /^var\((--[\w-]+)\)$/.exec(decl); if (alias && !cell.includes(alias[1])) fail(f, at, `${tok} is var(${alias[1]}) in the CSS; the row doesn't say so`);
        if (hexes.length && !hexes.includes(want)) fail(f, at, `${tok} is ${resolve(decl)} in the CSS, not ${hexes.join(' / ')}`); } }
    // 5: motion rows (a table row naming dotted tokens) and any `dotted.token` named in the text
    for (const m of L.matchAll(/`([a-z][a-zA-Z]*(?:\.[a-zA-Z]+)+)`/g)) { const k = m[1];
      if (/\.(jsx?|json|md|html|mjs|py)$/.test(k) || /^(motion|window|document)\./.test(k)) continue;
      if (!(k in MT)) { if (/^(hover|turn|menu|open|data|tip|select|chart|chat|field|arrive|keys|meetings|health|agents|composer|detail|chips)\./.test(k)) fail(f, at, `${k} isn't a token in motion.json`); continue; }
      if (!L.startsWith('|')) continue;
      const cells = L.split('|').map((c) => c.trim()), val = cells[cells.length - 2] || '', t = MT[k];
      if (t.type === 'easing') { const d = `${+t.duration}s`, bz = `cubic-bezier(${t.ease.map(num).join(',')})`;
        if (!val.includes(d)) fail(f, at, `${k} lasts ${d}; the row says ${val}`);
        if (!norm(val).includes(norm(bz)) && !/same as/.test(val)) fail(f, at, `${k} eases ${bz}; the row says ${val}`); }
      else if (t.type === 'spring') { const s = `spring ${+t.visualDuration} / ${+t.bounce}`; if (!val.includes(s)) fail(f, at, `${k} is ${s}; the row says ${val}`); }
      else if (t.type === 'number' && !new RegExp(`(^|[^\\d.])${String(t.value).replace('.', '\\.')}($|[^\\d])`).test(val) && cells.length > 3 && cells[2].trim() === '`' + k + '`') fail(f, at, `${k} is ${t.value}; the row says ${val}`); }
    // 6: retired
    if (/north-prototype\/components\/|tools\/ds\/view\.sh/.test(L)) fail(f, at, 'the components viewer was killed (Seth, Dec 15): point at the design system or North, taken apart');
    if (/\bEdit it\b/.test(L) && !/never "Edit it"/.test(L)) fail(f, at, 'a routine\'s move is "Edit", never "Edit it" (Seth, Dec 18)');
    if (/Not now[^.]*\btray\b/i.test(L)) fail(f, at, 'Not now is the outline button, no fill (Seth: "blue or outline"), never the tray');
  });
}
// 7. every outside site in the product is named in the spec (what it is, where its code lives), or is sample content
const SAMPLE = { '51583755.hs-sites.com': 'sample content: the Fello Portal page shown as a file in Work' };
if (files.includes('HANDOFF.md')) {
  const spec = fs.readFileSync(path.join(ROOT, 'HANDOFF.md'), 'utf8'), src = path.join(ROOT, 'source/src');
  for (const f of fs.readdirSync(src).filter((x) => /\.(jsx?|mjs)$/.test(x) && x !== 'ds.jsx'))
    for (const m of fs.readFileSync(path.join(src, f), 'utf8').matchAll(/https:\/\/([a-z0-9.-]+\.[a-z]{2,})/gi))
      if (!SAMPLE[m[1]] && !spec.includes(m[1])) fail('HANDOFF.md', 0, `source/src/${f} sends people to ${m[1]}, and the spec never says what it is or where its code lives`);
}
out.forEach((x) => console.log('  - ' + x));
console.log(n ? `\n${n} finding(s) · doccheck · ${files.join(', ')}` : `Clean · doccheck · ${files.join(', ')}`);
process.exit(n ? 1 : 0);
