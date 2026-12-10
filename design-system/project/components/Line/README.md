# Line

A value moving through time: monthly on a zoomed axis, this month against its pace, or two lines against pace with their numbers beside.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **MonthlyLine** (`source/src/open-charts.jsx`): `vals, lo, hi, ticks, tgt, tLabel, color, fmt, valFmt, unit, better`
- **PaceLine** (`source/src/open-charts.jsx`): `start, tgt, now, lo, hi, ticks, color`
- **ExpansionLines** (`source/src/visuals.jsx`): `d: {book, goal, max, ticks, today, big, sub, target, rowsK, label}`

## How it behaves

- The ground under a line is 0.5px stripes every 4px at 40%, never a fill or gradient.
- Pace is a solid coral line from the start to the target's dot.

## Off the rules today

Fix these in the component and the app and this card change together.

- The pace line and the 'pace by now' figure are coral text and lines at more than one weight.
