# Ring

Parts of a whole as a ring of wedges with a key; rates against goals; a score.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **RingPlot (via ChatVisual kind "ring")** (`source/src/chat.jsx`): `c: {whole, parts: [[label, value, colour, owner]], rest: [label]}`
- **WinRings** (`source/src/visuals.jsx`): fixed data today
- **ScoreRing** (`source/src/health.jsx`): `score, size, n, track`

## How it behaves

- 94 wedges from twelve o'clock; the rest is #f3f1ef; hovering a part or its key row grows its wedges and dims the rest.

## Off the rules today

Fix these in the component and the app and this card change together.

- The key uses round dots (key markers are squares).
- WinRings draws the goal in coral as a data ring, with 48px coral text.
- ScoreRing's ticks shift through two blues.
