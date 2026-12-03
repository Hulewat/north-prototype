# North prototype

Before any UI change or review, read [DESIGN-RULES.md](DESIGN-RULES.md). Its rules win over defaults. The engineering spec is [HANDOFF.md](HANDOFF.md).

## Before any publish that touches the phone
1. Run the free checks (scripts, no model cost): pills, control weights, alignment, the 4px-label check.
2. Shoot only the areas the change touched: `node tools/review/shoot.js <dir> work` (areas: chat, day, dash, work).
3. Hand those screenshots, `DESIGN-RULES.md` and `tools/review/REVIEW.md` to a fresh reviewer agent that never saw the work.
   It reviews as Seth would ("would Ramp ship this?"). Fix every finding before publishing, and tell Seth what it caught.
4. A full review of every screen (no area given) only at milestones or when Seth asks: it costs about 80-100k tokens.
5. Every new correction from Seth goes into `tools/review/REVIEW.md` as a question, the same turn.

