# HorizontalBars

Ranked rows, each with a 14-tick meter and its value; or segments as bars against one mark.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **TickRows** (`source/src/chat.jsx`): `rows: [[label, value, shown], …], colors(row, k)`
- **Segments** (`source/src/open-charts.jsx`): `rows: [[name, value, share]], scale, fmt, tick, tickLabel, color`

## How it behaves

- Rows are 0.5 line apart, full width; hovering a row dims the others.
- Lit ticks carry grain; empty ticks are paper with a 0.5 line.

## Off the rules today

Fix these in the component and the app and this card change together.

- Segments: the second bar is a lighter tint of the first colour, so two segments read as one hue.
- Segments' share wraps to two lines at this width.
