# SelectField

The field, for a choice. A chevron says it opens a menu. Open, the field becomes the top of North's menu and the options grow down out of it: the chosen one navy, name and figure, the rest dark grey at one weight; a quiet figure on the right. A long list narrows as you type, by name or by code.

This card is the product's own Field (`source/src/forms.jsx`), live: type in it. Names, people and numbers are North's own stand-ins.

## Components

- **Field** (`source/src/forms.jsx`): `label, value, onChange, kind (text · email · phone · amount · percent · select), domain, options [{v, label, em}], hint, error, multiline`

## How it behaves

- `kind="select"`, `options=[{v, label, em}]`. Arrows move, Enter takes, Esc closes; a click elsewhere closes.
- The menu is the product's (`menu.open`, 0.62s ease 0.16, 1, 0.3, 1): paper, radius 8, a 0.5 edge, the menus' shadow, 32 rows, the hover that grows from the pointer.
- Dates open North's date picker (daterange.jsx), not a list.
