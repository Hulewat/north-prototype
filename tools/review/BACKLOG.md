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
- Flaky check: case-align.js --all once found no name on Crew opened from the Overview at 1680 (Dec 15); the rerun passed. Crew's
  page draws its name late; wait for the h1 rather than a fixed time.
- Leftover: capture-chat.js captures nothing since Dec 14 (every part moved to live rendering) but still drives the chat for
  about a minute each rebuild. Remove it from refresh.sh once nothing reads cap3.json (cards-to-system.py still opens it).

## Connect (one source, so one change reaches every copy; done in the day, biggest payoff first)
- Colours, what's left after Dec 14's pass (every token colour typed as a hex now points at its token: 221 in the code, 474 in
  the CSS; 11 pages compared pixel by pixel before and after, identical): `node tools/review/tokens.js` lists the rest. Two are
  still typed on purpose: paper #fefbf9 and ink #545454, because the phone redefines --paper and --ink (.nmc, .mx, .mwk: ink is
  #292929 there), so pointing them at the variable would change the phone's colours. Give the phone's its own names (--m-ink),
  then point these. 192 other colours (317 uses in the code, 520 in the CSS) are outside the system: #098486 ×52, #a9a9a9 ×43,
  #292929 ×30, #5f6b76 ×20, #f9f9f9 ×24, #7f9bb2 ×11 lead. Each becomes a token or snaps to one; a design call, so it's listed.
- The routine card is drawn three times: the desktop chat (routines.jsx), the phone chat (mchat.jsx) and the Agents tile
  (agents-team.jsx). They share the data; the wording and the edit don't (the phone card has no edit). Share the routine's
  sentence, its fields and its actions; each keeps its own layout.
- The composer (the box you type in) is written in three files: App.jsx, talk.jsx, agents-concept.jsx.
- Components with the same name defined in more than one file: 51 (Card ×5, Composer ×3, RoutineCard ×3, the rest mostly pairs:
  Face, Flag, FileCard, Goal, Huddle…). First count Dec 15; it must not go up. Some are different things sharing a name.
- The system page still draws two scenes by hand instead of recording the product: Topics and the Dashboard scene
  (design-system/case/index.html BUILD.topics, BUILD.dashboard).

## Needs Seth
- Your window width. The checks run at 1288 and 1680; if you work at another width, say it and it's added.
- Routine "Only" filters (deals over $20K, teams over 30 agents, Sales campaigns…) are out of Starts now. Add an "Only" menu
  to the edit, and what does its everything option say?

## Done (day)
- Dec 15 (Seth's answers to the overnight report): the phone's routine offer has × in its corner, Approve at its own width and
  Edit it, which edits it on the card; a routine that's on shows this week's draft on its card; North's offer is the card alone,
  no line over it; See all pages have no eyebrow; "When a deal enters its last 10 days"; the type rule follows the pages (15px
  section headings, 600 for names and figures); the Ask bubble stays as it opens. Also fixed: files.jsx threw "base is not
  defined" every 300ms once a file's host left the page.
- Dec 14: token colours point at their tokens (code and CSS), pixel-identical; the tray grey has one name (it was "well" in the
  code while CSS --well is a different grey); tools/review/tokens.js guards it.

## Done overnight
- Dec 15: routine cards' Turn off is an outlined move, not grey text (and lint now reads the desktop CSS for grey text moves).
- Dec 15: a See all from a tick list says its name once (By channel, pipeline stages, reps, specialists).
- Dec 15: routine "Only …" filters no longer offered as moments in Starts.
- Dec 15: the rebuild runs again (capture scripts' old-session path; capture-chat.js syntax); foundation.js added.
