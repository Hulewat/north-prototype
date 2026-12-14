# EmailField

The field, for an email. Lowercase and no spaces as you type. After the @ your company's domain is a Tab away, and a slip in a common domain gets fixed the same way: the line under the field is the fix ("Use heather@gmail.com"), a tap or Tab.

This card is the product's own Field (`source/src/forms.jsx`), live: type in it. Names, people and numbers are North's own stand-ins.

## Components

- **Field** (`source/src/forms.jsx`): `label, value, onChange, kind (text · email · phone · amount · percent · select), domain, options [{v, label, em}], hint, error, multiline`

## How it behaves

- `kind="email"`, `domain` is your company's (fello.ai).
- Not finished when you leave it: it says what's missing ("Add the end of the address, like .com.").
