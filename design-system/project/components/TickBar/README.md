# TickBar

Progress to a goal in ticks: what's done and what each part adds, with the rows under it.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **TicksPlot (via ChatVisual kind "ticks")** (`source/src/chat.jsx`): `c: {fill, goal, rows: [[label, share, shown], …]}`
- **BookedTicks** (`source/src/visuals.jsx`): fixed data today

## How it behaves

- 55 ticks, 9 wide, 96 tall in a 723 frame; rx 1; grain on lit ticks; paper + 0.5 line when empty.
- Hover spreads from the tick under the cursor across its row's stretch.

## Off the rules today

Fix these in the component and the app and this card change together.

- Lit ticks run a coral → purple → teal ramp, so rows share colours and coral is decoration.
- BookedTicks shows real October data; it doesn't take props yet.
