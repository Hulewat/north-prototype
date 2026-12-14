# AmountField

The field, for money and percentages. The $ sits in front and the % right against the number, both part of the answer: same colour, no gap. Commas go in as you type and the figures line up; 40k and 1.2m become 40,000 and 1,200,000.

This card is the product's own Field (`source/src/forms.jsx`), live: type in it. Names, people and numbers are North's own stand-ins.

## Components

- **Field** (`source/src/forms.jsx`): `label, value, onChange, kind (text · email · phone · amount · percent · select), domain, options [{v, label, em}], hint, error, multiline`

## How it behaves

- `kind="amount"` or `kind="percent"`. Tabular figures.
- The $ and % show once the name has stepped up.
