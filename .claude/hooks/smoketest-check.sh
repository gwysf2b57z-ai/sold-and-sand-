#!/bin/bash
# SessionStart-Hook für "Sold und Stahl" (neben dem Studio-Hook session-start.sh).
# Das Spiel ist eine einzelne index.html ohne Abhängigkeiten. Der Rauchtest
# (dev/smoketest.js) braucht nur Node und Playwright mit Chromium, die in
# Claude-Code-Cloud-Sitzungen vorinstalliert sind. Dieser Hook installiert
# deshalb nichts, sondern prüft nur und meldet, was fehlt.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

problems=()
if ! command -v node >/dev/null 2>&1; then
  problems+=("Node.js fehlt")
elif ! (cd dev && node -e "require('playwright')" >/dev/null 2>&1); then
  problems+=("Playwright ist für Node nicht auffindbar")
fi

if [ ${#problems[@]} -gt 0 ]; then
  echo "Hinweis: Rauchtest nicht lauffähig: ${problems[*]}. dev/smoketest.js kann so nicht starten." >&2
else
  echo "Rauchtest bereit: node dev/smoketest.js 18 40"
fi
exit 0
