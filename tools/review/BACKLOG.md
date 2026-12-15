# Backlog

What's been found and not fixed yet. Anything noticed while working on something else goes here, not into the current fix
(Seth, Dec 14). The overnight run (NIGHTLY.md) takes the "To fix" items top first; "Needs Seth" waits for his call.

Morning report: https://claude.ai/artifact/EpBvZif9osG1tGT9yo9URj ("North overnight"; read it, then publish each night's report to this same URL).

## To fix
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
- Leftover: capture-chat.js captures nothing since Dec 14 (every part moved to live rendering) but still drives the chat for
  about a minute each rebuild. Remove it from refresh.sh once nothing reads cap3.json (cards-to-system.py still opens it).
- The closed Answer part (Chat) plays its answer again as it comes to rest, and now and then it's framed again when the answer
  finishes (5 to 125px, a second after it shows). Frame it on the finished answer from the start. Found Dec 15 by case-motion.

## Connect (one source, so one change reaches every copy; done in the day, biggest payoff first)
- Colours: one left typed on purpose, ink #545454 in the CSS, because the phone redefines --ink as #292929 (.nmc, .mx, .mwk).
  Point the phone's rules at --black (#292929, now a token) instead of redefining --ink, then point #545454 at --ink.
- The routine card is drawn three times: the desktop chat (routines.jsx), the phone chat (mchat.jsx) and the Agents tile
  (agents-team.jsx). They share the data; the wording and the edit don't (the phone card has no edit). Share the routine's
  sentence, its fields and its actions; each keeps its own layout.
- The composer (the box you type in) is written in three files: App.jsx, talk.jsx, agents-concept.jsx.
- Components with the same name defined in more than one file: 51 (Card ×5, Composer ×3, RoutineCard ×3, the rest mostly pairs:
  Face, Flag, FileCard, Goal, Huddle…). First count Dec 15; it must not go up. Some are different things sharing a name.
- The system page still draws two scenes by hand instead of recording the product: Topics and the Dashboard scene
  (design-system/case/index.html BUILD.topics, BUILD.dashboard).

## Needs Seth
- Routine "Only" filters (deals over $20K, teams over 30 agents, Sales campaigns…) are out of Starts now. Add an "Only" menu
  to the edit, and what does its everything option say?

## Done (day)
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
- Dec 15: routine cards' Turn off is an outlined move, not grey text (and lint now reads the desktop CSS for grey text moves).
- Dec 15: a See all from a tick list says its name once (By channel, pipeline stages, reps, specialists).
- Dec 15: routine "Only …" filters no longer offered as moments in Starts.
- Dec 15: the rebuild runs again (capture scripts' old-session path; capture-chat.js syntax); foundation.js added.
