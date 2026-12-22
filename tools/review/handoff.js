// The hand-off lands where it says (Seth, Dec 20: "the mobile animation is janky"). Your Day's hand-off card raises the plan in the
// chat; Hand off all lifts the rows, gathers them and carries them down into In progress. Fails when, on the phone or the desktop:
//  - the stack's stand-in comes to rest away from In progress's front card (the phone's landed 33px low, then the real card jumped up:
//    the ×'s stand-in narrowed the rows mid-flight, so two wrapped a line taller), or
//  - the conversation scrolls while the rows are in the air (the phone's thread followed its bottom 34px during the lift).
// node tools/review/handoff.js [--file <build.html>]   (about 40 seconds; run it alone: it times frames)
const path = require('path'); const { chromium, devices } = require('playwright');
const fi = process.argv.indexOf('--file'), FILE = fi > 0 ? process.argv[fi + 1] : path.resolve(__dirname, '../../index.html');
const URL = 'file://' + path.resolve(FILE);
(async () => { const b = await chromium.launch(); let bad = 0;
  for (const phone of [true, false]) { const ctx = await b.newContext(phone ? { ...devices['iPhone 15'] } : { viewport: { width: 1280, height: 900 } }), q = await ctx.newPage(); const where = phone ? 'phone 393' : 'desktop 1280';
    await q.goto(URL); await q.waitForTimeout(4500);
    if (phone) await q.evaluate(() => dispatchEvent(new CustomEvent('north-m:page', { detail: 'day' })));
    else await q.evaluate(() => { const a = [...document.querySelectorAll('aside.side .nav-row, aside.side button')].find((e) => e.textContent.trim().startsWith('Your Day')); if (a) a.click(); });
    await q.waitForTimeout(2000);
    if (!(await q.locator('.ho-card').count())) { console.log(`${where}: no hand-off card on this build (skipped)`); await ctx.close(); continue; }
    const cb = await q.locator('.ho-card').boundingBox(); await q.mouse.click(cb.x + 60, cb.y + cb.height / 2); await q.waitForTimeout(2400);
    // as Seth does it on the phone: say who does one first, so the thread is under the card when he hands them off
    if (phone && await q.locator('.nmc-bar .ed').count()) { await q.locator('.nmc-bar .ed').click(); await q.keyboard.type('Marco does 4 with Jordan'); await q.keyboard.press('Enter'); await q.waitForTimeout(1500);
      await q.evaluate(() => document.activeElement && document.activeElement.blur()); await q.waitForTimeout(500); }
    await q.evaluate(() => { window.__H = []; const t0 = performance.now(); const tick = () => { const p = document.querySelector('.plc:not(.rpc) .mtc-p');
        if (p) { const P = p.getBoundingClientRect(), fl = document.querySelector('.plc-fly'), f = document.querySelector('.plc-ipf'), sc = document.querySelector('.nmc-list') || p.closest('[class*="scroll"]');
          window.__H.push({ t: performance.now() - t0, fl: fl ? fl.getBoundingClientRect().top - P.top : null, f: f ? f.getBoundingClientRect().top - P.top : null, s: sc ? sc.scrollTop : 0 }); }
        if (performance.now() - t0 < 4500) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    await q.locator('.plc:not(.rpc) .mtc-go').click(); await q.waitForTimeout(4800);
    const H = await q.evaluate(() => window.__H), fly = H.filter((h) => h.fl != null);
    if (!fly.length) { console.log(`${where}: no stand-in seen`); bad++; await ctx.close(); continue; }
    const last = fly[fly.length - 1], rest = H.filter((h) => h.f != null).pop(), off = Math.round(last.fl - rest.f);
    const sc = fly.map((h) => h.s), drift = Math.round(Math.max(...sc) - Math.min(...sc));
    const ok = Math.abs(off) <= 2 && drift <= 1; if (!ok) bad++;
    console.log(`${where}: ${ok ? 'ok' : 'FAIL'}: lands ${off}px from In progress's card, the thread moves ${drift}px while the rows are in the air`);
    await ctx.close(); }
  await b.close(); process.exit(bad ? 1 : 0); })();
