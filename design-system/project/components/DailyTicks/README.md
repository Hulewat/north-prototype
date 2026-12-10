# DailyTicks

A value per day as thin ticks, with the day something changed flagged; the flag follows the pointer to read any day.

This card is the product's own chart component, fed stand-in data: what you see is what the app draws.

## Components

- **TrendPlot (via ChatVisual kind "trend")** (`source/src/chat.jsx`): `c: {series, mark: {at, label}, rows}`

## How it behaves

- The flag is the tooltip: one marker, one behaviour.

## Off the rules today

Fix these in the component and the app and this card change together.

- The ticks are a lavender → purple → ink gradient (no gradients).
- The event flag is coral (coral is target or pace only).
- Day and value labels are fixed ('Oct', $K) in the component.
