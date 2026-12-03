#!/usr/bin/env node
// shoot.js: screenshots every phone screen and state of North, as Beyonce, on an iPhone 15, for the independent review.
// Usage: node tools/review/shoot.js <out-dir> [area,area]   (areas: chat, day, dash, work; omit for every screen)
// Scoped by default in practice: shoot only the areas a change touched, and review only those. The full set is for milestones.
// Writes <out-dir>/NN-name.png for each state plus <out-dir>/manifest.md (what each shot is and how it was reached).
// Every state starts from a fresh load, so one broken step never hides the rest. A state that fails is listed as FAILED
// in the manifest: a screen the review can't reach is itself a finding.
const path = require('path'), fs = require('fs');
const { chromium, devices } = require('playwright');
const out = path.resolve(process.argv[2] || 'review-shots'), AREAS = process.argv[3] ? process.argv[3].split(',') : null; let area = 'chat';
const URL = 'file://' + path.resolve(__dirname, '../../index.html');
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/\.(png|md)$/.test(f)) fs.unlinkSync(path.join(out, f));

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ ...devices['iPhone 15'], deviceScaleFactor: 1 }); // 1x: about 450 image tokens a shot for the reviewer, not 1.5k
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const cdp = await ctx.newCDPSession(p);
  const W = (ms) => p.waitForTimeout(ms);
  const load = async () => { await p.goto(URL); await W(2600); };
  const page = async (t) => { await load(); await p.click('.nmc-menu'); await W(800); await p.locator('.mm-top button', { hasText: t }).click(); await W(1600);
    // Work remembers its tab and view: every Work state starts from Suggested, in the list
    if (t === 'Work') { await p.locator('.mwk-tabs button', { hasText: 'Suggested' }).click().catch(() => {}); await p.locator('button[aria-label="List"]').first().click().catch(() => {}); await W(700); } };
  const tap = async (sel, i = 0) => { const l = p.locator(sel).nth(i); await l.scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {}); await l.click({ force: true, timeout: 6000 }); };
  const scroll = (sel, y) => p.evaluate(({ sel, y }) => { const e = [...document.querySelectorAll(sel)].filter((x) => x.getClientRects().length && x.scrollHeight > x.clientHeight).pop(); if (!e) return; e.scrollTo(0, y === 'end' ? e.scrollHeight : y); }, { sel, y });
  const man = []; let n = 0;
  const shot = async (name, what) => { n++; const f = `${String(n).padStart(2, '0')}-${name}.png`; await W(500); await p.screenshot({ path: path.join(out, f) }); man.push(`- **${f}**: ${what}`); };
  const S = async (name, what, steps) => { if (AREAS && !AREAS.includes(area)) return; try { await steps(); await shot(name, what); } catch (e) { n++; man.push(`- **${String(n).padStart(2, '0')}-${name}**: FAILED to reach (${what}): ${e.message.split('\n')[0].slice(0, 120)}`); } };

  // ---- the chat
  area = 'chat';
  await S('chat-home', 'Chat home, first thing you see', load);
  await S('chat-answer', 'Tapped the suggested question; North answers', async () => { await load(); await tap('.mh-front'); await W(7000); });
  await S('chat-answer-end', 'Same answer scrolled to the end', async () => { await scroll('.nmc-list', 'end'); });
  await S('chat-moving-open', 'Opened "jobs moving" in the answer', async () => { await load(); await tap('.mh-front'); await W(7000); await tap('.nmc-mov-h'); await W(700); });
  await S('menu', 'The hamburger menu', async () => { await load(); await p.click('.nmc-menu'); await W(900); });
  await S('menu-more', 'Menu > More', async () => { await p.locator('.mm-top button', { hasText: 'More' }).click(); await W(900); });
  await S('chat-people', 'Menu > a chat with people (Q1 webinar deck)', async () => { await load(); await p.click('.nmc-menu'); await W(800); await p.locator('.mm-l button', { hasText: 'Q1 webinar deck' }).first().click(); await W(6000); });
  await S('chat-card', 'Menu > a chat that answers with a chart card (NRR dip in SMB)', async () => { await load(); await p.click('.nmc-menu'); await W(800); await p.locator('.mm-l button', { hasText: 'NRR dip in SMB' }).first().click(); await W(8000); });
  await S('chat-card-end', 'Same chat scrolled to the end', async () => { await scroll('.nmc-list', 'end'); });

  // ---- Your Day
  area = 'day';
  await S('day', 'Your Day, top', () => page('Your Day'));
  await S('day-scrolled', 'Your Day scrolled to the calendar', async () => { await scroll('.mhm-s', 500); });
  await S('day-end', 'Your Day scrolled to the end', async () => { await scroll('.mhm-s', 'end'); });
  await S('call-page', 'Tapped the call card: the call opened', async () => { await page('Your Day'); await tap('.nmc-dcard-s'); await W(1500); });
  await S('call-snoozed', 'Tapped Not now on the call page', async () => { await tap('.ndp-b.is-snooze'); await W(900); });
  await S('day-after-snooze', 'Back on Your Day after snoozing', async () => { await tap('.ndp-back'); await W(1200); });
  await S('jobs-sheet', 'Tapped "jobs moving": the jobs sheet', async () => { await page('Your Day'); await tap('.mday-moving'); await W(1200); });
  await S('job-open', 'Tapped a job in the sheet', async () => { await tap('.mjob-r', 1); await W(800); });
  await S('job-tell', 'Tapped "Tell … what to change"', async () => { await tap('.mjob-tell'); await W(1100); });
  await S('meeting', 'Tapped a meeting in the calendar: the meeting page', async () => { await page('Your Day'); await tap('.mday-ev'); await W(1500); });
  await S('meeting-scrolled', 'Meeting page scrolled', async () => { await scroll('.mmt-s', 600); });
  await S('meeting-end', 'Meeting page at the end', async () => { await scroll('.mmt-s', 'end'); });
  await S('meeting-who', 'Tapped the faces in the meeting header', async () => { await scroll('.mmt-s', 0); await tap('.mmt-who'); await W(1000); });
  await S('meeting-datemenu', 'Tapped the date under the meeting title', async () => { await page('Your Day'); await tap('.mday-ev'); await W(1500); await tap('.mmt-dm-b'); await W(700); });
  await S('task-page', 'From a meeting, tapped a task card', async () => { await page('Your Day'); await tap('.mday-ev'); await W(1500); await tap('.mg-tc-s.is-tap'); await W(1400); });
  await S('task-page-end', 'Task page at the end', async () => { await scroll('.mmt-s', 'end'); });
  await S('transcript', 'From a meeting, tapped "Read the transcript"', async () => { await page('Your Day'); await tap('.mday-ev'); await W(1500); await tap('.mmt-readtx'); await W(1500); });
  await S('transcript-scrolled', 'Transcript scrolled', async () => { await scroll('.mmt-s', 900); });

  // ---- Dashboard
  area = 'dash';
  await S('dash', 'Dashboard, top', () => page('Dashboard'));
  for (const [y, k] of [[700, 2], [1400, 3], ['end', 'end']]) await S(`dash-${k}`, `Dashboard scrolled (${y})`, async () => { await scroll('.mhm-s', y); });
  await S('tile-detail', 'Tapped a number tile: its detail', async () => { await page('Dashboard'); await tap('.mhm-key'); await W(1400); });
  await S('tile-detail-scrolled', 'Tile detail scrolled', async () => { await scroll('.nmc-full-s', 500); });
  await S('goal-detail', 'Tapped a goal', async () => { await page('Dashboard'); await tap('.mhm-goal'); await W(1600); });
  await S('goal-detail-end', 'Goal detail at the end', async () => { await scroll('.nmc-full-s', 'end'); });
  await S('board-tile', 'Tapped a board tile', async () => { await page('Dashboard'); await tap('.mhm-btile'); await W(1400); });
  await S('full-chart', 'Tapped a chart\'s full-screen button', async () => { await page('Dashboard'); await tap('button[aria-label="Open full screen"]'); await W(1400); });

  // ---- Work
  area = 'work';
  await S('work', 'Work, list view', () => page('Work'));
  await S('work-end', 'Work list scrolled to the end', async () => { await scroll('.mhm-s', 'end'); });
  await S('work-grid', 'Work, grid view (each card\'s move is its foot)', async () => { await page('Work'); await tap('button[aria-label="Grid"]'); await W(900); });
  await S('work-grid-scrolled', 'Work grid scrolled', async () => { await scroll('.mhm-s', 700); });
  await S('work-shared', 'Work, "Shared with you" tab', async () => { await page('Work'); await p.locator('.mwk-tabs button', { hasText: 'Shared with you' }).click(); await W(900); });
  await S('work-tasks', 'Work, "Tasks" tab', async () => { await p.locator('.mwk-tabs button', { hasText: 'Tasks' }).click(); await W(900); });
  await S('work-row-open', 'Tapped an agent\'s job row: its steps', async () => { await page('Work'); await tap('.mwk-r.mwk-p .mwk-rr', 1); await W(1300); });
  await S('need', 'Tapped what needs you (Lisa needs your OK): its need page', async () => { await page('Work'); await tap('.mwk-rmove'); await W(1400); });
  await S('need-end', 'Need page scrolled to the moves', async () => { await scroll('.mmt-s', 'end'); });
  await S('need-playing', 'On the need page, tapped the frame: the quote plays in place (4s in)', async () => { await page('Work'); await tap('.mwk-rmove'); await W(1400); await tap('.mneed-media'); await W(4000); });
  await S('need-after-ok', 'Tapped "OK the quote": back on Work', async () => { await tap('.mneed-go .is-rec'); await W(500); });
  await S('need-snoozed', 'Opened the need again and tapped Not now', async () => { await page('Work'); await tap('.mwk-rmove'); await W(1400); await scroll('.mmt-s', 'end'); await tap('.mneed-go .is-snooze'); await W(600); });
  await S('work-file', 'Tapped a done file: the file viewer', async () => { await page('Work'); await scroll('.mhm-s', 600); await W(400); await p.getByText('Q4 pipeline', { exact: true }).first().click({ force: true }); await W(1800); });
  await S('work-doc', 'Opened a doc (Monday sync doc)', async () => { await page('Work'); await scroll('.mhm-s', 700); await W(400); await p.getByText('Monday sync doc', { exact: true }).first().click({ force: true }); await W(1800); });
  await S('work-make', 'Tapped + (make something)', async () => { await page('Work'); await tap('.mwk-ib[aria-label="Make something"]'); await W(700); });
  await S('work-search', 'Tapped search', async () => { await page('Work'); await tap('.mwk-ib[aria-label="Search work"]'); await W(900); });

  man.push('', `Page errors: ${errs.length ? errs.join(' | ') : 'none'}`);
  fs.writeFileSync(path.join(out, 'manifest.md'), `# North phone: every screen (iPhone 15, as Beyonce)\n\n${man.join('\n')}\n`);
  console.log(`${n} states in ${out}`); console.log(man.filter((l) => /FAILED/.test(l)).join('\n') || 'all reached');
  await b.close();
})();
