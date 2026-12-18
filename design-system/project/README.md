North is Fello's AI chief of staff. It reads like a sharp colleague's notes on warm paper: graphite words, navy only for what you can act on, color only where it means something, and hierarchy made from space rather than size.

## A foundation, not a cage

What's fixed is what everything is built from: the tokens (color, type, spacing, radius), the motion timings and the components. How a page uses them is open.

- **Try things.** Something new can go in as Exploring: built in the product, outside the rules, with one line on what it's trying. If it holds up, it becomes part of the system.
- **Keep what reads better.** When a page breaks a default because it's better for it, keep the break and write down why, where it lives (drift.md, under Kept on purpose).
- **Change the rule.** When the work proves a rule wrong, the rule changes, not the work.

## How North talks

- **Say the verb; North does the rest.** Lead every action and answer with what happens: "Draft email to Ray", "Book the call", "Tell the team what changed". Never "Click here", "Get started" or "Learn more".
- **Sentence case everywhere**, titles and buttons included. No exclamation marks, no emoji, no "we believe".
- **North's read leads a page.** One or two sentences under the title: the finding first, then the move.
- **A number says what it counts.** "Late-stage deals · 8". A section's title and its count share one style.
- **Say nothing twice.** If the title says it, the row doesn't; if the chart shows it, the read doesn't repeat it.
- **A label is one style, and only what's needed.** Never a bold word with a lighter qualifier beside it.

## What holds everywhere

- One surface, edge to edge: no drop shadows, no white surfaces or outlines, never a box inside a box.
- Inside a block, two sizes and two weights; in a small space, one difference at a time. More emphasis comes from room, not size.
- Words by role: `--words` (graphite) is what you read, `--detail` (slate) the context beside it, `--label` (mute) a label you glance at, `--move` (navy) only what you can act on and what's on. A section's title (`--text-section`, 18/600) outranks its rows by size and weight.
- Space in three steps you can see: a name sits on what it names (`--step-on`, 6), a new group is clearly further (`--step-group`, 48; 40 on the phone), a new section further again (`--step-section`, 104; 80 on the phone). Never one even step down a page.
- A component is built from these: its colours, type and gaps are tokens, never raw numbers.
- Color means one thing: salmon is pace and target, berry is behind, aqua is ahead, purple is agents. Grey is never a category.
- The main call sits on the left; everything else sits on the right, on one line. Dividers run full width.
- Hover grows from the pointer, selection grows where you clicked, things open where they sit. Nothing pops on, and nothing moves by itself.
- Every chart answers the pointer.

## Where the rest lives

- **Color, Type, Spacing and radius, Motion:** every token, and the one job it does.
- **Rules:** the calls every screen keeps, shown as this and not this.
- **Components:** each one live, with its states, its move, the rules it keeps and how to use it.
- **Make a component:** how something new gets in.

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
