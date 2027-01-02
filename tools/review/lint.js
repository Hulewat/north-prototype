#!/usr/bin/env node
// lint.js: North's taste checks, read straight from the page (no screenshots, no model). About 30 seconds an area.
// Usage: node tools/review/lint.js [area,area]   (areas: chat, day, dash, work, team, health, agents, settings, desk; omit for all)
// desk is desktop, at 1024 and 2560: its surfaces (pills, white boxes with an edge, grey moves) and chart labels under 9px
// Pages that wear the hierarchy (html.hz) are also checked against it (26: three steps of space, 27: navy only for moves)
// Each check is one of Seth's corrections turned into a rule a script can test. A finding prints the screen, the element and
// what's wrong. Exit 1 when anything is found. Add a check here whenever Seth corrects something a script could catch.
const path = require('path');
const { chromium, devices } = require('playwright'); const { LOOK, TRY } = require('./lint-dec23.js'); // Dec 23's corrections (63-79): LOOK on every screen, TRY once for the phone and once for the desktop
const URL = 'file://' + path.resolve(process.env.LINT_FILE || path.resolve(__dirname, '../../index.html')) + (process.env.LINT_QS || ''); // LINT_FILE: check another build (to prove a new check catches the old bug)
const ALLW = process.argv.includes('--all'), ARGS = process.argv.slice(2).filter((a) => a !== '--all');
const AREAS = ARGS[0] ? ARGS[0].split(',') : ['chat', 'day', 'dash', 'work', 'team', 'health', 'agents', 'settings', 'desk'];

// desktop's surfaces (Seth, Dec 16 "Tonight" 5: "lint's surface checks read only the phone", so a white dropdown on a cream tile
// passed on desktop), and its charts' labels (Tonight 4: at 1024 a chart scaled to its box drew 6px labels). Run at 1024 and 2560
const DESK_CHECKS = () => {
  const out = [], vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && c.visibility !== 'hidden' && +c.opacity > 0.05; };
  const name = (e) => `${e.tagName.toLowerCase()}.${[...(e.classList || [])].slice(0, 2).join('.')} "${(e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 34)}"`;
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const grey = (s) => { const [r, g, b, a = 1] = rgb(s); if (a < 0.5) return false; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx - mn < 28 && mx > 100 && mx < 200; };
  // the fill under an element: the first ancestor that paints one
  const under = (e) => { for (let a = e.parentElement; a; a = a.parentElement) { const c = rgb(getComputedStyle(a).backgroundColor); if ((c[3] ?? 1) > 0.5) return c; } return [255, 255, 255, 1]; };
  for (const e of [...document.querySelectorAll('body *')].filter(vis)) {
    if (e.closest('.dialkit, [class*="dialkit"], svg')) continue;
    const c = getComputedStyle(e), r = e.getBoundingClientRect(), rad = parseFloat(c.borderTopLeftRadius) || 0;
    const filled = (rgb(c.backgroundColor)[3] ?? 1) > 0.05 && c.backgroundColor !== 'rgba(0, 0, 0, 0)', edged = c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0;
    if (r.height >= 18 && r.height <= 52 && r.width > r.height * 1.6 && rad >= r.height / 2 - 1 && (filled || edged) && (e.innerText || '').trim()) out.push(`pill: ${name(e)}`);
    // a white box with an edge on a cream surface (a dropdown that missed --dd-fill)
    const [wr, wg, wb, wa = 1] = rgb(c.backgroundColor), [ur, ug, ub] = under(e);
    if (wa > 0.9 && wr > 251 && wg > 251 && wb > 251 && edged && r.width > 40 && r.height > 20 && !(ur > 251 && ug > 251 && ub > 251) && !e.closest('.nav-active, nav, aside, .wk-pic, [class*="-pic"], [class*="cover"], [class*="thumb"], .bcv, .sd-fit, .sd-scale') && !(e.matches('.main') && e.querySelector('.agt'))) out.push(`white box with an edge on a cream surface: ${name(e)}`); // (Agents is the team on white on purpose: its photos are shot on white, Figma 166:950) // not the sidebar's selection, nor inside a picture of a page
  }
  const face = (x) => { for (let a = x, k = 0; a && k < 3; a = a.parentElement, k++) { const r = a.getBoundingClientRect(), c = getComputedStyle(a); if (r.width > 8 && r.width <= 44 && Math.abs(r.width - r.height) <= 2 && parseFloat(c.borderTopLeftRadius) >= r.width * 0.4 && (a.textContent || '').trim().length <= 3) return true; } return false; }; // a face drawn as initials is a picture, not words (Dec 17: the other teams' people)
  for (const e of [...document.querySelectorAll('button, [role=button], a')].filter(vis)) {
    const c = getComputedStyle(e), txt = (e.innerText || '').trim();
    if ([...e.querySelectorAll('*'), e].filter((x) => [...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).every(face)) continue; // faces, with or without a chevron: a picture you open
    if (!txt || txt.length > 40 || txt.includes('\n') || e.matches('[role=tab], [aria-pressed], [aria-selected]') || e.matches('.mg-mini-d.is-out') /* a month's calendar greys the days of the months beside it: the convention */ || e.closest('nav, aside, .sb, .side, [role=tablist], [role=menu], [role=listbox]')) continue;
    if (grey(c.color) && (rgb(c.backgroundColor)[3] ?? 1) < 1) out.push(`grey move (looks disabled): ${name(e)}`);
  }
  // 25. a row speaks in at most two type styles, size, weight and colour together (Seth, Dec 16: Settings' crew row, a name, a level
  // and the bar's %, was "more type styles and its just messy"; his rule: a small component never piles up sizes, colours, weights)
  for (const row of [...document.querySelectorAll('li, [role=row], .mtm-r, .st-cr-r')].filter(vis)) {
    if (row.querySelector('li, [role=row], .mtm-r') || row.closest('[role=menu], [role=listbox], .tip, [role=tooltip]')) continue; // the innermost rows; a menu's and a tip's are their own
    const st = new Set();
    for (const x of [row, ...row.querySelectorAll('*')]) { if (x.closest('svg, .wk-pic, [class*="-pic"], [class*="cover"], [class*="thumb"], .bcv') || !vis(x) || ![...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      if (x.parentElement && x.parentElement.childElementCount > 6 && (x.textContent || '').trim().length <= 2) continue; // a shimmer's letters, each its own span
      const c = getComputedStyle(x); st.add(`${Math.round(parseFloat(c.fontSize))}px ${c.fontWeight} ${c.color}`); }
    // a note for Seth, not a failure, until he says how far it goes (the Work list's rows run to 8 styles)
    if (st.size > 2) out.push(`note: a row in ${st.size} type styles (${[...st].join(' · ')}): ${name(row)}`);
  }
  // a chart's label under 9px as drawn (its font size times the svg's scale)
  for (const t of document.querySelectorAll('svg text')) { if (!vis(t) || !t.textContent.trim() || t.closest('.wk-pic, [class*="thumb"], [class*="-pic"], [class*="cover"], [aria-hidden="true"]')) continue; // a thumbnail is a picture of a chart, drawn small on purpose
    const svg = t.ownerSVGElement, vb = svg && svg.viewBox && svg.viewBox.baseVal, k = vb && vb.width ? svg.getBoundingClientRect().width / vb.width : 1, px = parseFloat(getComputedStyle(t).fontSize) * k;
    if (px < 9) out.push(`chart label ${px.toFixed(1)}px (under 9): ${name(t)} in ${name(svg.parentElement)}`); }
  // 28. a row's last thing ends at the row's end (Seth, Dec 17: "the percentages should be right aligned to the end it feels random
  // right there in the middle"): a list row (a grid or flex row, wide and short) whose last piece with something in it stops more
  // than 80px short of the row's end, while the row's other pieces leave that space empty, reads as a column that lost its place
  const hasIn = (k) => (k.textContent || '').trim() || k.querySelector('svg, img, canvas, [class*="bar"], [class*="pr"]');
  for (const row of document.querySelectorAll('li, [role=button], [class*="-r"], [class*="row"]')) { const c = getComputedStyle(row); if (!/grid|flex/.test(c.display) || c.flexDirection === 'column' || !vis(row) || row.closest('nav, aside, svg, [role=menu], [role=listbox], [role=tablist], .wk-pic, [class*="thumb"], [class*="-pic"]')) continue;
    const r = row.getBoundingClientRect(); if (r.width < 400 || r.height > 120) continue;
    const kids = [...row.children].filter((k) => getComputedStyle(k).display !== 'none' && k.getBoundingClientRect().width > 0 && hasIn(k)); if (kids.length < 3) continue;
    if (kids.some((k) => kids.some((q) => q.getBoundingClientRect().top >= k.getBoundingClientRect().bottom - 2))) continue; // a grid of tiles over two lines (Agents' agents) isn't a row: its last line may stop short
    const last = kids[kids.length - 1], lr = last.getBoundingClientRect(), padR = parseFloat(c.paddingRight) || 0;
    // where the last piece's own content ends (a cell can run to the edge while what's in it stops in the middle)
    let end = lr.left; for (const d of [last, ...last.querySelectorAll('*')]) { const q = d.getBoundingClientRect(); if (q.width > 0 && q.height > 0 && (d === last ? false : true) && (d.children.length === 0 || /svg|img/i.test(d.tagName))) end = Math.max(end, q.right); }
    // a column that runs to the row's end with its words set left (a table's owner column) is a column: only a piece whose own cell
    // stops short, or that has empty cells after it, has lost its place
    const after = [...row.children].slice([...row.children].indexOf(last) + 1).some((k) => getComputedStyle(k).display !== 'none' && k.getBoundingClientRect().width > 0 && !hasIn(k));
    const cellShort = r.right - padR - lr.right > 80;
    const short = r.right - padR - end; if (short > 80 && (after || cellShort)) out.push(`a row's last piece stops ${Math.round(short)}px short of the row's end (right-align it, or let the name take the room): ${name(last)} in ${name(row)}`); }
  // 49. a count has its rows: Your Day's title says how many tasks, and the list under it shows that many (rows, and its See N more)
  // (Seth, Dec 20: "why does it say 2 tasks 1 meeting but no tasks are being shown": the meeting's tasks were counted, never listed;
  // "All 7 of what ... see one more": the card, the title and the list each counted differently)
  { const h = [...document.querySelectorAll('h1')].find((x) => vis(x) && /Your Day/.test(x.textContent)), sec = document.querySelector('section.nd');
    const m = h && h.textContent.match(/(\d+|One|one) tasks?/); if (m) { const n = /one/i.test(m[1]) ? 1 : +m[1];
      const rows = sec ? [...sec.querySelectorAll(':scope ul > li')].filter((li) => vis(li) && !li.querySelector('.nd-more')).length : 0;
      const more = sec && [...sec.querySelectorAll('.nd-more-t')].map((x) => (x.textContent.match(/See (\d+) more/) || [0, 0])[1]).map(Number).reduce((a, b) => a + b, 0) || 0;
      // the hand-off card holds what North can hand off (Seth, Dec 22: "bundle everything else in handed off"): its number is on screen too
      const card = sec ? [...sec.querySelectorAll('.ho-card b')].filter(vis).map((x) => (x.textContent.match(/(\d+) tasks? can be handed off/) || [0, 0])[1]).map(Number).reduce((a, b) => a + b, 0) : 0;
      if (rows + more + card !== n) out.push(`Your Day says ${n} ${n === 1 ? 'task' : 'tasks'}, its list shows ${rows + more + card} (${rows} rows${more ? `, See ${more} more` : ''}${card ? `, ${card} in the hand-off card` : ''}): every task it counts is on screen`); } }
  // 49b. Your Day's hand-off card stands on the ask bar's edges, and its move ends where the rows' buttons end (Seth, Dec 20: "why is
  // this wider than the chat bar"; "handoff button should be aligned with all the other buttons")
  { const card = [...document.querySelectorAll('.nd .ho-card')].find(vis), bar = [...document.querySelectorAll('form.composer:not(.is-docked)')].find(vis);
    if (card && bar) { const c = card.getBoundingClientRect(), k = bar.getBoundingClientRect();
      if (Math.abs(c.left - k.left) > 1 || Math.abs(c.right - k.right) > 1) out.push(`the hand-off card off the ask bar's edges: ${Math.round(c.left - k.left)}px at the left, ${Math.round(c.right - k.right)}px at the right`);
      const mv = [...card.querySelectorAll('.rt-b, .ho-go')].find(vis), rb = [...document.querySelectorAll('section.nd ul > li .nd-a .rt-b')].find(vis);
      if (mv && rb && Math.abs(mv.getBoundingClientRect().right - rb.getBoundingClientRect().right) > 1) out.push(`the hand-off card's move ends ${Math.round(mv.getBoundingClientRect().right - rb.getBoundingClientRect().right)}px off the rows' buttons`); } }
  return out;
};

// the hierarchy (DESIGN-RULES "Hierarchy"; Seth, Dec 17: "i want this built into the rules and spacing and creating components").
// Run on any screen that wears the layer (html.hz), phone and desktop; a page not yet walked onto it isn't checked against it
const HZ_CHECKS = () => {
  // the whole page when it wears the layer (html.hz); otherwise only a sheet that wears it on its own (a routine opened over Agents)
  const ALLHZ = document.documentElement.classList.contains('hz'); if (!ALLHZ && !document.querySelector('.hz')) return []; const IN = (e) => ALLHZ || !!e.closest('.hz');
  // the whole page, not just its first screen: a colour is wrong below the fold too (Dec 17: the Dashboard's board passed while it
  // sat under the fold); what a scroller has scrolled away still counts, what a box clips away doesn't
  const out = [], vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); if (!(r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth && c.visibility !== 'hidden' && +c.opacity > 0.05)) return false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const ac = getComputedStyle(a); if (+ac.opacity < 0.05) return false; if (ac.overflow === 'visible' || /auto|scroll/.test(ac.overflowY)) continue; const q = a.getBoundingClientRect(); if (r.bottom <= q.top || r.top >= q.bottom) return false; } return true; };
  const name = (e) => `${e.tagName.toLowerCase()}.${[...(e.classList || [])].slice(0, 2).join('.')} "${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34)}"`;
  const own = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const face = (x) => { for (let a = x, k = 0; a && k < 3; a = a.parentElement, k++) { const r = a.getBoundingClientRect(), c = getComputedStyle(a); if (r.width > 8 && r.width <= 44 && Math.abs(r.width - r.height) <= 2 && parseFloat(c.borderTopLeftRadius) >= r.width * 0.4 && (a.textContent || '').trim().length <= 3) return true; } return false; }; // a face drawn as initials is a picture, not words (Dec 17: the other teams' people)
  const SKIP = 'svg, .dialkit, [class*="dialkit"], .tip, [role=tooltip], [aria-hidden="true"], .wk-pic, [class*="-pic"], [class*="thumb"], [class*="cover"], .bcv, .sr, .sr-only, input, textarea, [contenteditable]';
  // 26. three steps you can see: a section's or a group's name sits on what it names, clearly closer to it than to what's above
  // (Seth, Dec 16: "the spacing between sections is all even and the spacing of subtitles"). Measured in the column the name sits
  // in: the nearest box under it and the nearest above it
  // a box is what's drawn: a text's own lines (a heading's block runs the column's width, its words don't), or a picture or control
  const drawn = (e) => { if (!own(e)) return e.getBoundingClientRect(); const rg = document.createRange(); rg.selectNodeContents(e); return rg.getBoundingClientRect(); };
  const boxes = [...document.querySelectorAll('body *')].filter((e) => !e.closest(SKIP) && (own(e) || /^(IMG|BUTTON|LI|SVG)$/i.test(e.tagName)) && vis(e)).map((e) => [e, drawn(e)]).filter(([, q]) => q.width > 0 && q.height > 0);
  for (const h of [...document.querySelectorAll('h2, h3, h4, .dh-sec, .st-gh, .mst-gh, .mhm-h h3, [role=heading]')].filter((e) => IN(e) && vis(e) && !e.closest(SKIP + ', header, nav, aside, [role=menu], [role=dialog]'))) {
    const r = drawn(h), over = (q) => q.left < r.left + Math.max(40, r.width * 0.5) && q.right > r.left;
    { const t = document.elementFromPoint(Math.min(innerWidth - 1, r.left + 4), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2))); if (t && !h.contains(t) && !t.contains(h)) continue; } // under a sheet (a routine over Agents): not this page's spacing to judge
    let below = Infinity, above = Infinity;
    // what floats over the page (the phone's menu button, its Ask North circle: outside the scroller the name scrolls in) is neither
    // above nor below it, and doesn't hide what scrolls under it (overnight Dec 19: Settings at 360 read "Only you see it" 16px under
    // the menu button once scrolled to the top, and 25px from a row the Ask North circle sat on)
    const S = (() => { for (let a = h.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (/auto|scroll/.test(c.overflowY) && a.scrollHeight > a.clientHeight + 1) return a; } return null; })();
    // a box a sheet covers isn't seen (Dec 17: Company Health's rows under an opened tile counted as 6px above the tile's name)
    const seen = (e, q) => { const x = q.left + q.width / 2, y = q.top + q.height / 2; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return true; const t = document.elementFromPoint(x, y); return !t || t === e || e.contains(t) || t.contains(e) || (S && !S.contains(t) && !t.contains(S)); };
    for (const [e, q] of boxes) { if (h.contains(e) || e.contains(h) || !over(q) || (S && !S.contains(e))) continue;
      if ((q.top >= r.bottom - 1 ? q.top - r.bottom < below : r.top - q.bottom < above) && !seen(e, q)) continue;
      if (q.top >= r.bottom - 1) below = Math.min(below, q.top - r.bottom); else if (q.bottom <= r.top + 1) above = Math.min(above, r.top - q.bottom); }
    if (!isFinite(below) || !isFinite(above) || below > 120) continue;
    // a name in a card's header strip (a divider under it, the card's frame round it) is on what it names by construction: the strip
    // and the frame group it (Company Health's Department heatmap, its filters 57px above at 1024)
    { let strip = false; for (let a = h.parentElement, k = 0; a && k < 3; a = a.parentElement, k++) { const c = getComputedStyle(a), b = a.getBoundingClientRect(); if (parseFloat(c.borderBottomWidth) >= 1 && c.borderBottomStyle !== 'none' && b.bottom >= r.bottom - 1 && b.bottom <= r.bottom + below + 1 && b.width > r.width * 1.5) { strip = true; break; } } if (strip) continue; }
    if (above < below * 1.5 + 8) out.push(`a name as far from what it names (${Math.round(below)}px) as from what's above it (${Math.round(above)}px): ${name(h)}`);
  }
  // 27. words by role: navy is for a move and what's on. Navy words you can't act on read as a link that doesn't work
  const NAVY = 'rgb(9, 53, 85)', MOVE = 'a, button, [role=button], [role=tab], [role=option], [role=menuitem], [role=switch], [role=link], label, select, summary, [aria-selected="true"], [aria-current], [aria-pressed="true"], .is-on, .on, .is-sel, .is-now'; // .is-now: the step being worked on is what's on
  let hit = 0; for (const e of document.querySelectorAll('body *')) { if (hit > 6 || !own(e) || !IN(e) || e.closest(SKIP + ', ' + MOVE)) continue;
    if (getComputedStyle(e).color !== NAVY || !vis(e) || face(e)) continue;
    let acts = false; for (let a = e, k = 0; a && k < 5; a = a.parentElement, k++) if (getComputedStyle(a).cursor === 'pointer') { acts = true; break; } // a row you can click is a move
    if (!acts) { out.push(`navy words you can't act on (words are graphite, detail slate): ${name(e)}`); hit++; } }
  // 27c. a row you can open is still words (the walk's calls): navy on a row's name or figure reads as one big link (Dec 17's
  // reviewer: Work's Done names, Sales' Files, the phone's tile rows, still navy after the walk because the row is a button)
  { let hit = 0; for (const m of document.querySelectorAll('button, a, [role=button]')) { if (hit > 6 || !IN(m) || m.closest(SKIP + ', .sd, .sd-scale, .mdv-f, nav, aside, .side, [role=tablist], [role=menu], [role=listbox]') || m.matches('[role=tab], [aria-selected="true"], [aria-pressed="true"], .is-on, .on, .is-sel') || !vis(m)) continue;
      const texts = [...m.querySelectorAll('*'), m].filter((x) => own(x) && !x.closest('svg, .sd, .sd-scale, .mdv-f') && !x.closest(SKIP) && x.closest('button, a, [role=button]') === m && getComputedStyle(x).display !== 'none' && !face(x)); if (texts.length < 2) continue; // a picture of a slide or a file is the file's own words, not the row's
      const nv = texts.find((x) => vis(x) && getComputedStyle(x).color === NAVY && !x.matches('em, .is-hot') && !x.closest('[data-move]')); // [data-move]: the part of a card that names what a tap does (Practice's Roleplay foot) is the move, so navy
      if (nv) { out.push(`a row's words in navy (a row you can open is still words; its move is the navy): ${name(nv)} in ${name(m).slice(0, 40)}`); hit++; } } }
  // 27d. a name that opens its description (the dotted underline) is still a name: words, not navy (Dec 17: the phone's opened tile
  // titled Total ARR in navy on the Dashboard and Company Health; it's a button, so 27 and 27c passed it)
  { let hit = 0; for (const e of document.querySelectorAll('body *')) { if (hit > 6 || !IN(e) || e.closest(SKIP)) continue; const c = getComputedStyle(e);
      if (c.textDecorationStyle !== 'dotted' || !/underline/.test(c.textDecorationLine) || c.color !== NAVY || !vis(e) || !(e.textContent || '').trim()) continue;
      out.push(`a name that opens its description in navy (it's still a name: words): ${name(e)}`); hit++; } }
  // 27b. and the other way: a move whose only words came out graphite reads as a word you can't act on (Dec 17: Work's See 6 more,
  // caught by eye after the walk). A row with a name and its detail is a row, not a text move: it has two or more texts
  const GRAPHITE = 'rgb(35, 37, 40)';
  for (const m of document.querySelectorAll('button, a, [role=button]')) { if (!IN(m) || m.closest(SKIP + ', nav, aside, .side, [role=tablist], [role=menu], [role=listbox], [role=tab]') || !vis(m)) continue;
    if ([...m.querySelectorAll('img, canvas, video')].some((x) => x.getBoundingClientRect().height >= 40)) continue; // a picture you open (a lead's portrait in the org chart) is a tile: its name under it is words
    { const c = getComputedStyle(m); if (c.textDecorationStyle === 'dotted' && /underline/.test(c.textDecorationLine)) continue; } // a name that opens its description: its dotted underline is the move, the name stays words (27d)
    if (m.matches('[role=switch], [aria-checked]') || m.querySelector('[role=switch], [aria-checked], .tg, [class*="toggle"]')) continue; // a toggle row: its label is a word, the switch is the move (Settings, Hide weekends)
    if ([...m.querySelectorAll('[data-move]')].some(vis)) continue; // a card that is its own move and shows it (the phone's hand-off card, its arrow in a circle): its words are words
    const kin = m.parentElement ? [...m.parentElement.children].filter((k) => k.tagName === m.tagName && k.className === m.className).length : 0;
    if (kin >= 7) continue; // a grid of cells you can pick (a month's days) is words; the chosen one is what's on (DESIGN-RULES, the walk's calls)
    const texts = [...m.querySelectorAll('*'), m].filter((x) => own(x) && !x.closest('svg') && getComputedStyle(x).display !== 'none' && !face(x)); if (texts.length !== 1 || !vis(texts[0])) continue; // counted whether or not each is on screen: a row half past the screen's edge is still a row
    if (m.closest('.mtm-fix, .tm-fix')) continue; // a row's name, with its move (Fix) beside it in navy (Seth, Jan 1)
    if (getComputedStyle(texts[0]).color === GRAPHITE && (texts[0].textContent || '').trim().length < 48) out.push(`a move in graphite reads as a word (moves are navy): ${name(m)}`); }
  return out;
};

// a salmon dot draws no outline (Seth, Dec 17: "why is there outlines on the salmon dots. there shouldnt be"): a small round mark
// in the pace/coral salmon with a ring (a box-shadow or a border) around it. Run on the phone and on desktop
// long content keeps its lines, at every width (Seth, Dec 17: "the long content needs truncate"; "we need to start implementing
// truncating more or shortening especially on responsiveness"): a title or a name past two lines, or a one-line slot (a tile's or a
// card's foot, a tab, a label) on a second line, is cut instead (LongText, or an ellipsis inside what opens it). A sentence is read whole
const WRAP_CHECKS = () => { const out = [];
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && c.visibility !== 'hidden' && +c.opacity > 0.05; };
  const name = (e) => `${e.tagName.toLowerCase()}.${[...(e.classList || [])].slice(0, 2).join('.')} "${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34)}"`;
  const SENT = 'p, blockquote, [class*="quote"], [class*="read"], [class*="why"], [class*="dec"], .tip, [role="tooltip"], svg, .sd, .sd-scale, [class*="thumb"], [class*="cover"], [class*="-pic"], .mdv-f, .dialkit, [class*="dialkit"], textarea, [contenteditable]';
  // its lines: what shows of a box that cuts its text (line-clamp, overflow), else the most lines any one run of its text breaks onto
  // (two runs stacked on purpose, a word swapping in under another, aren't a wrap)
  const lines = (e) => { const c = getComputedStyle(e), lh = parseFloat(c.lineHeight) || parseFloat(c.fontSize) * 1.3;
    if (c.overflowY !== 'visible' || (c.webkitLineClamp && c.webkitLineClamp !== 'none')) return Math.round(e.getBoundingClientRect().height / lh);
    let most = 0; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) { if (!t.textContent.trim() || !t.parentElement || !vis(t.parentElement)) continue; const r = document.createRange(); r.selectNodeContents(t);
      // only the lines that show: a rolling figure keeps its other digits in a column its window hides
      let T = -1e9, B = 1e9; for (let a = t.parentElement; a; a = a.parentElement) { const ac = getComputedStyle(a); if (ac.overflowY !== 'visible' || ac.overflowX !== 'visible' || a === e) { const q = a.getBoundingClientRect(); T = Math.max(T, q.top - 1); B = Math.min(B, q.bottom + 1); } if (a === e) break; }
      const tops = new Set([...r.getClientRects()].filter((q) => q.width > 1 && q.top + q.height / 2 > T && q.top + q.height / 2 < B).map((q) => Math.round(q.top / 4))); most = Math.max(most, tops.size); }
    return most; };
  let hit = 0;
  for (const e of document.querySelectorAll('h1, h2, h3, h4, b, strong, [class*="name"], [class*="title"]')) { if (hit > 6 || !vis(e) || e.closest(SENT) || !(e.textContent || '').trim()) continue;
    const n = lines(e); if (n > 2) { out.push(`runs ${n} lines (cut it to its lines, the rest a click away): ${name(e)}`); hit++; } }
  for (const e of document.querySelectorAll('.mt-foot > span, .mhm-key-f > span, .mhm-goal-f > span, .agt-cb > em, [role="tab"], .mwk-tabs button, .seg button')) { if (hit > 6 || !vis(e) || e.closest(SENT) || !(e.textContent || '').trim()) continue;
    const n = lines(e); if (n > 1) { out.push(`a one-line slot on ${n} lines (cut or shorten it): ${name(e)}`); hit++; } }
  // a foot whose verdict went to its own line: the foot is one line, the verdict whole at its end
  for (const f of document.querySelectorAll('.mt-foot, .mhm-key-f, .mhm-goal-f, .agt-cb')) { if (!vis(f)) continue; const kids = [...f.children].filter(vis); if (kids.length < 2) continue;
    const bx = kids.map((k) => k.getBoundingClientRect()); if (bx.some((a) => bx.some((q) => q.top >= a.bottom - 2))) { /* one sits wholly under another: two lines */ out.push(`a foot on two lines (one line, its verdict whole at the end): ${name(f)}`); if (++hit > 6) break; } }
  // 54. a box that hugs words is no wider than them (lint 53's kind, everywhere): two lines or more in a tinted box of its own that sits
  // short of its parent, ending well before the box does. A span takes the headings' balanced lines and wraps early; snug.jsx fits it
  { let h54 = 0; for (const e of document.querySelectorAll('span, p, div, blockquote, li')) { if (h54 > 3) break; if (!vis(e) || !e.textContent.trim() || [...e.children].some((k) => !/^(B|I|EM|STRONG|SPAN|A|BR|CODE)$/.test(k.tagName) || getComputedStyle(k).display !== 'inline')) continue;
    const c = getComputedStyle(e), bg = c.backgroundColor.match(/[\d.]+/g) || []; if (c.display === 'inline' || (bg.length === 4 && +bg[3] < 0.02) || !bg.length || /center|right|end/.test(c.textAlign) || e.closest('svg, .tip, [role="tooltip"], textarea, [contenteditable], [class*="dialkit"]')) continue;
    const r = e.getBoundingClientRect(), pe = e.parentElement, pr = pe.getBoundingClientRect(); if (r.width < 120 || r.width > pr.width - 24) continue; // it fills its parent: a block, not a hug
    const g = document.createRange(); g.selectNodeContents(e); const rs = [...g.getClientRects()].filter((x) => x.width > 0); if (!rs.length || new Set(rs.map((x) => Math.round(x.top / 4))).size < 2) continue;
    const gap = Math.round(r.right - parseFloat(c.paddingRight) - Math.max(...rs.map((x) => x.right))); if (gap > 28) { out.push(`a box ${gap}px wider than its words (fit it: snug.jsx): ${name(e)}`); h54++; } } }
  // 46. a date never breaks from its month: "Nov" ends a line and "14." starts the next (Seth, Dec 20, the report's "Their answer's
  // due by Nov / 14."). Every run of text, spans inside a line included (lint 23 skips mixed lines, which is how it got past)
  { let h46 = 0; const MON = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.? (\d{1,2})\b/g; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t && h46 < 3; t = w.nextNode()) { const tx = t.textContent; if (!tx || tx.length < 5 || !t.parentElement || !vis(t.parentElement) || t.parentElement.closest('svg, input, textarea, [aria-hidden="true"]')) continue;
      MON.lastIndex = 0; let m; while ((m = MON.exec(tx)) && h46 < 3) { const a = document.createRange(), b = document.createRange(); a.setStart(t, m.index); a.setEnd(t, m.index + m[1].length);
        const d = m.index + m[0].length - m[2].length; b.setStart(t, d); b.setEnd(t, d + m[2].length); const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        if (ra.width && rb.width && rb.top > ra.top + ra.height / 2) { out.push(`a date broken from its month ("${m[1]}" ends a line, "${m[2]}" starts the next): ${name(t.parentElement)}`); h46++; } } } }
  // 47. the system's button keeps its size wherever it's drawn (32 tall, 13px, 14px in from each side): the phone's chat set its own
  // type and zeroed a button's padding, so the plan's Hand off and Keep it came out 16px with their words on their edges (Seth, Dec 20:
  // "this is janky buttons as well")
  { let h47 = 0; for (const e of document.querySelectorAll('.rt-b')) { if (h47 > 2 || !vis(e) || !(e.textContent || '').trim()) continue; const c = getComputedStyle(e), fs = parseFloat(c.fontSize), pl = parseFloat(c.paddingLeft), pr = parseFloat(c.paddingRight);
      if (fs > 13.5 || fs < 12.5 || pl < 12 || pr < 12) { out.push(`a button off the system's size (13px, 14px in from each side): ${fs}px, ${Math.round(pl)}/${Math.round(pr)}px in: ${name(e)}`); h47++; } } }
  // 48. a tinted card's move has no edge of its own: the card is the outline, its move the lightest thing on it (Seth, Dec 20: "the
  // button shouldn't have an outline inside", the hand-off card's arrow and Hand off on the routine gradient)
  { let h48 = 0; for (const card of document.querySelectorAll('div, section, button, a, li')) { if (h48 > 2 || !vis(card)) continue; const bi = getComputedStyle(card).backgroundImage; if (!/gradient/.test(bi)) continue;
      // a card: rounded, a row's height or so; a page's tinted band with a move somewhere in it isn't one (the night's sweep: a task
      // page's Comment, Dec 21)
      const cr = card.getBoundingClientRect(); if (cr.width < 160 || cr.height < 40 || cr.height > 200 || !(parseFloat(getComputedStyle(card).borderTopLeftRadius) > 0)) continue;
      // its one move only: a card with two keeps the outline that tells the second from the first (Seth, Dec 18: a routine's Edit).
      // A card that is itself the move (tap anywhere) has no other edge inside it at all
      const edgeOf = (x) => { const c = getComputedStyle(x); return /inset/.test(c.boxShadow) || ['Top', 'Right', 'Bottom', 'Left'].some((k) => parseFloat(c['border' + k + 'Width']) > 0 && c['border' + k + 'Style'] !== 'none' && !/rgba\(\d+, \d+, \d+, 0\)/.test(c['border' + k + 'Color'])); };
      const self = card.matches('button, a, [role="button"]'), MV = 'button, .rt-b, [data-move], [role="button"]';
      const mvs = self ? [...card.querySelectorAll('*')].filter((x) => vis(x) && x.getBoundingClientRect().width >= 20 && x.getBoundingClientRect().height >= 20 && !x.matches('img, svg, svg *') && edgeOf(x))
        : [...card.querySelectorAll(MV)].filter((x) => x !== card && vis(x) && !(x.parentElement && x.parentElement.closest(MV) && card.contains(x.parentElement.closest(MV))));
      if (!mvs.length || (!self && mvs.length !== 1)) continue; const mv = mvs[0];
      if (self || edgeOf(mv)) { out.push(`a tinted card's move has its own edge (the card is the outline): ${name(mv)}`); h48++; } } }
  return out; };
const DOT_CHECKS = () => { const out = [], SAL = 'rgb(255, 114, 92)';
  for (const e of document.querySelectorAll('body *')) { const r = e.getBoundingClientRect(); if (r.width < 6 || r.width > 26 || Math.abs(r.width - r.height) > 1.5 || r.bottom < 0 || r.top > innerHeight) continue;
    const c = getComputedStyle(e); if (c.backgroundColor !== SAL || !(parseFloat(c.borderTopLeftRadius) >= r.width / 2 - 1 || c.borderTopLeftRadius === '50%')) continue;
    if ((c.boxShadow && c.boxShadow !== 'none') || parseFloat(c.borderTopWidth) > 0 || (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0)) out.push(`a salmon dot with an outline: ${e.tagName.toLowerCase()}.${[...e.classList].join('.')} (${c.boxShadow !== 'none' ? c.boxShadow : 'border ' + c.borderTopWidth})`); }
  return out; };

// what belongs together reads as one (Seth, Dec 17; the overnight's checks for his corrections that day): a page's lead sits on its name,
// a figure takes its ticks' colour, a status keeps the figures' baseline, a breakdown's eyebrow is only its way back
const PAIR_CHECKS = () => { const out = [];
  // 44. nothing you can't see takes a tap meant for what's under it (overnight Dec 19: the phone's Ask North button is a 64px circle
  // drawn in a 353px box, and the box took every tap along the screen's foot, so the bottom of the Dashboard's tiles did nothing; lint's
  // "tile tooltip" and "pace at month end" were skipped two nights running because of it). Every 24px of the screen: the top thing
  // there draws nothing (no fill, edge, shadow, words or picture) and isn't a control, yet a control lies under it. A see-through
  // layer the size of the screen (tap outside to close) is a choice, not this
  { const shown = (d, e) => { let op = 1; for (let a = d; a && a !== e.parentElement; a = a.parentElement) { const c = getComputedStyle(a); if (c.visibility === 'hidden' || c.display === 'none') return false; op *= +c.opacity; } return op > 0.05; }; // a hint at opacity 0 draws nothing
    // its drawn part: a clip-path inset() trims the box (the North button's paper is clipped to its circle)
    const clipped = (d, e) => { const cut = (a) => { const q = a.getBoundingClientRect(), c = getComputedStyle(a), m = /^inset\(([^)]*?)(?: round [^)]*)?\)$/.exec(c.clipPath || '');
        if (!m) return c.overflow === 'hidden' || a === d ? q : null; const v = m[1].trim().split(/\s+/).map(parseFloat), [t, r = t, bt = t, l = r] = v; return { left: q.left + l, right: q.right - r, top: q.top + t, bottom: q.bottom - bt }; };
      let R = cut(d); for (let a = d.parentElement; a && a !== e; a = a.parentElement) { const k = cut(a); if (k) R = { left: Math.max(R.left, k.left), right: Math.min(R.right, k.right), top: Math.max(R.top, k.top), bottom: Math.min(R.bottom, k.bottom) }; }
      return { ...R, width: Math.max(0, R.right - R.left) }; }; // what clips it (its own clip-path inset, an ancestor's, or overflow hidden) trims it too
    const bare = (e, x, y) => { const c = getComputedStyle(e); if (/^(BUTTON|A|INPUT|TEXTAREA|SELECT|LABEL|IMG|SVG|CANVAS|VIDEO|svg)$/.test(e.tagName) || e.closest('svg') || e.getAttribute('role') || e.isContentEditable) return false;
      if ((c.backgroundColor !== 'rgba(0, 0, 0, 0)' && c.backgroundColor !== 'transparent') || c.backgroundImage !== 'none' || c.boxShadow !== 'none' || ['Top', 'Right', 'Bottom', 'Left'].some((s) => parseFloat(c['border' + s + 'Width']) > 0)) return false;
      if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return false;
      // what it holds draws there (a face's picture takes no taps itself, so the face's box is on top: Dec 19, the agents' face stacks)
      if (x != null) for (const d of e.querySelectorAll('img, svg, canvas, video, picture, i, b, span, em, div')) { const q = clipped(d, e); if (q.width && x >= q.left && x <= q.right && y >= q.top && y <= q.bottom && shown(d, e) && (/^(IMG|svg|CANVAS|VIDEO|PICTURE)$/.test(d.tagName) || !bare(d))) return false; }
      return true; };
    const tappable = (e) => !!e.closest('button, a[href], [role=button], [role=tab], [role=link], [role=option], input, label, summary') || getComputedStyle(e).cursor === 'pointer';
    const seen = new Set(), skip = new Set(); let hit = 0;
    for (let y = 12; y < innerHeight && hit < 3; y += 24) for (let x = 12; x < innerWidth && hit < 3; x += 24) { const at = document.elementsFromPoint(x, y), top = at[0];
      if (!top || top === document.documentElement || top === document.body || seen.has(top) || skip.has(top)) continue; const r = top.getBoundingClientRect();
      if (r.width * r.height > innerWidth * innerHeight * 0.6 || tappable(top) || !bare(top)) { skip.add(top); continue; } // a tap on it lands on a control (it sits in a button, or a card that opens): not lost; or it draws
      let under = null; for (const e of at.slice(1)) { if (e === document.body || e === document.documentElement) break; if (e.contains(top)) { if (!bare(e)) break; continue; } under = e; break; } // a layer it sits in that draws (a sheet's paper) covers what's under: that's not this
      if (!under || !tappable(under) || top.contains(under) || !bare(top, x, y)) continue; // what it holds is looked at last, only here: it's the slow part (overnight Dec 19: a page-wide box scanned at every point made desk run past 15 minutes)
      seen.add(top); hit++; const nm = (e) => `${e.tagName.toLowerCase()}.${[...(e.classList || [])].slice(0, 2).join('.')} "${(e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`;
      out.push(`a box that draws nothing takes the taps meant for what's under it at ${x},${y}: ${nm(top)} (${Math.round(r.width)}×${Math.round(r.height)}) over ${nm(under)}`); } }
  // 43. the phone's chat does what desktop's chat does (Seth, Dec 18: "we need watching and routines and files shared in convos"):
  // its top bar carries Watching, and its menu lists the Files shared in conversations next to the Chats. A missing one was only a
  // skipped place before, so nobody saw it go.
  if (document.documentElement.classList.contains('is-mobile')) {
    const top = document.querySelector('.nmc-top-r'), menu = [...document.querySelectorAll('.mm-l.is-chats')].find((e) => e.getClientRects().length);
    if (top && top.getClientRects().length && !top.querySelector('.nmc-wl')) out.push("the phone chat's top bar has no Watching (desktop's chat has it)");
    if (menu) { const heads = [...menu.parentElement.querySelectorAll('h6')].map((h) => h.textContent.trim());
      if (!heads.includes('Files')) out.push("the phone's menu lists Chats with no Files shared in them (desktop's chat list has Files)"); }
  }
  // 42. a row that wraps starts its next line where the row starts: a control pushed right by an auto margin hangs at the far edge
  // when it wraps (Seth, Dec 18: "the timeframe toggle should be left aligned under tuesday"). Every wrapping flex row on the page:
  // the first item on each later line sits on the row's content edge, unless the row centres or right-aligns on purpose.
  for (const row of document.querySelectorAll('*')) {
    const cs = getComputedStyle(row); if (!/flex/.test(cs.display) || cs.flexWrap !== 'wrap' || !row.getClientRects().length) continue;
    if (/center|end|right|space-around|space-evenly/.test(cs.justifyContent) || cs.direction === 'rtl' || /column/.test(cs.flexDirection)) continue;
    const kids = [...row.children].filter((k) => { const c = getComputedStyle(k); return k.getClientRects().length && c.position !== 'absolute' && c.position !== 'fixed' && c.display !== 'none' && k.getBoundingClientRect().width > 0; });
    if (kids.length < 2) continue;
    const r = row.getBoundingClientRect(), start = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
    const lines = []; for (const k of kids) { const b = k.getBoundingClientRect(); const line = lines.find((l) => Math.abs(l.top - b.top) < 4 || (b.top < l.bottom - 4 && b.bottom > l.top + 4)); if (line) line.items.push(b); else lines.push({ top: b.top, bottom: b.bottom, items: [b] }); }
    if (lines.length < 2) continue; lines.sort((a, b) => a.top - b.top);
    const first = Math.min(...lines[0].items.map((b) => b.left));
    for (const line of lines.slice(1)) { const left = Math.min(...line.items.map((b) => b.left));
      if (Math.abs(left - start) > 2 && Math.abs(left - first) > 2) { const k = kids.find((x) => Math.abs(x.getBoundingClientRect().left - left) < 0.5 && Math.abs(x.getBoundingClientRect().top - line.top) < 4);
        out.push(`a wrapped line starts ${Math.round(left - start)}px in from its row's edge: "${((k && (k.getAttribute('aria-label') || k.textContent)) || '').trim().slice(0, 40)}" (${row.className.toString().split(' ')[0] || row.tagName.toLowerCase()})`); } }
  }
  // 41. a routine page that opens with nothing under its name (Dec 18: the Monday sync routine, offered in the chat, opened on the
  // phone's Agents as its title alone: it had no about, checks or seeOpts, and RoutineSet draws nothing without them)
  for (const t of window.__lintRtEmpty || []) out.push(`the routine "${t}" opens with nothing under its name: give it what RoutineSet reads (about, checks, seeOpts)`);
  // 40. a routine's second move, phone and desktop: "Edit" (never "Edit it"), North's outline with no fill (Seth, Dec 18: "make the
  // secondary routine button edit and have it be just blue outline button no fill and dont say it")
  for (const b of document.querySelectorAll('.rt .rt-b.is-out, .mx .nmc-routine-a .nmc-quiet')) { if (!b.getClientRects().length) continue; const c = getComputedStyle(b), t = b.textContent.trim();
    if (/\bit$/i.test(t)) out.push(`a routine's move says "${t}": say "${t.replace(/\s+it$/i, '')}"`);
    if (c.backgroundColor !== 'rgba(0, 0, 0, 0)' || c.backgroundImage !== 'none') out.push(`a routine's ${t} has a fill: North's outline has none (the card's gradient shows through)`);
    if (!/inset/.test(c.boxShadow) && parseFloat(c.borderTopWidth) < 0.5) out.push(`a routine's ${t} has no outline`); }
  for (const b of document.querySelectorAll('.rx-acts button')) { const t = b.textContent.trim(); if (b.getClientRects().length && /\bit$/i.test(t)) out.push(`a routine page's move says "${t}": say "${t.replace(/^Change it$/i, 'Edit').replace(/\s+it$/i, '')}"`); } // its page too (Dec 18)
  const vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && c.visibility !== 'hidden' && +c.opacity > 0.05; };
  const name = (e) => `${e.tagName.toLowerCase()}.${[...(e.classList || [])].slice(0, 2).join('.')} "${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 34)}"`;
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const hsl = (s) => { const [r, g, b] = rgb(s).map((v) => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn; if (!d) return [0, 0, l];
    const sat = d / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, sat, l]; };
  const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const rects = (e) => { const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].filter((x) => x.width > 1 && x.height > 1); };
  const cv = document.createElement('canvas').getContext('2d');
  const baseline = (e) => { const t = [...e.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!t) return null; const r = document.createRange(); r.selectNodeContents(t); const q = [...r.getClientRects()].find((x) => x.width > 1); if (!q) return null;
    const c = getComputedStyle(e); cv.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; const m = cv.measureText('Hg'); return q.bottom - (m.fontBoundingBoxDescent || parseFloat(c.fontSize) * 0.22); };
  // 29. a page's lead sits on its name (--step-on) in the detail type, regular weight (Seth, Dec 17: "the description underneath the team
  // page title is too far away and too big. it should be smaller and regular weight"). The lead: the first run of words straight under
  // a page's name (22px or more), in its column, nothing between
  { let hit = 0; const texts = [...document.querySelectorAll('p, div, span')].filter((e) => vis(e) && own(e).split(/\s+/).length >= 6 && !e.querySelector('button, a, input, [role=button]') && !e.closest('button, a, [role=button], .tip, [role=tooltip], textarea, [contenteditable]'));
    const seen = (e) => { const q = rects(e)[0]; if (!q) return false; const x = q.left + Math.min(q.width, 40) / 2, y = q.top + q.height / 2; if (y < 0 || y >= innerHeight) return true; const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || t.contains(e)); }; // a page under a sheet isn't read
    for (const h of document.querySelectorAll('h1, h2')) { if (hit > 4 || !vis(h) || !seen(h)) continue; const hc = getComputedStyle(h); if (parseFloat(hc.fontSize) < 22) continue; const hr = rects(h); if (!hr.length) continue;
      const hb = Math.max(...hr.map((x) => x.bottom)), hl = Math.min(...hr.map((x) => x.left));
      let lead = null, top = 1e9; for (const e of texts) { const q = rects(e)[0]; if (!q || q.top < hb - 2 || q.top - hb > 70 || Math.abs(q.left - hl) > 10 || !seen(e)) continue; if (q.top < top) { top = q.top; lead = e; } }
      if (!lead) continue;
      // nothing with words between the name and the lead
      const between = [...document.querySelectorAll('body *')].some((x) => x !== lead && !x.contains(lead) && !lead.contains(x) && !h.contains(x) && vis(x) && own(x) && (() => { const q = rects(x)[0]; return q && q.top >= hb - 1 && q.bottom <= top + 1; })());
      if (between) continue;
      const lc = getComputedStyle(lead), gap = Math.round(top - hb), fs = parseFloat(lc.fontSize), fw = +lc.fontWeight;
      if (gap > 12 || fs > 15 || fw >= 500) { out.push(`a page's lead off its name (${gap}px under it, ${fs}px ${fw}; on it: --step-on, the detail type, regular): ${name(lead)}`); hit++; } } }
  // 30. a figure beside its ticks takes their colour, so the number and its bar read as one (Seth, Dec 17: "make the numbers purple that
  // are next to the progress to show the relationship"; lib.js figFor). Ticks: four or more small marks in a row, some coloured
  { let hit = 0; const seen = (e) => { const q = e.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; if (y < 0 || y >= innerHeight || x < 0 || x >= innerWidth) return true; const t = document.elementFromPoint(x, y); return !!t && (e.contains(t) || t.contains(e)); };
    const figs = [...document.querySelectorAll('b, span, em, strong, small, dd, i')].filter((e) => vis(e) && /\d/.test(own(e)) && own(e).length <= 8 && seen(e));
    for (const g of document.querySelectorAll('body *')) { if (hit > 4) break; const kids = [...g.children]; if (kids.length < 4 || !vis(g) || !seen(g)) continue;
      const kb = kids.map((k) => k.getBoundingClientRect()); if (kb.some((q) => q.height < 2 || q.height > 20 || q.width < 2 || q.width > 40) || kb.some((q) => Math.abs(q.top - kb[0].top) > 1)) continue;
      const col = kids.map((k) => getComputedStyle(k).backgroundColor).filter((c) => { const [, sat, l] = hsl(c); return rgb(c)[3] !== 0 && sat > 0.3 && l < 0.8; }); if (!col.length) continue;
      const tick = col.sort((a, b) => col.filter((x) => x === b).length - col.filter((x) => x === a).length)[0], [th] = hsl(tick);
      const gb = g.getBoundingClientRect(), mid = gb.top + gb.height / 2;
      for (const f of figs) { if (g.contains(f) || f.contains(g)) continue; const q = f.getBoundingClientRect(); if (q.top > mid + 4 || q.bottom < mid - 4) continue; const dx = q.left >= gb.right ? q.left - gb.right : gb.left - q.right; if (dx < 0 || dx > 48) continue;
        const [fh, fs] = hsl(getComputedStyle(f).color), dh = Math.min(Math.abs(fh - th), 360 - Math.abs(fh - th));
        if (fs < 0.2 || dh > 30) { out.push(`a figure beside its ticks in another colour (take the ticks' colour: figFor): ${name(f)} beside ${tick}`); hit++; } } } }
  // 31. a breakdown's eyebrow is only its way back: the arrow and where it goes, one move, centred on its line (Seth, Dec 17: "North
  // channel october. cant we clean that up and make the same color as the arrow and center horzontally")
  for (const fm of document.querySelectorAll('.fm')) { if (!fm.querySelector('.vp') || !vis(fm)) continue; const eye = fm.querySelector('.fm-eye'); if (!eye || !vis(eye)) continue;
    const words = (eye.innerText || '').trim(); const moves = [...eye.querySelectorAll('button, a')].filter(vis);
    if (words.includes('·') || moves.length !== 1 || (moves[0].innerText || '').trim() !== words) out.push(`a breakdown's eyebrow says more than its way back (one move: ← and where it goes): ${name(eye)}`);
    const ar = eye.querySelector('svg'), tx = [...eye.querySelectorAll('span, b')].find((x) => own(x)); if (ar && tx) { const a = ar.getBoundingClientRect(), t = rects(tx)[0]; if (t && Math.abs((a.top + a.bottom) / 2 - (t.top + t.bottom) / 2) > 1.5) out.push(`a breakdown's eyebrow arrow off its words' centre (${Math.round(((a.top + a.bottom) / 2 - (t.top + t.bottom) / 2) * 10) / 10}px): ${name(eye)}`); } }
  // 32. a row of figures keeps one baseline: a status in it (No spend entered) sits on the figures' baseline (Seth, Dec 17: "the red type
  // should be aligned with the botm of the k and the numebrs. so its all even")
  { let hit = 0; for (const dl of document.querySelectorAll('dl')) { if (hit > 4 || !vis(dl)) continue; const dds = [...dl.querySelectorAll('dd')].filter(vis); if (dds.length < 2) continue;
      const pts = dds.map((d) => { const t = [d, ...d.querySelectorAll('*')].find((x) => own(x) && vis(x)); return t ? { d, b: baseline(t), top: d.getBoundingClientRect().top } : null; }).filter((x) => x && x.b != null);
      for (const a of pts) for (const b of pts) { if (a === b || Math.abs(a.top - b.top) > 40 || a.d.getBoundingClientRect().left >= b.d.getBoundingClientRect().left) continue;
        if (Math.abs(a.b - b.b) > 1.5) { out.push(`a row of figures off one baseline (${Math.round((b.b - a.b) * 10) / 10}px): ${name(b.d)} beside ${name(a.d)}`); hit++; } } } }
  // 33. nothing in a row runs past the row's end: the divider under it is the edge (overnight Dec 18: Sales' account executives'
  // "$150K of $120K" ran 54px past its row and the page's edge at 1440, in a figure column fixed at 48)
  { let hit = 0; for (const row of document.querySelectorAll('[class*="row"], li')) { if (hit > 4 || !vis(row)) continue; const rr = row.getBoundingClientRect(), c = getComputedStyle(row);
      if (rr.width < 240 || !(parseFloat(c.borderTopWidth) > 0 || parseFloat(c.borderBottomWidth) > 0) || c.overflowX !== 'visible') continue;
      for (const e of row.querySelectorAll('*')) { if (!own(e)) continue; const q = rects(e).pop(); if (q && q.right > rr.right + 2) { out.push(`past its row's end by ${Math.round(q.right - rr.right)}px: ${name(e)} in ${name(row)}`); hit++; break; } } } }
  // 45. a list's buttons are one width: the move at the end of each row, down one list, as wide as the widest of them (Seth, Dec 20:
  // "can we have the buttons be the same width. and just set the rule"; Your Day's ran from Hand off to Approve 20% off)
  { let hit = 0; for (const l of document.querySelectorAll('ul, ol')) { if (hit > 2 || !vis(l)) continue;
      const bs = [...l.querySelectorAll(':scope > li')].map((li) => [...li.querySelectorAll('.rt-b')].filter((b) => vis(b) && b.textContent.trim() && !b.closest('.plc-in, [role=menu], .tip')).pop()).filter(Boolean);
      if (bs.length < 2) continue; const ws = bs.map((b) => b.getBoundingClientRect().width), lo = Math.min(...ws), hi = Math.max(...ws);
      if (hi - lo > 1) { out.push(`a list's buttons in ${bs.length} widths, ${Math.round(lo)} to ${Math.round(hi)}px (one width, the widest): ${name(bs[ws.indexOf(lo)])}`); hit++; } } }
  return out; };

// the checks, run inside the page on whatever is on screen
const CHECKS = () => {
  const out = [], vis = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && c.visibility !== 'hidden' && +c.opacity > 0.05; };
  const name = (e) => `${e.tagName.toLowerCase()}.${[...e.classList].slice(0, 2).join('.')} "${(e.innerText || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 34)}"`;
  const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
  const grey = (s) => { const [r, g, b, a = 1] = rgb(s); if (a < 0.5) return false; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx - mn < 28 && mx > 100 && mx < 200; };
  const ctl = [...document.querySelectorAll('button, [role=tab], [role=button], a, input, [contenteditable=true]')].filter(vis);
  for (const e of ctl) {
    const c = getComputedStyle(e), txt = (e.innerText || '').trim();
    if (!txt || e.closest('.mm-top, [aria-hidden=true], .fm-b, .dv-main') || txt.length > 40 || txt.includes('\n') || e.querySelector('b, h1, h2, h3, h4, svg text, img')) continue; // labels, not rows or cards
    // 1. nothing you tap is thinner than medium
    const tw = [...e.querySelectorAll('*')].concat(e).filter((x) => [...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((x) => +getComputedStyle(x).fontWeight);
    if (tw.length && Math.min(...tw) < 500) out.push(`thin control (weight ${Math.min(...tw)}): ${name(e)}`);
    // 2. a move in grey reads as disabled
    if (grey(c.color) && rgb(c.backgroundColor)[3] !== 1 && !e.matches('[role=tab], .mwk-tabs button, .mwk-views button')) out.push(`grey move (looks disabled): ${name(e)}`);
  }
  // 3. no pills: anything capsule-shaped with a fill or an edge
  for (const e of [...document.querySelectorAll('body *')].filter(vis)) {
    const c = getComputedStyle(e), r = e.getBoundingClientRect(), rad = parseFloat(c.borderTopLeftRadius) || 0;
    const filled = (rgb(c.backgroundColor)[3] ?? 1) > 0.05 && c.backgroundColor !== 'rgba(0, 0, 0, 0)', edged = c.boxShadow !== 'none' || parseFloat(c.borderTopWidth) > 0;
    if (r.height >= 18 && r.height <= 52 && r.width > r.height * 1.6 && rad >= r.height / 2 - 1 && (filled || edged) && (e.innerText || '').trim()) out.push(`pill: ${name(e)}`);
    // 4. no white surface with an outline (North's craft: the tray and the paper, never a white box with an edge)
    const [wr, wg, wb, wa = 1] = rgb(c.backgroundColor);
    if (wa > 0.9 && wr > 251 && wg > 251 && wb > 251 && edged && r.width > 60 && r.height > 30 && !e.closest('.nmc-bar, .nmc-askfoot, .sd-fit')) out.push(`white surface with an edge: ${name(e)}`);
  }
  // 5. nothing under 11px you're meant to read
  const tiny = new Set();
  for (const t of document.querySelectorAll('body *')) { if (!vis(t) || t.closest('svg, [aria-hidden=true]')) continue; if (![...t.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    const fs = parseFloat(getComputedStyle(t).fontSize); if (fs < 11) tiny.add(`tiny text (${fs}px): ${name(t)}`); }
  for (const s of document.querySelectorAll('svg text')) { if (!vis(s) || getComputedStyle(s).display === 'none' || s.closest('.fm-b, .mwk-prev, .mwk-pic, .mhm-btile, .mtp-vis, .im')) continue; /* thumbnails are pictures; a file's own art is its author's */ const sv = s.ownerSVGElement, vb = sv.viewBox && sv.viewBox.baseVal, k = vb && vb.width ? sv.getBoundingClientRect().width / vb.width : 1;
    const px = parseFloat(getComputedStyle(s).fontSize) * k; if (px < 9) tiny.add(`tiny chart label (${px.toFixed(1)}px): "${s.textContent.slice(0, 24)}"`); }
  out.push(...[...tiny].slice(0, 6));
  // 6. one move per card: a card's foot holds one button
  for (const f of document.querySelectorAll('.card-foot, .mwk-card-f, .mc-f, .nmc-dcard-f')) { if (!vis(f) || f.closest('.mneed, .ndp')) continue; const b = [...f.querySelectorAll('button')].filter(vis);
    if (b.length > 1 && !f.closest('.nmc-dcard')) out.push(`card with ${b.length} moves: ${b.map((x) => x.innerText.trim()).join(' / ')}`); }
  // 6b. a card's move is its foot band (navy words, a glyph), never a filled button sitting in the foot
  for (const f of document.querySelectorAll('.card-foot, .mwk-card-f, .mc-f, .nmc-dcard-f, .mg-tc-f, .mjob-f')) { if (!vis(f)) continue;
    for (const b of f.querySelectorAll('button')) { if (!vis(b)) continue; const bg = rgb(getComputedStyle(b).backgroundColor); if (bg[3] !== 0 && bg[0] < 40 && bg[1] < 80 && bg[2] < 110) out.push(`filled button in a card foot (make it the foot band): ${name(b)}`); } }
  // 6c. pages you go into open the Dashboard's way (grow from what you tapped), never a plain slide
  // faces are round: an avatar or photo stretched out of square (a flex rule meant for the name beside it) is a finding
  for (const f of document.querySelectorAll('.gq-av, .mh-av, [class*="-av"], [class*="face"]')) { if (!vis(f)) continue; const r = f.getBoundingClientRect(), c = getComputedStyle(f);
    if ((c.backgroundImage !== 'none' || parseFloat(c.borderTopLeftRadius) >= r.height / 2 - 1) && r.height > 12 && Math.abs(r.width - r.height) > 2) { out.push(`face stretched out of square (${Math.round(r.width)}x${Math.round(r.height)}): ${name(f)}`); break; } }
  for (const m of document.querySelectorAll('.mmt')) if (vis(m) && !m.classList.contains('is-grow')) out.push(`page slid in instead of growing from what was tapped: ${name(m)}`);
  // 7. said twice: a row's small line that names someone its line above already named
  for (const row of document.querySelectorAll('.mwk-r, .mwk-card, .mmt-task, .nmc-tbl button, li')) { if (!vis(row)) continue;
    const big = row.querySelector('b, h4, strong'), smalls = [...row.querySelectorAll('small, .mwk-m span')].filter(vis); if (!big) continue;
    const PIC = '.sd-fit, .mtm-th, [class*="thumb"], svg'; // a picture in the row (a slide's thumbnail) isn't its line above (Dec 18: "Proof: Brightwater Realty" on Slide 5's thumbnail)
    const head = [...row.querySelectorAll('b, h4, strong, span, small')].filter((x) => !x.closest(PIC) && !x.querySelector('b, h4, strong, span, small')).map((x) => x.innerText || '').join('\n').split('\n').slice(0, 2).join(' ');
    for (const s of smalls) { const names = (s.innerText.match(/\b[A-Z][a-z]{2,}\b/g) || []).filter((w) => !/^(Today|Yesterday|Now|Done|Due|Draft|Report|Deck|Doc|Video|Step|Snoozed|Back)$/.test(w));
      const rest = head.replace(s.innerText, ''); for (const n of names) if (new RegExp(`\\b${n}\\b`).test(rest)) { /* a whole word: "Sep 8" under "September nurture" says nothing twice */ out.push(`said twice ("${n}"): ${name(s)}`); break; } } }
  // 8. dividers run full width: a hairline under a list row that stops short of the screen's edges
  for (const e of [...document.querySelectorAll('.mwk-r, .mwk-list > *, .mhd-list button, .nmc-tbl button, .pk-s')].filter(vis)) {
    const c = getComputedStyle(e), r = e.getBoundingClientRect(), b = getComputedStyle(e, '::before');
    const line = (parseFloat(c.borderTopWidth) > 0 && rgb(c.borderTopColor)[3] !== 0) ? [r.left, r.right] : b.content !== 'none' && b.borderTopWidth !== '0px' ? [r.left + (parseFloat(b.left) || 0), r.right - (parseFloat(b.right) || 0)] : null;
    if (line && (line[0] > 1 || line[1] < innerWidth - 1)) { out.push(`divider not full width (${Math.round(line[0])} to ${Math.round(line[1])}): ${name(e)}`); break; } }
  // 9. a button is one line, always (Seth, Dec 9): no button text wraps to two lines
  const BTN = '.rt-b, .tm-btn, .cc-btn, .btn-pri, .btn-out, .fd-act, .wk-create, .nmc-btn, button.is-pri, button.is-out, .mhd-seg button';
  // (counted from the text's own lines, so a button taller than its text, like a 28px segment, never reads as two lines)
  for (const e of [...document.querySelectorAll(BTN)].filter(vis)) { if (!e.innerText.trim()) continue; const rs = [];
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let t; (t = tw.nextNode());) { if (!t.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(t); rs.push(...[...rg.getClientRects()].filter((r) => r.width > 1)); }
    rs.sort((x, y) => x.top - y.top); let lines = rs.length ? 1 : 0; for (let i = 1; i < rs.length; i++) if (rs[i].top >= rs[i - 1].bottom - 2) lines++;
    if (lines > 1) { out.push(`button wraps to two lines: ${name(e)}`); break; } }
  // 11. a label is one style (Seth, Dec 11, hard rule): never a bold word with a lighter " · qualifier" beside it, like "Rest · Sales"
  for (const e of [...document.querySelectorAll('p, span, div, h4, h5, li, label')].filter(vis)) { const k = [...e.childNodes];
    for (let i = 0; i < k.length - 1; i++) { const a = k[i], b = k[i + 1]; if (a.nodeType === 1 && /^(B|STRONG)$/.test(a.tagName) && b.nodeType === 3 && /^\s*·\s*\S/.test(b.textContent)) {
      const fa = getComputedStyle(a), fe = getComputedStyle(e); if (fa.fontWeight !== fe.fontWeight || fa.color !== fe.color) { out.push(`two styles in one label ("${(e.innerText || '').slice(0, 40)}"): ${name(e)}`); break; } } } }
  // 10. buttons side by side never touch: at least 8px between them
  // (a segmented control's segments sit together by design)
  for (const e of [...document.querySelectorAll(BTN)].filter((x) => vis(x) && !x.closest('.mhd-seg'))) { const n = e.nextElementSibling; if (!n || !n.matches(BTN) || !vis(n)) continue;
    const a = e.getBoundingClientRect(), b = n.getBoundingClientRect(); if (Math.abs(a.top - b.top) < 4 && b.left - a.right < 7.5) { out.push(`buttons ${Math.round(b.left - a.right)}px apart: ${name(e)}`); break; } }
  // 12. long content is cut and the rest is one click away (Seth, Dec 17: "the long content needs truncate and clicking on it brings up
  // a tooltip"; it replaced Dec 15's "never an ellipsis"): an ellipsis inside something you open is fine (it opens whole); on its own it
  // has to be a LongText that opens its tooltip. And a tooltip inside something you open is a tap meaning two things ("nor can it have
  // one on a clickable tile on a phone")
  const shown = (e) => { for (let a = e; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (+c.opacity < 0.05 || c.visibility === 'hidden') return false; } return true; }; // an invisible copy (the open's morph ghost) isn't read
  for (const e of [...document.querySelectorAll('body *')].filter(vis)) { const c = getComputedStyle(e); if (c.textOverflow !== 'ellipsis' || e.scrollWidth <= e.clientWidth + 1 || !shown(e)) continue;
    if (e.closest('.mh-conv, .mch-list, .nmc-conv, .mm-conv, [class*="prev"], .fm-b, .mwk-prev, .mhm-bmeta, .nmc-input, .nmc-ph, textarea')) continue; // .nmc-ph: a field's placeholder is a hint, and the field is the way in
    const opens = e.closest('button, a, [role="button"]:not(.lt)'); if (opens || e.matches('.lt.is-cut')) continue;
    out.push(`cut with no way to the rest (open it from its row, or make it a LongText): ${name(e)}`); }
  for (const e of [...document.querySelectorAll('.lt.is-cut')].filter(vis)) if (e.parentElement && e.parentElement.closest('button, a, [role="button"]')) out.push(`a tooltip inside something you open: ${name(e)}`);
  // 14. a chart's key marks a series with a square, a line's and a target's too (Seth, Dec 16: "we use square for the key but this
  // is lines")
  { const k = [...document.querySelectorAll('.mo-key i, .nmc-key i')].find((i) => { if (!vis(i)) return false; const r = i.getBoundingClientRect(); return Math.abs(r.width - r.height) > 1.5; });
    if (k) out.push(`a key marker that isn't a square: ${name(k.parentElement || k)}`); }
  // 13. a chart's labels never touch each other (a phone's width squeezed the weeks together)
  { const seen = (t) => { for (let e = t; e && e !== document.body; e = e.parentElement) { const c = getComputedStyle(e); if (+c.opacity < 0.05 || +((e.getAttribute && e.getAttribute('opacity')) || 1) < 0.05 || c.visibility === 'hidden') return false; } return true; };
    const onTop = (t) => { const r = t.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && (e === t || (t.ownerSVGElement || t.closest('svg')).contains(e)); }; /* a chart under a page you opened is covered, not overlapping */
    const ts = [...document.querySelectorAll('svg text')].filter((t) => vis(t) && seen(t) && t.textContent.trim() && !t.closest('.fm-b .rt-fit, .mwk-prev, .mhm-btile') && onTop(t));
    const bx = ts.map((t) => t.getBoundingClientRect()); let hit = null;
    for (let i = 0; i < ts.length && !hit; i++) for (let j = i + 1; j < ts.length; j++) { const a = bx[i], b2 = bx[j];
      if (a.left < b2.right + 5 && b2.left < a.right + 5 && Math.min(a.bottom, b2.bottom) - Math.max(a.top, b2.top) > Math.min(a.height, b2.height) / 2) /* closer than 6px on one line reads as touching */ { /* (two lines of one label only graze) */ hit = `chart labels overlap: "${ts[i].textContent.slice(0, 14)}" and "${ts[j].textContent.slice(0, 14)}"`; break; } }
    if (hit) out.push(hit); }
  // 15. a layer you open sits on top of what's under it (Seth, Dec 16: the title's tooltip "appears behind" the tabs). Every point
  // inside a tooltip, menu or sheet has to hit the layer itself (pointer-events set on for the test, so a hover tooltip counts)
  for (const L of [...document.querySelectorAll('.mo-tip, [role=tooltip], .tip, .mmt-dm-m, [role=menu], [role=dialog] .glass')].filter(vis)) {
    const r = L.getBoundingClientRect(); if (r.width < 40 || r.height < 20 || r.top < 0 || r.bottom > innerHeight) continue;
    const pe = L.style.getPropertyValue('pointer-events'), pr = L.style.getPropertyPriority('pointer-events'); L.style.setProperty('pointer-events', 'auto', 'important');
    // what floats over the page (the phone's top bar and its buttons, outside the scroller the layer sits in) is passed under once
    // you scroll, not opened behind (overnight Dec 19: the tile title's tooltip at 360, scrolled under Share)
    const S = (() => { for (let a = L.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (/auto|scroll/.test(c.overflowY) && a.scrollHeight > a.clientHeight + 1) return a; } return null; })();
    let miss = null; for (const fx of [0.15, 0.5, 0.85]) for (const fy of [0.25, 0.5, 0.75]) { const e = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); if (e && !L.contains(e) && !miss && !(S && !S.contains(e) && !e.contains(S))) miss = e; }
    pe ? L.style.setProperty('pointer-events', pe, pr) : L.style.removeProperty('pointer-events');
    if (miss) out.push(`a layer opened behind what's under it (${name(miss)} shows over it): ${name(L)}`); }
  // 16. a chart's key sits centred under its plot, as every chart's does (Seth, Dec 16: "shouldnt this be centered")
  for (const k of [...document.querySelectorAll('.mo-key')].filter((x) => { if (!vis(x)) return false; const r = x.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && x.contains(e) || e === x; })) { let box = k.parentElement, sv = null; for (let d = 0; d < 4 && box && !sv; d++, box = box.parentElement) sv = box.querySelector('svg');
    if (!sv) continue; const ls = [...sv.querySelectorAll('line, path')].map((x) => x.getBoundingClientRect()).filter((x) => x.height < 1.5 && x.width > 100); if (!ls.length) continue;
    const pm = (Math.min(...ls.map((x) => x.left)) + Math.max(...ls.map((x) => x.right))) / 2, kids = [...k.children].filter(vis).map((x) => x.getBoundingClientRect()); if (!kids.length) continue;
    const km = (Math.min(...kids.map((x) => x.left)) + Math.max(...kids.map((x) => x.right))) / 2;
    if (Math.abs(km - pm) > 6) out.push(`a chart's key ${Math.round(km - pm)}px off the middle of its plot: ${name(k)}`); }
  // 17. a one-line row is no taller than 56, its name level with its figure (Seth, Dec 16: "why is there so much space": 64px rows
  // holding one line, the name riding high over an empty second line)
  { const lineRects = (e) => { const rs = []; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let t; (t = tw.nextNode());) { if (!t.textContent.trim() || !t.parentElement.getClientRects().length) continue; const rg = document.createRange(); rg.selectNodeContents(t); rs.push(...[...rg.getClientRects()].filter((x) => x.width > 1)); } return rs; };
    let hit = 0; for (const row of [...document.querySelectorAll('.vp-row, .mhd-list button, .nmc-tbl button, .mtm-r')].filter(vis)) { if (hit > 1) break; { const rr = row.getBoundingClientRect(); if (rr.top < 0 || rr.bottom > innerHeight) continue; } /* whole rows only */ const rs = lineRects(row); if (!rs.length) continue;
      const tops = [...new Set(rs.map((x) => Math.round((x.top + x.bottom) / 2)))].sort((a, b) => a - b), one = tops[tops.length - 1] - tops[0] < 8, h = row.getBoundingClientRect().height;
      if (one && h > 56 && !row.querySelector('img, [class*="face"], .rt-mk')) { out.push(`a one-line row ${Math.round(h)}px tall: ${name(row)}`); hit++; }
      else if (one && tops.length > 1 && tops[tops.length - 1] - tops[0] > 3) { out.push(`a row's name and figure aren't level (${tops[tops.length - 1] - tops[0]}px): ${name(row)}`); hit++; } } }
  // 18. no hole between a page's blocks: more than 48px of nothing between one block and the next (Seth, Dec 16: "so much space")
  for (const pg of document.querySelectorAll('.mhd-rest, .vp, .mtm-s')) { if (!vis(pg)) continue; const kids = [...pg.children].filter(vis).map((x) => [x, x.getBoundingClientRect()]).filter(([, r]) => r.height > 4);
    for (let i = 1; i < kids.length; i++) { const g = kids[i][1].top - kids[i - 1][1].bottom; if (g > 48) { out.push(`${Math.round(g)}px of nothing above ${name(kids[i][0])}`); break; } } }
  // 19. no title in a phone page's top bar: scrolled or not, the bar holds the menu and its moves, the page's heading says where you
  // are (Seth, Dec 16: "we dont need this headline on scroll and its not even centered")
  for (const h of document.querySelectorAll('.nmc-top, .mhm-top, .mx-top')) { if (!vis(h)) continue; const t = [...h.querySelectorAll('b, h1, h2, h3, span, p')].filter((e) => vis(e) && !e.closest('button') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    if (t.length) out.push(`a title in the phone's top bar: ${name(t[0])}`); }
  // 20. a chart stands on the page's edge: its widest y label starts where the chart's box does, the edge the words above and below
  // keep (Seth, Dec 16: "this isnt even aligned the graph to everything else"), never a fixed gutter with short labels inset
  for (const sv of document.querySelectorAll('svg')) { if (!vis(sv) || sv.closest('.mwk-prev, .mhm-btile, .mtp-vis, .im, [aria-hidden=true]')) continue;
    const r = sv.getBoundingClientRect(); if (r.width < 200 || r.height < 100) continue;
    const labs = [...sv.querySelectorAll('text')].filter((t) => t.getAttribute('text-anchor') === 'end' && /^[$\d]/.test(t.textContent.trim()) && vis(t)).map((t) => t.getBoundingClientRect()).filter((b) => b.left < r.left + r.width * 0.25);
    if (labs.length < 2) continue; const off = Math.min(...labs.map((b) => b.left)) - r.left;
    if (off > 3) { out.push(`a chart's axis stands ${Math.round(off)}px in from its edge: ${name(sv.parentElement || sv)}`); break; } }
  // 21. a page you went into, scrolled: its top is the paper band and the page scrolls as one layer under it, so nothing passes over
  // Back and the tools (Seth, Dec 16: "this is broken at the top": the title rode over Back)
  for (const sc of document.querySelectorAll('.nmc-full > .nmc-full-s')) { if (!vis(sc) || sc.scrollTop <= 4) continue; const f = sc.parentElement;
    if (+getComputedStyle(f, '::before').opacity < 0.9 || getComputedStyle(sc).zIndex === 'auto') { out.push(`a scrolled page's top has no band, or its content can ride over Back: ${name(f.closest('[class]'))}`); break; } }
  // 22. a phone page's sections sit 56px apart, one step on every page (Seth, Dec 16: "the spacing on the mobile pages are so tight
  // between sections"): a section closer than that to the block above it runs into it. The title's own gap to what's under it is
  // its own (it isn't a section break)
  for (const col of document.querySelectorAll('.mhm-s, .mwk-body, .mag-team')) { if (!vis(col)) continue; const kids = [...col.children].filter(vis);
    for (let i = 1; i < kids.length; i++) { const k = kids[i], prev = kids[i - 1]; if (!k.classList.contains('mhm-sec') || prev.tagName === 'HEADER') continue;
      const g = k.getBoundingClientRect().top - prev.getBoundingClientRect().bottom, need = document.documentElement.classList.contains('hz') ? 76 : 55; if (g < need) { out.push(`a section ${Math.round(g)}px under the block above it (${need + 1 > 60 ? 80 : 56}): ${name(k)}`); break; } } }
  // 23. no orphan: a line of text never ends with one word alone on its last line (Seth, Dec 16: "I also never want orphan text")
  { let hit = 0; for (const e of document.querySelectorAll('p, small, b, span, h1, h2, h3, h4, h5, h6, li, button, a, em, dd, dt, div')) {
      if (hit > 4 || !vis(e) || e.closest('svg, [aria-hidden="true"], .tip, input, textarea')) continue; const kids = [...e.childNodes]; if (!kids.length || kids.some((k) => k.nodeType !== 3)) continue;
      const tn = kids[0], txt = e.textContent; if (kids.length !== 1 || txt.trim().split(/\s+/).length < 3) continue;
      const eb = e.getBoundingClientRect(), tops = []; const re = /\S+/g; let m; while ((m = re.exec(txt))) { const r = document.createRange(); r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length); const b = r.getBoundingClientRect(); if (b.width && b.bottom <= eb.bottom + 2) tops.push(Math.round(b.top)); } // a clamped line's hidden words don't count
      const lines = [...new Set(tops)]; if (lines.length < 2) continue; const last = Math.max(...lines);
      if (tops.filter((t) => Math.abs(t - last) < 3).length === 1) { out.push(`an orphan, one word alone on the last line: "${txt.trim().slice(-40)}"`); hit++; } } }
  // 39. a card's moves sit on its inset: as far from its bottom edge as from its left (Seth, Dec 18: "the alignment of the buttons where
  // there is no padding on the bottom is wrong it should be the same padding on the left as the bottom"; the routine's sat 6 off the
  // bottom, 18 in, and the answer card's foot 14 and 18). A card whose moves are its foot: the bottom gap against the left one
  { let hit = 0; for (const c of document.querySelectorAll('.mx *')) { if (hit > 2) break; const cs = getComputedStyle(c);
      if (parseFloat(cs.borderTopLeftRadius) < 6 || (cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.backgroundImage === 'none') || c.matches('button, [role=button]') || c.closest('button, [role=menu], .tip') || !vis(c)) continue;
      const cr = c.getBoundingClientRect(); if (cr.width < 200 || cr.height < 60) continue;
      const R = [...c.querySelectorAll('button')].filter((b) => vis(b) && b.textContent.trim() && !b.closest('[aria-label="Not this"], .ff-w, [role=menu]')
        && !(b.closest('li') && b.getBoundingClientRect().width > cr.width * 0.9)).map((b) => b.getBoundingClientRect()); if (!R.length) continue; // a list's full-width row is a row, not a move
      const bot = Math.max(...R.map((r) => r.bottom)); if (cr.bottom - bot > 40 || bot > innerHeight) continue; // a card whose moves are its foot, seen whole
      const gap = cr.bottom - bot, left = Math.min(...R.filter((r) => Math.abs(r.bottom - bot) < 4).map((r) => r.left)) - cr.left;
      if (Math.abs(gap - left) > 2) { out.push(`a card's move ${Math.round(gap)}px off its bottom but ${Math.round(left)}px in from its left (one inset): ${name(c)}`); hit++; } } }
  // 41. a face is round: a row's padding that reached the face inside it (a face is a span too) stretched it into an oval (Dec 20, the
  // plan's Still yours rows). 42. a card's ×'s stand in one column: its close and its rows' × and arrows share a centre (Seth, Dec 20:
  // "the x's dont line up"). 43. a card's row clears its hairlines: its words at least 8 from its top and bottom (Seth, Dec 20: "this
  // is really tight"; a two-line row sat on its lines)
  { let hit = 0; for (const f of document.querySelectorAll('.gq-av, .mtc .av, [class*="-av"]:not(svg)')) { if (hit > 2 || !vis(f) || f.closest('svg')) continue;
      const r = f.getBoundingClientRect(); if (r.width < 12 || r.width > 80 || !(getComputedStyle(f).borderRadius.startsWith('50%') || parseFloat(getComputedStyle(f).borderRadius) >= r.width / 2 - 1)) continue;
      if (Math.abs(r.width - r.height) > 1) { out.push(`a face drawn ${Math.round(r.width)}×${Math.round(r.height)}, not round: ${name(f)}`); hit++; } } }
  { let hit = 0; for (const c of document.querySelectorAll('.mtc')) { if (hit > 1 || !vis(c)) continue; const x = c.querySelector('.mtc-x'); if (!x || !vis(x)) continue;
      const cx = (e) => { const r = e.getBoundingClientRect(); return r.left + r.width / 2; }, x0 = cx(x);
      for (const e of c.querySelectorAll('.mtc-rm, .plc-mvb, .plc-yours i, .plc-st')) if (vis(e) && Math.abs(cx(e) - x0) > 1) { out.push(`a card's × ${Math.round(cx(e) - x0)}px off its close's column: ${name(e)}`); hit++; break; } } }
  // (a stand-in in flight, aria-hidden, isn't a row: its words are clipped to it as it shrinks into the stack)
  { let hit = 0; for (const li of document.querySelectorAll('.mtc .plc-take > li, .mtc .plc-yours > li > *')) { if (hit > 1 || !vis(li) || li.closest('[aria-hidden="true"]')) continue; const r = li.getBoundingClientRect();
      const w = [...li.querySelectorAll('b, em')].filter(vis).map((e) => e.getBoundingClientRect()); if (!w.length) continue;
      const top = Math.min(...w.map((b) => b.top)) - r.top, bot = r.bottom - Math.max(...w.map((b) => b.bottom));
      if (top < 8 || bot < 8) { out.push(`a card's row words ${Math.round(top)}px from its top, ${Math.round(bot)}px from its bottom (at least 8): ${name(li)}`); hit++; } } }
  // 38. a chat card's buttons are the chat's (32 tall, 13px): a routine's Approve and Edit it grew to 40/15 over the card's 14px words
  // (Seth, Dec 15: "approve is so big"; Dec 18 again: "these buttons are way to big")
  { let hit = 0; for (const e of document.querySelectorAll('.mx .nmc-list .nmc-btn, .mx .nmc-list .nmc-quiet, .mx .nmc-list .rt-b')) { if (hit > 2 || !vis(e)) continue; const r = e.getBoundingClientRect(), fs = parseFloat(getComputedStyle(e).fontSize);
    if (r.height > 34.5 || fs > 13.5) { out.push(`a chat card's button bigger than the chat's (32 tall, 13px): ${Math.round(r.height)}px, ${fs}px: ${name(e)}`); hit++; } } }
  // 25. a row speaks in at most two type styles, size, weight and colour together (Seth, Dec 16: Settings' crew row, a name, a level
  // and the bar's %, was "more type styles and its just messy"; his rule: a small component never piles up sizes, colours, weights)
  for (const row of [...document.querySelectorAll('li, [role=row], .mtm-r, .st-cr-r')].filter(vis)) {
    if (row.querySelector('li, [role=row], .mtm-r') || row.closest('[role=menu], [role=listbox], .tip, [role=tooltip]')) continue; // the innermost rows; a menu's and a tip's are their own
    const st = new Set();
    for (const x of [row, ...row.querySelectorAll('*')]) { if (x.closest('svg, .wk-pic, [class*="-pic"], [class*="cover"], [class*="thumb"], .bcv') || !vis(x) || ![...x.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      if (x.parentElement && x.parentElement.childElementCount > 6 && (x.textContent || '').trim().length <= 2) continue; // a shimmer's letters, each its own span
      const c = getComputedStyle(x); st.add(`${Math.round(parseFloat(c.fontSize))}px ${c.fontWeight} ${c.color}`); }
    // a note for Seth, not a failure, until he says how far it goes (the Work list's rows run to 8 styles)
    if (st.size > 2) out.push(`note: a row in ${st.size} type styles (${[...st].join(' · ')}): ${name(row)}`);
  }
  return [...new Set(out)];
};

// 0. desktop too, from the CSS (the screens above are the phone's): a button class styled as grey text reads as disabled.
// The routine card's Turn off (.rt-b.is-q, Dec 15 overnight) sat on the desktop where the phone pass never looked.
const staticFinds = (() => { const css = require('fs').readFileSync(path.resolve(__dirname, '../../source/src/shell.html'), 'utf8'), out = [];
  const BTNS = /\.(rt-b|btn-pri|btn-out|cc-btn|tm-btn|fd-act|wk-create|nmc-btn)\b/;
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const sel = m[1].trim(), body = m[2];
    if (!BTNS.test(sel) || /:hover|:focus|:active|:disabled|\[disabled\]/.test(sel)) continue;
    if (/(^|;)\s*color:\s*var\(--mute\)/.test(body) && /background:\s*(transparent|none)/.test(body)) out.push(`grey text move in the CSS (looks disabled; make it outlined or navy): ${sel.slice(0, 60)}`); }
  // a routine's card never offers Turn off (Seth, Dec 15): that's on Agents, or asked in the chat
  const rt = require('fs').readFileSync(path.resolve(__dirname, '../../source/src/routines.jsx'), 'utf8');
  if (/>\s*Turn off\s*<\/button>/.test(rt)) out.push('Turn off as a button on a routine card (routines.jsx): it lives on Agents and in the chat');
  // a number's description is one sentence under 90 characters, and a team's read under 120 (Seth, Dec 16: "too long of description")
  const SRC = (f) => require('fs').readFileSync(path.resolve(__dirname, '../../source/src/' + f), 'utf8');
  for (const f of ['App.jsx', 'chat.jsx', 'goals.jsx']) { const t = SRC(f);
    for (const m of t.matchAll(/desc: "([^"]*)"/g)) if (m[1].length > 90 || (m[1].match(/[.!?](\s|$)/g) || []).length > 1) out.push(`a description longer than one short sentence (${f}): "${m[1].slice(0, 50)}…"`);
    for (const m of t.matchAll(/tg\("[^"]+", "[^"]+", "[^"]*", "[^"]*", [^,]+, "[^"]*", "[^"]*", "([^"]*)"/g)) if (m[1].length > 90 || (m[1].match(/[.!?](\s|$)/g) || []).length > 1) out.push(`a goal's description longer than one short sentence: "${m[1].slice(0, 50)}…"`); }
  { const t = SRC('teams.jsx'), r = t.slice(t.indexOf('const READ = {'), t.indexOf('};', t.indexOf('const READ = {')));
    for (const m of r.matchAll(/:\s*["`]([^"`]*)["`]/g)) if (m[1].length > 120) out.push(`a team's read over 120 characters: "${m[1].slice(0, 50)}…"`); }
  // every tooltip is the chat's (.tip): a role="tooltip" built from anything else is a second tooltip (Seth, Dec 16: "why aren't they the same?")
  for (const f of require('fs').readdirSync(path.resolve(__dirname, '../../source/src')).filter((x) => x.endsWith('.jsx'))) { const t = SRC(f);
    for (const m of t.matchAll(/<[^<>]*role="tooltip"[^<>]*>/g)) if (!/className="tip[ "]|className="tip"/.test(m[0])) out.push(`a tooltip that isn't the chat's .tip (${f}): ${m[0].slice(0, 60)}`); }
  // progress is North's tick bar (work.jsx Bar: 72×10, 24 ticks of 1.5px, teal, its % beside it). The concept page's TickRow
  // (agents-concept.jsx) is that page's drawing, never a part to borrow (Seth, Dec 16: "are these the right tick marks we use …
  // we have a system": Settings' crew took TickRow, stretched and recoloured)
  for (const f of require('fs').readdirSync(path.resolve(__dirname, '../../source/src')).filter((x) => x.endsWith('.jsx') && x !== 'agents-concept.jsx')) {
    if (/import\s*\{[^}]*\bTickRow\b[^}]*\}\s*from\s*["']\.\/agents-concept\.jsx["']/.test(SRC(f))) out.push(`a tick row that isn't North's tick bar (${f}): use work.jsx Bar`); }
  // 35. A meeting's Decided says what was decided, never a task from the same meeting again (Seth, Dec 18: "a task isn't a
  // decided"; Marketing weekly's Decided was its own reminder-visuals task). A Decided line three-quarters made of one task's words fails
  // (a standing rule a task carries out, "Webinar sign-ups get a reminder an hour before", is a decision and passes)
  { const mt = SRC('meetings.jsx'), stop = new Set('the a an for of to on in by and is are its it be with from at every this that our their before after'.split(' '));
    const words = (x) => new Set(x.toLowerCase().replace(/[’']s\b/g, '').match(/[a-z0-9$.]+/g).filter((w) => !stop.has(w) && w.length > 2));
    for (const wk of mt.split(/\{ id: "/).slice(1)) { const id = wk.slice(0, wk.indexOf('"')), dm = /decided: (?:H\()?\[([^\]]*)\]/.exec(wk); if (!dm) continue;
      const dec = [...dm[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]), tasks = [...wk.matchAll(/\{ k: "[^"]+", t: (?:H\()?"([^"]+)"/g)].map((m) => m[1]);
      for (const d of dec) for (const t of tasks) { const a = words(d), shared = [...words(t)].filter((w) => a.has(w)); if (shared.length >= 3 && shared.length >= a.size * 0.75) out.push(`meeting ${id}: Decided says a task again ("${d}" ~ "${t}")`); } } }
  return out; })();

(async () => {
  if (staticFinds.length) { console.log('\ndesktop CSS'); staticFinds.forEach((x) => console.log(`  - ${x}`)); }
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 15'], deviceScaleFactor: 1 }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const W = (ms) => p.waitForTimeout(ms), tap = async (sel, i = 0) => { const l = p.locator(sel).nth(i); await l.click({ force: true, timeout: 5000 }); };
  // a clean page: the places before leave a tile's detail open in the page's storage, so a tap landed on a hidden copy (Dec 18: the tile
  // tooltip and pace places were skipped every run)
  const clean = async (hash, qs = '') => { await p.goto('about:blank'); await p.goto(URL + qs + hash); await p.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await p.reload(); await W(2600); };
  const load = async () => { await p.goto(URL); await W(2400); };
  const page = async (t) => { await load(); await p.click('.nmc-menu'); await W(700); await p.locator('.mm-top button', { hasText: t }).click(); await W(1400);
    if (t === 'Work') { await p.locator('.mwk-tabs button', { hasText: 'Suggested' }).click().catch(() => {}); await p.locator('button[aria-label="List"]').first().click().catch(() => {}); await W(500); } };
  const scrollAll = () => p.evaluate(() => { for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY)) e.scrollTop = 0; });
  // the screens to check, by area: each a name and how to get there from the last
  const STATES = {
    chat: [['chat home', load], ['chat answer', async () => { await tap('.mh-front'); await W(6500); }], ['menu', async () => { await load(); await p.click('.nmc-menu'); await W(800); }],
      // a routine North offers (Dec 18: its buttons), editing it, and the Watching sheet
      ['chat routine', async () => { await load(); await p.click('.nmc-menu'); await W(700); await p.locator('.mm-l.is-chats button', { hasText: 'Q1 webinar deck' }).first().click(); await W(5500); }],
      ['chat routine edit', async () => { await tap('.nmc-routine .nmc-quiet'); await W(700); }],
      ['watching', async () => { await load(); await tap('.nmc-wl'); await W(900); }]],
    day: [['your day', () => page('Your Day')],
      // "take care of these": the plan in the chat (said on Your Day, the chat opens with it, as desktop's does), one kept so You're
      // keeping shows (a row opened, then Let X / Keep it: the phone has no × to hover to; Dec 20: lints 41-43)
      ['plan', async () => { await page('Your Day'); await p.locator('.mhm-orb-s').last().click(); await W(600); await p.locator('.mhm-orb-ed').last().click();
        await p.keyboard.type('take care of these'); await p.keyboard.press('Enter'); await W(1800); await tap('.plc-take > li .mtc-nm', 1); await W(700); await tap('.plc-tm .rt-b', 1); await W(900); }], ['plan, a row opened', async () => { await page('Your Day'); await p.locator('.mhm-orb-s').last().click(); await W(600); await p.locator('.mhm-orb-ed').last().click();
        // a row opened and left open, so what's in it is checked (Dec 20: its two buttons came out 16px, words on their edges, and no
        // place ever looked: the plan place opens one only to tap Keep it)
        await p.keyboard.type('take care of these'); await p.keyboard.press('Enter'); await W(1800); await tap('.plc-take > li .mtc-nm', 1); await W(900); }],
      // handed off, and North back with where they stand: the report's lines (Dec 20: "Their answer's due by Nov / 14." on the phone)
      ['plan, handed off and reported', async () => { await tap('.plc .mtc-go'); await W(11500); await p.evaluate(() => { const r = document.querySelector('.rpc'); if (r) r.scrollIntoView({ block: 'start' }); }); await W(400); }],
      ['call page', async () => { await page('Your Day'); await tap('.nmc-dcard-s'); await W(1300); }], ['meeting', async () => { await page('Your Day'); await p.locator('.mhm-s').first().evaluate((e) => e.scrollTo(0, 320)); await W(400); await tap('.mday-ev'); await W(1400); }],
      // the meeting's date menu, over its recap, and its transcript (Dec 24 overnight: 74 and 76 came from here, and no place opened either)
      ['meeting, its date menu', async () => { await tap('.mmt-dm .mmt-dm-b'); await W(700); }], ['transcript', async () => { await p.mouse.click(200, 820); await W(500); await p.getByText('Read the transcript').first().click({ timeout: 5000 }); await W(1600); }],
      ['task page', async () => { await page('Your Day'); await p.locator('.mhm-s').first().evaluate((e) => e.scrollTo(0, 320)); await W(400); await tap('.mday-ev'); await W(1400); await tap('.mg-tc-see, .mg-tc-s.is-tap'); await W(1500); }]],
    dash: [['dashboard', () => page('Dashboard')], ['tile detail', async () => { await tap('.mhm-key'); await W(1300); }], ['tile tooltip', async () => { await clean('#dashboard'); await tap('.mhm-key', 3); await W(1500); await tap('.mhd-tt'); await W(700); }],
      // the month drawn as of its second-to-last day: Today and Oct 31 never touch (Seth, Dec 16: "what would happen if it was a day over")
      // the Monthly chart's widest window (Seth, Dec 16: the date filter): 12 months on a phone, labels thinned, nothing touching
      ['tile 12 months', async () => { await page('Dashboard'); await p.locator('.mhm-key').nth(1).evaluate((e) => e.scrollIntoView({ block: 'center' })); await W(400); await tap('.mhm-key', 1); await W(1800); await tap('.mhd-range .mmt-dm-b'); await W(500); await p.locator('.mch-pick-m button', { hasText: 'Last 12 months' }).click(); await W(1800); }],
      ['pace at month end', async () => { await clean('#dashboard', '?today=30'); await tap('.mhm-key', 3); await W(1500); await p.locator('.mhd-seg button:visible', { hasText: 'Pace' }).first().click({ timeout: 5000 }); await W(1600); }], ['goal detail', async () => { await page('Dashboard'); await tap('.mhm-goal'); await W(1500); }]],
    work: [['work list', () => page('Work')], ['work grid', async () => { await tap('button[aria-label="Grid"]'); await W(900); }], ['need page', async () => { await page('Work'); await tap('.mwk-rmove'); await W(1300); }],
      ['job page', async () => { await page('Work'); await tap('.mwk-r.mwk-p .mwk-rr', 1); await W(1300); }], ['file', async () => { await page('Work'); await tap('.mwk-r.mwk-p .mwk-rr', 2); await W(1500); }],
      ['+ menu', async () => { await page('Work'); await tap('.mwk-ib[aria-label="Make something"]'); await W(600); }]],
    // a team's page (the menu's Teams), what its tiles and rows open, and its people
    team: [...['sales', 'marketing', 'onboarding', 'customer-value', 'revops', 'product-eng'].map((t) => [`team ${t}`, () => team(t)]),
      ['team tile', async () => { await team('sales'); await tap('.mtm .mhm-key'); await W(1300); }],
      ['team breakdown', async () => { await team('marketing'); await tap('.mtm-ticks .nmc-row'); await W(1600); }],
      ['team week', async () => { await team('customer-value'); await p.locator('.mtm-chart .mo-plot').scrollIntoViewIfNeeded(); await tap('.mtm-chart .mo-plot'); await W(1600); }],
      ['team people', async () => { await team('sales'); await tap('.mtm-faces'); await W(700); }]],
    // Company Health: the page, a heatmap square's number, a scoreboard tile, a row of what to pay attention to, the accounts menu
    health: [['company health', () => team('', '#company-health')], ['health square', async () => { await tap('.mch-cell', 5); await W(1400); }],
      ['health tile', async () => { await team('', '#company-health'); await tap('.mch .mhm-key'); await W(1300); }],
      ['health row', async () => { await team('', '#company-health'); await tap('.mch .mtm-r', 3); await W(1300); }],
      ['health filters', async () => { await team('', '#company-health'); await tap('.mch-pick .mmt-dm-b', 1); await W(700); }]],
    // Agents: the page, another team, a routine opened as its page
    agents: [['agents', () => team('', '#agents')], ['agents team', async () => { await tap('.mag .agt-team', 2); await W(1200); }],
      ['agents routine', async () => { await team('', '#agents'); await tap('.mag .agt-team', 0); await W(900); await tap('.mag .mtm-r:has(.rt-mk)'); await W(1500); }],
      // 41: every routine on every team opens with what it is under its name, the one offered in chat included (approved here, about 10s)
      ['agents every routine', async () => { await p.goto('about:blank'); await p.goto(URL); await W(2400); await p.click('.nmc-menu'); await W(700);
        await p.locator('.mm-l.is-chats button', { hasText: 'Monday sync doc' }).first().click(); const ok = p.locator('.nmc-routine .nmc-btn', { hasText: 'Approve' });
        for (let i = 0; i < 80 && !(await ok.count()); i++) await W(250); await ok.click(); await W(800);
        await p.click('.nmc-menu'); await W(700); await p.locator('.mm-top button', { hasText: 'More' }).click(); await W(700); await p.locator('.mm-page .mm-l button', { hasText: 'Agents' }).click(); await W(1800);
        const empty = [], seen = []; const nt = await p.locator('.mag .agt-team').count();
        for (let i = 0; i < nt; i++) { await p.locator('.mag .agt-team').nth(i).click(); await W(700); const rows = await p.locator('.mag .mtm-r:has(.rt-mk)').count();
          for (let j = 0; j < rows; j++) { const r = p.locator('.mag .mtm-r:has(.rt-mk)').nth(j), t = (await r.innerText()).split('\n')[0]; await r.click(); await W(1300); seen.push(t);
            if (!(await p.evaluate(() => [...document.querySelectorAll('.rx-about')].some((e) => e.getClientRects().length && e.textContent.trim().length > 8)))) empty.push(t);
            await p.locator('[aria-label="Back"]').last().click(); await W(900); } }
        await p.evaluate(([e, s]) => { window.__lintRtEmpty = e; window.__lintRtSeen = s; }, [empty, seen]); console.log(`  (41: ${seen.length} routines opened on the phone's Agents)`); }]], // Riley's: the one a seat or leadership always has
    // Settings (Dec 16): the page, scrolled to its end, a choice's menu open (an agent's, at the row's right), and where things reach you
    settings: [['settings', () => team('', '#settings')], ['settings end', async () => { await p.locator('.mst .mhm-s').evaluate((e) => e.scrollTo(0, 99999)); await W(600); }],
      ['settings toggle', async () => { await team('', '#settings'); await tap('.mst .tg', 2); await W(700); }],
      ['settings when', async () => { await team('', '#settings'); await p.locator('.mst .mch-pick').first().evaluate((e) => e.scrollIntoView({ block: 'center' })); await W(400); await tap('.mst .mch-pick .mmt-dm-b'); await W(700); }],
      ['settings app menu', async () => { await team('', '#settings'); await p.locator('.mst-more').first().evaluate((e) => e.scrollIntoView({ block: 'center' })); await W(400); await tap('.mst-more .mmt-dm-b'); await W(700); }]],
  };
  const team = async (t, h) => { await p.goto('about:blank'); await p.goto(URL + (h || '#dept-' + t)); await W(2600); };
  let n = 0, notes = 0; const t0 = Date.now();
  // --all: a narrow phone too (NIGHTLY 1b: the phone at 393 and 360)
  for (const pw of ALLW ? [393, 360] : [393]) { await p.setViewportSize({ width: pw, height: pw === 360 ? 780 : 852 }); const at = pw === 393 ? '' : ` ${pw}`;
  for (const a of AREAS) for (const [label, go] of STATES[a] || []) {
    try { await go(); } catch (e) { console.log(`(skipped ${a}${at} / ${label}: not reachable from here on this build: ${String(e.message).split('\n')[0].slice(0, 120)})`); await p.screenshot({ path: `/tmp/lint-skip-${a}${at.trim()}-${label.replace(/\W+/g, '-')}.png` }).catch(() => {}); n++; continue; } /* why, and what the screen showed (/tmp/lint-skip-*.png), so a skip is never silent; and it counts as a finding (overnight Dec 19: two places skipped two nights were a real dead zone, the Ask North box over the tiles' foot) */
    // check the screen at the top, then scrolled through, so what's below the fold is checked too
    const found = new Set([...await p.evaluate(CHECKS), ...await p.evaluate(HZ_CHECKS), ...await p.evaluate(DOT_CHECKS), ...await p.evaluate(WRAP_CHECKS), ...await p.evaluate(PAIR_CHECKS), ...await p.evaluate(LOOK)]);
    for (let k = 0; k < 3; k++) { const moved = await p.evaluate(() => { let m = false; for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.getClientRects().length) { const y = e.scrollTop; e.scrollTop += innerHeight * 0.8; if (e.scrollTop !== y) m = true; } return m; });
      if (!moved) break; await W(250); [...await p.evaluate(CHECKS), ...await p.evaluate(HZ_CHECKS), ...await p.evaluate(DOT_CHECKS), ...await p.evaluate(WRAP_CHECKS), ...await p.evaluate(PAIR_CHECKS), ...await p.evaluate(LOOK)].forEach((x) => found.add(x)); }
    await scrollAll();
    if (found.size) { console.log(`\n${a}${at} / ${label}`); [...found].forEach((x) => console.log(`  - ${x}`)); n += [...found].filter((x) => !x.startsWith('note: ')).length; notes += [...found].filter((x) => x.startsWith('note: ')).length; }
  }
  }
  // desk: the desktop pages Seth named (Tonight 5), at a small laptop and a big monitor
  // --all (the overnight run): every width a laptop to a big monitor gives, not just the two ends (Seth, Dec 17: "especially on responsiveness")
  const DESK_W = ALLW ? [[1024, 800], [1180, 820], [1280, 800], [1366, 768], [1440, 900], [1600, 900], [1920, 1080], [2560, 1400]] : [[1024, 800], [2560, 1400]];
  if (AREAS.includes('desk')) for (const [w, h] of DESK_W) {
    const dc = await b.newContext({ viewport: { width: w, height: h } }), d = await dc.newPage(); d.on('pageerror', (e) => errs.push(e.message));
    const go = async (hash) => { await d.goto('about:blank'); await d.goto(URL + hash); await d.waitForTimeout(3000); };
    const DESK = [['dashboard', () => go('#dashboard')], ['dashboard, a tile open', async () => { await go('#dashboard'); await d.locator('.mtile').first().click(); await d.waitForTimeout(2200); }],
      ['dashboard, a tile window menu', async () => { await d.locator('.mt-range button').first().click().catch(() => {}); await d.waitForTimeout(600); }],
      ['company health', () => go('#company-health')], ['arr movement', () => go('#arr-movement')], ['work', () => go('#work')],
      ['your day', () => go('#your-day')], ...['sales', 'marketing', 'onboarding', 'customer-value', 'revops', 'product-eng'].map((t) => [t, () => go('#dept-' + t)]),
      // a click on a menu's row while it's still opening lands on nothing, never on what's under it (lib.js's menu guard; Dec 17's
      // backlog: Sales' people menu let a click through to the tiles). The place clicks its last row 90ms in; the menu must still be open
      ['sales, the people menu clicked as it opens', async () => { await go('#dept-sales'); await d.locator('.tf-dd button').first().click(); await d.waitForTimeout(90);
        const q = await d.evaluate(() => { const m = document.querySelector('.mg-dd-m'); if (!m) return null; const r = m.getBoundingClientRect(); return { x: r.left + 30, y: r.bottom - 14 }; }); if (q) await d.mouse.click(q.x, q.y); await d.waitForTimeout(900); await d.mouse.move(2, 2); await d.waitForTimeout(300); }, /* then the pointer leaves, so a card under where it clicked isn't read in its hover state */
        async () => (await d.evaluate(() => !!document.querySelector('.mg-dd-m')) ? [] : ['a click on a menu still opening fell through to what was under it (the menu shut)'])],
      ['marketing, a channel open', async () => { await go('#dept-marketing'); await d.locator('.tm-trows > div').first().click(); await d.waitForTimeout(1800); }], /* By channel's first row (until Dec 18 this clicked .tm-hr, Your SaaStr talk: the breakdown was never opened) */
      ['customer value, a week open', async () => { await go('#dept-customer-value'); await d.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} }); await d.reload(); await d.waitForTimeout(3000); /* the places before it leave a chat open in storage: from a clean page the chart opens the week */ await d.locator('.tm-bars .mo-plot').first().scrollIntoViewIfNeeded(); await d.waitForTimeout(700); await d.locator('.tm-bars .mo-plot').first().click(); /* let the scroll land first: a click mid-scroll can hit what slid under it */ await d.waitForTimeout(1800); }],
      ['settings', () => go('#settings')],
      ['a file page', async () => { await go('#work'); await d.locator('.wk-pi > .wk-r').nth(0).click(); await d.waitForTimeout(2200); }],
      ['a task page', async () => { await go('#work'); await d.locator('.wk-pi > .wk-r').nth(1).click(); await d.waitForTimeout(2200); }],
      ['a deck page', async () => { await go('#work'); await d.getByRole('tab', { name: 'Decks', exact: true }).first().click(); await d.waitForTimeout(1200); await d.locator('.wk-pi > .wk-r, .wk-r').first().click(); await d.waitForTimeout(2400); }],
      ['a routine', async () => { await go('#agents'); await d.getByText('Pre-mortem', { exact: false }).first().click(); await d.waitForTimeout(2200); }],
      ['agents', () => go('#agents')], ['agents, another team', async () => { await go('#agents'); await d.locator('.agt-team').nth(2).click(); await d.waitForTimeout(1400); }],
      ['agents, the org chart', async () => { await go('#agents'); await d.locator('.agt-head .seg button').nth(1).click(); await d.waitForTimeout(1600); }]];
    for (const [label, step, after] of DESK) { if (process.env.LINT_ONLY && !label.includes(process.env.LINT_ONLY)) continue; /* LINT_ONLY=<words>: only the desktop places whose name has them (a proof on an old build) */
      const t0 = Date.now(); if (process.env.LINT_PROGRESS) process.stderr.write(`desk ${w} / ${label} …\n`); /* LINT_PROGRESS=1: name each place as it starts, so a stall says where it is */
      try { await step(); } catch (e) { console.log(`(skipped desk ${w} / ${label}: not reachable: ${String(e.message).split('\n')[0].slice(0, 120)})`); n++; continue; } // a finding, as on the phone
      const found = new Set([...await d.evaluate(DESK_CHECKS), ...await d.evaluate(HZ_CHECKS), ...await d.evaluate(DOT_CHECKS), ...await d.evaluate(WRAP_CHECKS), ...await d.evaluate(PAIR_CHECKS), ...await d.evaluate(LOOK), ...(after ? await after() : [])]);
      for (let k = 0; k < 3; k++) { const moved = await d.evaluate(() => { let m = false; for (const e of document.querySelectorAll('*')) if (e.scrollHeight > e.clientHeight + 40 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollTop + e.clientHeight < e.scrollHeight - 2) { e.scrollTop += e.clientHeight * 0.8; m = true; } return m; });
        if (!moved) break; await d.waitForTimeout(300); [...await d.evaluate(DESK_CHECKS), ...await d.evaluate(HZ_CHECKS), ...await d.evaluate(DOT_CHECKS), ...await d.evaluate(WRAP_CHECKS), ...await d.evaluate(PAIR_CHECKS), ...await d.evaluate(LOOK)].forEach((x) => found.add(x)); }
      if (found.size) { console.log(`\ndesk ${w} / ${label}`); [...found].forEach((x) => console.log(`  - ${x}`)); n += [...found].filter((x) => !x.startsWith('note: ')).length; notes += [...found].filter((x) => x.startsWith('note: ')).length; }
    }
    await dc.close();
  }
  // 34. Type never grows as the window narrows (Seth, Dec 18: "why does the type get bigger or stay the same size when everything else
  // gets smaller"; under 960 the narrow desktop still wore the phone's sizes, 117 texts on 9 pages a step or two bigger than on a
  // laptop while the pictures and columns shrank). Every text on each page at 1024 and at 959 against the same text at 1440: none
  // may be bigger there. A step down is fine (the Agents strip's captions at 1024).
  if (AREAS.includes('desk') && (!process.env.LINT_ONLY || process.env.LINT_ONLY === 'grow')) { // LINT_ONLY=grow: this check alone
    const SIZES = () => { const out = {}; const sc = document.querySelector('.scroll') || document.body;
      for (const e of sc.querySelectorAll('*')) { const t = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent.trim()).join(' ').trim(); if (t.length < 2 || !e.getBoundingClientRect().width) continue;
        const key = `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''} "${t.slice(0, 28)}"`; if (!(key in out)) out[key] = parseFloat(getComputedStyle(e).fontSize); }
      return out; };
    const at = async (w, hash) => { const c = await b.newContext({ viewport: { width: w, height: 900 } }), q = await c.newPage(); await q.goto(URL + hash); await q.waitForTimeout(2600); const m = await q.evaluate(SIZES); await c.close(); return m; };
    for (const pg of ['your-day', 'dashboard', 'company-health', 'work', 'dept-sales', 'dept-marketing', 'arr-movement', 'agents', 'settings']) {
      const wide = await at(1440, '#' + pg);
      for (const w of [1024, 959]) { const z = await at(w, '#' + pg), up = Object.keys(z).filter((k) => k in wide && z[k] > wide[k] + 0.4);
        if (up.length) { console.log(`\ndesk 1440 › ${w} / ${pg}`); up.slice(0, 6).forEach((k) => console.log(`  - text grows as the window narrows (${wide[k]}px at 1440, ${z[k]}px at ${w}): ${k}`)); if (up.length > 6) console.log(`  - and ${up.length - 6} more`); n += up.length; } }
    }
  }
  // 36. The narrow desktop (561-960) is the desktop on its rail, never the retired phone UI (Seth, Dec 18: "9 is old ui ... there is no
  // bottom nav right now": under 960 the desktop still drew the old phone's bottom dial and menu; and folding the sidebar at 1440
  // then narrowing squeezed the page into the rail's 64px). At 800 on each page: the sidebar is the 64px rail, the page fills the
  // rest, nothing runs past the window sideways, and nothing is pinned along the window's bottom edge (the old dial). Then fold at
  // 1440 and narrow to 800: the same.
  if (AREAS.includes('desk') && (!process.env.LINT_ONLY || process.env.LINT_ONLY === 'narrow')) { // LINT_ONLY=narrow: this check alone
    const SHAPE = () => { const side = document.querySelector('.side'), main = document.querySelector('.main'), bad = [];
      const sr = side && side.getBoundingClientRect(), mr = main && main.getBoundingClientRect();
      if (!sr || sr.width < 56 || sr.width > 72) bad.push(`the sidebar isn't the rail (${sr ? Math.round(sr.width) : 'none'}px wide)`);
      if (!mr || mr.left > 80 || mr.width < innerWidth - 120) bad.push(`the page doesn't fill beside the rail (${mr ? Math.round(mr.left) + '-' + Math.round(mr.right) : 'none'})`);
      if (document.documentElement.scrollWidth > innerWidth + 1) bad.push(`the window scrolls sideways (${document.documentElement.scrollWidth}px)`);
      for (const e of document.querySelectorAll('body *')) { const c = getComputedStyle(e); if (c.position !== 'fixed' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) continue; const r = e.getBoundingClientRect();
        if (r.width > innerWidth * 0.25 && r.height > 24 && r.height < 200 && r.bottom > innerHeight - 4 && r.top > innerHeight - 200) bad.push(`something pinned along the window's bottom: ${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} ${Math.round(r.width)}x${Math.round(r.height)}`); }
      return bad; };
    for (const pg of ['your-day', 'dashboard', 'company-health', 'work', 'dept-sales', 'agents', 'settings', 'arr-movement']) {
      const c = await b.newContext({ viewport: { width: 800, height: 900 } }), q = await c.newPage(); await q.goto(URL + '#' + pg); await q.waitForTimeout(2600);
      const bad = await q.evaluate(SHAPE); await c.close();
      if (bad.length) { console.log(`\ndesk 800 / ${pg}`); bad.slice(0, 4).forEach((m) => console.log(`  - the narrow desktop: ${m}`)); n += bad.length; } }
    { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), q = await c.newPage(); await q.goto(URL + '#dept-sales'); await q.waitForTimeout(2600);
      await q.click('[aria-label="Collapse sidebar"]').catch(() => {}); await q.waitForTimeout(800); await q.setViewportSize({ width: 800, height: 900 }); await q.waitForTimeout(1200);
      const bad = await q.evaluate(SHAPE); await c.close();
      if (bad.length) { console.log(`\ndesk 1440, folded › 800 / dept-sales`); bad.slice(0, 4).forEach((m) => console.log(`  - the narrow desktop: ${m}`)); n += bad.length; } }
    // 37. a skinny list keeps the name (Seth, Dec 18: "when we get this skinny remove the right side content on the cards"): a board's
    // list under 300 wide (1024, the narrow desktop) shows no right side (date, status, figure); the selected one's detail says it
    for (const w of [1024, 800]) { const c = await b.newContext({ viewport: { width: w, height: 900 } }), q = await c.newPage(); await q.goto(URL + '#dashboard'); await q.waitForTimeout(2600);
      const bad = await q.evaluate(() => [...document.querySelectorAll('.board .card.list')].filter((l) => { const r = l.getBoundingClientRect(); return r.width && r.width < 300; }).flatMap((l) => [...l.querySelectorAll('.row-r')].filter((x) => x.getClientRects().length).slice(0, 1).map((x) => `${Math.round(l.getBoundingClientRect().width)}px list: "${x.textContent.trim().slice(0, 20)}" on the right of "${(x.closest('.row').querySelector('.row-l b') || {}).textContent}"`)));
      await c.close(); if (bad.length) { console.log(`\ndesk ${w} / dashboard, its board`); bad.forEach((m) => console.log(`  - a skinny list keeps its right side: ${m}`)); n += bad.length; } }
  }
  // Dec 21's corrections, each a kind (NIGHTLY 1b; LINT_ONLY=dec21: these alone)
  if (AREAS.includes('desk') && (!process.env.LINT_ONLY || process.env.LINT_ONLY === 'dec21')) {
    const say = (where, bad) => { if (bad.length) { console.log(`\n${where}`); bad.forEach((m) => console.log(`  - ${m}`)); n += bad.length; } };
    const askToday = async (q) => { await q.goto(URL); await q.waitForTimeout(2600); await q.locator('.side .nav-row:has([data-label="Chat"])').first().click(); await q.waitForTimeout(1500);
      await q.evaluate(() => dispatchEvent(new CustomEvent('north:talk', { detail: { text: 'What do I need to do today?' } }))); await q.waitForTimeout(7000); };
    // 50. a page's move ends where what's under it ends (Seth, Dec 21: "have the button right aligned to the right end of the graph and
    // everyhting else"): a text button in a page's header lines up with the right edge of the content it heads, not the window's
    for (const w of [1024, 1440, 2560]) { const c = await b.newContext({ viewport: { width: w, height: 900 } }), q = await c.newPage(); await askToday(q);
      const opened = await q.evaluate(() => { const A = window.__northAgents, j = A && A.jobs().find((x) => /^Rank Sam/.test(x.t)), host = document.querySelector('[data-dochost]'); if (!j || !host) return false; j.st = 'done'; j.prog = 1;
        dispatchEvent(new CustomEvent('north:file', { detail: { job: { k: 'job-' + j.id, t: j.t, face: j.ag, id: j.id }, host, from: null } })); return true; });
      await q.waitForTimeout(2600);
      const bad = opened ? await q.evaluate(() => { const out = []; for (const fm of document.querySelectorAll('.fm.is-page')) {
        const mv = [...fm.querySelectorAll('.fm-h .fm-act button')].find((x) => x.getClientRects().length && x.textContent.trim().length > 3); if (!mv) continue;
        const blocks = [...fm.querySelectorAll('.fm-b .jw-rankc, .fm-b .jw-rank, .fm-b .sdw-work > *')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().width > 200); if (!blocks.length) continue;
        const end = Math.max(...blocks.map((x) => x.getBoundingClientRect().right)), d = Math.round(mv.getBoundingClientRect().right - end);
        if (Math.abs(d) > 2) out.push(`a page's move ends ${d}px ${d > 0 ? 'past' : 'short of'} the content it heads ("${mv.textContent.trim()}" on ${fm.getAttribute('aria-label')})`); } return out; }) : ['(50) the finished job never opened from the conversation'];
      await c.close(); say(`desk ${w} / a ranked list's page`, bad); }
    // 51. the toast is the system's, centred just over the ask bar it belongs to, its Undo a plain word (Seth, Dec 21: "this should be
    // centtered over the chat bar and remove the underline on undo"; "shouldnt we use the same toast as the system"): desktop and phone
    { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), q = await c.newPage(); await q.goto(URL + '#your-day'); await q.waitForTimeout(2600);
      await q.evaluate(() => dispatchEvent(new CustomEvent('north:toast', { detail: { t: 'Sam has the list. He starts with the top five.', undo: () => {} } }))); await q.waitForTimeout(700);
      const bad = await q.evaluate(() => { const t = [...document.querySelectorAll('.chat-toast')].find((x) => x.getClientRects().length); if (!t) return ['no toast showed (the system\'s, .chat-toast)'];
        // its bar is the one under it (the page's ask bar), not the docked composer in the top line
        const a0 = t.getBoundingClientRect(), bar = [...document.querySelectorAll('form.composer')].filter((x) => x.getClientRects().length && x.getBoundingClientRect().width > 200 && x.getBoundingClientRect().top > a0.top).sort((x, y) => x.getBoundingClientRect().top - y.getBoundingClientRect().top)[0];
        if (!bar) return []; const a = a0, k = bar.getBoundingClientRect(), out = [];
        const dx = Math.round((a.left + a.right) / 2 - (k.left + k.right) / 2); if (Math.abs(dx) > 2) out.push(`the toast sits ${dx}px off the ask bar's centre`);
        if (a.bottom > k.top - 2) out.push(`the toast overlaps the ask bar by ${Math.round(a.bottom - k.top + 2)}px`);
        const u = t.querySelector('button'); if (u && /underline/.test(getComputedStyle(u).textDecorationLine)) out.push('the toast\'s move is underlined'); return out; });
      await c.close(); say('desk 1440 / a toast on Your Day', bad); }
    { const c = await b.newContext({ ...require('playwright').devices['iPhone 13'] }), q = await c.newPage(); await q.goto(URL); await q.waitForTimeout(3200);
      await q.evaluate(() => dispatchEvent(new CustomEvent('north-m:toast', { detail: { t: 'Sam has the list. He starts with the top five.', act: { l: 'Undo', fn: () => {} } } }))); await q.waitForTimeout(700);
      const bad = await q.evaluate(() => { const t = [...document.querySelectorAll('.nmc-toasts > *')].find((x) => x.getClientRects().length); if (!t) return ['no toast showed on the phone'];
        const out = []; if (!t.classList.contains('chat-toast')) out.push(`the phone's toast is its own (${String(t.className).split(' ')[0]}), not the system's .chat-toast`);
        const bar = [...document.querySelectorAll('.nmc-bar')].find((x) => { const r = x.getBoundingClientRect(); const at = r.height && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return at && x.contains(at); });
        if (bar) { const a = t.getBoundingClientRect(), k = bar.getBoundingClientRect(), dx = Math.round((a.left + a.right) / 2 - (k.left + k.right) / 2);
          if (Math.abs(dx) > 2) out.push(`the phone's toast sits ${dx}px off its ask bar's centre`); if (a.bottom > k.top - 2) out.push(`the phone's toast isn't over its ask bar (its foot is ${Math.round(a.bottom - k.top)}px from the bar's top)`); }
        const u = t.querySelector('button'); if (u && /underline/.test(getComputedStyle(u).textDecorationLine)) out.push('the phone toast\'s move is underlined'); return out; });
      await c.close(); say('phone 393 / a toast', bad); }
    // 52. what you open is on top of what's there (Seth, Dec 21: "bug", the folded rail's account menu under the full chat; "the sidebar
    // when opening in chat on smaller window goes behind the chat"): at the narrow desktop, with Ask North open, the sidebar brought out
    // and the account menu are each the top thing where they're drawn
    { const c = await b.newContext({ viewport: { width: 900, height: 800 } }), q = await c.newPage(); await q.goto(URL + '#your-day'); await q.waitForTimeout(2600);
      await q.locator('.side .nav-row:has([data-label="Chat"])').first().click().catch(() => {}); await q.waitForTimeout(1600);
      const top = (sel) => q.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length); if (!e) return null; const r = e.getBoundingClientRect(), pts = [[0.5, 0.3], [0.5, 0.7], [0.8, 0.5]];
        return pts.every(([fx, fy]) => { const at = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy); return at && e.contains(at); }); }, sel);
      const bad = [];
      await q.locator('.acct-wrap > button').first().click().catch(() => {}); await q.waitForTimeout(700);
      const m = await top('.acct-m'); if (m === false) bad.push('the account menu opened from the rail sits under what\'s there (the full chat)'); await q.keyboard.press('Escape'); await q.waitForTimeout(500);
      await q.locator('[aria-label="Collapse sidebar"], [aria-label="Expand sidebar"]').first().click().catch(() => {}); await q.waitForTimeout(900);
      const sd = await top('aside.side'); if (sd === false) bad.push('the sidebar brought out over the narrow window sits under the full chat');
      await c.close(); say('desk 900 / Ask North, then the account menu and the sidebar', bad); }
    // 53. a message's bubble is as wide as its words (Seth, Dec 22: "why is the line width so pushed over"): snug.jsx sizes it. A long
    // message sent on the desktop and on the phone leaves no empty strip on its right
    for (const ph of [false, true]) { const c = await b.newContext(ph ? { ...require('playwright').devices['iPhone 13'] } : { viewport: { width: 1440, height: 900 } }), q = await c.newPage(); await q.goto(URL); await q.waitForTimeout(3200); let bad = [];
      const T = 'Can you send Sam the note about the three demos we moved to Thursday morning please?';
      try { if (ph) { await q.locator('.mh-front').first().click({ force: true }); await q.waitForTimeout(6000); await q.locator('.nmc-bar .ed').first().click(); }
        else { await q.getByText('Heather, Jordan, Dustin').first().click(); await q.waitForTimeout(1500); await q.locator('.chat-shell textarea:visible, .chat-shell [contenteditable=true]:visible').last().click(); }
        await q.keyboard.type(T); await q.keyboard.press('Enter'); await q.waitForTimeout(2600);
        bad = await q.evaluate((T) => { const all = [...document.querySelectorAll('.ch-bubble, .nmc-you > p')].filter((e) => e.offsetWidth); if (!all.some((e) => e.textContent.includes(T.slice(0, 30)))) return ['the message sent never showed'];
          return all.map((e) => { const g = document.createRange(); g.selectNodeContents(e); const rs = [...g.getClientRects()].filter((x) => x.width > 0), gap = Math.round(e.getBoundingClientRect().right - parseFloat(getComputedStyle(e).paddingRight) - Math.max(...rs.map((x) => x.right)));
            return gap > 8 ? `a message's bubble is ${gap}px wider than its words: "${e.textContent.trim().slice(0, 34)}"` : null; }).filter(Boolean); }, T);
      } catch (e) { bad = [`couldn't send a message: ${String(e.message).split('\n')[0].slice(0, 100)}`]; }
      if (process.env.LINT_SHOT) await q.screenshot({ path: `${process.env.LINT_SHOT}-${ph ? 'phone' : 'desk'}.png` });
      await c.close(); say(`${ph ? 'phone' : 'desk 1440'} / a long message sent`, bad); }
  }
  // 62. the phone's chat bar: the conversation's last line rests clear of the fade over the bar, and with the keyboard up the bar sits on it,
  // not a home line's room above it, with nothing showing under it (Seth, Dec 23: "our chat bar seems so far away ... sometimes the answer
  // is fading away"). The keyboard is played by visualViewport, the only thing the app hears of it
  if (AREAS.includes('chat') && !process.env.LINT_ONLY) { const c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true }), q = await c.newPage(), bad = [];
    await q.addInitScript(() => { const vv = visualViewport; let h = null; Object.defineProperty(vv, 'height', { get: () => h ?? innerHeight }); window.__kb = (v) => { h = v; vv.dispatchEvent(new Event('resize')); }; });
    await q.goto(URL + '#chat'); await q.waitForTimeout(2600); const ed = () => q.locator('.nmc [contenteditable]:visible').last();
    await ed().focus(); await q.keyboard.insertText('Why is Outbound behind?'); await q.keyboard.press('Enter'); await q.evaluate(() => document.activeElement.blur()); await q.waitForTimeout(7500);
    bad.push(...await q.evaluate(async () => { const l = document.querySelector('.nmc-list'), w = document.querySelector('.nmc-barwrap'); if (!l || !w) return ['no conversation to check']; l.scrollTop = 1e6; await new Promise((r) => setTimeout(r, 500));
      const last = l.firstElementChild.lastElementChild.getBoundingClientRect(), f = getComputedStyle(w, '::before'), fade = w.getBoundingClientRect().bottom - parseFloat(f.bottom) - parseFloat(f.height); return last.bottom > fade + 1 ? [`the last line stops ${Math.round(last.bottom - fade)}px inside the fade over the chat bar`] : []; }));
    await ed().focus(); await q.evaluate(() => __kb(517)); await q.waitForTimeout(1000);
    bad.push(...await q.evaluate(() => { const b0 = document.querySelector('.nmc-bar').getBoundingClientRect(), gap = Math.round(517 - b0.bottom); return gap > 12 || gap < 4 ? [`the chat bar sits ${gap}px over the keyboard (8)`] : []; }));
    if (bad.length) { console.log('\nchat / the phone\'s chat bar'); bad.forEach((m) => console.log(`  - ${m}`)); n += bad.length; } await c.close(); }
  // Dec 22's corrections, each a kind (NIGHTLY 1b; LINT_ONLY=dec22: these alone)
  if (AREAS.includes('desk') && (!process.env.LINT_ONLY || process.env.LINT_ONLY === 'dec22')) {
    const say = (where, bad) => { if (bad.length) { console.log(`\n${where}`); bad.forEach((m) => console.log(`  - ${m}`)); n += bad.length; } };
    const at = async (w, hash, h = 900) => { const c = await b.newContext({ viewport: { width: w, height: h } }), q = await c.newPage(); q.on('pageerror', (e) => errs.push(e.message)); await q.goto(URL + hash); await q.waitForTimeout(3000); return [c, q]; };
    // 55. nothing repaints on its own while the sidebar moves (Seth, Dec 22: "the closing of the sidebar and opening ... feels heavy"): an
    // endless animation of anything but transform and opacity redraws its box every frame, and must rest while html has side-anim
    { const c = await b.newContext({ viewport: { width: 1440, height: 900 } }), q = await c.newPage();
      for (const hash of ['#home', '#your-day', '#dashboard', '#work', '#agents', '#company-health', '#arr-movement', '#settings', '#dept-sales', '#dept-marketing', '#dept-onboarding', '#dept-customer-value', '#dept-revops', '#dept-product-eng']) {
        await q.goto('about:blank'); await q.goto(URL + hash); await q.waitForTimeout(2600);
        const bad = await q.evaluate(() => { document.documentElement.classList.add('side-anim'); const out = new Set();
          for (const a of document.getAnimations()) { const t = a.effect && a.effect.getTiming(), e = a.effect && a.effect.target; if (!t || t.iterations !== Infinity || !e || a.playState !== 'running') continue;
            const r = e.getBoundingClientRect(), pe = a.effect.pseudoElement || ''; if (r.width * r.height < 8000 || r.bottom < 0 || r.top > innerHeight || getComputedStyle(e).visibility === 'hidden') continue;
            const props = new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)).filter((k) => !/^(offset|computedOffset|easing|composite|transform|opacity|translate|scale|rotate)$/.test(k)));
            if (props.size) out.add(`repaints ${Math.round(r.width)} by ${Math.round(r.height)} every frame while the sidebar moves (${[...props].join(', ')}): ${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(' ').slice(0, 2).join('.')}${pe}`); }
          document.documentElement.classList.remove('side-anim'); return [...out].slice(0, 4); });
        say(`desk 1440 / ${hash}`, bad); }
      await c.close(); }
    // 56. the sidebar's own grammar: what pops out of it wears its rows (same colour, size, weight), a group's name takes the rows' hover, no
    // chevron anywhere in it, folded names sit a row apart, a conversation you're in is the one lit row, and opening an unread one reads it
    // (Seth, Dec 22: "shouldnt the more menu titles be the same color"; "right now it turns blue"; "no chevron"; "do you find this spacing
    // weird"; "should ask north be highlighted still"; "when i click on a chat that is unread it doesn't go away")
    for (const w of [1024, 2560]) { const [c, q] = await at(w, '#home'); const bad = [];
      const face = (sel) => q.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length); if (!e) return null; const s = getComputedStyle(e); return [s.color, s.fontSize, s.fontWeight].join(' '); }, sel);
      const rowF = await face('.side .nav-row:not(.is-active):not(.is-more):not(.is-ask) .nav-label'), grpF = await face('.side .rc-h span');
      await q.locator('.side .nav-row.is-more').first().click().catch(() => {}); await q.waitForTimeout(700);
      const flyF = await face('.efly.rail-fly li:not(.is-active)'), flyG = await face('.efly.rail-fly b');
      if (!flyF) bad.push('More never opened'); else { if (rowF && flyF !== rowF) bad.push(`More's rows aren't the sidebar's (${flyF}, the sidebar ${rowF})`); if (grpF && flyG && flyG !== grpF) bad.push(`More's group name isn't the sidebar's (${flyG}, the sidebar ${grpF})`); }
      // a row's end carries nothing you'd have to be told the meaning of (Seth, Dec 23: the teams' bare 75, 100, 80)
      (await q.evaluate(() => [...document.querySelectorAll('.efly.rail-fly li')].map((e) => [...e.querySelectorAll('em, span')].map((x) => x.textContent.trim()).find((t) => /^\d+$/.test(t)) && e.textContent.trim()).filter(Boolean))).forEach((t) => bad.push(`More's "${t}" ends in a bare number`));
      await q.keyboard.press('Escape'); await q.mouse.move(w / 2, 500); await q.waitForTimeout(500);
      const chev = await q.evaluate(() => [...document.querySelectorAll('.side .nav-row svg path, .side .rc-h svg path')].filter((p) => p.getClientRects().length).map((p) => p.getBBox()).filter((x) => { const r = Math.min(x.width, x.height) / Math.max(x.width, x.height); return Math.max(x.width, x.height) <= 7 && r > 0.4 && r < 0.62; }).length);
      if (chev) bad.push(`${chev} chevron${chev === 1 ? '' : 's'} in the sidebar`);
      const gb = q.locator('.side .rc-h button').first(); if (await gb.count()) { await gb.hover(); await q.waitForTimeout(500);
        if (!await q.evaluate(() => !!document.querySelector('.side .rc-h .hv-fill'))) bad.push("a group's name lights its own way, not the rows' (hover.js)");
        const un = await q.evaluate(() => { const r = [...document.querySelectorAll('.side .rc-r.is-ask')].filter((x) => x.getClientRects().length); if (!r.length) return -1; r[0].setAttribute('data-l56', '1'); r[0].click(); return r.length; });
        if (un > 0) { await q.waitForTimeout(1600); const st = await q.evaluate(() => { const r = document.querySelector('[data-l56]'); const lit = [...document.querySelectorAll('.side .nav-row, .side .rc-r')].filter((x) => x.getClientRects().length && !x.matches(':hover')).filter((x) => { const s = getComputedStyle(x).backgroundColor.match(/[\d.]+/g) || []; return !!x.querySelector('.nav-active') || (s.length === 3) || (s.length === 4 && +s[3] > 0.03) || getComputedStyle(x, '::before').opacity > 0.5 && getComputedStyle(x, '::before').content !== 'none' && /rgb/.test(getComputedStyle(x, '::before').backgroundColor) && !/, 0\)/.test(getComputedStyle(x, '::before').backgroundColor); }).map((x) => x.textContent.trim().slice(0, 20)); return { still: r ? !!r.querySelector('.sl-c') : null, lit }; });
          if (st.still) bad.push('an unread conversation keeps its count once you open it'); if (st.lit.length > 1) bad.push(`${st.lit.length} rows lit at once in a conversation: ${st.lit.join(' · ')}`); }
        for (let k = 0; k < 3; k++) { const o = q.locator('.side .rc-h button[aria-expanded="true"]').first(); if (!await o.count()) break; await o.click(); await q.waitForTimeout(450); }
        const g = await q.evaluate(() => { const h = [...document.querySelectorAll('.side .rc-h')].filter((x) => x.getClientRects().length).map((x) => x.getBoundingClientRect()); return h.length > 1 ? Math.round(h[1].top - h[0].bottom) : 0; });
        if (g > 8) bad.push(`two folded groups' names sit ${g}px apart (a row's gap)`); }
      await c.close(); say(`desk ${w} / the sidebar`, bad); }
    // 56b. North's mark is filled: lit or not, nothing strokes an outline round it, and Chat's word keeps its navy (Seth, Dec 23: "when selected
    // there is a weird salmon outline around the ask north icon")
    { const [c, q] = await at(1440, '#dashboard'), bad = [], look = () => q.evaluate(() => { const e = document.querySelector('.side .nav-row.is-ask'), p = e.querySelector('.nav-ico path'); return [getComputedStyle(p).stroke, getComputedStyle(e.querySelector('.nav-label')).color]; });
      const rest = await look(); await q.locator('.side .nav-row.is-ask').first().click(); await q.mouse.move(800, 450); await q.waitForTimeout(1600); const lit = await look();
      if (lit[0] !== 'none') bad.push(`Chat's mark is outlined (${lit[0]}) when Chat is lit`); if (lit[1] !== rest[1]) bad.push(`Chat's word turns ${lit[1]} when lit (${rest[1]} at rest)`);
      // and every lit row is that one thing (Seth, Dec 23: "shouldnt all selected states look like chat"): a page's, a conversation's
      const face = (sel) => q.evaluate((sel) => { const r = document.querySelector(sel); if (!r) return null; const b = r.querySelector('.nav-active') || r, l = r.querySelector('.nav-label, .sl-n'); return [getComputedStyle(b).backgroundColor, getComputedStyle(l).color, getComputedStyle(l).fontWeight].join(' '); }, sel);
      const chatF = await face('.side .nav-row.is-ask.is-active'); await q.locator('.side .rc-r').last().click(); await q.mouse.move(800, 450); await q.waitForTimeout(1400); const convF = await face('.side .sl-r.is-on');
      await q.locator('.side .nav-row', { hasText: 'Your Day' }).first().click(); await q.mouse.move(800, 450); await q.waitForTimeout(1400); const pageF = await face('.side .nav-row.is-active');
      if (convF !== chatF) bad.push(`a lit conversation (${convF}) isn't lit like Chat (${chatF})`); if (pageF !== chatF) bad.push(`a lit page (${pageF}) isn't lit like Chat (${chatF})`);
      await c.close(); say('desk 1440 / Chat, lit', bad); }
    // 57. what you call up from anywhere appears where you're looking: Search in the middle of the page (Seth, Dec 22: "i had to search for it lol")
    for (const w of [900, 1440, 2560]) { const [c, q] = await at(w, '#dashboard'); await q.evaluate(() => dispatchEvent(new CustomEvent('north:find'))); await q.waitForTimeout(700);
      const bad = await q.evaluate(() => { const f = document.querySelector('.fc'); if (!f) return ['Search (More, or \u2318F) opened nothing']; const r = f.getBoundingClientRect(), d = Math.round((r.left + r.right) / 2 - innerWidth / 2), out = []; if (Math.abs(d) > 2) out.push(`Search opens ${d}px off the middle of the page`); if (r.top < innerHeight * 0.08 || r.top > innerHeight * 0.4) out.push(`Search opens ${Math.round(r.top)}px down a ${innerHeight}px page`); if (!f.contains(document.activeElement)) out.push('Search opens without your cursor in it'); return out; });
      await c.close(); say(`desk ${w} / Search`, bad); }
    // 58. Your Day is one block: the hand-off card, the rows and a row's hover all sit in the ask bar's box, close under it; pointing at the
    // card, the card answers and doesn't go dark (Seth, Dec 22: "the hover state below extends further than the chat bar"; "move this up all three
    // lines closer"; "the button turns but the gradient doesnt change"; "can we not go darker")
    for (const w of [1024, 1440, 1920, 2560]) { const [c, q] = await at(w, '#your-day');
      const m = await q.evaluate(() => { const v = (s) => [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length).map((x) => x.getBoundingClientRect()), bar = v('.is-day form.composer')[0], rows = [...v('.is-day .ho-card'), ...v('.is-day .nd-in')]; if (!bar || !rows.length) return null;
        const out = []; rows.forEach((r, i) => { const l = Math.round(r.left - bar.left), e = Math.round(r.right - bar.right); if (Math.abs(l) > 1 || Math.abs(e) > 1) out.push(`${i ? 'a row' : 'the first thing'} under the ask bar sits ${l}px and ${e}px off its edges`); });
        const gap = Math.round(Math.min(...rows.map((r) => r.top)) - bar.bottom); if (gap > 28) out.push(`what needs you sits ${gap}px under the ask bar`); return [...new Set(out)]; });
      const bad = m || ['Your Day drew no ask bar or nothing under it']; const hc = q.locator('.is-day .ho-card').first();
      if (await hc.count()) { await q.mouse.move(5, 5); const shot = async () => { const bf = (await hc.screenshot()).toString('base64'); return q.evaluate(async (d) => { const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode(); const k = document.createElement('canvas'); k.width = i.width; k.height = i.height; const x = k.getContext('2d'); x.drawImage(i, 0, 0); const p = x.getImageData(Math.round(i.width * 0.35), 4, Math.round(i.width * 0.45), i.height - 8).data; let s = 0; for (let j = 0; j < p.length; j += 4) s += 0.21 * p[j] + 0.72 * p[j + 1] + 0.07 * p[j + 2]; return s / (p.length / 4); }, bf); };
        const l0 = await shot(); await hc.hover(); await q.waitForTimeout(1500); const l1 = await shot(); if (l0 - l1 > 24) bad.push(`the hand-off card goes ${Math.round(l0 - l1)} of 255 darker as you point at it`);
        if (!await q.evaluate(() => { const e = document.querySelector('.is-day .ho-card'); return e.getAnimations({ subtree: true }).some((a) => a.playState === 'running' && a.effect.pseudoElement && a.effect.target.closest('.ho-lt') && +getComputedStyle(a.effect.target).opacity > 0.5) || !!e.querySelector('.hv-fill'); })) bad.push('pointing at the hand-off card changes only its button'); }
      await c.close(); say(`desk ${w} / your day, one block`, bad); }
    // 59. a chart's tip says one fact in one line, never a label at one end and a phrase in bold at the other; a ranked list's bars read in
    // the order of what they show (Seth, Dec 22: "too many font styles why is last touched 16 days ago two different and spread out like
    // that"; "why are these the top 5? its not in order of money so its confusing"). Every page's charts, and the ranked list's own
    { const c = await b.newContext({ viewport: { width: 1440, height: 1000 } }), q = await c.newPage();
      const tips = async (scope) => { const bad = new Set(), pts = await q.evaluate((sc) => [...document.querySelectorAll(sc + ' svg, ' + sc + ' [class*="plot"], ' + sc + ' .oc-bars')].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 160 && r.height > 60 && r.top > 40 && r.bottom < innerHeight + 20).slice(0, 10).flatMap((r) => [0.12, 0.55].map((f) => [r.left + r.width * f, r.top + r.height * 0.75])), scope);
        for (const [x, y] of pts) { await q.mouse.move(x, y, { steps: 3 }); await q.waitForTimeout(420); (await q.evaluate(() => { const out = []; for (const t of document.querySelectorAll('.tip, [class*="tip-in"]')) { if (!t.getClientRects().length || +getComputedStyle(t).opacity < 0.5) continue;
          for (const r of t.querySelectorAll('.tip-r')) { const v = r.querySelector('b'); if (v && r.children.length > 1 && /^\d+ (day|week|month|hour)s? ago|^(yesterday|today|last )/i.test(v.textContent.trim())) out.push(`a chart's tip splits one fact into a label and a bold value ("${r.textContent.trim().slice(0, 44)}")`); } } return out; })).forEach((m) => bad.add(m)); } return [...bad]; };
      for (const hash of ['#dashboard', '#company-health', '#arr-movement', '#dept-sales', '#dept-marketing', '#dept-onboarding', '#dept-customer-value', '#dept-revops', '#dept-product-eng']) { await q.goto('about:blank'); await q.goto(URL + hash); await q.waitForTimeout(2800); say(`desk 1440 / ${hash}, its tips`, await tips('.main')); }
      await q.goto('about:blank'); await q.goto(URL); await q.waitForTimeout(2600); await q.locator('.side .nav-row .nav-label[data-label]').first().click(); await q.waitForTimeout(1500);
      await q.evaluate(() => dispatchEvent(new CustomEvent('north:talk', { detail: { text: 'What do I need to do today?' } }))); await q.waitForTimeout(7000);
      await q.evaluate(() => { const A = window.__northAgents, j = A && A.jobs().find((x) => /^Rank Sam/.test(x.t)), host = document.querySelector('[data-dochost]'); if (!j || !host) return; j.st = 'done'; j.prog = 1; dispatchEvent(new CustomEvent('north:file', { detail: { job: { k: 'job-' + j.id, t: j.t, face: j.ag, id: j.id }, host, from: null } })); }); await q.waitForTimeout(3400);
      const bad = await tips('.fm.is-page'); const hs = await q.evaluate(() => { const g = document.querySelector('.jw-rankc'); if (!g) return null; return [...g.querySelectorAll('rect, path, [class*="bar"]')].map((x) => x.getBoundingClientRect()).filter((r) => r.width > 8 && r.width < 120 && r.height > 6).sort((a, z) => a.left - z.left).filter((r, i, L) => !i || r.left - L[i - 1].left > 6).map((r) => Math.round(r.height)); });
      if (!hs || hs.length < 4) bad.push('the ranked list drew no bars'); else { const ups = hs.filter((h, i) => i && h > hs[i - 1] + 2).length; if (ups > 1) bad.push(`a ranked list's bars go up ${ups} times: they aren't in the order of what they show (${hs.join(', ')})`); }
      say("desk 1440 / a ranked list's chart", bad);
      await c.close(); }
    // 60. a question asked anywhere starts a new conversation and is answered there: never an older conversation's, never one with people in
    // it, never swallowed by the page with nothing to show (found overnight, Dec 23: "Simulate a path to $40M" in a new chat landed in "Outbound
    // behind pace", "What changed for Coastline this week?" in the group chat with Heather, and on Your Day it vanished: "this week" was
    // read as the calendar's. Seth, Dec 22: "chat is a new chat"). And the calendar still answers what is only about the calendar
    { const QS = ['Simulate a path to $40M', 'What changed for Coastline this week?', 'How did marketing do today?'], WAYS = [['Chat', '#dashboard'], ['K', '#dashboard'], ['the ask bar', '#your-day']], bad = [];
      const list = (q) => q.evaluate(() => [...document.querySelectorAll('.rc-r')].map((e) => e.textContent.trim()));
      for (const [way, at0] of WAYS) for (const t of QS) { const [c, q] = await at(1440, at0), was = await list(q);
        if (way === 'Chat') { await q.locator('.side .nav-row.is-ask').first().click(); await q.waitForTimeout(1000); await q.locator('.chat-shell textarea:visible, .chat-shell [contenteditable=true]:visible').last().click(); }
        else if (way === 'K') { await q.mouse.move(700, 450); await q.keyboard.press('k'); await q.waitForTimeout(700); }
        else await q.locator('.is-day form.composer textarea:visible, .is-day form.composer [contenteditable=true]:visible').first().click();
        await q.keyboard.type(t); await q.keyboard.press('Enter'); await q.waitForTimeout(3200);
        const now = await list(q), lit = await q.evaluate(() => { const e = document.querySelector('.rc-r.is-on'); return e ? e.textContent.trim() : ''; });
        if (now.length !== was.length + 1) bad.push(`"${t}" asked from ${way} ${lit ? `went into "${lit}"` : 'did nothing you can see'}, not a new conversation`);
        else if (new Set(now).size !== now.length) bad.push(`"${t}" asked from ${way} left two conversations with one name`);
        await c.close(); }
      { const [c, q] = await at(1440, '#your-day'), was = (await list(q)).length; await q.locator('.is-day form.composer textarea:visible, .is-day form.composer [contenteditable=true]:visible').first().click(); await q.keyboard.type('Show me next week'); await q.keyboard.press('Enter'); await q.waitForTimeout(1600);
        if ((await list(q)).length !== was) bad.push('"Show me next week" on Your Day started a conversation instead of moving the calendar'); await c.close(); }
      say('desk 1440 / a question starts a new conversation', bad); }
    // 61. a note about an answer's icons never covers the answer (found overnight, Dec 23: "Watch Path to $40M" sat on the last row's $160K)
    { const [c, q] = await at(1440, '#home'); await q.evaluate(() => dispatchEvent(new CustomEvent('north:talk', { detail: { text: 'Simulate a path to $40M' } }))); await q.waitForTimeout(6500);
      const bad = await q.evaluate(() => { const t = [...document.querySelectorAll('.ob-tip')].find((e) => e.getClientRects().length); if (!t) return ['the first answer drew no note to check']; const r = t.getBoundingClientRect(), out = new Set(), w = document.createTreeWalker(document.querySelector('.chat-shell'), NodeFilter.SHOW_TEXT);
        while (w.nextNode()) { const x = w.currentNode; if (!x.textContent.trim() || t.contains(x)) continue; const g = document.createRange(); g.selectNodeContents(x); for (const b of g.getClientRects()) if (b.width && b.left < r.right - 3 && b.right > r.left + 3 && b.top < r.bottom - 3 && b.bottom > r.top + 3) out.add(`the note "${t.textContent.trim().slice(0, 24)}" covers "${x.textContent.trim().slice(0, 30)}"`); } return [...out]; });
      await c.close(); say("desk 1440 / an answer's note", bad); }
  }
  // Dec 23's corrections that have to be used to be seen: the calls you can try, a finger on a chart, writing in every field, pointing at every
  // row, opening conversations, every answer North draws (lint-dec23.js; LINT_ONLY=dec23: these alone; LINT_PART: one of them)
  for (const ph of [true, false]) if (AREAS.includes(ph ? 'chat' : 'desk') && (!process.env.LINT_ONLY || process.env.LINT_ONLY === 'dec23'))
    await TRY(b, URL, ph, (where, bad) => { if (bad.length) { console.log(`\n${where}`); bad.forEach((m) => console.log(`  - ${m}`)); n += bad.length; } });
  errs.forEach((m) => { console.log(`page error: ${m}`); n++; }); n += staticFinds.length;
  console.log(`\n${n ? `${n} finding(s)` : 'Clean'}${notes ? ` · ${notes} note(s) for Seth` : ''} · ${AREAS.join(', ')} · ${Math.round((Date.now() - t0) / 1000)}s`);
  await b.close(); process.exit(n ? 1 : 0);
})();
