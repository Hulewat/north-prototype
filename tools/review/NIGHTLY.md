# Overnight: check, fix at the source, report

Runs every night as the scheduled task "North overnight" (Seth, Dec 14: "a nightly thing of checking and fixing so I can look
in the morning"). Seth reads the report in the morning. It fixes what's broken or has drifted from the current idea, and lists
the rest. It never changes an idea or makes a taste call, never pushes to main, and never publishes to the live links (the
prototype, "North, taken apart", the Components viewer).

## 1. Start
- Pull main, then make the branch `overnight/YYYY-MM-DD` from it.
- Read CLAUDE.md, DESIGN-RULES.md, tools/review/REVIEW.md and tools/review/BACKLOG.md.
- Read what changed in the last day: `git log --since="26 hours ago" --stat origin/main`, and any REVIEW.md lines added in it.
  Those are where an idea changed and an older copy may still carry the old one.

## 2. Rebuild everything from the product
- `tools/ds/refresh.sh`. It re-records every card, chat preview, film and rule picture from the live product, so the system
  page shows the current idea, not one from weeks ago. Commit what it rewrites.

## 3. Check all of it
- `node tools/review/lint.js` (every area).
- `tools/review/serve-case.sh`, then `node tools/review/case-smoke.js --all` and `node tools/review/case-align.js --all`.
- Drift: for every component changed in the last day, find every copy ("When a component changes, change it everywhere" in
  CLAUDE.md: the desktop component, its phone twin m*.jsx, the Agents page, ds.jsx, the hand-drawn scenes and glyphs in
  design-system/case/index.html, the words in parts.src.json and the READMEs). A copy that still shows the old idea is a finding.
- Leftovers: what an old idea left behind (a component nothing renders, CSS for classes nothing uses, a part whose words describe
  the old behaviour). List them; remove one only when certain nothing uses it.
- Copies: list everything North draws in more than one place (a component with a phone twin, the same function name in two
  files, a colour typed as a hex instead of its token, a scene on the system page drawn by hand instead of recorded). Keep the
  list in BACKLOG.md under "Connect" with a count, and report if any count went up. Don't merge components overnight: what's
  shared and what stays phone-only is a design call, done in the day.
- REVIEW.md: walk its rules against the pages changed in the last day. This is a reading, a few minutes, not the 10-minute
  screenshot review.

## 4. Fix at the source
For each finding:
- Ask why it broke and where else the same cause lives. Fix the cause once, where it's shared (the component, the token, the
  one function that places things); never a nudge in the one spot it showed up. Say the cause in the commit message.
- Fix it everywhere it's drawn.
- If a script could have caught it, add the check (lint.js, case-align.js or case-smoke.js) so it can't come back.
- Leave alone anything that needs Seth's taste or changes an idea: wording he chose, a layout he picked, a feature to add or cut.
  Put it in BACKLOG.md under "Needs Seth" as a one-line question.
- Take the BACKLOG.md "To fix" items too, top first.
- After about three hours, start nothing new; what's left goes in the backlog.

## 5. Prove it
- Run every check in step 3 again. Each passes, or the failure goes in the report.
- A before and after screenshot of every fix, at 1288 and 1680, read before it goes in the report.

## 6. Hand it over
- Commit to the branch and push it. Never push to main; never publish to a live link.
- BACKLOG.md: fixed items move to "Done overnight" with the date; new ones are added. Commit it on the branch.
- The morning report: one HTML artifact, "North overnight", updated each night at the same link (its URL is at the top of
  BACKLOG.md: read it, then publish to that same URL). It says, in this order: what needs Seth (each a one-line
  question), what was fixed (the cause, where, before and after), what the checks found, and "Say 'ship overnight' and it's
  merged and published."
- A push notification to Seth, at most four lines: how many fixed, the most important one, how many need him.

## Shipping it (in the day session, when Seth says "ship overnight")
Merge the night's branch into main, rebuild, run the checks, and publish as CLAUDE.md says.
