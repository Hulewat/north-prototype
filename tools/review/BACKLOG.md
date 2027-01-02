# Backlog

What's been found and not fixed yet. Anything noticed while working on something else goes here, not into the current fix
(Seth, Dec 14). The overnight run (NIGHTLY.md) takes the "To fix" items top first; "Needs Seth" waits for his call.

Morning report: https://claude.ai/artifact/EpBvZif9osG1tGT9yo9URj ("North overnight"; read it, then publish each night's report to this same URL).

## Tonight
(empty: Dec 22 overnight did both items; see "Done overnight")

## To fix
- (Jan 1, v61) The system's Overview still draws its ring tile as Expansion's two rings (design-system/case/index.html, "ch-win"), which North no longer has: draw the ring of parts instead (chat.jsx RingPlot's numbers), and re-take the Ring part's pictures.
- (Jan 1, v60) tools/review/changes.mjs wrote the four change lists nearly empty on a machine whose copy of the history was cut short. Have it stop when `git rev-parse --is-shallow-repository` says true (`git fetch --unshallow` first); on the whole history it takes about 4 minutes.
- (Jan 1, chart audit) The scenario answer ("Run the scenario with all three changes") still draws a full strip with no plan on it. Idea for Seth: under the ruler, the same rate by deal size against the 60% (38%, 43%, 18% over $50K), since that's where it's lost; the card says 44% won under $50K and its own rows make it 40% (12 of 30), so fix that with it. "Where does Sales' gap sit?" gets the $40M answer, not the gap by lane (chat.jsx `lanes`). Sam's slider looks like a third chart. Not audited: a tile's open view.
- (Jan 1) A specialist's full load is 20 to 30 (Seth), and the sample has 92 customers over nine people, so nobody's near it. Ask how many Fello onboards at once; the steps, the specialists and the goals all count from that 92.
- (Jan 1) A draft North writes for a page's row is filed under the last conversation's topic (chat.jsx `runMove`), so its tip offers to watch "Monday leadership sync". Needs the row's own name.
- **First on Jan 3 (Seth, Dec 26: "your idea is fine but north can see all").** North can see everything the company has: spend, the books, HubSpot. So "I can't see" is never an answer. Where it says so today: marketing spend and
  channel cost, cash and runway (`asked.js`), why a number moved (`chat.jsx`, "I can't see what caused it yet"), the phone's fallback "isn't in what I can see yet" (`mchat.jsx`), and RevOps' "Marketing can't see what its money buys"
  (`teams.jsx`). Each one gets its answer, and Fello's real figures are needed for spend, cash and runway: ask Seth for them, never make them up. The idea itself is a yes in one shape: North writes to a person when the answer is theirs
  to give (a call, a reason, how it's going), never because the data is missing. Then a check that no answer says "can't see".
- Dec 26, overnight: with the chat open beside a page at 1024, the page gets too narrow and a button is cut (Company Health, an open number: "Add to Monday sync"). Cause: `@media (min-width: 961px) .content` keeps its 64px gutters and overrides the narrow container's 32px (shell.html, near line 8837). Fix it there, then look at every page beside an open chat at 1024.
- (Dec 26 overnight) Paul is Product marketing where you message people and on Marketing's page, and the one who funds the hires in the meetings ("Paul can fund four now"). One person, two jobs: pick one, everywhere.
- (Dec 26 overnight, found tapping every filter) Company Health's three filters change their words and nothing else: Last month, Large Team and Today all show the same 35 numbers, on both. ARR movement's own rule fits: offer only the
  windows the history fills (May to October, which every number's page already draws), and show that month's numbers and scores; team size and accounts wait for real data, so they go until then or say so.
- (Dec 26 overnight) Questions still answered with the nearest thing, or nothing: "Who are our biggest customers?" (there's no list of customers by size to answer from), "How many brokerages use Felix?", "How's hiring going?" (only the AEs), "Draft an agenda for my 1:1 with Sam" (gets Monday's draft), "How much will we close in Q4?". Give each an answer or an honest line, and add it to `BANK`.
- (Dec 26 overnight) taps.js finds a control's dead tap, not a wrong one: it can't tell that a question went to the wrong place. Read its pictures (`TAPS_SHOTS`) by eye; a night of only running it would have missed the worst find.
- (Dec 25 ship) Seven of the K film's strips (img/films/kask/pointer-s*, scene-s1 to s3) had never been live in "North, taken apart": a publish sends what changed since the last one, so a file missed once stays missed. Sent with v57. Make the ship compare every live file with ours at the end (the Artifact listing's hashes against design-system/case), as this one did.
- (Dec 25 overnight) north-turns' short glides at 1920 and 2560 (a picked conversation, Company Health, Ask North's bar): it was the checker's machine, not North. It has no graphics chip, so one
  drawn frame at 2560 takes 100 to 180ms and a 240ms glide gets two of them; the page's own scripts are 60ms in all (traced). Painting the conversation ahead of its arrival made it 200ms later and
  changed nothing (tried, reverted). The check measures that cost at each width now and says what it can't judge. The older items below about 2560 (6 to 8px snaps, late starts, long first frames) are
  the same thing unless Seth sees one on his own monitor: close them then.
- (Dec 25 overnight) lint desk at 1920, once, with the films recording beside it: a click on Sales' people menu as it opened fell through. Twelve tries alone, at three moments, on both builds: never. Watch.
- (Dec 26 overnight) c-Tooltip still moves 3px half a second after it closes at 1024 to 1440 (item below); leaving a late refit under 6px alone didn't stop it (tried, reverted), so it isn't that refit. case-turns --all: rail › rules, 3px, 1 of 364 opens, clean on the rerun (the item just below).
- (Dec 23 overnight) case-turns --all: at 1024, rail › Page sections, the stage moved 3px once it was in (583ms), 1 of 362 opens;
  the default run after it was clean. Watch for it again. north-turns --all: the same one-frame 6-8px snaps when a conversation is picked,
  3 at 2560 and 1 at 1680 (item below), and c-Tooltip's 3px on closing (item below).
- (Dec 22 overnight) lint 50-52 each look where the correction was: 50 at the ranked list's page (1024, 1440, 2560), 51 at Your Day and the phone, 52 at 900 with Ask North open. Widen 50 to every file page whose header has a move over capped content (Work's files and tasks, the other finished jobs), and 52 to every menu and drawer opened over the full chat.
- (found Dec 21) north-turns at 2560: a conversation picked from the sidebar sometimes rises its 8px in one frame (2 of 4 runs; clean on rerun). The arrival is 240ms on a steep ease-out and the conversation's first frame is long at 2560: look at what mounts in that frame, not the timing. Dec 22 overnight (north-turns --all, 186 opens and closes): the same at 1920 (conversations 6-8px, Work › Marketing's page 7px) and 2560 (conversations snap and "start moving late" 4 times); the finished job's new 8px glide (the drawer, turn()'s `over`) snaps once at 2560 and is clean 1024 to 1920. Same class: one long first frame swallows a short glide. Once, "a conversation › Ask North: composer snaps 386px" at 2560; alone it's clean on main and the branch, so watch for it before chasing it.
- (Dec 21 overnight) case-align --all can't finish: alone, the first run's page crashed (three renderers at 1.2-1.4GB each on an
  8GB machine) and the rerun hit its 11-minute timeout. The default run (1024 and 2560, 46 pages) passes in 3 minutes. Likely the
  memory the case page keeps as it opens every part by its address at six widths (tonight's films are new); find what grows
  (a film's frames kept after its part closes?) before rerunning --all.
- (Dec 21 overnight) case-motion --all once saw c-ChatBar (s-chat) move 465px after it was seen opening at 1920; rerun alone, every
  part at 1920 was clean. Watch for it again before chasing it.
- ~~(Dec 20 day, found walking the plan card's report back on the phone) A toast on the phone sits over the page's title: "Here's
  where the 3 you handed off stand · See" covers "Your Day:" (iPhone 14, Your Day). It's the toast's one position for every page,
  not this card. Put it where it never covers the title (under the top bar's row, or over the ask bar), the same on every page,
  and add a lint: a toast never overlaps a page's h1.~~ Done Dec 21: the phone's toast is the system's and sits over the page's foot, not its title.
- (Dec 20 day, found shipping "say it to what needs you") north-turns at 2560, Dashboard › a question: the sidebar snaps 7-8px in
  one frame (~390ms), in 2 of 3 runs alone, on the build from before Dec 20 too (so not that change). Cause (found Dec 20): not
  a position. The chat's first draw at 2560 is one ~113ms long task (a profile puts it in motion's measureScroll: the whole page
  re-laid out as the full chat mounts), and the sidebar's width transition keeps running unseen through it, so it lands ~140px
  on in one frame. Starting the fold two frames later only moved the jump (tried, reverted). The fix is a cheaper first draw
  (1-2 hours, prototype performance only; engineering's build won't inherit it). Parked (Seth, Dec 20).
- (Dec 19 overnight; cause found Dec 19 day) case-motion --all: closing c-Tooltip (Charts) moves 1-3px after you can see it, at 1024,
  1280 and 1440. It's the frame, not the chart: 500ms after the close, the frame's ResizeObserver (index.html kitLoad, `c._fro`)
  refits the closed card (kitMeasure, kitFit) and its left moves 1.5-3.4px, the content having settled after the close's own fit
  (no camera pan: `c._cam` stays null). Fit once the content has settled, before the card fades back, or let the late refit glide.
- (Dec 19 overnight) north-turns at 2560: every run, alone, finds one or two single long frames, each time somewhere else (--all:
  Dashboard › Work stalls 175ms, Work › a task 276ms, both React's scheduler, and Marketing › Sales snaps 6px; then alone: Dashboard ›
  a question's sidebar snaps 7px; then Dashboard › Company Health snaps 6px). 1024 to 1920 clean at every width. Not one place, so
  likely the 2560 frame's cost (the Company Health intro restructure, parked Dec 18, is the biggest known); measure a frame's cost
  at 2560 before calling it noise.
- (Dec 18 overnight) case-align --all: one part's name 2px off the shared edge (link › c-Calendar, at 234.4 against 232; its width was cut from the night's log, 1024 or 1280), and at 2560 the Overview's f-crew card opened with no name drawn (86 of 106 pages measured there, so likely pages not settled in time). At 1024 and 2560 by default, all 46 pages sit on the edge.
- (Parked, Seth Dec 18: "that seems like a lot right?"; reopen only if he sees it on his monitor) Dec 17: Company Health arrives late at 2560: Dashboard › Company Health's page starts moving 0.75-1.2s after the click, some runs and not others, on the build before tonight's walk too (north-turns, the flow added tonight; 1024 passes). Its first draw (the heatmap's 35 squares, the ARR chart, the tiles) holds the turn; find what the mount spends and make the page start on time. Overnight Dec 18, profiled (2560, Dashboard › Company Health): two long tasks before the first frame, 233ms (the mount) and 435ms (the intro's first frame). Causes: (1) the page re-renders whole on every frame of its intro: two useReplay timers at CompanyHealth's root (P0, PF) drive the heatmap's 35 squares, the ARR chart, tiles and rows through props, so each frame reconciles the page; (2) two forced layouts at mount: the ARR chart (health.jsx O9's useLayoutEffect reads clientWidth, then sets state, re-rendering) and useBandUnder's getBoundingClientRect. The fix is structural, for the day: each part runs its own intro (its own useReplay, re-rendering only itself), and the chart takes its width from a ResizeObserver without a mount re-render. Not patched overnight.
- (Dec 17) shoot.js can't reach the phone's jobs sheet, meeting faces, date menu, task page or transcript (on main too): its
  selectors are stale, so the screenshot review never sees those pages. And several shots come out byte-identical (10/11/12).
- (Dec 17) The system page: a part's notes (an absolute .side on a wide page, e.g. #c-Answer) sometimes land under the page
  (y1256, the window's width) instead of on the right: main at 1200, tonight's branch at 1024, 3.5s after opening. Both builds,
  different widths each run: its placement is a race. Find what positions it and place it once, after layout.
  Overnight Dec 18: not reproduced in eight loads of #c-Answer (1024, 1200, 1440, each twice, read at 0.8, 2, 3.6 and 5s): the
  notes sat on the right every time.
- (Dec 17) heavy.js still has no data for: a long message and a long conversation in the chat, 40 comments on a file and a task,
  a meeting with 14 people, a 30-slide deck with a long What changed. Each needs sample people and data first.
- The narrow desktop (561–960 wide) is what anyone shrinking a window sees, and only lint 34 (type at 959) opens it: lint's desk
  pass, case-align and north-turns' --all still start at 1024 (turn() now runs there, Dec 18 day; north-turns takes --w 900,600).
  Add 800 to the day checks and every width down to 561 to `--all`.
- The deck-review routine, once on, still says "See the comments" as a button; the sync doc shows its draft on the card now
  (Seth, Dec 15). Show the deck with its comments the same way?
- Flaky check: case-align.js --all once found no name on Crew opened from the Overview at 1680 (Dec 15, before the checks moved to 1024 to 2560); the rerun passed. Crew's
  page draws its name late; wait for the h1 rather than a fixed time.
- The closed Answer part (Chat) plays its answer again as it comes to rest, and now and then it's framed again when the answer
  finishes (5 to 125px, a second after it shows). Frame it on the finished answer from the start. Found Dec 15 by case-motion.

- One transition, the rest of North (Dec 15; the day did pages, Ask North, ⌘K, conversations, New, file pages and the file
  beside the talk): the chat stepping between full, docked and popped out (shift() morphs, not turn()); a file opened as a
  centred window over its veil (FileModal without page); a file in Home's conversation card (gw-in host, not yet walked by
  north-turns.js); the phone (turn() steps aside in North Mobile, which has its own moves).
- Now and then at 2560 a React render (about 100ms of scripts, the scheduler's MessagePort task) lands while a task page grows
  out of its row on Work (north-turns.js: "stalls while it fades"). Seen once in four runs; find what renders a beat after the
  page mounts and hold it until the grow is done. Dec 16, the same flow once: "page vanishes at once (681ms, it was at 0.54)",
  the Work page under it cut while still half seen; 1 run in 6 (the full suite, not alone). Likely turn.js under() judging the
  page covered before the grow covers it.
- The sidebar's fold to its rail (a question asked from a page opens the chat full and folds the sidebar): its collapse button
  jumps 8px in one frame, from its place in the header to position absolute, left 4px (shell.html .is-rail .side-head
  .ibtn:last-child; only `right` is transitioned). Seen by north-turns.js at 2560, Dec 15. Pre-existing. Still there Dec 17, every run (7-9px, main and the branch).
- At 2560, a React render (about 160ms of scripts) sometimes lands while ⌘K's chat fades in (north-turns.js, 1 run in 5).
- A new chat's texture takes about 170ms to build once Ask North has arrived (it now waits for the turn, so it never stalls the
  fade, but typing in that moment waits for it). Build it in pieces, or once ahead of time.
- (Dec 16) The toggle (settings.jsx Toggle) is new to North: give it a part in "North, taken apart" (ds.jsx renders it, a README,
  its two sizes) so the next page that needs a yes/no takes it from there.
- (Dec 16) Connected apps show North's line glyphs; the real logos need their files (each company's press kit) in settings.jsx
  LOGOS. Waiting on the files.

- The --all checks don't fit a night (Dec 16): case-align.js --all and case-turns.js --all each ran past 40 minutes and were
  stopped, so case-motion.js --all and north-turns.js --all never started. case-align now walks three widths at a time; case-turns
  needs the same (its walk is mostly waiting for pages to settle), and each --all should say how long it takes at the top.
- Films come out different every night, so every publish re-sends them (~70MB). Dec 16: film-pack.py now keeps a film's files
  when its frames are pixel-identical to last time (tools/ds/films.sha.json), but they never are yet: the nav film recorded twice
  differed in 15 to 21 of its 61 hover frames (up to 13,500 pixels, by as much as 128), from frame 19, a frame after the pointer
  arrives. The hover's grow isn't on the stepped clock (__sync in capture-films.js holds el.animate and CSS animations; holding them
  once more after the move started changed nothing). Find what draws the hover (shell.html .nav-hover, chat.jsx) and put it on the
  stepped clock; FILM_KEEP=<dir> keeps a run's frames to compare two runs.

## Connect (one source, so one change reaches every copy; done in the day, biggest payoff first)
- Colours: one left typed on purpose, ink #545454 in the CSS, because the phone redefines --ink as #292929 (.nmc, .mx, .mwk).
  Point the phone's rules at --black (#292929, now a token) instead of redefining --ink, then point #545454 at --ink.
- ~~(Dec 21) The date rule lives twice once the preview ships: `lib.js keepDates` (main, tonight) and the regex in result-card's
  `asks.jsx whole()`. On the preview's merge, whole() calls keepDates.~~ Done Dec 21: whole() calls keepDates.
- The routine card is drawn three times: the desktop chat (routines.jsx), the phone chat (mchat.jsx) and the Agents tile
  (agents-team.jsx). They share the data; the wording and the edit don't (the phone card has no edit). Share the routine's
  sentence, its fields and its actions; each keeps its own layout.
- The composer (the box you type in) is written in three files: App.jsx, talk.jsx, agents-concept.jsx.
- Components with the same name defined in more than one file: 52 (Card ×5, Composer ×3, RoutineCard ×3, the rest mostly pairs:
  Face, Flag, FileCard, Goal, Huddle…). First count 51 on Dec 15; up one on Dec 15's phone team pages: Practice (mteam.jsx, the
  phone's practice rows) beside desktop's (teams.jsx). Some are different things sharing a name.
- The system page still draws two scenes by hand instead of recording the product: Topics and the Dashboard scene
  (design-system/case/index.html BUILD.topics, BUILD.dashboard).

## Needs Seth
- (Dec 26 overnight) Settings promises what a web page can't do: "What reaches you" has a Your phone switch, and Connected says "North on your phone, Your iPhone, signed in Oct 20". Proposed: take both out, and let Google Chat
  carry what needs you ("What needs you, and mentions") until there's an app. (picture in the morning report; not answered with the Dec 26 ship, so it's left as it is: ask again Jan 3)
Answered Dec 25 (closed, live in v58): at risk and behind are berry in Q4 renewals and the Q4 pipeline report.
Answered Dec 25 (closed, live in v57): RevOps' Data to fix is all purple; the deck with one question, the plan two weeks on and the phone's open list ship.
Answered Dec 24 (closed, live in v56): ARR's bars start at $0; By channel is one measure; ahead is teal on the team pages.
Answered Dec 23 (closed): More's Teams lose their bare scores; the system Overview's Ask North tile is Chat, without K.
Answered Dec 19 (closed): below 960 the rail's button slides the sidebar out over the page, like Linear (built); the three routine
ideas from Dec 15 are dropped: no last-run line, no Skip it (Turn off covers it), and no joining two people's routines (a routine is
personal: DESIGN-RULES); the heatmap's scroll bar at 1024 was his Dec 18 call and stays.
Answered Dec 18, second round (closed): rows may keep a name, a detail, a status figure and a face (lint 25 stays a note, not a
question); Settings' crew levels stay on hold; the Ask bubble stays on the cursor (what it covers is in the bubble too).
Answered Dec 18 (closed): Sales' cut names show in full on hover; Your Day's 7 vs 6 is left to real data; every company number has
one status kept once (lib.js STATUS) and its % wears it on every page; each page's one width sits centred on a wide monitor, with
Your Day's ask and decisions running to the calendar's edge.
- Settings' crew levels, on hold (Seth, Dec 16: "it still needs to be thought out"). Open: levels count volume, so someone who
  doesn't use an agent (not in sales) can't move and it reads against them; levels 2 to 4 unlock nothing. Proposed, not agreed:
  only the agents that work for your seat, one unlock each ("works without asking"), measured on the last 20 drafts OK'd as
  written, and a row that opens that agent's record in place (its drafts, what you changed, Stop asking at the top). Today's
  rows are a readout with the level in the hover, no click.
- Dec 18: shipped the Dec 18 overnight branch and the day's fixes to main (merged, refreshed, the desktop lint on the final build;
  the system published as v145). The merge had replaced main's packages with a link to themselves (the night worktree's
  node_modules link was committed; .gitignore matched only a folder): untracked, ignore fixed, packages reinstalled.
- Dec 17: long content. `source/src/heavy.js` (`?heavy=1`; `H(short, long)` in the data files) and `tools/review/heavy.js` (Agents,
  a routine's page, Work, a deck, Your Day, the meeting in the calendar and the list, Sales and its people; 1024, 2560, 393). Fixed
  at the source: the meeting's title row wraps its menus under a long title; Work's tabs keep one line at 1024; every tab is one
  line (.seg); the phone's menus grow to the longest name and end in an ellipsis past the screen. Your Day's List at one column
  (1024): the meeting list was still pinned, so the recap scrolled up over it (on main too); it now scrolls with the page.
- Dec 16: Settings, desktop and phone (settings.jsx, msettings.jsx; #settings, the sidebar's foot and the phone menu's More): you,
  what agents do without asking, what reaches you, connected apps. lint has a settings area; north-turns opens it from the sidebar.
- Dec 16: routines carry no preset "Only" filters: a routine is what the person already does, and narrowing it is theirs to say in what it does (Seth).
- Dec 16: a people menu's faces are 24px (both desktop menus: a team's and a meeting's who-was-there), so 11px initials have room (Seth's yes to the overnight question).
- Dec 15: the six team pages on the phone (source/src/mteam.jsx, at #dept-sales and the rest, from the menu's Teams): desktop's
  bones in its order, drawn with the phone's parts, every tile, goal, row, chart column, file and face opening what it is. Fixed on
  the way, for desktop too: a chart's labels thin out where columns are close and a tap opens a column (open-charts.jsx Bars); a
  chart's key wraps whole; breakdown pages chart on the phone (its FileHost had no motion context); the phone's deck opens at
  the slide you tapped; the practice page's slide thumbnails (a stray rule hid slide 5); a team row with nothing of its own asks
  North about it; desktop's late-stage deals and the phone's share dealRows(); the team's faces share teamPeople(). lint.js has a
  team area and two new checks (cut off with an ellipsis; chart labels that overlap).
- Dec 15: one transition in North (source/src/turn.js): a page from the sidebar, Ask North and back, ⌘K, a conversation and New
  in the chat, and a file page's close all fade out, change unseen, fade in. A full file covers the talk instead of squeezing it,
  and Esc closes it; a file beside the talk keeps the talk's column centred (it jumped 57px); too narrow for both (1024), the
  file takes the pane; an empty composer stays one line; a file grows or slides once it's drawn. north-turns.js checks it. Also
  fixed: FileHost called an undefined ref when the conversation under a file closed (files.jsx, "base").
- Dec 15: North's asking: only K points; ⌘K, the Ask row and typing anywhere are plain; with K the question decides, the bubble
  pins on the first letter, Backspace drops the subject (chat.jsx aboutIt). The system page's chat has no subject at all.
- Dec 15 (Seth's answers to the overnight report): the phone's routine offer has × in its corner, Approve at its own width and
  Edit it, which edits it on the card; a routine that's on shows this week's draft on its card; North's offer is the card alone,
  no line over it; See all pages have no eyebrow; "When a deal enters its last 10 days"; the type rule follows the pages (15px
  section headings, 600 for names and figures); the Ask bubble stays as it opens. Also fixed: files.jsx threw "base is not
  defined" every 300ms once a file's host left the page.
- Dec 15: closing a part fades it off where it is (its Back with it) and the card fades back on its own paper; Back from a page
  opened on the Overview fades too. Nothing shrinks back into its slot any more.
- Dec 15: responsive, not one window size: the system page stops growing at 1440 (the side panel beside it) and leaves the
  rest of a big monitor as paper; under about 1180 an open part's notes go under it so it keeps its width (at 1024 it was half
  size). Checks run 1024 and 2560 by day, 1024 to 2560 overnight.
- Dec 15: Seth picked one of each colour pair: teal is now the sea teal #098486 (was #0b7d6b), mtd for month to date (the
  ARR chart had its own #7f9bb2), slate, graphite.
- Dec 15: every colour typed more than twice or in more than one file has a name (64 added to lib.js C and the CSS :root: the
  interface's own, the expressive ones kept exactly, the agents, the Agents stage); 14 near-twins switched to the colour we had;
  19 pages pixel-identical. tokens.js fails on a repeated colour without a name. One-offs inside one drawing stay.
- Dec 14: token colours point at their tokens (code and CSS), pixel-identical; the tray grey has one name (it was "well" in the
  code while CSS --well is a different grey); tools/review/tokens.js guards it.

- (Dec 21 overnight, from Dec 20 evening) The phone's Your Day has 4 of desktop's 8 tasks: the agents' four (Orin's demo list,
  the no-show list, the QBR invites, the Q4 forecast) aren't on the phone. Bring them into the phone's stack as cards with the
  agent's face and a "Let Orin" foot? (result-card branch)
- (Dec 21 overnight) In the hand-off, the stack passes over "Needs your eyes" on its way down to In progress (desktop and phone,
  whenever something stays yours). Put In progress above Needs your eyes, or keep it at the foot as you asked on Dec 20?
- (Dec 21 overnight) "A move says its move in a word or two" has no script: counting a move's words also flags fields and
  placeholders. It stays a REVIEW question unless you want a list of the moves to hold to it.
## Done in the day
- Dec 19: the phone's call and need pages put the face over the title, so the title starts on the gutter with the words under it (it
  sat 34px in). The file and doc pages' half of that Dec 17 line was already done: they wear the hierarchy on their own root.
- Dec 19: the system's page error, "Failed to execute 'removeChild' on 'Node'" (since Dec 15, 1 run in 2 lately, on the Overview's Ring
  card): to lay out a part's versions the system page moved each live chart into a holder it made, so React later failed to remove a
  node that wasn't where it left it. Each live figure now renders its own holder (ds.jsx Preview, `.x-sh`), so nothing outside React
  moves React's nodes. case-turns: the old copy 2 runs in 3, the fixed one 0 in 7.
- Dec 18, 2pm: shipped the afternoon to main (the narrow desktop, the phone's Watching, Files and routines, Edit as the outline): the build byte-for-byte the one every check passed on the branch, refreshed, North taken apart v146.
- Dec 18 (Seth: "we need watching and routines and files shared in convos"; the same conversations on both he doesn't need, it's a
  prototype): the phone has desktop's Watching (the top bar's binoculars with what's new, a sheet of everything you watch with
  its switch, a row opening to where it stands and Open in chat; one list, chat.jsx WATCH_DEFAULT, that a card's Watch adds to);
  the menu's Files (files shared in conversations; the chat's file chips and cards open them now, they only said they would); and
  the routine store's cards (the deck review and the Monday sync, now offered in the sync as on desktop): Edit it changes its name,
  what it does and, on a clock, How often, Day and Time as the phone's menus; approved, it's under Orin on Agents. The routine's
  buttons are the chat's 32/13 (lint 38) and every card's moves sit on its one inset (lint 39: the routine, the answer card's
  foot, the file card's foot). The phone's Pick menu opens up when there's no room under it.
- Dec 18: the narrow desktop (561-960) is the desktop on its rail (Seth's 8 and 9). The retired phone UI is gone at every width:
  the bottom dial (North, Work, Agents), its menu, the one-column phone layout and the chat as a full screen (App.jsx PhoneNav,
  shell.html's five 960 blocks). The rail at any width below 960 (chat.jsx syncRail), so folding at 1440 then narrowing no longer
  squeezes the page into 64px. Pages re-lay out by their own width: Company Health keeps its heatmap and scoreboard, Work its
  pictures and one-line tabs, a board its two columns down to 700, rows of four tiles halve under a 700 page (App.jsx
  usePageNarrow, the number keeps its size), and under a 640 page Agents and Your Day's calendar stack. turn() runs there too.
  The phone's one-line agenda rows are 56 (lint 17, from the agenda notes taken out today).
- Dec 18: a board's list under 300 wide (1280 and below) drops each row's right side so the name has the row (Seth: "when we get
  this skinny remove the right side content"; lint 37). Practice's Roleplay foot is marked as the card's move (data-move), so
  lint 27c reads it as the move it is. Seen again, not caused today: north-turns at 2560, Dashboard › a question, the rail's
  fold button snaps 7-8px (2 runs in 3, on the build before too; the item below, "The sidebar's fold to its rail").

## Done overnight
- Dec 26: a question to North never joins the last conversation in the list (it was posting to four people); all 35 "Ask North why" and 71 real questions answered about what was asked, on both
  (asked.js); a meeting moved or cancelled by asking; a note about a file or a meeting; "How's Sam doing?" gives the lane's score everywhere; four charts at their card's width on the phone and in the side
  chat (labels were 4.4px); the ARR chart whole in the side chat; no page slides sideways; the + adds a file on every desktop ask bar, and Work keeps what you uploaded; rows under What moved answered one
  by one; what you're about to send shows whole; "Ask Paul…", "Remind Heather…" are messages; Brightwater has 41 agents everywhere; a 15-minute meeting whole; the phone's toast always at the foot; two paragraphs look like two. The system: Stacked column opens at its size, and the reminder rule's picture shows the conversation. New: taps.js, lints 95 to 102.
- Dec 25: what an iPhone types is understood (28 patterns only knew '; 244 lines of North's own words wore it), and one kind of apostrophe everywhere; the phone says where a decision stands,
  from the decision itself (goals.jsx standing); a number asked by name, and what a number means, are answered; a note to someone is written to them; NRR's goal has no pace dot; Data to fix's
  bars are true to their numbers; small tiles whole at 360 and 375; the routine's mark on the page's edge. Eleven files nothing used are gone (the agents' log and JobsSheet from Dec 24's list
  among them) and 687 style rules nothing could wear (unused-css.js; every other rule proven the same, in order); engineering's list of behaviours covers what the product is built from, and
  nothing else (behaviors.mjs). New: source.js, unused-css.js, lints 90 to 92, 83 widened.
- Dec 24: the four things found filming the product. A deck, doc or video asked for is started by whoever makes them, desktop and phone (it was answered with a chart, and
  so was Work's own Create); Sam moving back is $440K everywhere, and $680K is all of Outbound back to pace, his 11 lost demos followed up too; Hand off all 8: the rows lift
  from where they are (mounting eight cards was one long frame that swallowed the lift); the hiring bars were measured frame by frame and do glide (the jump was the film's
  own clock). Also: a name in the question wins ("What changed for Coastline this week?"); "Should we move Sam back?" opens the call; every field you write a sentence in
  grows down (grow.jsx, eleven fields); every hint is the hint's grey; Marketing's and Customer Value's phone charts answer a finger; a card's foot move lights; facts
  break between their dots (longtext.jsx Dots); a line set to stay whole does; no line names Home; GRR says its pace alone. Lint 63 to 80 new (lint-dec23.js).
- Dec 23: a question in a new chat starts a new conversation (chat.jsx; it joined an old one with the same or a borrowed subject);
  Your Day's calendar only answers calendar sentences (meetings.jsx findInCalendar; it swallowed questions with "this week" or a
  team's name in them); the notes on an answer's icons hang under them; "You asked us to run the scenario…" reads as a sentence.
  Lint 54 to 61 new. The Sidebar's README in the system matches the sidebar that shipped.
- Dec 23: Sam's demo list no longer names two brokerages that are open deals elsewhere (Tidewater, Pine Hollow). The phone's call lines
  already lost their tick in the day (mchat.jsx), so that item is closed.
- (Dec 22) The full checks (Tonight item 1) on main as shipped Dec 21 plus the drawer: the refresh with films, every lint area with `--all` (one finding: the plan's card in flight at 360 let its two-line words spill, clipped; lint now skips stand-ins in flight), north-turns --all, heavy --all, case-smoke --all, case-align, case-turns, case-motion, case-scroll --all, case-ask, focus, foundation, doccheck, tokens. Three new lint checks from Dec 21's corrections (50: a page's move ends on its content's right edge; 51: the system toast centred over the bar; 52: what you open is on top), each proven on the build before its fix.
- (Dec 22) The drawer (Tonight item 0): (Seth, Dec 21 20:44) "the opening and closing of the drawer is not working. when clicking from seeing a finished task in the chat. can you do some research and think of a cleaner wy of animating it. feel free to add this in tonight". The drawer: a finished job opened from a conversation (the plan card's report or a handed-off row, asks.jsx `openThing` → `north:file` with `job` → the dock beside the talk, files.jsx's slide drawer, `SLD = min(width / 2, 360)` with a fade, ~775 and ~961), and its close. First film it frame by frame at 1440 (open and close, from the plan card in a conversation) and name what breaks. Then look at how the best do a panel opening from a row in a stream (Linear's peek, Notion's side peek, Slack's thread pane, Mail) and at North's own moves first (`turn()` in turn.js, the chat's file open); use North's own if one fits. Build it on the overnight branch through `turn()`, prove it with north-turns, and put a short film of the open and the close in the morning report: Seth sees the motion before it ships. DONE: through turn()'s `over`, drawn first, an 8px glide; the chart waits for the turn; north-turns covers it. Film in the morning report.
- (Dec 21) The at-risk job's chart (Seth, Dec 20: "this chart is not our chart. its close but its not it"): a ceiling now draws
  North's ruler, the room left lighter than what's used (agents-concept.jsx JobViz). If it isn't the chart he meant, he says which.
- (Dec 21) The 35 stray screenshots in `source/` removed, `source/*.png` ignored.
- (Dec 21) `design-system/project/manifest.json` written from what the system holds: viewer-build.py (run by the refresh) sets its
  files and components from the same list the viewer shows; its assets and storage, the Design System type's own, are kept.
- (Dec 21) A date never breaks from its month: lint 46 swept "Renewals Nov / 12" (a team's week, 360) and "by Dec / 31" (the phone's
  call page, 360); `lib.js keepDates` through LongText and the call page.
- (Dec 21) The phone's "That's all of them. Nothing else needs you today." was navy (a move's colour) on words you can't act on;
  now words. Found by lint 27 once the new hand-off place opened it.
- [Dec 19 overnight] lint 44 first scanned everything a see-through box held at every 24px point, so a page-wide box made `desk`
  run past 15 minutes; it now looks inside only where a control lies under it, and `desk` is back to 7.
- [Dec 19 overnight] Timed the long checks and wrote the times into CLAUDE.md: case-turns --all about 8 minutes a width (50 at six;
  tonight's ran past 40 and printed nothing, so case-turns, case-motion and north-turns now report each width as it finishes),
  case-motion --all 22, north-turns --all 11.
- [Dec 19 overnight] lint's phone places "tile tooltip" and "pace at month end" were skipped because the page had a dead zone: the
  phone's Ask North button (a 64px circle) sat in a 353px box that took every tap along the screen's foot, so the bottom of the
  Dashboard's tiles did nothing. Only its drawn circle takes a tap now (shell.html .mhm-orb); Work's phone top bar had the same fault
  for rows scrolled under it (mwork.jsx .mwk-bar, now like every .nmc-top). lint 44 catches a box that draws nothing over a control;
  a skipped place now counts as a finding. The two places run again and pass (the tooltip at 360 was a check misreading a tip
  scrolled under the bar: check 15 fixed).
- [Dec 19 overnight] lint 26 at 360 (Settings): the check measured a group's name against the phone's menu button once scrolled under
  it, and skipped a row the Ask North circle sat on. It now measures only against what scrolls with the name; Settings is clean at
  393 and 360, Dec 16's build still fails. "customer value, a week open" didn't land in a chat in two `desk --all` runs tonight.
- [Dec 19 overnight] (the phone walk) Customer Value's At-risk ARR tile said ceiling twice ("ceiling $… · Under ceiling", its number cut
  at 393). It now says how far under, as its siblings do: "$3.52M under" (health.jsx).
- [Dec 19 overnight] foundation baseline: Agents at 1024 uses 12 and 11 for the strip's captions since Dec 18's "type never grows"
  (the captions step down with their picture), so the count rose 1 to 2 by design; recorded.
- [Dec 18 overnight] Also fixed, found by tonight's checks: Sales' account executives' figures ran past the page's edge (team tick
  lists share one grid; lint 33); Agents' routines column at 1024 (heavy.js); the phone team pages' names 4px low and Agents' sections
  96 apart (same.js); the phone's ARR chart squeezing its words at 360 (lint 5 at 360); the phone chat's tick rows' figures in their
  ticks' colour (lint 30's sweep). Tools: same.js, keep-same-films.py (wired into refresh.sh), lint 29-33, heavy's tooltip check,
  lint's phone pass at 360 under --all, LINT_ONLY and LINT_PROGRESS, foundation.js reading the hierarchy's type tokens.
- [Dec 18 overnight] (Dec 17, the review) Past the edge at 1024: Your Day's Day/Week/Month runs ~37px past the calendar card; Work's owner names
  overhang the list edge 6-7px. Under ~1180 the switch sits under the date. On main too.
  Done overnight Dec 18: the calendar head wraps when it doesn't fit (as under 960); Work's rows only reach past by their own 12px hover band, nothing overhangs.
- [Dec 18 overnight] (Dec 17, the review) Sales' deck block at 1024: ~350px empty under the deck while Who's on v14 wraps each seller to 3-4 lines.
  Under 1180 stack What changed and Who's on v14 under the deck, full width.
  Done overnight Dec 18: the block stacks when its content is under 760 wide (deck at most 480, the rest full width under it).
- [Dec 18 overnight] (Dec 17) Sales' Account executives rows: the figure column ("$150K of $120K") runs about 45px past the page's right edge at
  1440, on main too (seen walking Sales onto the hierarchy). The row's figure needs the width the others' do, or the ticks give
  way. Check every team's tick rows (Marketing's channels, Customer Value's renewals) for the same.
  Done overnight Dec 18: team tick lists share one grid (subgrid), the figure column as wide as the widest figure; lint 33 (past its row's end) caught six rows on the build before.
- [Dec 18 overnight] (Dec 17) NIGHTLY's first-night tools still aren't built: same.js (one part measured across every phone page) and
  foundation.js's day pass. (heavy.js was built in the day, Dec 17.)
  Done overnight Dec 18: same.js built and proven (team pages' names 4px low, Agents' sections 96 apart; both fixed). foundation.js's day pass is still to build.
- [Dec 18 overnight] (Dec 17) A menu that opens with a clip-path reveal (mgUnit, mgUnitR, wkMenu: the people menu on a team page, Previous meetings,
  Create) can't be clicked outside its first corner until its 0.62s open ends: the browser hit-tests the clip it started from, so
  a click on a lower row lands on what's under the menu (Sales: a name over the tiles opens the tile). Seen on main. Fix in the
  one place menus open (reveal with something that doesn't clip hit-testing, or hold pointer-events on what's under the menu while
  it opens), then add the click during the open to north-turns.
  Done overnight Dec 18: one guard in lib.js; lint's desktop pass clicks the people menu's last row 90ms in (proven on the build before).
- Dec 17: shipped the Dec 15 and 16 overnight branches to main (merged, rebuilt, every check run, pushed; the system published as
  v144 once Seth OK'd it). The ship's check caught Settings landing a frame late at 1024 (its layout classes after the first paint): fixed.
- Dec 17 (Tonight 2): the system page keeps its side panel on the right from 1024 to 1100 at 260px; case-scroll fails a nested
  scroll at every width now.
- Dec 17 (Tonight 3): the open tile at 1024: its side scales (clamp 280 to 420), its chart draws at its real width, its tabs keep to
  the chart column's edge.
- Dec 17 (Tonight 4): the Dashboard's ARR chart, ARR movement's two charts and Company Health's ARR card draw at their real width
  (labels 11.5 to 11.7px at every width, no hole above the Dashboard's plot).
- Dec 17 (Tonight 5): lint's desktop pass (desk, 1024 and 2560): pills, a white box with an edge on cream, grey moves, chart labels
  under 9px; proven on the build before --dd-fill.
- Dec 17: the phone's #arr-movement address asks the menu's ARR movement question (it landed on Ask North's home).
- Dec 16: desktop's team faces draw initials at 11px, never under, and the face over initials sits back 3px (dept.jsx Av20,
  shell.html .tf-faces), as the phone's do.
- Dec 16: the system page's turn reads turn.leave and turn.arrive from motion.json instead of typing 180ms and 240ms.
- Dec 16: the K bubble's subject code is gone (under(), follow's subject, .kc-t): nothing used it since the bubble lost its subject.
- Dec 16: the old team faces' CSS (27 rules, 3 duplicated) that nothing rendered since the team became a menu.
- Dec 16: films and the Overview's clips keep their files when nothing in them changed, so a publish stops re-sending ~70MB.
- Dec 16: lint's one-line check counts the text's own lines (a 28px segment read as two lines) and lets a segmented control's
  segments sit together.
- Dec 15: routine cards' Turn off is an outlined move, not grey text (and lint now reads the desktop CSS for grey text moves).
- Dec 15: a See all from a tick list says its name once (By channel, pipeline stages, reps, specialists).
- Dec 15: routine "Only …" filters no longer offered as moments in Starts.
- Dec 15: the rebuild runs again (capture scripts' old-session path; capture-chat.js syntax); foundation.js added.
None yet.
- (Dec 16, next item in the day session) Fit every chart's y axis gutter to its labels, as TeamBars now does: LensChart (MonthlyBars,
  MonthlyLine, PaceLine, ByKind via GeoCtx), the ARR chart (App.jsx gx), Company Health's (health.jsx x0 48). The Dashboard's open
  tiles and the phone's number pages still inset short labels ("$2M") up to ~14px off the edge. Then a lint check: a chart's
  widest y label starts within 2px of the text edge above it.
- (Dec 16, done) Every chart's y axis gutter fits its labels: TeamBars, LensChart's charts (FitAxis in open-charts), the ARR chart,
  Company Health's, ARR movement's two. Measured at 1024 and 2560 and on the phone: the widest label starts on the text edge.

- (Dec 16, done) The chat's top bar has no title (Seth: "i dont think we need anything"); lint 19 covers the chat again.

- (Dec 16) north-turns at 1024/2560 reports a different one-off stall or 8px snap almost every run (MessagePort / FrameRequestCallback
  script time): noise from frame timing, not the build. Make it repeat a failing open or close twice more and report it only if it
  fails again, so a real regression stands out. (The known 2560 sidebar snap repeats every run: a real one, still open.)


- Dec 17: source/src/agents-log.jsx is imported nowhere (only tools/behaviors.mjs names it), and nothing shows it. Delete it, or wire it back in.
- Dec 17: the phone's Customer Value tiles: "ceiling $5.50M · Under ceiling" and "pace $1.00M · $227K under" wrap their status onto a second line where the siblings hold one (on main too).
- Dec 17 (for the Agents walk): the Agents page frame is pure white with a 1px edge (main.main: rgb(255,255,255)) where Work's is 59% white, so lint calls it "a white box with an edge on a cream surface"; and at 2560 its leads' list (ul.agt-resp) ends 341px short of its row.
- Dec 21: lint for "the thing is the hero": on every file page (.fp) the work region (.fp-r) is wider than the words column (.fp-l), at 1024 and 2560; prove on 1678924 (a deck at 1024: slide 260px, comments 400px).
- (Seth, Dec 21 11:31, for tonight) Sidebar account: hovering the Beyonce row also highlights "Back to Turbo" above it. Each row's hover is its own.
- (done Dec 21, v38) The plan card's "Needs your eyes" keeps a row after it's done: it now ticks off and folds out.
- (done Dec 21, v38/v42) "Orin's list" opened on the Outbound chart: it now leads with the ranked list, its worth and the move.
- (Seth, Dec 21 13:56, for tonight) On a smaller window, opening the sidebar while in the chat puts the sidebar behind the chat: it should open over or beside it, never under.
- Dec 23: a chat's Topics in the side chat, and K over a chart whose tooltip is up: the bubble sits on the tooltip.
- **ARR bars start at $20M** (Dashboard "ARR movement"; found comparing real North, Dec 23): January ($25M) draws at a quarter of December ($40M) when it was about 60%. Real North copied it. Start at $0, or use the line when the change is the point. Seth to decide.
- Dec 23: Company Health heatmap: seven of our tiles say No target, No data or No pace. Leave out what has no data (asked of engineering in the same list).
- Dec 23 (Seth, using UAT's Avatar Studio): the studio throws a portrait away when its own check still finds something after one redo (`portrait_quality`, north-avatar-studio `lib/avatar-server.ts`), so the person gets nothing; show the last one with Try again unless a safety check failed. Its home film is 24 frames a second and judders; convert it to 60. The error page's main button sits on the right. All three are in the studio's repo, not here.

