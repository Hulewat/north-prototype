#!/usr/bin/env bash
# Open the North Components viewer locally: every component, its guidelines, the foundations and the motion, built from
# design-system/project (the same files the design system artifact publishes). Needs python3; Try it also needs index.html.
#   tools/ds/view.sh            then open http://localhost:8765
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
python3 "$ROOT/tools/ds/viewer-build.py" "$ROOT/design-system/project" "$ROOT/design-system/viewer"
# served as its own page here (the artifact supplies the charset when published)
sed -i.bak '1i <meta charset="utf-8">' "$ROOT/design-system/viewer/index.html" && rm -f "$ROOT/design-system/viewer/index.html.bak"
echo "North Components: http://localhost:${PORT:-8765}"
python3 -m http.server "${PORT:-8765}" --directory "$ROOT/design-system/viewer"
