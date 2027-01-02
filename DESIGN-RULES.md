# North: design rules

These are the project layer read by the `craft-check` and `flow-audit` skills.

**Uses:** the house style (craft-check's `house-style.md`). Below are North's settings, then its additions and overrides. Anything here wins over the house style's defaults. When Seth makes a call, it goes here.

## Check as
- **Who:** Beyonce only. Sam's seat is out of scope.
- **Viewports:** a small laptop (1024) and a big monitor (2560) by day, every width from 1024 to 2560 overnight; 800 for the narrow desktop; an iPhone 15 (393 wide) for the phone. Check the phone whenever a change touches it.
- **Resizing never moves you.** A desktop window narrowed to anything wider than a phone (561px and up) stays desktop, on the page you were on: under 960 it's the desktop with its sidebar folded to the rail (the rail's button slides the whole sidebar out over the page, as Linear does; Seth, Dec 19), its pages laid out by their own width (Seth, Dec 18: the old phone layout there, a bottom bar and a menu, was "old ui"). The phone app takes over only at phone width (560 and under) or on a phone, and keeps the page's address so widening returns to it (Seth, Dec 16: "when i go 960 width on desktop it jumps me to the chat page… this needs to fixed asap").

## Build and verify
- **Build:** `cd source && node build.mjs && cp dist/north-home.html ../index.html`
- **URL:** `file://<repo>/index.html#your-day` (or `#dashboard`). Wait about 3s for first paint.
- **Measure frame:** `.main`
- **Publish:** over the same artifact without asking, then commit and push to `main`.

## Anchors
- The page frame (`.main`) and the top bar's bottom edge.
- Content padding: 64 at 961 and up, where the page's content keeps 1247 at most and sits centred; 32 under 960.
- The greeting's left edge (x265). Left-aligned blocks line up on it.
- The gap below a pane matches the gap above it.
- A page moves up and down, never sideways (overnight, Dec 26): a band that runs to the panel's edge stops there (`--cx`, `--pg-r`, `--gut`), never `-100vw`, which made every
  page a screen wider than itself. Only a wide table scrolls sideways, in its own box. lint 99.

## Hierarchy: the foundation (Seth, Dec 16-17: "ramp in linear use negative space in such a good way and hierarchy"; "i want this built into the rules and spacing and creating components")
North's craft is space and a clear order of importance, not size or weight. Every screen and every component takes its words, its
type and its space from these tokens (shell.html `:root`; the design system's tokens.json), never a raw colour, size or gap.
A page walks onto it under `html.hz` (Settings, Your Day, every team page, Work and Agents so far; a file, task, breakdown or routine that opens over a page wears it on its own root, `.hz`, so the page under it keeps its look; `?h=0` shows a page without it, `?h=1` turns it
on everywhere). A page not yet walked is drift: it's listed in `design-system/project/drift.md` until it is.

**Words by role.** What a word is decides its colour, never what's near it.
- `--words` (graphite #232528): what you read. A row's name, a title, a figure, a sentence.
- `--detail` (slate #5f6b76): the context beside or under it. One line, never a second detail under the first.
- `--label` (mute #7f7f7f): a label you glance at. A group's name, a date, an axis.
- `--move` (navy #093555): only what you can act on (a text move, a button, a link) and what's on (the chosen tab, a toggle
  that's on, the selected row's name). Navy you can't act on reads as a link that doesn't work.
- Data keeps its colours (navy-fill, the chart steps, sea, berry, salmon); those are marks, not words.

**Type by role.** One real step between a section and what's in it: the section's title outranks its rows by size AND weight.
- `--type-page` 28/34 500 · `--type-section` 18/26 600 (phone 21/28) · `--type-group` 13/18 500 in `--label` ·
  `--type-row` 14/20 500 (phone 16/22) · `--type-detail` 14/21 400 (phone 14/20) · `--type-figure` 28/34 500.
- Inside one block, two of these at most (lint 25). A label is one style (never a bold word with a lighter qualifier).

**Space in three steps you can see** (Seth, Dec 16: "the spacing between sections is all even and the spacing of subtitles").
- `--step-on` 6: a name sits ON what it names (a group's name on its rows, a title on its lead).
- Rows sit apart by their own padding (14 top and bottom on desktop, 56 tall; 10 and 56 on the phone).
- `--step-group` 48 (phone 40): a new group within a section.
- `--step-section` 104 (phone 80): a new section.
- Never one even step down a page: a label as far from its rows as from the group above belongs to neither (lint 26).

**Space instead of lines.** On a wide page a section's title sits in its own column (Stripe, Linear, Ramp), its rows beside it;
under 1180 the title sits over its rows. Hairlines only between the rows of one list, and they run full width. The title column
is for a section of rows (Settings); a section of tiles, a chart or a deck keeps its title over it (Sales, Work), so the grid
under it keeps its width.

**Calls the walk made (Your Day, the team pages, Work; Dec 17).**
- A row you can open is still words: its name is graphite and the hover says it opens. Navy is for the move on it (Move Sam
  back, See the quote) or a link in a line. A page of navy row names leaves nothing to tell the moves apart.
- A grid where every cell can be picked (a month's days) is words; the chosen cell (today's chip) is what's on.
- What's on also means the step being worked on (a job's Now) and the chosen tab.
- A figure is a word: a tile's number, a goal's number, a count in a heading. Data keeps its colours in the chart and in its
  status (berry behind, sea ahead, purple watch); the number you read is graphite.
- A figure beside its ticks takes their colour, so the number and its bar read as one thing (Seth, Dec 17: "make the numbers
  purple that are next to the progress to show the relationship"; Work's teal % already did). The purple ramp reads as `purple-t`;
  navy-fill, coral and teal ticks give their own colour (lib.js `figFor`).
- A breakdown's eyebrow is only its way back: the arrow and the name of where it goes, navy, one move, centred on its line
  ("← Marketing"; Seth, Dec 17). A status in a row of figures (No spend entered) sits on the figures' baseline.
- A page's lead (North's read under a team's name, or a breakdown's) sits ON the name (`--step-on`) in `--type-detail`, regular
  weight (Seth, Dec 17: "too far away and too big").
- A number page's name sits on its figure (`--step-on`), not halfway between the bar above and the figure.
- A name that opens its description (the dotted underline: an opened tile's title, a tile's label) is still a name: words. The
  dotted underline is its move; it never turns the name navy (Dec 17, the phone's opened tile; lint 27d).
- A heatmap square's name and figure are words and its label detail; a dark square keeps its paper ink. Its bar, its pace mark and
  its arrow keep the square's own ink: they're data and the move, not words (Company Health, Dec 17).
- A section's title to its first group's name is half a group step (24; 20 on the phone), so the group's name sits on its rows.
- A row's detail is one style (`--type-detail` or 13/400 in a dense list) whatever it holds: the type, the lane, the place.
- A picker of teams (Agents' strip) is words, and the chosen one is what's on (navy); a picture you open (a lead's portrait in the
  org chart) is a tile, its name under it words.
- A page's head to its first block is a group step, whether that block is numbers or a titled section (Marketing and RevOps
  open on their goals). A face drawn as initials is a picture: its letters keep the face's own colour.

**Making a component.** Before drawing anything, name its parts by role: which words are `--words`, which `--detail`, which are
a `--move`; which type role each takes; where its steps fall. Build it from the tokens (`color: var(--words)`, `font:
var(--type-row)`, `gap: var(--step-group)`), then put the same names in its comment. A number that isn't a token is a finding
unless the comment says why (a chart's geometry, a face's size). A component that needs a fourth step or a new role is a
design call for Seth, not a new number.

## Type (pages not yet walked onto the hierarchy)
- **Inside a block:** 14 and 13px, weights 400 and 500. A row's name and a figure may be 600; a section's heading is 15px
  (Seth, Dec 15: the pages use them, the rule follows the pages).
- **Page title:** the one larger size, set in medium.
- **Lists:** compact rows on hairlines, with faces 24–28px.

## Color roles (data and status; words take the hierarchy's roles)
- **Navy:** the primary action.
- **Salmon:** a target, or something live. Never to mark one row out from its neighbours: a list of one kind of thing is one colour (Seth, Dec 25: RevOps' "Channels with no spend entered" goes purple). A salmon dot on a bar or a row (a pace dot) draws no outline; a point on a line or area chart keeps its thin paper ring, which lifts it off the line it sits on (Seth, Dec 17: no ring on the goal and lane dots, "keep it on" the charts).
- **Berry (`--alert` #9b1b5a):** behind, late, at risk; the only red, and month-over-month down.
- **Sea (`--teal` #098486):** ahead or hit; good news only, and month-over-month up.

## Additions to the house style
- No drop shadows, and no white surfaces or outlines added to components.
- **Never a stroke for focused, active or selected (hard rule, Seth, Dec 16: "when active the chat box has a stroke. this should never
  ever happen").** Putting the cursor in a box, picking a row, opening a pin: no line appears, darkens or changes colour. Focus
  is the caret (a field's tint deepens a step), keyboard focus a navy wash, selection a fill, a weight or a size. A box's resting
  hairline stays exactly as it is. `tools/review/focus.js` checks every field you can type into, on the design system and the
  product, desktop and phone.
- Text actions in navy (like "Move Sam back") are often preferred to buttons. Buttons are fine where they fit.
- The tuning panel is hidden on load and in shared links. It opens with **D**.
- Check motion frames at 0, 100 and 300ms, and when settled.

## What a screen shows (desktop and phone)
The rules behind every "too much, too little" call. Each device gets its own build; the information decides what stays. "North,
taken apart" shows this page under Foundations.
- **Built for the device, never scaled.** The phone gets its own version of a part where it needs one (big title, plain lists on
  hairlines, 16px body); desktop uses its room (a page that takes over, never a phone page in a small modal). A part the phone
  only rearranges is the same component, not a new one.
- **Trim, never drop what matters.** The phone shows the one line that matters per item and opens to the rest. What you act on,
  what's at stake and who it's waiting on stay on screen, on both.
- **Parity is what you can do, not how much you see.** Anything desktop can do (read a transcript, open a task, tell an agent
  what to change), the phone can, one tap in.
- **Say it once.** Nothing twice in a section, a status every row shares goes in the heading with a count, and no screen repeats
  another's thing.
- **A label is one style, and only what's needed (hard rule, Seth, Dec 11).** Never a bold word with a lighter qualifier beside
  it ("**Rest** · Sales"): two styles side by side in one label. Don't name a state when there is only one, and don't say where
  something is used beside it (a deck card isn't only for Sales). If a qualifier matters, it's its own line with a reason.
- **One style per section.** Inside a block: 14 and 13px, weights 400 and 500 (600 for a row's name or a figure), one heading style (15px) (a date beside a heading is the
  same size). If a section needs a third size or color to explain itself, the content is wrong, not the type.
- **In a small space, one difference at a time.** In a card, a row or a tile, the title, its date and its secondary line share
  a size and differ by one thing, weight or color. Never a stack of sizes, colors and weights in one box (three sizes, two
  colors and three weights reads as busy); a date beside a title is the title's size.
- **Secondary text shows intention, or it goes.** A smaller line earns its place when it says why this matters, what's at stake
  or what happens next ("About +$440K by Dec 31 if he moves back"). One that repeats a name, a count or a status already on
  screen is cut or folded into the line above.
- **Cards are overviews, with one move.** A card says enough to act; tapping it opens the whole thing.
- **Grow a part before adding one.** New information goes into the part that already carries that kind of thing (a row, a
  card's foot, the page it opens). A new component only when nothing in the system can hold it.

## Phone
- **Back.** Anything you go into from a page (a question asked from the Dashboard, "jobs moving", a toast's Open) shows Back in the top-left circle, where the menu sits (x22, y15). It returns to the page you came from, and so does the phone's own back gesture. Top-level places reached from the menu show the menu.
- **One way out.** Every full-screen view (a tile's detail, a full chart, a decision, a file) closes with Back, top left. Its tools sit top right, centred on the same line.
- **A card's one move is its foot band, everywhere.** The whole grey foot is the button: navy words left, a glyph right (an arrow goes somewhere, a tick does it now): "See the quote →", "Tell Orin what to change →", "Make the deck →", "Mark it done ✓". Never a filled button sitting in a card's foot (lint checks). Anything with two answers (do it, or Not now) is a decision: its card's band opens its page ("Make the call →"), where both sit.
- **One Not now.** Beside its move it is always North's outline button, navy words and a thin navy ring, no fill (the call page's, the need's, the task's; Seth: "blue or outline"), never grey text and never a tan or grey fill. A routine North offers has desktop's moves instead: × (not this) in its corner, Approve, and Edit as North's outline button, no fill (Seth, Dec 18: "just blue outline button no fill and dont say it"), which edits it on the card (Seth, Dec 15).
- **A call is one action or Not now.** Opened, a call shows two buttons above the ask bar: the one action (navy) and Not now. Nothing else (no second option, no Not now up top). Not now is a snooze, never a dismissal: it says when the call comes back (two hours) and what brings it back sooner ("or sooner if Outbound drops under 20% of pace"), with Undo.
- **Room to scroll.** The last thing on a page scrolls well clear of the floating North button.
- **Only what's drawn takes a tap.** A floating control takes taps on its drawn shape alone: the North button is a 64px circle, and the bar it opens into takes nothing until it's open, so the tiles beside the circle stay tappable (overnight Dec 19: its 353px box swallowed the foot of the Dashboard's tiles). lint 44 fails a box that draws nothing over a control.
- **Secondary text earns its place.** Before adding a smaller line under or beside something, combine it into the line above or cut it. A small line that repeats a name, a count or a status already on screen ("Today · Lisa" under "Lisa needs your OK", "Step 5 of 6" under the step itself, "4 moving" over the list of four) makes the screen crowded and disjointed. Details are added with intention, never to fill.
- **A task that asks you to OK something shows it.** Its card's one move is the foot band ("See the visuals →"); the task page opens North's way with the thing at the top (Marco's three visuals, drawn as he makes them), the moment it was asked under it, and OK / Not now held at the foot.
- **Everything opens one way: North's open.** On the phone, tapping anything you can go into (a need, an agent's job, a file, a call, a meeting, its transcript, a task) grows its page out of exactly the row or card you tapped while that card lets go, then the content cascades in row by row (rising out of a blur), Back and the foot fading up last; Back folds it back into the same card. Never a plain slide (Seth: slide is lazy), never expanding in place on one row and growing from a thumbnail on the next. An agent's job opens to its page: what it's doing, its working mark, its steps, and the bar at the foot goes to the agent.
- **Everything that needs you opens one page, built the same way.** Wherever it shows (a Work row, Your Day, the chat), tapping something that needs you, anywhere on it, opens its need page: what you have to do as the title ("OK the 0:40 quote", due when); the thing itself in full at the spot, never "open the file and find it" (the quote in its words, the slide, the paragraph, the number), with a way into the whole file at that spot; why it matters; then the move (navy, wide) and Not now (a snooze that says when it's back and what brings it back sooner); the ask bar goes to whoever's asking. Calls and meeting tasks are built this way too. A card's move for a need opens the page ("See the quote"); it never approves from the card.
- **No grey text moves.** Grey reads as disabled. A move is a navy button or navy text; if it isn't worth navy, cut it (Open, Steps, Ask about it go: tapping the card already opens it, and the ask bar is always there).
- **What needs you comes first** in a list, above everything else in it.
- **The thing plays where you are.** On a need page the thing itself is there to use: a clip plays in place from the spot (playhead, the quote lighting word by word), never "open the file to see it". One tap in, nothing more to find.
- **A Work card's move is its foot.** The whole grey foot band is the button: what it does on the left in navy, an arrow on the right ("See the quote →", "Tell Orin what to change →"). Cards sit 24px apart.
- **In progress is said as it's happening.** "Writing the Monday sync doc", "Drafting the board deck", "Finishing Brightwater's customer story": an action, in -ing. Done work keeps its name.
- **Agents' work shows the working mark, not a face.** A job's picture is North's sphere of dots on the same warm well a file's picture sits in.
- **In progress shimmers.** Every title in progress has North's shimmer (LetterLight), one sweep in about four seconds; no progress bars on some cards and not others in Work. (The jobs sheet keeps its tick bars: there the % is the point.)
- **One move per card.** If tapping the card opens it, there's no "Open" beside its move.
- **One inset per card.** The picture and the words sit the same distance from the paper's edge, and the moves at its foot sit as far from the card's bottom as from its left (Seth, Dec 18). A chat card's buttons are the chat's, 32 tall and 13px (lints 38 and 39).
- **Previews are pictures.** Desktop art shrunk into a phone preview drops its small labels; nothing renders under 9px.
- **Say it once in a list.** A status every row shares ("Needs you") goes in the heading with a count, not under each row.
- **Each screen shows its own thing, once.** What's in progress lives in Work (and you can ask); Your Day is your day: calls, meetings, tasks. No "jobs moving" card repeated across screens.
- **No heading the content already says.** A section label over something that names itself ("Meetings · Today" over a week strip that shows the month and today) goes.
- **Your Day is a calendar.** Meetings show as desktop's Day view (blocks as long as they run, your task inside), Today or Tomorrow. A meeting opens its full recap on a page of its own. "Jobs moving" opens the jobs in a sheet; Work is one tap on from there.
- **Parity means capabilities, not content.** If desktop can do something (read a transcript, move through past meetings, open a task's detail, tell an agent what to change), the phone can too, checked with a script before it's called done. It does not mean carrying desktop's density over: the phone shows the one line that matters per item and opens to the rest. Never repeat what's already shown (no name beside a face).
- **The Dashboard is the bar.** Seth's favourite screen: one card, one open, nothing repeated. Every other screen is measured against it.
- **Use North's parts, never generic ones.** Sections and items are our cards (the tray, the paper on it, the foot band for the move: the task card's build), progress is North's tick bar, the ask bar sits at the foot of every page. Don't invent tiles, tracks or chips when North already has the part. One heading style per screen: a date beside a heading is the same size, not smaller. Sections sit 56px apart, on every page (Seth, Dec 16: "so tight between sections"; lint 22).
- **No ‹ › steppers.** Moving through a series (meetings, transcripts, weeks) is a swipe, plus a way to jump: the date is a glass menu listing the series; a week strip swipes and shows Today when you've left it.
- **A job is desktop's Work tile.** On the paper: what it is, from the card's own edge (no face column indenting it), whose it is as a face on the right, room for two lines on every card so a list of them is one height. In the grey foot: North's tick bar, its percentage in the far corner in teal (North's green for numbers), in Instrument Sans's own figures (no tabular-nums). The bar is desktop's (72×10, 1.5px ticks), drawn as SVG so it renders even at any density or zoom.
- **Dividers run full width.** On the phone a hairline between rows goes edge to edge of the screen (or of the card it's in), never stopping where the words start.
- **Texture.** Every card's tray has North's grain (`--noise` soft-light over `--well`), as desktop's cards do.
- **Sheets** have no grabber: a full-size × in the top-left circle closes them (a swipe down on the header still works).
- **A deck on the phone is a stream of slides.** As Google Slides, PowerPoint and Pitch show one: every slide full width on North's tray, numbered under its corner, scrolled top to bottom; slides not drafted yet sit back. Never desktop's presenter (one small slide in a grey stage with a strip of unreadable thumbnails). And you can present it, as Google Slides can: the play button in its head, or a tap on any slide, grows that slide onto a dark stage, as large as the screen allows (turn the phone and it fills it); swipe for the next, the count under it, × folds it back into its place in the stream. Pinch to zoom while presenting (up to 4×, drag to look around, double-tap to zoom or reset; the swipe to the next slide waits while you're zoomed). Comments go on a slide: tap the comment button, tap the spot, write; your face pins there, the slide's number says how many, a pin opens its comment under the slide, and it goes to whoever made the deck.
- **Cards are overviews.** A card says enough to act; tapping it opens the whole thing (what was said, the work being done on it, what's been added, the moves).
- **Built for the phone, never squeezed.** A phone screen is designed for the phone (big page title, plain lists on hairlines, 16px body, full-width lines), not a desktop component shrunk to fit. If a desktop part needs side columns, chips or hover, the phone gets its own version.
- **Sheets are a phone's sheets.** The page behind steps back the way it does for the menu (smaller, softly blurred, corners rounding) under the menu's light glass scrim. The sheet: grabber, × in the top-left circle, a centred title, items as tiles, swipe down to close.
- **Sideways scrolling wins.** The swipe that brings in the menu never starts on something that scrolls or swipes sideways (tabs, the board, wide tables, the week strip, meeting and task cards), or on a page you went into (it has Back).
- **Menus open from their trigger.** On the phone a menu never opens toward an edge that cuts it off.
- **Nothing you tap or type is thin.** On the phone every control (tabs, menu rows, links like Cancel and See more, the date menu) and the ask bar (what you type and its placeholder) is at least medium (500). Checked with a script that lists any control under 500.
- **Phone words.** Say Tap, not Click. Never tell a phone user to press Esc; give a Cancel they can tap.
- **A page you open breathes, in groups (Seth, Dec 16: "everything is so jammed", then "so evenly so you can't tell what goes
  with what").** What belongs together sits close: the tabs, the number under them (18px), the chart (14px), its key (12px).
  The next group sits clearly further: the list 28px under the key. Never one even step down the page, and never a hole: no
  gap between blocks over 48px (lint checks). Its Back and tools sit where the page under it keeps the menu, under the status
  bar (--sat), never higher.
- **What a number is goes in the title's tooltip.** The title has a dotted underline; a tap (a hover on desktop) opens the
  chat's tooltip (.tip, DescTip in visuals.jsx: one plain sentence in its 12px type, then Owner as one of its rows) under the title,
  over everything under it (lint opens it and checks every point of it is on top). Esc or a tap outside closes it.
- **A dropdown takes the surface it sits on:** cream on a cream card or page, white on the page's white (Seth, Dec 16: "can we
  make all the dropdowns when its on a cream bg cream?"). Cream surfaces set `--dd-fill`; every dropdown's button and menu read it
  (Drop's .fpick and .am-dd-m, the chat's menu, the goal card's). Never a white box on cream. Every desktop page is cream, so the
  page's frame (.main) sets it once, a filter bar docked in the top bar too (Seth, Dec 16: "the company health has old drop downs").
- **There is one tooltip: the chat's (.tip).** A chart's, a description's and the Agents scene's alike; no pointer, no other
  surface (Seth, Dec 16: "these tool tips are different than the chat tooltips why aren't they the same?"). lint flags any
  role="tooltip" that isn't a .tip. On a small chart it's the same tip, stacked: when, then the number, then one line at most
  (Seth, Dec 24: "it should be stacked"), centred on its column and inside the chart. lint 72.
- **"Ask North" is the only way we say it** (Seth, Dec 24: "should just be Ask North everywhere"): on a tooltip, a mark, a button.
  Never "Click to ask North", "Tap to ask North" or "Ask ›". lint 81.
- **A description is one plain sentence, under 90 characters:** what the number is. No caveats ("Sample figures"), nothing the
  title already says (the goal's amount), nothing the chat should say instead (where it lands goes in `about`, for the chat).
  A team's read is the one thing that matters, under 120 characters (Seth, Dec 16: "too long of description"). lint checks both.
- **The number sits under the tabs, over the chart it's drawn from.** A goal's number keeps its gap under it ("$1.09M short of
  the $40.03M plan") and no verdict word: "Behind" is what the chart already shows. A metric's month to date is the chart's
  touch, not a line under it.
- **A list says what its figure is and ends in its total.** The heading is one row: what it lists on the left, the figure's
  name ("Pipeline") at the right in the quieter type; no line over the first row. A list that adds up to the number ends in a
  sum row, like a receipt's total, so you can see where the number comes from. A change is headed "What moved Sep to Oct" and
  ends in "Difference"; a split of the month is headed "October" and ends in "Total". Its lines carry no rules and sit at 36px;
  only the total has one, grey, spanning the figures, not the screen. Lines and total are one type, 15px at 500, the figures in
  their colour; the heading keeps its own (Seth, Dec 16: "this can be tighter ... we don't need a dark blue line ... just make
  everything the same weight and size").
  A part's list is headed by its month ("October"), not the total again.
- **A row is one line unless it has a second thing to say.** A one-line row is 52px, its name level with its figure (lint
  checks: no one-line row over 56px, no name riding high). A breakdown's row is the name and its figure; who has it or a
  status every row shares says nothing, so only an exception gets a second line (in red).
- **A breakdown has no eyebrow, and the page names itself once.** The title is the channel; the list is "October demos · 52",
  the chart "By channel", never the channel or the month again. Its stats are labelled pairs, two to a row. Its read is the
  one thing the stats don't say, in a line or two ("A third of October’s demos and more than half its revenue, around
  SaaStr."), never the stats again in a sentence.
- **A tile's foot is one line.** Say it as the phone's Dashboard does ("of $1.87M target", "target 96.93%"); the % beside it says
  how far along. A foot that wraps makes a row of tiles uneven.
- **Every key marker is a square,** a line's and a target's too, and **every key sits centred under its plot** (past the y
  axis), the Dashboard's, a team page's and a breakdown's alike (lint checks both).
- **A page you went into keeps its top clean when scrolled:** it scrolls as one layer under a paper band (the phone's top band,
  on paper) that's solid behind Back and the tools and fades before the title's resting place; nothing rides over Back (lint 21).
- **A monthly chart has its window** (Seth, Dec 16: "we should add the filter"): the product's own filter menu (the phone's date
  menu, desktop's Drop), top left of the chart it sets, on the Monthly view only: Last 3 months, Last 6 months (the default), Year
  to date, Last 12 months. A metric offers only the windows its history fills (Felix ARR starts in May 2026), and the months come
  from the ARR source (arr-data), never made up. A new window redraws the chart the way it first drew; the number and the list
  stay this month's. Where 12 months crowd a phone, every other month is labelled, the newest always.
- **Today never collides with a date.** On a chart's date row Today always shows, and any date within 8px of it gives way; check a
  month's chart as of its last days with `?today=30` (lint does).
- **No title in the phone's top bar, scrolled or not, the chat's too.** The bar holds the menu (or Back) and its moves; the page's
  own heading, or the question right under it, already said where you are (Seth, Dec 16: "we dont need this headline on scroll"). lint checks.
- **North's read starts on the page's edge, with no logo before it** (Seth, Dec 16: "remove the logo. it throws off
  everything"). A team page's, a breakdown's and a deal's read alike.
- **A breakdown's figures come before its chart,** desktop and phone: the read, the stats, then the chart they come from, then
  the list (Seth, Dec 16).
- **A chart stands on the page's edge, every chart.** Its y axis gutter is its widest label plus 8px (labW in open-charts measures
  it in the chart's own type), so that label sits on the same left edge as the words above and below it (Seth, Dec 16: "this
  isnt even aligned the graph to everything else"): TeamBars, the open tiles' charts (FitAxis), the ARR chart, Company
  Health's and ARR movement's. Its key is centred past that gutter (--ax). Never a fixed 44px gutter.
- **A page's header gets a rule once you scroll under it,** the open card's move (.cc-full.is-scrolled): a file or a breakdown
  scrolled past 8px shows a full-width hairline under its title, so text passing under it never looks cut by nothing.
- **No hover, so a picture of many things reads out before it opens.** On the heatmap a tap picks a square (the rest step back,
  it grows a touch, never a ring) and the card under it says what it is, its number and how far along; a second tap or the
  card's foot opens it; a finger drawn across reads each square. It starts on the worst miss.
- **A meeting's record is rows on hairlines, not boxes.** A decision is the sentence of what was decided, no minute ("who cares
  about that"); tapping it opens the transcript at that moment (never a dropdown). A task's box sits on the headings' edge
  (20px), ticks it, and its words open its page. Headings sit tight on their rows. Next time's agenda is who brings what,
  with no numbers; Make the deck is the section's one move, an outlined button so it reads as one.

## Every number carries its context (Seth, Dec 16: "thinking through what we are actually showing them and how to contextualize everything")
Before a page is done, ask of every number on it:
- **What is it?** Actual, so far this month, or a forecast. A forecast says so ("lands at"), and a month still running says "so far".
- **Compared to what?** The one comparison that makes it good or bad: its target, its pace, last month. A number alone is a fact,
  not information.
- **Over what period?** The month, the quarter, December 31. A target's words name its own period, never a generic one.
- **Does what's around it connect to it?** The chart draws the number itself (a forecast is drawn, not just stated); the list under
  it starts where the last period ended and ends on the number; a total is the number, or says what it adds up to.
- **Is it worth a picture?** A chart of zeros says nothing: show the things instead (which channels, who owns them).

## Say the verb, North brings the rest (every action, every screen, every conversation)
- Anything you ask North to do (a meeting, a task, a message, a share, a reminder) fills its own gaps from context: what's on
  screen or what the conversation is about ("this"), who's in the thread or owns the thing, deadlines tied to it, your calendar.
- It asks only what it truly can't guess: one question, inline, with suggestions to tap. Never a form.
- Anything that reaches other people (invites, messages, shares) shows a preview first: one card, the same everywhere, each
  guess tappable to change, each person with why they're there. Enter / "Book it" / "Send it" does it.
- Anything that only touches you (a task for yourself, a reminder) just happens, with Undo in the toast.
- Then the work is visible where it lands: pencilled in on the tray's grey, the agent's working mark, the step lit up in action
  tense, filling in when done. No toast-and-vanish for work that takes time.

## Saying it to what needs you (Seth, Dec 20: "what we have now should work everywhere and take care of these")
- The same words work on every list of what needs you, said or typed, desktop and phone: Your Day's Needs you, Work, Sam's board,
  the phone's calls and Work. "Next" (or "skip") opens the next one; "do it" (or "approve", "yes") does the open one's move;
  "not now" puts it off and says when it's back; "back" closes it. A page opened by voice opens the way a tap opens it, out of its
  own row or card; on the phone, once the keyboard is down, so it's never measured short.
- With nothing open, "do it" opens the first one instead: you see it before it's done.
- In a conversation with people, short words are for them: "yes" there is a reply, never a decision. Only the plan in front of you
  takes a yes there.
- "Take care of these" (or "handle my to-dos", "deal with what's waiting on me") plans what's on screen, else everything that needs
  you: what North can hand off (anything with a recommendation someone can act on) and what's still yours (anything you have to
  see: a file to OK, a conversation, a piece to look at). It reaches other people, so the plan shows first, as one card in the
  meeting card's family: who'd take each one (× keeps it yours), then Still yours, each a tap from where it opens. A row is the line
  and who takes it, said once: under the line, or not at all when the line already names them; no face beside it, so the line
  fills the width before it wraps (Seth, Dec 20: "the line width is so short ans do we need name and profile pic").
  Each row is numbered on the title's edge, its words set in from the number, so the list reads as the title's steps and not as
  more titles; the number is the name's grey (Seth, Dec 20: "I think we need numbers or something? Title and subtaks are the same").
- The meeting card's family (the meeting, the send, the plan) writes its words in graphite; navy is only its moves: the ×'s, the
  arrow, Add someone, the foot (Seth, Dec 20: "should we use black"). Its one move
  hands them off one after another, so each is seen leaving its list, then says where they went (In progress, in Work).
- "Do them all" and "approve all" still just do them: they already say all.
- Opening something you can see needs no word from North: on the phone a voice-opened page shows no toast; what it did (made,
  snoozed, handed off) does.

## Asking: K points, ⌘K just asks (Seth, Dec 15)
- K (and ⌥-click) means "about this": the thing under the pointer comes with the question. ⌘K, the Ask row and typing anywhere
  mean "I have a question": plain, nothing taken from under the pointer. On pages that are cards edge to edge there's rarely
  empty space to point at, so ⌘K is the reliable plain question ("i might just have a question but it automatically makes the
  subject wherever i am").
- With K, your words decide: a question that's about the thing ("this", "it", a word from its name, a short "why?", nothing typed)
  is answered about it; one about something else lets it go as you type (the chip folds away; it comes back if your words point
  at it again) and North answers what you asked.
- The bubble follows the pointer only until you type; the first letter pins it, and what it's about, so its × can be reached.
  Backspace in an empty field drops the subject, the way a recipient is taken off; a dropped subject stays dropped.

## Desktop is not the phone, the other way round too
- Porting a phone idea to desktop means the same capability in desktop's own surfaces (its file viewer, its panels, its
  calendar), using the room. Never a phone page shrunk into a small modal over a blurred desktop ("it seems like you just made
  mobile on desktop"). What needs you on desktop opens the thing itself, full size, with the ask over it at the spot.
- Anything already made (decks, reports, docs, charts) opens as a page that takes over the main panel the way the chat does: it
  grows out of what you clicked, and closing it fades it off and the page under comes back (the one transition, below). It used
  to fold back into its row, its words squeezed over the row's.

## One transition (Seth, Dec 15)
"Put every open and close through a single function that knows all the regions of the page, so nothing can be left out", then
"bring the one transition and the jump check into the North prototype, starting with how chats and files open on desktop".
- Every open and close of a page, a chat (Chat in the sidebar, ⌘K or Back), a conversation in the chat, and a file opened as a
  page goes through `turn()` in source/src/turn.js, the one place that knows the screen's regions: the panel (the page, the chat
  filling it, a file page over it) and the talk (the chat's title, conversation and composer). What's about to change fades out
  (turn.leave, 180ms), the change is made while nothing can see it, and what's next fades in (turn.arrive, 240ms) once it's laid
  out. Nothing appears, vanishes or changes while seen, and nothing crossfades: what's under another layer goes at once.
- The sidebar and the chat's list of conversations never turn: the row you picked lights at once, the way a sidebar does.
- A layer that arrives over another grows or slides out of what you clicked (a file page from its row, a file beside the talk
  from the talk's edge), and starts only once what's in it has been drawn, so a heavy file never lands all at once.
- A file beside the talk takes its room from the right, and the talk's column stays centred in what's left on the same frame.
  Where there isn't room for both (a pane under 740px: a small laptop), the file takes the whole pane. A file that fills the
  pane covers the talk and never squeezes it into a sliver. Opened full, Esc closes it.
- Heavy work that can wait (a new chat's texture) waits until the turn is done.
- Checked by `tools/review/north-turns.js`: a region that pops, stalls while it fades (the page's own scripts filling a slow
  frame), snaps, or moves again after coming to rest is a finding.

## Buttons
- A move is navy (filled) or outlined (navy text, a thin navy edge). No tan or grey filled buttons: Not now is outlined.
- Buttons down one list are one width, the widest one's, on the same right edge, their words centred (Seth, Dec 20: "can we
  have the buttons be the same width. and just set the rule"). The list measures its own (`eqw.js` useEqualWidth), so a longer
  word widens them all; lint 45 checks every list. A button says the move in a word or two ("Hand off", never "Hand off just
  this one").
- Something you play (a video, a clip) plays by clicking the thing itself; its play control sits on it, in a corner, never
  as a separate button above or below it.

## Fields (forms.jsx Field; Seth, Dec 14)
- A field's name sits inside its box, never above it. Click in and the name steps up and shrinks (14 to 10, `field.label`),
  out of the way of what you type; it moves on the click, not the first keystroke, and stays up while anything is in it.
- The box is a soft navy tint, radius 4 (`radius-check`), 52 tall, with a 0.5 hairline in `--line` on every state (Seth's
  Figma edit, Dec 14: North · Form field). The hairline is the box's edge, never a focus signal: focus deepens the tint a step.
  Draw it inset (an outline or border rounds up to a full pixel).
- What you type is 14 and 500, in `--ink`. On the phone it and the empty name are 16 and 500 (smaller and the phone zooms the page;
  thinner reads as disabled), and the name steps up to 11, the least the phone shows.
- A longer answer wraps and the box grows down with it, a line at a time (eight, then it scrolls); it never runs off sideways
  (Seth: "it should grow up and down, not go all the way across"). Enter sends a one-line field; pasted lines join into one.
  Every place you write a sentence, form or not: a comment, a note, an answer, what to change, a move of your own (`grow.jsx`
  `GrowField`; Seth, Dec 23, on the add row). What sits beside it, a face, a plus or Send, stays on its last line. Only a name, a
  search and a number are one line. lint 71 writes in every field.
- A hint is a hint: a field's placeholder is `--faint` at the weight of what you type, on every field, never the grey of small
  words (Seth, Dec 23: "the hint text is so dark"). lint 63.
- No drawn cursor in the designs: the focus tint says you're in it.
- Kinds (forms.jsx; North · Form field in Figma): one field with optional parts, never a new component. A prefix or suffix
  ($, %, +1) is part of the answer: same colour and size, right against the number. A chevron only when the field opens a
  menu: 20 box, a 10 by 5 stroke at 1.5 in `--mute`, centred on the name and answer (Seth: the 16 one was "too small, think
  Ramp, Stripe"). Open, the field becomes the top of North's menu: the chosen option navy, the rest dark grey at one weight
  (Seth: "in North if it's not the selected option in the dropdown it's grey"). Email: Tab finishes the company domain, a slip
  in a common domain gets a one-tap fix. Phone: formats as you type, starts at +1; type + or paste a number with its code and
  it becomes that country, formatted its way; tap the code to pick a country (North's menu, growing from the field; no flags);
  says how many digits are missing. Amount: commas as you type, 40k and 1.2m expand.
- A field has two greys: `--mute` for what describes it (the name, the chevron) and the darker `--ink` (#545454, the grey of
  a menu's other options) for the answer and its $, % or code. Seth, Dec 14: first "not blue", then "make that light grey
  the answer text". Navy stays for moves only.
- No icons in a field: the name already says what goes in, and an envelope beside "Email" says it twice; at the size a
  field needs, they read as a toy (Seth: "don't they feel childish"). Navy is for moves: the fix under a field is navy.
- A line under a field always leads to the fix (Seth: "Did you mean heather@gmail.com? Yeah I did, but I have no way of
  updating it"). When North can make the fix, the line is the fix, said as the move: "Use heather@gmail.com", navy, medium and
  underlined like North's other one-line moves (Seth: "so it feels clickable"), done by a tap or Tab. When only you can, it says what to do ("Add one more digit."), never just
  what's wrong.
- A problem is one line under the box in `--alert`, said plainly ("That's already on the list."), and clears as you type.
- A form inside a page grows in place where its result will land (the deal page's "Add someone at Coastline" opens under
  Their side and the person becomes a row there), opened by a text move styled like its neighbours, with the navy move first
  and Cancel beside it. Fields two by two when they're short (Name | Role, Email | Phone). Esc closes the open menu, then the
  form, never the page under it: the form carries `data-own-esc` (teams.jsx AddThem, files.jsx useDocKeys).
- **What you're about to send shows whole** (overnight, Dec 26). A message, a note or an email box is as tall as its words, on both, and Enter breaks a line (`grow.jsx` `LetterField`). You never send a line you couldn't see. lint 102.

## Overrides
None.

## Signature moments (where flow-audit pushes)
- Agents do your part, and you watch them work live.
- Drafts come from you and stay private until you send them.
- Routines are offered in context, at the moment they'd help.
- A routine is built around the person: what North saw them do a lot, the way they do it. It carries no preset filters (Only deals over $20K, Only Sales campaigns); narrowing it is theirs to say, in their own words, in what it does (Seth, Dec 16).
- A routine is its owner's: it shows on their Agents page and answers to them only (routines.jsx mine()). Anyone else sees what it makes only when the owner shares it (Seth, Dec 16).
- A routine is personal, and so is who uses one: North never tells anyone that someone else asks for the same thing or runs the same routine, and never offers to join two people's routines (Seth, Dec 19: "if someone wants to use the same routine we don't need to let the other person know. It's personalized and who cares. I don't care what routines Tony uses").
- A routine that would help the whole team can be shared: its owner's Share with <team> hands it to the team as an offer, theirs to take (a copy each, never turned on for them). Shared routines are the company's playbook, and the only routines leadership sees besides its own: who started it and how many on the team use it, never anyone's personal ones (Seth, Dec 16: "an easy way in"; leadership seeing everything "could get overwhelming").
- Deals are scored.
- Meeting tasks reach you as cards, and "done" goes back to whoever asked.
- Ask (⌘K) knows what you're hovering. Voice is the same Ask.
  The Ask bubble opens at the pointer, even where it covers a neighbouring tile's name; kept on purpose (Seth, Dec 15).

## Compare against
Linear's inbox, Superhuman, Slack's sidebar, Glass, Ramp, Notion AI.

## Every chart is live, decks included
A chart North makes is never a picture. Wherever it's the thing you're looking at (a page, the slide you're on, a doc opened full) it answers the pointer with North's chart flag (navy line, navy flag: "label · value  Ask ›"), and what isn't hovered steps back. Clicking asks North about that point in a window over the page, or, when the chart is of the deck's own slides (a talk's dial, a board deck's runs), goes to that slide. Thumbnails and tiles stay still: they're for picking, not reading. A new chart adds its own hit-test to `LIVE` in covers.jsx, or its own hover if it's HTML (a slide's deal bar, a table's rows).

## How North answers (Seth, Dec 23: "i dont think we can limit the answers to two sentences but we can make some cleaner foundational rules")
The real product answered "Where does ARR land this year?" with about 300 words, a table and two charts of the same number, none showing
where it lands. The handoff said how an answer looks and moves, never how it's written. These hold for every answer, whatever its length.
- **Answer first.** The first sentence answers what was asked, with the number if there is one. No line about scope, dates or assumptions before it; if the scope matters it goes under the chart's title.
- **As long as the question.** A quick question gets a line or two. "Break it down" gets more. Each paragraph has to add something the chart doesn't show; when it doesn't, it's cut. Past about a screen it's a doc: say the short version and offer to open the rest.
- **One chart, and it shows the answer.** It comes straight after the first words, never at the end. If the answer is where ARR lands, the chart shows where it lands. A second chart only when the question has two parts, never two of the same number. Which chart: "Picking a chart".
- **A table is for looking things up.** Use one when they ask for the list or the months. Otherwise draw the one that matters and keep the grid behind the full view.
- **Say what to do, when there's something to do.** The move, what it's worth, and one button. A plain fact doesn't need one.
- **North is "I".** It never talks about North, its agents, access, tools or systems as someone else, and nothing from behind the scenes shows (a status, a field name, a CRM stage, a raw deal name).
- **When it can't answer, it says so in a sentence,** gives what it does know for sure, and offers to get the rest. Never a table of partial counts with a warning not to trust it.
- **What it says it'll bring back, it brings back (Seth, Dec 24), to the conversation you asked in.** A deck you asked for returns as the deck, a plan you
  went with returns two weeks on with each move beside what you picked it for. Never "it's in Work" and silence. lint 86, 87.
- **It finishes everything it can, then asks the one thing only you know,** and draws the gap in the thing itself (the slide's headline asks "Who calls
  Meridian's owner?"), so your answer visibly fills it. One question, never a list.
- **It never acts unasked.** Nothing goes on someone's list, to a person or into a system until they say so, and North doesn't hand its own work back to them.
- **The same number everywhere.** One source per number across answers, the Dashboard and the sidebar. When sources disagree North picks one and doesn't show the working. Test records never count.
- **Plain writing.** Paragraphs first. Headings only when there are three or more real parts, bullets only for things that are a list, bold at most once.
- **A number asked by its name gets that number** (overnight, Dec 25). "What's our NRR?" is answered with NRR, how it stands and what's driving it; "What does NRR mean?" with
  what it is and where it stands, in two sentences. Never the first story that shares a word with it. lint 90.
- **A note to someone is written to them** (overnight, Dec 25), from where the account or the team stands today, with one ask. With nothing to go on, North asks what to say; it
  never sends "About Brightline." lint 92.
- **It answers what you asked, about what you asked** (overnight, Dec 26). Sixty-odd things a CEO really asks ("What's closing this week?", "Who's my best rep?", "How do we
  compare to last year?") and all 35 numbers' own "Ask North why" are answered from the page that holds them ([`asked.js`](source/src/asked.js), `chat.jsx` `numberSaid`), the same on
  the desktop and the phone. What North can't see (the books, how someone feels) it says it can't, in one line, with the nearest thing it can. lint 96, 98.
- **A question to North never lands in front of people** (overnight, Dec 26). With no conversation picked, asking starts one of its own. "Ask North why" on a page just opened used to
  post to the last conversation in the list, four people's, and Heather answered. Someone's in a conversation only when you name them. lint 98.
- **Two paragraphs look like two** (overnight, Dec 26). The gap between them is a line, on both. lint 95.
- **What you type is understood however your keyboard writes it** (overnight, Dec 25). An iPhone turns ' into ’. Every pattern that reads what people write takes both, and North's own
  words use the curly one everywhere (`lib.js` `curl`, `smartType`). `tools/review/source.js` reads the source for both.
- **Under every answer, the same row:** the main button on the left, the icons on the right. No suggested questions, no words between the icons.

## Picking a chart (Seth, Dec 23: "can we save this kind of thinking for all the charts moving forward")
Two charts took five rounds between them because each started from the numbers it had, not the question it was asked. Which chart answers
which question is in design-system/project/choose.json ("questions"); the system's Choosing a chart page shows them, with those two before and after.
- **Start from the question.** Say it in one sentence, the way the person would. That sentence picks the chart, and its short form is the title ("Move Sam back to Outbound").
- **Check the question is true.** Read what the product already says about the decision before drawing it. The AE chart said 40 demos were waiting for people; the hiring sync said demos were the scarce thing. (Seth, Dec 23: "if we get 60 demos booked we will find someone to run them")
- **The headline is the number.** "60 demos", counting as it changes. What it means is North's line under the chart, never a verdict over it ("Enough demos": Seth, "shouldnt we say 40 demos").
- **One card, one question.** A second decision, however related, gets its own card ("what is Sam in here?" on how many AEs to hire).
- **A move shows before and after.** Every team or number it touches gets its own bar, today and after, each against its own target. Never one plan's total against another's.
- **Real units, and the target says its number.** $1.31M to $1.15M against a $1.03M target, 40 demos against 60 needed. A percent never stands alone; the reader has to know what it's a percent of.
- **A color means one thing on the whole card.** Navy is what's there today, light blue is what the change adds, the same blue faint is what leaves, coral is only the target. The control that changes a part wears that part's color.
- **The strip of ticks answers one question: how close am I to a number I can count to** (Seth, Jan 1: "we have so many charts types but we always use the exact same even though it's not the best solve"). Sixteen of 25 charts were it. Stages and steps in order, and people against a number each of them has, are bars; a share of one whole is the ring; a rate against its goal is the ruler; a pile to clean up is rows with Fix, no chart. Ranking by the biggest (By channel) stays ticks.
- **One colour in its shades, and coral for the target** (Seth, Jan 1: "the green and ruby and gray don't go"). No green for over and red for under in a team's bars: the dotted line says who's over. Berry and sea stay where a score or a risk is the point (the heatmap, renewals at risk).
- **Shades of one colour stand a clear step apart** (Seth, Jan 1: "the purples are too close to each other"). A purple page's parts use `PURPLES` (lib.js), a navy one's `SERIES`; never two named lilacs side by side.
- **One number, one chart, wherever it shows** (Seth, Jan 1: "why is expansion different?"). Expansion win rate is the ruler on the Dashboard's board and in the answer. Two rings of different sizes can't be compared: the goal's was the smaller, so 60% drew a third longer than 31.9% when it's nearly twice.
- **The bars are North's solid ones** (Seth, Jan 1: "the bars that's our system"): open-charts.jsx `Bars`, grain, rounded tops, the grid cut through. Never redrawn in another style. Outbound's daily lines stay as they are ("for number 4 I like the original").
- **Nothing fades to grey** (Seth, Jan 1). Pointing at one bar makes the rest a paler shade of their own colour. The grain's filter mixed its grey into anything see-through; it now works on the solid colour and fades the result (`#grain`, `#grainLite`: App.jsx, mobile.jsx, agents-concept.jsx, ds.jsx).
- **A number everyone is held to is one line across all of them** (a quota, a full load), dotted coral, with the number in its words ("Quota $120K"). Lying down on the phone, it's one line down all the rows.
- **On a phone, bars with names lie down** (mteam.jsx `Rowed`): a column there is narrower than its name, so stages and people lost theirs. Each is a row: name, bar, figure.
- **A bar that opens something opens it when you click** ("Click for the breakdown"); K asks about it.
- **Say it on the chart, once.** The name over a bar says which case it is ("Outbound with Sam"), and a part's name sits under that part. No key when the label can sit there, and no line under it saying it again.
- **Ask only what the person knows.** A control is one real thing they can judge (what Sam books a day, how many AEs). Never make them guess what North should work out ("holds, slips or drops a third").
- **Break a number into things that add up to it.** A bar is a thing you can count (a demo, $25K) where it can be, each part belongs to someone, and what's missing shows as empty places.
- **The good answer has to look good.** Set it to the best case: if it still looks like a miss, it's the wrong chart or the wrong comparison.
- **Every choice changes the picture.** If two settings draw the same chart, the chart is hiding what separates them (two AEs and three looked alike until the chart opened to make room for the 20 that weren't there). It opens, slides or counts to the new picture; it never repaints in place.
- **Nothing made up passes as real.** Every figure is the product's own, or the card says sample data and the note to engineering names the figure to pull.
- **Bars start at zero** (Dec 24). A bar's length is the number, so an axis from $20M draws $36M as twice $28M. When only the change matters and zero flattens it, draw a line (Paying accounts), or bars of the change itself (net new). lint 82.
- **In a list, the bar and the number beside it are the same measure** (Dec 24). By channel is pipeline by channel, bars and money, longest first. A longer bar never carries the smaller number. lint 83. A bar is as long as its share of the biggest (a square root drew 47 of 312 as a third).
- **A level you hold has no pace dot** (overnight, Dec 25). NRR at 100% is due every day, not 30% of the way by day 28. The dot is for goals that add up over the quarter.
- **Ahead is teal wherever a score or a % shows it** (Dec 24): the Dashboard, a team's page, the phone. Over 100% of pace is ahead; at 100% it's on, in the words' colour.
- **On the phone, what you opened stays open until you close it** (Seth, Dec 24: "it shouldn't close unless you close it"). Picking a scenario changes the chart and leaves the choices there for the next one. lint 88.
- **A chart is drawn at its card's width, never shrunk to fit it** (overnight, Dec 26). Four of the charts in answers were the desktop's 723-wide drawing squeezed into a phone, so their
  labels came out 4.4px ("OCT 6", "Target 85"), and the side chat's ARR cut "$40M" to "40M". Words in a chart are 11px at any width; when they don't fit, some go ("31", not
  "OCT 31"), they never get smaller or land on each other ([`visuals.jsx`](source/src/visuals.jsx) `RealW`). lint 100.
- **The chart holds still.** What you change moves the bars, never the page (`north:unstick`). What North makes of it sits under the buttons, with its mark.

## A list beside a chart says how it relates, and adds up
Seth couldn't tell how "Moved NRR most this month" related to the chart (its rows summed to −0.3 pts against a −0.8 pt drop), and three named accounts can't explain a company of 2,717.
- The heading is a row: what the list explains on the left ("What moved Sep to Oct", or "October" for a split of October), its total on the right, the same type.
- The rows are kinds of movement, the way a revenue team reads a bridge: new logos, expansion, downgrades, churn. They add up to the heading. Anything the rows miss becomes an "Everything else" row, worked out, never typed.
- A row is its name and its change, nothing between. Hovering a row changes one thing only: the chart shows October without it (in the chart's own tooltip). No second tip, no help cursor (Seth: "confusing they both change").
- A row of accounts has a chevron and opens every account in it over the side panel, biggest first, headed in words ("9 accounts removed teams from Felix" and the total). Back top left, Esc goes back before it closes the chart. An account never appears without the sentence that says what it is in.
- Built once: `moverList`, `KINDS` and `Drill` in App.jsx (desktop and phone) and the `ghost` prop on MonthlyBars/MonthlyLine.

## Team pages: same bones, each team's own heart
Every team page has the same structure: the team (people, score), an ask scoped to it ("Ask anything about Sales, or @ someone on it…"), its numbers, then **the one thing that team lives by**, then Going on (jobs open as pages), Files (their real pictures, opening as pages), Conversations. Only the middle section changes per team (teams.jsx `TeamOwn`):
- **Sales:** the deck everyone sells from (version, what changed with the slide, who's on it and what the change means for each seller's own deals, copies still on an older version) with one move, "Tell the team what changed", previewed before it goes. Then **Practice**: North plays a real buyer from the pipeline, pushing on what's actually in the way of their deal, and scores the run against three things with what to say instead.
- **Marketing:** what's going out, on a ruler of days. **Onboarding:** each new customer's first week, day by day. **Customer Value:** renewals. **RevOps:** the data North runs on. **Product & Eng:** what other teams are waiting on.
A file shown in the team's own section isn't repeated in Files.
- **On the phone (mteam.jsx, Dec 15)** a team page is desktop's, in the same order, drawn with the phone's parts: the Dashboard's tiles and goals (a tile opens its Detail), desktop's bars lying down (`Rowed`), the chat's tick rows for By channel, plain rows on hairlines (five, then "See all N"), the Dashboard's board of files. It lives at the same address as desktop's (`#dept-sales`), reached from the menu's Teams.
- **The page says whose numbers they are, so a tile doesn't.** "GRR", not "Customer Value GRR"; Sales' lanes are a switch over its tiles. (Desktop's KeyMetrics `unLane` does the same.)
- **Long content is cut, and the rest is one click away** (Seth, Dec 17: "the long content needs truncate and clicking on it brings up a tooltip"; it replaces "a name takes a second line"). A title, a name or a tile's foot keeps its line(s) and ends in an ellipsis. Inside something you open (a tile, a row) that's all: it opens to show it whole, and it has no tooltip or hover of its own ("nor can it have one on a clickable tile"). On its own (a page's or a meeting's title) a click shows the whole of it in North's tooltip (longtext.jsx `LongText`). A tile's verdict stays whole at the right; its foot is cut before it. lint 12 fails an ellipsis with no way to the rest; heavy.js fails a title or name past two lines. The tooltip is the tile description's own (DescTip in `.tip`), opening where that one does, over the text (Seth: "why is this not the same tooltip we use in other places"). As the screen narrows, text is cut or shortened before it wraps (Seth, Dec 17: "we need to start implementing truncating more or shortening especially on responsiveness").
- **A chart's labels never touch.** Where the columns are too close for every label (a phone), every other one shows (or every third), counted from now; the column under your finger shows its own (open-charts.jsx Bars, lint checks). A tap on a column opens it: no hover first.
- **Every row opens something.** Its breakdown, its file, its page, its practice; a row with none of its own asks North about it ("About HubSpot: "), on desktop and the phone alike.
- **The team's faces are desktop's** (dept.jsx `teamPeople`): the same three in the same order, photos first, then agents working on it, then initials, never under 11px; in a people menu the faces are 24px so the initials have room (Seth, Dec 16).

## Company Health on the phone (mhealth.jsx, Dec 16)
Desktop's page in the same order, from the phone's parts: the title and score (the Dashboard's goal bar), the filters as the phone's
date menus (the date; the accounts, team size and Felix in one menu), the heatmap, the scoreboard (the Dashboard's tiles, all
eight), and what to pay attention to as one card whose foot band is its move (Add all to Monday sync).
- **The heatmap keeps desktop's shape.** The lanes down the side ("Outbound: 63" in its status colour), their five numbers as
  squares of desktop's heat colour beside them, desktop's key above. A square is a picture: no words in it. A tap on a square
  opens its number (the tile's page, grown from the square); a lane's name opens its outcome number, as desktop's lane header
  does. A square with no data asks North what it would take to track it, and North says only what it knows.
- **The address follows what's open:** #company-health, and #metric-r-c while a lane's number is open, so a window narrowed or
  widened lands on the same thing (desktop's own addresses).

## Agents on the phone (magents.jsx, Dec 16)
Desktop's teams view from the phone's parts: the strip of teams scrolling under the thumb (the others step back), the team in
its own art (desktop's Stage, the page's width; a tap on someone starts a message to them), then "Sales: Riley Lead" and who's on
the team as rows (a row starts the message, "@Riley Outbound sales agent, "), then the lead's routines as rows with Add a routine.
A routine opens as its own page (desktop's routine page, its columns stacked). The org chart is desktop's other view of everyone;
on the phone the strip and the rows are that. Address: #agents.

## Never an orphan (Seth, Dec 16: "I also never want orphan text")
No line of text ends with one word alone on it, anywhere. Prose is `text-wrap: pretty`; short text (a title, a label, a tile's
name, a menu's option) is `balance`, set once in shell.html for every tag, so nothing needs to ask for it. A status that must stay
whole ("Orin is writing…") is one line (nowrap) and the title beside it gives way. lint 23 checks every phone page.
Nor a line that ends on its dot: facts kept apart by dots break between facts ("Renews Nov 14" / "30 seats, retention plan"), the dot going
with the break (`longtext.jsx` `Dots`; lint 77). A hyphenated word stays whole ("late-stage").

## Space has three steps you can see
Now part of the foundation: see "Hierarchy" at the top (`--step-on`, `--step-group`, `--step-section`).

## Settings (settings.jsx, msettings.jsx; Seth, Dec 16)
Built twice in a day: the first was "lazily put together" (Seth), so the second started from how Claude, Linear and Notion do
it. Same groups on desktop and the phone, one store (a choice on one shows on the other), at `#settings`:
- **No title** (Seth: "remove the settings title … we dont need it both on mobile and desktop"): the sidebar (the phone's menu)
  already says where you are. The page opens on you, where a page's title sits (desktop 46 under the panel's top).
- **You first, with no heading** (Seth: "we dont need the word you"). Avatar uncropped (96 desktop, 72 phone), name and role as
  the account has them, not editable. The avatar is the way to change it (Seth: "we dont need make your avatar you can hover and
  it edits"): a hover lays Edit over it on desktop; the phone shows a small pencil on its corner. It opens the avatar page.
- **Being tried (Dec 16, html.sv2, on by default):** desktop keeps your profile in its own column (avatar, name, email, your crew) that stays while the sections scroll on the right, each title over its rows; the
  phone puts each group in North's card (paper on the tray's 1px edge), its name over the card (Seth: "can we build out the
  profile on the left side and everything else scroll on the right … should we put the sections in cards for mobile").
- **Your crew levels up** (Seth: "team sees timezone who cares … we can make it gamification"; "lets see 1"). Under your name, each
  agent with a level and North's tick bar (work.jsx Bar, as it is: the share of the way to the top). Never the concept page's
  TickRow (Seth: "are these the right tick marks we use … we have a system"; lint flags it). A level comes from what you OK'd as the agent wrote it (levels at 10, 25, 45,
  70), never a count of runs: usage isn't value, and a count gets chased. The top is where North offers to stop asking (the
  earned line on a row). A row is a face, the name and the bar, two type styles, nothing at the far edge and no title over the
  list (Seth: "level 3 4 and 5 are all the way over there … more type styles … do we need that title"); the level, how far to
  the next and the OKs behind it are the hover's. A row isn't a link (Seth: "what would clicking … taking me here do … is that
  the best path?"): Agents opens on a team photo that says nothing about this agent. Highest first.
- **It was the first page on the hierarchy** (Seth: "yes i like this much better"), and it reads the foundation's tokens. `?h=0`
  shows it without, to compare.
- **What agents do without asking: one toggle per kind of action** (Seth: "toggles"), on = it just happens. Grouped by who sees
  the result, as Claude splits a connector's read-only and write tools: Only you see it (on), Someone else sees it (off),
  Routines. Notion has one switch for all of it; North gives each kind its own, because trust is earned per kind.
- **Earned trust is offered, never assumed.** When you've OK'd every one of something an agent asked about, its row says so in
  one underlined navy line, as short as it can be because the row already says what (Seth: "do we need all this copy?"):
  "You OK'd all 18 this month. Stop asking". The line is the move; it goes once taken.
- **What reaches you is three toggles** (Seth: "we dont need email. this is toggle crazieness", about a grid of kinds by channels):
  your phone (what needs you, and mentions), Google Chat (mentions), quiet hours (its hours a menu under its name). Everything is
  in North and a call that can't wait always gets through; one line says both, neither is a toggle. A toggle is for a real choice
  someone makes; never a grid of them.
- **Connected apps have their marks** (Seth: "real icons"): a tray tile with the app's mark, what North uses it for, Connect for one
  that isn't, ··· with Disconnect for one that is; how fresh they are is said once, in the heading. The marks are North's line
  glyphs (as Google Chat's is in the chat); a company's real logo goes in `LOGOS` (settings.jsx) as a file, never drawn by hand.
  The company's systems are RevOps', one row that goes there.
- The toggle (settings.jsx `Toggle`): navy on, the tray's tint off, a paper knob on the app's spring; focus is a navy wash, never a
  stroke. Phone rows use the big one at the row's right; the phone's grid a middle one with a thumb's room around it.

## The system page shows the real thing (Seth, Dec 14)
"rest state is top left and the title next to it … the components should be interactive. its for when there is more than one
type of component on the page like lists." And on the moves: "why are these lines so dark … this is cut off … weird strokes".
- **An opened component is North, running.** The page loads the product (north.html) cropped to the component (case/live.js:
  where it lives, the steps to get there, which element it is), at real size, under the title on the title's left edge. You hover,
  tick, type and open it for real; a state is something you do to it, never a picture of it beside the live one. Until the live
  one arrives the picture holds its place, already under the title.
- **One per kind.** A page with one kind of component shows it alone, untitled. Titles and a full-width line between them only
  when the page holds several kinds (Work list: Work, Home's needs-you card, Home's in-progress list; the chart types; money and
  percent). A strip that repeats another kind's row isn't a kind.
- **The component on the page's own paper.** Whatever the app paints behind it (its panel's white, a card's edge) and whatever
  floats over it (the phone's North button) is cleared. A component that pushes out of a surface takes that surface's colour
  (Topics alone pushes out of paper, not the chat's white).
- **Nothing runs past its box or the page.** A whole page as an example is scaled to fit whole, never cut by the notes; the
  Overview's asks scale as a group to stay one line inside their box; a figure stands inside its box with 16px clear.
- **Films keep the product's lines.** Every scale of a film with alpha is premultiplied (ffmpeg premultiply, PIL RGBa): straight
  alpha turned #e8e8e8 hairlines into ~#a8a8a8 and made edges uneven. A film's region never cuts a neighbour's divider into a
  stray line.

## Showing North off (the design system's Overview, a deck, any showcase) (Seth, Dec 11)
"The overview bento boxes are still lazy … the other looping animations are so quick and full of so much content it's not an actual bento box." His references: Apple's holiday gifts bento and the iPhone 16e feature grid.
- **A box holds one idea, big.** One micro moment (the hover, the caption at the pointer, a huddle, the keys) at 1.5 to 3x, or a macro crop that runs off the edges, on a flat colour from North's own ramp. Never a screen recording shrunk into a box, never a box that needs reading.
- **It plays once, at the product's speed, then rests.** The boxes take turns so one thing moves at a time. A box you point at plays for you.
- **Nothing shakes.** Whoever is talking rises a step and settles. No spring bounces on figures or faces (the crew's hop and the huddle's 1.12 bounce read as shaking).
- **References before building.** A new visual concept starts from two or three references (ask Seth, or bring some from outside the category) and a written style study, then two different directions as stills. Motion comes last.
- **The mark keeps its gradient.** Dress it in one of North's own patterns only in its own blues, tone on tone (the Ring's wedges cut into it, say), never several colours or patterns at once: "it looks more Christmas than our slick feel. I like the logo with the gradient."
- **Charts are eye candy too.** The crew never stands alone as a wall of agents: each team sits beside the number it moves, drawn big from the product's own chart with its real numbers ("more charts, not just all the agents at the bottom").
- **Never a screenshot tilted in CSS.** It reads as cheap ("it's not 3D elements so it looks cheap"). The title box shows one of the product's own moves instead (the North circle opening into the bar), and the K prompt is its own box, not a caption under another idea.
- **A question goes to North's chat, never to a page.** K, then a question (or Enter on "What is this?"), opens North's own chat docked beside the page, so the thing stays in view. North answers from that thing's code and hands it over: Copy code, open it on GitHub, take its data as JSON; ask for a change and the changed code comes back the same way. The component's page is one move away (See it), never where a question lands: "they want the code, not some random layout." 
- **The system is one system: every page works the same way** (Seth, Dec 14: "some of the containers aren't clickable and some are so it makes it confusing … the for people and for agents is different than all the rest"). Every page opens with the same header, its name and a sentence or two, at the page's top left under Back (foundations, Rules, a section, an open box, a move), except the Overview: it's the cover, eye candy edge to edge, no title. Each move holds its examples, films and drawn parts alike, and takes every one apart the same way, at the product's own speed (slowed, a 60fps film stutters); there is no separate Taken apart. For people / For agents lives in the top bar only and does the same thing everywhere: for people the notes, or nothing and the page takes the room; for agents the file, in the side panel. Every box in a grid opens its page, growing from where it sits, and Back or Esc folds it back. A box shows its name, always. Animations play when you point at them, never on click; a value (a colour, a token) copies on click. Nothing is drawn as a box that doesn't open: an empty square is taken by the box beside it.
- **Finding a thing is one word, and every component says when to use it** (Seth, Dec 14: "I'm more worried about the ease of finding something, like hey I just want the buttons"). Find sits at the top of the sidebar (/ from anywhere): as you type, the sidebar becomes what matches, components first, then moves, rules, the crew, the foundations, and single tokens last; Enter opens. Each component's page starts with Use it for, Not for (its neighbours, each a link), States, and Not designed yet, from `design-system/project/choose.json`. A state is listed only where the prototype draws it; empty, loading and error that don't exist yet are named as not designed, never invented.
