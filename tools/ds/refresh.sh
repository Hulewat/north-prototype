#!/usr/bin/env bash
# One command after ANY UI change, before publishing: rebuild the prototype, rebuild the design system's chart bundle, and
# re-capture every card and chat preview from the live product, so nothing in the design system shows an old version.
#   tools/ds/refresh.sh [--films] [design-system project dir, default design-system/project in this repo]
# --films also re-captures the moves' films and the Overview's bento clips (20+ minutes, and every one comes out new, so a
# publish re-uploads ~70MB). Only the overnight run passes it; a day refresh keeps the films it has (Seth, Dec 15: a publish
# took 5 hours).
set -euo pipefail
FILMS=0; ARGS=(); for a in "$@"; do [ "$a" = "--films" ] && FILMS=1 || ARGS+=("$a"); done
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; PROJ="$(cd "${ARGS[0]:-$ROOT/design-system/project}" && pwd)"
export DS_TMP="$(mktemp -d)" NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}"
cd "$ROOT/source" && node build.mjs >/dev/null && cp dist/north-home.html ../index.html
node build-ds.mjs "$PROJ" >/dev/null
node "$ROOT/tools/ds/capture-cards.js" | tail -1
node "$ROOT/tools/ds/capture-chat.js" | tail -1
node "$ROOT/tools/ds/capture-phone.js" | tail -1
python3 "$ROOT/tools/ds/cards-to-system.py" "$PROJ"
# every timing, generated from source/src/motion-spec.js and mtune.js (the design system and the viewer read this)
node "$ROOT/tools/ds/motion-tokens.mjs" "$PROJ/motion.json" 2>/dev/null
# the case study ("North, taken apart"): the live product it opens on, its layers captured from it, parts.json built from
# parts.src.json + motion.json + DESIGN-RULES.md
(printf "<!doctype html><meta charset=\"utf-8\">"; cat "$ROOT/index.html") > "$ROOT/design-system/case/north.html" # served as its own page, so it needs its doctype
node "$ROOT/tools/ds/capture-case.js" | tail -1
node "$ROOT/tools/ds/capture-rules.js" | tail -1 # each rule's picture, this and not this, from the live product
if [ "$FILMS" = 1 ]; then
  node "$ROOT/tools/ds/capture-films.js" | tail -1 # the moves and Topics, frame by frame in layers (clock stepped by hand)
  python3 "$ROOT/tools/ds/bento-films.py" | tail -1 # the Overview's bento: the same moves as small videos
  python3 "$ROOT/tools/ds/keep-same-films.py" | tail -1 # a film or clip that looks the same as the published one keeps its files (no 70MB re-upload)
else echo "films kept (overnight re-captures them: --films)"; fi
node "$ROOT/tools/ds/case-people.mjs" 2>/dev/null | tail -1 # the people's photos, for the section patterns
node "$ROOT/tools/ds/case-build.mjs"
# the component list and each component framed bare, into <project>/../viewer: never published (the Components viewer is gone,
# Seth Dec 15); "North, taken apart" takes its kit from here (case-kit.py) and the public page its list (pages-build.py)
python3 "$ROOT/tools/ds/viewer-build.py" "$PROJ" "$PROJ/../viewer"
# the engineering spec never disagrees with the code: its colours, timings and links are checked before SPEC.md is cut from it
node "$ROOT/tools/review/doccheck.js" || { echo "HANDOFF.md disagrees with the code (above): fix it before the public SPEC.md is cut from it"; exit 1; }
# the engineering catch-up's lists (docs/changes: every change by day, every rule, component and token with its history), from
# git; a component the system shows with no entry in its MAP stops the refresh (Seth, Dec 19: "they do miss things like that")
node "$ROOT/tools/review/changes.mjs" || { echo "changes.mjs: fix its MAP (above)"; exit 1; }
# every behaviour the source describes, by surface, linked to its line (docs/behaviors: the spec's section 8 sends engineers there)
( cd "$ROOT/source" && node tools/behaviors.mjs | tail -1 )
# the tokens' reference page, from tokens.json (it lagged the json when only the Design System type wrote it)
python3 "$ROOT/tools/ds/tokens-md.py"
# and the public front door for designers, engineers and AI agents (design-system/index.html, AGENTS.md, llms.txt, SPEC.md, zip)
python3 "$ROOT/tools/ds/pages-build.py"
# and the same guide inside the system, for its chat to answer "how do I use this" from (never a copy kept by hand)
cp "$ROOT/design-system/AGENTS.md" "$ROOT/design-system/case/agents.md"
# and inside the system itself (design-system/case/kit), framed bare: every component, chart and foundation opens there too
python3 "$ROOT/tools/ds/case-kit.py"
# and the code behind every page there, for its chat (K, then a question): cut from source/src at the lines each README and part links
node "$ROOT/tools/ds/case-code.js"
echo "written list: $DS_TMP/written.json"
