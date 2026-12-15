# Backlog

What's been found and not fixed yet. Anything noticed while working on something else goes here, not into the current fix
(Seth, Dec 14). The overnight run (NIGHTLY.md) takes the "To fix" items top first; "Needs Seth" waits for his call.

Morning report: https://claude.ai/artifact/EpBvZif9osG1tGT9yo9URj ("North overnight"; read it, then publish each night's report to this same URL).

## To fix
- Phone parity: the phone's routine card (mchat.jsx RoutineCard) has Approve and Not now but no edit. Desktop edits what it
  does, how often, the day and the time. Waiting on Seth for the shape (see Needs Seth); the phone card also reads its own
  data (m.routine {t, d}) rather than the routine store, so it can't follow an edit made on desktop.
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
- The Ask bubble opens at the pointer and can cover the next tile's name (the product's placement, in the "Press K on a tile"
  film). Keep it, or open it where it never covers a neighbour's label?
- Phone routine edit: a page grown from the card (North's open) with desktop's fields (What it does, How often | Day | Time),
  Save navy and Cancel outlined at its foot. Build that, or another shape?
- Routine "Only" filters (deals over $20K, teams over 30 agents, Sales campaigns…) are out of Starts now. Add an "Only" menu
  to the edit, and what does its everything option say?
- A routine that's on shows "See this week's" (cream, no edge) beside "Turn off" (outlined). Is See this week's the main move
  (navy, per the Button group), or are both outlined?
- The routine offer says "third Monday you've asked Orin" twice: North's line above the card and the card's first sentence.
  Which one keeps it?
- A See all page says "All 10" twice: the eyebrow over the title ("North · All 10") and the list's heading. Which goes?
- "Its last 10 days" in the pre-mortem's Starts menu reads as a fragment beside "When a deal enters its last 5 days". Reword to
  "When a deal enters its last 10 days"?
- foundation.js's first read: 600 is used on every page but Work and Agents (20 to 40 uses: h2, h3, b), and section headings
  run at 15px on Work and team pages. DESIGN-RULES says 400 and 500, 14 and 13. Change the rule, or bring the pages to it?

## Done (day)
- Dec 14: token colours point at their tokens (code and CSS), pixel-identical; the tray grey has one name (it was "well" in the
  code while CSS --well is a different grey); tools/review/tokens.js guards it.

## Done overnight
- Dec 15: routine cards' Turn off is an outlined move, not grey text (and lint now reads the desktop CSS for grey text moves).
- Dec 15: a See all from a tick list says its name once (By channel, pipeline stages, reps, specialists).
- Dec 15: routine "Only …" filters no longer offered as moments in Starts.
- Dec 15: the rebuild runs again (capture scripts' old-session path; capture-chat.js syntax); foundation.js added.
