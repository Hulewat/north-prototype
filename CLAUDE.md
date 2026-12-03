# North prototype

Before any UI change or review, read [DESIGN-RULES.md](DESIGN-RULES.md). Its rules win over defaults. The engineering spec is [HANDOFF.md](HANDOFF.md).

## Checking the phone before a publish (fast and free)
1. `node tools/review/lint.js <area>` (areas: chat, day, dash, work; about 40-60s, no model, no screenshots). It reads the page
   and flags Seth's corrections that a script can test: thin controls, grey moves that look disabled, pills, white boxes with
   an edge, text under 11px, more than one move on a card, a name said twice, dividers that stop short. Fix every finding.
2. Then the judgment questions, done by me on what I changed (no tool, a minute):
   - Can I act on it, and do I see the thing before I OK it?
   - Does it open the same way as its neighbours (slide in, Back top left)?
   - Is anything said twice, or on another screen already?
   - Is every small line earning its place?
   - Would Ramp ship this screen as it is?
3. The screenshot reviewer (`tools/review/shoot.js`, `sheets.py`, a fresh agent with `REVIEW.md`) only when Seth asks for it.
   It takes about 10 minutes and real usage, so it is never part of the routine.
4. When Seth corrects something: if a script could catch it, add a check to `lint.js`; either way add it to `REVIEW.md`.
