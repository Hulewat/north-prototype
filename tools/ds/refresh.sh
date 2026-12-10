#!/usr/bin/env bash
# One command after ANY UI change, before publishing: rebuild the prototype, rebuild the design system's chart bundle, and
# re-capture every card and chat preview from the live product, so nothing in the design system shows an old version.
#   tools/ds/refresh.sh <design-system project dir>
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; PROJ="${1:?design system project dir}"
export DS_TMP="$(mktemp -d)" NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}"
cd "$ROOT/source" && node build.mjs >/dev/null && cp dist/north-home.html ../index.html
node build-ds.mjs "$PROJ" >/dev/null
node "$ROOT/tools/ds/capture-cards.js" | tail -1
node "$ROOT/tools/ds/capture-chat.js" | tail -1
python3 "$ROOT/tools/ds/cards-to-system.py" "$PROJ"
# the companion viewer (one component at a time, zoom and pan), built from the same files into <project>/../viewer
python3 "$ROOT/tools/ds/viewer-build.py" "$PROJ" "$PROJ/../viewer"
echo "written list: $DS_TMP/written.json"
