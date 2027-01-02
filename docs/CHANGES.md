# What changed in North since the first handoff

For engineering, and for the agent you hand this repo to. There have been two handoffs:

- **Nov 18:** the repo's first commit, `64de8b0`: the prototype and `HANDOFF.md`.
- **Dec 2:** `f977558`. Its reference pack (screenshots and computed styles of every page and key state, desktop and phone) is
  on the `handoff-2026-12-02` branch.

Since Nov 18, main has taken **1005 changes** (merges aside): 217 up to the Dec 2 handoff and 788 since. 637 of them are in the
product (`source/src`); the rest are the design system, the checks and the docs. This page is up to date with main as of
**Jan 1, 2027**.

**How to use this page.** It tells you what's new and where to look. It is not the spec. That is
[`HANDOFF.md`](../HANDOFF.md), rewritten from the code on Dec 18 and kept honest by `tools/review/doccheck.js`. The why behind
every call, dated and quoted, is in [`DESIGN-RULES.md`](../DESIGN-RULES.md). That file began on Dec 3, after both handoffs, so
read all of it. Every commit message says what changed, where and why.

## Everything, listed

These four pages are written from git history by `tools/review/changes.mjs`, so nothing is left out and nothing drifts.
`tools/ds/refresh.sh` rewrites them on every ship.

| Page | What's in it |
|---|---|
| [`changes/DAYS.md`](changes/DAYS.md) | Every change, day by day from Nov 18 to today. Each line says what the change touched (product, rules, spec, design system, checks), and each day says what was published. |
| [`changes/RULES.md`](changes/RULES.md) | Every rule in DESIGN-RULES.md (282), with when it came in and when it last changed. Every change to the rules and to HANDOFF.md, with the sections it touched. |
| [`changes/COMPONENTS.md`](changes/COMPONENTS.md) | Every component the design system shows (43), where it lives in the code, and every change to it, with the Dec 2 handoff marked. Then every source file, ranked by how much it changed. |
| [`changes/TOKENS.md`](changes/TOKENS.md) | Every token (107), with its value and each change (was → now). Every timing (177) and its changes. |

GitHub has no tags for this repo, so use these hashes:

```
git log --reverse --no-merges 64de8b0..main -- source/src     # every product change since the first handoff, oldest first
git log --reverse --no-merges f977558..main -- source/src     # ... since the Dec 2 handoff
git log --reverse -- DESIGN-RULES.md HANDOFF.md               # every change to the rules and the spec
git diff f977558 main --stat -- source/src                    # what moved since Dec 2, by file
```

## Between the handoffs (Nov 18 to Dec 2)

If you built from the Nov 18 handoff and missed the Dec 2 one, these came in between.

| What | Where it lives |
|---|---|
| **Your Day's calendar and meetings.** The calendar runs to the card's edges and opens on 5 Day. A meeting opens in place: its block grows and the recap staggers in. People, the transcript and previous meetings sit under its title, with your tasks first. North's read of the day is the page's title. | `meetings.jsx` |
| **The chat moves as one thing.** It docks beside the page and goes full screen without a gap showing through. Asking from a page always starts a new conversation. | `chat.jsx` |
| **Ask North is a page**, with its own start screen. ⌘K opens it. | `chat.jsx`, `App.jsx` |
| **Work.** In Progress shows the top three, then Show all. Tiles show the step each job is on. | `work.jsx` |
| **Agents.** The team stands on the page. The org chart was rebuilt from Seth's Figma: department holders, and a hover that opens to the side. | `agents-team.jsx`, `roster.js`, `team-art.js` |
| **North Mobile's first build:** chat, Home, Work, ARR movement, decisions and the menu, with one way of opening every view. | `mobile.jsx`, `mchat.jsx`, `mhome.jsx`, `mwork.jsx`, `marr.jsx`, `mday.jsx`, `medit.jsx`, `mmotion.js`, `mtune.js` |
| **ARR movement and Company Health.** One filter per question, a conventional date range picker, and the score as a ring. | `arr.jsx`, `health.jsx`, `daterange.jsx` |
| **One segmented control everywhere.** Every page has 64 on both sides. | `App.jsx`, `shell.html` |

## The big ones since Dec 2 (read these first)

| # | What | Where it lives | Spec |
|---|---|---|---|
| 1 | **One transition.** Every page, Ask North, ⌘K, a conversation and a file page open and close through one function: the whole region fades out, changes unseen, fades in together. Nothing pops, stalls or snaps. | `turn.js` | §3.1 |
| 2 | **The hierarchy: North's foundation.** Words by role (`--words` graphite, `--detail` slate, `--label` mute, `--move` navy, navy only for what you can act on), type by role (`--type-page`, `-section`, `-row`, `-detail`, `-figure`), and space in three steps you can see. Every page wears it. | `hz.js`, `:root` in `shell.html`, tokens.json | §1 |
| 3 | **North Mobile is its own app**, not the desktop squeezed: chat, Your Day, Dashboard, Work, the six team pages, Company Health, Agents, Settings, meetings, calls and needs, each built for the phone with desktop's capabilities. It takes over at 560 wide and under, or on a phone. | `mobile.jsx`, `m*.jsx` | §7 |
| 4 | **The narrow desktop (561–960)** is the desktop on its 64px rail. The rail's button slides the whole sidebar out over the page, as Linear does (Dec 19). Type never grows as the window narrows. | `chat.jsx` `syncRail`, `sideOver` | §5 |
| 5 | **Team pages: same bones, each team's own heart.** Each page has the team and its people, North's read, Q4 goals as the Dashboard's goal tiles, the one thing that team lives by, rows that open their breakdown, files, tools, and See all N. The teams are Sales, Marketing, Onboarding, Customer Value, RevOps, and Product & Eng. Deals open as their own page. | `teams.jsx`, `dept.jsx`, `team-roster.js` | §6 |
| 6 | **Work: see it before you OK it.** What needs you, a job in progress and a file each open as a page (the sidebar folds to its rail, as the chat does). The need page is the call page's twin: who asks, the thing itself (a clip plays in place), one move, and Not now. | `files.jsx`, `work.jsx`, `mmeet.jsx` | §6, §7 |
| 7 | **Asking North.** Only K points (a bubble at the cursor names what you're on); ⌘K, the Ask row and typing anywhere just ask. Answers come from the page's own numbers and end in a move only when something real is waiting. **Say the verb, North brings the rest:** "set up a meeting about this", "remind Paul to…" and "tell Lisa…" work from anywhere. | `chat.jsx`, `asks.jsx`, `booked.js` | §6, DESIGN-RULES "Say the verb" |
| 8 | **Settings** (new, desktop and phone): you and your avatar (it links to Avatar Studio, its own app: [`Hulewat/north-avatar-studio`](https://github.com/Hulewat/north-avatar-studio), private), your crew, what agents do without asking, what reaches you, and connected apps. | `settings.jsx`, `msettings.jsx` | §6, §7 |
| 9 | **Routines.** A routine belongs to its owner and is personal: it shows on their Agents page, can be shared with their team, and North never tells anyone who else uses one. North offers one in the chat at the moment it would help, with Approve and Edit (North's outline button). | `routines.jsx`, `agents-team.jsx` | DESIGN-RULES "Agents" |
| 10 | **Charts.** One palette (the navy family, salmon only for pace and target, berry for alert, sea for positive). Every chart is live, with hover detail everywhere. Monthly charts have their window (3, 6 or 12 months, or year to date), the pace chart always shows Today, there is one tooltip, and axis gutters fit their labels. | `open-charts.jsx`, `visuals.jsx`, `gauge.jsx`, `lib.js` | §4 |
| 11 | **Forms.** One Field: the name sits inside the box and steps up when you click in. Its kinds are email, phone (with country codes) and select. Used first to add someone to a deal's Their side. | `forms.jsx`, `field.jsx` | §2.7 |
| 12 | **Every timing in one file.** Motion values come from `motion-spec.js` (written out as `motion.json`), never typed in a component. | `motion-spec.js`, `motion-default.js` | §3.2 |
| 13 | **Saying it to what needs you** (Dec 20). "Next", "do it", "not now" and "back" work every list of what needs you, said or typed, desktop and phone. "Take care of these" plans the lot (who'd take each, what's still yours) as one card, then hands them off on one OK. | `needs-voice.js`, `asks.jsx` `PlanCard` | §2.9, §3 |
| 14 | **The day handed off and checked off** (Dec 21). The plan is two cards: what North takes care of (who'd take each, Hand off all N, then In progress) and Needs your eyes, whose rows open their thing as a page, OK, then tick and fold out of the list (Undo puts them back). A card's rows come on one after another. A finished job's page leads with what to do and what it's worth: Rank Sam's demo list says call the top five ($125K, 28% of Outbound's gap), shows each prospect's ARR as bars, lists the 14, and carries "Send Sam the list" on its title's line (the brokerages are sample). | `asks.jsx` `PlanCard`, `SAY_OFF`, `CardEnter`; `files.jsx` `OkGo`; `agents-concept.jsx` `RankChart`, `RankList`, `RankGo` | §6 |
| 15 | **One sidebar, one top line** (Dec 21). The sidebar: Ask North, Your Day, Dashboard, Work, More (Agents, Company Health, ARR movement, Teams); your chats as Direct messages and North; you (Settings, Mobile view, Back to Turbo). One fold. Every page's top bar and the chat's head are 48 and centre on the sidebar's North row. A page you act on comes from half its width with a fade; the toast sits over the chat bar; the conversation feathers out above it. | `App.jsx` `NAV`, `Account`; `chat.jsx` `ChatsRail`, `ChatTitle`; `.topbar` in `shell.html` | §5, §6 |
| 16 | **Talking with North** (Dec 21). A question asked out loud is answered out loud: North's mark and words in the voice bar, the browser's own voice. The plan card writes what North says from its own data (how many, who takes what, and its recommendation for each item that needs you) and lights each part as it's said, then the bar listens for your reply: "go ahead", "just hand them off", "OK the visuals", "end on One ask", "not now"; it keeps listening when North asked you something. Any other answer asked out loud says its first two sentences. You can cut in (the voice button, ⌃, a tap on the bar) and "undo that" puts back what the last voice answer cleared. The preview has no microphone: there you type into the voice bar, and Play example runs it all. | `voice.jsx` `VoiceLayer` (`play`, `listenFor`, `cutIn`, `VOICE_BRIEF`); `asks.jsx` `PlanCard` (`brief`, `recOf`); `chat.jsx` `Answer` | §2.9 |
| 17 | **The phone catches up** (Dec 21). Talking with North in the phone's ask bar; Needs your eyes checking off from the phone; the closing slide picked from a carousel with a check; a ranking's page leading with what to do and holding Send Sam the list at its foot; the system's toast over the foot; the menu's Direct messages and North; card rows coming on in turn. Desktop: the sidebar over a narrow window now comes out over the chat too. | `mchat.jsx` `ReplyBar`, `ToastHost`, `AskFoot`; `mmeet.jsx` `PickStrip`; `mwork.jsx` `JobPage` | §7 |
| 18 | **A quieter shell** (Dec 22). The sidebar's first row is Chat (was Ask North) and always starts a new chat; K, or typing, keeps you in the one you're in, its field ready. More pops out of the sidebar's edge with Search, Agents, Company Health, ARR movement and the teams. Direct messages and North fold under their names, a folded name carrying its unread count, and opening a conversation reads it. Search (More, ⌘F) opens in the middle of the page and finds names, people and what was said. Your Day lists only what needs you; the rest is in the hand-off card, on the phone too. A page over the conversation rises from below and its chart starts as it comes up; the ranked list runs biggest first with one-style tips. Beyonce has an avatar. | `App.jsx` `Sidebar`, `newAskChat`; `chat.jsx` `ChatsRail`, `FindChats`, `api.here`; `goals.jsx` `NeedsYou`; `mchat.jsx` `Calls`; `turn.js` `over`; `agents-concept.jsx` `RankChart`; `photos.js` `BUSTS` | HANDOFF 3.1, 3.2, "The sidebar", "Ask North (chat)", "Your Day" |
| 19 | **How North answers** (Dec 23). Answer first, one chart that shows it, then the one thing to do; no report, no suggested questions, no box or dots around a chart in the full chat; a chart's tooltip and K open the same small bubble; a table's row does nothing; a new chat starts empty; one lit row in the sidebar. With it, the rules for picking a chart. | `chat.jsx` `summon`, `shell.html` `.cc.is-flat`; `DESIGN-RULES.md` "How North answers", "Picking a chart" | 4.3 |
| 20 | **A call you can try** (Dec 23). Three calls open as something you try before you decide (Getting to $40M, Move Sam back to Outbound, How many AEs to hire): the headline is the number, every choice changes the chart in place, one navy button hands it over. Sample data. | `tryit.jsx`, `tryit-motion.js`, `motion-spec.js` `tryIt` | 4.4 |
| 21 | **Work that comes back** (Dec 24). A deck you ask for returns to the same chat as the slide it couldn't finish, with the one question only you can answer; say a name and it fills in, in the chat and in the deck. A plan you go with returns two weeks on: the same card, each move beside what you picked it for, and one button that swaps the one that's behind. Sample data. | `latedeck.js`, `files.jsx` `DeckCard`, `tryit.jsx` `startLater`, `motion-spec.js` `deck` | 4.4, 4.5 |
| 22 | **The right chart for each question** (Jan 1, v60). Nine charts changed from the strip of ticks to the one that answers their question. **Team pages:** pipeline by stage, account executives (against quota), onboarding's steps and customers per specialist (against a full load) are North's bars; RevOps' data to fix is rows with Fix. **North's answers:** SMB renewals and What closed are rings, Expansion win rate is the ruler, Path to $40M is the chart you can try, with the plan on it. Sellers are one purple (no green for over quota). Pointing at a bar makes the others a paler shade of their own colour, never grey: that's the grain filter, so copy it again (`#grain`, `#grainLite`). Clicking a team's bar opens it; it was opening Ask. A specialist's full load is 20 to 30 customers (`FULL_LOAD`, `FULL_TOP`; v60 had a sample 12). | `teams.jsx` `OpenBars`, `mteam.jsx` `Rowed`, `chat.jsx` `ANSWERS`, `RingPlot`, `open-charts.jsx` `Bars` `fig`, `lib.js` `ringFmt`, `App.jsx` `#grain` | 4.3 |
| 23 | **Expansion win rate is one chart** (Jan 1, v61). The Dashboard's board draws it on the ruler, as the answer does; the two rings (`WinRings`) are gone from the code and the design system. What closed's three purples stand further apart (`lib.js` `PURPLES`). | `visuals.jsx` `WinRuler`, `WIN_RULER`, `lib.js` `PURPLES` | 4.2 |

## Rules that change how things look everywhere

- **One status per number** (`lib.js` `STATUS`): a number keeps the same colour on every page, and a number over its ceiling reads as off (berry). **One red:** `#9b1b5a`.
- **Buttons:** navy, or North's outline (navy words, a thin navy ring, no fill). The main move sits on the left, sub-moves and icons on the right, on one centre line. They always stay on one line, 8px apart.
- **On the phone, a card's one move is its foot band**: navy words on the left, a glyph on the right. Not now is the outline button, and it always snoozes, never dismisses.
- **Text:** nothing under 11px. Never an orphan (`text-wrap: pretty` and `balance`). Long content is cut with an ellipsis and opens whole in the one tooltip (`longtext.jsx`).
- **Only what's drawn takes a tap** (Dec 19): a floating control's box never swallows taps meant for what's beside it.
- **Wide monitors:** each page keeps one content width, centred in its panel.

Every rule, with its date, is in [`changes/RULES.md`](changes/RULES.md).

## New files

| File | What it is |
|---|---|
| `turn.js` | the one transition (above, #1) |
| `hz.js` | the hierarchy layer: `useHierarchy()` puts `html.hz` on a page while it's open |
| `teams.jsx`, `team-roster.js` | what each team runs on, and who is on each team at Fello's size (sample names; fill from the HR system) |
| `settings.jsx`, `msettings.jsx` | Settings, desktop and phone |
| `mteam.jsx`, `mhealth.jsx`, `magents.jsx`, `mmeet.jsx` | the phone's team pages, Company Health, Agents, and meetings, calls and needs |
| `asks.jsx`, `booked.js` | Say the verb: meetings, tasks and messages asked for anywhere, and one store of the meetings North books, on every calendar |
| `forms.jsx` | the Field and its kinds |
| `latedeck.js` | the late-stage deck: its slides, its one question, and what counts as an answer |
| `grow.jsx` | every field you write a sentence in: one line, then it grows down (comments, notes, answers, what to change) |
| `gauge.jsx` | a metric against its pace, drawn as the chat's ring (reports in Work) |
| `longtext.jsx` | long content cut, with the rest a click away |
| `motion-spec.js`, `motion-default.js` | every timing, and the settings parts drawn on their own read |
| `heavy.js` | `?heavy=1`: the longest realistic content, for testing |
| `asked.js` | what people ask that isn’t a number’s name (deals closing, reps, channels, last year, a file’s gist), answered from the page that holds it; both chats read it |
| `ups.js` | the files you add with any +, and their toast |
| `needs-voice.js` | the words every list of what needs you takes, and "take care of these" (above, #13) |
| `tryit.jsx`, `tryit-motion.js` | the calls you can try (above, #20) |
| `ds.jsx`, `main.jsx` | the design system's components bundle, and the app's entry, kept apart so the bundle can import its parts |

Those came in after Dec 2. Between the handoffs, these were added: `agents-team.jsx`, `daterange.jsx`, `drop.jsx`, `marr.jsx`,
`mchat.jsx`, `mday.jsx`, `medit.jsx`, `mhome.jsx`, `mmotion.js`, `mobile.jsx`, `mtune.js`, `mwork.jsx`, `roster.js`,
`team-art.js` and `work.jsx`. On Dec 25 eleven files nothing used were taken out (`agents-log.jsx`, `agents-horizon.jsx`, `agents-entry.jsx`, `talk.jsx`, `team.jsx`, `team-data.js` and five sketches: `game`, `world`, `world-art`, `street`, `house`); git keeps them, and none was ever on a page you can open.

## Week by week

| Week | Changes | What it was mostly about |
|---|---|---|
| Nov 18–20 | 50 | the first handoff; Your Day's calendar and meetings (open in place, transcript, people); the chat docking and going full screen smoothly |
| Nov 30–Dec 2 | 168 | Work's In Progress; Agents on the page and the org chart; North Mobile's first build; Ask North as a page; ARR movement and Company Health filters; one segmented control |
| Dec 2–4 | 117 | Your Day's tasks and meeting recaps; the phone's first pass (Back everywhere, meetings, decks); Work's need, job and file pages; team pages at real volume; asking North about what you point at; deal pages |
| Dec 7–11 | 136 | the chart palette and type scale; one red; every timing into `motion-spec.js`; the design system built from the product's own components |
| Dec 14–15 | 95 | forms; the design system shows the real thing; one transition; North's asking (only K points); the phone's team pages |
| Dec 16–17 | 113 | the hierarchy, walked onto every page; Settings; the phone's Company Health and Agents; monthly windows; long content |
| Dec 18–19 | 82 | the narrow desktop and its slide-out sidebar; phone parity for the chat (Watching, Files, routines); one status per number; the engineering spec rewritten from the code; this catch-up |
| Dec 20 | 6 | saying it to what needs you: next, do it, not now and back on every list, and "take care of these" (#13); the plan card's rows given a row's room (56 tall, 10 top and bottom), its close moved onto the title's row, in the rows' column, its faces dropped (the taker's name once, the line its full width) and its rows numbered; the meeting card's family writes its words in graphite, navy only for its moves |
| Dec 21 | 75 | talking with North (#16); the phone catching up (#17); a date never breaks from its month (`keepDates`); the at-risk job drawn as North's ruler under a ceiling; the plan as two cards and Needs your eyes checking off (#14); a job's page that says what to do with it; one sidebar shaped like Claude's with Direct messages and North (#15); one 48px top line; drawers from half way; the toast; the chat's feather |
| Dec 22 | 34 | the quieter shell (#18): Chat, More's pop-out, search in the middle, groups that fold; Your Day down to what needs you; the drawer from below; the ranked list in order of money; v52: the sidebar folds in 0.3s and restyles far less (no bare `:has()`: the build refuses one), Your Day's list sits in the ask bar's box, 16px under it, and the hand-off card comes alive with soft clouds of its own blues when you point at it or North listens (`shell.html` `.ho-lt`, `motion-spec` `turn.side`, `say.sweep`); v53: a message's bubble is as wide as its words, desktop and phone (`snug.jsx`) |
| Dec 23 | 43 | how North answers (#19); a call you can try (#20); bars that take a target per month (`tgt` as a list); the month calendar on its lines (`.mg-calc-v .mg-mo`: two things shared the name `.mg-mo`); Set aside says so in the toast, with Undo; one style per line on Company Health; the phone's chat bar on the keyboard; swapping a move shows only that move; charts you can drag on the phone without opening the menu; a clicked row lets go of its hover (`hover.js`) |
| Dec 24 | 12 | work that comes back (#21); on the phone a move's list stays open while you try one scenario after another; small charts' tooltip stacked (`.tip-compact`); "Ask North" is the only wording; ARR's bars start at $0 everywhere, Paying accounts is a line; By channel and Pipeline by stage draw the money beside them; ahead is teal on the team pages too (`health.jsx` `inkFor`); the team pages' tiles stand on the page's edge; Company Health shows all seven numbers at 1024 (two were a pixel wide); every field you write in grows (`grow.jsx`); "make a deck of…" starts one, wherever you say it (`agents-concept.jsx` `makeAsk`); a name in the question wins (`chat.jsx` `namedAnswer`); a phone chart's tip stays on the screen |
| Dec 25 | 22 | overnight: what you type on an iPhone is understood (both apostrophes, `lib.js` `curl`, `smartType`); a number asked by name and what a number means are answered (`chat.jsx` `numberSaid`, `meaning`); a note to someone is written to them (`asks.jsx` `noteOn`); your calendar, a person and a file answer by name on both (`meetings.jsx` `meetingSaid`, `goals.jsx` `waitingFrom`); the phone says where a decision stands; a level you hold has no pace dot; tick lists are true to their numbers; small tiles whole at 360 and 375; `behaviors/` now covers the calls you can try, and eleven unused files are gone; RevOps' Data to fix is one purple, and at risk and behind are berry in Q4 renewals and the Q4 pipeline report (`teams.jsx` `KINDS_REN`, `gauge.jsx`, `covers.jsx`): salmon is only a target |
| Dec 26 | 1 | overnight (v59): **a question to North never joins the last conversation in the list** (it was four people's; `chat.jsx` `shown`), so if your build picks "the latest chat" when nothing is open, change that first; every number's "Ask North why" is answered about that number (`numberSaid`), and what people ask from the page that holds it (`asked.js`); charts in answers are drawn at their card's width (`visuals.jsx` `RealW`), 11px words on the phone; the + adds a file on every ask bar (`ups.js`); a page never slides sideways (`--gut`, `--pg-r`); a meeting is moved or cancelled by asking (`asks.jsx` `readMove`), and a note about a file or a meeting is written from it |
| Jan 1 | 2 | the right chart for each question (#22, v60); Expansion win rate on one chart everywhere (#23, v61) |

## The checks

Every correction a script can test became a check in [`tools/review/`](../tools/review/) (`lint.js` and `lint-dec23.js`, numbered to 102), each proven on the
build from before its fix. Run them against your build too: section 10 of the spec lists them, and most need no screenshots.
