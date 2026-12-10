North is an AI chief of staff for a company of about 130 people. It reads like a sharp colleague's notes on warm paper: navy words, one quiet grey, colour only where it means something, and hierarchy made from space rather than size. This book is the system as the prototype builds it today. Where the app drifts from it is the next section.

This is a foundation, not a cage. The tokens, the type scale and the spacing are what everything is built from; how a page uses colour and layout above that stays open. When a page bends a default because it reads better, keep it and note it where it lives, rather than forcing it back into line.

## How North talks

- **Say the verb; North does the rest.** Lead every action and every answer with what happens: "Draft email to Ray", "Book the call", "Tell the team what changed". Never "Click here", "Get started" or "Learn more".
- **Sentence case everywhere**, titles and buttons included. No exclamation marks, no emoji, no "we believe".
- **North's read leads a page.** One or two sentences under the title, in `north-read`, after the North mark: the finding first, then the move. "Oakline is the biggest deal on the board at $41K, and it's stuck in Proposal until procurement has our vendor packet."
- **A number says what it counts.** "Late-stage deals · 8", "2 of 4 on pace". A section's title and its count share one style.
- **Say nothing twice.** If the title says it, the row doesn't; if the chart shows it, the read doesn't repeat it.
- **Short on buttons.** Two to four words, naming who it's for when that matters: "Draft email to Ray", not "Draft the vendor packet note to Ray Molina".

## Colour

- Set text in `navy` on `paper`. Secondary text is `ink` (grey-7); quiet text is `mute` (grey-6), only for what you glance at (dates, context). Those are the only three text colours; `grey-5` and lighter are never text.
- Greys come from one nine-step ramp (`grey-0` to `grey-8`). Every surface, line and edge is a step on it; nothing in between.
- Every surface is `paper`. A card is a `paper` surface inside a `well` frame (1px). Nothing is pure white.
- Colour carries meaning, never decoration. These are the defaults:
  - `coral` (salmon) is pace and target, its dot, its line and its label all salmon. In a chart it is the one thing that pops, so it is never a category.
  - `alert` is behind, late or at risk.
  - `teal` (an aqua green) is positive: ahead, hit, up. It is never a blue, and it is not a chart category.
  - `purple` is agents, and a second line beside navy in a chart. A page can also give it a meaning of its own (Company Health uses it for 70–84%), as long as it means one thing on that page.
  - Grey is never a category: grey means not filled yet.
  - `up` and `down` appear only inside tooltips, for month over month.
- `navy` fills the one primary button in view; every navy button hovers to `navy-hover`. Selection is `sel` (filled, never outlined). Hover is `hover`.

## Type

- One family: Instrument Sans (Google Fonts), weights 400, 500 and 600 only.
- Inside a block, two sizes: `row-title` (14, 500, navy) and `row-context` (13, 400, mute). A component never mixes more than two sizes, two weights and two colours.
- The scale is **11 · 12 · 13 · 14 · 15 · 16 · 20 · 24 · 28 · 32 · 36 · 40 · 44**. Every size in the app is one of these. Display moments (48 and up: a hero number, the agents world) are allowed when they are named, not drifted into.
- Titles: `greeting` (Home only), `page-title`, `detail-title`, `card-title`, `section`.
- Text: `north-read`, `answer` (North in the chat), `row-title`, `row-context`, `dense` (tables and small labels), `button`.
- Numbers: `metric` in key metric tiles, `stat` in a page's row of numbers, `tip-title` in tooltips.
- Labels: `axis` on charts, `group-label` for the sidebar's quiet groups. Nothing below 11px.
- If something needs more emphasis, give it more room before more size or weight.

## Space and layout

- Content padding steps with the window: `page-wide` 50, `page-mid` 43, `page-narrow` 40, `page-tight` 33.
- Left-aligned blocks share one left edge (the greeting's, x265 at 1440).
- Group with space: `space-8` (44) between a page's sections, `space-7` between blocks, `space-6` between rows of a stack. Pair related sections side by side (what North sees beside next steps; their side beside ours) rather than one long column.
- Dividers run full width, edge to edge, at 0.5px `line`. Never stop a divider where the text starts.
- Lists show five, then "See all N".

## Surfaces

- No drop shadows on components and no white surfaces or outlines. The one exception is the chart tooltip (`shadow-tip`).
- A surface is one step off what it sits on: `paper` in `well`, `tray` with `shadow-sink`.
- Hairlines are 0.5px (`line`, `edge`). Radii: `radius-row` (6) for rows, buttons and menu items; `radius-card` (8) for cards, tooltips and menus; `radius-check` (4) for the checkbox.

## Actions

- **One rule:** an action's CTA sits on the left; every sub action (Not now, Share, an agent to bring in) and the icons sit on the right, on one centre line.
- Primary: `navy` fill, paper text, 32 tall in rows and lists, 38 as a card's or answer's one CTA, `radius-row`. At most one in view.
- Outlined: transparent with `shadow-ring`. "Not now" is outlined, never grey-filled.
- Text moves: `navy` words, no box, for actions inside rows ("Move Sam back", "Draft email", "Call").
- Handing work to an agent ("Let Riley") is outlined in `purple`, the agents' colour.
- Arrows, not chevrons, for anything that goes somewhere; chevrons only for dropdowns and things that open in place.
- Every action button in a list or panel ends on the same right edge.

## Motion

- **Hover grows from the cursor:** an 18px sliver at the cursor's x grows to the full row in 500ms `cubic-bezier(.32,.72,0,1)`, `hover` fill, `radius-row`. It fades out on leave and never shrinks back.
- **Selection grows from the click**, never slides over from the last item.
- **Menus grow out of their button** (620ms `cubic-bezier(.16,1,.3,1)`).
- **Things open in place** (400ms height, `cubic-bezier(.22,1,.36,1)`); Esc or a click outside closes them.
- Nothing pops on: every new view, title or label animates in. Related motions happen at the same moment. No blur entrances.

## Charts

The charts in this system are the product's own components (`source/src/open-charts.jsx`, `visuals.jsx`, `chat.jsx`, `health.jsx`), built into this system's bundle with stand-in data. A chart is never drawn twice: change the component and the app and this system change together. Each chart card lists what in it is still off these rules.

- Every chart is live: hovering shows detail. The hovered part stays, the rest step back to 45%, and the tooltip rises from the part.
- Every filled mark carries grain (the app's `#grain` filter). Empty ticks are paper with a 0.5 `line` edge. Bars have 3px top corners and a paper line through them at each gridline.
- Categories default to one navy family, deepest first: `chart-1` to `chart-5`, never cycled. A page that already speaks in purple (a team's renewals, its channels) can use purple steps the same way. Everything else is always last and takes the next step (two named parts and the rest: the first three). The steps run in order and every part is labelled, so shades of one hue are fine here. Grey is never a category. Past five, rank them in horizontal bars, one colour, labelled.
- Pace and target are `coral`: the line, the dot and the label.
- A chart with one measure draws it in `navy-fill`. The daily trend (a value per day) is the exception: solid `purple`, its flagged day `coral`.
- No gradients. Legend and key markers are squares.
- A chart with one way to look at it has no view toggle.

## Iconography

- Line icons drawn inline, 1.25 stroke, `navy` or `mute`, 18px in the chrome.
- The North mark (`assets/Logos/north-mark.svg`) signs North's own words; the half-mark (`ask-north-mark.svg`, the north spokes rising over the arch) is Ask North.
- Agents and people appear as faces (24 to 28px in rows), never as icons.


---

## Consuming this system (generated — do not edit)

Every path named below is under `project/` in this design system: read `project/api/tokens.md`, not `api/tokens.md`.

`components/bundle.js` defines `window.North` (53 components); `components/bundle.css` is its stylesheet; `tokens.css` is every token as a CSS variable plus `@font-face` for the fonts. `components/bundle.css` reads its variables from `tokens.css`. Build any UI by mounting these components; never hand-build a control or draw an icon the system provides.

- **Standalone page:** inline `tokens.css` and `components/bundle.css` in a `<style>`, then `components/bundle.js` as a classic script (a file containing `</style`, `</script` or `<!--` breaks an inline element: write the sequence `<\/style`, `<\/script` or `\x3C!--` in your copy, or load that file by URL).
- **Design canvas:** bring `tokens.css`, `components/bundle.css` and `components/bundle.js` onto the canvas in full, as the canvas type’s design-system components reference says (a server-side copy first where it offers one); in each artboard that uses this system, right after the `support.js` line, load `tokens.css` first, then the stylesheet, then the script; mount with `<x-import component-from-global-scope="North.<Comp>" …>`.
- **Slides deck, or any surface that cannot run the bundle:** tokens only — the values are on `api/tokens.md`; the deck takes `tokens.json` by file path for its colour pickers.

**Read, per thing:** a component’s props, parts and examples: `api/components/<Comp>.md`; token values: `api/tokens.md`; stored assets and their paths: `api/assets/<Group>.md`. After this README, fetch the cards and fonts you need in ONE message as parallel calls — none depends on another.

**Two rules.** Before you use a thing — a component, a token group, an icon, an asset — read its card from the index below; a value you did not read from a card is a guess. `tokens.json`, `manifest.json` and `design-system.json` are sources for tools: hand them over. `components/<Comp>/README.md` and `assets/<Group>/README.md` are the long-form second read a card links to; `SKILL.md` and `artifact-type/` beside them are authoring guidance, not needed to consume the system.

## Index (generated — do not edit)

**Tokens**

- `api/tokens.md` — Every token: surface, text, border, chart, palette, type, spacing, radius, shadow. (11.3k)

**Icons and assets**

- `api/assets/Logos.md` — 2 files, by asset id. (1.4k)
- `api/assets/Other.md` — 1 file, by asset id. (0.7k)

**Components** (`api/components/<Comp>.md`, 53)

- **Charts**: `Column` — One value per period: months against a target, or weeks at any count · `StackedColumn` — Parts of each period, stacked bottom up, each part its own colour; or gains and losses, with losses dashed above · `Line` — A value moving through time: monthly on a zoomed axis, this month against its pace, or two lines against pace with their numbers beside · `HorizontalBars` — Ranked rows, each with a 14-tick meter and its value; or segments as bars against one mark · `DailyTicks` — A value per day as thin ticks, with the day something changed flagged; the flag follows the pointer to read any day · `TickBar` — Progress to a goal in ticks: what's done and what each part adds, with the rows under it · `Ring` — Parts of a whole as a ring of wedges with a key; rates against goals; a score · `Ruler` — A rate on its scale: ticks filled to you, the gap to the target, the target marked · `Range` — Now against the target on a scale, with the gap between them · `Area` — A running total through the period against its pace, with checkpoints and a projection · `ChatAnswer` — North's answer in the chat: a sentence or two, the chart it's about, and its row · `Tooltip` — What a chart says about the point under the pointer
- **Actions**: `ActionRow` — The row under an answer: its one move on the left, everything else on the right · `Button` — A move you make: navy for the one that matters, outlined for the rest · `TextMove` — Navy words that act, for actions inside a row where a button would shout
- **Cards**: `AgentCard` — An agent's face, name and what it does · `Calendar` — The month on the left, the day on the right; meetings as filled blocks, no left accent bar · `DeckCard` — The deck everyone works from, with when it last changed · `DeckCover` — A deck at a glance before you open it · `FileTiles` — A file is a thumbnail and its name; its action, when it has one, is part of the same card · `GoalTiles` — Each goal a tile: what it is, where it stands, a bar with the pace dot, the call in the foot · `InProgress` — What is happening that does not need you: who is on it, one line of where it is, a tick meter · `MonthSoFar` — The number you are measured by, big, over the month so far against the salmon pace line and target · `NeedsYou` — Leadership's list of what needs them: each row opens in place inside the card (never a drawer), the main call on the left and everything else on the right · `RoutineOffer` — When you have asked for the same thing a few times, North offers to make it a routine, in the conversation where it noticed · `TheirSide` — The people on the other side, with the move for each (Call, Draft email) and the draft opening in place · `WorkInProgress` — The Work page's running list: a thumbnail, what it is, who asked and where it is · `YourWork` — Sam's Home: what only he can do, then what Riley, Orin or North can take, each with its one move
- **Chat**: `AnswerActions` — The one call on the left (Add to sync), the sub actions as icons on the right, on one centre line · `AnswerWithTake` — When an agent has something to add, its line sits under the answer: one underlined line, the whole line the tap · `AskBar` — The one chat bar: attach, @ to bring in a person or agent, voice · `ChatHome` — The greeting, the one bar, and a few starting points; conversations on the left, found by the person's name · `Composer` — The same bar as everywhere else: same roundness, attach, voice, send · `ConversationList` — Files, direct messages and North's threads, each a row; the open one filled, never outlined · `GoogleChat` — Pick who to bring in, or a space; North carries the topic over · `MeetingCard` — Ask North to book something and the meeting comes back drafted: when, who, what it is about · `MessageCard` — Tell someone something through North: the message, written as you, going to the conversation you already have with them · `PeopleThread` — A conversation with teammates in the same chat: names, faces, and North when it is asked in · `TaskCard` — Ask North to have someone do something: the ask, who, and when it is due, ready to send · `Thread` — A sentence or two, the chart it is about, and its row of moves; the main one on the left, the rest as icons on the right · `Toast` — One small line in frosted glass when something lands; it leaves on its own · `UserMessage` — Your words in a quiet bubble on the right · `Working` — One line saying what North is doing, step by step, in place of the answer until it lands
- **Surfaces**: `Card` — The one container: a paper surface inside a well frame · `Sidebar` — Where you are and where you can go
- **Lists**: `Checkbox` — A task or step you tick done, and can untick · `Conversations` — The threads tied to what you are looking at, newest first · `DealSteps` — A deal's steps you tick done and can untick · `ListRow` — One thing in a list: a face, a title, its context, and what's on the right · `WorkRows` — Suggested work as rows: thumbnail, title, kind, what it is about, when, and who has it
- **Data**: `MetricTile` — A key metric at a glance: what it's called, where it is, how it's trending, whether it's on pace
- **Voice**: `NorthRead` — North's one-or-two-sentence read of a page, right under its title · `SectionHeading` — A section's name and what it counts, in one style: "Late-stage deals · 8"
