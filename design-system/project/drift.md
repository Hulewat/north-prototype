# Where the app drifts

What the prototype still renders against the system above, checked on December 9. Ranked by how much each one shows; each has the fix that brings it back. What has already been brought back is listed at the end, so nobody fixes it twice.

## Not yet on the hierarchy (Dec 17)

The foundation (DESIGN-RULES "Hierarchy": words by role, type by role, three steps of space) is the system. A page is drift until
it's walked onto it under `html.hz`. On it: Settings, Your Day, every team page, Work, Agents, and what opens over a page (a file, a task,
a breakdown, a routine), which wears it on its own root (`.hz`) so the page under it keeps its look. Still to walk: the
Dashboard, Company Health, ARR movement, the chat, and their phone twins. Each walk
is one page, both widths and the phone, checked with lint 26 and 27 before it counts.

## Still open

| # | What | Where | Fix |
| --- | --- | --- | --- |
| 1 | The active sidebar row is white with a drop shadow, its text `coral` | Sidebar | The `sel` fill, no shadow, `navy` text, growing in place like any selection |
| 2 | The ask bar is pure white | Every page's ask bar | `paper`, keeping its edge |
| 3 | Team pages and the deal page set rows heavier and bluer: title 15/600, context 14/500 in `#5f6b76` (a grey that isn't in the palette, 20 rules) | `.tm-rw`, `.tm-rows em` | `row-title` and `row-context` |
| 4 | Charts read `well` as `#ededed` (lib.js) while the token is `#e8e8e8` | Every chart's empty ticks | lib.js reads the token |
| 5 | Card corners in several radii: 7, 8.2, 8.75 and 9.4px beside 8 (72 rules) | `.surface`, scaled tiles | `radius-card` everywhere |
| 6 | Text under the 11px floor: 9px in 5 places (avatar initials) | Initials | 11px minimum |

## Kept on purpose (Dec 10)

These break a default and stay, because they read well where they are:

- Company Health's purple for 70–84% (tiles, bars and heat map), with berry for under 70%.
- Agents is the team on white, not cream: its photos are shot on white (Figma 166:950).
- Customer Value's Q4 renewals: purple for healthy, lilac for watch, salmon for at risk.
- Marketing's channel rows stepping purple to lilac by rank.

## Brought back (Dec 9)

- One red: `alert` is the berry (`#9b1b5a`) Company Health used for under 70%; the old `#b1042f`, `#c4402f` and `#c4462c` are gone, and `down` is the same berry.

- Buttons: one primary (32 in groups, 38 as a card's one call), one outline on the 0.22 ring, one line always, 8px apart. The old 26–28px paper buttons with a grey edge are gone.
- Checkboxes: one, 16 with `radius-check`.
- Section headings: one `.dh-sec` rule instead of three.
- Text greys: the stray greys on the sidebar, account, calendar and ARR table are on `navy`, `ink` or `mute`; the mini calendar's days too.
- Charts: no gradients (the tick chart, the board's ticks, the range band and the score ring are solid); keys are squares; categories are the navy family; pace marks are `coral`; Month So Far's line is `navy`.
- Agents' actions ("Let Riley") are `purple`; In progress's count is set as its heading.
