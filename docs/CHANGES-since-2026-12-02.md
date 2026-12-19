# What changed in North since the Dec 2 handoff

For engineering, and for the agent you hand this repo to. The last handoff is the tag `handoff-2026-12-02` (commit `f977558`,
"frozen build to compare against"). Since then main has taken **541 commits**, about 300 of them in the product (`source/src`);
the rest are the design system, the checks and the docs. Up to date with main on **Dec 19, 2026**.

**How to use this page.** It tells you what's new and where to look. It is not the spec: [`HANDOFF.md`](../HANDOFF.md) is,
rewritten from the code on Dec 18 and kept honest by `tools/review/doccheck.js`. The why behind every call, dated and quoted, is
[`DESIGN-RULES.md`](../DESIGN-RULES.md). Every commit message says what changed, where and why, so the full detail is:

```
git log --reverse handoff-2026-12-02..main -- source/src      # every product change, oldest first
git log --reverse handoff-2026-12-02..main -- HANDOFF.md      # every change to the spec
git diff handoff-2026-12-02 main --stat -- source/src         # what moved, by file
```

## The big ones (read these first)

| # | What | Where it lives | Spec |
|---|---|---|---|
| 1 | **One transition.** Every page, Ask North, ⌘K, a conversation and a file page open and close through one function: the whole region fades out, changes unseen, fades in together. Nothing pops, stalls or snaps. | `turn.js` | §3.1 |
| 2 | **The hierarchy: North's foundation.** Words by role (`--words` graphite, `--detail` slate, `--label` mute, `--move` navy, navy only for what you can act on), type by role (`--type-page`, `-section`, `-row`, `-detail`, `-figure`), space in three steps you can see. Every page wears it. | `hz.js`, `:root` in `shell.html`, tokens.json | §1 |
| 3 | **North Mobile is its own app**, not the desktop squeezed: chat, Your Day, Dashboard, Work, the six team pages, Company Health, Agents, Settings, meetings, calls and needs, each built for the phone with desktop's capabilities. It takes over at 560 wide and under, or on a phone. | `mobile.jsx`, `m*.jsx` | §7 |
| 4 | **The narrow desktop (561–960)** is the desktop on its 64px rail; the rail's button slides the whole sidebar out over the page, as Linear does (Dec 19). Type never grows as the window narrows. | `chat.jsx` `syncRail`, `sideOver` | §5 |
| 5 | **Team pages: same bones, each team's own heart.** The team and its people, North's read, Q4 goals as the Dashboard's goal tiles, the one thing that team lives by, rows that open their breakdown, files, tools, See all N. Sales, Marketing, Onboarding, Customer Value, RevOps, Product & Eng. Deals open as their own page. | `teams.jsx`, `dept.jsx`, `team-roster.js` | §6 |
| 6 | **Work: see it before you OK it.** What needs you, a job in progress and a file each open as a page (the sidebar folds to its rail, as the chat does). The need page is the call page's twin: who asks, the thing itself (a clip plays in place), one move and Not now. | `files.jsx`, `work.jsx`, `mmeet.jsx` | §6, §7 |
| 7 | **Asking North.** Only K points (a bubble at the cursor names what you're on); ⌘K, the Ask row and typing anywhere just ask. Answers come from the page's own numbers and end in a move only when something real is waiting. **Say the verb, North brings the rest:** "set up a meeting about this", "remind Paul to…", "tell Lisa…" from anywhere. | `chat.jsx`, `asks.jsx`, `booked.js` | §6, DESIGN-RULES "Say the verb" |
| 8 | **Settings** (new, desktop and phone): you and your avatar (it links to Avatar Studio), your crew, what agents do without asking, what reaches you, connected apps. | `settings.jsx`, `msettings.jsx` | §6, §7 |
| 9 | **Routines.** A routine is its owner's and personal: it shows on their Agents page, can be shared with their team, and North never tells anyone who else uses one. Offered in the chat at the moment it would help; Approve, and Edit (North's outline button). | `routines.jsx`, `agents-team.jsx` | DESIGN-RULES "Agents" |
| 10 | **Charts.** One palette (the navy family, salmon only for pace and target, berry for alert, sea for positive), every chart live (hover detail everywhere), monthly charts with their window (3, 6, 12 months, year to date), the pace chart always shows Today, one tooltip, axis gutters that fit their labels. | `open-charts.jsx`, `visuals.jsx`, `gauge.jsx`, `lib.js` | §4 |
| 11 | **Forms.** One Field: the name sits inside the box and steps up when you click in; email, phone (with country codes) and select kinds. Used first to add someone to a deal's Their side. | `forms.jsx`, `field.jsx` | §2.7 |
| 12 | **Every timing in one file.** Motion values come from `motion-spec.js` (written out as `motion.json`), never typed in a component. | `motion-spec.js`, `motion-default.js` | §3.2 |

## Rules that change how things look everywhere

- **One status per number** (`lib.js` `STATUS`): a number keeps the same colour on every page; over a ceiling reads off (berry). **One red:** `#9b1b5a`.
- **Buttons:** navy, or North's outline (navy words, a thin navy ring, no fill). The main move sits left, sub-moves and icons right, on one centre line. One line always, 8px apart.
- **A card's one move is its foot band** on the phone: navy words left, a glyph right. Not now is the outline button, always a snooze, never a dismissal.
- **Text:** nothing under 11px; never an orphan (`text-wrap: pretty` and `balance`); long content is cut with an ellipsis and opens whole in the one tooltip (`longtext.jsx`).
- **Only what's drawn takes a tap** (Dec 19): a floating control's box never swallows taps meant for what's beside it.
- **Wide monitors:** each page keeps one content width, centred in its panel.

## New files since Dec 2

| File | What it is |
|---|---|
| `turn.js` | the one transition (above, #1) |
| `hz.js` | the hierarchy layer: `useHierarchy()` puts `html.hz` on a page while it's open |
| `teams.jsx`, `team-roster.js` | what each team runs on; who is on each team at Fello's size (sample names; fill from the HR system) |
| `settings.jsx`, `msettings.jsx` | Settings, desktop and phone |
| `mteam.jsx`, `mhealth.jsx`, `magents.jsx`, `mmeet.jsx` | the phone's team pages, Company Health, Agents, and meetings, calls and needs |
| `asks.jsx`, `booked.js` | Say the verb: meetings, tasks and messages asked for anywhere; one store of meetings North books, on every calendar |
| `forms.jsx` | the Field and its kinds |
| `gauge.jsx` | a metric against its pace, drawn as the chat's ring (reports in Work) |
| `longtext.jsx` | long content cut, the rest a click away |
| `motion-spec.js`, `motion-default.js` | every timing, and the settings parts drawn on their own read |
| `heavy.js` | `?heavy=1`: the longest realistic content, for testing |
| `ds.jsx`, `main.jsx` | the design system's components bundle; the app's entry, kept apart so the bundle can import its parts |

Nothing was deleted from `source/src`.

## Week by week

| Week | Commits | What it was mostly about |
|---|---|---|
| Dec 2–4 | 117 | Your Day's tasks and meeting recaps; the phone's first pass (Back everywhere, meetings, decks); Work's need, job and file pages; team pages at real volume; asking North about what you point at; deal pages |
| Dec 7–11 | 136 | the chart palette and type scale; one red; every timing into `motion-spec.js`; the design system built from the product's own components |
| Dec 14–15 | 95 | forms; the design system shows the real thing; one transition; North's asking (only K points); the phone's team pages |
| Dec 16–17 | 113 | the hierarchy, walked onto every page; Settings; the phone's Company Health and Agents; monthly windows; long content |
| Dec 18–19 | 80 | the narrow desktop and its slide-out sidebar; phone parity for the chat (Watching, Files, routines); one status per number; the engineering spec rewritten from the code |

## The checks

Every correction a script can test became a check in [`tools/review/`](../tools/review/) (`lint.js` has 44), each proven on the
build from before its fix. Run them against your build too: section 10 of the spec lists them, and most need no screenshots.
