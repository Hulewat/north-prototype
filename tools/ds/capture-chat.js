const { chromium } = require('playwright'); const fs = require('fs');
const OUT2 = (process.env.DS_TMP || __dirname) + '/cap3.json';
const items = [];
const ONLY = process.argv[2] ? new RegExp(process.argv[2]) : null;
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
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


  const last = async (sel) => Math.max(0, (await p.locator(sel).count()) - 1);
  const ask = async (q, wait = 9000) => { const inp = p.locator('.chat-compose textarea, .chat-compose input, .chat-input textarea, .chat-input input').first(); await inp.click().catch(() => {}); await p.keyboard.type(q); await p.keyboard.press('Enter'); await p.waitForTimeout(wait); };
  await go('');
  // routines: the offer North makes in a conversation (Beyonce's Monday sync)
  await hash('dashboard'); const rb = p.locator('.demo-routine'); if (await rb.count()) { await rb.first().evaluate((e) => e.click()); await p.waitForTimeout(3500);
    await add('Cards', 'RoutineOffer', 'Chat · a routine North offers', '.ch-msg:has(.rt)', await last('.ch-msg:has(.rt)'), [['Offered'], ['Hover', () => hoverIn('.rt', 0, 0.4, 0.3)]]); }
  else console.log('  no routine demo');
  // a job landing: the toast
  await go(''); await hash('dashboard'); const jb = p.locator('.demo-land').first(); if (await jb.count()) { await jb.evaluate((e) => e.click()); await p.waitForTimeout(700);
    await add('Chat', 'Toast', 'Anywhere', '[class*="toast"]:not([class*="toast-"])', 0, [['Shown']]); }
  // actions North drafts in the chat: a meeting, a task, a message
  await go('');
  await ask('Book a meeting with Heather tomorrow about the hiring plan');
  await add('Chat', 'MeetingCard', 'Chat · book a meeting', '.ch-msg.ag-msg', await last('.ch-msg.ag-msg'), [['Drafted']]);
  await ask('Remind Jordan to send the renewal list by Friday');
  await add('Chat', 'TaskCard', 'Chat · ask someone to do something', '.ch-msg.ag-msg', await last('.ch-msg.ag-msg'), [['Drafted']]);
  await ask('Tell Heather the hiring plan is approved');
  await add('Chat', 'MessageCard', 'Chat · send a message', '.ch-msg.ag-msg', await last('.ch-msg.ag-msg'), [['Drafted']]);
  // an answer with an agent's take, then taking it to Google Chat
  await go('');
  await ask('Why is Outbound behind?', 10000);
  const li = await last('.ch-msg.ch-north-msg');
  await add('Chat', 'AnswerWithTake', 'Chat · an agent has a take', '.ch-msg.ch-north-msg', li, [['Answered']]);
  const gc = p.locator('.ch-gc').last(); if (await gc.count()) { await gc.click(); await p.waitForTimeout(1400);
    await add('Chat', 'GoogleChat', 'Chat · continue in Google Chat', '.ch-msg.ch-north-msg', await last('.ch-msg.ch-north-msg'), [['Picking who']]); }
  // routines you have, on the Agents page
  await go('agents'); const rl = p.locator('.rtl, [class*="rt-list"], .rl'); console.log('  routine list count', await rl.count());
  fs.writeFileSync(OUT2, JSON.stringify({ items })); console.log('items', items.length, 'errors', errs.slice(0, 3).join(' ; ') || 'none'); await b.close(); })();
