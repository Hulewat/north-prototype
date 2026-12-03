# North prototype

Before any UI change or review, read [DESIGN-RULES.md](DESIGN-RULES.md). Its rules win over defaults. The engineering spec is [HANDOFF.md](HANDOFF.md).

## The review, once per round (not every publish)
Cost matters: screenshots and scripts are free; a reviewer reading images is not. So:
1. Every publish: the free checks only (scripts): pills, control weights, alignment, the 4px-label check.
2. Once per round of changes, before handing back to Seth: shoot only the areas the round touched, at 1x
   (`node tools/review/shoot.js <dir> work,day`; areas: chat, day, dash, work), pack them into contact sheets
   (`python3 tools/review/sheets.py <dir>`: 6 to a sheet; the reviewer reads the sheets, not each shot), and hand those, `DESIGN-RULES.md`
   and `tools/review/REVIEW.md` to a fresh reviewer agent (a smaller model) that never saw the work. It reviews as Seth would
   ("would Ramp ship this?"). Fix what it finds, and tell Seth what it caught. The first run, reading 16 single shots, cost about 100k tokens (each read re-sends what came before); sheets cut that to roughly a quarter.
3. A full review of every screen only at milestones or when Seth asks (about 25-30k tokens at 1x).
4. Every new correction from Seth goes into `tools/review/REVIEW.md` as a question, the same turn.
