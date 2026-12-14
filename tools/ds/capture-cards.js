const { chromium } = require('playwright'); const fs = require('fs');
const OUT2 = (process.env.DS_TMP || __dirname) + '/cap2.json';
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
    // what's typed in a field is a property, not markup: carry it onto the copy, or a captured field shows empty
    const ins = [...t.querySelectorAll('input, textarea')], cins = [...clone.querySelectorAll('input, textarea')]; ins.forEach((e, i) => { const c = cins[i]; if (!c || !e.value) return; if (c.tagName === 'TEXTAREA') c.textContent = e.value; else c.setAttribute('value', e.value); });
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

  // ---------- CARDS
  await go('your-day'); const G = await grain();
  await add('Cards', 'NeedsYou', 'Your Day (leadership)', '.nd', 0, [['Rest'], ['Hover a row', () => hoverIn('.nd-row', 0, 0.4, 0.5)]]);
  await go('your-day'); await p.locator('.nd-row').first().click(); await p.waitForTimeout(1600);
  await add('Cards', 'NeedsYou', 'Your Day (leadership)', '.nd', 0, [['Opened in place']]);
  await go('your-day');
  // the week first (its meetings, not one Tuesday on an empty grid), then the day it rests on, then a day under the pointer
  const calView = (t) => async () => { await p.locator('.mg-grid [aria-label="Calendar view"] button', { hasText: t }).first().click({ timeout: 4000 }).catch(() => p.locator('.mg-grid button', { hasText: t }).first().click()); await p.waitForTimeout(1100); };
  await add('Cards', 'Calendar', 'Your Day', '.mg-grid', 0, [['The week', calView('Week')], ['A day', calView('Day')], ['Hover a day', () => hoverIn('.mg-mini-d', 10, 0.5, 0.5)]]);
  await add('Chat', 'ChatBar', 'Your Day', '.home-ask', 0, [['With suggestions']]);
  await go('dashboard');
  await add('Cards', 'CampaignBoard', 'Dashboard', '.cb', 0, [['Rest'], ['Hover', () => hoverIn('.cb', 0, 0.4, 0.5)]]);
  await add('Data', 'MetricTile', 'Dashboard', '.top.is-lead:not(.is-goals) > .mtile', 0, [['Rest'], ['Hover', () => hoverIn('.top.is-lead:not(.is-goals) > .mtile', 0, 0.6, 0.6)]]);
  await scrollTo('.top.is-goals');
  await add('Cards', 'GoalTiles', 'Dashboard', '.top.is-goals', 0, [['Rest'], ['Hover', () => hoverIn('.top.is-goals .kslot', 0, 0.5, 0.4)]]);
  await go('work');
  await add('Lists', 'WorkList', 'Work', '.wk-pi', 0, [['Rest'], ['Hover', () => hoverIn('.wk-pi', 0, 0.5, 0.3)]]);
  await add('Lists', 'WorkList', 'Work', '.wk-list', 0, [['Rest'], ['Hover a row', () => hoverIn('.wk-r', 1, 0.3, 0.5)]]);
  await go('agents');
  await add('Cards', 'RoutineCard', 'Agents', '.agt-card2', 0, [['Rest']]);
  // Forms: a routine's list, opened to change it; the field you add to it, in every state
  await p.locator('.agt-card2').first().click(); await p.waitForTimeout(1400); await p.locator('.rx-set .fd-act', { hasText: 'Change it' }).click(); await p.waitForTimeout(900);
  { const F = '.rx-set .rt-add .ff-w', fi = () => p.locator('.rx-set .rt-add .ff-i'); await scrollTo(F); const keep = async () => { await p.mouse.move(5, 890); };
    const first = (await p.locator('.rx-notes li:not(.rt-add) span').first().textContent()) || '';
    await add('Forms', 'Field', 'Agents', F, 0, [['Empty'], ['Clicked in', async () => { await fi().click(); await p.waitForTimeout(400); }],
      ['Typing', async () => { await fi().click(); await p.keyboard.type('Speaker notes on every', { delay: 10 }); await p.waitForTimeout(300); }],
      ['Filled', async () => { await fi().fill('Speaker notes on every slide'); await p.locator('.rx-set .rx-dl dt').first().click(); await p.waitForTimeout(400); }],
      ['Longer: it wraps and grows down', async () => { await fi().fill('Every objection they raised on the last two calls, whether the deck answers each one, and what their legal team asked us to send before the review'); await p.locator('.rx-set .rx-dl dt').first().click(); await p.waitForTimeout(500); }],
      ['Error', async () => { await fi().click(); await fi().fill(first); await p.keyboard.press('Enter'); await p.waitForTimeout(400); }]]); }
  await go('company-health');
  await add('Data', 'Heatmap', 'Company Health', '.hm', 0, [['Rest'], ['A square open', () => hoverIn('.hm-cell', 7, 0.3, 0.3)]]);
  await scrollTo('.talk');
  await add('Cards', 'NeedsYou', 'Company Health', '.talk', 0, [['Rest'], ['Hover', () => hoverIn('.talk-item', 0, 0.4, 0.5)]]);
  await go('dept-sales');
  await scrollTo('.tm-blk');
  await add('Cards', 'Deck', 'Sales', '.tm-blk', 0, [['Rest'], ['Hover', () => hoverIn('.tm-blk', 0, 0.3, 0.3)]]);
  await scrollTo('.fl-grid');
  await add('Cards', 'FileTiles', 'Sales', '.fl-grid', 0, [['Rest'], ['Hover a file', () => hoverIn('.fl-tile', 0, 0.5, 0.4)]]);
  await go('dept-revops');
  await add('Cards', 'Deck', 'RevOps', '.sd-fit', 0, [['Rest'], ['Hover', () => hoverIn('.sd-fit', 0, 0.5, 0.5)]]);
  await go('dept-sales'); const dr = p.locator('.tm-rows li').first(); await dr.scrollIntoViewIfNeeded(); await dr.click(); await p.waitForTimeout(2600);
  await add('Lists', 'Checkbox', 'Deal page', '.dp-steps', 0, [['Rest'], ['Ticked', async () => { await p.locator('.dp-tick').first().click(); await p.waitForTimeout(500); }]]);
  await add('Cards', 'TheirSide', 'Deal page', '.dp-ct', 0, [['Rest'], ['Hover Call', () => hoverIn('.dp-call', 0, 0.5, 0.5)], ['Draft open', async () => { await p.locator('.dp-ct-a > button').first().click(); await p.waitForTimeout(1600); }]]);
  // Sam's seat: his Home
  await go(''); await seat('Sam'); await hash('dashboard');
  await add('Lists', 'WorkList', "Sam's Home", '.fd-nc', 0, [['Rest'], ['Hover a row', () => hoverIn('.fd-nc li, .fd-nc [role=button]', 1, 0.4, 0.5)]]);
  await scrollTo('.fd-mv');
  await add('Lists', 'WorkList', "Sam's Home", '.fd-mv', 0, [['Rest'], ['Hover a row', () => hoverIn('.fd-mv-r', 0, 0.4, 0.5)]]);
  await scrollTo('.fd-score');
  await add('Cards', 'MonthSoFar', "Sam's Home", '.fd-score', 0, [['Rest'], ['Hover', () => hoverIn('.fd-line svg', 0, 0.55, 0.6)]]);

  // ---------- CHAT
  await go('');
  await add('Chat', 'ChatHome', 'Ask North', '.chat-shell', 0, [['Empty']]);
  await add('Chat', 'ConversationList', 'Ask North', '.chs-col', 0, [['Rest'], ['Hover', () => hoverIn('.sl-r', 2, 0.4, 0.5)]]);
  await p.locator('.chat-compose textarea, .chat-compose input, .chat-input textarea, .chat-input input').first().click().catch(() => {});
  await p.keyboard.type('Which lanes are behind?');
  await add('Chat', 'ChatBar', 'Ask North', '.chat-compose, .home-ask', 0, [['Typing']]);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1700);
  await add('Chat', 'Answer', 'Ask North', '.ch-msg.ch-north-msg', 0, [['Working']]);
  await add('Chat', 'Answer', 'Ask North', '.ch-msg.ch-user', 0, [['Rest']]);
  await p.waitForTimeout(8500);
  await add('Chat', 'Thread', 'Ask North', '.chat-shell', 0, [['Answered']]);
  await add('Chat', 'Answer', 'Ask North', '.ch-msg.ch-north-msg', 0, [['Answered']]);
  await add('Chat', 'AnswerActions', 'Ask North', '.ch-acts', 0, [['Rest'], ['Hover', () => hoverIn('.ch-acts button', 1, 0.5, 0.5)]]);
  // a person's conversation
  const dm = p.locator('.sl-r', { hasText: 'Jordan, Calvin' }); if (await dm.count()) { await dm.first().click(); await p.waitForTimeout(2500); await add('Chat', 'Thread', 'Ask North', '.chat-shell', 0, [['Direct message']]); }
  fs.writeFileSync(OUT2, JSON.stringify({ grain: G, items })); console.log('items', items.length, 'errors', errs.slice(0, 3).join(' ; ') || 'none'); await b.close(); })();
