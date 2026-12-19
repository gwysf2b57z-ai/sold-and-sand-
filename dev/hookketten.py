#!/usr/bin/env python3
"""Listet alle Einhänge-Ketten (eine Funktion wird von späteren Dateien umhüllt).

Jede Schicht ist eine benannte Funktion  name__NN  (NN = Datei-Nummer in js/),
die die vorige Schicht über  name__NN_vor  aufruft. Danach gilt  name=name__NN;
Ausgabe als Markdown:  python3 dev/hookketten.py > docs/architecture/hook-ketten.md
"""
import glob, os, re, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
chains = collections.OrderedDict(); base = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'js', '[0-9][0-9]-*.js'))):
    s = open(f, encoding='utf-8').read(); fn = os.path.basename(f)
    for m in re.finditer(r'(?m)^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(', s):
        base.setdefault(m.group(1), fn)
    for m in re.finditer(r'(?m)^([A-Za-z_$][\w$]*)=(\1__\d{2,3}[a-z]?);', s):
        chains.setdefault(m.group(1), []).append((m.group(2), fn))
print('# Einhänge-Ketten in Sold und Stahl\n')
print('Erzeugt mit `python3 dev/hookketten.py`. Reihenfolge = Ladereihenfolge: die letzte Schicht wird zuerst aufgerufen und ruft die vorige über `…_vor`.')
print('Wer eine dieser Funktionen ändert, prüft alle Schichten (Graphify: `graphify_callers` / `graphify_impact` auf den Schichtnamen).\n')
print(f'{len(chains)} Funktionen, {sum(map(len, chains.values()))} Schichten.\n')
print('| Funktion | Grundform | Schichten (innen → außen) |\n|---|---|---|')
for n, l in sorted(chains.items(), key=lambda x: (-len(x[1]), x[0])):
    print(f"| `{n}` | {base.get(n, '?').split('-')[0]} | " + ' → '.join(f'`{a}` ({b.split("-")[0]})' for a, b in l) + ' |')
