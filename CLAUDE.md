# North prototype

Before any UI change or review, read [DESIGN-RULES.md](DESIGN-RULES.md). Its rules win over defaults. The engineering spec is [HANDOFF.md](HANDOFF.md).

## How we work (Seth, Dec 14)
- Something new Seth finds mid-task goes on the task list; finish the current item, check it, then take the next. A screenshot of the
  thing you're already on is feedback on that item.
- Before calling anything done, use it like Seth: it's responsive, so there's no one window size (Seth, Dec 15: "it needs to be
  responsive"). Open every page you touched at a small laptop (1024) and a big monitor (2560) top to bottom, click the main thing
  on every component, watch it load, and read every screenshot yourself. The checks run 1024 and 2560 by day and every width from
  1024 to 2560 overnight (`--all`). Numbers alone never prove it's done.
- Before making anything, look at what already exists: the product's component, its animation, an established move, a published
  prototype. Use that; never make a new version of something North already does (Seth, Dec 14: "why are you creating an animation
  new that already exists"). Then look at the result: no overlaps, nothing cut off, nothing crowding a label.
- Build every component and every page from the hierarchy (DESIGN-RULES "Hierarchy"; Seth, Dec 17: "i want this built into the
  rules and spacing and creating components"): name its parts by role first (words, detail, label, move), then take colour, type
  and space from the tokens (`--words`, `--type-row`, `--step-group`), never a raw number. lint 26 and 27 check it on every page
  that wears the layer. It's a foundation, not a job: no nightly run walks pages onto it.
- The system page shows each component rendered on its own from the design system's bundle (ds.jsx), never a crop of the whole app
  and never a hand-drawn imitation. Serve the local test copy with `<meta charset="utf-8">` first, as the published wrapper does.
- Before making or changing any chart, write down the question it answers in one sentence and pick it from DESIGN-RULES "Picking a chart"
  (Seth, Dec 23). Set it to its best case and look: if good doesn't look good, it's the wrong chart. Then show him.
- Watch the clock (Seth, Dec 15: a publish took 5 hours; "there should be a check on your side"). A big job may run long; it may
  never run unwatched. Before any step over about 10 minutes (a refresh, a long check, a big publish), tell Seth how long it will
  take, and schedule a check-in with send_later at twice that. When it fires and the step isn't done, find out why straight away
  (a restart kills background jobs and nothing resumes on its own) and tell Seth what happened and what's left; never just wait.
  Every check runs under a timeout of about twice its normal time (a 30-second flow gets 60-90 seconds, never 10 minutes). A
  timeout is a finding: look at why before running it again, never rerun it as it was (Seth, Dec 17: "why is checking 1 page
  taking 42 mins"; a motion check froze at 1024 because the sidebar had folded Teams, and three reruns burned 25 minutes).
- Every list I give Seth of things to look at or decide (a status, a review, the backlog, a report's questions) carries a picture
  of each item, cropped to the part, with a line saying what to look at (Seth, Dec 18: "with these reviews i need image
  references"). Only an item with nothing on screen (a window width, a check's timing) goes without one.
- "North, taken apart" is the one design system. The North Components viewer is gone (Seth, Dec 15: "this project should be
  killed"); never make another way of showing the components.

## Overnight, and the backlog (Seth, Dec 14)
- Anything found that isn't the item at hand goes in [tools/review/BACKLOG.md](tools/review/BACKLOG.md), not into the current fix.
- Every night at 1:43 AM Pacific, the overnight run in Seth's North chat (scheduled there with send_later; each run schedules the
  next) follows [tools/review/NIGHTLY.md](tools/review/NIGHTLY.md): rebuild from the
  product, run every check, fix causes at the source on a branch, and leave Seth a morning report. When he says "ship overnight",
  merge that branch, rebuild, check and publish.
- Day sessions run the quick checks (the defaults); the overnight run runs them with `--all`.

## How much to check: by the size of the change (Seth, Dec 20)
"tasks that might not need all of this in-depth are taking much longer than need ... I have to question you to get a better
solution". The checks below are sized to what changed. Every width, every state, the refresh and the films are the nightly's job,
so a day change never waits on them. Tell Seth which size you picked when you start, and the minutes it should take.
- **Small**: one component's spacing, colour, words or a row's parts (most of Seth's day corrections). Build; the lint area(s) it
  shows in; a picture of it on the phone and at 1024 and 2560, read yourself; the PR and push. Publish "North, taken apart" with
  the lean rebuild (below) and only the files it changed. No refresh, no `desk`, no timing checks. About 5 minutes.
- **Wide**: the same change drawn in many places (a family of cards, a token, a shared part). Small, plus the search for every
  copy (step 1 below) and `lint.js desk`. The refresh and new system pictures wait for the nightly unless Seth wants them today.
  About 12 minutes.
- **Motion or a new page**: anything that opens, closes, moves or is new. Wide, plus north-turns, and the case checks if the
  system page changed (step 4 below). About 20 minutes.
- **The lean rebuild** (seconds): `cd source && node build.mjs && cp dist/north-home.html ../index.html && node build-ds.mjs
  ../design-system/project`, then the system's copy (`(printf '<!doctype html><meta charset="utf-8">'; cat index.html) >
  design-system/case/north.html`), `python3 tools/ds/viewer-build.py design-system/project design-system/viewer`,
  `python3 tools/ds/case-kit.py`, `node tools/ds/case-code.js`; `node tools/ds/case-build.mjs` when DESIGN-RULES changed;
  `python3 tools/ds/pages-build.py` when a README or HANDOFF changed; `node tools/review/changes.mjs` after the commit.
- **Seth flags one thing on a component**: before fixing, look at the whole component the way he will (the judgment questions in
  "Checking the phone before a publish", step 2, and: anything said twice, every line earning its place, too short or too tight, what each part is doing besides its own
  job) and fix all of it in one pass. Come back once, with one before and after, labelled. (Dec 20: the plan card took four rounds,
  each one something the first look could have seen.)

## Checking the phone before a publish (fast and free)
1. `node tools/review/lint.js <area>` (areas: chat, day, dash, work, team, health, agents, settings, about 40-60s each, chat about 8 minutes: it asks and drags like a person; by day run the one part you changed, `LINT_PART=small node tools/review/lint-dec23.js phone`; desk, the desktop pages at 1024 and 2560 plus lint 34 (type against 1440, `LINT_ONLY=grow`) and lints 36 and 37 (the narrow desktop at 800, a skinny list, `LINT_ONLY=narrow`), about 7 minutes, so give it 14; `LINT_PROGRESS=1` names each place as it starts, so a stall says where; no model, no screenshots). It reads the page
   and flags Seth's corrections that a script can test: thin controls, grey moves that look disabled, pills, white boxes with
   an edge, text under 11px, more than one move on a card, a name said twice, dividers that stop short. Fix every finding.
   Then `node tools/review/focus.js` (about 30s, the design system served): no field draws a stroke when you're in it.
   `node tools/review/source.js` (2 seconds) reads the source: one kind of apostrophe, patterns that take both, no file nothing uses.
   When the change shows text people write (a title, a name, a brief, a row), `node tools/review/heavy.js` (about 3 minutes): the
   same pages with the longest real content, at 1024, 2560 and the phone.
2. Then the judgment questions, done by me on what I changed (no tool, a minute):
   - Can I act on it, and do I see the thing before I OK it?
   - Does it open the same way as its neighbours (slide in, Back top left)?
   - Is anything said twice, or on another screen already?
   - Is every small line earning its place?
   - Would Ramp ship this screen as it is?
3. The screenshot reviewer (`tools/review/shoot.js`, `sheets.py`, a fresh agent with `REVIEW.md`) only when Seth asks for it.
   It takes about 10 minutes and real usage, so it is never part of the routine.
4. When Seth corrects something: if a script could catch it, add a check to `lint.js` and prove it on the build from before the
   fix (`LINT_FILE=<old index.html>`); either way add it to `REVIEW.md` and a line to `tools/review/LESSONS.md` (what he said, its
   kind, why we missed it, what catches it now). Then run that check on every page, not just the one he showed: the same mistake
   is almost always somewhere else too (Seth, Dec 16: "why am i going through so much nitpick that should've been caught").
5. Before building anything for the phone, read LESSONS.md: each line is a mistake that must not reach Seth again (Seth, Dec 16:
   "make it mobile view and we're good to go").

## When a component changes, change it everywhere
A change is not done until every place that draws the same thing matches, the engineering spec (HANDOFF.md) and the rules
(DESIGN-RULES.md) included: engineering builds from them (Seth, Dec 18). Before publishing:
1. Search for every copy of it: the desktop component, its phone twin (`m*.jsx`: mchat, mhome, marr, mday…), the Agents page
   (agents-*.jsx), and any hard-coded colours or classes it uses (`grep` the hex values and class names, not just the name).
2. Run `tools/ds/refresh.sh` (no argument: the design system's files live in this repo, in `design-system/project`; about 10
   minutes) for a big ship, or when Seth wants the system's pictures current today; for a small or wide change the lean rebuild
   ("How much to check") is enough and the nightly refreshes. It checks the engineering spec against the code first (`tools/review/doccheck.js`: HANDOFF.md's colours, timings and links;
   a finding stops the refresh, fix the spec), rebuilds the prototype and the design system's chart bundle, re-captures every card, chat preview and rule picture
   from the live product, and writes `motion.json` from `source/src/motion-spec.js` (every timing lives there, never anywhere
   else). It keeps the moves' films as they are: only the overnight run re-captures them (`--films`, 20+ minutes and ~70MB to
   publish). Commit what it rewrites.
3. Publish the prototype and the design system together (root = `design-system`, paths `project/...`). Send only the files that
   changed since the last publish (`git diff --name-only $(cat design-system/published.txt) -- design-system/case`), never every
   file; then write the commit you published into `design-system/published.txt`.
   Before the refresh and again before the publish, `git fetch` and bring main in: Seth commits to it too (Dec 18: v148 went out
   built without his Avatar Studio link, committed while the checks ran; v149 put it back).
   Every ship reaches main through a pull request, so engineering hears about it the moment it lands (Seth, Dec 19: "we are
   moving faster", a weekly note is a week stale). Push the branch, then open the request:
   `gh api repos/Hulewat/north-prototype/pulls -f title='Ship: vN · <the one change that matters most>' -f head=<branch> -f base=main -f body=<what changed and where, in plain words, from docs/CHANGES.md>`.
   Anything that would break what they build against (a token renamed or removed, a component gone, a prop changed) starts its
   title "Heads-up:" and says what to change. Then, once the checks pass, `git push origin HEAD:main` as before (a fast-forward
   keeps every hash, so published.txt and the catch-up stay true); GitHub marks the request merged. Never wait for a review: it's
   a notice, not a gate. A fix pushed straight to main between ships (docs, a check) needs none.
   The design system's public address, for designers, engineers and AI agents alike, is
   https://hulewat.github.io/north-prototype/design-system/ (Seth, Dec 15: "it needs to be used by everyone"). refresh.sh writes it
   (tools/ds/pages-build.py: index.html, AGENTS.md, llms.txt, SPEC.md, the zip) from the system's own files; never edit those by hand.
4. When the change opens, closes or moves anything (see "How much to check"), before publishing the prototype run `node tools/review/north-turns.js` (about 4 minutes at 1024 and 2560; `--all`, about 11 minutes: every width
   and every conversation and file): every open and close on desktop (a page from the sidebar, Ask North and back, ⌘K, a
   conversation, New, a file from the chat's Files, a file in a conversation, a file or task page from Work) fails if a region
   pops, stalls while it fades, snaps or moves again after it came to rest. Every one of them goes through `turn()` in
   `source/src/turn.js` (Seth, Dec 15: "bring the one transition and the jump check into the North prototype"); never animate a
   page, the chat or a file page coming or going anywhere else.
   Run it, case-turns and case-motion alone, never beside another check: they time frames, and a second browser makes them report
   stalls that aren't there (Dec 18: 21 findings run beside lint, none alone).
   The case checks below read a test copy on 127.0.0.1:8792: `tools/review/serve-case.sh` makes it, charset first as published.
   When the system page itself changed (its index.html, a part's layout), before publishing "North, taken apart", run `node tools/review/case-align.js` (about 3 minutes; `--all` opens every part). It opens
   every kind of page (section, move, foundation, a part opened from its section, a page opened from an Overview card) at 1024 and
   2560 and fails any page whose Back, name or description stands off the edge the rest share. Fix every finding; never publish
   on a failure (Seth, Dec 14: the Ask page's name sat on the gutter and the Field part's 264px right of it).
   Then `node tools/review/case-turns.js` (about 2 minutes; `--all`: every page, card, part and example, about 8 minutes a width, so
   about 50 at its six; `--all --w 1024,2560` about 17): every kind of open and
   close (a page from the rail, Back from a page you followed a link to, a card from the Overview and Back, a part in its section,
   a move's other example) fails if any region of the page (the stage, its header, Back, the side panel, the play bar) appears,
   disappears or changes while seen instead of moving with the rest, or moves once it's seen (Seth, Dec 15: widen the check). Every open and close
   goes through `turn()` in `design-system/case/index.html`, the one place that knows the page's regions (Seth, Dec 15: "one
   transition"); never animate a page change anywhere else.
   Then `node tools/review/case-ask.js` (about 30 seconds): the questions people really ask the system's chat each go to the right
   thing and Claude is given what the answer needs (Seth, Dec 15: "i want to make sure chat can answer actual questions"). When
   someone asks it something it gets wrong, add that question to its BANK.
   Then `node tools/review/case-motion.js` (about 2 minutes; `--all` about 22): opening and closing a part, nothing moves once it can be seen
   (Seth, Dec 15: "a jump when coming into place and settling").
   Then `node tools/review/case-scroll.js` (about 1 minute): with the scrollbars drawn, as on Seth's Mac, never two side by
   side (Seth, Dec 16: "this weird bug with two scrolls"). Every other check hides them.
   Every ship also brings [docs/CHANGES.md](docs/CHANGES.md) up to date (the big changes, where each lives, its spec section):
   engineering catches up from it and HANDOFF.md, often after weeks away, and misses what isn't written down (Seth, Dec 19).
   Its four lists (`docs/changes/`: every change by day, every rule, component and token with its history) are written from git
   by `tools/review/changes.mjs` in the refresh; never by hand. A component the system shows with no entry in its MAP stops it.
5. The system itself, "North, taken apart" (https://claude.ai/artifact/8xmSY8Nvpm35QyBt9jvqEG), lives in `design-system/case`.
   refresh.sh copies the prototype in as `north.html`, captures every layer from it (`tools/ds/capture-case.js` into `img/`) and
   builds `parts.json` (`tools/ds/case-build.mjs`) from `parts.src.json`, `motion.json` and `DESIGN-RULES.md`. Never edit
   `parts.json` by hand: a timing comes from a token, and a track without one says where it lives (`literal`). Publish
   `index.html` with root `design-system/case` and the files under it that changed since `design-system/published.txt` (step 3).

## Drawing a product visual by hand (the system's glyphs and patterns)
Before drawing anything that stands for a product visual (a ring, ticks, a pace dot, a target, a hover), open the component's
source and copy its numbers; put the file and function in a comment beside the drawing. Rings: chat.jsx RingPlot (94 wedges, 80.8%
drawn, stroke 0.67 of the radius, rest #ededed). Never draw one from memory.
