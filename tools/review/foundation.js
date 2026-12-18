#!/usr/bin/env node
// foundation.js: what's on screen that isn't on North's foundation, read off the live pages the way lint.js does (no model, no
// screenshots). For each desktop page: every visible text's size, weight and colour, and every box's corner radius, counted
// against DESIGN-RULES.md (inside a block 14 and 13px at 400 and 500; one larger page title set medium) and the colour tokens
// (lib.js C + SERIES, shell.html :root). Charts' own type (svg text) is left out: their axis sizes are the chart system's.
// At 1024 and 2560 (responsive: a small laptop and a big monitor, Seth Dec 15). It never changes anything. It prints, per page, the sizes, weights, colours and radii in use (a component with more than its
// job needs shows as a long list), and fails only when a page's count of off-foundation values goes UP from the baseline it
// keeps in foundation-baseline.json (like tokens.js: the count must not rise; bringing it down is a design call, made in the day).
//   node tools/review/foundation.js            check against the baseline
//   node tools/review/foundation.js --write    record today's counts as the baseline (after a design pass brings them down)
//   node tools/review/foundation.js --list     also print where each off value is used (first few elements)
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../..'), URL = 'file://' + path.join(ROOT, 'index.html'), BASE = path.join(__dirname, 'foundation-baseline.json');
const WRITE = process.argv.includes('--write'), LIST = process.argv.includes('--list');
const PAGES = process.env.PAGES ? process.env.PAGES.split(',') : ['your-day', 'dashboard', 'work', 'agents', 'company-health', 'dept-sales', 'dept-marketing', 'dept-customer-value'];

// the foundation, read from the source so it can't drift from it
const lib = fs.readFileSync(path.join(ROOT, 'source/src/lib.js'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'source/src/shell.html'), 'utf8');
const hexes = new Set([...(lib.match(/export const C = \{[\s\S]*?\n\};/) || [''])[0].matchAll(/#[0-9a-fA-F]{6}/g), ...(lib.match(/export const SERIES = \[[^\]]*\]/) || [''])[0].matchAll(/#[0-9a-fA-F]{6}/g),
  ...((css.match(/:root\s*\{([\s\S]*?)\}/) || ['', ''])[1]).matchAll(/#[0-9a-fA-F]{6}/g)].map((m) => m[0].toLowerCase()));
hexes.add('#ffffff'); // white type on a navy move
const TOKENS = [...hexes];
// the type scale: 13, 14 and 15 (DESIGN-RULES, Seth Dec 15) and every size the hierarchy's --type-* tokens set in shell.html (Dec 16-17:
// a section's name is 18 on desktop and 21 on the phone, a page's and a figure's 28), read from the tokens so a new token is never "off"
const TYPE = [...css.matchAll(/--type-[a-z]+:\s*\d{3}\s+([\d.]+)px/g)].map((m) => +m[1]);
const SIZES = [...new Set([13, 14, 15, ...TYPE])], WEIGHTS = [400, 500, 600];

(async () => {
  const b = await chromium.launch(), base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, 'utf8')) : {}, now = {}; let worse = 0;
  for (const vp of [1024, 2560]) for (const pg of PAGES) {
    const p = await b.newPage({ viewport: { width: vp, height: 900 } }); await p.goto(`${URL}#${pg}`); await p.waitForTimeout(3200);
    const r = await p.evaluate(({ TOKENS, SIZES, WEIGHTS }) => {
      const hex = (s) => { const m = (s.match(/[\d.]+/g) || []).map(Number); if (m.length < 3 || (m[3] ?? 1) < 0.99) return null; return '#' + m.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join(''); };
      const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight * 3 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
      const nm = (e) => `${e.tagName.toLowerCase()}.${[...e.classList].slice(0, 2).join('.')}`;
      const main = document.querySelector('.main') || document.body, bag = { size: {}, weight: {}, color: {}, radius: {} }, put = (k, v, e) => { (bag[k][v] = bag[k][v] || []).push(nm(e)); };
      // the page title (its h1, or the largest type if it has none) is the one larger size (DESIGN-RULES "Page title")
      for (const e of main.querySelectorAll('*')) { if (!vis(e) || e.closest('svg, [aria-hidden=true], [inert], .wk-art, .wk-pic, .fl-thumb, .letter-light, .tune, .dk')) continue; // a file's thumbnail ([inert]) is a picture of its own page
        const c = getComputedStyle(e);
        if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { put('size', parseFloat(c.fontSize), e); put('weight', +c.fontWeight, e); const h = hex(c.color); if (h) put('color', h, e); }
        const rad = parseFloat(c.borderTopLeftRadius) || 0, filled = !/rgba\(0, 0, 0, 0\)|transparent/.test(c.backgroundColor) || c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0;
        const rr = e.getBoundingClientRect(); if (rad > 0 && filled && rad < Math.min(rr.width, rr.height) / 2 - 1) put('radius', rad, e); }
      const h1 = [...main.querySelectorAll('h1')].find(vis), sizes = Object.keys(bag.size).map(Number), top = h1 ? parseFloat(getComputedStyle(h1).fontSize) : Math.max(...sizes);
      const off = { size: sizes.filter((s) => !SIZES.includes(s) && s !== top), weight: Object.keys(bag.weight).map(Number).filter((w) => !WEIGHTS.includes(w)), color: Object.keys(bag.color).filter((h) => !TOKENS.includes(h)) };
      return { bag, off, top };
    }, { TOKENS, SIZES, WEIGHTS });
    await p.close();
    const k = `${pg}@${vp}`, uses = (key) => r.off[key].reduce((n, v) => n + r.bag[key][v].length, 0);
    const n = { sizes: r.off.size.length, weights: r.off.weight.length, colours: r.off.color.length, radii: Object.keys(r.bag.radius).length };
    now[k] = n; const was = base[k];
    const up = was ? Object.keys(n).filter((x) => n[x] > was[x]) : [];
    if (up.length) worse++;
    console.log(`\n${k}  title ${r.top}px · off the scale: ${n.sizes} sizes (${uses('size')} uses), ${n.weights} weights (${uses('weight')}), ${n.colours} colours (${uses('color')}) · ${n.radii} radii in use${up.length ? `  ROSE: ${up.map((x) => `${x} ${was[x]}→${n[x]}`).join(', ')}` : ''}`);
    const show = (key, vals) => vals.sort((a, b) => r.bag[key][b].length - r.bag[key][a].length).slice(0, 8).map((v) => `${v}×${r.bag[key][v].length}${LIST ? ` (${[...new Set(r.bag[key][v])].slice(0, 3).join(', ')})` : ''}`).join('  ');
    if (n.sizes) console.log(`  sizes   ${show('size', r.off.size)}`);
    if (n.weights) console.log(`  weights ${show('weight', r.off.weight)}`);
    if (n.colours) console.log(`  colours ${show('color', r.off.color)}`);
    console.log(`  radii   ${show('radius', Object.keys(r.bag.radius))}`);
  }
  await b.close();
  if (WRITE || !fs.existsSync(BASE)) { fs.writeFileSync(BASE, JSON.stringify(now, null, 1) + '\n'); console.log(`\nbaseline written: ${path.relative(ROOT, BASE)}`); }
  console.log(`\n${worse ? `${worse} page(s) moved further off the foundation` : 'No page moved further off the foundation'} (baseline: ${path.relative(ROOT, BASE)})`);
  process.exit(worse ? 1 : 0);
})();
