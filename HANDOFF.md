# North: engineering handoff

The spec for how North looks, moves and behaves, written against the running prototype and its source in this repo
([`source/`](source/)). Every value names the token or function it comes from, so you can read the real implementation instead
of working from screenshots. Brought up to date on Dec 18, 2026; `node tools/review/doccheck.js` fails the build if a colour, a
timing or a link here stops matching the code (it runs on every refresh and every night).

**Where the truth lives, in order:**

| What | Where | For |
|---|---|---|
| The product, running | https://hulewat.github.io/north-prototype/ | the reference: if this doc and the prototype disagree, the prototype wins (and doccheck should have caught it) |
| The code | [`source/src/`](source/src/) | React 18 + [Motion](https://motion.dev) (`motion/react`) + CSS variables, nothing else |
| The design system, public | https://hulewat.github.io/north-prototype/design-system/ | tokens (`tokens.css`, `tokens.json`), the components bundle, `motion.json`, `choose.json`, and [`AGENTS.md`](design-system/AGENTS.md) for AI agents. `SPEC.md` there is sections 1 to 5 of this file |
| North, taken apart | https://claude.ai/artifact/8xmSY8Nvpm35QyBt9jvqEG | every part running live, taken apart move by move, with its rules (for the team with access) |
| What changed since the last handoff | [`docs/CHANGES.md`](docs/CHANGES.md) | the big changes since each handoff (Nov 18, Dec 2), where each lives and its spec section; with every change listed by day, rule, component and token in `docs/changes/` (written from git history on every refresh) |
| Avatar Studio (making an avatar) | [`Hulewat/north-avatar-studio`](https://github.com/Hulewat/north-avatar-studio) (private: ask Seth for access) | its own app, not part of North yet: North links to it from Settings (`settings.jsx` `AVATAR_URL`, today the preview at north-closet-preview.chirpybrush2048.chatgpt.site) and shows the avatar it makes. Its README runs it on your machine with an OpenAI key (Fello's own) |
| The rules, with why | [`DESIGN-RULES.md`](DESIGN-RULES.md) | every call Seth made, dated and quoted. This file says what; the rules say why |
| Every small behaviour | [`docs/behaviors/`](docs/behaviors/README.md) | the comment written beside the code that does it, by surface, each linked to its line |
| The rules as checks | [`tools/review/`](tools/review/) | section 10: a rule a script can test is a check that fails |

**Two ways to use this:**
1. **If your app is React:** port the primitives under "Port these first". They're plain React and CSS variables.
2. **If it isn't, or you'd rather rebuild:** treat each section as the spec and run the checklist (section 11) against your
   build. Every line on it is pass or fail.

**Watch, don't just read.** The moments most often built wrong are recorded in [`docs/moments/`](docs/moments/) and shown beside
their spec below. If your build doesn't move like the clip, it isn't done.

## 0. How to read the prototype

**See and tune every value.** On the live site, press **D** for the dials (every motion value, grouped and named in plain
English) and **T**, then click any element, to see which dials drive it ([`tune.jsx`](source/src/tune.jsx)). The defaults are
the spec. They live in one file, [`motion-spec.js` · `SPEC`](source/src/motion-spec.js) (and `INTRO_SPEC`); the phone's are
[`mtune.js` · `T`](source/src/mtune.js). [`motion.json`](design-system/project/motion.json) is generated from both
(`node tools/ds/motion-tokens.mjs`): import it, never copy a timing by hand.

**Build it locally:**
```
cd source
npm install
node build.mjs        # writes dist/north-home.html, byte for byte the index.html at the repo root
```

**Addresses.** Every page has one, and a window narrowed or widened lands on the same thing: `#your-day`, `#dashboard`, `#work`,
`#company-health`, `#arr-movement`, `#agents`, `#settings`, a team (`#dept-sales`, `#dept-marketing`…), an opened number
(`#metric-…`). `?h=0` shows a page without the hierarchy layer (section 1), `?h=1` puts it on everywhere. `?heavy=1` swaps the
samples for the longest real content. The sidebar's **Mobile view** shows the phone app in a frame.

**Whose seat.** The prototype is checked as Beyonce. The account menu at the foot of the sidebar switches seat
([`seat.js`](source/src/seat.js)); every part reads `useWho()`.

**Port these first.** Most of the "it doesn't feel right" gap lives in a few small pieces:

| What | Where |
|---|---|
| Colour and motion helpers (`C`, `STATUS`, `inkOf`, `toMotion`, `useGraceHover`) | [`lib.js` · `toMotion`](source/src/lib.js) |
| The hover that grows from the cursor, applied by selector | [`hover.js`](source/src/hover.js) |
| The same hover for React lists, and selection that grows from the click | [`agents.jsx` · `SelIn`](source/src/agents.jsx) (and `RowHover`) |
| The one transition every page, chat and file open goes through | [`turn.js` · `turn`](source/src/turn.js) |
| The hierarchy layer (words by role) | [`hz.js` · `roleOf`](source/src/hz.js) (and `useLayerOn`) |
| Chart grammar: axis, target, column hover, tooltip | [`open-charts.jsx` · `useColumnHover`](source/src/open-charts.jsx) |
| The one tooltip and a number's description | [`visuals.jsx` · `TipBody`](source/src/visuals.jsx) (and `DescTip`) |
| A field you type in, every kind | [`forms.jsx` · `Field`](source/src/forms.jsx) |
| A field you write a sentence in, growing down as you type | [`grow.jsx` · `GrowField`](source/src/grow.jsx) |
| Long text, cut with the rest one click away | [`longtext.jsx` · `LongText`](source/src/longtext.jsx) (facts apart by dots: `Dots`) |
| Tokens and base styles | [`shell.html` · `--words`](source/src/shell.html) (the `:root` block) |

---

## 1. Foundation

Every component takes its words, its type and its space from tokens ([`shell.html` · `:root`](source/src/shell.html); the same
names in [`lib.js` · `export const C`](source/src/lib.js) for SVG, kept in agreement by `tools/review/tokens.js`). Never a raw
colour, size or gap: a number that isn't a token is a finding unless its comment says why (a chart's geometry, a face's size).

### Words by role (the hierarchy)
North's craft is space and a clear order of importance, not size or weight (DESIGN-RULES "Hierarchy"). What a word *is* decides
its colour, never what's near it.

| Token | Value | Role |
|---|---|---|
| `--words` | `--graphite` `#232528` | What you read: a row's name, a title, a figure, a sentence |
| `--detail` | `--slate` `#5f6b76` | The context beside or under it. One line, never a second detail under the first |
| `--label` | `--mute` `#7f7f7f` | A label you glance at: a group's name, a date, an axis |
| `--move` | `--navy` `#093555` | Only what you can act on (a text move, a button, a link) and what's on (the chosen tab, a toggle that's on, the selected row's name) |

- Navy you can't act on reads as a link that doesn't work. A row you can open is still words; the move on it is navy.
- A figure is a word (graphite). Beside its ticks it takes their colour, so the number and its bar read as one thing
  ([`lib.js` · `figFor`](source/src/lib.js)).
- Pages walk onto the layer under `html.hz` (Settings, Your Day, the team pages, Work, Agents; a file, task, breakdown or routine
  that opens over a page wears it on its own `.hz` root). Pages not walked yet are listed in
  [`drift.md`](design-system/project/drift.md); there navy still sets words, and `--ink` `#545454` is their secondary text.

### Surfaces and lines

| Token | Value | Role |
|---|---|---|
| `--paper` | `#fefbf9` | The page and every surface on it. Warm, never pure white |
| `--sky` | `#ebf0f5` | The top of the page: `linear-gradient(180deg, var(--sky) 0, var(--paper) 640px)` on `body` |
| `--tray` | `#ededed` | A sunk tray, with `--sink` (its four inner shadows) |
| `--well` | `#e8e8e8` | A card's frame: the tray a paper surface sits in (1px inset), and a card's foot band |
| `--sel` | `#ededed` | A selected row's fill |
| `--sec` | `rgba(9,53,85,.1)` | A secondary control's fill (a segmented toggle), and an outline button's hover |
| `--line` | `#e8e8e8` | Hairlines and gridlines, 0.5px |
| `--edge` | `#d3d3d3` | Tooltip and menu edges, a chart's baseline |
| `--ink` | `#545454` | What you typed in a field; secondary text on pages not walked yet |

### Data and status

| Token | Value | Role |
|---|---|---|
| `--navy-fill` | `#1f5a8c` | Bars and fills in navy |
| `--mtd` | `#7395b3` | The live month (month to date): always a lighter version of its series |
| `--coral` | `#ff725c` | **Target or pace only** (salmon). Never anything else |
| `--alert` | `#9b1b5a` | **Behind, late, at risk** (berry): the only red, and month-over-month down |
| `--teal` | `#098486` | Ahead or hit (sea), and month-over-month up |
| `--purple` | `#6d4fc2` | A second series (Felix), agent accents |
| `--purple-t` | `#744ccb` | Purple for words on paper: watch, and figures beside purple ticks |

**One status per number, kept once** ([`lib.js` · `STATUS`](source/src/lib.js), read with `inkOf`): on (words), watch (purple),
ahead (sea), behind (berry). Its % wears that colour on every page, a team's included ([`health.jsx` · `inkFor`](source/src/health.jsx):
over 100% is ahead). A number with a ceiling (time to value) over its ceiling is
off, berry ([`health.jsx` · `statusOf`](source/src/health.jsx)). The heatmap keeps its own band scale (under 70, 70–84, 85–99,
100–119, 120+). Salmon means "where it needs to be", berry means "behind": never swap them, never use either as decoration. A
salmon dot on a bar or a row has no outline; a point on a line or area chart keeps its thin paper ring.

### Type
**Instrument Sans**, weights 400, 500 and 600 only (Google Fonts, in [`shell.html` · `Instrument+Sans`](source/src/shell.html)).

| Token | Desktop | Phone | Role |
|---|---|---|---|
| `--type-page` | 28/34, 500 | | A page's name |
| `--type-section` | 18/26, 600 | 21/28 | A section's title: it outranks its rows by size and weight |
| `--type-group` | 13/18, 500, in `--label` | | A group's name |
| `--type-row` | 14/20, 500 | 16/22 | A row's name |
| `--type-detail` | 14/21, 400 | 14/20 | The detail beside or under it |
| `--type-figure` | 28/34, 500 | | A figure you read first |

- Inside one block, two of these at most. A label is one style: never a bold word with a lighter qualifier beside it.
- Never an orphan: prose is `text-wrap: pretty` and short text `balance`, set once for every tag in `shell.html`.
- A date never breaks from its month ("Nov 12" holds together at any width): text that carries dates goes through
  [`lib.js` · `keepDates`](source/src/lib.js) (LongText, the plan card's rows, the phone's call page).
- Type never grows as the window narrows: a narrow window's text is never bigger than a laptop's (section 5).

### Space

| Token | Value | Role |
|---|---|---|
| `--step-on` | `6px` | A name sits ON what it names: a group's name on its rows, a title on its lead |
| `--step-group` | `48px` | A new group within a section (phone 40) |
| `--step-section` | `104px` | A new section (phone 80) |

Rows sit apart by their own padding: 14 top and bottom, 56 tall on desktop; 10 and 56 on the phone. Never one even step down a
page: a label as far from its rows as from the group above belongs to neither. Hairlines only between the rows of one list,
running full width, never starting where the words start.

### Surfaces
- No drop shadows on components. No white surfaces or outlines added to them. Never a box inside a box.
- A surface is one step off what it sits on, never more.
- Radii: `radius-check` 4 (checkboxes, fields), `radius-row` 6 (rows, buttons, menu items), `radius-card` 8 (cards, tooltips),
  `radius-frame` 16 (the page card).
- Bars and trays carry a fine grain (`--noise`, blended soft-light).
- **Never a stroke for focused, active or selected.** Focus deepens a field's tint a step, keyboard focus is a navy wash,
  selection is a fill. A box's resting hairline never changes.

---

## 2. Interaction patterns

Each of these is one primitive. Get it right once and every list inherits it.

### 2.1 Hover grows from the cursor

![Hover grows from the cursor, sidebar](docs/moments/sidebar_hover.gif)

Every hoverable row, menu item and list item uses this one hover. Never an instant background swap.
- **Enter:** a fill starts as an 18px sliver at the cursor's x, inset 5px top and bottom, and grows to the full row on
  `hover.glide` (0.5s `cubic-bezier(.32,.72,0,1)`); its opacity fades in alongside, 200ms linear.
- **Leave:** opacity fades out over 250ms `cubic-bezier(.4,0,1,1)`. The fill doesn't shrink back.
- **Fill:** `rgba(9,53,85,.05)`, radius 6, under the row's content (`.hv-fill`).
- **Skipped** on a row that's selected or open: a selected row doesn't also get a hover. No hover on touch.
- [`hover.js`](source/src/hover.js) applies it by selector (a WAAPI animation on left/right/top/bottom); `RowHover` in
  [`agents.jsx` · `RowHover`](source/src/agents.jsx) is the same thing for React lists.

### 2.2 Selection grows from where you clicked
A selected row is **filled, never outlined**. The fill appears at the click point and grows out; it **never slides over from the
previously selected item.** A clip-path goes from an 18px sliver at the click to the whole row, opacity .4 to 1, on
`hover.glide`; with the keyboard it grows from the row's centre. Fill `--sel`, radius 6 ([`agents.jsx` · `SelIn`](source/src/agents.jsx)).

### 2.3 Things open where they are
- **Details open in place:** a row's brief, a task's line from its transcript, a tile into its chart. Height animates from 0 to
  auto (`open.expand`), rows under it move down smoothly, its content settles in after `open.contentDelay`.
- **Things already made open as a page:** a deck, a report, a doc, a task page grows out of what you clicked and takes over the
  main panel, the way the chat does ([`files.jsx` · `showFile`](source/src/files.jsx), through `turn()`). Never a phone page shrunk
  into a modal over a blurred desktop.
- **Close:** Esc and a click outside close every panel, menu and brief, innermost first. A page you went into has Back at its top
  left.

### 2.4 Menus grow out of their button

![A dropdown grows out of its button](docs/moments/dropdown_from_button.gif)

A dropdown starts as its own button's rectangle and grows out of it (`menu.open`, 0.62s `cubic-bezier(.16,1,.3,1)`). It never fades
in somewhere else. Its items use the hover from 2.1. A dropdown takes the surface it sits on: cream on cream (`--dd-fill`), never a
white box on cream. On the phone a menu opens from its trigger, upward when there isn't room under it, on the choice you're on
([`mhealth.jsx` · `Pick`](source/src/mhealth.jsx)).

### 2.5 Buttons

| Kind | Look | Hover |
|---|---|---|
| Primary (`.rt-b.is-pri`) | navy fill, white 13/18 500, height 32, padding 0 14, radius 6 | `--navy-hover` `#0f4a73`, plus a soft light that follows the cursor. **No lift, no shadow** |
| Outline (`.rt-b.is-out`, `.nd-a .rt-b`) | no fill, a 1px inset ring `rgba(9,53,85,.22)`, navy 13/18 500, height 32 | `--sec` |
| Text move | navy words that act, 14/500, no box (Move Sam back, See the quote →) | the hover from 2.1 |
| An agent can take it (`.fd-act.is-let`) | a purple ring, purple words | a purple wash |

- A move is navy filled or outlined. Never tan or grey filled, never grey text (grey reads as disabled), never a pill.
- **At most one filled navy button in view.** The main move sits on the left; the rest and the icons sit on the right, on one
  centre line. Every action button in a list ends on the same right edge.
- **Arrows, not chevrons,** for anything that takes you somewhere. Chevrons only for dropdowns and things that open in place.
- A card's moves sit on the card's one inset: as far from its bottom as from its left. A chat card's buttons are the chat's,
  32 tall and 13px. A routine offered in the chat: × in its corner, Approve, and **Edit** as the outline (never "Edit it").
- Something you play plays by clicking it; its play control sits on it, never as a separate button.

### 2.6 Checkbox
A 16px square, radius 4, with a 1px inset ring `rgba(9,53,85,.3)`. Hover darkens the ring; press scales to .9; on, it fills navy
and the tick draws itself. Every task uses this box, people's and agents' alike ([`meetings.jsx` · `function Mark`](source/src/meetings.jsx)).

### 2.7 Fields
One field with optional parts ([`forms.jsx` · `Field`](source/src/forms.jsx); DESIGN-RULES "Fields"): the name sits inside the box
and steps up and shrinks (14 to 10, `field.label`) the moment you click in; a soft navy tint, radius 4, 52 tall, a 0.5 hairline that
never changes; focus deepens the tint. What you type is 14/500 `--ink` (16/500 on the phone, so it doesn't zoom). A long answer
grows down a line at a time. Kinds (amount, email, phone, select) are parts of the one field. A problem is one line in `--alert`
under the box; a line that can fix it is the fix, as a navy move.

### 2.8 One tooltip
The way to ask is always written "Ask North", nothing else around it. There is one tooltip, the chat's (`.tip`, [`visuals.jsx` · `TipBody`](source/src/visuals.jsx)): a chart's, a description's and the
Agents scene's alike. What a number is goes in its title's tooltip: the title has a dotted underline, a hover (a tap on the phone)
opens one plain sentence under 90 characters ([`visuals.jsx` · `DescTip`](source/src/visuals.jsx)). Long text is cut with an
ellipsis; inside something you open, opening it shows the rest; on its own, a click shows it in the tooltip
([`longtext.jsx` · `LongText`](source/src/longtext.jsx)). As the window narrows, text is cut before it wraps.

### 2.9 Keyboard
- **Esc** closes whatever is open, innermost first.
- **⌘K** asks North a plain question. **K** asks about what's under the pointer: the thing comes with the question as a chip that
  folds away if your words are about something else (DESIGN-RULES "Asking").
- **⌥-click** points at a chart or a bar.
- **Hold Control** to talk; let go to send ([`voice.jsx`](source/src/voice.jsx)).
- **Say it to what needs you** ([`needs-voice.js` · `sayToList`](source/src/needs-voice.js)): "next", "do it", "not now" and "back"
  work every list of what needs you, said or typed, desktop and phone (DESIGN-RULES "Saying it to what needs you"). A list
  registers while it's on screen with `useSayList(id, { el, items })` (each item: `k`, `t`, `who`, `can`, `by`, `does`, `open`,
  `act`, `aside`); a page one opens into registers with `useSayPage`, and the newest is the open one. Page commands answer first,
  then these. A conversation with people in it (`html.chat-people`) keeps short words for itself.

---

## 3. Motion

### 3.1 One transition
Every open and close of a page, Ask North (from the sidebar, ⌘K or Back), a conversation, and a file opened as a page goes through
one function, [`turn.js` · `turn`](source/src/turn.js), the one place that knows the screen's regions: the panel (the page, the
chat filling it, a file page over it) and the talk (the chat's title, conversation and composer).
- What's about to change fades out (`turn.leave`), the change is made while nothing can see it, and what's next fades in
  (`turn.arrive`) once it's laid out. Nothing appears, vanishes or changes while seen; nothing crossfades.
- The sidebar and the chat's list of conversations never turn: the row you picked lights at once.
- A layer arriving over another grows or slides out of what you clicked, and starts only once what's in it has been drawn.
- A page that comes over the conversation (a finished job, task or call opened from it) rises from below: drawn first out of sight,
  then it fades in (solid after `turn.fade`) while it rises `turn.rise` on `turn.over`, the conversation under it still; Back sinks it
  the same distance as it fades (`turn.leave`). What it draws starts at `turn.chart` of the rise, so its chart grows as it settles
  (Dec 22; `turn.js` `over`, `shell.html` `.fm.is-over[data-turn]`).
- A file beside the talk takes its room from the right and the talk stays centred in what's left; under 740px of pane, the file
  takes the whole pane.
- Heavy work that can wait (a new chat's texture) waits until the turn is done.
- The phone (North Mobile) has its own moves; reduced motion just changes.

### 3.2 Timings
Every timing has a name and lives in the dials; all of them are in [`motion.json`](design-system/project/motion.json). These
define the feel. A spring is visual duration / bounce (Motion's `{ type: "spring", visualDuration, bounce }`).

| Moment | Token | Value |
|---|---|---|
| Hover grows from the cursor; selection grows in place | `hover.glide` | 0.5s `cubic-bezier(.32,.72,0,1)` |
| A page, the chat or a file leaving / arriving | `turn.leave` / `turn.arrive` | 0.18s `cubic-bezier(.4,0,1,1)` / 0.24s `cubic-bezier(.22,1,.36,1)` |
| A page over the conversation rises in / is solid after / its chart starts | `turn.over`, `turn.rise` / `turn.fade` / `turn.chart` | 0.6s `cubic-bezier(.22,1,.36,1)` from 80px below / 0.18s linear / at 0.3 of the rise |
| The sidebar folds and opens, the page and chat beside it in step | `turn.side` | 0.3s `cubic-bezier(.32,.72,0,1)` |
| Dropdown grows out of its button | `menu.open` | 0.62s `cubic-bezier(.16,1,.3,1)` |
| A key metric card grows open / closes | `open.expand` / `open.collapse` | 0.55s / 0.4s `cubic-bezier(.32,.72,0,1)` |
| Details settle in after opening | `open.contentDelay`, `open.content`, `open.stagger` | wait 0.08s, then 0.3s `cubic-bezier(.22,1,.36,1)`, 0.022s apart |
| Chart bars and ticks draw in | `data.elementEase`, `data.stagger` | 0.8s `cubic-bezier(.16,1,.3,1)` each, staggered over 0.55 of the run |
| Tooltip pops in | `tip` | spring 0.35 / 0.1 |
| Tooltip follows the cursor between bars | `tipFollow` | spring 0.22 / 0 |
| A bar's tooltip stays after you leave it | `hover.grace` | 0.18 |
| Chart column highlight slides | `hover.band` | 0.32s `cubic-bezier(.22,1,.36,1)` |
| Toggle pill (Bars / Line) slides | `select.pill` | spring 0.38 / 0.16 |
| Bars ↔ line morph | `chart.morph` | spring 0.85 / 0.06 |
| Sidebar sections open and close | `collapse` | spring 0.32 / 0 |
| The chat opens, moves, docks | `chat.open` | 0.34s `cubic-bezier(.2,.9,.25,1)` |
| An answer streams in | `chat.wordMs` | 38 |
| A button pressed | `hover.press` | spring 0.2 / 0.3 |
| A field's name steps up | `field.label` | 0.2s `cubic-bezier(.32,.72,0,1)` |
| Type arrives on load | `arrive.typeDrop`, `arrive.typeBlur` | 12 |

**What motion is for:** things arrive from where they come from (a menu from its button, a hover from the cursor, a selection
from the click, a page from what you clicked). Nothing teleports or slides in from somewhere unrelated. Rates are constant: no
stop-and-go, no shaking (no spring bounce on figures or faces). Simplifying a screen keeps its motion. Respect
`prefers-reduced-motion` ([`lib.js` · `prefersReduced`](source/src/lib.js)).

---

## 4. Charts

All charts share one grammar ([`open-charts.jsx` · `export const geo`](source/src/open-charts.jsx)). If yours don't match, start there.

### 4.1 The grammar (every chart)
- **Plot:** 641×190, y labels right-aligned at x 44, baseline at 168; it scales through `GeoCtx`.
- **Gridlines:** 0.5px `--line`; the baseline 1px `--edge`. Labels 11/500 `--label`, fading in with a stagger. Gridlines cut through
  bars as thin paper lines, so a bar reads as stacked units ([`open-charts.jsx` · `function Axis`](source/src/open-charts.jsx)).
- **Target:** a dotted salmon line (1px, `stroke-dasharray: 0.1 2.6`, round caps) drawn left to right, then a salmon dot lands at
  its end and grows on hover with a small tooltip. Its label is 11/600 salmon and never sits on a mark: it tries above, below,
  then the side with room ([`open-charts.jsx` · `function Target`](source/src/open-charts.jsx)).
- **The live month** is a lighter version of its series (`mix(color, "#fff", .45)`); its tooltip says "month to date".
- **Hover (bars):** only the mark itself, plus 10px of slack above it across the column. The hovered bar stays full strength and
  **every other bar drops to .45** over 250ms. The tooltip rises from the hovered bar and **glides** to the next (`tipFollow`);
  it's centred on its bar and stops at the first and last bars' outer edges, so it never leaves the chart, under a finger on a phone
  too (`open-charts.jsx` · `ColumnTip`; wider than 80% of the plot, its last figure goes); it stays `hover.grace` after you leave
  ([`open-charts.jsx` · `useColumnHover`](source/src/open-charts.jsx), `ColumnTip`).
- **Tooltip:** paper, 0.5px `--edge`, radius 8, padding 12/14/10, min width 168. An eyebrow (11, `--label`, a swatch), a title
  16/20 600, rows on an 18 line, month-over-month in sea (up) or berry (down), dividers the tooltip's full width. Small charts
  stack it with nothing extra: when (11/16), the number (14/18, 600), one detail (12) at most (`.tip-compact`, padding 8/12/9).
- **Labels never touch.** Where columns are too close for every label (a phone), every other one shows, counted from now; the
  column under your finger shows its own.
- **Every chart is live.** Wherever it's the thing you're looking at (a page, the slide you're on, a doc opened full) it answers the
  pointer with North's chart flag ("label · value  Ask ›"); clicking asks North about that point. Thumbnails stay still. A new
  chart adds its hit-test to [`covers.jsx` · `LIVE`](source/src/covers.jsx). If a chart has one way to look at it, it has no view
  toggle.
- **A list beside a chart adds up.** Its heading is a row (what it explains, its total); its rows are kinds of movement (new
  logos, expansion, downgrades, churn) that sum to the heading, with "Everything else" worked out, never typed. Hovering a row
  shows the chart without it ([`App.jsx` · `moverList`](source/src/App.jsx), `KINDS`, `Drill`).

- **Bars start at zero,** every one. When the change is the point and zero flattens it, use a line (Paying accounts).
- **A row's bar is the figure beside it** (By channel and Pipeline by stage are both money), longest first
  ([`teams.jsx` · `CH_TITLE`](source/src/teams.jsx)).

Targets: one number draws one line for the year; a list of targets draws each month's own, a coral mark over each bar
([`open-charts.jsx` · `MonthlyBars`](source/src/open-charts.jsx), `tgt`). When targets change by month, always pass the list:
one line would call a month a miss when it beat its own.

### 4.2 The chart set
Each chart is one component. Use these, not a library's defaults.

| Chart | Component | Notes |
|---|---|---|
| Monthly bars (Total ARR, Felix ARR, net new) | [`open-charts.jsx` · `MonthlyBars`](source/src/open-charts.jsx) | the reference implementation of 4.1 |
| Monthly line on a zoomed axis (NRR) | [`open-charts.jsx` · `MonthlyLine`](source/src/open-charts.jsx) | striped fill under the line |
| Pace this month | [`open-charts.jsx` · `PaceLine`](source/src/open-charts.jsx) | actual (striped) against a straight salmon pace line |
| By segment | [`open-charts.jsx` · `Segments`](source/src/open-charts.jsx) | one bar per segment; the second is lighter |
| By kind (new + expansion − churn) | [`open-charts.jsx` · `ByKind`](source/src/open-charts.jsx) | stacks up from $0; churn is the dashed slice |
| Booked ARR ticks ("piano keys") | [`visuals.jsx` · `BookedTicks`](source/src/visuals.jsx) | keys rise under the cursor, spreading to neighbours (`keys.lift`, `keys.spread`) |
| Win rate rings | [`visuals.jsx` · `WinRings`](source/src/visuals.jsx) | the Dashboard's board only; the answer uses the ruler |
| New logos area | [`visuals.jsx` · `LogosArea`](source/src/visuals.jsx) | area, pace line, dotted projection |
| Win rate ruler | [`visuals.jsx` · `DemoRuler`](source/src/visuals.jsx) | one value against its target; the gap lights up. Any rate: `viz: "ruler"` with its own `ruler` |
| Expansion lines | [`visuals.jsx` · `ExpansionLines`](source/src/visuals.jsx) | booked against pace, striped bands |
| Time to value lollipops | [`visuals.jsx` · `TtvLollipop`](source/src/visuals.jsx) | the overrun between them |
| Spike / trend (in chat) | [`chat.jsx` · `TrendPlot`](source/src/chat.jsx) | one marker, one behaviour |
| Tick rows (in chat) | [`chat.jsx` · `TicksPlot`](source/src/chat.jsx) | the hover spreads from the tick under the cursor |
| Ring of wedges (in chat) | [`chat.jsx` · `RingPlot`](source/src/chat.jsx) | 94 wedges, 80.8% drawn, stroke 0.67 of the radius, rest `#ededed` (or the card's `restCol`); hover ripples clockwise. `unit: "n"` counts instead of money, `dec` keeps a tenth (`lib.js` `ringFmt`); a trend card's `made` draws what it's made of as a ring |
| ARR by month (full year) | [`arr.jsx` · `YearChart`](source/src/arr.jsx) | measured months solid, the live month lighter, plan months dotted |
| Total vs Felix | [`arr.jsx` · `TotalFelix`](source/src/arr.jsx) | navy for Total, purple for Felix |
| ARR movement | [`health.jsx` · `ArrChart`](source/src/health.jsx) | the year-end gap is the space between December and the plan line |
| Score ring | [`health.jsx` · `function Ring`](source/src/health.jsx) | dashed track and arc |
| Heatmap | [`health.jsx` · `Heatmap`](source/src/health.jsx) | squares fade in from the centre; a square grows open in place; on a small laptop it scrolls sideways under its lanes |

To render each chat chart on demand: open the dials (D) and use the **▶ Chat: …** actions at the bottom of the panel.

---

### 4.3 How North answers

What the model writes, and what goes with it. In the full chat an answer's chart has no box: no border, no corners, no dots behind it, both edges on the
words' own, and its star and full screen icons at its top right ([`shell.html` · `.cc.is-flat`](source/src/shell.html)). The bordered card belongs to the narrow side chat only.

- **Answer first.** The first sentence answers what was asked, with the number if there is one. No line about scope, dates or assumptions before it; if the scope matters it goes under the chart's title.
- **As long as the question.** A quick question gets a line or two. "Break it down" gets more. Each paragraph has to add something the chart doesn't show; when it doesn't, it's cut. Past about a screen it's a doc: say the short version and offer to open the rest.
- **One chart, and it shows the answer.** It comes straight after the first words, never at the end. If the answer is where ARR lands, the chart shows where it lands. A second chart only when the question has two parts, never two of the same number. Which chart: "Picking a chart".
- **A table is for looking things up.** Use one when they ask for the list or the months. Otherwise draw the one that matters and keep the grid behind the full view.
- **Say what to do, when there's something to do.** The move, what it's worth, and one button. A plain fact doesn't need one.
- **North is "I".** It never talks about North, its agents, access, tools or systems as someone else, and nothing from behind the scenes shows (a status, a field name, a CRM stage, a raw deal name).
- **When it can't answer, it says so in a sentence,** gives what it does know for sure, and offers to get the rest. Never a table of partial counts with a warning not to trust it.
- **It never acts unasked.** Nothing goes on someone's list, to a person or into a system until they say so, and North doesn't hand its own work back to them.
- **The same number everywhere.** One source per number across answers, the Dashboard and the sidebar. When sources disagree North picks one and doesn't show the working. Test records never count.
- **Plain writing.** Paragraphs first. Headings only when there are three or more real parts, bullets only for things that are a list, bold at most once.
- **Under every answer, the same row:** the main button on the left, the icons on the right. No suggested questions, no words between the icons.

**Asking about something on screen:** K, and a click on a chart's tooltip, open the same small bubble at the pointer with the thing
already in it, never the side chat with an old conversation ([`chat.jsx` · `summon`](source/src/chat.jsx)). Clicking a row in an answer's
table does nothing. A new chat starts empty: no subject carries over.

### 4.4 A call you can try

**It comes back.** Once you go with a plan, North brings the same card back two weeks later, in the conversation you decided it in
([`tryit.jsx` · `startLater`](source/src/tryit.jsx)). The headline is where the year lands now. Each move says what it's on track for beside what
you picked it for ("$240K of $680K"), and what's missing is drawn faint after what's there. Only the move that's furthest behind can be
swapped, and it's the navy button ("Swap Outbound"): what it already has open stays, and the new move goes on the end, so every move
keeps its colour. The prototype stands in for two weeks going by with See Nov 11, after Go with these; build it as a scheduled message,
and take each move's figure from its own pipeline (the prototype's are sample data).

Some calls open as something you try before you decide, not an answer to accept (Seth, Dec 23). Three examples, all sample data:
Getting to $40M (swap, remove or add moves), Move Sam back to Outbound (a slider), How many AEs to hire (one, two or three).
It's the full chat's card with controls under the chart ([`tryit.jsx` · `TryIt`](source/src/tryit.jsx)).
Swapping a move shows only that move: the rest of the plan folds away, and under it are what you could run instead (an icon, its name,
what it adds, one full-width row each; never one that adds nothing) and Remove on its own row. On the phone a finger does what the
pointer does: slide along the bars to read each part, on the caption's line under them, and the slider follows from wherever you
touch it. On the phone the list stays open until its × closes it, so you can go through one scenario after another: what you pick trades places
with the row above it, nothing else in the list moves, and the same spot takes you back. With a mouse, pointing at a choice already shows
it, so a pick closes the list. A drag on a chart never opens the menu (`mobile.jsx` `down`). A try opens at its question.
What you type for a move of your own grows its row down, never sideways. How many AEs says "20 of 40 demos", with each label where its number
is (what the hires need under the coral bar, "40 a month" where the 40 end) and a centred 1 hire / 2 hires / 3 hires. North's pick is always there, always outlined, also
when your choice matches it; pressed again it goes back to yours. On the phone a chat moves up the list when something is said in it, never when it's opened.

- **The headline is the number that decides it,** and it counts to its new value. It never says a verdict ("Enough demos").
- **Every choice changes the chart, in place.** Marks slide and the chart opens wider when more is added; nothing repaints, and the chat holds still.
- **Outlined buttons for the choices,** each with what it's worth. A choice between a few amounts is the segmented control.
- **One navy button on the left** says what you'd be doing ("Hire two"), with "North's pick" outlined beside it. North shows its pick only when asked, with one line under the buttons saying why.
- **Typing your own move works** when North can size it from what was typed. When it can't, it asks for the one thing it needs and never makes a number up.
- **Pressing the button hands it over** and says when North will come back with how it turned out.
- Timings: `tryIt` in [`motion-spec.js`](source/src/motion-spec.js).

### 4.5 Work that comes back with one question

Ask for a deck and whoever makes it finishes everything they can, then returns to the same conversation with the thing itself and the one
question only you can answer ([`latedeck.js` · `readOwner`](source/src/latedeck.js), [`files.jsx` · `DeckCard`](source/src/files.jsx)).
- **The gap is drawn, not described.** The card is the slide it couldn't finish, with the hole in its headline ("Who calls Meridian's owner by
  Friday?"). Your answer takes the question's place there and in the open deck, on `deck.name`, and the line never re-breaks.
- **The chat bar says what it takes** ("Say a name, or "you pick"…"). A name, "me", or "you pick" answers it; an agent's name is turned down when a
  person has to do it; anything else is a new question and the deck waits. "Actually, Caleb" changes it.
- **Then one move:** Tell Heather, which writes the message for you to send.
- A deal's slide is its ask, one a slide: who does what by when, then what it's worth, where it stands and what's in the way.
- Asked from somewhere else, the note by Ask North brings you back to it, as a hand-off's report does.

## 5. Window sizes and devices

One product, laid out for the room it has. Resizing never moves you: a window narrowed or widened stays on its page.

| Width | What you get | Where |
|---|---|---|
| A phone, or a window 560 and under | North Mobile: its own app (section 7), at the same addresses | [`App.jsx` · `viewOf`](source/src/App.jsx) sets `html.is-mobile` |
| 561 to 960 (the narrow desktop) | The desktop with its sidebar folded to the 64px rail (its button slides the sidebar out over the page), the page beside it with 32px gutters | [`chat.jsx` · `syncRail`](source/src/chat.jsx) |
| 961 and up | The sidebar at 232 (or folded to its rail), the page in its card | `.app` in `shell.html` |
| 961 and up, wide | The page's content keeps its width (1247 at most) and sits centred | `--cx` in `shell.html` |
| 1500 and up | The scrollbar's room is kept on both sides, so the centre doesn't shift | `scrollbar-gutter` |

- **Pages re-lay out by their own width, never the window's:** the page's scroller is a container (`pg`), so a 1024 window with
  the sidebar open and a 790 one on the rail get the same layout. Steps under 940, 880, 860 and 820 come from the desktop; under a
  700 page a row of four tiles becomes two ([`App.jsx` · `usePageNarrow`](source/src/App.jsx), the number keeps its size), a board
  (a list beside what's selected) stacks and its rows open the file whole; under a 640 page Agents and Your Day's calendar stack.
- **A skinny list keeps the name.** A board's list under 300 wide (1280 and below) drops each row's right side (date, status,
  figure); the selected one's detail beside it says it.
- **Type never grows** as the window narrows, and nothing from a retired layout (a bottom bar, an old menu) draws at any width.
- **One top line** (Dec 21): the sidebar's North row, every page's top bar (48 tall), what docks into it (a page's filters, its chat
  bar) and the full chat's head (48) all centre on one line, 38 from the window's top (`.topbar`, `--chat-head`, `.side` in
  `shell.html`). One fold: the sidebar's own button; nothing folds it on its own.
- Below 960 the sidebar is its rail, and the rail's button slides the whole sidebar out over the page, as Linear does in a narrow
  window; the page stays where it is. It goes back with the button, Esc, a tap off it (that tap does nothing else) or a place picked
  in it ([`chat.jsx` · `sideOver`](source/src/chat.jsx), `.side-over` in `shell.html`).

---

## 6. Pages (desktop)

| Page | Address | Entry |
|---|---|---|
| Your Day (the greeting, the ask, what needs you, the calendar) | `#your-day` | [`meetings.jsx` · `MeetingsPage`](source/src/meetings.jsx) |
| Dashboard (ARR movement, the key numbers, goals, your board) | `#dashboard` | [`App.jsx` · `function KeyMetrics`](source/src/App.jsx), [`home-work.jsx` · `HomeWork`](source/src/home-work.jsx) |
| Ask North (full, docked beside the page, popped out) | | [`chat.jsx` · `export function Chat`](source/src/chat.jsx) |
| Work (in progress, suggested, shared, docs, decks, tasks) | `#work` | [`work.jsx` · `WorkPage`](source/src/work.jsx) |
| Company Health | `#company-health` | [`health.jsx` · `CompanyHealth`](source/src/health.jsx) |
| ARR movement | `#arr-movement` | [`arr.jsx` · `ArrPage`](source/src/arr.jsx) |
| A key number, opened | `#metric-…` | [`metric.jsx` · `MetricPage`](source/src/metric.jsx) |
| A team (Sales, Marketing, Onboarding, Customer Value, RevOps, Product & Eng) | `#dept-…` | [`dept.jsx` · `Department`](source/src/dept.jsx), its own section [`teams.jsx` · `TeamOwn`](source/src/teams.jsx) |
| Agents (the teams, the org chart, each lead's routines) | `#agents` | [`agents-team.jsx` · `AgentsTeams`](source/src/agents-team.jsx) |
| Settings | `#settings` | [`settings.jsx` · `SettingsPage`](source/src/settings.jsx) |
| A file, deck, report or task, opened | | [`files.jsx` · `FileHost`](source/src/files.jsx) |

**Rules that cut across pages** (each with its why in DESIGN-RULES):
- **One record, many places.** A decision on Your Day, in a meeting and on Agents is the same object; deciding it anywhere decides it
  everywhere ([`goals.jsx` · `choose`](source/src/goals.jsx)).
- **Say it once.** Nothing twice in a section; a status every row shares goes in the heading with a count; no screen repeats
  another's thing. Add nothing that wasn't asked for: no "live" dots, no blinking cursors, no labels explaining labels.
- **Every number carries its context:** what it is (actual, so far, a forecast that says "lands at"), compared to what, over what
  period, and what around it connects to it.
- **A note to someone** ("Draft a note to Jordan about Brightline", "Write Paul a note about the deck") is a message card to them, written from where that account or lane
  stands ([`asks.jsx` · `noteOn`](source/src/asks.jsx)); in the product, from your data. With nothing to go on the card is empty and North asks what to say.
- **Asked for a number by name,** North answers with it (`chat.jsx` `numberSaid`), and asked what one means, with its definition and where it stands (`meaning`).
  The number brings its own tile's chart, on the phone too (`mhome.jsx` fills `lib.js` `PAGE_CHART`); opened full, its months sit under it.
  "Is Sam moving back?" is answered from the decision itself on both surfaces (`goals.jsx` `standing`).
  "What's my next meeting?", "When's board prep?" and "What did I miss?" come from the calendar (`meetings.jsx` `meetingSaid`); how a person is doing says what they're waiting on you for first.
- **Both apostrophes.** iPhones type the curly one. Every pattern that reads what people write takes ' and ’; typed text becomes the curly one as you type (`lib.js` `smartType`), a voice or a
  paste as it's sent (`curl`), and searches match either.
- **Say the verb, North brings the rest.** Anything you ask North to do fills its own gaps from context and asks only what it can't
  guess, inline. Anything that reaches other people shows a preview first; anything that only touches you just happens, with Undo.
- **Take care of these** ([`needs-voice.js` · `planNow`](source/src/needs-voice.js), [`asks.jsx` · `PlanCard`](source/src/asks.jsx)):
  the lists in view (else everything that needs you) split into what North can hand off and what's still yours, shown first as
  one card: who'd take each, numbered (× keeps it yours; the taker's name under the line unless the line names them, no face), then Hand off all N in its foot. Each goes `motion-spec.js`
  `say.handOff` apart, then it says where they went. Desktop: North's answer in the chat. Phone: it rises over the ask bar.
  What needs you is its own card, **Needs your eyes** (Dec 21): a row opens its thing as a page over the chat (the open row shows the
  selection fill); the page's OK says it took, the page slides off, and the row ticks, holds and folds out of the list
  ([`asks.jsx` · `SAY_OFF`](source/src/asks.jsx)); Undo puts it back. A card's rows come on one after another as it arrives
  ([`asks.jsx` · `CardEnter`](source/src/asks.jsx)).
- **Talking with North** (Dec 21; [`voice.jsx` · `VoiceLayer`](source/src/voice.jsx)): asked out loud, North answers out loud in the voice
  bar (its mark, its words coming on as it speaks, the browser's own voice). The plan card writes the answer from its own data and
  North's recommendation for each item ([`asks.jsx` · `recOf`](source/src/asks.jsx)), lighting each part as it's said, then the bar listens
  for the reply (go ahead, just hand them off, one item by name, not now) and listens again when North asked something. Any other
  answer asked out loud says its first two sentences. The voice button, ⌃ or a tap on the bar cuts North off; "undo that" puts back
  what the last voice answer cleared (a hand-off stays: it's with people).
- **A finished job's page says what to do with it** (Dec 21): the recommendation and what it's worth under the title, the evidence
  (a ranking's worth as the team pages' bars: the ones to call first, then the rest, each biggest first; its tip the name, the worth,
  and when it last moved, under it in the name's style), the detail, and its one move on the title's line, right
  ([`agents-concept.jsx` · `RankChart`](source/src/agents-concept.jsx), `RankGo`; the page asks `JobMove` for its move).
- **The sidebar** (Dec 21; [`App.jsx` · `NAV`](source/src/App.jsx)): Chat, Your Day, Dashboard, Work and More, which pops out of
  the sidebar's edge (the rail's flyout, [`chat.jsx` · `EdgeFly`](source/src/chat.jsx); hover after 120ms or click, gone as you leave,
  pick or press Esc; Dec 22) with Agents, Company Health, ARR movement and every team in one list; More is lit while you're on one of
  them; then your chats in two groups, Direct messages (with people) and North, newest first
  ([`chat.jsx` · `ChatsRail`](source/src/chat.jsx), its `side` mode); then you, whose menu holds Settings, Mobile view and Back to Turbo.
- **Team pages: same bones, each team's own heart.** The team, an ask scoped to it, its numbers, the one thing that team lives by
  (Sales: the deck and Practice; Marketing: what's going out; Onboarding: each new customer's first week; Customer Value:
  renewals; RevOps: the data North runs on; Product & Eng: what other teams wait on), then Going on, Files, Conversations. Every
  row opens something. Its charts are the bars that open from them ([`teams.jsx` · `OpenBars`](source/src/teams.jsx), columns, axis and
  target from the same view a bar opens to): Sales' pipeline by stage and account executives against `QUOTA`, Onboarding's steps and
  customers per specialist against `FULL_LOAD` (12 is a sample: it needs Onboarding's own number). One colour each, the target dotted
  coral; on the phone they lie down ([`mteam.jsx` · `Rowed`](source/src/mteam.jsx)). RevOps' data to fix is rows with **Fix**, which has
  North write the note that gets it fixed (`north:fix` on desktop).
- **Routines** are one store ([`routines.jsx` · `routineSet`](source/src/routines.jsx), `useRoutine`): offered in the chat when you've
  asked for the same thing a few times (`RoutineCard`; the phone's `StoreRoutine`), changed in place (its name, what it does, and on a
  clock How often, Day and Time: `Clock`), approved into its lead's routines on Agents (`RoutineSet`), shared with a team as an offer.
  A routine is its owner's, and carries no preset filters.
- **Watching** is one list ([`chat.jsx` · `watchSeed`](source/src/chat.jsx)): the bell under an answer adds a number to it, North
  posts into the chat when it moves, and the list (the chat header's Watching, the sidebar's flyout, the phone's sheet) shows
  everything you watch with its switch.
- **Sample data:** every invented number is consistent with the rest of the story ($40.03M plan, Outbound at 23% of pace,
  Brightline renewing Nov 14). The 14 brokerages on Sam's demo list, their ARR and last touch are sample too
  ([`agents-concept.jsx` · `SAM_LIST`](source/src/agents-concept.jsx)).

---

## 7. The phone (North Mobile)

Its own app, not the desktop squeezed ([`mobile.jsx`](source/src/mobile.jsx) and the `m*.jsx` screens). Its rules, with why, are
DESIGN-RULES "Phone" and "What a screen shows".

| Screen | Entry |
|---|---|
| Ask (the chat home, conversations, Watching) | [`mchat.jsx` · `MChat`](source/src/mchat.jsx) |
| Your Day | [`mday.jsx` · `MDay`](source/src/mday.jsx) |
| Dashboard | [`mhome.jsx` · `MHome`](source/src/mhome.jsx) |
| Work | [`mwork.jsx` · `MWork`](source/src/mwork.jsx) |
| A team | [`mteam.jsx` · `MTeam`](source/src/mteam.jsx) |
| Company Health | [`mhealth.jsx` · `MHealth`](source/src/mhealth.jsx) |
| Agents | [`magents.jsx` · `MAgents`](source/src/magents.jsx) |
| Settings | [`msettings.jsx` · `MSettings`](source/src/msettings.jsx) |
| A meeting, a call, a need | [`mmeet.jsx`](source/src/mmeet.jsx), [`mday.jsx`](source/src/mday.jsx) |

- **Parity is what you can do, not how much you see.** Anything desktop can do (read a transcript, open a task, tell an agent what to
  change, watch a number, change a routine's time), the phone can, one tap in. It shows the one line that matters per item.
- **The top bar:** the menu (or Back) in a circle at the top left; the page's tools on the right on its centre line; no title in it.
  In the chat: Watching (with what's moved since you looked) and New chat.
- **The menu:** Ask, Your Day, Dashboard, Work, More; then your chats as Direct messages and North (as desktop's sidebar), Pinned and Files
  (what's been shared in your conversations).
- **A page's move is held at its foot** over the ask bar (a task's OK, a ranking's Send Sam the list); a page whose job is that one move
  keeps only the move there, no bar ([`mchat.jsx` · `AskFoot`](source/src/mchat.jsx) `noBar`; [`agents-concept.jsx` · `RankGo`](source/src/agents-concept.jsx) `foot`).
- **Picking between options** (the webinar's closing slide): a carousel, one whole slide at a time with the next peeking, each named by its
  own title, North's pick marked. The foot's button picks the one in view and it takes a navy check on its corner; nothing else moves, and
  Back leaves ([`mmeet.jsx` · `PickStrip`](source/src/mmeet.jsx)).
- **The toast is the system's** (desktop's `chat-toast`: navy glass, the move in bold, ×), sitting just over whatever the page holds at its
  foot, rising 10 as it comes and dropping as it goes ([`mchat.jsx` · `ToastHost`](source/src/mchat.jsx)). Shared parts that toast
  desktop's way (`north:toast`) show it here too.
- **Talking with North** works on the phone's ask bar as on desktop: North's words come on in the bar as it speaks, the rows it's about
  light, then the bar listens for the reply; a tap cuts in ([`mchat.jsx` · `ReplyBar`](source/src/mchat.jsx) `talk`). A card's rows come on
  one after another as on desktop (`CardIn` gives `CardEnter`).
- **Sheets:** × in the top-left circle, a centred title, a swipe down on the header closes; the page behind steps back under a light
  glass, never a dark dim (`msheet`; the Watching sheet is [`mchat.jsx` · `WatchSheet`](source/src/mchat.jsx)).
- **A card's one move is its foot band:** navy words left, a glyph right. Not now, beside a move, is the outline button: navy words, a 1px ring at rgba(9,53,85,.22), no fill. Cards sit 24 apart.
- **Type:** page title 28, section 21/28, rows 16/22, detail 14/20, nothing under 11; tabs, menu rows and what you type are 500 at least.
- **Everything opens one way:** it grows out of the row or card you tapped; Back at the top left returns, as does the back gesture.
- **Only what's drawn takes a tap:** the North button (`.mhm-orb`) takes no taps itself, only its drawn circle (`.mhm-orb-s`, clipped), so what's beside the circle stays tappable.

---

## 8. The details

Sections 1–7 are the system. Most of what makes North feel like North sits one level down, and the source has it written down:
almost every component has a comment saying what it does and why. **[`docs/behaviors/`](docs/behaviors/README.md) collects them all,
grouped by surface, each linked to its line** (regenerate with `node tools/behaviors.mjs` from `source/`). Read it a surface at a
time. The ones most often missed:

**Sidebar**
- **Hover Agents when work is done:** the finished work peeks out of the sidebar's edge beside Agents. It closes 350ms after you
  leave unless you moved onto it; Open grows it in place ([`chat.jsx` · `JobNote`](source/src/chat.jsx)).

  ![Hover Agents: the finished work slides out of the sidebar beside it](docs/moments/agents_hover.gif)

- **Hover Watching:** the list pushes out of the row at the rail's edge, in the sidebar's own background, the same flyout recipe
  ([`chat.jsx` · `EdgeFly`](source/src/chat.jsx), `WatchList`). Its count counts a change until you've opened Watching once.
- **Ask North:** the label shimmers on a 6s cycle (`hover.askShimmer`); on hover the mark's spokes push out one after another
  (`hover.nlPush`, `hover.nlStagger`, `hover.nlDur`) and come back.

**Ask North (chat)**
- **Chat is a new chat; K stays where you are** (Dec 22): the sidebar's Chat always starts a new conversation. K, or just typing, keeps
  you in the conversation you're in, its field ready; from a page it starts a new one. A finished job open over the conversation goes
  first (Back's own move), and it takes the keyboard from the field as it comes, so nothing is typed where you can't see it
  ([`chat.jsx`](source/src/chat.jsx) `api.here`; [`App.jsx`](source/src/App.jsx) `newAskChat`; [`files.jsx`](source/src/files.jsx) `north:over-back`).
- **The sidebar's conversations:** Direct messages and North each fold under their name: a click folds it (no
  chevron), it stays as you left it, and folded, the name carries how many are unread. Opening a conversation reads it; a newer message brings its count back. In a conversation only that conversation is lit.
  Search, in More and on ⌘F, opens in the middle of the page over your conversations, newest first, and narrows as you type by name,
  people and what was said; arrows and Enter open one, Esc or a click outside puts it away
  ([`chat.jsx`](source/src/chat.jsx) `ChatsRail`, `FindChats`).
- **Nothing picked, nothing assumed** (Dec 26): on a page just opened, Ask North (a chart's, a number's, the K) starts a conversation of its own, empty, holding what you're asking about.
  It never joins the last one in the list ([`chat.jsx`](source/src/chat.jsx) `shown`).
- **The + adds a file** (Dec 26), on every ask bar, desktop and phone: the system's picker, then the file is in Work, and the toast says so with Open
  ([`ups.js`](source/src/ups.js) `attachFile`, `addUps`). A toast's action is Undo or that one word.
- **What people ask, answered from the page that holds it** (Dec 26): deals closing, reps, pipeline, channels, demos, last year, a file's gist, what a meeting decided
  ([`asked.js`](source/src/asked.js) `asked`, one source for both chats). In production these are queries; the list of questions to pass is `BANK` in `tools/review/lint-dec23.js`.
- **The bar sits off the bottom:** the page card ends 13px above the window's bottom, matching its top; the field sits a further 20px
  up in a full chat, 12px docked.
- **The text stops before the bar:** 120px under the last message (`chat.tail`).
- **Answer actions are icons only.** Hover, focus or open pushes the label out to the right and what's after it slides over; the
  width animates to the label's real size (`chat.actOpen`).

  ![Answer actions: hovering pushes each label out](docs/moments/answer_actions.gif)

- **Answers stream** at `chat.wordMs` per two words, after thinking steps of `chat.think` each; charts in an answer draw in over
  `chat.draw`.
  In a card under 470 wide (the phone, the side chat) a chart is drawn at that width, its words 11px, never scaled down ([`visuals.jsx`](source/src/visuals.jsx) `RealW`).

**Your Day**
- **What needs you opens in place into its brief:** the card grows from the line's height to the brief's, measured, as one move; the
  line crossfades into the brief inside it ([`goals.jsx` · `NeedsYou`](source/src/goals.jsx)).
- **Handing one off:** the tick lands and "Caleb has it" shows for a beat, then the line travels into In progress (one element in
  two places, a shared `layoutId`).
- **Set aside (×)** removes a row; the toast says so, with Undo. It stays on its goal. Never words and an Undo inside the list.
- The card, the rows, their dividers and their hover all sit in the ask bar's own box, both edges, 16px under it. Pointing at the card, or North listening
  (`html.is-vx`), brings its gradient alive: two sheets of soft clouds in
  the mark's light blues, made of noise like the grain, drift at their own paces (`say.sweep`, 26s for 1400px), so it never repeats. Hand off stays cream. A row's × comes up inside the row, left of its button.
- When two or more can be handed off, they live only in the hand-off card ("8 tasks can be handed off · Hand off"); the list under it is
  what only you can do (Dec 22). Three show, then "See N more": the page never becomes a long list. The phone's stack is the same
  (`mchat.jsx` `Calls`, `bundle`).

To find any other moment, open the matching file in `docs/behaviors/` and search for the thing's name.

---

## 9. Meetings calendar

![Calendar: switch views, open and close a meeting, turn a meeting type off and on](docs/moments/meetings_calendar.gif)

Your Day has a List / Calendar toggle in its left column ([`meetings.jsx` · `CalCard`](source/src/meetings.jsx)). Every timing is a
dial under **Meetings calendar** (D, then T, then click the calendar).

**Layout**
- The calendar runs to the card's edges, with no card inside the card. Every divider runs the full width or height, including the line
  under the pinned header.
- Head: the date (a dropdown opening a month picker grown out of it), back and forward arrows, Today only when you're not on today,
  and Day / Week / Month on the right. Under a narrow page the toggle sits left under the date.
- **Hide weekends** is a switch at the foot of the left column, **on by default**.
- Day headers: "Mon 9", day and date in one size, weight and colour. Today is a tinted column only.
- Meeting blocks: solid colour by type (Leadership `#2563a8`, Revenue `#6d4fc2`, Customers `#098486`, People `#ff725c`) with the
  grain at soft-light, white text, radius 4. **No coloured bar down the side, no time on Week blocks.** In Month, days outside the
  month show their meetings at 30%.

**Motion**
- **Switching view:** the old view fades quickly; the new one's meetings slide down out from behind the line above their slot, one
  after another, clipped at their own top edge so nothing crosses a divider (`meetings.evIn`, `meetings.evGap`). The arrows slide the
  whole view sideways instead.
- **Turning a meeting type off:** its meetings slide back up behind the line; on again, they slide down.
- **Opening a meeting** grows the block itself into the card (`meetings.open`), corners 4 to 12, its colour turning to paper early;
  the title row starts as the block's label and grows with the box into the 24px title, one element; the rest arrives in a quick
  stagger. Closing is the reverse (`meetings.close`). Esc, a click outside or the date in the header closes it
  ([`meetings.jsx` · `function Full`](source/src/meetings.jsx)).
- **Ask for a day or a meeting** with K or voice ("show me Thursday", "the Monday sync", "month view") and the calendar goes there.

---

## 10. The rules as checks

Every correction a script can test is a check in [`tools/review/`](tools/review/), proved against the build from before the fix. Run
them against your build too; most read the page and need no screenshots.

| Check | What it fails |
|---|---|
| `lint.js <area>` (chat, day, dash, work, team, health, agents, settings; desk: 1024 and 2560) | thin controls, grey moves, pills, white boxes with an edge, text under 11, two moves on a card, a name said twice, short dividers, orphans, uneven steps, a box that draws nothing over a control, a place it can't reach, navy words, type that grows as the window narrows (34), the narrow desktop (36, 37), a chat card's button bigger than the chat's (38), a card's foot off its inset (39), a routine's Edit (40), and more, each numbered in the file |
| `north-turns.js` | any open or close on desktop where a region pops, stalls while it fades, snaps or moves after coming to rest |
| `focus.js` | any field that draws a stroke when you're in it |
| `heavy.js` | a title or name past two lines with the longest real content, at 1024, 2560 and the phone |
| `tokens.js` | the CSS tokens and `lib.js C` disagreeing |
| `doccheck.js` | this file disagreeing with the code: a colour, a timing, a link |
| `source.js` | a straight apostrophe in words people read, a pattern that only knows one kind, a source file nothing uses (reads the source, 2 seconds) |

---

## 11. Checklist

Walk your app with the prototype open beside it. Every line is pass or fail.

**Foundation**
- [ ] Instrument Sans at 400 / 500 / 600 only.
- [ ] Words by role: what you read graphite, its detail slate, a label mute, navy only for what you can act on and what's on.
- [ ] A section's title outranks its rows by size and weight; a block uses two type roles at most; no orphan words.
- [ ] Space in three steps you can see: a name on its rows (6), a group further (48), a section further again (104).
- [ ] The page is paper with the sky wash at the top. No pure-white surfaces, no drop shadows, never a box in a box.
- [ ] Salmon only on targets and pace; berry only for behind; each number's status the same on every page.
- [ ] Nothing focused, active or selected gets a stroke.

**Hover, selection and opening**
- [ ] Hover a sidebar row, a list row and a menu item: the fill starts at the cursor and grows sideways over about half a second.
- [ ] Move off a row: it fades over 250ms and doesn't shrink. A selected row gets no second hover.
- [ ] Click a list item: its fill grows from where you clicked, never sliding from the last one.
- [ ] Every dropdown grows out of its own button; on the phone it opens toward the room it has.
- [ ] Every panel, menu and brief closes with Esc and with a click outside. Details open in place; a file or deck opens as a page.
- [ ] Open and close a page, the chat and a file: nothing pops, stalls, snaps or moves after it lands.

**Buttons and fields**
- [ ] At most one filled navy button in view; the main move left, the rest and the icons right, on one line.
- [ ] Action buttons in a list end on the same right edge. No grey or tan fills, no pills, no grey-text moves.
- [ ] A primary button on hover: a shade brighter and a soft light following the cursor. No lift, no shadow.
- [ ] A card's moves sit as far from its bottom as from its left.
- [ ] A field's name steps up on the click; focus deepens its tint; nothing draws a stroke.
- [ ] Checkboxes are rounded squares everywhere, and the tick draws itself.

**Charts**
- [ ] Every chart has hover detail. Hovering a bar dims the others to .45; the tooltip rises from that bar and glides to the next.
- [ ] The tooltip waits 180ms after you leave; edge columns keep it inside the chart.
- [ ] The target is a dotted salmon line drawn left to right, ending in a dot that grows on hover; its label never sits on a mark.
- [ ] The live month is a lighter version of its series. Gridlines show through bars as thin paper lines.
- [ ] Bars draw in with a stagger. Every chart in 4.2 exists and matches its component.

**Window sizes and the phone**
- [ ] Narrow the window from 2560 to 561: the sidebar folds to its rail under 960, nothing runs off sideways, no text gets bigger.
- [ ] At 2560 the page's content sits centred and keeps its width.
- [ ] Under 560 (or on a phone) North Mobile takes over at the same address, and widening returns to the desktop page.
- [ ] On the phone, everything desktop can do is one tap in: watch a number, open a file shared in a chat, change a routine's time.

**Motion**
- [ ] Timings match section 3. The quickest check: press D on the prototype, press T, click the element, compare.
- [ ] No animation stops and starts. Rates are constant.

**Meetings calendar (section 9)**
- [ ] Hide weekends is on when the page opens.
- [ ] Switch Week → Month: meetings slide down from behind their line, never over a divider.
- [ ] Turn a meeting type off: its meetings slide back up and away; they don't vanish.
- [ ] Open a meeting: its name grows out of the block into the title with the box, with no pop at the end.

---

*Written against the prototype on Dec 18, 2026. Links name a function or token, never a line number; `tools/review/doccheck.js`
keeps every value here in step with the code.*
