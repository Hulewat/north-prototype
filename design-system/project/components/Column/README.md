# Column

One value per period: months against a target, or weeks at any count. The live period is lighter.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **MonthlyBars** (`source/src/open-charts.jsx`): `vals, lo, hi, ticks, tgt, tLabel, color, fmt, valFmt, better`
- **Bars** (`source/src/open-charts.jsx`): `cols: [{parts:[[value, colour]], soft, lab, tip}], hi, ticks, now, onPick`

## How it behaves

- Bars have 3px top corners and grain; a 0.75 paper line cuts through each bar at every gridline.
- Hover: the column stays, the rest drop to 45%, the tooltip rises from the bar's top (first and last align to their outer edge).
- The target is a dotted coral line with a dot; its label finds a spot that doesn't sit on a bar.

## Off the rules today

Fix these in the component and the app and this card change together.

- The target label is 11px coral text (coral is below text contrast).
- Month labels are #535353, not a token.
