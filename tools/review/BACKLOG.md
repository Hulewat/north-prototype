# Backlog

What's been found and not fixed yet. Anything noticed while working on something else goes here, not into the current fix
(Seth, Dec 14). The overnight run (NIGHTLY.md) takes the "To fix" items top first; "Needs Seth" waits for his call.

Morning report: https://claude.ai/artifact/EpBvZif9osG1tGT9yo9URj ("North overnight"; read it, then publish each night's report to this same URL).

## Tonight (Seth, Dec 16, 12:24: "Add to tonight"). Do these first, in this order, before the "To fix" list
1. Ship the Dec 16 overnight branch first. Seth said it: merge `overnight/2026-12-16` into main (built files: take main's, then
   rebuild), run the checks, publish the prototype and the system (CLAUDE.md, "When a component changes"), write published.txt.
   This one time the run pushes to main and publishes to the live links. Tonight's own fixes then go on a new branch as usual.
2. The system page under 1100 wide scrolls inside a scroll: the side panel (the agents' file, or a part's notes) drops under the
   page, so the window scrolls to reach it while the page above scrolls in its own 520px box (Type at 1024: 2133 tall in 520).
   Seth's call: keep the side panel on the right down to 1024 at 260px (the page gets about 568). Then case-scroll.js counts
   the nested scroll as a failure at every width (drop its "known" exception), and case-align runs clean at 1024 on every page.
3. Desktop's open tile at 1024 is broken (before Dec 16 too): the side panel keeps 420px, the chart gets about 230px, its tabs ride
   over the title and its key stacks. The side panel scales with the tile (or stacks under the chart below about 900px), and the
   chart draws at its real width.
4. At 1024 the Dashboard's ARR card and the ARR movement page scale a 1079-wide viewBox down to about 620px: axis and month labels
   come out about 6px, and the Dashboard card has a hole above its plot. Draw them at their real width (as GeoCtx charts do) so
   type stays 11px at every width. Then a desktop check at 1024: no chart label under 9px, as lint's check 5 does on the phone.
5. lint's surface checks (white box with an edge, pills, grey moves) read only the phone. Give lint a desktop pass at 1024 and
   2560 over the Dashboard (a tile open), Company Health, ARR movement and a file page, so a white dropdown on a cream tile is
   caught there too. Prove it on a build from before --dd-fill (LINT_FILE). Start from the day's sweep: every visible dropdown on
   every desktop page (and a filter bar docked in the top bar) with its fill and the surface under it; a white one on cream fails.

## To fix
- The narrow desktop (561–960 wide) is now what anyone shrinking a window sees (Dec 16), but nothing checks it: turn() steps
  aside below 960, and north-turns, lint and case-align never open it. Seen at 960/800/600: the foot bar's fade sits over the
  last card. Add 800 to the day checks and every width down to 561 to `--all`.
- The narrow desktop (561–960) still carries the old phone-width rules: Company Health hides its heatmap and scoreboard below
  960 (shell.html `.ch-co .ch-hm, .ch-co .ch-sb { display: none }`), from when the phone app took over there. Show them.
- Now and then a page error, "Failed to execute 'removeChild' on 'Node'", during case-turns (seen at 1440 and 2560, Dec 15;
  it was there before the one transition too). It comes from React inside a part's own page (bundle.js MD < vd < MD, React's
  commit removing a node): something outside React moves or removes a node React still owns in that part's frame (the system
  page lays out versions and placements inside parts). Find which, and stop it touching React's nodes.
- Idea, yes (Dec 15): a routine shows it's earning its keep. Under "Routine · on", one line from its last run read from the
  routine's runs (when it was drafted, who it was shared with, how many opened it); three runs nobody opened turn the line into
  the offer to turn it off. Desktop card, its Agents tile and the phone.
- Idea, yes (Dec 15): skip one run instead of turning it off. Beside Turn off, the next run named with Skip it; skipping says
  what happens instead ("Orin won't draft Dec 21's; back on the 28th") with Undo. Same snooze language as Not now.
- Idea, yes (Dec 15): the offer brings in whoever asks for the same thing ("Jordan asks Orin for this too. Make it one routine
  for both of you?"); approved, it drafts once and reaches both, private to each until shared. Needs a sample second asker.
- Phone routine edit, the rest: the card edits what it does (Dec 15); desktop also edits when. The phone card keeps its own copy
  ({t, d}, no when) rather than the routine store, so give it the store's routine first (see Connect), then How often | Day | Time.
- The deck-review routine, once on, still says "See the comments" as a button; the sync doc shows its draft on the card now
  (Seth, Dec 15). Show the deck with its comments the same way?
- Flaky check: case-align.js --all once found no name on Crew opened from the Overview at 1680 (Dec 15, before the checks moved to 1024 to 2560); the rerun passed. Crew's
  page draws its name late; wait for the h1 rather than a fixed time.
- The closed Answer part (Chat) plays its answer again as it comes to rest, and now and then it's framed again when the answer
  finishes (5 to 125px, a second after it shows). Frame it on the finished answer from the start. Found Dec 15 by case-motion.

- One transition, the rest of North (Dec 15; the day did pages, Ask North, ⌘K, conversations, New, file pages and the file
  beside the talk): the chat stepping between full, docked and popped out (shift() morphs, not turn()); a file opened as a
  centred window over its veil (FileModal without page); a file in Home's conversation card (gw-in host, not yet walked by
  north-turns.js); the phone (turn() steps aside under 960px and in North Mobile).
- Now and then at 2560 a React render (about 100ms of scripts, the scheduler's MessagePort task) lands while a task page grows
  out of its row on Work (north-turns.js: "stalls while it fades"). Seen once in four runs; find what renders a beat after the
  page mounts and hold it until the grow is done. Dec 16, the same flow once: "page vanishes at once (681ms, it was at 0.54)",
  the Work page under it cut while still half seen; 1 run in 6 (the full suite, not alone). Likely turn.js under() judging the
  page covered before the grow covers it.
- The sidebar's fold to its rail (a question asked from a page opens the chat full and folds the sidebar): its collapse button
  jumps 8px in one frame, from its place in the header to position absolute, left 4px (shell.html .is-rail .side-head
  .ibtn:last-child; only `right` is transitioned). Seen by north-turns.js at 2560, Dec 15. Pre-existing.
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
- Settings' crew levels, on hold (Seth, Dec 16: "it still needs to be thought out"). Open: levels count volume, so someone who
  doesn't use an agent (not in sales) can't move and it reads against them; levels 2 to 4 unlock nothing. Proposed, not agreed:
  only the agents that work for your seat, one unlock each ("works without asking"), measured on the last 20 drafts OK'd as
  written, and a row that opens that agent's record in place (its drafts, what you changed, Stop asking at the top). Today's
  rows are a readout with the level in the hover, no click.
- The Ask bubble opens at the pointer and can cover the next tile's name (the product's placement, in the "Press K on a tile"
  film). Keep it, or open it where it never covers a neighbour's label?

## Done (day)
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

## Done overnight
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


