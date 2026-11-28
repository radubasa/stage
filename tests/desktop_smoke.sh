#!/usr/bin/env bash
# Starts the desktop app on Linux under a virtual display, checks it loads and opens a DuckDuckGo pane,
# then writes tests/out/desktop.png and tests/out/desktop.txt. Needs xvfb and an Electron 45 binary:
#   ELECTRON=/path/to/electron bash tests/desktop_smoke.sh     (or it uses `npx electron@45.3.3`)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$ROOT/docs/index.html" ] || { echo "Run npm run build first"; exit 1; }
rm -rf "$ROOT/desktop/app" && cp -r "$ROOT/docs" "$ROOT/desktop/app" && rm -f "$ROOT/desktop/app/sw.js"
mkdir -p "$ROOT/tests/out"
ELECTRON_CMD="${ELECTRON:-npx --yes electron@45.3.3}"
STAGE_SMOKE="$ROOT/tests/out/desktop" xvfb-run -a -s "-screen 0 1600x1000x24" $ELECTRON_CMD --no-sandbox "$ROOT/desktop" >/dev/null 2>&1 || true
cat "$ROOT/tests/out/desktop.txt"; echo
grep -q '"desktop":true' "$ROOT/tests/out/desktop.txt" && grep -q '"webview":true' "$ROOT/tests/out/desktop.txt" && grep -q '"presenterWindow":true' "$ROOT/tests/out/desktop.txt" && echo "PASS desktop smoke" || { echo "FAIL desktop smoke"; exit 1; }
