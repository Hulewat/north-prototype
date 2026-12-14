# PhoneField

The field, for a phone number. Formats as you type, from anything pasted. It starts at +1; type + or paste a number with its code and it becomes that country, written its way. Tap the code to pick a country. Short, it says how many digits are missing.

This card is the product's own Field (`source/src/forms.jsx`), live: type in it. Names, people and numbers are North's own stand-ins.

## Components

- **Field** (`source/src/forms.jsx`): `label, value, onChange, kind (text · email · phone · amount · percent · select), domain, options [{v, label, em}], hint, error, multiline`

## How it behaves

- `kind="phone"`; the value is stored as "+<code> <number>" ("+1 (813) 555-0119", "+44 20 7946 0958").
- The code is part of the answer (same near-black). Tapping it opens North's menu of countries, grown out of the field. Backspace on an empty number goes back to +1.
