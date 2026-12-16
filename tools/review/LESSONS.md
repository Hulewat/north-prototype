# Lessons: what Seth caught, and what now catches it

The goal (Seth, Dec 16): "The goal is to get to things like this. make it mobile view and we're good to go. i just check it ... so
i can see but the trust is there." Every correction Seth makes means a kind of mistake got past us. This log turns each one into a
check that would have caught it, and a sweep that fixes the same mistake everywhere else, so he never points at it again.

Each line: the date, what Seth said, the kind of mistake, why we missed it, what catches it now, and what the sweep found elsewhere.
The overnight run adds the day's lines ("Learn from the day" in NIGHTLY.md); the day session adds one whenever a correction lands.
A kind that comes back after it has a check means the check is wrong: fix the check, and say so here.

Kinds: on top (a layer under what it should cover) · on the edge (a block off the text edge the page keeps) · the same everywhere
(one part drawn differently on two pages) · rhythm (gaps too even, a hole, too tight) · said twice (a word the picture or the
next line already says) · North's own (a new version of something North has) · one line (a label, button or foot that wraps) ·
phone parity (desktop can do it, the phone can't) · state (a state nobody opened: scrolled, hovered, long, empty, a day later).

| Date | Seth said | Kind | Why we missed it | What catches it now | Sweep |
|---|---|---|---|---|---|
| Dec 16 | the title's tooltip "appears behind" the tabs | on top | lint never opened the tooltip; a filter added that morning skipped covered text | lint 15: every open layer is on top at 9 points (lint opens the title's tooltip) | none elsewhere |
| Dec 16 | "is this our tool tip" | North's own | a glass box was made instead of looking for desktop's .mo-tip | REVIEW: find the product's own before making one; overnight "Made again" | phone tooltip now .mo-tip |
| Dec 16 | "shouldnt this be centered" (a chart's key) | the same everywhere | the key was checked on one page, never against the others | lint 16: every key centred under its plot | team pages' keys (4 charts) |
| Dec 16 | "why is there so much space" (64px one-line rows, name riding high) | rhythm | row height was never compared to its content | lint 17: a one-line row ≤ 56px, name level with its figure | breakdowns, renewals, week lists |
| Dec 16 | jammed, then "so evenly so you can't tell what goes with what" | rhythm | gaps were set one by one, not as groups | lint 18: no gap over 48px; DESIGN-RULES: grouped steps | the Detail page |
| Dec 16 | "behind doesn't need to be there you can see on the chart" | said twice | said-twice only looked for repeated names | REVIEW: a word the chart beside it already shows | goal pages |
| Dec 16 | "this should be shorter" (a read restating the stats) | said twice | nobody compared the read with the stats under it | REVIEW: a read says only what the figures don't | every channel's read |
| Dec 16 | "By channel" without "· 154 demos in October" | said twice | the page already says October | DESIGN-RULES: a breakdown names itself once | the channel chart |
| Dec 16 | "this isnt even aligned the graph to everything else" | on the edge | every chart used a fixed 44px gutter; nothing measured the axis against the text edge | lint 20: a chart's widest y label starts on its box's edge | every chart: open tiles, ARR, Company Health, ARR movement |
| Dec 16 | "the numbers should be at the top ... above the graph" | rhythm | order was desktop's habit, never asked | DESIGN-RULES: figures, then the chart they come from | breakdowns, desktop and phone |
| Dec 16 | "remove the logo. it throws off everything" | on the edge | the logo pushed the read off the edge; no check measured a block's first word | DESIGN-RULES; overnight edge sweep | every North read |
| Dec 16 | "we dont need this headline on scroll and its not even centered" | said twice | nobody scrolled the page and looked at the bar | lint 19: no title in the phone's top bar | Your Day and Work |
| Dec 16 | "today and oct 31 would be on top of each other" | state | the sample date never puts today near the month's end; labels 4px apart weren't counted as touching | `?today=N` draws the month as of any day; lint "pace at month end" opens it at day 30; lint 13 counts labels under 6px apart as touching | Today wins, a date it would touch gives way, every day of the month |
| Dec 16 | "this is broken at the top" (title under Back when scrolled) | state | lint scrolls but never looked at what passes under Back; the title's z-index (for its tooltip) lifted it out of the scroll | lint 21: a scrolled page has its band and scrolls as one layer under Back | every page you go into on the phone (.nmc-full: numbers, goals, decisions, full charts) |
| Dec 16 | "how do you choose the date range" | phone parity | parity was checked by eye; nobody asked what a chart's window is | the window menu on every monthly chart, phone and desktop, from real history; lint opens it at 12 months | the Dashboard's tiles and the phone's number pages |
| Dec 16 | "we dont need lines for the breakdown just the total ... that line doesn't need to be full width" | the same everywhere | the phone list took the phone's row (with hairlines) without looking at desktop's, which has none | DESIGN-RULES: a list that adds up is a receipt; overnight 1c compares a phone part with its desktop twin | every phone list with a total |
| Dec 16 | never a stroke on a focused field ("never ever") | the same everywhere | focus was never put in | focus.js | every field |
| Dec 16 | square keys, the random line, a tile's foot on one line, Back too high, the meeting's boxes | the same everywhere / rhythm | the phone was built page by page | lint 14, lint 9, --sat, DESIGN-RULES "Phone" | every phone page |
| Dec 16 | "these tool tips are different than the chat tooltips why aren't they the same?" | North's own | this morning's fix took desktop's older .mo-tip, not the one the chat uses; three tooltip styles had grown (chart .tip, .mo-tip, the Agents navy glass) | lint: every role="tooltip" is a .tip; DescTip is the one description tooltip | phone number pages, desktop tiles, Company Health tiles, the Agents scene |
| Dec 16 | "too long of description" | said twice | descriptions carried caveats and the goal's own amount; team reads ran four lines | lint: descriptions one sentence under 90 characters, team reads under 120 | all 29 descriptions, all 6 team reads |
| Dec 16 | "can we make all the dropdowns when its on a cream bg cream?" | the same everywhere | lint's "white box with an edge" check only runs on the phone; the new window menu took Drop's white on a cream tile | --dd-fill on every cream surface; overnight: run lint's surface checks on desktop too | the window menu, its list, the chat's and the goal card's menus |
| Dec 16 | "this can be tighter ... just make everything the same weight and size ... title should be what moved sept to oct and the underneath should be total or difference" | the same everywhere | the receipt mixed four weights (500, 600, 600, 900: a bold inside a bold) and named its total with an arrow | DESIGN-RULES: a receipt is one type; overnight foundation.js counts weights per component | the phone's number pages; desktop's heading reads "What moved Sep to Oct" too |
| Dec 16 | "thinking through what we are actually showing them and how to contextualize everything" | meaning | checks measured how things look, never what a number means: a forecast the chart never drew, a list that didn't land on its number, a chart of zeros, a target named "this month" on a December plan | DESIGN-RULES "Every number carries its context"; REVIEW meaning question; overnight 1c meaning pass | goal: Nov/Dec drawn to $38.94M; Total ARR, NRR, Felix: bridges from September to the headline; spend and goal counts: the 10 channels; every target names its period |
