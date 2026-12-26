#!/usr/bin/env node
// taps.js: every kind of thing you can tap, tapped once, on every page and in everything it opens (NIGHTLY 1c "every state"; overnight, Dec 26).
// A finding: a tap that changes nothing you can see, a page error, a control something else covers, or a layer with no way back to where you were.
//   node tools/review/taps.js [phone|desk] [page,page]     TAPS_FILE another build · TAPS_SHOTS a folder for a picture of each state · TAPS_DEPTH 2
// A kind is the control's tag, classes and what holds it: the first of each kind is tapped, so a list of forty rows costs one tap.
const path = require('path'), fs = require('fs'), { chromium, devices } = require('playwright');
const PHONE = process.argv[2] !== 'desk', ONLY = process.argv[3] ? process.argv[3].split(',') : null, DEPTH = +(process.env.TAPS_DEPTH || 2), SHOTS = process.env.TAPS_SHOTS;
const URL = 'file://' + path.resolve(process.env.TAPS_FILE || path.resolve(__dirname, '../../index.html'));
const PAGES = [['Ask North', ''], ['Dashboard', '#dashboard'], ['Your Day', '#your-day'], ['Work', '#work'], ['Company Health', '#company-health'], ['Sales', '#dept-sales'], ['Marketing', '#dept-marketing'],
  ['Onboarding', '#dept-onboarding'], ['Customer Value', '#dept-customer-value'], ['RevOps', '#dept-revops'], ['Product & Eng', '#dept-product-eng'], ['Agents', '#agents'], ['Settings', '#settings']].filter(([n]) => !ONLY || ONLY.includes(n));

// what can be tapped here: the outermost pointer or control, its kind, and a way to find it again
const KINDS = () => { const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (r.width < 6 || r.height < 6 || c.visibility === 'hidden' || c.pointerEvents === 'none') return false; let o = 1; for (let a = e; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); o *= +s.opacity; if (s.display === 'none' || a.inert || a.getAttribute('aria-hidden') === 'true') return false; } return o > .1; };
  const cls = (e) => [...(e.classList || [])].filter((c) => !/^(is-|on$|css-|\d)/.test(c)).slice(0, 2).join('.'), out = {}, n = {};
  for (const e of document.querySelectorAll('button, a[href], [role=button], [role=tab], [role=link], [role=menuitem], [role=option], [role=switch], summary, [onclick], [tabindex="0"]')) { if (!vis(e) || e.disabled || e.closest('.dialkit, [class*=dialkit]')) continue;
    if (e.matches('svg *') || /^(input|textarea)$/i.test(e.tagName)) continue; let h = e.parentElement; while (h && !cls(h)) h = h.parentElement; const lab = (e.getAttribute('aria-label') || e.innerText || e.title || '').trim().replace(/\s+/g, ' ').slice(0, 46);
    if (e.matches('[aria-selected=true], [aria-pressed=true][class*=seg], [aria-current], .on, .is-on') && /tab|seg|pill|lens/.test(cls(e) + ' ' + (h ? cls(h) : ''))) continue; // the one you're already on
    const kind = `${e.tagName.toLowerCase()}.${cls(e)} in ${h ? cls(h) : ''}${/tab|seg|menu/.test(cls(e) + (h ? cls(h) : '')) || !cls(e) ? ` "${lab.slice(0, 18).replace(/\d+/g, '#')}"` : ''}`; const sel = `${e.tagName.toLowerCase()}${[...(e.classList || [])].filter((c) => /^[a-z][\w-]*$/i.test(c) && !/^(is-|on$)/.test(c)).map((c) => '.' + c).join('')}`;
    n[sel] = n[sel] ?? -1; const all = [...document.querySelectorAll(sel)]; if (out[kind]) continue; out[kind] = { kind, sel, i: all.indexOf(e), lab }; }
  return Object.values(out); };
const SEEN = () => { const t = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) { const p = x.parentElement; if (!p || !x.textContent.trim()) continue; const r = p.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) t.push(x.textContent.trim()); } return { t: t.join('|'), n: document.querySelectorAll('*').length, u: location.hash, h: [...document.querySelectorAll('h1, h2, .nmc-title, .mhd-t')].map((e) => e.innerText).slice(0, 3).join('|') }; };
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);

async function open(c, hash) { const p = await c.newPage(); p.__e = []; p.on('pageerror', (e) => p.__e.push(e.message.split('\n')[0].slice(0, 120))); await p.goto(URL + hash); await p.waitForTimeout(PHONE ? 2300 : 2600); return p; }
async function tap(p, t, ready) { const l = p.locator(t.sel).nth(t.i); await l.evaluate((e) => e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }), null, { timeout: 3000 }); await p.waitForTimeout(450);
  const at = await l.evaluate((e) => { const r = e.getBoundingClientRect(), pts = [[.5, .5], [.25, .5], [.75, .5], [.5, .25], [.12, .5], [.5, .92]]; for (const [a, b] of pts) { const x = r.left + r.width * a, y = r.top + r.height * b, h = document.elementFromPoint(x, y); if (h && (e.contains(h) || h.contains(e))) return { x, y }; } const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { cover: h ? `${h.tagName.toLowerCase()}.${[...(h.classList || [])].slice(0, 2).join('.')}` : 'off the screen' }; }, null, { timeout: 3000 });
  if (at.cover) return at; if (ready) await ready(); /* what's there just before, once it's scrolled to: a scroll isn't an answer to a click (Your Day's dead + passed) */ if (PHONE) await p.touchscreen.tap(at.x, at.y); else await p.mouse.click(at.x, at.y); return at; }

(async () => { const t0 = Date.now(), b = await chromium.launch(), seen = new Set(), bad = [], done = []; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const mk = () => b.newContext(PHONE ? { ...devices['iPhone 14'], viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } });
  const queue = PAGES.map(([name, hash]) => ({ name, hash, path: [] })); let live = 0;
  const work = async () => { for (;;) { const s = queue.shift(); if (!s) { if (!live) return; await new Promise((r) => setTimeout(r, 400)); continue; } live++; let c;
    const where = `${s.name}${s.path.map((x) => ` › ${x.lab || x.kind}`).join('')}`;
    try { c = await mk(); let p = await open(c, s.hash); let ok = true;
      if (s.path.length) { const steps = s.path; for (const x of steps.slice(0, -1)) { await tap(p, x); await p.waitForTimeout(1500); } const last = steps[steps.length - 1]; let a, shot, picked = false; p.on('filechooser', () => { picked = true; }); const at = await tap(p, last, async () => { a = await p.evaluate(SEEN); shot = await p.screenshot(); });
        if (at.cover) { bad.push(`${where}: covered by ${at.cover} (${last.kind})`); ok = false; } else { const quick = await p.waitForTimeout(500).then(() => p.screenshot()); await p.waitForTimeout(1200); const z = await p.evaluate(SEEN), after = await p.screenshot(); done.push(where);
          const same = a.t === z.t && a.u === z.u && Math.abs(a.n - z.n) < 3; if (same && !picked && !(await differs(p, shot, after)) && !(await differs(p, shot, quick))) bad.push(`${where}: nothing you can see changes (${last.kind})`);
          if (SHOTS) fs.writeFileSync(path.join(SHOTS, `${PHONE ? 'p' : 'd'}-${slug(where)}.png`), after); if (same) ok = false; } }
      p.__e.forEach((m) => bad.push(`${where}: page error: ${m}`));
      if (s.path.length) (await p.evaluate(() => [...document.querySelectorAll('textarea')].filter((t) => { const r = t.getBoundingClientRect(); return t.value.trim() && r.width > 60 && r.bottom > 0 && r.top < innerHeight && t.scrollHeight > t.clientHeight + 4 && getComputedStyle(t).visibility !== 'hidden'; }).map((t) => (t.getAttribute('aria-label') || t.value).slice(0, 40)))).forEach((x) => bad.push(`${where}: words cut off in a field (${x})`));
      if (ok && s.path.length < DEPTH) for (const k of await p.evaluate(KINDS)) { if (seen.has(k.kind)) continue; seen.add(k.kind); queue.push({ ...s, path: [...s.path, k] }); }
      if (process.env.TAPS_PROGRESS) process.stderr.write(`${done.length} · ${queue.length} left · ${where}\n`);
    } catch (e) { bad.push(`${where}: couldn't: ${String(e.message).split('\n')[0].slice(0, 110)}`); } finally { if (c) await c.close().catch(() => {}); live--; } } };
  await Promise.all([work(), work()]); await b.close();
  bad.sort().forEach((m) => console.log(`- ${m}`)); console.log(`\n${bad.length ? `${bad.length} finding(s)` : 'Clean'} · ${done.length} kinds of tap · ${PHONE ? 'phone' : 'desktop'} · ${Math.round((Date.now() - t0) / 1000)}s`); process.exit(bad.length ? 1 : 0); })();

// more than a few pixels, by the page itself (no image library): two PNGs drawn on a canvas
async function differs(p, a, b) { if (a.equals(b)) return false; return p.evaluate(async ([x, y]) => { const im = async (s) => { const r = await fetch('data:image/png;base64,' + s).catch(() => null); const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height).data; }; const [u, v] = [await im(x), await im(y)]; let n = 0; for (let k = 0; k < u.length; k += 4) if (Math.abs(u[k] - v[k]) + Math.abs(u[k + 1] - v[k + 1]) + Math.abs(u[k + 2] - v[k + 2]) > 40) n++; return n > 60; }, [a.toString('base64'), b.toString('base64')]); }
