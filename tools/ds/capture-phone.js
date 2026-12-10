const { chromium } = require('playwright'); const fs = require('fs');
const OUT2 = (process.env.DS_TMP || __dirname) + '/cap-phone.json';
const items = [];
const ONLY = process.argv[2] ? new RegExp(process.argv[2]) : null;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const go = async (hash) => { await p.goto('about:blank'); await p.goto('file:///home/claude/north-prototype._/index.html' + (hash ? '#' + hash : '')); await p.waitForTimeout(3600); };
  // snap the element (and, if given, extra floating elements like tooltips positioned relative to it)
  const snap = async (sel, idx = 0) => p.evaluate(({ sel, idx }) => {
    const t = typeof sel === 'string' ? document.querySelectorAll(sel)[idx] : null; if (!t) return null;
    const rect = t.getBoundingClientRect();
    const chain = []; let n = t.parentElement; while (n && n !== document.body && n !== document.documentElement) { chain.unshift({ tag: n.tagName.toLowerCase(), cls: n.getAttribute('class') || '' }); n = n.parentElement; }
    document.querySelectorAll('[data-hov]').forEach((x) => x.removeAttribute('data-hov'));
    const hov = [...document.querySelectorAll(':hover')]; hov.forEach((x) => { if (t.contains(x) || x === t) x.setAttribute('data-hov', ''); });
    const cvs = [...t.querySelectorAll('canvas')].map((c) => { try { return c.toDataURL(); } catch (e) { return ''; } });
    const clone = t.cloneNode(true); hov.forEach((x) => x.removeAttribute('data-hov'));
    [...clone.querySelectorAll('canvas')].forEach((c, i) => { const img = document.createElement('img'); img.src = cvs[i]; img.className = c.className; img.setAttribute('style', c.getAttribute('style') || ''); img.style.width = c.getBoundingClientRect ? (c.style.width || '') : ''; c.replaceWith(img); }); clone.querySelectorAll("script").forEach((x) => x.remove());
    // floating tips drawn in a portal: bring them in, placed where they sit relative to the element
    const extra = [...document.querySelectorAll('body > .tip, body > [class*="cv-tip"], body > .chart-tip, .cv-tip')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && !t.contains(e); }).map((e) => { const r = e.getBoundingClientRect(); const c = e.cloneNode(true); c.style.position = 'absolute'; c.style.left = (r.left - rect.left) + 'px'; c.style.top = (r.top - rect.top) + 'px'; c.style.right = 'auto'; c.style.bottom = 'auto'; c.style.transform = 'none'; c.style.translate = 'none'; return c.outerHTML; });
    clone.style.position = 'relative'; clone.style.left = 'auto'; clone.style.top = 'auto'; clone.style.right = 'auto'; clone.style.bottom = 'auto'; const W = Math.min(rect.width, 1120); clone.style.width = W + 'px'; if (rect.width > 1120) clone.style.overflow = 'hidden'; clone.style.height = rect.height + 'px'; clone.style.margin = '0'; clone.style.flex = 'none'; clone.style.transform = 'none'; clone.style.translate = 'none';
    if (extra.length) clone.insertAdjacentHTML('beforeend', extra.join(''));
    // first-run tips are onboarding, not the component: never in a capture
    clone.querySelectorAll('.ob-tip').forEach((x) => x.remove()); clone.querySelectorAll('.is-hint').forEach((x) => x.classList.remove('is-hint'));
    let html = clone.outerHTML;
    for (let i = chain.length - 1; i >= 0; i--) { const c = chain[i]; const tag = /^(ul|ol|li|table|tbody|tr|td|thead|th|dl)$/.test(c.tag) ? c.tag : 'div'; html = `<${tag} class="${c.cls.replace(/"/g, '')}" data-w>${html}</${tag}>`; }
    return { html, w: Math.round(W), h: Math.round(rect.height) };
  }, { sel, idx });
  const hoverIn = async (sel, idx, fx = 0.5, fy = 0.5) => { const el = p.locator(sel).nth(idx); await el.scrollIntoViewIfNeeded(); const bb = await el.boundingBox(); if (!bb) return false; await p.mouse.move(bb.x + bb.width * fx, bb.y + bb.height * fy, { steps: 4 }); await p.waitForTimeout(900); return true; };
  const add = async (family, name, where, sel, idx, states, note) => {
    if (ONLY && !ONLY.test(name)) return;
    const out = { family, name, where, note: note || '', states: [] };
    for (const [label, act] of states) { try { if (act) await act(); const s = await snap(sel, idx); if (s) out.states.push({ label, ...s }); else console.log('  miss', name, label); } catch (e) { console.log('  err', name, label, e.message.slice(0, 120)); } await p.mouse.move(5, 890); await p.waitForTimeout(400); }
    items.push(out); console.log(family, '·', name, out.states.map((s) => `${s.label} ${s.w}x${s.h} ${Math.round(s.html.length / 1024)}K`).join(' | '));
  };
  const scrollTo = async (sel, idx = 0) => { try { const el = p.locator(sel).nth(idx); await el.scrollIntoViewIfNeeded({ timeout: 4000 }); await p.waitForTimeout(500); } catch (e) { console.log('  noscroll', sel); } };
  const seat = async (name) => { await p.locator('.acct, .side-foot button').last().click().catch(() => {}); await p.waitForTimeout(600); const o = p.locator('.acct-o', { hasText: name }); if (await o.count()) { await o.first().click(); await p.waitForTimeout(2500); } };
  const hash = async (h) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(3200); };
  p.setDefaultTimeout(6000);
  const grain = async () => p.evaluate(() => { const f = document.getElementById('grain'); return f ? f.closest('svg').outerHTML : ''; });

  // ---------- THE PHONE: only where the phone's part differs from desktop's (its own build, not desktop scaled down). Each lands
  // on the same component page as its desktop twin, or as a part of its own where desktop has none. Captured at an iPhone 15's size
  const tap = async (sel, i = 0) => { await p.locator(sel).nth(i).click(); await p.waitForTimeout(1400); };
  const ph = async (family, name, where, sel, idx, states) => { const n0 = items.length; await add(family, name, where, sel, idx, states); for (const it of items.slice(n0)) { it.phone = true; it.states.forEach((s) => { s.phone = true; s.where = where; }); } };
  await go('your-day'); const G = await grain();
  await ph('Cards', 'NeedsYou', 'Your Day', '.nmc-dcard', 0, [['On the phone']]);
  await ph('Cards', 'Calendar', 'Your Day', '.mday-calsec', 0, [['On the phone']]);
  await ph('Surfaces', 'TopBar', 'Every page', 'header.nmc-top', 0, [['On the phone']]);
  await ph('Chat', 'AskBar', 'Every page', '.mhm-orb', 0, [['On the phone: North, at the foot']]);
  await tap('header.nmc-top .mwk-bar button', 0);
  await ph('Surfaces', 'Menu', 'Every page', '.mm', 0, [['On the phone, open']]);
  await go('your-day'); await tap('header.nmc-top .mwk-bar button', 1);
  await ph('Surfaces', 'Sheet', 'Your Day', '.msheet', 0, [['On the phone: a new meeting']]);
  await go('dashboard');
  await ph('Data', 'MetricTile', 'Dashboard', '.mhm-keys', 0, [['On the phone']]);
  // Work's rows on the phone are desktop's rows: not added
  await go('');
  await ph('Chat', 'Composer', 'Ask North', '.nmc-barwrap', 0, [['On the phone']]);
  fs.writeFileSync(OUT2, JSON.stringify({ grain: G, items })); console.log('phone items', items.length, 'errors', errs.slice(0, 3).join(' ; ') || 'none'); await b.close(); })();
