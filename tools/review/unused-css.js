// unused-css.js: the styles nothing in the product can wear (overnight, Dec 25). Usage: node tools/review/unused-css.js [--write]
// A class is used when any source file, the shell's own body, or a page of the design system names it, or could build it: "mo-" + x and `mo-${x}`
// keep everything that starts that way, `${x}-in` everything that ends that way. A rule goes only when every selector in it needs a class nothing
// names; a list of selectors loses just the ones that do. --write takes them out of source/src/shell.html
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), SH = path.join(R, 'source/src/shell.html'), read = (f) => fs.readFileSync(f, 'utf8');
const js = fs.readdirSync(path.join(R, 'source/src')).filter((f) => /\.(jsx?|css)$/.test(f) && !/photos|-art/.test(f)).map((f) => read(path.join(R, 'source/src', f)));
const also = ['design-system/case/index.html', 'design-system/case/parts.src.json', 'tools/ds/viewer.html', 'tools/ds/viewer-build.py', 'tools/ds/case-kit.py', 'tools/ds/capture-films.js', 'tools/ds/capture-rules.js', 'tools/ds/capture-case.js', 'tools/ds/capture-cards.js', 'tools/ds/capture-chat.js', 'tools/ds/capture-phone.js', 'source/build.mjs', 'source/build-ds.mjs'].map((f) => path.join(R, f)).filter(fs.existsSync).map(read);
const src = js.concat(also).join('\n'), shell = read(SH), a = shell.indexOf('<style>') + 7, z = shell.lastIndexOf('</style>'), css = shell.slice(a, z), body = shell.slice(0, a) + shell.slice(z);
const words = new Set((src + body).match(/[\w-]+/g)), pre = new Set([...src.matchAll(/([A-Za-z_][\w-]*)(?:\$\{|["'`]\s*\+)/g)].map((m) => m[1]).filter((p) => p.length > 1)), post = new Set([...src.matchAll(/(?:\}|\+\s*["'`])(-?[\w-]*\w)/g)].map((m) => m[1]).filter((p) => p.length > 1));
const used = (c) => /^dialkit/.test(c) /* the settings library wears its own */ || words.has(c) || [...pre].some((p) => c.startsWith(p)) || [...post].some((p) => /^-/.test(p) && c.endsWith(p));
const dead = new Map(), isDead = (c) => { if (!dead.has(c)) dead.set(c, !used(c)); return dead.get(c); };
// a selector can never match when a class outside any :not() is dead
const never = (sel) => [...sel.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, '').replace(/:(?:is|where|has)\((?:[^()]|\([^()]*\))*\)/g, '').matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].some((m) => isDead(m[1]));
const splitSel = (s) => { const out = []; let d = 0, k = ''; for (const c of s) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && !d) { out.push(k); k = ''; } else k += c; } out.push(k); return out; };
let cutRules = 0, cutSel = 0; const names = new Set();
function walk(t) { let out = '', i = 0; while (i < t.length) { // copies everything but the rules that go; comments stay unless they sat inside one
    if (t.startsWith('/*', i)) { const e = t.indexOf('*/', i) + 2; out += t.slice(i, e); i = e; continue; }
    if (/\s/.test(t[i])) { out += t[i++]; continue; }
    let j = i, d = 0; while (j < t.length && !(d === 0 && /[{;]/.test(t[j]))) { if (t.startsWith('/*', j)) { j = t.indexOf('*/', j) + 2; continue; } if (t[j] === '"' || t[j] === "'") { const q = t[j++]; while (t[j] !== q) j += t[j] === '\\' ? 2 : 1; } if (t[j] === '(') d++; if (t[j] === ')') d--; j++; }
    if (t[j] !== '{') { out += t.slice(i, j + 1); i = j + 1; continue; } // @import …;
    let e = j + 1, b = 1; while (b) { if (t.startsWith('/*', e)) { e = t.indexOf('*/', e) + 2; continue; } if (t[e] === '"' || t[e] === "'") { const q = t[e++]; while (t[e] !== q) e += t[e] === '\\' ? 2 : 1; } if (t[e] === '{') b++; if (t[e] === '}') b--; e++; }
    const head = t.slice(i, j), inner = t.slice(j + 1, e - 1);
    if (/^@(media|supports|container|layer)/.test(head)) { const w = walk(inner); if (w.replace(/\/\*[\s\S]*?\*\//g, '').trim()) out += `${head}{${w}}`; else cutRules++; }
    else if (/^@/.test(head)) out += t.slice(i, e);
    else { const bare = head.replace(/\/\*[\s\S]*?\*\//g, ''), S = splitSel(bare), keep = S.filter((s) => !never(s)); if (keep.length === S.length) out += t.slice(i, e); else { S.filter(never).forEach((s) => [...s.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].forEach((m) => isDead(m[1]) && names.add(m[1]))); if (!keep.length) cutRules++; else { cutSel += S.length - keep.length; out += `${keep.join(',').trim()} {${inner}}`; } } }
    i = e; } return out; }
const next = walk(css); console.log(`${names.size} class names nothing can wear: ${cutRules} rules and ${cutSel} selectors in lists, ${Math.round((css.length - next.length) / 1024)}KB of ${Math.round(css.length / 1024)}KB`);
if (process.argv.includes('--names')) console.log([...names].sort().join(' '));
if (process.argv.includes('--write')) { fs.writeFileSync(SH, shell.slice(0, a) + next.replace(/\n[ \t]*\n[ \t]*\n+/g, '\n\n') + shell.slice(z)); console.log('written'); }
