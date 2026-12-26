# Overnight: check, fix at the source, report

Runs every night at 1:43 AM Pacific in Seth's North chat, the same conversation the day's work happens in (Seth, Dec 15: "Run
the North overnight here from now on"; Dec 14: "a nightly thing of checking and fixing so I can look in the morning"). Each run
schedules the next one into that chat with send_later. The old fresh-session scheduled task "North overnight" is turned off. Seth reads the report in the morning. It fixes what's broken or has drifted from the current idea, and lists
the rest. It never changes an idea or makes a taste call, never pushes to main, and never publishes to the live links (the
prototype, "North, taken apart").

## 1. Start
- Pull main, then make the branch `overnight/YYYY-MM-DD` from it, and merge into it every earlier overnight branch not yet on
  main (they hold tested fixes waiting for "ship overnight"). Where built files conflict, take main's; step 2 rebuilds them.
- What changed in the chat that day is already handled there: never redo or rework that fix. But do learn from it (step 1b):
  every correction Seth made that day is a kind of mistake to close everywhere. Add anything else you find about it to BACKLOG.md.
- Read CLAUDE.md, DESIGN-RULES.md, tools/review/REVIEW.md and tools/review/BACKLOG.md.
- Read what changed in the last day: `git log --since="26 hours ago" --stat origin/main`, and any REVIEW.md lines added in it.
  Those are where an idea changed and an older copy may still carry the old one.
- The day checks by the size of the change (CLAUDE.md "How much to check", Seth, Dec 20): a small or wide change skipped the
  refresh, every width and the timing checks on purpose. This run is where the day's changes get them: the refresh (step 2), every
  width (step 3) and, for anything that opens or moves, the timing checks. What it finds on the day's changes goes first in the
  report, so the trade stays safe.

## 1b. Learn from the day (Seth, Dec 16: "make it mobile view and we're good to go. i just check it ... but the trust is there")
The goal is that what Seth asks for comes back needing nothing pointed out. Each correction he made means a kind of mistake got
past us; tonight closes the kind, not the one instance he saw. tools/review/LESSONS.md is the log.
- Collect every correction since the last run: his messages and screenshots in this chat, and the lines dated that day in
  DESIGN-RULES.md, REVIEW.md and LESSONS.md. For each, write its LESSONS.md line: what he said, its kind (the list at the top of
  LESSONS.md), and why we missed it (no check; a check that never opened that state; a check that filtered it out; one page
  checked, not its siblings; one width).
- Give each kind a check that would have caught it: a lint.js check, focus.js, heavy.js, or a new script. Prove it on the build
  from before the fix (`LINT_FILE=<old index.html> node tools/review/lint.js <area>` must flag it; the current build must pass).
  What only judgment can see becomes a REVIEW.md question. A kind with no check by morning is listed under "Needs Seth" with why.
- Sweep: run each new check on every page, not only where Seth looked: the phone at 393 and 360, desktop at every width from
  1024 to 2560. Fix every other instance at its source (step 4's rules). Record the count in the line's "Sweep".
- A kind that came back after it had a check: the check was wrong. Fix the check first, and say so in LESSONS.md.
- The morning report opens with it: "Yesterday you corrected N things. They're now caught by N checks, which fixed M other places."

## 1c. The phone, as if Seth had just said "make it mobile view"
Every night the whole phone is walked as if he'd just asked for it, so that the day he does, it is ready.
- Tap everything once: `TAPS_SHOTS=<folder> node tools/review/taps.js phone` (about 20 minutes) and `desk` (about 16), then look at its pictures yourself, a dozen to a
  sheet. It finds dead taps, covered controls and page errors; your eyes find the rest (Dec 26: "Ask North why" posting to four people).
- Parity: for every desktop page and everything it opens (each tile, tab, lens, row, menu, filter, date range), the phone can do the
  same thing, built for the phone (DESIGN-RULES "Phone"). Something desktop can do and the phone can't is a finding, fixed if
  it's plumbing, "Needs Seth" if it's a design call.
- Every state, not only the first screen: each page scrolled through (what passes under the bar and the Back), each layer opened,
  each tab and lens, each chart with today on the month's first and last days, long content (heavy.js), and empty.
- The same part looks the same on every page: build `tools/review/same.js` the first night (prove it, commit it). It measures each
  shared part across every phone page (a key's centring, a one-line row's height, a section's gap, a heading's gap to its rows,
  Back's position, a page title's size, a list's total) and flags any page that differs from the rest.
- Meaning, on every number page (phone and desktop): what the number is, compared to what, over what period, and whether the chart
  draws it and the list adds up to it (DESIGN-RULES "Every number carries its context"). A number with no comparison, a forecast
  the chart doesn't draw, a list that doesn't land on the number, a chart of zeros, a target named with the wrong period: each is
  a finding. Fixing the words or data is plumbing; a new way to show something is "Needs Seth", with the proposal.
- A contact sheet of every phone page (393, the top and scrolled) goes in the morning report, so Seth can look at the whole phone in
  a minute and see that it holds.

## 2. Rebuild everything from the product
- `tools/ds/refresh.sh --films`. It re-records every card, chat preview, film and rule picture from the live product, so the
  system page shows the current idea, not one from weeks ago (day refreshes leave the films alone: only this run re-captures
  them). Films and clips that look the same as the published ones keep the published files (`tools/ds/keep-same-films.py`, run by
  the refresh), so a ship uploads only what really changed. Commit what it rewrites.

## 3. Check all of it
Scripts first (fast, no judgment), then the judgment checks on what changed in the last day and on North's signature moments
(DESIGN-RULES.md "Signature moments").
- `node tools/review/lint.js` (every area) then `node tools/review/lint.js desk --all` (the desktop at every width from 1024 to 2560:
  Seth, Dec 17, "truncating more or shortening especially on responsiveness"; long content cut to its lines, never wrapping past
  them, at each) and `node tools/review/tokens.js` (no token colour typed as a hex; the CSS and JS
  tokens agree; the count of colours outside the system, which must not go up).
- `node tools/review/source.js`: the source itself (2 seconds): one kind of apostrophe, patterns that take both, no file nothing uses.
  `node tools/review/unused-css.js`: styles nothing can wear, 0 expected; `--write` takes them out (then compare every other rule, as Dec 25 did).
- `node tools/review/doccheck.js`: the engineering spec (HANDOFF.md) agrees with the code, every colour, timing and link. A finding
  is the spec's to fix (the code is the truth), in the same branch, the same night (Seth, Dec 18: "is everything good to go for
  engineering as well?").
- `tools/review/serve-case.sh`, then `node tools/review/case-smoke.js --all`, `node tools/review/case-align.js --all`
  `node tools/review/case-turns.js --all`, `node tools/review/case-ask.js`, `node tools/review/case-motion.js --all` and `node tools/review/case-scroll.js --all`.
- The prototype's opens and closes: `node tools/review/north-turns.js --all` (every width, every conversation and file).
- Lining up and overlaps: on every page touched in the last day, at every width from 1024 to 2560 (the product and the system page), measure the edges that should match (the
  craft-check skill's measure.js: near-misses of 1 to 6px, anything cut off or past its frame) and read the screenshots for
  overlaps, a label crowded or covered, text cut off.
- Animation that jitters: walk each flow touched in the last day, and the signature moments, with the flow-audit skill's walk.js
  (frames before, at 100ms, at 300ms, settled). A flash, a jump, something moving that you didn't move, text changing after
  300ms, a layout shift more than 500ms after the action: each is a finding. Every timing comes from source/src/motion-spec.js;
  a duration or easing typed into a component is a finding.
- Off the foundation: type sizes, weights, radii, spacing and colours on screen that aren't in DESIGN-RULES.md's scales or the
  tokens (the first night, build `tools/review/foundation.js` to read them off the pages the way lint.js does, prove it on
  today's pages, and commit it). A component with more sizes, colours or weights than its job needs is a finding.
- Made again: for every component, function or CSS class added in the last day, look for one North already had that does the
  same job (the same markup shape, a similar name, the same look). Rebuilding something North already has is a finding.
- Drift: for every component changed in the last day, find every copy ("When a component changes, change it everywhere" in
  CLAUDE.md: the desktop component, its phone twin m*.jsx, the Agents page, ds.jsx, the hand-drawn scenes and glyphs in
  design-system/case/index.html, the words in parts.src.json and the READMEs). A copy that still shows the old idea is a finding.
- Copies: list everything North draws in more than one place (a component with a phone twin, the same function name in two
  files, a colour typed instead of its token, a scene on the system page drawn by hand instead of recorded). Keep the list in
  BACKLOG.md under "Connect" with a count, and report if any count went up. Don't merge components overnight: what's shared and
  what stays phone-only is a design call, made in the day.
- Leftovers: what an old idea left behind (a component nothing renders, CSS for classes nothing uses, a part whose words describe
  the old behaviour). List them; remove one only when certain nothing uses it.
- Heavy text (Seth, Dec 16: "a lot of our examples are very short ... make sure this all works when there is a lot of text").
  The samples are short, so long real content has never been seen. Run `tools/review/heavy.js --all` every night (every desktop width from 1024 to 2560, and phones at 360, 393 and 430) (built Dec 17; what
  it has no data for yet is in BACKLOG.md, and adding a place there is part of the night's work): it feeds the worst realistic content through the data, never by editing a component, and
  opens each place at 1024 and 2560 and on the phone (393), reading the page the way lint.js does and keeping a screenshot of each.
  Realistic means what a big company really writes (a deal name like "Coldwell Banker Realty, Greater Boston, 140 agents", a
  routine described in four sentences, a meeting with 14 people), never 500 characters of nonsense. At least:
  a routine (a long title, a four-sentence brief, six things it looks at, a long last run) on its card, its tile, its page and
  the chat's offer; a deck (long slide titles, a dense slide, 30 slides, a long What changed); a meeting (a long title, 14 people,
  a long agenda and notes, a long draft); work with many comments (40 comments, a few of them long, long names) on a file and a
  task; a long conversation and a long message in the chat; a team page with long names in its rows, tiles and goals; a long
  file name everywhere a file shows. Each is a finding when text runs out of its box, is cut off with no way to read it all
  (an ellipsis is fine only on a preview line with the whole thing one tap away), overlaps something, pushes a move off its line,
  breaks a one-line rule (a button, a headline in an opened item) or leaves no See all when the list is long. Fix the cause in
  the shared component, as for every finding.
- REVIEW.md: walk its rules against the pages changed in the last day. A reading of a few minutes, not the 10-minute screenshot
  review.

## Ideas (two a night at most, never built into main)
Seth wants North to be better than the category, not just correct. Each night, take one signature moment or something changed
that day and run the flow-audit skill's "Expand" lenses on it. Bring at most two ideas, each specific to North (it couldn't ship
in another product with the name swapped), each with one picture of where it goes and what the person would see and do. They go
in the report under "Ideas" for a yes or no; a yes becomes a backlog item for the day.
Seth, Dec 25: "I love this section, the idea section. I also like how you keep it small because the quality has been good." One good idea beats two. Before one goes in, ask what he'd ask:
- Would this really be needed? Try the moment with what North does today; if that takes three seconds, drop it (a draft that lit its one guess: the note was two sentences).
- Can North do it today? It's a web page, not an app: nothing that needs a lock screen, a push or a widget (the call on the lock screen: parked until there's an app).
- Does its picture explain it with no words? If he has to ask what it is, it isn't ready.

## 4. Fix at the source
For each finding:
- Ask why it broke and where else the same cause lives. Fix the cause once, where it's shared (the component, the token, the
  one function that places things); never a nudge in the one spot it showed up. Say the cause in the commit message.
- Fix it everywhere it's drawn.
- If a script could have caught it, add the check (lint.js, case-align.js or case-smoke.js) so it can't come back.
- Leave alone anything that needs Seth's taste or changes an idea: wording he chose, a layout he picked, a feature to add or cut.
  Put it in BACKLOG.md under "Needs Seth" as a one-line question.
- If BACKLOG.md has a "Tonight" section, Seth put it there: do it first, in its order, and it wins over any rule here it
  names (a ship it asks for is pushed to main and published). Move each item to "Done overnight" when it passes.
- Take the BACKLOG.md "To fix" items too, top first.
- After about three hours, start nothing new; what's left goes in the backlog.

## 5. Prove it
- Run every check in step 3 again. Each passes, or the failure goes in the report.
- A before and after screenshot of every fix, at 1024 and 2560, read before it goes in the report.

## 6. Hand it over (the morning starts ready, never with a 40-minute wait)
- The branch is left built and checked: every heavy step (the rebuild, the recordings, every check) is done overnight, so
  shipping it in the morning is a merge and a publish, about five minutes. Record the publish file lists in the report.
- Commit to the branch and push it. Never push to main; never publish to a live link.
- BACKLOG.md: fixed items move to "Done overnight" with the date; new ones are added. Commit it on the branch.
- The morning report: one HTML artifact, "North overnight", updated each night at the same link (its URL is at the top of
  BACKLOG.md: read it, then publish to that same URL). It says, in this order: what needs Seth (each a one-line
  question), the ideas, what was fixed (the cause, where, before and after), what the checks found, and "Say 'ship overnight' and it's
  merged and published."
- Every "Needs Seth" question in the report carries a picture of exactly what it's about (Seth, Dec 15: "some of them I don't
  know the context and seeing an image would help clear that up"): a screenshot of the product in the state the question names
  (the menu open, the card in that state, the two places that say the same thing both in frame), cropped to the part, with one
  line under the question saying what to look at. A question about something that's gone (a fix that removed it) shows main's
  build. Only a question with nothing on screen (a window width) goes without one. Read every picture before it goes in.
- A push notification to Seth, at most four lines: how many fixed, the most important one, how many need him.
- Schedule the next night's run into the same chat with send_later, 1:43 AM America/Los_Angeles, carrying the same
  instructions.

## Shipping it (in the day session, when Seth says "ship overnight")
Open a pull request from the night's branch into main (CLAUDE.md "When a component changes" step 3: it tells engineering), then
merge the branch into main and publish the files the report lists. Rebuild and rerun the checks only if main moved since
the branch was made.
