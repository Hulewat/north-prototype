# Every rule and every spec section, and when each changed

_Written by `tools/review/changes.mjs` from git history (`git blame` on DESIGN-RULES.md and HANDOFF.md, and every commit to either), up to [`6fbd98a`](https://github.com/Hulewat/north-prototype/commit/6fbd98a20509bf9d56c336144137dc44084848a7). Don't edit by hand: `tools/ds/refresh.sh` rewrites it._

**DESIGN-RULES.md didn't exist at either handoff:** it began on Dec 3 ([`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2)), the day after the Dec 2 handoff, so every rule in it is new to engineering. Read all of it; the dates below say what moved most recently. HANDOFF.md is the spec: rewritten from the code on Dec 18 and checked against it on every refresh (`tools/review/doccheck.js`).

**Since** is the oldest line of the rule still standing (a rule rewritten whole shows the day it was rewritten); **last changed** is its newest line, with the commit that wrote it.

- [Every rule in DESIGN-RULES.md](#every-rule-in-design-rulesmd)
- [Every change to DESIGN-RULES.md, newest first](#every-change-to-design-rulesmd-newest-first)
- [Every section of HANDOFF.md](#every-section-of-handoffmd)
- [Every change to HANDOFF.md, newest first](#every-change-to-handoffmd-newest-first)

## Every rule in DESIGN-RULES.md


### North: design rules

| Rule | Since | Last changed |
|---|---|---|
| These are the project layer read by the `craft-check` and `flow-audit` skills. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **Uses** the house style (craft-check's `house-style.md`). Below are North's settings, then its additions and overrides. Anything… | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |

### Check as

| Rule | Since | Last changed |
|---|---|---|
| **Who** Beyonce only. Sam's seat is out of scope. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **Viewports** a small laptop (1024) and a big monitor (2560) by day, every width from 1024 to 2560 overnight; 800 for the narrow… | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) |
| **Resizing never moves you** A desktop window narrowed to anything wider than a phone (561px and up) stays desktop, on the page you were on: under… | Dec 19 | Dec 19 · [`c6a3b54`](https://github.com/Hulewat/north-prototype/commit/c6a3b546fadbb25e4e4f72f6eeba1d04854414d3) |

### Build and verify

| Rule | Since | Last changed |
|---|---|---|
| **Build** `cd source && node build.mjs && cp dist/north-home.html ../index.html` | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **URL** `file://<repo>/index.html#your-day` (or `#dashboard`). Wait about 3s for first paint. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **Measure frame** `.main` | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **Publish** over the same artifact without asking, then commit and push to `main`. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |

### Anchors

| Rule | Since | Last changed |
|---|---|---|
| The page frame (`.main`) and the top bar's bottom edge. | Dec 3 | Dec 3 · [`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2) |
| Content padding: 64 at 961 and up, where the page's content keeps 1247 at most and sits centred; 32 under 960. | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) |
| The greeting's left edge (x265). Left-aligned blocks line up on it. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| The gap below a pane matches the gap above it. | Dec 3 | Dec 3 · [`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2) |

### Hierarchy: the foundation

| Rule | Since | Last changed |
|---|---|---|
| North's craft is space and a clear order of importance, not size or weight. Every screen and every component takes its words, its type and its space… | Dec 17 | Dec 17 · [`5ca2cae`](https://github.com/Hulewat/north-prototype/commit/5ca2cae6c4ef4169f0eeff8a2cf34cf4224a00ad) |
| **Words by role** What a word is decides its colour, never what's near it. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--words` (graphite #232528): what you read. A row's name, a title, a figure, a sentence. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--detail` (slate #5f6b76): the context beside or under it. One line, never a second detail under the first. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--label` (mute #7f7f7f): a label you glance at. A group's name, a date, an axis. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--move` (navy #093555): only what you can act on (a text move, a button, a link) and what's on (the chosen tab, a toggle that's on, the selected… | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Data keeps its colours (navy-fill, the chart steps, sea, berry, salmon); those are marks, not words. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| **Type by role** One real step between a section and what's in it: the section's title outranks its rows by size AND weight. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--type-page` 28/34 500 · `--type-section` 18/26 600 (phone 21/28) · `--type-group` 13/18 500 in `--label` · `--type-row` 14/20 500 (phone 16/22) ·… | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Inside one block, two of these at most (lint 25). A label is one style (never a bold word with a lighter qualifier). | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| **Space in three steps you can see** (Seth, Dec 16: "the spacing between sections is all even and the spacing of subtitles"). | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--step-on` 6: a name sits ON what it names (a group's name on its rows, a title on its lead). | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Rows sit apart by their own padding (14 top and bottom on desktop, 56 tall; 10 and 56 on the phone). | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--step-group` 48 (phone 40): a new group within a section. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| `--step-section` 104 (phone 80): a new section. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| Never one even step down a page: a label as far from its rows as from the group above belongs to neither (lint 26). | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| **Space instead of lines** On a wide page a section's title sits in its own column (Stripe, Linear, Ramp), its rows beside it; under 1180 the title… | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| **Calls the walk made (Your Day, the team pages, Work; Dec 17)**  | Dec 17 | Dec 17 · [`f79c6ba`](https://github.com/Hulewat/north-prototype/commit/f79c6bac8db07faa9bba4f89cd809bb904de8d31) |
| A row you can open is still words: its name is graphite and the hover says it opens. Navy is for the move on it (Move Sam back, See the quote) or a… | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| A grid where every cell can be picked (a month's days) is words; the chosen cell (today's chip) is what's on. | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| What's on also means the step being worked on (a job's Now) and the chosen tab. | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| A figure is a word: a tile's number, a goal's number, a count in a heading. Data keeps its colours in the chart and in its status (berry behind, sea… | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| A figure beside its ticks takes their colour, so the number and its bar read as one thing (Seth, Dec 17: "make the numbers purple that are next to the… | Dec 17 | Dec 17 · [`e736379`](https://github.com/Hulewat/north-prototype/commit/e736379ecc14932753cd238e1209991b48455a5c) |
| A breakdown's eyebrow is only its way back: the arrow and the name of where it goes, navy, one move, centred on its line ("← Marketing"; Seth, Dec… | Dec 17 | Dec 17 · [`86bd0d0`](https://github.com/Hulewat/north-prototype/commit/86bd0d06a8d3c0c155f7e04ce61389140620b06a) |
| A page's lead (North's read under a team's name, or a breakdown's) sits ON the name (`--step-on`) in `--type-detail`, regular weight (Seth, Dec 17… | Dec 17 | Dec 17 · [`e736379`](https://github.com/Hulewat/north-prototype/commit/e736379ecc14932753cd238e1209991b48455a5c) |
| A number page's name sits on its figure (`--step-on`), not halfway between the bar above and the figure. | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| A name that opens its description (the dotted underline: an opened tile's title, a tile's label) is still a name: words. The dotted underline is its… | Dec 17 | Dec 17 · [`c38033f`](https://github.com/Hulewat/north-prototype/commit/c38033fae14518017e8393a2b4da927726317b81) |
| A heatmap square's name and figure are words and its label detail; a dark square keeps its paper ink. Its bar, its pace mark and its arrow keep the… | Dec 17 | Dec 17 · [`c38033f`](https://github.com/Hulewat/north-prototype/commit/c38033fae14518017e8393a2b4da927726317b81) |
| A section's title to its first group's name is half a group step (24; 20 on the phone), so the group's name sits on its rows. | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| A row's detail is one style (`--type-detail` or 13/400 in a dense list) whatever it holds: the type, the lane, the place. | Dec 17 | Dec 17 · [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) |
| A picker of teams (Agents' strip) is words, and the chosen one is what's on (navy); a picture you open (a lead's portrait in the org chart) is a tile… | Dec 17 | Dec 17 · [`5ca2cae`](https://github.com/Hulewat/north-prototype/commit/5ca2cae6c4ef4169f0eeff8a2cf34cf4224a00ad) |
| A page's head to its first block is a group step, whether that block is numbers or a titled section (Marketing and RevOps open on their goals). A face… | Dec 17 | Dec 17 · [`f79c6ba`](https://github.com/Hulewat/north-prototype/commit/f79c6bac8db07faa9bba4f89cd809bb904de8d31) |
| **Making a component** Before drawing anything, name its parts by role: which words are `--words`, which `--detail`, which are a `--move`… | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |

### Type (pages not yet walked onto the hierarchy)

| Rule | Since | Last changed |
|---|---|---|
| **Inside a block** 14 and 13px, weights 400 and 500. A row's name and a figure may be 600; a section's heading is 15px (Seth, Dec 15: the… | Dec 15 | Dec 15 · [`2095737`](https://github.com/Hulewat/north-prototype/commit/20957372b76c96e01018984f03a7d3a665c04db9) |
| **Page title** the one larger size, set in medium. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **Lists** compact rows on hairlines, with faces 24–28px. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |

### Color roles (data and status; words take the hierarchy's roles)

| Rule | Since | Last changed |
|---|---|---|
| **Navy** the primary action. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **Salmon** a target, or something live. A salmon dot on a bar or a row (a pace dot) draws no outline; a point on a line or area… | Dec 17 | Dec 17 · [`a5de634`](https://github.com/Hulewat/north-prototype/commit/a5de6343bce2f926475b13c4b7b48dd406bb763d) |
| **Berry (`--alert` #9b1b5a)** behind, late, at risk; the only red, and month-over-month down. | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) |
| **Sea (`--teal` #098486)** ahead or hit; good news only, and month-over-month up. | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) |

### Additions to the house style

| Rule | Since | Last changed |
|---|---|---|
| No drop shadows, and no white surfaces or outlines added to components. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| **Never a stroke for focused, active or selected (hard rule, Seth, Dec 16: "when active the chat box has a stroke. this should never ever happen")** Putting the cursor in a box, picking a row, opening a pin: no line appears, darkens or changes colour. Focus is the… | Dec 16 | Dec 16 · [`6748083`](https://github.com/Hulewat/north-prototype/commit/67480836ae0e82fecd5a36495c0aa8e109e6c5cb) |
| Text actions in navy (like "Move Sam back") are often preferred to buttons. Buttons are fine where they fit. | Dec 3 | Dec 3 · [`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2) |
| The tuning panel is hidden on load and in shared links. It opens with **D**. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| Check motion frames at 0, 100 and 300ms, and when settled. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |

### What a screen shows (desktop and phone)

| Rule | Since | Last changed |
|---|---|---|
| The rules behind every "too much, too little" call. Each device gets its own build; the information decides what stays. "North, taken apart" shows… | Dec 15 | Dec 15 · [`d74f395`](https://github.com/Hulewat/north-prototype/commit/d74f395feba99ae30202a1fde3fa36f8b3462378) |
| **Built for the device, never scaled** The phone gets its own version of a part where it needs one (big title, plain lists on hairlines, 16px body); desktop… | Dec 10 | Dec 10 · [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) |
| **Trim, never drop what matters** The phone shows the one line that matters per item and opens to the rest. What you act on, what's at stake and who it's… | Dec 10 | Dec 10 · [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) |
| **Parity is what you can do, not how much you see** Anything desktop can do (read a transcript, open a task, tell an agent what to change), the phone can, one tap in. | Dec 10 | Dec 10 · [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) |
| **Say it once** Nothing twice in a section, a status every row shares goes in the heading with a count, and no screen repeats another's… | Dec 10 | Dec 10 · [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) |
| **A label is one style, and only what's needed (hard rule, Seth, Dec 11)** Never a bold word with a lighter qualifier beside it ("**Rest** · Sales"): two styles side by side in one label. Don't… | Dec 11 | Dec 11 · [`a415132`](https://github.com/Hulewat/north-prototype/commit/a415132329a6239ad9d9948722b747d53220cf6b) |
| **One style per section** Inside a block: 14 and 13px, weights 400 and 500 (600 for a row's name or a figure), one heading style (15px) (a date… | Dec 10 | Dec 15 · [`2095737`](https://github.com/Hulewat/north-prototype/commit/20957372b76c96e01018984f03a7d3a665c04db9) |
| **In a small space, one difference at a time** In a card, a row or a tile, the title, its date and its secondary line share a size and differ by one thing, weight or… | Dec 10 | Dec 10 · [`2e89b04`](https://github.com/Hulewat/north-prototype/commit/2e89b04b6020b558db7f6b11ef86ec23a9331fad) |
| **Secondary text shows intention, or it goes** A smaller line earns its place when it says why this matters, what's at stake or what happens next ("About +$680K by Dec… | Dec 10 | Dec 10 · [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) |
| **Cards are overviews, with one move** A card says enough to act; tapping it opens the whole thing. | Dec 10 | Dec 10 · [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) |
| **Grow a part before adding one** New information goes into the part that already carries that kind of thing (a row, a card's foot, the page it opens). A… | Dec 10 | Dec 10 · [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) |

### Phone

| Rule | Since | Last changed |
|---|---|---|
| **Back** Anything you go into from a page (a question asked from the Dashboard, "jobs moving", a toast's Open) shows Back in the… | Dec 3 | Dec 3 · [`824f9e3`](https://github.com/Hulewat/north-prototype/commit/824f9e3ba680c826d5c538f0a020d24b8aee1d93) |
| **One way out** Every full-screen view (a tile's detail, a full chart, a decision, a file) closes with Back, top left. Its tools sit top… | Dec 3 | Dec 3 · [`824f9e3`](https://github.com/Hulewat/north-prototype/commit/824f9e3ba680c826d5c538f0a020d24b8aee1d93) |
| **A card's one move is its foot band, everywhere** The whole grey foot is the button: navy words left, a glyph right (an arrow goes somewhere, a tick does it now): "See… | Dec 3 | Dec 3 · [`8c5b695`](https://github.com/Hulewat/north-prototype/commit/8c5b695f61f2d4076453fecdd1d020215a1f01bd) |
| **One Not now** Beside its move it is always North's outline button, navy words and a thin navy ring, no fill (the call page's, the… | Dec 18 | Dec 18 · [`fa01bc2`](https://github.com/Hulewat/north-prototype/commit/fa01bc2c2a4d3d208f9f0378b41c4ecc31a45d79) |
| **A call is one action or Not now** Opened, a call shows two buttons above the ask bar: the one action (navy) and Not now. Nothing else (no second option… | Dec 3 | Dec 3 · [`08b6033`](https://github.com/Hulewat/north-prototype/commit/08b6033e165044c26e1bcd23837349f075635f95) |
| **Room to scroll** The last thing on a page scrolls well clear of the floating North button. | Dec 3 | Dec 3 · [`08b6033`](https://github.com/Hulewat/north-prototype/commit/08b6033e165044c26e1bcd23837349f075635f95) |
| **Only what's drawn takes a tap** A floating control takes taps on its drawn shape alone: the North button is a 64px circle, and the bar it opens into… | Dec 19 | Dec 19 · [`b445c20`](https://github.com/Hulewat/north-prototype/commit/b445c2095e30450e817f657af47beaeff5015962) |
| **Secondary text earns its place** Before adding a smaller line under or beside something, combine it into the line above or cut it. A small line that… | Dec 3 | Dec 3 · [`6d09590`](https://github.com/Hulewat/north-prototype/commit/6d09590d6ae3bc838b77d6376f37df8f5a39ccc3) |
| **A task that asks you to OK something shows it** Its card's one move is the foot band ("See the visuals →"); the task page opens North's way with the thing at the top… | Dec 3 | Dec 3 · [`67a907c`](https://github.com/Hulewat/north-prototype/commit/67a907c3f3ac35318ad00625cd4a630a76ae9210) |
| **Everything opens one way: North's open** On the phone, tapping anything you can go into (a need, an agent's job, a file, a call, a meeting, its transcript, a… | Dec 3 | Dec 3 · [`8c5b695`](https://github.com/Hulewat/north-prototype/commit/8c5b695f61f2d4076453fecdd1d020215a1f01bd) |
| **Everything that needs you opens one page, built the same way** Wherever it shows (a Work row, Your Day, the chat), tapping something that needs you, anywhere on it, opens its need… | Dec 3 | Dec 3 · [`20b2ceb`](https://github.com/Hulewat/north-prototype/commit/20b2ceb58356dd4671f54daf3df164d876d7ec19) |
| **No grey text moves** Grey reads as disabled. A move is a navy button or navy text; if it isn't worth navy, cut it (Open, Steps, Ask about it… | Dec 3 | Dec 3 · [`fa3f821`](https://github.com/Hulewat/north-prototype/commit/fa3f821c1d4f7e4d830cedf2751205a6a04fe724) |
| **What needs you comes first** in a list, above everything else in it. | Dec 3 | Dec 3 · [`fa3f821`](https://github.com/Hulewat/north-prototype/commit/fa3f821c1d4f7e4d830cedf2751205a6a04fe724) |
| **The thing plays where you are** On a need page the thing itself is there to use: a clip plays in place from the spot (playhead, the quote lighting word… | Dec 3 | Dec 3 · [`35f7700`](https://github.com/Hulewat/north-prototype/commit/35f7700627dfb6ded717b308101beff9d0854e70) |
| **A Work card's move is its foot** The whole grey foot band is the button: what it does on the left in navy, an arrow on the right ("See the quote →"… | Dec 3 | Dec 3 · [`35f7700`](https://github.com/Hulewat/north-prototype/commit/35f7700627dfb6ded717b308101beff9d0854e70) |
| **In progress is said as it's happening** "Writing the Monday sync doc", "Drafting the board deck", "Finishing Brightwater's customer story": an action, in -ing.… | Dec 3 | Dec 3 · [`3865e7e`](https://github.com/Hulewat/north-prototype/commit/3865e7e6800a7b69e62e207de09f841d7d4a443e) |
| **Agents' work shows the working mark, not a face** A job's picture is North's sphere of dots on the same warm well a file's picture sits in. | Dec 3 | Dec 3 · [`3865e7e`](https://github.com/Hulewat/north-prototype/commit/3865e7e6800a7b69e62e207de09f841d7d4a443e) |
| **In progress shimmers** Every title in progress has North's shimmer (LetterLight), one sweep in about four seconds; no progress bars on some… | Dec 3 | Dec 3 · [`3865e7e`](https://github.com/Hulewat/north-prototype/commit/3865e7e6800a7b69e62e207de09f841d7d4a443e) |
| **One move per card** If tapping the card opens it, there's no "Open" beside its move. | Dec 3 | Dec 3 · [`6d09590`](https://github.com/Hulewat/north-prototype/commit/6d09590d6ae3bc838b77d6376f37df8f5a39ccc3) |
| **One inset per card** The picture and the words sit the same distance from the paper's edge, and the moves at its foot sit as far from the… | Dec 18 | Dec 18 · [`e05f249`](https://github.com/Hulewat/north-prototype/commit/e05f249c19028d05f5161e327ea9fb84dc510be8) |
| **Previews are pictures** Desktop art shrunk into a phone preview drops its small labels; nothing renders under 9px. | Dec 3 | Dec 3 · [`6d09590`](https://github.com/Hulewat/north-prototype/commit/6d09590d6ae3bc838b77d6376f37df8f5a39ccc3) |
| **Say it once in a list** A status every row shares ("Needs you") goes in the heading with a count, not under each row. | Dec 3 | Dec 3 · [`08b6033`](https://github.com/Hulewat/north-prototype/commit/08b6033e165044c26e1bcd23837349f075635f95) |
| **Each screen shows its own thing, once** What's in progress lives in Work (and you can ask); Your Day is your day: calls, meetings, tasks. No "jobs moving" card… | Dec 3 | Dec 3 · [`04be082`](https://github.com/Hulewat/north-prototype/commit/04be0821035921451cac23fb7680cfa2c25d7c6e) |
| **No heading the content already says** A section label over something that names itself ("Meetings · Today" over a week strip that shows the month and today)… | Dec 3 | Dec 3 · [`d7230ca`](https://github.com/Hulewat/north-prototype/commit/d7230cadffc330c5d7ab452554359522275b0112) |
| **Your Day is a calendar** Meetings show as desktop's Day view (blocks as long as they run, your task inside), Today or Tomorrow. A meeting opens… | Dec 3 | Dec 3 · [`81ce84a`](https://github.com/Hulewat/north-prototype/commit/81ce84ad69772426bba2f9a1cc4ec0b758e95b1b) |
| **Parity means capabilities, not content** If desktop can do something (read a transcript, move through past meetings, open a task's detail, tell an agent what to… | Dec 3 | Dec 3 · [`473c6b4`](https://github.com/Hulewat/north-prototype/commit/473c6b48084b7f102c236d9962ca80ef0da0c808) |
| **The Dashboard is the bar** Seth's favourite screen: one card, one open, nothing repeated. Every other screen is measured against it. | Dec 3 | Dec 3 · [`8c5b695`](https://github.com/Hulewat/north-prototype/commit/8c5b695f61f2d4076453fecdd1d020215a1f01bd) |
| **Use North's parts, never generic ones** Sections and items are our cards (the tray, the paper on it, the foot band for the move: the task card's build)… | Dec 16 | Dec 16 · [`790cc1e`](https://github.com/Hulewat/north-prototype/commit/790cc1e8e329370f8a27d11d02b5d838b947c07f) |
| **No ‹ › steppers** Moving through a series (meetings, transcripts, weeks) is a swipe, plus a way to jump: the date is a glass menu listing… | Dec 3 | Dec 3 · [`340c964`](https://github.com/Hulewat/north-prototype/commit/340c964a05f1cb336866c226ea201c43d4568f60) |
| **A job is desktop's Work tile** On the paper: what it is, from the card's own edge (no face column indenting it), whose it is as a face on the right… | Dec 3 | Dec 3 · [`0d0fd06`](https://github.com/Hulewat/north-prototype/commit/0d0fd06906b7ca127fa9a66bb6c0adffcfbd27af) |
| **Dividers run full width** On the phone a hairline between rows goes edge to edge of the screen (or of the card it's in), never stopping where the… | Dec 3 | Dec 3 · [`0d0fd06`](https://github.com/Hulewat/north-prototype/commit/0d0fd06906b7ca127fa9a66bb6c0adffcfbd27af) |
| **Texture** Every card's tray has North's grain (`--noise` soft-light over `--well`), as desktop's cards do. | Dec 3 | Dec 3 · [`0d0fd06`](https://github.com/Hulewat/north-prototype/commit/0d0fd06906b7ca127fa9a66bb6c0adffcfbd27af) |
| **Sheets** have no grabber: a full-size × in the top-left circle closes them (a swipe down on the header still works). | Dec 3 | Dec 3 · [`0d0fd06`](https://github.com/Hulewat/north-prototype/commit/0d0fd06906b7ca127fa9a66bb6c0adffcfbd27af) |
| **A deck on the phone is a stream of slides** As Google Slides, PowerPoint and Pitch show one: every slide full width on North's tray, numbered under its corner… | Dec 3 | Dec 3 · [`d11b039`](https://github.com/Hulewat/north-prototype/commit/d11b0396a1ff9c1e71c841b3b64359bf46fad6e7) |
| **Cards are overviews** A card says enough to act; tapping it opens the whole thing (what was said, the work being done on it, what's been… | Dec 3 | Dec 3 · [`340c964`](https://github.com/Hulewat/north-prototype/commit/340c964a05f1cb336866c226ea201c43d4568f60) |
| **Built for the phone, never squeezed** A phone screen is designed for the phone (big page title, plain lists on hairlines, 16px body, full-width lines), not a… | Dec 3 | Dec 3 · [`0746066`](https://github.com/Hulewat/north-prototype/commit/0746066e53c322fee1e31fc9fe69a71e20dfe237) |
| **Sheets are a phone's sheets** The page behind steps back the way it does for the menu (smaller, softly blurred, corners rounding) under the menu's… | Dec 3 | Dec 3 · [`f648d9d`](https://github.com/Hulewat/north-prototype/commit/f648d9d2629a192ac2e70f1af85fd6b111c4648d) |
| **Sideways scrolling wins** The swipe that brings in the menu never starts on something that scrolls or swipes sideways (tabs, the board, wide… | Dec 3 | Dec 3 · [`fd201a8`](https://github.com/Hulewat/north-prototype/commit/fd201a8a5c55a0c441bf71b417492a9fcbcca483) |
| **Menus open from their trigger** On the phone a menu never opens toward an edge that cuts it off. | Dec 3 | Dec 3 · [`81ce84a`](https://github.com/Hulewat/north-prototype/commit/81ce84ad69772426bba2f9a1cc4ec0b758e95b1b) |
| **Nothing you tap or type is thin** On the phone every control (tabs, menu rows, links like Cancel and See more, the date menu) and the ask bar (what you… | Dec 3 | Dec 3 · [`fdcdd46`](https://github.com/Hulewat/north-prototype/commit/fdcdd462ac5a3b1d3bed7b81bf6e5868eb4c53c6) |
| **Phone words** Say Tap, not Click. Never tell a phone user to press Esc; give a Cancel they can tap. | Dec 3 | Dec 3 · [`824f9e3`](https://github.com/Hulewat/north-prototype/commit/824f9e3ba680c826d5c538f0a020d24b8aee1d93) |
| **A page you open breathes, in groups (Seth, Dec 16: "everything is so jammed", then "so evenly so you can't tell what goes with what")** What belongs together sits close: the tabs, the number under them (18px), the chart (14px), its key (12px). The next… | Dec 16 | Dec 16 · [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) |
| **What a number is goes in the title's tooltip** The title has a dotted underline; a tap (a hover on desktop) opens the chat's tooltip (.tip, DescTip in visuals.jsx: one… | Dec 16 | Dec 16 · [`0ce5588`](https://github.com/Hulewat/north-prototype/commit/0ce558802aa56f20d4daf4259f9882f16042f352) |
| **A dropdown takes the surface it sits on** cream on a cream card or page, white on the page's white (Seth, Dec 16: "can we make all the dropdowns when its on a… | Dec 16 | Dec 16 · [`790cc1e`](https://github.com/Hulewat/north-prototype/commit/790cc1e8e329370f8a27d11d02b5d838b947c07f) |
| **There is one tooltip: the chat's (.tip)** A chart's, a description's and the Agents scene's alike; no pointer, no other surface (Seth, Dec 16: "these tool tips… | Dec 16 | Dec 16 · [`0ce5588`](https://github.com/Hulewat/north-prototype/commit/0ce558802aa56f20d4daf4259f9882f16042f352) |
| **A description is one plain sentence, under 90 characters** what the number is. No caveats ("Sample figures"), nothing the title already says (the goal's amount), nothing the chat… | Dec 16 | Dec 16 · [`0ce5588`](https://github.com/Hulewat/north-prototype/commit/0ce558802aa56f20d4daf4259f9882f16042f352) |
| **The number sits under the tabs, over the chart it's drawn from** A goal's number keeps its gap under it ("$1.09M short of the $40.03M plan") and no verdict word: "Behind" is what the… | Dec 16 | Dec 16 · [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) |
| **A list says what its figure is and ends in its total** The heading is one row: what it lists on the left, the figure's name ("Pipeline") at the right in the quieter type; no… | Dec 16 | Dec 16 · [`760e314`](https://github.com/Hulewat/north-prototype/commit/760e314f03c35b8a499e05c745a16334313d845d) |
| **A row is one line unless it has a second thing to say** A one-line row is 52px, its name level with its figure (lint checks: no one-line row over 56px, no name riding high). A… | Dec 16 | Dec 16 · [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) |
| **A breakdown has no eyebrow, and the page names itself once** The title is the channel; the list is "October demos · 52", the chart "By channel", never the channel or the month… | Dec 16 | Dec 16 · [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) |
| **A tile's foot is one line** Say it as the phone's Dashboard does ("of $1.87M target", "target 96.93%"); the % beside it says how far along. A foot… | Dec 16 | Dec 16 · [`ad910cc`](https://github.com/Hulewat/north-prototype/commit/ad910ccb04e442909d68c3e99259323ed2a03a3d) |
| **Every key marker is a square,** a line's and a target's too, and **every key sits centred under its plot** (past the y axis), the Dashboard's, a team… | Dec 16 | Dec 16 · [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) |
| **A page you went into keeps its top clean when scrolled** it scrolls as one layer under a paper band (the phone's top band, on paper) that's solid behind Back and the tools and… | Dec 16 | Dec 16 · [`4b2a58b`](https://github.com/Hulewat/north-prototype/commit/4b2a58b157e78a729aff1240aad4ce71543f0953) |
| **A monthly chart has its window** (Seth, Dec 16: "we should add the filter"): the product's own filter menu (the phone's date menu, desktop's Drop), top… | Dec 16 | Dec 16 · [`0310eed`](https://github.com/Hulewat/north-prototype/commit/0310eed7183bf44b4262d5f1f15681cbc10f6178) |
| **Today never collides with a date** On a chart's date row Today always shows, and any date within 8px of it gives way; check a month's chart as of its last… | Dec 16 | Dec 16 · [`4b2a58b`](https://github.com/Hulewat/north-prototype/commit/4b2a58b157e78a729aff1240aad4ce71543f0953) |
| **No title in the phone's top bar, scrolled or not, the chat's too** The bar holds the menu (or Back) and its moves; the page's own heading, or the question right under it, already said… | Dec 16 | Dec 16 · [`5b98d87`](https://github.com/Hulewat/north-prototype/commit/5b98d8755c178c5de9596d7fef2a9b69f4c757e4) |
| **North's read starts on the page's edge, with no logo before it** (Seth, Dec 16: "remove the logo. it throws off everything"). A team page's, a breakdown's and a deal's read alike. | Dec 16 | Dec 16 · [`80cfd46`](https://github.com/Hulewat/north-prototype/commit/80cfd4635a9507c6df2820e84c35693be5f296cc) |
| **A breakdown's figures come before its chart,** desktop and phone: the read, the stats, then the chart they come from, then the list (Seth, Dec 16). | Dec 16 | Dec 16 · [`80cfd46`](https://github.com/Hulewat/north-prototype/commit/80cfd4635a9507c6df2820e84c35693be5f296cc) |
| **A chart stands on the page's edge, every chart** Its y axis gutter is its widest label plus 8px (labW in open-charts measures it in the chart's own type), so that label… | Dec 16 | Dec 16 · [`2d8a299`](https://github.com/Hulewat/north-prototype/commit/2d8a29920b5020d3dfded1996adcecbe268e49e8) |
| **A page's header gets a rule once you scroll under it,** the open card's move (.cc-full.is-scrolled): a file or a breakdown scrolled past 8px shows a full-width hairline under… | Dec 16 | Dec 16 · [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) |
| **No hover, so a picture of many things reads out before it opens** On the heatmap a tap picks a square (the rest step back, it grows a touch, never a ring) and the card under it says what… | Dec 16 | Dec 16 · [`ad910cc`](https://github.com/Hulewat/north-prototype/commit/ad910ccb04e442909d68c3e99259323ed2a03a3d) |
| **A meeting's record is rows on hairlines, not boxes** A decision is the sentence of what was decided, no minute ("who cares about that"); tapping it opens the transcript at… | Dec 16 | Dec 16 · [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) |

### Every number carries its context

| Rule | Since | Last changed |
|---|---|---|
| Before a page is done, ask of every number on it: | Dec 16 | Dec 16 · [`92f2e1e`](https://github.com/Hulewat/north-prototype/commit/92f2e1ee9006d269bf408c9c5979e0858536c524) |
| **What is it?** Actual, so far this month, or a forecast. A forecast says so ("lands at"), and a month still running says "so far". | Dec 16 | Dec 16 · [`92f2e1e`](https://github.com/Hulewat/north-prototype/commit/92f2e1ee9006d269bf408c9c5979e0858536c524) |
| **Compared to what?** The one comparison that makes it good or bad: its target, its pace, last month. A number alone is a fact, not… | Dec 16 | Dec 16 · [`92f2e1e`](https://github.com/Hulewat/north-prototype/commit/92f2e1ee9006d269bf408c9c5979e0858536c524) |
| **Over what period?** The month, the quarter, December 31. A target's words name its own period, never a generic one. | Dec 16 | Dec 16 · [`92f2e1e`](https://github.com/Hulewat/north-prototype/commit/92f2e1ee9006d269bf408c9c5979e0858536c524) |
| **Does what's around it connect to it?** The chart draws the number itself (a forecast is drawn, not just stated); the list under it starts where the last period… | Dec 16 | Dec 16 · [`92f2e1e`](https://github.com/Hulewat/north-prototype/commit/92f2e1ee9006d269bf408c9c5979e0858536c524) |
| **Is it worth a picture?** A chart of zeros says nothing: show the things instead (which channels, who owns them). | Dec 16 | Dec 16 · [`92f2e1e`](https://github.com/Hulewat/north-prototype/commit/92f2e1ee9006d269bf408c9c5979e0858536c524) |

### Say the verb, North brings the rest (every action, every screen, every conversation)

| Rule | Since | Last changed |
|---|---|---|
| Anything you ask North to do (a meeting, a task, a message, a share, a reminder) fills its own gaps from context: what's on screen or what the… | Dec 3 | Dec 3 · [`a8f3cbe`](https://github.com/Hulewat/north-prototype/commit/a8f3cbe953471275f6c1506027ff143551113619) |
| It asks only what it truly can't guess: one question, inline, with suggestions to tap. Never a form. | Dec 3 | Dec 3 · [`a8f3cbe`](https://github.com/Hulewat/north-prototype/commit/a8f3cbe953471275f6c1506027ff143551113619) |
| Anything that reaches other people (invites, messages, shares) shows a preview first: one card, the same everywhere, each guess tappable to change… | Dec 3 | Dec 3 · [`a8f3cbe`](https://github.com/Hulewat/north-prototype/commit/a8f3cbe953471275f6c1506027ff143551113619) |
| Anything that only touches you (a task for yourself, a reminder) just happens, with Undo in the toast. | Dec 3 | Dec 3 · [`a8f3cbe`](https://github.com/Hulewat/north-prototype/commit/a8f3cbe953471275f6c1506027ff143551113619) |
| Then the work is visible where it lands: pencilled in on the tray's grey, the agent's working mark, the step lit up in action tense, filling in when… | Dec 3 | Dec 3 · [`a8f3cbe`](https://github.com/Hulewat/north-prototype/commit/a8f3cbe953471275f6c1506027ff143551113619) |

### Saying it to what needs you

| Rule | Since | Last changed |
|---|---|---|
| The same words work on every list of what needs you, said or typed, desktop and phone: Your Day's Needs you, Work, Sam's board, the phone's calls and… | Dec 20 | Dec 20 · [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) |
| With nothing open, "do it" opens the first one instead: you see it before it's done. | Dec 20 | Dec 20 · [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) |
| In a conversation with people, short words are for them: "yes" there is a reply, never a decision. Only the plan in front of you takes a yes there. | Dec 20 | Dec 20 · [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) |
| "Take care of these" (or "handle my to-dos", "deal with what's waiting on me") plans what's on screen, else everything that needs you: what North can… | Dec 20 | Dec 20 · [`daf707b`](https://github.com/Hulewat/north-prototype/commit/daf707bd1ae7098412b7e231fd9207e53f2d226f) |
| The meeting card's family (the meeting, the send, the plan) writes its words in graphite; navy is only its moves: the ×'s, the arrow, Add someone, the… | Dec 20 | Dec 20 · [`daf707b`](https://github.com/Hulewat/north-prototype/commit/daf707bd1ae7098412b7e231fd9207e53f2d226f) |
| "Do them all" and "approve all" still just do them: they already say all. | Dec 20 | Dec 20 · [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) |
| Opening something you can see needs no word from North: on the phone a voice-opened page shows no toast; what it did (made, snoozed, handed off) does. | Dec 20 | Dec 20 · [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) |

### Asking: K points, ⌘K just asks

| Rule | Since | Last changed |
|---|---|---|
| K (and ⌥-click) means "about this": the thing under the pointer comes with the question. ⌘K, the Ask row and typing anywhere mean "I have a question"… | Dec 15 | Dec 15 · [`6d9c81e`](https://github.com/Hulewat/north-prototype/commit/6d9c81e5e99912f67c867ef436b429d09a3c5330) |
| With K, your words decide: a question that's about the thing ("this", "it", a word from its name, a short "why?", nothing typed) is answered about it… | Dec 15 | Dec 15 · [`6d9c81e`](https://github.com/Hulewat/north-prototype/commit/6d9c81e5e99912f67c867ef436b429d09a3c5330) |
| The bubble follows the pointer only until you type; the first letter pins it, and what it's about, so its × can be reached. Backspace in an empty… | Dec 15 | Dec 15 · [`6d9c81e`](https://github.com/Hulewat/north-prototype/commit/6d9c81e5e99912f67c867ef436b429d09a3c5330) |

### Desktop is not the phone, the other way round too

| Rule | Since | Last changed |
|---|---|---|
| Porting a phone idea to desktop means the same capability in desktop's own surfaces (its file viewer, its panels, its calendar), using the room. Never… | Dec 3 | Dec 3 · [`edebf36`](https://github.com/Hulewat/north-prototype/commit/edebf3639760afa23d58701d37259ed897f01ba2) |
| Anything already made (decks, reports, docs, charts) opens as a page that takes over the main panel the way the chat does: it grows out of what you… | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |

### One transition

| Rule | Since | Last changed |
|---|---|---|
| "Put every open and close through a single function that knows all the regions of the page, so nothing can be left out", then "bring the one… | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |
| Every open and close of a page, Ask North (from the sidebar, ⌘K or Back), a conversation in the chat, and a file opened as a page goes through… | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |
| The sidebar and the chat's list of conversations never turn: the row you picked lights at once, the way a sidebar does. | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |
| A layer that arrives over another grows or slides out of what you clicked (a file page from its row, a file beside the talk from the talk's edge), and… | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |
| A file beside the talk takes its room from the right, and the talk's column stays centred in what's left on the same frame. Where there isn't room for… | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |
| Heavy work that can wait (a new chat's texture) waits until the turn is done. | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |
| Checked by `tools/review/north-turns.js`: a region that pops, stalls while it fades (the page's own scripts filling a slow frame), snaps, or moves… | Dec 15 | Dec 15 · [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) |

### Buttons

| Rule | Since | Last changed |
|---|---|---|
| A move is navy (filled) or outlined (navy text, a thin navy edge). No tan or grey filled buttons: Not now is outlined. | Dec 3 | Dec 3 · [`6896f48`](https://github.com/Hulewat/north-prototype/commit/6896f483dd5c1edf65e0e33ff55951c924ad301a) |
| Buttons down one list are one width, the widest one's, on the same right edge, their words centred (Seth, Dec 20: "can we have the buttons be the same… | Dec 20 | Dec 20 · [`8200110`](https://github.com/Hulewat/north-prototype/commit/8200110116065e250ca65cc51c19b2822bbeb5fa) |
| Something you play (a video, a clip) plays by clicking the thing itself; its play control sits on it, in a corner, never as a separate button above or… | Dec 3 | Dec 3 · [`6896f48`](https://github.com/Hulewat/north-prototype/commit/6896f483dd5c1edf65e0e33ff55951c924ad301a) |

### Fields

| Rule | Since | Last changed |
|---|---|---|
| A field's name sits inside its box, never above it. Click in and the name steps up and shrinks (14 to 10, `field.label`), out of the way of what you… | Dec 14 | Dec 14 · [`e94b19f`](https://github.com/Hulewat/north-prototype/commit/e94b19f3eda074bc140dc244ca38f73bd06d1f6b) |
| The box is a soft navy tint, radius 4 (`radius-check`), 52 tall, with a 0.5 hairline in `--line` on every state (Seth's Figma edit, Dec 14: North ·… | Dec 14 | Dec 14 · [`e94b19f`](https://github.com/Hulewat/north-prototype/commit/e94b19f3eda074bc140dc244ca38f73bd06d1f6b) |
| What you type is 14 and 500, in `--ink`. On the phone it and the empty name are 16 and 500 (smaller and the phone zooms the page; thinner reads as… | Dec 14 | Dec 14 · [`ad69f6c`](https://github.com/Hulewat/north-prototype/commit/ad69f6cd8990905474c79dfc513081b70f9cf458) |
| A longer answer wraps and the box grows down with it, a line at a time (eight, then it scrolls); it never runs off sideways (Seth: "it should grow up… | Dec 14 | Dec 14 · [`e94b19f`](https://github.com/Hulewat/north-prototype/commit/e94b19f3eda074bc140dc244ca38f73bd06d1f6b) |
| No drawn cursor in the designs: the focus tint says you're in it. | Dec 14 | Dec 14 · [`e94b19f`](https://github.com/Hulewat/north-prototype/commit/e94b19f3eda074bc140dc244ca38f73bd06d1f6b) |
| Kinds (forms.jsx; North · Form field in Figma): one field with optional parts, never a new component. A prefix or suffix ($, %, +1) is part of the… | Dec 14 | Dec 14 · [`90326f6`](https://github.com/Hulewat/north-prototype/commit/90326f65160cdc864604bdc500671a11b907ecb7) |
| A field has two greys: `--mute` for what describes it (the name, the chevron) and the darker `--ink` (#545454, the grey of a menu's other options) for… | Dec 14 | Dec 14 · [`ad69f6c`](https://github.com/Hulewat/north-prototype/commit/ad69f6cd8990905474c79dfc513081b70f9cf458) |
| No icons in a field: the name already says what goes in, and an envelope beside "Email" says it twice; at the size a field needs, they read as a toy… | Dec 14 | Dec 14 · [`90326f6`](https://github.com/Hulewat/north-prototype/commit/90326f65160cdc864604bdc500671a11b907ecb7) |
| A line under a field always leads to the fix (Seth: "Did you mean heather@gmail.com? Yeah I did, but I have no way of updating it"). When North can… | Dec 14 | Dec 14 · [`90326f6`](https://github.com/Hulewat/north-prototype/commit/90326f65160cdc864604bdc500671a11b907ecb7) |
| A problem is one line under the box in `--alert`, said plainly ("That's already on the list."), and clears as you type. | Dec 14 | Dec 14 · [`6d5ac96`](https://github.com/Hulewat/north-prototype/commit/6d5ac965b5552607d77bbc95904711b9b348740f) |
| A form inside a page grows in place where its result will land (the deal page's "Add someone at Coastline" opens under Their side and the person… | Dec 14 | Dec 14 · [`ad69f6c`](https://github.com/Hulewat/north-prototype/commit/ad69f6cd8990905474c79dfc513081b70f9cf458) |

### Overrides

| Rule | Since | Last changed |
|---|---|---|
| None. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |

### Signature moments (where flow-audit pushes)

| Rule | Since | Last changed |
|---|---|---|
| Agents do your part, and you watch them work live. | Dec 3 | Dec 3 · [`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2) |
| Drafts come from you and stay private until you send them. | Dec 3 | Dec 3 · [`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2) |
| Routines are offered in context, at the moment they'd help. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| A routine is built around the person: what North saw them do a lot, the way they do it. It carries no preset filters (Only deals over $20K, Only Sales… | Dec 16 | Dec 16 · [`9d7b4c5`](https://github.com/Hulewat/north-prototype/commit/9d7b4c51878d3850ef61bc813b6378380c142bf9) |
| A routine is its owner's: it shows on their Agents page and answers to them only (routines.jsx mine()). Anyone else sees what it makes only when the… | Dec 16 | Dec 16 · [`701ee7e`](https://github.com/Hulewat/north-prototype/commit/701ee7eb589dc426e0ca2e6ff5ce01f662ea1afd) |
| A routine is personal, and so is who uses one: North never tells anyone that someone else asks for the same thing or runs the same routine, and never… | Dec 19 | Dec 19 · [`444f773`](https://github.com/Hulewat/north-prototype/commit/444f77396646c84d14dc312bf3fc862d334fd518) |
| A routine that would help the whole team can be shared: its owner's Share with &lt;team> hands it to the team as an offer, theirs to take (a copy each… | Dec 16 | Dec 16 · [`114e07c`](https://github.com/Hulewat/north-prototype/commit/114e07cf6adb9307ce16b7941051fde6dd1143e9) |
| Deals are scored. | Dec 3 | Dec 3 · [`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2) |
| Meeting tasks reach you as cards, and "done" goes back to whoever asked. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |
| Ask (⌘K) knows what you're hovering. Voice is the same Ask. The Ask bubble opens at the pointer, even where it covers a neighbouring tile's name; kept… | Dec 3 | Dec 15 · [`2095737`](https://github.com/Hulewat/north-prototype/commit/20957372b76c96e01018984f03a7d3a665c04db9) |

### Compare against

| Rule | Since | Last changed |
|---|---|---|
| Linear's inbox, Superhuman, Slack's sidebar, Glass, Ramp, Notion AI. | Dec 3 | Dec 3 · [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) |

### Every chart is live, decks included

| Rule | Since | Last changed |
|---|---|---|
| A chart North makes is never a picture. Wherever it's the thing you're looking at (a page, the slide you're on, a doc opened full) it answers the… | Dec 4 | Dec 4 · [`e275aa9`](https://github.com/Hulewat/north-prototype/commit/e275aa98c71013d236d07121a7fa57fbad216cd3) |

### A list beside a chart says how it relates, and adds up

| Rule | Since | Last changed |
|---|---|---|
| Seth couldn't tell how "Moved NRR most this month" related to the chart (its rows summed to −0.3 pts against a −0.8 pt drop), and three named accounts… | Dec 10 | Dec 10 · [`d645fe0`](https://github.com/Hulewat/north-prototype/commit/d645fe0c03c074d8b7865463c0ff76a98cd36eeb) |
| The heading is a row: what the list explains on the left ("Sep → Oct", or "October" for a split of October), its total on the right, the same type. | Dec 10 | Dec 10 · [`d645fe0`](https://github.com/Hulewat/north-prototype/commit/d645fe0c03c074d8b7865463c0ff76a98cd36eeb) |
| The rows are kinds of movement, the way a revenue team reads a bridge: new logos, expansion, downgrades, churn. They add up to the heading. Anything… | Dec 10 | Dec 10 · [`d645fe0`](https://github.com/Hulewat/north-prototype/commit/d645fe0c03c074d8b7865463c0ff76a98cd36eeb) |
| A row is its name and its change, nothing between. Hovering a row changes one thing only: the chart shows October without it (in the chart's own… | Dec 10 | Dec 10 · [`6ac59dd`](https://github.com/Hulewat/north-prototype/commit/6ac59dd96be047dc4e8a6805a48b6c2c1bc92840) |
| A row of accounts has a chevron and opens every account in it over the side panel, biggest first, headed in words ("9 accounts removed teams from… | Dec 10 | Dec 10 · [`6ac59dd`](https://github.com/Hulewat/north-prototype/commit/6ac59dd96be047dc4e8a6805a48b6c2c1bc92840) |
| Built once: `moverList`, `KINDS` and `Drill` in App.jsx (desktop and phone) and the `ghost` prop on MonthlyBars/MonthlyLine. | Dec 10 | Dec 10 · [`6ac59dd`](https://github.com/Hulewat/north-prototype/commit/6ac59dd96be047dc4e8a6805a48b6c2c1bc92840) |

### Team pages: same bones, each team's own heart

| Rule | Since | Last changed |
|---|---|---|
| Every team page has the same structure: the team (people, score), an ask scoped to it ("Ask anything about Sales, or @ someone on it…"), its numbers… | Dec 4 | Dec 4 · [`a2a3e4c`](https://github.com/Hulewat/north-prototype/commit/a2a3e4cdcc7d5658234474dcd5825a556f63bc26) |
| **Sales** the deck everyone sells from (version, what changed with the slide, who's on it and what the change means for each… | Dec 4 | Dec 4 · [`a2a3e4c`](https://github.com/Hulewat/north-prototype/commit/a2a3e4cdcc7d5658234474dcd5825a556f63bc26) |
| **Marketing** what's going out, on a ruler of days. **Onboarding:** each new customer's first week, day by day. **Customer Value:**… | Dec 4 | Dec 4 · [`a2a3e4c`](https://github.com/Hulewat/north-prototype/commit/a2a3e4cdcc7d5658234474dcd5825a556f63bc26) |
| **On the phone (mteam.jsx, Dec 15)** a team page is desktop's, in the same order, drawn with the phone's parts: the Dashboard's tiles and goals (a tile opens… | Dec 15 | Dec 15 · [`9c1abd3`](https://github.com/Hulewat/north-prototype/commit/9c1abd34f1e014493dc61af43304f9ab3459ce05) |
| **The page says whose numbers they are, so a tile doesn't** "GRR", not "Customer Value GRR"; Sales' lanes are a switch over its tiles. (Desktop's KeyMetrics `unLane` does the… | Dec 15 | Dec 15 · [`9c1abd3`](https://github.com/Hulewat/north-prototype/commit/9c1abd34f1e014493dc61af43304f9ab3459ce05) |
| **Long content is cut, and the rest is one click away** (Seth, Dec 17: "the long content needs truncate and clicking on it brings up a tooltip"; it replaces "a name takes a… | Dec 17 | Dec 17 · [`5e94444`](https://github.com/Hulewat/north-prototype/commit/5e944440ec08c52f6daedbb0344dd30152af293d) |
| **A chart's labels never touch** Where the columns are too close for every label (a phone), every other one shows (or every third), counted from now; the… | Dec 15 | Dec 15 · [`9c1abd3`](https://github.com/Hulewat/north-prototype/commit/9c1abd34f1e014493dc61af43304f9ab3459ce05) |
| **Every row opens something** Its breakdown, its file, its page, its practice; a row with none of its own asks North about it ("About HubSpot: "), on… | Dec 15 | Dec 15 · [`9c1abd3`](https://github.com/Hulewat/north-prototype/commit/9c1abd34f1e014493dc61af43304f9ab3459ce05) |
| **The team's faces are desktop's** (dept.jsx `teamPeople`): the same three in the same order, photos first, then agents working on it, then initials, never… | Dec 16 | Dec 16 · [`ed9527d`](https://github.com/Hulewat/north-prototype/commit/ed9527d261a4ca3e3daa1c1ac9509265fe9e5a10) |

### Company Health on the phone

| Rule | Since | Last changed |
|---|---|---|
| Desktop's page in the same order, from the phone's parts: the title and score (the Dashboard's goal bar), the filters as the phone's date menus (the… | Dec 16 | Dec 16 · [`bafe999`](https://github.com/Hulewat/north-prototype/commit/bafe999bf2fbd8afa993eda1ffdcda7e443cfac5) |
| **The heatmap keeps desktop's shape** The lanes down the side ("Outbound: 63" in its status colour), their five numbers as squares of desktop's heat colour… | Dec 16 | Dec 16 · [`bafe999`](https://github.com/Hulewat/north-prototype/commit/bafe999bf2fbd8afa993eda1ffdcda7e443cfac5) |
| **The address follows what's open** #company-health, and #metric-r-c while a lane's number is open, so a window narrowed or widened lands on the same thing… | Dec 16 | Dec 16 · [`bafe999`](https://github.com/Hulewat/north-prototype/commit/bafe999bf2fbd8afa993eda1ffdcda7e443cfac5) |

### Agents on the phone

| Rule | Since | Last changed |
|---|---|---|
| Desktop's teams view from the phone's parts: the strip of teams scrolling under the thumb (the others step back), the team in its own art (desktop's… | Dec 16 | Dec 16 · [`9bcaff7`](https://github.com/Hulewat/north-prototype/commit/9bcaff77c998a2b061c8befa141328f822388e6a) |

### Never an orphan

| Rule | Since | Last changed |
|---|---|---|
| No line of text ends with one word alone on it, anywhere. Prose is `text-wrap: pretty`; short text (a title, a label, a tile's name, a menu's option)… | Dec 16 | Dec 16 · [`e6f87c9`](https://github.com/Hulewat/north-prototype/commit/e6f87c9e790fc2ef0406c94c15dc1d4fd7b4bdec) |

### Space has three steps you can see

| Rule | Since | Last changed |
|---|---|---|
| Now part of the foundation: see "Hierarchy" at the top (`--step-on`, `--step-group`, `--step-section`). | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |

### Settings

| Rule | Since | Last changed |
|---|---|---|
| Built twice in a day: the first was "lazily put together" (Seth), so the second started from how Claude, Linear and Notion do it. Same groups on… | Dec 16 | Dec 16 · [`2aff4ab`](https://github.com/Hulewat/north-prototype/commit/2aff4ab17c0b295c090cc26d47fea1e3a814863d) |
| **No title** (Seth: "remove the settings title … we dont need it both on mobile and desktop"): the sidebar (the phone's menu) already… | Dec 16 | Dec 16 · [`3059b67`](https://github.com/Hulewat/north-prototype/commit/3059b670baffbeb82ac9cf762067176b9d54ad89) |
| **You first, with no heading** (Seth: "we dont need the word you"). Avatar uncropped (96 desktop, 72 phone), name and role as the account has them, not… | Dec 16 | Dec 16 · [`3059b67`](https://github.com/Hulewat/north-prototype/commit/3059b670baffbeb82ac9cf762067176b9d54ad89) |
| **Being tried (Dec 16, html.sv2, on by default)** desktop keeps your profile in its own column (avatar, name, email, your crew) that stays while the sections scroll on… | Dec 16 | Dec 16 · [`abbbfce`](https://github.com/Hulewat/north-prototype/commit/abbbfce95012d9bc259f75e3e170a3aeb48fe9ce) |
| **Your crew levels up** (Seth: "team sees timezone who cares … we can make it gamification"; "lets see 1"). Under your name, each agent with a… | Dec 16 | Dec 16 · [`a4ce362`](https://github.com/Hulewat/north-prototype/commit/a4ce362bd6de8476385ff8c2923d1acde41884ae) |
| **It was the first page on the hierarchy** (Seth: "yes i like this much better"), and it reads the foundation's tokens. `?h=0` shows it without, to compare. | Dec 17 | Dec 17 · [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) |
| **What agents do without asking: one toggle per kind of action** (Seth: "toggles"), on = it just happens. Grouped by who sees the result, as Claude splits a connector's read-only and… | Dec 16 | Dec 16 · [`2aff4ab`](https://github.com/Hulewat/north-prototype/commit/2aff4ab17c0b295c090cc26d47fea1e3a814863d) |
| **Earned trust is offered, never assumed** When you've OK'd every one of something an agent asked about, its row says so in one underlined navy line, as short as… | Dec 16 | Dec 16 · [`e6f87c9`](https://github.com/Hulewat/north-prototype/commit/e6f87c9e790fc2ef0406c94c15dc1d4fd7b4bdec) |
| **What reaches you is three toggles** (Seth: "we dont need email. this is toggle crazieness", about a grid of kinds by channels): your phone (what needs you… | Dec 16 | Dec 16 · [`2074937`](https://github.com/Hulewat/north-prototype/commit/2074937f2ffdde8d493314f6b7fa9410eef77785) |
| **Connected apps have their marks** (Seth: "real icons"): a tray tile with the app's mark, what North uses it for, Connect for one that isn't, ··· with… | Dec 16 | Dec 16 · [`2aff4ab`](https://github.com/Hulewat/north-prototype/commit/2aff4ab17c0b295c090cc26d47fea1e3a814863d) |
| The toggle (settings.jsx `Toggle`): navy on, the tray's tint off, a paper knob on the app's spring; focus is a navy wash, never a stroke. Phone rows… | Dec 16 | Dec 16 · [`2aff4ab`](https://github.com/Hulewat/north-prototype/commit/2aff4ab17c0b295c090cc26d47fea1e3a814863d) |

### The system page shows the real thing

| Rule | Since | Last changed |
|---|---|---|
| "rest state is top left and the title next to it … the components should be interactive. its for when there is more than one type of component on the… | Dec 14 | Dec 14 · [`667f641`](https://github.com/Hulewat/north-prototype/commit/667f6418eafc45cc8c3b76b7a767e507ee620a79) |
| **An opened component is North, running** The page loads the product (north.html) cropped to the component (case/live.js: where it lives, the steps to get there… | Dec 14 | Dec 14 · [`667f641`](https://github.com/Hulewat/north-prototype/commit/667f6418eafc45cc8c3b76b7a767e507ee620a79) |
| **One per kind** A page with one kind of component shows it alone, untitled. Titles and a full-width line between them only when the page… | Dec 14 | Dec 14 · [`667f641`](https://github.com/Hulewat/north-prototype/commit/667f6418eafc45cc8c3b76b7a767e507ee620a79) |
| **The component on the page's own paper** Whatever the app paints behind it (its panel's white, a card's edge) and whatever floats over it (the phone's North… | Dec 14 | Dec 14 · [`667f641`](https://github.com/Hulewat/north-prototype/commit/667f6418eafc45cc8c3b76b7a767e507ee620a79) |
| **Nothing runs past its box or the page** A whole page as an example is scaled to fit whole, never cut by the notes; the Overview's asks scale as a group to stay… | Dec 14 | Dec 14 · [`667f641`](https://github.com/Hulewat/north-prototype/commit/667f6418eafc45cc8c3b76b7a767e507ee620a79) |
| **Films keep the product's lines** Every scale of a film with alpha is premultiplied (ffmpeg premultiply, PIL RGBa): straight alpha turned #e8e8e8… | Dec 14 | Dec 14 · [`667f641`](https://github.com/Hulewat/north-prototype/commit/667f6418eafc45cc8c3b76b7a767e507ee620a79) |

### Showing North off (the design system's Overview, a deck, any showcase)

| Rule | Since | Last changed |
|---|---|---|
| "The overview bento boxes are still lazy … the other looping animations are so quick and full of so much content it's not an actual bento box." His… | Dec 11 | Dec 11 · [`2d32c48`](https://github.com/Hulewat/north-prototype/commit/2d32c48008f32dcd0a3a3ee26fb5e6d865286258) |
| **A box holds one idea, big** One micro moment (the hover, the caption at the pointer, a huddle, the keys) at 1.5 to 3x, or a macro crop that runs off… | Dec 11 | Dec 11 · [`2d32c48`](https://github.com/Hulewat/north-prototype/commit/2d32c48008f32dcd0a3a3ee26fb5e6d865286258) |
| **It plays once, at the product's speed, then rests** The boxes take turns so one thing moves at a time. A box you point at plays for you. | Dec 11 | Dec 11 · [`2d32c48`](https://github.com/Hulewat/north-prototype/commit/2d32c48008f32dcd0a3a3ee26fb5e6d865286258) |
| **Nothing shakes** Whoever is talking rises a step and settles. No spring bounces on figures or faces (the crew's hop and the huddle's 1.12… | Dec 11 | Dec 11 · [`2d32c48`](https://github.com/Hulewat/north-prototype/commit/2d32c48008f32dcd0a3a3ee26fb5e6d865286258) |
| **References before building** A new visual concept starts from two or three references (ask Seth, or bring some from outside the category) and a… | Dec 11 | Dec 11 · [`2d32c48`](https://github.com/Hulewat/north-prototype/commit/2d32c48008f32dcd0a3a3ee26fb5e6d865286258) |
| **The mark keeps its gradient** Dress it in one of North's own patterns only in its own blues, tone on tone (the Ring's wedges cut into it, say), never… | Dec 11 | Dec 11 · [`188e534`](https://github.com/Hulewat/north-prototype/commit/188e5345ca09c7bfc28d5f6c508a7bd0627c4a15) |
| **Charts are eye candy too** The crew never stands alone as a wall of agents: each team sits beside the number it moves, drawn big from the product's… | Dec 11 | Dec 11 · [`188e534`](https://github.com/Hulewat/north-prototype/commit/188e5345ca09c7bfc28d5f6c508a7bd0627c4a15) |
| **Never a screenshot tilted in CSS** It reads as cheap ("it's not 3D elements so it looks cheap"). The title box shows one of the product's own moves instead… | Dec 11 | Dec 11 · [`8ca98b8`](https://github.com/Hulewat/north-prototype/commit/8ca98b8225e550c6683b6131fe02856ab1511692) |
| **A question goes to North's chat, never to a page** K, then a question (or Enter on "What is this?"), opens North's own chat docked beside the page, so the thing stays in… | Dec 14 | Dec 14 · [`7b49cba`](https://github.com/Hulewat/north-prototype/commit/7b49cba90d883ba597344030d8ae6d0af9977ef3) |
| **The system is one system: every page works the same way** (Seth, Dec 14: "some of the containers aren't clickable and some are so it makes it confusing … the for people and for… | Dec 14 | Dec 14 · [`473f124`](https://github.com/Hulewat/north-prototype/commit/473f1248a24e0c0ee7b5e748781947357b3ceccf) |
| **Finding a thing is one word, and every component says when to use it** (Seth, Dec 14: "I'm more worried about the ease of finding something, like hey I just want the buttons"). Find sits at… | Dec 14 | Dec 14 · [`85bb8c6`](https://github.com/Hulewat/north-prototype/commit/85bb8c63989f229047b6b8729c234f501f855d49) |

## Every change to DESIGN-RULES.md, newest first

| Day | Commit | What changed | Sections it touched | Lines |
|---|---|---|---|---|
| Dec 20 | [`8200110`](https://github.com/Hulewat/north-prototype/commit/8200110116065e250ca65cc51c19b2822bbeb5fa) | One width for a list's buttons (rule + eqw.js + lint 45, proven on the build before: 76-128px, now one width); Your Day's 'All 7 tasks can be handed off · Hand off' heads the list; the phone's Your Day has the same line… | Buttons | +4 −0 |
| Dec 20 | [`daf707b`](https://github.com/Hulewat/north-prototype/commit/daf707bd1ae7098412b7e231fd9207e53f2d226f) | The plan's rows numbered; the meeting card family's words in graphite, navy only for its moves (Seth, Dec 20: 'I think we need numbers or something? Title and subtaks are the same'; 'should we use black') | Saying it to what needs you | +5 −1 |
| Dec 20 | [`8785cc4`](https://github.com/Hulewat/north-prototype/commit/8785cc4ccfb2fabcf3338e5d309050361824f44e) | The plan's rows: who takes it said once, no faces, and the line fills its width (Seth, Dec 20: 'the line width is so short ans do we need name and profile pic') | Saying it to what needs you | +3 −1 |
| Dec 20 | [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) | Saying it to what needs you (Seth, Dec 20: 'what we have now should work everywhere and take care of these'): next, do it, not now and back work every list of what needs you, said or typed, desktop and phone (Your Day… | Saying it to what needs you | +17 −0 |
| Dec 19 | [`444f773`](https://github.com/Hulewat/north-prototype/commit/444f77396646c84d14dc312bf3fc862d334fd518) | Seth's Dec 19 answers: a routine is personal, so North never tells anyone who else uses one (rules); the three routine ideas dropped; the heatmap's scroll bar stays (his Dec 18 call) | Signature moments (where flow-audit pushes) | +1 −0 |
| Dec 19 | [`c6a3b54`](https://github.com/Hulewat/north-prototype/commit/c6a3b546fadbb25e4e4f72f6eeba1d04854414d3) | Below 960 the rail's button slides the whole sidebar out over the page, as Linear does (Seth: yes like linear); Esc, a tap off it (which does nothing else) or a place picked puts it back; rules and spec | Check as | +1 −1 |
| Dec 19 | [`b445c20`](https://github.com/Hulewat/north-prototype/commit/b445c2095e30450e817f657af47beaeff5015962) | Rules and spec: only what's drawn takes a tap (the North button's circle, not its box); the lint row names 44 and a place it can't reach | Phone | +1 −0 |
| Dec 18 | [`fa01bc2`](https://github.com/Hulewat/north-prototype/commit/fa01bc2c2a4d3d208f9f0378b41c4ecc31a45d79) | Not now is the outline button on the phone too (rules and spec said tray; the code has been outlined since 6896f48); doccheck fails a tray Not now | Phone | +1 −1 |
| Dec 18 | [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | Engineering spec rewritten from the code; doccheck keeps it honest; tokens.md and behaviours regenerated; rules' stale lines fixed | Check as; Anchors; Color roles (data and status; words take the hierarchy's roles) | +5 −5 |
| Dec 18 | [`801f26b`](https://github.com/Hulewat/north-prototype/commit/801f26babd84c8d92394603e1ead25595fbfc0f5) | A routine's second move is Edit, North's outline with no fill, on desktop and the phone (Cancel too while editing); lint 40 (Seth: just blue outline button no fill and dont say it) | Phone | +1 −1 |
| Dec 18 | [`e05f249`](https://github.com/Hulewat/north-prototype/commit/e05f249c19028d05f5161e327ea9fb84dc510be8) | The phone: Watching (the list and its sheet, one with desktop's), Files shared in conversations, the routine store's cards with when (How often, Day, Time); a chat card's buttons are the chat's and its moves sit on its… | Phone | +1 −1 |
| Dec 17 | [`c38033f`](https://github.com/Hulewat/north-prototype/commit/c38033fae14518017e8393a2b4da927726317b81) | Company Health on the hierarchy: words in graphite (title, sections, heatmap squares, ARR card, tiles, rows), section names at section size, phone too; opened tile names are words on both phone pages; the layer never… | Hierarchy: the foundation | +4 −0 |
| Dec 17 | [`5ca2cae`](https://github.com/Hulewat/north-prototype/commit/5ca2cae6c4ef4169f0eeff8a2cf34cf4224a00ad) | Agents wears the hierarchy, desktop, phone and the org chart; lint covers Agents and keeps its white on purpose; the motion check opens it (Seth, Dec 17) | Hierarchy: the foundation | +3 −1 |
| Dec 17 | [`4736b50`](https://github.com/Hulewat/north-prototype/commit/4736b503e998b0c72509a57ae43a244fd73ebee6) | drift: what opens over a page is on the hierarchy | Hierarchy: the foundation | +1 −1 |
| Dec 17 | [`5e94444`](https://github.com/Hulewat/north-prototype/commit/5e944440ec08c52f6daedbb0344dd30152af293d) | Long content is cut and the rest is a click away (LongText, the description tooltip); inside a tile or row it's only cut; lint 12 and heavy.js check it (Seth, Dec 17) | Team pages: same bones, each team's own heart | +1 −1 |
| Dec 17 | [`86bd0d0`](https://github.com/Hulewat/north-prototype/commit/86bd0d06a8d3c0c155f7e04ce61389140620b06a) | Breakdown pages: the eyebrow is one Back named for where it goes, centred; a status sits on the figures' baseline; the read on the name (Seth, Dec 17) | Hierarchy: the foundation | +2 −0 |
| Dec 17 | [`e736379`](https://github.com/Hulewat/north-prototype/commit/e736379ecc14932753cd238e1209991b48455a5c) | Team pages: the read sits on the name at the detail size, regular weight; a figure beside its ticks takes their colour (Seth, Dec 17) | Hierarchy: the foundation | +5 −0 |
| Dec 17 | [`f79c6ba`](https://github.com/Hulewat/north-prototype/commit/f79c6bac8db07faa9bba4f89cd809bb904de8d31) | Every team page wears the hierarchy (Seth, Dec 17); lint covers them on desktop, north-turns opens them; the timeout rule | Hierarchy: the foundation | +4 −2 |
| Dec 17 | [`a5de634`](https://github.com/Hulewat/north-prototype/commit/a5de6343bce2f926475b13c4b7b48dd406bb763d) | Salmon dots: no outline on bars and rows, the chart points keep their ring (Seth, Dec 17) | Color roles (data and status; words take the hierarchy's roles) | +1 −1 |
| Dec 17 | [`e9ee0a6`](https://github.com/Hulewat/north-prototype/commit/e9ee0a6ffeee2af49ed06495554513d634cc6dd9) | DESIGN-RULES: the calls the hierarchy walk made (rows stay words, a pickable grid, what's on, figures, a number page, the first group, one detail style); backlog: Sales' AE figures run past the edge | Hierarchy: the foundation | +14 −1 |
| Dec 17 | [`3c3db24`](https://github.com/Hulewat/north-prototype/commit/3c3db248f2db7fe841a87ff97c71b296c22c7d36) | The hierarchy is the foundation: words, type and space by role (tokens in shell.html :root and the design system), lint 26 (three steps) and 27 (navy only for moves) | Hierarchy: the foundation; Type (pages not yet walked onto the hierarchy); Color roles (data and status; words take the hierarchy's roles); Space has three steps you can see; Settings | +41 −8 |
| Dec 16 | [`a4ce362`](https://github.com/Hulewat/north-prototype/commit/a4ce362bd6de8476385ff8c2923d1acde41884ae) | Settings crew: a row isn't a link (Agents says nothing about this agent's progress); it shows, the hover says the rest, desktop and phone | Settings | +2 −1 |
| Dec 16 | [`208702e`](https://github.com/Hulewat/north-prototype/commit/208702eb642ed3432996bb386dd5ea7278cb67d7) | Settings crew: a face, the name and North's tick bar, two type styles, no title over it; the level moves into the hover (Seth: 'level 3 4 and 5 are all the way over there … do we need that titel') | Settings | +3 −1 |
| Dec 16 | [`70ce37a`](https://github.com/Hulewat/north-prototype/commit/70ce37a73519ea7cb223bb38eb2907591ae6c839) | Settings crew: North's tick bar (work.jsx Bar, as it is) instead of the concept page's TickRow; lint flags TickRow borrowed anywhere; lesson logged | Settings | +2 −2 |
| Dec 16 | [`abbbfce`](https://github.com/Hulewat/north-prototype/commit/abbbfce95012d9bc259f75e3e170a3aeb48fe9ce) | Settings: your crew levels up (Seth: 'team sees timezone who cares … gamification'). Team, Sees and Time zone go; each agent gets a level from what you OK'd as it wrote it, the Agents page's ticks in its hue, a hover… | Settings | +6 −2 |
| Dec 16 | [`3059b67`](https://github.com/Hulewat/north-prototype/commit/3059b670baffbeb82ac9cf762067176b9d54ad89) | Settings: the profile back as Seth had it (avatar, name, team, what you see, time zone, who works for you; avatar edit on hover); only the title is gone, on desktop and the phone. The profile column sits level with the… | Settings | +10 −9 |
| Dec 16 | [`8a6c055`](https://github.com/Hulewat/north-prototype/commit/8a6c055f5ee5fb8a3f84820fcbe70c19af0fb857) | Settings: no title and no profile on desktop or the phone (only you see it, and you know it); the page opens on its first choice. Edit your avatar moves to the account menu, where your face is. lint 24: your own email… | Settings | +9 −8 |
| Dec 16 | [`c42210f`](https://github.com/Hulewat/north-prototype/commit/c42210f5624c08f48e263600c21e3a8ed6f25b86) | Settings: your profile in its own column on desktop (team, what your seat sees, time zone, who works for you) while the sections scroll on the right; the phone's groups in North's cards; the trust line's room inside its… | Settings | +4 −0 |
| Dec 16 | [`e6f87c9`](https://github.com/Hulewat/north-prototype/commit/e6f87c9e790fc2ef0406c94c15dc1d4fd7b4bdec) | Settings wears the hierarchy layer; space in three visible steps; the avatar edits on hover (a pencil on the phone); the trust line cut to 'You OK'd all 18 this month. Stop asking'. Never an orphan: pretty prose… | Never an orphan; Space has three steps you can see; Settings | +17 −4 |
| Dec 16 | [`2074937`](https://github.com/Hulewat/north-prototype/commit/2074937f2ffdde8d493314f6b7fa9410eef77785) | What reaches you: three toggles (your phone, Google Chat, quiet hours with its hours under its name), no email, no grid (Seth: "toggle crazieness") | Settings | +4 −2 |
| Dec 16 | [`2aff4ab`](https://github.com/Hulewat/north-prototype/commit/2aff4ab17c0b295c090cc26d47fea1e3a814863d) | Settings, rebuilt from how Claude, Linear and Notion do it: you first with no heading; a toggle per kind of agent action, grouped by who sees the result; earned trust offered in one line; what reaches you as a grid… | Settings | +18 −12 |
| Dec 16 | [`790cc1e`](https://github.com/Hulewat/north-prototype/commit/790cc1e8e329370f8a27d11d02b5d838b947c07f) | Every desktop dropdown is cream: the page frame sets --dd-fill once (Company Health's and ARR movement's filters were white, the docked bar too). The phone's sections sit 56px apart on every page (lint 22, proven on the… | Phone | +3 −2 |
| Dec 16 | [`b59fab5`](https://github.com/Hulewat/north-prototype/commit/b59fab5001c25b7e25f783f59e776431e3a682f9) | Settings, desktop and phone: you (avatar to the avatar page; name and role not editable), what agents do without asking (Ask first or Just do it), what reaches you, connected apps (company data goes to RevOps). One store… | Agents on the phone; Settings | +14 −0 |
| Dec 16 | [`92f2e1e`](https://github.com/Hulewat/north-prototype/commit/92f2e1ee9006d269bf408c9c5979e0858536c524) | Every number carries its context: a meaning pass in DESIGN-RULES, REVIEW and the overnight's phone walk | Every number carries its context | +10 −0 |
| Dec 16 | [`760e314`](https://github.com/Hulewat/north-prototype/commit/760e314f03c35b8a499e05c745a16334313d845d) | Receipt list: 36px lines, a grey total line, one type (15/500) for lines and total; headed What moved Sep to Oct, ending in Difference (a change) or Total (a split) | Phone | +5 −3 |
| Dec 16 | [`72eaa6d`](https://github.com/Hulewat/north-prototype/commit/72eaa6d3a59b0d41b2fa0d26c36e2d35e4de4c52) | Dropdowns take the surface they sit on: cream on cream (--dd-fill), white on white; the window menu, its list, the chat's and the goal card's menus | Phone | +3 −0 |
| Dec 16 | [`0ce5588`](https://github.com/Hulewat/north-prototype/commit/0ce558802aa56f20d4daf4259f9882f16042f352) | One tooltip, the chat's: descriptions (phone number pages, desktop and Company Health tiles) and the Agents scene card use .tip; every description one short sentence, team reads one line or two; lint checks all three | Phone | +9 −3 |
| Dec 16 | [`0310eed`](https://github.com/Hulewat/north-prototype/commit/0310eed7183bf44b4262d5f1f15681cbc10f6178) | Monthly charts get their window (Last 3/6 months, Year to date, Last 12 months) from the ARR source's real history, phone and desktop, the product's own menus over the chart; charts draw any count of months; label widths… | Phone | +5 −0 |
| Dec 16 | [`5b98d87`](https://github.com/Hulewat/north-prototype/commit/5b98d8755c178c5de9596d7fef2a9b69f4c757e4) | Phone chat: no title in the top bar (the question is right under it); lint 19 covers the chat | Phone | +2 −2 |
| Dec 16 | [`466cbc2`](https://github.com/Hulewat/north-prototype/commit/466cbc2ae1068234058015d6509814374b0cdd5e) | Phone list that adds up is a receipt: no rules on its lines, 44px each, the total's rule spans the figures | Phone | +3 −1 |
| Dec 16 | [`4b2a58b`](https://github.com/Hulewat/north-prototype/commit/4b2a58b157e78a729aff1240aad4ce71543f0953) | Phone pages you go into: scrolled, they keep a paper band under Back and scroll as one layer (the title no longer rides over Back); lint 21 checks it; chat title question to Seth | Phone | +4 −0 |
| Dec 16 | [`2d8a299`](https://github.com/Hulewat/north-prototype/commit/2d8a29920b5020d3dfded1996adcecbe268e49e8) | Every chart stands on the page's edge: y axis gutters fit their labels (FitAxis for the open charts, ARR, Company Health, ARR movement); keys centred past them | Phone | +4 −3 |
| Dec 16 | [`80cfd46`](https://github.com/Hulewat/north-prototype/commit/80cfd4635a9507c6df2820e84c35693be5f296cc) | Breakdown: figures before the chart, chart on the page's edge (axis gutter fits its labels), no logo before North's read, no title in the phone's top bar on scroll; lint checks the top bar | Phone | +9 −0 |
| Dec 16 | [`76f71c5`](https://github.com/Hulewat/north-prototype/commit/76f71c54d1c9e5ec8547a04e7dac9ef2e7a009a8) | Phone second pass: number under the tabs, North's own tooltip on top, centred keys, 52px rows, sum row, shorter channel read, header rule on scroll; lint checks layers on top, keys centred, row height, holes | Phone | +30 −12 |
| Dec 16 | [`ad910cc`](https://github.com/Hulewat/north-prototype/commit/ad910ccb04e442909d68c3e99259323ed2a03a3d) | Phone pass (Seth, Dec 16): tile feet in one line; an opened page's Back and tools sit where the menu does; opened pages breathe (number, chart, key, list); a list's heading is one row with no line over the first row… | Phone | +17 −0 |
| Dec 16 | [`9bcaff7`](https://github.com/Hulewat/north-prototype/commit/9bcaff77c998a2b061c8befa141328f822388e6a) | Agents on the phone: the strip of teams, the team in its art (a tap on someone starts a message to them), who's on the team and the lead's routines as rows; a routine opens as its own page (desktop's, stacked). Reached… | Company Health on the phone; Agents on the phone | +7 −0 |
| Dec 16 | [`6748083`](https://github.com/Hulewat/north-prototype/commit/67480836ae0e82fecd5a36495c0aa8e109e6c5cb) | Focus never draws a stroke (Seth, Dec 16: "this should never ever happen"): the design system's chat box and the product's file and goal asks keep their edge when you're in them, keyboard focus is a navy wash, the… | Additions to the house style | +5 −0 |
| Dec 16 | [`bafe999`](https://github.com/Hulewat/north-prototype/commit/bafe999bf2fbd8afa993eda1ffdcda7e443cfac5) | Company Health on the phone: desktop's page from the phone's parts (score bar, date and accounts menus, the heatmap as lanes and squares of heat colour, the scoreboard tiles, what to pay attention to with Add all to… | Team pages: same bones, each team's own heart; Company Health on the phone | +11 −0 |
| Dec 16 | [`e99190d`](https://github.com/Hulewat/north-prototype/commit/e99190dde95e9d6de8ee9834ae27ab66fb22d8b0) | Narrowing a desktop window keeps you on your page: the phone app only at phone width (560), and it keeps the address | Check as | +1 −0 |
| Dec 16 | [`114e07c`](https://github.com/Hulewat/north-prototype/commit/114e07cf6adb9307ce16b7941051fde6dd1143e9) | Share a routine with your team, and leadership sees the playbook (Seth, Dec 16): Share with Sales on a routine that's on (it reaches the team as an offer, theirs to take); leadership's Agents page shows the shared ones… | Signature moments (where flow-audit pushes) | +1 −0 |
| Dec 16 | [`701ee7e`](https://github.com/Hulewat/north-prototype/commit/701ee7eb589dc426e0ca2e6ff5ce01f662ea1afd) | A routine is its owner's (Seth, Dec 16): Sam's routines show on Sam's Agents page only, a routine offered in a chat belongs to the seat it was offered to, and saying 'turn it off' stops only your own | Signature moments (where flow-audit pushes) | +1 −0 |
| Dec 16 | [`9d7b4c5`](https://github.com/Hulewat/north-prototype/commit/9d7b4c51878d3850ef61bc813b6378380c142bf9) | Routines carry no preset 'Only' filters (Seth, Dec 16: a routine is around the person and how they do things; filters are theirs to add, in their own words). Needs Seth is empty | Signature moments (where flow-audit pushes) | +1 −0 |
| Dec 16 | [`ed9527d`](https://github.com/Hulewat/north-prototype/commit/ed9527d261a4ca3e3daa1c1ac9509265fe9e5a10) | People menus' faces are 24px so 11px initials have room (Seth, Dec 16: yes to the overnight question); both desktop menus (a team's, a meeting's who-was-there) share Av20 | Team pages: same bones, each team's own heart | +1 −1 |
| Dec 15 | [`d74f395`](https://github.com/Hulewat/north-prototype/commit/d74f395feba99ae30202a1fde3fa36f8b3462378) | Kill the North Components viewer: 'North, taken apart' is the one design system. Its artifact is deleted and its GitHub Pages copy (components/) removed; the public page and parts.json link the system instead. refresh.sh… | What a screen shows (desktop and phone) | +2 −2 |
| Dec 15 | [`9c1abd3`](https://github.com/Hulewat/north-prototype/commit/9c1abd34f1e014493dc61af43304f9ab3459ce05) | North Mobile: the six team pages, and what they found | Team pages: same bones, each team's own heart | +6 −0 |
| Dec 15 | [`49387e7`](https://github.com/Hulewat/north-prototype/commit/49387e72ee8804120382b9919125da6a06a7d1a8) | One transition in North: pages, Ask North, ⌘K, conversations and file pages turn through turn.js; north-turns.js checks every open and close | Desktop is not the phone, the other way round too; One transition | +21 −2 |
| Dec 15 | [`6d9c81e`](https://github.com/Hulewat/north-prototype/commit/6d9c81e5e99912f67c867ef436b429d09a3c5330) | North's asking: only K points. ⌘K, the Ask row and typing anywhere are a plain question; with K the question decides (a question about something else lets the chart go as you type); the bubble pins on the first letter so… | Asking: K points, ⌘K just asks | +11 −0 |
| Dec 15 | [`2095737`](https://github.com/Hulewat/north-prototype/commit/20957372b76c96e01018984f03a7d3a665c04db9) | Seth's answers (Dec 15): phone routine offer has ×, Approve and Edit it (edits on the card); a routine that's on shows this week's draft; the offer is the card alone; See all has no eyebrow; type rule follows the pages… | Type; What a screen shows (desktop and phone); Phone; Signature moments (where flow-audit pushes) | +5 −3 |
| Dec 14 | [`667f641`](https://github.com/Hulewat/north-prototype/commit/667f6418eafc45cc8c3b76b7a767e507ee620a79) | System page shows the real thing: opened components are live North cropped to the component (case/live.js), one per kind, titled only between kinds, under the title on its edge; a guard re-places a page that loaded… | The system page shows the real thing | +19 −0 |
| Dec 14 | [`ad69f6c`](https://github.com/Hulewat/north-prototype/commit/ad69f6cd8990905474c79dfc513081b70f9cf458) | Forms in North: add someone on the deal page's Their side (Name, Role, Email, Phone); answer text is --ink; Esc stays with the form | Fields | +8 −3 |
| Dec 14 | [`90326f6`](https://github.com/Hulewat/north-prototype/commit/90326f65160cdc864604bdc500671a11b907ecb7) | Forms in the design system, live: Field and its kinds (email, phone with country codes, amount and percent, pick from a list in North's menu); answers in near-black, no icons, the fix under a field underlined; open… | Fields | +15 −13 |
| Dec 14 | [`52fb8d1`](https://github.com/Hulewat/north-prototype/commit/52fb8d1c8a3223fd7631491a93a85b48a5fdd6e2) | Fields: a line under a field leads to the fix (Use heather@gmail.com; Add one more digit) | Fields | +4 −0 |
| Dec 14 | [`32f4321`](https://github.com/Hulewat/north-prototype/commit/32f4321067b5cfe7aefe6aa72a2b9b8c9a4a8d36) | Field kinds: two colours (grey describes, navy answers); phone country codes | Fields | +5 −2 |
| Dec 14 | [`487a64e`](https://github.com/Hulewat/north-prototype/commit/487a64e037ac2a57845d4c2df4e73321017540e7) | Field kinds: the dropdown chevron at Ramp/Stripe size | Fields | +2 −1 |
| Dec 14 | [`0f2f84b`](https://github.com/Hulewat/north-prototype/commit/0f2f84b10007dbfae37ef7cfe33b0b56db697806) | Field kinds: leading icon at 24, centred on name and answer | Fields | +2 −2 |
| Dec 14 | [`cde7215`](https://github.com/Hulewat/north-prototype/commit/cde72154c2b8d763c75f70eb442cd1e97b90395d) | Field kinds: rules from Seth's Figma notes (prefix in the answer's colour, percent, icons as tall as name and answer) | Fields | +6 −0 |
| Dec 14 | [`e94b19f`](https://github.com/Hulewat/north-prototype/commit/e94b19f3eda074bc140dc244ca38f73bd06d1f6b) | Field: Seth's Figma edit everywhere (radius 4, hairline, name up at 10, typed at 500), grows down as you type; Forms in the system; an open component is one centred column with every state named and lines between | Fields | +9 −4 |
| Dec 14 | [`6d5ac96`](https://github.com/Hulewat/north-prototype/commit/6d5ac965b5552607d77bbc95904711b9b348740f) | Field: rules written down; 16px and 500 on the phone | Fields | +8 −0 |
| Dec 14 | [`85bb8c6`](https://github.com/Hulewat/north-prototype/commit/85bb8c63989f229047b6b8729c234f501f855d49) | Design system: Find at the top of the sidebar (/; components first, then moves, rules, crew, foundations, tokens; Enter opens). Every component says when to use it: choose.json (Use it for, Not for with links, States the… | Showing North off (the design system's Overview, a deck, any showcase) | +1 −0 |
| Dec 14 | [`473f124`](https://github.com/Hulewat/north-prototype/commit/473f1248a24e0c0ee7b5e748781947357b3ceccf) | Case page: Taken apart folds into Moves (a new Draw move holds the chart draws; Open gets The page, Ask gets The bubble; a link to a part opens its move at that example). Taken apart plays at the product's speed, its… | Showing North off (the design system's Overview, a deck, any showcase) | +1 −1 |
| Dec 14 | [`a587e8e`](https://github.com/Hulewat/north-prototype/commit/a587e8e08f9ea041963ad7dc89198e7f86c78f34) | Case page is one system: the same header on every page (name and what it is, top left under Back), For people / For agents only in the top bar and the same everywhere, every box opens its page (sections' motion, spacing… | Showing North off (the design system's Overview, a deck, any showcase) | +1 −0 |
| Dec 14 | [`7b49cba`](https://github.com/Hulewat/north-prototype/commit/7b49cba90d883ba597344030d8ae6d0af9977ef3) | K, then a question opens North's chat beside the page: answers from the thing's own code, hands over the code and its data as JSON | Showing North off (the design system's Overview, a deck, any showcase) | +1 −0 |
| Dec 11 | [`8ca98b8`](https://github.com/Hulewat/north-prototype/commit/8ca98b8225e550c6683b6131fe02856ab1511692) | Overview title: the phone's North circle opening into the Reply bar (mhome.jsx NorthAsk at 1.5x), a question typing in, closing back; the 3D take-apart removed | Showing North off (the design system's Overview, a deck, any showcase) | +1 −1 |
| Dec 11 | [`ce4f872`](https://github.com/Hulewat/north-prototype/commit/ce4f8726c887992dec7caae4292234122b2b444d) | Overview title: the Dashboard taken apart as real 3D objects (slabs with thickness, ARR months as columns, the plan line), drawn natively and leaning toward the pointer; rule: 3D is objects, not tilted pictures | Showing North off (the design system's Overview, a deck, any showcase) | +1 −0 |
| Dec 11 | [`188e534`](https://github.com/Hulewat/north-prototype/commit/188e5345ca09c7bfc28d5f6c508a7bd0627c4a15) | Overview: the mark drawn from the Ring's 94 wedges in its own gradient; each team beside the chart it moves, drawn big from the product's numbers | Showing North off (the design system's Overview, a deck, any showcase) | +2 −0 |
| Dec 11 | [`2d32c48`](https://github.com/Hulewat/north-prototype/commit/2d32c48008f32dcd0a3a3ee26fb5e6d865286258) | Overview: a bento of North's micro moments, one idea a box, big, taking turns; the huddle's turns no longer bounce | Team pages: same bones, each team's own heart; Showing North off (the design system's Overview, a deck, any showcase) | +7 −0 |
| Dec 11 | [`a415132`](https://github.com/Hulewat/north-prototype/commit/a415132329a6239ad9d9948722b747d53220cf6b) | System: Metric tile as one live page; Read me cut to a foundation; labels are one style (hard rule) | What a screen shows (desktop and phone) | +3 −0 |
| Dec 10 | [`2e89b04`](https://github.com/Hulewat/north-prototype/commit/2e89b04b6020b558db7f6b11ef86ec23a9331fad) | System: Rules as a list down the side (like the meetings list) with one rule at a time and a picture of what it means, This / Not this morphing in place; color, not colour; chart boxes end where their content does… | Color roles; What a screen shows (desktop and phone) | +4 −4 |
| Dec 10 | [`238b452`](https://github.com/Hulewat/north-prototype/commit/238b452126bc49f746e0572778101ab8fb20d482) | Motion: push out of an edge (Topics, watchlist, sidebar card), a square grows open in its grid, the chat move shown dock to full screen; What to show: one difference at a time in a small space | What a screen shows (desktop and phone) | +3 −0 |
| Dec 10 | [`038ae59`](https://github.com/Hulewat/north-prototype/commit/038ae5975dff71f73d4a9b1aa273fcc33f94478f) | Phone in the design system: the phone's own parts (TopBar, Menu, Sheet) and its versions where they differ (NeedsYou, Calendar, MetricTile, AskBar, Composer) on the same pages as desktop, captured at phone size with code… | What a screen shows (desktop and phone) | +21 −0 |
| Dec 10 | [`6ac59dd`](https://github.com/Hulewat/north-prototype/commit/6ac59dd96be047dc4e8a6805a48b6c2c1bc92840) | Mover rows open every account over the side panel (Back top left); hover changes only the chart; no help cursor or name tip | A list beside a chart says how it relates, and adds up | +3 −4 |
| Dec 10 | [`af3c9b3`](https://github.com/Hulewat/north-prototype/commit/af3c9b33df5236a89c3388fcdf8f55d5981b334d) | Row name tip is the blue glass tooltip | A list beside a chart says how it relates, and adds up | +1 −1 |
| Dec 10 | [`55fe11e`](https://github.com/Hulewat/north-prototype/commit/55fe11e548d2d697bcfafdb1bcaf51abb6f2d34c) | Account counts move into a tip under the dotted row name; line-chart target labels stay on their line | A list beside a chart says how it relates, and adds up | +2 −2 |
| Dec 10 | [`d645fe0`](https://github.com/Hulewat/north-prototype/commit/d645fe0c03c074d8b7865463c0ff76a98cd36eeb) | Movers by kind of movement with counts; heading row carries the total; no squares; avg per account worked out from ARR and accounts | A list beside a chart says how it relates, and adds up | +7 −6 |
| Dec 10 | [`aa9ba44`](https://github.com/Hulewat/north-prototype/commit/aa9ba44a83232cf66190e21698fe5a20a50ed25e) | Movers explain the chart: titled with the change, rows add up, hover shows October without the row | A list beside a chart says how it relates, and adds up | +8 −0 |
| Dec 4 | [`a2a3e4c`](https://github.com/Hulewat/north-prototype/commit/a2a3e4cdcc7d5658234474dcd5825a556f63bc26) | Team pages: same bones, each team's own section. Sales gets the shared deck (what changed, who's on it, tell the team) and Practice (North role-plays real buyers and scores the run); Marketing, Onboarding, Customer… | Every chart is live, decks included; Team pages: same bones, each team's own heart | +6 −0 |
| Dec 4 | [`e275aa9`](https://github.com/Hulewat/north-prototype/commit/e275aa98c71013d236d07121a7fa57fbad216cd3) | Every chart in Work is live: slides, deck covers, agenda, deal bar and tables answer the pointer with North's flag; deck charts click through to their slide | Compare against; Every chart is live, decks included | +3 −0 |
| Dec 3 | [`81ebc7b`](https://github.com/Hulewat/north-prototype/commit/81ebc7ba8ddd2c9440fa0fc731a7c0e9b049b888) | Desktop Work: everything already made opens as a page (like the chat: sidebar to rail, grown from the row), its picture using the panel's width; the clip shows the 32 seconds around the quote so you see it come on | Desktop is not the phone, the other way round too | +2 −0 |
| Dec 3 | [`6896f48`](https://github.com/Hulewat/north-prototype/commit/6896f483dd5c1edf65e0e33ff55951c924ad301a) | Desktop need page uses the room: the video big on the left (click it to play; play and time sit on it, lower left), the ask in a column on the right; no tan buttons (Not now outlined, phone too). Rules: navy or outlined… | Buttons | +5 −0 |
| Dec 3 | [`edebf36`](https://github.com/Hulewat/north-prototype/commit/edebf3639760afa23d58701d37259ed897f01ba2) | Desktop Work: what needs you opens the file itself in desktop's viewer (full size, comments, full screen) with the ask over it; the quote plays from its mark; Not now snoozes with its rule. The small phone-style panel is… | Desktop is not the phone, the other way round too | +5 −0 |
| Dec 3 | [`a8f3cbe`](https://github.com/Hulewat/north-prototype/commit/a8f3cbe953471275f6c1506027ff143551113619) | Rule: say the verb, North brings the rest (context fills gaps; preview anything outbound; work visible where it lands) | Say the verb, North brings the rest (every action, every screen, every conversation) | +10 −0 |
| Dec 3 | [`8c5b695`](https://github.com/Hulewat/north-prototype/commit/8c5b695f61f2d4076453fecdd1d020215a1f01bd) | Consistency pass, measured against the Dashboard: a card's one move is its foot band everywhere (call cards open the call), meetings and the transcript grow from what you tapped, one Not now (the tray button); lint… | Phone | +4 −2 |
| Dec 3 | [`d11b039`](https://github.com/Hulewat/north-prototype/commit/d11b0396a1ff9c1e71c841b3b64359bf46fad6e7) | Phone deck: pinch to zoom while presenting (pan, double-tap, sharp at every zoom); comments on a slide (tap the spot, your face pins there, count under the slide, tap a pin to read, it goes to the deck's maker); comment… | Phone | +1 −1 |
| Dec 3 | [`c2ee024`](https://github.com/Hulewat/north-prototype/commit/c2ee024e487bde2f63e0c51edb128b30de147bea) | Phone deck: present it (play in the head or tap a slide): the slide grows onto a dark stage, swipe between, count, landscape fills the screen, × folds it back | Phone | +1 −1 |
| Dec 3 | [`67a907c`](https://github.com/Hulewat/north-prototype/commit/67a907c3f3ac35318ad00625cd4a630a76ae9210) | Meeting tasks: a task that asks you to OK something shows it (card's one move 'See the visuals →' opens the task page North's way with Marco's visuals at the top, OK / Not now at the foot); Make the deck is the foot band… | Phone | +1 −0 |
| Dec 3 | [`d7230ca`](https://github.com/Hulewat/north-prototype/commit/d7230cadffc330c5d7ab452554359522275b0112) | Your Day: no 'Meetings · Today' heading over the calendar (the week strip says it) | Phone | +1 −0 |
| Dec 3 | [`f93d705`](https://github.com/Hulewat/north-prototype/commit/f93d7059a258eb7f82d924d772c5b327b8562df3) | Phone deck view: a stream of slides (Google Slides, PowerPoint, Pitch on a phone), each full width on North's tray, numbered; undrafted slides sit back; no slide count said twice | Phone | +1 −0 |
| Dec 3 | [`dffb1e5`](https://github.com/Hulewat/north-prototype/commit/dffb1e56a6cb8c195eacdb441c08d6f089c5cfd1) | Work opens with North's crafted open, not a slide: needs, jobs and files grow out of the row or card you tapped, content cascades in, Back folds them back into it (GrowPage, the call page's move) | Phone | +1 −1 |
| Dec 3 | [`04be082`](https://github.com/Hulewat/north-prototype/commit/04be0821035921451cac23fb7680cfa2c25d7c6e) | Your Day: no 'jobs moving' card (Work shows it, and you can ask). Checking: lint.js reads the page for Seth's corrections in under a minute, free; the screenshot reviewer only on request. Orb field at medium weight | Phone | +1 −0 |
| Dec 3 | [`6a9c37e`](https://github.com/Hulewat/north-prototype/commit/6a9c37e25faf556b155558d2e73b0bc1835c9e56) | Phone: everything opens one way. An agent's job opens to its own page (what it's doing, working mark, steps, the bar to the agent) instead of expanding in place; files slide in like every page instead of growing from the… | Phone | +1 −0 |
| Dec 3 | [`3865e7e`](https://github.com/Hulewat/north-prototype/commit/3865e7e6800a7b69e62e207de09f841d7d4a443e) | Work: in-progress titles as actions (Writing…, Drafting…), faster title shimmer, agents' work shows the working mark not a face, a card with no move closes on its tray | Phone | +3 −1 |
| Dec 3 | [`35f7700`](https://github.com/Hulewat/north-prototype/commit/35f7700627dfb6ded717b308101beff9d0854e70) | Work: the move is the whole card foot (navy words left, arrow right), cards 24px apart, every in-progress title shimmers (no bars on some), the quote plays in place on its need page; reviewer brief and every-screen… | Phone | +3 −0 |
| Dec 3 | [`20b2ceb`](https://github.com/Hulewat/north-prototype/commit/20b2ceb58356dd4671f54daf3df164d876d7ec19) | Needs: everything that needs you opens one page built the same way (what to do, the thing in full at the spot, why, the move + Not now, ask the person). Work's quote is the first; snoozed rows say when they're back… | Phone | +1 −1 |
| Dec 3 | [`fa3f821`](https://github.com/Hulewat/north-prototype/commit/fa3f821c1d4f7e4d830cedf2751205a6a04fe724) | Work: see it before you OK it (the move opens the file at the quote; the OK sits with it), one move per card, no grey text moves, what needs you first, toasts aren't pills | Phone | +3 −0 |
| Dec 3 | [`6d09590`](https://github.com/Hulewat/north-prototype/commit/6d09590d6ae3bc838b77d6376f37df8f5a39ccc3) | Phone: secondary text earns its place (no repeated names, counts, step numbers); Work card one move, one inset, no 4px labels, tabs on the page edge and all fit, toggle on the heading line | Phone | +4 −0 |
| Dec 3 | [`fdcdd46`](https://github.com/Hulewat/north-prototype/commit/fdcdd462ac5a3b1d3bed7b81bf6e5868eb4c53c6) | Phone: every control and the ask bar at least medium weight | Phone | +1 −0 |
| Dec 3 | [`fd201a8`](https://github.com/Hulewat/north-prototype/commit/fd201a8a5c55a0c441bf71b417492a9fcbcca483) | Phone: the menu swipe never starts on something that scrolls sideways (Work's tabs, the board, tables) or on a page you went into | Phone | +1 −0 |
| Dec 3 | [`08b6033`](https://github.com/Hulewat/north-prototype/commit/08b6033e165044c26e1bcd23837349f075635f95) | Calls: one action or Not now (a snooze with a rule to come back), as buttons on the card and the page; room to scroll past the North button; Needs you said once in the heading; band under Back clears the eyebrow | Phone | +4 −1 |
| Dec 3 | [`0d0fd06`](https://github.com/Hulewat/north-prototype/commit/0d0fd06906b7ca127fa9a66bb6c0adffcfbd27af) | Phone sweep: even tick bar (SVG), grain on every card, no grabber + full-size x, full-width dividers, files aligned at 20 with a phone facts layout, Work grid face right + navy move, no names beside faces in chat, solid… | Phone | +4 −1 |
| Dec 3 | [`dba56af`](https://github.com/Hulewat/north-prototype/commit/dba56afa999fe550a5a8a36937123eedb492c246) | Phone jobs: our Work-tile card, bar in the grey foot, teal % in the corner, one height, no indent | Phone | +1 −0 |
| Dec 3 | [`80121f5`](https://github.com/Hulewat/north-prototype/commit/80121f50f59159104f6f54fd4982bf1dae0b4e53) | Phone: our cards (tray, paper, foot band) for meeting sections and jobs, North's tick bar, one heading style, the ask bar at the foot of meeting and task pages | Phone | +1 −1 |
| Dec 3 | [`473c6b4`](https://github.com/Hulewat/north-prototype/commit/473c6b48084b7f102c236d9962ca80ef0da0c808) | Phone: jobs as quiet tiles (face, name, one even progress line), open to what it's for, what it's doing now, and a note to the agent; lighter tiles, more room; less crammed into task rows | Phone | +1 −1 |
| Dec 3 | [`340c964`](https://github.com/Hulewat/north-prototype/commit/340c964a05f1cb336866c226ea201c43d4568f60) | Phone: task detail behind every card (what was said, the work on it, your files), date as a glass menu and swipe between meetings and weeks (no arrows), people on the date line, textured tiles with an edge, sheet glass… | Phone | +3 −1 |
| Dec 3 | [`f648d9d`](https://github.com/Hulewat/north-prototype/commit/f648d9d2629a192ac2e70f1af85fd6b111c4648d) | Phone: meeting page with desktop parity (swipe cards, decided moments in place, task notes, every previous meeting, message who was there, transcript parts and ‹ ›), Your Day week strip and two-line title, jobs sheet… | Phone | +3 −1 |
| Dec 3 | [`0746066`](https://github.com/Hulewat/north-prototype/commit/0746066e53c322fee1e31fc9fe69a71e20dfe237) | Phone: a meeting and its transcript built for the phone (not the desktop recap squeezed); jobs sheet as a native sheet over a stepped-back page | Phone | +2 −0 |
| Dec 3 | [`81ce84a`](https://github.com/Hulewat/north-prototype/commit/81ce84ad69772426bba2f9a1cc4ec0b758e95b1b) | Phone: Your Day meetings as a day calendar that opens each meeting's recap; jobs moving opens a sheet; card moves are buttons; routine card tightened | Phone | +3 −0 |
| Dec 3 | [`824f9e3`](https://github.com/Hulewat/north-prototype/commit/824f9e3ba680c826d5c538f0a020d24b8aee1d93) | Phone: Back on everything you go into (and the system back gesture), one Back spot for every full-screen view, tap-friendly file comments | Check as; Phone | +6 −1 |
| Dec 3 | [`c13de1c`](https://github.com/Hulewat/north-prototype/commit/c13de1c3269519c97168bdf081b5997045370640) | DESIGN-RULES: layer on the house style, keep only North's settings, additions and signature moments | North: design rules; Check as; Build and verify; Anchors; Type; Colour roles; Additions to the house style; Overrides; Signature moments (where flow-audit pushes); Compare against | +33 −41 |
| Dec 3 | [`1f5d22e`](https://github.com/Hulewat/north-prototype/commit/1f5d22e0b4099857c0947dbf098cb6bda02753d2) | Add DESIGN-RULES.md: North's project rules for the craft-check and flow-audit skills | North: design rules; Check as; Build and verify; Anchors (derive every position from one of these); Type and space; Colour means something; Motion; Controls; Data; North's moments (where to push past average); Compare against | +60 −0 |

## Every section of HANDOFF.md

The spec's sections, in order, with when their text came in and last changed. **Since Dec 2** says whether a section came in after the Dec 2 handoff (new) or changed after it (changed).

| Section | Since | Last changed | Since Dec 2 |
|---|---|---|---|
| North: engineering handoff | Dec 18 | Dec 19 · [`47a4a18`](https://github.com/Hulewat/north-prototype/commit/47a4a185d3b7c73344d3798e0a191f1add9528ed) | new |
| 0. How to read the prototype | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 1. Foundation | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| Words by role (the hierarchy) | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| Surfaces and lines | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| Data and status | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| Type | Nov 18 | Dec 21 · [`6fbd98a`](https://github.com/Hulewat/north-prototype/commit/6fbd98a20509bf9d56c336144137dc44084848a7) | changed |
| Space | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| Surfaces | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 2. Interaction patterns | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 2.1 Hover grows from the cursor | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 2.2 Selection grows from where you clicked | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 2.3 Things open where they are | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 2.4 Menus grow out of their button | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 2.5 Buttons | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 2.6 Checkbox | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 2.7 Fields | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 2.8 One tooltip | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 2.9 Keyboard | Nov 18 | Dec 20 · [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) | changed |
| 3.1 One transition | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 3.2 Timings | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 4. Charts | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 4.1 The grammar (every chart) | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 4.2 The chart set | Dec 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | new |
| 5. Window sizes and devices | Dec 18 | Dec 21 · [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) | new |
| 6. Pages (desktop) | Nov 18 | Dec 21 · [`8383ea8`](https://github.com/Hulewat/north-prototype/commit/8383ea81167f3078cecbb726d3feae1f9e592624) | changed |
| 7. The phone (North Mobile) | Dec 18 | Dec 21 · [`9600c8e`](https://github.com/Hulewat/north-prototype/commit/9600c8efc73efa7c84dfcc082ec1f77173e6ef71) | new |
| 8. The details | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 9. Meetings calendar | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |
| 10. The rules as checks | Nov 18 | Dec 19 · [`b445c20`](https://github.com/Hulewat/north-prototype/commit/b445c2095e30450e817f657af47beaeff5015962) | changed |
| 11. Checklist | Nov 18 | Dec 18 · [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | changed |

## Every change to HANDOFF.md, newest first

| Day | Commit | What changed | Sections it touched | Lines |
|---|---|---|---|---|
| Dec 21 | [`9600c8e`](https://github.com/Hulewat/north-prototype/commit/9600c8efc73efa7c84dfcc082ec1f77173e6ef71) | Ship v50: the phone catches up — talking with North, the closing slide carousel, a page's move at its foot, the system toast; desktop sidebar over the chat | 7. The phone (North Mobile) | +13 −1 |
| Dec 21 | [`8383ea8`](https://github.com/Hulewat/north-prototype/commit/8383ea81167f3078cecbb726d3feae1f9e592624) | Ship prep: voice in CHANGES (#16) and HANDOFF; lean rebuild (prototype, bundle, viewer, kit, code); backlog: a 2560 conversation rise | 6. Pages (desktop) | +6 −0 |
| Dec 21 | [`ebd84ce`](https://github.com/Hulewat/north-prototype/commit/ebd84ce2481adf2615c63e2db1db05f0d0a017f2) | Ship prep: refresh (the system's pictures, kit, code, pages, lists), CHANGES #14 and #15 and Dec 21, HANDOFF (one top line, Needs your eyes, a job's page, the sidebar, sample brokerages); north-turns walks the one… | 5. Window sizes and devices; 6. Pages (desktop) | +16 −2 |
| Dec 20 | [`daf707b`](https://github.com/Hulewat/north-prototype/commit/daf707bd1ae7098412b7e231fd9207e53f2d226f) | The plan's rows numbered; the meeting card family's words in graphite, navy only for its moves (Seth, Dec 20: 'I think we need numbers or something? Title and subtaks are the same'; 'should we use black') | 6. Pages (desktop) | +1 −1 |
| Dec 20 | [`8785cc4`](https://github.com/Hulewat/north-prototype/commit/8785cc4ccfb2fabcf3338e5d309050361824f44e) | The plan's rows: who takes it said once, no faces, and the line fills its width (Seth, Dec 20: 'the line width is so short ans do we need name and profile pic') | 6. Pages (desktop) | +1 −1 |
| Dec 20 | [`85cc73b`](https://github.com/Hulewat/north-prototype/commit/85cc73b9d9727c7acca86b3de1d6a2679d258ead) | Saying it to what needs you (Seth, Dec 20: 'what we have now should work everywhere and take care of these'): next, do it, not now and back work every list of what needs you, said or typed, desktop and phone (Your Day… | 2.9 Keyboard; 6. Pages (desktop) | +9 −0 |
| Dec 19 | [`47a4a18`](https://github.com/Hulewat/north-prototype/commit/47a4a185d3b7c73344d3798e0a191f1add9528ed) | doccheck 7: every outside site the product sends people to is named in the spec, or is sample content (Seth, Dec 19: 'why didn't we have that in the first place': Settings linked Avatar Studio and its code wasn't in the… | North: engineering handoff | +1 −1 |
| Dec 19 | [`e1d9ebb`](https://github.com/Hulewat/north-prototype/commit/e1d9ebbbdb699c8fd1f2425b160d6ea3b682a99e) | Spec, README and catch-up say where Avatar Studio's code lives (Hulewat/north-avatar-studio, private) and how North uses it: a link from Settings, the avatar shown (Riyon asked, Dec 19) | North: engineering handoff | +1 −0 |
| Dec 19 | [`de6ffb9`](https://github.com/Hulewat/north-prototype/commit/de6ffb9dbe068265e360068dbf39ac4eacd6b173) | Engineering catch-up from the first handoff (Nov 18), not just Dec 2: docs/CHANGES.md, and four lists written from git by tools/review/changes.mjs in every refresh: every change by day (DAYS), every rule and spec section… | North: engineering handoff | +1 −1 |
| Dec 19 | [`c963b63`](https://github.com/Hulewat/north-prototype/commit/c963b63a44b3b87bd3e2b02cd08c9b90c0aa6a68) | Engineering catch-up: what changed since the Dec 2 handoff (541 commits: the twelve big ones, where each lives, its spec section, new files, week by week); linked from HANDOFF.md, kept current with every ship | North: engineering handoff | +1 −0 |
| Dec 19 | [`c6a3b54`](https://github.com/Hulewat/north-prototype/commit/c6a3b546fadbb25e4e4f72f6eeba1d04854414d3) | Below 960 the rail's button slides the whole sidebar out over the page, as Linear does (Seth: yes like linear); Esc, a tap off it (which does nothing else) or a place picked puts it back; rules and spec | 5. Window sizes and devices | +4 −2 |
| Dec 19 | [`b445c20`](https://github.com/Hulewat/north-prototype/commit/b445c2095e30450e817f657af47beaeff5015962) | Rules and spec: only what's drawn takes a tap (the North button's circle, not its box); the lint row names 44 and a place it can't reach | 7. The phone (North Mobile); 10. The rules as checks | +2 −1 |
| Dec 18 | [`fa01bc2`](https://github.com/Hulewat/north-prototype/commit/fa01bc2c2a4d3d208f9f0378b41c4ecc31a45d79) | Not now is the outline button on the phone too (rules and spec said tray; the code has been outlined since 6896f48); doccheck fails a tray Not now | 7. The phone (North Mobile) | +1 −1 |
| Dec 18 | [`09449be`](https://github.com/Hulewat/north-prototype/commit/09449becc67623ff55d1ebbf5d97512e43347138) | Engineering spec rewritten from the code; doccheck keeps it honest; tokens.md and behaviours regenerated; rules' stale lines fixed | North: engineering handoff; 0. How to read the prototype; 1. Foundation; Words by role (the hierarchy); Surfaces and lines; Data and status; Type; Space; Surfaces; 2. Interaction patterns; 2.1 Hover grows from the cursor; 2.2 Selection grows from where you clicked; 2.3 Things open where they are; 2.4 Menus grow out of their button; 2.5 Buttons; 2.6 Checkbox; 2.7 Fields; 2.8 One tooltip; 2.9 Keyboard; 3.1 One transition; 3.2 Timings; 4. Charts; 4.1 The grammar (every chart); 4.2 The chart set; 5. Window sizes and devices; 6. Pages (desktop); 7. The phone (North Mobile); 8. The details; 9. Meetings calendar; 10. The rules as checks; 11. Checklist | +463 −312 |
| Dec 10 | [`b1ae73a`](https://github.com/Hulewat/north-prototype/commit/b1ae73aeb22fdb3c995a31a31c530fc11bfb3b97) | Engineering source of truth: every timing in source/src/motion-spec.js, generated motion.json, the design system's files in the repo, and the Components viewer on GitHub Pages at /components/ (Try it opens the live… | North: engineering handoff; 0. How to read the prototype; 3. Motion | +4 −2 |
| Nov 18 | [`db1bbe3`](https://github.com/Hulewat/north-prototype/commit/db1bbe33ace08e0ec9347128bac6747db84bda70) | Handoff: take the answer rules out until they're settled; keep the arrow rule under Buttons | 2.5 Buttons; 7. Meetings calendar; 8. Checklist | +5 −66 |
| Nov 18 | [`ae7ac55`](https://github.com/Hulewat/north-prototype/commit/ae7ac559182d5063a275efc2f0770b8a2697fd4e) | Handoff: recorded clips of the moments that keep getting missed, beside their spec (docs/moments) | North: engineering handoff; 2.1 Hover grows from the cursor; 2.4 Menus grow out of their button; 6. The details; 8. Meetings calendar | +14 −0 |
| Nov 18 | [`e8334b5`](https://github.com/Hulewat/north-prototype/commit/e8334b5a794855179c1b6c28aeee5c957f29bbc8) | Handoff: section 7 (what an answer may contain: the one-extra rule, cards, asking before building, before/after) and section 8 (Meetings calendar), plus checklist lines | 5. Pages; 7. What an answer may contain; 7.1 The answer itself; 7.2 The one extra; 7.3 Asking before building; 7.4 Before and after; 8. Meetings calendar; 9. Checklist | +96 −2 |
| Nov 18 | [`64de8b0`](https://github.com/Hulewat/north-prototype/commit/64de8b06c590cadfc6fb28fcceccfd5c9e727bdf) | The first handoff: the prototype and HANDOFF.md as engineering first got them | North: engineering handoff; 0. How to read the prototype; 1. Foundation; Colour roles; Type; Surfaces; 2. Interaction patterns; 2.1 Hover grows from the cursor; 2.2 Selection grows from where you clicked; 2.3 Things open in place; 2.4 Menus grow out of their button; 2.5 Buttons; 2.6 Checkbox; 2.7 Keyboard; 3. Motion; 4. Charts; 4.1 The grammar (every chart); 4.2 The chart set; 5. Pages; 6. The details; 7. Checklist | +390 −0 |
