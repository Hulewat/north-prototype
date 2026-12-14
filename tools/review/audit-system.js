// The system page audit (Seth, Dec 14): opens every component in "North, taken apart" and checks the content sits under the title on its
// left edge, at real size, live (does it answer the pointer?), with no frozen copies of a state and titles only between kinds.
// Serve design-system/case (python3 -m http.server 8791 from it), then: node tools/review/audit-system.js <width> <height> <screenshot dir> [section]
// CASE_URL overrides where it's served. About 20 minutes for every section (the live chat recipes wait on North's answers).
// every open component page: is the header above the content, in one column, nothing overlapping, readable, and does it answer the pointer?
const { chromium } = require('playwright');
const [W, H, OUT, ONLY] = [+process.argv[2], +process.argv[3], process.argv[4], process.argv[5]];
const SECS = ['actions', 'forms', 'surfaces', 'voice', 'lists', 'cards', 'data', 'charts', 'chat', 'chat-screens', 'page-sections'];
(async () => { const b = await chromium.launch(); const q = await b.newPage({ viewport: { width: W, height: H } }); const errs = []; q.on('pageerror', e => errs.push(e.message));
  const rows = [];
  for (const sec of SECS) { if (ONLY && ONLY !== sec) continue;
    await q.goto((process.env.CASE_URL || 'http://127.0.0.1:8791/') + '#s-' + sec); await q.waitForTimeout(3000);
    const names = await q.evaluate(() => [...document.querySelectorAll('.sx .sk')].filter(e => e.offsetParent).map(e => e.dataset.id));
    if (!names.length) { rows.push([sec, '-', 'NO SECTION']); continue; }
    for (const id of names) {
      const c = q.locator(`.sx .sk[data-id="${id}"]`); const nm = await c.locator(':scope > b').first().innerText().catch(() => id);
      await c.click(); await q.waitForTimeout(1200);
      for (let k = 0; k < 140; k++) { const st = await q.evaluate(() => { const c = document.querySelector('.sk.is-open'); if (!c) return 'x'; const lv = c.querySelectorAll('.lv-f'); if (!lv.length) return 'cap'; return [...lv].every(f => f.classList.contains('is-on')) ? 'live' : 'wait'; }); if (st !== 'wait') break; await q.waitForTimeout(200); } await q.waitForTimeout(700);
      const m = await q.evaluate(() => { const c = document.querySelector('.sk.is-open'); if (!c) return { err: 'did not open' };
        const hd = c.querySelector('.sk-h').getBoundingClientRect(), fr = c.querySelector('iframe'), d = fr.contentDocument, R = fr.getBoundingClientRect(), sc = (/scale\(([\d.]+)/.exec(fr.style.transform) || [0, 1])[1] * 1;
        const notes = c.querySelector('.sk-n'), nL = notes ? notes.getBoundingClientRect().left : innerWidth;
        const P = (r) => ({ l: R.left + r.left * sc, t: R.top + r.top * sc, r: R.left + r.right * sc, b: R.top + r.bottom * sc });
        const lvs = [...c.querySelectorAll('.lv-f.is-on')];
        if (lvs.length) { const cr = c.getBoundingClientRect(), out = { sc: 0, n: lvs.length, caps: [...c.querySelectorAll('.lv-h')].map(e => e.textContent), issues: [], live: true }; let first = null;
          lvs.forEach((f, i) => { const [x, y, w, hh, s] = f.dataset.box.split(',').map(Number), l = cr.left + x, t = cr.top + y; out.sc = out.sc ? Math.min(out.sc, s) : s; if (!i) first = [l, t, l + w, t + hh];
            if (Math.abs(l - hd.left) > 2) out.issues.push(`kind ${i + 1} off the header's left edge (${Math.round(l)} vs ${Math.round(hd.left)})`); if (l + w > nL + 1) out.issues.push(`kind ${i + 1} runs under the notes`); if (s < 0.85) out.issues.push(`kind ${i + 1} shrunk to ${s.toFixed(2)}`); });
          if (first[1] < hd.bottom + 4 - 0 && !c.querySelector('.sk-h.is-sc')) out.issues.push(`content under/over the header (${Math.round(first[1])} < ${Math.round(hd.bottom)})`);
          out.head = [Math.round(hd.left), Math.round(hd.bottom)]; out.first = first.map(Math.round); return out; }
        const blks = [...d.querySelectorAll('.ds-blk, .dsx-f')].filter(x => getComputedStyle(x).display !== 'none');
        const paint = (root, skipCap) => { let u = null; const add = (r) => { if (r.width < 1 || r.height < 1) return; u = u ? { left: Math.min(u.left, r.left), top: Math.min(u.top, r.top), right: Math.max(u.right, r.right), bottom: Math.max(u.bottom, r.bottom) } : { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; };
          const tw = d.createTreeWalker(root, NodeFilter.SHOW_TEXT), rg = d.createRange(); let minF = 99;
          for (let n; (n = tw.nextNode());) { if (!n.textContent.trim() || (skipCap && n.parentElement.closest('.ds-cap, figcaption'))) continue; const cs = getComputedStyle(n.parentElement); if (cs.visibility === 'hidden' || +cs.opacity === 0 || cs.color === 'rgba(0, 0, 0, 0)') continue; rg.selectNodeContents(n); const r = rg.getBoundingClientRect(); if (r.width < 1) continue; add(r); minF = Math.min(minF, parseFloat(cs.fontSize)); }
          root.querySelectorAll('*').forEach(e => { if (skipCap && e.closest('.ds-cap, figcaption')) return; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return; if (e.closest('svg')) { if (/^(path|rect|circle|line|polyline|polygon|ellipse)$/.test(e.tagName) && !((cs.fill === 'none' || /, 0\)$/.test(cs.fill)) && (cs.stroke === 'none' || /, 0\)$/.test(cs.stroke)))) add(e.getBoundingClientRect()); return; } if (/^(IMG|CANVAS)$/.test(e.tagName) || (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && e.getBoundingClientRect().width < d.body.clientWidth * .95)) add(e.getBoundingClientRect()); });
          return { u, minF }; };
        const out = { sc: +sc.toFixed(2), n: blks.length, caps: blks.map(x => { const cp = x.querySelector(':scope > .ds-cap, :scope > figcaption'); return cp && getComputedStyle(cp).display !== 'none' ? cp.textContent.trim().slice(0, 28) : ''; }), issues: [] };
        if (!blks.length) { out.issues.push('no content'); return out; }
        const first = paint(blks[0], true); if (!first.u) { out.issues.push('first state paints nothing'); return out; } const f = P(first.u);
        out.head = [Math.round(hd.left), Math.round(hd.bottom)]; out.first = [Math.round(f.l), Math.round(f.t), Math.round(f.r), Math.round(f.b)];
        if (f.t < hd.bottom - 2 && f.r > hd.left && f.l < hd.right) out.issues.push(`content under/over the header (content top ${Math.round(f.t)} < header bottom ${Math.round(hd.bottom)})`);
        if (f.t < hd.bottom - 2 && f.r <= hd.left + 2) out.issues.push(`content BESIDE the header (content ${Math.round(f.l)}-${Math.round(f.r)}, header from ${Math.round(hd.left)})`);
        if (Math.abs(f.l - hd.left) > 3) out.issues.push(`not on the header's left edge (${Math.round(f.l)} vs ${Math.round(hd.left)})`);
        if (f.r > nL + 1) out.issues.push(`runs under the notes (${Math.round(f.r)} > ${Math.round(nL)})`);
        if (first.minF * sc < 10.5) out.issues.push(`text shrunk to ${(first.minF * sc).toFixed(1)}px (scale ${sc.toFixed(2)})`);
        // a visible caption over its own content
        blks.forEach((x) => { const cp = x.querySelector(':scope > .ds-cap, :scope > figcaption'); if (!cp || getComputedStyle(cp).display === 'none') return; const cr = cp.getBoundingClientRect(), pu = paint(x, true).u; if (pu && cr.bottom > pu.top + 1 && cr.right > pu.left && cr.left < pu.right) out.issues.push(`title "${cp.textContent.trim().slice(0, 20)}" overlaps its content`); });
        const frozen = out.caps.filter(t => /hover|open|typing|ticked|draft open|working/i.test(t)); if (frozen.length) out.issues.push(`frozen interaction states: ${frozen.join(', ')}`);
        if (blks.length > 1) out.issues.push(`${blks.length} stacked copies`);
        return out; });
      // does it answer the pointer? hover the first state's middle, compare
      let live = '?'; if (m.first) { const [l, t, r, bb] = m.first, clip = { x: Math.max(0, l - 4), y: Math.max(0, t - 4), width: Math.min(W, r + 4) - Math.max(0, l - 4), height: Math.min(H, bb + 4) - Math.max(0, t - 4) };
        if (clip.width > 4 && clip.height > 4) { await q.mouse.move(W - 5, H - 5); await q.waitForTimeout(250); const a = await q.screenshot({ clip }); let ch = false;
          for (const [fx, fy] of [[.5, .5], [.3, .3], [.7, .6], [.5, .2]]) { await q.mouse.move(l + (r - l) * fx, t + (bb - t) * fy); await q.waitForTimeout(450); const z = await q.screenshot({ clip }); if (!z.equals(a)) { ch = true; break; } }
          live = ch ? 'yes' : 'NO'; } }
      if (m.issues && live === 'NO') m.issues.push('nothing answers the pointer');
      await q.mouse.move(W - 5, H - 5); await q.waitForTimeout(200); await q.screenshot({ path: `${OUT}/${sec}--${id.replace(/[^a-z0-9]+/gi, '_')}.png` });
      rows.push([sec, nm, m]);
      await q.keyboard.press('Escape'); await q.waitForTimeout(700);
    } }
  for (const [s, n, m] of rows) console.log(`${s} / ${n}: ${typeof m === 'string' ? m : m.err || `${m.live ? 'LIVE ' : ''}sc ${m.sc} · ${m.n} ${m.live ? 'kinds' : 'blk'} [${m.caps.join('|')}]\n    ${m.issues.length ? m.issues.join('\n    ') : 'ok'}`}`);
  console.log('errors', [...new Set(errs)].slice(0, 6)); await b.close(); })();
