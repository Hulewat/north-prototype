# Field

Its name sits inside the box. Click in and the name steps up and shrinks (14 to 10), out of the way of what you type, and stays up while anything is in it. A longer answer wraps and the box grows down with it, never runs off sideways.

This card is the product's own Field (`source/src/forms.jsx`), live: type in it. Names, people and numbers are North's own stand-ins.

## Components

- **Field** (`source/src/forms.jsx`): `label, value, onChange, kind (text · email · phone · amount · percent · select), domain, options [{v, label, em}], hint, error, multiline`

## How it behaves

- A navy tint at 4.5% (7.5% while you're in it), radius 4, a 0.5 hairline in --line on every state. The hairline is the edge, never the focus signal.
- The name steps up on the click, not the first keystroke: `field.label`, 0.2s ease 0.32, 0.72, 0, 1. Growing uses the same timing.
- What you type is 14 and 500, in #292929; on the phone 16 and 500, so the page never zooms. The name steps up to 10 (11 on the phone).
- Grey (--mute) describes the field; the answer is North's near-black, #292929 (as its answers in the chat). No icons: the name already says what goes in.
- A line under the field always leads to the fix: North's own fix is the line itself (a tap, or Tab); otherwise it says what to do.
