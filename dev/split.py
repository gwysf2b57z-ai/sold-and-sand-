#!/usr/bin/env python3
"""Teilt das Hauptskript aus index.html in einzelne Dateien unter js/ auf.

Warum: Solange der ganze Spielcode inline in index.html steckt, sieht der
Code-Graph (Graphify) nur ~10 Knoten. Als .js-Dateien wird jede Funktion,
jeder Aufrufer und jede Abhängigkeit zwischen den Bereichen sichtbar.

Das Skript ist wiederholbar: Es nimmt eine index.html mit EINEM großen
Inline-Hauptskript (so wie sie bis v58 auf main liegt) und erzeugt
  - js/NN-bereich.js     ein Teil je Abschnitts-Marker  /* ===== Name ===== */
  - sprites/<name>.webp  die eingebetteten Kartensymbole (vorher 210 KB Base64)
  - js/manifest.json     die Ladereihenfolge (für sw.js und Tests)
und ersetzt das Inline-Skript durch <script src="js/..."> in gleicher Reihenfolge.

Die Dateien sind klassische Skripte (keine ES-Module): sie teilen sich den
globalen Bereich wie vorher. Einzige Regel, die neu gilt: Eine Funktion aus
einer SPÄTEREN Datei darf beim Laden (oberste Ebene) noch nicht aufgerufen
werden, nur später zur Laufzeit. Das prüft der Rauchtest.

Start:  python3 dev/split.py [index.html]
"""
import base64, json, os, re, sys, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'index.html')
JS_DIR = os.path.join(ROOT, 'js')
SPR_DIR = os.path.join(ROOT, 'sprites')
# Abschnitte, die beim Laden (oberste Ebene) eine Funktion aus einem SPÄTEREN
# Abschnitt brauchen, werden mit ihm zu einer Datei zusammengelegt.
# Eintrag = Anfang des Abschnittsnamens, der an den VORIGEN Teil angehängt wird.
# Gefunden per Ladetest (ReferenceError beim Start); neue Fälle hier ergänzen.
JOIN_PREV = [
    'Weitere Start-Laufbahnen',          # 07 ruft fmtBonus() beim Laden
    'v55: Talentbäume ausgebaut',        # v42 umhüllt itemStats() aus v55
    'v54: Pakte',                        # Händler/Patrouillen umhüllen ecoAct() aus Wirtschaft v28
    'Start',
    'Wirtschaft (v28)',
]
PRE = ['fehlerwache.js']  # js/-Dateien, die zuerst laden und nicht erzeugt werden
MARK = re.compile(r'/\*\s*=+\s*([^=*\n]{1,80}?)\s*=+\s*\*/')


def slug(t):
    t = t.replace('ä', 'ae').replace('ö', 'oe').replace('ü', 'ue').replace('ß', 'ss')
    t = t.replace('Ä', 'Ae').replace('Ö', 'Oe').replace('Ü', 'Ue')
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()
    t = re.sub(r'[^A-Za-z0-9]+', '-', t).strip('-').lower()
    return t[:40].rstrip('-') or 'teil'


def main():
    html = open(SRC, encoding='utf-8').read()
    # größtes Inline-Skript = Hauptskript
    best = None
    for m in re.finditer(r'<script>', html):
        e = html.find('</script>', m.end())
        if best is None or e - m.end() > best[2] - best[1]:
            best = (m.start(), m.end(), e)
    if best is None or best[2] - best[1] < 100000:
        sys.exit('Kein großes Inline-Hauptskript gefunden (schon aufgeteilt?).')
    tag0, a, e = best
    js = html[a:e]

    # 1) Kartensymbole als Dateien
    os.makedirs(SPR_DIR, exist_ok=True)
    def spr(m):
        key, fmt, data = m.group(1), m.group(2), m.group(3)
        fn = f'{key}.{fmt}'
        with open(os.path.join(SPR_DIR, fn), 'wb') as f:
            f.write(base64.b64decode(data))
        return f"{key}:'sprites/{fn}'"
    js, n_spr = re.subn(r"(\w+):'data:image/(webp|png);base64,([A-Za-z0-9+/=]+)'", spr, js)

    # 2) An Abschnitts-Markern teilen (nur Marker am Zeilenanfang = oberste Ebene)
    js = js.lstrip('\n')
    strict = js.startswith("'use strict';")
    if strict:
        js = js[len("'use strict';"):].lstrip('\n')
    cuts = [(0, 'Grundlagen')]
    for m in MARK.finditer(js):
        ls = js.rfind('\n', 0, m.start()) + 1
        if js[ls:m.start()].strip():
            continue  # Marker mitten in einer Zeile: nicht teilen
        if m.start() == 0:
            cuts[0] = (0, m.group(1).strip())
            continue
        cuts.append((ls, m.group(1).strip()))
    parts = []
    for i, (pos, name) in enumerate(cuts):
        end = cuts[i + 1][0] if i + 1 < len(cuts) else len(js)
        body = js[pos:end]
        if not body.strip():
            continue
        if parts and any(name.startswith(j) for j in JOIN_PREV):
            parts[-1] = (parts[-1][0], parts[-1][1] + body)
        else:
            parts.append((name, body))

    if os.path.isdir(JS_DIR):
        for f in os.listdir(JS_DIR):
            if re.match(r'\d\d-.*\.js$', f):  # nur erzeugte Teile, handgeschriebene bleiben
                os.remove(os.path.join(JS_DIR, f))
    os.makedirs(JS_DIR, exist_ok=True)
    # handgeschriebene Dateien, die VOR allen Teilen laden (z. B. Fehlerwache)
    files = ['js/' + f for f in PRE if os.path.exists(os.path.join(JS_DIR, f))]
    for i, (name, body) in enumerate(parts):
        fn = f'{i:02d}-{slug(name)}.js'
        head = ("'use strict';\n" if strict else '') + f'/* Sold und Stahl – {name} (Teil {i}, Reihenfolge zählt) */\n'
        with open(os.path.join(JS_DIR, fn), 'w', encoding='utf-8') as f:
            f.write(head + body.rstrip() + '\n')
        files.append('js/' + fn)
    with open(os.path.join(JS_DIR, 'manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(files, f, ensure_ascii=False, indent=1)

    tags = '\n'.join(f'<script src="{p}"></script>' for p in files)
    html = html[:tag0] + tags + html[e + len('</script>'):]
    with open(SRC, 'w', encoding='utf-8') as f:
        f.write(html)
    print(f'{len(files)} Dateien in js/, {n_spr} Kartensymbole in sprites/, index.html {len(html)//1024} KB')


if __name__ == '__main__':
    main()
