# Backlog

What's been found and not fixed yet. Anything noticed while working on something else goes here, not into the current fix
(Seth, Dec 14). The overnight run (NIGHTLY.md) takes the "To fix" items top first; "Needs Seth" waits for his call.

Morning report: https://claude.ai/artifact/EpBvZif9osG1tGT9yo9URj ("North overnight"; read it, then publish each night's report to this same URL).

## To fix
- Routine cards: "Turn off" is a grey text move (`rt-b is-q`), which reads as disabled (lint's grey-move rule). The edit's
  Cancel became an outlined move on Dec 14; Turn off didn't. routines.jsx, every on-state.
- Now and then a page error, "Failed to execute 'removeChild' on 'Node'", during case-turns (seen at 1440 and 2560, Dec 15;
  it was there before the one transition too). It comes from React inside a part's own page (bundle.js MD < vd < MD, React's
  commit removing a node): something outside React moves or removes a node React still owns in that part's frame (the system
  page lays out versions and placements inside parts). Find which, and stop it touching React's nodes.
- The closed Answer part (Chat) plays its answer again as it comes to rest, and now and then it's framed again when the answer
  finishes (5 to 125px, a second after it shows). Frame it on the finished answer from the start. Found Dec 15 by case-motion.
- Phone parity: the phone's routine card (mchat.jsx RoutineCard) has Approve and Not now but no edit. Desktop now edits what it
  does, how often, the day and the time.
- A routine's "Starts" menu offers filters as if they were moments: "Only deals over $20K", "Only teams over 30 agents",
  "Only Sales campaigns", "Only email sequences", "Only promises to customers" (routines.jsx SEED whens). They're a separate
  "Only" choice, not when it starts.
- The channel "See all" view says "By channel" twice: its title and its chart's title. teams.jsx channelView.

- Leftovers (Dec 15): on the system page, the K bubble's subject line (its caption, under(), follow's subject and the .kc-t
  topic line) is unused now that the bubble has no subject. Remove it.
- The product's own bubble (chat.jsx) has the same pull: pointing at a chart while asking anything gets that chart's explanation
  first (the onChart line). Seth kept the point-and-ask move for North; whether a general question asked over a chart should
  still be answered about the chart is his call. Needs Seth.

## Connect (one source, so one change reaches every copy; done in the day, biggest payoff first)
- Colours: one left typed on purpose, ink #545454 in the CSS, because the phone redefines --ink as #292929 (.nmc, .mx, .mwk).
  Point the phone's rules at --black (#292929, now a token) instead of redefining --ink, then point #545454 at --ink.
- The routine card is drawn three times: the desktop chat (routines.jsx), the phone chat (mchat.jsx) and the Agents tile
  (agents-team.jsx). They share the data; the wording and the edit don't (the phone card has no edit). Share the routine's
  sentence, its fields and its actions; each keeps its own layout.
- The composer (the box you type in) is written in three files: App.jsx, talk.jsx, agents-concept.jsx.
- The system page still draws two scenes by hand instead of recording the product: Topics and the Dashboard scene
  (design-system/case/index.html BUILD.topics, BUILD.dashboard).

## Needs Seth
- The Ask bubble opens at the pointer and can cover the next tile's name (the product's placement, in the "Press K on a tile"
  film). Keep it, or open it where it never covers a neighbour's label?

## Done (day)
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
None yet.
