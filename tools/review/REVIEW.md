# North: the independent review (run before every publish)

You are reviewing North on a phone, as Seth would. Seth is a product designer with a very high bar. He runs Hule Design and is
building North. He judges a screen the way the best teams do: **would Ramp, Linear or Glass ship this?** If the answer is
anything but a plain yes, it's a finding.

You did not build this. You have not seen the code. You only have the screenshots and this brief. That's the point: the person
who built it sees what they meant to build. You see what's on the screen.

## What you get
- A folder of screenshots, one per state, packed six to a contact sheet (`sheet-1.png`…, each shot labelled with its file name), and `manifest.md` saying what each one is and how it was reached. Read the sheets; open a single shot only to look closer at something.
- `DESIGN-RULES.md` (the project's rules; every one is binding).
- This brief.

## How to review
Look at every contact sheet, and every phone on it. For each screen, go element by element and ask the questions below. Then
step back and ask the whole-screen questions. A finding needs: the screenshot, the element, what's wrong, the rule or question
it breaks, and what it should be instead (concrete: the change, not "improve it").

Rank findings by how much they'd bother Seth: anything that breaks trust or makes him hunt (can't find the thing, can't tell
what a button does, can't act) first; then mess (crowding, repeats, misalignment, inconsistency); then polish.

Do not list something as fine. Do not pad. If a screen is clean, say "clean" and move on. Be blunt; Seth wants it that way.

## The questions, for every element
These come from Seth's own corrections. Each was a real miss that he had to find himself.

**Can I act on it?**
1. If I tap this, what happens? Can I tell from looking? Does it look tappable (navy, a button), or does it look disabled (grey text)?
2. Is it asking me to approve, OK, sign off, decide or send something? Then is the thing itself (the quote, the slide, the
   number, the paragraph) visible right here, in full? I can never OK what I haven't seen. If I'd have to go find it, that's a finding.
3. Does anything that needs me open to one page that shows what to do, the thing itself at the exact spot, why it matters, and
   the move plus Not now? (Calls, meeting tasks and Work's needs all do; anything that doesn't is a finding.)
4. Is there exactly one move on a card? An "Open" beside a move is redundant if tapping the card opens it.
5. Does "Not now" say when the thing comes back? It's a snooze, never a dismissal.
6. Is what needs me at the top of its list?
6b. After I tap into something that needs me, is the thing itself right there to use (the quote readable and playable, the slide visible)? If I'd have to tap again to actually see it, that's a finding.
6c. Does the screen look stacked from parts (labels over cards over cards, buttons stranded mid-page, a second bar under them) rather than designed as one? Would Ramp ship it?

**Is it said once?**
7. Is any name, count, status, date or step said twice in the same area? (A name beside a face. "Today · Lisa" under "Lisa needs
   your OK". "Step 5 of 6" under the step. "4 moving" above a list of four. "Needs you" under every row.)
7b. Is there a heading over something that already says what it is ("Meetings · Today" over a calendar strip showing the month and today)? Cut it.
7c. Does a line tell the person something they already know about themselves (their team, what their seat sees, their time zone)?
   Only they see it, so it's news to no one (Seth, Dec 16: "team sees timezone who cares"). Spend the room on something they
   can't see anywhere else.
7d. Click every move and row: does where it lands answer what you clicked for? A link to a page that says nothing about the thing
   you clicked (an agent's row in Settings opening Agents' team photo) is a dead end: make it not a link, or open the answer in
   place (Seth, Dec 16: "what would clicking the agents and taking me here do ... is that the best path?").
7e. Could a number read against someone for work that isn't theirs (a sales agent's level for someone in Product, a count that a
   light month can't move)? Measure what's theirs, show only what's theirs (Seth, Dec 16: "you can't level up and it will be
   counted against you for no reason").
7i. Does a salmon dot on a bar or a row (a pace dot, a mark) draw any outline? It shouldn't (Seth, Dec 17). lint's dot check. A point on a line or area chart keeps its paper ring: that's on purpose (Seth, Dec 17).
7j. Does a figure beside its ticks take their colour (purple ticks, purple number)? Does a page's lead sit on its name (6) at
    the detail size, regular weight, not 16/500 a gap below (Seth, Dec 17)? lint 29, 30.
7k. Is a breakdown's eyebrow only its way back (← and where it goes, navy, centred on its line)? Does a status in a row of
    figures sit on their baseline (Seth, Dec 17)? lint 31, 32. Does a cut text open the description tooltip, over the text, its
    words on the text's edge, like every other tooltip (Seth, Dec 17)? heavy.js.
7h. Does every row in a list end on the same edge? A bar, a figure, a move or a face that ends a row sits at the row's end, and the
   name takes the room the row has (Seth, Dec 17: "the percentages should be right aligned to the end"). lint 28.
7g. Is it built from the hierarchy (DESIGN-RULES "Hierarchy")? Words in graphite, detail in slate, navy only on a move or what's
   on; a section's title one real step over its rows; space in three steps you can see, never even. Every colour, size and gap
   a token. lint 26 and 27 check a page that wears the layer; a new component is checked by reading its CSS for raw numbers.
7f. Does it hold with the longest real content (a deal named "Coldwell Banker Realty, Greater Boston, 140 agents", a meeting title
   that runs to a sentence, a name like "Alexandra Montgomery-Vanderbilt")? Run `node tools/review/heavy.js` (about 3 minutes; it
   opens the prototype with `?heavy=1`, which swaps each sample for its long version through the data). A title row whose menus
   sit on its right gives the title a floor and drops the menus under it below that floor; a menu grows to its longest name up to
   the screen and ends in an ellipsis past it; a tab is one line (Seth, Dec 16: "make sure this all works when there is a lot of
   text").
8. Is there smaller secondary text that could be folded into the line above, or cut? Secondary text has to tell me something
   nothing else on the screen does. Details are added with intention, never to fill. If it's there to fill, it's a finding.

**Is it North's, and built for the phone?**
9a. Does a card's move look like the rest of the app's (the whole grey foot as the button, navy words left, arrow right)? Is it consistent across cards: some with progress bars and some without is a finding; in-progress titles shimmer.
9b. Are in-progress titles actions as they happen ("Writing…", "Drafting…"), not nouns? Do agents' jobs show North's working mark rather than a face? Does a card without a move still close on its tray all the way round (nothing cut off at the bottom)?
9. Is it one of North's own parts (the tray card with the paper on it and the grey foot band; the tick progress bar; the ask bar
   at the foot)? Or a generic thing (an invented tile, a plain progress track, a chip)?
10. Is anything a pill? Any capsule-shaped label, button, tab, filter or toast is a finding. North doesn't use pills.
11c. On desktop, is the room used? Everything pushed into a narrow column on the left with the rest empty is a finding ("we are underutilizing a lot of space").
11b. On desktop: is anything a phone page shrunk into a small modal over blurred desktop? Desktop uses its own surfaces and the room it has.
11. Is it a desktop part squeezed onto the phone (tiny labels, side columns, hover-only things, three squeezed columns)?
12. Is any text unreadable (under about 11px)? Any control or input thinner than medium weight?
12b. Is every face (avatar, photo) round and square? A face stretched into an oval or a banner is a finding ("ahahaha that aint right").
12c. Is any button filled tan or grey? Moves are navy or outlined. Is a play button separate from the thing it plays (it belongs on the graphic, and clicking the graphic plays it)?
13. Is there a white surface or an outline added to a component? A drop shadow? Those break North's craft.

**Does it sit right?**
14. Does everything start on the same left edge as the page (20px)? Any indent that isn't earned (text pushed in by a face, a
    picture inset differently from the words in the same card)?
15. Do things that should line up, line up (a toggle on its heading's line, a percentage on its bar's centre line, buttons on the
    same edge)?
16. Do dividers run full width, edge to edge? (Seth loves them full width.) But is the screen organised by grouping and space
    first, not by dividers alone?
17. Is it crowded? Does it breathe the way Glass does? Is there one focal thing per screen?
18. Are sections the same distance apart? Is there one heading style per screen (a date beside a heading the same size)?
19. Can the last thing on the page scroll clear of the floating North button and the foot bar?

**Does it move right?** (for the before/after pairs in the manifest)
19b. Anything North does for you that reaches other people (a meeting, a message): is there one card to check first, with every guess visible and changeable (who and why, when and why), and does the work then show where it lands (pencilled in, working, filled in)?
20. After an action, did the screen say what happened, and does the list reflect it (an item gone, a row saying "Snoozed till…")?
21. Does every page you went into have Back, top left? Every sheet a full-size × in the top-left circle, no grabber, over light glass?
21b. Do things of the same kind open the same way? Every page you go into grows out of the row or card you tapped and its content cascades in (North's open; a plain slide is lazy); anything that expands in place, grows from a thumbnail, or opens differently from its neighbour in the same list is a finding.
22. Is there a ‹ › stepper anywhere? (Not allowed: swipe, plus a date menu to jump.)

## The whole-screen questions
- Would Ramp ship this screen as it is? If not, what's the one thing that makes it not?
- Is it messy or disjointed: parts stacked rather than a screen designed as one?
- Is it showing too much, or too little to act?
- Does this screen work like the other screens that do the same job? (A need here built like a need there.)

## Report
A table, worst first:

| # | Screenshot | Element | What's wrong | Breaks | Fix |
|---|---|---|---|---|---|

Then one line per screen that's clean. Then the three findings Seth would hit first, in one sentence each.

## After every new correction from Seth
Add it here as a question, in his words, under the group it belongs to. A correction that isn't in this brief will be missed again.
- **A control never takes a content slot.** In a grid of pieces, every slot is a piece with its picture, title and status. "See 6 more" is a row under the grid (the small stacked deck and the words), never a tile that hides a real piece and shows a blank card with no title. Opened, the rest join the grid and the same row reads "See less".
- **Report numbers read as North's charts.** A report whose rows are "how far along" (% of pace, against a target) opens with the chat's ring (94 grained wedges, warm-grey rest), hover grows it and swaps the value for where it stands. Never a one-off gauge style, and the rows aren't repeated as a table beside it.
- **More is a stack, not a card of cards.** Past four in progress, the fourth tile is the top card of a stack: the others show their edges behind it. The tile stays its own piece; the edges open the rest into the grid after it, and it doesn't move.
- **Work in progress opens like a file.** Clicking a job is a page you go into (steps left, the work right), never a panel that opens below the tiles.
- **A deck's slide is as wide as its strip.** On a page the slide and the thumbnails share one column edge.
- **A page always lets you talk.** A comment goes to the maker; "Ask North about this" opens North in a small window over the page. The sidebar stays folded while it's open.
- **Chart hover is Company Health's.** (Seth, Dec 4, replacing the navy flag on page and file charts.) The hovered part keeps its own colour, everything else steps back to 45%, and Company Health's white tip rises from the part on a spring, its last line saying what a click does. No navy recolour, no navy flag with a stem. (The chat's own in-thread charts keep their flag.)
- **Switching views cascades.** List ↔ tiles: everything in the section (the more row included) comes in with the cascade; nothing outside the swap gets pushed down.
- **Static charts are a miss.** Hover every chart on a page or a main slide: if nothing answers, it isn't done. Deck charts of the deck's own slides click through to that slide.
- **Team pages aren't generic.** Each team's middle section is the thing that team lives by (Sales: the shared deck and practice). If a team page could be any team's with the name swapped, it isn't done.
- **The toast takes a string.** `north:toast` detail is the line itself; an object crashes the app.
- **Charts are drawn in the chat's chart system, not near it.** A calendar is the trend plot (day spikes, lavender → ink, grained, flag as cursor resting coral on what's next). Rows of counts are the chat's tick rows. A hovered part keeps its colour while the rest steps back, with Company Health's tip rising from it.
- **One row hover per page.** Every list row on a page uses Home's row hover (tint grown from the pointer). No underlines, no outline changes.
- **No breadcrumbs or chat bar on pages you reach from the sidebar.** K brings North up anywhere, a file page included; no "Ask North about this" links.
- **Think at the customer's scale.** Two hand-picked accounts is a demo, not a view. A team section shows the whole of what that team runs (every customer onboarding, by step), not a few rows.
- **Asking from a page keeps the page in view.** K's answer docks beside a file page and the page makes room (it starts where the dock ends); it never opens full screen over the file or docks on top of it.
- **A chart answers one question** (DESIGN-RULES "Picking a chart"). For each chart: say the question it answers in one sentence; say what good looks like on it; say what each color means. If any takes a second look, or a color means two things, or a percent has no "of what", it's a finding.
- **A list beside a chart that doesn't add up to it** is a finding: its title must say what it explains (What moved Sep to Oct, or October split) and its rows must sum to that (see DESIGN-RULES "A list beside a chart").
- **Colour rules are defaults, not walls.** A page that gives a colour one consistent meaning of its own is not a finding. Kept on purpose: Company Health's purple for 70–84%, Customer Value's purple/lilac/salmon renewals, Marketing's purple channel rows.
- **No gradients in charts.** Solid colours by kind (purple, teal, coral, navy), grained. Different kinds are different colours, never one colour running lighter to darker.
- **Real volume.** A quarter at a company this size is hundreds of things (≈200 marketing pieces, ≈340 renewals, ≈90 customers onboarding), not three. Show the volume as a chart, then the few that need you. Counts that aren't real data say "Sample".
- **Tick rows are tall wells, close together.** The board's pace chart: one tall well per unit, a bar two thirds of its pitch, filled from the bottom in solid colour; days to come in paler wells; today marked like pace (coral label and dot over its tick). Never thin bars far apart, never short stacked dashes.
- **A heading's number is styled as the heading.** "Q4 renewals · 373 customers": same size, weight, colour, and the unit is said. A bare grey count next to a title is a miss.
- **Keys are squares.** Never circles.
- **Categories are one navy family**, deepest first; salmon is kept for pace and target (Dec 9, 2026).
- **Start from what the team already reviews.** Marketing reviews demos scheduled → held → pipeline → revenue by channel against goal; their section is that, ranked, with North's read on it, plus milestones said exactly. Never a count of generic things ("99 emails") that doesn't say what they are.

- **One chart grammar.** A bar chart anywhere (team pages included) is Company Health's: `Bars` / `MonthlyBars` from open-charts.jsx, at
  any column count, with its axis, paper grid, dimming hover and tip. No bespoke wells or floating flags for a bar chart. (Seth, Dec 4:
  "this is not our design system".)
- **Team page head.** The team's name, with its people on the same line at the right (hover a face for who and what they own, click to
  message). No lead line, no names written out, no status line. North's read comes first, above the scorecard.
- **Team pages are for everyone.** No "Needs a decision" there: a decision belongs on the person who makes it (their Your Day).
  North's read sits in the header under the name. Every team's Q4 goals are the Dashboard's own goal tiles (KeyMetrics with goal
  tiles: bar, coral pace dot, call in the foot, "Q4 goals · Day 28 of 92 · N of M on pace"). Never a new goal UI. A goal that
  repeats a scorecard tile isn't shown twice (Marketing's goals are its scorecard; Customer Value's GRR tile isn't also a goal).
- **Teams at real size.** Fello is ~130 people. A team's header is its leads' faces opening North's dropdown (Work's: drops under
  its trigger at its own size, names only, roomy rows; pick anyone to message). Never a "N people" button, never a menu that grows
  around its trigger, never role and avatar crammed into each row.
- **Use the dropdown that exists.** Any menu is `Dd` dropped below its trigger, as Work's Create. Don't invent a new menu.
- **Pages respect the sidebar.** A page you go into (file, job, breakdown) takes the main panel beside the sidebar as it is; it never
  folds or covers the sidebar (folding it re-laid out the app every frame: the jank). No blur on page entrances.
- **A breakdown carries the chart you clicked.** The chart sits at the top of the page with the opened column lit; picking another
  column switches the page in place (title included). Tooltips say what a click does there, not "ask North".
- **No hover-swapped captions.** A note under a chart stays still; detail lives in the tooltip or the breakdown.
- **Every team page has the same bones:** read, Q4 goals (Dashboard tiles), the team's own breakdowns (tick rows or Company Health bars,
  each opening its page), Files (what the team made that the company uses), Tools (the team's know-how anyone can run, with its agent).
- **Sample lists agree with each other.** A named deal, account or renewal shown in one place shows the same name, amount and date in
  every breakdown it appears in; past dates aren't listed as risks; a read's claim ("the biggest") matches the list under it.
- **Pinned headers take the page's colour.** A header that sticks while you scroll is frosted glass over the page's own colour, never a
  cream or white band of its own; anything pinned beside it (a toggle) sits ~20px off the panel's top edge, centred on its row.
- **Tables are askable.** Every row, month and number in a table carries what it is (`data-ask`, value in `data-ask-v`): hover it
  and it lights, K asks about exactly that. Fixing one thing never moves the layout around it (keep "In Progress" where it was).
- **Lists on team pages show five, then "See all N".** (Seth, Dec 4.) Any list or tick-row list longer than five shows its first five
  and a navy "See all N" under it, opening the whole list as a page (tick lists bring their chart, so any one opens from there).
- **Sidebar sections keep one heading height open or closed.** Only the chevron turns and the list folds; nothing above or below moves.
- **K opens the caption, not the side panel.** K over anything (a chart, a table's row, month or number) opens North's navy bubble at
  the cursor with that thing attached, as a new question. It never opens the docked panel with an old conversation in it.
- **What you point at answers for itself.** Anything askable carries `data-ask-f`: the answer North gives, worked out from the page's
  own numbers (a table cell: its value, the month before, the year's range, the plan; a row: its line). K + a question answers from
  those first (Claude gets them as the facts to use; without Claude they are the answer). Asked "why" when the cause isn't connected,
  North says so plainly, then what it can see. Never a canned reply about something else.
- **An answer ends with a move only when something real is waiting.** A deal going cold, a renewal at risk, records someone has to fix:
  the move names the thing North writes ("Draft the vendor packet note to Ray Molina"), and taking it shows the draft in the thread.
  A number to read, a trend, a month already gone gets no move: never "Do it"/"Act on this" filler. Set with `data-ask-m` + `data-ask-d`.
- **A row that is a thing opens that thing**, built like every team page: North's call first (what it is, what moves it, what
  it's worth to do it), the move as the button, the numbers (worth, likely, weighted, signs by, days in stage), where it is in the
  pipeline, its odds by day, what North sees, the steps, their side, ours, what's happened. Never the chat (that's K), never a
  folded file view from five years ago.
- **THE RULE for actions: the CTA is on the left; every sub action (Not now, Share, an agent to bring in) and the icons are on
  the right, all on one centre line.** Everywhere: North's answers, agents' answers, a card's tray (it folds into the row), a
  huddle's next step, a delivery (Open left, Share right). No tray text repeating the button. Check every surface, not one.
- **The answer's button is the chart's button** (.cc-btn, 38px, short words: "Draft the note"); the longer ask shows in the thread.
- **A thing's page says whose it is and who's on it**: the eyebrow names the owner ("Sales · Sam's deal"), the header carries the
  team page's faces dropdown. North's read sits right under the name (18px, as on a team page). Buttons name who it's for, still
  short ("Draft email to Ray"). Group with space and pairs (what North sees | next steps; their side | ours), not one long column.
- **No made-up components.** A progress or stage bar we don't have elsewhere is out; say the stage as a number ("Proposal · 1 of 4").
- **Tips point at what they're about.** When a control moves, its tip moves with it (the Google Chat tip hangs from the right,
  its point over the icon). The K hint never comes on the first thing you rest on (the third), and never from what's under an open page.
- **A page you went into has Back where the eye goes: an arrow before its eyebrow, top left** (breakdowns, deals, tasks), with × still top right.
- **A page about people lets you reach them from their row**: "Draft email" (the agent drafts it, you read it, it goes from the owner;
  never a blank email) and "Call" (one button; hovering shows the number in a tip with Copy; nothing in the row moves). Both log
  to What's happened. Steps tick done with the product's checkbox (the routines' .rx-chk, never a made-up circle) and untick back; anything bigger (re-plan, hand over) is K.
- **A page opened from a page swaps in place and Back goes to the page you came from**, not out to the team page.
- **No "Ask North about this · K" tip on hover.** It was retired: annoying. K is taught elsewhere; nothing pops up while you read.

## Charts (Dec 7)
- Categories are one navy family, deepest first (`SERIES` in lib.js), never cycled; everything else takes the next step (Seth, Dec 9, 2026: earlier mixes of five bright hues read juvenile). Five at most; past that, horizontal bars. Salmon is never a category.
- Grey is never a category: grey means not filled yet. A grey wedge or bar for "Everything else" reads empty.
- No invented chart forms or fills: no bars filled with stripes, no hatching. Every chart is one of the system's types; textures are only grain, empty ticks (paper + 0.5 line), solid, fine-line ground, dashed projected, dotted coral target.
- Grain on every filled mark (`#grain`); never on a translucent fill (it turns to dark noise): tints are opaque colours mixed on paper.
- Pace and target are salmon: the line, the dot and the label, all salmon (Seth, Dec 9, 2026).
- A tooltip never covers the chart's own number and never repeats a value already printed beside the mark.
- Paper lines cross a bar only at gridlines. Parts of a stacked bar meet with no line between them.
- **A label is one style (hard rule, Dec 11).** A bold word with a lighter " · qualifier" beside it ("Rest · Sales") fails; so does a state name when there is only one state, or a "where it's used" tag beside a thing used everywhere. lint.js checks the first.

### A showcase is one idea a box (Seth, Dec 11)
- A bento or overview gives each tile one idea and lets the visual carry it: no captions, no descriptions, no lines of copy over the art. Room around each thing beats one more thing.
- Show a slice, not the whole (six heatmap squares, not the heatmap). Things that rhyme sit together (the colors beside the heatmap).
- Use the current crew (the cover's seven), never the old white-coat agents.

### A section's name is never a box of colour (Seth, Dec 11)
On the system's section bentos, the name and its line sit on a pattern drawn from that section's own parts (its buttons with
their words, tick meters, heat squares, bars, bubbles, people, week), and every gap in the grid is one of those patterns, not a
stretched box or a grey hole. Each section should feel like candy: moving to the beat, leaning toward the pointer, a ring on press.

### A section's boxes are graphic, not screenshots (Seth, Dec 11)
"You still just place boxes in there cropped down. A lot of copy everywhere. I want this graphical." A closed box on a section
bento is its part's graphic essence, drawn live: its shapes, colours and motion, and only the words it can't be itself without (a
button's label, a goal's figure). Charts show their marks with their words hidden. The real part, with every word, is what opens.
Patterns carry no words at all: icons, faces, marks, bars.

### A drawn copy of a product visual takes its numbers from the source (Seth, Dec 11)
The section glyphs drew rings as smooth arcs with round ends, from memory, though the rule was already here ("the chat's ring,
94 grained wedges, warm-grey rest") and the numbers are in chat.jsx RingPlot. Anything the system draws by hand that stands for a
product visual (a ring, a tick meter, a pace dot, a target, a hover) cites the source line it copies and uses its constants. If it
can't, it uses the real component instead of a drawing.

### Nothing flickers: a moving picture never waits on a decode (Seth, Dec 11)
"Everything in the Moves section is flickering." The films swapped a CSS background to the next strip of frames mid-play, and the
browser painted nothing until that strip was decoded: a blank frame several times a loop, worse on a slower machine. Films draw on a
canvas from images decoded ahead (`img.decode()`), and a frame that isn't ready holds the last one. Still screenshots never show
this: check anything that plays with a real-time recording (Playwright `recordVideo`, CPU throttled 6x) and look for one-frame dips.

### A showcase box holds one idea, big, and rests (Seth, Dec 11)
"Not an actual bento box." Check each box: one moment, at a scale you can read across a room, on a flat colour; if half its content could go and it would say the same, it's too much. Count what moves at once on the first screen: more than one or two is noise. A loop shorter than its rest is too quick. Anything that bounces on a person or a face fails.

### A question lands in the chat, with the code (Seth, Dec 11)
"When you type a question it should go to chat, not to the page … they want the code, not some random layout." In the design system,
K plus a question must open North's chat beside the page with the answer, the thing's real code (from `kit/code.js`, cut at the lines
its README links) and its data as JSON. Check: does Enter ever navigate instead of answering? Is the code under the first answer the
code that draws what was pointed at? Does Download give JSON for data, never a .txt of code?

### The product's timings are the product's (Seth, Dec 14)
"The graph opening and other animations are slightly slower than they should be, it's not as snappy." On Dec 10 open.draw went
from 0.47s to 1.3s so the product's chart draws matched the Components viewer: every chart that draws as something opens (metric
tiles, Company Health, department lanes) slowed by almost three times. A showcase slows its own playback (Slow it down, the
films' speed); it never changes a timing in source/src/motion-spec.js. Check: does open.contentDelay + open.draw still end by
open.expand (0.08 + 0.47 = 0.55)? Did any motion-spec value change in this diff, and did Seth ask for it?

### A film shows the move, and each layer holds only its own part (Seth, Dec 14)
"The moves category doesn't animate and taking apart is all buggy." The films were recorded on a stepped clock that Motion's browser
animations ignored (a tile already open in frame 0, a meeting cut in), and a hidden layer lost its CSS rule to a more specific
"show" (the tile drawn twice when taken apart). After capture-films.js, look at each film's first frames and at every layer alone:
the first frame is the thing at rest, the move is visible in between, and no layer repeats another's content.

### The case page works the same everywhere (Seth, Dec 14)
"Some of the containers aren't clickable and some are so it makes it confusing … the for people and for agents is different than
all the rest. Run through and make sure everything is unified." Before publishing the case page: click every box on the Overview
and in every section (each opens a page, none just plays or does nothing), check each page's header sits at the same spot (x and y
the same as a part's, under Back when there is one), and switch For people / For agents on a section with a box open (the top bar
drives it; the box has no switch or × of its own). Box names are up without hovering.
The Overview is the exception: no header, it's the cover. A move taken apart plays at the product's own speed (slowed, a 60fps
film showed a new frame a quarter as often and stuttered), and its layer films start together at one rate, never nudged per frame.
Every drawn part is an example inside its move (Open, Draw, Read, Ask, Act, Move around); there is no separate Taken apart.
Find (top of the sidebar, /) answers "the buttons" with Button first. A component's page leads with Use it for / Not for / States /
Not designed yet (choose.json); "Use it for" says when to reach for it, never a second description of what it is.

### Light through a word, and who's who on Crew (Seth, Dec 14)
"The shimmer of the titles … the masking is off." A sheen drawn as a copy of the word laid over it leaves the word's dark edge
round the light (the letters look outlined) and white light washes them out. The light is the word's own fill, one layer, and it
is the ink lit (color-mix toward paper), never white. Check it frozen mid-pass. On Crew each team photo runs the page's full width
and its line-up reads left to right the way they stand; pointing at a name or a figure lights both.
Then (same day): "the e is cut off … have the hover just turn down the opacity on all of them, don't have them move up, and have it
appear over the person like in the product … the shimmer is really fast." A fill clipped to the text stops at the element's box, and
a big name's last letter leans out of it (negative tracking): give the fill room on every side (--nmp) and check the last letter. In
a team photo nobody moves on hover: everyone else drops to 30% and the product's card (agents-team.jsx, .agt-card) comes up over
the person, hit-tested on the figure's own pixels. The light through a name passes in about five seconds and doesn't speed up on hover.

### A field's name sits inside it (Seth, Dec 14)
"I want the title of the form field to be inside the container, not outside: it starts big, then once you start typing it gets
smaller and moves to the top left." North's Field (forms.jsx) does this, and moves on the click, not the first keystroke, so the
name never sits on what you type. Check every field: name inside the box, never a label above it; clicked in, the name is up and
clear of the text; filled and left, it stays up; a problem is one line under the box in --alert. Type follows the product's other
inputs: 400 on the desktop, 16px and 500 on the phone. A field captured for the system shows what's typed in it (the capture
copies the value onto its copy; an input's value is not markup).
Then, from Seth's own edit in Figma (North · Form field, the Typing state: "can we update everything to follow this"): radius 4,
a 0.5 hairline in --line on every state, the name up at 10, what you type at 500. A Figma edit to one state is the rule for all of
them, desktop and phone, and for the product and the system; the phone keeps its 11px floor. Check a hairline at 2x: an outline or
a border under 1px rounds up to a full pixel, so it's drawn inset.
Then: "if it's a bigger form it should grow up and down, not going all the way across. I want smart, intuitive UX, not sloppy."
A field wraps and grows down with what's typed (a textarea sized to its text, eased at field.label's timing); it never scrolls
sideways. Check it with an answer longer than the box, in Figma and in the product.
Then: "have the dollar sign the same colour; we'll need percentage; make the icons the height of both title and answer." A prefix or
suffix is part of the answer (navy, same size, no gap), and a leading icon is centred on the name and the answer at 24 (36 was
"too big"). Check an icon
field's hint or error starts where its words do.
Then: "for the errors it should be action oriented. 'Did you mean heather@gmail.com?' Yeah I did, but I have no way of updating
it unless I do it myself." A message under a field is the way to the fix: North's fix is the line itself ("Use …", a tap or Tab);
otherwise it says what to do. Check every line under every field for a verb you can act on.
Then: "the typography of the answer shouldn't be blue but our almost black, and the icons, don't they feel childish." The answer
is #292929 (North's near-black); navy is kept for moves (the fix under a field, the chosen option). No icons in a field: the
name says what goes in. Check a form for navy anywhere that isn't a move, and for an icon that repeats its field's name.
Then: "let's just make that light grey the answer text." The answer is --ink (#545454), the grey of a menu's other options;
the name stays --mute, smaller. Check the answer never goes navy or black.
- A form in a page: does it open where its result lands, and does Esc close only the form (not the page)? (deal page, Dec 14)
- The system page (Dec 14): open every component at 1288 and 1512 wide (node tools/review/audit-system.js): is the content under the
  title on its left edge, at real size, live (hover it: does anything answer)? Is there a frozen copy of a state? Are there titles
  when there's one kind? Then every move: is anything cut off, are hairlines as light as the product's, any stray line or edge?

### The phone in its frame keeps a phone's room (Seth, Dec 14)
- The top bar's buttons sit 21 from the top of the screen, about as far as they sit from the side; at 13 they crowded the
  corner. Every page under the bar starts 8 lower with it, so a title keeps its distance.
- What sits at a sheet's foot (Add to calendar, a sheet's moves) keeps 34 clear of the bottom, the home indicator's room; at 16
  it sat on the edge. The frame has no safe areas of its own, so each of these is set for `.is-framed` in shell.html.
- The frame is Seth's drawing (a flat black edge in a thin grey rim), drawn over the screen; the screen's corner (46) stays
  under the black edge all the way round.

### The system page: everything you open, you can close, and it closes back to rest (Seth, Dec 14)
- A part that opens something (a doc, a routine, a page) opens it in the part's own room with its own close, never full screen
  over the system page with nothing to close it, and never over another version above it. Close the box and the part is at rest
  again: the closed card never keeps an open state.
- A tile or a card that takes you somewhere else (an Overview tile, a move card in a section) needs a way back to where you were:
  it opens as a card that grows from the box with the page already showing through it (nothing blinks, nothing opens twice), Back
  is named for where you were ("Overview", "Lists"), and Back or Esc folds the card back into that box with the page scrolled where
  you left it. One Back, never a walk back through the pages between (a
  component opened from the Overview goes straight back, not to its section first).
- The way back never scrolls away: Back stays at the top left and the page fades out under it as it scrolls, on the page's own
  ground. Never a band of another colour behind it (Seth, Dec 14: a cream band on Foundations' blue was "a hiccup").
- Every box opens from anywhere you can click on it, the live part inside it too (the Overview's Ring).
- An open box stays where it opened: a part that focuses a field near its foot must not pull the section up under the box.
- A box opens and closes as one motion: the box changes size while what's inside fades through, laid out for where it's going
  while it can't be seen. Never a part that shrinks first, or lands and then moves again (Seth, Dec 14: "closing to something and
  then opening to something else").
- Every open part has Reset, on the right of its header: the part fades out, starts over, and fades back in.
- A chat part is the conversation and its chat bar alone, at the page's own width and real size: no conversations beside it, no
  header, no frame, and it never scrolls itself as it opens (Seth, Dec 14: "just a chat bar and the conversation").
- Esc works wherever your cursor is: inside an open part it first closes what the part has open (a sheet, a menu) or lets go of
  the field, and the next Esc goes back.
- A part's script finishes what it starts: a press that opens a menu goes on to pick from it, so the part never rests on a menu
  hanging off the box's foot (Seth, Dec 14: "whats this ... white box in the lower corner", the Google chat part). Closed again,
  it rests exactly as it did before you opened it.
- A part that lives inside something bigger (a chat part in the chat) is the thing on show: it stays lit and everything around it
  steps back to .3, coming up where you point (Seth, Dec 14: "hard to tell the component ... so much around it"). A part taller
  than its view opens at its top, not its foot. No onboarding tips over a part.
- The notes sit on the right for every part, the same everywhere; a wide part is set smaller beside them, not given the notes
  underneath.
- A closed card shows its part whole: nothing cut off at an edge, nothing drawn behind the card's name.

### A routine card is one surface (Seth, Dec 14)
- The whole card is the routine's gradient, as on the phone; no paper panel inside it (a box in a box). Its outlined move
  (Edit) is the outline with no fill, the gradient showing through (Seth, Dec 18: it was cream).
- Editing a routine changes what it is and when it runs (Seth, Dec 14: "a time like once a week or exact time also you should
  be able to edit what the routine is"). Its title becomes "Name", a field in its place; a routine on a clock is How
  often | Day | Time, three of North's menus (Time takes a typed 7:10); one that starts from a moment picks the moment or "On
  a schedule". Never a row of pills for a time. Save is navy and Cancel is an outlined move, never grey text.
- Editing shows what the routine does in full (Seth, Dec 15: "needs to show the description when editing. look at our skills
  and automations … they're much longer"). Every routine has a description written like a skill or a scheduled task: several
  sentences, in your words, in a "What it does" box that grows as it wraps. It never says when it runs or who sees it; those
  are their own fields. The same Name and What it does in every edit: the chat card, the deck review and the Agents page.
- A field's menu opens over whatever is below it (the next version on the system page, the next message), never under it, and
  a long list opens on what's chosen and takes your typing at once.

### One edge for every page's header (Seth, Dec 14)
- Every page of the system page puts its Back, its name and its description on one left edge, the gutter, at every window size:
  a section, a move, a foundation, a part opened from its section, a page opened from an Overview card. An open part's column
  starts on the gutter too; centred, a wide window put the Field part's name 264px right of the Back above it while the Ask
  move's sat on the gutter ("a simple placement of titles and description text can't match up"). `tools/review/case-align.js`
  checks it across every kind of page at 1288 and 1680; it runs before every publish.
- A part shows every state its notes list, each as a version (the Field: empty, clicked in, filled, longer, error, with a hint),
  never one example above a blank page.
- A part never takes the focus while it sits closed: a chat part that focused its bar on load scrolled the Chat section 144px
  and hid its name under the top bar.
- What a move shows is filmed from the product (capture-films.js), never drawn: the Ask bubble was a drawn bubble over a crop
  of an old Dashboard screenshot, and the chart sat cut off in the corner.
- Opening or closing a part, what's inside never moves once you can see it (Seth, Dec 15: "a jump when coming into place and
  settling"). It's framed for where it ends while it's faded out, held still on the page while the box grows or shrinks around
  it, and nothing else (a refit, a late layout of its versions) places it until the box has landed. `tools/review/case-motion.js`.
- One scrollbar in view at a time (Seth, Dec 16: "this weird bug with two scrolls"): the page draws the product's hairline
  and the panels beside it scroll without a bar, as the product's sidebar and side panels do. Look with the bars drawn: headless
  Chromium hides them, so a screenshot never shows the bug. `tools/review/case-scroll.js`.
- Closing a part fades it off where it is; it never shrinks back into its slot (Seth, Dec 15: "closing it still pops back into
  place. when it closes it can just fade off cleanly"). Everything that belongs to the open page (its Back too) fades with it, and
  the card comes back in its own place on its own paper: a slot never shows empty or in the grid's grey. Back from a page opened
  on the Overview fades the whole page out (its side panel and play bar too), then the Overview in; nothing of the page stays
  behind to pop off after (Seth, Dec 15: "everything closes except this part"). Opening one from the Overview, the card grows
  over the whole page, side panel and play bar included, and the Overview keeps its width while it does (Seth, Dec 15: "the
  right side popping on when opening and its not all together").
- One transition (Seth, Dec 15: "Put every open and close through a single function that knows all the regions of the page, so
  nothing can be left out"). A page is its stage (header, Back, what's on it), side panel and play bar, and every open and close
  moves all of them together, through `turn()` on the system page: a page fades out and the next fades in; a card grows over
  all of it; a part opening or closing takes its Back and side panel with it. A region that appears, disappears or changes on
  its own is a finding, and so is one that moves once it's seen: more than 1.5px once it's in, or a jump of more than 6px as
  it fades in (a section under an open part dropped 32px as Back left). `tools/review/case-turns.js`.
- One transition in North itself (Seth, Dec 15: "bring the one transition and the jump check into the North prototype,
  starting with how chats and files open on desktop"). Every page, Ask North, ⌘K, conversation and file page comes and goes
  through `turn()` (source/src/turn.js): out, the change unseen, in. Findings it fixed: the chat vanished and the page popped on
  (Ask North to a page); the page vanished under a chat still fading in (⌘K); a conversation switched in place with its composer
  snapping 400px; a full file squeezed the talk into a one-word column as it slid in, and Esc stepped it down instead of closing
  it; a file beside the talk jumped the talk 57px left; an empty composer grew 22px when its hint wrapped; a file page folded
  back over its row's words; a heavy file landed all at once. `tools/review/north-turns.js`.
- Responsive, never one window size (Seth, Dec 15: "it needs to be responsive"). Every page works from a small laptop (1024) to a
  big monitor (2560): the page stops growing at 1440 with its side panel beside it, and the rest of a big screen is paper, never
  a part sitting small in a box a screen wide or notes at the far edge; under about 1180 an open part's notes go under it, never
  squeezing it to half size beside them. The checks run 1024 and 2560 by day, every width overnight.
- The system page's chat has no subject (Seth, Dec 15: "i think we remove the subject for this. and just have them type ...
  they will have that feature in north"). K opens the chat and you type; nothing is taken from under the pointer (every pixel
  on these pages is some box, so a plain question was always answered about one). A question that names a part is answered from
  that part's code, and "it" keeps to the last part named. Asking about the thing you point at is North's own move, in the product.
  K, or ⌘K from anywhere, opens it the way North's own chat opens: a plain bubble at the pointer (one line, no subject) that
  grows into the chat when you ask; with the chat open, its bar.
- The system's chat answers real questions (Seth, Dec 15: "i want to make sure chat can answer actual questions"). Whatever
  you ask, North is given the whole system: what it is, how to use it in your own product (agents.md, the same guide agents
  read), every component with when to use it, the rules, every token and timing, the moves and the crew. A part you name adds
  its own words and code; a part counts as named when more than half its name is in the question. `tools/review/case-ask.js`.
- In North, only K points (Seth, Dec 15). ⌘K, the Ask row and typing anywhere are a plain question; with K your words decide
  (a question about something else lets the chart go as you type), the first letter pins the bubble, and Backspace in an empty
  field drops the subject. DESIGN-RULES.md "Asking".

### The phone's team pages: nothing cut off, nothing touching, every row goes somewhere (Dec 15)
- Long content is cut with an ellipsis and the rest is one click away: the tile or row it's in opens it whole (no tooltip of its own),
  or on its own a click shows it in North's tooltip (LongText). lint.js "cut with no way to the rest" (Seth, Dec 17).
- A chart's labels never overlap: at a phone's width every other week shows, counted from now. lint.js "chart labels overlap".
- A tile on a team's page doesn't repeat the team ("GRR", not "Customer Value GRR").
- Every row opens something; one with nothing of its own asks North about it. Tap every kind of row before calling a page done
  (lint.js team area opens a tile, a breakdown, a chart's week and the faces).
- A thumbnail of a slide inside a button is left-aligned: the button's centring otherwise rewrites the slide.
- Focus, active and selected never draw a stroke: put the cursor in every box and pick every row; no edge appears, darkens or
  changes colour (Seth, Dec 16: "this should never ever happen"). `node tools/review/focus.js` checks the fields.
- On the phone, open every kind of page (a number, a goal, a full chart, a breakdown, a meeting) and ask: does it breathe? Name and
  what it is together, then grouped steps (close inside a group, clearly further between groups, never a hole); a list's heading
  one row naming its figure, its total as a sum row at the end; nothing boxed that a row on a hairline would carry (Seth, Dec 16).
- Open every layer you added (a tooltip, a menu) and look at it in place: is it the product's own (find it before making one),
  and is all of it on top? (Seth, Dec 16: "is this our tool tip and it appears behind".) lint opens the title's tooltip and
  checks every point of every open layer.
- Is any word next to a number something the chart beside it already shows ("Behind" over a bar short of its plan)? Cut it.
- Compare the same part across every page you touched: a key, a one-line row, a section gap. If it's centred, 52px or 28px on one
  page, it is on every page (Seth, Dec 16: "why am i going through so much nitpick that should've been caught"). lint checks keys
  centred, one-line rows ≤ 56px and level, and no gap over 48px.
- Can you tell what you're about to open? Where many things are drawn small (a heatmap), a tap reads it out first.


### A routine (Seth, Dec 15)
- North offers a routine as the card alone: no message over it repeating the card's first sentence ("third Monday you've asked").
- A routine that's on shows what it made on its card (this week's draft, the file's own picture, opening full on a click), never
  a button to go and see it. Its title is underlined and what it does is the title's tip, not a paragraph under it. Its one move
  is something to do with what it made ("Share in the sync", Home's own move for that doc), with room under it.
- Turn off is never on a routine's card (Seth, Dec 15: "turn off should never be the main cta"). It's on the routine's page in
  Agents (On | Off), or said in the chat ("turn this routine off"). lint.js checks routines.jsx.
- The phone's offer has desktop's moves: × in the corner, Approve at its own width, Edit beside it as the outline with no fill (never "Edit it"); editing happens on the card.
- A page needs no eyebrow that repeats a heading on it ("North · All 10" over a list headed "All 10").
- Meaning (Seth, Dec 16: "thinking through what we are actually showing them and how to contextualize everything"): for every number
  on the page, say aloud what it is (actual, so far, forecast), compared to what, over what period, and how the chart and the list
  under it connect to it. If you can't, the page doesn't either. DESIGN-RULES "Every number carries its context".
- A new page starts from how the best products do that exact page (Seth, Dec 16, Settings: "this page was lazily put together. do
  research on what Claude does and other products"). Before building, look at two or three of them (Claude, Linear, Notion,
  Ramp, the phone's own Settings) and write in the file's head what was taken from each; then push one moment past them that only
  North has. A yes/no is a toggle, not a menu; an app has its mark; a status every row shares is said once. Take their ideas, not
  their volume: a grid of toggles (Linear's channels) is "toggle craziness" (Seth); keep only the choices someone really makes.
- Type never grows as the window narrows: a narrower window has the same type or a step smaller, never bigger, while its pictures
  and columns shrink (Seth, Dec 18). Captions under pictures that shrink step down with them before they cut (lint 34).
- A control that wraps onto its own line starts at the line's left, under what it sat beside; it never keeps its right-hand place
  alone on a new line (Seth, Dec 18: the calendar's Day/Week/Month).
- A meeting's Decided holds decisions only: never a task from the same meeting again, and an agenda line never repeats the
  summary above it (Seth, Dec 18: "a task isn't a decided").
- A card leads with what you'll do or get by opening it (the goal, the decision, the answer), not with who is in it; people and
  context are its detail (Seth, Dec 18, the Practice cards: "what is the goal of each rollplay?").
- A tappable row's right edge says what the tap does (a move, navy) or a status the reader knows; never a system's internal label
  such as a pipeline stage ("Contract out", "Proposal") (Seth, Dec 18).
- Below 960 the desktop is the desktop with its sidebar folded to the rail; nothing from a retired UI (a bottom bar, an old menu, a
  phone layout) may draw at any width. A page narrower than a laptop's re-lays out by its own width (`@container pg`), never by
  the window's, and its type never grows (Seth, Dec 18: "9 is old ui").
- A skinny list (a board's list under 300 wide) keeps each row's name and what it is; the right side (a date, a status, a figure)
  steps out, since the detail beside it says it (Seth, Dec 18).
- A card's moves sit on its one inset: as far from its bottom as from its left (and from the paper above a foot). A chat card's
  buttons are the chat's (32 tall, 13px), never bigger than the words they sit under (Seth, Dec 18, twice now on the routine).
- A card's ×'s stand in one column: its close is laid out like its rows' × (the last thing on the title's row, the same inset), so
  they line up by construction, never by a matched number. A card's row clears its hairlines (its words 8+ from each line), and a
  face is round: a row's padding never reaches the face inside it (Seth, Dec 20, the plan rising on the phone: "this is really
  tight and the x's dont line up"; lints 41-43).
- **A list's buttons are one width** (Seth, Dec 20: "can we have the buttons be the same width. and just set the rule"). The move at the end of each row, down one list, is as wide as the widest of them, on one right edge, words centred; the list measures its own (eqw.js). A button says its move in a word or two. Lint 45.
- **The thing is the hero of its own page** (Seth, Dec 21: "the deck should be the hero. especially if there aren't any comments"). On a file's page the work itself (a slide, a chart, the paper) is the biggest thing on screen; what's said about it (comments, a composer) sits under or beside it at a reading width and never outweighs it, least of all when it's empty.
- **One Back, one line of fold icons** (Seth, Dec 21: "it should be one back arrow"; "why aren't these aligned the collapse icons"). A page has one Back arrow, top left, the same glyph everywhere (files.jsx DocHead .fm-pback); anything opened inside the page (a visual big) goes back through it, never its own arrow. The sidebar's fold icon and every head's icons sit on one line (every head is the page head's 64px). The chat's field has the message column's edges.
- **The work is the work** (Seth, Dec 21: "this chart doesn't make sense"). A job that made something opens on the thing it made (the visuals, click one to see it big), never on a goal chart in its place; its header is the work's own name, no agent name or face; no "Done" when it's done; no "ask me anything" line over a bar that says it.

### After the move, and behind the other doors (Seth, Dec 20 evening)
- A new row says what it is in its own words: the thing and who asked, never a count of things ("2 tasks from Marketing weekly"
  said nothing: "whats this"). Before making a row or a card, find the one North already draws for the same kind of thing and use
  it ("why aren't these cards": the phone's stack already had the card).
- After a move lands somewhere else (handed off from the chat), look at every page that showed what moved: nothing there says it
  again ("is this left over": Your Day kept a line per call after the chat's report said the same).
- When a page's idea changes, ask its question in the chat too ("What do I need to do today?") and on the phone: the answer is the
  page's, in the page's counts ("this screen is old ux").
- A move says its move in a word or two; a choice of two names what each does ("Let Caleb" / "Keep it", never "Hand off" beside
  "Keep it", which left Seth asking what either meant).

### Choices, moves and what's opened (Seth, Dec 21)
- **Picking between options on the phone** ("we need this to be a carrosell ... and a button that pick this one"; "no no just a back
  and have it slected with a check mark"): one option whole at a time with the next peeking, each named by its own title (never an
  internal label like "One ask"), no count, one button that picks the one in view; picked, it takes a check and nothing else moves:
  no auto-close, no status flip, Back is how you leave.
- **A page's move is where the hand is**: on the phone at the page's foot (the task page's build), and a page whose job is that one
  move keeps only the move there, no ask bar under it ("the scroll will be so tight"). On desktop it ends where the content it heads ends.
- **The system's parts, not a copy**: before drawing a toast, a sheet or a button on one surface, use the one the system has ("shouldnt
  we use the same toast as the system").
- **What you open is on top**: a menu, the sidebar brought out over a narrow window or a page over a conversation is the top thing
  where it's drawn, and opening and closing it goes through turn() (lint 52; north-turns' "a finished job").

### Light, and what answers you (Seth, Dec 22)
- **Use the light North has** ("i like how the shimmer of the ask north is"): before drawing a new glow, tint or shimmer, look for the one
  North already uses for that feeling. Pale aurora colours on a surface read as "unicorn kids": a surface's light is its own blues.
- **A surface isn't a word**: a lit band crossing a card is "a streak" at any speed. On a surface the texture itself moves: big, soft, random.
- **What North offers comes alive, a plain row just lights**: the hover says which it is, and the whole thing answers, never only its button.
- **Look at every state of what you add** ("do you find this spacing weird"): both groups folded, one of them empty, the list long.
- **The number says what it counts**: a bare figure beside a name (a team's 75) needs its unit or its comparison within reach.
