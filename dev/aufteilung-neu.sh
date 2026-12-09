#!/bin/sh
# Erzeugt die Aufteilung in js/ neu aus einer index.html mit Inline-Hauptskript
# (z. B. nach dem Zusammenführen mit einem main, das noch die Einzeldatei hat).
# Ablauf: index.html + sw.js von main nehmen, dann:  sh dev/aufteilung-neu.sh
set -e
cd "$(dirname "$0")/.."
python3 dev/split.py
node dev/hook-schichten.js js/[0-9]*.js >/dev/null
python3 dev/aufteilung-nacharbeit.py
python3 dev/hookketten.py > docs/architecture/hook-ketten.md
for f in js/*.js sw.js; do node --check "$f"; done
echo "Fertig. Jetzt: node dev/smoketest.js 18 40 und node dev/aufteilung.test.js"
