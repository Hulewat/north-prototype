# North: design rules

The project rules that the `craft-check` and `flow-audit` skills read before checking anything. They win over the skills' defaults. Keep them current: when Seth makes a call, it goes here.

## Check as
- **Beyonce only.** Sam's seat is out of scope.
- **Desktop first.** Measure at 1440×900 and 1280×800. Phone is parked: don't check or change it unless asked.

## Build and verify
- Build: `cd source && node build.mjs && cp dist/north-home.html ../index.html`
- Open `index.html` locally in Playwright (`#your-day`, `#dashboard`). Wait about 3s for the first paint.
- Publish over the same artifact without asking, then commit and push to `main`.

## Anchors (derive every position from one of these)
- The page frame (`.main`) and the top bar's bottom edge.
- Content padding: 50 / 43 / 40 / 33, from wide to narrow.
- The greeting's left edge (x265), which every left-aligned block lines up on.
- The gap below a pane matches the gap above it.

## Type and space
- Inside a block: 14 and 13px only, weights 400 and 500. The only larger type is the page's one title, set in medium, not bold.
- Craft comes from room and restraint (the Glass lesson), not from size or weight.
- Lists: compact rows on hairlines, faces 24–28px. Don't use a card where a row will do.
- Leave generous gaps between groups and keep gaps tight within them.

## Colour means something
- Navy: the primary action. Only one navy action is in view at a time.
- Salmon means a target or something live. Dark red means behind. Green only for good news.
- No pills. No strokes, and no coloured side bars, to show selection or type.

## Motion
- Nothing pops on. Every new view, title or label animates in.
- Related motions happen in the same beat; a delayed follow-up reads as wrong.
- Hover grows from the cursor point, like the sidebar's. A hover panel or dropdown grows out of its own element: opaque, on the same surface, above everything under it.
- Selection animates in place where it was clicked. It never slides over from the previous item.
- Moving from small to big (a docked chat going full screen) grows the same surface. It never pops into a different container.
- Check frames at 0, 100 and 300ms, and when settled. Look for see-through layers, jumps and flicker.
- Simplifying keeps the expressive motion: morphs, cascades, rolls.

## Controls
- Text actions in navy (like "Move Sam back") are often preferred to buttons. Buttons are fine where they fit.
- Action buttons in a list or panel share one right edge.
- Esc, and a click anywhere outside, close every open state.
- The tuning panel is hidden on load and in shared links, and opens with **D**.

## Data
- Every number traces to the story data. Invented figures are marked as samples.
- Progress comes from the real job state (step i of n, %), never from a decorative bar.
- Charts show detail on hover, and get no view toggle when there's only one view.

## North's moments (where to push past average)
- Agents do your part, and you watch them work live.
- Drafts come from you and stay private until you send them.
- Routines are offered in context, at the moment they would help.
- Deals are scored.
- Your meeting tasks reach you as cards. Done goes back to whoever asked.
- Ask (⌘K) knows what you're hovering over. Voice is the same Ask.

## Compare against
Linear's inbox, Superhuman, Slack's sidebar, Glass, Ramp, and Notion AI.
