#!/usr/bin/env bash
# Serve a test copy of "North, taken apart" (design-system/case) on 127.0.0.1:8792, the way it's published: its index.html
# wrapped with a doctype and <meta charset="utf-8"> first (the published wrapper adds them; without them the page misreads).
# Leaves the server running in the background and prints its pid. The copy lives in $CASE_DIR (default /tmp/north-case).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"; DIR="${CASE_DIR:-/tmp/north-case}"
rm -rf "$DIR"; mkdir -p "$DIR"; cp -r "$ROOT/design-system/case/." "$DIR/"
(printf '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'; cat "$ROOT/design-system/case/index.html") > "$DIR/index.html"
(cd "$DIR" && nohup python3 -m http.server 8792 --bind 127.0.0.1 >/dev/null 2>&1 & echo $!)
