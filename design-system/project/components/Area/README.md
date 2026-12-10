# Area

A running total through the period against its pace, with checkpoints and a projection.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **LogosArea** (`source/src/visuals.jsx`): fixed data today

## How it behaves

- Solid navy area with grain; checkpoint stems with their value; the projection dotted.

## Off the rules today

Fix these in the component and the app and this card change together.

- The projection and today are coral (coral is target or pace only).
- Axis labels are uppercase ('OCT 6'), unlike every other chart.
- Doesn't take props yet.
