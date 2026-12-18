// The same part looks the same on every phone page (NIGHTLY 1c, Seth, Dec 16: "make it mobile view and we're good to go").
// It opens every phone page at 393 and measures the parts they share: the page's name (size, weight, colour, where it sits), a
// section's name, the gap before a section, the gap from a section's name to its first row, a one-line row's height, and the
// page's text edge. For each, the value most pages have is the rule; a page that differs from it by more than 2px (or in style)
// is a finding. It measures laid-out boxes, so nothing needs scrolling; --shots <dir> also saves each page at the top and scrolled
// through (the morning report's contact sheet). About a minute.
//   node tools/review/same.js [--shots /tmp/same]     LINT_FILE=<old index.html> to read another build
const { chromium, devices } = require('playwright');
const path = require('path'), fs = require('fs');
const URL = 'file://' + path.resolve(process.env.LINT_FILE || path.resolve(__dirname, '../../index.html'));
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const PAGES = [['Ask North', ''], ['Dashboard', '#dashboard'], ['Your Day', '#your-day'], ['Work', '#work'], ['Company Health', '#company-health'],
  ['Sales', '#dept-sales'], ['Marketing', '#dept-marketing'], ['Onboarding', '#dept-onboarding'], ['Customer Value', '#dept-customer-value'],
  ['RevOps', '#dept-revops'], ['Product & Eng', '#dept-product-eng'], ['Agents', '#agents'], ['Settings', '#settings']];

// read inside the page: what each shared part measures here
const MEASURE = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && +c.opacity > 0.05 && !e.closest('[aria-hidden="true"]'); };
  const text = (e) => { const r = document.createRange(); r.selectNodeContents(e); const q = [...r.getClientRects()].filter((x) => x.width > 1); return q.length ? { top: Math.min(...q.map((x) => x.top)), bottom: Math.max(...q.map((x) => x.bottom)), left: Math.min(...q.map((x) => x.left)), lines: new Set(q.map((x) => Math.round(x.top / 4))).size } : null; };
  const style = (e) => { const c = getComputedStyle(e); return `${c.fontSize}/${c.fontWeight} ${c.color}`; };
  const med = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  const SKIP = '.sd-cover, .fp-doc, .doc, .mwk-card, svg, [class*="thumb"], .tip, [role="tooltip"], .mm-top';
  const out = {};
  const title = [...document.querySelectorAll('.mx h1')].find((e) => vis(e) && !e.closest(SKIP));
  if (title) { const t = text(title); out.title = style(title); out['title edge'] = Math.round(t.left); out['title top'] = Math.round(t.top + (document.querySelector('.mx [class*="mhm-s"], .mx main') || { scrollTop: 0 }).scrollTop); }
  // every text box laid out on the page, to measure what sits above and below a heading in its column
  const boxes = [...document.querySelectorAll('.mx *')].filter((e) => vis(e) && !e.closest(SKIP) && ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) || /^(IMG|svg|CANVAS)$/i.test(e.tagName))).map((e) => [e, e.getBoundingClientRect()]); // words and pictures, not a row's padded box
  const heads = [...document.querySelectorAll('.mx h2, .mx h3')].filter((e) => vis(e) && !e.closest(SKIP) && parseFloat(getComputedStyle(e).fontSize) >= 17 && parseFloat(getComputedStyle(e).fontSize) < 26);
  if (heads.length) { const styles = {}; heads.forEach((h) => { const s = style(h); styles[s] = (styles[s] || 0) + 1; }); out['section name'] = Object.entries(styles).sort((a, b) => b[1] - a[1])[0][0]; }
  // (the words above a section name aren't compared: they end where the section above ends, a row's padding or a footnote; the
  // section step below is the rule. A name's gap to what follows differs by part; lint 26 checks a name sits on it)
  // the section step itself: from one section's box to the next's (the hierarchy's --step-section, 80 on the phone)
  const secs = [...document.querySelectorAll('.mx section, .mx .mhm-sec')].filter((e) => vis(e) && !e.closest(SKIP) && e.querySelector('.mhm-h, h3'));
  const steps = []; for (const sct of secs) { const prev = sct.previousElementSibling; if (!prev || !vis(prev)) continue; const g = sct.getBoundingClientRect().top - prev.getBoundingClientRect().bottom; if (g >= 0 && g < 200) steps.push(g); }
  if (steps.length) out['section step'] = Math.round(med(steps));
  // a one-line row: a full-width row you can open, its words on one line
  const rows = [...document.querySelectorAll('.mx button, .mx li, .mx [role="button"]')].filter((e) => { if (!vis(e) || e.closest(SKIP)) return false; const q = e.getBoundingClientRect(); if (q.width < 300 || q.height > 90) return false; const t = text(e); return t && t.lines === 1 && (e.innerText || '').trim().length > 3; }).map((e) => e.getBoundingClientRect().height);
  if (rows.length >= 2) out['one-line row'] = Math.round(med(rows));
  return out;
};

(async () => {
  const t0 = Date.now(), b = await chromium.launch(), ctx = await b.newContext({ ...devices['iPhone 15'], viewport: { width: 393, height: 852 }, deviceScaleFactor: SHOTS ? 2 : 1 }), p = await ctx.newPage();
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const all = {};
  for (const [name, hash] of PAGES) {
    await p.goto('about:blank'); await p.goto(URL + hash); await p.waitForTimeout(2400);
    all[name] = await p.evaluate(MEASURE);
    if (SHOTS) { const f = name.replace(/[^A-Za-z]+/g, '-').toLowerCase(); await p.screenshot({ path: path.join(SHOTS, `${f}-1.png`) });
      const moved = await p.evaluate(() => { let best = null; for (const e of document.querySelectorAll('.mx *')) if (e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (!best || e.clientHeight > best.clientHeight)) best = e; if (!best) return false; best.scrollTop = Math.min(best.scrollHeight, best.clientHeight * 0.9); return true; });
      if (moved) { await p.waitForTimeout(700); await p.screenshot({ path: path.join(SHOTS, `${f}-2.png`) }); } }
  }
  // the rule for each part is what most pages have; a page off it is a finding
  const keys = [...new Set(Object.values(all).flatMap((o) => Object.keys(o)))];
  let n = 0;
  for (const k of keys) {
    const has = Object.entries(all).filter(([, o]) => o[k] != null); if (has.length < 3) continue;
    const count = {}; has.forEach(([, o]) => { count[o[k]] = (count[o[k]] || 0) + 1; }); const [rule, many] = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
    const off = has.filter(([, o]) => (typeof o[k] === 'number' ? Math.abs(o[k] - +rule) > 2 : String(o[k]) !== rule));
    if (!off.length) { console.log(`${k}: ${rule} on all ${has.length} pages`); continue; }
    console.log(`${k}: ${rule} on ${many} of ${has.length} pages`); off.forEach(([page, o]) => { console.log(`  - ${page}: ${o[k]}`); n++; });
  }
  console.log(`\n${n ? `${n} page(s) off the rest` : 'The same everywhere'} · ${PAGES.length} phone pages${SHOTS ? ` · screenshots in ${SHOTS}` : ''} · ${Math.round((Date.now() - t0) / 1000)}s`);
  await b.close(); process.exit(n ? 1 : 0);
})();
