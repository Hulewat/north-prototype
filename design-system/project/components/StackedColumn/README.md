# StackedColumn

Parts of each period, stacked bottom up, each part its own colour; or gains and losses, with losses dashed above.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **Bars** (`source/src/open-charts.jsx`): `cols[i].parts: [[value, colour], …]` bottom up, a key under it
- **ByKind** (`source/src/open-charts.jsx`): `data: [[new, expansion, churn], …]` (labels and colours fixed today)

## How it behaves

- Parts are separated by 0.75 paper; the top part carries the 3px corners.
- The key sits under the chart; the tooltip lists the parts top down. Where its names don't fit on one line (a phone), a name
  takes the next line whole.
- The period labels never touch: where the columns are too close for every one (a phone), every other one shows (or every third),
  counted from now; the column under the pointer shows its own and its neighbours step aside.
- A click opens a column; on a phone a tap does, with no hover first.

## Off the rules today

Fix these in the component and the app and this card change together.

- Marketing's weekly chart uses five channels with three off-token colours (#8fa3b8, #c3b5ee, #d9d4ce) and two tints of one hue.
- ByKind's labels and colours are fixed in the component (not props yet).
