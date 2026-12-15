# Backlog

What's been found and not fixed yet. Anything noticed while working on something else goes here, not into the current fix
(Seth, Dec 14). The overnight run (NIGHTLY.md) takes the "To fix" items top first; "Needs Seth" waits for his call.

Morning report: https://claude.ai/artifact/EpBvZif9osG1tGT9yo9URj ("North overnight"; read it, then publish each night's report to this same URL).

## To fix
- Routine cards: "Turn off" is a grey text move (`rt-b is-q`), which reads as disabled (lint's grey-move rule). The edit's
  Cancel became an outlined move on Dec 14; Turn off didn't. routines.jsx, every on-state.
- Phone parity: the phone's routine card (mchat.jsx RoutineCard) has Approve and Not now but no edit. Desktop now edits what it
  does, how often, the day and the time.
- A routine's "Starts" menu offers filters as if they were moments: "Only deals over $20K", "Only teams over 30 agents",
  "Only Sales campaigns", "Only email sequences", "Only promises to customers" (routines.jsx SEED whens). They're a separate
  "Only" choice, not when it starts.
- The channel "See all" view says "By channel" twice: its title and its chart's title. teams.jsx channelView.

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
- The system page still draws two scenes by hand instead of recording the product: Topics and the Dashboard scene
  (design-system/case/index.html BUILD.topics, BUILD.dashboard).

## Needs Seth
- Your window width. The checks run at 1288 and 1680; if you work at another width, say it and it's added.
- The Ask bubble opens at the pointer and can cover the next tile's name (the product's placement, in the "Press K on a tile"
  film). Keep it, or open it where it never covers a neighbour's label?

## Done (day)
- Dec 14: token colours point at their tokens (code and CSS), pixel-identical; the tray grey has one name (it was "well" in the
  code while CSS --well is a different grey); tools/review/tokens.js guards it.

## Done overnight
None yet.
