#!/usr/bin/env node
// heavy.js: North with the worst realistic content (Seth, Dec 16: "a lot of our examples are very short ... make sure this all works
// when there is a lot of text"). It opens the prototype with ?heavy=1 (source/src/heavy.js swaps each place's sample for its long
// version, through the data, never by editing a component) and walks the places long text lands: a routine on Agents and as its
// page, Work's files, a deck, a meeting, a team's page and its people. Desktop at 1024 and 2560, the phone at 393.
// A finding is text that runs out of its box, text cut off with no ellipsis and no way to read it, a headline cut by an ellipsis,
// text something else covers, or a move that wraps to two lines. Screenshots of every place go to $HEAVY_OUT (default /tmp/heavy).
// Usage: node tools/review/heavy.js [desk,phone] [--all]     LINT_FILE=<index.html> checks another build; --all sweeps every width
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const URL = 'file://' + path.resolve(process.env.LINT_FILE || path.resolve(__dirname, '../../index.html')) + '?heavy=1';
const OUT = process.env.HEAVY_OUT || '/tmp/heavy'; fs.mkdirSync(OUT, { recursive: true });
const ALLW = process.argv.includes('--all'), ARGS = process.argv.slice(2).filter((a) => a !== '--all');
const WHERE = ARGS[0] ? ARGS[0].split(',') : ['desk', 'phone'];

// inside the page: what long text broke on the screen as it is
const CHECKS = (scrolled) => {
  // seen: on screen, and inside every box around it that clips (a menu's names scrolled out of its list are hidden, not covered)
  const out = [], vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!(r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && c.visibility !== 'hidden' && +c.opacity > 0.05)) return false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (+ac.opacity < 0.05) return false; if (ac.overflowX === 'visible' && ac.overflowY === 'visible') continue; const q = a.getBoundingClientRect(); if (r.bottom <= q.top + 1 || r.top >= q.bottom - 1 || r.right <= q.left + 1 || r.left >= q.right - 1) return false; }
    return true; };
  // the layer a thing sits in: the nearest positioned box with its own z-index (a menu, a panel, a sheet), or the page
  // an overlay is a layer meant to sit over the page: fixed, or a box lifted out of the flow with its own z-index that's big (a panel,
  // a sheet, a menu's list), not a small control placed over its own card. Something in the flow (relative, sticky) never is
  const overlayOf = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (ac.position === 'fixed') return a;
    // (or a bar across the page that the page scrolls under: the floating top bar)
    if (ac.position === 'absolute' && ac.zIndex !== 'auto') { const q = a.getBoundingClientRect(); if (q.width * q.height > innerWidth * innerHeight * 0.12 || (q.width > innerWidth * 0.4 && q.height < 160) || a.matches('[role="menu"], [role="listbox"], [role="dialog"]')) return a; } } return null; };
  const name = (e) => `${e.tagName.toLowerCase()}${e.classList.length ? '.' + [...e.classList].slice(0, 2).join('.') : ''} "${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const textRect = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
  const leaves = [...document.querySelectorAll('body *')].filter((e) => own(e) && vis(e) && !e.closest('svg, [aria-hidden="true"], .dialkit, [class*="dialkit"], [class*="-pic"], .wk-pic, [class*="thumb"], [class*="cover"], .bcv, [role="tooltip"], .tip, .sr, .sr-only')
    && !((e.textContent || '').trim().length <= 2 && e.parentElement && e.parentElement.childElementCount > 6)); // not a shimmer's letters, each its own span
  for (const e of leaves) {
    const c = getComputedStyle(e), clipX = c.overflowX !== 'visible', clipY = c.overflowY !== 'visible';
    const ellipsis = c.textOverflow === 'ellipsis' || (c.webkitLineClamp && c.webkitLineClamp !== 'none');
    // cut off: the box clips its own text with no ellipsis (nothing tells you there's more)
    if (clipX && e.scrollWidth > e.clientWidth + 2 && !ellipsis) out.push(`cut off, no ellipsis: ${name(e)}`);
    if (clipY && c.overflowY !== 'auto' && c.overflowY !== 'scroll' && e.scrollHeight > e.clientHeight + 3 && !ellipsis) out.push(`cut off at the bottom: ${name(e)}`);
    // a headline in an opened item is read whole, never cut (the one-line rule's exception is a preview)
    if (ellipsis && /^H[1-3]$/.test(e.tagName) && (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2) && !e.matches('.lt.is-cut') && !e.closest('button, a, [role="button"]')) out.push(`headline cut with no way to the rest (LongText): ${name(e)}`);
    // long content keeps its lines (Seth, Dec 17: the meeting's title ran four lines): a title or a name past two lines is cut instead
    if (/^H[1-4]$/.test(e.tagName) || e.matches('b, strong, [class*="name"], [class*="title"]')) { const lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.3, n = Math.round((ellipsis ? e.getBoundingClientRect().height : textRect(e).height) / lh); // cut to its lines, its own box is what shows
      if (n > 2 && !e.closest('p, li > p, blockquote, [class*="quote"], [class*="read"], [class*="why"], .tip, [role="tooltip"]')) out.push(`long content runs ${n} lines (cut it to its line, the rest a click away): ${name(e)}`); }
    // runs out of its box: the text's own extent past the nearest box that clips (or past the screen)
    const t = textRect(e);
    let clip = null; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (ac.overflowX !== 'visible' || ac.overflowY !== 'visible') { clip = a; break; } }
    if (clip) { const r = clip.getBoundingClientRect(), cc = getComputedStyle(clip), scrolls = /auto|scroll/.test(cc.overflowX + cc.overflowY);
      if (!scrolls && !ellipsis && (t.right > r.right + 2 || t.left < r.left - 2)) out.push(`runs out of its box: ${name(e)} (past ${name(clip).slice(0, 40)})`); }
    if (t.right > innerWidth + 1 && !clip) out.push(`runs off the screen: ${name(e)}`);
    // covered: any of three points along each of the text's lines is under something that isn't it, its own row, an overlay meant to
    // sit over it, or a fixed or pinned bar floating over the page. Tested after every scroll too: two columns stacked on top of each
    // other only meet further down (Your Day's list at 1024). Text that ignores the pointer can't be tested
    if (c.pointerEvents !== 'none') {
      const rr = document.createRange(); rr.selectNodeContents(e); let hit = null;
      // the box the text can be seen in: its own box and every clipping box around it (an ellipsis hides the rest of the line)
      // (a list's last row half scrolled out of its menu is only tested where it shows)
      let L = -1e9, R = 1e9, T = -1e9, B = 1e9; for (let a = e; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (a === e || ac.overflowX !== 'visible' || ac.overflowY !== 'visible') { const q = a.getBoundingClientRect(); if (a === e || ac.overflowX !== 'visible') { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (ac.overflowY !== 'visible') { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } /* its own box too when it clips (a title cut to its lines: the hidden lines aren't covered, they're cut) */ } }
      for (const ln of [...rr.getClientRects()].filter((q) => q.width > 4)) { const l0 = Math.max(ln.left, L), r0 = Math.min(ln.right, R), ym = ln.top + ln.height / 2; if (r0 - l0 < 4 || ym < T + 1 || ym > B - 1) continue; for (const f of [0.1, 0.5, 0.9]) {
        const x = Math.min(Math.max(l0 + (r0 - l0) * f, 1), innerWidth - 1), y = Math.min(Math.max(ln.top + ln.height / 2, 1), innerHeight - 1), top = document.elementFromPoint(x, y);
        if (!top || top === e || e.contains(top) || top.contains(e)) continue;
        // a pinned bar (across what scrolls under it, and short) or a small floating button is meant to float over what scrolls; a pinned column isn't
        // (or a small button placed over a page that scrolls under it: the phone's round Back, absolute in the page's frame, outside what scrolls)
        let sp = e.parentElement; while (sp && sp !== document.body && !/auto|scroll/.test(getComputedStyle(sp).overflowY)) sp = sp.parentElement;
        let floats = false; for (let q = top; q && q !== document.body; q = q.parentElement) if (getComputedStyle(q).position === 'absolute') { const k = q.getBoundingClientRect(); floats = k.width < 140 && k.height < 140 && sp && sp !== document.body && !sp.contains(q); break; }
        if (floats) continue;
        let fixed = false; for (let q = top; q; q = q.parentElement) if (/fixed|sticky/.test(getComputedStyle(q).position)) { const k = q.getBoundingClientRect(); const W = q.parentElement && getComputedStyle(q).position === 'sticky' ? q.parentElement.getBoundingClientRect().width : innerWidth; // a card's pinned head spans its card
          fixed = !q.contains(e) && ((k.width > W * 0.8 && k.height < 180) || (k.width < 140 && k.height < 140)); break; }
        const ov = overlayOf(top); if (fixed || (ov && !ov.contains(e)) || top.closest('[role="tooltip"], .tip')) continue;
        hit = top; break; } if (hit) break; }
      if (hit) out.push(`covered by ${name(hit).slice(0, 40)}: ${name(e)}`);
    }
  }
  // a move is one line: a button or link that wraps
  for (const b of [...document.querySelectorAll('button, [role="button"], a')].filter(vis)) {
    const txt = (b.innerText || '').trim(); if (!txt || txt.length > 60 || b.querySelector('img, h1, h2, h3, h4, b + span, b + small, p') || b.matches('[class*="dec"]')) continue; // a row (a name and its detail) keeps two lines; a decision is a sentence, read whole
    // a wrap is one run of text breaking onto a second line (a name beside a figure, or a day over its date, is two runs by design)
    const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); let wraps = false;
    for (let tn = walker.nextNode(); tn; tn = walker.nextNode()) { if (!tn.textContent.trim()) continue; const r = document.createRange(); r.selectNodeContents(tn);
      const tops = new Set([...r.getClientRects()].filter((q) => q.width > 1).map((q) => Math.round(q.top / 4))); if (tops.size > 1) { wraps = true; break; } }
    if (wraps) out.push(`a move on two lines: ${name(b)}`);
  }
  return [...new Set(out)];
};

(async () => {
  const b = await chromium.launch(); let n = 0; const errs = [], t0 = Date.now();
  // let every animation on the page finish first: a menu still opening can't be clicked or tested where it hasn't arrived
  const settle = (p) => p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]));
  const run = async (label, p, shot) => { await settle(p); const found = new Set(await p.evaluate(CHECKS, false));
    for (let k = 0; k < 4; k++) { const moved = await p.evaluate(() => { let best = null; for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollTop + e.clientHeight < e.scrollHeight - 2 && (!best || e.scrollHeight > best.scrollHeight)) best = e; if (!best) return false; best.scrollTop += best.clientHeight * 0.8; return true; });
      if (!moved) break; await p.waitForTimeout(350); (await p.evaluate(CHECKS, true)).forEach((x) => found.add(x)); }
    await p.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollTop) e.scrollTop = 0; }); await p.waitForTimeout(200);
    // a cut text's whole is the description tooltip, opened where every tooltip opens: over the text, 10px off it, its words 16px left
    // of the text's (below only near the top of the screen); never another kind of box (Seth, Dec 17: "why is this not the same
    // tooltip we use in other places")
    if (label.startsWith('desk')) { const cut = await p.locator('.lt.is-cut').evaluateAll((es) => es.map((e, i) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.top > 0 && r.bottom < innerHeight && !e.closest('button, a, [role="button"]') ? i : -1; }).filter((i) => i >= 0).slice(0, 3));
      for (const i of cut) { const el = p.locator('.lt.is-cut').nth(i); try { await el.click({ timeout: 2000 }); } catch { continue; } await p.waitForTimeout(500);
        const f = await el.evaluate((e) => { const rg = document.createRange(); rg.selectNodeContents(e); const t = [...rg.getClientRects()].filter((q) => q.width > 1)[0] || e.getBoundingClientRect();
          const tips = [...document.querySelectorAll('body *')].filter((x) => { const c = getComputedStyle(x), q = x.getBoundingClientRect(); return (c.position === 'fixed' || c.position === 'absolute') && q.width > 60 && q.height > 16 && +c.opacity > 0.5 && c.visibility !== 'hidden' && (x.textContent || '').trim().length > (e.textContent || '').trim().length * 0.8 && !x.contains(e) && !e.contains(x); });
          const tip = tips.sort((a, b) => a.getBoundingClientRect().width * a.getBoundingClientRect().height - b.getBoundingClientRect().width * b.getBoundingClientRect().height)[0];
          if (!tip) return `a cut text opens nothing: "${e.textContent.trim().slice(0, 40)}"`;
          const q = tip.getBoundingClientRect(), nm = `"${e.textContent.trim().slice(0, 40)}"`;
          if (!tip.closest('.tip')) return `a cut text's whole in another kind of box (${tip.className}), not the description tooltip: ${nm}`;
          const over = Math.abs(t.top - 10 - q.bottom) <= 4, under = t.top < 160 && Math.abs(q.top - (t.bottom + 10)) <= 4, edge = Math.abs(q.left - (t.left - 16)) <= 6 || q.left <= 12 || q.right >= innerWidth - 12;
          return over || under ? (edge ? null : `a cut text's tooltip off its words' edge (${Math.round(q.left - t.left)}px from them, the tooltip's words 16px left): ${nm}`) : `a cut text's tooltip not over its words (${Math.round(t.top - q.bottom)}px above): ${nm}`; });
        if (f) found.add(f); await p.evaluate(() => dispatchEvent(new Event('scroll'))); await p.waitForTimeout(300); } } // a scroll shuts the tooltip and nothing else (Escape would close the page too)
    await p.screenshot({ path: path.join(OUT, `${shot}.png`) }).catch(() => {});
    if (found.size) { console.log(`\n${label}`); [...found].forEach((x) => console.log(`  - ${x}`)); n += found.size; } };
  const click = async (p, text, sel = 'body') => { const l = p.locator(sel).getByText(text, { exact: false }).first(); await l.scrollIntoViewIfNeeded({ timeout: 3000 }); await l.click({ timeout: 4000 }); };
  const go = async (p, hash, wait = 3000) => { await p.goto('about:blank'); await p.goto(URL + hash); await p.waitForTimeout(wait); };
  // the places, each a label, how to get there, and a file name for its screenshot
  const PLACES = [
    ['Agents (the shared Pre-mortem)', (p) => go(p, '#agents'), 'agents'],
    ['a routine as its page', async (p) => { await go(p, '#agents'); await click(p, 'Pre-mortem'); await p.waitForTimeout(1800); }, 'routine'],
    ['Work (files)', (p) => go(p, '#work'), 'work'],
    ['a deck (Work, Decks)', async (p) => { await go(p, '#work'); await p.getByRole('tab', { name: 'Decks', exact: true }).first().click({ timeout: 4000 }); await p.waitForTimeout(1200); await click(p, 'Fello demo deck'); await p.waitForTimeout(2400); }, 'deck'],
    ['Your Day (the meeting)', (p) => go(p, '#your-day'), 'day'],
    ['the meeting', async (p) => { await go(p, '#your-day'); await click(p, 'Marketing weekly'); await p.waitForTimeout(2200); }, 'meeting'],
    ['the meeting, in the list', async (p) => { await go(p, '#your-day'); await p.getByRole('button', { name: 'List', exact: true }).first().click({ timeout: 4000 }).catch(() => p.getByRole('tab', { name: 'List', exact: true }).first().click({ timeout: 4000 })); await p.waitForTimeout(900); await click(p, 'Marketing weekly'); await p.waitForTimeout(2200); }, 'meeting-list', 'desk'],
    ['Sales', (p) => go(p, '#dept-sales'), 'sales'],
    ['Sales, its people', async (p) => { await go(p, '#dept-sales'); await p.locator('.tf-faces, .mtm-faces, [aria-label*="people" i]').first().click({ timeout: 4000 }); await p.waitForTimeout(300); }, 'people'],
  ];
  // --all (the overnight run): every width from a small laptop to a big monitor, and a narrow and a wide phone (Seth, Dec 17: "especially
  // on responsiveness")
  const DW = ALLW ? [[1024, 800], [1180, 820], [1280, 800], [1366, 768], [1440, 900], [1600, 900], [1920, 1080], [2560, 1400]] : [[1024, 800], [2560, 1400]];
  const PW = ALLW ? [[360, 780], [393, 852], [430, 932]] : [[393, 852]];
  const sizes = [...(WHERE.includes('desk') ? DW.map(([w, h]) => [`desk ${w}`, { viewport: { width: w, height: h } }]) : []),
    ...(WHERE.includes('phone') ? PW.map(([w, h]) => [`phone ${w}`, { ...devices['iPhone 15'], viewport: { width: w, height: h }, deviceScaleFactor: 1 }]) : [])];
  for (const [where, opts] of sizes) {
    const ctx = await b.newContext(opts), p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    for (const [label, step, shot, only] of PLACES) {
      if (only && !where.startsWith(only)) continue; // the phone has no List view: the list is its own screen
      try { await step(p); } catch (e) { console.log(`(skipped ${where} / ${label}: not reachable: ${String(e.message).split('\n')[0].slice(0, 80)})`); continue; }
      await run(`${where} / ${label}`, p, `${where.replace(' ', '-')}-${shot}`);
    }
    await ctx.close();
  }
  errs.forEach((m) => { console.log(`page error: ${m}`); n++; });
  console.log(`\n${n ? `${n} finding(s)` : 'Clean'} · ${WHERE.join(', ')} · screenshots in ${OUT} · ${Math.round((Date.now() - t0) / 1000)}s`);
  await b.close(); process.exit(n ? 1 : 0);
})();
