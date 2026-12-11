# Button

A move you make. One look, two sizes:

- **In a group** (a card's tray, a row's moves, a draft's Send and Discard): 32 tall, 13/500, radius 6. The main call is filled navy and sits on the left; the others are outlined (`shadow-ring`). Buttons in a group sit 8px apart and never touch.
- **A card's or answer's one call**, standing alone: 38 tall, 15/500, radius 6.
- **Inside a row**, where a button would shout: a text move (navy words, no box).

Rules:

- A button is one line, always. If it doesn't fit, shorten the words; it never wraps.
- At most one filled navy button in view. Never grey-filled. In a list, every button ends on the same right edge.
- Name the move in two to four words, sentence case ("Draft email to Ray").
- Two calls at most on an opened card; anything else is said to North (K).

## Text move

The button's third kind: navy words that act, for actions inside a row where a button would shout. `navy`, 14, 500, no box; the `hover` fill on hover. Several sit together on the row's right edge ("Draft email", "Call"). Use one where the action is one of many on a page; a filled or outlined button for the page's one move.
